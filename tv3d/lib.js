/* Made by tools/one-phone-screens.js from public/lib.js. Do not edit here. */
/* Lavi Games: shared client (TV + phones). Connection, clock, painting, Lavi, sounds, voice. */
'use strict';
const L = (window.L = {});
L.esc = x =>
  String(x == null ? '' : x).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
// the name of the player in this seat, ready for a page
L.playerName = (S, seat) => L.esc((S.names || {})[seat] || (seat === 'cpu' ? 'Computer' : seat));
L.playerColor = (S, seat) => {
  if (seat === 'cpu') return '#8C8C9E';
  return S.chars?.cols?.[seat] || L.pcol?.[seat] || '#4FA3FF';
};
L.isComputer = (S, seat) => seat === 'cpu' || !!S.seats?.[seat]?.bot;
// the same row of random numbers every time for the same seed, so a pattern or a crowd never changes
L.randomFrom = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
L.STK = {
  tvsnack: 'svg',
  tvparty: 'svg',
  tvadv: 'svg',
  tvisland: 'svg',
  tvdance: 'svg',
  tvlaser: 'svg',
  tvcup: 'svg',
  tvjenga: 'svg',
  tvop: 'svg',
  tvknock: 'svg',
  tvword: 'svg',
  tvgin: 'svg',
  tvice: 'svg',
  tvfish: 'svg',
  tvsimon: 'svg',
  tvdots: 'svg',
  tvhang: 'svg',
  tvmemory: 'svg',
  tvarcade: 'svg',
  tvtilt: 'svg',
  tvhockey: 'svg',
  tvqb: 'svg',
  tvflick: 'svg',
  tvcandy: 'svg',
  tvsorry: 'svg',
  tvisles: 'svg',
  tvchutes: 'svg',
  tvbingo: 'svg',
  tvsea: 'svg',
  tvpool: 'svg',
  tvpaint: 'svg',
  tvhoops: 'svg',
  tvpong: 'svg',
  tvws: 'svg',
  tvxw: 'svg',
  tvc4: 'svg',
  tvttt: 'svg',
  tvuttt: 'svg',
  tvrps: 'svg',
  tvmanc: 'svg',
  tvdg: 'svg',
  tvodd: 'svg',
  tvwho: 'svg',
  tvbox: 'svg' /* timing-tvbox */,
  tvtennis: 'svg' /* timing-tvtennis */,
  tvderby: 'svg' /* timing-tvderby */,
  tvsnow: 'svg',
  tvkart: 'svg',
  tvclue: 'svg',
  tvgolf: 'svg' /* swall-tvgolf */,
  tvarch: 'svg' /* swall-tvarch */,
  tvskee: 'svg' /* swall-tvskee */,
  tvdarts: 'svg' /* swall-tvdarts */,
  tvcorn: 'svg' /* swall-tvcorn */,
  tvbowl: 'svg' /* swall-tvbowl */,
  tvlife: 'svg',
  tvrock: 'svg',
  tvdom: 'svg',
  tanks: 'svg',
  bluff: 'webp',
  cats: 'webp',
  chimney: 'webp',
  codenames: 'webp',
  draw: 'webp',
  headsup: 'svg',
  jigsaw: 'webp',
  judges: 'webp',
  madlibs: 'webp',
  mystery: 'webp',
  ornament: 'webp',
  retrobowl: 'svg',
  retrosoccer: 'svg',
  sled: 'webp',
  snowman: 'webp',
  spooky: 'webp',
  trivia: 'webp',
};
L.icon = g =>
  g && L.STK[g.key]
    ? `<img class="gico" src="./art/ic-${g.key}.${L.STK[g.key]}" alt="" draggable="false">`
    : (g && g.icon) || '';
