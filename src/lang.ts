// The page in two languages. What the code says is English; the Polish words for it are here. Names of streets and places stay as they are on the map.

export type Lang = 'en' | 'pl';
export const POLISH: Record<string, string> = {
  // While the city is being built.
  'By bike and jetpack': 'Rowerem i na jetpacku',
  'Looking up the streets…': 'Szukam ulic…', 'Raising the houses…': 'Stawiam kamienice…', 'Filling in the neighborhood…': 'Uzupełniam okolicę…', 'Drawing the hills…': 'Rysuję horyzont…',
  'Looking for the middle of town…': 'Szukam środka miasta…', 'Getting the picture ready…': 'Przygotowuję obraz…', 'Almost there…': 'Już prawie…', 'Starting again with less detail…': 'Zaczynam od nowa z mniejszą liczbą szczegółów…',
  'Try again': 'Spróbuj ponownie', 'There is no street here.': 'Tu nie ma ulicy.', 'There is no street at that place. Pick one on land.': 'W tym miejscu nie ma ulicy. Wybierz inne.',
  'The city could not be loaded. The free map service may be busy. Check your connection, or try again in a minute.': 'Nie udało się wczytać miasta. Darmowy serwer map może być przeciążony. Sprawdź połączenie albo spróbuj za minutę.',
  'This browser is too old for the city. An iPhone needs iOS 16.4 or later.': 'Ta przeglądarka jest za stara. iPhone potrzebuje iOS 16.4 lub nowszego.',
  'The phone gave this page no graphics. Close other tabs and apps, then try again.': 'Telefon nie udostępnił grafiki. Zamknij inne karty i aplikacje, potem spróbuj ponownie.',
  'This ride needs WebGL 2 with floating-point color buffers. Turn on graphics acceleration or try another browser or device.': 'Ta gra potrzebuje WebGL 2. Włącz przyspieszenie grafiki albo użyj innej przeglądarki lub urządzenia.',
  'This phone has no room for the city right now. Close other pages and try again.': 'Telefonowi brakuje teraz pamięci na miasto. Zamknij inne strony i spróbuj ponownie.',
  'The page has stopped twice, even with the least detail. Close other tabs and apps, then try again.': 'Strona zatrzymała się dwa razy, nawet przy najmniejszej liczbie szczegółów. Zamknij inne karty i aplikacje, potem spróbuj ponownie.',
  'Graphics paused. If the ride doesn’t return, reload the page.': 'Grafika się zatrzymała. Jeśli jazda nie wróci, odśwież stronę.',
  // The bar.
  'Controls': 'Sterowanie', 'Landmarks': 'Miejsca', 'Landmarks in Poznań': 'Miejsca w Poznaniu', 'Find a street or place': 'Znajdź ulicę lub miejsce', 'Time and weather': 'Pora dnia', 'View': 'Widok', 'Change the view': 'Zmień widok',
  'View: from behind': 'Widok: zza pleców', 'View: from the saddle': 'Widok: z siodełka', 'View: on the scooter': 'Widok: z hulajnogi', 'Scooter': 'Hulajnoga', 'Bike': 'Rower', 'Ride a scooter': 'Jedź hulajnogą', 'Ride the bike': 'Jedź rowerem',
  'Jetpack': 'Jetpack', 'Land': 'Wyląduj', 'Fly': 'Leć', 'Sound': 'Dźwięk', 'Copy link': 'Kopiuj link', 'Copy a link to this spot': 'Kopiuj link do tego miejsca', 'More': 'Więcej', 'Close': 'Zamknij', 'Language': 'Język', 'Labels': 'Etykiety',
  'Full screen': 'Pełny ekran', 'Leave full screen': 'Zamknij pełny ekran',
  'Menu': 'Menu', 'Ride': 'Ruszaj', 'or press': 'lub naciśnij', 'Quality': 'Jakość', 'Quiet': 'Cicha', 'Balanced': 'Zrównoważona', 'Full': 'Pełna', 'On': 'Włączony', 'Off': 'Wyłączony', 'From behind': 'Zza pleców', 'From the saddle': 'Z siodełka',
  'steer': 'skręcaj', 'jetpack': 'jetpack', 'hop, climb': 'skok, w górę', 'go faster': 'szybciej jedź', 'menu': 'menu', 'Golden hour': 'Złota godzina', 'Blue hour': 'Błękitna godzina',
  'October afternoon': 'Październikowe popołudnie', 'Wet night': 'Mokra noc', 'Rainy afternoon': 'Deszczowe popołudnie', 'Rainy night': 'Deszczowa noc', 'Winter sun': 'Zimowe słońce', 'Snowy night': 'Śnieżna noc', 'Summer sun': 'Letnie słońce',
  'Link copied. It opens on this exact spot.': 'Link skopiowany. Otwiera się dokładnie w tym miejscu.', 'Labels are on': 'Etykiety włączone', 'Labels are off': 'Etykiety wyłączone',
  // Riding.
  'Pedal': 'Pedałuj', 'Steer': 'Skręcaj', 'Brake': 'Hamuj', 'Up': 'W górę', 'Down': 'W dół', 'Sprint': 'Szybciej', 'Faster': 'Przyspiesz', 'Hop': 'Skok', 'Go': 'Jedź', 'Boost': 'Pełna moc', 'Drag to look around': 'Przeciągnij, aby się rozejrzeć',
  'How to play': 'Jak grać', 'Ring the bell': 'Zadzwoń dzwonkiem', 'Expand map': 'Powiększ mapę', 'The city from the saddle of a bike': 'Miasto z siodełka roweru',
  'The scooter could not be loaded.': 'Nie udało się wczytać hulajnogi.', 'You will land on the scooter.': 'Wylądujesz na hulajnodze.', 'You will land on the bike.': 'Wylądujesz na rowerze.', 'Tap to skip': 'Dotknij, aby pominąć',
  'Ride out of the tunnel to take off.': 'Wyjedź z tunelu, żeby wystartować.', 'Staying up.': 'Zostajemy w górze.', 'Coming down…': 'Schodzę w dół…', 'Back on the street.': 'Z powrotem na ulicy.', 'Back again.': 'Znów działa.',
  // How to play.
  'Getting around': 'Poruszanie się', 'On the bike': 'Na rowerze', 'On the scooter': 'Na hulajnodze', 'With the jetpack': 'Z jetpackiem',
  'Tap anywhere on the map to drop in': 'Dotknij mapy, aby tam wylądować', 'Click anywhere on the map to drop in': 'Kliknij mapę, aby tam wylądować', 'Find a street or place by name': 'Znajdź ulicę lub miejsce po nazwie', 'Tap Landmarks to visit a sight': 'Dotknij „Miejsca”, aby coś zwiedzić',
  'Visit a landmark': 'Odwiedź znane miejsce', 'Tap Poznań to search the city': 'Dotknij „Poznań”, aby szukać w mieście', 'Search the city': 'Szukaj w mieście', 'Tap Time and weather in the menu': 'Wybierz porę dnia i pogodę w menu', 'Change the time of day and the weather': 'Zmień porę dnia i pogodę',
  'Hold anywhere to kick off and ride': 'Przytrzymaj ekran, aby odepchnąć się i jechać', 'Slide left or right to steer': 'Przesuń w lewo lub prawo, aby skręcić', 'Slide down to brake': 'Przesuń w dół, aby zahamować', 'Tap Bike in the menu to switch back': 'Wybierz rower w menu, aby wrócić', 'Double-tap to fly': 'Dotknij dwa razy, aby polecieć',
  'Kick off and ride': 'Odepchnij się i jedź', 'Steer left or right': 'Skręcaj w lewo lub prawo', 'Go past the speed limit': 'Jedź ponad limit prędkości', 'Back to the bike': 'Wróć na rower', 'Take off': 'Wystartuj',
  'Hold anywhere to pedal': 'Przytrzymaj ekran, aby pedałować', 'Tap Scooter in the menu to switch': 'Wybierz hulajnogę w menu, aby się przesiąść',
  'Hold anywhere to fly forward': 'Przytrzymaj ekran, aby lecieć do przodu', 'Hold Up to climb': 'Przytrzymaj „W górę”, aby się wznosić', 'Fly straight to pick up speed': 'Leć prosto, aby nabrać prędkości', 'Hold Down to descend': 'Przytrzymaj „W dół”, aby opadać', 'Double-tap to land': 'Dotknij dwa razy, aby wylądować',
  'Fly forward': 'Leć do przodu', 'Climb': 'Wznoś się', 'Fly faster': 'Leć szybciej', 'Descend': 'Opadaj', 'Based on': 'Na podstawie', 'by': 'autora', 'Licences': 'Licencje',
  // Hints.
  'Click the map to visit your favorite place': 'Kliknij mapę, aby odwiedzić ulubione miejsce', 'Tap the map to visit your favorite place': 'Dotknij mapy, aby odwiedzić ulubione miejsce', 'Press': 'Naciśnij', 'for jetpack mode': 'i włącz jetpack', 'to jump to a landmark': 'i przenieś się do znanego miejsca', 'Tap here to jump to a landmark': 'Dotknij tu, aby przenieść się do znanego miejsca',
  'to change the time of day': 'i zmień porę dnia', 'Tap here to change the time of day': 'Dotknij tu, aby zmienić porę dnia', 'Wave your mouse to see all the controls': 'Poruszaj myszą, aby zobaczyć sterowanie', 'You can fly! Press': 'Możesz latać! Naciśnij', 'You can fly! Just double-tap': 'Możesz latać! Dotknij dwa razy',
  'Hold to ride, slide to steer': 'Przytrzymaj, aby jechać, przesuń, aby skręcić', 'Hold to fly forward, slide to steer': 'Przytrzymaj, aby lecieć, przesuń, aby skręcić', 'Hold the': 'Przytrzymaj', 'space bar': 'spację', 'to climb higher and hold': 'i leć wyżej, a z klawiszem', 'to move faster': 'szybciej', 'Hold Up to climb higher': 'Przytrzymaj „W górę”, aby wznieść się wyżej',
  // The list of places.
  'Show labels in the city': 'Pokazuj etykiety w mieście', 'The list could not be loaded.': 'Nie udało się wczytać listy.', 'No well-known landmarks around here. Just ride and see.': 'W pobliżu nie ma znanych miejsc. Po prostu jedź przed siebie.', 'Here': 'Tutaj', 'Everyday': 'Na co dzień', 'Popular places': 'Popularne miejsca',
  'Museum': 'Muzeum', 'Park': 'Park', 'Tower': 'Wieża', 'Bridge': 'Most', 'Market': 'Zakupy', 'Church': 'Kościół', 'Temple': 'Świątynia', 'Mosque': 'Meczet', 'Palace': 'Pałac', 'Castle': 'Zamek', 'Music & theater': 'Muzyka i teatr', 'Stadium': 'Stadion', 'Beach': 'Plaża', 'Waterfront': 'Nad wodą',
  'Square': 'Plac', 'Street': 'Ulica', 'Monument': 'Pomnik', 'Library': 'Biblioteka', 'Neighborhood': 'Dzielnica', 'Viewpoint': 'Punkt widokowy', 'Zoo': 'Zoo', 'Landmark': 'Symbol miasta', 'Address': 'Adres', 'Station': 'Stacja', 'Education': 'Edukacja', 'Community centre': 'Dom kultury', 'Food & drink': 'Jedzenie i picie',
  // Searching.
  'Street, school, café…': 'Ulica, szkoła, kawiarnia…', 'Searching…': 'Szukam…', 'Nothing found in Poznań.': 'Nic nie znaleziono w Poznaniu.', 'The search is not answering. Pick a place below.': 'Wyszukiwarka nie odpowiada. Wybierz miejsce z listy.', 'Your old street, school, favorite place…': 'Twoja dawna ulica, szkoła, ulubione miejsce…',
  'Search a place or address in this city': 'Szukaj miejsca lub adresu w mieście', 'Clear the search': 'Wyczyść wyszukiwanie', 'Nothing found around here.': 'Nic nie znaleziono w okolicy.', 'The search is not answering. You can still pick a point on the map.': 'Wyszukiwarka nie odpowiada. Nadal możesz wybrać punkt na mapie.',
  // The large map.
  'Map': 'Mapa', 'Map. The arrow keys move it, plus and minus zoom, Enter drops you in.': 'Mapa. Strzałki ją przesuwają, plus i minus przybliżają, Enter przenosi na miejsce.', 'Close the map': 'Zamknij mapę', 'Zoom in': 'Przybliż', 'Zoom out': 'Oddal', 'Back to me': 'Wróć do mnie', 'Search': 'Szukaj',
  'for a street, a school or a place you love,': 'ulicy, szkoły lub ulubionego miejsca', 'or tap anywhere to drop in': 'albo dotknij mapy, aby tam wylądować', 'or click anywhere to drop in': 'albo kliknij, aby tam wylądować', 'or tap the map to drop in': 'albo dotknij punktu na mapie, aby tam wylądować',
  'Click to go there': 'Kliknij, aby tam przejść', 'Click to drop in': 'Kliknij, aby wylądować', 'Click to drop in on the shore': 'Kliknij, aby wylądować na brzegu', 'The map could not be loaded.': 'Nie udało się wczytać mapy.', 'Terrain': 'Teren',
};
const ENGLISH = new Map(Object.entries(POLISH).map(([en, pl]) => [pl, en]));

