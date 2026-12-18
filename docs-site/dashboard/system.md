# System

How Mate is doing: the request budget, polling, data quality, the API calls, what the car reports, and a diagnostics
report for bug reports. It has four sections: Status, Capabilities, Calls and Diagnostics.

![System page of the demo Enyaq](../../docs/screenshots/system.jpg)

## Status

| Card | Content |
|---|---|
| App | Healthy, version, demo mode, connected to Škoda, last successful contact |
| Request budget | Requests used in the last hour, the limit, the reserve for commands, what is left for reading and for commands, what Škoda's header reported, and when the next slot frees |
| Polling status | Last successful reading, when the car reported, next reading, active or idle, intervals, readings so far, key expiry, last error |
| Data quality | Checks over the last 30 days, with safe fixes and **Mark as reviewed** |
| Supported operations | The remote operations this car accepts; controls for anything else are shown disabled |

"Reading is blocked until the key is replaced" means Škoda rejected the key. See
[Request budget and polling](/how-it-works/request-budget).

The data-quality card is explained in [Data quality](/dashboard/activity#data-quality): each check, what **Fix** does
(nothing is lost; merged duplicates can be restored) and how a review works.

## Capabilities

What is possible with this car:

- **Commands**: every operation the official API offers, whether this car supports it, and where it is in Mate.
- **Data the car reports**: each data part with its fields, and whether the car reports it.
- **What Mate adds** on top, and what the API does not offer at all, with the reason.
- The API version and a link to Škoda's API reference.

See [The official API](/how-it-works/official-api).

## Calls

The recent API calls, with time, endpoint and result, newest first, in pages. **Only failed** shows the failures.

## Diagnostics

- **Data parts**: what the car reports, part by part, with the reason for a missing part, and the errors Škoda reported
  in its answer.
- **Raw data**: the last answer exactly as Škoda sent it. It contains your VIN, licence plate and exact position, so do
  not post it publicly.
- **Download diagnostics**: a report for bug reports with poller status, data parts, supported operations, recent calls
  and commands, and Škoda's answer with VIN, plate, name, position and profile names removed. The API key and S-PIN are
  never included. Attach this, not the raw data, to an issue.