L.$ = (s, r) => (r || document).querySelector(s);
L.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
L.names = { p1: 'Player 1', p2: 'Player 2' };
L.other = s => (s === 'p1' ? 'p2' : 'p1');
/* who won: the winner's whole team in a team game, else just the winner ([] for ties and games against the computer) */
L.winTeam = S => {
  const p = S && S.pub,
    o = p && p.over,
    w = o && o.winner;
  if (!w || ['tie', 'coop-win', 'coop-lose'].includes(w)) return [];
  let t = null;
  try {
    const P = p.P || Object.keys(S.seats || {});
    if (Array.isArray(o.win)) t = o.win;
    else if (S.key === 'tvcup') t = Object.values(p.T || {}).find(a => a.includes(w));
    else if (S.key === 'retrosoccer') t = p.mode === 'vs' && p.side ? P.filter(s => p.side[s] === p.side[w]) : null;
    else if (S.key === 'tvtennis')
      t =
        !p.rot && p.slots
          ? ['A', 'B'].map(k => [p.slots[k + '0'].s, p.slots[k + '1'].s]).find(a => a.includes(w))
          : null;
    else if (S.key === 'tvcorn') {
      const d = p.mode === 'teams' && (p.sides || []).find(x => (x.members || []).includes(w));
      t = d ? d.members : null;
    } else if (S.key === 'tvdance') t = p.teams ? Object.values(p.teams).find(a => a.includes(w)) : null;
    else if (S.key === 'tvkart') t = p.mode === 'team' && p.team ? P.filter(s => p.team[s] === p.team[w]) : null;
    if (t) t = t.filter(s => P.includes(s));
  } catch (_) {
    t = null;
  }
  return t && t.includes(w) ? [w, ...t.filter(s => s !== w)] : [w];
};
L.andList = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
L.winNames = (S, ns) => L.andList(L.winTeam(S).map(s => (ns || S.names || {})[s] || ''));
L.shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* holiday look (same calendar as Lavi TV: Halloween all October, Christmas all December, others the 2 days before) */
L.holiday = (() => {
  const d = new Date(),
    m = d.getMonth() + 1,
    day = d.getDate();
  if (m === 10) return 'hal';
  if (m === 12 && day <= 31) return 'xmas';
  const near = (mm, dd) => {
    const t = new Date(d.getFullYear(), mm - 1, dd);
    const diff = (t - new Date(d.getFullYear(), m - 1, day)) / 864e5;
    return diff >= 0 && diff <= 2;
  };
  if (near(2, 14)) return 'val';
  if (near(1, 1)) return 'ny';
  if (near(7, 4)) return 'jul';
  if (near(3, 17)) return 'stp';
  return '';
})();
/* what the family calls the person who starts the games */
L.hostName = () => {
  const N = (L.state && (L.state.allNames || L.state.names)) || {};
  return N.p1 && !/^Player 1$/.test(N.p1) ? N.p1 : 'The host';
};
/* on a start page: the Start button, or who starts the game when this phone can't (see hostStarts on the server) */
L.startButton = (S, button) => {
  const P = S.pub.P || Object.keys(S.match || {}),
    host = P.find(s => ((S.seats || {})[s] || {}).real === 'p1');
  return L.seat === P[0] || !host || host === L.seat || !S.seats[host].on
    ? button
    : `<p class="starts">${L.esc(L.hostName())} starts the game.</p>`;
};
window.holidayNow = ''; // no automatic Santa hats on players (was: xmas in December); a hat a player picks in the maker still shows

