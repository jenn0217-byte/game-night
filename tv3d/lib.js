/* Lavi Games: shared client (TV + phones). Connection, clock, painting, Lavi, sounds, voice. */
'use strict';
const L = window.L = {};
L.esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// xmas-p6 sticker icons: Jen's sticker art for each TV game (public/art/ic-<key>), emoji only when a game has none
L.STK = { tvadv: 'svg' /* adv-p1 */, tvisland: 'svg' /* isl-p1 */, tvdance: 'svg' /* dp-p1 */, tvlaser: 'svg' /* lc-p1 */, tvcup: 'svg' /* tvgames-p1 */, tvjenga: 'svg' /* tvgames-p1 */, tvop: 'svg' /* tvgames-p1 */, tvknock: 'svg' /* tvgames-p1 */, tvword: 'svg' /* tvgames-p1 */, tvgin: 'svg' /* tvgames-p1 */, tvice: 'svg' /* tvgames-p1 */, tvfish: 'svg' /* tvgames-p1 */, tvsimon: 'svg' /* tvgames-p1 */, tvdots: 'svg' /* tvgames-p1 */, tvhang: 'svg' /* tvgames-p1 */, tvmemory: 'svg' /* tvgames-p1 */, tvarcade: 'svg' /* arcparty-p1 */, tvtilt: 'svg' /* tilt-tv-p1 */, tvhockey: 'svg' /* hockey-tv-p1 */, tvqb: 'svg' /* qb-tv-p1 */, tvflick: 'svg' /* flick-tv-p1 */, tvcandy: 'svg' /* candy-tv-p1 */, tvsorry: 'svg' /* sorry-tv-p1 */, tvchutes: 'svg' /* chutes-tv-p1 */, tvbingo: 'svg' /* bingo-tv-p1 */, tvsea: 'svg' /* sea-tv-p1 */, tvpool: 'svg', tvpaint: 'svg', /* tvbar-p1 */ tvhoops: 'svg', tvpong: 'svg', /* tvsport-p1 */ tvws: 'svg', tvxw: 'svg', /* tvpuz-p1 */ tvc4: 'svg', tvttt: 'svg', tvuttt: 'svg', tvrps: 'svg', tvmanc: 'svg', /* tvduo-p1 */ tvdg: 'svg', /* tvdg-p1 */ tvwho: 'svg' /* tvwho-p1 */, tvbox: 'svg' /* timing-tvbox */, tvtennis: 'svg' /* timing-tvtennis */, tvderby: 'svg' /* timing-tvderby */, tvsnow: 'svg' /* snow-tv-p1 */, tvkart: 'svg' /* tvkart-p1 */, tvclue: 'svg' /* clue-p1 */, tvgolf: 'svg' /* swall-tvgolf */, tvarch: 'svg' /* swall-tvarch */, tvskee: 'svg' /* swall-tvskee */, tvdarts: 'svg' /* swall-tvdarts */, tvcorn: 'svg' /* swall-tvcorn */, tvbowl: 'svg' /* swall-tvbowl */, tvlife: 'svg' /* life-p1 */, tvrock: 'svg' /* tvrock-p1 */, tvdom: 'svg' /* dom-tv-p1 */, tanks: 'svg', bluff: 'webp', cats: 'webp', chimney: 'webp', codenames: 'webp', draw: 'webp', headsup: 'svg', jigsaw: 'webp', judges: 'webp', madlibs: 'webp', mystery: 'webp', ornament: 'webp', retrobowl: 'svg', retrosoccer: 'svg', sled: 'webp', snowman: 'webp', spooky: 'webp', trivia: 'webp' };
L.icon = g => g && L.STK[g.key] ? `<img class="gico" src="./art/ic-${g.key}.${L.STK[g.key]}" alt="" draggable="false">` : (g && g.icon) || '';
L.$ = (s, r) => (r || document).querySelector(s);
L.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
L.names = { p1: 'Jen', p2: 'Krystal' };
L.other = s => s === 'p1' ? 'p2' : 'p1';
L.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };

