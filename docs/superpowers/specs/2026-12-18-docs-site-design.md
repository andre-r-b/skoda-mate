# Documentation site — Design

- **Date:** 2026-12-18
- **Status:** Draft, structure for discussion

## Intent

Give Škoda Mate a full documentation site like the one in `cr_full-text-rss/docs-site`: every part of the app explained in
depth, plus FAQ, pitfalls and troubleshooting. Today the knowledge is spread over a 353-line README, ten files in `docs/`
and two hand-written HTML pages in `site/docs/`; much of the "why" (request budget, derived trips, cost model) lives only
in long README bullets.

## What cr_full-text-rss actually uses

Not MkDocs: it is **VitePress** (`docs-site/`, own `package.json`, `vitepress` + `vitepress-plugin-mermaid`), built in
`pages.yml` and published as the Pages root. Worth copying as is:

- `config.mts`: `cleanUrls`, `lastUpdated`, local search, edit link, Mermaid with a system font stack, `optimizeDeps: ['mermaid']`.
- `theme/`: brand colours in `custom.css`, the click-to-zoom Mermaid viewer (`mermaid-zoom.ts`).
- Page style: short intro, a "Quick answers" symptom table, then sections; facts checked against code, not the README.

Recommendation: same tool, same theme code, so both projects are maintained the same way. Node 26 is already in this
repository (`.nvmrc`, `scripts/dom-smoke`), so no new runtime.

## Differences to cr_full-text-rss

| | cr_full-text-rss | Škoda Mate |
|---|---|---|
| Pages root | the docs | the landing page `site/` (15 languages) stays at `/` |
| Docs path | `/` | **`/docs/`** (`base: '/skoda-mate/docs/'`), built into the Pages artifact next to `site/` |
| Existing docs | few | ten Markdown files + two hand-kept HTML copies |
| Colours | hue 250 | emerald `#0e3a2f` / electric green `#78faae` (`DESIGN.md`), dark mode follows the system |
| Language | English | English only; the landing page stays multilingual |

Side effect worth having: `site/docs/home-assistant.html` and `site/docs/webhooks.html` disappear. The AGENTS.md rule
"keep `HOME-ASSISTANT.md` and its HTML copy identical in meaning" goes away, because there is only one source.

## Where the Markdown lives

Proposal: **`docs-site/`** becomes the source of all user-facing docs. `docs/` keeps what is for developers and agents
(`DASHBOARD.md`, `TRANSLATIONS.md`, `superpowers/`, `translations/`, `screenshots/`). The user-facing files
(`HOME-ASSISTANT`, `WEBHOOKS`, `EVCC`, `PLACES`, `INSIGHTS`, `ACTIVITY`, `UNRAID`, `FEATURE-PARITY`) move, with `git mv`
so history follows. README shrinks to: what it is, features table, quick install, link to the docs.

Alternative: point VitePress at `docs/` (`srcDir: '../docs'`, `srcExclude: ['superpowers/**', 'translations/**']`). Less
moving, but user and developer docs then share a folder and the nav needs care. Decide before phase 2.

## Site map

`→` names the existing source a page is built from. **New** means mostly new text.

### Home (`index.md`)
Hero with the overview screenshot, feature cards (Trips, Charges, Costs, Control, Home Assistant, evcc), the four design
principles from `DESIGN.md` in plain words ("honest data", "only real controls"), links to Getting started and the demo.

### 1. Getting started
| Page | Content | Source |
|---|---|---|
| What Mate is (and is not) | Official API only, no history, the "cannot" list, comparison to the MyŠkoda app | README "What the API can…", FEATURE-PARITY |
| Before you start | Creating an API key in the MyŠkoda app (go.skoda.eu/api-keys), choosing all cars, VINs, S-PIN, key expiry | **New** (+ README) |
| Install: choosing a path | Decision diagram (Mermaid): Docker / Unraid / plain Python / DDEV | **New** |
| ↳ Docker | compose, `.env`, volumes, updates, health check | README Install |
| ↳ Unraid | CA template, Compose Manager, permissions | `docs/UNRAID.md` |
| ↳ Without Docker | uv, `DB_PATH`, systemd unit | README |
| First-run setup | Setup code (local vs public address), login, adding cars, forgot password | README "First-run setup" |
| Try the demo | `DEMO`, `DEMO_CARS=2/3`, what is disabled in demo | README, ACTIVITY "Demo" |

