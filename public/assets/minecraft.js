import {
  ICONS,
  copyText,
  esc,
  formatTime,
  getInitialLang,
  initLangToggle,
  initTheme,
  readPageConfig,
} from './common.js';
import { CLIENT_VARIANTS, DATAPACKS, SERVER_MODS } from './mc-data.js';

const config = readPageConfig();
const isPrivate = config.surface === 'private';

const TEXT = {
  en: {
    'nav.minecraft': 'Minecraft',
    eyebrow: 'Vanilla+ Survival · Fabric',
    title: 'Minecraft Server',
    desc: 'Friendly Vanilla+ Fabric server hosted at home. Play with a pure vanilla client or add one of the optional client mod setups below.',
    uptimeNote: 'Runs on home hardware — brief internet or power outages can happen occasionally.',
    primaryAddr: 'Primary address (recommended)',
    altAddr: 'Alternative address',
    copy: 'Copy',
    copied: 'Copied!',
    craftyBtn: 'Open Crafty Panel',
    refresh: 'Refresh',
    liveStatus: 'Server status',
    players: 'Players',
    version: 'Version',
    loader: 'Loader',
    checked: 'Updated',
    cpu: 'CPU',
    memory: 'Memory',
    world: 'World size',
    state_online: 'Online',
    state_offline: 'Offline',
    state_starting: 'Starting',
    state_updating: 'Updating',
    state_crashed: 'Crashed',
    state_unavailable: 'Status unavailable',
    state_unknown: 'Demo preview',
    demoNotice: 'Crafty Controller API is not connected yet. Configure CRAFTY_URL, CRAFTY_TOKEN, and CRAFTY_SERVER_ID in .env to pull live status.',
    playersHidden: 'Player list is hidden on the public page.',
    playersNone: 'No players online right now.',
    playersUnavailable: 'Player names were not provided by the server.',
    authTitle: 'Offline / non-premium accounts',
    authDesc: 'For security, players without a paid Minecraft account register a local password using EasyAuth. Ask the admin for the global server password before registering.',
    authReg: 'First join:',
    authLogin: 'Returning players:',
    variantsTitle: 'Client mod setup variants',
    variantsSub: 'Choose how lightweight or upgraded you want your Minecraft client to be. All variants connect to the same world.',
    variantModsLabel: 'Mods in this tier',
    variantIncludesLabel: 'What works out of the box',
    installTitle: 'How to install Fabric client mods',
    installSteps: [
      {
        title: 'Install Fabric Loader',
        body: 'Download the installer from fabricmc.net and run it (double-click) for Minecraft 26.1.2. Do not put the installer inside the mods folder.',
      },
      {
        title: 'Create your mods folder',
        body: 'Windows: %AppData%\\.minecraft\\mods  ·  macOS: ~/Library/Application Support/minecraft/mods',
      },
      {
        title: 'Add Fabric API',
        body: 'Download Fabric API (.jar) from Modrinth for Fabric 26.1.2 and place it into the mods folder.',
      },
      {
        title: 'Pick your client mods & check keybinds',
        body: 'Add client-side Fabric mods matching 26.1.2. Check Options → Controls → Keybinds (notably M conflicts between Simple Voice Chat mute and Xaero’s World Map).',
      },
    ],
    installHelp: 'Need help setting up mods? Message',
    serverTitle: "What's on the server",
    serverSub: 'Exact server-side mods and Vanilla Tweaks datapacks running on 26.1.2 Fabric.',
    searchPlaceholder: 'Filter mods or datapacks…',
    cat_all: 'All',
    cat_gameplay: 'Vanilla+',
    cat_support: 'Mod Support',
    cat_optimization: 'Optimization',
    cat_admin: 'Admin',
    cat_datapacks: 'Datapacks',
    verifyBadge: 'Check',
    skinsNote: 'SkinsRestorer is currently skipped because it is not available for Minecraft 26.1.2.',
    emptyFilter: 'No mods or datapacks match your filter.',
    datapackBadge: 'Vanilla Tweaks',
    footerLeft: isPrivate ? `${config.siteName} · Tailnet view` : `${config.siteName} · Minecraft Vanilla+`,
    footerRight: 'Fabric 26.1.2',
  },
  cs: {
    'nav.minecraft': 'Minecraft',
    eyebrow: 'Vanilla+ Survival · Fabric',
    title: 'Minecraft server',
    desc: 'Domácí Vanilla+ Fabric server. Připojit se můžeš s čistou vanilla hrou, nebo si vybrat jednu z doporučených sad modů na klientu níže.',
    uptimeNote: 'Server běží doma — občas může dojít k krátkému výpadku internetu nebo elektřiny, předem díky za trpělivost.',
    primaryAddr: 'Hlavní adresa (doporučeno)',
    altAddr: 'Alternativní adresa',
    copy: 'Kopírovat',
    copied: 'Zkopírováno!',
    craftyBtn: 'Otevřít Crafty panel',
    refresh: 'Obnovit',
    liveStatus: 'Stav serveru',
    players: 'Hráči',
    version: 'Verze',
    loader: 'Loader',
    checked: 'Aktualizováno',
    cpu: 'CPU',
    memory: 'Paměť',
    world: 'Velikost světa',
    state_online: 'Online',
    state_offline: 'Offline',
    state_starting: 'Startuje',
    state_updating: 'Aktualizuje se',
    state_crashed: 'Spadl',
    state_unavailable: 'Stav nedostupný',
    state_unknown: 'Ukázkový režim',
    demoNotice: 'Crafty Controller API ještě není připojené. Nastav CRAFTY_URL, CRAFTY_TOKEN a CRAFTY_SERVER_ID v .env pro živý stav.',
    playersHidden: 'Seznam hráčů je na veřejné stránce skrytý.',
    playersNone: 'Momentálně tu nikdo nehraje.',
    playersUnavailable: 'Server neposkytl seznam jmen hráčů.',
    authTitle: 'Offline / neplacené účty',
    authDesc: 'Z bezpečnostních důvodů si hráči bez placeného Minecraftu musí vytvořit lokální účet přes EasyAuth. Globální heslo pro registraci si vyžádej u admina.',
    authReg: 'První připojení:',
    authLogin: 'Další přihlášení:',
    variantsTitle: 'Varianty modů na klientu',
    variantsSub: 'Vyber si, jestli chceš čistou vanillu, základní Vanilla+ balíček, shadery nebo plnou sestavu. Všechny se připojí do stejného světa.',
    variantModsLabel: 'Mody v této variantě',
    variantIncludesLabel: 'Co funguje automaticky',
    installTitle: 'Jak nainstalovat client-side mody',
    installSteps: [
      {
        title: 'Nainstaluj Fabric Loader',
        body: 'Stáhni instalátor z fabricmc.net a spusť ho dvojklikem pro verzi 26.1.2. Nedávej instalátor do složky mods!',
      },
      {
        title: 'Vytvoř složku mods',
        body: 'Windows: %AppData%\\.minecraft\\mods  ·  macOS: ~/Library/Application Support/minecraft/mods',
      },
      {
        title: 'Přidej Fabric API',
        body: 'Stáhni Fabric API (.jar) z Modrinth pro Fabric 26.1.2 a vlož ho do složky mods.',
      },
      {
        title: 'Přidej mody a zkontroluj klávesy',
        body: 'Hledej client-side Fabric mody pro 26.1.2. Projdi Options → Controls → Keybinds (klávesa M koliduje mezi mute ve Voice Chatu a mapou).',
      },
    ],
    installHelp: 'Když budeš mít problém, napiš na Discordu:',
    serverTitle: 'Co běží na serveru',
    serverSub: 'Přehled serverových modů a Vanilla Tweaks datapacků pro 26.1.2 Fabric.',
    searchPlaceholder: 'Hledat mod nebo datapack…',
    cat_all: 'Vše',
    cat_gameplay: 'Vanilla+',
    cat_support: 'Podpora modů',
    cat_optimization: 'Optimalizace',
    cat_admin: 'Admin',
    cat_datapacks: 'Datapacky',
    verifyBadge: 'Zkontrolovat',
    skinsNote: 'SkinsRestorer momentálně není dostupný pro Minecraft 26.1.2.',
    emptyFilter: 'Žádný mod ani datapack neodpovídá filtru.',
    datapackBadge: 'Vanilla Tweaks',
    footerLeft: isPrivate ? `${config.siteName} · Tailnet pohled` : `${config.siteName} · Minecraft Vanilla+`,
    footerRight: 'Fabric 26.1.2',
  },
};

