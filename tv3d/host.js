/* tv3d-p1 one phone runs the TV's own game (same 3D scene, same rules, own 3D characters). The TV game's rules
   (server/games/<key>.js, wrapped as srv/<key>.js) run here; GV[key].tv draws the TV picture on top; GV[key].ph is the
   pad underneath. You vs computer players. URL: page.html?g=tvbowl&me=p1&name=Jen&n=2&lv=normal
   Posts {tv3d:'over'|'close'|'tv', g, win, place, ...} to the phone app. */
(function () {
  'use strict';
  const Q = new URLSearchParams(window.TV3DQ || location.search), PAR = (() => { try { return parent !== window && parent.document ? parent : null } catch (_) { return null } })();
  const KEY = Q.get('g') || 'tvbowl', G = (window.TV3D_SRV || {})[KEY], V = () => (window.GV || {})[KEY];
  const ME = /^p[1-8]$/.test(Q.get('me') || '') ? Q.get('me') : 'p1';
  const NB = Math.max(1, Math.min(7, +(Q.get('n') || ((window.TV3D_CFG || {})[Q.get('g') || 'tvbowl'] || {}).n) - 1 || 1));
  const BOTN = ['Mochi', 'Pip', 'Biscuit', 'Clover', 'Peanut', 'Sprinkles', 'Waffles'];
  const SEATS = [ME].concat(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'].filter(s => s !== ME).slice(0, NB));
  const names = {}; SEATS.forEach((s, i) => names[s] = i ? BOTN[i - 1] : (Q.get('name') || 'You'));
  let LV = ['easy', 'normal', 'hard'].includes(Q.get('lv')) ? Q.get('lv') : (localStorage.getItem('tv3d-lv') || 'normal');
  try { const C = PAR && PAR.CH; if (C && C.get) { window.chars = {}; const v = C.get(Q.get('look') || ME); if (v) window.chars[ME] = JSON.parse(JSON.stringify(v)) } } catch (_) { }
  window.chars = window.chars || {}; window.CHREAL = null; L.names = window.LAVI_NAMES = names; try { L.applyCols(window.chars) } catch (_) { }
  const cols = { p1: L.pcol.p1, p2: L.pcol.p2, p3: '#FFB020', p4: '#2DBE8C', p5: '#8B5CF6', p6: '#36A7C9', p7: '#C2452D', p8: '#6B7189' };
  try { const pc = Q.get('col'); if (pc && /^#[0-9a-f]{6}$/i.test(pc)) cols[ME] = pc } catch (_) { }
  SEATS.forEach(s => { L.pcol[s] = cols[s]; document.documentElement.style.setProperty('--' + s, cols[s]) });
  // one phone is the screen AND the controller: no phone-swinging, the pad's tap / swipe is used
  try { const K = window.SWK; if (K) { K.needPerm = () => false; K.askMotion = () => { }; K.motionRow = () => ''; if (K.MO) K.MO.ok = false } } catch (_) { }
  // which inputs come from the TV picture (pins down, bags landed...): read from the rules' "if (!s)" block
  const TVA = new Set((window.TV3D_TVA || {})[KEY] || []);

  const timers = new Set(); let st = null, v = 0, over = null;
  const saved = { seen: {}, settings: { level: LV, len: 'quick' }, record: {} };
  const ctx = {
    bank: null, saved, persist() { }, rid: () => Math.random().toString(36).slice(2, 8), lavi() { }, lights() { }, ollama: async () => null, relay() { }, blob() { },
    names, get players() { return SEATS.slice() }, isHost: s => s === ME, real: s => s, lab: s => s,
    bank: n => (window.TV3D_BANK || {})[n] || [], isOn: s => s === ME || (SEATS.includes(s) && !!((window.TV3D_BOTS || {})[KEY] || {}).wait), /* bots-p1: party games wait for a bot like a person */ isBot: s => s !== ME, cu: () => 1, get level() { return LV }, len: 'quick', tmul: 1, pick3: (q) => q,
    partyMini() { }, inParty: () => false, seatsOn: () => true, rng: Math.random,
    after(ms, fn) { const gid = st && st.gid; const t = setTimeout(() => { timers.delete(t); if (!st || st.gid !== gid) return; try { fn() } catch (e) { console.error(e) } push() }, ms); timers.add(t); return t },
    cancel(t) { if (t) { clearTimeout(t); timers.delete(t) } },
    finish(w, sum, hl) { if (!st || st.over) return; st.over = over = { winner: w, summary: sum || '', at: Date.now(), highlights: (hl || []).slice(0, 4) }; report() },
    toTV(m) { try { const x = V(); x && x.tvMsg && x.tvMsg(m, tvS()) } catch (e) { console.error(e) } },
    toSeat(s, m) { if (s !== ME) return; try { const x = V(); x && x.phMsg && x.phMsg(m, phS()) } catch (e) { console.error(e) } },
    toAll(m) { ctx.toTV(m); ctx.toSeat(ME, m) }, push() { push() },
  };
  const seatsO = () => Object.fromEntries(SEATS.map(s => [s, { on: true, name: names[s], col: cols[s], bot: s !== ME }]));
  const base = () => ({ t: 'state', key: KEY, screen: 'game', now: Date.now(), v, names, seats: seatsO(), allSeats: seatsO(), match: Object.fromEntries(SEATS.map(s => [s, s])), chars: Object.assign({ cols }, window.chars), settings: saved.settings, intro: null, pause: null, lavi: { mood: 'happy' },
    pub: st ? Object.assign(G.pub ? G.pub(st) : st.pub, { gid: st.gid, over: st.over }) : null, gover: over ? { gid: st.gid, at: over.at } : null });
  function tvS() { const s = base(); if (G.tvpriv && st) s.tvpriv = G.tvpriv(st); return s }
  function phS() { const s = base(); s.me = ME; if (st) s.priv = G.priv ? G.priv(st, ME) : null; return s }
  window.__tv3d = { st: () => st, tvS, phS, key: KEY };
  L.seat = ME; L.real = ME; L.off = 0; L.role = 'phone';
  L.send = m => { if (!st || !m) return; const x = Object.assign({}, m); delete x.t; const who = TVA.has(x.a) ? null : ME;
    try { if (m.t === 'g') G.input(st, who, x, ctx); else if (m.t === 'live' && G.live) G.live(st, who, m, ctx) } catch (e) { console.error(e) } push() };
  L.g = (a, x) => L.send(Object.assign({ t: 'g', a }, x || {}));
  L.live = (a, x) => L.send(Object.assign({ t: 'live', a }, x || {}));
  // computer players that need to be told what to do (most games play empty seats on their own)
  const BOT = (window.TV3D_BOTS || {})[KEY]; const BF = BOT && (BOT.bot || (typeof BOT === 'function' && BOT));
  if (BF) setInterval(() => { if (!st || st.over) return; let any = false; for (const s of SEATS.slice(1)) { try { BF(st, s, { send: m => { any = true; G.input(st, s, Object.assign({ t: 'g' }, m), ctx) }, ctx, bots: SEATS.slice(1), now: Date.now() }) } catch (e) { console.error('bot', e) } } if (any) push() }, 400);
  setInterval(() => { if (G.tick && st && !st.over) { try { if (G.tick(st, ctx)) push() } catch (e) { console.error(e) } } }, 250);

  /* ---------- screens ---------- */
  const tvEl = document.getElementById('tvstage'), phEl = document.getElementById('gm');
  let pq = false;
  function push() { v++; if (pq) return; pq = true; requestAnimationFrame(() => { pq = false; render() }) }
  /* words-p1: the TV game's words, said for one phone (no "on the TV", no phone swings) */
  const WORDS = ((((window.TV3D_CFG || {})[KEY] || {}).words) || []).concat([["Motion is off for this site, so swipe up instead\\.", ""], ["\\(Moving the phone needs the https link\\.\\)", ""], [" on the TV([.!])", "$1"], ["Watch the TV!?", "Watch above!"], ["Look at the TV!?", "Look above!"]]).map(w => [new RegExp(w[0], 'g'), w[1]]);
  function words(root) { const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const t = n.nodeValue; if (t.length < 4 || n.__w === t) continue; let u = t; for (const [re, r] of WORDS) u = u.replace(re, r); if (u !== t) n.nodeValue = u; n.__w = u } }
  function render() {
    const T = tvS(); L.state = T; try { V().tv(tvEl, T) } catch (e) { console.error('tv', e) }
    const P = phS(); L.state = P; L.seat = ME;
    { const ph = over ? 'over' : (P.pub && P.pub.phase) || ''; if (document.body.dataset.ph !== ph) { document.body.dataset.ph = ph; fit() } }
    if (over) return showOver(P);
    try { V().ph(phEl, P) } catch (e) { console.error('pad', e) }
    try { words(phEl); words(tvEl) } catch (e) { }
    fitPad();
  }
  setInterval(() => { if (st && !over) push() }, 250);
  function fitPad() { // the pad's controls must fit the strip under the TV picture: shrink them if needed
    if (document.body.dataset.ph === 'setup') { phEl.style.setProperty('--pz', 1); return }
    const z = +getComputedStyle(phEl).getPropertyValue('--pz') || 1, need = phEl.scrollHeight / z, have = phEl.clientHeight;
    const k = Math.max(.55, Math.min(1, have / Math.max(1, need))); if (Math.abs(k - z) > .02) phEl.style.setProperty('--pz', k.toFixed(3)) }
  function paintIf(el, h) { if (el.__h === h) return; el.__h = h; el.innerHTML = h }
  function place() { const sc = (st && (G.pub ? G.pub(st) : st.pub) || {}).scores; if (!sc || typeof sc[ME] !== 'number') return null; return 1 + SEATS.filter(s => s !== ME && sc[s] > sc[ME]).length }
  function showOver(s) {
    const w = over.winner, won = w === ME || (Array.isArray(w) && w.includes(ME)), tie = w === 'tie';
    paintIf(phEl, `<div class="tvover"><h1>${((window.TV3D_CFG || {})[KEY] || {}).coop ? 'Nice teamwork!' : won ? 'You win!' : tie ? 'A tie!' : 'Good game'}</h1><p>${L.esc(over.summary || '')}</p><button class="btn pink big" data-t3="again">Play again</button><div class="tvrow"><button class="tvchip" data-t3="tv">📺 Play together on the TV</button><button class="tvchip" data-t3="quit">Done</button></div></div>`);
  }
  function report() {
    const w = over.winner, msg = { tv3d: 'over', g: KEY, me: ME, win: w === ME || (Array.isArray(w) && w.includes(ME)), tie: w === 'tie', place: place(), n: SEATS.length, level: LV, summary: over.summary };
    try { PAR && PAR.postMessage(msg, '*') } catch (_) { } try { L.sfx(msg.win ? 'win' : 'lose') } catch (_) { }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-t3]'); if (!b) return; const a = b.dataset.t3; try { L.sfx('tap') } catch (_) { }
    if (a === 'again') { start(); return }
    if (a === 'tv') { try { PAR && PAR.postMessage({ tv3d: 'tv', g: KEY }, '*') } catch (_) { } return }
    if (a === 'quit') { try { PAR && PAR.postMessage({ tv3d: 'close', g: KEY }, '*') } catch (_) { } if (!PAR) history.back(); return }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !phEl.contains(b)) return; const x = V(); if (x && x.act) { const S = phS(); L.state = S; x.act(b.dataset.a, b, S, e); push() } });
  function start() {
    for (const t of timers) clearTimeout(t); timers.clear(); over = null; phEl.__h = null; phEl.innerHTML = '';
    st = G.create(ctx, {}); st.gid = Math.random().toString(36).slice(2, 10); st.key = KEY; st.t0 = Date.now();
    try { G.begin && G.begin(st, ctx) } catch (e) { console.error(e) }
    push();
  }
  window.__tv3d.start = start; window.__tv3d.finishNow = w => { try { ctx.finish(w || ME, 'Test finish') } catch (e) { console.error(e) } push() };
  addEventListener('resize', fit); fit(); start();
  function fit() { // the TV picture is laid out for 1920 wide: scale it to the phone (fit2-p1)
    const C = (window.TV3D_CFG || {})[KEY] || {}, w = innerWidth, h = innerHeight, land = w > h, R = document.documentElement;
    const big = R.classList.contains('big'); let sc, W, H, pad = 0, top = 0, left = 0, rot = '';
    if (big) { sc = Math.min(h / 1920, w / 1080); W = 1920; H = 1080; left = Math.round((w + 1080 * sc) / 2); top = Math.round((h - 1920 * sc) / 2); rot = ' rotate(90deg)' }
    else if (land && C.ovl) { sc = Math.min(w / 1920, h / 1080); W = 1920; H = 1080; top = Math.round((h - 1080 * sc) / 2); left = Math.round((w - 1920 * sc) / 2) }
    else if (land) { const pw = Math.min(Math.round(w * .38), 320); sc = Math.min((w - pw) / 1920, h / 1080); W = 1920; H = 1080; top = Math.round((h - 1080 * sc) / 2) }
    else if (C.wide) { sc = w / 1920; W = 1920; H = 1080; pad = C.pad ? Math.round(h * C.pad) : Math.round(h - 1080 * sc); top = Math.max(0, Math.round((h - pad - 1080 * sc) / 2)) }
    else { pad = Math.round(h * (C.pad || .30)); sc = w / 1080; W = 1080; H = Math.round((h - pad) / sc) }
    R.classList.toggle('ovl', !!C.ovl); R.classList.toggle('turnme', !!C.ovl && !land && document.body.dataset.ph !== 'setup' && document.body.dataset.ph !== 'over');
    R.classList.toggle('tvwide', !!(C.wide && !land)); R.classList.toggle('land', land); R.style.setProperty('--tvpad', pad + 'px');
    tvEl.style.top = top + 'px'; tvEl.style.left = left + 'px'; tvEl.style.width = W + 'px'; tvEl.style.height = H + 'px'; tvEl.style.transform = `translate(0,0)${rot} scale(${sc})`;
  }
  /* big-p1: on a tall phone, a wide TV picture can be tapped to see it sideways, full size; tap again to go back */
  document.getElementById('tvwrap').addEventListener('click', e => { const C = (window.TV3D_CFG || {})[KEY] || {}; if (!C.wide || innerWidth > innerHeight) return; if (e.target.closest('button,[data-a],input')) return;
    document.documentElement.classList.toggle('big'); fit(); try { L.sfx('tap') } catch (_) { } try { localStorage.setItem('tv3d-bigseen', '1') } catch (_) { } const t = document.getElementById('bighint'); if (t) t.remove() });
  setTimeout(() => { const C = (window.TV3D_CFG || {})[KEY] || {}; let seen = 0; try { seen = localStorage.getItem('tv3d-bigseen') } catch (_) { } if (!C.wide || seen || innerWidth > innerHeight) return;
    const t = document.createElement('div'); t.id = 'bighint'; t.textContent = 'Tap the picture to see it bigger'; document.getElementById('tvwrap').appendChild(t); setTimeout(() => t.remove(), 6000) }, 2500);

})();
