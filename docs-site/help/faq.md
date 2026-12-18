# FAQ

Short answers, with a link to the page that explains each one in full.

## The car and the API

### Why can't Mate lock or unlock the car, honk or flash?

The official API has no such operations. Mate shows the lock state read-only and offers only what the API offers for
your car. See [What the API cannot do](/how-it-works/official-api#what-the-api-cannot-do).

### Why are there no warning lights, service dates or outside temperature?

They are not in the official API either.

### Can I use my MyŠkoda login instead of an API key?

No. Mate uses only the official API, which works with an API key created in the MyŠkoda app
([go.skoda.eu/api-keys](https://go.skoda.eu/api-keys)). The unofficial library that used the account login (myskoda) is
end-of-life. With a key, your account password is never involved.

### What happens when the API key expires?

Settings and System show the expiry date, and Mate warns two weeks ahead. Once Škoda rejects the key, polling stops
("The API key has expired"). Create a new key in the MyŠkoda app and enter it on the setup page (Settings → **Replace the
API key**). Your history stays.

### Why is battery health only an estimate?

Škoda does not report battery health. The Battery page shows the energy drawn from the wall for 100 % of charge, which
includes charging losses. See [Battery](/dashboard/battery#the-capacity-estimate-is-not-battery-health).

## Readings and the request budget

### Why does the counter say `15/16`? Are 15 requests left?

No: 15 are used, 16 are available for background reading, and 4 more are reserved for commands. So one automatic
reading is left. See [The counter](/how-it-works/request-budget#the-counter).

### Why does Mate read the car only every 20 minutes?

Škoda limits the requests per hour per car, and Mate reads the current limit from the API's headers. Every 20 minutes when parked and every 5 minutes while charging,
climatising or driving keeps well inside that, with a reserve for your commands. See
[Request budget and polling](/how-it-works/request-budget).

### Why does the car still say "charging" an hour after it finished?

It fell asleep right after charging, and Škoda keeps answering with that last report. After 30 minutes without a new
report Mate marks the state as **probably asleep**. *Wake up car* asks for a fresh report, and the automatic wake-up
can do it for you. See [Sleeping cars](/how-it-works/request-budget#sleeping-cars).

### Why does a wake-up cost 3 requests, and the automatic one 2?

A manual wake-up first reads the charge mode set now (unless the last reading is under 2 minutes old), then sends it
back, then reads what the car reports. The automatic one runs right after a reading, so it skips the first step. See
[Wake up car](/how-it-works/wake-up).

### Why did nothing happen right after I restarted Mate?

A restart does not poll early. Mate waits the normal interval since its last request, so frequent updates cannot use up
the quota.

## Trips and charges

### Why does my trip have no route on the map?

The car reports no position while driving. Mate knows where it stood before and after, and draws a straight line.

### Why is a trip marked ≈?

Mate saw only the odometer move between two parked readings, not the drive itself. Its times are estimated. See
[A drive Mate missed](/how-it-works/trips-and-charges#a-drive-mate-missed).

### Why do I see a charge Mate never watched?

The battery level rose while the car was parked and Mate was not reading it. Mate records such a rise as an *inferred*
charge. See [Inferred charges](/how-it-works/trips-and-charges#inferred-charges).

### Can I bring in my older trips?

Yes, from the MyŠkoda app's trip export. The app keeps roughly the last seven months. See
[Import](/dashboard/trips#import).

## Costs

### Why is a cost "unknown" instead of 0?

An input is missing: the battery capacity, the tank size, a fuel price, or the energy of a charge. Mate never shows a
missing figure as 0. See [What every cost needs](/how-it-works/costs#what-every-cost-needs).

### Why does a trip cost more after a fast-charging stop?

A trip costs what the energy in its battery cost, and the DC charge raised that price. See
[What a trip costs](/how-it-works/costs#what-a-trip-costs).

### Why don't the Trips and Charges totals match?

Charged energy also goes into parking losses and into the battery itself. The Trips page shows the balance. See
[Trips against charges](/how-it-works/costs#trips-against-charges).

## Integrations

### Can Home Assistant start the auxiliary heater?

No. Starting it needs the S-PIN, and that stays on Mate's Control page. Home Assistant can stop it, and start and stop
charging, climate and ventilation, once **Allow commands from Home Assistant** is ticked. See
[Home Assistant](/integrations/home-assistant).

### Why is there no lock entity in Home Assistant?

The API cannot lock. The lock state is a read-only binary sensor.

### Does Mate need evcc's admin password?

No. Mate uses only local evcc requests that need no login. See [evcc](/integrations/evcc).

## Cars and data

### How many cars can one installation follow?

Up to 5, with one API key that covers all of them. Each car has its own request budget, because Škoda counts per car.
See [Several cars](/how-it-works/several-cars).

### Is my data sent anywhere?

Mate talks to Škoda's API. Everything it derives stays in its SQLite database in `data/`. It sends data elsewhere only
where you set it up: your MQTT broker, your webhook URLs, your local evcc. Your browser loads three things from outside:
map tiles from OpenStreetMap, the map library (Leaflet) from cdnjs, and the car picture from Škoda's image host.

### I forgot the dashboard password. What now?

Reset it on the command line; the running app signs every old session out at once:

```bash
docker compose exec -u 10001 skoda-mate python -m skoda_mate reset-password
```

Add `--email you@example.com` to change the address too. The API key is not affected.
