/* Made by tools/one-phone-screens.js from public/games/tvcandy.js. Do not edit here. */
/*
 * Candy Land on the TV, 2-5 players. TV: the phone game's own Modern Candy Land board, big, with a
 * gingerbread pawn per player (in their color) hopping square by square, gliding on picture cards,
 * climbing the shortcuts, getting stuck in bubble gum; the drawn card flips up on the right with the
 * turn order. Phones: when it's your turn, tap the card pile to draw (and, once a game, drop a gum
 * trap in front of the leader).
 */
(function () {
  const { esc } = L;
  const paint = (el, h) => {
    if (el.__hk === h && el.firstChild) return false;
    el.__hk = h;
    return L.paint(el, h);
  };
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  /* board geometry + art: copied as-is from the phone Candy Land (index.html "CANDY LAND" section, Modern board) */
  const CDL = (function () {
    const G = {},
      ui = { g: {} },
      me = 'p1',
      P = ['p1', 'p2'],
      PCOL = {},
      shuffle = a => a,
      other = p => p,
      nameOf = s => s,
      rnd = () => 0,
      gnSpeed = () => 1;
    const CDL_COL = ['#E8333C', '#8E4CC9', '#F7C52A', '#2F7FDB', '#F48A1F', '#2EA94E'],
      CDL_NAME = ['Red', 'Purple', 'Yellow', 'Blue', 'Orange', 'Green'];
    const CDL_DARK = ['#A81E25', '#5E2E8C', '#B88C0C', '#1C559E', '#B5600C', '#1C7535'];
    const CDL_N = 134,
      CDL_W = 360,
      CDL_H = 432;
    /* pink picture squares, licorice squares, shortcuts (entry square -> exit square, exact landing) */
    const CDL_PIC = {
      9: ['tree', 'Gingerbread Plum Tree'],
      20: ['mint', 'Peppermint Forest'],
      42: ['gum', 'Gumdrop Mountains'],
      69: ['nut', 'Peanut Brittle House'],
      92: ['lolly', 'Lollipop Woods'],
      102: ['ice', 'Ice Cream Sea'],
    };
    const CDL_PICK = Object.keys(CDL_PIC).map(Number);
    const CDL_LIC = [48, 86, 121];
    const CDL_SHORT = { 4: [58, 'Rainbow Trail'], 34: [44, 'Gumdrop Pass'] };
    const CDL_PAWN = [
      ['#E23B3B', 'Red'],
      ['#2F7FDB', 'Blue'],
      ['#2EA94E', 'Green'],
      ['#F2B71C', 'Yellow'],
      ['#FF6FB5', 'Pink'],
    ];
    /* colors cycle red, purple, yellow, blue, orange, green over the non-picture squares; the last square is rainbow */
    const CDL_C = (() => {
      const c = [];
      let k = 0;
      for (let i = 0; i < CDL_N; i++) {
        if (CDL_PIC[i]) {
          c.push(-1);
          continue;
        }
        c.push(k % 6);
        k++;
      }
      return c;
    })();
    /* winding path: six rows joined by U-turns, then up to the castle */
    const CDL_PATH = (() => {
      const R = [398, 340, 282, 224, 166, 108],
        xl = 52,
        xr = 316,
        rad = 29,
        pts = [];
      const line = (x0, x1, y) => {
        const n = Math.ceil(Math.abs(x1 - x0) / 1.5);
        for (let j = pts.length ? 1 : 0; j <= n; j++) {
          const x = x0 + ((x1 - x0) * j) / n;
          pts.push([x, y + Math.sin(x / 38) * 3]);
        }
      };
      const turn = (y, right) => {
        const cx = right ? xr : xl,
          cy = y - rad;
        for (let j = 1; j <= 72; j++) {
          const t = Math.PI / 2 + ((right ? -1 : 1) * Math.PI * j) / 72;
          pts.push([cx + rad * Math.cos(t) * 1.08, cy + rad * Math.sin(t) + Math.sin(cx / 38) * 3]);
        }
      };
      line(xl - 18, xr, R[0]);
      turn(R[0], 1);
      line(xr, xl, R[1]);
      turn(R[1], 0);
      line(xl, xr, R[2]);
      turn(R[2], 1);
      line(xr, xl, R[3]);
      turn(R[3], 0);
      line(xl, xr, R[4]);
      turn(R[4], 1);
      line(xr, xl + 30, R[5]);
      for (let j = 1; j <= 24; j++) {
        const t = j / 24;
        pts.push([xl + 30 - 34 * t, R[5] - t * t * 44]);
      }
      const len = [0];
      for (let i = 1; i < pts.length; i++)
        len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const L = len[len.length - 1];
      const at = s => {
        s = Math.max(0, Math.min(L, s));
        let lo = 0,
          hi = len.length - 1;
        while (hi - lo > 1) {
          const m = (lo + hi) >> 1;
          if (len[m] < s) lo = m;
          else hi = m;
        }
        const f = (s - len[lo]) / (len[hi] - len[lo] || 1),
          a = pts[lo],
          b = pts[hi];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
      };
      return { L, at };
    })();
    const CDL_STEP = (CDL_PATH.L - 16) / CDL_N;
    const CDL_SQ = Array.from({ length: CDL_N }, (_, i) => CDL_PATH.at(16 + (i + 0.5) * CDL_STEP));
    const CDL_START = [18, 398],
      CDL_CASTLE = [40, 46];
    const cdlXY = i => (i == null || i < 0 ? CDL_START : i >= CDL_N ? CDL_CASTLE : CDL_SQ[i]);
    const f1c = v => (+v).toFixed(1);
    const cdlCtl = a => {
      const [x0, y0] = CDL_SQ[a],
        [x1, y1] = CDL_SQ[CDL_SHORT[a][0]];
      return a === 4 ? [(x0 + x1) / 2 - 34, (y0 + y1) / 2 - 4] : [(x0 + x1) / 2 + 6, (y0 + y1) / 2 - 14];
    };
    /* art */
    function cdlGinger(col, dark) {
      return `<svg class="cdl-gb" viewBox="0 0 40 46" aria-hidden="true"><ellipse cx="20" cy="43.5" rx="13" ry="2.6" fill="#000" opacity=".22"/><path d="M20 2.5a7.4 7.4 0 0 1 5.2 12.6c3.6.4 8.4 1 11 2.4 2.6 1.6 1.8 5-1.2 5.2l-7.6-.6 1.2 7.2 4.8 9.4c1.4 3-2.2 5.2-4.4 3L20 34.4l-9 7.3c-2.2 2.2-5.8 0-4.4-3l4.8-9.4 1.2-7.2-7.6.6c-3 -.2-3.8-3.6-1.2-5.2 2.6-1.4 7.4-2 11-2.4A7.4 7.4 0 0 1 20 2.5z" fill="${col}" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"/><path d="M14.6 6.6a7 7 0 0 1 6-3.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".55"/><circle cx="17.3" cy="9" r="1.2" fill="#2A1A10"/><circle cx="22.7" cy="9" r="1.2" fill="#2A1A10"/><path d="M17.2 12.2q2.8 2 5.6 0" stroke="#2A1A10" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="20" cy="20.4" r="1.3" fill="#fff"/><circle cx="20" cy="25" r="1.3" fill="#fff"/><path d="M7 18.6q1.2 1.4 2.4 0M30.6 18.6q1.2 1.4 2.4 0M11.2 36.4q1.4 1.4 2.8 0M26 36.4q1.4 1.4 2.8 0" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`;
    }
    const CDL_ICON = {
      tree: `<path d="M-1.2 9h2.4V1h-2.4z" fill="#8A5A2E"/><circle cy="-2" r="7.4" fill="#5DBB4A"/><circle cx="-3.6" cy="-3" r="1.7" fill="#8E4CC9"/><circle cx="2.8" cy="-4.4" r="1.7" fill="#8E4CC9"/><circle cx="1.2" cy="1.2" r="1.7" fill="#8E4CC9"/><path d="M-4 6h8" stroke="#D99A55" stroke-width="2.2" stroke-linecap="round"/>`,
      mint: `<path d="M-3 9V-3a4 4 0 0 1 8 0" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-3 9V-3a4 4 0 0 1 8 0" stroke="#E8333C" stroke-width="3.2" fill="none" stroke-dasharray="2 2" stroke-linecap="butt"/>`,
      gum: `<path d="M-9 8a5 6 0 0 1 9-7a5 6 0 0 1 9 7z" fill="#2EA94E"/><path d="M-6 8a4 7 0 0 1 6-11a4 7 0 0 1 6 11z" fill="#E8333C"/><circle cx="-1.6" cy="-1" r="1.2" fill="#fff" opacity=".7"/>`,
      nut: `<path d="M-8 9V0h16v9z" fill="#E2A24C"/><path d="M-10 1L0-8l10 9z" fill="#B5651D"/><rect x="-2" y="3" width="4" height="6" rx="1" fill="#8A3B12"/><circle cx="-5" cy="4" r="1" fill="#8A3B12"/><circle cx="5" cy="4" r="1" fill="#8A3B12"/>`,
      lolly: `<path d="M0 0v9" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cy="-3" r="6.6" fill="#FF5FA2"/><path d="M0-3m-4.4 0a4.4 4.4 0 0 1 8.8 0a2.9 2.9 0 0 1-5.8 0a1.4 1.4 0 0 1 2.8 0" stroke="#fff" stroke-width="1.3" fill="none"/>`,
      ice: `<path d="M-4 1l4 9 4-9z" fill="#E2A24C"/><circle cx="-2.4" cy="-1" r="3.6" fill="#FFC2D9"/><circle cx="2.4" cy="-1.4" r="3.4" fill="#BFE8FF"/><circle cy="-5" r="3.4" fill="#FFF4DE"/><circle cx="1" cy="-8.6" r="1.3" fill="#E8333C"/>`,
    };
    let CDL_ART = {};
    function cdlArt() {
      if (CDL_ART[CDL_TH]) return CDL_ART[CDL_TH];
      const MOD = CDL_TH === 'modern';
      const W = CDL_W,
        H = CDL_H,
        at = CDL_PATH.at,
        S = CDL_STEP,
        o = 16;
      const nrm = a => [-Math.sin(a), Math.cos(a)];
      const ang = s => {
        const [x0, y0] = at(s - 1.4),
          [x1, y1] = at(s + 1.4);
        return Math.atan2(y1 - y0, x1 - x0);
      };
      const quad = (s0, s1, h) => {
        const L = [],
          R = [];
        for (let j = 0; j <= 6; j++) {
          const ss = o + s0 + ((s1 - s0) * j) / 6,
            [x, y] = at(ss),
            [nx, ny] = nrm(ang(ss));
          L.push([x + nx * h, y + ny * h]);
          R.push([x - nx * h, y - ny * h]);
        }
        return (
          'M' +
          L.concat(R.reverse())
            .map(p => f1c(p[0]) + ' ' + f1c(p[1]))
            .join('L') +
          'Z'
        );
      };
      let d = `<defs><linearGradient id="cdl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3F1"/><stop offset=".35" stop-color="#D9F5D2"/><stop offset="1" stop-color="#A8E59A"/></linearGradient>
    <filter id="cdl-sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.6" flood-color="#3A2A10" flood-opacity=".28"/></filter>
    <linearGradient id="cdl-gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient><pattern id="cdl-brit" width="7" height="5" patternUnits="userSpaceOnUse"><ellipse cx="2" cy="2" rx="1.4" ry=".9" fill="#B5751D" opacity=".55"/><ellipse cx="5.4" cy="4" rx="1.1" ry=".7" fill="#B5751D" opacity=".45"/></pattern><linearGradient id="cdl-rb" x1="0" y1="0" x2="1" y2="0">${CDL_COL.map((c, i) => `<stop offset="${(i / 5).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
      /* landscape: soft hills, sprinkles, a candy river */
      let bg = `<rect width="${W}" height="${H}" rx="14" fill="url(#cdl-sky)"/>`;
      [
        [60, 430, 120, 40, '#93D884'],
        [250, 438, 150, 44, '#8BD27A'],
        [320, 250, 70, 30, '#A6E296'],
        [30, 190, 60, 26, '#A6E296'],
        [190, 312, 90, 18, '#B5E8A6'],
        [150, 140, 110, 20, '#B5E8A6'],
      ].forEach(([x, y, rx, ry, c]) => (bg += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`));
      let seed = 7;
      const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < 70; i++) {
        const x = 10 + R() * (W - 20),
          y = 40 + R() * (H - 60),
          c = ['#FF5FA2', '#FFFFFF', '#F7C52A', '#8E4CC9', '#2F7FDB'][i % 5];
        bg += `<rect x="${f1c(x)}" y="${f1c(y)}" width="3.6" height="1.2" rx=".6" fill="${c}" opacity=".55" transform="rotate(${Math.round(R() * 180)} ${f1c(x)} ${f1c(y)})"/>`;
      }
      /* scenery by the picture squares: offset into the gap beside the track */
      const side = (i, dist) => {
        const [x, y, a] = at(o + (i + 0.5) * S),
          [nx, ny] = nrm(a);
        return [x + nx * dist, y + ny * dist];
      };
      const scenery = MOD ? cdlSceneryModern() : cdlScenery();
      /* shortcuts: a rainbow bridge and gumdrop stepping stones */
      const sc = (a, b) => {
        const [x0, y0] = CDL_SQ[a],
          [x1, y1] = CDL_SQ[b];
        return [x0, y0, x1, y1];
      };
      let cut = '';
      {
        const [x0, y0, x1, y1] = sc(4, 58),
          [cx, cy] = cdlCtl(4);
        const P = `M${f1c(x0)} ${f1c(y0)}Q${f1c(cx)} ${f1c(cy)} ${f1c(x1)} ${f1c(y1)}`;
        cut += `<path d="${P}" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" filter="url(#cdl-sh)"/>${CDL_COL.map((c, i) => `<path d="${P}" stroke="${c}" stroke-width="2.1" fill="none" transform="translate(${(i - 2.5) * 1.9},${(i - 2.5) * 0.6})" stroke-linecap="round"/>`).join('')}`;
      }
      {
        const [x0, y0, x1, y1] = sc(34, 44);
        const [cx, cy] = cdlCtl(34);
        for (let j = 1; j < 8; j++) {
          const t = j / 8,
            x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
            y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
          cut += MOD
            ? `<circle cx="${f1c(x)}" cy="${f1c(y)}" r="5" fill="${['#FFB3D9', '#A9D8FF', '#D3B8FF'][j % 3]}" stroke="#fff" stroke-width=".8" filter="url(#cdl-sh)"/><circle cx="${f1c(x - 1.6)}" cy="${f1c(y - 1.6)}" r="1.4" fill="#fff" opacity=".6"/>`
            : `<path d="M${f1c(x - 5.5)} ${f1c(y + 4)}a5.5 6.4 0 0 1 11 0z" fill="${CDL_COL[j % 6]}" stroke="#fff" stroke-width=".8" filter="url(#cdl-sh)"/>`;
        }
      }
      /* track: white candy border, then each colored square */
      let tr = `<path d="${(() => {
        let p = '';
        for (let s = 0; s <= CDL_PATH.L; s += 1.5) {
          const [x, y] = at(s);
          p += (p ? 'L' : 'M') + f1c(x) + ' ' + f1c(y);
        }
        return p;
      })()}" stroke="#fff" stroke-width="21" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#cdl-sh)"/>`;
      {
        let bd = '';
        for (let ss = o + 2; ss < CDL_PATH.L - 2; ss += 3.6) {
          const [x, y] = at(ss),
            [nx, ny] = nrm(ang(ss));
          bd += `<circle cx="${f1c(x + nx * 9.6)}" cy="${f1c(y + ny * 9.6)}" r="1.25"/><circle cx="${f1c(x - nx * 9.6)}" cy="${f1c(y - ny * 9.6)}" r="1.25"/>`;
        }
        tr += `<g fill="#fff" stroke="#F2B8D4" stroke-width=".35">${bd}</g>`;
      }
      for (let i = 0; i < CDL_N; i++) {
        const c = CDL_C[i],
          pic = CDL_PIC[i],
          lic = CDL_LIC.includes(i);
        const fill = c === 6 ? 'url(#cdl-rb)' : pic ? '#FF8DC1' : CDL_COL[c];
        tr += `<path d="${quad(i * S + 0.55, (i + 1) * S - 0.55, 8.2)}" fill="${fill}"/><path d="${quad(i * S + 0.55, (i + 1) * S - 0.55, 8.2)}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".5"/>`;
        const [x, y] = CDL_SQ[i];
        if (pic) tr += `<g transform="translate(${f1c(x)},${f1c(y)}) scale(.62)">${CDL_ICON[pic[0]]}</g>`;
        if (CDL_RUSH.includes(i))
          tr += `<g transform="translate(${f1c(x)},${f1c(y)})"><circle r="6.4" fill="#fff" opacity=".55"/><path d="M0-5.6l1.5 3.6 3.9.3-3 2.5.9 3.8L0 2.6l-3.3 2 .9-3.8-3-2.5 3.9-.3z" fill="#F7C52A" stroke="#fff" stroke-width=".7"/></g>`;
        if (i === CDL_N - 1)
          tr += `<g transform="translate(${f1c(x)},${f1c(y)})"><path d="M-4.4 2.6l-1-5 2.6 2 2.8-3.6 2.8 3.6 2.6-2-1 5z" fill="#F7C52A" stroke="#fff" stroke-width=".6"/></g>`;
        if (lic)
          tr += MOD
            ? `<g transform="translate(${f1c(x)},${f1c(y)}) scale(.6)">${CDL_ICON.gumspot}</g>`
            : `<g transform="translate(${f1c(x)},${f1c(y)})"><circle r="5.4" fill="#1A1416"/><path d="M-3.4-2.4q3.4 1.6 6.8 0M-3.4 0q3.4 1.6 6.8 0M-3.4 2.4q3.4 1.6 6.8 0" stroke="#5A4A50" stroke-width=".9" fill="none"/></g>`;
        if (CDL_SHORT[i] || Object.values(CDL_SHORT).some(v => v[0] === i))
          tr += `<circle cx="${f1c(x)}" cy="${f1c(y)}" r="2.2" fill="#fff"/>`;
      }
      /* start gate and the Candy Castle */
      const start = `<g transform="translate(${CDL_START[0]},${CDL_START[1]})" filter="url(#cdl-sh)"><rect x="-14" y="-18" width="28" height="11" rx="5.5" fill="#fff"/><text y="-10" text-anchor="middle" font-size="7" font-weight="900" font-family="Lavi Text,sans-serif" fill="#E8333C" letter-spacing=".4">START</text><path d="M-12-7v16M12-7v16" stroke="#fff" stroke-width="3"/><path d="M-12-7v16M12-7v16" stroke="#E8333C" stroke-width="3" stroke-dasharray="2.4 2.4"/></g>`;
      const castle = cdlCastle();
      const title = `<g transform="translate(232,40)"><text text-anchor="middle" font-family="'Lavi Text',sans-serif" font-weight="800" font-size="27" fill="#fff" stroke="#E8333C" stroke-width="6" paint-order="stroke" letter-spacing="1">Candy Land</text><text text-anchor="middle" y="15" font-family="Lavi Text,sans-serif" font-weight="900" font-size="7" fill="#8E4CC9" letter-spacing="2">FIND THE CANDY CASTLE</text></g>`;
      CDL_ART[CDL_TH] =
        d.replace('</defs>', CDL_DEFS2 + '</defs>') + bg + title + scenery + cut + tr + CDL_LABELS + start + castle;
      return CDL_ART[CDL_TH];
    }
    /* deck: 48 single colors, 12 doubles, 6 picture cards, shuffled and stored in the game */
    function cdlDeck() {
      const d = [];
      for (let c = 0; c < 6; c++) {
        for (let k = 0; k < 8; k++) d.push('c' + c);
        for (let k = 0; k < 2; k++) d.push('d' + c);
      }
      CDL_PICK.forEach(i => d.push('p' + i));
      d.push('w');
      return shuffle(d);
    }
    function cdlCard(code, big) {
      if (!code) return `<span class="cdl-card back"><i></i></span>`;
      const t = code[0],
        v = +code.slice(1);
      if (t === 'w')
        return `<span class="cdl-card pic swap${big ? ' big' : ''}"><svg viewBox="-12 -13 24 26" aria-hidden="true">${CDL_ICON.swap}</svg><small>Sweet Swap</small></span>`;
      if (t === 'p') {
        const p = CDL_PIC[v];
        return `<span class="cdl-card pic${big ? ' big' : ''}"><svg viewBox="-12 -13 24 26" aria-hidden="true">${CDL_ICON[p[0]]}</svg><small>${p[1]}</small></span>`;
      }
      return `<span class="cdl-card${big ? ' big' : ''}" style="--c:${CDL_COL[v]};--k:${CDL_DARK[v]}"><span class="cdl-sw${t === 'd' ? ' two' : ''}"><i></i>${t === 'd' ? '<i></i>' : ''}</span><small>${t === 'd' ? 'Double ' + CDL_NAME[v] : CDL_NAME[v]}</small></span>`;
    }
    const cdlCardName = code => {
      const t = code[0],
        v = +code.slice(1);
      return t === 'w'
        ? 'Sweet Swap'
        : t === 'p'
          ? CDL_PIC[v][1]
          : (t === 'd' ? 'double ' : '') + CDL_NAME[v].toLowerCase();
    };
    /* move: next square of that color (twice for a double); no more of that color ahead means you reach the castle */
    /* exact landing. No square of that color ahead means you stay put; the last square (purple) is the castle door */
    function cdlNext(p, c) {
      let q = p + 1;
      while (q < CDL_N && CDL_C[q] !== c) q++;
      return q < CDL_N ? q : null;
    }
    function cdlMove(pos, code) {
      const t = code[0],
        v = +code.slice(1);
      if (t === 'p') return v;
      let p = pos;
      for (let k = 0; k < (t === 'd' ? 2 : 1); k++) {
        const q = cdlNext(p, v);
        if (q == null) return CDL_N - 1;
        p = q;
      }
      return p;
    }
    const cdlFdU = g => {
      if (!g || !g.fd || g.status !== 'active' || ui.g.fdSeen || (g.drawN || 0) > 1) return false;
      try {
        if (localStorage.getItem('gn-cdl-fd-' + g.id + '-' + me)) return false;
      } catch (error) {
        report(error);
      }
      return true;
    };
    const CDL_RUSH = [27, 76, 112];
    const cdlGumG = (g, i) => {
      const s0 = cdlGum(i);
      if (s0 != null) return s0;
      return g && g.traps && g.traps[i] != null && i >= 0 && i < CDL_N ? CDL_C[i] : null;
    };
    function cdlTrapSpots(g) {
      const opp = other(me),
        pos = g.pos || {},
        o = pos[opp] ?? -1,
        mine = pos[me] ?? -1,
        bad = new Set([4, 58, 34, 44, CDL_N - 1, ...CDL_LIC, ...CDL_RUSH]);
      const out = [];
      for (let i = Math.max(0, o + 1); i <= Math.min(CDL_N - 2, o + 20); i++) {
        if (CDL_PIC[i] || bad.has(i) || i === mine || (g.traps && g.traps[i] != null)) continue;
        out.push(i);
      }
      return out;
    }
    const cdlGum = i => (i != null && i >= 0 && i < CDL_N && CDL_LIC.includes(i) ? CDL_C[i] : null);
    function cdlFirstDraw() {
      for (let n = 0; n < 50; n++) {
        const d = shuffle(cdlDeck().filter(c => c !== 'w'));
        const a = d[0],
          b = d[1],
          va = cdlMove(-1, a),
          vb = cdlMove(-1, b);
        if (va !== vb) return { p1: a, p2: b, first: va > vb ? 'p1' : 'p2' };
      }
      return { p1: 'c0', p2: 'c1', first: 'p2' };
    }
    /* traps and trap-placing glow drawn over the cached board */
    function cdlDyn(g) {
      let o = '';
      Object.keys(g.traps || {}).forEach(k => {
        const by = g.traps[k];
        if (by == null) return;
        const [x, y] = CDL_SQ[+k];
        o += `<g transform="translate(${f1c(x)},${f1c(y)})"><circle r="7.6" fill="none" stroke="${PCOL[by]}" stroke-width="1.6"/><g transform="scale(.66)">${CDL_ICON.gumspot}</g></g>`;
      });
      if (ui.g.place && g.turn === me)
        cdlTrapSpots(g).forEach(i => {
          const [x, y] = CDL_SQ[i];
          o += `<circle class="cdl-cand" cx="${f1c(x)}" cy="${f1c(y)}" r="7.4"/>`;
        });
      return o;
    }
    /* motion */
    let CDL_ANIM = {},
      CDL_BUSY = 0;
    const CDL_HOP = 300;
    function cdlK() {
      const sv = document.querySelector('.gp-cdl svg.cdl-b');
      if (!sv) return null;
      const r = sv.getBoundingClientRect(),
        w = sv.parentElement.getBoundingClientRect();
      return { k: r.width / CDL_W, ox: r.left - w.left, oy: r.top - w.top };
    }
    function cdlFit() {
      const mid = document.querySelector('.gp-cdl .gp-mid'),
        bw = mid && mid.querySelector('.cdl-bw');
      if (!bw) return;
      const r = mid.getBoundingClientRect();
      const k = Math.min((r.width - 6) / CDL_W, (r.height - 4) / CDL_H);
      bw.style.width = Math.floor(CDL_W * k) + 'px';
      bw.style.height = Math.floor(CDL_H * k) + 'px';
    }
    function cdlSet(p, x, y, lift, extra) {
      const el = document.getElementById('cdl-pw-' + p),
        K = cdlK();
      if (!el || !K) return;
      el.style.transform = `translate(${(K.ox + x * K.k).toFixed(1)}px,${(K.oy + y * K.k).toFixed(1)}px) translate(-50%,-82%)${lift ? ` translateY(${(-lift).toFixed(1)}px)` : ''}${extra || ''}`;
    }
    function cdlSpot(g, p) {
      const pos = g.pos || {},
        a = pos[p],
        o = other(p),
        [x, y] = cdlXY(a);
      const share = a != null && a === pos[o];
      return share ? [x + (p === 'p1' ? -5 : 5), y] : [x, y];
    }
    function cdlPlace(g) {
      P.forEach(p => {
        const [x, y] = cdlSpot(g, p);
        cdlSet(p, x, y);
      });
    }
    /*
     * timeline for one draw: card flips up and stays readable, then the pawn hops square by square
     * (or glides for picture cards, climbs for shortcuts)
     */
    function cdlPlan(mv) {
      const pts = [],
        a = mv.from == null ? -1 : mv.from,
        b = mv.to;
      let per = CDL_HOP / gnSpeed(),
        kind = 'hop';
      if (mv.still || mv.over || mv.swap) return { pts: [cdlXY(a)], per, kind };
      if (mv.card[0] === 'p') {
        kind = 'glide';
        const dir = b >= a ? 1 : -1;
        for (let i = a; i !== b + dir; i += dir) pts.push(cdlXY(i));
        per = Math.max(45, Math.min(110, 2600 / Math.max(1, pts.length)));
      } else {
        const end = mv.via != null ? mv.via : b;
        for (let i = a; i <= Math.min(end, CDL_N); i++) pts.push(cdlXY(i));
        if (b >= CDL_N && end < CDL_N) pts.push(CDL_CASTLE);
      }
      return { pts, per, kind };
    }
    function cdlRun(g, A) {
      const mv = A.mv,
        p = mv.by,
        o = other(p);
      const pl = cdlPlan(mv);
      const CARD = mv.card ? 1700 : 0;
      const T0 = A.t0 + CARD,
        hops = Math.max(0, pl.pts.length - 1),
        T1 = T0 + hops * pl.per;
      const cut = mv.via != null,
        T2 = cut ? T1 + 1100 : T1,
        END = T2 + 250;
      A.end = END;
      CDL_BUSY = Math.max(CDL_BUSY, END + (mv.lic ? 1400 : 0));
      {
        const [ox, oy] = cdlSpot(g, o);
        cdlSet(o, ox, oy);
      }
      const io = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
      let cutPts = null;
      if (cut) {
        const [x0, y0] = cdlXY(mv.via),
          [x1, y1] = cdlXY(mv.to);
        const [cx, cy] = cdlCtl(mv.via);
        cutPts = t => [
          (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
          (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1,
        ];
      }
      if (mv.swap) {
        const SW = 1300;
        A.end = T0 + SW + 250;
        CDL_BUSY = Math.max(CDL_BUSY, A.end);
        const [ax, ay] = cdlXY(mv.from),
          [bx, by] = cdlXY(mv.to);
        const sw = t => {
          const u = t < T0 ? 0 : Math.min(1, (t - T0) / SW),
            e = io(u),
            arc = Math.sin(u * Math.PI) * 26;
          cdlSet(p, ax + (bx - ax) * e, ay + (by - ay) * e - arc, arc * 0.4, u > 0 && u < 1 ? ' scale(1.12)' : '');
          cdlSet(o, bx + (ax - bx) * e, by + (ay - by) * e + arc * 0.3, arc * 0.2, '');
          if (t < A.end) requestAnimationFrame(sw);
          else {
            A.done = true;
            cdlPlace(g);
            cdlLand(g, mv);
          }
        };
        requestAnimationFrame(sw);
      } else {
        const tick = t => {
          const el = document.getElementById('cdl-pw-' + p);
          if (!el || !el.isConnected) {
            return;
          }
          let x,
            y,
            lift = 0;
          if (t < T0 || !pl.pts.length) {
            [x, y] = pl.pts[0] || cdlXY(mv.from);
          } else if (t < T1) {
            const s = (t - T0) / pl.per,
              k = Math.min(hops - 1, Math.floor(s)),
              u = s - k;
            const [ax, ay] = pl.pts[k],
              [bx, by] = pl.pts[k + 1];
            const e = pl.kind === 'hop' ? io(u) : u;
            x = ax + (bx - ax) * e;
            y = ay + (by - ay) * e;
            lift = pl.kind === 'hop' ? Math.sin(u * Math.PI) * 7 : 2;
            if (A.hk !== k) {
              A.hk = k;
              try {
                gnFx('note', { pitch: 1 + k * 0.06 });
              } catch (error) {
                report(error);
              }
            }
          } else if (cut && t < T2) {
            const u = io((t - T1) / 1100);
            [x, y] = cutPts(u);
            lift = Math.sin(u * Math.PI) * 10;
            if (!A.rb) {
              A.rb = 1;
              el.classList.add('cdlrbw');
              try {
                gnFx('whoosh');
              } catch (error) {
                report(error);
              }
              setTimeout(() => el.classList.remove('cdlrbw'), 1300);
            }
          } else {
            [x, y] = cdlSpot(g, p);
          }
          cdlSet(p, x, y, lift, lift ? ' scale(1.08)' : '');
          if (t < END) requestAnimationFrame(tick);
          else {
            A.done = true;
            cdlPlace(g);
            cdlLand(g, mv);
          }
        };
        requestAnimationFrame(tick);
      }
      /* the big card */
      if (mv.card) {
        const el = performance.now() - A.t0;
        if (el < CARD) {
          const sc = document.querySelector('.gp-cdl .gp-mid');
          if (sc) {
            const d = document.createElement('div');
            d.className = 'cdl-show';
            d.style.setProperty('--t', `-${Math.round(el)}ms`);
            d.innerHTML = `<div class="cdl-flip">${cdlCard(null)}${cdlCard(mv.card, 1)}</div><b>${p === me ? 'You' : esc(nameOf(p))} drew ${cdlCardName(mv.card)}</b>`;
            sc.appendChild(d);
            setTimeout(() => d.remove(), CARD - el);
          }
        }
      }
    }
    function cdlLand(g, mv) {
      const sc = document.querySelector('.gp-cdl .gp-mid');
      if (!sc) return;
      try {
        gnSparkle(document.getElementById('cdl-pw-' + mv.by), 12);
        gnFx('pop');
      } catch (error) {
        report(error);
      }
      if (g.status === 'done' && mv.to >= CDL_N) {
        const c = document.getElementById('cdl-cap');
        if (c) c.classList.add('show');
        cdlConfetti(sc);
        return;
      }
      let txt = null,
        cls = '';
      if (mv.trap && mv.lic) {
        txt = `Caught in ${mv.trap === me ? 'your own' : esc(nameOf(mv.trap)) + '’s'} gum trap!`;
        cls = 'lic gumc';
      } else if (mv.rush) {
        txt = (mv.boost ? 'Comeback boost + ' : '') + 'Sugar Rush! Draw again';
        cls = 'cut';
      } else if (mv.boost && !mv.still) {
        txt = 'Comeback boost! Free double';
        cls = 'cut';
      } else if (mv.swap) {
        txt = 'Sweet Swap! You traded places';
        cls = 'cut';
      } else if (mv.still) {
        txt = `Still stuck! Need ${CDL_NAME[mv.need].toLowerCase()}`;
        cls = 'lic gumc';
      } else if (mv.over) {
        txt = 'Too far! Stay put';
        cls = 'lic';
      } else if (mv.freed && !mv.lic) {
        txt = 'Free from the gum!';
        cls = 'cut';
      } else if (mv.via != null) {
        txt = CDL_SHORT[mv.via][1] + '!';
        cls = 'cut';
      } else if (mv.lic) {
        txt = `Stuck in ${cdlW('stuck')}! Draw ${CDL_NAME[CDL_C[mv.to]].toLowerCase()} to get out`;
        cls = CDL_TH === 'modern' ? 'lic gumc' : 'lic';
      } else if (mv.card[0] === 'p')
        txt = mv.to < (mv.from ?? -1) ? 'Oh no, back to ' + CDL_PIC[mv.to][1] + '!' : 'Whoosh! ' + CDL_PIC[mv.to][1];
      else if (mv.card[0] === 'd') txt = 'Double!';
      if (!txt) return;
      const d = document.createElement('div');
      d.className = 'cdl-call ' + cls;
      d.textContent = txt;
      sc.appendChild(d);
      setTimeout(() => d.remove(), 2300);
    }
    function cdlConfetti(sc) {
      const box = document.createElement('div');
      box.className = 'cdl-conf';
      for (let i = 0; i < 46; i++) {
        const s = document.createElement('i');
        s.style.cssText = `left:${Math.random() * 100}%;background:${['#E8333C', '#8E4CC9', '#F7C52A', '#2F7FDB', '#F48A1F', '#2EA94E', '#FF5FA2'][i % 7]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;--x:${(Math.random() * 60 - 30).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg`;
        box.appendChild(s);
      }
      sc.appendChild(box);
      setTimeout(() => box.remove(), 3200);
    }
    function cdlHelp() {
      return `<div class="gp-sheet csheet cdl-help"><h3>How to play Candy Land</h3><ol>
  <li><b>Race to the Candy Castle.</b> First one there wins.</li>
  <li><b>Draw a card.</b> Hop to the next square of that color. A double card hops to the second square of that color.</li>
  <li><b>Picture cards</b> send you straight to that pink square, even if it’s behind you.</li>
  <li><b>Shortcuts.</b> Land exactly on the orange square at the foot of the Rainbow Trail, or the yellow square at the foot of ${cdlW('pass')}, and you climb right up it.</li>
  <li><b>${cdlW('Stuck')}.</b> Land on a ${cdlW('sq')} and you’re stuck until you draw that square’s color.</li>
  <li><b>Sweet Swap.</b> One special card in the deck: whoever draws it trades places with the other player.</li>
  <li><b>Reach the Candy Castle.</b> If there are no more squares of your card's color ahead, you go straight to the castle and win.</li>
  <li><b>Sugar Rush.</b> Land on a glowing star square and you draw again right away.</li>
  <li><b>Gum trap.</b> Once per game, before you draw, tap Gum trap and drop a sticky blob on a square up to 20 ahead of the other player. Whoever lands there first gets stuck.</li>
  <li><b>Comeback boost.</b> Fall 25 or more squares behind and your next draw is a free double.</li>
  <li><b>Who goes first?</b> You each draw a card. Whoever’s card goes farther from START starts.</li></ol>
  <p class="sub">The deck is 67 cards: 8 of each color, 2 doubles of each, 6 picture cards and the Sweet Swap. It reshuffles when it runs out.</p>
  <div class="row"><button class="btn" data-act="trail-helpx">Got it</button></div></div>`;
    }
    /* GP shell helpers (same code in each board game section) */
    function gpFit(sc) {
      if (!sc) return 0;
      scrollTo(0, 0);
      const H = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
        pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
      let h = Math.max(300, Math.floor(H - sc.getBoundingClientRect().top - pb));
      sc.style.height = h + 'px';
      const over = document.documentElement.scrollHeight - innerHeight;
      if (over > 0) {
        h -= over + 1;
        sc.style.height = h + 'px';
      }
      return h;
    }
    function gpAv(p, lab, sub, on, inner) {
      return `<div class="gp-av ${p}${on ? ' on' : ''}"><i>${inner || ava(p)}</i><b>${lab}</b>${sub != null ? `<small>${sub}</small>` : ''}</div>`;
    }
    function gpOnce(key) {
      try {
        if (localStorage.getItem(key) === '1') return false;
        localStorage.setItem(key, '1');
      } catch (error) {
        report(error);
      }
      return true;
    }
    G.trail = {
      title: 'Candy Land',
      blurb: 'Draw color cards and race to the Candy Castle. Real rules.',
      busy: g => {
        const A = CDL_ANIM[g.id];
        return (A && !A.done) || performance.now() < CDL_BUSY || !!cdlFdU(g);
      },
      modal() {
        return `<h2>New game of Candy Land</h2><p class="sub">Gummy Bear Grove, Sour Straw Forest, Cotton Candy Mountains, Chocolate Fondue Swamp, Cookie Cottage, sticky bubble gum, Lollipop Woods and the Ice Cream Sea.</p><p class="sub">Draw for who goes first, watch for the Sweet Swap card, and be first to the Candy Castle to win.</p>${startRow('trail')}`;
      },
      async start() {
        const th = 'modern';
        await create(
          base('trail', {
            cl: 1,
            th,
            status: 'setup',
            r24: 1,
            traps: {},
            trapUsed: { p1: 0, p2: 0 },
            boostAt: {},
            pawn: { p1: null, p2: null },
            pos: { p1: -1, p2: -1 },
            stuck: { p1: null, p2: null },
            turn: me,
            deck: cdlDeck(),
            di: 0,
            card: null,
            drawN: 0,
            mv: null,
            first: me,
          }),
        );
      },
      myMove: g =>
        g.cl && (g.status === 'setup' ? !(g.pawn && g.pawn[me] != null) : g.status === 'active' && g.turn === me),
      sub(g) {
        if (!g.cl) return 'Old trail';
        cdlUse(g);
        if (g.status === 'setup')
          return g.pawn && g.pawn[me] != null
            ? `Waiting for ${nameOf(other(me))} to pick`
            : 'Pick your gingerbread pawn';
        const sq = Math.max(0, Math.min(CDL_N, ((g.pos || {})[me] ?? -1) + 1));
        if (g.status === 'done')
          return g.winner === me ? 'You reached the Candy Castle' : `${nameOf(g.winner)} reached the castle`;
        const mv = g.mv;
        if (mv && mv.by !== me && g.turn === me) return `${nameOf(mv.by)} drew ${cdlCardName(mv.card)} · your turn`;
        return `You’re on square ${sq} of ${CDL_N}`;
      },
      view(g) {
        cdlUse(g);
        if (!g.cl)
          return `${head('Candy Land')}<div class="panel"><h3>Old trail</h3><p class="sub" style="margin:0">This game was started on the old Sweet Trail board. Start a new one to play the real Candy Land.</p><div class="row"><button class="btn" data-act="trail-again">New game</button><button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div></div>`;
        const opp = other(me),
          pos = g.pos || {},
          pw = g.pawn || {},
          setup = g.status === 'setup';
        const sq = p => Math.max(0, Math.min(CDL_N, (pos[p] ?? -1) + 1));
        const pawnSvg = p => (pw[p] != null ? cdlGinger(CDL_PAWN[pw[p]][0], '#00000055') : '');
        let pill = '',
          bot = '',
          sheet = '';
        if (setup) {
          if (pw[me] != null) {
            pill = `Waiting for ${nm(opp)} to pick`;
            bot = '<div class="gp-bot"></div>';
          } else {
            pill = 'Pick your pawn';
            sheet = `<div class="gp-sheet csheet cdl-pick"><h3>Pick your gingerbread pawn</h3>${pw[opp] != null ? `<p class="sub">${nm(opp)} is ${CDL_PAWN[pw[opp]][1]}.</p>` : ''}<div class="cdl-pawns">${CDL_PAWN.map(
              ([c, n], i) => {
                const t = pw[opp] === i;
                return `<button class="cdl-pp${t ? ' dim' : ''}" data-act="trail-pawn" data-v="${i}" ${t ? 'disabled' : ''}>${cdlGinger(c, '#00000055')}<small>${n}</small>${t ? `<em>${nm(opp)}</em>` : ''}</button>`;
              },
            ).join('')}</div></div>`;
          }
        } else if (g.status === 'done') {
          pill = g.winner === me ? 'You reached the Candy Castle!' : `${nm(g.winner)} reached the castle`;
          bot = `<div class="gp-bot"><div class="gp-res"><button class="gp-btn" data-act="trail-again">Play again</button><button class="gp-x" data-act="archive" data-id="${g.id}">Clear from list</button></div></div>`;
        } else {
          const mv = g.mv,
            last = mv && mv.card;
          const stk = g.stuck || {};
          pill =
            g.turn === me
              ? stk[me] != null
                ? `Stuck in gum: draw ${CDL_NAME[stk[me]].toLowerCase()} to get free`
                : mv && mv.by === opp
                  ? `${nm(opp)} drew ${cdlCardName(mv.card)} · your turn`
                  : mv && mv.by === me && mv.rush
                    ? 'Sugar Rush! Draw again'
                    : 'Your turn: draw a card'
              : mv && mv.by === me
                ? `You drew ${cdlCardName(mv.card)}`
                : `${nm(opp)}’s turn`;
          const left = (g.deck || []).length - (g.di || 0);
          bot = `<div class="gp-bot cdl-bot"><div class="cdl-deck" aria-label="${left} cards left"><span class="cdl-card back"><i></i></span><span class="cdl-card back"><i></i></span><span class="cdl-card back"><i></i></span><b>${left}</b></div><div class="cdl-last">${last ? cdlCard(last) : ''}</div>${g.turn === me && !(g.trapUsed || {})[me] ? `<button class="gp-btn ghost cdl-trapb${ui.g.place ? ' on' : ''}" data-act="trail-trap" aria-label="Place a gum trap">${ui.g.place ? 'Cancel' : 'Gum<br>trap'}</button>` : ''}<button class="gp-btn cdl-draw" data-act="trail-draw" ${g.turn === me && !ui.g.place ? '' : 'disabled'}>Draw</button></div>`;
          if (ui.g.place && g.turn === me) pill = `Tap a glowing square to drop gum`;
        }
        if (ui.g.help) sheet = cdlHelp();
        const fdu = cdlFdU(g);
        const fdo = fdu
          ? `<div class="cdl-fd" data-act="trail-fdok"><div class="cdl-fd-in"><h3>Who goes first?</h3><p>You each draw a card. Whoever’s card goes farther from START starts.</p><div class="cdl-fd-cards">${[me, opp].map((p, j) => `<div class="cdl-fd-c" style="--d:${0.3 + j * 0.6}s"><div class="cdl-flip">${cdlCard(null)}${cdlCard(g.fd[p], 1)}</div><b>${p === me ? 'You' : nm(p)}</b></div>`).join('')}</div><p class="cdl-fd-res">${g.fd.first === me ? 'You go first!' : nm(g.fd.first) + ' goes first!'}</p><small>Tap to start</small></div></div>`
          : '';
        const av = p => (pw[p] != null ? `<span class="cdl-av">${pawnSvg(p)}</span>` : null);
        const top = `<div class="gp-top">${gpAv(me, 'You', setup ? '' : `${sq(me)}/${CDL_N}`, g.status === 'active' && g.turn === me, av(me))}<div class="gp-pill${(g.status === 'active' && g.turn === me) || (setup && pw[me] == null) ? ' go' : ''}" id="cdl-pill">${pill}</div>${gpAv(opp, nm(opp), setup ? '' : `${sq(opp)}/${CDL_N}`, g.status === 'active' && g.turn === opp, av(opp))}</div>`;
        const pawns = P.map(p =>
          pw[p] != null
            ? `<div class="cdl-pw ${p}${g.status === 'active' && g.turn === p ? ' turn' : ''}${(g.stuck || {})[p] != null ? ' stuck' : ''}" id="cdl-pw-${p}" style="--pc:${PCOL[p]}">${pawnSvg(p)}</div>`
            : '',
        ).join('');
        const cap =
          g.status === 'done'
            ? `<div class="gp-msg ${g.winner === me ? 'win' : 'lose'}" id="cdl-cap">${g.winner === me ? 'YOU WON!' : nm(g.winner) + ' WON'}</div>`
            : '';
        return `${head('Candy Land')}<div class="gp gp-cdl">${top}<div class="gp-mid"><div class="cdl-bw"><svg class="cdl-b" viewBox="0 0 ${CDL_W} ${CDL_H}" role="img" aria-label="Candy Land board"${ui.g.place && g.turn === me ? ' data-act="trail-tap"' : ''}>${cdlArt()}${cdlDyn(g)}</svg><div class="cdl-pawns">${pawns}</div></div>${cap}</div>${bot}<button class="gp-c r" data-act="trail-help" aria-label="How to play">?</button></div>${fdo ? '' : sheet}${fdo}`;
      },
      after(g) {
        cdlUse(g);
        const sc = document.querySelector('#view .gp-cdl');
        if (!sc || !g.cl) return;
        gpFit(sc);
        cdlFit();
        const id = g.id,
          key = g.drawN || 0;
        const LS = 'gn-cdl-seen-' + id + '-' + me;
        let seen = null;
        try {
          const v = localStorage.getItem(LS);
          if (v != null) seen = +v;
        } catch (error) {
          report(error);
        }
        if (seen == null) seen = g.mv && g.mv.by !== me ? key - 1 : key;
        const A = CDL_ANIM[id];
        if (key > seen && g.mv && !(A && A.key === key))
          CDL_ANIM[id] = { t0: performance.now(), key, mv: g.mv, done: false };
        try {
          localStorage.setItem(LS, String(key));
        } catch (error) {
          report(error);
        }
        const B = CDL_ANIM[id];
        if (B && B.key === key && !B.done) cdlRun(g, B);
        else {
          cdlPlace(g);
          if (g.status === 'done') {
            const c = document.getElementById('cdl-cap');
            if (c) c.classList.add('show');
          }
        }
        if (g.status === 'active' && g.turn === me && !ui.g.cdlHint && gpOnce('gn-cdl-hint')) {
          ui.g.cdlHint = 1;
          sc.insertAdjacentHTML(
            'beforeend',
            '<div class="gp-hint">Tap Draw, then hop to the next square of that color</div>',
          );
          setTimeout(() => {
            const e = sc.querySelector('.gp-hint');
            if (e) e.remove();
          }, 3400);
        }
      },
      async act(a, t, g) {
        if (a === 'trail-start') return this.start();
        if (a === 'trail-again') return this.start();
        if (a === 'trail-help') {
          ui.g.help = true;
          render();
          return;
        }
        if (a === 'trail-helpx') {
          ui.g.help = false;
          render();
          return;
        }
        if (!g || !g.cl) return;
        cdlUse(g);
        if (a === 'trail-fdok') {
          try {
            localStorage.setItem('gn-cdl-fd-' + g.id + '-' + me, '1');
          } catch (error) {
            report(error);
          }
          ui.g.fdSeen = 1;
          render();
          return;
        }
        if (a === 'trail-pawn' && g.status === 'setup' && (g.pawn || {})[me] == null) {
          const v = +t.dataset.v,
            opp = other(me);
          if ((g.pawn || {})[opp] === v) {
            toast('Taken. Pick another pawn');
            return;
          }
          const patch = { pawn: { [me]: v } };
          if ((g.pawn || {})[opp] != null) {
            const fd = cdlFirstDraw();
            Object.assign(patch, { status: 'active', turn: fd.first, fd });
          }
          await upd(g, patch);
          return;
        }
        if (a === 'trail-trap' && g.status === 'active' && g.turn === me && !(g.trapUsed || {})[me]) {
          ui.g.place = !ui.g.place;
          render();
          return;
        }
        if (a === 'trail-tap' && ui.g.place && g.turn === me) {
          const sv = document.querySelector('.gp-cdl svg.cdl-b');
          if (!sv) return;
          const pt = sv.createSVGPoint();
          pt.x = lastTap.x;
          pt.y = lastTap.y;
          const M = sv.getScreenCTM();
          const q = M ? pt.matrixTransform(M.inverse()) : { x: 0, y: 0 };
          let best = null,
            bd = 11;
          cdlTrapSpots(g).forEach(i => {
            const [x, y] = CDL_SQ[i],
              d = Math.hypot(x - q.x, y - q.y);
            if (d < bd) {
              bd = d;
              best = i;
            }
          });
          if (best == null) {
            toast('Tap one of the glowing squares');
            return;
          }
          ui.g.place = 0;
          await upd(g, { traps: { [best]: me }, trapUsed: { [me]: 1 } });
          toast('Gum trap set!');
          return;
        }
        if (a !== 'trail-draw' || g.status !== 'active' || g.turn !== me) return;
        ui.g.place = 0;
        const A = CDL_ANIM[g.id];
        if (A && !A.done) return;
        let deck = g.deck || cdlDeck(),
          di = g.di || 0,
          shuf = false;
        if (di >= deck.length) {
          deck = cdlDeck();
          di = 0;
          shuf = true;
        }
        const opp = other(me),
          pos = g.pos || {},
          from = pos[me] ?? -1,
          stuck = { ...(g.stuck || {}) },
          dn = g.drawN || 0;
        /* comeback boost: 25+ squares behind gets a free double (matching the gum color if stuck), at most every 6 draws */
        const behind = (pos[opp] ?? -1) - from >= 25 && dn - ((g.boostAt || {})[me] ?? -99) >= 6;
        const card = behind ? 'd' + (stuck[me] != null ? stuck[me] : rnd(6)) : deck[di];
        const mv = { by: me, from, card, to: from, via: null };
        const patch = { card, di: behind ? di : di + 1, drawN: dn + 1, skipMsg: null, turn: opp };
        if (behind) {
          mv.boost = 1;
          patch.boostAt = { [me]: dn };
        }
        const land = to => {
          const gc = cdlGumG(g, to);
          if (gc != null) {
            if (cdlGum(to) == null && g.traps && g.traps[to] != null) {
              mv.trap = g.traps[to];
              patch.traps = { [to]: null };
            }
            return gc;
          }
          return null;
        };
        if (card === 'w') {
          const ot = pos[opp] ?? -1;
          mv.swap = 1;
          mv.to = ot;
          patch.pos = { [me]: ot, [opp]: from };
          stuck[me] = land(ot);
          stuck[opp] = cdlGumG(g, from);
        } else if (stuck[me] != null && !(card[0] !== 'p' && +card.slice(1) === stuck[me])) {
          mv.still = 1;
          mv.need = stuck[me];
          patch.pos = { [me]: from };
        } else {
          if (stuck[me] != null) {
            stuck[me] = null;
            mv.freed = 1;
          }
          let to = cdlMove(from, card);
          if (to == null) {
            mv.over = 1;
            patch.pos = { [me]: from };
          } else {
            if (card[0] !== 'p' && CDL_SHORT[to]) {
              mv.via = to;
              to = CDL_SHORT[to][0];
            }
            if (to === CDL_N - 1) {
              mv.to = CDL_N;
              patch.pos = { [me]: CDL_N };
              patch.status = 'done';
              patch.winner = me;
            } else {
              mv.to = to;
              patch.pos = { [me]: to };
              const gc = land(to);
              if (gc != null) {
                stuck[me] = gc;
                mv.lic = 1;
              } else if (CDL_RUSH.includes(to)) {
                mv.rush = 1;
                patch.turn = me;
              }
            }
          }
        }
        patch.mv = mv;
        patch.stuck = stuck;
        if (shuf) patch.deck = deck;
        rplc(g, patch, ['mv']);
        await upd(g, patch);
      },
    };
    /* high-detail scenery: glossy shading, named landmarks set right beside their pink squares */
    const cdlT = (x, y, s, body, flt) =>
      `<g transform="translate(${f1c(x)},${f1c(y)})${s && s !== 1 ? ` scale(${s})` : ''}"${flt ? ' filter="url(#cdl-sh)"' : ''}>${body}</g>`;
    /* shared shading: a white gloss and a soft dark shade laid over any colored shape */
    let CDL_DEFS2 = `<radialGradient id="cdl-shine" cx=".34" cy=".28" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="cdl-shade" cx=".7" cy=".8" r=".7"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="cdl-trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6B3F1C"/><stop offset=".45" stop-color="#A86A36"/><stop offset="1" stop-color="#6B3F1C"/></linearGradient>
  <linearGradient id="cdl-choc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A5A2E"/><stop offset="1" stop-color="#5A2E12"/></linearGradient>
  <linearGradient id="cdl-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8F2FF"/><stop offset="1" stop-color="#7FC8EE"/></linearGradient>
  <linearGradient id="cdl-mol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8733A"/><stop offset="1" stop-color="#6B3A14"/></linearGradient>
  <linearGradient id="cdl-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C27A"/><stop offset="1" stop-color="#D99A4A"/></linearGradient>
  <linearGradient id="cdl-mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FDDF2"/><stop offset="1" stop-color="#5FB3D6"/></linearGradient>
  <pattern id="cdl-sug" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="#fff" opacity=".7"/><circle cx="3" cy="3" r=".35" fill="#fff" opacity=".5"/></pattern>`;
    /* glossy ball / dome helpers */
    const gBall = (x, y, r, c) =>
      `<circle cx="${f1c(x)}" cy="${f1c(y)}" r="${f1c(r)}" fill="${c}"/><circle cx="${f1c(x)}" cy="${f1c(y)}" r="${f1c(r)}" fill="url(#cdl-shade)"/><circle cx="${f1c(x)}" cy="${f1c(y)}" r="${f1c(r)}" fill="url(#cdl-shine)"/>`;
    const gDrop = (x, y, r, c) => {
      const d = `M${f1c(x - r)} ${f1c(y)}a${f1c(r)} ${f1c(r * 1.2)} 0 0 1 ${f1c(r * 2)} 0z`;
      return `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#cdl-sug)"/><path d="${d}" fill="url(#cdl-shade)"/><path d="${d}" fill="url(#cdl-shine)"/>`;
    };
    /* name tags on a little ribbon, drawn above the track so they always read */
    const cdlLabel = (x, y, t) => {
      const w = t.length * 3.62 + 8;
      return `<g transform="translate(${f1c(x)},${f1c(y)})"><path d="M${f1c(-w / 2 - 4)} -4.6l3 4.6-3 4.6h${f1c(w + 8)}l-3-4.6 3-4.6z" fill="#E0559A"/><rect x="${f1c(-w / 2)}" y="-5.2" width="${f1c(w)}" height="10.4" rx="2.4" fill="#fff" stroke="#E0559A" stroke-width="1"/><text y="2.4" text-anchor="middle" font-family="Lavi Text,sans-serif" font-weight="900" font-size="6.4" fill="#B0175E" letter-spacing=".2">${t}</text></g>`;
    };
    const CDL_SCN = {
      plumTree: () => `<ellipse cy="17" rx="16" ry="2.6" fill="#000" opacity=".15"/>
    <path d="M-3 17h6l-1-15c2-2 5-3 7-6l-1-1c-2 2-4 3-6 4l-.6-5h-2.8l-.4 6c-2-1-4-3-5-5l-1.4.8c1.6 3 4 5 5.4 6z" fill="url(#cdl-trunk)"/>
    <path d="M-1 6v9M1.2 4v11" stroke="#5A3416" stroke-width=".5" opacity=".6"/>
    ${[
      [-10, -4, 8],
      [10, -4, 8],
      [0, -10, 10],
      [-6, -14, 6.4],
      [7, -14, 6.4],
      [0, -1, 7],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3E9A35"/>`)
      .join('')}
    ${[
      [-10, -4, 8],
      [10, -4, 8],
      [0, -10, 10],
      [-6, -14, 6.4],
      [7, -14, 6.4],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r - 1.2}" fill="#5DBB4A"/><circle cx="${x}" cy="${y}" r="${r - 1.2}" fill="url(#cdl-shine)"/>`,
      )
      .join('')}
    ${[
      [-11, -5],
      [-4, -9],
      [5, -12],
      [11, -3],
      [-6, 0],
      [3, -3],
      [-1, -17],
      [8, -8],
      [-12, -12],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y - 2.4}q1.4-1.6 2.6-1" stroke="#2E7A28" stroke-width=".7" fill="none"/>${gBall(x, y, 2.4, '#7B3FB0')}`,
      )
      .join('')}
    <g transform="translate(-14,10)"><path d="M0-6a2.6 2.6 0 1 1 .01 0zM-3-2h6l1 3-2 .4-.6 3.6h-1l-.6-2.6-.6 2.6h-1l-.6-3.6-2-.4z" fill="#C98A4B"/><circle cx="-.9" cy="-6.6" r=".4" fill="#3A2210"/><circle cx=".9" cy="-6.6" r=".4" fill="#3A2210"/><path d="M-2 0h4" stroke="#fff" stroke-width=".6" stroke-dasharray=".8 .8"/></g>`,
      cane: (h, c, flip) => {
        const d = `M0 ${h}V${-h * 0.55}a4.6 4.6 0 0 1 9.2 0v2`;
        return `<g${flip ? ' transform="scale(-1,1)"' : ''}><path d="${d}" stroke="#B8B0B4" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="3.8" fill="none" stroke-dasharray="2.1 2.3"/><path d="M-.9 ${h}V${-h * 0.55}" stroke="#fff" stroke-width=".7" opacity=".7"/></g>`;
      },
      mint: r =>
        `<circle r="${r + 0.6}" fill="#C9C0C4"/><circle r="${r}" fill="#fff"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M0 0L${f1c(Math.cos(k * 0.785) * r)} ${f1c(Math.sin(k * 0.785) * r)}Q${f1c(Math.cos(k * 0.785 + 0.2) * r * 0.8)} ${f1c(Math.sin(k * 0.785 + 0.2) * r * 0.8)} ${f1c(Math.cos(k * 0.785 + 0.39) * r)} ${f1c(Math.sin(k * 0.785 + 0.39) * r)}Z" fill="#E8333C"/>`).join('')}<circle r="${r}" fill="url(#cdl-shine)"/><path d="M-${r + 0.4} 0l-${f1c(r * 0.7)}-${f1c(r * 0.5)}v${f1c(r)}zM${r + 0.4} 0l${f1c(r * 0.7)}-${f1c(r * 0.5)}v${f1c(r)}z" fill="#fff" opacity=".85"/>`,
      mintLeaf: () =>
        `<path d="M0 0c-6-1-8-6-6-9 3 1 6 4 6 9zM0 0c5-2 8-6 6-9-3 1-6 4-6 9z" fill="#3FAE5A"/><path d="M0 0l-4-6M0 0l4-6" stroke="#2A7F3C" stroke-width=".5"/>`,
      gumMts:
        () => `<path d="M-56 18L-34-10-22 2-6-22 12 0 26-12 52 18z" fill="url(#cdl-mtn)"/><path d="M-34-10l-5 7 3.4.4 1.6-2.6 2.6 2.4zM-6-22l-6 9 3.6.6 2.4-3.4 3 3.4zM26-12l-4 6 3 .4 1.4-2 2 1.6z" fill="#fff"/>
    ${[
      [-44, 14, '#E8333C', 6],
      [-31, 10, '#F7C52A', 7.4],
      [-18, 14, '#2EA94E', 6],
      [-6, 8, '#8E4CC9', 8.6],
      [8, 14, '#F48A1F', 6.4],
      [20, 9, '#2F7FDB', 7.4],
      [33, 14, '#FF5FA2', 6.4],
      [44, 12, '#2EA94E', 5.4],
      [-26, 17, '#2F7FDB', 4.6],
      [0, 17, '#FF5FA2', 4.6],
      [27, 17, '#F7C52A', 4.6],
    ]
      .map(([x, y, c, r]) => gDrop(x, y, r, c))
      .join('')}`,
      swamp:
        () => `<path d="M-40 4c4-10 22-12 40-10s38 2 40 10-14 10-40 10-44-2-40-10z" fill="#4E2A0E"/><path d="M-36 4c4-8 20-9 36-8s34 2 36 8-12 7-36 7-40-1-36-7z" fill="url(#cdl-mol)"/>
    <path d="M-26 2q5-3 10 0t10 0M6 5q5-3 10 0t10 0" stroke="#D99A5E" stroke-width="1" fill="none" opacity=".8"/>
    ${[
      [-14, 1, 2.2],
      [14, 2, 1.7],
      [24, -1, 1.3],
      [-24, 5, 1.4],
      [2, 6, 1],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="#B8733A" stroke="#E2A86E" stroke-width=".6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${f1c(r * 0.3)}" fill="#fff" opacity=".6"/>`,
      )
      .join('')}
    <g transform="translate(-4,-3)"><path d="M-10 2q10-12 20 0" stroke="#8A4F1E" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M-10 2q10-12 20 0" stroke="#C47F3A" stroke-width="3" fill="none" stroke-linecap="round"/>${[
      [-7, -1],
      [-3, -4],
      [2, -4.4],
      [6, -2],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".55" fill="#fff"/>`)
      .join('')}<path d="M-8 1v4M8 1v4" stroke="#8A4F1E" stroke-width="1.6"/></g>
    ${[
      [-34, -2],
      [-30, -4],
      [33, -1],
      [29, -3],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y + 6}V${y - 6}" stroke="#4FA33A" stroke-width=".9"/><rect x="${x - 1.2}" y="${y - 8}" width="2.4" height="5" rx="1.2" fill="#6B3A14"/>`,
      )
      .join('')}`,
      nutHouse: () => `<ellipse cy="17" rx="22" ry="2.4" fill="#000" opacity=".15"/>
    <path d="M-16 17V-1h32v18z" fill="url(#cdl-wall)"/><path d="M-16 17V-1h32v18z" fill="url(#cdl-brit)"/>
    <path d="M-21 1L0-18 21 1z" fill="#A85A1E"/><path d="M-21 1L0-18 21 1" stroke="#fff" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
    <path d="M-20 1.6q2 3 4 0t4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${[
      [-10, -6],
      [-4, -11],
      [4, -11],
      [10, -6],
      [0, -6],
    ]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${CDL_COL[i]}"/>`)
      .join('')}
    <rect x="9" y="-17" width="5.6" height="10" fill="#C98A4B"/><rect x="8.4" y="-18" width="6.8" height="2" fill="#fff"/><path d="M11.8-20q-3-3 0-6t0-6" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/>
    <path d="M-4.4 17V8a4.4 4.4 0 0 1 8.8 0v9z" fill="#7A3410"/><path d="M-4.4 17V8a4.4 4.4 0 0 1 8.8 0" stroke="#FF8DC1" stroke-width="1.2" fill="none"/><circle cx="2.4" cy="12" r=".8" fill="#F7C52A"/>
    ${[-10, 10].map(x => `<rect x="${x - 3.6}" y="2" width="7.2" height="7" rx="1.2" fill="#BFE8FF" stroke="#fff" stroke-width="1.2"/><path d="M${x} 2v7M${x - 3.6} 5.5h7.2" stroke="#fff" stroke-width=".8"/><path d="M${x - 3.6} 2q1.8 3 0 7M${x + 3.6} 2q-1.8 3 0 7" stroke="#FF8DC1" stroke-width="1.2" fill="none"/>`).join('')}
    ${[
      [-12, 13.6],
      [-7, 14.6],
      [8, 14],
      [12.6, 13.4],
    ]
      .map(
        ([x, y]) =>
          `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.1" fill="#8A5A2E"/><path d="M${x - 1} ${y}h2" stroke="#C98A4B" stroke-width=".4"/>`,
      )
      .join('')}
    ${[-32, -28, -24, 24, 28, 32].map(x => `<path d="M${x - 2} 17l2-7 2 7z" fill="#F7C52A"/><path d="M${x - 1.3} 14.6l1.3-4.6 1.3 4.6z" fill="#F48A1F"/><path d="M${x - 0.6} 11.6l.6-1.6.6 1.6z" fill="#fff"/>`).join('')}<path d="M-34 13.6H-22M22 13.6H34" stroke="#fff" stroke-width=".9"/>`,
      licTree:
        h => `<ellipse cy="${h}" rx="6" ry="1.4" fill="#000" opacity=".15"/><path d="M0 ${h}C-5 ${h * 0.5} 5 ${h * 0.1} 0 -${h * 0.3}" stroke="#141012" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M0 ${h}C-5 ${h * 0.5} 5 ${h * 0.1} 0 -${h * 0.3}" stroke="#4A3E44" stroke-width="4.4" fill="none" stroke-dasharray=".9 2.2"/>
    ${[
      [-1, -11, -13],
      [1, 11, -13],
      [0, 2, -16],
    ]
      .map(
        ([s, ex, ey]) =>
          `<path d="M0-${h * 0.3}q${ex * 0.4} -3 ${ex} ${ey}" stroke="#141012" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
      )
      .join('')}
    ${[
      [-11, -13 - h * 0.3],
      [11, -13 - h * 0.3],
      [2, -16 - h * 0.3],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${f1c(y)}" r="3.4" fill="#141012"/><circle cx="${x}" cy="${f1c(y)}" r="2.4" fill="none" stroke="#E8333C" stroke-width="1.1" stroke-dasharray="2.4 1.2"/><circle cx="${x}" cy="${f1c(y)}" r="1" fill="#FF8DC1"/>`,
      )
      .join('')}`,
      licWheel: () =>
        `<circle r="5" fill="#141012"/><path d="M0 0m-3.6 0a3.6 3.6 0 1 1 7.2 0a2.6 2.6 0 1 1-5.2 0a1.4 1.4 0 1 1 2.8 0" stroke="#4A3E44" stroke-width="1" fill="none"/><circle r="1" fill="#FF5FA2"/>`,
      falls:
        () => `<path d="M-20 16c0-6 4-8 20-8s20 2 20 8z" fill="#5A2E12"/><ellipse cy="13" rx="19" ry="4.4" fill="url(#cdl-choc)"/>
    <path d="M-16-12h24l4 6v8h-30z" fill="#C98A4B"/><path d="M-16-12h24l4 6" stroke="#E8B26A" stroke-width="1.6" fill="none"/>${[
      [-12, -6],
      [-4, -8],
      [4, -5],
    ]
      .map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="3" rx=".6" fill="#B5751D"/>`)
      .join('')}
    <path d="M-8 0q-1 7 0 13h12q1-6 0-13z" fill="url(#cdl-choc)"/><path d="M-5 0q-.6 7 0 13M-1 0v13M2.4 0q.6 7 0 13" stroke="#B87443" stroke-width=".9" fill="none"/>
    <path d="M-12 12q2-3 4 0M6 12q2-3 4 0" stroke="#B87443" stroke-width="1" fill="none"/>${[
      [-14, 9],
      [12, 10],
      [-6, 9],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#7A4420"/>`)
      .join('')}`,
      lolly: (r, c, h) =>
        `<path d="M0 0v${h}" stroke="#D8D0D4" stroke-width="${f1c(r * 0.32)}" stroke-linecap="round"/><path d="M0 0v${h}" stroke="#fff" stroke-width="${f1c(r * 0.18)}" stroke-linecap="round"/><circle cy="-${r * 0.2}" r="${r}" fill="${c}"/><path d="M0-${r * 0.2}m-${f1c(r * 0.74)} 0a${f1c(r * 0.74)} ${f1c(r * 0.74)} 0 0 1 ${f1c(r * 1.48)} 0a${f1c(r * 0.5)} ${f1c(r * 0.5)} 0 0 1-${f1c(r)} 0a${f1c(r * 0.25)} ${f1c(r * 0.25)} 0 0 1 ${f1c(r * 0.5)} 0" stroke="#fff" stroke-width="${f1c(r * 0.2)}" fill="none" opacity=".92"/><circle cy="-${r * 0.2}" r="${r}" fill="url(#cdl-shade)"/><circle cy="-${r * 0.2}" r="${r}" fill="url(#cdl-shine)"/>`,
      grass: () =>
        `<path d="M-4 0l1-4 1 4M0 0l1.4-5 1 5M3 0l1-3.4 1 3.4" stroke="#3FAE5A" stroke-width="1" fill="none" stroke-linecap="round"/>`,
      iceSea:
        () => `<path d="M-50 2c2-10 30-14 50-14s50 6 50 14-22 14-50 14-52-4-50-14z" fill="#fff"/><path d="M-46 2c2-8 28-11 46-11s46 5 46 11-20 11-46 11-48-3-46-11z" fill="url(#cdl-water)"/>
    <path d="M-38 4q4-3 8 0t8 0t8 0t8 0M6 7q4-3 8 0t8 0t8 0t8 0" stroke="#fff" stroke-width="1.3" fill="none" opacity=".9"/>
    ${[
      [-28, 0, '#FFC2D9', 7],
      [-16, -2, '#FFF4DE', 5.6],
      [28, -1, '#C9A0DC', 7],
      [38, 3, '#FFF4DE', 4.6],
      [16, 4, '#A8E6B8', 4.4],
    ]
      .map(
        ([x, y, c, r]) =>
          `<path d="M${x - r} ${y + 3}a${r} ${r} 0 0 1 ${r * 2} 0q-${f1c(r * 0.5)} 2.4-${r} 0t-${r} 0z" fill="${c}"/><path d="M${x - r} ${y + 3}a${r} ${r} 0 0 1 ${r * 2} 0z" fill="url(#cdl-shine)"/>`,
      )
      .join('')}
    <g transform="translate(2,-4) rotate(-10)"><path d="M-9 3h18l-9 10z" fill="#E2A24C"/><path d="M-6 5l6 6M0 4l5 5M-3 7l6-4M3 8l-6-4" stroke="#B5751D" stroke-width=".6"/>${gBall(0, 0, 5.6, '#FFC2D9')}<path d="M0-5v-12" stroke="#B5751D" stroke-width=".8"/><path d="M0-17l8 6h-8z" fill="#F2D6A2" stroke="#D9B47A" stroke-width=".5"/>${gBall(1.4, -5.6, 1.5, '#E8333C')}</g>
    <path d="M-42-6l4-3 4 3" stroke="#fff" stroke-width="1" fill="none"/>`,
      cupcake: (
        c,
        w,
      ) => `<ellipse cy="14.4" rx="10" ry="1.6" fill="#000" opacity=".15"/><path d="M-9 2h18l-3 12h-12z" fill="${w || '#F4A3C5'}"/><path d="M-6.6 2l1 12M-2.4 2l.4 12M2 2l-.2 12M6 2l-.8 12" stroke="#000" stroke-opacity=".12" stroke-width="1.2"/>
    <path d="M-11 3c-2-6 3-9 6-8 1-5 9-5 10 0 3-1 8 2 6 8z" fill="${c || '#FFF4DE'}"/><path d="M-11 3c-2-6 3-9 6-8 1-5 9-5 10 0 3-1 8 2 6 8z" fill="url(#cdl-shine)"/>${gBall(0, -8.4, 2.6, '#E8333C')}<path d="M0-11q1-3 3-3" stroke="#2EA94E" stroke-width=".8" fill="none"/>
    <path d="M-2.2 14V9.4a2.2 2.2 0 0 1 4.4 0V14z" fill="#8A3B12"/><rect x="-7.4" y="6" width="3.4" height="3.4" rx=".8" fill="#BFE8FF" stroke="#fff" stroke-width=".7"/><rect x="4" y="6" width="3.4" height="3.4" rx=".8" fill="#BFE8FF" stroke="#fff" stroke-width=".7"/>
    ${[
      [-6, -1, '#2F7FDB'],
      [-2, -3, '#F7C52A'],
      [4, -1, '#2EA94E'],
      [7, -3, '#8E4CC9'],
      [1, 0, '#E8333C'],
    ]
      .map(
        ([x, y, cc]) =>
          `<rect x="${x}" y="${y}" width="2.4" height=".9" rx=".45" fill="${cc}" transform="rotate(30 ${x} ${y})"/>`,
      )
      .join('')}`,
      cotton: c =>
        `<ellipse cy="14" rx="7" ry="1.4" fill="#000" opacity=".12"/><path d="M0 14v-12" stroke="#E2C8A2" stroke-width="2.2" stroke-linecap="round"/><path d="M-.6 14v-12" stroke="#fff" stroke-width=".6" opacity=".6"/>${[
          [-5, -2, 6],
          [5, -2, 6],
          [0, -8, 7],
          [-3, -12, 4.4],
          [4, -11, 4.4],
        ]
          .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
          .join('')}<circle cx="-2" cy="-9" r="7" fill="url(#cdl-shine)"/>`,
      jelly: () =>
        `<ellipse cy="4" rx="12" ry="6.4" fill="#3E9A35"/><ellipse cx="-2" cy="1" rx="9" ry="5.4" fill="#5DBB4A"/><ellipse cx="-2" cy="1" rx="9" ry="5.4" fill="url(#cdl-shine)"/>${[
          [-7, 2, '#E8333C', 20],
          [-2, -1, '#F7C52A', -30],
          [3, 3, '#8E4CC9', 10],
          [6, 0, '#F48A1F', -15],
          [0, 4, '#2F7FDB', 40],
          [-5, -2, '#FF5FA2', 60],
        ]
          .map(
            ([x, y, c, r]) =>
              `<ellipse cx="${x}" cy="${y}" rx="2.3" ry="1.4" fill="${c}" transform="rotate(${r} ${x} ${y})"/><ellipse cx="${x - 0.6}" cy="${y - 0.5}" rx=".8" ry=".4" fill="#fff" opacity=".7" transform="rotate(${r} ${x} ${y})"/>`,
          )
          .join('')}`,
      wrap: (c, r) =>
        `<g transform="rotate(${r})"><path d="M-9-3.4l3.6 3.4-3.6 3.4zM9-3.4l-3.6 3.4 3.6 3.4z" fill="${c}"/><path d="M-9-3.4l3.6 3.4-3.6 3.4zM9-3.4l-3.6 3.4 3.6 3.4z" fill="#fff" opacity=".25"/><ellipse rx="5" ry="3.6" fill="${c}"/><ellipse rx="5" ry="3.6" fill="url(#cdl-shine)"/><path d="M-3-1.2q3 2 6 0" stroke="#fff" stroke-width=".8" fill="none" opacity=".8"/></g>`,
      flower: c =>
        `${[0, 1, 2, 3, 4].map(k => `<circle cx="${f1c(Math.cos(k * 1.256) * 2.6)}" cy="${f1c(Math.sin(k * 1.256) * 2.6)}" r="2" fill="${c}"/>`).join('')}<circle r="1.4" fill="#F7C52A"/><circle r="1.4" fill="url(#cdl-shine)"/>`,
      mallow: () =>
        `<ellipse cy="5.6" rx="15" ry="1.8" fill="#000" opacity=".12"/>${[
          [-6, -4, 12, 9, '#fff'],
          [3, -8, 10, 8, '#FFE3F1'],
          [-13, -1, 9, 7, '#FFF4DE'],
        ]
          .map(
            ([x, y, w, h, c]) =>
              `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${f1c(h * 0.42)}" fill="${c}" stroke="#E6D6DE" stroke-width=".7"/><rect x="${x + 1}" y="${y + 0.8}" width="${w - 2}" height="${f1c(h * 0.35)}" rx="${f1c(h * 0.18)}" fill="#fff" opacity=".8"/>`,
          )
          .join('')}`,
      cloud: () =>
        `<g opacity=".97"><circle cx="-8" cy="2" r="6" fill="#FFD1E8"/><circle cx="0" cy="-2" r="8" fill="#FFE3F1"/><circle cx="9" cy="2" r="6" fill="#E3D6FF"/><rect x="-14" y="2" width="29" height="6" rx="3" fill="#FFE3F1"/><circle cx="-2" cy="-4" r="5" fill="url(#cdl-shine)"/></g>`,
      donut: () =>
        `<ellipse cy="6.6" rx="7" ry="1.4" fill="#000" opacity=".15"/><circle r="6.6" fill="#D99A55"/><path d="M-5.8-1a5.9 5.9 0 0 1 11.6 0c-1 1.6-2 .4-3 1.4s-2-.6-3 .4-2-.4-3 .4-1.2-1.6-2.6-2.2z" fill="#FF8DC1"/><path d="M-5.8-1a5.9 5.9 0 0 1 11.6 0" fill="url(#cdl-shine)"/><circle r="2.1" fill="#A8E59A" stroke="#C98A4B" stroke-width=".6"/>${[
          [-3, -3.6, '#fff'],
          [2, -4.4, '#2F7FDB'],
          [4, -1.6, '#F7C52A'],
          [-4.6, -1.4, '#2EA94E'],
        ]
          .map(([x, y, c]) => `<rect x="${x}" y="${y}" width="1.8" height=".7" rx=".35" fill="${c}"/>`)
          .join('')}`,
    };
    function cdlScenery() {
      const S = CDL_SCN;
      let o = '',
        L = '';
      /*
       * gap A: cupcake cottages by START, the Gingerbread Plum Tree beside square 9, Peppermint
       * Forest wrapping the first turn (square 20)
       */
      o +=
        cdlT(64, 374, 0.95, S.cupcake('#FFF4DE', '#F4A3C5'), 1) +
        cdlT(90, 372, 0.8, S.cupcake('#C9F2D6', '#9FD8F5'), 1) +
        cdlT(110, 378, 1, S.flower('#FF5FA2')) +
        cdlT(48, 380, 1, S.flower('#8E4CC9'));
      o += cdlT(176, 377, 1, S.donut(), 1) + cdlT(208, 369, 1.12, S.plumTree(), 1) + cdlT(236, 378, 0.7, S.jelly());
      o += [
        [258, 7, '#E8333C'],
        [267, 10, '#2EA94E', 1],
        [278, 6, '#E8333C'],
        [288, 9, '#E8333C', 1],
        [298, 7, '#2EA94E'],
        [308, 10, '#E8333C', 1],
      ]
        .map(([x, h, c, fl]) => cdlT(x, 373, 1, S.cane(h, c, fl), 1))
        .join('');
      o +=
        cdlT(318, 372, 1, S.mint(5.4), 1) +
        cdlT(331, 379, 1, S.mint(3.6), 1) +
        cdlT(252, 381, 1, S.mint(3.2), 1) +
        cdlT(284, 383, 1, S.mintLeaf()) +
        cdlT(304, 384, 0.8, S.mintLeaf());
      L += cdlLabel(170, 383.5, 'Gingerbread Plum Tree') + cdlLabel(286, 355, 'Peppermint Forest');
      /* gap B: Gumdrop Mountains around Gumdrop Pass and square 42, Molasses Swamp on the right */
      o += cdlT(86, 316, 0.92, S.gumMts(), 1);
      o +=
        cdlT(258, 314, 0.86, S.swamp()) +
        cdlT(318, 320, 1, S.flower('#F48A1F')) +
        cdlT(206, 322, 1, S.grass()) +
        cdlT(222, 320, 1, S.grass());
      L += cdlLabel(92, 300, 'Gumdrop Mountains') + cdlLabel(258, 327, 'Molasses Swamp');
      /* gap C: Licorice Forest by the licorice square 86, Chocolate Falls, Peanut Brittle House beside square 69 */
      o +=
        cdlT(62, 254, 1, S.licTree(10), 1) +
        cdlT(82, 257, 0.82, S.licTree(9), 1) +
        cdlT(100, 252, 0.72, S.licTree(8), 1) +
        cdlT(116, 262, 1, S.licWheel()) +
        cdlT(50, 266, 0.8, S.licWheel());

      o += cdlT(290, 252, 1.05, S.nutHouse(), 1);
      L += cdlLabel(86, 268, 'Licorice Forest') + cdlLabel(214, 266, 'Peanut Brittle House');
      /* gap D: Lollipop Woods by square 92, a cupcake village, a marshmallow meadow */
      o +=
        [
          [66, 202, 3.8, '#8E4CC9', 7],
          [80, 197, 6, '#FF5FA2', 10],
          [97, 191, 4.8, '#F7C52A', 12],
          [112, 198, 5.6, '#2F7FDB', 9],
          [128, 192, 4.4, '#2EA94E', 12],
          [143, 199, 5.2, '#F48A1F', 9],
          [156, 193, 3.6, '#E8333C', 10],
        ]
          .map(([x, y, r, c, h]) => cdlT(x, y, 1, S.lolly(r, c, h), 1))
          .join('') +
        cdlT(90, 208, 1, S.grass()) +
        cdlT(120, 208, 1, S.grass());
      o +=
        cdlT(194, 198, 0.9, S.cupcake('#FFC2D9', '#BFE8FF'), 1) +
        cdlT(216, 195, 0.78, S.cupcake('#FFF4DE', '#F7C52A'), 1) +
        cdlT(234, 201, 0.66, S.cupcake('#D9C8FF', '#FF8DC1'), 1);
      o +=
        cdlT(266, 199, 1, S.mallow(), 1) +
        cdlT(296, 200, 0.8, S.jelly()) +
        cdlT(316, 194, 1, S.flower('#2F7FDB')) +
        cdlT(250, 186, 1, S.flower('#FF5FA2'));
      L += cdlLabel(110, 180, 'Lollipop Woods');
      /* gap E: cotton candy grove, the Ice Cream Sea beside square 102, a mint garden */
      o +=
        cdlT(70, 140, 1, S.cotton('#FFC2D9')) +
        cdlT(88, 143, 0.85, S.cotton('#BFE8FF')) +
        cdlT(106, 139, 0.95, S.cotton('#D9C8FF')) +
        cdlT(124, 144, 0.8, S.cotton('#FFF4DE')) +
        cdlT(146, 147, 1, S.wrap('#E8333C', -20), 1);
      o += cdlT(226, 138, 0.92, S.iceSea());
      o += cdlT(296, 138, 1, S.mint(6), 1) + cdlT(316, 134, 1, S.mint(4.4), 1) + cdlT(308, 148, 1, S.mintLeaf());
      L += cdlLabel(228, 153.5, 'Ice Cream Sea');
      /* top band, sky, edges, bottom border */
      o +=
        cdlExtras(0) +
        cdlT(176, 92, 0.7, S.cotton('#FFC2D9')) +
        cdlT(192, 94, 0.6, S.cotton('#BFE8FF')) +
        cdlT(300, 93, 0.8, S.mallow()) +
        cdlT(334, 92, 1, S.lolly(4.4, '#2EA94E', 9), 1);
      o += cdlT(140, 22, 1, S.cloud()) + cdlT(318, 82, 0.8, S.cloud()) + cdlT(110, 74, 0.7, S.cloud());
      o += [
        [12, 250, '#F7C52A', 30],
        [348, 300, '#8E4CC9', -30],
        [12, 140, '#2F7FDB', 10],
        [350, 212, '#E8333C', 20],
        [120, 422, '#F48A1F', -10],
        [230, 424, '#2F7FDB', 15],
      ]
        .map(([x, y, c, r]) => cdlT(x, y, 1, S.wrap(c, r), 1))
        .join('');
      o += [30, 70, 165, 200, 265, 300, 336]
        .map((x, i) =>
          cdlT(x, 423, 0.9, S.flower(['#FF5FA2', '#8E4CC9', '#2F7FDB', '#F48A1F', '#E8333C', '#2EA94E', '#F7C52A'][i])),
        )
        .join('');
      CDL_LABELS = L;
      return o;
    }
    let CDL_LABELS = '';
    function cdlCastle() {
      return `<g transform="translate(${CDL_CASTLE[0] + 6},${CDL_CASTLE[1] + 2}) scale(.8)" filter="url(#cdl-sh)">
  <path d="M-46 30a46 30 0 0 1 92 0" stroke="url(#cdl-rb)" stroke-width="5" fill="none" opacity=".55" transform="translate(0,-34)"/>
  <ellipse cy="30" rx="40" ry="5" fill="#BFE8FF" stroke="#fff"/>
  <path d="M-30 28V-2h60v30z" fill="#FFB6D9"/><path d="M-30 28V-2h60v30z" fill="url(#cdl-shade)"/><path d="M-30-2h60v4c-4 4-6-2-10 2s-6-2-10 2-6-2-10 2-6-2-10 2-6-2-10 2-4-2-10 0z" fill="#fff"/>
  ${[-30, -20, -10, 0, 10, 20].map(x => `<rect x="${x}" y="-8" width="6" height="7" fill="#FFB6D9"/>${gBall(x + 3, -9, 1.7, CDL_COL[((x + 30) / 10) % 6])}`).join('')}
  ${[
    [-36, -24, '#8E4CC9'],
    [24, -24, '#2F7FDB'],
  ]
    .map(
      ([x, y, c]) =>
        `<rect x="${x}" y="${y}" width="12" height="52" rx="2" fill="#FFC9E3"/><rect x="${x}" y="${y}" width="12" height="52" rx="2" fill="url(#cdl-shade)"/><path d="M${x} ${y + 6}h12" stroke="#fff" stroke-width="2" stroke-dasharray="2.4 1.6"/><path d="M${x - 2} ${y}l8-15 8 15z" fill="${c}"/><path d="M${x + 2} ${y - 6}l4-8 4 8z" fill="#fff" opacity=".25"/>${gBall(x + 6, y - 16, 2, '#F7C52A')}<rect x="${x + 3.6}" y="${y + 12}" width="4.8" height="7" rx="2.4" fill="#BFE8FF" stroke="#fff"/>`,
    )
    .join('')}
  <rect x="-9" y="-34" width="18" height="62" rx="2" fill="#FFD6EA"/><path d="M-9-28h18" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 2"/>
  <path d="M-12-34l12-20 12 20z" fill="#E8333C"/><path d="M-12-34l12-20 12 20" stroke="#fff" stroke-width="1" fill="none" stroke-dasharray="2 2"/><path d="M0-54v-7" stroke="#8A5A2E" stroke-width="1"/><path d="M0-61h8l-2.4 2.6 2.4 2.6H0z" fill="#F7C52A"/>
  <circle cy="-16" r="4.4" fill="#BFE8FF" stroke="#fff" stroke-width="1.2"/><path d="M-1.6-17.4q1.6-1.4 3.2 0" stroke="#fff" stroke-width=".8" fill="none"/>
  <path d="M-8 28V12a8 8 0 0 1 16 0v16z" fill="#B5651D"/><path d="M-8 28V12a8 8 0 0 1 16 0" stroke="#F7C52A" stroke-width="1.4" fill="none"/><path d="M0 4v24" stroke="#8A3B12" stroke-width=".8"/>
  ${[-26, -19, 19, 26].map((x, i) => gDrop(x, 8, 3, CDL_COL[i + 1])).join('')}
  ${[
    [-48, 24],
    [48, 24],
  ]
    .map(([x, y]) => `<g transform="translate(${x},${y})">${CDL_SCN.lolly(4.4, '#FF5FA2', 8)}</g>`)
    .join('')}</g>`;
    }
    /* Modern Candy Land: gummy bears, sour straws, cotton candy, fondue, bubble gum, cookies */
    const CDL_PICS = {
      classic: {
        9: ['tree', 'Gingerbread Plum Tree'],
        20: ['mint', 'Peppermint Forest'],
        42: ['gum', 'Gumdrop Mountains'],
        69: ['nut', 'Peanut Brittle House'],
        92: ['lolly', 'Lollipop Woods'],
        102: ['ice', 'Ice Cream Sea'],
      },
      modern: {
        9: ['bear', 'Gummy Bear Grove'],
        20: ['straw', 'Sour Straw Forest'],
        42: ['cotton', 'Cotton Candy Mountains'],
        69: ['cookie', 'Cookie Cottage'],
        92: ['lolly', 'Lollipop Woods'],
        102: ['ice', 'Ice Cream Sea'],
      },
    };
    const CDL_WORDS = {
      classic: { stuck: 'licorice', Stuck: 'Licorice', pass: 'Gumdrop Pass', sq: 'black licorice square' },
      modern: { stuck: 'gum', Stuck: 'Bubble gum', pass: 'Cotton Candy Pass', sq: 'pink bubble gum square' },
    };
    let CDL_TH = 'classic';
    function cdlUse(g) {
      CDL_TH = g && g.th === 'modern' ? 'modern' : 'classic';
      const P2 = CDL_PICS[CDL_TH];
      Object.keys(CDL_PIC).forEach(k => (CDL_PIC[k] = P2[k]));
      CDL_SHORT[34][1] = CDL_WORDS[CDL_TH].pass;
    }
    const cdlW = k => CDL_WORDS[CDL_TH][k];
    /* modern card / square icons */
    const gumBear = (c, s) =>
      `<g fill="${c}" fill-opacity=".9" stroke="#000" stroke-opacity=".18" stroke-width=".5"><circle cx="-4" cy="-8.4" r="2.4"/><circle cx="4" cy="-8.4" r="2.4"/><circle cx="-6.4" cy="0" r="2.5"/><circle cx="6.4" cy="0" r="2.5"/><circle cx="-4" cy="9.4" r="2.8"/><circle cx="4" cy="9.4" r="2.8"/><ellipse cy="3.6" rx="6.2" ry="7"/><circle cy="-4.6" r="5.2"/></g><ellipse cx="-2" cy="-6.4" rx="1.6" ry="2.4" fill="#fff" opacity=".55"/><ellipse cx="-2.4" cy="2" rx="1.6" ry="3.4" fill="#fff" opacity=".35"/><circle cx="-1.8" cy="-4.4" r=".7" fill="#000" opacity=".35"/><circle cx="1.8" cy="-4.4" r=".7" fill="#000" opacity=".35"/><ellipse cy="-2.4" rx="1.2" ry=".8" fill="#000" opacity=".2"/>`;
    const sourStraw = (h, cols, a) => {
      const w = 5.4,
        sw = w / cols.length;
      return `<g transform="rotate(${a || 0})">${cols.map((c, i) => `<rect x="${f1c(-w / 2 + i * sw)}" y="${-h}" width="${f1c(sw + 0.05)}" height="${h}" fill="${c}"/>`).join('')}<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="url(#cdl-sug)"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="url(#cdl-shine)" opacity=".7"/><path d="M${-w / 2} ${-h}l${w} -1.6" stroke="#fff" stroke-width=".6" opacity=".8"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".4"/></g>`;
    };
    const SS = [
      ['#E8333C', '#F7C52A', '#2EA94E', '#2F7FDB'],
      ['#FF5FA2', '#F48A1F', '#F7C52A', '#8E4CC9'],
      ['#2EA94E', '#2F7FDB', '#8E4CC9', '#E8333C'],
    ];
    Object.assign(CDL_ICON, {
      bear: gumBear('#E8333C'),
      straw: `<g transform="translate(-5,10)">${sourStraw(20, SS[0], -14)}</g><g transform="translate(0,11)">${sourStraw(22, SS[1], 0)}</g><g transform="translate(5,10)">${sourStraw(19, SS[2], 14)}</g>`,
      cotton: `<path d="M-2.6 2L0 12 2.6 2z" fill="#fff" stroke="#D8C8D0" stroke-width=".5"/><path d="M-1.6 4l3.2 1.4M-1 7l2 1" stroke="#9FD8F5" stroke-width=".8"/>${[
        [-4, -2, 4.4, '#FFB3D9'],
        [4, -2, 4.4, '#A9D8FF'],
        [0, -6, 5.4, '#FFC9E6'],
        [-2, 1, 3.4, '#D3B8FF'],
        [3, 1, 3.4, '#FFB3D9'],
      ]
        .map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
        .join('')}<circle cx="-2" cy="-6" r="3" fill="#fff" opacity=".5"/>`,
      cookie: `<path d="M0-10a10 10 0 1 0 9.2 6.2a3 3 0 0 1-3.4-3.4a3 3 0 0 1-3.4-2.6z" fill="#D9A15E"/><path d="M0-10a10 10 0 1 0 9.2 6.2a3 3 0 0 1-3.4-3.4a3 3 0 0 1-3.4-2.6z" fill="url(#cdl-shine)" opacity=".5"/>${[
        [-4, -4],
        [2, -1],
        [-1, 4],
        [5, 4],
        [-6, 2],
        [1, -6],
      ]
        .map(([x, y]) => `<path d="M${x - 1.4} ${y + 1}l1.4-2.4 1.4 2.4z" fill="#4A2412"/>`)
        .join('')}`,
      gumspot: `<path d="M-7 3c-2-4 1-7 4-6 1-3 6-3 7 0 3-1 5 3 3 6-1 3-12 3-14 0z" fill="#FF7FC0"/><circle cx="2" cy="-4" r="4.4" fill="#FFB3DA" stroke="#FF7FC0" stroke-width=".6"/><circle cx="1" cy="-5.4" r="1.2" fill="#fff" opacity=".8"/>`,
    });
    /* modern scenery pieces */
    const CDL_MOD = {
      bears: () =>
        `<ellipse cy="15" rx="26" ry="2.8" fill="#000" opacity=".14"/>${[
          [-17, 6, 0.7, '#2EA94E'],
          [17, 6, 0.72, '#F7C52A'],
          [-8, 9, 0.6, '#F48A1F'],
          [9, 10, 0.58, '#F4F4F4'],
          [0, 0, 1.12, '#E8333C'],
          [-25, 10, 0.5, '#8E4CC9'],
          [25, 10, 0.5, '#FF5FA2'],
        ]
          .map(([x, y, s, c]) => `<g transform="translate(${x},${y}) scale(${s})">${gumBear(c)}</g>`)
          .join(
            '',
          )}${[-20, -2, 14].map(x => `<path d="M${x - 3} 15l1-3.4 1 3.4M${x} 15l1.2-4 1 4M${x + 3} 15l.8-3 1 3" stroke="#3FAE5A" stroke-width=".9" fill="none"/>`).join('')}`,
      straws: () => `<ellipse cy="15" rx="40" ry="2.6" fill="#000" opacity=".12"/>${[
        [-32, 15, 24, -8, 0],
        [-22, 15, 30, 4, 1],
        [-11, 15, 22, -4, 2],
        [0, 15, 32, 6, 0],
        [11, 15, 26, -6, 1],
        [22, 15, 29, 3, 2],
        [33, 15, 21, -5, 0],
      ]
        .map(([x, y, h, a, k]) => `<g transform="translate(${x},${y})">${sourStraw(h, SS[k], a)}</g>`)
        .join('')}
    <path d="M-38 10q8-14 16-2" stroke="${SS[1][0]}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-38 10q8-14 16-2" stroke="${SS[1][2]}" stroke-width="1.2" fill="none" stroke-dasharray="2 1.6"/>`,
      cottonMts: () => {
        const peak = (cx, base, h, w, cs) => {
          let o = '';
          for (let r = 0; r < 5; r++) {
            const y = base - (r * h) / 5,
              n = Math.max(1, 5 - r),
              span = w * (1 - r / 5);
            for (let i = 0; i < n; i++) {
              const x = cx - span / 2 + (n === 1 ? span / 2 : (i * span) / (n - 1));
              o += `<circle cx="${f1c(x)}" cy="${f1c(y)}" r="${f1c(w / 7 + 1.6 - r * 0.4)}" fill="${cs[(i + r) % cs.length]}"/>`;
            }
          }
          return (
            o +
            `<circle cx="${f1c(cx - w * 0.12)}" cy="${f1c(base - h * 0.62)}" r="${f1c(w / 9)}" fill="#fff" opacity=".45"/>`
          );
        };
        return `${peak(-34, 14, 26, 34, ['#FFB3D9', '#FFC9E6', '#FF9ECF'])}${peak(26, 14, 28, 36, ['#A9D8FF', '#C2E4FF', '#94CCF7'])}${peak(-4, 16, 38, 44, ['#FFC9E6', '#D3B8FF', '#FFB3D9', '#E3D3FF'])}${[
          [-46, -4],
          [44, -6],
          [-14, -20],
          [16, -10],
        ]
          .map(
            ([x, y]) =>
              `<path d="M${x} ${y - 3}v6M${x - 3} ${y}h6" stroke="#fff" stroke-width="1" stroke-linecap="round"/>`,
          )
          .join('')}`;
      },
      fondue:
        () => `<path d="M-42 4c4-10 24-13 42-11s40 3 42 11-14 11-42 11-46-2-42-11z" fill="#2A1408"/><path d="M-38 4c4-8 22-10 38-9s36 2 38 9-12 8-38 8-42-1-38-8z" fill="url(#cdl-choc)"/><path d="M-30 1q12-6 26-3" stroke="#C88A5A" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>
    ${[
      [-16, 3, 2.2],
      [18, 5, 1.6],
      [4, 7, 1.2],
      [-26, 6, 1.4],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7A4420" stroke="#B87443" stroke-width=".6"/>`)
      .join('')}
    ${[
      [-8, 2, '#fff'],
      [10, 1, '#FFE3F1'],
      [25, 4, '#fff'],
    ]
      .map(
        ([x, y, c]) =>
          `<rect x="${x - 3}" y="${y - 2.6}" width="6" height="5" rx="2" fill="${c}" stroke="#E6D6DE" stroke-width=".5" transform="rotate(12 ${x} ${y})"/><path d="M${x - 3} ${y + 1}h6" stroke="#5A2E12" stroke-width="1.6" transform="rotate(12 ${x} ${y})"/>`,
      )
      .join('')}
    ${[
      [-30, -4, -30],
      [30, -6, 25],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0 0v-16" stroke="#C9CFD7" stroke-width="1"/><path d="M-4 0c0-5 2-7 4-7s4 2 4 7c0 3-2 5-4 5s-4-2-4-5z" fill="#E8333C"/><path d="M-4 0c0 3 2 5 4 5s4-2 4-5c-2 1-6 1-8 0z" fill="#4A2412"/><path d="M-1.6-7l1.6-2.6 1.6 2.6z" fill="#2EA94E"/>${[
            [-2, -3],
            [1.6, -4],
            [0, -1],
          ]
            .map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".35" fill="#FFE3A0"/>`)
            .join('')}</g>`,
      )
      .join('')}`,
      gumball:
        () => `<ellipse cy="16" rx="12" ry="2" fill="#000" opacity=".15"/><path d="M-7 16l1.4-9h11.2l1.4 9z" fill="#E8333C"/><rect x="-2.6" y="9" width="5.2" height="3.4" rx=".8" fill="#C9CFD7"/><circle cy="10.6" r="1" fill="#8A8F98"/><rect x="-7" y="5.4" width="14" height="2.4" rx="1" fill="#C41E2A"/>
    <circle cy="-4" r="10" fill="#E8F6FF" fill-opacity=".55" stroke="#fff" stroke-width="1"/>${[
      [-5, -1, '#F7C52A'],
      [0, 1, '#2F7FDB'],
      [5, -1, '#2EA94E'],
      [-3, -6, '#FF5FA2'],
      [3, -6, '#F48A1F'],
      [0, -10, '#8E4CC9'],
      [-7, -6, '#2EA94E'],
      [7, -6, '#E8333C'],
      [-1, -3, '#E8333C'],
    ]
      .map(([x, y, c]) => gBall(x, y, 2.4, c))
      .join(
        '',
      )}<circle cy="-4" r="10" fill="url(#cdl-shine)"/><rect x="-1.6" y="-16" width="3.2" height="2.4" rx=".8" fill="#E8333C"/>`,
      bubble: (r, h) =>
        `<path d="M0 ${h}v-${h - r}" stroke="#3FAE5A" stroke-width="1"/><circle cy="-${r * 0.2}" r="${r}" fill="#FFB3DA" fill-opacity=".85" stroke="#FF7FC0" stroke-width=".6"/><circle cx="-${f1c(r * 0.35)}" cy="-${f1c(r * 0.55)}" r="${f1c(r * 0.25)}" fill="#fff" opacity=".8"/>`,
      cookieHouse: () => `<ellipse cy="17" rx="23" ry="2.4" fill="#000" opacity=".15"/>
    <rect x="-16" y="-1" width="32" height="18" rx="2" fill="#E2B270"/><rect x="-16" y="-1" width="32" height="18" rx="2" fill="url(#cdl-shade)"/>${[
      [-12, 3],
      [-5, 13],
      [6, 3],
      [12, 12],
      [-1, 6],
      [9, 8],
      [-13, 11],
    ]
      .map(([x, y]) => `<path d="M${x - 1.2} ${y + 0.8}l1.2-2 1.2 2z" fill="#4A2412"/>`)
      .join('')}
    <path d="M-22 1L0-19 22 1z" fill="#3A2116"/><path d="M-22 1L0-19 22 1z" fill="url(#cdl-shine)" opacity=".35"/>
    ${[
      [-12, -3],
      [-4, -3],
      [4, -3],
      [12, -3],
      [-8, -9],
      [0, -9],
      [8, -9],
      [-4, -14],
      [4, -14],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="3.3" fill="#D9A15E" stroke="#B5751D" stroke-width=".5"/><circle cx="${x - 1}" cy="${y - 0.6}" r=".7" fill="#4A2412"/><circle cx="${x + 1.2}" cy="${y + 0.8}" r=".6" fill="#4A2412"/>`,
      )
      .join('')}
    <path d="M-22 1L0-19 22 1" stroke="#FFF4E6" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M-21 1.8q1.6 3.4 3.2 0t3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0" stroke="#FFF4E6" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${gBall(0, -20, 2.4, '#E8333C')}
    <path d="M-4 17V9a4 4 0 0 1 8 0v8z" fill="#C98A4B"/><path d="M-3 10h6M-3 12.4h6M-3 14.8h6M0 6v11" stroke="#A86A36" stroke-width=".7"/>
    ${[-10, 10].map(x => `<circle cx="${x}" cy="6" r="3.6" fill="#BFE8FF" stroke="#D99A55" stroke-width="1.6"/><path d="M${x - 3.6} 6h7.2M${x} 2.4v7.2" stroke="#fff" stroke-width=".7"/>`).join('')}
    <g transform="translate(13,-12)"><rect x="-3" y="-4" width="6" height="8" fill="#3A2116"/><path d="M-3-1h6M-3 2h6" stroke="#F4EFE6" stroke-width="1"/><path d="M0-6q-3-3 0-6t0-6" stroke="#fff" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/></g>
    ${[-30, -24, 24, 30].map(x => `<g transform="translate(${x},14)"><circle r="3.4" fill="#D9A15E"/><circle cx="-1" cy="-1" r=".6" fill="#4A2412"/><circle cx="1.2" cy=".6" r=".6" fill="#4A2412"/></g>`).join('')}`,
      worm: (c1, c2, a) =>
        `<g transform="rotate(${a})"><path d="M-8 0q4-5 8 0t8 0" stroke="${c1}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M0 0q4 5 8 0" stroke="${c2}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-8 0q4-5 8 0t8 0" stroke="url(#cdl-sug)" stroke-width="3.4" fill="none"/></g>`,
    };
    function cdlSceneryModern() {
      const S = CDL_SCN,
        M = CDL_MOD;
      let o = '',
        L = '';
      /* gap A: cupcakes by START, Gummy Bear Grove beside square 9, Sour Straw Forest wrapping the first turn (square 20) */
      o +=
        cdlT(64, 374, 0.95, S.cupcake('#FFF4DE', '#F4A3C5'), 1) +
        cdlT(90, 372, 0.8, S.cupcake('#C9F2D6', '#9FD8F5'), 1) +
        cdlT(110, 378, 1, S.flower('#FF5FA2')) +
        cdlT(48, 380, 1, S.flower('#8E4CC9'));
      o += cdlT(176, 377, 1, S.donut(), 1) + cdlT(212, 368, 1, M.bears(), 1);
      o += cdlT(290, 371, 0.98, M.straws(), 1);
      L += cdlLabel(176, 383.5, 'Gummy Bear Grove') + cdlLabel(290, 355, 'Sour Straw Forest');
      /* gap B: Cotton Candy Mountains around Cotton Candy Pass and square 42, Chocolate Fondue Swamp */
      o += cdlT(86, 314, 0.92, M.cottonMts(), 1);
      o +=
        cdlT(258, 314, 0.86, M.fondue(), 1) +
        cdlT(318, 320, 1, S.flower('#F48A1F')) +
        cdlT(206, 322, 1, S.grass()) +
        cdlT(222, 320, 1, S.grass());
      L += cdlLabel(92, 300, 'Cotton Candy Mountains') + cdlLabel(258, 327, 'Chocolate Fondue Swamp');
      o +=
        cdlT(70, 252, 0.95, M.gumball(), 1) +
        [
          [92, 256, 5, 9],
          [106, 252, 4, 12],
          [118, 258, 3.4, 7],
          [50, 262, 3, 6],
        ]
          .map(([x, y, r, h]) => cdlT(x, y, 1, M.bubble(r, h)))
          .join('');
      o += cdlT(290, 252, 1.05, M.cookieHouse(), 1);
      L += cdlLabel(86, 268, 'Bubble Gum Patch') + cdlLabel(214, 266, 'Cookie Cottage');
      /* gap D: Lollipop Woods by square 92, cupcake village, marshmallows */
      o +=
        [
          [66, 202, 3.8, '#8E4CC9', 7],
          [80, 197, 6, '#FF5FA2', 10],
          [97, 191, 4.8, '#F7C52A', 12],
          [112, 198, 5.6, '#2F7FDB', 9],
          [128, 192, 4.4, '#2EA94E', 12],
          [143, 199, 5.2, '#F48A1F', 9],
          [156, 193, 3.6, '#E8333C', 10],
        ]
          .map(([x, y, r, c, h]) => cdlT(x, y, 1, S.lolly(r, c, h), 1))
          .join('') +
        cdlT(90, 208, 1, S.grass()) +
        cdlT(120, 208, 1, S.grass());
      o +=
        cdlT(194, 198, 0.9, S.cupcake('#FFC2D9', '#BFE8FF'), 1) +
        cdlT(216, 195, 0.78, S.cupcake('#FFF4DE', '#F7C52A'), 1) +
        cdlT(234, 201, 0.66, S.cupcake('#D9C8FF', '#FF8DC1'), 1);
      o +=
        cdlT(266, 199, 1, S.mallow(), 1) +
        cdlT(296, 200, 0.8, S.jelly()) +
        cdlT(316, 194, 1, S.flower('#2F7FDB')) +
        cdlT(250, 186, 1, S.flower('#FF5FA2'));
      L += cdlLabel(110, 180, 'Lollipop Woods');
      /* gap E: cotton candy grove, Ice Cream Sea beside square 102, sour gummy worms */
      o +=
        cdlT(70, 140, 1, S.cotton('#FFC2D9')) +
        cdlT(88, 143, 0.85, S.cotton('#BFE8FF')) +
        cdlT(106, 139, 0.95, S.cotton('#D9C8FF')) +
        cdlT(124, 144, 0.8, S.cotton('#FFF4DE')) +
        cdlT(146, 147, 1, S.wrap('#E8333C', -20), 1);
      o += cdlT(226, 138, 0.92, S.iceSea());
      o +=
        cdlT(298, 136, 1, M.worm('#F7C52A', '#E8333C', -10), 1) +
        cdlT(312, 146, 1, M.worm('#2EA94E', '#F48A1F', 12), 1) +
        cdlT(326, 132, 0.8, M.worm('#2F7FDB', '#FF5FA2', -25), 1);
      L += cdlLabel(228, 153.5, 'Ice Cream Sea');
      /* top band, sky, edges, bottom */
      o +=
        cdlExtras(1) +
        cdlT(176, 92, 0.7, S.cotton('#FFC2D9')) +
        cdlT(192, 94, 0.6, S.cotton('#BFE8FF')) +
        cdlT(300, 93, 0.8, S.mallow()) +
        cdlT(334, 92, 1, S.lolly(4.4, '#2EA94E', 9), 1);
      o += cdlT(140, 22, 1, S.cloud()) + cdlT(318, 82, 0.8, S.cloud()) + cdlT(110, 74, 0.7, S.cloud());
      o += [
        [12, 250, '#F7C52A', 30],
        [348, 300, '#8E4CC9', -30],
        [12, 140, '#2F7FDB', 10],
        [350, 212, '#E8333C', 20],
        [120, 422, '#F48A1F', -10],
        [230, 424, '#2F7FDB', 15],
      ]
        .map(([x, y, c, r]) => cdlT(x, y, 1, S.wrap(c, r), 1))
        .join('');
      o += [30, 70, 165, 200, 265, 300, 336]
        .map((x, i) =>
          cdlT(x, 423, 0.9, S.flower(['#FF5FA2', '#8E4CC9', '#2F7FDB', '#F48A1F', '#E8333C', '#2EA94E', '#F7C52A'][i])),
        )
        .join('');
      CDL_LABELS = L;
      return o;
    }
    /* extras shared by both boards: balloons, hearts, popsicles, candy corn, gingerbread cookies, soft serve */
    const CDL_X = {
      balloon: (
        c1,
        c2,
      ) => `<path d="M-3 10l-2 6h10l-2-6" fill="#C98A4B" stroke="#8A5A2E" stroke-width=".5"/><path d="M-4 16h8v4h-8z" fill="#D9A15E"/><path d="M-6 3l3 7M6 3l-3 7" stroke="#8A5A2E" stroke-width=".5"/>
    <circle cy="-6" r="10" fill="${c1}"/><path d="M-10-6a10 10 0 0 0 20 0" fill="${c2}"/><path d="M-3.4-15.4q-2 9 0 18.4M3.4-15.4q2 9 0 18.4" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/><circle cy="-6" r="10" fill="url(#cdl-shine)"/>`,
      heart: (c, t, r) =>
        `<g transform="rotate(${r || 0})"><path d="M0 4.6C-6 1-6.4-3.4-3.4-4.4c1.6-.6 2.8.4 3.4 1.6.6-1.2 1.8-2.2 3.4-1.6C6.4-3.4 6 1 0 4.6z" fill="${c}"/><path d="M0 4.6C-6 1-6.4-3.4-3.4-4.4c1.6-.6 2.8.4 3.4 1.6.6-1.2 1.8-2.2 3.4-1.6C6.4-3.4 6 1 0 4.6z" fill="url(#cdl-shine)"/>${t ? `<text y=".6" text-anchor="middle" font-family="Lavi Text,sans-serif" font-weight="900" font-size="2.6" fill="#C2185B">${t}</text>` : ''}</g>`,
      popsicle: (c, a, h) =>
        `<g transform="rotate(${a})"><rect x="-1" y="2" width="2" height="${h}" rx="1" fill="#E2C08A"/><rect x="-4.4" y="-12" width="8.8" height="15" rx="4.2" fill="${c}"/><rect x="-4.4" y="-12" width="8.8" height="15" rx="4.2" fill="url(#cdl-shine)"/><path d="M-4.4-4q2.2 2 4.4 0t4.4 0" stroke="#fff" stroke-width=".9" fill="none" opacity=".7"/>${c === '#4A2412' ? '' : ''}</g>`,
      softServe: () =>
        `<path d="M-5 2l5 13 5-13z" fill="#E2A24C"/><path d="M-3 4l6 6M3 4l-6 6" stroke="#B5751D" stroke-width=".6"/><path d="M-7 2c-1-4 3-5 7-5s8 1 7 5z" fill="#FFF4DE"/><path d="M-5-3c0-4 3-5 5-5s5 1 5 5z" fill="#FFC2D9"/><path d="M-3-8c0-3 2-4 3-4s3 1 3 4z" fill="#FFF4DE"/><path d="M0-12q2-3 0-5" stroke="#FFF4DE" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-7 2c-1-4 3-5 7-5s8 1 7 5z" fill="url(#cdl-shine)"/>${[
          [-3, -1, '#2F7FDB'],
          [2, -5, '#F7C52A'],
          [3, 0, '#2EA94E'],
          [-1, -6, '#E8333C'],
        ]
          .map(([x, y, c]) => `<rect x="${x}" y="${y}" width="1.8" height=".7" rx=".35" fill="${c}"/>`)
          .join('')}`,
      candyCorn: a =>
        `<g transform="rotate(${a})"><path d="M-3.4 4L0-6l3.4 10q-3.4 1.4-6.8 0z" fill="#F7C52A"/><path d="M-2.2 .6L0-6l2.2 6.6q-2.2 .8-4.4 0z" fill="#F48A1F"/><path d="M-.9-3L0-6l.9 3z" fill="#fff"/><path d="M-3.4 4q3.4 1.4 6.8 0" stroke="#fff" stroke-width=".6" fill="none"/></g>`,
      gbCookie: a =>
        `<g transform="rotate(${a})"><path d="M0-7a2.6 2.6 0 1 1 .01 0zM-3.4-3h6.8l1.6 3.4-2.4.6-.6 4.4h-1.4l-.6-3-.6 3h-1.4l-.6-4.4-2.4-.6z" fill="#C98A4B" stroke="#8A5A2E" stroke-width=".4"/><circle cx="-.9" cy="-7.6" r=".4" fill="#fff"/><circle cx=".9" cy="-7.6" r=".4" fill="#fff"/><path d="M-1-6q1 .8 2 0" stroke="#fff" stroke-width=".4" fill="none"/><circle cy="-1" r=".5" fill="#E8333C"/><circle cy="1" r=".5" fill="#2EA94E"/></g>`,
      gumdropBush: () =>
        `<ellipse cy="3" rx="11" ry="5.6" fill="#3E9A35"/>${[
          [-6, 1, '#E8333C'],
          [0, -1, '#F7C52A'],
          [6, 1, '#8E4CC9'],
          [-3, 3, '#2F7FDB'],
          [3, 3, '#F48A1F'],
        ]
          .map(([x, y, c]) => gDrop(x, y + 2, 2.6, c))
          .join('')}`,
      peachRing: c =>
        `<circle r="4" fill="none" stroke="${c}" stroke-width="2.6"/><circle r="4" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="1 2" opacity=".35"/><path d="M-4 0a4 4 0 0 1 8 0" fill="none" stroke="#F7C52A" stroke-width="2.6" opacity=".7"/>`,
    };
    function cdlExtras(mod) {
      const X = CDL_X,
        S = CDL_SCN;
      let o = '';
      o +=
        cdlT(112, 58, 0.9, X.balloon('#FF8DC1', '#FFD6EA'), 1) +
        cdlT(338, 44, 0.62, X.balloon('#8FD3FF', '#D6F0FF'), 1);
      o += [
        [132, 96, '#FFB3D9', 'HI', -12],
        [350, 252, '#C9F2D6', 'XO', 15],
        [10, 312, '#FFE6A6', 'QT', -10],
        [350, 150, '#D9C8FF', '4U', 10],
        [158, 424, '#FFB3D9', 'BFF', 0],
        [288, 424, '#BFE8FF', 'YAY', -8],
      ]
        .map(([x, y, c, t, r]) => cdlT(x, y, 1, X.heart(c, t, r), 1))
        .join('');
      if (mod) {
        o += [
          [134, 260, '#FF5FA2', -10, 6],
          [145, 256, '#F7C52A', 4, 7],
          [156, 261, '#2F7FDB', 12, 6],
          [172, 258, '#4A2412', -6, 6],
          [184, 262, '#8E4CC9', 8, 7],
        ]
          .map(([x, y, c, a, h]) => cdlT(x, y, 1, X.popsicle(c, a, h), 1))
          .join('');
        o +=
          cdlT(262, 82, 0.9, X.softServe(), 1) +
          [
            [186, 366],
            [196, 382],
            [236, 380],
            [246, 366],
          ]
            .map(([x, y], i) => cdlT(x, y, 0.9, X.peachRing(['#FF8DC1', '#F48A1F', '#2EA94E', '#FF5FA2'][i])))
            .join('');
      } else {
        o += [
          [134, 258],
          [142, 262],
          [150, 257],
          [158, 263],
          [226, 262],
          [234, 258],
          [242, 263],
        ]
          .map(([x, y], i) => cdlT(x, y, 1, X.candyCorn(i * 7 - 20)))
          .join('');
        o +=
          cdlT(262, 96, 0.9, X.gumdropBush()) +
          [
            [136, 374, -15],
            [244, 366, 12],
            [30, 316, -8],
          ]
            .map(([x, y, a]) => cdlT(x, y, 1, X.gbCookie(a), 1))
            .join('');
      }
      o += [
        [40, 410],
        [96, 412],
        [214, 413],
        [250, 411],
        [320, 412],
        [180, 300],
        [318, 296],
      ]
        .map(([x, y]) => cdlT(x, y, 1, S.grass()))
        .join('');
      return o;
    }
    /*
     * richer popsicles, soft serve, peach rings and Cookie Cottage; Sweet Swap card; draw for first;
     * sticky gum; exact castle landing
     */
    CDL_DEFS2 += `<linearGradient id="cdl-pop1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
  <linearGradient id="cdl-stick" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9A06A"/><stop offset=".5" stop-color="#F2D6A2"/><stop offset="1" stop-color="#C9A06A"/></linearGradient>
  <linearGradient id="cdl-serve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9DCCB"/><stop offset=".35" stop-color="#FFFDF7"/><stop offset="1" stop-color="#E2D2BE"/></linearGradient>
  <linearGradient id="cdl-servep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F29BC0"/><stop offset=".35" stop-color="#FFD3E6"/><stop offset="1" stop-color="#E889B2"/></linearGradient>
  <linearGradient id="cdl-cone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98A3E"/><stop offset=".45" stop-color="#F0B866"/><stop offset="1" stop-color="#B8782E"/></linearGradient>
  <radialGradient id="cdl-ck" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#F0C27E"/><stop offset=".7" stop-color="#D99A4E"/><stop offset="1" stop-color="#B5752E"/></radialGradient>
  <linearGradient id="cdl-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A3322"/><stop offset="1" stop-color="#2E1810"/></linearGradient>
  <linearGradient id="cdl-ring" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE07A"/><stop offset="1" stop-color="#F7B23A"/></linearGradient>`;
    /* popsicle: two-tone bar, bite out of the corner, drips, gloss, wood stick with grain */
    CDL_X.popsicle = (c, a, h, c2) => {
      c2 = c2 || '#FFF4DE';
      const body = 'M-5 3V-10a5 5 0 0 1 4-4.9a2 2 0 0 0 3 1.6a2 2 0 0 0 2.6 1.4A5 5 0 0 1 5-10V3z';
      return `<g transform="rotate(${a})"><ellipse cy="${h + 2.4}" rx="4" ry="1" fill="#000" opacity=".15"/><rect x="-1.2" y="1" width="2.4" height="${h + 1.4}" rx="1.1" fill="url(#cdl-stick)"/><path d="M-.4 4v${h - 3}M.5 6v${h - 5}" stroke="#B88A50" stroke-width=".3"/>
    <path d="${body}" fill="${c}"/><path d="M-5-3.6h10V3H-5z" fill="${c2}" opacity=".92"/><path d="M-5-3.6q2.5 2.2 5 0t5 0" fill="${c}"/>
    <path d="M-4.4 3q.4 2.2 1.2 0M1.6 3q.5 2.8 1.4 0" fill="${c2}"/><path d="${body}" fill="url(#cdl-pop1)"/><rect x="-3.4" y="-11" width="1.3" height="10" rx=".65" fill="#fff" opacity=".55"/><path d="${body}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width=".4"/></g>`;
    };
    /* soft serve: waffle cone, four shaded swirl tiers, curl tip, drip and sprinkles */
    CDL_X.softServe = () => `<ellipse cy="16.4" rx="5" ry="1.2" fill="#000" opacity=".15"/>
  <path d="M-6.4 2L0 16 6.4 2z" fill="url(#cdl-cone)"/><path d="M-5 5l8 8M-3.2 2.6l7.4 7.4M-1 2l5 5M5 5l-8 8M3.2 2.6l-7.4 7.4M1 2l-5 5" stroke="#9A6224" stroke-width=".55" opacity=".8"/><rect x="-7.4" y=".6" width="14.8" height="2.6" rx="1.3" fill="#E9A85A"/><rect x="-7.4" y=".6" width="14.8" height="1" rx=".5" fill="#fff" opacity=".35"/>
  <path d="M-8 1c-1.4-3.6 2.6-5 8-5s9.4 1.4 8 5z" fill="url(#cdl-servep)"/><path d="M-6.4-3.4c-.8-3 2.4-4.4 6.4-4.4s7.2 1.4 6.4 4.4z" fill="url(#cdl-serve)"/><path d="M-4.8-7.4c-.4-2.6 2-3.8 4.8-3.8s5.2 1.2 4.8 3.8z" fill="url(#cdl-servep)"/><path d="M-3-10.8c0-2 1.4-3 3-3s3 1 3 3z" fill="url(#cdl-serve)"/>
  <path d="M0-13.8q2.4-1.6 1-4.4" stroke="#FFFDF7" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-7 1q-.4 3.4.8 4.2q.8-1.6.4-4.2z" fill="#F29BC0"/>
  <path d="M-8 1c-1.4-3.6 2.6-5 8-5" stroke="#fff" stroke-width=".7" fill="none" opacity=".7"/><path d="M-6.4-3.4c-.8-3 2.4-4.4 6.4-4.4" stroke="#fff" stroke-width=".6" fill="none" opacity=".8"/>
  ${[
    [-4, -1, '#2F7FDB', 20],
    [3, -2, '#F7C52A', -30],
    [5, 0, '#2EA94E', 40],
    [-2, -5, '#E8333C', -10],
    [2, -6, '#8E4CC9', 30],
    [-1, -9, '#F48A1F', 60],
    [1.4, -12, '#2F7FDB', -40],
    [-5, -6, '#2EA94E', 10],
  ]
    .map(
      ([x, y, c, r]) =>
        `<rect x="${x}" y="${y}" width="1.9" height=".7" rx=".35" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`,
    )
    .join('')}
  ${gBall(0.4, -16.6, 1.6, '#E8333C')}<path d="M.6-18q1-2 2.6-2.2" stroke="#2E7A28" stroke-width=".6" fill="none"/>`;
    /* peach ring: chunky two-tone gummy ring dusted in sugar */
    CDL_X.peachRing =
      c => `<ellipse cy="5" rx="5" ry="1" fill="#000" opacity=".12"/><circle r="4.4" fill="none" stroke="${c}" stroke-width="3.4"/><path d="M-4.4 0a4.4 4.4 0 0 0 8.8 0" fill="none" stroke="url(#cdl-ring)" stroke-width="3.4"/><circle r="4.4" fill="none" stroke="url(#cdl-sug)" stroke-width="3.4"/>
  <path d="M-3.6-2.6a4.4 4.4 0 0 1 4.6-1.8" stroke="#fff" stroke-width="1" fill="none" opacity=".75" stroke-linecap="round"/><circle r="6.1" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".4"/><circle r="2.7" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".4"/>`;
    /* Cookie Cottage: shaded cookie walls, chocolate roof shingled with cookies, icing drips, cookie-stack chimney */
    const ckTile = (x, y, r) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cdl-ck)" stroke="#9A6224" stroke-width=".4"/>${[
        [-0.52, 0.08],
        [0.18, -0.48],
        [0.3, 0.36],
        [-0.12, 0.52],
      ]
        .map(([a, b]) => `<path d="M${f1c(x + a * r - 0.7)} ${f1c(y + b * r + 0.5)}q.7-1.4 1.4 0z" fill="#3A1C0C"/>`)
        .join('')}`;
    CDL_MOD.cookieHouse = () => `<ellipse cy="17.4" rx="24" ry="2.4" fill="#000" opacity=".16"/>
  <rect x="-16" y="-1" width="32" height="18" rx="2.4" fill="url(#cdl-ck)" stroke="#9A6224" stroke-width=".5"/>${[
    [-12, 3],
    [-6, 13],
    [6, 2.6],
    [12.4, 12],
    [-1, 6],
    [9, 8],
    [-13, 11],
    [3, 14],
  ]
    .map(([x, y]) => `<path d="M${x - 0.9} ${y + 0.6}q.9-1.8 1.8 0z" fill="#3A1C0C"/>`)
    .join('')}
  <path d="M-4.4 17V9.4a4.4 4.4 0 0 1 8.8 0V17z" fill="#8A4F1E"/><path d="M-4.4 17V9.4a4.4 4.4 0 0 1 8.8 0" fill="none" stroke="#FFF6EA" stroke-width="1.4"/><path d="M-3 11h6M-3 13.4h6M-3 15.8h6M0 6v11" stroke="#6B3A14" stroke-width=".55"/>${gBall(2.6, 12.4, 0.8, '#F7C52A')}
  ${[-10.4, 10.4].map(x => `<circle cx="${x}" cy="6.4" r="4" fill="url(#cdl-ck)" stroke="#9A6224" stroke-width=".4"/><circle cx="${x}" cy="6.4" r="2.8" fill="#BFE8FF"/><path d="M${x - 2.8} 6.4h5.6M${x} 3.6v5.6" stroke="#fff" stroke-width=".7"/><path d="M${x - 2} 4.6q1-1 2-1" stroke="#fff" stroke-width=".6" fill="none"/>`).join('')}
  <path d="M-23 1.4L0-20 23 1.4z" fill="url(#cdl-roof)"/>
  ${[
    [-14.6, -3.4, 3.6],
    [-7.3, -3.4, 3.6],
    [0, -3.4, 3.6],
    [7.3, -3.4, 3.6],
    [14.6, -3.4, 3.6],
    [-10.6, -9.6, 3.3],
    [-3.5, -9.6, 3.3],
    [3.5, -9.6, 3.3],
    [10.6, -9.6, 3.3],
    [-3.4, -15, 3],
    [3.4, -15, 3],
  ]
    .map(([x, y, r]) => ckTile(x, y, r))
    .join('')}
  <path d="M-23 1.4L0-20 23 1.4" stroke="#FFF6EA" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M-22 2.2q1.2 3.6 2.4.4t2.4 0 2.4.6 2.4-.2 2.4.8 2.4-.4 2.4.6 2.4-.6 2.4.8 2.4-.4 2.4.6 2.4-.4 2.4.8 2.4-.6 2.4.4 2.4-.6 2.4.6 2.4 0" stroke="#FFF6EA" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${[-18, -9, 4, 15].map(x => `<path d="M${x} 2.4q-.8 3 0 3.6q.8-.6 0-3.6z" fill="#FFF6EA"/>`).join('')}
  ${gBall(0, -21, 2.4, '#E8333C')}<path d="M0-23.4q1-2 2.4-2.4" stroke="#2E7A28" stroke-width=".7" fill="none"/>
  <g transform="translate(13.6,-13)">${[
    [0, 3.2],
    [0, 0],
    [0, -3.2],
  ]
    .map(
      ([x, y], i) =>
        `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.7" fill="${i === 1 ? '#2E1810' : 'url(#cdl-ck)'}" stroke="#9A6224" stroke-width=".35"/>`,
    )
    .join(
      '',
    )}<path d="M0-5q-3-3 0-6t0-6" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/></g>
  ${[-31, -25, 25, 31].map(x => `<g transform="translate(${x},14.4)">${ckTile(0, 0, 3.3)}</g>`).join('')}`;
    /* the Sweet Swap card face */
    CDL_ICON.swap = `<circle r="11" fill="#FFE3F1"/><path d="M-7-3a7.6 7.6 0 0 1 13-2" stroke="#E0559A" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M7.4-7.6l-1 4.4-4.2-1.4z" fill="#E0559A"/><path d="M7 3a7.6 7.6 0 0 1-13 2" stroke="#8E4CC9" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-7.4 7.6l1-4.4 4.2 1.4z" fill="#8E4CC9"/>
  <g transform="translate(-4,1) scale(.2)">${'<path d="M20 2.5a7.4 7.4 0 0 1 5.2 12.6c3.6.4 8.4 1 11 2.4 2.6 1.6 1.8 5-1.2 5.2l-7.6-.6 1.2 7.2 4.8 9.4c1.4 3-2.2 5.2-4.4 3L20 34.4l-9 7.3c-2.2 2.2-5.8 0-4.4-3l4.8-9.4 1.2-7.2-7.6.6c-3 -.2-3.8-3.6-1.2-5.2 2.6-1.4 7.4-2 11-2.4A7.4 7.4 0 0 1 20 2.5z" fill="#FF6FB5" transform="translate(-20,-22)"/>'}</g><g transform="translate(4,1) scale(.2)">${'<path d="M20 2.5a7.4 7.4 0 0 1 5.2 12.6c3.6.4 8.4 1 11 2.4 2.6 1.6 1.8 5-1.2 5.2l-7.6-.6 1.2 7.2 4.8 9.4c1.4 3-2.2 5.2-4.4 3L20 34.4l-9 7.3c-2.2 2.2-5.8 0-4.4-3l4.8-9.4 1.2-7.2-7.6.6c-3 -.2-3.8-3.6-1.2-5.2 2.6-1.4 7.4-2 11-2.4A7.4 7.4 0 0 1 20 2.5z" fill="#2F7FDB" transform="translate(-20,-22)"/>'}</g>`;

    cdlUse({ th: 'modern' });
    return {
      art: cdlArt,
      N: CDL_N,
      W: CDL_W,
      H: CDL_H,
      SQ: CDL_SQ,
      C: CDL_C,
      PIC: CDL_PIC,
      SHORT: CDL_SHORT,
      COL: CDL_COL,
      DARK: CDL_DARK,
      NAME: CDL_NAME,
      ICON: CDL_ICON,
      xy: cdlXY,
      ctl: cdlCtl,
      ginger: cdlGinger,
      START: CDL_START,
      CASTLE: CDL_CASTLE,
      LIC: CDL_LIC,
    };
  })();
  const N = CDL.N,
    K = 1020 / CDL.H; // board drawn 1020px tall on the TV
  const cardName = code => {
    const t = code[0],
      v = +code.slice(1);
    return t === 'w'
      ? 'Sweet Swap'
      : t === 'p'
        ? CDL.PIC[v][1]
        : (t === 'd' ? 'double ' : '') + CDL.NAME[v].toLowerCase();
  };
  const dark = c => `color-mix(in srgb,${c} 62%,#000)`;
  const pawnSVG = c => CDL.ginger(c, '#00000066');
  /* each player's own character stands on the board instead of a gingerbread pawn (gingerbread only if characters can't load) */
  const me3 = s => {
    try {
      return window.CH && CH.full ? CH.full(s, 'happy') : '';
    } catch (_) {
      return '';
    }
  };
  /* a Candy Land card: color squares (one or two), a pink picture card, the Sweet Swap, or the striped back */
  function card(code, big) {
    const cls = 'cycard' + (big ? ' big' : '');
    if (!code)
      if (L.onePhone) {
        return `<div class="${cls} back"><svg viewBox="0 0 100 140"><rect x="2" y="2" width="96" height="136" rx="13" fill="#fff"/><rect x="8" y="8" width="84" height="124" rx="9" fill="#FFD3E6"/><rect x="9" y="9" width="82" height="122" rx="8" fill="none" stroke="#fff" stroke-width="7"/><rect x="9" y="9" width="82" height="122" rx="8" fill="none" stroke="#F2559A" stroke-width="7" stroke-dasharray="7.6 7.6"/><g fill="#fff" opacity=".75"><circle cx="24" cy="26" r="2.4"/><circle cx="77" cy="30" r="3"/><circle cx="22" cy="78" r="3"/><circle cx="79" cy="80" r="2.4"/></g><path d="M50 76v24" stroke="#2A2D3A" stroke-width="7.6" stroke-linecap="round"/><path d="M50 76v24" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="56" r="24.4" fill="#2A2D3A"/><circle cx="50" cy="56" r="22" fill="#fff"/><path d="M50 56Q63.2 48.8 72.0 56.0A22 22 0 0 1 67.8 68.9Q64.9 57.9 50 56" fill="#F2559A"/><path d="M50 56Q60.9 66.3 56.8 76.9A22 22 0 0 1 43.2 76.9Q52.8 70.7 50 56" fill="#F2559A"/><path d="M50 56Q43.6 69.6 32.2 68.9A22 22 0 0 1 28.0 56.0Q36.8 63.2 50 56" fill="#F2559A"/><path d="M50 56Q35.1 54.1 32.2 43.1A22 22 0 0 1 43.2 35.1Q39.1 45.7 50 56" fill="#F2559A"/><path d="M50 56Q47.2 41.3 56.8 35.1A22 22 0 0 1 67.8 43.1Q56.4 42.4 50 56" fill="#F2559A"/><ellipse cx="42" cy="45" rx="7" ry="3.6" fill="#fff" opacity=".7" transform="rotate(-38 42 45)"/><text x="50" y="118" text-anchor="middle" class="cyct" style="font-size:12.5px;fill:#C2347A">Candy Land</text></svg></div>`;
      } else {
        return `<div class="${cls} back"><svg viewBox="0 0 100 140"><rect x="3" y="3" width="94" height="134" rx="12" fill="#fff"/><rect x="9" y="9" width="82" height="122" rx="8" fill="url(#cystr)"/><circle cx="50" cy="70" r="26" fill="#fff"/><text x="50" y="66" text-anchor="middle" class="cyct">Candy</text><text x="50" y="82" text-anchor="middle" class="cyct">Land</text><defs><pattern id="cystr" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="16" height="16" fill="#FF8DC1"/><rect width="8" height="16" fill="#FFD3E8"/></pattern></defs></svg></div>`;
      }
    const t = code[0],
      v = +code.slice(1);
    if (t === 'w')
      return `<div class="${cls}"><svg viewBox="0 0 100 140"><rect x="3" y="3" width="94" height="134" rx="12" fill="#fff" stroke="#E0559A" stroke-width="3"/><g transform="translate(50 60) scale(2.9)">${CDL.ICON.swap}</g><text x="50" y="122" text-anchor="middle" class="cycn">Sweet Swap</text></svg></div>`;
    if (t === 'p') {
      const p = CDL.PIC[v];
      return `<div class="${cls}"><svg viewBox="0 0 100 140"><rect x="3" y="3" width="94" height="134" rx="12" fill="#FFE3F1" stroke="#FF8DC1" stroke-width="3"/><g transform="translate(50 58) scale(3)">${CDL.ICON[p[0]]}</g><text x="50" y="118" text-anchor="middle" class="cycn sm">${esc(p[1].split(' ').slice(0, 2).join(' '))}</text>${p[1].split(' ').length > 2 ? `<text x="50" y="130" text-anchor="middle" class="cycn sm">${esc(p[1].split(' ').slice(2).join(' '))}</text>` : ''}</svg></div>`;
    }
    const c = CDL.COL[v],
      k = CDL.DARK[v],
      sq = (y, h) =>
        `<rect x="20" y="${y}" width="60" height="${h}" rx="9" fill="${c}" stroke="${k}" stroke-width="3"/><rect x="26" y="${y + 5}" width="48" height="${h * 0.3}" rx="6" fill="#fff" opacity=".28"/>`;
    return `<div class="${cls}"><svg viewBox="0 0 100 140"><rect x="3" y="3" width="94" height="134" rx="12" fill="#fff" stroke="${k}" stroke-width="3"/>${t === 'd' ? sq(16, 46) + sq(70, 46) : sq(34, 66)}<text x="50" y="${t === 'd' ? 131 : 124}" text-anchor="middle" class="cycn${t === 'd' ? ' dbl' : ''}" fill="${k}">${t === 'd' ? 'Double ' : ''}${CDL.NAME[v]}</text></svg></div>`;
  }
  /* where pawns rest: START spots, or their square (sharing a square: spread out a little) */
  const START = [
    [14, 405],
    [3, 405],
    [25, 405],
    [8.5, 396],
    [19.5, 396],
  ];
  const OFF = [
    [0, 0],
    [-7, 2],
    [7, 2],
    [-3.5, -5],
    [3.5, -5],
  ];
  function spot(p, s, pos) {
    const a = pos[s];
    if (a == null || a < 0) return START[p.P.indexOf(s)] || CDL.START;
    if (a >= N) {
      const i = p.P.indexOf(s);
      return [CDL.CASTLE[0] - 8 + i * 4, CDL.CASTLE[1] + 4];
    }
    const same = p.P.filter(x => pos[x] === a);
    const [x, y] = CDL.xy(a);
    if (same.length < 2) return [x, y];
    const o = OFF[same.indexOf(s)] || [0, 0];
    return [x + o[0], y + o[1]];
  }
  const io = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  // the drawing player's pawn (and a Sweet Swap partner) at time t since the draw, in board units, plus what's happening (for sounds)
  function moving(p, t) {
    const mv = p.mv,
      T = p.timing,
      out = { st: 'card', xy: {} },
      pre = Object.assign({}, p.pos, { [mv.by]: mv.from });
    if (mv.with) pre[mv.with] = mv.to;
    if (t < T.card) {
      out.xy[mv.by] = spot(p, mv.by, pre);
      if (mv.with) out.xy[mv.with] = spot(p, mv.with, pre);
      out.pre = pre;
      return out;
    }
    const t1 = t - T.card;
    if (mv.swap && mv.with) {
      if (t1 < T.swap) {
        const u = io(t1 / T.swap),
          a = CDL.xy(mv.from),
          b = CDL.xy(mv.to),
          arc = Math.sin(u * Math.PI) * 26;
        out.xy[mv.by] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        out.lift = { [mv.by]: arc, [mv.with]: arc * 0.4 };
        out.xy[mv.with] = [b[0] + (a[0] - b[0]) * u, b[1] + (a[1] - b[1]) * u];
        out.st = 'swap';
        out.u = u;
        out.pre = {};
        return out;
      }
      out.st = 'done';
      return out;
    }
    if (mv.still || mv.over || mv.swap) {
      out.st = 'done';
      return out;
    }
    if (mv.card[0] === 'p') {
      if (t1 < T.glide) {
        const a = mv.from,
          b = mv.to,
          dir = b >= a ? 1 : -1,
          n = Math.abs(b - a),
          s = n * Math.min(1, t1 / T.glide),
          k = Math.floor(s),
          u = s - k;
        const A = a + dir * k < 0 ? CDL.START : CDL.xy(a + dir * k),
          B = CDL.xy(Math.max(0, a + dir * Math.min(n, k + 1)));
        out.xy[mv.by] = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
        out.lift = { [mv.by]: 3 };
        out.st = 'glide';
        out.u = Math.min(1, t1 / T.glide);
        out.pre = pre;
        return out;
      }
      out.st = 'done';
      return out;
    }
    const end = mv.via != null ? mv.via : Math.min(mv.to, N),
      hops = Math.max(0, end - mv.from),
      T2 = hops * T.hop;
    if (t1 < T2) {
      const s = t1 / T.hop,
        k = Math.floor(s),
        u = s - k,
        a = mv.from + k,
        A = a < 0 ? spot(p, mv.by, pre) : CDL.xy(a),
        B = CDL.xy(a + 1),
        e = io(u);
      out.xy[mv.by] = [A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e];
      out.lift = { [mv.by]: Math.sin(u * Math.PI) * 7 };
      out.st = 'hop' + k;
      out.u = u;
      out.left = end - a - (u > 0.5 ? 1 : 0);
      out.at = a;
      out.pre = pre;
      return out;
    }
    if (mv.via != null && t1 < T2 + T.cut) {
      const u = io((t1 - T2) / T.cut),
        [x0, y0] = CDL.xy(mv.via),
        [x1, y1] = CDL.xy(mv.to),
        [cx, cy] = CDL.ctl(mv.via);
      out.xy[mv.by] = [
        (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1,
        (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1,
      ];
      out.lift = { [mv.by]: Math.sin(u * Math.PI) * 10 };
      out.st = 'cut';
      out.u = u;
      out.pre = pre;
      return out;
    }
    out.st = 'done';
    return out;
  }
  function callText(S, mv) {
    const who = nm(S, mv.by),
      need = mv.need != null ? CDL.NAME[mv.need].toLowerCase() : '';
    switch (mv.call) {
      case 'castle':
        return [`${who} reached the Candy Castle!`, 'win'];
      case 'trap':
        return [`Caught in ${mv.trap === mv.by ? 'their own' : nm(S, mv.trap) + "'s"} gum trap!`, 'bad'];
      case 'gum':
        return [`Stuck in bubble gum! Needs ${need}`, 'bad'];
      case 'still':
        return [`Still stuck! Needs ${need}`, 'bad'];
      case 'over':
        return ['Too far! Stay put', 'bad'];
      case 'rush':
        return [`${mv.boost ? 'Comeback boost + ' : ''}Sugar Rush! Draw again`, 'good'];
      case 'cut':
        return [`${mv.via === 4 ? 'Rainbow Trail' : 'Cotton Candy Pass'}!`, 'good'];
      case 'back':
        return [`Oh no, back to ${esc(CDL.PIC[mv.to][1])}!`, 'bad'];
      case 'pic':
        return [`${mv.boost ? 'Comeback boost! ' : 'Whoosh! '}${esc(CDL.PIC[mv.to][1])}`, 'good'];
      case 'boost':
        return ['Comeback boost! Free double', 'good'];
      case 'freed':
        return ['Free from the gum!', 'good'];
      case 'double':
        return ['Double hop!', 'good']; /* no extra rx word pop */
      case 'swap':
        return [`Sweet Swap! ${who} and ${nm(S, mv.with)} trade places`, 'good'];
      case 'lead':
        return [`Sweet Swap! ${who} is already in front`, 'good'];
    }
    return null;
  }
  /* the next squares ahead of you, so a card means something the moment it turns up */
  function mineNext(p, me) {
    const at = p.pos[me] == null ? -1 : p.pos[me];
    if (p.stuck[me] != null || at >= N - 1) return '';
    const next = [];
    for (let i = at + 1; i < N && next.length < 7; i++) next.push(i);
    return `<div class="cynext"><small>Next squares</small><p>${next.map(i => `<i class="${CDL.PIC[i] ? 'pic' : ''}" style="background:${CDL.PIC[i] ? '#FF8DC1' : CDL.COL[CDL.C[i]]}">${CDL.PIC[i] ? `<svg viewBox="-12 -13 24 26">${CDL.ICON[CDL.PIC[i][0]]}</svg>` : ''}</i>`).join('')}</p></div>`;
  }
  const sqTxt = v => (v == null || v < 0 ? 'Start' : v >= N ? 'Castle' : String(v + 1));

  if (!document.getElementById('cy-css')) {
    const st = document.createElement('style');
    st.id = 'cy-css';
    st.textContent = `
html.ingame:has(.cytv) .tvtop,html.ingame:has(.cytv) #host,html.ingame:has(.cytv) #bubble{display:none!important}
html.ingame:has(.cytv) #stage{top:0;padding:0}
.cytv{position:absolute;inset:0;overflow:hidden;font-family:"Lavi Text",ui-rounded,system-ui,sans-serif;color:#fff;background:radial-gradient(ellipse at 30% 30%,#ff8fc4,#d9468f 60%,#8a1f57)}
.cytv::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.12) 2px,transparent 3px) 0 0/40px 40px}
.cyboard{position:absolute;left:56px;top:30px;width:${Math.round(CDL.W * K)}px;height:1020px}.cyboard>svg{position:absolute;inset:0;width:100%;height:100%;display:block}.cyboard>svg.art{filter:drop-shadow(0 14px 30px rgba(0,0,0,.4))}
.cypw{position:absolute;left:0;top:0;width:50px;height:58px;margin:-48px 0 0 -25px;will-change:transform;z-index:2}.cypw svg{width:100%;height:100%;display:block;filter:drop-shadow(0 3px 3px rgba(0,0,0,.4))}
.cypw.turn{z-index:3}.cypw.turn::after{content:"";position:absolute;left:50%;bottom:-4px;width:54px;height:16px;margin-left:-27px;border-radius:50%;background:radial-gradient(#FFF6A8,rgba(255,214,71,0) 70%);z-index:-1;animation:cypul 1s ease-in-out infinite alternate}@keyframes cypul{to{transform:scale(1.4)}}
.cypw.stuck svg{animation:cywob 1.2s ease-in-out infinite}@keyframes cywob{50%{transform:rotate(-7deg)}}
.cypw b{position:absolute;left:50%;top:-24px;transform:translateX(-50%);width:28px;height:28px;border-radius:50%;background:var(--pc);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);display:none}
.cypw.turn b{display:block}
.cypw.c3{width:66px;height:108px;margin:-100px 0 0 -33px}.cypw.c3 svg{position:relative;filter:drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 3px 3px rgba(0,0,0,.45))}.cypw.c3::before{content:"";position:absolute;left:50%;bottom:2px;width:34px;height:12px;margin-left:-17px;border-radius:50%;background:var(--pc);border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.35)}.cypw.c3 b{top:-18px}.cypw.c3.turn::after{bottom:-4px}
.cyside{position:absolute;left:${Math.round(CDL.W * K) + 100}px;right:48px;top:36px;bottom:30px;display:flex;flex-direction:column;gap:20px}
.cyban{padding:14px 26px;border-radius:26px;background:linear-gradient(#5a1d45,#33102a);border-left:14px solid #F2559A;box-shadow:inset 0 -5px 0 #F2559A,0 8px 18px rgba(0,0,0,.35)}
.cyban b{font-family:"Lavi Display",ui-rounded,sans-serif;font-weight:400;font-size:46px;line-height:1}.cyban span{display:block;font-size:22px;font-weight:700;opacity:.9;margin-top:4px}
.cymid{display:flex;align-items:center;gap:28px;min-height:300px}.cyc{flex:none}
.cycard{width:150px;height:210px;flex:none;filter:drop-shadow(0 8px 14px rgba(0,0,0,.35))}.cycard svg{width:100%;height:100%;display:block}.cycard.big{width:200px;height:280px}
.cyct{font:900 15px "Lavi Display",sans-serif;fill:#E0559A}.cycn{font:900 13px "Lavi Display",sans-serif;fill:#5a1d45}.cycn.sm{font-size:10.5px}
.cytv .cyside .cycn{font-size:17px}.cytv .cyside .cycn.dbl{font-size:13.5px}.cytv .cyside .cycn.sm{font-size:12px} 
.cyflip{position:relative;width:200px;height:280px;flex:none;perspective:900px}.cyflip>.cycard{position:absolute;inset:0;width:100%;height:100%;backface-visibility:hidden;transition:transform .5s}
.cyflip>.cycard.back{transform:rotateY(0)}.cyflip>.cycard:not(.back){transform:rotateY(180deg)}.cyflip.up>.cycard.back{transform:rotateY(-180deg)}.cyflip.up>.cycard:not(.back){transform:rotateY(0)}
.cyflip.go>.cycard{animation:none}.cyflip.go>.cycard.back{animation:cyfb .6s .25s both}.cyflip.go>.cycard:not(.back){animation:cyff .6s .25s both}
@keyframes cyfb{from{transform:rotateY(0)}to{transform:rotateY(-180deg)}}@keyframes cyff{from{transform:rotateY(180deg) scale(1)}60%{transform:rotateY(0) scale(1.08)}to{transform:rotateY(0) scale(1)}}
.cymsg{flex:1;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:42px;line-height:1.15;text-shadow:0 3px 0 rgba(0,0,0,.3)}.cymsg small{display:block;font-family:"Lavi Text",ui-rounded,sans-serif;font-size:24px;font-weight:700;opacity:.9;margin-top:10px}
.cylist{display:flex;flex-direction:column;gap:12px}
.cyrow{display:flex;align-items:center;gap:16px;padding:8px 22px 8px 10px;border-radius:999px;background:rgba(60,10,40,.5);border:4px solid transparent;font-weight:700;font-size:24px}
.cyrow.on{border-color:#F2559A;background:linear-gradient(90deg,color-mix(in srgb,var(--pc) 50%,#3b1030),#3b1030)}
:root .cyrow .av{width:58px!important;height:58px!important;flex:none;overflow:hidden;display:grid;border-radius:50%;background:#fff;box-shadow:0 0 0 4px var(--pc);border:0!important;box-sizing:border-box}:root .cyrow .av>*{width:100%!important;height:100%!important;border:0!important;box-sizing:border-box}
.cyrow .gb{width:34px;height:40px;flex:none}.cyrow .gb svg{width:100%;height:100%}
.cyrow b{font-family:"Lavi Display",ui-rounded,sans-serif;font-weight:400;font-size:32px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cyrow .sq{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:34px;color:#FFC1DA;text-align:right;min-width:90px}
.cyrow .tag{font-size:18px;padding:3px 12px;border-radius:99px;background:#FF7FC0;color:#4a0d30;white-space:nowrap}
.cyside.many{gap:14px}.cyside.many .cymid{min-height:250px}.cyside.many .cyflip,.cyside.many .cycard.big{width:170px;height:238px}.cyside.many .cymsg{font-size:36px}.cyside.many .cyrow{padding:5px 20px 5px 8px}:root .cyside.many .cyrow .av{width:48px!important;height:48px!important}.cyside.many .cyrow b{font-size:28px}.cyside.many .cylist{gap:8px}
.cycall{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:5;padding:18px 38px;border-radius:30px;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:50px;line-height:1.1;text-align:center;max-width:780px;background:#fff;color:#C2185B;border:6px solid #FF7FC0;box-shadow:0 14px 40px rgba(0,0,0,.4);animation:cycall .45s cubic-bezier(.2,1.6,.4,1) both;pointer-events:none}
.cycall.bad{color:#6A1B9A;border-color:#B388FF}.cycall.win{color:#8a5a00;border-color:#F2559A;background:#FFF8D6;font-size:58px}@keyframes cycall{from{transform:translate(-50%,-50%) scale(.3);opacity:0}}
.cyset{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:linear-gradient(#5a1d45,#33102a);border:6px solid #F2559A;border-radius:34px;padding:34px 60px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.5);min-width:860px;z-index:6}
.cyset h1{margin:0;font-family:"Lavi Display",ui-rounded,sans-serif;font-weight:400;font-size:84px;color:#FFC1DA;text-shadow:0 6px 0 rgba(0,0,0,.45)}
.cyset p{font-size:28px;font-weight:700;margin:10px 0}.cyset .ppl{display:flex;justify-content:center;gap:26px;margin:22px 0}.cyset .ppl>div{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:22px;font-weight:700}
:root .cyset .ppl .av{width:84px!important;height:84px!important;overflow:hidden;display:grid;border-radius:50%;background:#fff;box-shadow:0 0 0 5px var(--pc);border:0!important;box-sizing:border-box}:root .cyset .ppl .av>*{width:100%!important;height:100%!important;border:0!important;box-sizing:border-box}
.cyset .how{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:20px}.cyset .how div{background:rgba(255,255,255,.08);border-radius:20px;padding:14px;font-size:21px;font-weight:700}.cyset .how b{display:block;font-family:"Lavi Display",ui-rounded,sans-serif;font-weight:400;font-size:30px;color:#FFC1DA}
.cyset .fd{display:flex;flex-direction:column;align-items:center;gap:10px}.cyset .fd .cyflip,.cyset .fd .cycard.big{width:130px;height:182px}.cyset .fd.win .cyflip{animation:cyfw .4s 1.6s both}@keyframes cyfw{to{filter:drop-shadow(0 0 22px #FFD447) drop-shadow(0 0 8px #FFD447);transform:scale(1.08)}}
.cyset .first{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:54px;color:#FFC1DA;margin-top:16px;animation:cycall .5s 1.6s cubic-bezier(.2,1.6,.4,1) both}

.cyp{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;width:100%}
.cyp .cywho{font-size:24px;font-weight:900}.cyp .sub{font-size:16px;font-weight:700;opacity:.8}
.cypdraw{border:0;background:none;padding:0;width:min(52vw,210px);-webkit-tap-highlight-color:transparent}.cypdraw .cycard{width:100%;height:auto;aspect-ratio:100/140}
.cypdraw.go{animation:cygo .9s ease-in-out infinite alternate}@keyframes cygo{to{transform:scale(1.05) rotate(-2deg)}}
.cyptrap{border:0;border-radius:16px;padding:12px 18px;font:inherit;font-weight:900;font-size:16px;background:#FFD3E8;color:#8a1f57}
.cysq{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:54px;line-height:1;color:var(--pc)}
.cyp .cycard{width:120px;height:168px}.cyp .cypdraw .cycard{width:100%;height:auto}
.cyseg{display:flex;gap:6px;margin:6px 0 12px}.cyseg button{flex:1;border:0;border-radius:14px;padding:12px 4px;font:inherit;font-weight:900;font-size:15px;background:rgba(127,127,127,.15);color:inherit}.cyseg button.on{background:#E0559A;color:#fff}
.cylbl{font-weight:900;font-size:14px;opacity:.7;text-transform:uppercase;letter-spacing:1px}
.cyord{display:flex;flex-direction:column;gap:8px;width:100%;max-width:340px;margin:14px auto 0}.cyorow{display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:10px 14px;box-shadow:0 2px 0 rgba(42,45,58,.08);color:#2A2D3A}.cyorow.me{outline:3px solid #E0559A}.cyorow i{width:16px;height:16px;border-radius:50%;background:var(--pc);flex:none}.cyorow b{font-size:17px;font-weight:900}.cyorow span{margin-left:auto;font-size:15px;font-weight:700;opacity:.75}.cyorow em{font-style:normal;font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:.5px;background:#E0559A;color:#fff;border-radius:999px;padding:3px 9px}.cyorow em.nx{background:#FFD3E8;color:#8a1f57} 
.cywait{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding-top:8px}.cywait b{font-size:24px}.cywait span{font-size:16px;font-weight:700;opacity:.85}
`;
    document.head.appendChild(st);
  }

  /* the way to the castle in one line: everyone's face where they stand, and the places in between */
  function trail(S, pos, face, now) {
    const P = S.pub.P,
      seen = {};
    return `<span class="st">Start</span><i class="ln">${CDL.COL.concat(CDL.COL, CDL.COL)
      .map(c => `<u style="background:${c}"></u>`)
      .join('')}</i>${P.map(s => {
      const v = pos[s],
        f = v == null || v < 0 ? 0 : Math.min(1, (v + 1) / N),
        slot = Math.round(f * 16),
        n = (seen[slot] = (seen[slot] || 0) + 1);
      return `<b class="${s === now ? 'on' : ''}" style="left:calc(var(--a) + (100% - var(--a) - var(--z)) * ${f.toFixed(3)});--pc:${colOf(S, s)};--n:${n - 1}">${face(s)}</b>`;
    }).join('')}<span class="ca"><svg viewBox="0 0 40 36" aria-hidden="true"><path d="M4 34V15l5-9 5 9v5h3V12l3-9 3 9v8h3v-5l5-9 5 9v19z" fill="#FF8DC1" stroke="#C2337A" stroke-width="2" stroke-linejoin="round"/><path d="M16 34v-7a4 4 0 0 1 8 0v7z" fill="#8A3B12"/></svg></span>`;
  }
  function sideHTML(S, ms) {
    const p = S.pub,
      P = p.P,
      mv = p.phase === 'move' ? p.mv : null,
      turn = mv ? mv.by : p.turn,
      t = mv ? L.now() - mv.t0 : 0;
    const shown = mv && ms && ms.pre ? Object.assign({}, p.pos, ms.pre) : p.pos;
    const secs = p.phase === 'turn' ? Math.max(0, Math.ceil((p.dl - L.now()) / 1000)) : 0;
    let m;
    if (p.phase === 'turn') {
      const lt =
        p.lastTrap && L.now() - p.lastTrap.t0 < 3500 && p.lastTrap.by === p.turn
          ? `${nm(S, p.turn)} dropped gum in front of ${nm(S, p.lastTrap.on)}!`
          : null;
      m = `${lt || nm(S, p.turn) + "'s turn"}<small>${p.stuck[p.turn] != null ? `Stuck in gum: needs ${CDL.NAME[p.stuck[p.turn]].toLowerCase()}. ` : ''}Draw a card on your phone${secs <= 10 ? ` · ${secs}` : ''}</small>`;
    } else if (mv)
      m = `${nm(S, mv.by)} drew ${t < 700 ? '…' : cardName(mv.card)}${mv.boost && t >= 700 ? `<small>Comeback boost: a free ${mv.card[0] === 'p' ? 'picture card' : 'double'}</small>` : ''}${mv.auto && t >= 700 && !mv.boost ? '<small>Drawn automatically</small>' : ''}`;
    else m = '';
    const cardBox = mv
      ? `<div class="cyflip go" data-n="${mv.n}">${card(null, 1)}${card(mv.card, 1)}</div>`
      : p.mv
        ? `<div class="cyflip up">${card(null, 1)}${card(p.mv.card, 1)}</div>`
        : `<div class="cyflip">${card(null, 1)}${card(null, 1)}</div>`;
    return {
      ban: `<b>Candy Land</b><span>Find the Candy Castle · ${p.left} cards left</span>`,
      card: cardBox,
      msg: m,
      list: P.map(
        s =>
          `<div class="cyrow ${s === turn ? 'on' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}${me3(s) ? '' : `<span class="gb">${pawnSVG(colOf(S, s))}</span>`}<b>${nm(S, s)}</b>${p.stuck[s] != null && !(mv && mv.by === s && t < p.timing.card) ? '<span class="tag">Stuck</span>' : ''}<span class="sq">${sqTxt(shown[s])}</span></div>`,
      ).join(''),
    };
  }
  function setupHTML(S) {
    const p = S.pub;
    if (p.phase === 'first') {
      return `<div class="cyset"><h1>Who goes first?</h1><p>Everyone draws a card. The card that goes farthest from START goes first.</p>
        <div class="ppl">${p.P.map(s => `<div class="fd${s === p.first ? ' win' : ''}" style="--pc:${colOf(S, s)}"><div class="cyflip go">${card(null, 1)}${card(p.fd[s], 1)}</div>${L.av(s)}<span>${nm(S, s)}</span></div>`).join('')}</div>
        <div class="first">${nm(S, p.first)} goes first!</div></div>`;
    }
    return `<div class="cyset"><h1>Candy Land</h1><p>Draw a card on your phone and hop to the next square of that color.</p>
      <div class="ppl">${p.P.map(s => `<div style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span></div>`).join('')}</div>
      <p>${p.extras ? 'With gum traps and comeback boosts' : 'Classic rules, no extras'} · first to the Candy Castle wins</p>
      <div class="how"><div><b>Draw</b>Hop to the next square of that color. Doubles hop twice</div><div><b>Pictures</b>Picture cards send you straight to that square, even backwards</div><div><b>Bubble gum</b>Stuck until you draw that square's color</div></div>
      <p style="margin-top:20px;opacity:.85">${nm(S, p.P[0])} starts the game on their phone</p></div>`;
  }
  function frame(el, S) {
    const p = S.pub;
    if (!p || !p.P) return;
    if (!el.querySelector('.cytv.play')) {
      el.__hk = null;
      L.paint(
        el,
        `<div class="cytv play cy3 cywarm"><div class="cyboard"><svg class="art" viewBox="0 0 ${CDL.W} ${CDL.H}">${CDL.art()}</svg><svg class="dyn" viewBox="0 0 ${CDL.W} ${CDL.H}"></svg>${p.P.map(s => `<div class="cypw${me3(s) ? ' c3' : ''}" data-s="${s}" style="--pc:${colOf(S, s)}"><b></b>${me3(s) || pawnSVG(colOf(S, s))}</div>`).join('')}<div class="cycalls"></div></div><div class="cyside"><div class="cyban"></div><div class="cymid"><div class="cyc"></div><div class="cymsg"></div></div><div class="cylist"></div></div><div class="cyway"></div><div class="cyov"></div></div>`,
      );
    }
    // a picture of the land until the 3D board stands; the flat board only if 3D can't run here
    const host = el.querySelector('.cytv');
    if (host.classList.contains('cywarm')) {
      if (host.querySelector('.cy3dcv')) host.classList.remove('cywarm');
      else {
        host.__t0 = host.__t0 || performance.now();
        if (/[?&]cy3d=0/.test(location.search) || (window.CY3D && window.CY3D.off) || performance.now() - host.__t0 > 30000)
          host.classList.remove('cywarm', 'cy3');
      }
    }
    const ov = el.querySelector('.cyov');
    paint(ov, p.phase === 'setup' || p.phase === 'first' ? setupHTML(S) : '');
    // gum traps on the board, ringed in the color of whoever dropped them
    const dyn = el.querySelector('svg.dyn'),
      th = JSON.stringify(p.traps);
    if (dyn.__th !== th) {
      dyn.__th = th;
      dyn.innerHTML = Object.keys(p.traps)
        .map(k => {
          const [x, y] = CDL.SQ[+k];
          return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="7.8" fill="none" stroke="${colOf(S, p.traps[k])}" stroke-width="1.8"/><g transform="scale(.66)">${CDL.ICON.gumspot}</g></g>`;
        })
        .join('');
    }
    const mv = p.phase === 'move' || (p.phase === 'end' && p.mv && L.now() - p.mv.t0 < 12000) ? p.mv : null,
      t = mv ? L.now() - mv.t0 : 0,
      ms = mv ? moving(p, t) : null;
    const side = el.querySelector('.cyside');
    side.classList.toggle('many', p.P.length > 3);
    const sh = sideHTML(S, ms);
    paint(side.querySelector('.cyban'), sh.ban);
    paint(side.querySelector('.cyc'), sh.card);
    paint(side.querySelector('.cymsg'), sh.msg);
    paint(side.querySelector('.cylist'), sh.list);
    const base = ms && ms.pre ? Object.assign({}, p.pos, ms.pre) : p.pos;
    paint(
      el.querySelector('.cyway'),
      p.phase === 'turn' || p.phase === 'move' ? trail(S, base, s => L.av(s), mv ? mv.by : p.turn) : '',
    );
    el.querySelectorAll('.cypw').forEach(d => {
      const s = d.dataset.s;
      let xy = ms && ms.xy[s],
        lift = (ms && ms.lift && ms.lift[s]) || 0;
      if (!xy) xy = spot(p, s, base);
      d.style.transform = `translate(${(xy[0] * K).toFixed(1)}px,${((xy[1] - lift) * K).toFixed(1)}px)${lift ? ' scale(1.08)' : ''}`;
      d.classList.toggle('turn', p.phase !== 'setup' && p.phase !== 'first' && s === (mv ? mv.by : p.turn));
      d.classList.toggle('stuck', p.stuck[s] != null && !(ms && ms.st !== 'done' && s === mv.by));
    });
    cy3(el, S, p, ms, mv, base);
    // the big call when the pawn lands; sounds once per step
    const calls = el.querySelector('.cycalls');
    if (ms) {
      const key = mv.n + ':' + ms.st;
      if (el.__st !== key) {
        const first = el.__st == null;
        el.__st = key;
        if (!first)
          try {
            if (ms.st.startsWith('hop')) L.sfx('tick');
            else if (ms.st === 'cut' || ms.st === 'swap') L.sfx('right');
            else if (ms.st === 'glide') L.sfx('reveal');
          } catch (error) {
            report(error);
          }
        if (ms.st === 'done') {
          const c = callText(S, mv);
          if (c && calls.__n !== mv.n) {
            calls.__n = mv.n;
            calls.innerHTML = `<div class="cycall ${c[1]}">${c[0]}</div>`;
            try {
              L.sfx(c[1] === 'win' ? 'win' : c[1] === 'bad' ? 'wrong' : 'ding');
            } catch (error) {
              report(error);
            }
            setTimeout(
              () => {
                if (calls.__n === mv.n) calls.innerHTML = '';
              },
              (p.timing.call || 1100) + 900,
            );
          } else if (!c)
            try {
              L.sfx('pop');
            } catch (error) {
              report(error);
            }
        }
      }
      if (ms.st === 'card' && el.__flip !== mv.n) {
        el.__flip = mv.n;
        try {
          L.sfx('reveal');
        } catch (error) {
          report(error);
        }
      }
    } else if (calls.innerHTML && p.phase === 'turn') {
      calls.innerHTML = '';
      calls.__n = null;
    } /* never into the next turn */
  }
  /* the board in real 3D (cy3d.js); the flat board stays as the fallback (?cy3d=0) */
  if (!window.CY3D && !document.getElementById('cy3d-js')) {
    const sj = document.createElement('script');
    sj.id = 'cy3d-js';
    sj.src = './cy3d.js?v=1';
    document.head.appendChild(sj);
  }
  {
    const st = document.createElement('style');
    st.textContent = `.cytv.cy3{background:#ffd9ec}.cytv.cy3::before{display:none}.cy3dcv{position:absolute;inset:0;width:100%;height:100%;display:block}
.cytv.cy3 .cyboard>svg,.cytv.cy3 .cypw{display:none}.cytv.cy3 .cymsg{background:rgba(255,255,255,.94);color:#2A2D3A;border-radius:28px;padding:16px 24px;text-shadow:none;box-shadow:0 8px 20px rgba(120,20,70,.18)}.cytv.cy3 .cyban{background:#fff;color:#2A2D3A;border-left-color:#E0559A;box-shadow:inset 0 -5px 0 #FF9CC9,0 8px 20px rgba(120,20,70,.18)}.cytv.cy3 .cyban b{color:#C2337A}.cytv.cy3 .cyrow{background:rgba(255,255,255,.94);color:#2A2D3A;box-shadow:0 4px 12px rgba(120,20,70,.14)}.cytv.cy3 .cyrow.on{background:linear-gradient(90deg,color-mix(in srgb,var(--pc) 28%,#fff),#fff);border-color:#E0559A}.cytv.cy3 .cyrow .sq{color:#C2337A}.cytv.cy3 .cymsg{font-size:52px}.cytv.cy3 .cymsg small{font-size:30px;opacity:.85}.cytv.cy3 .cyrow b{font-size:36px}.cytv.cy3 .cyside.many .cymsg{font-size:44px}.cytv.cy3 .cyside{z-index:2}
.cytv.cy3 .cyside::before{content:"";position:absolute;inset:-36px -48px -30px -40px;background:linear-gradient(90deg,rgba(255,214,232,0),rgba(255,214,232,.25) 18%,rgba(255,200,225,.4));z-index:-1;border-radius:60px 0 0 60px}
.cytv.cy3 .cyset{z-index:6}
.cytv.cywarm{background:url(./art/candy/land.webp) 50% 50%/cover}.cytv.cywarm .cyside::before{display:none}
.cyway{--a:160px;--z:120px;position:relative}.cyway:empty{display:none}.cytv .cyway{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);width:1500px;max-width:calc(100% - 80px);height:84px;border-radius:999px;background:rgba(255,255,255,.95);box-shadow:0 8px 22px rgba(120,20,70,.22);z-index:3}
.cyway .ln{position:absolute;left:var(--a);right:var(--z);top:50%;height:20px;margin-top:-10px;display:flex;gap:3px}.cyway .ln u{flex:1;border-radius:6px}
.cyway .st{position:absolute;left:26px;top:50%;transform:translateY(-50%);font:600 30px Fredoka,sans-serif;color:#C2337A}.cyway .ca{position:absolute;right:22px;top:50%;width:80px;transform:translateY(-58%)}.cyway .ca svg{width:100%;display:block}
.cyway b{position:absolute;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;background:#fff;box-shadow:0 0 0 5px var(--pc),0 4px 10px rgba(60,10,40,.35);transform:translate(calc(var(--n)*34px),calc(var(--n)*-10px));transition:left .35s;overflow:visible}.cyway b.on{z-index:2;scale:1.25}.cyway b .av{width:100%!important;height:100%!important;border-radius:50%;overflow:hidden;display:grid}.cyway b .av>*{width:100%!important;height:100%!important}
.cyp .cyway{--a:70px;--z:46px;width:100%;height:46px;margin:8px 0;border-radius:999px;background:#fff;box-shadow:0 3px 0 #F3C6DA}.cyp .cyway .ln{height:10px;margin-top:-5px;gap:1px}.cyp .cyway .ln u{border-radius:3px}.cyp .cyway .st{left:10px;font-size:14px}.cyp .cyway .ca{right:9px;width:32px}.cyp .cyway b{width:28px;height:28px;margin:-14px 0 0 -14px;box-shadow:0 0 0 2px var(--pc);transform:translate(calc(var(--n)*15px),calc(var(--n)*-5px))}
.cyset{min-width:1120px!important;padding:40px 70px!important}.cyset p{font-size:36px!important}.cyset .ppl>div{font-size:28px!important}.cyset .how{gap:20px!important}.cyset .how div{font-size:29px!important;padding:18px!important}.cyset .how b{font-size:40px!important}.cyset h1{font-size:96px!important}.cypt2 .cymeb{gap:12px}.cyfig.sm{width:86px;height:118px}.cypt2 .cypos .cywho{font-size:28px}.cypt2 .cypdraw{max-width:68vw}
.cyset{background:#fff;color:#2A2D3A;border:6px solid #FF9CC9;box-shadow:0 18px 50px rgba(120,20,70,.25);font-family:Fredoka,sans-serif}.cyset h1{color:#C2337A;text-shadow:none}.cyset p{color:#2A2D3A}.cyset .ppl>div{color:#2A2D3A}.cyset .how div{background:#FFE6F1;color:#2A2D3A}.cyset .how b{color:#C2337A}.cyset .first{color:#C2337A}.cyset .fd.win .cyflip{animation-name:cyfw2}@keyframes cyfw2{to{filter:drop-shadow(0 0 22px #FF9CC9) drop-shadow(0 0 8px #E0559A);transform:scale(1.08)}}
.cypw2{gap:14px}.cypw2 .cywho{font-size:26px}.cymeb{display:flex;align-items:center;gap:16px;justify-content:center;width:100%}.cymeb .cyfig{width:110px;height:150px;display:grid;place-items:end center}.cymeb .cyfig>*{max-width:100%;max-height:100%}.cypos{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left}
.cysq2{display:flex;align-items:center;gap:10px;font-family:"Lavi Display",Fredoka,ui-rounded,sans-serif;font-size:56px;line-height:1;color:#2A2D3A}.cysq2 i{width:22px;height:22px;border-radius:50%;background:var(--pc);box-shadow:0 0 0 4px #fff,0 0 0 6px var(--pc)}
.cynext{width:100%}.cynext small{font-size:14px;font-weight:600;color:#5A5D6B}.cynext p{display:flex;gap:4px;justify-content:center;margin:6px 0 0}.cynext i{flex:1;max-width:44px;height:38px;border-radius:10px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.14),0 2px 4px rgba(60,10,40,.2);display:grid;place-items:center}.cynext svg{width:26px;height:28px}
.cyld{display:flex;flex-direction:column;align-items:center;gap:6px}`;
    document.head.appendChild(st);
  }
  function cy3(el, S, p, ms, mv, base) {
    if (!window.CY3D) return;
    const turn = p.phase === 'setup' ? null : mv ? mv.by : p.turn,
      done = ms && ms.st === 'done';
    let call = null;
    if (mv && done) {
      const c = callText(S, mv);
      call = c && c[1];
    }
    const list = p.P.map(s => {
      let xy = ms && ms.xy[s],
        lift = (ms && ms.lift && ms.lift[s]) || 0;
      if (!xy) xy = spot(p, s, base);
      const at = base[s];
      const moving = !!(ms && ms.xy[s] && ms.st !== 'card' && ms.st !== 'done');
      let mood = null;
      if (p.phase === 'end' && ((p.over && p.over.winner) || p.won) === s) mood = 'win';
      else if (mv && done && mv.by === s && call) mood = call === 'bad' ? 'sad' : 'cheer';
      return {
        s,
        xy,
        lift,
        col: colOf(S, s),
        moving,
        stuck: p.stuck[s] != null && !moving,
        mood,
        home: !moving && (at == null || at < 0),
      };
    });
    const traps = {};
    Object.keys(p.traps || {}).forEach(k => {
      traps[k] = { col: colOf(S, p.traps[k]) };
    });
    try {
      window.CY3D.frame(el, S, list, {
        CDL,
        focus: turn,
        phase: p.phase,
        traps,
        win: p.phase === 'end' && !!((p.over && p.over.winner) || p.won),
        wn:
          (p.over && p.over.winner) || p.won
            ? String((S.names || {})[(p.over && p.over.winner) || p.won] || (p.over && p.over.winner) || p.won)
            : '',
        wc: (p.over && p.over.winner) || p.won ? colOf(S, (p.over && p.over.winner) || p.won) : '',
        mv:
          ms && mv
            ? {
                st: ms.st,
                u: ms.u,
                left: ms.left,
                at: ms.at,
                by: mv.by,
                with: mv.with,
                from: mv.from,
                to: mv.to,
                via: mv.via,
                card: mv.card,
                call,
                n: mv.n,
              }
            : null,
      });
    } catch (e) {
      (window.CY3D.err || []).push('frame ' + e.message);
    }
  }
  (function rxf() {
    if (!window.RX || !RX.in) return setTimeout(rxf, 500);
    if (RX.in.__cy) return;
    const o = RX.in;
    RX.in = function (m) {
      if (m && m.k === 'score' && L.state && L.state.key === 'tvcandy') {
        const t = Date.now(),
          ok = !RX.__cyLead || t - RX.__cyLead > 25000;
        m = Object.assign({}, m, { ev: ok ? (m.ev || []).filter(e => e.lead).slice(0, 1) : [] });
        if (m.ev.length) RX.__cyLead = t;
      }
      return o.call(this, m);
    };
    RX.in.__cy = 1;
  })();
  L.game('tvcandy', {
    title: 'Candy Land',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      const run = () => {
        const S2 = L.state;
        if (!S2 || S2.key !== 'tvcandy' || !el.isConnected) {
          el.__raf = 0;
          return;
        }
        el.__rt = performance.now();
        if (S2.pub) frame(el, S2);
        el.__raf = requestAnimationFrame(run);
      };
      if (el.__raf && performance.now() - el.__rt < 700) return;
      cancelAnimationFrame(el.__raf);
      run();
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat;
      if (p.over)
        return paint(
          el,
          `<div class="cywait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You reached the Candy Castle!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      if (!p.P.includes(me))
        return paint(el, `<div class="cywait"><b>Watch the TV</b><span>Candy Land is on</span></div>`);
      if (p.phase === 'setup') {
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="cywait">${L.fig(me, 'happy')}<b>Candy Land</b><span>${nm(S, p.P[0])} starts the game.</span></div>`,
          );
        return paint(
          el,
          `<h1 class="h">Candy Land</h1><p class="hs">Draw cards on your phone and race to the Candy Castle on the TV.</p>
          <div class="cylbl">Rules</div><div class="cyseg">${[
            [1, 'With extras'],
            [0, 'Classic'],
          ]
            .map(
              ([v, t]) =>
                `<button class="${p.extras === v ? 'on' : ''}" data-a="cy-extras" data-v="${v}">${t}</button>`,
            )
            .join('')}</div>
          <p class="hs">${p.extras ? 'Extras: once a game you can drop a gum trap in front of the leader, and anyone 20 squares behind gets free catch-up cards.' : 'Classic: just the cards, the shortcuts, the gum squares and the Sweet Swap.'} About ${Math.round((p.P.length * 22 * 6) / 60)} minutes.</p><button class="btn pink" data-a="cy-go">Start</button>`,
        );
      }
      const pc = colOf(S, me),
        sq = p.pos[me];
      if (p.phase === 'first')
        return paint(
          el,
          `<div class="cyp"><div class="cywho">${p.first === me ? 'You go first!' : nm(S, p.first) + ' goes first'}</div><div class="sub">You drew ${cardName(p.fd[me])}</div>${card(p.fd[me])}</div>`,
        );
      const mine = p.phase === 'turn' && p.turn === me,
        stuck = p.stuck[me];
      if (mine)
        return paint(
          el,
          `<div class="cyp cypt2"><div class="cymeb"><div class="cyfig sm">${L.fig(me, 'cheer')}</div><div class="cypos"><div class="cywho">Your turn!</div><div class="sub">${stuck != null ? `Stuck in gum: draw ${CDL.NAME[stuck].toLowerCase()} to get free` : sq < 0 ? "You're at the start" : `You're on square ${sq + 1} of ${N}`}</div></div></div>
        <button class="cypdraw go" data-a="cy-draw" aria-label="Draw a card">${card(null)}</button><div class="sub">Tap the cards to draw</div>
        <div class="cyway">${trail(S, p.pos, s => L.av(s), me)}</div>${mineNext(p, me)}
        ${p.canTrap && (p.pos[p.canTrap] ?? -1) >= 0 ? `<button class="cyptrap" data-a="cy-trap">Drop gum in front of ${nm(S, p.canTrap)}</button><div class="sub" style="font-size:13px">Once a game. Whoever lands on it first gets stuck.</div>` : ''}</div>`,
        );
      const mv = p.mv,
        who = p.phase === 'move' && mv ? mv.by : p.turn;
      const trk = `<div class="cyway">${trail(S, p.pos, s => L.av(s), who)}</div>`;
      return paint(
        el,
        `<div class="cyp cypw2"><div class="cywho">${who === me ? 'Watch the TV!' : nm(S, who) + "'s turn"}</div>
        <div class="cymeb"><div class="cyfig">${L.fig(me, who === me ? 'cheer' : 'happy')}</div><div class="cypos"><span class="cysq2"><i style="--pc:${pc}"></i>${sqTxt(sq)}</span><div class="sub">${stuck != null ? `stuck in gum: you need ${CDL.NAME[stuck].toLowerCase()}` : sq >= 0 && sq < N ? `your square · ${N - 1 - sq} to the castle` : 'your square'}</div></div></div>
        ${trk}${
          mv && p.phase === 'move'
            ? `<div class="cyld">${card(mv.card)}<div class="sub">${mv.by === me ? 'You' : nm(S, mv.by)} drew ${cardName(mv.card)}</div></div>`
            : `${(() => {
                const i0 = Math.max(0, p.P.indexOf(p.turn)),
                  ord = p.P.slice(i0).concat(p.P.slice(0, i0));
                return `<div class="cyord">${ord
                  .map((s, k) => {
                    const v = p.pos[s];
                    return `<div class="cyorow${s === me ? ' me' : ''}"><i style="--pc:${colOf(S, s)}"></i><b>${s === me ? 'You' : esc(nm(S, s))}</b><span>${v == null || v < 0 ? 'Start' : v >= N ? 'Castle' : 'square ' + (v + 1)}</span>${k === 0 ? '<em>now</em>' : k === 1 ? '<em class="nx">next</em>' : ''}</div>`;
                  })
                  .join('')}</div>`;
              })()}<div class="sub" style="margin-top:6px">Your phone buzzes when it's your turn</div>`
        }</div>`,
      );
    },
    act(a, b) {
      const d = (b && b.dataset) || {};
      if (a === 'cy-extras') L.g('extras', { v: +d.v });
      if (a === 'cy-go') L.g('go');
      if (a === 'cy-trap') {
        L.g('trap');
        L.buzz && L.buzz(20);
      }
      if (a === 'cy-draw') {
        L.g('draw');
        L.buzz && L.buzz(25);
        if (b) {
          b.classList.remove('go');
          b.disabled = true;
        }
      }
    },
  });
})();
