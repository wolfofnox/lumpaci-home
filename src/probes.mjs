import { httpRequest } from './crafty.mjs';

async function probeHttp(url, { timeoutMs, insecureTls }) {
  if (!url) return { status: 'not_configured', latencyMs: null, httpCode: null };
  const start = Date.now();
  try {
    const res = await httpRequest(url, { method: 'GET', timeoutMs, insecureTls });
    const latencyMs = Date.now() - start;
    const up = res.statusCode >= 200 && res.statusCode < 500 && res.statusCode !== 404;
    return { status: up ? 'online' : 'degraded', latencyMs, httpCode: res.statusCode };
  } catch {
    return { status: 'offline', latencyMs: null, httpCode: null };
  }
}

export function createHomelabProber(config, craftyClient) {
  let cache = null;
  let expiresAt = 0;
  let inflight = null;

  async function collect() {
    const probeOpts = { timeoutMs: config.probeTimeoutMs, insecureTls: config.allowInsecureTls };
    const [snapotterProbe, craftyProbe, mcStatuses, adminProbe] = await Promise.all([
      probeHttp(config.services.snapotterProbeUrl, probeOpts),
      probeHttp(config.services.craftyProbeUrl, probeOpts),
      Promise.all(config.minecraftServers.map((server) => craftyClient.getStatus({ surface: 'private', serverId: server.id }))),
      config.services.adminProbeUrl ? probeHttp(config.services.adminProbeUrl, probeOpts) : Promise.resolve({ status: 'restricted', latencyMs: null, httpCode: null }),
    ]);

    const services = config.minecraftServers.map((server, index) => {
      const mcStatus = mcStatuses[index];
      const status = mcStatus.state === 'online' ? 'online'
        : mcStatus.state === 'starting' || mcStatus.state === 'updating' ? 'starting'
          : mcStatus.state === 'offline' || mcStatus.state === 'crashed' ? 'offline'
            : mcStatus.source === 'demo' ? 'demo' : 'unknown';
      return {
        id: 'minecraft',
        serverId: server.id,
        name: server.name,
        displayHost: server.address,
        href: `/minecraft?server=${encodeURIComponent(server.id)}`,
        external: false,
        access: 'public_funnel',
        status,
        latencyMs: null,
        publicInfo: {
          id: server.id,
          name: server.name,
          description: server.description,
          address: server.address,
          alternateAddress: server.alternateAddress,
          minecraftVersion: server.minecraftVersion,
          loader: server.loader,
          mods: server.mods,
          datapacks: server.datapacks,
        },
        detail: mcStatus.state === 'online' && mcStatus.online !== null
          ? { online: mcStatus.online, maxPlayers: mcStatus.maxPlayers, version: mcStatus.version, source: mcStatus.source }
          : { version: server.minecraftVersion, source: mcStatus.source },
      };
    });

    services.push(
      {
        id: 'snapotter', name: 'Snapotter', displayHost: 'snapotter.internal',
        href: config.services.snapotterUrl, external: true, access: 'tailnet',
        status: snapotterProbe.status, latencyMs: snapotterProbe.latencyMs, httpCode: snapotterProbe.httpCode,
      },
      {
        id: 'crafty', name: 'Crafty Controller', displayHost: 'crafty.internal',
        href: config.services.craftyUrl, external: true, access: 'tailnet',
        status: craftyProbe.status, latencyMs: craftyProbe.latencyMs, httpCode: craftyProbe.httpCode,
      },
      {
        id: 'admin', name: 'Admin Panel', displayHost: 'admin.internal',
        href: null, external: false, access: 'restricted',
        status: config.services.adminProbeUrl ? adminProbe.status : 'restricted',
        latencyMs: adminProbe.latencyMs, httpCode: adminProbe.httpCode,
      },
      {
        id: 'samba', name: 'Samba Share', displayHost: 'SMB · coming soon',
        href: '#samba-guide', external: false, access: 'planned', status: 'planned', latencyMs: null,
      },
    );

    return { host: config.siteName, checkedAt: new Date().toISOString(), services };
  }

  return {
    async getStatus() {
      if (cache && Date.now() < expiresAt) return cache;
      if (!inflight) {
        inflight = collect().then((result) => {
          cache = result;
          expiresAt = Date.now() + config.cacheTtlMs;
          return result;
        }).finally(() => { inflight = null; });
      }
      return inflight;
    },
  };
}
