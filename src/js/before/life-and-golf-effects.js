/* sounds, reactions and end beats for Life and Mini Golf */
window.LG_END = {};
window.MG_RES = {};
window.LP_MOVER = { p: null, u: 0 };
window.lgFx = function (k, o) {
  try {
    if (window.GN_SND && GN_SND.muted) return;
  } catch (e) {
    report(e);
  }
  o = o || {};
  const nowp = performance.now();
  window.__lgT = window.__lgT || {};
  const gap = { wall: 55, bump: 70, step: 40, cup: 120 }[k] || 0;
  if (gap && nowp - (__lgT[k] || 0) < gap) return;
  __lgT[k] = nowp;
  if (window.LSK) {
    const n =
      {
        putt: 'hit',
        wall: 'tok',
        bump: 'thud',
        cup: 'score',
        splash: 'plop',
        spin: 'tick',
        hub: 'tok',
        step: 'tap',
        land: 'tok',
        pay: 'coin',
        cash: 'coin',
        loss: 'miss',
        sparkle: 'jingle',
        baby: 'select',
        bells: 'jingle',
        stop: 'tok',
        house: 'ding',
        deal: 'flick',
        choose: 'select',
        retire: 'ding',
        win: 'win',
        lose: 'lose',
        tie: 'tie',
      }[k] || k;
    if (LSK.has(n)) {
      const v = Math.min(1, (o.v || 4) / 6),
        sc = { hit: 0.5 + 0.5 * v, tok: Math.min(1, (o.v || 1) / 3.5) * 0.8 + 0.2, thud: 0.5 + 0.5 * v }[n];
      LSK.play(n, { vol: (o.vol != null ? o.vol : 1) * (sc || 1), pitch: o.pitch });
      return;
    }
  }
  try {
    const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
    if (A.state === 'suspended') A.resume();
    const t = A.currentTime;
    const out = A.createGain();
    out.gain.value = o.vol != null ? o.vol : 1;
    out.connect(A.destination);
    const p = o.pitch || 1;
    const tone = (f, f2, d, type, vol, at) => {
      at = at || 0;
      const os = A.createOscillator(),
        g = A.createGain();
      os.type = type || 'sine';
      os.frequency.setValueAtTime(f * p, t + at);
      if (f2) os.frequency.exponentialRampToValueAtTime(f2 * p, t + at + d);
      g.gain.setValueAtTime(0.0001, t + at);
      g.gain.linearRampToValueAtTime(vol || 0.1, t + at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0006, t + at + d);
      os.connect(g).connect(out);
      os.start(t + at);
      os.stop(t + at + d + 0.03);
    };
    const NB = window.__lgNB || (window.__lgNB = {});
    const noise = (d, f, q, vol, at, type) => {
      at = at || 0;
      const n = Math.max(1, Math.floor(A.sampleRate * d)),
        kk = n + '|' + ((Math.random() * 3) | 0);
      let b = NB[kk];
      if (!b) {
        b = NB[kk] = A.createBuffer(1, n, A.sampleRate);
        const ch = b.getChannelData(0);
        for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      }
      const s = A.createBufferSource();
      s.buffer = b;
      const fl = A.createBiquadFilter();
      fl.type = type || 'bandpass';
      fl.frequency.value = f;
      fl.Q.value = q || 1;
      const g = A.createGain();
      g.gain.value = vol || 0.2;
      s.connect(fl).connect(g).connect(out);
      s.start(t + at);
    };
    const v = Math.min(1, (o.v || 4) / 6);
    switch (k) {
      /* mini golf */
      case 'putt':
        noise(0.035, 3200, 2.2, 0.1 + 0.22 * v);
        tone(1250, 760, 0.05, 'triangle', 0.05 + 0.07 * v);
        tone(260, 180, 0.06, 'sine', 0.06 + 0.06 * v);
        break;
      case 'wall': {
        const a = Math.min(1, (o.v || 1) / 3.5);
        noise(0.03, 2300, 2.6, 0.05 + 0.2 * a);
        tone(700, 520, 0.035, 'triangle', 0.02 + 0.06 * a);
        break;
      }
      case 'bump':
        tone(210, 560, 0.12, 'sine', 0.16);
        tone(560, 300, 0.16, 'sine', 0.07, 0.09);
        noise(0.03, 1500, 2, 0.08);
        break;
      case 'cup':
        tone(600, 420, 0.05, 'triangle', 0.08);
        tone(470, 330, 0.06, 'triangle', 0.07, 0.06);
        tone(380, 300, 0.07, 'triangle', 0.06, 0.12);
        tone(180, 110, 0.16, 'sine', 0.2, 0.17);
        noise(0.06, 900, 1.5, 0.15, 0.17);
        break;
      case 'splash':
        noise(0.4, 1100, 0.6, 0.26);
        noise(0.22, 3400, 1, 0.12, 0.05);
        tone(420, 180, 0.18, 'sine', 0.05);
        break;
      /* life */
      case 'spin': {
        noise(0.25, 2400, 0.8, 0.05, 0, 'highpass');
        const T = (o.d || 2400) / 1000,
          key = 'spin' + T;
        let rb = NB[key];
        if (!rb) {
          const sr = A.sampleRate,
            n = Math.floor(sr * (T + 0.05));
          rb = NB[key] = A.createBuffer(1, n, sr);
          const ch = rb.getChannelData(0),
            N = 32;
          for (let k = 1; k <= N; k++) {
            const at = T * (1 - Math.pow(1 - k / N, 1 / 3)),
              f = 2300 - (700 * k) / N,
              a = 0.22 + 0.2 * (1 - k / N),
              i0 = Math.floor(at * sr),
              L = Math.floor(0.016 * sr);
            for (let i = 0; i < L && i0 + i < n; i++) {
              const e = Math.pow(1 - i / L, 3);
              ch[i0 + i] +=
                a *
                e *
                (Math.sign(Math.sin((2 * Math.PI * f * (1 - (0.3 * i) / L) * i) / sr)) * 0.6 +
                  (Math.random() * 2 - 1) * 0.4);
            }
          }
        }
        const bs = A.createBufferSource();
        bs.buffer = rb;
        const g2 = A.createGain();
        g2.gain.value = 0.35;
        bs.connect(g2).connect(out);
        bs.start(t);
        break;
      }
      case 'hub':
        tone(880, 0, 0.09, 'triangle', 0.08);
        tone(1320, 0, 0.14, 'triangle', 0.07, 0.06);
        break;
      case 'step':
        tone(520, 600, 0.045, 'triangle', 0.06);
        noise(0.02, 2600, 3, 0.03);
        break;
      case 'land':
        tone(330, 220, 0.11, 'sine', 0.14);
        noise(0.05, 700, 1.2, 0.12);
        break;
      case 'pay':
        noise(0.04, 5200, 3, 0.1);
        tone(1568, 0, 0.09, 'square', 0.035, 0.03);
        tone(2093, 0, 0.22, 'triangle', 0.07, 0.09);
        tone(1046, 0, 0.24, 'triangle', 0.05, 0.09);
        break;
      case 'cash':
        tone(988, 0, 0.09, 'triangle', 0.08);
        tone(1319, 0, 0.2, 'triangle', 0.08, 0.08);
        noise(0.04, 5500, 3, 0.06, 0.02);
        break;
      case 'loss':
        tone(392, 370, 0.14, 'triangle', 0.09);
        tone(311, 290, 0.24, 'triangle', 0.09, 0.13);
        break;
      case 'sparkle':
        [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0, 0.18, 'sine', 0.06, i * 0.055));
        break;
      case 'baby':
        tone(880, 1320, 0.09, 'sine', 0.09);
        tone(1175, 1760, 0.12, 'sine', 0.08, 0.11);
        tone(1568, 0, 0.2, 'triangle', 0.05, 0.22);
        break;
      case 'bells':
        [1047, 1319, 1568, 1319, 1568, 2093].forEach((f, i) => {
          tone(f, 0, 0.5, 'sine', 0.06, i * 0.12);
          tone(f * 2.01, 0, 0.3, 'sine', 0.02, i * 0.12);
        });
        break;
      case 'stop':
        tone(196, 150, 0.16, 'square', 0.05);
        tone(220, 0, 0.1, 'triangle', 0.08);
        break;
      case 'house':
        tone(150, 90, 0.14, 'sine', 0.2);
        noise(0.06, 600, 1.3, 0.14);
        tone(784, 0, 0.16, 'triangle', 0.06, 0.12);
        tone(1047, 0, 0.24, 'triangle', 0.06, 0.2);
        break;
      case 'deal':
        noise(0.07, 4200, 1.2, 0.08);
        noise(0.07, 4600, 1.2, 0.07, 0.14);
        break;
      case 'choose':
        tone(660, 990, 0.08, 'triangle', 0.08);
        break;
      case 'retire':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0, 0.3, 'triangle', 0.07, i * 0.09));
        break;
      /* shared end beats */
      case 'win':
        [523, 659, 784].forEach((f, i) => tone(f, 0, 0.18, 'triangle', 0.1, i * 0.1));
        [1047, 1319].forEach(f => tone(f, 0, 0.6, 'triangle', 0.08, 0.32));
        tone(2093, 0, 0.5, 'sine', 0.03, 0.32);
        noise(0.3, 6000, 1, 0.05, 0.32, 'highpass');
        break;
      case 'lose':
        [392, 349, 311].forEach((f, i) => tone(f, f * 0.97, 0.28, 'triangle', 0.08, i * 0.17));
        tone(233, 220, 0.55, 'triangle', 0.08, 0.51);
        break;
      case 'tie':
        tone(523, 0, 0.2, 'triangle', 0.08);
        tone(523, 0, 0.35, 'triangle', 0.08, 0.2);
        break;
    }
  } catch (e) {
    report(e);
  }
};
window.lgBuzz = function (ms) {
  try {
    navigator.vibrate && navigator.vibrate(typeof ms === 'number' ? Math.max(22, ms) : ms);
  } catch (e) {
    report(e);
  }
};
/* a player's plate (Life) hops or droops, and their face pops out with the matching look */
window.lgReact = function (p, mood, face, ms) {
  try {
    const pl = document.querySelector('#view .gp-life .lpp.' + p);
    if (!pl) return;
    pl.classList.remove('lgjoy', 'lgsad');
    void pl.offsetWidth;
    pl.classList.add(mood === 'pout' ? 'lgsad' : 'lgjoy');
    if (face) {
      const old = pl.querySelector('.lgface');
      if (old) old.remove();
      const f = document.createElement('span');
      f.className = 'lgface ' + (mood === 'pout' ? 'sad' : 'joy');
      f.innerHTML = face;
      const host = pl.querySelector('.lpp-car') || pl;
      host.appendChild(f);
      host.classList.add('lgfhost');
      setTimeout(() => {
        f.classList.add('out');
        setTimeout(() => {
          f.remove();
          if (!host.querySelector('.lgface')) host.classList.remove('lgfhost');
        }, 260);
      }, ms || 1500);
    }
    setTimeout(() => pl.classList.remove('lgjoy', 'lgsad'), 760);
  } catch (e) {
    report(e);
  }
};
window.lgEv = function (k, t, p, mood, face) {
  const snd =
    k === 'pay'
      ? 'pay'
      : k === 'gain'
        ? 'cash'
        : k === 'loss'
          ? 'loss'
          : k === 'life'
            ? 'sparkle'
            : k === 'baby'
              ? 'baby'
              : k === 'wed'
                ? 'bells'
                : k === 'ret'
                  ? 'retire'
                  : t === 'H'
                    ? 'house'
                    : t === 'F' || t === 'K'
                      ? 'loss'
                      : 'stop';
  setTimeout(() => lgFx(snd), 60);
  if (k === 'loss' || t === 'F') lgBuzz(24);
  if (mood) lgReact(p, mood, face, 1500);
};
/* shrink a long game title to fit beside the header buttons instead of cutting it off */
window.lgPillSwap = function () {
  try {
    const pl = document.querySelector('#view .lp-pill');
    if (!pl) return;
    if (window.LP_MOVER && LP_MOVER.p && LP_MOVER.u > performance.now()) {
      pl.classList.add('dim');
      clearTimeout(lgPillSwap.mv);
      lgPillSwap.mv = setTimeout(
        () => {
          const q = document.querySelector('#view .lp-pill');
          if (q && !(LP_MOVER.u > performance.now() && LP_MOVER.p)) {
            q.classList.remove('dim');
            try {
              lgPillSwap.t = q.textContent;
            } catch (e) {
              report(e);
            }
          } else lgPillSwap();
        },
        Math.max(60, LP_MOVER.u - performance.now() + 40),
      );
    }
    const t = pl.textContent;
    if (lgPillSwap.t !== undefined && lgPillSwap.t !== t) {
      pl.classList.remove('lgswap');
      void pl.offsetWidth;
      pl.classList.add('lgswap');
    }
    lgPillSwap.t = t;
  } catch (e) {
    report(e);
  }
};
window.lgFitTitle = function () {
  try {
    const h = document.querySelector('#view .gbar h1');
    if (!h) return;
    const bar = h.parentNode,
      key = innerWidth + '|' + h.textContent;
    window.__lgTF = window.__lgTF || {};
    const c = __lgTF[key];
    if (c != null) {
      if (c) h.style.fontSize = c + 'px';
      return;
    }
    if (h.scrollWidth <= h.clientWidth + 1) {
      __lgTF[key] = 0;
      return;
    }
    let fs = parseFloat(getComputedStyle(h).fontSize),
      n = 0;
    while (h.scrollWidth > h.clientWidth + 1 && fs > 14 && n < 12) {
      fs -= 1;
      h.style.fontSize = fs + 'px';
      n++;
    }
    __lgTF[key] = fs;
  } catch (e) {
    report(e);
  }
};
/* Life end: count each plate up from cash to the final total, then carry on */
window.lgCount = function (rows, then) {
  try {
    const els = rows
      .map(([q, a, b]) => {
        const pl = document.querySelector('#view .gp-life .lpp.' + q);
        return { e: pl && pl.querySelector('em'), pl, a, b };
      })
      .filter(r => r.e);
    if (!els.length || rows.every(r => r[1] === r[2])) return then();
    const T = 1500,
      t0 = performance.now(),
      f = n => (n < 0 ? '−$' : '$') + (Math.abs(Math.round(n)) * 1000).toLocaleString('en-US');
    let lt = 0;
    els.forEach(r => {
      r.e.classList.add('lgcount');
    });
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / T),
        e = 1 - Math.pow(1 - k, 3);
      els.forEach(r => {
        if (r.e.isConnected) r.e.textContent = f(r.a + (r.b - r.a) * e);
      });
      if (performance.now() - lt > 90 && k < 1) {
        lt = performance.now();
        lgFx('step', { pitch: 1 + e * 0.8 });
      }
      if (k < 1) requestAnimationFrame(step);
      else {
        lgFx('cash');
        els.forEach(r => r.e.classList.remove('lgcount'));
        setTimeout(then, 450);
      }
    };
    requestAnimationFrame(step);
  } catch (_) {
    then();
  }
};
window.mgSetMood = function (st, p, m, ms) {
  if (!st || !p) return;
  const n = performance.now();
  (st.mood || (st.mood = {}))[p] = { m, t0: n, u: n + (ms || 1400) };
};
(function () {
  const css = `
.gp-life .lpp{position:relative}
.gp-life .lpp.lgjoy{animation:lgjoy .7s cubic-bezier(.3,1.6,.5,1) both}
.gp-life .lpp.lgsad{animation:lgsad .6s ease both}
@keyframes lgjoy{0%{transform:none}30%{transform:translateY(-7px) scale(1.04)}55%{transform:translateY(1px) scale(.99,1.01)}100%{transform:none}}
@keyframes lgsad{0%,100%{transform:none}20%{transform:translateX(-4px) rotate(-1deg)}45%{transform:translateX(4px) rotate(1deg)}70%{transform:translateX(-2px)}}
.gp-life .lp-pill.lgswap:not(.dim){animation:lgswap .28s ease-out}
@keyframes lgswap{0%{opacity:.15;transform:translateX(-50%) translateY(4px) scale(.96)}100%{opacity:1;transform:translateX(-50%)}}
.gp-life .gp-msg.show:not(.win):not(.lose):not(.sub){font-size:1.5rem;padding:16px 32px;letter-spacing:.02em;background:#2B7BE4;color:#fff;box-shadow:0 6px 0 #1A4FA0,0 12px 30px rgba(0,0,0,.35)}
.gp-life .lgface{position:absolute;top:4px;width:34px;height:34px;border-radius:50%;background:#fff;box-shadow:0 3px 10px rgba(0,0,0,.35),0 0 0 3px #FFD60A;z-index:9;pointer-events:none;overflow:hidden;animation:lgfin .38s cubic-bezier(.2,1.5,.5,1) both}
.gp-life .lgface.sad{box-shadow:0 3px 10px rgba(0,0,0,.35),0 0 0 3px #9AA3B5}
.gp-life .lptop .lpp:first-child .lgface{right:4px;left:auto}
.gp-life .lptop .lpp:last-child .lgface{left:4px;right:auto}
.gp-life .lgface{width:30px;height:30px;top:-6px}
.gp-life .lpp-t small{display:flex!important;flex-wrap:nowrap!important;gap:3px;overflow:hidden;white-space:nowrap;max-width:100%}
.gp-life .lpp-t small>i{flex:none;font-size:.62rem!important;padding:1px 4px!important;line-height:1.25}
.gp-life .lpp-car.lgfhost{position:relative;overflow:visible}
.gp-life .lpp-car.lgfhost>svg{opacity:0;transition:opacity .15s}
.gp-life .lpp-car .lgface{left:50%!important;right:auto!important;top:50%!important;width:34px;height:34px;margin:-17px 0 0 -17px}
.gp-life .lpdk.fin .lgwait{visibility:hidden}
.gp-life .lgface>*{width:100%;height:100%;display:block}
.gp-life .lgface svg,.gp-life .lgface img{width:100%;height:100%}
.gp-life .lgface.out{animation:lgfout .25s ease both}
@keyframes lgfin{from{transform:scale(.2) translateY(10px);opacity:0}to{transform:none;opacity:1}}
@keyframes lgfout{to{transform:scale(.5);opacity:0}}
.gp-life .lpsheet{max-height:calc(100vh - 128px);max-height:calc(100dvh - 128px)}
.lpbreak tbody th{white-space:nowrap;width:28%}
body.ingame:has(.gp-life) #toast{top:calc(134px + env(safe-area-inset-top,0px));white-space:nowrap;max-width:calc(100% - 24px)}
.lpsheet:has([data-act="life-again"])>.row{position:sticky;bottom:-14px;background:#fff;margin:0 -14px -4px;padding:8px 14px 4px;box-shadow:0 -8px 12px -8px rgba(0,0,0,.18);z-index:2}
.lpsheet:has([data-act="life-again"]) .lpbreak tr.tot>*{position:sticky;bottom:48px;background:#fff;z-index:1}
@media (max-height:640px){.lpsheet:has([data-act="life-again"]){gap:6px;padding-top:10px}.lpsheet:has([data-act="life-again"]) h3{margin:0}.lpsheet .lpbreak th,.lpsheet .lpbreak td{padding:3px 5px}.lpsheet .lpbreak{font-size:.8rem}.lpsheet .lpfin{font-size:.72rem;padding:3px 8px}.lpsheet .lptl i{font-size:.6rem;padding:1px 3px}}
.gp-life .lpdk.fin .gp-x[data-act="life-again"]{min-height:44px;padding:10px 26px;font-size:.92rem;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;margin-top:4px}
body.ingame:has(.gp-life) .gnsent{top:calc(146px + env(safe-area-inset-top,0px))}
body.ingame:has(.gp-life) .gnflash{opacity:.35!important}
@media (max-height:600px){.gp-life .lpkard{min-height:0!important}.gp-life .lpkard .lpart{height:42px!important}.gp-life .lpkard .lph{padding:4px 0}.gp-life .lpsheet{gap:6px;padding-top:10px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}.gp-life .lpsheet h3{margin:0}}
body:has(>.chres) #view .gp-life .lpdk.fin{visibility:hidden}
.gp-life .lpcall{border:0;border-radius:12px;font-size:1.02rem;padding:9px 18px;text-shadow:0 1px 0 rgba(0,0,0,.35);box-shadow:0 0 0 3px #fff,0 6px 16px rgba(0,0,0,.35);animation:lgcall 2.1s cubic-bezier(.2,1.4,.4,1) both}
.gp-life .lpcall.pay{background:linear-gradient(#34C46B,#1E9A4E)}
@keyframes lgcall{0%{opacity:0;transform:translate(-50%,8px) scale(1.25)}10%{opacity:1;transform:translate(-50%,0) scale(1)}85%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-10px) scale(.96)}}
#view:has(.lpsheet:not(.hold)) #lp-pill{opacity:0;transition:opacity .2s}
.gp-life .lpp em.lgcount{color:#FFD60A;transform:scale(1.08);transform-origin:left center;display:inline-block;transition:transform .2s}
#view:has(.lpev:not(.out)) .gp-life .gp-msg.show{opacity:0!important;visibility:hidden}
@media (prefers-reduced-motion:reduce){.gp-life .lpp.lgjoy,.gp-life .lpp.lgsad{animation:none}}
`;
  const s = document.createElement('style');
  s.id = 'gn-life-golf-css';
  s.textContent = css;
  (document.head || document.documentElement).appendChild(s);
})();
