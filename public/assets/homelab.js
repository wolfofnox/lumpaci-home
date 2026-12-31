import { ICONS, esc, formatTime, getInitialLang, initLangToggle, initTheme, readPageConfig } from './common.js';

const config = readPageConfig();
const TEXT = {
  en: {
    'nav.homelab': 'Homelab', 'nav.minecraft': 'Minecraft',
    eyebrow: 'TAILNET · PRIVATE', title: 'Homelab',
    desc: 'Your services, in one place.', refresh: 'Refresh', checked: 'Updated',
    status_online: 'Online', status_offline: 'Offline', status_degraded: 'Degraded', status_starting: 'Starting', status_restricted: 'Restricted', status_planned: 'Coming later', status_demo: 'Demo', status_unknown: 'Unknown',
    access_public_funnel: 'Public page', access_tailnet: 'Tailnet', access_restricted: 'Restricted', access_planned: 'Planned',
    open: 'Open service', openMinecraft: 'Minecraft details', noLink: 'No link available',
    panel_minecraft: 'Minecraft', panel_snapotter: 'Snapotter', panel_crafty: 'Crafty', panel_admin: 'Admin', panel_samba: 'File sharing',
    description_minecraft: 'Minecraft server status, address, versions, and mod profiles.',
    description_snapotter: 'Snapotter is a backup snapshot manager for your tailnet services – automated, versioned backups of your containers and data.',
    description_crafty: 'Crafty Controller is your Minecraft server management panel – start/stop, console, backups and scheduling.',
    description_admin: 'ZimaOS admin panel. Access is restricted – authentication is handled by the panel itself.',
    description_samba: 'Connect to shared folders over SMB – addresses, paths and the web file browser.',
    adminLink: 'Panel', craftyStatus: 'Crafty', changePassword: 'Change password',
    players: 'players', version: 'Version', address: 'Address',
    restricted: 'Restricted — not accessible for anyone.',
    sambaTitle: 'File sharing', sambaText: 'Connect to the shared folders on your home server over SMB.',
    windows: 'Windows', macLinux: 'macOS / Linux',
    sambaWindows: '\\\\lumpacivagabundus\\<share>', sambaMacLinux: 'smb://lumpacivagabundus/<share>',
    sambaPaths: 'Available paths', sambaPathFamily: '/family', sambaPathFilms: '/films', sambaPathUser: '/<username>',
    sambaWeb: 'Web interface (IceWhale Files)',
    footerLeft: `${config.siteName} · Tailnet`, footerRight: 'Private dashboard',
  },
  cs: {
    'nav.homelab': 'Homelab', 'nav.minecraft': 'Minecraft',
    eyebrow: 'TAILNET · SOUKROMÉ', title: 'Homelab',
    desc: 'Služby přehledně na jednom místě.', refresh: 'Obnovit', checked: 'Aktualizováno',
    status_online: 'Online', status_offline: 'Offline', status_degraded: 'Problém', status_starting: 'Startuje', status_restricted: 'Omezeno', status_planned: 'Připravujeme', status_demo: 'Ukázka', status_unknown: 'Neznámý',
    access_public_funnel: 'Veřejná stránka', access_tailnet: 'Tailnet', access_restricted: 'Omezeno', access_planned: 'Plánováno',
    open: 'Otevřít službu', openMinecraft: 'Detail Minecraftu', noLink: 'Odkaz není dostupný',
    panel_minecraft: 'Minecraft', panel_snapotter: 'Snapotter', panel_crafty: 'Crafty', panel_admin: 'Admin', panel_samba: 'Sdílení souborů',
    description_minecraft: 'Stav serveru, adresa, verze a varianty modů.',
    description_snapotter: 'Snapotter je správce záloh na vašem tailnetu – automatizované verzované zálohy kontejnerů a dat.',
    description_crafty: 'Crafty Controller je panel pro správu Minecraft serveru – start/stop, konzole, zálohy a plánování.',
    description_admin: 'Admin panel ZimaOS. Přístup je omezen – autentizaci řeší samotný panel.',
    description_samba: 'Připojte se ke sdíleným složkám přes SMB – adresy, cesty a webový prohlížeč souborů.',
    adminLink: 'Panel', craftyStatus: 'Crafty', changePassword: 'Změnit heslo',
    players: 'hráčů', version: 'Verze', address: 'Adresa',
    restricted: 'Omezeno — není přístupné pro nikoho.',
    sambaTitle: 'Sdílení souborů', sambaText: 'Připojte se ke sdíleným složkám na vašem domácím serveru přes SMB.',
    windows: 'Windows', macLinux: 'macOS / Linux',
    sambaWindows: '\\\\lumpacivagabundus\\<sdílení>', sambaMacLinux: 'smb://lumpacivagabundus/<sdílení>',
    sambaPaths: 'Dostupné cesty', sambaPathFamily: '/family', sambaPathFilms: '/films', sambaPathUser: '/<uživatel>',
    sambaWeb: 'Webové rozhraní (IceWhale Files)',
    footerLeft: `${config.siteName} · Tailnet`, footerRight: 'Soukromý dashboard',
  },
};

