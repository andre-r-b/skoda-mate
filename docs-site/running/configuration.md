# Configuration

Almost everything is set in the dashboard, under [Settings](/dashboard/settings): units, language, polling, battery
and tank, MQTT, webhooks and evcc. Environment variables cover only what has to be known before anyone signs in, plus
a fallback for older MQTT setups.

**Logins and Škoda keys are never read from the environment.** The dashboard login, the API key and the S-PIN come
from the [setup form](/getting-started/first-run-setup) and live in the data folder, encrypted or hashed.

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `DB_PATH` | `/data/skoda_mate.db` | The SQLite database. The image sets the container path; a host install must set a writable path. `secret.key` and `setup-code.txt` live in the same folder. |
| `COOKIE_SECURE` | off | `true` forces the `Secure` flag on the session cookie. Not needed behind a proxy that sends `X-Forwarded-Proto: https`; see [Reverse proxy](/running/reverse-proxy). |
| `API_TOKEN` | unset | A bearer token, so scripts can call the [JSON API](/integrations/json-api) without a session. |
| `SETUP_CODE` | generated | Your own first-run setup code; then no `setup-code.txt` is written. |
| `DEMO` | off | `1` runs the [demo](/getting-started/demo): fictional cars, no account, nothing sent to Škoda. |
| `DEMO_CARS` | `1` | `2` adds a second electric car; `3` gives an electric car, a plug-in hybrid and a diesel. |
| `MQTT_HOST`, `MQTT_PORT`, `MQTT_USER`, `MQTT_PASSWORD` | unset, `1883`, empty | Home Assistant broker for older installs. Once the MQTT settings are saved in the dashboard, these are ignored. |
| `MQTT_PREFIX` | `skoda_mate` | Discovery and topic prefix for that fallback. |

A value of `1`, `true` or `yes` switches `COOKIE_SECURE` on.

## Where to set them

| Install | Where |
|---|---|
| Docker Compose | A `.env` file next to `docker-compose.yml`, or exported before `docker compose up -d`. Compose forwards only the variables it lists, which is all of the above except `DB_PATH`. |
| `docker run` | `-e NAME=value` per variable. |
| Unraid | The template's fields, or `unraid/docker-compose.yml`; see the [Unraid guide](/install/unraid). |
| DDEV | `DB_PATH` is in `.ddev/config.skoda-mate.yaml`. |
| Without Docker | Exported in the shell or the service unit that starts uvicorn. |

## Port

Inside the container Mate listens on **8080**. Change the published port on the left side of `ports: ["8080:8080"]`.
A host install picks its own with uvicorn's `--port`.
