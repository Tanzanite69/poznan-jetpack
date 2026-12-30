import { ICONS, say, type Kind } from './guide';
import { phone } from './machine';
import { fits } from './cities';
import { english, figure, type Lang, speak, t } from './lang';
import type { Grade } from './machine';
import { around, START, stopsOf, type Nearby, type Place, type Stop } from './places';
import { distance, tileAt, toLocal } from './shared/geo';
import type { World } from './world';
import type { BigMap, MapRide } from './map';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = t(text); return e; };
const SVG = 'http://www.w3.org/2000/svg';
const icon = (name: string) => { const s = document.createElementNS(SVG, 'svg'), u = document.createElementNS(SVG, 'use'); u.setAttribute('href', `#i-${name}`); s.append(u); return s; };
const swap = (id: string, name: string) => $(id).querySelector('use')!.setAttribute('href', `#i-${name}`);
/** The little picture that goes with a kind of place. */
export const symbol = (k: Kind | ''): SVGElement | null => (k ? icon(ICONS[k]) : null);
const SKIES: Record<string, string> = { 'Golden hour': 'sun', 'Blue hour': 'moon', 'October afternoon': 'sun', 'Wet night': 'moon', 'Rainy afternoon': 'rain', 'Rainy night': 'rain', 'Winter sun': 'sun', 'Snowy night': 'moon', 'Summer sun': 'sun' };

/** How far from the middle of Poznań the search looks, in metres. */
const REACH = 14000;

export interface Actions {
  at(): MapRide | null;
  firstMap(): boolean;
  go(p: Place): void; jump(s: Stop): void; /** Right to a point of the city, in metres. */ drop(x: number, z: number, result?: Stop): void; light(): void; season(): void; mute(): boolean; share(): string; reset(): void; opened(open: boolean): void; again(): void;
  /** Where the rider is, and whether distances are in miles. */ here(): { lat: number; lon: number; miles: boolean } | null;
  /** Looks for places again after it did not work. */ guide(): void;
  /** Shows or hides the name tags, and says which it is now. */ names(): boolean;
  /** Changes between the view from behind and the one from the saddle; true for the first. */ view(): boolean;
  /** On with the jetpack, or down again. */ pack(): void;
  /** The next of the three ways between a cool computer and the finest picture. */ grade(): Grade;
  /** Lets the picture behind the menu move for a moment. */ wake(): void;
}

/** The pictures are the ones on the buttons. On a keyboard the key itself takes their place. */
function lessons(skiing: boolean, scooter: boolean) {
  $('lessons').querySelectorAll('section').forEach(s => s.remove());
  const group = (title: string, rows: [string, string][]) => {
    const section = el('section'), list = el('ul');
    for (const [sign, words] of rows) {
      const line = el('li'), mark = el('span');
      const keys = /^[A-Z]/.test(sign);
      if (keys) mark.append(...sign.split(' ').map((k) => { const b = el('kbd'); b.textContent = k; return b; }));
      else mark.append(icon(sign));
      if (phone || !keys) mark.setAttribute('aria-hidden', 'true');
      line.append(mark, t(words)); list.append(line);
    }
    section.append(el('h3', '', title), list);
    $('lessons').querySelector('footer')!.before(section);
  };
  group('Getting around', [
    ['expand', phone ? 'Tap anywhere on the map to drop in' : 'Click anywhere on the map to drop in'],
    ['search', 'Find a street or place by name'],
    phone ? ['pin', 'Tap Landmarks to visit a sight'] : ['L', 'Visit a landmark'],
    phone ? ['search', 'Tap Poznań to search the city'] : ['C', 'Search the city'],
    phone ? ['more', 'Tap Time and weather in the menu'] : ['T', 'Change the time of day and the weather'],
    ...(phone ? [] : [['F', 'Full screen'], ['Esc', 'Menu']] as [string, string][]),
  ]);
  if (skiing) group('On skis', phone ? [
    ['hold', 'Hold to glide'], ['slide', 'Slide left or right to carve'], ['brake', 'Slide down to brake'], ['fast', 'Slide up to tuck'], ['Jump', 'Tap Jump'], ['pack', 'Double-tap to fly uphill'],
  ] : [
    ['W', 'Glide or push on the flat'], ['A D', 'Carve left or right'], ['S', 'Brake, hold to stop'], ['Shift', 'Tuck'], ['Space', 'Jump'], ['J', 'Fly uphill'],
  ]);
  else if (scooter) group('On the scooter', phone ? [
    ['hold', 'Hold anywhere to kick off and ride'], ['slide', 'Slide left or right to steer'], ['brake', 'Slide down to brake'], ['bike', 'Tap Bike in the menu to switch back'], ['pack', 'Double-tap to fly'],
  ] : [
    ['W', 'Kick off and ride'], ['A D', 'Steer left or right'], ['S', 'Brake'], ['Shift', 'Go past the speed limit'], ['Space', 'Hop'], ['K', 'Back to the bike'], ['J', 'Take off'],
  ]);
  else group('On the bike', phone ? [
    ['hold', 'Hold anywhere to pedal'], ['slide', 'Slide left or right to steer'], ['brake', 'Slide down to brake'], ['pack', 'Double-tap to fly'],
  ] : [
    ['W', 'Pedal'], ['A D', 'Steer left or right'], ['S', 'Brake'], ['Shift', 'Sprint'], ['Space', 'Hop'], ['J', 'Take off'],
  ]);
  group('With the jetpack', phone ? [
    ['hold', 'Hold anywhere to fly forward'], ['slide', 'Slide left or right to steer'], ['Up', 'Hold Up to climb'],
    ['fast', 'Fly straight to pick up speed'], ['Down', 'Hold Down to descend'], ['bike', 'Double-tap to land'],
  ] : [
    ['W', 'Fly forward'], ['A D', 'Steer left or right'], ['Space', 'Climb'], ['Shift', 'Fly faster'], ['Q', 'Descend'], ['J', 'Land'],
  ]);
}

