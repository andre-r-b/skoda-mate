# evcc

Škoda Mate can use [evcc](https://evcc.io) to tell solar charging from grid charging at home. This page explains why,
what Mate takes from evcc, and where the line is.

## Why evcc, and why not more

evcc is a mature, well-maintained product. It knows practically every wallbox on the market, controls them, follows
the PV surplus and meters every charging session. Mate does not rebuild any of that, and it does not try to mirror
evcc's features in its own dashboard either.

Mate needs one thing from evcc: whether a home charge ran on solar or on grid power. A kWh from your own PV costs only
the feed-in tariff you give up (often around 8 ct); a kWh from the grid costs the full price (often around 30 ct).
Without that distinction every home charge would be priced as grid power. evcc already measures this, so Mate reads it
and builds no inverter or meter integration of its own.

Everything else stays in evcc: charging plans, battery control, the choice of wallbox and how it is driven. Use evcc's
own interface for those.

Mate takes over one convenience: evcc's basic control, meaning the three charge modes Off, Smart and Fast, and on the
Control page Target SoC and Min SoC. You do not have to switch apps for that, and a limit set at the wallbox costs no
Škoda request, unlike the car's own charge limit. Anything beyond that stays in evcc.

## What Mate uses

| What | evcc endpoint | Purpose |
|---|---|---|
| Charging sessions | `GET /api/sessions` | Metered energy, price and solar share of each wallbox session, matched to Mate's charges |
| Loadpoint state | `GET /api/state` | evcc's version, site name and `apiReady` (to confirm evcc answers and is ready), the current charge mode, Target and Min SoC, whether the car is connected or charging, evcc's feed-in tariff, its current grid price (`tariffGrid`, display only) and its vehicle list |
| Charge mode | `POST /api/loadpoints/{id}/mode/{mode}` | The three basic modes, Off / Smart / Fast, on Overview and Control |
| Target SoC | `POST /api/loadpoints/{id}/limitsoc/{soc}` | evcc's charge limit for the current session (Control); once the car is unplugged evcc falls back to the vehicle's own limit |
| Min SoC | `POST /api/vehicles/{name}/minsoc/{soc}` | The evcc vehicle's minimum, charged at full power even without sun (Control) |

That is the whole list. All five are local requests that evcc answers without a login. Mate never calls an endpoint
that needs evcc's admin password: it cannot read or change evcc's configuration, devices, tariffs, logs or backups.

## Setting it up

1. In Mate, open **Settings → Energy manager (EMS)**, next to Home Assistant; evcc is its first section.
2. Enter evcc's address on your network, for example `http://192.168.1.10:7070`, and tick **Enabled**.
3. Pick your car from the list of vehicles evcc knows; the list fills in once the address is saved.
4. The **feed-in tariff** on the Charge prices page, under Home, comes from evcc and is read-only. Tick **Override
   feed-in tariff** only if evcc cannot provide one: a second value in Mate can drift apart from the one evcc uses.

evcc's remote access (via evcc.cloud) is not needed: Mate talks to evcc on the local network.

Demo mode (`DEMO=1`) makes no network requests, so evcc cannot be set up there: saving the settings, syncing and
changing the charge mode or a SoC are refused ("Demo mode sends nothing over the network.").

## How it works

### Sync

- Every 5 minutes Mate reads evcc's state. Only an answer that carries evcc's version, and reports `apiReady`, counts as
  evcc (versions without the flag count as ready; an evcc still starting up is an error until then). Settings shows it
  next to Connected, for example "evcc 0.319.1 · Zu Hause". Anything else at the address is an error, and no sessions are
  read.
- Mate then reads the sessions and gives each to the Mate charge it overlaps most in time. These requests stay on your
  network and do not count against Škoda's request budget.
- Only a charge that can have been at the home wallbox gets a session: one marked Home, one at the home place, or one
  with no place to tell. DC charges, charges marked Public and charges away from home never do, so a guest's session at
  home cannot price your car's charge at work. A linked place that is not home also wins over evcc when Mate decides
  home or public.
- A sync rewrites only the time span evcc's sessions cover, so an evcc with few or no sessions (after a reset) wipes
  nothing. If evcc cannot be reached, the prices from the last good sync stay and Settings shows the error.

### Pricing

- A home charge with an evcc session costs what it really cost: evcc's price for the session, with the grid share at the
  real grid price (dynamic tariffs included) and the solar share at evcc's feed-in tariff.
- With the feed-in tariff overridden in Mate, only the solar share is repriced: evcc's value out, Mate's in. evcc reports
  its feed-in tariff only as it is now, so that is the value taken out (none: evcc priced solar at 0).
- A cost entered by hand always wins. evcc's metered price comes before a flat rate on the home place.
- With evcc set up, the Charge prices page says which price applies to which home charge. The fixed home price is
  labelled "Used for home charges evcc did not meter" (a socket, charges before evcc). A read-only row shows evcc's
  current grid price (`tariffGrid`) as of the last sync, for transparency only: no charge is priced from it. Without a
  grid tariff it says "No grid price from evcc". There is no link to evcc's interface, because Mate's address for evcc may
  be one only the server can reach.
- Cheaper home times work with or without evcc. evcc's price comes first wherever it delivered one. Mate's times price
  only home charges evcc has no price for: a session without a price, a charge at a socket, or one before evcc was set
  up. They apply from the date they are saved (midnight in the windows' time zone).

### Control

- The charge-mode buttons on Overview and Control act on the wallbox the car is at, as evcc sees it. At none of evcc's
  wallboxes there are no buttons. With no car linked to an evcc vehicle, Mate controls evcc's single wallbox; with
  several wallboxes there is no control, because which one the car is at would be a guess.
- Target SoC and Min SoC (Control only) are sliders in 5 % steps with − and + buttons and no "Set" button: the value goes
  to evcc once it has settled for a moment. Min SoC needs the vehicle evcc recognises at the wallbox.
- Overview and Control ask evcc on every refresh (30 s) but never wait for it, so an offline evcc holds nothing up and a
  slider being moved is not reset.

### Smart mode pauses

In Smart mode evcc charges at full power up to the Min SoC, and above it only with solar surplus. While it waits (Smart,
car connected, not charging, level from the Min SoC up to the target, car at the home place), Overview and Control show
"Paused by evcc" with that explanation. Since Škoda API 1.2.0 the car reports such a pause as a charging error with the
reason `ERROR_CHARGING_SYSTEM`; during evcc's pause Mate shows only the label. Fast or Off, a level below the Min SoC, an
unreadable evcc or any other error reason (a plug lock error, no grid voltage) keep the red error: then it is worth a look.

### When the car reports late

A parked car reports only when it wakes up. evcc sees the wallbox live, so Mate uses it as a fallback while the car
stands at the home place:

- **Cable pulled:** the car may still say "plugged in" or "charging error". If evcc reports no car connected, Overview
  and Control show "Cable not connected" with a note that this comes from evcc, and Start charging is disabled.
- **Charge ended while the car sleeps:** Škoda keeps its last report ("charging"). If that report is over 10 minutes old
  and evcc has the car connected but not charging, Mate shows "Plugged in, not charging" with an "According to evcc" chip
  and a note on when the car last reported, and hides power and time left.
- **Limits:** away from home, or without a home place or position, the car's own state stands. evcc knows only the home
  wallbox, says no more than charging yes or no, and cannot tell a guest's car from yours when no evcc vehicle is linked.
  A fresher report from the car always wins. Stored readings, the event log, Home Assistant and webhooks keep what the
  car reported.
- **Wake-up:** the automatic wake-up (Settings → Polling) leaves such a car alone while evcc can be read and the car's
  last position is at the home place. Away from home, or with evcc unreachable, a silent "charging" report is woken as
  without evcc (`evcc.knows_charging`).

## Other energy managers

Mate only knows evcc. For another energy manager (EMS) that pauses charging when there is too little sun, the
**Energy manager (EMS)** card in Settings has **Other energy manager**. With its switch on, the car's
`ERROR_CHARGING_SYSTEM` shows as "Charging interrupted" instead of a red error; other errors still show.

- While the switch is off and no evcc is set up for the car, that error carries a short question about an energy
  manager, with a link to Settings.
- The switch changes only what Overview and Control show. The event log, Home Assistant and webhooks report the error
  as the car sends it.

An energy manager Mate could ask, as it asks evcc, is welcome as an issue.

## Off means off

evcc support is an optional module (`skoda_mate/evcc.py`). While it is not set up, none of it is visible or active:
no solar share, no feed-in tariff, no charge-mode buttons, and every charge is priced from your tariff alone.
Switching it off removes the evcc figures from all charges.

## Security

evcc lets any device on your network switch its charge mode; that is how evcc is designed. Mate does not widen that:
the browser never talks to evcc directly, only to Mate, and Mate's evcc endpoints sit behind the dashboard login. Each
mode or SoC change made through Mate is recorded in the car's event log.
