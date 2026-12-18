# Map

Where the car stood, charged and drove, on an OpenStreetMap map.

![Map page of the demo Enyaq](../../docs/screenshots/map.jpg)

## Layers

| Layer | Shows |
|---|---|
| Car now | The current parking position and when it was reported. While driving, the position is not reported. |
| Places | Parking spots, grouped within about 100 m, and your named [places](/how-it-works/places) |
| Charges | Where charges happened |
| Trips | Start and end of each trip, joined by a dashed line |

The dashed lines are straight lines between start and end, not the route driven: the car does not report its route.

The number on a parking spot counts readings taken while parked there, so it grows with parking time, not only with
visits. A long history shows the newest entries per layer first; **Show all** loads the rest.

## Using it

- Click a circle, or choose the place from the list with the keyboard, to open it.
- **Show on map** in the list centres the map on an entry; **Open place** opens a named place's page.
- **Show everything** fits the map to all layers again.

Map tiles come from OpenStreetMap's tile servers, and the map library (Leaflet) from cdnjs. Your browser asks
OpenStreetMap for the tiles of the area on screen, so it sees which area you look at, but Mate sends it nothing.
