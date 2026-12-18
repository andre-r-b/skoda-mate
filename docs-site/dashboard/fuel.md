# Fuel

Fuel level, fuel use and fuel cost, for cars with a tank: petrol, diesel, CNG, LPG, hybrids and plug-in hybrids.

![Fuel page of the demo Octavia TDI: fuel level, range, 5.8 l/100 km, AdBlue range and the fuel history](../../docs/screenshots/fuel.jpg)

## What you see

| Card | Content |
|---|---|
| Fuel level and range | The car's own figures, and the total distance |
| AdBlue range | For diesels that report it |
| Tank capacity, fuel price | What you set in Settings and on Prices, or "Not set" |
| Fuel history | Fuel level and range over the chosen period |
| Monthly statistics | Distance, fuel use and cost per month |

## How these numbers are made

- The fuel level and the fuel range come from the car. Mate never estimates them from the battery.
- Fuel use is the drop in fuel level multiplied by the tank capacity you entered, for trips of 2 km or more. A refuel is
  not counted as negative use.
- The total range is the car's own figure. Electric range and fuel range are not added up by Mate.
- Cost is fuel use × the fuel price of the trip's date (see [Costs and prices](/how-it-works/costs)).

Without the tank capacity there is no fuel use, and without a fuel price no fuel cost. Set the tank capacity, and the
unit (litre or kilogram), under [Settings → Fuel](/dashboard/settings#fuel), the price on [Prices](/dashboard/prices).