/* ---------- holiday look (same calendar as Lavi TV: Halloween all October, Christmas all December, others the 2 days before) ---------- */
L.holiday = (() => {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if (m === 10) return 'hal'; if (m === 12 && day <= 31) return 'xmas';
  const near = (mm, dd) => { const t = new Date(d.getFullYear(), mm - 1, dd); const diff = (t - new Date(d.getFullYear(), m - 1, day)) / 864e5; return diff >= 0 && diff <= 2 };
  if (near(2, 14)) return 'val'; if (near(1, 1)) return 'ny'; if (near(7, 4)) return 'jul'; if (near(3, 17)) return 'stp';
  return '';
})();
window.LAVI_HOL = ''; /* pod-p1 no automatic Santa hats on players (was: xmas in December); a hat a player picks in the maker still shows */

/* ---------- xmas-p3 player colours from the phone app's picker (chars.cols). Krystal (p2) defaults to pink, Jen (p1) to blue; same pick -> Krystal keeps it ---------- */
L.pcol = { p1: '#3E8EF7', p2: '#FF5FA8' };
(function () {
  const D = { p1: '#3E8EF7', p2: '#FF5FA8' }, TV = { '#FF2D87': '#FF5FA8', '#1F6BFF': '#3E8EF7', '#5D2C14': '#A0582E', '#1C1C22': '#5E5E6B', '#560891': '#9B4DE0' } /* xmas-p8 dark lift */, GC8 = ['#FF2D87', '#1F6BFF', '#5D2C14', '#1C1C22', '#FFE81A', '#138613', '#66F5FF', '#560891'] /* xmas-p8 colour-blind-safe set */, OK = GC8.concat(['#E5322B', '#F5821F', '#F7C51E', '#22A653', '#16B2C6', '#8E44C9']);
  const tint = h => { const n = parseInt(h.slice(1), 16), m = c => Math.round(c + (255 - c) * .8); return 'rgb(' + m(n >> 16) + ',' + m(n >> 8 & 255) + ',' + m(n & 255) + ')' };
  let last = '';
  L.applyCols = function (ch) {
    const c = Object.assign({}, (ch && ch.cols) || {}); for (const s of ['p1', 'p2']) { const v = ch && ch[s] ? ch[s].gcol : null; if (v != null && v !== '' && !c[s]) c[s] = (typeof v === 'number' || /^[0-7]$/.test(v)) ? GC8[+v] /* xmas-p8 num */ : ({ '#FF7A00': '#F5821F', '#F2B705': '#F7C51E', '#12A150': '#22A653', '#0FA3A3': '#16B2C6', '#7B3FE4': '#8E44C9' })[String(v).toUpperCase()] || v } /* xmas-p6 gcol; multi: the server's cols already follow game seats and Krystal-keeps rule, so they win */ /* xmas-p7 gcol num */ const ok = v => typeof v === 'string' && OK.includes(v.toUpperCase()) ? v.toUpperCase() : null;
    const k2 = ok(c.p2) || '#FF2D87'; let k1 = ok(c.p1) || '#1F6BFF'; if (k1 === k2) k1 = k2 === '#1F6BFF' ? '#FF2D87' : '#1F6BFF';
    const col = { p1: TV[k1] || k1, p2: TV[k2] || k2 }, st = document.documentElement.style;
    for (const s of ['p3', 'p4', 'p5', 'p6', 'p7', 'p8']) { const v = ok(c[s]); if (v && L.pcol[s] !== v) { L.pcol[s] = v; st.setProperty('--' + s, v); st.setProperty('--' + s + 'l', tint(v)) } } // multi-p1 guest colours
    const key = col.p1 + col.p2; if (key === last) return; last = key;
    for (const s of ['p1', 'p2']) { L.pcol[s] = col[s]; if (col[s] === D[s]) { st.removeProperty('--' + s); st.removeProperty('--' + s + 'l') } else { st.setProperty('--' + s, col[s]); st.setProperty('--' + s + 'l', tint(col[s])) } }
  };
})();
/* ---------- connection with automatic reconnect, server clock offset ---------- */
L.state = null; L.off = 0; L.seat = null; L.real = null; L.handlers = [];
L.solo = (() => { try { return window.top !== window && window.top.location.pathname === '/solo' } catch (_) { return false } })(); /* solo-p1 */
L.now = () => Date.now() + L.off;
L.connect = function (role, onState, onOther) {
  L.role = role; // lsk-p1
  let ws, tries = 0, pingT;
  const open = () => {
    clearTimeout(L.__rt); if (ws && ws.readyState < 2) { ws.onclose = null; ws.onmessage = null; try { ws.close() } catch (_) { } } /* onesock-p1 one live connection only */
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    L.ws = ws; const mine = ws;
    ws.onopen = () => {
      tries = 0; L.online = true; document.documentElement.classList.remove('offline');
      const sv = role === 'phone' ? JSON.parse(localStorage.getItem('lavi-seat') || 'null') : null;
      ws.send(JSON.stringify({ t: 'hello', role, seat: sv && sv.seat, token: sv && sv.token, same: 1, solo: L.solo ? 1 : 0 })); /* solo-p1 */ /* lagfix-p1 */
      // xmas-p4 watchdog: ping every 10 s; no pong within 6 s means the link is dead, so drop it and reconnect now
      const ping = () => { if (ws.readyState !== 1) return; const me = ws; me.send(JSON.stringify({ t: 'ping', c: Date.now() })); clearTimeout(L.__pw); L.__pw = setTimeout(() => { if (L.ws !== me || me.readyState !== 1) return; me.onclose = null; try { me.close() } catch (_) { } L.online = false; document.documentElement.classList.add('offline'); clearInterval(pingT); open() }, 6000) };
      L.__ping = ping; ping(); clearInterval(pingT); pingT = setInterval(ping, 10000);
    };
    ws.onmessage = e => {
      if (L.ws !== mine) return; /* onesock-p1 */
      const m = JSON.parse(e.data);
      if (m.t === 'fx') { L.fxIn(m); return } // lsk-p1
      if (m.t === 'apscr') { try { window.APSCR && APSCR(m) } catch (_) { } return } // arcscr-p1
      if (m.t === 'rx') { try { window.RX && RX.in && RX.in(m) } catch (_) { } return } // rx-p1 character reactions
      if (m.t === 'pong') { clearTimeout(L.__pw); const rtt = Date.now() - m.c; L.off = m.now + rtt / 2 - Date.now(); return }
      if (m.t === 'state' && m.same) { const o = L.state || {}; for (const k of m.same) m[k] = o[k]; delete m.same } // lagfix-p1 parts that did not change
      if (m.t === 'state') { if (!L.state) L.off = m.now - Date.now(); L.state = m; if (m.names) L.names = m.names; window.LAVI_NAMES = L.names; window.chars = m.chars || {}; window.CHREAL = (m.chars && m.chars.real) || null; L.applyCols(window.chars); if (role === 'phone') L.seat = m.me !== undefined && L.real ? m.me : L.real; onState(m); return } // multi-p1 L.seat = this phone's seat in the game (null = watching), L.real = who you are
      if (m.t === 'you') { L.real = m.seat; if (!m.seat) L.seat = null; else if (!(L.state && L.state.match)) L.seat = m.seat; if (m.seat && m.token) localStorage.setItem('lavi-seat', JSON.stringify({ seat: m.seat, token: m.token })); if (!m.seat && !m.token) { } onOther && onOther(m); if (L.state) onState(L.state); return }
      onOther && onOther(m);
    };
    ws.onclose = () => { if (L.ws !== mine) return; /* onesock-p1 */ L.online = false; document.documentElement.classList.add('offline'); clearInterval(pingT); clearTimeout(L.__rt); L.__rt = setTimeout(open, Math.min(4000, 400 * (++tries))) };
  };
  open();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ws) { if (ws.readyState > 1) open(); else L.__ping && L.__ping() } }); // xmas-p4 recheck on unlock
  addEventListener('online', () => { if (ws && ws.readyState > 1) open(); else L.__ping && L.__ping() });
};
L.send = m => { if (L.ws && L.ws.readyState === 1) L.ws.send(JSON.stringify(m)) };
L.g = (a, x) => L.send(Object.assign({ t: 'g', a }, x || {}));
L.live = (a, x) => L.send(Object.assign({ t: 'live', a }, x || {}));

