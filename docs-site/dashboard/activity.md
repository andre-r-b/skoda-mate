# Activity, parked loss and data quality

Three views answer "what did the car do, what did it cost me while parked, and can I trust the numbers":

![Activity page of the demo Enyaq](../../docs/screenshots/activity.jpg)

| View | Where | Source |
|---|---|---|
| Activity timeline | **Activity** page, tab **Timeline** (the **List** tab is the event log) | `skoda_mate/activity.py`, `GET /api/vehicles/{vid}/timeline` |
| Parked loss | **Statistics** tab **Parked**, and the parked card on **Overview** | `skoda_mate/activity.py`, `GET /api/vehicles/{vid}/parked-loss` |
| Data quality | **System** page, **Data quality** card | `skoda_mate/quality.py`, `/api/vehicles/{vid}/quality` |

All three read what Mate already stored. None of them asks Škoda for anything, so the request budget stays the same.

## The timeline

Each day shows one bar of non-overlapping intervals: drive, charge, climate (climate, auxiliary heater and ventilation
together), parked and unknown. Unknown is time with no reading for more than 6 hours; Mate never calls it parked.

**Precedence.** The readings give the base. Charges are laid over them, then trips. Where two claim the same time, a
drive wins over a charge, and a charge wins over anything the readings say. Within a reading the order is drive,
charge, climate, auxiliary heater, ventilation, parked.

**Day line.** Distance and energy belong to the day a trip or charge **started**. A charge that starts at 22:00 shows
its kWh and cost on that day; the next morning shows the charging time but no energy. A day without a charge leaves the
energy out instead of printing "0.0 kWh". A charge without an amount keeps the cost marked as partial.

The line always shows driving and parked time, plus charged energy (or charging time). Climate time, "not heard from"
time, distance and cost appear only when they are not zero, so no part reads "0".

- **Partly known cost:** "at least" and the known sum. If that sum is zero, the cost part is left out.
- **Rounds to zero** (under half a cent): "free", never "0.00".
- **Unknown cost:** left out.

A **week line** above the days sums the same parts from the endpoint's `summary`. Estimated intervals are drawn dimmed,
and "estimated" is in the bar's label, its tooltip and the text list.

**Bars and days.** A bar sits inside its day, which starts at the local midnight the server cut at from `tz_offset`, not
the browser's. A week across a daylight-saving change keeps every bar in place, and times in titles and labels use the
same axis. Only a drive or charge with a record is a button. The week buttons go back to the oldest reachable day
(today minus 30).

**Precision.** Mate sees the car only when it polls (every 20 minutes parked, about every 5 while driving, charging or
climatising), so boundaries are accurate to the poll interval, and a drive shorter than that can fall between two
readings. Guessed ends are marked as estimated. A day's minutes are rounded so its buckets add up to the time covered;
the page says "Times are accurate to the poll interval."

**Open trips and charges.** One that never ended is drawn up to the first reading that ends it: a parked reading for a
trip, a reading that is definitely not charging (known charge state, or unplugged) for a charge. These are the readings
**Close open trips** and **Close open charges** use. Without one it runs to the last reading (a drive in progress). The
end is marked as estimated either way.

## Parked loss

A parked stand is a run of readings with the car neither driving nor charging.

| Rule | Value |
|---|---|
| Minimum stand | 6 hours (the API accepts `min_hours` from 1 to 168) |
| Readings in one stand | no more than 1 hour apart, otherwise the stand ends |
| Loss | first level minus last level of the stand, in percentage points of the battery capacity (Settings) |
| Detection floor | Škoda reports whole percent. A stand with a drop of 0 is "below the detection floor" (one step is the capacity divided by 100), never a decimal loss |
| Unrecorded charge | a rise, or a drop of more than 20 points, is flagged "likely an unrecorded charge" and left out of every total |
| Overlaps | a stand that overlaps a recorded drive or charge is dropped, so a hole in the readings cannot inflate the loss |
| Cost | the loss in kWh at the place's price per kWh (a free place costs nothing), else the home or public price; never a per-minute price or a session fee |

Without a capacity, Mate shows the percentage drop but no kWh or cost. The totals use only valid stands.

The **Parked** tab asks only for parked loss, so a failing statistics request does not touch it. The chosen tab is
remembered per viewer for the session.

- It loads when you open it and when you change the period, not every 30 seconds like the other views, because a stand
  only counts after six hours.