### 2. How Mate works (the in-depth part)
| Page | Content | Source |
|---|---|---|
| The official API | One reading per request, what is reported, what is not; Mermaid: Car → Škoda → poller → SQLite → dashboard/MQTT/webhooks | README, spec `2026-11-23-official-api-rewrite` |
| Request budget and polling | 20 req/h per car, 4 reserved, intervals (20 min / 5 min), `RateLimit-*` headers, the `15/16` counter explained, sleeping cars, restarts | README (long bullets), `budget.py`, `poller.py` |
| Wake-up | Manual wake-up (why it re-sends the charge mode, 3 requests, 12 V warning), automatic wake-up rules, evcc exception | README |
| How trips and charges are derived | Odometer + parked state, `≈` markers, no route line, gaps, repeated reports of a sleeping car, split charges | README, `recorder.py`, `merge.py` |
| Costs and prices | Price kinds, price history, off-peak windows, per-trip/charge price, "a trip costs what the energy in the battery cost", charging losses, balancing Trips against Charges, unknown ≠ 0 | README Prices row, spec `2026-11-30-price-history…`, `costs.py`, `balance.py`, `blend.py`, `offpeak.py` |
| Places | What a place holds, home place, matching, visits, per-place prices | `docs/PLACES.md` |
| Drivetrains | BEV / PHEV / petrol / diesel / CNG / LPG: which pages and values appear, what each needs in Settings | README, spec `2026-11-29-phev-diesel-support`, `features.py` |
| Data quality | The checks, safe fixes, "mark as reviewed" | `docs/ACTIVITY.md` "Data quality", `quality.py` |
| Several cars | Up to 5, one key, quota per car, switcher | README |

### 3. Using the dashboard
One page per `PAGES` entry, same order as the sidebar, each with its screenshot from `docs/screenshots/`, "what you see",
"what you can do", and links to the concept pages above instead of repeating them.

Overview · Trips (with CSV export/import) · Charges · Prices · Battery (projected range) · Fuel · Control · Statistics
(→ `INSIGHTS.md`) · Map · Places · Activity (→ `ACTIVITY.md` timeline, parked loss) · Settings · System (status,
capabilities, calls, diagnostics).

### 4. Integrations
| Page | Source |
|---|---|
| Home Assistant (MQTT) | `docs/HOME-ASSISTANT.md` (replaces `site/docs/home-assistant.html`) |
| Webhooks | `docs/WEBHOOKS.md` (replaces `site/docs/webhooks.html`) |
| evcc | `docs/EVCC.md` |
| JSON API | **New**: `API_TOKEN`, main endpoints per router, curl examples |

### 5. Running it
| Page | Content | Source |
|---|---|---|
| Configuration reference | Env vars, where to set them (Docker, Unraid, DDEV); what is never read from env | README "Configuration" |
| Security | Setup code, `data/` privacy, sessions, brute-force limits, headers, CSP | README "Security", `middleware.py` |
| Reverse proxy | Caddy, nginx, Traefik, NPM/SWAG snippets; `--proxy-headers`, never `*` | README, UNRAID §4, **New** snippets |
| Backup, update, move | DB backup in the app, file-level backup, updating the image, moving to a new host (`secret.key`!) | **New** |
| Privacy: what leaves your network | Škoda API, OSM tiles, webhooks, MQTT, evcc (local only) | **New** |