let lang = getInitialLang(config.defaultLang);
let activeVariant = 'recommended';
let activeCategory = 'all';
let searchQuery = '';
let statusData = null;
let serverProfiles = [];
let selectedServerId = new URLSearchParams(location.search).get('server') || '';
let activeMcTab = 'overview';

function selectedServer() {
  return serverProfiles.find((server) => server.id === selectedServerId) || serverProfiles[0] || {
    id: 'survival', name: config.mc.serverName, address: config.mc.primaryAddress,
    alternateAddress: config.mc.altAddress, minecraftVersion: config.mc.version,
    loader: config.mc.loader, mods: SERVER_MODS, datapacks: DATAPACKS,
    description: { en: '', cs: '' },
  };
}

function t(key) {
  return TEXT[lang][key] ?? TEXT.en[key] ?? key;
}

function updateStaticChrome() {
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (TEXT[lang][key]) el.textContent = TEXT[lang][key];
  }
  const fl = document.getElementById('footer-left');
  const fr = document.getElementById('footer-right');
  if (fl) fl.textContent = t('footerLeft');
  if (fr) fr.textContent = t('footerRight');
}

function stateBadgeClass(state) {
  if (state === 'online') return 'badge-online';
  if (state === 'offline' || state === 'crashed') return 'badge-offline';
  if (state === 'starting' || state === 'updating' || state === 'unknown') return 'badge-warn';
  return 'badge-muted';
}

