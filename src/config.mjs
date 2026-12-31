import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadDotEnv(filePath = path.join(PROJECT_DIR, '.env')) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function toBool(value, fallback = false) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function toInt(value, fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function loadMinecraftServers(filePath) {
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    throw new Error(`Could not load Minecraft server catalog at ${filePath}: ${err.message}`);
  }
  if (!Array.isArray(parsed.servers) || parsed.servers.length === 0) {
    throw new Error('Minecraft server catalog must contain a non-empty "servers" array.');
  }
  const ids = new Set();
  return parsed.servers.map((server, index) => {
    if (!server || !/^[a-z0-9][a-z0-9_-]{0,47}$/.test(server.id || '')) {
      throw new Error(`Invalid or missing server id at catalog entry ${index + 1}.`);
    }
    if (ids.has(server.id)) throw new Error(`Duplicate Minecraft server id: ${server.id}`);
    ids.add(server.id);
    if (!server.name || !server.address || !server.minecraftVersion) {
      throw new Error(`Server ${server.id} must define name, address, and minecraftVersion.`);
    }
    return {
      id: server.id,
      name: String(server.name),
      description: server.description || { en: '', cs: '' },
      address: String(server.address),
      alternateAddress: server.alternateAddress ? String(server.alternateAddress) : '',
      minecraftVersion: String(server.minecraftVersion),
      loader: String(server.loader || 'Vanilla'),
      craftyServerId: String(server.craftyServerId || ''),
      allowedClients: Array.isArray(server.allowedClients) ? server.allowedClients.map((id) => String(id)) : [],
      mods: Array.isArray(server.mods) ? server.mods : [],
      datapacks: Array.isArray(server.datapacks) ? server.datapacks : [],
    };
  });
}

export function loadConfig() {
  loadDotEnv();

  const bundledCatalogPath = path.join(PROJECT_DIR, 'config/servers.json');
  const configuredCatalog = process.env.MC_SERVERS_FILE?.trim();
  // Relative overrides are resolved from the project root (works both locally and in /app).
  const requestedCatalogPath = configuredCatalog
    ? (path.isAbsolute(configuredCatalog) ? configuredCatalog : path.resolve(PROJECT_DIR, configuredCatalog))
    : bundledCatalogPath;
  // A Docker-only path left in a copied .env should not prevent `npm start` in a checkout.
  const catalogPath = fs.existsSync(requestedCatalogPath)
    ? requestedCatalogPath
    : bundledCatalogPath;
  const minecraftServers = loadMinecraftServers(catalogPath);
  const first = minecraftServers[0];
  const craftyUrl = (process.env.CRAFTY_URL || '').replace(/\/+$/, '');
  const craftyToken = process.env.CRAFTY_TOKEN || '';

  return {
    siteName: process.env.SITE_NAME || 'lumpacivagabundus',
    defaultLang: (process.env.DEFAULT_LANG || 'en').toLowerCase() === 'cs' ? 'cs' : 'en',
    publicHost: process.env.PUBLIC_HOST || '0.0.0.0',
    publicPort: toInt(process.env.PUBLIC_PORT, 8081),
    privateHost: process.env.PRIVATE_HOST || '0.0.0.0',
    privatePort: toInt(process.env.PRIVATE_PORT, 8082),
    allowInsecureTls: toBool(process.env.ALLOW_INSECURE_TLS, false),
    cacheTtlMs: toInt(process.env.STATUS_CACHE_TTL_MS, 15000),
    probeTimeoutMs: toInt(process.env.PROBE_TIMEOUT_MS, 3000),
    minecraftServers,

    crafty: {
      url: craftyUrl,
      token: craftyToken,
      configured: Boolean(craftyUrl && craftyToken),
      linkUrl: process.env.CRAFTY_LINK_URL || 'https://crafty.internal',
    },

    // Compatibility aliases for current/default server; the editable catalog is authoritative.
    mc: {
      serverName: first.name,
      primaryAddress: first.address,
      altAddress: first.alternateAddress,
      version: first.minecraftVersion,
      loader: first.loader,
      adminContact: process.env.MC_ADMIN_CONTACT || '@wolfofnox',
      publicShowPlayers: toBool(process.env.MC_PUBLIC_SHOW_PLAYERS, false),
    },

    services: {
      adminUrl: process.env.SERVICE_ADMIN_URL || 'https://panel.internal',
      adminProbeUrl: process.env.SERVICE_ADMIN_PROBE_URL || '',
      snapotterUrl: process.env.SERVICE_SNAPOTTER_URL || 'https://snapotter.internal',
      snapotterProbeUrl: process.env.SERVICE_SNAPOTTER_PROBE_URL || process.env.SERVICE_SNAPOTTER_URL || 'https://snapotter.internal',
      craftyUrl: process.env.CRAFTY_LINK_URL || 'https://crafty.internal',
      craftyProbeUrl: process.env.SERVICE_CRAFTY_PROBE_URL || process.env.CRAFTY_URL || 'https://crafty.internal',
      // Default to host.docker.internal (mapped to the host gateway via extra_hosts
      // in the compose) so the Samba probe works out of the box without any
      // env var overrides — ZimaOS may reject custom env var overrides.
      sambaProbeHost: process.env.SERVICE_SAMBA_PROBE_HOST ?? 'host.docker.internal',
      sambaProbePort: Number.parseInt(process.env.SERVICE_SAMBA_PROBE_PORT || '445', 10) || 445,
    },
  };
}