- A stand below the detection floor has no cost. The sentence shows once per row, in the kWh column (its rate is a
  dash), and the cost basis (place, tariff) is named as for any other stand at that place.
- A range that ends before it starts, or a minimum stay of 0 or less, is refused.

The **Parked** tab shows 50 stands a page, newest first, with **Newer** and **Older** buttons. The figures above the
table always cover the whole period. In the API, `limit` (1–200, default 50) and `offset` select the page of
`sessions`; `total` counts every stand in the period, and `aggregates` (with `flagged`, the likely unrecorded charges)
do not depend on the page.

## Data quality

The card runs a fixed list of checks over the last 30 days and says how many findings each has. Severity is shown as
**Important** or **Info**.

| Check | Severity | Fix |
|---|---|---|
| Trips never ended (open for over 24 h) | Important | Close open trips |
| Charges never ended (open for over 24 h) | Important | Close open charges |
| Duplicate trips (same start and distance, a different end) | Important | Merge duplicate trips |
| Reading gaps, odometer jumps | Important | none |
| Estimated charge ends, inferred charges, approximate trips, API errors (24 h), missing data sections | Info | none |

**Reading gaps** count two things: a gap of more than 6 hours between readings, and the **silence** since the newest
reading when that is older than 6 hours. A gap that began before the 30-day window counts only if it ends inside it;
odometer jumps follow the same rule. A reviewed silence stays reviewed until the car is heard from again. **Missing data
sections** skips a section the car never reports, such as the charging section of a combustion car.

The card has no check for stuck operations: the official API records no remote operations (it answers 202 without a
body), so it could never fire. A row with no findings shows "No findings". When any check is reviewed, the header adds an
"n reviewed" chip, so an all-clear card is never ambiguous.

Each sample under **Review** has a `kind` with structured fields, plus `label` and `href` for other API clients. The
card builds each line from the fields in your language and uses `label` only for an unknown kind:

| `kind` | Fields |
|---|---|
| `trip`, `charge` | `id`, `at` (and `href`) |
| `gap`, `silence` | `from`, `to`, `hours` |
| `odometer` | `from_km`, `to_km`, `at` |
| `api_error` | `endpoint`, `at` |
| `section` | `name` |

When a check has more findings than samples, the panel adds "and N more".

Estimated charges are information only: a guessed end is how most live charges close, so there is nothing to repair.

**Review** on a check lists its findings. **Fix** (offered for open trips, open charges and duplicate trips only) runs
one repair. The Review panel says what the repair does ("What Fix does"), and the confirmation repeats it and lists the
findings it changes:

| Fix | What changes |
|---|---|
| Close open trips | Each trip gets an end: the first reading after its start that shows the car parked, otherwise its last reading. The trip is marked approximate. |
| Close open charges | Each charge gets an end: the first reading after its start that shows the car no longer charging, otherwise its last charging reading. The end is marked estimated. |
| Merge duplicate trips | Each group becomes one trip: the oldest keeps its numbers and the notes of all copies; the copies leave the lists but are saved with it ("Undo merge" on the trip page restores them). |

Every repair is logged on the **List** tab of Activity as "Data fixed" with the number of rows changed (for example
"Close open trips: 3 changed"). Marking a check as reviewed, or undoing that, is logged as "Data reviewed".

- **Exact copies go at every start.** Mate's startup clean-up (`schema.dedupe_trips`) silently removes trips with an
  identical start **and** end, keeping the lowest id and any note. It records no removed rows, so there is no "Undo
  merge" for them. The quality check handles what is left: the same start and distance, a different end.
- **Nothing is lost.** Merging folds the extra rows into the kept trip's stored parts; **Undo merge** on the trip page
  restores them, and a re-import does not bring them back. The other fixes only end rows that never ended, the way the
  live recorder would have, and never delete a row.
- **Mark as reviewed** hides what you have looked at without changing data. A reviewed check counts only findings
  **newer** than the review, so a new problem shows up again, and **Fix** changes only those. For missing data sections
  the review remembers the names. **Undo** removes the review.

## Demo

`DEMO=1` seeds a week with all three: commutes and a night charge, a morning pre-heat, hourly parked readings with a
standby drain of 1 to 2 % a day, and one trip stored twice (the second ends one second later, so the startup clean-up
keeps it). Data quality then has a finding to fix or mark as reviewed. It survives restarts of a saved demo database.
