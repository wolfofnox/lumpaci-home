# lumpacivagabundus Homepage

Unified dual-surface homepage for **lumpacivagabundus**:

- **Public Minecraft surface (`:8081`)** — designed to be exposed via **Tailscale Funnel**. Serves *only* the Minecraft page, live Crafty status (sanitized), and mod setup guides.
- **Private Homelab surface (`:8082`)** — **tailnet only**. Serves a simple tabbed service dashboard (`/`) plus the dedicated Minecraft page (`/minecraft`). The dashboard has tabs for each configured Minecraft server, Snapotter, Crafty, restricted Admin, and Samba.

## Why two ports?
The Tailnet dashboard uses service tabs rather than a grid of cards. The separate Minecraft page and dashboard share the same design system, theme toggle, and language toggle.

Outside on Tailscale Funnel, **only port `8081`** is exposed:
- `/homelab`, `/minecraft`, `/assets/homelab.js`, and `/api/homelab/status` all return `404`.
- Internal hostnames (`crafty.internal`, `snapotter.internal`, `panel.internal`) are **never included** in the public HTML, JS, or API responses.
- Crafty API credentials stay strictly server-side in `.env`.
- The EasyAuth global registration password from the Discord guide is intentionally omitted.

## Edit or add Minecraft servers
The server catalog is **`config/servers.json`**. This is the one file to edit for the Minecraft server list. The page does not currently include an admin/editor UI; the catalog is deliberately plain JSON so it can be backed up and edited safely.

Each `servers[]` entry supports:
- `id` — stable lowercase slug used in page links (e.g. `survival`, `creative`).
- `name` and optional bilingual `description`.
- `address` and optional `alternateAddress`.
- `minecraftVersion` and `loader`.
- `craftyServerId` — that profile's ID in Crafty Controller. Leave empty until known; never put the API token here.
- `mods` and `datapacks` — that server's own inventory. Entries can have `name`, `category`, `file`, `url`, bilingual `desc`, and optional `verify` / highlighted helper text.

To add another server, copy the `survival` object, change its `id`, name/address/version, its own Crafty ID, and mods/datapacks. Validate the file, then restart the app to load the changed catalog (the file is mounted read-only into the container):

```bash
python3 -m json.tool config/servers.json >/dev/null && docker compose restart lumpaci-home
```

The Minecraft page exposes the configured profiles as server tabs; each profile's mods/datapacks and Crafty status follow the selected profile.

The shared Crafty base URL and API token are configured in `.env` (`CRAFTY_URL`, `CRAFTY_TOKEN`); each profile selects its own server by `craftyServerId`. The website’s **Client setup** tab is a shared recommended client guide, separate from each server’s installed mod inventory.

## Quick start (local preview)
Requires Node.js 20+. Zero npm dependencies.

```bash
cp .env.example .env
npm start
```

`MC_SERVERS_FILE` can be omitted (the default is `config/servers.json`) or set to a path relative to the project root. The Docker-style `/app/config/servers.json` value also falls back to the bundled catalog when running locally if that path does not exist.

- Public Minecraft page: `http://localhost:8081/`
- Private Homelab page: `http://localhost:8082/`
- Private Minecraft view (with unified nav + Crafty link): `http://localhost:8082/minecraft`

Run the automated isolation & smoke test:

```bash
npm test
```

## Deploy on lumpacivagabundus (Docker Compose)
1. Copy `.env.example` to `.env` and fill in:
   - `CRAFTY_URL` — internal URL of your Crafty Controller container (e.g. `https://crafty:8443` on a shared Docker network).
   - `CRAFTY_TOKEN` — Crafty Controller API token (create a dedicated read-only API token if possible).
   - Set each Minecraft profile’s `craftyServerId` in `config/servers.json` to its ID in Crafty.
   - `ALLOW_INSECURE_TLS=true` if Crafty or `.internal` services use self-signed certificates.
2. Start the container:
   ```bash
   docker compose up -d --build
   ```
