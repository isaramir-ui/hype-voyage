// Shared by every Hype Voyage page: the channel's Studio settings, ship and flag art,
// viewer preferences, the passport that collects stamps from all three modes, and the
// prototype bar. Pages on the same site share this storage, so a ship built in the
// Studio sails in Versus and flies the same flag in Fleets.

const KEYS = { channel: 'hv.channel.v1', prefs: 'hv.prefs.v1', stamps: 'hv.stamps.v1', season: 'hv.season.v1' };
const mem = {};
function read(k, d) {
  try { const v = localStorage.getItem(k); return v ? merge(d, JSON.parse(v)) : d; }
  catch { return mem[k] ? merge(d, mem[k]) : d; }
}
function write(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
function merge(d, v) {
  if (Array.isArray(d) || typeof d !== 'object' || d === null) return v === undefined ? d : v;
  const out = { ...d };
  for (const k in v) out[k] = k in d ? merge(d[k], v[k]) : v[k];
  return out;
}
function session(k, v) {
  try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { return null; }
}

// ---------- Channel settings (set in the Studio) ----------
// Untouched channels get a ship generated from their accent color and top emote.
function defaults() {
  return {
    auto: true, color: '#9147ff', emote: 'grin',
    ship: { hull: 'sloop', hullColor: '#efeff1', sail: '#9147ff', emblem: 'star', pennant: '#bf94ff', wake: '#9147ff', figurehead: 'grin', name: 'The Night Owl', horn: 'classic' },
    flag: { c1: '#9147ff', c2: '#2b1d4f', pattern: 'split', emblem: 'star' },
    route: {
      port: 'Stream PB', blurb: 'a personal-best attempt',
      stops: ['', '', '', ''], rewards: ['[STOP 1 REWARD]', '[STOP 2 REWARD]', '[STOP 3 REWARD]', '[STOP 4 REWARD]'], prize: '[DESTINATION REWARD]',
      start: 'both', difficulty: 'auto', level: 3, length: 180, bits: true, subs: true, gifts: true, points: 'witness', cooldown: 15, modsPause: true,
    },
    rewards: { scene: 'sunset', signature: '[STREAMER SIGNATURE]', voice: { status: 'placeholder', transcript: '[VOICE LINE TRANSCRIPT]' }, glyph: 'ship' },
    versus: { open: true, from: 'followed', cannons: 'on', fair: true },
    fleets: { allyFinal: 'friendly', reserves: true },
  };
}
const LIGHT = { '#9147ff': '#bf94ff', '#e5484d': '#ff9a9d', '#e0b44c': '#f3d27a', '#59c3ff': '#b3e3ff', '#2ecc71': '#9be8bb', '#ff6fb5': '#ffb8da' };
const DEEP = { '#9147ff': '#2b1d4f', '#e5484d': '#2a1214', '#e0b44c': '#3a2a0a', '#59c3ff': '#0f2a3d', '#2ecc71': '#0f2f1d', '#ff6fb5': '#3a1229' };
export const CHANNEL_COLORS = Object.keys(LIGHT);
// What a channel gets with zero setup
export function derive(c) {
  c.ship.sail = c.color; c.ship.wake = c.color; c.ship.pennant = LIGHT[c.color] || '#bf94ff'; c.ship.figurehead = c.emote;
  c.flag.c1 = c.color; c.flag.c2 = DEEP[c.color] || '#2b1d4f';
  return c;
}
export function channel() { return read(KEYS.channel, defaults()); }
export function saveChannel(c) { write(KEYS.channel, c); }
export function resetChannel() { const c = defaults(); write(KEYS.channel, c); return c; }

// ---------- Viewer preferences ----------
export function prefs() { return read(KEYS.prefs, { motion: 'system', notify: 'off', asked: false, sound: true, captions: true, passport: 'trips' }); }
export function savePrefs(p) { write(KEYS.prefs, p); applyMotion(); }
export function reduced() {
  const m = prefs().motion;
  return m === 'reduce' || (m === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
export function applyMotion() {
  const m = prefs().motion;
  document.documentElement.classList.toggle('rm', m === 'reduce');
  document.documentElement.classList.toggle('motion-full', m === 'full');
}

// ---------- Passport: stamps from Versus and Fleets land beside voyage stamps ----------
export function stamps() { return read(KEYS.stamps, { list: [] }).list; }
export function addStamp(s) {
  const list = stamps().filter((x) => x.id !== s.id);
  list.push({ date: 'Oct 27', ...s });
  write(KEYS.stamps, { list });
}
export function season() { return read(KEYS.season, { fleet: 'The Violet Armada', days: 2, of: 5, shore: false }); }
export function saveSeason(s) { write(KEYS.season, s); }

// ---------- Screen-reader announcements ----------
let live;
export function say(text, urgent) {
  if (!live) {
    live = document.createElement('div');
    live.className = 'hv-sr';
    live.setAttribute('aria-live', 'polite');
    document.body.appendChild(live);
  }
  live.setAttribute('aria-live', urgent ? 'assertive' : 'polite');
  live.textContent = '';
  setTimeout(() => { live.textContent = text; }, 40);
}

// ---------- Horn sounds (played only after a tap) ----------
let ac;
export const HORNS = [{ id: 'classic', name: 'Classic' }, { id: 'foghorn', name: 'Foghorn' }, { id: 'bell', name: 'Ship bell' }, { id: 'kazoo', name: 'Kazoo' }];
export function horn(kind, force) {
  if (!force && !prefs().sound) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const t = ac.currentTime;
  const tone = (type, f0, f1, at, dur, vol) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t + at);
    if (f1) o.frequency.linearRampToValueAtTime(f1, t + at + dur);
    g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
    o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + dur + 0.05);
  };
  ({
    classic: () => { tone('sawtooth', 220, 212, 0, 0.9, 0.06); tone('sawtooth', 277, 268, 0, 0.9, 0.04); },
    foghorn: () => { tone('sawtooth', 98, 92, 0, 1.4, 0.09); tone('sine', 196, 186, 0, 1.4, 0.05); },
    bell: () => { tone('sine', 880, 0, 0, 1.2, 0.1); tone('sine', 1320, 0, 0, 0.7, 0.04); tone('sine', 880, 0, 0.45, 1, 0.07); },
    kazoo: () => { tone('square', 330, 440, 0, 0.3, 0.04); tone('square', 440, 392, 0.3, 0.45, 0.04); },
  })[kind]?.();
}