/* ---------- painting: only replace HTML that changed, keep what you are typing ---------- */
L.paint = function (el, html) {
  if (!el) return false;
  if (el.__h === html) return false;
  /* tvfast-p1: TV menu, only the highlighted tile moved -> swap the top card, move the 'on' class, keep every tile */
  if (el.__h && el.id === 'stage') { try { const SP = '<div class="mstrip">', i0 = el.__h.indexOf(SP), i1 = html.indexOf(SP);
    if (i0 > 0 && i1 > 0) { const nz = x => x.replace(/class="(mt2[^"]*)"/g, (m, c) => 'class="' + c.split(/\s+/).filter(t => t && t !== 'on').join(' ') + '"'), sa = el.__h.slice(i0), sb = html.slice(i1);
      if (nz(sa) === nz(sb)) { const ons = x => { const r = []; let k = 0; x.replace(/class="mt2[^"]*"/g, m => { if (/ on(?=[ "])/.test(m)) r.push(k); k++; return m }); return [r, k] };
        const [ra, na] = ons(sa), [rb, nb] = ons(sb), els = el.querySelectorAll('.mstrip .mt2'), m2 = el.querySelector('.menu2'), hero = m2 && m2.firstElementChild, ha = el.__h.slice(0, i0), hb = html.slice(0, i1), P0 = '<div class="menu2">';
        if (na === nb && els.length === nb && hb.startsWith(P0) && hero && hero.classList.contains('hero')) {
          if (ha !== hb) hero.outerHTML = hb.slice(P0.length);
          ra.forEach(k => els[k].classList.remove('on')); rb.forEach(k => els[k].classList.add('on'));
          el.__h = html; L.__fastN = (L.__fastN || 0) + 1; return true } } } } catch (_) { } }
  const keep = {}; let focus = null, sel = null;
  L.$$('input[id],textarea[id]', el).forEach(i => { keep[i.id] = i.value; if (document.activeElement === i) { focus = i.id; try { sel = [i.selectionStart, i.selectionEnd] } catch (_) { } } });
  el.innerHTML = html; el.__h = html;
  for (const [id, v] of Object.entries(keep)) { const i = el.querySelector('#' + CSS.escape(id)); if (i && !i.hasAttribute('data-fresh')) i.value = v }
  if (focus) { const i = el.querySelector('#' + CSS.escape(focus)); if (i) { i.focus({ preventScroll: true }); try { sel && i.setSelectionRange(sel[0], sel[1]) } catch (_) { } } }
  return true;
};
// countdowns: any element with data-dl="<server ms deadline>" shows seconds left; data-bar shows a shrinking bar
let __dv = 1, __dc = 0, __DL = [], __BR = []; /* tvfast-p1: find countdowns again only when the page changed */
try { new MutationObserver(() => { __dv++ }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-dl', 'data-bar'] }) } catch (_) { __dv = NaN }
(function tick() {
  const n = L.now();
  if (__dc !== __dv) { __dc = __dv; __DL = L.$$('[data-dl]'); __BR = L.$$('[data-bar]') }
  __DL.forEach(e => { const left = Math.max(0, Math.ceil((+e.dataset.dl - n) / 1000)); if (e.__l !== left) { e.__l = left; e.textContent = left; e.classList.toggle('low', left <= 5); if (left <= 5 && left > 0 && e.dataset.tick && L.sfx) L.sfx('tick') } });
  __BR.forEach(e => { const [a, b] = e.dataset.bar.split(',').map(Number); const f = Math.max(0, Math.min(1, (b - n) / (b - a))); e.style.transform = `scaleX(${f})` });
  requestAnimationFrame(tick);
})();

/* ---------- characters ---------- */
L.head = (seat, mood) => { try { return window.CH ? CH.mini(seat, mood) : '' } catch (_) { return '' } };
L.full = (seat, mood) => { try { return window.CH ? CH.full(seat, mood) : '' } catch (_) { return '' } };
L.av = (seat, extra) => `<span class="av ${extra || ''}">${L.head(seat)}</span>`;

/* ---------- Lavi: our white cat, drawn here (plain white, no grey patches) ---------- */
L.laviSVG = function (mood, hat) {
  mood = mood || 'idle';
  const eyesOpen = `<g class="lv-eyes"><ellipse cx="78" cy="92" rx="11" ry="${mood === 'sad' ? 9 : 13}" fill="#7FC8A9"/><ellipse cx="122" cy="92" rx="11" ry="${mood === 'sad' ? 9 : 13}" fill="#7FC8A9"/><ellipse cx="79" cy="94" rx="4" ry="10" fill="#1d1d1f"/><ellipse cx="121" cy="94" rx="4" ry="10" fill="#1d1d1f"/><circle cx="82" cy="87" r="3.2" fill="#fff"/><circle cx="125" cy="87" r="3.2" fill="#fff"/></g>`;
  const eyesHappy = `<path d="M66 94 Q78 80 90 94" fill="none" stroke="#1d1d1f" stroke-width="5" stroke-linecap="round"/><path d="M110 94 Q122 80 134 94" fill="none" stroke="#1d1d1f" stroke-width="5" stroke-linecap="round"/>`;
  const eyesClosed = `<path d="M67 94 Q78 102 89 94" fill="none" stroke="#1d1d1f" stroke-width="4.5" stroke-linecap="round"/><path d="M111 94 Q122 102 133 94" fill="none" stroke="#1d1d1f" stroke-width="4.5" stroke-linecap="round"/>`;
  const eyesJudge = `<g><ellipse cx="78" cy="94" rx="11" ry="7" fill="#7FC8A9"/><ellipse cx="122" cy="94" rx="11" ry="7" fill="#7FC8A9"/><ellipse cx="79" cy="95" rx="3.5" ry="6" fill="#1d1d1f"/><ellipse cx="121" cy="95" rx="3.5" ry="6" fill="#1d1d1f"/><path d="M64 84 L92 89 M136 84 L108 89" stroke="#1d1d1f" stroke-width="4" stroke-linecap="round"/></g>`;
  const eyes = mood === 'happy' || mood === 'cheer' ? eyesHappy : mood === 'nap' ? eyesClosed : mood === 'judge' || mood === 'smug' ? eyesJudge : eyesOpen;
  const mouthO = mood === 'talk' || mood === 'cheer' || mood === 'shock';
  const mouth = mouthO ? `<path class="lv-mouth" d="M92 116 Q100 132 108 116 Z" fill="#E77A8F" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/>`
    : mood === 'sad' ? `<path d="M90 122 Q100 114 110 122" fill="none" stroke="#1d1d1f" stroke-width="3.5" stroke-linecap="round"/>`
      : `<path d="M88 114 Q94 121 100 114 Q106 121 112 114" fill="none" stroke="#1d1d1f" stroke-width="3.5" stroke-linecap="round"/>`;
  const hats = {
    hal: `<g transform="translate(100 34) rotate(-8)"><ellipse cx="0" cy="12" rx="52" ry="11" fill="#2b2140" stroke="#1d1d1f" stroke-width="3"/><path d="M-30 12 L6 -58 L30 12 Z" fill="#3a2b57" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/><rect x="-28" y="0" width="56" height="9" fill="#FF8A1F"/></g>`,
    xmas: `<g transform="translate(104 36) rotate(12)"><path d="M-40 10 Q-10 -60 34 -40 Q50 -30 46 -8 L40 10 Z" fill="#E0242F" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/><rect x="-46" y="4" width="92" height="16" rx="8" fill="#fff" stroke="#1d1d1f" stroke-width="3"/><circle cx="48" cy="-6" r="10" fill="#fff" stroke="#1d1d1f" stroke-width="3"/></g>`,
    val: `<g transform="translate(140 40)"><path d="M0 8 C-14 -6 -6 -20 0 -10 C6 -20 14 -6 0 8 Z" fill="#FF4F7B" stroke="#1d1d1f" stroke-width="2.5"/></g>`,
    crown: `<g transform="translate(100 30)"><path d="M-34 14 L-38 -18 L-18 0 L0 -26 L18 0 L38 -18 L34 14 Z" fill="#FFC83D" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-26" r="5" fill="#FF4F7B" stroke="#1d1d1f" stroke-width="2"/></g>`,
    judge: `<g transform="translate(100 40)"><path d="M-50 4 Q-54 -30 0 -36 Q54 -30 50 4 Q40 -8 30 4 Q20 -8 10 4 Q0 -8 -10 4 Q-20 -8 -30 4 Q-40 -8 -50 4 Z" fill="#F4F1EA" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/></g>`,
  };
  if (hat === 'auto' && L.state && L.state.key === 'tvadv') hat = ''; /* adv-p1 */ const h = hat === 'auto' && L.state && L.state.key === 'tvlaser' ? '' /* lc-p1 */ : hat === 'auto' ? (L.holiday === 'hal' || L.holiday === 'val' ? L.holiday : '') /* pod-p2 no Santa hat */ : hat;
  const body = mood === 'nap'
    ? `<ellipse cx="100" cy="182" rx="78" ry="34" fill="#fff" stroke="#1d1d1f" stroke-width="4"/><path d="M30 186 Q20 150 60 160" fill="none" stroke="#1d1d1f" stroke-width="4"/><path class="lv-tail" d="M170 190 Q205 180 186 150" fill="none" stroke="#1d1d1f" stroke-width="13" stroke-linecap="round"/><path class="lv-tail" d="M170 190 Q205 180 186 150" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/>`
    : `<path class="lv-tail" d="M150 196 Q200 196 192 140 Q188 118 172 120" fill="none" stroke="#1d1d1f" stroke-width="15" stroke-linecap="round"/><path class="lv-tail" d="M150 196 Q200 196 192 140 Q188 118 172 120" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
       <path d="M52 214 Q40 150 72 130 L128 130 Q160 150 148 214 Z" fill="#fff" stroke="#1d1d1f" stroke-width="4" stroke-linejoin="round"/>
       ${mood === 'cheer' ? `<path d="M60 150 Q40 120 44 96" fill="none" stroke="#1d1d1f" stroke-width="16" stroke-linecap="round"/><path d="M60 150 Q40 120 44 96" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M140 150 Q160 120 156 96" fill="none" stroke="#1d1d1f" stroke-width="16" stroke-linecap="round"/><path d="M140 150 Q160 120 156 96" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`
      : `<ellipse cx="80" cy="212" rx="14" ry="9" fill="#fff" stroke="#1d1d1f" stroke-width="4"/><ellipse cx="120" cy="212" rx="14" ry="9" fill="#fff" stroke="#1d1d1f" stroke-width="4"/>`}`;
  const headY = mood === 'nap' ? 64 : 0;
  return `<svg viewBox="0 -40 220 270" xmlns="http://www.w3.org/2000/svg" class="lavi lv-${mood}" aria-label="Lavi">
    ${body}
    <g class="lv-head" transform="translate(0 ${headY}) ${mood === 'nap' ? 'rotate(-10 100 100)' : ''}">
      <path d="M44 62 L52 10 L88 46 Z" fill="#fff" stroke="#1d1d1f" stroke-width="4" stroke-linejoin="round"/><path d="M54 52 L58 24 L78 46 Z" fill="#F7B6C2"/>
      <path d="M156 62 L148 10 L112 46 Z" fill="#fff" stroke="#1d1d1f" stroke-width="4" stroke-linejoin="round"/><path d="M146 52 L142 24 L122 46 Z" fill="#F7B6C2"/>
      <ellipse cx="100" cy="98" rx="62" ry="54" fill="#fff" stroke="#1d1d1f" stroke-width="4"/>
      ${mood === 'nap' ? eyesClosed : eyes}
      <path d="M95 106 L105 106 L100 112 Z" fill="#F08AA0" stroke="#1d1d1f" stroke-width="2" stroke-linejoin="round"/>
      ${mood === 'nap' ? `<path d="M93 118 Q100 122 107 118" fill="none" stroke="#1d1d1f" stroke-width="3" stroke-linecap="round"/>` : mouth}
      <g stroke="#1d1d1f" stroke-width="2.4" stroke-linecap="round"><path d="M40 104 L70 108"/><path d="M42 118 L70 114"/><path d="M160 104 L130 108"/><path d="M158 118 L130 114"/></g>
      <ellipse cx="62" cy="114" rx="9" ry="5" fill="#F7B6C2" opacity=".7"/><ellipse cx="138" cy="114" rx="9" ry="5" fill="#F7B6C2" opacity=".7"/>
      ${h && hats[h] ? hats[h] : ''}
    </g>
    ${mood === 'nap' ? `<g class="lv-z" font-family="system-ui" font-weight="900" fill="#fff" stroke="#1d1d1f" stroke-width="2"><text x="160" y="40" font-size="30">z</text><text x="182" y="14" font-size="22">z</text></g>` : ''}
  </svg>`;
};

/* ---------- sounds (synthesized, nothing to download) ---------- */
let AC = null; L.muted = localStorage.getItem('lavi-mute') === '1';
const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch (_) { } if (AC && AC.state === 'suspended') AC.resume(); return AC };
L.ac = ac;
document.addEventListener('pointerdown', () => ac(), { once: false, passive: true });
function tone(f, d, type, vol, t0, slide) {
  const a = ac(); if (!a || L.muted) return; const t = a.currentTime + (t0 || 0);
  const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
}
function noise(d, vol, t0, hp) { const a = ac(); if (!a || L.muted) return; const t = a.currentTime + (t0 || 0); const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++)ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length); const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800; const g = a.createGain(); g.gain.value = vol || .2; s.connect(f).connect(g).connect(a.destination); s.start(t) }
/* lsk-p1 every sound plays from the Lavi Sound Kit (lsk.js): one soft set across all games, TV and phones.
   On the TV a hit or score also goes to the server, which buzzes the phone of the player who made it. */
L.sfx = function (k, o) {
  o = o || {};
  if (window.LSK) { LSK.ac = ac; LSK.muted = () => L.muted; LSK.play(k, o) }
  try { if (L.role === 'tv' && window.LSK && L.state && L.state.screen === 'game') { const lv = LSK.lv[LSK.name(k)]; if (lv === 'medium' || lv === 'heavy' || lv === 'burst') L.fxOut(k, o.seat) } } catch (_) { }
};
L.fxOut = (k, seat) => { const n = performance.now(); if (n - (L.__fxT || 0) < 110) return; L.__fxT = n; L.send({ t: 'fx', k: LSK.name(k), seat: seat || null }) };
/* lsk-p1 phone: a buzz for a hit/score that happened on the TV (skipped if this phone just buzzed for it itself) */
L.fxIn = m => { try { const H = window.GN_HAP; if (!H || !window.LSK || window.GN_BUZZ === false) return; if (performance.now() - (H.lastAt || 0) < 450) return; const lv = LSK.lv[LSK.name(m.k)]; if (lv) H.play(lv) } catch (_) { } };

/* ---------- Lavi does not talk out loud (Jen, Dec 3: the voice sounded too AI). Her lines show in the speech bubble only.
   L.say keeps its shape so callers keep their pace: onEnd fires after a reading pause, onStart never fires. ---------- */
L.say = function (text, onStart, onEnd) { if (!text) return; try { speechSynthesis.cancel() } catch (_) { } if (onEnd) setTimeout(onEnd, 2500 + String(text).length * 45) };

/* ---------- confetti ---------- */
L.confetti = function (n) {
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d');
  const C = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF', '#B07CFF', '#fff'];
  const P = Array.from({ length: n || 160 }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6, s: 6 + Math.random() * 8, c: C[Math.random() * C.length | 0], w: Math.random() * .3 }));
  let t0 = performance.now();
  (function f(t) { x.clearRect(0, 0, W, H); for (const p of P) { p.x += p.vx; p.y += p.vy; p.r += p.w; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore() } if (t - t0 < 4500) requestAnimationFrame(f); else c.remove() })(t0);
};
L.buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms || 20) } catch (_) { } };

/* ---------- game registry (each game file adds TV and phone views) ---------- */
window.GV = {};
L.game = (key, v) => { GV[key] = v };

/* ---------- Lavi is the sprite sheet Jen made (public/art/lavi-*.webp), not the code-drawn cat. Same call, returns the picture. ---------- */
L.laviSVGold = L.laviSVG;
L.laviSVG = function (mood, hat) {
  mood = mood || 'idle';
  if (hat === 'auto' && L.state && L.state.key === 'tvadv') hat = ''; /* adv-p1 */ const h = hat === 'auto' && L.state && L.state.key === 'tvlaser' ? '' /* lc-p1 */ : hat === 'auto' ? (L.holiday === 'hal' ? L.holiday : '') /* pod-p2 no Santa hat */ : hat;
  const byMood = { idle: 'sit', happy: 'laugh', cheer: 'cheer', smug: 'smug', judge: 'smug', talk: 'talk', shock: 'shocked', shocked: 'shocked', sad: 'sad', nap: 'sleep', sleep: 'sleep', point: 'point', laugh: 'laugh' };
  const calm = mood === 'idle' || mood === 'happy' || mood === 'talk' || mood === 'judge';
  // Jen's second pose sheet (Nov 14): each game's host pose while Lavi is just sitting there
  const themed = mood === 'idle' && h !== 'judge' ? ({ mystery: 'detective', madlibs: 'read', draw: 'artist', codenames: 'spy', headsup: 'phone', trivia: 'think', bluff: 'card', jigsaw: 'peek' })[document.documentElement.dataset.theme] : null;
  const pose = themed || (h === 'judge' ? 'judge' : h === 'xmas' && calm ? 'santa' : h === 'hal' && calm ? 'witch' : byMood[mood] || 'sit');
  return `<img class="lavi lvp lv-${mood}" src="./art/lavi-${pose}.webp?v=3" alt="Lavi" draggable="false">`;
};