3. **Tailscale Funnel (Minecraft ONLY):**
   Point Funnel strictly at port `8081`:
   ```bash
   tailscale funnel --bg 8081
   ```
4. **Tailnet Homelab (private listener):** choose the route matching your proxy:
   - **Host-native OpenResty:** proxy the internal hostname to `http://127.0.0.1:8082`. The Compose port is intentionally bound to loopback. Ensure the vhost is reachable only from the tailnet (firewall/Tailscale ACLs); do not publish it through Funnel.
   - **Containerized Nginx Proxy Manager:** attach this service and NPM to the same existing Docker network. Uncomment the `proxy` network block in Compose and use the actual network name. In NPM, proxy the private hostname to `http://lumpaci-home:8082`; set an NPM Access List / network policy so only tailnet clients can reach it. Container-to-container traffic does not use the host's loopback port mapping.
   - **Tailscale Serve:** configure Serve to proxy tailnet requests to port `8082` only, following your installed Tailscale version's `tailscale serve` syntax.
   - **Never** point Tailscale Funnel to port `8082`.

## Deploy on zimaOS

zimaOS lets you add an app by pasting Docker Compose YAML into the **Add custom app** editor — no manual `docker compose` is needed.

Open zimaOS → **Add custom app**, paste the YAML below into the yml editor, and install.

