# Request budget and polling

Škoda limits the requests per hour per car and calls the limit "not final". It was 20 when the API launched. Mate does
not assume a number: it reads the limit from the `RateLimit-Limit` header of every answer and shows it on System, under
Request budget. The top bar counts against that limit minus the reserve. Every reading and every command is one request. Mate plans its polling around that limit so it never runs
into it, and keeps a few requests free for what you do in the dashboard. Until the first answer arrives it starts from 20.

## Quick answers

| Symptom | Why |
|---|---|
| The top bar says `15/16` | 15 requests are used, 16 are available for background reading. It does not mean "15 left". See [The counter](#the-counter). |
| The counter is amber | No background slot is left. Mate waits for Škoda's window to reset; commands and *Refresh now* still have their reserve. |
| *Refresh now* says to wait | The reserve is used up too. The message says when the next slot frees. |
| Nothing was read right after a restart | On purpose: Mate waits the normal interval since its last request. |
| A charge still shows "charging" long after it ended | The car fell asleep with that report. See [Sleeping cars](#sleeping-cars). |
| Polling stopped completely | Škoda rejected the key (expired or not authorised). Enter a new key under Settings. |

## Intervals

| Car state | Default interval | Requests per hour |
|---|---|---|
| Parked | every 20 minutes | 3 |
| Charging, climatising or driving | every 5 minutes | 12 |

**Settings → Polling** changes both. Neither goes below 3 minutes, because that would use more than the 20 requests an hour
Škoda started with. The parked interval can be up to 6 hours, the active one up to 1 hour and never longer than the parked one.

After a command Mate reads again 45 seconds later (90 seconds after [Wake up car](/how-it-works/wake-up)), because the
command's answer only says Škoda accepted it, not what the car did.

## The reserve

Background polling never uses the last **4 requests** of the hour. They stay free for commands and *Refresh now*, so
the car can still be controlled when polling has used its share. Settings → Polling sets the reserve (0 to 10).

## Whose count wins

Every Škoda answer carries `RateLimit-*` headers: the limit, how many requests are left, and when the window resets.
Those headers are authoritative, in both directions:

- Škoda's window resets on its own schedule, so it may allow more than a sliding hour of Mate's own calls suggests. Mate
  then uses the extra room.
- Until that window ends, Mate counts what the header said was left, minus the requests it sent after reading it.

Mate also keeps its own log of calls in the database, so a restart cannot overspend. That log is the fallback before
the first answer, after the window Škoda described has ended, and when a header is missing.

A few answers do not count:

- `401` and `403` (key rejected) do not use quota, according to Škoda's documentation. Mate gives the slot back and stops
  polling until the key is replaced, because retrying cannot help.
- A request that never reached Škoda (network error) is given back too.
- A `429` (limit exceeded) stops all requests for the time in its `Retry-After` header, or 5 minutes without one.

Other failures back off: 1 minute, then doubling up to 30 minutes, until a reading succeeds.

## The counter

The counter in the top bar reads *requests Škoda counts as used* / *requests available for background reading*. The
second number is the quota minus the reserve: 20 − 4 = 16. So `15/16` means one automatic reading is left, and the 4
reserved requests are still free for commands and *Refresh now*.

The counter turns amber when no reading slot is left. Mate then waits until Škoda's window resets, or until the oldest
of its own calls is more than an hour old. The status line shows when the next check happens. **System → Status** shows
the full picture: limit, reserve, used, left, and what the last header said.

## Sleeping cars

A car reports only while it is awake. Parked, it falls asleep and Škoda answers every request with its last report.
That matters most right after charging:

- A car that falls asleep during or right after a charge keeps reporting "charging", sometimes for hours.
- Reading it every 5 minutes would only spend requests on the same old report.

So when the last report shows an active state (charging, climate, driving) but is **more than 30 minutes old**, Mate
goes back to the parked interval. The header says the car is **probably asleep**, and the charge state carries a note
that it may be out of date. Home Assistant gets the same flag, so an automation can tell an old "charging" from a real
one.

A repeated report counts once, at the time the car made it, so it never inflates a charge. See
[How trips and charges are derived](/how-it-works/trips-and-charges#sleeping-cars-and-repeated-reports).

To get a fresh report from a sleeping car, use [Wake up car](/how-it-works/wake-up), or switch on the automatic wake-up
after charging.

## Restarts

A restart is not a reason to ask again. Mate reads its call log on start and waits the active interval since its last
request before the first reading. Updating the container every few minutes therefore cannot use up the quota.

## Several cars

Škoda counts per car. Each car has its own budget, its own reserve and its own counter; see
[Several cars](/how-it-works/several-cars).
