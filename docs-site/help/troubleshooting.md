# Troubleshooting

Find the symptom, then the section for the area it belongs to. Most answers point at one of three places:

- **System → Status**: polling, the request budget, the last error, the data-quality card.
- **System → Calls**: every API call with its result; **Only failed** shows the failures.
- **The container log**: `docker compose logs -f skoda-mate` (DDEV: `ddev logs -f`).

## Quick answers

| Symptom | Likely cause | Fix |
|---|---|---|
| The setup form asks for a setup code | You opened Mate from a public address, or through a proxy forwarding one | The code is in the log and in `data/setup-code.txt`. See [Setup and login](#setup-and-login). |
| "Too many attempts" | 5 wrong passwords or codes from one address in 5 minutes (30 from all) | Wait 5 minutes. |
| "Škoda rejected the API key (401)" | The key was not copied completely | Paste it again from the MyŠkoda app. |
| "The API key has expired" | Keys expire | Create a new one, enter it on the setup page. |
| "This API key is not allowed to access that vehicle" | The key does not cover this VIN | Create a key with all your cars. |
| The car's state is hours old | The car is asleep | [Wake up car](/how-it-works/wake-up), or wait for it to report. |
| "Request limit reached; next slot in … s" | The hour's requests are used | Wait; see [Request budget](/how-it-works/request-budget). |
| "The car declined the request" | The car limits how often it acts, or its 12 V battery is low | Try later; wake it less often. |
| A trip or charge has no cost | A price or the battery capacity is missing | See [Costs](#costs). |
| No device in Home Assistant | Discovery is off on one side | See the [Home Assistant troubleshooting](/integrations/home-assistant#troubleshooting). |

## Setup and login

- **The setup code.** Before a login exists, Mate asks for a one-time code only from a public address. It is printed in
  the log and written to `data/setup-code.txt` (deleted once the login exists), or it is your own `SETUP_CODE`. From
  this machine or a private address (192.168.x.x, 10.x.x.x and the like) no code is needed.
- **Behind a reverse proxy**, Mate sees the proxy's address unless uvicorn trusts it:
  `--proxy-headers --forwarded-allow-ips=<proxy ip>`. Never `'*'`. See [Pitfalls](/help/pitfalls#a-reverse-proxy-without-the-right-forwarded-ips).
- **Forgot the password**: `python -m skoda_mate reset-password` in the container; see the [FAQ](/help/faq#i-forgot-the-dashboard-password-what-now).
- **Signed out everywhere**: signing out, or changing the password, signs out every browser. That is on purpose.
- **"Could not read the stored key"**: `secret.key` in the data folder changed or is missing, so the stored key cannot
  be decrypted. Enter the API key again; restore `secret.key` from the same backup as the database if you have it.

## Polling

| What System → Status says | Meaning |
|---|---|
| Blocked | Škoda rejected the key (expired or not authorised). Nothing is read until you enter a new key. |
| Next reading in … | Polling is fine; this is the next scheduled reading. |
| Active (car is busy) | The car reports charging, climate or driving; the active interval applies. |
| Last error, with a time | The last failed reading. Mate backs off (1 minute, doubling to 30) and tries again by itself. |
| "Mate could not save the car's reading" | The reading arrived but could not be stored. Check the log for the error; the disk may be full or `data/` not writable. |

A container that cannot write `data/` (some NAS or NFS shares) needs `sudo chown -R 10001:10001 ./data` once, or
`user: "10001:10001"` in the compose file.

## Derived data

| Symptom | Cause | Fix |
|---|---|---|
| A trip never ends | No definite "parked" reading came | The data-quality card's **Close open trips** fix. |
| A charge never ends | No definite "not charging" reading came | **Close open charges**. |
| The same trip twice | Imported and recorded, or imported twice from overlapping files | **Merge duplicate trips**; it can be undone. |
| A charge has twice the energy evcc metered | Recorded before repeated reports were recognised | Repaired once on upgrade from the stored readings. |
| A charge is missing | It ran between two readings, or during a gap | Wait: a rise in battery level becomes an inferred charge at the next trip. |
| A short drive is missing | It started and ended between two readings | A shorter idle interval catches more, at the cost of requests. |

The data-quality card is described in [Data quality](/dashboard/activity#data-quality); the rules behind trips and
charges in [How trips and charges are derived](/how-it-works/trips-and-charges).

## Costs

| Symptom | Cause |
|---|---|
| Electric cost unknown | No battery capacity for this car (a plug-in hybrid needs its own) |
| Fuel cost unknown | No fuel price, or no tank size |
| A charge's cost marked *guess* | Mate cannot tell home from public: set the home position on Prices, or choose Home or Public on the charge |
| An old charge's price changed | A price history entry was added or edited before its date |
| Trips and Charges differ | Expected; see [Trips against charges](/how-it-works/costs#trips-against-charges) |

## Home Assistant, webhooks, evcc

- **Home Assistant**: the [troubleshooting section](/integrations/home-assistant#troubleshooting) of its guide covers
  unreachable brokers, refused logins, missing devices and unavailable entities.
- **Webhooks**: failed deliveries are retried and logged; see [Delivery and retries](/integrations/webhooks#delivery-and-retries).
- **evcc**: Mate uses only local requests that need no login. If evcc is unreachable, charges fall back to your prices;
  see [evcc](/integrations/evcc).

## Reporting a bug

Download the report from **System → Diagnostics → Download diagnostics** and attach it to an
[issue](https://github.com/steffenr/skoda-mate/issues). It leaves out VIN, plate, name, position, the API key and the
S-PIN. Do not post the raw data: it contains all of these.