/* one of n, chosen by a game's id: every screen picks the same one */
L.pickById = (id, n) => {
  let h = 2166136261;
  for (const c of String(id)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519) >>> 0;
  h ^= h >>> 13;
  return (h >>> 0) % n;
};
/* player colours from the phone app's picker (chars.cols). */
L.pcol = { p1: '#3E8EF7', p2: '#FF5FA8' };
(function () {
  const D = { p1: '#3E8EF7', p2: '#FF5FA8' },
    TV = {
      '#FF2D87': '#FF5FA8',
      '#1F6BFF': '#3E8EF7',
      '#5D2C14': '#A0582E',
      '#1C1C22': '#5E5E6B',
      '#560891': '#9B4DE0',
    } /* dark lift */,
    GC8 = [
      '#FF2D87',
      '#1F6BFF',
      '#5D2C14',
      '#1C1C22',
      '#FFE81A',
      '#138613',
      '#66F5FF',
      '#560891',
    ] /* colour-blind-safe set */,
    OK = GC8.concat(['#E5322B', '#F5821F', '#F7C51E', '#22A653', '#16B2C6', '#8E44C9']);
  const tint = h => {
    const n = parseInt(h.slice(1), 16),
      m = c => Math.round(c + (255 - c) * 0.8);
    return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')';
  };
  let last = '';
  L.applyCols = function (ch) {
    const c = Object.assign({}, (ch && ch.cols) || {});
    for (const s of ['p1', 'p2']) {
      const v = ch && ch[s] ? ch[s].gcol : null;
      if (v != null && v !== '' && !c[s])
        c[s] =
          typeof v === 'number' || /^[0-7]$/.test(v)
            ? GC8[+v] // num
            : {
                '#FF7A00': '#F5821F',
                '#F2B705': '#F7C51E',
                '#12A150': '#22A653',
                '#0FA3A3': '#16B2C6',
                '#7B3FE4': '#8E44C9',
              }[String(v).toUpperCase()] || v;
    }
    /* gcol */ /* gcol num */ const ok = v =>
      typeof v === 'string' && OK.includes(v.toUpperCase()) ? v.toUpperCase() : null;
    const k2 = ok(c.p2) || '#FF2D87';
    let k1 = ok(c.p1) || '#1F6BFF';
    if (k1 === k2) k1 = k2 === '#1F6BFF' ? '#FF2D87' : '#1F6BFF';
    const col = { p1: TV[k1] || k1, p2: TV[k2] || k2 },
      st = document.documentElement.style;
    for (const s of ['p3', 'p4', 'p5', 'p6', 'p7', 'p8']) {
      const v = ok(c[s]);
      if (v && L.pcol[s] !== v) {
        L.pcol[s] = v;
        st.setProperty('--' + s, v);
        st.setProperty('--' + s + 'l', tint(v));
      }
    } // guest colours
    const key = col.p1 + col.p2;
    if (key === last) return;
    last = key;
    for (const s of ['p1', 'p2']) {
      L.pcol[s] = col[s];
      if (col[s] === D[s]) {
        st.removeProperty('--' + s);
        st.removeProperty('--' + s + 'l');
      } else {
        st.setProperty('--' + s, col[s]);
        st.setProperty('--' + s + 'l', tint(col[s]));
      }
    }
  };
})();
/* connection with automatic reconnect, server clock offset */
L.state = null;
L.off = 0;
L.seat = null;
L.real = null;
L.handlers = [];
L.solo = (() => {
  try {
    return window.top !== window && window.top.location.pathname === '/solo';
  } catch (_) {
    return false;
  }
})();
/* steady clock: the quickest replies are the honest ones, and a correction glides in instead of making moving pieces jump */
L.clockSamples = [];
L.readClock = (o, rtt) => {
  const C = L.clockSamples;
  if (C.length && Math.abs(o - C[C.length - 1].o) > 1500) C.length = 0;
  C.push({ o, rtt });
  if (C.length > 12) C.shift();
  const b = C.slice()
    .sort((a, c) => a.rtt - c.rtt)
    .slice(0, C.length < 4 ? 1 : 3);
  return b.reduce((a, x) => a + x.o, 0) / b.length;
};
L.now = () => {
  const t = Date.now(),
    o = L.off || 0;
  if (L.steadyOffset == null || Math.abs(o - L.steadyOffset) > 400 || t < L.steadyAt) L.steadyOffset = o;
  else {
    const m = Math.min(500, t - L.steadyAt) * 0.03;
    L.steadyOffset += Math.max(-m, Math.min(m, o - L.steadyOffset));
  }
  L.steadyAt = t;
  return t + L.steadyOffset;
};
L.connect = function (role, onState, onOther) {
  L.role = role;
  let ws,
    tries = 0,
    pingT;
  const open = () => {
    clearTimeout(L.reconnectTimer);
    if (ws && ws.readyState < 2) {
      ws.onclose = null;
      ws.onmessage = null;
      attempt(() => ws.close());
    } // one live connection only
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    L.ws = ws;
    const mine = ws;
    ws.onopen = () => {
      tries = 0;
      L.online = true;
      document.documentElement.classList.remove('offline');
      const sv = role === 'phone' || L.solo ? JSON.parse(Saved.get('lavi-seat') || 'null') : null; // the picture inside a phone's page shows that phone's seat
      ws.send(
        JSON.stringify({
          t: 'hello',
          role,
          seat: sv && sv.seat,
          token: sv && sv.token,
          same: 1,
          solo: L.solo ? 1 : 0,
          screen: role === 'tv' ? Saved.get('lavi-screen') : undefined,
          sid: role === 'phone' && !L.solo ? Saved.get('lavi-sess') : null,
        }),
      );
      // watchdog: ping every 10 s; no pong within 6 s means the link is dead, so drop it and reconnect now
      const ping = () => {
        if (ws.readyState !== 1) return;
        const me = ws;
        me.send(JSON.stringify({ t: 'ping', c: Date.now() }));
        clearTimeout(L.pongTimer);
        L.pongTimer = setTimeout(() => {
          if (L.ws !== me || me.readyState !== 1) return;
          me.onclose = null;
          attempt(() => me.close());
          L.online = false;
          document.documentElement.classList.add('offline');
          clearInterval(pingT);
          open();
        }, 6000);
      };
      L.pingServer = ping;
      ping();
      clearInterval(pingT);
      pingT = setInterval(ping, 10000);
    };
    ws.onmessage = e => {
      if (L.ws !== mine) return;
      const m = JSON.parse(
        typeof e.data === 'string' && e.data.includes('Bot ')
          ? e.data.replace(/\bBot (?=(Mochi|Pickles|Waffles|Noodle|Biscuit|Pepper|Ziggy|Pip|Sunny|Tango)\b)/g, '')
          : e.data,
      );
      if (m.t === 'turnsoon') {
        L.turnSoon(m.left);
        return;
      }
      if (m.t === 'fx') {
        L.fxIn(m);
        return;
      }
      if (m.t === 'apscr') {
        attempt(() => window.arcadePartyScreen?.(m));
        return;
      }
      if (m.t === 'rx') {
        attempt(() => window.CrowdMoments?.in?.(m));
        return;
      } // character reactions
      if (m.t === 'pong') {
        clearTimeout(L.pongTimer);
        const rtt = Date.now() - m.c,
          o = m.now + rtt / 2 - Date.now();
        L.off = L.readClock(o, rtt);
        return;
      }
      if (m.t === 'pass') {
        L.pass = m.pass;
        return;
      }
      if (m.t === 'wait') {
        L.waiting = true;
        L.waitAt = Date.now();
        if (m.code || L.solo) window.ScreenCode?.show(m.code);
        return;
      } // the host has not allowed this screen yet
      if (m.t === 'allowed') {
        Saved.set('lavi-screen', m.key);
        ws.close();
        return;
      }
      if (m.t === 'state') {
        L.waiting = false;
        window.ScreenCode?.hide();
      }
      if (m.t === 'state' && m.same) {
        const o = L.state || {};
        for (const k of m.same) m[k] = o[k];
        delete m.same;
      } // parts that did not change
      if (m.t === 'state') {
        if (!L.state) {
          L.off = m.now - Date.now();
          L.steadyOffset = null;
        }
        L.state = m;

        if (m.key === 'tvcorn' && m.pub && m.pub.target && m.rules && m.rules.steps)
          m.rules.steps = m.rules.steps.map(x => String(x).replace(/First to \d+/, 'First to ' + m.pub.target));
        if (m.pub && m.pub.over && Array.isArray(m.pub.over.highlights))
          m.pub.over.highlights.forEach(h => {
            if (h && h.t === 'Roast of the night' && /\.\.\.$/.test(h.v)) {
              const v = h.v.slice(0, -3),
                k = v.match(/^.*[.!?]["\u201d]?(?=\s)/);
              h.v = k && k[0].length > 24 ? k[0] : v.replace(/\s+\S*$/, '') + '...';
            }
          });
        if (m.pub && m.pub.over) {
          const c = v => String(v).replace(/\$(\d{4,})(?![\d,])/g, (x, n) => '$' + Number(n).toLocaleString('en-US')),
            o = m.pub.over;
          if (o.summary) o.summary = L.past(c(o.summary));
          (Array.isArray(o.highlights) ? o.highlights : []).forEach(h => {
            if (h && typeof h.v === 'string') h.v = c(h.v);
          });
        }
        if (m.names) L.names = m.names;
        window.seatNames = L.names;
        window.chars = m.chars || {};
        window.realCharacters = (m.chars && m.chars.real) || null;
        L.applyCols(window.chars);
        if (role === 'phone') L.seat = m.me !== undefined && L.real ? m.me : L.real;
        onState(m);
        return;
      } // L.seat = this phone's seat in the game (null = watching), L.real = who you are
      if (m.t === 'you') {
        L.real = m.seat;
        if (!m.seat) L.seat = null;
        else if (!(L.state && L.state.match)) L.seat = m.seat;
        if (m.seat && m.token) Saved.set('lavi-seat', JSON.stringify({ seat: m.seat, token: m.token }));
        if (!m.seat && !m.token) {
        }
        onOther && onOther(m);
        if (L.state) onState(L.state);
        return;
      }
      onOther && onOther(m);
    };
    ws.onclose = () => {
      if (L.ws !== mine) return;
      L.online = false;
      document.documentElement.classList.add('offline');
      clearInterval(pingT);
      clearTimeout(L.reconnectTimer);
      L.reconnectTimer = setTimeout(open, Math.min(4000, 400 * ++tries));
    };
  };
  open();
  if (role === 'tv')
    setInterval(() => {
      if (!L.waiting || !ws || ws.readyState !== 1) return;
      if (L.solo || Date.now() - L.waitAt > 9 * 60e3) {
        L.waitAt = Date.now();
        L.waiting = false;
        ws.close();
      }
    }, 1000); // a phone's own picture waits for that phone to sit down; a big screen gets a new code before the old one ends
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && ws) {
      if (ws.readyState > 1) open();
      else L.pingServer?.();
    }
  }); // recheck on unlock
  addEventListener('online', () => {
    if (ws && ws.readyState > 1) open();
    else L.pingServer?.();
  });
};
L.send = m => {
  if (L.ws && L.ws.readyState === 1) L.ws.send(JSON.stringify(m));
};
L.g = (a, x) => L.send(Object.assign({ t: 'g', a }, x || {}));
L.live = (a, x) => L.send(Object.assign({ t: 'live', a }, x || {}));