export class Ui {
  open = false;
  private map = $<HTMLCanvasElement>('map'); private note = 0; private wait = 0; private hello = 0; private seek: AbortController | null = null; private picks: Nearby[] = []; private at = -1;
  /** What the results on show belong to, and whether Enter was pressed before they came. */
  private found = ''; private eager = false;
  private sights: Stop[] | null | 'none' = null;
  private how = $<HTMLDialogElement>('how');
  /** Comes when somebody opens it for the first time. */ private big: BigMap | null = null;

  constructor(private act: Actions) {
    const how = this.how;
    $('help').onclick = () => {
      this.menu(false);
      lessons(this.onSkis, this.onScooter);
      act.opened(true); how.showModal(); $('lessons').scrollTop = 0;
    };
    $('howclose').onclick = () => how.close();
    // A phone can move a tap just outside the card onto its edge before sending the click.
    let outside = false;
    how.onpointerdown = (e) => {
      const r = how.firstElementChild!.getBoundingClientRect();
      outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    how.onclick = (e) => { if (e.target === how || (e.detail && outside)) how.close(); };
    how.onkeydown = (e) => e.stopPropagation();
    // Back to the ride so Space hops or climbs after a keyboard visit.
    how.onclose = () => { act.opened(false); if (!this.busy) $('view').focus(); };
    $('mapopen').onmousedown = (e) => e.preventDefault();
    $('mapopen').onclick = () => void this.enlarge();
    $('where').onclick = () => { this.menu(false); this.toggle(true); };
    $('resume').onclick = () => { this.menu(false); $('view').focus(); };
    $('grade').onclick = () => this.gradeName(act.grade());
    $('close').onclick = () => this.toggle(false);
    $('see').onclick = () => this.guide();
    $('guideclose').onclick = () => { this.guide(false); $('view').focus(); };
    $('season').onclick = () => act.season();
    $('light').onclick = () => act.light();
    $('sound').onclick = () => { act.wake(); this.sound(act.mute()); };
    for (const b of document.querySelectorAll<HTMLElement>('#langs button')) b.onclick = () => { speak(b.dataset.lang as Lang); this.words(); if (this.open) this.toggle(true); };
    $('tags').onclick = () => { const on = act.names(); this.names(on); this.say(on ? 'Labels are on' : 'Labels are off'); };
    $('seat').onclick = () => { this.view(act.view()); act.wake(); };
    $('pack').onclick = () => act.pack();
    $('again').onclick = () => act.again();
    $('share').onclick = () => {
      const url = act.share();
      // Some browsers have no clipboard here, or do not allow it: then show the link itself.
      (navigator.clipboard?.writeText(url) ?? Promise.reject()).then(() => this.say('Link copied. It opens on this exact spot.'), () => this.say(url, 12));
    };
    $('panel').onclick = (e) => { if (e.target === $('panel')) this.toggle(false); };
    const input = $<HTMLInputElement>('search');
    input.oninput = () => { this.eager = false; this.look(input.value); };
    $<HTMLFormElement>('form').onsubmit = (e) => { e.preventDefault(); const text = input.value.trim(), p = this.picks[Math.max(0, this.at)] as Nearby | undefined;
      // What was picked with the arrows, or a name that is plainly the one: no need to wait for the search.
      if (p && (this.at >= 0 || this.found === text || fits(text, p.name) > 2)) { this.choose(p); return; }
      if (this.found !== text) { this.eager = true; this.look(input.value, 0); } };
    input.onkeydown = (e) => {
      if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || !this.picks.length) return;
      e.preventDefault();
      this.at = (this.at + (e.key === 'ArrowDown' ? 1 : -1) + this.picks.length) % this.picks.length;
      this.mark();
    };
    addEventListener('pointermove', (e) => this.wave(e));
    // Phones have room for two buttons in the bar. The others are in a list behind the second one.
    $('menu').onclick = () => this.menu();
    // An iPhone can't show a page without its bars. There the button stays away.
    const wide = $('wide') as HTMLButtonElement; wide.hidden = !document.fullscreenEnabled; document.body.classList.toggle('canwide', !wide.hidden);
    wide.onclick = () => { this.wide(); wide.blur(); };
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement; wide.setAttribute('aria-label', t(on ? 'Leave full screen' : 'Full screen')); wide.querySelector('use')!.setAttribute('href', on ? '#i-narrow' : '#i-wide');
    });
    // The name of the city behind the menu is a way back, too.
    $('bar').addEventListener('click', (e) => { if (e.target === $('bar')) this.menu(false); });
  }

  /** One line of a list: a picture, a name, a few words more, and something at the end. */
  private row(name: string, more: string, picture: string, pick: () => void, end = ''): HTMLLIElement {
    const li = el('li'), b = el('button', 'row'), tile = el('span', 'tile'), text = el('span');
    b.type = 'button';
    if (picture) { tile.append(icon(picture)); b.append(tile); }
    text.append(el('strong', '', name));
    if (more) text.append(el('small', '', more));
    b.append(text);
    if (end) b.append(el('em', '', end));
    b.onclick = pick;
    li.append(b);
    return li;
  }

  /** What people look for most, below the line to type in. */
  private popular() {
    const list = (Array.isArray(this.sights) && this.sights.length ? this.sights : stopsOf(START)).filter((s) => !s.everyday);
    $('ready').replaceChildren(...list.map((s) => this.row(s.name, say(s.kind), ICONS[s.kind], () => { this.toggle(false); this.act.jump(s); })));
  }
  /** Whoever waves the mouse about looks for something: then the line comes back that says which key does what. */
  private wave(e: PointerEvent) {
    const w = this.waved;
    if (this.open || e.pointerType !== 'mouse' || e.buttons || e.timeStamp - w.t > 350) { Object.assign(w, { t: e.timeStamp, x: e.clientX, y: e.clientY, dx: 0, dy: 0, way: 0, turns: 0 }); return; }
    const dx = e.clientX - w.x, dy = e.clientY - w.y, d = Math.hypot(dx, dy);
    w.t = e.timeStamp;
    if (d < 24) return;
    if (dx * w.dx + dy * w.dy < 0) w.turns++;
    Object.assign(w, { x: e.clientX, y: e.clientY, dx, dy, way: w.way + d });
    // Two changes of direction: on the way to a button there is hardly ever more than one.
    if (w.turns < 2 || w.way < 220) return;
    this.asked = true; this.line();
    clearTimeout(this.help); this.help = window.setTimeout(() => { this.asked = false; this.line(); }, 6000);
  }

  /** Something is open that covers the ride. */ get busy() { return this.open || this.mapped || this.helping || !$('guide').hidden || document.body.classList.contains('menu'); }
  get helping() { return this.how.open; }
  /** The large map is open, and the ride stands still. */ get mapped() { return !!this.big?.open; }
  private async enlarge() {
    try {
      const { BigMap } = await import('./map');
      this.big ??= new BigMap({ ...this.act, sights: () => (Array.isArray(this.sights) ? this.sights : null) });
    } catch (e) { console.warn('map', e); this.say('The map could not be loaded.'); return; }
    if (this.open || this.helping) return;
    this.guide(false); this.menu(false); this.big.show();
  }
  /** The menu lies over the ride, which waits behind it. */
  get paused() { return document.body.classList.contains('menu'); }
  menu(open = !this.paused) {
    if (open === this.paused || (open && !document.body.classList.contains('riding'))) return;
    document.body.classList.toggle('menu', open); $('menu').setAttribute('aria-expanded', String(open)); this.act.opened(open);
    if (open) { this.guide(false); this.act.wake(); }
  }
  /** Everything is there. Resolves when somebody wants to ride. */
  begin(): Promise<void> {
    $('track').hidden = $('status').hidden = true; $('begin').hidden = $('hints').hidden = false; document.body.classList.add('ready');
    return new Promise((ok) => {
      const go = () => { removeEventListener('keydown', key, true); $('begin').hidden = $('hints').hidden = true; $('status').hidden = false; document.body.classList.remove('ready'); $('view').focus(); ok(); };
      const key = (e: KeyboardEvent) => { if (e.repeat || this.open || !/^(Space|Enter)$/.test(e.code) || (e.target as Element).closest?.('#langs, a')) return; e.preventDefault(); e.stopPropagation(); go(); };
      addEventListener('keydown', key, true); $('ride').onclick = go;
    });
  }
  /** Closes whatever lies over the street, and says whether there was anything. */
  /** The whole screen for the city, without the tabs and bars of the browser, and back. */
  async wide() {
    if (!document.fullscreenEnabled) return;
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return; }
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      // Where the browser allows it Esc still opens the menu, and only holding it leaves the full screen.
      await (navigator as Navigator & { keyboard?: { lock?(keys: string[]): Promise<void> } }).keyboard?.lock?.(['Escape']);
    } catch { /* the browser said no */ }
  }
  shut() { const open = document.body.classList.contains('menu') || !$('guide').hidden; if (open) { this.menu(false); this.guide(false); } return open; }
  /** The address of the spot where the rider is. */
  spot() { return this.act.share(); }
  /** How much of the city this phone gets, for people who tell us about it. more: starts with everything again. */
  machine(text: string, eased: boolean, less: boolean, more: () => void) {
    $('machine').hidden = $('eased').hidden = !text;
    $('machine').querySelector('span')!.textContent = text;
    const b = $('machine').querySelector('button')!; b.hidden = !less; b.onclick = more;
    $('eased').textContent = eased ? text : '';
  }
  toggle(open: boolean, why = '') {
    if (open) { this.big?.close(); this.popular(); }
    this.open = open;
    $('panel').hidden = !open;
    if (open) this.guide(false);
    // What lies behind the panel can not be reached with the keyboard.
    for (const id of ['view', 'hud', 'bar']) $(id).inert = open;
    this.act.opened(open);
    if (open) { const i = $<HTMLInputElement>('search'); i.value = ''; this.eager = false; this.results([]); this.hint(why); if (!phone) i.focus(); } else { this.seek?.abort(); clearTimeout(this.wait); $('view').focus(); }
  }
  private choose({ detail: _, ...s }: Nearby) {
    this.toggle(false);
    if (s.look !== undefined || !s.site) { this.act.jump(s); return; }
    const world = this.act.at()?.world;
    if (world) this.act.drop(...toLocal(world.origin, s.lat, s.lon), s); else this.act.jump(s);
  }
  private hint(text: string) { $('hint').textContent = t(text); }
  private look(typed: string, wait = 250) {
    const text = typed.trim();
    clearTimeout(this.wait);
    this.seek?.abort();
    if (!text) { this.results([]); this.hint(''); return; }
    // First the sights that are known already. Streets, shops and addresses of the city follow a moment later.
    const known = (Array.isArray(this.sights) ? this.sights : stopsOf(START)).map((s) => ({ s, fit: fits(text, s.name, t(s.everyday ?? say(s.kind))) })).filter((o) => o.fit).sort((a, b) => b.fit - a.fit).slice(0, 5)
      .map(({ s }): Nearby => ({ ...s, detail: s.everyday ?? say(s.kind) }));
    this.results(known);
    this.hint('');
    // One letter says too little to ask about.
    if (text.length < 2) { this.found = text; if (this.eager && known.length) this.choose(known[0]); return; }
    this.wait = window.setTimeout(async () => {
      const s = (this.seek = new AbortController());
      if (!known.length) this.hint('Searching…');
      try {
        const more = await around(text, START, REACH, s.signal), at = this.at < 0 ? null : this.picks[this.at];
        // What bears the name itself goes before what only stands on that street.
        const named = (p: Nearby) => +p.name.toLocaleLowerCase('pl').includes(text.toLocaleLowerCase('pl'));
        more.sort((a, b) => named(b) - named(a));
        const list = [...known, ...more.filter((m) => !known.some((k) => k.name === m.name && distance(k, m) < 700))].slice(0, 9);
        this.results(list);
        if (at) { this.at = list.findIndex((p) => p.name === at.name && p.lat === at.lat); this.mark(); }
        this.found = text;
        if (this.eager && list.length) { this.choose(list[0]); return; }
        this.hint(list.length ? '' : 'Nothing found in Poznań.');
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
        this.found = text;
        if (this.eager && known.length) { this.choose(known[0]); return; }
        this.hint(known.length ? '' : 'The search is not answering. Pick a place below.');
      }
    }, wait);
  }
  private results(list: Nearby[]) {
    this.picks = list; this.at = -1; this.found = '';
    $('results').replaceChildren(...list.map((p) => this.row(p.name, p.detail, ICONS[p.kind], () => this.choose(p))));
    $('popular').hidden = list.length > 0;
  }
  private mark() { [...$('results').querySelectorAll('.row')].forEach((b, i) => { b.classList.toggle('on', i === this.at); if (i === this.at) b.scrollIntoView({ block: 'nearest' }); }); }

  city(p: Place) {
    document.title = 'Poznań 3D';
    $('title').textContent = $('cityname').textContent = p.name;
    $('guidename').textContent = t('Landmarks in Poznań');
    this.guide(false);
  }
  /** Places to see: a list, null while it is on its way, 'none' when it could not be had. */
  places(list: Stop[] | null | 'none', own = false) { this.sights = list; $('guidefrom').hidden = own || !Array.isArray(list) || !list.length; if (!$('guide').hidden) this.fill(); }
  /** Says whether it was open. */
  guide(open = !!$('guide').hidden): boolean {
    const was = !$('guide').hidden;
    if (open) { this.big?.close(); this.fill(); this.menu(false); }
    $('guide').hidden = !open;
    $('see').setAttribute('aria-expanded', String(open));
    return was;
  }
  private fill() {
    const box = $('sights'), here = this.act.here(), list = this.sights;
    if (list === null) { box.replaceChildren(...Array.from({ length: 5 }, () => { const li = el('li', 'row ghost'), t = el('span'); t.append(el('i'), el('i')); li.append(el('span', 'tile'), t); return li; })); return; }
    if (list === 'none' || !list.length) {
      const p = el('li', 'empty', list === 'none' ? 'The list could not be loaded. ' : 'No well-known landmarks around here. Just ride and see.');
      if (list === 'none') { const b = el('button', '', 'Try again'); b.onclick = () => this.act.guide(); p.append(b); }
      box.replaceChildren(p);
      return;
    }
    const far = (s: Stop) => { if (!here) return ''; const m = distance(here, s), q = here.miles ? m / 1609.34 : m / 1000; return m < 60 ? t('Here') : `${figure(q)} ${here.miles ? 'mi' : 'km'}`; };
    const rows = list.map((s) => this.row(s.name, s.everyday ?? say(s.kind), ICONS[s.kind], () => { this.guide(false); $('view').focus(); this.act.jump(s); }, far(s)));
    const start = list.findIndex((s) => s.everyday);
    if (start >= 0) rows.splice(start, 0, el('li', 'everyday', 'Everyday'));
    box.replaceChildren(...rows);
  }

  cover(on: boolean, text = '') { $('cover').classList.toggle('gone', !on); if (on) this.status(text, 0.04); }
  /** What is going on while the city is built, and how far it is, from 0 to 1. */
  status(text: string, done?: number, failed = false) {
    if (text) $('status').textContent = t(text);
    if (done !== undefined) $('gauge').style.transform = `scaleX(${done})`;
    $('again').hidden = !failed; $('track').hidden = failed;
    document.body.classList.toggle('stuck', failed);
  }
  riding(on: boolean) { if (!on) { this.big?.close(true); this.how.close(); } else $('note').classList.remove('on'); document.body.classList.toggle('riding', on); if (!on) this.menu(false); }
  names(on: boolean) { $('tags').setAttribute('aria-checked', String(on)); }
  private onSkis = false; private onScooter = false;
  /** Some keys have other names on skis and on the scooter. */
  private words() {
    for (const e of document.querySelectorAll<HTMLElement>('[data-ski], [data-kick]')) {
      e.dataset.bike ??= english(e.lastChild!.textContent!);
      e.lastChild!.textContent = t((this.onSkis && e.dataset.ski) || (this.onScooter && e.dataset.kick) || e.dataset.bike);
    }
  }
  /** The button shows what it changes to. */
  scooter(on: boolean, outside: boolean) {
    this.onScooter = on; this.words();
    this.view(outside);
  }
  skiing(on: boolean, outside: boolean) {
    if (on === this.onSkis) return;
    this.onSkis = on; document.body.classList.toggle('skiing', on);
    this.words();
    $('view').setAttribute('aria-label', t(on ? 'Skiing down the mountain' : 'The city from the saddle of a bike'));
    this.view(outside); this.keys(true);
  }
  view(outside: boolean) { swap('seat', outside ? this.onSkis ? 'snow' : this.onScooter ? 'scooter' : 'bike' : 'eye'); $('seat').querySelector('span')!.textContent = t(outside ? 'From behind' : 'From the saddle'); }
  /** With the jetpack on, keys and buttons mean something else. */
  flying(on: boolean) {
    document.body.classList.toggle('aloft', on); $('pack').setAttribute('aria-pressed', String(on)); 
    $('fly').setAttribute('aria-label', t(on ? 'Land' : 'Jetpack')); $('fly').lastElementChild!.textContent = t(on ? 'Land' : 'Fly');
  }
  height(text: string) { const e = $('high'); if (e.textContent !== text) e.textContent = text; e.hidden = !text; }
  sound(muted: boolean) { swap('sound', muted ? 'mute' : 'sound'); $('sound').querySelector('span')!.textContent = t(muted ? 'Off' : 'On'); }
  season(available: boolean, snow: boolean) {
    const b = $('season');
    b.hidden = !available;
    b.dataset.tip = snow ? 'Switch to summer' : 'Switch to winter';
    b.setAttribute('aria-label', b.dataset.tip);
    b.querySelector('span')!.textContent = snow ? 'Winter' : 'Summer';
    swap('season', snow ? 'snow' : 'sun');
  }
  gradeName(g: Grade) { $('grade').querySelector('span')!.textContent = t({ quiet: 'Quiet', balanced: 'Balanced', full: 'Full' }[g]); }
  lightName(name: string) { $('light').querySelector('span')!.textContent = t(name); swap('light', SKIES[name] ?? 'sun'); }
  say(text: string, long = 3.2) { $('note').textContent = t(text); $('note').classList.add('on'); clearTimeout(this.note); this.note = window.setTimeout(() => $('note').classList.remove('on'), long * 1000); }
  /** The name of the place that you have come to, for a few seconds. */
  arrive(name: string, more: string) {
    const [a, b] = $('arrive').children;
    a.textContent = name; b.textContent = t(more);
    $('arrive').classList.add('on');
    clearTimeout(this.hello);
    this.hello = window.setTimeout(() => $('arrive').classList.remove('on'), 4200);
  }
  keys(on: boolean) { if (on !== this.taught) { this.taught = on; this.line(); } }
  private taught = true; private asked = false; private help = 0; private waved = { t: 0, x: 0, y: 0, dx: 0, dy: 0, way: 0, turns: 0 };
  private line() { $('keys').classList.toggle('gone', !this.taught && !this.asked); }

  hud(street: string, detail: string, speed: string, unit: string) {
    const set = (id: string, t: string) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
    set('street', street); $('street').hidden = !street; set('detail', detail); set('speed', speed); set('unit', unit);
  }

  /** The round map: the rider in the middle, the way ahead up. The ring around it is the compass. */
  drawMap(world: World, x: number, z: number, yaw: number) {
    const c = this.map, g = c.getContext('2d')!, dpr = Math.min(2, devicePixelRatio || 1), all = Math.round(c.clientWidth * dpr), band = Math.round(all * 0.125), s = all - 2 * band;
    if (!all) return;
    if (c.width !== all) c.width = c.height = all;
    const k = s / 460;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, all, all);
    g.save(); g.beginPath(); g.arc(all / 2, all / 2, s / 2, 0, 7); g.clip();
    g.fillStyle = '#eceeec'; g.fillRect(0, 0, all, all);
    g.translate(all / 2, band + s * 0.6); g.rotate(-yaw); g.scale(k, k);
    const [cx, cy] = tileAt(world.origin, x, z);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const t = world.tiles.get(`${cx + i}/${cy + j}`)?.data;
      if (t?.map) g.drawImage(t.map, t.x - x, t.z - z, t.size + 0.5, t.size + 0.5);
    }
    // Sights are dots; one that lies beyond the rim sits on it.
    g.setTransform(1, 0, 0, 1, all / 2, band + s * 0.6);
    if (Array.isArray(this.sights)) for (const p of this.sights) {
      const [a, b] = toLocal(world.origin, p.lat, p.lon), dx = (a - x) * k, dz = (b - z) * k, u = dx * Math.cos(yaw) + dz * Math.sin(yaw), v = dz * Math.cos(yaw) - dx * Math.sin(yaw);
      if (Math.hypot(dx, dz) > s * 4) continue;
      let px = u, py = v + s * 0.1; // from the middle of the circle
      const d = Math.hypot(px, py), rim = s / 2 - 5 * dpr, out = d > rim;
      if (out) { px *= rim / d; py *= rim / d; }
      g.beginPath(); g.arc(px, py - s * 0.1, (out ? 2.2 : 3.4) * dpr, 0, 7);
      g.fillStyle = '#e0562f'; g.strokeStyle = '#fff'; g.lineWidth = 1.5 * dpr; g.stroke(); g.fill();
    }
    const r = s * 0.062;
    g.beginPath(); g.moveTo(0, -r * 1.25); g.lineTo(r * 0.85, r); g.lineTo(0, r * 0.5); g.lineTo(-r * 0.85, r); g.closePath();
    g.fillStyle = '#14181f'; g.strokeStyle = '#fff'; g.lineWidth = 2.2 * dpr; g.lineJoin = 'round'; g.stroke(); g.fill();
    g.restore();
    g.setTransform(1, 0, 0, 1, all / 2, all / 2);
    g.beginPath(); g.arc(0, 0, all / 2, 0, 7); g.arc(0, 0, s / 2, 0, 7, true); g.fillStyle = 'rgb(20 26 36 / .84)'; g.fill();
    g.beginPath(); g.arc(0, 0, s / 2, 0, 7); g.strokeStyle = '#fff'; g.lineWidth = 1.5 * dpr; g.stroke();
    // The letters turn with the city but stay upright.
    const mid = s / 2 + band * 0.53;
    g.font = `700 ${band * 0.82}px system-ui, -apple-system, "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 1.3 * dpr;
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12 - yaw, u = Math.sin(a), v = -Math.cos(a);
      if (i % 6 === 0) { g.fillStyle = i ? '#fff' : '#ff8a5c'; g.fillText('NESW'[i / 6], u * mid, v * mid + band * 0.05); continue; }
      const l = band * (i % 3 ? 0.13 : 0.24);
      g.strokeStyle = i % 3 ? 'rgb(255 255 255 / .42)' : 'rgb(255 255 255 / .8)';
      g.beginPath(); g.moveTo(u * (mid - l), v * (mid - l)); g.lineTo(u * (mid + l), v * (mid + l)); g.stroke();
    }
  }
}
