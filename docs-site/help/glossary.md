# Glossary

| Term | Meaning |
|---|---|
| **≈** | Approximate. On a trip: seen only as an odometer jump. On a charge: the end time is estimated. |
| AC / DC | Alternating current (home wallbox, most public posts) and direct current (fast chargers). Mate prices public DC and AC separately. |
| API key | The key created in the MyŠkoda app that lets Mate read and control your cars through the official API. |
| Auxiliary heater | A fuel or electric heater some cars have. Starting it needs the S-PIN. |
| BEV | Battery electric vehicle: charges, no fuel tank. |
| Capacity estimate | Energy from the wall for 100 % of charge, measured over charges. Not battery health. |
| Charging efficiency | Energy into the battery per kWh from the wall, measured over Mate's own charges, else 90 %. |
| Command reserve | Requests per hour that background polling leaves free for commands and *Refresh now*. Default 4. |
| Data part | One section of the API's answer, such as `charging` or `parkingPosition`. |
| Derived | Worked out by Mate from its readings, because the API has no history. Trips and charges are derived. |
| Drivetrain | BEV, PHEV, HEV or a combustion car, worked out from the data parts the car reports. |
| evcc | An open-source energy manager for wallboxes. Mate reads its sessions to tell solar from grid charging. |
| HEV | Hybrid: a battery charged by the engine, no plug. |
| Inferred charge | A charge Mate did not watch, read off a rise in battery level with no driving in between. |
| Loadpoint | evcc's term for a wallbox with the car connected to it. |
| Parked loss | Battery level lost while the car stood, over sessions of at least six hours. |
| PHEV | Plug-in hybrid: a battery that charges from the plug, and a fuel tank. |
| Place | A named circle on the map (home, work, …) with an optional price. |
| Probably asleep | The car's last report shows charging, climate or driving but is over 30 minutes old. |
| Reading | One request to the API and the answer it gives: the car's state at that moment. |
| Request budget | The requests per hour per car that Škoda allows. Mate reads the limit from the API's `RateLimit-Limit` header. |
| S-PIN | Your 4-digit security PIN from the MyŠkoda app, needed only to start the auxiliary heater. Stored encrypted. |
| SoC | State of charge: the battery level in percent. |
| SoH | State of health: the battery's remaining capacity. Not reported by the API. |
| Wake-up | Mate's workaround for a sleeping car: it re-sends the charge mode the car already has. |
