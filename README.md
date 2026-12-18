# Škoda Mate

Self-hosted trip tracking, charge logging and remote control for Škoda cars — *TeslaMate for Škoda*. It uses Škoda's
official public API (`public.api.connect.skoda-auto.cz`) with an **API key** from the MyŠkoda app, so no Škoda account
password is involved, derives trips and charges from its own readings, and keeps the history in a local SQLite database.

Inspired by [leapmotor-mate](https://github.com/ProtossBlaster/leapmotor-mate) by Silvio Bressani. Independent project,
no shared code.

> **Personal use only.** Škoda licenses the public API for private use; not for commercial services.

**[Documentation](https://steffenr.github.io/skoda-mate/docs/)** · [Features](#features) · [Screenshots](#screenshots) · [Install](#install) ·
[What the API cannot do](#what-the-api-cannot-do) · [Development](#development) · [License](#license)

## Support

Škoda Mate is a spare-time project and stays free software. If it is useful to you:

<a href="https://buymeacoffee.com/steffenr"><img
  src="https://camo.githubusercontent.com/c28781810ec561314c0480f2a773391df0006ce9f6fc92c1e36dee408ab2869e/68747470733a2f2f63646e2e6275796d6561636f666665652e636f6d2f627574746f6e732f76322f64656661756c742d79656c6c6f772e706e67"
  alt="Buy Me a Coffee" width="150" height="42"></a>

## Features

| Page | Content |
|---|---|
| **Overview** | Car render, battery or fuel level, electric and total range, charging state, doors/windows/lock, climate, position, last trip and charge, 48 h chart |
| **Trips** | Derived trips, day/month views, search, map, notes, electric and fuel use, refuel flag, cost, CSV export in the MyŠkoda app's layout for the car — BEV or PHEV (so it can be imported again), and import of the app's trip CSV (duplicate-safe). A trip costs what the energy in the battery cost, and the Trips total is balanced against the charges of the same days |
| **Charges** | Sessions with energy, AC/DC, Home/Public, charging curve, cost, CSV export |
| **Prices** | Your kWh prices (home, public AC, public DC) and a fuel price per litre or kilogram, with a price history so a past trip keeps the price of its date; a trip or a charge can carry its own price. A cheaper home price at set times of the week (night rate, per weekday if needed) splits home charges by when they ran. Also home position; costs recalculate everywhere. A trip costs what the energy in the battery cost: every charge before it, DC stops, solar and cheaper times included, with charging losses. Optional [evcc](https://evcc.io) link prices home charges with their real cost and solar share |
| **Battery** | SoC history, charging settings and profiles, capacity estimate from charges, projected range at 100 % ([how it is computed](https://steffenr.github.io/skoda-mate/docs/dashboard/statistics#projected-range)) |
| **Fuel** | Fuel use per trip and month, average consumption, fuel cost, AdBlue range for diesels |
| **Control** | Charging on/off, charge limit, charge mode and maximum current, charging profiles, climate, auxiliary heater, ventilation |
| **Statistics** | Monthly distance, electric or fuel consumption, cost split into electricity and fuel; **Charging** and **Driving** tabs with power, charge curves, destinations and heatmaps ([what they mean](https://steffenr.github.io/skoda-mate/docs/dashboard/statistics)); a **Parked** tab with the battery lost while parked ([how it is computed](https://steffenr.github.io/skoda-mate/docs/dashboard/activity#parked-loss)) |
| **Map** | Places the car stood and charged |
| **Activity** | Day timeline (drive, charge, climate, parked) and the event list with every command ([how it reads](https://steffenr.github.io/skoda-mate/docs/dashboard/activity#the-timeline)) |
| **Places** | Named places with radius, colour and per-place prices with their own price history; visits, days, parked time and cost per place ([how places work](https://steffenr.github.io/skoda-mate/docs/how-it-works/places)) |
| **Settings · System** | Units, language, battery capacity, tank size and fuel unit, polling, API-key status, request budget, data parts, raw data, redacted diagnostics, a data-quality card with safe fixes and "mark as reviewed" ([details](https://steffenr.github.io/skoda-mate/docs/dashboard/activity#data-quality)) |

Mate recognises the drivetrain from what the API reports (electric, plug-in hybrid, hybrid, petrol, diesel, CNG, LPG)
and shows only what applies: a diesel has no Charges or Battery page, an electric car no Fuel page, a plug-in hybrid
both. Full support for hybrids, CNG and LPG is still a follow-up.

Also: up to [five cars](https://steffenr.github.io/skoda-mate/docs/how-it-works/several-cars) with one API key, [Home Assistant](https://steffenr.github.io/skoda-mate/docs/integrations/home-assistant) via MQTT Discovery, [signed webhooks](https://steffenr.github.io/skoda-mate/docs/integrations/webhooks), a [JSON API](https://steffenr.github.io/skoda-mate/docs/integrations/json-api), [evcc](https://steffenr.github.io/skoda-mate/docs/integrations/evcc) for solar charging, CSV export, database backup, demo mode, and fifteen languages: Catalan, Czech, Danish, Dutch, English, Finnish, French, German, Hungarian, Italian, Norwegian, Spanish, Swedish, Turkish and Ukrainian ([how to add a language](docs/TRANSLATIONS.md)).

## Screenshots

From the built-in demo (`DEMO=1`): a fictional Enyaq with 60 days of history, no account and no network. `DEMO_CARS=3` adds a Superb iV plug-in hybrid and an Octavia TDI diesel.

| Overview | Trips |
|:--:|:--:|
| ![Overview](docs/screenshots/overview.jpg) | ![Trips](docs/screenshots/trips.jpg) |
| **Charges** | **Battery** |
| ![Charges](docs/screenshots/charges.jpg) | ![Battery](docs/screenshots/battery.jpg) |
| **Control** | **Statistics** |
| ![Control](docs/screenshots/control.jpg) | ![Statistics](docs/screenshots/statistics.jpg) |
| **Map** | **Places** |
| ![Map](docs/screenshots/map.jpg) | ![Places](docs/screenshots/places.jpg) |
| **Activity** | **System** |
| ![Activity](docs/screenshots/activity.jpg) | ![System](docs/screenshots/system.jpg) |

## Install

The image is [`steffenr/skoda-mate`](https://hub.docker.com/r/steffenr/skoda-mate) (`linux/amd64`, `linux/arm64`):

```bash
mkdir -p ~/skoda-mate && cd ~/skoda-mate
curl -LO https://raw.githubusercontent.com/steffenr/skoda-mate/main/docker-compose.yml
docker compose up -d          # http://localhost:8080 → setup form
```

The setup form asks for a dashboard login and an **API key** from the MyŠkoda app
([go.skoda.eu/api-keys](https://go.skoda.eu/api-keys)); choose all your cars when you create it. On Unraid, install
`skoda-mate` from [Community Applications](https://ca.unraid.net/apps/skoda-mate-182eamj1i7s3dj).

Only looking? `docker run --rm -p 8080:8080 -e DEMO=1 steffenr/skoda-mate:latest` starts the demo: a fictional car
with two months of history, no account needed.

| Guide | |
|---|---|
| [Install](https://steffenr.github.io/skoda-mate/docs/getting-started/install) | Docker, `docker run`, file permissions, without Docker |
| [Unraid](https://steffenr.github.io/skoda-mate/docs/install/unraid) | Community Applications, Compose Manager, autostart |
| [First-run setup](https://steffenr.github.io/skoda-mate/docs/getting-started/first-run-setup) | Login, setup code, API key, S-PIN, forgotten password |
| [Configuration](https://steffenr.github.io/skoda-mate/docs/running/configuration) | Environment variables and where to set them |
| [Security](https://steffenr.github.io/skoda-mate/docs/running/security) | The data folder, sessions, HTTPS, what leaves your network |
| [Reverse proxy](https://steffenr.github.io/skoda-mate/docs/running/reverse-proxy) | Proxy headers, cookie, Caddy and nginx examples |
| [Backup and update](https://steffenr.github.io/skoda-mate/docs/running/backup-and-update) | What to back up, updating, moving to another machine |

## What the API cannot do

Mate uses only Škoda's official API. It returns **one live reading per request**, about **20 requests per hour per
car**, and **no history**: trips and charges are derived from Mate's own readings, so their times are accurate to the
poll interval and a trip has no route line. Not offered, because the API cannot: lock and unlock, honk and flash,
outside temperature, warning lights, battery health (an estimate is shown instead), push updates and a real wake-up.
The API does not report battery capacity, tank size or prices either; enter them in Settings and Prices.

How this shapes the app: [the official API](https://steffenr.github.io/skoda-mate/docs/how-it-works/official-api),
[request budget and polling](https://steffenr.github.io/skoda-mate/docs/how-it-works/request-budget), [wake up car](https://steffenr.github.io/skoda-mate/docs/how-it-works/wake-up),
[how trips and charges are derived](https://steffenr.github.io/skoda-mate/docs/how-it-works/trips-and-charges) and [costs and prices](https://steffenr.github.io/skoda-mate/docs/how-it-works/costs).
Integrations: [Home Assistant](https://steffenr.github.io/skoda-mate/docs/integrations/home-assistant), [webhooks](https://steffenr.github.io/skoda-mate/docs/integrations/webhooks),
[evcc](https://steffenr.github.io/skoda-mate/docs/integrations/evcc) and the [JSON API](https://steffenr.github.io/skoda-mate/docs/integrations/json-api). Stuck? The [FAQ](https://steffenr.github.io/skoda-mate/docs/help/faq),
[pitfalls](https://steffenr.github.io/skoda-mate/docs/help/pitfalls) and [troubleshooting](https://steffenr.github.io/skoda-mate/docs/help/troubleshooting).

## Development

The repository ships its DDEV setup (`.ddev/config.yaml`, `config.skoda-mate.yaml`, the uv/Python image, `ddev test`).
No host Python needed; SQLite means no database container.

```bash
ddev start          # first start builds the image, ~1 min
ddev launch         # https://skoda-mate.ddev.site → setup form
ddev logs -f        # app log, including the first-run setup code
ddev test           # pytest in the container (args: ddev test -k recorder)
```

uvicorn runs with `--reload`. **The DDEV site opens the real data of this checkout** (`./data/`), not a sandbox. For
demo data without DDEV, use a scratch database:

```bash
uv venv --python 3.15 && uv pip install -e '.[dev]'
DEMO=1 DB_PATH=/tmp/demo.db .venv/bin/uvicorn --factory skoda_mate.web:app   # http://localhost:8000
```

- Backend: Python 3.15, FastAPI, httpx, SQLite. `pytest` runs against fixtures shaped like the official OpenAPI schema;
  `ruff` and `mypy` are the gates.
- Frontend: vanilla ES modules, no build step ([docs/DASHBOARD.md](docs/DASHBOARD.md)); design system in
  [DESIGN.md](DESIGN.md).
- Checks: `uv run --extra dev pytest -q`, `uv run --extra dev ruff check`, `uv run --extra dev mypy`. The frontend checks
  need **Node 26** (`.nvmrc`, so `nvm use` does it) and one `npm ci` in `scripts/dom-smoke`; `run.mjs` renders every page
  in jsdom against a demo server, `a11y_axe.mjs` and `a11y_contrast.mjs` are the accessibility
  checks. CI runs the fast checks on every push; the accessibility audit runs on demand
  (**Actions → Accessibility → Run workflow**) and files its findings as GitHub issues.
- Commits: one logical change each, subject `type(scope): imperative summary`. Run `git config core.hooksPath .githooks`
  once per clone: `commit-msg` checks the subject and `pre-commit` refuses staged live data and secrets. In Claude Code,
  `/commit-split` groups uncommitted work into such commits and asks before committing.
- Docs and site: a user-visible change also updates the README, the user guides in `docs-site/` and the landing page
  (`site/`, 15 languages); `docs/` holds the developer docs.
  Before a release, run `scripts/check_docs_coverage.sh` (it compares the commits since the last tag with the changed
  docs); the `docs-site-updater` agent in `.claude/agents/` does the editing. The table of what belongs where is in
  [AGENTS.md](AGENTS.md).
- Docs site: VitePress in `docs-site/`, published under the landing page at `/docs/` by the Pages workflow. Preview with
  `npm install` and `npm run dev` there (Node 26); `npm run build` fails on dead links and runs in CI.
- Agent instructions: [AGENTS.md](AGENTS.md). Feature comparison: [feature parity](https://steffenr.github.io/skoda-mate/docs/getting-started/feature-parity).

### Releasing

Maintainers only: **Actions → Release → Run workflow**, pick `patch`, `minor` or `major`. It runs the tests, bumps the
version in `pyproject.toml`, `uv.lock` and `skoda_mate/__init__.py`, commits `chore(release): X`, pushes commit and tag
atomically, and publishes the release. Nothing is tagged unless the tests pass; the tag must point at `main`. The
release then publishes the image as `X.Y.Z`, `X.Y` and (non-prereleases) `latest`, with the tag's version stamped in, so
sidebar, System page and `/health` agree even for a release created by hand in the GitHub UI.

Needs three repository secrets: `RELEASE_PAT` (fine-grained, **Contents: Read & write**; `GITHUB_TOKEN` cannot be used
because its pushes and releases trigger no further workflows), `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN` (read/write).

## License

Copyright (C) 2026 Steffen Rühlmann. Licensed under the [GNU Affero General Public License v3.0](LICENSE)
(`AGPL-3.0-only`): modified versions that are distributed or offered over a network must publish their source under the
same license.

The project was inspired by [leapmotor-mate](https://github.com/ProtossBlaster/leapmotor-mate), maintained by
**Silvio Bressani**; its structure and feature set shaped this one. The two are independent projects, with no shared code
and no affiliation.