// draws a page only when it is another one; what has moved on it since then stays (key: what counts as "the same")
L.paintOnce = (el, html, key = html) => {
  if (el.drawnPage === key && el.firstChild) return false;
  el.drawnPage = key;
  return L.paint(el, html);
};
// faces get new ids and a new color note on every draw: that alone is no reason to draw again
L.withoutIds = html => html.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_');
// one part of a page, only when its content changed
L.fill = (el, part, html) => {
  const box = el.querySelector(part);
  if (!box || box.drawnHtml === html) return;
  box.drawnHtml = html;
  box.innerHTML = html;
};
/* painting: only replace HTML that changed, keep what you are typing */
/* only the width of a timer strip changed: move the strip, leave the rest of the page alone */
const STRIP = / style="width:([\d.]+%)"/g;
function moveStrips(el, html) {
  if (!el.drawnHtml || Math.abs(el.drawnHtml.length - html.length) > 12 || !el.firstChild) return false;
  if (el.drawnHtml.replace(STRIP, ' style=""') !== html.replace(STRIP, ' style=""')) return false;
  const widths = [...html.matchAll(STRIP)].map(m => m[1]),
    strips = [...el.querySelectorAll('[style^="width:"]')].filter(e =>
      /^width: ?[\d.]+%;?$/.test(e.getAttribute('style')),
    );
  if (strips.length !== widths.length) return false;
  strips.forEach((e, i) => {
    if (e.style.width !== widths[i]) e.style.width = widths[i];
  });
  el.drawnHtml = html;
  return true;
}

