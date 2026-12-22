/* tv3d-p1 one phone runs the TV's own game (same 3D scene, same rules, own 3D characters). The TV game's rules
   (server/games/<key>.js, wrapped as srv/<key>.js) run here; GV[key].tv draws the TV picture on top; GV[key].ph is the
   pad underneath. You vs computer players. URL: page.html?g=tvbowl&me=p1&name=Jen&n=2&lv=normal
   Posts {tv3d:'over'|'close'|'tv', g, win, place, ...} to the phone app. */
(function () {
  'use strict';
  const Q = new URLSearchParams(window.TV3DQ || location.search), PAR = (() => { try { return parent !== window && parent.document ? parent : null } catch (_) { return null } })();
  const KEY = Q.get('g') || 'tvbowl', G = (window.TV3D_SRV || {})[KEY], V = () => (window.GV || {})[KEY];
  const ME = /^p[1-8]$/.test(Q.get('me') || '') ? Q.get('me') : 'p1';
  const SOLO = Q.get('solo') === '1'; /* sendit-p1: a "Send it" score duel = you alone, your score against theirs */
  const NB = SOLO ? 0 : Math.max(1, Math.min(7, +(Q.get('n') || ((window.TV3D_CFG || {})[Q.get('g') || 'tvbowl'] || {}).n) - 1 || 1));
  const BOTN = ['Mochi', 'Pickles', 'Waffles', 'Noodle', 'Biscuit', 'Pepper', 'Ziggy']; /* rv10-bots same players and looks as the TV */
  const BOTLOOK = {"Mochi":{"skin":3,"face":3,"fw":0.95,"blush":1,"blc":0,"freck":0,"mole":0,"dimp":0,"paint":0,"hb":1,"hf":11,"hc":9,"flip":0,"streak":0,"hacc":0,"haccc":0,"eye":2,"ec":5,"es":1.02,"ey":0,"eg":23,"et":0,"shadow":0,"brow":4,"bw":1,"by":0,"bc":-1,"nose":2,"ns":1,"ny":0,"mouth":5,"lc":3,"ms":1,"my":0,"fh":0,"gl":0,"gc":0,"ear":0,"nring":0,"top":0,"tc":15,"tc2":9,"bot":0,"pc":4,"shoe":14,"h":1,"b":1,"hat":0,"hatc":0,"win":"cheer","lose":"pout","ew":1,"bs":1,"bg":0,"bt":0,"mw":1,"gs":1,"gy":0},"Pickles":{"skin":9,"face":2,"fw":0.94,"blush":0,"blc":1,"freck":0,"mole":0,"dimp":0,"paint":0,"hb":1,"hf":3,"hc":2,"flip":0,"streak":0,"hacc":0,"haccc":0,"eye":0,"ec":4,"es":1.06,"ey":0,"eg":23,"et":0,"shadow":0,"brow":2,"bw":1,"by":0,"bc":-1,"nose":3,"ns":1,"ny":0,"mouth":5,"lc":2,"ms":1,"my":0,"fh":3,"gl":0,"gc":0,"ear":0,"nring":0,"top":0,"tc":10,"tc2":6,"bot":0,"pc":9,"shoe":11,"h":1,"b":1,"hat":0,"hatc":0,"win":"cheer","lose":"pout","ew":1,"bs":1,"bg":0,"bt":0,"mw":1,"gs":1,"gy":0},"Waffles":{"skin":2,"face":5,"fw":0.98,"blush":1,"blc":3,"freck":0,"mole":0,"dimp":0,"paint":0,"hb":5,"hf":7,"hc":5,"flip":0,"streak":0,"hacc":0,"haccc":0,"eye":0,"ec":8,"es":1.04,"ey":0,"eg":25,"et":0,"shadow":0,"brow":1,"bw":1,"by":0,"bc":-1,"nose":4,"ns":1,"ny":0,"mouth":1,"lc":7,"ms":1,"my":0,"fh":0,"gl":0,"gc":0,"ear":0,"nring":0,"top":0,"tc":1,"tc2":10,"bot":0,"pc":9,"shoe":1,"h":1,"b":1,"hat":0,"hatc":0,"win":"cheer","lose":"pout","ew":1,"bs":1,"bg":0,"bt":0,"mw":1,"gs":1,"gy":0},"Noodle":{"skin":2,"face":3,"fw":0.98,"blush":1,"blc":1,"freck":0,"mole":0,"dimp":0,"paint":0,"hb":4,"hf":6,"hc":1,"flip":1,"streak":0,"hacc":0,"haccc":0,"eye":5,"ec":4,"es":0.96,"ey":0,"eg":24,"et":0,"shadow":0,"brow":0,"bw":1,"by":0,"bc":-1,"nose":3,"ns":1,"ny":0,"mouth":6,"lc":4,"ms":1,"my":0,"fh":0,"gl":0,"gc":0,"ear":0,"nring":0,"top":0,"tc":3,"tc2":11,"bot":0,"pc":4,"shoe":8,"h":1,"b":1,"hat":0,"hatc":0,"win":"cheer","lose":"pout","ew":1,"bs":1,"bg":0,"bt":0,"mw":1,"gs":1,"gy":0},"Biscuit":{"skin":3,"face":2,"fw":0.93,"blush":0,"blc":2,"freck":0,"mole":0,"dimp":0,"paint":0,"hb":0,"hf":1,"hc":4,"flip":0,"streak":0,"hacc":0,"haccc":0,"eye":4,"ec":0,"es":0.93,"ey":0,"eg":27,"et":0,"shadow":0,"brow":4,"bw":1,"by":0,"bc":-1,"nose":4,"ns":1,"ny":0,"mouth":7,"lc":2,"ms":1,"my":0,"fh":1,"gl":0,"gc":0,"ear":0,"nring":0,"top":0,"tc":2,"tc2":0,"bot":0,"pc":6,"shoe":12,"h":1,"b":1,"hat":0,"hatc":0,"win":"cheer","lose":"pout","ew":1,"bs":1,"bg":0,"bt":0,"mw":1,"gs":1,"gy":0},"Pepper":{"skin":11,"face":2,"fw":0.94,"blush":0,"blc":2,"freck":0,"mole":0,"dimp":0,"paint":0,"hb":3,"hf":10,"hc":8,"flip":0,"streak":0,"hacc":0,"haccc":0,"eye":3,"ec":5,"es":0.99,"ey":0,"eg":26,"et":0,"shadow":0,"brow":4,"bw":1,"by":0,"bc":-1,"nose":5,"ns":1,"ny":0,"mouth":1,"lc":2,"ms":1,"my":0,"fh":3,"gl":0,"gc":0,"ear":0,"nring":0,"top":0,"tc":1,"tc2":8,"bot":0,"pc":4,"shoe":4,"h":1,"b":1,"hat":0,"hatc":0,"win":"cheer","lose":"pout","ew":1,"bs":1,"bg":0,"bt":0,"mw":1,"gs":1,"gy":0},"Ziggy":{"skin":8,"face":3,"fw":1.07,"blush":0,"blc":2,"freck":0,"mole":0,"dimp":0,"paint":0,"hb":1,"hf":0,"hc":3,"flip":1,"streak":0,"hacc":0,"haccc":0,"eye":4,"ec":4,"es":0.93,"ey":0,"eg":23,"et":0,"shadow":0,"brow":4,"bw":1,"by":0,"bc":-1,"nose":1,"ns":1,"ny":0,"mouth":1,"lc":6,"ms":1,"my":0,"fh":0,"gl":0,"gc":0,"ear":0,"nring":0,"top":0,"tc":3,"tc2":9,"bot":0,"pc":5,"shoe":0,"h":1,"b":1,"hat":0,"hatc":0,"win":"cheer","lose":"pout","ew":1,"bs":1,"bg":0,"bt":0,"mw":1,"gs":1,"gy":0}};
  const SEATS = [ME].concat(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'].filter(s => s !== ME).slice(0, NB));
  const names = {}; SEATS.forEach((s, i) => names[s] = i ? BOTN[i - 1] : (Q.get('name') || 'You'));
  let LV = ['easy', 'normal', 'hard'].includes(Q.get('lv')) ? Q.get('lv') : (localStorage.getItem('tv3d-lv') || 'normal');
  try { const C = PAR && PAR.CH; if (C && C.get) { window.chars = {}; const v = C.get(Q.get('look') || ME); if (v) window.chars[ME] = JSON.parse(JSON.stringify(v)) } } catch (_) { }
  window.chars = window.chars || {}; SEATS.slice(1).forEach((s, i) => { if (BOTLOOK[BOTN[i]]) window.chars[s] = Object.assign({}, BOTLOOK[BOTN[i]]) }); window.CHREAL = null; L.names = window.LAVI_NAMES = names; try { L.applyCols(window.chars) } catch (_) { }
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
    finish(w, sum, hl) { if (!st || st.over) return; st.over = over = { winner: w, summary: sum || '', at: Date.now(), highlights: (hl || []).slice(0, 4) }; report(); if (holding()) { setTimeout(push, HOLD + 30); if (w === ME || w === 'coop-win' || (Array.isArray(w) && w.includes(ME))) setTimeout(() => { if (holding()) cPop('win') }, 350) } },
    toTV(m) { try { const x = V(); x && x.tvMsg && x.tvMsg(m, tvS()) } catch (e) { console.error(e) } },
    toSeat(s, m) { if (s !== ME) return; try { const x = V(); x && x.phMsg && x.phMsg(m, phS()) } catch (e) { console.error(e) } },
    toAll(m) { ctx.toTV(m); ctx.toSeat(ME, m) }, push() { push() },
  };
  const seatsO = () => Object.fromEntries(SEATS.map(s => [s, { on: true, name: names[s], col: cols[s], bot: s !== ME }]));
  const base = () => ({ t: 'state', key: KEY, screen: 'game', now: Date.now(), v, names, seats: seatsO(), allSeats: seatsO(), match: Object.fromEntries(SEATS.map(s => [s, s])), chars: Object.assign({ cols }, window.chars), settings: saved.settings, intro: null, pause: null, lavi: { mood: 'happy' },
    pub: st ? Object.assign(G.pub ? G.pub(st) : st.pub, { gid: st.gid, over: st.over }) : null, gover: over ? { gid: st.gid, at: over.at } : null });
  function tvS() { const s = base(); if (G.tvpriv && st) s.tvpriv = G.tvpriv(st); return s }
  function phS() { const s = base(); s.me = ME; if (st) s.priv = G.priv ? G.priv(st, ME) : null; return s }
  /* cph-p1 (Dec 21, Nintendo review "celebrate scoring moments"): your own 3D character leaps up beside the picture when YOU score big
     (drawn by the phone app, CPH.celebrate), and the final play stays in view for a beat before the end card. Off: __cphOff on the app. */
  const HOLD = 1700, CW = { tvbowl: 1, tvderby: 1, tvflick: 1, tvqb: 1, retrosoccer: 1 }, CMIN = { tvskee: 50, tvarch: 9, tvcandy: 12, tvmanc: 4, tvhang: 30 }, C0 = {};
  let cp = null, cBest = 0, cGain = -1e9, cWord = -1e9, cLast = -1e9; const cApp = () => PAR && PAR.CPH && PAR.CPH.celebrate && !(document.documentElement.classList.contains('xph') && KEY !== 'ornament') /* wk-p28 nobody jumps in front of the snowmen */ ? PAR.CPH : null;
  const holding = () => !!over && !Q.get('duel') && !!cApp() && Date.now() - over.at < HOLD;
  function cPop(w) { const a = cApp(), n = Date.now(); if (!a || n - cLast < 7000 && w !== 'win') return; const e = document.getElementById('tvwrap'), g = tvEl.getBoundingClientRect(), pad = parseFloat(document.documentElement.style.getPropertyValue('--tvpad')) || 0;
    cLast = n; try { a.celebrate(w, Math.round(Math.max(200, Math.min(innerHeight - pad, g.bottom || innerHeight)))) } catch (_) { } }
  function cScan() { if (!st || C0[KEY]) return; let q = null; try { q = (G.pub ? G.pub(st) : st.pub || {}) } catch (_) { return } /* wk-p26: Rock Paper Scissors, no winner's jump before the hands are shown */ if (KEY === 'tvrps' && q.show && (q.at || 0) + 700 > Date.now()) { clearTimeout(cScan.t); cScan.t = setTimeout(push, q.at + 760 - Date.now()); return } if (KEY === 'tvcorn') { const e = q.res; if (e && e.k !== cBest) { cBest = e.k; if (!over && e.seat === ME && (e.mark === 'cornhole' || e.mark === 'airmail' || e.extra === 'push')) cPop('score') } return } if (KEY === 'tvlife') { const e = q.ev; if (!e || e.n === cBest) return; const old = cp; cBest = e.n; cp = 1; if (old && !over && (e.k === 'retire' && e.s === ME || e.k === 's2w' && e.win === ME)) setTimeout(() => { if (!over) cPop('score') }, 900); return } const F = KEY === 'tvbox' && q.f, c = F ? (F.kd || {})[F.a === ME ? F.b : F.a] : KEY === 'tvcup' ? (q.by || {})[ME] : KEY === 'tanks' ? q.g && q.g.hp && -q.g.hp[ME === 'p1' ? 'p2' : 'p1'] : q.scores && q.scores[ME]; if (typeof c !== 'number' || F && F.a !== ME && F.b !== ME) return; const k = F ? st.gid + ':' + F.id : st.gid; /* cph-p2: a knockdown in Boxing, your own cups in Cup Pong */
    if (!cp || cp.k !== k) { cp = { k, c }; cBest = 0; return } const d = (c - cp.c) * (q.lowWins ? -1 : 1); cp.c = c; if (d <= 0 || over) return; const n = Date.now(); cGain = n;
    if (CW[KEY]) { if (n - cWord < 3500) { cWord = -1e9; cPop('score') } return } if (d >= Math.max(cBest, CMIN[KEY] || 0)) { cBest = d; cPop('score') } }
  try { const I = window.IMP, h = I && I.hit; if (h) I.hit = function (x, y, tier) { if (tier === 2 && CW[KEY]) { const n = Date.now(); if (n - cGain < 3500) { cGain = -1e9; cPop('score') } else cWord = n } return h.apply(this, arguments) } } catch (_) { }
  setTimeout(() => { try { const a = cApp(); a && a.warm && a.warm() } catch (_) { } }, 3000);
  window.__tv3d = { st: () => st, tvS, phS, key: KEY };
  L.seat = ME; L.real = ME; L.off = 0; L.role = 'phone';
  L.send = m => { if (!st || !m) return; const x = Object.assign({}, m); delete x.t; const who = TVA.has(x.a) ? null : ME;
    const was = m.t === 'g' && inSetup(); try { if (m.t === 'g') G.input(st, who, x, ctx); else if (m.t === 'live' && G.live) G.live(st, who, m, ctx) } catch (e) { console.error(e) } if (was) qrec(x, was); push() };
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
  const WORDS = ((((window.TV3D_CFG || {})[KEY] || {}).words) || []).concat([["\\bYou (starts the game on their phone|presses Start)", "Press Start to play"], ["\\bYou picks? the rounds and starts? on their phone", "Pick the rounds, then press Start"], ["\\bYou picks? (the [a-z ]+?|how many [a-z ]+?) and starts? on their phone", "Pick $1, then press Start"], ["\\bYOU.S\\b", "YOUR"], ["\\b(You|YOU) (?:Has|HAS) ", "$1 Have "], ["\\bYou is ", "You are "], ["\\bYou has ", "You have "], ["\\bYou (go|need|take)e?s ", "You $1 "], ["\\bYou (win|pick|score|get|start|roll|draw|play|lead)s ", "You $1 "], ["\\bYou Wins ", "You Win "], ["\\bYou Breaks ", "You Break "], ["\\bYou Kicks ", "You Kick "], ["tap jab \u00b7 swipe up uppercut \u00b7 swipe out hook", "Tap: jab\nSwipe up: uppercut\nSwipe out: hook"], ["\\bYou[\u2019']s\\b", "Your"], ["Draw a card on your phone", "Draw a card"], ["([Tt])ouch your phone to hike", "$1ouch the field to hike"], ["Line up on your phone, then", "Line up, then"], ["line up on your phone, then hold the big button and toss", "line up and toss"], [": swipe up on your phone", ": swipe up"], ["Motion is off for this site, so swipe up instead\\.", ""], ["\\(Moving the phone needs the https link\\.\\)", ""], [" (is|are) on the TV([.!])", " $1 at the top$2"] /* wkset-p1 */, [" on the TV([.!])", "$1"], ["Watch the TV[!.]?", "Watch the game!"], ["Look at the TV[!.]?", "Look above!"], ["\\bYou's\\b", "Your"] /* rv10 */]).map(w => [new RegExp(w[0], 'g'), w[1]]);
  function words(root) { const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const t = n.nodeValue; if (t.length < 4 || n.__w === t) continue; let u = t; for (const [re, r] of WORDS) u = u.replace(re, r); if (u !== t) n.nodeValue = u; n.__w = u } }
  function render() {
    cScan(); const T = tvS(); L.state = T; try { V().tv(tvEl, T) } catch (e) { console.error('tv', e) }
    const P = phS(); L.state = P; L.seat = ME;
    if (holding()) return;
    { const ph = over ? 'over' : (P.pub && P.pub.phase) || ''; if (document.body.dataset.ph !== ph) { document.body.dataset.ph = ph; fit() } }
    { /* waitpad-p1: while someone else plays, the pad shrinks so the picture gets bigger */ const pb = P.pub || {}, c = pb.cur != null ? pb.cur : pb.kicker != null ? pb.kicker : pb.turn, who = c == null ? null : ((Array.isArray(pb.P) && pb.P[c]) || c), wt = !over && who != null && who !== ME && document.body.dataset.ph !== 'setup' ? '1' : ''; if ((document.body.dataset.wait || '') !== wt) { document.body.dataset.wait = wt; fit() } }
    if (over) return showOver(P);
    try { V().ph(phEl, P) } catch (e) { console.error('pad', e) }
    try { if (!qhas && document.body.dataset.ph === 'setup' && phEl.querySelector('[data-a]:not([data-a$=go])')) qhas = true } catch (_) { }
    try { wkHero() } catch (e) { }
    try { words(phEl); words(tvEl) } catch (e) { }
    fboxM(); fitPad(); onceOv();
  }
  setInterval(() => { if (st && !over) push() }, 250);
  let FB = null; /* foc-p1: frame the part of the TV picture that matters (measured live, so any number of players fits) */
  function fboxM() { const F = ((window.TV3D_CFG || {})[KEY] || {}).fbox, ph = document.body.dataset.ph; if (!F) return;
    if (['setup', 'over'].includes(ph) || F.ph && !F.ph.includes(ph)) { if (FB) { FB = null; fit() } return }
    if (!FB && !document.documentElement.classList.contains('foc')) document.documentElement.classList.add('foc');
    const s = tvEl.getBoundingClientRect(), k = s.width / (tvEl.offsetWidth || 1920); if (!k || document.documentElement.classList.contains('big')) return;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; tvEl.querySelectorAll(F.sel).forEach(e => { const q = e.getBoundingClientRect(); if (q.width < 2) return; a = Math.min(a, (q.left - s.left) / k); b = Math.min(b, (q.top - s.top) / k); c = Math.max(c, (q.right - s.left) / k); d = Math.max(d, (q.bottom - s.top) / k) });
    if (c - a < 60) return; const m = F.m == null ? 22 : F.m; a = Math.max(0, a - m); b = Math.max(0, b - m); c = Math.min(1920, c + m); d = Math.min(1080, d + m + (F.b || 0));
    const N = [a, b, c - a, d - b]; if (FB && N.every((v, i) => Math.abs(v - FB[i]) < 26)) return; FB = N; fit() }
  let OB = null; /* once-p1: where the TV board sits on the 1920x1080 stage */
  function onceOv() { const C = (window.TV3D_CFG || {})[KEY] || {}; if (!C.once) return; const R = document.documentElement;
    if (!OB) { const el = tvEl.querySelector(C.once.tv), s = tvEl.getBoundingClientRect(), k = s.width / (tvEl.offsetWidth || 1920); if (!el || !k) return; const r = el.getBoundingClientRect(); OB = { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k }; fit() }
    if (!R.classList.contains('once')) return;
    for (const [ps, ts] of C.once.map) { const pe = [...phEl.querySelectorAll(ps)], te = [...tvEl.querySelectorAll(ts)];
      pe.forEach((e, i) => { const t = te.length === pe.length ? te[i] : te[0]; if (!t) return; let r = t.getBoundingClientRect(); if (te.length === 1 && pe.length > 1) { const cw = r.width / pe.length; r = { left: r.left + cw * i, top: r.top, width: cw, height: r.height } } /* one board, a row of buttons: one column each */ Object.assign(e.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', zIndex: 30, opacity: 0, boxSizing: 'border-box' }) }) } }
  function fitPad() { // the pad's controls must fit the strip under the TV picture: shrink them if needed
    if (document.body.dataset.ph === 'setup' || document.documentElement.classList.contains('once')) { phEl.style.setProperty('--pz', 1); return }
    const z0 = +getComputedStyle(phEl).getPropertyValue('--pz') || 1, z = 1; if (z0 !== 1) phEl.style.setProperty('--pz', 1); /* wk-p11b: always measured at full size, so it can grow back */
    const need = Math.max(phEl.scrollHeight + (phEl.scrollHeight > phEl.clientHeight ? 14 : 0), document.documentElement.classList.contains('foc') ? (() => { const g = phEl.getBoundingClientRect(); let q = 0; phEl.querySelectorAll('*').forEach(e => { const y = e.getBoundingClientRect(); if (y.height) q = Math.max(q, y.bottom) }); return (q - g.top + 10) / z })() : 0), have = phEl.clientHeight;
    const k = Math.max(document.body.dataset.wait ? .3 : .55, Math.min(1, have / Math.max(1, need))); const key = have + '|' + innerWidth + '|' + phEl.querySelectorAll('*').length + '|' + phEl.textContent.length + '|' + k.toFixed(2); let k1 = k;
    if (fitPad.key === key) k1 = fitPad.k; /* nothing changed: same size as last time */
    else { /* rows squeezed into each other count as "does not fit" too: step down until nothing sticks out of its box */
      const out = () => { for (const e of phEl.querySelectorAll('*')) { if (e.closest('svg') || !e.parentElement || e.parentElement === phEl) continue; const cs = getComputedStyle(e); if (cs.position === 'absolute' || cs.position === 'fixed' || cs.display === 'inline' || cs.transform !== 'none') continue; const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(), po = getComputedStyle(e.parentElement).overflowY; if (a.height && b.height && po !== 'auto' && po !== 'scroll' && a.bottom > b.bottom + 3) return true } return false };
      phEl.style.setProperty('--pz', k.toFixed(3)); let q = k, bad = out(); while (bad && q > .6) { q -= .06; phEl.style.setProperty('--pz', q.toFixed(3)); bad = out() } k1 = bad ? k : q; fitPad.key = key; fitPad.k = k1 }
    if (k1 < .995) phEl.style.setProperty('--pz', k1.toFixed(3)); else phEl.style.setProperty('--pz', 1) }
  /* wkset-p1: a setup sheet with room to spare shows who is playing: your 3D character and your opponent */
  let WKH = null;
  function wkHero() {
    if (document.body.dataset.ph !== 'setup' || over || window.__ovOff) { if (WKH) { WKH.remove(); WKH = null } return }
    const go = phEl.querySelector(':scope > .btn.pink, :scope > .dmph > .btn.pink'); if (!go || SOLO || WKH && WKH.parentNode === go.parentNode) return;
    const last = go.previousElementSibling, room = innerHeight - (last ? last.getBoundingClientRect().bottom : 0) - 110; if (room < 170) return;
    if (!WKH) { WKH = document.createElement('div'); WKH.className = 'wkhero'; WKH.innerHTML = `<i></i><b>VS</b><span>${L.esc(names[ME])}</span><span>${L.esc(names[SEATS[1]])}</span>`;
      const box = WKH.firstChild; need3d().then(g => { const O = g && g.overlay && g.overlay(box); if (O) { O.place(ME, .25, .97, 'cheer', { h: 4.3 }); O.place(SEATS[1], .75, .97, 'happy', { h: 4.3 }) } }) }
    go.parentNode.insertBefore(WKH, go);
  }
  function paintIf(el, h) { if (el.__h === h) return; el.__h = h; el.innerHTML = h }
  function place() { const sc = (st && (G.pub ? G.pub(st) : st.pub) || {}).scores; if (!sc || typeof sc[ME] !== 'number') return null; const low = !!(((G.pub ? G.pub(st) : st.pub) || {}).lowWins), n = 1 + SEATS.filter(s => s !== ME && (low ? sc[s] < sc[ME] : sc[s] > sc[ME])).length, w = over && over.winner; /* bn22-place */ return w === ME ? 1 : typeof w === 'string' && SEATS.includes(w) ? Math.max(2, n) : n }
  /* ov-p1 (Dec 21, Nintendo review item 3 "phone games end on a plain card"): the end card is a real results moment. Your own 3D
     character celebrates (or sulks, with the winner celebrating beside you), a place medal, every player's score, confetti on a win. */
  const ORD = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  function need3d() { if (window.GN3DG) return Promise.resolve(window.GN3DG); return new Promise(r => { const sc = document.createElement('script'); sc.src = 'gn3dgames.js'; sc.onload = () => r(window.GN3DG || null); sc.onerror = () => r(null); document.body.appendChild(sc) }) }
  /* wk-p32: stills of the players' own 3D characters for every L.fig on the phone. The flat figure is only used when 3D is not there. */
  { const FP = {}, fig0 = L.fig, face = m => /cheer|win|proud|smug|clap/.test(m) ? 'cheer' : /sad|pout|cry|angry|shocked|lose/.test(m) ? 'sulk' : 'idle'; let no3 = false, q = Promise.resolve();
    const pic = u => `<img src="${u}" alt="" draggable="false" style="display:block;width:100%;height:100%;object-fit:cover">`;
    /* figc-p1 */ const FC = () => window.__figc0 || !window.caches ? Promise.reject(0) : caches.open('gn-figs'), DAY3 = 2592e5;
    const fkey = (s, m) => { const t = JSON.stringify(window.CH && CH.get ? CH.get(s) : {}) + '|' + m; let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const x = t.charCodeAt(i); a = a * 33 ^ x; b = b * 31 ^ x } return new URL('fig-' + (a >>> 0).toString(36) + (b >>> 0).toString(36) + '-' + t.length + '.png', document.baseURI).href };
    const fget = u => FC().then(c => c.match(u)).then(r => r && Date.now() - +r.headers.get('x-t') < DAY3 ? r.blob() : null).then(b => { if (b && b.size > 500) { window.__figc = (window.__figc || 0) + 1; return b } return null }).catch(() => null);
    const fput = (u, b) => { if (b && b.size > 500) FC().then(async c => { const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - 23))) await c.delete(k); await c.put(u, new Response(b, { headers: { 'content-type': 'image/png', 'x-t': String(Date.now()) } })) }).catch(() => { }) };
    const want = (s, m) => { const k = s + '|' + m; if (FP[k] !== undefined || no3) return; FP[k] = ''; const u = fkey(s, m); q = q.then(() => fget(u)).then(hit => hit || need3d().then(g => g && g.load && g.load()).then(G3 => { if (!G3 || !G3.snapshot) throw 0; const c = window.CH && CH.get ? CH.get(s) : {};
        return Promise.resolve(G3.preload(c)).then(() => new Promise(r => setTimeout(r, 60))).then(() => new Promise(r => G3.snapshot(c, { w: 420, h: 420, anim: m, t: m === 'cheer' ? .45 : .2, y0: -.05, y1: 1.07 }).toBlob(r))).then(b => { if (u === fkey(s, m)) fput(u, b); return b }) }))
      .then(b => { if (!b) throw 0; FP[k] = URL.createObjectURL(b); document.querySelectorAll('.fig[data-fk="' + k + '"]').forEach(e => { e.innerHTML = pic(FP[k]) }) })
      .catch(() => { no3 = true; document.querySelectorAll('.fig[data-fk]').forEach(e => { if (!e.firstChild) { const [x, y] = e.dataset.fk.split('|'); e.innerHTML = L.full(x, y === 'cheer' ? 'cheer' : y === 'sulk' ? 'sad' : 'happy') } }) }) };
    if (!window.__figOff) { L.fig = (s, mood, cls) => { if (no3 || !s) return fig0(s, mood, cls); const m = face(mood || ''), k = s + '|' + m; want(s, m); return `<div class="fig ${cls || ''} ${s}" data-fk="${k}">${FP[k] ? pic(FP[k]) : ''}</div>` };
      setTimeout(() => { want(ME, 'idle'); if (SEATS[1]) want(SEATS[1], 'idle') }, 2500) } }
  function showOver(s) {
    if (Q.get('duel')) { const sc = (() => { try { const x = (G.pub ? G.pub(st) : st.pub || {}).scores; return x && typeof x[ME] === 'number' ? x[ME] : null } catch (_) { return null } })(); /* sendit-p1: your run in a score duel */
      return paintIf(phEl, `<div class="tvover"><h1>${sc != null ? 'You scored ' + L.esc(String(sc)) : 'All done!'}</h1><p>Your score is sent. Higher score wins.</p><button class="btn pink big" data-t3="quit">Done</button></div>`) }
    const C = (window.TV3D_CFG || {})[KEY] || {}, w = over.winner, won = w === ME || (Array.isArray(w) && w.includes(ME)), tie = w === 'tie';
    const pb = st && (G.pub ? G.pub(st) : st.pub) || {}, sc = pb.scores, pl = place(), n = SEATS.length;
    const wseat = !C.coop && !won && !tie && typeof w === 'string' && SEATS.includes(w) ? w : Array.isArray(w) && !won ? w.find(x => SEATS.includes(x)) : null;
    const kind = C.coop || won ? 'win' : tie ? 'tie' : 'lose';
    const medal = !C.coop && pl && n > 1 ? `<div class="tvmedal m${Math.min(pl, 4)}">${ORD(pl)}<small>of ${n}</small></div>` : '';
    const rows = !C.coop && sc && n > 1 ? `<div class="tvsc">${SEATS.filter(x => typeof sc[x] === 'number').sort((a, b) => sc[b] - sc[a]).map(x => `<span class="${x === ME ? 'me' : ''}"><i style="background:${L.pcol[x] || '#ccc'}"></i>${L.esc(names[x] || x)}<b>${sc[x]}</b></span>`).join('')}</div>` : '';
    const h = `<div class="tvover ${kind}"><div class="tvfig"></div>${medal}<h1>${C.coop ? 'Nice teamwork!' : won ? 'You win!' : tie ? 'A tie!' : 'Good game'}</h1><p>${L.esc((over.summary || '').replace(/\bYou (win|score|lead)s\b/, 'You $1'))}</p>${rows}<button class="btn pink big" data-t3="again">Play again</button><div class="tvrow">${qhas && QOK ? '<button class="tvchip" data-t3="set">Change settings</button>' : ''}<button class="tvchip" data-t3="tv"><svg data-wk28tv viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px;margin-right:4px" fill="none" stroke="#C2347A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="3" fill="#FFD3E6"/><path d="M8 21h8"/></svg>Play together on the TV</button><button class="tvchip" data-t3="quit">Done</button></div></div>`;
    if (phEl.__h === h) return; paintIf(phEl, h);
    const box = phEl.querySelector('.tvfig'); if (!box || window.__ovOff) return;
    need3d().then(g => { const O = g && g.overlay && g.overlay(box); if (!O) { box.remove(); return }
      if (wseat) { O.place(wseat, .3, .98, 'win', { h: 4.3 }); O.place(ME, .7, .98, pl && pl < n ? 'cheer' : 'sad', { h: 4.3 }) }
      else O.place(ME, .5, .98, kind === 'lose' ? 'sad' : kind === 'tie' ? 'cheer' : 'win', { h: 4.6 }) });
    if (kind === 'win' && window.IMP && IMP.burst) { const r = box.getBoundingClientRect(); [0, 450, 900].forEach((t, i) => setTimeout(() => { try { IMP.burst(r.left + r.width * (.3 + .2 * i), r.top + r.height * .45, 2) } catch (_) { } }, t)) }
  }
  function report() {
    const w = over.winner, msg = { tv3d: 'over', g: KEY, me: ME, win: w === ME || (Array.isArray(w) && w.includes(ME)), tie: w === 'tie', place: place(), n: SEATS.length, level: LV, summary: over.summary, solo: SOLO, score: (() => { try { const sc = (G.pub ? G.pub(st) : st.pub || {}).scores; return sc && typeof sc[ME] === 'number' ? sc[ME] : null } catch (_) { return null } })(), duel: Q.get('duel') || null };
    try { PAR && PAR.postMessage(msg, '*') } catch (_) { } try { L.sfx(msg.win ? 'win' : 'lose') } catch (_) { }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-t3]'); if (!b) return; const a = b.dataset.t3; try { L.sfx('tap') } catch (_) { }
    if (a === 'again') { start('again'); return } if (a === 'set') { start('set'); return }
    if (a === 'tv') { try { PAR && PAR.postMessage({ tv3d: 'tv', g: KEY }, '*') } catch (_) { } return }
    if (a === 'quit') { try { PAR && PAR.postMessage({ tv3d: 'close', g: KEY }, '*') } catch (_) { } if (!PAR) history.back(); return }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !phEl.contains(b)) return; const x = V(); if (x && x.act) { const S = phS(); L.state = S; x.act(b.dataset.a, b, S, e); push() } });
  /* rv10-qs: played this game before? Then skip the settings page: last time's choices are put back and the game starts by itself after a
     short "Same settings as last time" card with a Change settings button. First time, and score duels, still open on the settings page. */
  const QK = 'tv3d-set-' + KEY, QOK = !Q.get('duel') && Q.get('setup') !== '1'; let qset = null, qmem = {}, qhas = false, qtm = 0;
  try { const q = JSON.parse(localStorage.getItem(QK) || 'null'); if (q && typeof q === 'object') { qset = q; qhas = !!q._o; delete q._o; qmem = Object.assign({}, q) } } catch (_) { }
  const inSetup = () => !!st && !st.over && ((G.pub ? G.pub(st) : st.pub) || {}).phase === 'setup';
  function qrec(m, was) { if (!was || !m || !m.a) return; if (m.a !== 'go') { if (m.a !== 'shuffle' && m.a !== 'side') qmem[m.a] = Object.assign({}, m); return } if (inSetup()) return; qset = Object.assign({}, qmem); try { localStorage.setItem(QK, JSON.stringify(Object.assign({ _o: qhas ? 1 : 0 }, qset))) } catch (_) { } }
  function qoff() { clearTimeout(qtm); document.body.classList.remove('qs'); const b = document.getElementById('t3qs'); if (b) b.remove() }
  function qgo() { qoff(); if (!inSetup()) return; try { G.input(st, ME, { a: 'go' }, ctx) } catch (e) { console.error(e) } push() }
  function qstart(again) { qoff(); if (!qset || !QOK || !inSetup()) return; for (const k of Object.keys(qset)) { try { G.input(st, ME, Object.assign({}, qset[k]), ctx) } catch (e) { console.error(e) } }
    if (again) { qgo(); return }
    document.body.classList.add('qs'); const b = document.createElement('div'); b.id = 't3qs'; b.innerHTML = `<p>${qhas ? 'Same settings as last time' : 'Get ready!'}</p><i><u></u></i>${qhas ? '<button type="button" class="tvchip">Change settings</button>' : ''}`;
    document.body.appendChild(b); const c = b.querySelector('button'); if (c) c.addEventListener('click', () => { qoff(); try { L.sfx('tap') } catch (_) { } push() }); qtm = setTimeout(qgo, qhas ? 2600 : 1500) }
  function start(mode) {
    for (const t of timers) clearTimeout(t); timers.clear(); over = null; phEl.__h = null; phEl.innerHTML = '';
    st = G.create(ctx, {}); st.gid = Math.random().toString(36).slice(2, 10); st.key = KEY; st.t0 = Date.now();
    try { G.begin && G.begin(st, ctx) } catch (e) { console.error(e) }
    push(); if (mode === 'set') qoff(); else qstart(mode === 'again');
  }
  window.__tv3d.start = start; window.__tv3d.finishNow = w => { try { ctx.finish(w || ME, 'Test finish') } catch (e) { console.error(e) } push() };
  addEventListener('resize', fit); fit(); start();
  function fit() { // the TV picture is laid out for 1920 wide: scale it to the phone (fit2-p1)
    const C = (window.TV3D_CFG || {})[KEY] || {}, w = innerWidth, h = innerHeight, land = w > h, R = document.documentElement;
    const big = R.classList.contains('big'); let sc, W, H, pad = 0, top = 0, left = 0, rot = '';
    if (big) { sc = Math.min(h / 1920, w / 1080); W = 1920; H = 1080; left = Math.round((w + 1080 * sc) / 2); top = Math.round((h - 1920 * sc) / 2); rot = ' rotate(90deg)' }
    else if (land && C.ovl) { sc = Math.min(w / 1920, h / 1080); W = 1920; H = 1080; top = Math.round((h - 1080 * sc) / 2); left = Math.round((w - 1920 * sc) / 2) }
    else if (land) { const pw = Math.min(Math.round(w * .38), 320); sc = Math.min((w - pw) / 1920, h / 1080); W = 1920; H = 1080; top = Math.round((h - 1080 * sc) / 2) }
    else if (C.once && OB && !land && !['setup', 'over'].includes(document.body.dataset.ph)) { const m = 10; sc = Math.min((w - 2 * m) / OB.w, h * .62 / OB.h); W = 1920; H = 1080; pad = Math.round(h * (C.pad || .30)); sc = Math.min(sc, (h - pad - 2 * m) / OB.h); left = Math.round(w / 2 - (OB.x + OB.w / 2) * sc); top = Math.round((h - pad - OB.h * sc) / 2 - OB.y * sc) } /* once-p1: small board games show the board once, big, and you tap it */
    else if (C.focus && !land && !['setup', 'over'].includes(document.body.dataset.ph)) { const [fx, fy, fw, fh] = C.focus; pad = Math.round(h * (document.body.dataset.wait ? .22 : (C.pad || .34))); sc = Math.min(w / fw, (h - pad) / fh); W = 1920; H = 1080; left = Math.round(w / 2 - (fx + fw / 2) * sc); const gap = h - pad - fh * sc; if (gap > 74) pad += Math.round(gap - 62); /* wk-p12b: no empty bands, the pad gets the room */ top = Math.round((h - pad - fh * sc) * (gap > 74 ? .12 : .5) - fy * sc) } /* focus-p1: show the board part of the TV picture, as big as the phone allows */
    else if (C.fbox && FB && !land && !['setup', 'over'].includes(document.body.dataset.ph)) { const [fx, fy, fw, fh] = FB; sc = Math.min(w / fw, h * (C.fbox.max || .46) / fh); pad = Math.round(h - fh * sc); W = 1920; H = 1080; left = Math.round(w / 2 - (fx + fw / 2) * sc); top = Math.round(-fy * sc) } /* foc-p1 */
    else if (C.crop || C.ovl) { /* upright-p1: a sideways game held upright = picture on top, controller under it */ pad = Math.round(h * (document.body.dataset.wait && !C.still ? .17 : (C.pad || .30))); sc = Math.min((h - pad) / 1080, w / (C.minw || 700)); pad = Math.max(pad, h - Math.round(1080 * sc)); W = 1920; H = 1080; left = Math.round((w - 1920 * sc) / 2) } /* crop-p1: fill the picture by height, keep the middle */
    else if (C.wide) { sc = w / 1920; W = 1920; H = 1080; pad = C.pad ? Math.round(h * C.pad) : Math.round(h - 1080 * sc); const gap = h - pad - 1080 * sc, big1 = C.pad && gap > 74; if (big1) pad += Math.round(gap - 62); top = big1 ? 0 : Math.max(0, Math.round((h - pad - 1080 * sc) / 2)) }
    else { pad = Math.round(h * (document.body.dataset.wait && !C.nowait /* wk-p28 */ ? Math.min(C.pad || .30, .17) : (C.pad || .30))); sc = w / 1080; W = 1080; H = Math.round((h - pad) / sc) }
    R.classList.toggle('foc', !!(C.fbox && FB && !land && !big && !['setup', 'over'].includes(document.body.dataset.ph))); R.classList.toggle('ovl', !!C.ovl); R.classList.toggle('upr', !!(C.crop && !land && !big)); R.style.setProperty('--vx', Math.max(0, Math.round(960 - w / sc / 2)) + 'px'); /* cyfoc-p1: how much of the TV picture is cut off left and right */ R.classList.toggle('turnme', false);
    R.classList.toggle('tvwide', !!(C.wide && !land) && !(C.once && OB)); R.classList.toggle('once', !!(C.once && OB && !land && !big)); R.classList.toggle('focus', !!(C.focus && !land && !big)); R.classList.toggle('land', land); R.style.setProperty('--tvpad', pad + 'px');
    tvEl.style.top = top + 'px'; tvEl.style.left = left + 'px'; tvEl.style.width = W + 'px'; tvEl.style.height = H + 'px'; tvEl.style.transform = `translate(0,0)${rot} scale(${sc})`;
  }
  /* big-p1: on a tall phone, a wide TV picture can be tapped to see it sideways, full size; tap again to go back */
  document.getElementById('tvwrap').addEventListener('click', e => { const C = (window.TV3D_CFG || {})[KEY] || {}; if (!C.wide || C.once || innerWidth > innerHeight) return; if (e.target.closest('button,[data-a],input')) return;
    document.documentElement.classList.toggle('big'); fit(); try { L.sfx('tap') } catch (_) { } try { localStorage.setItem('tv3d-bigseen', '1') } catch (_) { } const t = document.getElementById('bighint'); if (t) t.remove() });
  setTimeout(() => { const C = (window.TV3D_CFG || {})[KEY] || {}; let seen = 0; try { seen = localStorage.getItem('tv3d-bigseen') } catch (_) { } if (!C.wide || C.once || C.fbox || seen || innerWidth > innerHeight) return;
    const t = document.createElement('div'); t.id = 'bighint'; t.textContent = 'Tap the picture to see it bigger'; document.getElementById('tvwrap').appendChild(t); setTimeout(() => t.remove(), 6000) }, 2500);


  /* nrx-p1 (Dec 21, Nintendo review item 13): a way out mid-game. The phone's games that run the TV game had no X
     until the end card. Round X, asks first, then closes like the end card's Done. Kept off the game's HUD by GNXD. */
  (function () {
    const X = document.createElement('button'); X.id = 't3x'; X.type = 'button'; X.setAttribute('aria-label', 'Leave this game');
    X.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
    document.body.appendChild(X); try { window.GNXD && GNXD(X, () => { if (document.body.dataset.ph === 'setup') return [{ r: 10, t: 10 }]; /* rv10-x9 always right: the title starts at the left */ /* nrx-p2: the how-to sheet has no picture: top corner */ /* rv10-x11 */ if (document.body.dataset.ph === 'ready' && innerHeight > innerWidth && document.querySelector('#tvstage :is(.rbtv,.rbprev,.rsprev)')) return [{ r: 10, t: 10 }]; const w = document.getElementById('tvwrap'); if (!w) return; const r = w.getBoundingClientRect(); if (r.height < 60 || r.bottom > innerHeight - 80) return; const t = Math.round(r.bottom - 54); return [{ l: 10, t }, { r: 10, t }, { l: 10, t: 64 }, { l: 10, t: 10 }, { r: 10, t: 10 }] }) } catch (_) { } // the TV game draws its names and scores at the top of its picture, out of reach of a page check: sit at the picture's bottom corner
    setInterval(() => { let o = !!document.querySelector('.tvover,#t3xs'); try { const g = window.parent !== window && window.parent.document.getElementById('gnx'); if (g && !g.hidden) o = true } catch (_) { } /* nrx-p3: the app's own round X is showing: one X only */ if (X.hidden !== o) X.hidden = o }, 400);
    X.addEventListener('click', e => { e.stopPropagation(); try { L.sfx('tap') } catch (_) { } if (document.getElementById('t3xs')) return;
      const d = document.createElement('div'); d.id = 't3xs'; d.innerHTML = '<div class="t3xc" role="dialog" aria-label="Leave this game"><b>Leave this game?</b><p>You\u2019ll go back to home.</p><button class="btn pink big" data-t3x="leave">Leave game</button><button class="tvchip" data-t3x="stay">Keep playing</button></div>';
      document.body.appendChild(d); X.hidden = true;
      d.addEventListener('click', ev => { const b = ev.target.closest('[data-t3x]'); if (!b && ev.target !== d) return; ev.stopPropagation(); d.remove();
        if (b && b.dataset.t3x === 'leave') { try { PAR && PAR.postMessage({ tv3d: 'close', g: KEY }, '*') } catch (_) { } if (!PAR) history.back() } }) });
  })();
})();

/* spx-p8 */

/* spx-p9 */

/* spx-p11 */
