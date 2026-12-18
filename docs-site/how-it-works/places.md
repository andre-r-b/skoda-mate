# Places, prices and the map

A place is a named circle on the map: home, work, or anywhere else the car stops. Mate links the trips that end there
and the charges that happen there, so a place page can answer how often the car stands there, how long it stays, how
much energy it takes and what that costs.

Places are stored in Mate's local SQLite database. Naming a place, editing its radius or changing its price never asks
Škoda for anything; the request budget stays the same.

![Places page of the demo Enyaq](../../docs/screenshots/places.jpg)

## What a place holds

| Field | Meaning |
|---|---|
| Name | 1 to 60 characters, shown in lists and on the map. The default home is stored as "Home" and shown as "Zuhause" in German. |
| Kind | Home, Work or Place. The kind groups and labels a place; matching treats them alike. |
| Position | Latitude and longitude of the centre, picked on the map or taken from the car's parking position. |
| Radius | 20 to 5000 metres, default 150. The circle drawn on the map is the area the place covers. |
| Colour | One of six palette colours, or the default. It tints the map circle (default accent) and the list dot (default muted). |
| Prices | Price per kWh, price per minute and a session fee, or Free. All optional; see below. |

Places belong to the installation, not to one car: every car in the household matches against the same places. Visit
and charge counts on a place therefore include all cars.

## Adding, editing and deleting

The **Places** page has one map and two lists: click a circle to edit its place, click an empty spot to add one.

- **Add place** uses the car's parking position when it is parked and reported. Otherwise Mate asks you to pick the point
  on the map.
- **Clicking an empty spot** opens the same form there. **Pick on the map** closes the form for the next click and keeps
  what you typed.
- **Detected places** lists parking spots no place covers yet (grouped within about 100 m). **Name this place** opens
  the form at that spot.
- **Edit** on a row, or a click on a circle, opens the stored place.

The form holds name, kind, radius, colour, position, the three prices and **Free**. A home place keeps its kind, and a
free place cannot have a price.

Deleting a place asks for confirmation and explains that trips and charges there lose their link. They are not deleted.

## One home place

There is exactly one place of kind Home, enforced by the database. The Prices page points to it, and its kind marks a
charge as home. It can be renamed, moved and resized, but not deleted or changed to another kind.

- An older database with home coordinates under Prices gets the Home place on the first start after the update, with
  the old radius clamped to 20–5000 m. Home coordinates sent by older clients still move it.
- **Prices → Home place** shows it with radius and visits, and offers **Edit home place** and **Use current parking
  position**. The second moves the centre to where the car is parked now (it needs a parked car with a reported position)
  and keeps the radius.
- Saving prices never moves the home place.
- A new installation has none until you create one: **Prices → Home place → Add home place**, or a place of kind Home.

## How a trip or charge finds its place

Mate measures the distance from the trip endpoint or the charge position to the centre of every place and takes the
closest match within its radius:

- a point matches when its distance is **at most** the radius;
- if several circles overlap, the **smallest radius wins**, so a tight place inside a wide one takes the stop;
- two places with the same radius are decided by the lower id, so the result is stable;
- Home has no priority in matching: a smaller Work place inside the Home circle wins for a point inside both.

A trip has two independent matches, one for its start and one for its end. A charge has one, from its own position. A
point outside every circle gets no place; the trip endpoint or charge stays unlinked until a place covers it.

Matching runs when a place is created or edited, when Mate records, imports or merges a trip or charge, and once at
every start. Never when a page loads.

- Creating or editing a place **recomputes every existing trip and charge**, so history moves with it. A smaller radius
  can unlink rows; a larger one can pick up older ones.
- Deleting a place clears its links without re-matching, so a row another place also covers stays unlinked until the
  next assignment.

## Visits, days and totals

