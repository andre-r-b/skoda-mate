# Drivetrains

The API has no "this is a plug-in hybrid" flag. Mate works out the drivetrain from the data parts the car reports, and
shows only the pages and values that apply. This needs no extra request: it reads what every poll already returns.

## How Mate tells them apart

Two parts decide: `charging` (electric cars and plug-in hybrids have it) and `fuelStatus` (combustion and hybrid cars
have it). The car type and the engine types in `fuelStatus` name the fuel.

| Charging part | Fuel part | Drivetrain |
|---|---|---|
| present | unsupported | Electric (BEV) |
| present | present | Plug-in hybrid (PHEV) |
| unsupported | present, hybrid car type or an electric engine | Hybrid (HEV) |
| unsupported | present | Petrol, diesel, CNG or LPG |
| neither known yet | | Unknown |

Only *present* and *unsupported* count as evidence. A part that is briefly *disabled*, *unavailable* or missing from
one answer keeps the drivetrain Mate already knows: a fuel part that is off for one poll does not turn a plug-in hybrid
into an electric car. The fuel type is kept the same way.

The result is stored with the car, so every page, export and Home Assistant value uses the same answer.

## What each drivetrain shows

| | Electric | Plug-in hybrid | Hybrid | Petrol, diesel, CNG, LPG |
|---|---|---|---|---|
| Charges page | yes | yes | no | no |
| Battery page | yes | yes | yes | no |
| Fuel page | no | yes | yes | yes |
| Trips: electric energy | yes | yes | yes | no |
| Trips: fuel use | no | yes | yes | yes |
| Control | what the car lists | what the car lists | what the car lists | what the car lists |
| Wake up car | yes | yes | no | no |

Trips, Prices, Control, Statistics, Map, Places and Activity appear for every car. Control shows only the operations
the car itself lists (see [The official API](/how-it-works/official-api#remote-operations)), so a diesel with an
auxiliary heater gets that control and no charging controls.

While the drivetrain is still unknown, every page is shown and a note says the status is only partly reported.

Full support for hybrids, CNG and LPG is still open: see [issue #67](https://github.com/steffenr/skoda-mate/issues/67).

## What each drivetrain needs in Settings

The API reports neither the battery capacity nor the tank size. Without them Mate can store levels in percent, but no
energy, consumption or cost.

| Drivetrain | Needs |
|---|---|
| Electric | Battery capacity (usable kWh). The global default in Settings applies to electric cars. |
| Plug-in hybrid | Its own battery capacity, entered for that car under Settings → Battery capacity. The global default is not used for it. Tank size, and a fuel price on the Prices page. |
| Hybrid | Its own battery capacity, if you want electric energy figures. Tank size and fuel price. |
| Petrol, diesel, CNG, LPG | Tank size, and a fuel price on the Prices page. |

The global default is meant for electric cars: applied to a plug-in hybrid, a 77 kWh default would turn a 15 % drop into
11.55 kWh. That is why it is not used for anything but an electric car.

Fuel is measured in litres, or kilograms for CNG; the unit can be changed next to the tank size. Without a fuel price,
fuel cost and the trip total show as unknown, never as 0.

## Plug-in hybrids in detail

- A trip on fuel alone, with the battery level unchanged, is a fuel trip, not a 0 kWh electric trip.
- A trip can use both; its cost is split into an electric part and a fuel part (see
  [Costs and prices](/how-it-works/costs#what-a-trip-costs)).
- A battery level that rises during a drive was made by the engine or by recuperation. It enters the price of the
  energy in the battery at 0, because the fuel already paid for it.
- The CSV export uses the MyŠkoda app's layout for plug-in hybrids, so it can be imported again.

## Try it

`DEMO=1 DEMO_CARS=3` starts the demo with an electric Enyaq, a Superb iV plug-in hybrid and an Octavia TDI diesel, so
you can compare what each one shows.
