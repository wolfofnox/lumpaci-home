export const CLIENT_VARIANTS = [
  {
    id: 'vanilla',
    title: { en: 'Vanilla Client', cs: 'Vanilla klient' },
    badge: { en: '0 installs', cs: '0 modů' },
    summary: {
      en: 'Join straight from the official launcher with zero client mods.',
      cs: 'Připojíš se rovnou z oficiálního launcheru bez jakýchkoliv modů.',
    },
    intro: {
      en: 'Everything important runs server-side. Select Minecraft 26.1.2, add the server address, and play immediately.',
      cs: 'Vše důležité běží na serveru. Vyber Minecraft 26.1.2, přidej adresu serveru a můžeš hned hrát.',
    },
    includes: {
      en: [
        'Armored Elytra combining & protection works (default chestplate/elytra visuals)',
        'All 10 Vanilla Tweaks datapacks (Coords HUD, Armor Statues, XP bottling, Mob heads…)',
        '/stats top leaderboard command & snow falling under trees',
        'Offline / non-premium account support via EasyAuth login',
      ],
      cs: [
        'Kombinování Armored Elytra funguje naplno (bez speciálního renderování)',
        'Všech 10 Vanilla Tweaks datapacků (Coords HUD, Armor Statues, XP lahvičky, hlavy mobů…)',
        'Příkaz /stats top pro žebříčky a sníh napadávající pod stromy',
        'Podpora offline účtů přes EasyAuth přihlášení',
      ],
    },
    mods: [],
  },
  {
    id: 'recommended',
    title: { en: 'Vanilla+ Core', cs: 'Vanilla+ základ' },
    badge: { en: 'Recommended', cs: 'Doporučeno' },
    summary: {
      en: 'The core social & quality-of-life client pack for this server.',
      cs: 'Silně doporučené mody pro nejlepší zážitek na tomto serveru.',
    },
    intro: {
      en: 'Requires Fabric Loader + Fabric API for MC 26.1.2. Adds proximity voice chat, minimap, dynamic torch lighting, and Armored Elytra rendering.',
      cs: 'Vyžaduje Fabric Loader + Fabric API pro MC 26.1.2. Přidá proximity voice chat, minimapu, svítící louči v ruce a renderování Armored Elytra.',
    },
    mods: [
      {
        name: 'Fabric API',
        url: 'https://modrinth.com/mod/fabric-api',
        role: { en: 'Required base library for almost all Fabric mods.', cs: 'Povinná knihovna pro většinu Fabric modů.' },
        note: { en: 'Required', cs: 'Povinné' },
        highlight: { en: 'Base library required by the recommended Fabric client mods.', cs: 'Základní knihovna nutná pro doporučené klientské Fabric mody.' }
      },
      {
        name: 'Simple Voice Chat',
        url: 'https://modrinth.com/plugin/simple-voice-chat',
        role: { en: 'Proximity voice chat & call groups right in-game. Press V for settings or use /voicechat.', cs: 'Proximity voice chat a skupinové hovory přímo ve hře. V otevře nastavení, případně /voicechat.' },
        highlight: { en: 'Press V for settings. The default M key for mute conflicts with the world map; rebind one of them.', cs: 'V otevře nastavení. Výchozí klávesa M pro mute koliduje s mapou; jednu z nich přenastav.' },
      },
      {
        name: "Xaero's Minimap",
        url: 'https://modrinth.com/mod/xaeros-minimap',
        role: { en: 'Clean minimap. Entity radar & cave mode are disabled by the server.', cs: 'Minimapa. Na serveru je zakázaný entity radar a cave mode.' },
      },
      {
        name: "Xaero's World Map",
        url: 'https://modrinth.com/mod/xaeros-world-map',
        role: { en: 'Full-screen explorable world map (default key: M). Rebind either Voice Chat mute or map!', cs: 'Velká mapa všeho, kde jsi už byl (výchozí klávesa: M). Přenastav si konflikt s voice chatem.' },
        highlight: { en: 'Opens on M by default. This conflicts with Simple Voice Chat mute, so rebind one of them in Options → Controls.', cs: 'Ve výchozím stavu se otevírá klávesou M. Koliduje s mute ve Voice Chatu — jednu klávesu změň v Options → Controls.' },
      },
      {
        name: 'LambDynamicLights',
        url: 'https://modrinth.com/mod/lambdynamiclights',
        role: { en: 'Held torches and light-emitting items illuminate your surroundings.', cs: 'Louč a další světelné předměty v ruce opravdu svítí.' },
      },
      {
        name: 'Armored Elytra',
        url: 'https://modrinth.com/datapack/elytra-armor',
        role: { en: 'Client-side rendering so combined chestplate + elytra looks right.', cs: 'Klientový render, aby se kombinovaný chestplate + elytra správně zobrazoval.' },
      },
    ],
  },
  {
    id: 'performance',
    title: { en: 'Performance & Shaders', cs: 'Výkon a shadery' },
    badge: { en: 'Smooth + LOD', cs: 'FPS + výhled' },
    summary: {
      en: 'Core pack plus FPS boosts, zoom, shaders, and Distant Horizons.',
      cs: 'Základní balíček + vyšší FPS, zoom, shadery a Distant Horizons.',
    },
    intro: {
      en: 'Includes everything from Vanilla+ Core, plus rendering optimizations and optional shader support. Shaders require a decent GPU and only some work with Distant Horizons.',
      cs: 'Obsahuje vše ze Vanilla+ základu, navíc optimalizace a podporu shaderů. Shadery jsou náročnější na GPU a s Distant Horizons fungují jen některé.',
    },
    mods: [
      {
        name: 'Mod Menu',
        url: 'https://modrinth.com/mod/modmenu',
        role: { en: 'Adds a Mods button to the menu for easy in-game configuration.', cs: 'Přidá položku Mods do menu pro snadné nastavování modů.' },
      },
      {
        name: 'Sodium',
        url: 'https://modrinth.com/mod/sodium',
        role: { en: 'Major rendering engine optimization with expanded Video Settings.', cs: 'Výrazně zlepšuje výkon vykreslování a rozšiřuje Video Settings.' },
      },
      {
        name: 'Lithium',
        url: 'https://modrinth.com/mod/lithium',
        role: { en: 'Lightweight game-logic optimizations without changing vanilla behavior.', cs: 'Lehce optimalizuje logiku hry bez změny vanilla chování.' },
      },
      {
        name: 'Zoomify',
        url: 'https://modrinth.com/mod/zoomify',
        role: { en: 'Smooth zoom on key C. Requires Fabric Language Kotlin & YACL.', cs: 'Plynulý zoom na klávesu C. Potřebuje Fabric Language Kotlin a YACL.' },
        highlight: { en: 'Requires Fabric Language Kotlin and YetAnotherConfigLib (YACL). Default zoom key: C.', cs: 'Vyžaduje Fabric Language Kotlin a YetAnotherConfigLib (YACL). Výchozí klávesa zoomu: C.' },
      },
      {
        name: 'Iris Shaders',
        url: 'https://modrinth.com/mod/iris',
        role: { en: 'Enables modern shader packs on top of Sodium (heavy on GPU).', cs: 'Umožňuje používat shadery se Sodium (náročnější na GPU).' },
        highlight: { en: 'Requires Sodium. Shader packs can be demanding on your GPU.', cs: 'Vyžaduje Sodium. Shadery mohou být náročné na grafickou kartu.' },
      },
      {
        name: 'Distant Horizons',
        url: 'https://modrinth.com/mod/distanthorizons',
        role: { en: 'See far beyond your render distance with low performance cost. Server-supported!', cs: 'Vidíš mnohem dál než běžná render distance bez velkého dopadu na FPS. Podporováno serverem!' },
        highlight: { en: 'Shader compatibility varies; only some shader packs work well with Distant Horizons.', cs: 'Kompatibilita se shadery se liší; dobře fungují jen některé shader packy.' },
      },
    ],
  },
  {
    id: 'full',
    title: { en: "Owner's Full Setup", cs: 'Plná sestava (@wolfofnox)' },
    badge: { en: 'Extra QoL', cs: 'Navíc' },
    summary: {
      en: 'Everything above plus the extra immersion & building mods used by @wolfofnox.',
      cs: 'Vše výše + další imerzivní a stavitelské mody, které používá @wolfofnox.',
    },
    intro: {
      en: 'Optional extras stacked on top of Performance & Shaders. Pick whichever ones you like — none are required to play.',
      cs: 'Volitelné mody navíc k sestavě Výkon a shadery. Vyber si jen ty, které se ti líbí — žádný není povinný.',
    },
    mods: [
      {
        name: 'Sound Physics Remastered',
        url: 'https://modrinth.com/mod/sound-physics-remastered',
        role: { en: 'Realistic cave reverb and sound occlusion.', cs: 'Realistická ozvěna v jeskyních a tlumení zvuku.' },
      },
      {
        name: 'Continuity',
        url: 'https://modrinth.com/mod/continuity',
        role: { en: 'Connected textures for glass, sandstone, and bookshelves.', cs: 'Napojené textury pro sklo a další bloky.' },
      },
      {
        name: 'BetterGrassify / LambdaBetterGrass',
        url: 'https://modrinth.com/mod/bettergrassify',
        role: { en: 'Smoother grassy edges (install only one of the two).', cs: 'Hezčí okraje trávy (stačí jeden ze dvou).' },
        highlight: { en: 'Choose either BetterGrassify or LambdaBetterGrass; do not install both.', cs: 'Vyber BetterGrassify, nebo LambdaBetterGrass; neinstaluj oba.' },
      },
      {
        name: 'Effect Timer Plus',
        url: 'https://modrinth.com/mod/effecttimerplus',
        role: { en: 'Displays remaining time on active potion effects.', cs: 'Zobrazuje zbývající čas aktivních efektů.' },
      },
      {
        name: 'ItemSwapper',
        url: 'https://modrinth.com/plugin/itemswapper',
        role: { en: 'Quick radial menu for swapping building blocks & tools. Server-supported!', cs: 'Rychlé menu pro výměnu bloků a nástrojů. Podporováno serverem!' },
      },
      {
        name: 'Shulker Box Tooltip',
        url: 'https://modrinth.com/mod/shulkerboxtooltip',
        role: { en: 'Preview shulker box contents right in your inventory tooltip.', cs: 'Ukáže obsah shulker boxu přímo po najetí myší.' },
      },
      {
        name: 'Dynamic FPS',
        url: 'https://modrinth.com/mod/dynamic-fps',
        role: { en: 'Saves CPU/GPU power when Minecraft is unfocused or minimized.', cs: 'Šetří výkon, když je Minecraft na pozadí.' },
      },
      {
        name: 'Borderless Fullscreen',
        url: 'https://modrinth.com/mod/borderless-fullscreen',
        role: { en: 'Instant Alt-Tab without full-screen flicker.', cs: 'Rychlé Alt-Tab bez přepínání rozlišení.' },
      },
      {
        name: 'Litematica',
        url: 'https://modrinth.com/mod/litematica',
        role: { en: 'Client-side schematic holograms for planning builds.', cs: 'Schematické hologramy pro stavění.' },
      },
    ],
  },
];