![The Home place's page: its radius on the map, visits, days, parked time, energy charged and cost](../../docs/screenshots/place.jpg)

A **visit** is one arrival: a trip that ends inside the place. It lasts until the next trip of that car starts, or
until now while there is no later trip. The place page lists the visits with arrival, departure, duration and whether
the visit is "Open now" or "Closed", and sums their parked time.

Above the visits the place page shows:

| Figure | Meaning |
|---|---|
| Visits | Number of trip endings at the place, all cars. |
| Days | Distinct local days with such an arrival. |
| Parked time | Sum of the visit durations; an open visit counts to now. |
| Charged | Energy of every charge linked to the place. |
| Cost | Cost of every linked charge, calculated with the rules below. |

Each row on the Places page also shows **last seen**, the later of the latest arrival and the latest charge end. The
place detail's **Recent charges** lists the newest 100 charges at the place; **Charged** and **Cost** include all of
them, also charges older than the list. A value Mate cannot know stays unknown ("–") instead of appearing as 0.

## Prices at a place

A place sets its own rate as soon as it has any price or is marked **Free**:

- **Price per kWh** (0–10) multiplies the charge's energy.
- **Price per minute** (0–10) multiplies the charge's duration.
- **Session fee** (0–1000) is added once per charge.
- **Free** means a deliberate zero. A free place cannot carry a price.

Example: 20 kWh over 60 minutes at 0.50 per kWh, 0.02 per minute and a 1.00 session fee costs
20 × 0.50 + 60 × 0.02 + 1.00 = 12.20. A missing value makes the cost unknown, not zero: a per-kWh price with no energy,
or a per-minute price with no duration, gives no number. A session fee alone still costs the fee.

A place's rate applies to charges at that place; a charge's own price per kWh wins over it. A trip, and energy lost
while parked, cost what the energy in the battery cost, so a place's rate reaches them only through the charges made
there (see `DASHBOARD.md`, issue #100), unless the trip carries its own price.

### A place's price history

A place's rate is dated, like the prices on **Prices**: a charge uses the rate in effect when it started.

- Changing a price in the place form asks **Price applies from** (default today). Earlier charges keep their old price.
- The place detail's **Price history** card lists every rate, newest first. You can add a change for any date, edit one
  or delete one, except the last.
- A rate dated in the future becomes current on its day.

A new place, and every place that existed before this history, starts with one rate valid from 1970, so creating a
place still prices all charges linked to it, and an upgrade changes no figure.

## How Mate prices a charge

One order, explicit choices first:

1. **A manual total on the charge** wins over everything ("Cost entered by you. It replaces the calculation.").
2. **A price per kWh set on the charge**; a linked place's minute price and session fee still apply.
3. **The rate of the matched place** at the date the charge started, if it sets one (any price field or Free).
4. **Your home or public prices** from the **Prices** page, at the date the charge started:
   - a **Home** or **Public** choice on the charge decides which one applies;
   - otherwise the kind of the matched place decides: Home uses the home price, Work and Place use public AC or DC;
   - without a place, DC uses the public DC price; AC uses the home price near the saved home position and the public
     AC price otherwise, and with no saved home position it uses the home price as a flagged guess.
5. **A missing value** makes the result unknown rather than zero: no energy under a per-kWh price, no duration under
   a per-minute price, or no energy for a tariff ("No cost: the delivered energy is unknown."). A free place or a
   session fee alone still gives a number.

A Home/Public choice on a charge classifies it; it does not override a rate set on the matched place. The charge page
shows the basis in plain words ("Cost uses the price of this place.", "Calculated: delivered energy × your price",
"Cost is a guess: the place is unknown, so the home price was used."), and a guessed cost is marked with ≈ in lists.

## The map

The **Map** page draws every place as a filled circle in its colour and names the places its parked pins belong to,
with visits, days and last seen. A click on a circle opens that place. Detected clusters without a place keep their
reading count, which measures parking time rather than visits.

Crowded maps cluster their pins into numbered badges that split as you zoom in. Trip start and end pins and dragged pins
stay outside the clusters. If the clustering file (pinned to 1.5.3 on cdnjs, with integrity hashes) cannot load, the map
shows plain pins. Clustering adds no request to Mate's API and none to Škoda.

By default the map loads the **newest 1000** rows per layer (parked spots, charges, trip start/end). A layer at the
cap shows "Showing only the newest 1000 per layer." and **Show all**, which raises the cap to **2000**. The server
accepts a limit from 1 to 2000. Layers come from the local database; map tiles come from OpenStreetMap, and Leaflet 1.9.4
from cdnjs.

## Local-only data flow

- Places, links, visits and costs are local SQL. No place feature calls Škoda, MQTT or another service, so the request
  budget is unchanged. Geofences and prices are never sent to Škoda.
- The map is the one place where the browser talks to the outside: Leaflet and the clustering plugin come from cdnjs, and
  tiles from OpenStreetMap. Those requests reveal your IP address and the map area you look at, not place names, prices
  or visits. No map, no such request.
- "Show my position" uses the browser's geolocation; the position stays in the browser.
- Places are in the SQLite database, so a database backup includes them.

See also: [the dashboard developer guide](https://github.com/steffenr/skoda-mate/blob/main/docs/DASHBOARD.md) for the API and page contract.