// ---------- Art ----------
// Emotes are stand-ins for a channel's own emote art
export const EMOTES = ['grin', 'wow', 'cat', 'heart'];
export function emote(kind, x, y, r) {
  const face = `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd166" stroke="#7a5a12" stroke-width="${r * 0.12}"/>`;
  const eye = (dx) => `<circle cx="${x + dx * r}" cy="${y - r * 0.2}" r="${r * 0.13}" fill="#3a2a0a"/>`;
  if (kind === 'grin') return face + eye(-0.35) + eye(0.35) + `<path d="M${x - r * 0.45} ${y + r * 0.15} Q${x} ${y + r * 0.75} ${x + r * 0.45} ${y + r * 0.15}" fill="none" stroke="#3a2a0a" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;
  if (kind === 'wow') return face + eye(-0.35) + eye(0.35) + `<ellipse cx="${x}" cy="${y + r * 0.35}" rx="${r * 0.2}" ry="${r * 0.28}" fill="#3a2a0a"/>`;
  if (kind === 'cat') return `<path d="M${x - r} ${y - r * 0.2} L${x - r * 0.8} ${y - r * 1.1} L${x - r * 0.3} ${y - r * 0.75} Z M${x + r} ${y - r * 0.2} L${x + r * 0.8} ${y - r * 1.1} L${x + r * 0.3} ${y - r * 0.75} Z" fill="#c9971f"/>` + face.replace('#ffd166', '#f3c46b') + eye(-0.35) + eye(0.35) + `<path d="M${x - r * 0.3} ${y + r * 0.3} Q${x - r * 0.15} ${y + r * 0.5} ${x} ${y + r * 0.3} Q${x + r * 0.15} ${y + r * 0.5} ${x + r * 0.3} ${y + r * 0.3}" fill="none" stroke="#3a2a0a" stroke-width="${r * 0.12}"/>`;
  if (kind === 'heart') return `<path transform="translate(${x} ${y}) scale(${r / 3})" d="M0 2.8 C-4.4 0 -3.8 -3.4 -1.8 -3.2 C-0.7 -3 0 -2 0 -1.6 C0 -2 0.7 -3 1.8 -3.2 C3.8 -3.4 4.4 0 0 2.8 Z" fill="#ff6fb5"/>`;
  return '';
}
function sailEmblem(type, x, y, s, fill) {
  const t = `transform="translate(${x} ${y}) scale(${s})"`;
  if (type === 'star') { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.1 : 2.6; p += `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)} `; } return `<polygon ${t} points="${p}" fill="${fill}"/>`; }
  if (type === 'crown') return `<path ${t} d="M-2.6 1.6 L-2.6 -1.4 L-1.3 0 L0 -2 L1.3 0 L2.6 -1.4 L2.6 1.6 Z" fill="${fill}"/>`;
  if (type === 'bolt') return `<path ${t} d="M0.9 -2.6 L-1.9 0.4 L-0.2 0.4 L-0.9 2.6 L1.9 -0.4 L0.2 -0.4 Z" fill="${fill}"/>`;
  if (type === 'heart') return `<path ${t} d="M0 2 C-3 0 -2.6 -2.4 -1.2 -2.2 C-0.5 -2.1 0 -1.4 0 -1.1 C0 -1.4 0.5 -2.1 1.2 -2.2 C2.6 -2.4 3 0 0 2 Z" fill="${fill}"/>`;
  if (type === 'initial') return `<text ${t} y="1.9" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="5.4" fill="${fill}">S</text>`;
  return '';
}
export const SAIL_EMBLEMS = ['none', 'star', 'crown', 'bolt', 'heart', 'initial'];
export { sailEmblem };
// The channel's ship, drawn facing right with its waterline at y=0
export function shipArt(c) {
  const ef = c.sail === '#efeff1' ? '#2a2a33' : 'rgba(255,255,255,.92)';
  const hs = `stroke="rgba(255,255,255,.4)" stroke-width=".6"`;
  const head = (x, y) => (c.figurehead && c.figurehead !== 'none' ? emote(c.figurehead, x, y, 2.3) : '');
  if (c.hull === 'galleon') return `
    <line x1="-3" y1="-17" x2="-3" y2="-2" stroke="#d8d8de" stroke-width="1"/><line x1="5" y1="-14" x2="5" y2="-2" stroke="#d8d8de" stroke-width="1"/>
    <path d="M-3 -17 L-8 -15.6 L-3 -14.4Z" fill="${c.pennant}"/>
    <path d="M-7.5 -14 Q-3 -12.6 1.5 -14 L1.5 -5 Q-3 -3.6 -7.5 -5 Z" fill="${c.sail}"/>
    <path d="M2.2 -11.5 Q5 -10.6 8.2 -11.5 L8.2 -4.5 Q5 -3.6 2.2 -4.5 Z" fill="${c.sail}" opacity=".8"/>
    ${sailEmblem(c.emblem, -3, -9.4, 0.85, ef)}
    <path d="M-12 -2 L12 -2 L9 4 L-9 4 Z" fill="${c.hullColor}" ${hs}/><path d="M-12 -2 L-12 -5.5 L-6.5 -5.5 L-6.5 -2Z" fill="${c.hullColor}" ${hs}/>${head(12.6, -3.4)}`;
  if (c.hull === 'longship') return `
    <line x1="0" y1="-18" x2="0" y2="-1" stroke="#d8d8de" stroke-width="1"/>
    <path d="M0 -18 L-5 -16.6 L0 -15.2Z" fill="${c.pennant}"/>
    <path d="M-6.5 -14.5 L6.5 -14.5 L6.5 -4 L-6.5 -4Z" fill="${c.sail}"/>
    ${sailEmblem(c.emblem, 0, -9.2, 0.95, ef)}
    <path d="M-13 -6 Q-11 3.5 -4 3.5 L4 3.5 Q11 3.5 13 -6 Q8 -1.5 0 -1.5 Q-8 -1.5 -13 -6Z" fill="${c.hullColor}" ${hs}/>${head(13, -7)}`;
  return `
    <line x1="0" y1="-17" x2="0" y2="-1" stroke="#d8d8de" stroke-width="1.1"/>
    <path d="M0 -17 L-5 -15.6 L0 -14.2Z" fill="${c.pennant}"/>
    <path d="M0.8 -14 L0.8 -3 L8.5 -3 Z" fill="${c.sail}"/>
    <path d="M-0.8 -11 L-0.8 -3 L-6 -3 Z" fill="${c.sail}" opacity=".75"/>
    ${sailEmblem(c.emblem, 3.4, -6.2, 0.62, ef)}
    <path d="M-9 -1.5 L9 -1.5 L6 3.5 L-6 3.5 Z" fill="${c.hullColor}" ${hs}/>${head(10.4, -3)}`;
}
// Fleet flag, drawn in a 30×20 box
export function flagEmblem(e, fill) {
  if (e === 'star') { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.9 : 4.4; p += `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)} `; } return `<polygon points="${p}" fill="${fill}"/>`; }
  if (e === 'crown') return `<path d="M-4.5 3 L-4.5 -2.4 L-2.2 0 L0 -3.6 L2.2 0 L4.5 -2.4 L4.5 3 Z" fill="${fill}"/>`;
  if (e === 'bolt') return `<path d="M1.5 -4.6 L-3.2 0.6 L-0.3 0.6 L-1.5 4.6 L3.2 -0.6 L0.3 -0.6 Z" fill="${fill}"/>`;
  if (e === 'heart') return `<path d="M0 3.6 C-5.4 0 -4.7 -4.3 -2.2 -4 C-0.9 -3.8 0 -2.5 0 -2 C0 -2.5 0.9 -3.8 2.2 -4 C4.7 -4.3 5.4 0 0 3.6 Z" fill="${fill}"/>`;
  if (e === 'anchor') return `<g fill="none" stroke="${fill}" stroke-width="1.3" stroke-linecap="round"><circle cy="-3.4" r="1.2"/><path d="M0 -2.2 V4 M-3.6 1.4 Q0 5.6 3.6 1.4 M-2 -0.6 H2"/></g>`;
  return '';
}
export function flagInner(f) {
  const { c1, c2, pattern, emblem: em } = f;
  let field = `<rect width="30" height="20" fill="${c1}"/>`;
  if (pattern === 'split') field += `<path d="M0 0 L30 0 L0 20Z" fill="${c2}" opacity=".55"/>`;
  if (pattern === 'border') field += `<rect x="1.5" y="1.5" width="27" height="17" fill="none" stroke="${c2}" stroke-width="3"/>`;
  if (pattern === 'cross') field += `<rect x="9" width="4" height="20" fill="${c2}" opacity=".7"/><rect y="8" width="30" height="4" fill="${c2}" opacity=".7"/>`;
  if (pattern === 'stripes') field += `<rect y="4" width="30" height="3" fill="${c2}" opacity=".7"/><rect y="13" width="30" height="3" fill="${c2}" opacity=".7"/>`;
  if (!em || em === 'none') return field;
  if (pattern === 'cross') return `${field}<g transform="translate(11 10)"><circle r="5.4" fill="${c2}"/>${flagEmblem(em, '#ffffff')}</g>`;
  return `${field}<g transform="translate(15 10)">${flagEmblem(em, c1 === '#efeff1' ? '#2b1d4f' : '#ffffff')}</g>`;
}
export function flagSVG(f, cls = '') { return `<svg class="${cls}" viewBox="0 0 30 20" aria-hidden="true">${flagInner(f)}</svg>`; }

// Postcard scenes the streamer can pick from
export const SCENES = [{ id: 'sunset', name: 'Sunset' }, { id: 'night', name: 'Night sail' }, { id: 'lagoon', name: 'Lagoon' }, { id: 'peak', name: 'Peak frame' }];
export function scene(style, port, ship) {
  const boat = `<g transform="translate(160 76) scale(2.2)">${shipArt(ship)}</g>`;
  const words = (ink) => `<text x="16" y="28" fill="${ink}" font-family="Inter,sans-serif" font-size="11" font-weight="800" letter-spacing="1.5">GREETINGS FROM</text>
    <text x="16" y="52" fill="${ink}" font-family="Inter,sans-serif" font-size="22" font-weight="800">${esc(port)}</text>`;
  const sea = (top, bottom, line) => `<rect y="74" width="320" height="38" fill="${bottom}"/><path d="M0 80 Q20 76 40 80 T80 80 T120 80 T160 80 T200 80 T240 80 T280 80 T320 80" stroke="${line}" stroke-width="2" fill="none"/>`;
  let bg;
  if (style === 'night') {
    let stars = '';
    for (let i = 0; i < 22; i++) stars += `<circle cx="${(i * 53) % 320}" cy="${8 + ((i * 29) % 60)}" r="${i % 3 ? 0.8 : 1.3}" fill="#fff" opacity="${i % 2 ? 0.6 : 0.9}"/>`;
    bg = `<rect width="320" height="112" fill="#141a3a"/>${stars}<circle cx="252" cy="34" r="13" fill="#f2f0ff"/><circle cx="258" cy="30" r="12" fill="#141a3a"/>${sea(0, '#0b0f24', ship.wake)}`;
  } else if (style === 'lagoon') {
    bg = `<rect width="320" height="112" fill="#7fd3e6"/><circle cx="262" cy="30" r="15" fill="#fff6c2"/><path d="M220 74 Q240 40 262 74Z" fill="#2f8f6b"/><path d="M262 42 l-10 -6 M262 42 l9 -7 M262 42 l1 -11" stroke="#2f8f6b" stroke-width="3" stroke-linecap="round"/>${sea(0, '#1f7f9a', '#d8f6ff')}`;
  } else if (style === 'peak') {
    bg = `<rect width="320" height="112" fill="#c6c2d3"/><rect x="0" y="0" width="320" height="112" fill="url(#hvpeak)"/><text x="304" y="104" text-anchor="end" fill="#4a4458" font-family="Inter,sans-serif" font-size="8" font-weight="800" letter-spacing="1">PEAK FRAME FROM THIS STREAM</text>`;
    return `<svg viewBox="0 0 320 112" aria-hidden="true"><defs><radialGradient id="hvpeak" cx=".7" cy=".4" r=".6"><stop offset="0" stop-color="${ship.sail}" stop-opacity=".55"/><stop offset="1" stop-color="${ship.sail}" stop-opacity="0"/></radialGradient></defs>${bg}<g transform="translate(270 90) scale(1.4)">${shipArt(ship)}</g>${words('#2a2238')}</svg>`;
  } else {
    bg = `<defs><linearGradient id="hvsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3aa8"/><stop offset="1" stop-color="#c9a7ff"/></linearGradient></defs><rect width="320" height="112" fill="url(#hvsky)"/><circle cx="250" cy="40" r="16" fill="#ffe7a8"/>${sea(0, '#2b1d4f', ship.wake)}`;
  }
  return `<svg viewBox="0 0 320 112" aria-hidden="true">${bg}${boat}${words(style === 'lagoon' ? '#0d3b4a' : '#fff')}</svg>`;
}
export function esc(t) { return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// ---------- Prototype bar: move between the modes and views ----------
const PAGES = [
  { id: 'voyage', name: 'Voyage', file: 'hype-voyage.html' },
  { id: 'versus', name: 'Versus', file: 'hype-voyage-versus.html' },
  { id: 'fleets', name: 'Fleets', file: 'hype-voyage-fleets.html' },
  { id: 'money', name: 'Money map', file: 'hype-voyage-money.html' },
];
export function href(id) { return session('hv.href.' + id) || PAGES.find((p) => p.id === id).file; }
// Open another page, optionally asking it to open a panel (passport, studio) on arrival
export function go(id, open) { if (open) session('hv.open', open); location.href = href(id); }
export function takeOpen() { const v = session('hv.open'); session('hv.open', null); return v; }
export function bar(page, extra = '') {
  session('hv.href.' + page, location.href.split('#')[0]);
  const css = document.createElement('style');
  css.textContent = `
    body.has-bar { box-sizing: border-box; padding-top: 44px; }
    .hvbar { position: fixed; top: 0; left: 0; right: 0; height: 44px; z-index: 90; display: flex; align-items: center; gap: 14px; padding: 0 12px; background: #0b0b0d; border-bottom: 1px solid #2f2f35; font: 600 12px Inter, -apple-system, sans-serif; color: #adadb8; overflow-x: auto; scrollbar-width: none; white-space: nowrap; }
    .hvbar::-webkit-scrollbar { display: none; }
    .hvbar .brand { color: #efeff1; font-weight: 800; letter-spacing: .02em; display: flex; align-items: center; gap: 6px; }
    .hvbar .grp { display: flex; gap: 2px; background: #18181b; border-radius: 7px; padding: 2px; flex: none; }
    .hvbar a, .hvbar button { color: #adadb8; text-decoration: none; padding: 5px 9px; border-radius: 5px; font: inherit; border: 0; background: none; cursor: pointer; }
    .hvbar a:hover, .hvbar button:hover { color: #efeff1; }
    .hvbar [aria-current="page"], .hvbar [aria-pressed="true"] { background: #2f2f35; color: #efeff1; }
    .hvbar a:focus-visible, .hvbar button:focus-visible { outline: 2px solid #bf94ff; outline-offset: 1px; }
    .hvbar .lbl { font-size: 10.5px; letter-spacing: .06em; color: #6e6e78; font-weight: 700; }
    .hv-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }`;
  document.head.appendChild(css);
  const nav = document.createElement('nav');
  nav.className = 'hvbar';
  nav.setAttribute('aria-label', 'Prototype');
  nav.innerHTML = `<span class="brand">Hype Voyage</span>
    <div class="grp">${PAGES.map((p) => `<a href="${esc(href(p.id))}" ${p.id === page ? 'aria-current="page"' : ''}>${p.name}</a>`).join('')}</div>${extra}`;
  document.body.prepend(nav);
  document.body.classList.add('has-bar');
  return nav;
}

applyMotion();
window.HV = {
  channel, saveChannel, resetChannel, derive, CHANNEL_COLORS, prefs, savePrefs, reduced, applyMotion,
  stamps, addStamp, season, saveSeason, say, horn, HORNS, EMOTES, emote, shipArt, sailEmblem, SAIL_EMBLEMS,
  flagInner, flagSVG, flagEmblem, SCENES, scene, esc, href, go, takeOpen, bar,
};
