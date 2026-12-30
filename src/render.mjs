function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeJsonForScript(data) {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

export function renderPage({ surface, page, config }) {
  const isPrivate = surface === 'private';
  const isMinecraft = page === 'minecraft';

  const title = isMinecraft
    ? `${config.siteName} — Minecraft`
    : `${config.siteName} — Homelab`;

  const description = isMinecraft
    ? `Vanilla+ Fabric ${config.mc.version} Minecraft server status, connection info, and mod setup guide.`
    : `${config.siteName} private tailnet homelab dashboard.`;

  // Strictly separated client config: NO internal URLs or homelab metadata are ever emitted on surface="public".
  const pageConfig = isPrivate
    ? {
        surface: 'private',
        page,
        siteName: config.siteName,
        defaultLang: config.defaultLang,
        mc: {
          serverName: config.mc.serverName,
          primaryAddress: config.mc.primaryAddress,
          altAddress: config.mc.altAddress,
          version: config.mc.version,
          loader: config.mc.loader,
          adminContact: config.mc.adminContact,
          craftyUrl: config.crafty.linkUrl,
          homelabHref: '/',
        },
        statusEndpoint: isMinecraft ? '/api/mc/status' : '/api/homelab/status',
        serverListEndpoint: '/api/mc/servers',
        mcServers: config.minecraftServers.map((server) => ({ id: server.id, name: server.name, address: server.address, alternateAddress: server.alternateAddress, minecraftVersion: server.minecraftVersion, loader: server.loader, description: server.description, allowedClients: server.allowedClients })),
      services: {
        adminUrl: config.services.adminUrl,
        snapotterUrl: config.services.snapotterUrl,
        craftyUrl: config.services.craftyUrl,
        adminProbeUrl: config.services.adminProbeUrl,
        snapotterProbeUrl: config.services.snapotterProbeUrl,
        craftyProbeUrl: config.services.craftyProbeUrl,
      },
    }
    : {
        surface: 'public',
        page: 'minecraft',
        siteName: config.siteName,
        defaultLang: config.defaultLang,
        mc: {
          serverName: config.mc.serverName,
          primaryAddress: config.mc.primaryAddress,
          altAddress: config.mc.altAddress,
          version: config.mc.version,
          loader: config.mc.loader,
          adminContact: config.mc.adminContact,
        },
        statusEndpoint: '/api/mc/status',
        serverListEndpoint: '/api/mc/servers',
        mcServers: config.minecraftServers.map((server) => ({ id: server.id, name: server.name, address: server.address, alternateAddress: server.alternateAddress, minecraftVersion: server.minecraftVersion, loader: server.loader, description: server.description })),
      };

  const navHtml = isPrivate
    ? `
      <nav class="nav-tabs" aria-label="Primary navigation">
        <a class="nav-tab" href="/" ${!isMinecraft ? 'aria-current="page"' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
          <span data-i18n="nav.homelab">Homelab</span>
        </a>
        <a class="nav-tab" href="/minecraft" ${isMinecraft ? 'aria-current="page"' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.27 6.96 8.73 5.05 8.73-5.05"/><path d="M12 22.08V12"/></svg>
          <span data-i18n="nav.minecraft">Minecraft</span>
        </a>
      </nav>`
    : '';

  const brandHref = isPrivate ? '/' : '/';
  const brandSub = isPrivate ? 'Tailnet' : 'Minecraft';
  const entryScript = isMinecraft ? '/assets/minecraft.js' : '/assets/homelab.js';

  return `<!doctype html>
<html lang="${escapeHtml(config.defaultLang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="color-scheme" content="dark light">
  <meta name="robots" content="${isPrivate ? 'noindex, nofollow' : 'index, follow'}">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <script>
    try {
      const saved = localStorage.getItem('lumpaci-theme');
      const theme = saved || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
      document.documentElement.dataset.theme = theme;
    } catch {}
  </script>
  <link rel="stylesheet" href="/assets/app.css">
</head>
<body data-surface="${escapeHtml(surface)}" data-page="${escapeHtml(page)}">
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${brandHref}">
        <span class="brand-mark" aria-hidden="true">
          ${
            isMinecraft
              ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.27 6.96 8.73 5.05 8.73-5.05"/><path d="M12 22.08V12"/></svg>'
              : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><line x1="6" y1="7" x2="6.01" y2="7"/><line x1="6" y1="17" x2="6.01" y2="17"/></svg>'
          }
        </span>
        <span class="brand-text">
          <span class="brand-name">${escapeHtml(config.siteName)}</span>
          <span class="brand-sub">${escapeHtml(brandSub)}</span>
        </span>
      </a>
      ${navHtml}
      <div class="header-right">
        <div class="lang-toggle" role="group" aria-label="Language">
          <button type="button" class="lang-btn" data-lang-set="en" aria-pressed="${config.defaultLang === 'en' ? 'true' : 'false'}">EN</button>
          <button type="button" class="lang-btn" data-lang-set="cs" aria-pressed="${config.defaultLang === 'cs' ? 'true' : 'false'}">CS</button>
        </div>
        <button type="button" class="btn btn-icon" id="theme-toggle" aria-label="Toggle color theme" title="Toggle color theme">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main class="main-content">
    <div class="container" id="app">
      <noscript>
        <div class="notice notice-warn">
          <p>JavaScript is required to display live status and interactive setup guides.</p>
        </div>
      </noscript>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span id="footer-left">${escapeHtml(config.siteName)}${isPrivate ? ' · Tailnet only' : ' · Minecraft Vanilla+'}</span>
      <span id="footer-right" class="subtle"></span>
    </div>
  </footer>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script type="application/json" id="page-config">${safeJsonForScript(pageConfig)}</script>
  <script type="module" src="${entryScript}"></script>
</body>
</html>
`;
}