```yaml
# ZimaOS app package for the lumpacivagabundus homepage.
# This compose defines two services:
#   lumpaci-init  – init container that downloads source from GitHub and
#                   creates a default .env if missing.
#   lumpaci-home  – the actual Node.js homepage container.
# Both services share a host path volume so that files persisted under
# /DATA/AppData/lumpaci-home are available to both containers and to the
# ZimaOS file‑manager.
#
# Before first use:
#   1. Push the lumpaci-home/ folder to a GitHub repository
#      (e.g. https://github.com/USER/REPO.git), private is fine.
#   2. The init container clones from the repo URL (default branch).
#   3. After the first start, set CRAFTY_URL/CRAFTY_TOKEN etc. via the
#      compose `environment:` block (no .env file edit needed).
# The repo is now set to https://github.com/wolfofnox/lumpaci-home.git.
#
# Tailscale networking (unchanged from other deployments):
#   – Funnel only port 8081 (public Minecraft page).
#   – Port 8082 stays bound to 127.0.0.1; expose it only via your
#     Tailscale Serve / OpenResty / Nginx Proxy Manager configuration on the host.

name: lumpaci-home

x-casaos:
  id: com.lumpacivagabundus.homepage
  main: lumpaci-home
  index: /
  port_map: "8081"
  scheme: http
  icon: https://raw.githubusercontent.com/wolfofnox/lumpaci-home/main/public/favicon.svg
  title:
    en_US: lumpacivagabundus Homepage
  tagline:
    en_US: Minecraft server page (public) + homelab dashboard (tailnet only)
  description:
    en_US: >-
      Dual‑surface homepage. The public surface serves the Minecraft server
      page and is safe to expose via Tailscale Funnel. The private surface
      is a tailnet‑only homelab dashboard with service status.
  author: lumpacivagabundus
  developer: lumpacivagabundus
  category: Home
  architectures:
    - amd64
    - arm64
  version: "1.0.0"
  update_at: "2026-12-29"
  release_notes:
    en_US: Initial ZimaOS app package.
  tips:
    before_install:
      en_US: >-
        The init container will download the source from GitHub (or use
        existing files under /DATA/AppData/lumpaci-home). After the first
        start, set your Crafty credentials via the compose `environment:`
        block (e.g. CRAFTY_URL, CRAFTY_TOKEN) in the yml editor.

services:

  # ── Init container ──────────────────────────────────────────────────
  lumpaci-init:
    image: alpine/git:latest
    restart: "no"
    # alpine/git's default entrypoint is `git`; override it so the command
    # below runs as a plain shell script instead of `git sh -c ...`.
    entrypoint: ["sh", "-c"]
    volumes:
      - /DATA/AppData/lumpaci-home:/app
    command:
      - |
        set -e
        # Always re-pull the latest source from GitHub.
        echo "Downloading source …"
        # Stash local config overrides so the fresh copy does not clobber them.
        if [ -f /app/.env ]; then cp /app/.env /tmp/env.bak; fi
        if [ -f /app/config/servers.json ]; then cp /app/config/servers.json /tmp/servers.bak; fi
        git clone --depth 1 https://github.com/wolfofnox/lumpaci-home.git /tmp/app-src
        cp -r /tmp/app-src/. /app/
        rm -rf /tmp/app-src
        # Restore local config overrides (only if they existed before).
        if [ -f /tmp/env.bak ]; then cp /tmp/env.bak /app/.env; fi
        if [ -f /tmp/servers.bak ]; then cp /tmp/servers.bak /app/config/servers.json; fi
        # Create config only if still missing (first install).
        if [ ! -f /app/.env ]; then
          cp /app/.env.example /app/.env
          echo "Created default .env (edit it or set compose env vars)."
        fi
        echo "Init complete – source updated, config preserved."
    # Do NOT restart this container after it finishes

  # ── Main homepage container ─────────────────────────────────────────
  lumpaci-home:
    image: node:22-alpine
    restart: unless-stopped
    working_dir: /app
    depends_on:
      lumpaci-init:
        condition: service_completed_successfully
    command: ["node", "src/server.mjs"]
    volumes:
      - /DATA/AppData/lumpaci-home:/app
    ports:
      # Public Minecraft listener → point Tailscale Funnel ONLY at 8081
      - "8081:8081"
        published: "8081"
        protocol: tcp
      # Private homelab listener → loopback only; do NOT expose via Funnel
      - "8082:8082"
        published: "8082"
        protocol: tcp
    extra_hosts:
      - "host.docker.internal:host-gateway"
    # Environment variables are set via docker compose `environment:` below.
    # Override any of these in the ZimaOS yml editor (no .env file edit needed).
    environment:
      SITE_NAME: lumpacivagabundus
      DEFAULT_LANG: en
      PUBLIC_HOST: 0.0.0.0
      PUBLIC_PORT: 8081
      # Keep PRIVATE_HOST 0.0.0.0 here: the host-side ports block below already binds
      # 8082 to 127.0.0.1 on the host. Binding to container-internal loopback would
      # break the Docker port forward.
      PRIVATE_HOST: 0.0.0.0
      PRIVATE_PORT: 8082
      ALLOW_INSECURE_TLS: false
      CRAFTY_URL:
      CRAFTY_TOKEN:
      CRAFTY_LINK_URL: https://crafty.internal
      # Service URLs shown as links (browser-facing, tailnet names)
      SERVICE_ADMIN_URL: https://panel.internal
      SERVICE_SNAPOTTER_URL: https://snapotter.internal
      # Optional probe URLs (server-side health checks; leave empty to reuse the URL above)
      SERVICE_ADMIN_PROBE_URL:
      SERVICE_SNAPOTTER_PROBE_URL:
      SERVICE_CRAFTY_PROBE_URL:
      SERVICE_SAMBA_PROBE_HOST: host.docker.internal
      SERVICE_SAMBA_PROBE_PORT: 445
      MC_ADMIN_CONTACT: "@wolfofnox"
      MC_PUBLIC_SHOW_PLAYERS: false
      MC_SERVERS_FILE: /app/config/servers.json
      STATUS_CACHE_TTL_MS: 15000
      PROBE_TIMEOUT_MS: 3000
```

After install:

