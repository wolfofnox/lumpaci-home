import http from 'node:http';
import https from 'node:https';

export function httpRequest(urlString, { method = 'GET', headers = {}, timeoutMs = 4000, insecureTls = false } = {}) {
  return new Promise((resolve, reject) => {
    let url;
    try { url = new URL(urlString); } catch { reject(new Error('Invalid URL')); return; }
    const client = url.protocol === 'https:' ? https : http;
    const req = client.request(url, {
      method, headers, timeout: timeoutMs,
      ...(url.protocol === 'https:' ? { rejectUnauthorized: !insecureTls } : {}),
    }, (res) => {
      const chunks = [];
      let size = 0;
      res.on('data', (chunk) => { size += chunk.length; if (size <= 512 * 1024) chunks.push(chunk); });
      res.on('end', () => resolve({ statusCode: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('timeout', () => req.destroy(new Error('Request timed out')));
    req.on('error', reject);
    req.end();
  });
}

function parsePlayers(rawPlayers) {
  if (Array.isArray(rawPlayers)) return rawPlayers.map((p) => String(p).trim()).filter(Boolean).slice(0, 64);
  if (typeof rawPlayers !== 'string') return [];
  const trimmed = rawPlayers.trim();
  if (!trimmed || ['False', '[]', 'None'].includes(trimmed)) return [];
  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed.map((p) => String(p).trim()).filter(Boolean).slice(0, 64);
  } catch { /* Crafty may use Python-style single quotes. */ }
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return trimmed.slice(1, -1).split(',').map((item) => item.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean).slice(0, 64);
  }
  return trimmed.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 64);
}

function deriveState(data) {
  if (data.crashed) return 'crashed';
  if (data.updating) return 'updating';
  if (data.waiting_start) return 'starting';
  if (!data.running) return 'offline';
  // int_ping_results === 'True' means Crafty's internal Minecraft ping succeeded.
  // If it's not 'True', the process may be up but the server isn't ready yet.
  if (data.int_ping_results !== 'True') return 'starting';
  return 'online';
}

function demoStatus(server) {
  return {
    source: 'demo', configured: false, state: 'unknown', online: null, maxPlayers: null, players: [],
    version: server.minecraftVersion, loader: server.loader,
    updatedAt: new Date().toISOString(), metrics: null,
  };
}

export function createCraftyClient(config) {
  const caches = new Map();

  async function fetchFresh(server) {
    if (!config.crafty.url || !config.crafty.token || !server.craftyServerId) return demoStatus(server);
    const endpoint = `${config.crafty.url}/api/v2/servers/${encodeURIComponent(server.craftyServerId)}/stats`;
    try {
      const res = await httpRequest(endpoint, {
        headers: { Authorization: `Bearer ${config.crafty.token}`, Accept: 'application/json' },
        timeoutMs: config.probeTimeoutMs,
        insecureTls: config.allowInsecureTls,
      });
      if (res.statusCode < 200 || res.statusCode >= 300) {
        return { source: 'crafty', configured: true, state: 'unavailable', online: null, maxPlayers: null, players: [], version: server.minecraftVersion, loader: server.loader, updatedAt: new Date().toISOString(), metrics: null, errorCode: `HTTP_${res.statusCode}` };
      }
      const payload = JSON.parse(res.body);
      const data = payload?.data ?? {};
      const state = deriveState(data);
      const players = parsePlayers(data.players);
      // int_ping_results !== 'True' means Crafty could not reach the Minecraft server
      // internally: online/max/players/version are fake zeros/'False', not real values.
      const pingOk = data.int_ping_results === 'True';
      const realOnline = pingOk ? (Number.isFinite(Number(data.online)) ? Number(data.online) : players.length) : null;
      const realMax = pingOk && Number.isFinite(Number(data.max)) && data.max > 0 ? Number(data.max) : null;
      return {
        source: 'crafty', configured: true, state,
        online: state === 'online' ? realOnline : 0,
        maxPlayers: realMax,
        players: state === 'online' ? players : [],
        version: (state === 'online' && data.version && data.version !== 'False') ? String(data.version) : server.minecraftVersion,
        loader: server.loader,
        updatedAt: new Date().toISOString(),
        metrics: {
          cpu: Number.isFinite(Number(data.cpu)) ? Number(data.cpu) : null,
          memory: data.mem && data.mem !== 'False' ? String(data.mem) : null,
          memoryPercent: Number.isFinite(Number(data.mem_percent)) ? Number(data.mem_percent) : null,
          worldSize: data.world_size && data.world_size !== 'False' ? String(data.world_size) : null,
        },
      };
    } catch {
      return { source: 'crafty', configured: true, state: 'unavailable', online: null, maxPlayers: null, players: [], version: server.minecraftVersion, loader: server.loader, updatedAt: new Date().toISOString(), metrics: null, errorCode: 'UNREACHABLE' };
    }
  }

  async function getRawStatus(server) {
    let entry = caches.get(server.id);
    if (!entry) { entry = { cache: null, expiresAt: 0, inflight: null }; caches.set(server.id, entry); }
    if (entry.cache && Date.now() < entry.expiresAt) return entry.cache;
    if (!entry.inflight) {
      entry.inflight = fetchFresh(server).then((result) => {
        entry.cache = result;
        entry.expiresAt = Date.now() + config.cacheTtlMs;
        return result;
      }).finally(() => { entry.inflight = null; });
    }
    return entry.inflight;
  }

  function findServer(serverId) {
    return config.minecraftServers.find((candidate) => candidate.id === serverId) || config.minecraftServers[0];
  }

  async function getStatus({ surface = 'public', serverId } = {}) {
    const server = findServer(serverId);
    const raw = await getRawStatus(server);
    if (surface === 'private') return raw;
    return {
      source: raw.source, state: raw.state, online: raw.online, maxPlayers: raw.maxPlayers,
      players: config.mc.publicShowPlayers ? raw.players : [],
      playersVisible: config.mc.publicShowPlayers,
      version: server.minecraftVersion, loader: server.loader, updatedAt: raw.updatedAt,
    };
  }

  async function getServerList() {
    return config.minecraftServers.map((server) => ({
      id: server.id,
      name: server.name,
      description: server.description,
      address: server.address,
      alternateAddress: server.alternateAddress,
      minecraftVersion: server.minecraftVersion,
      loader: server.loader,
      allowedClients: server.allowedClients,
      mods: server.mods,
      datapacks: server.datapacks,
    }));
  }

  return { getStatus, getServerList };
}
