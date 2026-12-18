# Several cars

One Mate installation follows up to **5 cars** with one API key.

## Setting it up

When you create the API key in the MyŠkoda app ([go.skoda.eu/api-keys](https://go.skoda.eu/api-keys)), choose **all
cars** the key should cover. A key created for one car cannot read a second one: Škoda rejects the request, and Mate
shows that error for the VIN and does not add the car. Create a new key covering both, and paste it under Settings.

Add the VINs during setup, or add and remove cars later under Settings. Mate reads every new VIN once before it stores
it, so only a car the key really covers is added. Removing a car stops reading it; its history stays in the database
and comes back if you add the car again. The last car cannot be removed.

## What each car has of its own

| Per car | Shared by all cars |
|---|---|
| Readings, trips, charges and their history | The dashboard login |
| [Request budget](/how-it-works/request-budget): Škoda counts per car | The API key |
| Battery capacity, tank size, fuel unit | Home, public AC and public DC prices, cheaper times |
| Fuel price and its history | [Places](/how-it-works/places) and their prices |
| Drivetrain and the pages it shows | Units, language, polling intervals |
| Home Assistant device | MQTT, webhook and evcc settings |

Because places belong to the installation, a place's visit and charge counts include all cars.

## Switching cars

With two or more cars, a car switcher appears in the header. Every page shows the car selected there. Each car keeps
its own top-bar counter, so the quota of one car never blocks the other.

## Try it

`DEMO=1 DEMO_CARS=2` adds a second Enyaq. `DEMO_CARS=3` gives an electric car, a plug-in hybrid and a diesel instead.