function renderStatusPanel() {
  const s = statusData || {
    source: 'demo',
    state: 'unknown',
    online: null,
    maxPlayers: null,
    players: [],
    version: config.mc.version,
    loader: config.mc.loader,
    updatedAt: null,
    metrics: null,
  };

  const stateLabel = t(`state_${s.state}`) || s.state;
  const playersVal =
    s.online !== null && s.maxPlayers !== null
      ? `${s.online} / ${s.maxPlayers}`
      : s.online !== null
        ? String(s.online)
        : '—';

  const playersBlock =
    s.state === 'online'
      ? Array.isArray(s.players) && s.players.length > 0
        ? `<div class="player-list">${s.players.map((p) => `<span class="tag">${esc(p)}</span>`).join('')}</div>`
        : s.playersVisible === false
          ? `<p class="subtle small">${esc(t('playersHidden'))}</p>`
          : s.online > 0
            ? `<p class="subtle small">${esc(t('playersUnavailable'))}</p>`
            : `<p class="subtle small">${esc(t('playersNone'))}</p>`
      : '';

  const privateMetrics =
    isPrivate && s.metrics
      ? `
        <div class="grid-stats">
          <div class="stat-tile">
            <span class="stat-label">${esc(t('cpu'))}</span>
            <span class="stat-value">${s.metrics.cpu !== null ? `${esc(s.metrics.cpu)}%` : '—'}</span>
          </div>
          <div class="stat-tile">
            <span class="stat-label">${esc(t('memory'))}</span>
            <span class="stat-value">${esc(s.metrics.memory || '—')}</span>
          </div>
          <div class="stat-tile">
            <span class="stat-label">${esc(t('world'))}</span>
            <span class="stat-value">${esc(s.metrics.worldSize || '—')}</span>
          </div>
        </div>`
      : '';

  return `
    <div class="card status-panel">
      <div class="status-header">
        <div>
          <span class="stat-label">${esc(t('liveStatus'))}</span>
          <h2 class="service-name" style="margin-top:0.2rem">${esc(config.mc.serverName)}</h2>
        </div>
        <span class="badge ${stateBadgeClass(s.state)}">
          <span class="badge-dot" aria-hidden="true"></span>
          ${esc(stateLabel)}
        </span>
      </div>

      ${s.source === 'demo' ? `<div class="notice notice-warn"><span class="notice-icon">${ICONS.info}</span><p class="small">${esc(t('demoNotice'))}</p></div>` : ''}

      <div class="grid-stats">
        <div class="stat-tile">
          <span class="stat-label">${esc(t('players'))}</span>
          <span class="stat-value">${esc(playersVal)}</span>
        </div>
        <div class="stat-tile">
          <span class="stat-label">${esc(t('version'))}</span>
          <span class="stat-value">${esc(s.version || config.mc.version)}</span>
          <span class="stat-sub">${esc(s.loader || config.mc.loader)}</span>
        </div>
      </div>

      ${playersBlock}
      ${privateMetrics}

      <div class="service-footer">
        <span class="service-meta">${esc(t('checked'))}: ${esc(formatTime(s.updatedAt, lang))}</span>
        <button type="button" class="btn btn-ghost" id="mc-refresh">
          ${ICONS.refresh}
          <span>${esc(t('refresh'))}</span>
        </button>
      </div>
    </div>
  `;
}

