---
layout: home
hero:
  name: Škoda Mate
  text: Trips, charges and costs for your Škoda
  tagline: A self-hosted dashboard on the official MyŠkoda Public API. One container, your own database, no cloud of ours.
  image:
    src: /icon.svg
    alt: Škoda Mate
  actions:
    - theme: brand
      text: Install it
      link: https://github.com/steffenr/skoda-mate#install
    - theme: alt
      text: Project page
      link: https://steffenr.github.io/skoda-mate/
features:
  - title: Trips and charges
    details: Mate turns the car's live readings into trips and charging sessions, with energy, consumption and cost. Estimates are marked as estimates.
    link: /how-it-works/trips-and-charges
  - title: What it really cost
    details: Your home, public and fuel prices with their history, cheaper night rates, per-place prices and, with evcc, the solar share of every home charge.
    link: /how-it-works/costs
  - title: Only real controls
    details: Charging, charge limit, climate and the auxiliary heater, exactly what the official API offers for your car. Nothing it cannot do.
  - title: Home Assistant and webhooks
    details: MQTT discovery creates a device per car, and signed webhooks tell your own scripts when a trip or charge starts or ends.
    link: /integrations/home-assistant
---

<div class="vp-doc home-extra">

## These docs are being written

This site will explain every part of Škoda Mate in depth. **How Mate works** is here: [the official
API](/how-it-works/official-api), [the request budget](/how-it-works/request-budget), [how trips and charges are
derived](/how-it-works/trips-and-charges) and [how costs are calculated](/how-it-works/costs), along with the guides for
Home Assistant, webhooks, evcc and Unraid, [a page for each part of the dashboard](/dashboard/overview), and help when
something is off: a [FAQ](/help/faq), the [pitfalls](/help/pitfalls) people run into and
[troubleshooting](/help/troubleshooting). Install, setup and configuration are still in the
[README](https://github.com/steffenr/skoda-mate#readme).

## Quick start

```bash
docker run -d --name skoda-mate -p 8080:8080 -v "$PWD/data:/data" --restart unless-stopped \
  steffenr/skoda-mate:latest
```

Then open `http://localhost:8080` and follow the first-run setup. You need an API key, created in the MyŠkoda app
([go.skoda.eu/api-keys](https://go.skoda.eu/api-keys)); everything is published under the AGPL-3.0 on [GitHub](https://github.com/steffenr/skoda-mate).

</div>