1. **Set env vars in the compose yml** (no .env file edit needed). Override any of these values in the ZimaOS yml editor:
   - Core: `SITE_NAME`, `DEFAULT_LANG`, `PUBLIC_HOST`, `PUBLIC_PORT` (8081), `PRIVATE_HOST`, `PRIVATE_PORT` (8082), `ALLOW_INSECURE_TLS`.
   - Crafty: `CRAFTY_URL`, `CRAFTY_TOKEN`, `CRAFTY_LINK_URL` (link shown in the dashboard).
   - Service URLs (links shown in the dashboard): `SERVICE_ADMIN_URL`, `SERVICE_SNAPOTTER_URL`.
   - Optional probe URLs (server-side health checks; leave empty to reuse the link URL): `SERVICE_ADMIN_PROBE_URL`, `SERVICE_SNAPOTTER_PROBE_URL`, `SERVICE_CRAFTY_PROBE_URL`.
   - File sharing (Samba) probe: `SERVICE_SAMBA_PROBE_HOST` (default `host.docker.internal`, mapped to the host gateway via `extra_hosts` in the compose) and `SERVICE_SAMBA_PROBE_PORT` (default `445`). It performs a TCP connect check — green when the share accepts connections. Works out of the box without env var overrides; set only if ZimaOS rejects custom overrides.
   - Minecraft: `MC_ADMIN_CONTACT`, `MC_PUBLIC_SHOW_PLAYERS`, `MC_SERVERS_FILE`.
   - Tuning: `STATUS_CACHE_TTL_MS`, `PROBE_TIMEOUT_MS`.
   The init container also backs up/restores these on re-runs.
2. Edit `/DATA/AppData/lumpaci-home/config/servers.json` — fill in each profile's `craftyServerId`.
3. Restart the app from the ZimaOS dashboard.
4. Tailscale: point Funnel **only** at port `8081` (public Minecraft page). Port `8082` stays bound to `127.0.0.1` (private homelab, tailnet-only).

Notes:

- The YAML ships two containers following the `openclaw` / `openclaw-init` pattern:
  - **`lumpaci-init`** runs first. It clones the source from GitHub if missing (the repo URL is built into the YAML), creates `.env` from `.env.example` as fallback (compose env vars take precedence in the app). It backs up/restores your existing `.env` and `config/servers.json` on re-runs, then exits (`restart: "no"`).
  - **`lumpaci-home`** starts only after init succeeds (`depends_on: service_completed_successfully`) and serves port `8081` (public) and `8082` (loopback-only).

- Branches: `main` is the default/release branch (repo default). `dev` is the assistant's working branch — merge to `main` only when you say the version is ready. `x-casaos.icon` points to the `main` raw favicon URL.

## Crafty API key (minimum permissions)

When setting up `CRAFTY_URL` / `CRAFTY_TOKEN` in the compose yml, you need a Crafty Controller API key. In the Crafty Controller UI:
1. Go to **Account Settings → API Keys** → **Create key**.
2. Grant at minimum **read** permission on **Servers / Status** (the exact label depends on your Crafty version). This is the minimum the homepage app needs to probe server health and display status.
3. (Optional) grant **write** if you want the homepage to be able to modify server settings from the dashboard, but read-only is sufficient for status-only use.
4. Copy the generated key into `CRAFTY_TOKEN` in the yml editor.

Set `CRAFTY_URL` to the host:port where Crafty Controller is reachable from the homepage container (e.g. `https://crafty.internal:8443`). If `*.internal` names don't resolve inside Docker, use an explicit IP/hostname.

## Service health-check targets
The URLs shown as links are separate from the probe URLs. The default `*.internal` names may not resolve inside Docker (the current OpenClaw container cannot resolve them). For reliable status checks, set `SERVICE_SNAPOTTER_PROBE_URL` and `SERVICE_CRAFTY_PROBE_URL` to addresses reachable from the homepage container, such as the services' Docker-network names and ports; keep `SERVICE_SNAPOTTER_URL` and `CRAFTY_LINK_URL` as the browser-facing tailnet URLs. The probe treats HTTP 2xx/3xx/401/403 as reachable; use service-specific direct URLs if you need an application-level health check.

## Notes
- `panel.internal` is marked **Restricted / Not accessible** with a disabled button and no probe unless `SERVICE_ADMIN_PROBE_URL` is explicitly set.
- `noexpensive` is flagged with a **Verify** badge because it was mentioned in `mc info DC.md` but not present in `MC_mods_list.txt`.
- Samba placeholder appears as a tab in the private Tailnet dashboard (`public/assets/homelab.js`).