/* painting: only replace HTML that changed, keep what you are typing */
L.paint = function (el, html) {
  if (!el) return false;
  if (el.drawnHtml === html) return false;
  if (moveStrips(el, html)) return false;
  /* TV menu, only the highlighted tile moved -> swap the top card, move the 'on' class, keep every tile */
  if (el.drawnHtml && el.id === 'stage') {
    try {
      const SP = '<div class="mstrip">',
        i0 = el.drawnHtml.indexOf(SP),
        i1 = html.indexOf(SP);
      if (i0 > 0 && i1 > 0) {
        const nz = x =>
            x.replace(
              /class="(mt2[^"]*)"/g,
              (m, c) =>
                'class="' +
                c
                  .split(/\s+/)
                  .filter(t => t && t !== 'on')
                  .join(' ') +
                '"',
            ),
          sa = el.drawnHtml.slice(i0),
          sb = html.slice(i1);
        if (nz(sa) === nz(sb)) {
          const ons = x => {
            const r = [];
            let k = 0;
            x.replace(/class="mt2[^"]*"/g, m => {
              if (/ on(?=[ "])/.test(m)) r.push(k);
              k++;
              return m;
            });
            return [r, k];
          };
          const [ra, na] = ons(sa),
            [rb, nb] = ons(sb),
            els = el.querySelectorAll('.mstrip .mt2'),
            m2 = el.querySelector('.menu2'),
            hero = m2 && m2.firstElementChild,
            ha = el.drawnHtml.slice(0, i0),
            hb = html.slice(0, i1),
            P0 = '<div class="menu2">';
          if (na === nb && els.length === nb && hb.startsWith(P0) && hero && hero.classList.contains('hero')) {
            if (ha !== hb) hero.outerHTML = hb.slice(P0.length);
            ra.forEach(k => els[k].classList.remove('on'));
            rb.forEach(k => els[k].classList.add('on'));
            el.drawnHtml = html;
            L.fastFrames = (L.fastFrames || 0) + 1;
            return true;
          }
        }
      }
    } catch (error) {
      report(error);
    }
  }
  const keep = {};
  let focus = null,
    sel = null;
  L.$$('input[id],textarea[id]', el).forEach(i => {
    keep[i.id] = i.value;
    if (document.activeElement === i) {
      focus = i.id;
      sel = [i.selectionStart, i.selectionEnd];
    }
  });
  el.innerHTML = html;
  el.drawnHtml = html;
  for (const [id, v] of Object.entries(keep)) {
    const i = el.querySelector('#' + CSS.escape(id));
    if (i && !i.hasAttribute('data-fresh')) i.value = v;
  }
  if (focus) {
    const i = el.querySelector('#' + CSS.escape(focus));
    if (i) {
      i.focus({ preventScroll: true });
      attempt(() => sel && i.setSelectionRange(sel[0], sel[1]));
    }
  }
  return true;
};
// countdowns: any element with data-dl="<server ms deadline>" shows seconds left; data-bar shows a shrinking bar
let pageChanges = 1,
  pageChangesSeen = 0,
  countdownsShown = [],
  timeBars = []; // find countdowns again only when the page changed
try {
  new MutationObserver(() => {
    pageChanges++;
  }).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-dl', 'data-bar'],
  });
} catch (_) {
  pageChanges = NaN;
}
(function tick() {
  const n = L.now();
  if (pageChangesSeen !== pageChanges) {
    pageChangesSeen = pageChanges;
    countdownsShown = L.$$('[data-dl]');
    timeBars = L.$$('[data-bar]');
  }
  countdownsShown.forEach(e => {
    const left = Math.max(0, Math.ceil((+e.dataset.dl - n) / 1000));
    if (e.secondsShown !== left) {
      e.secondsShown = left;
      e.textContent = left;
      e.classList.toggle('low', left <= 5);
      if (left <= 5 && left > 0 && e.dataset.tick && L.sfx) L.sfx('tick');
    }
  });
  timeBars.forEach(e => {
    const [a, b] = e.dataset.bar.split(',').map(Number);
    const f = Math.max(0, Math.min(1, (b - n) / (b - a)));
    e.style.transform = `scaleX(${f})`;
  });
  requestAnimationFrame(tick);
})();

/* characters */
L.head = (seat, mood) => {
  try {
    return window.CH ? CH.mini(seat, mood) : '';
  } catch (_) {
    return '';
  }
};
L.full = (seat, mood) => {
  try {
    return window.CH ? CH.full(seat, mood) : '';
  } catch (_) {
    return '';
  }
};
L.av = (seat, extra) => `<span class="av ${extra || ''}">${L.head(seat)}</span>`;