let lang = getInitialLang(config.defaultLang);
let statusData = null;
let activeTab = 'minecraft';
let selectedMinecraftId = new URLSearchParams(location.search).get('server') || '';
const TAB_ORDER = ['minecraft', 'snapotter', 'samba'];
function t(key) { return TEXT[lang][key] ?? TEXT.en[key] ?? key; }
function servicesFor(id) { return (statusData?.services || []).filter((item) => item.id === id); }
function service(id) { return servicesFor(id).find((item) => item.serverId === selectedMinecraftId) || servicesFor(id)[0]; }
function updateFooter() {
  const left = document.getElementById('footer-left'); const right = document.getElementById('footer-right');
  if (left) left.textContent = t('footerLeft'); if (right) right.textContent = t('footerRight');
}
function badgeClass(status) {
  if (status === 'online') return 'badge-online';
  if (status === 'offline' || status === 'degraded') return 'badge-offline';
  if (status === 'restricted') return 'badge-restricted';
  if (status === 'starting' || status === 'demo') return 'badge-warn';
  return 'badge-muted';
}
function tabDot(id) {
  const svc = service(id);
  if (!svc) return '<span class="tab-status-dot badge-muted"></span>';
  if (svc.status === 'not_configured') return '';
  return `<span class="tab-status-dot ${badgeClass(svc.status)}"></span>`;
}
function tabIcon(id) {
  if (id === 'minecraft') return ICONS.cube;
  if (id === 'snapotter') return ICONS.camera;
  if (id === 'crafty') return ICONS.sliders;
  if (id === 'admin') return ICONS.lock;
  return ICONS.folder;
}
function renderMinecraftPanel(svc) {
  const profiles = config.mcServers || [];
  const selected = profiles.find((s) => s.id === selectedMinecraftId) || profiles[0];
  selectedMinecraftId = selected?.id || '';
  const crafty = (statusData?.services || []).find((s) => s.id === 'crafty');
  const detail = svc?.detail || {};
  const addr = svc?.displayHost || selected?.address || config.mc.primaryAddress || '—';
  const ver = detail.version || selected?.minecraftVersion || config.mc.version || '—';
  const status = svc?.status || 'unknown';
  const addressSafe = esc(addr);
  return `<div class="dashboard-panel stack-md">
    ${profiles.length > 1 ? `<div class="server-switcher" role="group" aria-label="Minecraft servers">${profiles.map((item) => `<button type="button" class="server-option" data-minecraft-id="${esc(item.id)}" aria-pressed="${item.id === selectedMinecraftId ? 'true' : 'false'}">${esc(item.name)}</button>`).join('')}</div>` : ''}
    <div class="service-head"><div class="stack-sm"><span class="stat-label">Minecraft</span><h2 class="section-title">${esc(selected?.name || svc?.name || config.mc.serverName)}</h2><p class="section-sub">${esc(t('description_minecraft'))}</p></div><span class="badge ${badgeClass(status)}"><span class="badge-dot"></span>${esc(t(`status_${status}`))}</span></div>
    <div class="grid-stats"><div class="stat-tile"><span class="stat-label">${esc(t('address'))}</span><span class="stat-value" style="font-size:.9rem;word-break:break-all">${addressSafe}</span></div><div class="stat-tile"><span class="stat-label">${esc(t('version'))}</span><span class="stat-value">${esc(ver)}</span></div><div class="stat-tile"><span class="stat-label">${esc(t('players'))}</span><span class="stat-value">${detail.online !== undefined && detail.maxPlayers ? `${detail.online} / ${detail.maxPlayers}` : '—'}</span></div></div>
    <div class="hero-actions"><a class="btn btn-primary" href="/minecraft">${ICONS.cube}<span>${esc(t('openMinecraft'))}</span>${ICONS.arrowRight}</a>${svc?.href ? `<a class="btn" href="${esc(svc.href)}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>${esc(t('open'))}</span></a>` : ''}</div>
    <div class="crafty-status"><span class="tab-status-dot ${badgeClass(crafty?.status || 'unknown')}"></span><span>${esc(t('craftyStatus'))}: ${esc(t(`status_${crafty?.status || 'unknown'}`))}</span></div>
    <p class="service-meta">${esc(t('checked'))}: ${esc(formatTime(statusData?.checkedAt, lang))}</p>
  </div>`;
}
function renderServicePanel(id) {
  if (id === 'minecraft') return renderMinecraftPanel(service(id));
  if (id === 'samba') return `<div class="dashboard-panel stack-md"><div class="service-head"><div class="stack-sm"><span class="stat-label">${esc(t('panel_samba'))}</span><h2 class="section-title">${esc(t('sambaTitle'))}</h2><p class="section-sub">${esc(t('sambaText'))}</p></div></div><div class="grid-2"><div class="stat-tile"><span class="stat-label">${esc(t('windows'))}</span><code style="word-break:break-all">${esc(t('sambaWindows'))}</code></div><div class="stat-tile"><span class="stat-label">${esc(t('macLinux'))}</span><code style="word-break:break-all">${esc(t('sambaMacLinux'))}</code></div></div><div class="stat-tile"><span class="stat-label">${esc(t('sambaPaths'))}</span><div class="row-wrap">${['sambaPathFamily', 'sambaPathFilms', 'sambaPathUser'].map((key) => `<code style="word-break:break-all">${esc(t(key))}</code>`).join('')}</div></div><div class="hero-actions"><a class="btn btn-primary" href="https://panel.internal/modules/icewhale_files" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>${esc(t('sambaWeb'))}</span></a><a class="btn" href="https://panel.internal" target="_blank" rel="noopener noreferrer">${ICONS.lock}<span>${esc(t('changePassword'))}</span></a></div></div>`;
  const svc = service(id);
  const status = svc?.status || 'unknown';
  const title = svc?.name || t(`panel_${id}`);
  const host = svc?.displayHost || '—';
  return `<div class="dashboard-panel stack-md"><div class="service-head"><div class="stack-sm"><span class="stat-label">${esc(t(`panel_${id}`))}</span><h2 class="section-title">${esc(title)}</h2><p class="section-sub">${esc(t(`description_${id}`))}</p></div><span class="badge ${badgeClass(status)}"><span class="badge-dot"></span>${esc(t(`status_${status}`))}</span></div><div class="stat-tile"><span class="stat-label">${esc(lang === 'cs' ? 'Adresa' : 'Address')}</span><span class="address-text">${esc(host)}</span></div><div class="hero-actions">${svc?.href ? `<a class="btn btn-primary" href="${esc(svc.href)}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>${esc(t('open'))}</span></a>` : `<span class="subtle small">${esc(t('noLink'))}</span>`}</div>${typeof svc?.latencyMs === 'number' ? `<p class="service-meta">${svc.latencyMs} ms · ${esc(t('checked'))}: ${esc(formatTime(statusData?.checkedAt, lang))}</p>` : ''}</div>`;
}
function render() {
  updateFooter();
  const app = document.getElementById('app'); if (!app) return;
  app.innerHTML = `<div class="stack-md"><div class="section-head"><div class="stack-sm"><span class="eyebrow">${ICONS.shield} ${esc(t('eyebrow'))}</span><h1 class="hero-title">${esc(t('title'))}</h1><p class="section-sub">${esc(t('desc'))}</p></div><button class="btn" id="homelab-refresh">${ICONS.refresh}<span>${esc(t('refresh'))}</span></button></div><section class="dashboard-shell"><div class="dashboard-tabs" role="tablist" aria-label="Homelab services">${TAB_ORDER.map((id) => `<button type="button" class="dashboard-tab" role="tab" data-service-tab="${id}" aria-selected="${activeTab === id ? 'true' : 'false'}">${tabIcon(id)}<span>${esc(t(`panel_${id}`))}</span>${tabDot(id)}</button>`).join('')}<a class="dashboard-tab admin-link" href="${esc(config.services.adminUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open admin panel">${tabIcon('admin')}<span>${t('adminLink')}</span>${tabDot('admin')}</a></div><div id="service-panel" role="tabpanel">${renderServicePanel(activeTab)}</div></section><p class="service-meta">${esc(t('checked'))}: ${esc(formatTime(statusData?.checkedAt, lang))}</p></div>`;
  for (const button of document.querySelectorAll('[data-service-tab]')) button.addEventListener('click', () => { activeTab = button.dataset.serviceTab; render(); });
  for (const button of document.querySelectorAll('[data-minecraft-id]')) button.addEventListener('click', () => { selectedMinecraftId = button.dataset.minecraftId; const url = new URL(location.href); url.searchParams.set('server', selectedMinecraftId); history.replaceState({}, '', url); render(); });
  document.getElementById('homelab-refresh')?.addEventListener('click', fetchStatus);
}
async function fetchStatus() {
  try { const response = await fetch(config.statusEndpoint, { cache: 'no-store' }); if (!response.ok) throw new Error('status'); statusData = await response.json(); }
  catch { /* Keep dashboard shell usable with unavailable/unknown service values. */ }
  render();
}
initTheme();
initLangToggle(lang, (next) => { lang = next; render(); });
render();
fetchStatus();
setInterval(fetchStatus, 30000);
