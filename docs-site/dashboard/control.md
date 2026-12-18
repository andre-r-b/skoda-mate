# Control

Every remote command the car accepts, and the log of what was sent. Only supported controls are shown: what the car
does not list is not offered. **System → Capabilities** lists the rest, with the reason.

![Control page of the demo Enyaq](../../docs/screenshots/control.jpg)

## Every command costs a request

Škoda allows about 20 requests per hour per car, and every command uses one. The page shows how many are used this hour
and when the next is free. Commands come out of the reserve that background polling leaves free (see
[The reserve](/how-it-works/request-budget#the-reserve)).

Škoda answers a command with "Request performed", which means accepted, not done. The control shows "Waiting for the
car to confirm …" and Mate reads the car again after about 45 seconds.

## Charging

| Control | What it does |
|---|---|
| Start / stop charging | Needs the cable plugged in to start. |
| Charge limit | The target level. Most cars accept steps of 10 %. |
| Charge mode | One of the modes the car offers (manual, timer, preferred times, …). |
| Maximum current | Reduced or maximum, or a value in amperes, whichever the car accepts. Needs the car's charging settings from a reading. |

With [evcc](/integrations/evcc) set up, a **Wallbox (evcc)** card offers evcc's charge modes (Off, Smart, Fast), Target
SoC and Min SoC. Everything else stays in evcc's own interface.

## Climate

| Control | What it does |
|---|---|
| Climate | Start and stop, target temperature between 15.5 and 30 °C. **Without external power** lets it run on the battery when the car is not plugged in. |
| Auxiliary heater | Start and stop, duration 5 to 60 minutes, heating or ventilation only. Starting needs your S-PIN, stored under [Settings](/dashboard/settings#myskoda-api-key). |
| Ventilation | Start and stop, for cars that have it. |

Starting the auxiliary heater is only possible here, never from Home Assistant.

## Charging profiles

The car's saved charging locations. A profile holds its name, target charge, maximum or reduced current, unlocking the
plug when charged, a minimum charge to keep, preferred charging times and timers (recurring on weekdays, or one-off).

Mate edits a copy and sends the whole profile with **Save profile**; **Discard changes** drops the edits. The API can
only change existing profiles: create a new one in the MyŠkoda app or in the car, and it appears here after the next
reading.

## Command log

Every command, from the dashboard, from Home Assistant or the [automatic wake-up](/how-it-works/wake-up#automatic-wake-up-after-charging),
with its time, details and Škoda's answer. A failed command shows Škoda's own reason. The S-PIN is never logged.
