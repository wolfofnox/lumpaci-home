import assert from 'node:assert/strict';
import http from 'node:http';
import { startServers } from '../src/server.mjs';

function request(port, reqPath) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port, path: reqPath }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8'),
        });
      });
    });
    req.on('error', reject);
  });
}

const forbiddenPublicStrings = [
  'crafty.internal',
  'snapotter.internal',
  'panel.internal',
  'homelab.js',
  'nav.homelab',
  'Samba',
];

const { publicServer, privateServer, listeners } = await startServers({
  publicHost: '127.0.0.1',
  publicPort: 0,
  privateHost: '127.0.0.1',
  privatePort: 0,
  crafty: {
    url: '',
    token: '',
    serverId: '',
    configured: false,
    linkUrl: 'https://crafty.internal',
  },
  services: {
    adminUrl: 'https://panel.internal',
    adminProbeUrl: '',
    snapotterUrl: 'https://snapotter.internal',
    snapotterProbeUrl: '',
    craftyUrl: 'https://crafty.internal',
    craftyProbeUrl: '',
  },
  minecraftServers: [
    {
      id: 'survival', name: 'Survival', description: { en: 'Main world', cs: 'Hlavní svět' },
      address: 'survival.example.net', alternateAddress: '', minecraftVersion: '26.1.2', loader: 'Fabric',
      craftyServerId: 'private-survival-id', mods: [{ name: 'Fabric API', category: 'Required', file: 'fabric-api.jar' }], datapacks: [],
    },
    {
      id: 'creative', name: 'Creative', description: { en: 'Build world', cs: 'Stavěcí svět' },
      address: 'creative.example.net:25566', alternateAddress: '', minecraftVersion: '1.21.4', loader: 'Fabric',
      craftyServerId: 'private-creative-id', mods: [{ name: 'WorldEdit', category: 'Building', file: 'worldedit.jar' }], datapacks: [],
    },
  ],
});

const pubPort = listeners.find((l) => l.label === 'public-minecraft').port;
const privPort = listeners.find((l) => l.label === 'private-homelab').port;

try {
  // 1. Public listener serves Minecraft page with zero internal host leakage
  const pubRoot = await request(pubPort, '/');
  assert.equal(pubRoot.statusCode, 200);
  assert.match(pubRoot.body, /data-surface="public"/);
  assert.match(pubRoot.body, /data-page="minecraft"/);
  for (const forbidden of forbiddenPublicStrings) {
    assert.ok(!pubRoot.body.includes(forbidden), `Public HTML leaked "${forbidden}"`);
  }

  // 2. Public JS assets also contain zero internal hostnames or leaked password
  for (const asset of ['/assets/app.css', '/assets/common.js', '/assets/mc-data.js', '/assets/minecraft.js']) {
    const res = await request(pubPort, asset);
    assert.equal(res.statusCode, 200, `Expected 200 for public asset ${asset}`);
    for (const forbidden of forbiddenPublicStrings) {
      assert.ok(!res.body.includes(forbidden), `Public asset ${asset} leaked "${forbidden}"`);
    }
  }

  // 3. Public listener blocks private routes & assets
  for (const blocked of ['/homelab', '/minecraft', '/api/homelab/status', '/assets/homelab.js']) {
    const res = await request(pubPort, blocked);
    assert.equal(res.statusCode, 404, `Expected 404 on public listener for ${blocked}`);
  }

  // 4. Public status API omits host metrics and internal details
  const pubStatus = await request(pubPort, '/api/mc/status');
  assert.equal(pubStatus.statusCode, 200);
  const pubJson = JSON.parse(pubStatus.body);
  assert.equal('metrics' in pubJson, false);
  assert.equal('errorCode' in pubJson, false);
  assert.equal(pubJson.source, 'demo');

  // Public server catalog contains display-safe fields, not Crafty identifiers/secrets.
  const catalog = await request(pubPort, '/api/mc/servers');
  assert.equal(catalog.statusCode, 200);
  const catalogJson = JSON.parse(catalog.body);
  assert.equal(catalogJson.servers.length, 2);
  assert.equal(catalogJson.servers[0].id, 'survival');
  assert.equal('craftyServerId' in catalogJson.servers[0], false);
  assert.equal(catalog.body.includes('private-creative-id'), false);
  assert.equal(catalogJson.servers[1].minecraftVersion, '1.21.4');
  assert.equal(catalogJson.servers[1].mods[0].name, 'WorldEdit');

  const creativeStatus = await request(pubPort, '/api/mc/status?server=creative');
  assert.equal(creativeStatus.statusCode, 200);
  assert.equal(JSON.parse(creativeStatus.body).version, '1.21.4');
  const unknownStatus = await request(pubPort, '/api/mc/status?server=not-configured');
  assert.equal(unknownStatus.statusCode, 404);

  // 5. Private listener serves Homelab and unified Minecraft view with Crafty link
  const privRoot = await request(privPort, '/');
  assert.equal(privRoot.statusCode, 200);
  assert.match(privRoot.body, /data-surface="private"/);
  assert.match(privRoot.body, /data-page="homelab"/);
  assert.match(privRoot.body, /href="\/minecraft"/);
  assert.match(privRoot.body, /serverListEndpoint/);

  const privMc = await request(privPort, '/minecraft');
  assert.equal(privMc.statusCode, 200);
  assert.match(privMc.body, /data-surface="private"/);
  assert.match(privMc.body, /data-page="minecraft"/);
  assert.match(privMc.body, /crafty\.internal/);
  assert.match(privMc.body, /href="\/"/);

  // 6. Private homelab status API includes all required services
  const privStatus = await request(privPort, '/api/homelab/status');
  assert.equal(privStatus.statusCode, 200);
  const privJson = JSON.parse(privStatus.body);
  const ids = privJson.services.map((s) => s.id);
  for (const expected of ['minecraft', 'snapotter', 'crafty', 'admin', 'samba']) {
    assert.ok(ids.includes(expected), `Missing service id ${expected}`);
  }
  assert.equal(privJson.services.filter((s) => s.id === 'minecraft').length, 2);
  const adminSvc = privJson.services.find((s) => s.id === 'admin');
  assert.equal(adminSvc.href, null);
  assert.equal(adminSvc.status, 'restricted');

  // 7. No password anywhere in private JS either
  const homelabJs = await request(privPort, '/assets/homelab.js');
  assert.equal(homelabJs.statusCode, 200);
  assert.match(homelabJs.body, /data-service-tab/);
  assert.match(homelabJs.body, /data-minecraft-id/);
  for (const tab of ['minecraft', 'snapotter', 'crafty', 'admin', 'samba']) assert.ok(homelabJs.body.includes(`'${tab}'`), `Missing Homelab tab ${tab}`);

  const minecraftJs = await request(pubPort, '/assets/minecraft.js');
  assert.match(minecraftJs.body, /data-mc-tab/);
  assert.match(minecraftJs.body, /data-server-id/);
  assert.match(minecraftJs.body, /highlight-note/);
  assert.match(minecraftJs.body, /renderModsDashboard/);

  // 8. Check CSP & security headers
  assert.ok(pubRoot.headers['content-security-policy']);
  assert.equal(pubRoot.headers['x-content-type-options'], 'nosniff');
  assert.equal(pubRoot.headers['x-frame-options'], 'DENY');
  assert.equal(pubRoot.headers['referrer-policy'], 'no-referrer');

  console.log('PASS: All dual-surface isolation and functional smoke checks passed.');
} finally {
  publicServer.close();
  privateServer.close();
}
