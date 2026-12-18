# Try the demo

The demo runs Mate with a fictional car and about two months of history: no account, no API key, and nothing reaches
Škoda. Only the map tiles and the car picture load from the internet, as they do in a real installation. The demo is
what the screenshots in these docs show.

![The demo Enyaq on the Overview page, with the demo-mode notice on top](../../docs/screenshots/overview.jpg)

```bash
docker run --rm -p 8080:8080 -e DEMO=1 steffenr/skoda-mate:latest
```

Open `http://localhost:8080`. Nothing is kept: without a volume the data disappears with the container.

From a checkout, with a scratch database so your real data stays untouched:

```bash
uv venv --python 3.15 && uv pip install -e '.[dev]'
DEMO=1 DB_PATH=/tmp/demo.db .venv/bin/uvicorn --factory skoda_mate.web:app
```

That one listens on `http://localhost:8000`.

## More cars

| `DEMO_CARS` | Cars |
|---|---|
| `1` (default) | An Enyaq, electric |
| `2` | The Enyaq and an Elroq, to try the car switcher |
| `3` | The Enyaq, a Superb iV plug-in hybrid and an Octavia TDI diesel, to see the [drivetrains](/how-it-works/drivetrains) side by side |

## What the demo does not do

- No dashboard login can be created; the demo is open to anyone who reaches it.
- Commands are answered by the fictional car; nothing reaches Škoda.
- Webhooks can be edited, but nothing is sent: no deliveries, and **Send test** is refused.
- evcc and MQTT cannot be set up or tested.

Do not point a demo at your real database. The fictional history would mix with your car's. See
[Pitfalls](/help/pitfalls).