export const SERVER_MODS = [
  // Vanilla+ Gameplay
  {
    name: 'Armored Elytra',
    category: 'gameplay',
    file: 'armored-elytra-1.13.0.jar',
    url: 'https://modrinth.com/datapack/elytra-armor',
    desc: {
      en: 'Combine an elytra and chestplate in an anvil. Enchantments stay and both work at once. Install the client mod for proper rendering.',
      cs: 'V kovadlině spojíš elytru a chestplate. Enchanty zůstávají a funguje to jako obojí zároveň. S client modem se i správně renderuje.',
    },
  },
  {
    name: 'Stats Command',
    category: 'gameplay',
    file: 'stats-command-1.1.0.jar',
    url: 'https://modrinth.com/mod/stats-command',
    desc: {
      en: 'Shows top-10 server leaderboards privately in chat via /stats top [category] [statistic] <page>.',
      cs: 'Sleduje statistiky a ukáže top 10 v chatu (jen tobě) pomocí /stats top [category] [statistic] <page>.',
    },
  },
  {
    name: 'Snow Under Trees',
    category: 'gameplay',
    file: 'SnowUnderTrees-2.7.6+26.1.jar',
    url: 'https://modrinth.com/mod/snow-under-trees-remastered',
    desc: {
      en: 'Allows snow layers to accumulate naturally beneath tree canopies.',
      cs: 'Sníh napadá přirozeně i pod stromy.',
    },
  },
  {
    name: 'No Expensive',
    category: 'gameplay',
    file: 'verify-not-in-mods-list',
    url: 'https://modrinth.com/mod/noexpensive',
    verify: true,
    desc: {
      en: 'Listed in the Discord guide to remove the anvil XP level cap (not present in the attached MC_mods_list.txt — confirm if active).',
      cs: 'Uvedeno v Discord návodu pro odstranění limitu ceny v kovadlině (není v přiloženém MC_mods_list.txt — ověřit).',
    },
  },

  // Client Mod Support
  {
    name: 'Simple Voice Chat',
    category: 'support',
    file: 'voicechat-fabric-2.6.17+26.1.2.jar',
    url: 'https://modrinth.com/plugin/simple-voice-chat',
    desc: {
      en: 'Proximity voice chat & groups server backend.',
      cs: 'Serverová podpora pro proximity voice chat a skupiny.',
    },
  },
  {
    name: 'Voice Chat Interaction',
    category: 'support',
    file: 'vcinteraction-fabric-1.0.8+26.1.2.jar',
    url: 'https://modrinth.com/mod/voice-chat-interaction',
    desc: {
      en: 'Lets voice chat sound trigger skulk sensors and wardens.',
      cs: 'Interakce voice chatu se sculk senzory.',
    },
  },
  {
    name: 'ItemSwapper',
    category: 'support',
    file: 'itemswapper-fabric-0.10.1-mc26.1.jar',
    url: 'https://modrinth.com/plugin/itemswapper',
    desc: {
      en: 'Server companion for the ItemSwapper radial inventory helper.',
      cs: 'Serverová podpora pro mod ItemSwapper.',
    },
  },
  {
    name: "Xaero's Minimap",
    category: 'support',
    file: 'xaerominimap-fabric-26.1.2-25.3.12.jar',
    url: 'https://modrinth.com/mod/xaeros-minimap',
    desc: {
      en: 'Syncs server rules (entity radar & cave mode disabled).',
      cs: 'Serverové nastavení (entity radar a cave mode zakázány).',
    },
  },
  {
    name: "Xaero's World Map",
    category: 'support',
    file: 'xaeroworldmap-fabric-26.1.2-1.40.16.jar',
    url: 'https://modrinth.com/mod/xaeros-world-map',
    desc: {
      en: 'Server-side support for Xaero world map.',
      cs: 'Serverová podpora pro Xaero World Map.',
    },
  },
  {
    name: 'JourneyMap',
    category: 'support',
    file: 'journeymap-fabric-26.1.2-6.0.0-beta.76.jar',
    url: 'https://modrinth.com/mod/journeymap',
    desc: {
      en: 'Optional alternative map mod support.',
      cs: 'Alternativní mapový mod.',
    },
  },
  {
    name: 'Do a Barrel Roll',
    category: 'support',
    file: 'do_a_barrel_roll-fabric-3.8.4+26.1.jar',
    url: 'https://modrinth.com/mod/do-a-barrel-roll',
    desc: {
      en: 'Allows unrestricted elytra roll physics if you use the client mod.',
      cs: 'Podpora pro vylepšené létání s elytrou.',
    },
  },
  {
    name: 'AppleSkin',
    category: 'support',
    file: 'appleskin-fabric-mc26.1-3.0.9.jar',
    url: 'https://modrinth.com/mod/appleskin',
    desc: {
      en: 'Syncs exact saturation & exhaustion values for AppleSkin clients.',
      cs: 'Synchronizace saturace a hladu pro AppleSkin na klientu.',
    },
  },
  {
    name: 'Distant Horizons',
    category: 'support',
    file: 'DistantHorizons-3.0.3-b-26.1.2-fabric-neoforge.jar',
    url: 'https://modrinth.com/mod/distanthorizons',
    desc: {
      en: 'Streams distant terrain LODs directly from the server.',
      cs: 'Serverové generování a posílání vzdálených LOD chunků.',
    },
  },

  // Optimization & Core Libraries
  {
    name: 'Fabric API',
    category: 'optimization',
    file: 'fabric-api-0.148.2+26.1.2.jar',
    url: 'https://modrinth.com/mod/fabric-api',
    desc: { en: 'Core Fabric modding API.', cs: 'Základní API pro Fabric mody.' },
  },
  {
    name: 'Lithium',
    category: 'optimization',
    file: 'lithium-fabric-0.24.2+mc26.1.2.jar',
    url: 'https://modrinth.com/mod/lithium',
    desc: { en: 'General server game-logic optimization.', cs: 'Optimalizace herní logiky serveru.' },
  },
  {
    name: 'C2ME',
    category: 'optimization',
    file: 'c2me-fabric-mc26.1.2-0.3.7+alpha.0.68.jar',
    url: 'https://modrinth.com/mod/c2me-fabric',
    desc: { en: 'Multi-threaded chunk loading, generation & I/O.', cs: 'Vícevláknové načítání a generování chunků.' },
  },
  {
    name: 'FerriteCore',
    category: 'optimization',
    file: 'ferritecore-9.0.0-fabric.jar',
    url: 'https://modrinth.com/mod/ferrite-core',
    desc: { en: 'Reduces memory usage across blockstates and models.', cs: 'Snižuje spotřebu RAM.' },
  },
  {
    name: 'Krypton',
    category: 'optimization',
    file: 'krypton-0.3.0.jar',
    url: 'https://modrinth.com/mod/krypton',
    desc: { en: 'Optimizes the Minecraft networking stack.', cs: 'Optimalizuje síťovou komunikaci.' },
  },
  {
    name: 'ServerCore',
    category: 'optimization',
    file: 'servercore-fabric-1.5.16+26.1.jar',
    url: 'https://modrinth.com/mod/servercore',
    desc: { en: 'Dynamic performance tweaks for TPS stability.', cs: 'Ladění výkonu pro stabilní TPS.' },
  },
  {
    name: 'Alternate Current',
    category: 'optimization',
    file: 'alternate-current-mc26.1-1.9.0.jar',
    url: 'https://modrinth.com/mod/alternate-current',
    desc: { en: 'Faster, lag-friendly redstone dust updates.', cs: 'Rychlejší a úspornější redstone.' },
  },
  {
    name: 'ImFast',
    category: 'optimization',
    file: 'imfast 26.1.2 Fabric-1.0.3.jar',
    url: null,
    desc: { en: 'Additional server performance optimization.', cs: 'Doplňková optimalizace výkonu serveru.' },
  },
  {
    name: 'Cicada Lib',
    category: 'optimization',
    file: 'cicada-lib-0.15.1+26.1.jar',
    url: 'https://modrinth.com/mod/cicada',
    desc: { en: 'Shared library dependency.', cs: 'Sdílená knihovna pro ostatní mody.' },
  },
  {
    name: 'MRU',
    category: 'optimization',
    file: 'mru-1.0.28+lts+26.1-fabric.jar',
    url: 'https://modrinth.com/mod/mru',
    desc: { en: 'Shared utility library dependency.', cs: 'Sdílená knihovna.' },
  },

  // Admin
  {
    name: 'LuckPerms',
    category: 'admin',
    file: 'LuckPerms-Fabric-5.5.42.jar',
    url: 'https://modrinth.com/plugin/luckperms',
    desc: { en: 'Permission management system.', cs: 'Správa oprávnění na serveru.' },
  },
  {
    name: 'Vanilla Permissions',
    category: 'admin',
    file: 'vanilla-permissions-0.3.5+26.1.jar',
    url: 'https://modrinth.com/mod/vanilla-permissions',
    desc: { en: 'Permission nodes for vanilla commands.', cs: 'Oprávnění pro vanilla příkazy.' },
  },
  {
    name: 'Chunky',
    category: 'admin',
    file: 'Chunky-Fabric-1.5.3.jar',
    url: 'https://modrinth.com/plugin/chunky',
    desc: { en: 'World pre-generation to reduce exploration lag.', cs: 'Předgenerování světa proti lagům při objevování.' },
  },
  {
    name: 'EasyAuth',
    category: 'admin',
    file: 'easyauth-mc26.1-3.4.3-SNAPSHOT.48.jar',
    url: 'https://modrinth.com/mod/easyauth',
    desc: {
      en: 'Local account login (/register & /login) for non-premium players.',
      cs: 'Přihlašování offline hráčů bez placeného Minecraftu (/register a /login).',
    },
  },
];

