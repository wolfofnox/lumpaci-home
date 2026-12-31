import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.mjs';
import { createCraftyClient } from './crafty.mjs';
import { createHomelabProber } from './probes.mjs';
import { renderPage } from './render.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
};

const PUBLIC_ASSETS = new Set([
  '/favicon.svg',
  '/assets/app.css',
  '/assets/common.js',
  '/assets/mc-data.js',
  '/assets/minecraft.js',
]);

const PRIVATE_ASSETS = new Set([
  ...PUBLIC_ASSETS,
  '/assets/homelab.js',
]);

function applySecurityHeaders(res, { isHtml = false } = {}) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isHtml) {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    );
  }
}

function sendJson(res, statusCode, payload) {
  applySecurityHeaders(res);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function sendHtml(res, statusCode, html) {
  applySecurityHeaders(res, { isHtml: true });
  res.writeHead(statusCode, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(html);
}

function sendNotFound(res) {
  applySecurityHeaders(res);
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end('Not found');
}

async function serveStatic(res, pathname, allowedSet) {
  if (!allowedSet.has(pathname)) {
    sendNotFound(res);
    return;
  }
  const relPath = pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(PUBLIC_DIR, relPath);
  if (!fullPath.startsWith(PUBLIC_DIR + path.sep)) {
    sendNotFound(res);
    return;
  }

  try {
    const content = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    applySecurityHeaders(res);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=300',
    });
    res.end(content);
  } catch {
    sendNotFound(res);
  }
}

function createHandler({ surface, config, craftyClient, homelabProber }) {
  const isPrivate = surface === 'private';
  const allowedAssets = isPrivate ? PRIVATE_ASSETS : PUBLIC_ASSETS;

  return async (req, res) => {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method not allowed');
      return;
    }

    let pathname = '/';
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      pathname = decodeURIComponent(url.pathname);
    } catch {
      sendNotFound(res);
      return;
    }

    // Remove trailing slash except root
    if (pathname.length > 1 && pathname.endsWith('/')) {
      pathname = pathname.slice(0, -1);
    }

    if (pathname === '/api/health') {
      sendJson(res, 200, { ok: true, surface });
      return;
    }

    if (pathname === '/api/mc/servers') {
      sendJson(res, 200, { servers: await craftyClient.getServerList() });
      return;
    }

    if (pathname === '/api/mc/status') {
      const requestedId = new URL(req.url || '/', 'http://localhost').searchParams.get('server');
      if (requestedId && !config.minecraftServers.some((server) => server.id === requestedId)) {
        sendJson(res, 404, { error: 'Unknown Minecraft server.' });
        return;
      }
      const status = await craftyClient.getStatus({ surface, serverId: requestedId || config.minecraftServers[0].id });
      sendJson(res, 200, status);
      return;
    }

    if (isPrivate) {
      if (pathname === '/api/homelab/status') {
        const status = await homelabProber.getStatus();
        sendJson(res, 200, status);
        return;
      }
      if (pathname === '/' || pathname === '/index.html' || pathname === '/homelab') {
        sendHtml(res, 200, renderPage({ surface: 'private', page: 'homelab', config }));
        return;
      }
      if (pathname === '/minecraft') {
        sendHtml(res, 200, renderPage({ surface: 'private', page: 'minecraft', config }));
        return;
      }
    } else {
      // Public Funnel listener: ONLY the Minecraft page is served here.
      if (pathname === '/' || pathname === '/index.html') {
        sendHtml(res, 200, renderPage({ surface: 'public', page: 'minecraft', config }));
        return;
      }
    }

    if (pathname.startsWith('/assets/') || pathname === '/favicon.svg') {
      await serveStatic(res, pathname, allowedAssets);
      return;
    }

    sendNotFound(res);
  };
}

export function startServers(overrides = {}) {
  const config = { ...loadConfig(), ...overrides };
  const craftyClient = createCraftyClient(config);
  const homelabProber = createHomelabProber(config, craftyClient);

  const publicServer = http.createServer(
    createHandler({ surface: 'public', config, craftyClient, homelabProber }),
  );
  const privateServer = http.createServer(
    createHandler({ surface: 'private', config, craftyClient, homelabProber }),
  );

  const startOne = (server, host, port, label) =>
    new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, host, () => {
        const addr = server.address();
        const actualPort = typeof addr === 'object' && addr ? addr.port : port;
        resolve({ label, host, port: actualPort, server });
      });
    });

  return Promise.all([
    startOne(publicServer, config.publicHost, config.publicPort, 'public-minecraft'),
    startOne(privateServer, config.privateHost, config.privatePort, 'private-homelab'),
  ]).then((listeners) => ({ config, listeners, publicServer, privateServer }));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  startServers()
    .then(({ config, listeners }) => {
      for (const l of listeners) {
        console.log(`[${l.label}] listening on http://${l.host}:${l.port}`);
      }
      if (!config.crafty.configured) {
        console.log('[crafty] CRAFTY_URL / CRAFTY_TOKEN / CRAFTY_SERVER_ID not set — running in demo status mode.');
      }
    })
    .catch((err) => {
      console.error('Failed to start servers:', err);
      process.exit(1);
    });
}