const kept = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
const first = (): Lang => { const k = kept(); return k === 'pl' || k === 'en' ? k : typeof navigator !== 'undefined' && /^pl\b/i.test(navigator.language ?? '') ? 'pl' : 'en'; };
export let lang: Lang = first();
/** The same words in the language of the page, with the spaces around them. What is not in the list, such as a name, stays. */
export function t(text: string): string {
  const [, a, word, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!, en = ENGLISH.get(word) ?? word;
  if (lang === 'en') return a + en + b;
  return a + (POLISH[en] ?? word) + b;
}
/** A distance in kilometres or miles, short. */
export const figure = (q: number) => { const s = q < .1 ? '< 0.1' : q < 10 ? q.toFixed(1) : String(Math.round(q)); return lang === 'pl' ? s.replace('.', ',') : s; };
/** Back to the English words, whichever language they are in now. */
export const english = (text: string) => ENGLISH.get(text.trim()) ?? text;

const SAID = ['aria-label', 'data-tip', 'placeholder'];
/** Everything that stands on the page already. */
export function translate(root: ParentNode = document.body) {
  document.documentElement.lang = lang;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement?.tagName ?? '') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let n = walk.nextNode(); n; n = walk.nextNode()) { const now = n.nodeValue ?? '', to = now.trim() ? t(now) : now; if (to !== now) n.nodeValue = to; }
  for (const name of SAID) for (const e of root.querySelectorAll(`[${name}]`)) { const now = e.getAttribute(name)!, to = t(now); if (to !== now) e.setAttribute(name, to); }
  for (const b of document.querySelectorAll<HTMLElement>('#langs button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
}
export function speak(to: Lang) {
  lang = to;
  try { localStorage.setItem('lang', to); } catch { /* not allowed here */ }
  translate();
}