/* Lavi: our white cat, drawn here */
L.laviSVG = function (mood, hat) {
  mood = mood || 'idle';
  const eyesOpen = `<g class="lv-eyes"><ellipse cx="78" cy="92" rx="11" ry="${mood === 'sad' ? 9 : 13}" fill="#7FC8A9"/><ellipse cx="122" cy="92" rx="11" ry="${mood === 'sad' ? 9 : 13}" fill="#7FC8A9"/><ellipse cx="79" cy="94" rx="4" ry="10" fill="#1d1d1f"/><ellipse cx="121" cy="94" rx="4" ry="10" fill="#1d1d1f"/><circle cx="82" cy="87" r="3.2" fill="#fff"/><circle cx="125" cy="87" r="3.2" fill="#fff"/></g>`;
  const eyesHappy = `<path d="M66 94 Q78 80 90 94" fill="none" stroke="#1d1d1f" stroke-width="5" stroke-linecap="round"/><path d="M110 94 Q122 80 134 94" fill="none" stroke="#1d1d1f" stroke-width="5" stroke-linecap="round"/>`;
  const eyesClosed = `<path d="M67 94 Q78 102 89 94" fill="none" stroke="#1d1d1f" stroke-width="4.5" stroke-linecap="round"/><path d="M111 94 Q122 102 133 94" fill="none" stroke="#1d1d1f" stroke-width="4.5" stroke-linecap="round"/>`;
  const eyesJudge = `<g><ellipse cx="78" cy="94" rx="11" ry="7" fill="#7FC8A9"/><ellipse cx="122" cy="94" rx="11" ry="7" fill="#7FC8A9"/><ellipse cx="79" cy="95" rx="3.5" ry="6" fill="#1d1d1f"/><ellipse cx="121" cy="95" rx="3.5" ry="6" fill="#1d1d1f"/><path d="M64 84 L92 89 M136 84 L108 89" stroke="#1d1d1f" stroke-width="4" stroke-linecap="round"/></g>`;
  const eyes =
    mood === 'happy' || mood === 'cheer'
      ? eyesHappy
      : mood === 'nap'
        ? eyesClosed
        : mood === 'judge' || mood === 'smug'
          ? eyesJudge
          : eyesOpen;
  const mouthO = mood === 'talk' || mood === 'cheer' || mood === 'shock';
  const mouth = mouthO
    ? `<path class="lv-mouth" d="M92 116 Q100 132 108 116 Z" fill="#E77A8F" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/>`
    : mood === 'sad'
      ? `<path d="M90 122 Q100 114 110 122" fill="none" stroke="#1d1d1f" stroke-width="3.5" stroke-linecap="round"/>`
      : `<path d="M88 114 Q94 121 100 114 Q106 121 112 114" fill="none" stroke="#1d1d1f" stroke-width="3.5" stroke-linecap="round"/>`;
  const hats = {
    hal: `<g transform="translate(100 34) rotate(-8)"><ellipse cx="0" cy="12" rx="52" ry="11" fill="#2b2140" stroke="#1d1d1f" stroke-width="3"/><path d="M-30 12 L6 -58 L30 12 Z" fill="#3a2b57" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/><rect x="-28" y="0" width="56" height="9" fill="#FF8A1F"/></g>`,
    xmas: `<g transform="translate(104 36) rotate(12)"><path d="M-40 10 Q-10 -60 34 -40 Q50 -30 46 -8 L40 10 Z" fill="#E0242F" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/><rect x="-46" y="4" width="92" height="16" rx="8" fill="#fff" stroke="#1d1d1f" stroke-width="3"/><circle cx="48" cy="-6" r="10" fill="#fff" stroke="#1d1d1f" stroke-width="3"/></g>`,
    val: `<g transform="translate(140 40)"><path d="M0 8 C-14 -6 -6 -20 0 -10 C6 -20 14 -6 0 8 Z" fill="#FF4F7B" stroke="#1d1d1f" stroke-width="2.5"/></g>`,
    crown: `<g transform="translate(100 30)"><path d="M-34 14 L-38 -18 L-18 0 L0 -26 L18 0 L38 -18 L34 14 Z" fill="#FFC83D" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-26" r="5" fill="#FF4F7B" stroke="#1d1d1f" stroke-width="2"/></g>`,
    judge: `<g transform="translate(100 40)"><path d="M-50 4 Q-54 -30 0 -36 Q54 -30 50 4 Q40 -8 30 4 Q20 -8 10 4 Q0 -8 -10 4 Q-20 -8 -30 4 Q-40 -8 -50 4 Z" fill="#F4F1EA" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/></g>`,
  };
  if (hat === 'auto' && L.state && L.state.key === 'tvadv') hat = '';
  const h =
    hat === 'auto' && L.state && L.state.key === 'tvlaser'
      ? ''
      : hat === 'auto'
        ? L.holiday === 'hal' || L.holiday === 'val'
          ? L.holiday
          : '' // no Santa hat
        : hat;
  const body =
    mood === 'nap'
      ? `<ellipse cx="100" cy="182" rx="78" ry="34" fill="#fff" stroke="#1d1d1f" stroke-width="4"/><path d="M30 186 Q20 150 60 160" fill="none" stroke="#1d1d1f" stroke-width="4"/><path class="lv-tail" d="M170 190 Q205 180 186 150" fill="none" stroke="#1d1d1f" stroke-width="13" stroke-linecap="round"/><path class="lv-tail" d="M170 190 Q205 180 186 150" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/>`
      : `<path class="lv-tail" d="M150 196 Q200 196 192 140 Q188 118 172 120" fill="none" stroke="#1d1d1f" stroke-width="15" stroke-linecap="round"/><path class="lv-tail" d="M150 196 Q200 196 192 140 Q188 118 172 120" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
       <path d="M52 214 Q40 150 72 130 L128 130 Q160 150 148 214 Z" fill="#fff" stroke="#1d1d1f" stroke-width="4" stroke-linejoin="round"/>
       ${
         mood === 'cheer'
           ? `<path d="M60 150 Q40 120 44 96" fill="none" stroke="#1d1d1f" stroke-width="16" stroke-linecap="round"/><path d="M60 150 Q40 120 44 96" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M140 150 Q160 120 156 96" fill="none" stroke="#1d1d1f" stroke-width="16" stroke-linecap="round"/><path d="M140 150 Q160 120 156 96" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`
           : `<ellipse cx="80" cy="212" rx="14" ry="9" fill="#fff" stroke="#1d1d1f" stroke-width="4"/><ellipse cx="120" cy="212" rx="14" ry="9" fill="#fff" stroke="#1d1d1f" stroke-width="4"/>`
       }`;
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

/* sounds (synthesized, nothing to download) */
let AC = null;
L.muted = Saved.get('lavi-mute') === '1';
const ac = () => {
  // one for the whole page: an iPhone allows only a few, and each has to be woken by a tap
  if (!AC)
    attempt(() => (AC = window.soundContext ||= new (window.AudioContext || window.webkitAudioContext)()));
  // 'suspended' before the first tap, 'interrupted' after a call or a locked iPhone
  if (AC && AC.state !== 'running') AC.resume().catch(() => {});
  return AC;
};
L.ac = ac;
// an iPhone lets sound start when the finger lifts, not when it lands
for (const moment of ['pointerdown', 'touchend', 'click', 'visibilitychange'])
  document.addEventListener(moment, () => document.hidden || ac(), { capture: true, passive: true });
function tone(f, d, type, vol, t0, slide) {
  const a = ac();
  if (!a || L.muted) return;
  const t = a.currentTime + (t0 || 0);
  const o = a.createOscillator(),
    g = a.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}
function noise(d, vol, t0, hp) {
  const a = ac();
  if (!a || L.muted) return;
  const t = a.currentTime + (t0 || 0);
  const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate),
    ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const s = a.createBufferSource();
  s.buffer = b;
  const f = a.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = hp || 800;
  const g = a.createGain();
  g.gain.value = vol || 0.2;
  s.connect(f).connect(g).connect(a.destination);
  s.start(t);
}
/*
 * Every sound plays from the Lavi Sound Kit (ui/sound-kit.js): one soft set across all games and screens.
 * On its way out a sound passes these steps, each filled in by the file that owns it. A step gets the name and
 * returns the name to play, or null for none: winTune (ui/win-sound.js), startChime (ui/buttons.js), buzz (haptics.js).
 * On the big screen a hit or score also goes to the server, which buzzes the phone of the player who made it.
 */
L.soundSteps = { winTune: null, startChime: null, buzz: null };
SoundKit.ac = ac;
SoundKit.muted = () => L.muted;
L.sfx = function (name, options = {}) {
  try {
    for (const step of Object.values(L.soundSteps)) {
      if (step) name = step(name);
      if (!name) return;
    }
    SoundKit.play(name, options);
    if (L.role !== 'tv' || L.state?.screen !== 'game') return;
    if (['medium', 'heavy', 'burst'].includes(SoundKit.lv[SoundKit.name(name)])) L.fxOut(name, options.seat);
  } catch (error) {
    report(error);
  }
};
L.fxOut = (k, seat) => {
  const n = performance.now();
  if (n - (L.lastSparkAt || 0) < 110) return;
  L.lastSparkAt = n;
  L.send({ t: 'fx', k: SoundKit.name(k), seat: seat || null });
};
/* phone: a buzz for a hit/score that happened on the TV (skipped if this phone just buzzed for it itself) */
L.fxIn = m => {
  try {
    const H = window.PhoneBuzz;
    if (!H || !window.SoundKit || window.buzzOn === false) return;
    if (performance.now() - (H.lastAt || 0) < 450) return;
    const lv = SoundKit.lv[SoundKit.name(m.k)];
    if (lv) H.play(lv);
  } catch (error) {
    report(error);
  }
};

/*
 * Lavi does not talk out loud. Her lines show in the speech bubble only. L.say keeps its shape so
 * callers keep their pace: onEnd fires after a reading pause, onStart never fires.
 */
L.say = function (text, onStart, onEnd) {
  if (!text) return;
  attempt(() => speechSynthesis.cancel());
  if (onEnd) setTimeout(onEnd, 2500 + String(text).length * 45);
};

/* confetti */
L.confetti = function (n) {
  const c = document.createElement('canvas');
  c.className = 'confetti';
  document.body.appendChild(c);
  const W = (c.width = innerWidth),
    H = (c.height = innerHeight),
    x = c.getContext('2d');
  const C = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF', '#B07CFF', '#fff'];
  const P = Array.from({ length: n || 160 }, () => ({
    x: Math.random() * W,
    y: -20 - Math.random() * H * 0.5,
    vx: (Math.random() - 0.5) * 4,
    vy: 2 + Math.random() * 4,
    r: Math.random() * 6,
    s: 6 + Math.random() * 8,
    c: C[(Math.random() * C.length) | 0],
    w: Math.random() * 0.3,
  }));
  let t0 = performance.now();
  (function f(t) {
    x.clearRect(0, 0, W, H);
    for (const p of P) {
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.w;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.fillStyle = p.c;
      x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      x.restore();
    }
    if (t - t0 < 4500) requestAnimationFrame(f);
    else c.remove();
  })(t0);
};
/* a drag keeps its finger when it slides off the element; a finger that is already up can't be kept */
L.holdPointer = (el, id) => {
  attempt(() => el.setPointerCapture(id));
};
L.buzz = ms => {
  navigator.vibrate?.(ms || 20);
};

/* game registry (each game file adds TV and phone views) */
window.GameViews = {};
L.game = (key, v) => {
  GameViews[key] = v;
};

/* Same call, returns the picture. */
L.laviSVGold = L.laviSVG;
L.laviSVG = function (mood, hat) {
  mood = mood || 'idle';
  if (hat === 'auto' && L.state && L.state.key === 'tvadv') hat = '';
  const h =
    hat === 'auto' && L.state && L.state.key === 'tvlaser'
      ? ''
      : hat === 'auto'
        ? L.holiday === 'hal'
          ? L.holiday
          : '' // no Santa hat
        : hat;
  const byMood = {
    idle: 'sit',
    happy: 'laugh',
    cheer: 'cheer',
    smug: 'smug',
    judge: 'smug',
    talk: 'talk',
    shock: 'shocked',
    shocked: 'shocked',
    sad: 'sad',
    nap: 'sleep',
    sleep: 'sleep',
    point: 'point',
    laugh: 'laugh',
  };
  const calm = mood === 'idle' || mood === 'happy' || mood === 'talk' || mood === 'judge';
  const themed =
    mood === 'idle' && h !== 'judge'
      ? {
          mystery: 'detective',
          madlibs: 'read',
          draw: 'artist',
          codenames: 'spy',
          headsup: 'phone',
          trivia: 'think',
          bluff: 'card',
          jigsaw: 'peek',
        }[document.documentElement.dataset.theme]
      : null;
  const pose =
    themed ||
    (h === 'judge' ? 'judge' : h === 'xmas' && calm ? 'santa' : h === 'hal' && calm ? 'witch' : byMood[mood] || 'sit');
  return `<img class="lavi lvp lv-${mood}" src="./art/lavi-${pose}.webp?v=3" alt="Lavi" draggable="false">`;
};
/* who won, always in the same words: "Ava won with 30 points", like the title "Ava won!" */
L.past = text =>
  String(text || '').replace(/(^|[.!?] |[,\u00b7] |so )([^.!?]*?\S) wins?(?=[ !:.,]|$)/g, (all, before, who) =>
    /(^|\s)(the|a|for|to|most|no|first)$|^\d+$|\b(has|have|with|of|is) \d+$/i.test(who) ? all : `${before}${who} won`,
  );
/* the seats that share 1st in a tie: by score, else by the names in front of "tie" in the summary ([] = everyone or unknown) */
L.tieNamed = (o, seats, name) => {
  const m = /^(.*?)(?: tie (?:with|on|at)\b| tie, | all slid off)/.exec((o && o.summary) || ''),
    l = m ? m[1].split(/, | and /) : [],
    r = seats.filter(s => l.includes(name(s)));
  return r.length > 1 ? r : [];
};
L.tieLead = S => {
  const o = S.pub && S.pub.over;
  if (!o || o.winner !== 'tie') return [];
  const seats = Object.keys(S.seats || {}),
    sc = S.key === 'sled' ? null : S.pub.scores;
  if (sc) {
    const v = seats.map(s => Number(sc[s]) || 0),
      b = S.pub.lowWins ? Math.min(...v) : Math.max(...v);
    return seats.filter((s, i) => v[i] === b);
  }
  return L.tieNamed(o, seats, s => (S.names || {})[s]);
};
/* any touch on the phone tells the TV somebody is there; a turn about to be played for you says so first */
(() => {
  if (!window.L) return;
  let at = 0,
    held = 0,
    hold = null,
    end = 0,
    tick = null;
  const ping = () => {
    const S = L.state;
    if (!S || S.screen !== 'game' || !L.seat || Date.now() - at < 2000) return;
    at = Date.now();
    L.send({ t: 'touch' });
  };
  const up = () => {
    held = 0;
    clearInterval(hold);
    hold = null;
  };
  addEventListener(
    'pointerdown',
    () => {
      ping();
      held = 1;
      clearInterval(hold);
      hold = setInterval(() => {
        if (held && !document.hidden) ping();
        else up();
      }, 5000);
    },
    true,
  );
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, up, true);
  addEventListener('keydown', ping, true);
  L.turnSoon = left => {
    let b = document.getElementById('turnsoon');
    clearInterval(tick);
    if (!left) {
      if (b) b.remove();
      return;
    }
    end = Date.now() + left;
    if (!b) {
      b = document.createElement('div');
      b.id = 'turnsoon';
      b.setAttribute('role', 'status');
      b.style.cssText =
        'position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9000;max-width:calc(100vw - 24px);box-sizing:border-box;background:#111;color:#fff;border-radius:22px;padding:12px 18px;font:600 17px/1.25 Fredoka,system-ui,sans-serif;text-align:center;pointer-events:none;box-shadow:0 6px 18px #0005';
      document.body.appendChild(b);
      L.buzz(30);
    }
    const show = () => {
      const n = Math.ceil((end - Date.now()) / 1000);
      if (n <= 0) {
        L.turnSoon(0);
        return;
      }
      b.textContent = `Still there? Tap to keep your turn (${n})`;
    };
    show();
    tick = setInterval(show, 250);
  };
})();
