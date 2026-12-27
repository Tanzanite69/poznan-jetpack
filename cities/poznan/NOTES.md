# Poznań, Poland

## Sources

- Map data © OpenStreetMap contributors, https://www.openstreetmap.org/copyright (ODbL 1.0), read through https://overpass-api.de/api/interpreter on 27 December 2026. Used for outlines, streets, the pins in city.ts and the counts below.
- The market square (`public/poznan/*.bin`, `src/landmarks/poznan/rynek-plan.ts`) comes from "Poznań After Hours", a 3D walk published by the owner of this project. Its building outlines are © OpenStreetMap contributors (ODbL 1.0). Its credits say that heights, fronts and interiors are partly estimated.
- Outlines, floors and tower heights of the other models © OpenStreetMap contributors (ODbL 1.0): ways 365954906, 169874406, 246117826, 343867710, 490881244, 239060359, 199048095, 279545051, 430104877, 27950513, 363747422, relation 1483520 and their building parts.
- Looks and proportions estimated by eye from Wikimedia Commons, https://commons.wikimedia.org/wiki/File: plus the name. Diego Delso, Castillo_Imperial,_Poznan,_Polonia,_2014-09-18,_DD_47.jpg and Teatr_Wielki,_Poznan,_Polonia,_2014-09-18,_DD_53.jpg (CC BY-SA 4.0). Magda Felis, Poznań_-_Ostrów_Tumski,_Katedra_-_MF-IMG_1456.JPG (CC BY-SA 3.0 pl). Four.mg, Wieżowiec_Bałtyk,_Poznań.jpg (CC BY-SA 4.0). A.Savin, Poznan_10-2013_img19_Old_Brewery.jpg (CC BY-SA 3.0). Axe, Widok_panoramiczny_na_stadion_miejski_-_Poznań.JPG and Koefbac, Ulica_Bułgarska,_stadion_Inea,_lodowisko_Ligawa_w_Poznaniu.jpg (CC BY-SA 4.0). MTP Sp. z o.o., Dziś_Iglica_-_kiedyś_wieża_górnośląska.jpg (CC BY-SA 4.0). Historia3012, Biblioteka_Raczyńskich_w_Poznaniu.jpg (CC BY-SA 4.0). Tadeusz Rudzki, POL_Poznań_Okrąglak.jpg (CC BY-SA 3.0). Fara_Poznan_Fasada.jpg (CC BY-SA 3.0).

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

## Models

Seen on the bench only (`npm run dev`, /models.html), never yet in the city with its streets and ground.

| Model | Certain | Estimated |
| --- | --- | --- |
| Stary Rynek, Ratusz | plan | heights, details |
| Fara | plan, front from a photo | heights |
| Katedra | plan, towers 62 m and 44 m | chapels simplified |
| Zamek Cesarski | plan, tower and west wing from a photo | tower 49 m, courts, east wing |
| Teatr Wielki | plan, front from a photo | back |
| Raczyńskich, Okrąglak, Bałtyk | plan, floors, fronts from photos | details |
| Targi, Iglica | plan of hall 11, photo by night | heights |
| Stary Browar | outline of the Atrium only | blocks, roofs, chimney place |
| Stadion | outline, pitch | roof shape and heights |
| Zamek Królewski | plan, tower 30 m on the map | all fronts: no photo was found |
| Cytadela | plan, 23 m | steps |

## Work list

- [ ] See every model in the city: does it stand on the ground, do map buildings poke through, are the approaches free? The Royal Castle and the obelisk stand on hills.
- [ ] Cold start under five seconds with the square loaded late.
- [ ] Zamek Królewski: find a free photo and correct the tower, which is modelled higher than the map says.
- [ ] Stary Browar: the Pasaż wing (way 181129696) and the old brewery house.
- [ ] Districts: Jeżyce, Łazarz, Wilda, Rataje, Sołacz. Colours and roofs through book.json.
- [ ] Streets, paving and trees for the whole city through data.json.

## What is missing

- Trams on their lines. The engine has them for Seattle only.
- Roof heights. The `heights` tool reads USGS surveys only.
- Photo comparison of sights and streets.
