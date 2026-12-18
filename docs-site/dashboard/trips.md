# Trips

Every trip Mate derived from its readings, with energy, fuel and cost. How a trip is detected, and what **≈** means, is
explained in [How trips and charges are derived](/how-it-works/trips-and-charges).

![Trips page of the demo Enyaq](../../docs/screenshots/trips.jpg)

## The list

- **List** or **Month**: a list of trips, or a calendar with the distance of each day. A day opens its trips.
- **Search** finds places and notes. **From**, **To** and **Min. distance** narrow the list; **Reset filters** clears
  them. The filters stay in the address, so a filtered view can be bookmarked.
- **Totals** above the list: number of trips, distance, duration, energy, fuel, average consumption and cost. Energy and
  fuel are summed only over the trips where they are known, and the totals say "{n} of {total} with energy" when some
  are missing.
- **Load more** fetches older trips. Totals cover only the loaded trips.

### Cost and the balance

A trip costs what the energy in its battery cost, and fuel costs your fuel price (see
[Costs and prices](/how-it-works/costs#what-a-trip-costs)). Below the totals, the page compares the period with the
charges of the same days: charged, used on trips, lost while parked, change in the battery, and what is not explained.
See [Trips against charges](/how-it-works/costs#trips-against-charges).

## A trip's page

Click a trip to open it:

![A trip's page: 36 km from Wiesbaden to Frankfurt, 9.2 kWh, €2.50](../../docs/screenshots/trip.jpg)

- **Distance, odometer, duration, average speed**, with "looks implausible" when the figures cannot be right.
- **Energy and consumption**, from the change in battery level, and **fuel use**, from the change in fuel level. A
  refuel during the trip is noted and not counted as use.
- **Cost**, split into electric and fuel, with where each price came from. **Price override for this trip** sets a
  price per kWh or per litre for this trip alone.
- **Battery start → end**, and **Charging during this trip** when a charge falls inside it.
- **Route**: a straight line between start and end. The car does not report its route.
- **Note**: free text, searchable from the list.
- **Merge with the next trip** joins two trips split by a short stop; **Undo merge** restores them.
- **Older trip** and **Newer trip** step through the list.

An **Estimated trip** banner explains a trip Mate saw only as an odometer jump. A **May be two trips** banner explains a
drive there and back that fit between two readings; a shorter idle interval in [Settings](/dashboard/settings#polling)
catches more of these, at the cost of more requests.

If energy or fuel is missing, the page says why and links to the setting that fixes it (battery capacity, tank size).

## Export

**Export CSV** downloads the trips in the MyŠkoda app's export layout for the car (BEV or PHEV). Mate can import that
file again, so it doubles as a backup of the trips.

## Import

The MyŠkoda app keeps a trip history of its own, roughly the last seven months. **Import trips** (on this page, and
under Settings → Data) brings that history into Mate:

1. In the MyŠkoda app, open the car's trip statistics, choose a period and export it as CSV. The file is called
   `tripStatistics_<VIN>.csv`.
2. Choose one or more files and the time zone the car is driven in (the export has local times without a zone).
3. **Check the files** shows a preview: new trips, trips Mate already knows, and duplicates. Nothing is saved yet.
4. Import.

Importing is duplicate-safe:

- The same trip in several files counts once.
- A trip Mate already has is recognised by its start time and distance, or its odometer range, and completed with the
  car's own figures. Your notes stay.
- Nothing is ever deleted, and an export of another car is refused.
- Rows without a distance are skipped.
- A trip with public charging stops adds one charge each. Charges between trips are inferred from the battery levels.

You can import the same files again at any time. Export now and then (monthly, say): the app cannot export the whole
history, and from the day Mate runs it keeps the history itself.
