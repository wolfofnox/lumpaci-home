# lumpacivagabundus Homepage — Requirements

## Host & Context
- Homeserver hostname: `lumpacivagabundus`
- OpenClaw runs in a Docker container on `lumpacivagabundus`.
- Crafty Controller runs in another Docker container on the same host.
- Reverse proxy detected on Docker host port 80: `openresty` (301 redirect to HTTPS for `crafty.internal`, `snapotter.internal`, `panel.internal`). Port `8443` on `host.docker.internal` is Pi-hole v6 (`pi.hole`), not Crafty.

## Core Requirements
1. **Two pages sharing one unified design and experience**
   - **Minecraft page**: safe to expose publicly via **Tailscale Funnel**.
   - **Homelab page**: accessible **only on the tailnet** (never exposed via Funnel).
   - When accessed from the tailnet, both pages look and behave like a single unified site (shared header/navigation/design system).
   - When accessed from outside (Tailscale Funnel), **only the Minecraft page** is visible — zero links, routes, API responses, or internal hostnames referencing the homelab page, `panel.internal`, `snapotter.internal`, `crafty.internal`, or Samba.
2. **Homelab page (tailnet only)**
   - Live status and links to:
     - `panel.internal` — clearly marked as restricted (**not accessible for anyone**)
     - `snapotter.internal`
     - Minecraft page (`/minecraft`)
   - **File sharing** section: Windows and macOS/Linux SMB addresses, paths (`/family`, `/films`, `/<username>`), web interface link, change-password link, and a TCP-based Samba availability probe.
3. **Minecraft page**
   - Live server status pulled server-side from **Crafty Controller** (API token never sent to browser).
   - Link to `crafty.internal` (**rendered only on the tailnet listener** so internal hostnames never leak publicly).
   - Mods setup explanation:
     - What mods and datapacks are running on each server.
     - Multiple client mod setup variants (Vanilla, Recommended Vanilla+, Performance & Shaders, Owner's Full Setup), separate from server installed mods.
   - Multiple Minecraft servers selectable by profile.
   - A straightforward edit workflow for each server's name, addresses, MC version/loader, Crafty server ID, mods, and datapacks via `config/servers.json`.
     - Based on the attached Discord guide (`mc info DC.md`), `MC_mods_list.txt`, and `MC_datapack_list.txt`.
4. **UX & Engineering**
   - Clean, modern UX with properly dimensioned buttons/touch targets (`>= 44px` on interactive controls).
   - Tailnet home is a simple dashboard with service tabs (including Minecraft), not a grid of service cards.
   - Minecraft mod tags are concise semantic labels only; keybinds, prerequisites, and caveats appear as separate highlighted notes.
   - Modern browser standards (semantic HTML, CSS custom properties, `@layer`, container/grid layouts, native `<dialog>`/`<details>`, ES modules, zero external CDN dependencies).
   - Responsive across mobile and desktop, dark-first with refined contrast and light/dark theme toggle.

## Security Notes
- The attached Discord guide contained an EasyAuth global registration password. It is intentionally **omitted** from the public website and all saved documentation. Offline/non-premium players are instructed to request the global password from `@wolfofnox` on Discord.
- Public listener and private listener run on separate ports (`8081` public / `8082` private by default). Tailscale Funnel must point **only** to the public listener.
- Crafty Controller API credentials stay server-side in environment variables.

## Implementation Status (2026-12-29)
- Config path fix: `MC_SERVERS_FILE` now supports project-relative paths and falls back to bundled `config/servers.json` if a missing Docker-only absolute path (such as `/app/config/servers.json`) was copied into a local `.env`. `npm start` and smoke tests verified with that exact stale path.
- Project files are implemented in this workspace at `lumpaci-home/`.
- Smoke tests pass for public/private listener separation, public asset leakage checks, service placeholders, and security headers. JavaScript syntax checks pass.
- Local HTTP checks return 200 for public Minecraft, private Homelab, private Minecraft, and both status APIs.
- **zimaOS deployment guide** added to README: paste the YAML below into the **Add custom app** editor; init container (`lumpaci-init`) downloads source from GitHub or uses existing files under `/DATA/AppData/lumpaci-home` and creates `.env` if missing, then `lumpaci-home` serves the app. Optionally copy project files to `/DATA/AppData/lumpaci-home` manually; no GitHub needed.
- The project is **not yet deployed to the homeserver** and Crafty live status is not connected; browser automation is unavailable in this container, so visual rendering was not browser-tested.

## Open Items / To Confirm
- Crafty Controller internal URL (reachable from the homepage container or shared Docker network), API token (read-only recommended), and Minecraft server ID.
- Whether `noexpensive` is intentionally installed (it appears in `mc info DC.md` but not in `MC_mods_list.txt`).
- Default language preference (`CS` vs `EN` — both are implemented via toggle).
- Whether `snapotter.internal` / `crafty.internal` use self-signed TLS certs (`ALLOW_INSECURE_TLS=true` option supported for internal health checks).
- File sharing: Samba availability probe (TCP connect to host:445 via `SERVICE_SAMBA_PROBE_HOST`/`SERVICE_SAMBA_PROBE_PORT`).
- Confirm public server address to display (`tickets-programmer.gl.joinmc.link` / `tickets-programmer.gl.at.ply.gg:61909`).
- Decide whether player usernames should be shown publicly on the Minecraft status card or only player count.