function renderVariantContent() {
  const variant = CLIENT_VARIANTS.find((v) => v.id === activeVariant) || CLIENT_VARIANTS[0];
  const variantIndex = CLIENT_VARIANTS.indexOf(variant);
  const selectedMods = CLIENT_VARIANTS.slice(0, variantIndex + 1).flatMap((v) => v.mods);
  if (selectedMods.length === 0) {
    return `
      <div class="stack-md">
        <p class="muted">${esc(variant.intro[lang])}</p>
        <div class="stack-sm">
          <span class="stat-label">${esc(t('variantIncludesLabel'))}</span>
          <ul class="stack-sm">
            ${variant.includes[lang]
              .map(
                (item) => `
                  <li class="row" style="align-items:flex-start;font-size:0.93rem;">
                    <span style="color:var(--accent);margin-top:0.15rem;flex-shrink:0;">${ICONS.check}</span>
                    <span>${esc(item)}</span>
                  </li>`,
              )
              .join('')}
          </ul>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack-md">
      <p class="muted">${esc(variant.intro[lang])}</p>
      <div class="grid-3">
        ${selectedMods
          .map(
            (m) => `
              <article class="mod-card">
                <div class="mod-card-head">
                  <h3 class="mod-name">${esc(m.name)}</h3>
                  ${m.url ? `<a class="mod-link" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">Modrinth ${ICONS.external}</a>` : ''}
                </div>
                <p class="mod-desc">${esc(m.role[lang])}</p>
                ${m.highlight?.[lang] ? `<p class="highlight-note">${esc(m.highlight[lang])}</p>` : ''}
                <div class="mod-meta">
                  ${m.note?.[lang] ? `<span class="tag">${esc(m.note[lang])}</span>` : ''}
                </div>
              </article>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderServerItems() {
  const q = searchQuery.trim().toLowerCase();
  const profile = selectedServer();
  const combined = [
    ...(profile.mods || SERVER_MODS).map((m) => ({
      kind: 'mod',
      category: m.category,
      name: m.name,
      file: m.file,
      url: m.url,
      verify: Boolean(m.verify),
      desc: typeof m.desc === 'string' ? m.desc : (m.desc?.[lang] || m.desc?.en || ''),
      badge: t(`cat_${m.category}`),
    })),
    ...(profile.datapacks || DATAPACKS).map((d) => ({
      kind: 'datapack',
      category: 'datapacks',
      name: d.name,
      file: d.file,
      url: 'https://vanillatweaks.net/picker/datapacks/',
      verify: false,
      desc: typeof d.desc === 'string' ? d.desc : (d.desc?.[lang] || d.desc?.en || ''),
      badge: t('datapackBadge'),
      extraUrl: d.extraUrl,
      extraLabel: d.extraLabel?.[lang],
    })),
  ];

  const filtered = combined.filter((item) => {
    if (activeCategory !== 'all' && item.category !== activeCategory) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.file.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    return `<div class="notice"><p>${esc(t('emptyFilter'))}</p></div>`;
  }

  return `
    <div class="grid-3">
      ${filtered
        .map(
          (item) => `
            <article class="mod-card">
              <div class="mod-card-head">
                <h3 class="mod-name">${esc(item.name)}</h3>
                        ${item.url ? `<a class="mod-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${item.kind === 'datapack' ? 'VT' : 'Modrinth'} ${ICONS.external}</a>` : ''}
              </div>
              <p class="mod-desc">${esc(item.desc)}</p>
              ${item.highlight ? `<p class="highlight-note">${esc(item.highlight)}</p>` : ''}
              <div class="mod-meta">
                <span class="tag">${esc(item.badge)}</span>
                ${item.verify ? `<span class="badge badge-warn" style="padding:0.15rem 0.5rem;font-size:0.72rem;">${esc(t('verifyBadge'))}</span>` : ''}
                ${item.extraUrl ? `<a class="tag" style="color:var(--accent);border-color:var(--accent-border);" href="${esc(item.extraUrl)}" target="_blank" rel="noopener noreferrer">${esc(item.extraLabel)}</a>` : ''}
              </div>
              <span class="subtle" style="font-family:var(--font-mono);font-size:0.72rem;word-break:break-all;">${esc(item.file)}</span>
            </article>`,
        )
        .join('')}
    </div>
  `;
}

function render() {
  updateStaticChrome();
  const app = document.getElementById('app');
  if (!app) return;
  const profile = selectedServer();
  const labels = lang === 'cs'
    ? { overview: 'Server', client: 'Client setup', mods: 'Server mods', serverIntro: 'Připojení a živý stav vybraného serveru.', clientIntro: 'Volitelné mody pro klienta. Vyber jen to, co chceš používat.', modsIntro: 'Přesný seznam modů a datapacků pro tento server.', noServers: 'Zatím není nakonfigurovaný žádný server.', choose: 'Server', }
    : { overview: 'Server', client: 'Client setup', mods: 'Server mods', serverIntro: 'Connection details and live status for this server.', clientIntro: 'Optional client mods. Choose only what you want to use.', modsIntro: 'The exact mods and datapacks configured for this server.', noServers: 'No Minecraft server is configured yet.', choose: 'Server', };
  const profileList = serverProfiles.length ? serverProfiles : [profile];
  const craftyAction = isPrivate && config.mc.craftyUrl
    ? `<a class="btn btn-soft" href="${esc(config.mc.craftyUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.sliders}<span>${esc(t('craftyBtn'))}</span>${ICONS.external}</a>` : '';
  const tabNames = [['overview', labels.overview], ['mods', labels.mods]];
  const appTitle = profile.name || config.mc.serverName;
  const description = typeof profile.description === 'string' ? profile.description : (profile.description?.[lang] || profile.description?.en || t('desc'));

  app.innerHTML = `
    <div class="stack-md">
      <section class="section-head">
        <div class="stack-sm">
          <span class="eyebrow">${ICONS.cube} ${esc(profile.loader)}</span>
          <h1 class="hero-title">${esc(appTitle)}</h1>
          <p class="section-sub">${esc(description)}</p>
        </div>
        ${craftyAction}
      </section>

      <section class="card stack-sm" aria-label="${esc(labels.choose)}">
        <span class="stat-label">${esc(labels.choose)}</span>
        <div class="server-switcher" role="group" aria-label="${esc(labels.choose)}">
          ${profileList.map((server) => `<button type="button" class="server-option" data-server-id="${esc(server.id)}" aria-pressed="${server.id === profile.id && activeMcTab !== 'client' ? 'true' : 'false'}">${esc(server.name)}</button>`).join('')}
          <button type="button" class="server-option" data-open-client-setup="true" aria-pressed="${activeMcTab === 'client' ? 'true' : 'false'}">${esc(labels.client)}</button>
        </div>
      </section>

      <section class="dashboard-shell">
        ${activeMcTab === 'client' ? '' : `<div class="dashboard-tabs" role="tablist" aria-label="Minecraft server sections">
          ${tabNames.map(([id, name]) => `<button type="button" class="dashboard-tab" role="tab" data-mc-tab="${id}" aria-selected="${activeMcTab === id ? 'true' : 'false'}">${esc(name)}</button>`).join('')}
        </div>`}
        <div class="dashboard-panel" role="tabpanel" id="mc-tab-panel">
          ${activeMcTab === 'overview' ? renderServerOverview(profile, labels) : activeMcTab === 'client' ? renderClientSetup() : renderModsDashboard(profile, labels)}
        </div>
      </section>
      <p class="subtle small">${esc(t('uptimeNote'))}</p>
    </div>`;
  bindEvents();
}

function allowedClientNames(profile) {
  const allowed = Array.isArray(profile.allowedClients) ? profile.allowedClients : CLIENT_VARIANTS.map((v) => v.id);
  return allowed.map((id) => CLIENT_VARIANTS.find((v) => v.id === id)?.title[lang] || id);
}

function renderServerOverview(profile, labels) {
  const s = statusData || { source: 'demo', state: 'unknown', online: null, maxPlayers: null, players: [], version: profile.minecraftVersion, loader: profile.loader, updatedAt: null, metrics: null };
  const stateLabel = t(`state_${s.state}`) || s.state;
  const playerCount = s.online !== null && s.maxPlayers !== null ? `${s.online} / ${s.maxPlayers}` : s.online !== null ? String(s.online) : '—';
  const addressRow = (address, label, primary = false) => address ? `<div class="address-row"><div class="address-meta"><span class="address-label">${esc(label)}</span><span class="address-text">${esc(address)}</span></div><button type="button" class="btn ${primary ? 'btn-primary' : ''}" data-copy="${esc(address)}">${ICONS.copy}<span>${esc(t('copy'))}</span></button></div>` : '';
  return `<div class="grid-2">
    <div class="stack-md">
      ${addressRow(profile.address, lang === 'cs' ? 'Hlavní adresa' : 'Primary address', true)}
      ${addressRow(profile.alternateAddress, lang === 'cs' ? 'Alternativní adresa' : 'Alternative address')}
      ${s.source === 'demo' ? `<div class="notice notice-warn"><span class="notice-icon">${ICONS.info}</span><p class="small">${esc(t('demoNotice'))}</p></div>` : ''}
      <div class="card"><div class="status-header"><div><span class="stat-label">${esc(t('liveStatus'))}</span><h2 class="service-name">${esc(profile.name)}</h2></div><span class="badge ${stateBadgeClass(s.state)}"><span class="badge-dot"></span>${esc(stateLabel)}</span></div>
        <div class="grid-stats"><div class="stat-tile"><span class="stat-label">${esc(t('players'))}</span><span class="stat-value">${esc(playerCount)}</span></div><div class="stat-tile"><span class="stat-label">${esc(t('version'))}</span><span class="stat-value">${esc(profile.minecraftVersion)}</span><span class="stat-sub">${esc(profile.loader)}</span></div></div>
        ${s.state === 'online' && s.players?.length ? `<div class="player-list">${s.players.map((player) => `<span class="tag">${esc(player)}</span>`).join('')}</div>` : ''}
        <div class="service-footer"><span class="service-meta">${esc(t('checked'))}: ${esc(formatTime(s.updatedAt, lang))}</span><button type="button" class="btn btn-ghost" id="mc-refresh">${ICONS.refresh}<span>${esc(t('refresh'))}</span></button></div>
      </div>
      <div class="notice notice-info"><span class="notice-icon">${ICONS.shield}</span><p class="small">${esc(t('authDesc'))} <strong>${esc(config.mc.adminContact)}</strong><br><code>/register &lt;global_password&gt; &lt;password&gt; &lt;password&gt;</code> · <code>/login &lt;password&gt;</code></p></div>
    </div>
    <div class="card"><div class="stack-sm"><h2 class="section-title">${lang === 'cs' ? 'Připojení' : 'Connect'}</h2><p class="section-sub">${esc(labels.serverIntro)}</p></div><div class="stack-sm"><span class="stat-label">${esc(t('version'))}</span><p>${esc(profile.minecraftVersion)} · ${esc(profile.loader)}</p></div><div class="stack-sm"><span class="stat-label">${lang === 'cs' ? 'Počet modů' : 'Server mods'}</span><p>${(profile.mods || []).length} mods · ${(profile.datapacks || []).length} datapacks</p></div><div class="stack-sm"><span class="stat-label">${lang === 'cs' ? 'Povolení klienti' : 'Allowed clients'}</span><p>${esc(allowedClientNames(profile).join(' · '))}</p><button type="button" class="btn btn-soft" data-open-client-setup="true">${esc(labels.client)}</button></div></div>
  </div>`;
}

function renderClientSetup() {
  const variant = CLIENT_VARIANTS.find((item) => item.id === activeVariant) || CLIENT_VARIANTS[0];
  const index = CLIENT_VARIANTS.indexOf(variant);
  const mods = CLIENT_VARIANTS.slice(0, index + 1).flatMap((item) => item.mods);
  return `<div class="stack-md"><div class="stack-sm"><h2 class="section-title">${esc(t('variantsTitle'))}</h2><p class="section-sub">${esc(t('variantsSub'))}</p></div>
    <div class="segmented" role="tablist" aria-label="${esc(t('variantsTitle'))}">${CLIENT_VARIANTS.map((item) => `<button type="button" class="seg-btn" role="tab" data-variant="${esc(item.id)}" aria-selected="${item.id === activeVariant ? 'true' : 'false'}"><span class="seg-title">${esc(item.title[lang])}<span class="tag">${esc(item.badge[lang])}</span></span><span class="seg-desc">${esc(item.summary[lang])}</span></button>`).join('')}</div>
    <div class="card"><div class="stack-md"><p class="muted">${esc(variant.intro[lang])}</p>${mods.length ? `<div class="grid-3">${mods.map((m) => `<article class="mod-card"><div class="mod-card-head"><h3 class="mod-name">${esc(m.name)}</h3>${m.url ? `<a class="mod-link" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">Modrinth ${ICONS.external}</a>` : ''}</div><p class="mod-desc">${esc(m.role[lang])}</p>${m.highlight?.[lang] ? `<p class="highlight-note">${esc(m.highlight[lang])}</p>` : ''}${m.note?.[lang] ? `<div class="mod-meta"><span class="tag">${esc(m.note[lang])}</span></div>` : ''}</article>`).join('')}</div>` : `<ul class="stack-sm">${variant.includes[lang].map((entry) => `<li class="notice">${ICONS.check}<span>${esc(entry)}</span></li>`).join('')}</ul>`}</div></div>
    <details class="accordion"><summary>${esc(t('installTitle'))}${ICONS.chevron}</summary><div class="accordion-body"><ol class="step-list">${t('installSteps').map((step, i) => `<li class="step-item"><span class="step-num">${i + 1}</span><div class="step-body"><h4>${esc(step.title)}</h4><p>${esc(step.body)}</p></div></li>`).join('')}</ol></div></details>
  </div>`;
}

function renderModsDashboard(profile, labels) {
  const mods = (profile.mods || []).map((mod) => ({ ...mod, kind: 'mod', desc: typeof mod.desc === 'string' ? mod.desc : (mod.desc?.[lang] || mod.desc?.en || '') }));
  const datapacks = (profile.datapacks || []).map((item) => ({ ...item, kind: 'datapack', category: 'datapacks', desc: typeof item.desc === 'string' ? item.desc : (item.desc?.[lang] || item.desc?.en || '') }));
  const all = [...mods, ...datapacks];
  const q = searchQuery.toLowerCase().trim();
  const filtered = all.filter((item) => (activeCategory === 'all' || item.category === activeCategory) && (!q || `${item.name} ${item.file || ''} ${item.desc}`.toLowerCase().includes(q)));
  const categories = ['all', ...new Set(all.map((item) => item.category).filter(Boolean)), ...(datapacks.length ? ['datapacks'] : [])].filter((value, i, arr) => arr.indexOf(value) === i);
  return `<div class="stack-md"><div class="stack-sm"><h2 class="section-title">${esc(t('serverTitle'))} · ${esc(profile.name)}</h2><p class="section-sub">${esc(labels.modsIntro)}</p></div>
    <div class="filter-bar"><div class="chip-row">${categories.map((category) => `<button type="button" class="chip" data-cat="${esc(category)}" aria-pressed="${category === activeCategory ? 'true' : 'false'}">${esc(t(`cat_${category}`) || category)}</button>`).join('')}</div><input type="search" class="search-input" id="mod-search" placeholder="${esc(t('searchPlaceholder'))}" value="${esc(searchQuery)}"></div>
    ${filtered.length ? `<div class="grid-3">${filtered.map((item) => `<article class="mod-card"><div class="mod-card-head"><h3 class="mod-name">${esc(item.name)}</h3>${item.url ? `<a class="mod-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${item.kind === 'datapack' ? 'VT' : 'Modrinth'} ${ICONS.external}</a>` : ''}</div><p class="mod-desc">${esc(item.desc)}</p>${item.highlight?.[lang] || item.highlight ? `<p class="highlight-note">${esc(typeof item.highlight === 'string' ? item.highlight : item.highlight[lang] || item.highlight.en)}</p>` : ''}<div class="mod-meta">${item.category ? `<span class="tag">${esc(item.category)}</span>` : ''}${item.verify ? `<span class="badge badge-warn">${esc(t('verifyBadge'))}</span>` : ''}</div>${item.file ? `<span class="subtle" style="font-family:var(--font-mono);font-size:.72rem;word-break:break-all">${esc(item.file)}</span>` : ''}</article>`).join('')}</div>` : `<div class="notice"><p>${esc(t('emptyFilter'))}</p></div>`}
  </div>`;
}

function bindEvents() {
  for (const button of document.querySelectorAll('[data-copy]')) button.addEventListener('click', () => copyText(button.dataset.copy, t('copied')));
  for (const button of document.querySelectorAll('[data-open-client-setup]')) button.addEventListener('click', () => { activeMcTab = 'client'; render(); });
  for (const button of document.querySelectorAll('[data-server-id]')) button.addEventListener('click', () => {
    selectedServerId = button.dataset.serverId;
    activeCategory = 'all'; searchQuery = '';
    activeMcTab = 'overview';
    const url = new URL(location.href); url.searchParams.set('server', selectedServerId); history.replaceState({}, '', url);
    fetchStatus().then(render);
  });
  for (const button of document.querySelectorAll('[data-mc-tab]')) button.addEventListener('click', () => {
    activeMcTab = button.dataset.mcTab;
    if (activeMcTab === 'mods') { activeCategory = 'all'; searchQuery = ''; }
    render();
  });
  for (const button of document.querySelectorAll('[data-variant]')) button.addEventListener('click', () => { activeVariant = button.dataset.variant; render(); });
  for (const button of document.querySelectorAll('[data-cat]')) button.addEventListener('click', () => { activeCategory = button.dataset.cat; render(); });
  const search = document.getElementById('mod-search');
  if (search) search.addEventListener('input', () => { searchQuery = search.value; const panel = document.getElementById('mc-tab-panel'); if (panel) panel.innerHTML = renderModsDashboard(selectedServer(), { modsIntro: lang === 'cs' ? 'Přesný seznam modů a datapacků pro tento server.' : 'The exact mods and datapacks configured for this server.' }); bindEvents(); document.getElementById('mod-search')?.focus(); document.getElementById('mod-search')?.setSelectionRange(searchQuery.length, searchQuery.length); });
  document.getElementById('mc-refresh')?.addEventListener('click', () => fetchStatus().then(render));
}

async function loadServers() {
  try {
    const response = await fetch(config.serverListEndpoint || '/api/mc/servers', { cache: 'no-store' });
    const data = await response.json();
    if (response.ok && Array.isArray(data.servers)) serverProfiles = data.servers;
  } catch { /* Keep the server fallback from render(). */ }
  if (!serverProfiles.some((server) => server.id === selectedServerId)) selectedServerId = serverProfiles[0]?.id || '';
}

async function fetchStatus() {
  const id = selectedServer().id;
  try {
    const response = await fetch(`${config.statusEndpoint}?server=${encodeURIComponent(id)}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    statusData = await response.json();
  } catch {
    statusData = { source: 'crafty', state: 'unavailable', online: null, maxPlayers: null, players: [], version: selectedServer().minecraftVersion, loader: selectedServer().loader, updatedAt: new Date().toISOString(), metrics: null };
  }
}

initTheme();
initLangToggle(lang, (next) => { lang = next; render(); });
await loadServers();
await fetchStatus();
render();
setInterval(async () => { await fetchStatus(); if (activeMcTab === 'overview') render(); }, 30000);
