import type { City } from '../../src/city';

export default {
  state: 'soon',
  author: 'TODO', // Public name. Ask for it at the very end.
  start: { name: 'Poznań', cc: 'pl', lat: 52.407807, lon: 16.934294, look: 343, exact: true },
  stops: [
    { name: 'Ratusz', kind: 'Landmark', lat: 52.408445, lon: 16.934574, look: 287, exact: true, up: 20 },
    { name: 'Zamek Królewski', kind: 'Castle', lat: 52.408903, lon: 16.931648, look: 303, exact: true, up: 14 },
    { name: 'Fara Poznańska', kind: 'Church', lat: 52.407113, lon: 16.93428, look: 189, exact: true, up: 12 },
    { name: 'Biblioteka Raczyńskich', kind: 'Library', lat: 52.408037, lon: 16.928647, look: 5, exact: true, up: 5 },
    { name: 'Okrąglak', kind: 'Tower', lat: 52.408521, lon: 16.921351, look: 101, exact: true, up: 20 },
    { name: 'Teatr Wielki', kind: 'Stage', lat: 52.409086, lon: 16.918477, look: 336, exact: true, up: 6 },
    { name: 'Zamek Cesarski', kind: 'Castle', lat: 52.407351, lon: 16.917312, look: 48, up: 14 },
    { name: 'Bałtyk', kind: 'Tower', lat: 52.408049, lon: 16.913025, look: 221, exact: true, up: 12 },
    { name: 'Targi Poznańskie', kind: 'Landmark', lat: 52.402617, lon: 16.910056, look: 333, exact: true, up: 14 },
    { name: 'Stary Browar', kind: 'Market', lat: 52.400624, lon: 16.927156, look: 30, exact: true, up: 6 },
    { name: 'Katedra', kind: 'Church', lat: 52.411485, lon: 16.947242, look: 85, exact: true, up: 14 },
    { name: 'Śródka', kind: 'Neighborhood', lat: 52.41115, lon: 16.9538, look: 282, exact: true, up: 6 },
    { name: 'Jezioro Maltańskie', kind: 'Water', lat: 52.404425, lon: 16.955241, look: 95, exact: true },
    { name: 'Cytadela', kind: 'Park', lat: 52.41807, lon: 16.932327, look: 358, exact: true, up: 8 },
    { name: 'Stadion Poznań', kind: 'Stadium', lat: 52.397483, lon: 16.862059, look: 275, exact: true, up: 6 },
  ],
} satisfies City;
