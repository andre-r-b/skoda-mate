# Wake up car

The official API has no wake-up operation. A sleeping car is answered by Škoda with its last report, which may be
hours old. Until the API offers a real wake-up, Mate has a workaround: it sends the car a command that changes nothing.

## Quick answers

| Question | Answer |
|---|---|
| What does *Wake up car* send? | The charge mode the car already has. |
| Why does it cost 3 requests? | A fresh reading of the charge mode, the command, and the reading after it. Only 2 when Mate's last reading is less than 2 minutes old. |
| Why is there no button for my diesel? | Petrol and diesel cars have no charge mode to send. |
| Can it hurt the car? | Frequent wake-ups draw on the 12 V battery. The car may then block remote access for a while to protect it. |
| Does Mate wake the car on its own? | Only after charging, only if you switch it on, and at most 3 times a day. |

## How the manual wake-up works

The **Wake up car** button sits next to *Refresh now*. Pressing it:

1. **Reads the car first**, if Mate's last reading is more than 2 minutes old. The charge mode may have changed in the
   MyŠkoda app since, and sending the old one would undo that change.
2. **Sends the current charge mode** (`setChargeMode`). The value is the same, so nothing changes, but the command has to
   reach the car, which wakes its telematics.
3. **Reads again after 90 seconds.** A woken car reports part by part within about 70 seconds, the charging part last.
   A *Refresh now* in between does not cancel this reading.

That is up to 3 requests, all from the reserve that background polling leaves free (see
[Request budget and polling](/how-it-works/request-budget#the-reserve)). Without 2 free requests, Mate refuses and says
when to try again.

The button appears only for a car that offers the charge mode command and has already reported its charge mode.

Before the first wake-up, a note explains the 12 V battery risk. *Do not show this again* lasts in that browser.

## Automatic wake-up after charging

A car that falls asleep right after a charge keeps reporting "charging". **Wake up the car automatically** under
Settings → Polling (off by default, only for cars that charge) wakes it once when such a report has had no update for a
set time.

| Rule | Value |
|---|---|
| Wait before waking | 15 minutes to 4 hours, default 30 minutes |
| Per report | once: a report that stays silent is not woken again |
| Per day | at most 3 |
| Gap between two | at least 1 hour |
| Quota | at least 2 requests left |
| Cost | 2 requests: it runs right after a reading, so the charge mode is current |

The day's wake-ups survive a restart, so restarting never allows more of them. With [evcc](/integrations/evcc) set up,
a car whose last position is at home is not woken at all: evcc already tells whether it charges, and Overview shows that.
Nothing else is ever woken automatically.

Every wake-up, manual or automatic, appears in **Activity** with the other commands.

## Why not wake more often?

Each wake-up keeps the car's telematics awake for a while and draws on the 12 V battery. Škoda does not publish a safe
number. The limits above stay well clear of trouble; the price is that a sleeping car's last report sometimes stays on
screen for a while, marked as probably out of date.
