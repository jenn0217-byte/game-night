/* Chimney Drop v3 (Dec 2, chim-p3): Jen's "go" on the new-look pictures. One shared snowy street for everyone; each player's
   3D sleigh (Blender, games/chimart/) flies in its own sky lane, staggered, with their face in the seat. Same rules as v2:
   tap to drop a present (2 in the air at most); chimney 10, dead centre 20; each house takes one present from each player per
   pass; one gold chimney per street counts double; 3 in a row is ON A ROLL (+5 each); light every house on a pass for
   WHOLE STREET +30. Lanes rotate every pass so nobody keeps the high (harder) lane. 45 s. Drawn fallbacks until art loads. */
window.ChimneyDrop = function (E) {
  const { W, H, COL, text, headAt } = E, INK = '#16224A', PH = E.ph /* wk-p28 */, GROUND = H - (PH ? 118 : 46), GV = PH ? 1100 : 700, CF = PH ? .35 : 1, BON = PH ? 15 : 30;
  const sfx = k => { try { E.sfx(k) } catch (_) { } };
  /* ---------- art ---------- */
  const ART = E.chimBase || 'games/chimart/', PIC = {};
  const PCOL = ['#3E7BFA', '#F2559A', '#9B5CFF', '#F59A23', '#2FB36A', '#E8443A', '#F5C518'];
  function pic(f) { if (f in PIC) return PIC[f]; PIC[f] = null; const im = new Image(); im.onload = () => { PIC[f] = im }; im.src = ART + f + '.webp'; return null }
  const preload = () => { ['cabin0', 'cabin1', 'cabin2', 'cabin3'].forEach(pic); for (let i = 0; i < 7; i++) { pic('sleigh' + i); pic('present' + i) } }; /* TV only: called from init */
  const rgb = h => { h = String(h || '#888').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255] };
  const ARTI = {}; function artIdx(s) { const c = COL[s]; if (ARTI[c] != null) return ARTI[c]; const a = rgb(c); let b = 0, bd = 1e9; PCOL.forEach((p, i) => { const q = rgb(p), d = (a[0] - q[0]) ** 2 * 2 + (a[1] - q[1]) ** 2 * 4 + (a[2] - q[2]) ** 2 * 3; if (d < bd) { bd = d; b = i } }); return ARTI[c] = b }
  /* ---------- backdrop (one full-height picture) ---------- */
  let SKY = null;
  function sky() {
    if (SKY) return SKY; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0D1640'); g.addColorStop(.45, '#1B2A66'); g.addColorStop(.72, '#33508F'); g.addColorStop(.9, '#5F7FB8'); q.fillStyle = g; q.fillRect(0, 0, W, H);
    let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 150; i++) { const z = rnd(); q.globalAlpha = .3 + z * .7; q.fillStyle = '#fff'; q.beginPath(); q.arc(rnd() * W, 90 + rnd() * (PH ? H * .55 : 430), .8 + z * 1.8, 0, 7); q.fill() } q.globalAlpha = 1;
    const mx = PH ? W - 130 : 1240, my = PH ? 210 : 150, mg = q.createRadialGradient(mx, my, 20, mx, my, 170); mg.addColorStop(0, 'rgba(255,240,190,.35)'); mg.addColorStop(1, 'rgba(255,240,190,0)'); q.fillStyle = mg; q.beginPath(); q.arc(mx, my, 170, 0, 7); q.fill();
    const mm = q.createRadialGradient(mx - 14, my - 14, 4, mx, my, 44); mm.addColorStop(0, '#FFFBE6'); mm.addColorStop(1, '#F3E2A8'); q.fillStyle = mm; q.beginPath(); q.arc(mx, my, 42, 0, 7); q.fill();
    const k = PH ? .9 : W / 1920, Y = y => H - (PH ? 78 : 0) - (960 - y) * k * 1.0;
    const pk = [[0, 640], [140, 520], [260, 600], [420, 470], [600, 610], [760, 500], [930, 615], [1120, 480], [1300, 600], [1480, 505], [1660, 610], [1800, 530], [1920, 590]];
    q.fillStyle = '#3A5A98'; q.beginPath(); q.moveTo(0, H); pk.forEach(([x, y]) => q.lineTo(x * k, Y(y))); q.lineTo(W, H); q.fill();
    q.fillStyle = 'rgba(223,232,248,.9)'; for (const [x, y] of [[140, 520], [420, 470], [1120, 480], [1480, 505]]) { q.beginPath(); q.moveTo(x * k, Y(y)); q.lineTo((x + 45) * k, Y(y + 40)); q.lineTo((x + 20) * k, Y(y + 35)); q.lineTo((x - 10) * k, Y(y + 55)); q.lineTo((x - 37) * k, Y(y + 32)); q.fill() }
    q.fillStyle = '#46679F'; q.beginPath(); q.moveTo(0, Y(760)); q.quadraticCurveTo(240 * k, Y(700), 520 * k, Y(745)); q.quadraticCurveTo(800 * k, Y(790), 1060 * k, Y(735)); q.quadraticCurveTo(1320 * k, Y(690), 1560 * k, Y(740)); q.quadraticCurveTo(1760 * k, Y(780), W, Y(725)); q.lineTo(W, H); q.lineTo(0, H); q.fill();
    const sg = q.createLinearGradient(0, GROUND - 30, 0, H); sg.addColorStop(0, '#EAF1FB'); sg.addColorStop(1, '#C3D6F1'); q.fillStyle = sg; q.beginPath(); q.moveTo(0, GROUND - 14); q.quadraticCurveTo(W * .2, GROUND - 40, W * .4, GROUND - 18); q.quadraticCurveTo(W * .65, GROUND + 4, W * .8, GROUND - 22); q.quadraticCurveTo(W * .92, GROUND - 34, W, GROUND - 20); q.lineTo(W, H); q.lineTo(0, H); q.fill();
    return SKY = cv;
  }
  /* ---------- street ---------- */
  const HW = () => PH ? 205 + Math.random() * 15 : 250 + Math.random() * 30;
  function street() {
    const hs = []; let x = PH ? 16 + Math.random() * 24 : 70 + Math.random() * 40, i = 0; const id0 = Math.floor(Math.random() * 1e6);
    while (x < W - (PH ? 215 : 230)) { const w = HW(), art = 'cabin' + (i % 4), flip = Math.random() < .5, dh = w * 852 / 1104, top = GROUND + 8 - dh, cx = x + w * (flip ? .325 : .675), ct = top + dh * .135;
      hs.push({ id: id0 + '_' + i, x, w, dh, top, art, flip, cx, ct, roof: ['#8A2F36', '#2F4C7A', '#4C3478', '#256A4E'][i % 4], wall: ['#8A5A33', '#7A4C28', '#96683C'][i % 3] }); x += w + (PH ? 8 + Math.random() * 20 : 20 + Math.random() * 70); i++ }
    const gold = Math.floor(Math.random() * hs.length); hs.forEach((h, k) => { h.gold = k === gold }); return hs;
  }
  const clone = st => st.map(h => ({ ...h, done: false }));
  /* drawn fallback house (only until the cabin picture arrives) */
  function houseDraw(c, h) { const bt = h.top + h.dh * .42, b = GROUND + 8; c.fillStyle = '#8C4A3A'; c.fillRect(h.cx - 14, h.ct, 28, bt - h.ct); c.fillStyle = h.wall; c.fillRect(h.x + h.w * .12, bt, h.w * .76, b - bt); c.fillStyle = h.roof; c.beginPath(); c.moveTo(h.x, bt + 8); c.lineTo(h.x + h.w / 2, h.top + h.dh * .12); c.lineTo(h.x + h.w, bt + 8); c.fill(); c.fillStyle = '#F6FAFF'; c.beginPath(); c.moveTo(h.x - 4, bt + 10); c.lineTo(h.x + h.w / 2, h.top + h.dh * .1); c.lineTo(h.x + h.w + 4, bt + 10); c.lineTo(h.x + h.w / 2, h.top + h.dh * .2); c.fill() }
  function gift(c, x, y, s, r, kind) { const im = PIC['present' + artIdx(s)]; c.save(); c.translate(x, y); c.rotate(r || 0); if (im) { const w = 48, hh = w * im.height / im.width; c.drawImage(im, -w / 2, -hh * .6, w, hh) } else { c.fillStyle = COL[s]; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-17, -17, 34, 34, 4); c.fill(); c.stroke(); c.fillStyle = '#FFD24A'; c.fillRect(-4, -17, 8, 34); c.fillRect(-17, -4, 34, 8) } c.restore() }
  const SW = 178; /* sleigh drawn width; picture is 1097x824 */
  function sleigh(c, x, y, s) { /* x = front tip, y = top of the picture */
    const im = PIC['sleigh' + artIdx(s)], hh = SW * 824 / 1097, l = x - SW;
    if (im) c.drawImage(im, l, y, SW, hh);
    else { c.fillStyle = COL[s]; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(l + 20, y + 50); c.lineTo(l + 150, y + 70); c.quadraticCurveTo(l + 170, y + 40, l + 160, y + 30); c.lineTo(l + 160, y + 110); c.lineTo(l + 30, y + 110); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#E8B730'; c.lineWidth = 6; c.beginPath(); c.moveTo(l + 10, y + 125); c.lineTo(l + 165, y + 125); c.stroke() }
    headAt(c, s, l + SW * .415, y + SW * .13, SW * .13);
  }
  const statsOf = G => ({ d: Object.fromEntries(G.P.map(x => [x, G.lanes[x].del])), st: Object.fromEntries(G.P.map(x => [x, G.lanes[x].streak])) });
  const pop = (G, x, y, s, sub, col, size) => G.pops.push({ x, y, s, sub, col: col || '#FFD34D', size: size || 44, t: 0 });
  const nameOf = (S, s) => (S && S.names && S.names[s]) || '';
  const laneGap = G => G.P.length <= 3 ? 92 : G.P.length <= 4 ? 72 : 56;
  const laneY = (G, s) => { const N = G.P.length, k = (G.P.indexOf(s) + G.pass) % N; return (PH ? Math.max(120, GROUND - 640 + Math.min(0, (H - 1130) * -.0)) : 120) + k * laneGap(G) };
  const offOf = (G, s) => { const N = G.P.length, gap = N <= 2 ? 300 : N <= 4 ? 230 : 175; return G.P.indexOf(s) * gap };
  let S0 = null;
  return {
    init(S) {
      preload();
      const P = (S && S.pub && S.pub.P) || ['p1', 'p2'], fill = f => Object.fromEntries(P.map(x => [x, f()]));
      const G = window.__chim = { P, lanes: {}, sc: fill(() => 0), pops: [], street: street(), pass: 0, gx: 120, v: 300, hits: fill(() => 0), lead: null, band: null, fps: 60, lo: false, flakes: Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 2.5, v: 30 + Math.random() * 45, p: Math.random() * 100 })) };
      for (const s of P) G.lanes[s] = { pres: [], fx: [], trail: [], houses: clone(G.street), streak: 0, del: 0, n: 0 };
      G.stats = statsOf(G); return G;
    },
    xOf(G, s) { return G.gx - offOf(G, s) },
    newPass(G) { G.pass++; G.street = street(); G.gx = 0; for (const s of G.P) { const ln = G.lanes[s]; ln.houses = clone(G.street); ln.trail = [] } },
    input(G, m) { if (m.a !== 'drop') return; const ln = G.lanes[m.s]; if (!ln) return; const x = this.xOf(G, m.s); if (ln.pres.length >= 2 || x < (PH ? 10 : 40) || x > W + (PH ? 60 : 20)) return; if (PH && !m.go && S0 && S0.seats && S0.seats[m.s] && S0.seats[m.s].bot) { ln.want = { t: 0, e: Math.random() < .55 ? 10 + Math.random() * 16 : 34 + Math.random() * 40 }; return } const y = laneY(G, m.s); ln.pres.push({ x: x - SW * .5, y: y + SW * .5, vy: 0, r: 0, kind: ln.n++ % 2 }); ln.kick = 1; /* gnxms-p1 */ sfx('whoosh') },
    step(G, dt, S) {
      S0 = S; if (PH) for (const s of G.P) { /* wk-p28 the computer player waits for a chimney, and misses now and then */ const ln = G.lanes[s], w = ln.want; if (!w) continue; w.t += dt; if (w.t > 2.2) { ln.want = null; continue } if (ln.pres.length) continue; const px = this.xOf(G, s) - SW * .5, y0 = laneY(G, s) + SW * .5; for (const h of ln.houses) { if (h.done) continue; const at = px + Math.sqrt(2 * Math.max(1, h.ct - y0) / GV) * G.v * CF; if (at > h.cx - w.e && at < h.cx + w.e + 6) { ln.want = null; this.input(G, { a: 'drop', s, go: 1 }); break } } }
      const el = S && S.pub && S.pub.t0 ? (Date.now() + (window.L && L.off || 0) - S.pub.t0) / 1000 : 0;
      G.v = 300 + el * 6; G.gx += G.v * dt;
      const last = Math.min(...G.P.map(s => this.xOf(G, s)));
      if (last > W + SW + 40 && G.P.every(s => !G.lanes[s].pres.length)) this.newPass(G);
      for (const s of G.P) {
        const ln = G.lanes[s];
        for (const p of ln.pres) {
          p.vy += GV * dt; p.x += G.v * CF * dt; p.y += p.vy * dt; p.r += dt * 3;
          for (const h of ln.houses) {
            if (p.done || p.y < h.ct || p.y > h.ct + 30 || Math.abs(p.x - h.cx) >= 30) continue; p.done = true;
            if (h.done) { ln.fx.push({ k: 'puff', x: h.cx, y: h.ct, t: 0 }); pop(G, h.cx, h.ct - 40, 'FULL', nameOf(S, s), '#BFD3FF', 30); sfx('pop'); continue }
            const bull = Math.abs(p.x - h.cx) < 11; let v = (bull ? 20 : 10) * (h.gold ? 2 : 1); h.done = true; ln.streak++; ln.del++; G.hits[s]++;
            if (ln.streak >= 3) v += 5; G.sc[s] += v;
            pop(G, h.cx, h.ct - 50, '+' + v, (nameOf(S, s) ? nameOf(S, s) + ' · ' : '') + (h.gold ? 'GOLD CHIMNEY' : bull ? 'BULLSEYE' : 'CHIMNEY'), h.gold || bull ? '#FFD34D' : '#fff', h.gold || bull ? 50 : 42);
            if (ln.streak === 3) pop(G, h.cx, h.ct - 130, 'ON A ROLL', nameOf(S, s), '#7FE3FF', 34);
            ln.fx.push({ k: 'spark', x: h.cx, y: h.ct, t: 0, gold: h.gold || bull, s }); sfx(bull || h.gold ? 'win' : 'jingle');
            if (ln.houses.every(q => q.done)) { G.sc[s] += BON; G.band = { s, t: 0 }; sfx('win') }
            G.stats = statsOf(G); G.report = true;
          }
          if (!p.done && p.y > GROUND) { p.done = true; ln.streak = 0; ln.fx.push({ k: 'puff', x: p.x, y: GROUND, t: 0 }); sfx('pop'); G.stats = statsOf(G); G.report = true }
        }
        ln.pres = ln.pres.filter(p => !p.done);
      }
    },
    draw(c, G, t, dt, S) {
      const top0 = Math.max(...G.P.map(x => G.sc[x])), tops = G.P.filter(x => G.sc[x] === top0), lead = tops.length === 1 && top0 > 0 ? tops[0] : null;
      if (lead && G.lead && lead !== G.lead) { const x = this.xOf(G, lead); pop(G, Math.max(140, Math.min(W - 140, x - SW / 2)), laneY(G, lead) - 10, 'TAKES THE LEAD!', nameOf(S, lead), '#fff', 34); sfx('ding') } if (lead) G.lead = lead;
      if (dt > 0) { G.fps += (1 / dt - G.fps) * .04; if (!G.lo && t - (G.t0 || (G.t0 = t)) > 3 && G.fps < 42) G.lo = true } const lo = G.lo, T = performance.now() / 1000;
      c.drawImage(sky(), 0, 0);
      /* houses: shared street; dots = who has delivered here this pass */
      for (let k = 0; k < G.street.length; k++) {
        const h = G.street[k], who = G.P.filter(s => G.lanes[s].houses[k] && G.lanes[s].houses[k].done), lit = who.length > 0, im = PIC[h.art];
        if (lit && !lo) { const g = c.createRadialGradient(h.x + h.w / 2, h.top + h.dh * .6, 10, h.x + h.w / 2, h.top + h.dh * .6, h.w * .7); g.addColorStop(0, 'rgba(255,210,110,.35)'); g.addColorStop(1, 'rgba(255,210,110,0)'); c.fillStyle = g; c.fillRect(h.x - h.w * .2, h.top, h.w * 1.4, h.dh) }
        let hq = 0; for (const s of G.P) for (const f of G.lanes[s].fx) if (f.k === 'spark' && f.x === h.cx) hq = Math.sin(f.t * 22) * Math.exp(-f.t * 7) * .07; /* gnxms-p1 the house bounces when a present lands */ c.save(); if (hq) { const bx = h.x + h.w / 2, by = h.top + h.dh; c.translate(bx, by); c.scale(1 + hq * .6, 1 - hq); c.translate(-bx, -by) } if (im) { if (h.flip) { c.save(); c.translate(h.x + h.w, 0); c.scale(-1, 1); c.drawImage(im, 0, h.top, h.w, h.dh); c.restore() } else c.drawImage(im, h.x, h.top, h.w, h.dh) } else houseDraw(c, h); c.restore();
        if (lit && !lo) for (let q = 0; q < 3; q++) { const u = (t * .4 + q / 3) % 1; c.globalAlpha = .3 * (1 - u); c.fillStyle = '#E8EEFA'; c.beginPath(); c.arc(h.cx + Math.sin(u * 5 + q) * 8 + u * 18, h.ct - 16 - u * 60, 7 + u * 14, 0, 7); c.fill() } c.globalAlpha = 1;
        const allDone = G.P.every(s => G.lanes[s].houses[k] && G.lanes[s].houses[k].done), p = 1 + Math.sin(t * 5 + h.x) * .08;
        if (h.gold && !allDone) { c.save(); c.shadowColor = 'rgba(255,211,77,.8)'; c.shadowBlur = lo ? 0 : 24; c.strokeStyle = '#FFD34D'; c.lineWidth = 5; c.setLineDash([10, 8]); c.lineDashOffset = -t * 20; c.beginPath(); c.arc(h.cx, h.ct + 4, 52 * p, 0, 7); c.stroke(); c.restore(); text(c, 'x2', h.cx, h.ct - 72, 40, '#FFD34D', 'center', '#5A3500') }
        else if (!allDone) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.setLineDash([7, 7]); c.lineDashOffset = -t * 16; c.beginPath(); c.ellipse(h.cx, h.ct + 2, 34 * p, 12 * p, 0, 0, 7); c.stroke(); c.setLineDash([]) }
        c.setLineDash([]);
        if (who.length) { const dw = 22, pw = who.length * dw + 14, py = h.ct - (h.gold && !allDone ? 128 : 52); c.fillStyle = 'rgba(12,18,52,.85)'; c.beginPath(); c.roundRect(h.cx - pw / 2, py - 15, pw, 30, 15); c.fill(); who.forEach((s, i) => { c.fillStyle = COL[s]; c.beginPath(); c.arc(h.cx - pw / 2 + 7 + dw / 2 + i * dw, py, 8.5, 0, 7); c.fill() }) }
      }
      /* falling snow */
      c.fillStyle = 'rgba(255,255,255,.85)'; for (const f of G.flakes) { f.y += f.v * dt; f.x += Math.sin((f.y + f.p) / 40) * 12 * dt; if (f.y > H) { f.y = -5; f.x = Math.random() * W } c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill() }
      /* sleighs, aim arcs, presents */
      for (const s of G.P) {
        const ln = G.lanes[s], x = this.xOf(G, s), y = laneY(G, s) + Math.sin(t * 3 + G.P.indexOf(s)) * 4, col = COL[s];
        if (x > 40 && x < W + 20 && ln.pres.length < 2) { c.globalAlpha = .45; c.fillStyle = col; let px = x - SW * .5, py = y + SW * .5, vy = 0; for (let i = 0; i < 40; i++) { vy += GV * .03; px += G.v * CF * .03; py += vy * .03; if (py > GROUND) break; if (i % 2 === 0) { c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill() } } c.globalAlpha = 1 }
        if (!lo && x > -SW && x < W + SW) { const sx = x > SW && x < W + 10; ln.trail.push([x - SW + 10, y + SW * .5, T]); if (ln.trail.length > 16) ln.trail.shift(); for (const [tx, ty, tt] of ln.trail) { const a = Math.max(0, 1 - (T - tt) / .5); c.globalAlpha = a * .8; c.fillStyle = '#FFF4C2'; c.beginPath(); c.arc(tx, ty + Math.sin(tt * 30) * 6, 4 * a + 1, 0, 7); c.fill() } c.globalAlpha = 1;
          if (sx) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - SW - 120, y + SW * .42); c.lineTo(x - SW - 10, y + SW * .42); c.moveTo(x - SW - 70, y + SW * .6); c.lineTo(x - SW, y + SW * .6); c.stroke() } }
        if (x > -20 && x < W + SW + 20) { /* gnxms-p1 the nose follows the bob, and lifts for a moment when a present leaves */ ln.kick = Math.max(0, (ln.kick || 0) - dt * 2.2); const u = 1 - ln.kick, kk = ln.kick > 0 ? Math.sin(u * Math.PI * 2) * (1 - u) : 0, px = x - SW * .5, py = y + SW * .4; c.save(); c.translate(px, py - Math.max(0, kk) * 9); c.rotate(Math.cos(t * 3 + G.P.indexOf(s)) * .04 - kk * .1); c.translate(-px, -py); sleigh(c, x, y, s); c.restore() }
        for (const p of ln.pres) gift(c, p.x, p.y, s, p.r, p.kind);
        for (const f of ln.fx) { f.t += dt; const u = f.t / .7; if (f.k === 'spark') { for (let k = 0; k < 10; k++) { const a = k * .63 - 1.6, r = 20 + u * 80; c.globalAlpha = Math.max(0, 1 - u); c.fillStyle = f.gold ? '#FFD24A' : k % 2 ? '#fff' : col; c.beginPath(); c.arc(f.x + Math.cos(a) * r * .8, f.y - 10 + Math.sin(a) * r - u * 30, 5 * (1 - u) + 1.5, 0, 7); c.fill() } } else { for (let k = 0; k < 7; k++) { c.globalAlpha = Math.max(0, .8 - u); c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x + (k - 3) * 12 * (1 + u), f.y - u * 26 - (k % 2) * 8, 7 + u * 10, 0, 7); c.fill() } } } c.globalAlpha = 1; ln.fx = ln.fx.filter(f => f.t < .7);
      }
      /* pop-ups at the house */
      for (const p of G.pops) { p.t += dt; const a = p.t < .12 ? p.t / .12 : Math.max(0, 1 - (p.t - 1) / .4), k2 = p.t < .18 ? 1 + (.18 - p.t) * 2 : 1, yy = p.y - p.t * 30; c.globalAlpha = a; text(c, p.s, p.x, yy, p.size * k2, '#fff', 'center', '#A82868'); if (p.sub) text(c, p.sub, p.x, yy + p.size * .62, 22, '#fff', 'center', '#16224A') } c.globalAlpha = 1; G.pops = G.pops.filter(p => p.t < 1.4);
      /* score pills across the top (the timer sits top-right) */
      const N = G.P.length, avail = W - (PH ? 150 : 200), gap = 14, pw = Math.min(300, (avail - gap * (N - 1)) / N), ph = 66;
      G.P.forEach((s, i) => {
        const x = 24 + i * (pw + gap), y = 34, col = COL[s];
        {const gg=c.createLinearGradient(0,y,0,y+ph);gg.addColorStop(0,'#ffffff');gg.addColorStop(1,'#FFF3F8');c.fillStyle='rgba(20,5,30,.28)';c.beginPath();c.roundRect(x,y+6,pw,ph,ph/2);c.fill();c.fillStyle=gg;c.beginPath();c.roundRect(x,y,pw,ph,ph/2);c.fill();c.strokeStyle=col;c.lineWidth=5;c.stroke();c.fillStyle=col;c.beginPath();c.arc(x+36,y+ph/2,30,0,7);c.fill()} /* lsb-p1 uni16-xm */
        headAt(c, s, x + 36, y + ph / 2, 25); text(c, String(G.sc[s]), x + 36 + 28 + (pw - 100) * .36, y + ph / 2 + 2, Math.min(44, pw * .17), '#2A2D3A', 'center', '#fff');
        const gx = x + pw - Math.min(84, pw * .3), gy = y + ph / 2; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(gx - 13, gy - 12, 26, 26, 4); c.fill(); c.stroke(); c.fillStyle = '#F7C948'; c.fillRect(gx - 3, gy - 12, 6, 26); c.fillRect(gx - 13, gy - 2, 26, 6);
        text(c, String(G.lanes[s].del), gx + 20, gy - 6, 26, '#2A2D3A', 'left', '#fff'); text(c, G.lanes[s].del === 1 ? 'gift' : 'gifts', gx + 20, gy + 16, 14, '#7A6F80', 'left', '#fff'); /* fix5-cd */
        if (lead === s) { c.fillStyle = '#FFD24A'; c.strokeStyle = INK; c.lineWidth = 3; const kx = x + 36, ky = y + 15 /* rv10-crn */; c.beginPath(); c.moveTo(kx - 18, ky); c.lineTo(kx - 22, ky - 20); c.lineTo(kx - 9, ky - 10); c.lineTo(kx, ky - 24); c.lineTo(kx + 9, ky - 10); c.lineTo(kx + 22, ky - 20); c.lineTo(kx + 18, ky); c.closePath(); c.fill(); c.stroke() }
        if (G.lanes[s].streak >= 3) text(c, 'ON A ROLL ×' + G.lanes[s].streak, x + pw / 2, y + ph + 16, 20, '#7FE3FF', 'center', '#0B1433');
      });
      /* WHOLE STREET moment */
      if (G.band) { const b = G.band; b.t += dt; const a = b.t < .15 ? b.t / .15 : Math.max(0, 1 - (b.t - 1.6) / .4), s = b.s, col = COL[s], cy = H * .42; c.save(); if (PH) { c.translate(W / 2, cy); c.scale(.62, .62); c.translate(-W / 2, -cy) } c.globalAlpha = a;
        const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.18, col); g.addColorStop(.82, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = 'rgba(5,10,35,.35)'; c.fillRect(-W, -H, W * 3, H * 3); c.globalAlpha = a * .93; c.fillStyle = PH ? col : g; c.fillRect(-W, cy - 95, W * 3, 190); c.globalAlpha = a;
        headAt(c, s, W / 2 - 390, cy, 62); text(c, 'WHOLE STREET!', W / 2 + 60, cy - 26, 92, '#fff', 'center', 'rgba(0,0,0,.35)'); text(c, (nameOf(S, s) ? nameOf(S, s) + ' ' : '') + '+' + BON + ' · a gift down every chimney', W / 2 + 60, cy + 52, 40, '#fff', 'center', 'rgba(0,0,0,.35)'); c.globalAlpha = 1; c.restore(); if (b.t > 2) G.band = null }
    },
  };
};