export const DATAPACKS = [
  {
    name: 'AFK Display',
    file: 'afk display v1.1.16 (MC 26.1).zip',
    desc: {
      en: 'Shows who is AFK in Tab after 5 minutes of inactivity.',
      cs: 'V Tabu je vidět, kdo je AFK (po 5 minutách neaktivity).',
    },
  },
  {
    name: 'Armor Statues',
    file: 'armor statues v2.8.22 (MC 26.1).zip',
    desc: {
      en: 'Pose custom armor stands. Name a written book "Statues" to get the control book.',
      cs: 'Umožňuje dělat sochy z armor standů. Pojmenuj written book "Statues".',
    },
    extraUrl: 'https://www.youtube.com/watch?v=nV9-_RacnoI',
    extraLabel: { en: 'Video tutorial', cs: 'Video tutoriál' },
  },
  {
    name: 'Coordinates HUD',
    file: 'coordinates hud v1.2.17 (MC 26.1).zip',
    desc: {
      en: 'Shows coordinates & in-game time above the hotbar. Toggle with /trigger ch_toggle. (Hides some sleep actionbar messages.)',
      cs: 'Zobrazuje souřadnice a herní čas nad hotbarem. Přepnutí: /trigger ch_toggle. (Skrývá některé zprávy o spaní.)',
    },
  },
  {
    name: 'Double Shulker Shells',
    file: 'double shulker shells v1.3.16 (MC 26.1).zip',
    desc: {
      en: 'Shulkers drop two shells because they have two.',
      cs: 'Z shulkerů padají dvě shellky, protože mají dvě.',
    },
  },
  {
    name: 'Durability Ping',
    file: 'durability ping v1.1.17 (MC 26.1).zip',
    desc: {
      en: 'Warns you when a tool falls below 10% durability. Configure with /trigger duraPing.',
      cs: 'Upozorní, když má nástroj méně než 10 % výdrže. Nastavení: /trigger duraPing.',
    },
  },
  {
    name: 'Fast Leaf Decay',
    file: 'fast leaf decay v2.0.21 (MC 26.1).zip',
    desc: {
      en: 'Leaves from chopped trees decay much faster.',
      cs: 'Listy z pokácených stromů opadávají mnohem rychleji.',
    },
  },
  {
    name: 'More Mob Heads',
    file: 'more mob heads v2.19.0 (MC 26.1).zip',
    desc: {
      en: 'Mobs have a chance to drop their head when killed.',
      cs: 'Z mobů může padnout jejich hlava.',
    },
  },
  {
    name: 'Player Head Drops',
    file: 'player head drops v1.1.16 (MC 26.1).zip',
    desc: {
      en: 'Players drop their head when killed by another player.',
      cs: 'Z hráče padne jeho hlava, když ho zabije jiný hráč.',
    },
  },
  {
    name: 'Wandering Trades',
    file: 'wandering trades v1.7.15 (MC 26.1).zip',
    desc: {
      en: 'Wandering traders also offer decorative mini-blocks.',
      cs: 'Wandering tradeři prodávají dekorativní minibloky.',
    },
  },
  {
    name: 'XP Bottling',
    file: 'xp bottling v1.1.17 (MC 26.1).zip',
    desc: {
      en: 'Right-click an enchanting table with an empty glass bottle to store XP.',
      cs: 'Pravé tlačítko na enchanting table s lahvičkou uloží XP do lahvičky.',
    },
  },
];
