# The official API

Škoda Mate talks to one service only: Škoda's official MyŠkoda Public API at `public.api.connect.skoda-auto.cz`. You
create an API key in the MyŠkoda app ([go.skoda.eu/api-keys](https://go.skoda.eu/api-keys)), paste it with your VINs
into the setup form, and Mate sends it as the `X-API-Key` header. Your Škoda account password is never involved.

This page explains what that API gives Mate, what it does not, and why that shapes almost everything you see in the
dashboard.

## Quick answers

| Question | Answer |
|---|---|
| Can Mate lock or unlock the car? | No. The API has no lock operation; the lock state is shown read-only. |
| Where do trips and charges come from? | Mate derives them from its own readings. The API has no history. See [How trips and charges are derived](/how-it-works/trips-and-charges). |
| Why only one reading every 20 minutes? | Škoda allows about 20 requests per hour per car. See [Request budget and polling](/how-it-works/request-budget). |
| Why is there no route line on the map? | The car reports no position while driving. |
| Can I use my MyŠkoda login instead of a key? | No. The unofficial login-based library (myskoda) is end-of-life; Mate uses only the official API. |
| What happens when the key expires? | Mate shows the expiry date, warns two weeks ahead and stops polling once Škoda rejects the key. Paste a new one under Settings. |

## One request, one reading

The API has one read operation, `getVehicle`. A single request returns every data part at once:

| Part | What it holds |
|---|---|
| `info` | Name, licence plate, picture, VIN |
| `status` | Doors, windows, lights, trunk, bonnet, sunroof, lock state |
| `odometer` | Mileage |
| `parkingPosition` | Parked or driving, and the position and address while parked |
| `charging` | Charging state, power, type (AC/DC), plug, battery level, electric range, charge limit and modes |
| `chargingProfiles` | Saved charging locations with their targets and times |
| `fuelStatus` | Fuel level and range for combustion and hybrid cars |
| `airConditioning`, `auxiliaryHeating`, `activeVentilation` | Climate state and targets |
| `operations` | The remote operations this car accepts |

Mate always asks for all parts: the quota counts requests, not parts. Each part carries the time the car made the
report (`carCapturedTimestamp`). Mate uses that time, not the time it asked, to tell a fresh report from an old one
that Škoda answers again while the car sleeps.

A part can come back as *unsupported* (the car does not have it), *disabled* (consent, licence or workshop mode) or
*temporarily unavailable*. **System → Capabilities** lists each part with its state.

```mermaid
flowchart LR
  car[Car] -->|reports when awake| skoda[Škoda cloud]
  poller[Mate poller] -->|getVehicle, ~20 per hour| skoda
  poller --> db[(SQLite in data/)]
  db --> dash[Dashboard]
  db --> mqtt[Home Assistant via MQTT]
  db --> hooks[Webhooks]
  dash -->|commands| poller
```

## Remote operations

The car lists the operations it accepts, and the dashboard shows a control only when the car lists it:

| Operation | In Mate |
|---|---|
| Start and stop charging | Control → Charging, Overview |
| Charge limit | Control → Charge limit (cars usually accept 50 to 100 % in steps of 10) |
| Charge mode | Control → Charge mode (the modes the car offers) |
| Charging current | Control → Charging → Maximum current (reduced/maximum, or 5, 10, 13 or 32 A, whichever the car lists) |
| Charging profiles | Control → Charging profiles |
| Climate start and stop | Control → Climate, Overview |
| Auxiliary heater start and stop | Control → Auxiliary heater; starting needs the S-PIN, stored in Settings |
| Ventilation start and stop | Control → Ventilation |

A command answer (`202`) only means Škoda accepted the request. Mate reads the car again 45 seconds later to see what
happened, and the command appears in **Activity** with its result.

## What the API cannot do

These are missing from the API, so Mate does not offer them:

- Lock and unlock, honk and flash, and a real wake-up. [Wake up car](/how-it-works/wake-up) is a labelled workaround.
- Trip and charging history, a driving route, speed traces.
- Battery capacity and battery health. Enter the capacity in Settings; the health is an estimate from charges.
- Outside temperature, service intervals, warning lights, software version.
- Seat and steering-wheel heating, climate timers.
- Push updates. Mate has to ask.
- Sending a destination to the car, charger search.

**System → Capabilities** keeps the full list, with the reason for each item.

## The contract check

Mate's list of operations and data fields follows contract version 1.3.0 of the API. `scripts/check_contract.py`
compares it with Škoda's published OpenAPI description and fails when Škoda adds an operation or field that Mate does
not know yet, so a new capability is noticed rather than missed.

## Personal use

Škoda licenses the public API for private use, not for commercial services. Mate is built for one household: up to
[five cars](/how-it-works/several-cars) on one key.
