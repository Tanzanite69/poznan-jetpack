# Poznań, Poland

## Sources

- Map data © OpenStreetMap contributors, https://www.openstreetmap.org/copyright (ODbL 1.0), read through https://overpass-api.de/api/interpreter on 27 December 2026. Used for outlines, streets, the pins in city.ts and the counts below.
- TODO Photos are candidates only. None has been opened or compared yet. Copy the ones really used here with author, URL and licence.

## Ordinary streets

The same eight every round. All are `lat,lon,look`.

| Street | Pin | Why |
| --- | --- | --- |
| Święty Marcin | 52.4065,16.92475,286 | main street of the centre |
| Półwiejska | 52.4011,16.92844,25 | pedestrian shops |
| Garbary | 52.4084,16.93808,186 | edge of the old town |
| Dąbrowskiego | 52.412847,16.903084,290 | Jeżyce, tram street |
| Aleja Wielkopolska | 52.4193,16.91206,123 | Sołacz, trees and villas |
| Winogrady | 52.42529,16.94258,118 | street of homes |
| Głogowska | 52.39263,16.89714,34 | Łazarz, tram street |
| Zamenhofa | 52.38817,16.94609,196 | Rataje, blocks of flats |

## What I checked

27 December 2026, before any data or models. Photographed on the published game, https://dannomayernotabot.github.io/jetpack-city/, with the pins above and those in city.ts. Afternoon and wet night, 24 views. No `npm run city -- look` or `check` yet: the build machine could not reach the map servers.

- Every pin lands within 1 m of where it was put. The game's own tests found no pin in water, under a roof or touching a wall.
- Start: from the north-west corner of Stary Rynek the tower of the Ratusz stands free. An earlier pin on Wielka cut it off and faced the sun.
- OpenStreetMap inside the city limits: 86,008 buildings, 64,035 with storeys, 290 with a height, 51 with a wall material, 166 with a start date. 16,477 ways paved in stone, 7,759 with lane counts, 816 tram ways, 59,492 single trees.

## Work list

Seen in the pictures, most visible first.

- [ ] Ratusz: a plain white tower. Needs the loggia, attic and clock tower. OSM w30611684, tags say 16 m and 4 floors.
- [ ] Stary Rynek: the houses around it are red brick or plain. The merchants' houses need their own colours. One block south of the Ratusz overhangs the square on nothing (52.407783,16.934122,355).
- [ ] Katedra: bright red block. OSM w279545051 has height 0.1, an obvious mistake.
- [ ] Teatr Wielki: OSM w343867710 has height 1, an obvious mistake. Portico and steps missing.
- [ ] Zamek Cesarski: no tower, just low arcades. OSM r1483520.
- [ ] Stadion: a closed grey box without a roof or a bowl. OSM w27950513.
- [ ] Targi: the Iglica does not exist. Hall below it is OSM w239060359. Find a better public view once it is modelled.
- [ ] Cytadela: the obelisk (OSM w430104877, 23 m) is not in view.
- [ ] Biblioteka Raczyńskich: the colonnade is missing, a kiosk stands in front.
- [ ] Stary Browar: ordinary shop fronts.
- [ ] Fara: a pointed spire on a tower. Compare with photos.
- [ ] Święty Marcin at the pin is asphalt with parked cars. OSM says paving stones.
- [ ] Bałtyk and Okrąglak: right outline, own fronts missing.
- [ ] Malta: pale strips on the water. Look from a second angle.

## What is missing

- Trams on their lines. The engine has them for Seattle only.
- Roof heights. The `heights` tool reads USGS surveys only.
- Photo comparison of sights and streets.