### 6. Help
- **FAQ** (**New**). Starting list, all answerable from existing text:
  - Why can't Mate lock or unlock, honk or show warning lights?
  - Why has my trip no route on the map?
  - Why does the counter say `15/16`, and is that "15 left"?
  - Why does the car still say "charging" an hour after it finished?
  - Why does wake-up cost 3 requests (and auto wake-up 2)?
  - Why is a cost "unknown" instead of 0?
  - Can I use my MyŠkoda login instead of an API key? (myskoda library is end-of-life)
  - What happens when the API key expires?
  - Can Home Assistant start the auxiliary heater? Why is there no lock entity?
  - Does Mate need evcc's admin password?
  - Why is battery health only an estimate?
  - How many cars, and do they share the quota?
  - Is my data sent anywhere?
- **Pitfalls** (**New**), the mistakes that cost people time:
  - Battery capacity not set → no energy, consumption or cost; a PHEV needs its own capacity.
  - Fuel car without tank size and fuel price → no consumption, cost unknown.
  - API key created for one car only, then a second car added.
  - Reverse proxy without `--forwarded-allow-ips` (everyone throttled together) or with `*`.
  - `data/` on a share others can read, or a backup without `secret.key` (secrets undecryptable).
  - Frequent wake-ups draining the 12 V battery; car then blocks remote access.
  - Expecting a restart to poll at once.
  - MQTT env vars ignored once dashboard settings exist.
  - Demo mode: webhooks and MQTT look editable but send nothing.
- **Troubleshooting**: "Quick answers" symptom table as in cr_full-text-rss, then per area (setup/login, polling,
  derived data, costs, MQTT, webhooks, evcc), plus where to look (System → calls, diagnostics, container log).
- **Glossary**: SoC, BEV/PHEV, AC/DC, S-PIN, request budget, parked loss, `≈`, place, loadpoint.

### 7. Development
Architecture (**New**, Mermaid: backend layers `web.py` → `routers/` → `context`/`presenters` → `cloud`/`poller` →
`client`/`store`; poll sequence), Frontend (→ `docs/DASHBOARD.md`, linked or included), Design (→ `DESIGN.md`),
Translations (→ `docs/TRANSLATIONS.md`), Testing and CI, Commits and releasing (→ AGENTS.md "Commits"), Changelog
(include `CHANGELOG.md`).

Open: render developer docs in the site, or only link to them on GitHub. Linking keeps AGENTS.md's single sources.

## Build and CI

- `docs-site/` with `package.json` (`vitepress`, `mermaid`, `vitepress-plugin-mermaid`), `.vitepress/config.mts` and
  `theme/` copied from cr_full-text-rss, colours swapped.
- `pages.yml`: trigger on `docs-site/**` too; set up Node from `.nvmrc`, `npm ci && npm run build`, copy
  `.vitepress/dist` to `site/docs/` before `upload-pages-artifact`.
- CI: `npm run build` fails on dead links (VitePress default), so a docs PR is checked. Add `docs-site/**` to the change
  filter in `ci.yml`.
- Landing page: footer and card links `docs/home-assistant.html` → `docs/integrations/home-assistant`; a "Docs" link in
  the header (all 15 `site/i18n/*.json` for its label).

## Process changes after the move

- AGENTS.md "Documentation and site after a change": table rows point at `docs-site/` pages; drop the HTML-copy rows.
- `scripts/check_docs_coverage.sh`: count `docs-site/` as docs.
- `.claude/agents/docs-site-updater`: knows the new layout.
- README links (`docs/INSIGHTS.md#projected-range` etc.) point at the published pages.

## Phases

1. **Scaffold**: VitePress, theme, Pages build into `/docs/`, empty nav, landing link. Ships on its own.
2. **Move**: existing `docs/*.md` user files into the site, retire `site/docs/*.html`, fix links.
3. **Concepts**: write section 2 from the README bullets and the code (budget, derivation, costs first).
4. **Dashboard guide**: one page per nav entry with screenshots.
5. **Help**: FAQ, pitfalls, troubleshooting, glossary.
6. **Slim the README**, update AGENTS.md, coverage script and agent.

## Decisions needed

1. VitePress (as cr_full-text-rss) or real MkDocs Material? Recommendation: VitePress.
2. `docs-site/` as new source, or VitePress over `docs/`?
3. English only for the docs?
4. Developer docs rendered in the site or linked?
