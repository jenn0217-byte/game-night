/*
 * sound + vibration: one mute switch for every game. Tracks every AudioContext so mute silences games
 * that make their own sounds.
 */
function gnDark() {
  let m = 'auto';
  try {
    m = localStorage.getItem('gn-dark') || 'auto';
  } catch (e) {
    report(e);
  }
  const on = m === 'on' || (m === 'auto' && matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', on);
  const t = document.querySelector('meta[name=theme-color]');
  if (t) t.setAttribute('content', on ? '#111216' : '#ffffff');
}
gnDark();
try {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    gnDark();
    try {
      render();
    } catch (e) {
      report(e);
    }
  });
} catch (e) {
  report(e);
}
window.GN_SND = {
  muted: (() => {
    try {
      return localStorage.getItem('gn-mute') === '1';
    } catch (_) {
      return false;
    }
  })(),
  acs: [],
};
(() => {
  for (const k of ['AudioContext', 'webkitAudioContext']) {
    const C = window[k];
    if (!C) continue;
    const W = function (...a) {
      const c = new C(...a);
      GN_SND.acs.push(c);
      if (GN_SND.muted)
        try {
          c.suspend();
        } catch (e) {
          report(e);
        }
      return c;
    };
    W.prototype = C.prototype;
    window[k] = W;
  }
  if (navigator.vibrate) {
    const v = navigator.vibrate.bind(navigator);
    try {
      navigator.vibrate = p => v(p);
    } catch (e) {
      report(e);
    }
  }
})();
function gnMute(on) {
  GN_SND.muted = on;
  try {
    localStorage.setItem('gn-mute', on ? '1' : '0');
  } catch (e) {
    report(e);
  }
  GN_SND.acs.forEach(c => {
    try {
      on ? c.suspend() : c.resume();
    } catch (e) {
      report(e);
    }
  });
}
function gnSfx(k) {
  if (k === 'tap' && undefined > performance.now()) return;
  window.__gnSndT = performance.now();
  try {
    navigator.vibrate &&
      navigator.vibrate(k === 'tap' ? 8 : k === 'ding' ? [12, 40, 12] : k === 'win' ? [20, 40, 20, 40, 60] : 30);
  } catch (e) {
    report(e);
  }
  if (GN_SND.muted) return;
  try {
    const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
    if (A.state === 'suspended') A.resume();
    const t = A.currentTime;
    const tone = (f, at, d, type, vol) => {
      const o = A.createOscillator(),
        g = A.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, t + at);
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(vol || 0.12, t + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + d);
      o.connect(g).connect(A.destination);
      o.start(t + at);
      o.stop(t + at + d + 0.02);
    };
    if (k === 'tap') tone(880, 0, 0.06, 'triangle', 0.07);
    else if (k === 'ding') {
      tone(988, 0, 0.18);
      tone(1319, 0.11, 0.28);
    } else if (k === 'win') {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.32, 'triangle', 0.13));
    } else if (k === 'lose') {
      [392, 349, 294].forEach((f, i) => tone(f, i * 0.16, 0.34, 'sawtooth', 0.05));
    }
  } catch (e) {
    report(e);
  }
}
/* shared feel: haptics that work on iPhone, one impact recipe, confetti, reduce motion */
window.GN_BUZZ = (() => {
  try {
    return localStorage.getItem('gn-buzz') !== '0';
  } catch (_) {
    return true;
  }
})();
const GN_RM = (() => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
})();
/*
 * haptics v2. The only web haptic is the system tick when an <input type=checkbox switch> toggles
 * (iOS 18+). Path A, script: click hidden switch labels any time. Works on iOS 18 to 26.4; Apple
 * blocked it in iOS 26.5. Path B, real tap: at touchend an invisible label goes under the finger
 * inside the tapped [data-act] element (or a game canvas's parent), so the real click lands on it and
 * still bubbles to the app. A switch dropped into it ticks on every iOS 18+ version, including 26.5+.
 * One tick per tap. LEVELS (use these names everywhere): light = UI and small taps; medium = a move
 * or hit; heavy = big hit, crash, strike; burst = a make or score; win = winning; lose = losing.
 * API:.play(level). navigator.vibrate(ms|pattern) and gnImpact still work and are mapped onto the
 * levels. Android plays the levels with navigator.vibrate.
 */
if (window.GN_BUZZ === undefined) window.GN_BUZZ = true;
const GN_HAP = (() => {
  const H = { tl: null, armed: 0, want: 0, rmT: 0, busyUntil: 0, busyRank: -1, lastLight: 0, timers: [] };
  const native = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
  const iOS = (() => {
    try {
      return (
        /iP(hone|ad|od)/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      );
    } catch (_) {
      return false;
    }
  })();
  const hide = 'position:fixed;left:-99px;top:-99px;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
  const mkSw = () => {
    const i = document.createElement('input');
    i.type = 'checkbox';
    i.setAttribute('switch', '');
    i.tabIndex = -1;
    i.setAttribute('aria-hidden', 'true');
    i.className = 'gnhapsw';
    i.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none';
    return i;
  };
  /* 4 hidden switches for script ticks */
  const SW = [];
  const sw = () => {
    if (SW.length === 4 && SW[0].isConnected) return SW;
    SW.length = 0;
    try {
      for (let k = 0; k < 4; k++) {
        const l = document.createElement('label');
        l.className = 'gnhapsl';
        l.setAttribute('aria-hidden', 'true');
        l.style.cssText = hide;
        l.appendChild(mkSw());
        document.body.appendChild(l);
        SW.push(l);
      }
    } catch (e) {
      report(e);
    }
    return SW;
  };
  const hit = n => {
    try {
      const s = sw();
      for (let k = 0; k < Math.min(n, s.length); k++) s[k].click();
    } catch (e) {
      report(e);
    }
  };
  /* each level: [time ms, switches] steps for iPhone, and a vibrate pattern for Android */
  const L = {
    light: { rank: 0, ios: [[0, 1]], and: 10 },
    medium: { rank: 1, ios: [[0, 4]], and: 22 },
    heavy: {
      rank: 2,
      ios: [
        [0, 4],
        [30, 4],
        [60, 4],
        [95, 4],
      ],
      and: [45, 30, 35],
    },
    burst: {
      rank: 2,
      ios: [
        [0, 4],
        [35, 4],
        [70, 4],
        [260, 4],
        [295, 4],
        [330, 4],
      ],
      and: [30, 40, 30, 120, 30, 40, 30],
    },
    lose: {
      rank: 2,
      ios: [
        [0, 4],
        [40, 4],
        [200, 4],
        [240, 4],
        [420, 4],
      ],
      and: [60, 120, 60, 120, 90],
    },
    win: {
      rank: 3,
      ios: (() => {
        const t = [];
        let x = 0;
        for (let i = 0; i < 20; i++) {
          t.push([x, 4]);
          x += 22 + Math.abs(i - 10) * 5;
        }
        return t;
      })(),
      and: [25, 40, 25, 40, 60, 60, 140],
    },
  };
  const stop = () => {
    H.timers.forEach(clearTimeout);
    H.timers = [];
  };
  /* mixer: a stronger level cuts in, a weaker one is dropped while a stronger one plays; light ticks max one per 60ms */
  H.play = (lv, skipFirst) => {
    const d = L[lv];
    if (!d || !window.GN_BUZZ) return false;
    const now = performance.now();
    if (now < H.busyUntil && d.rank <= H.busyRank && !(d.rank === 0 && H.busyRank === 0)) return false;
    if (d.rank === 0) {
      if (now - H.lastLight < 60) return false;
      H.lastLight = now;
    }
    const last = d.ios[d.ios.length - 1][0],
      dur = native ? (Array.isArray(d.and) ? d.and.reduce((a, b) => a + b, 0) : d.and) : last;
    H.busyUntil = now + Math.max(60, dur + 20);
    H.busyRank = d.rank;
    if (native) {
      try {
        native(d.and);
      } catch (e) {
        report(e);
      }
      return true;
    }
    if (!iOS) return false;
    stop();
    d.ios.forEach(([t, n], i) => {
      if (i === 0 && skipFirst && n === 1) return;
      if (t === 0) hit(n);
      else H.timers.push(setTimeout(() => hit(n), t));
    });
    return true;
  };
  /* real-tap path */
  const drop = () => {
    clearTimeout(H.rmT);
    try {
      H.tl && H.tl.remove();
    } catch (e) {
      report(e);
    }
    H.tl = null;
    H.armed = 0;
  };
  const place = (host, x, y) => {
    drop();
    try {
      const l = document.createElement('label');
      l.className = 'gnhaptap';
      l.setAttribute('aria-hidden', 'true');
      l.style.cssText = `position:fixed;left:${x - 22}px;top:${y - 22}px;width:44px;height:44px;margin:0;padding:0;border:0;opacity:0;background:transparent;z-index:2147483647;display:block;pointer-events:auto;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none`;
      host.appendChild(l);
      const r = l.getBoundingClientRect();
      if (Math.abs(r.left - (x - 22)) > 1 || Math.abs(r.top - (y - 22)) > 1) {
        l.style.left = 2 * (x - 22) - r.left + 'px';
        l.style.top = 2 * (y - 22) - r.top + 'px';
      }
      H.tl = l;
      H.rmT = setTimeout(drop, 700);
    } catch (e) {
      report(e);
    }
  };
  const okHost = h =>
    h &&
    h instanceof HTMLElement &&
    !/^(CANVAS|IMG|VIDEO|IFRAME|INPUT|TEXTAREA|SELECT|OPTION)$/.test(h.tagName) &&
    !h.closest('a[href],summary,label,form,[contenteditable],[data-nohap]');
  const cvHost = (x, y) => {
    const el = document.elementFromPoint(x, y);
    return el && el.tagName === 'CANVAS' && okHost(el.parentElement) ? el.parentElement : null;
  };
  const arm = () => {
    if (!H.tl) return false;
    if (!H.armed) {
      try {
        H.tl.appendChild(mkSw());
        H.armed = 1;
      } catch (e) {
        report(e);
      }
    }
    return true;
  };
  const TAPEV = { click: 1, pointerdown: 1, pointerup: 1, touchstart: 1, touchend: 1, mousedown: 1, mouseup: 1 };
  H.inTap = () => {
    const ev = window.event;
    if (!ev || !TAPEV[ev.type]) return false;
    if (ev.type === 'click') return !!H.tl && ev.target === H.tl;
    return ev.pointerType === 'touch' || !!ev.touches || ev.type.indexOf('mouse') === 0;
  };
  /* tick on the current tap if we can (all iOS 18+); returns true if the tap tick is armed */
  H.tapTick = () => {
    const ev = window.event;
    if (H.tl) return arm();
    if (!ev || ev.type === 'click') return false;
    if (ev.type === 'pointerup' || ev.type === 'touchend' || ev.type === 'mouseup') {
      const t = ev.changedTouches ? ev.changedTouches[0] : ev,
        h = t && t.clientX != null && cvHost(t.clientX, t.clientY);
      if (h) {
        place(h, t.clientX, t.clientY);
        return arm();
      }
      return false;
    }
    H.want = 1;
    return true;
  };
  if (iOS && !native) {
    window.addEventListener(
      'touchstart',
      () => {
        H.want = 0;
        drop();
      },
      { capture: true, passive: true },
    );
    window.addEventListener(
      'touchend',
      e => {
        try {
          if (e.touches && e.touches.length) return;
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          const el = document.elementFromPoint(t.clientX, t.clientY);
          if (el && el.classList && el.classList.contains('gnhaptap')) return;
          const h = el && el.closest && el.closest('[data-act]');
          if (okHost(h)) {
            place(h, t.clientX, t.clientY);
            if (H.want) arm();
          } else if (H.want) {
            const c = cvHost(t.clientX, t.clientY);
            if (c) {
              place(c, t.clientX, t.clientY);
              arm();
            }
          }
          H.want = 0;
        } catch (e) {
          report(e);
        }
      },
      { capture: true, passive: true },
    );
    for (const k of ['click', 'input', 'change'])
      window.addEventListener(
        k,
        e => {
          const t = e.target;
          if (t && t.classList && (t.classList.contains('gnhapsw') || t.classList.contains('gnhapsl')))
            e.stopImmediatePropagation();
          if (k === 'click' && H.tl && t !== H.tl && !/gnhap/.test((t && t.className) || '')) drop();
          /* every button tap in the app gets a light tick, like a controller's click */
          if (k === 'click' && t === H.tl) {
            if (window.GN_BUZZ) arm();
            H.lastLight = performance.now();
            setTimeout(drop, 0);
          }
        },
        true,
      );
  } else if (native) {
    /* Android: light tick on every button tap too */
    window.addEventListener(
      'click',
      e => {
        try {
          const h = e.target && e.target.closest && e.target.closest('[data-act]');
          if (h && okHost(h)) setTimeout(() => H.play('light'), 0);
        } catch (e) {
          report(e);
        }
      },
      true,
    );
  }
  /* level for an old-style vibrate value */
  H.levelOf = p => {
    const arr = Array.isArray(p),
      on = arr ? p.filter((x, i) => i % 2 === 0) : [+p || 0],
      mx = Math.max(0, ...on),
      sum = arr ? p.reduce((a, b) => a + (+b || 0), 0) : mx;
    if (mx <= 0) return null;
    if (arr && p.length >= 3) return sum >= 160 ? 'win' : sum >= 120 ? 'heavy' : mx >= 20 ? 'burst' : 'medium';
    if (arr) return 'medium';
    return mx >= 40 ? 'heavy' : mx >= 12 ? 'medium' : 'light';
  };
  /* play a level, using the real-tap tick when inside a tap (so iOS 26.5+ still feels taps) */
  H.fire = lv => {
    if (!lv || !window.GN_BUZZ) return false;
    if (iOS && !native && H.inTap()) {
      const ok = H.tapTick();
      return H.play(lv, ok) || ok;
    }
    return H.play(lv);
  };
  return {
    iOS,
    play: lv => {
      H.lastAt = performance.now();
      return H.fire(lv);
    },
    lastAt: 0,
    levelOf: H.levelOf,
    tap() {
      return H.fire('light');
    },
    inTap: () => H.inTap(),
  };
})();
(() => {
  const fn = p => {
    if (!window.GN_BUZZ) return false;
    const lv = GN_HAP.levelOf(p);
    return lv ? GN_HAP.play(lv) : false;
  };
  try {
    Object.defineProperty(navigator, 'vibrate', { value: fn, configurable: true, writable: true });
  } catch (_) {
    try {
      navigator.vibrate = fn;
    } catch (__) {}
  }
})();
/* hooks so every game rumbles without per-game code: game sounds, confetti, the result card */
(() => {
  const FXL = {
    tick: 'light',
    tok: 'light',
    tap: 'light',
    plip: 'light',
    beep: 'light',
    note: 'light',
    thwip: 'light',
    whoosh: 'light',
    pop: 'medium',
    thunk: 'medium',
    clack: 'medium',
    clunk: 'medium',
    clank: 'medium',
    thup: 'medium',
    coin: 'medium',
    boing: 'medium',
    swish: 'medium',
    ding: 'medium',
    sb: 'medium',
    crunch: 'heavy',
    splash: 'heavy',
    ratchet: 'heavy',
    win: 'win',
  };
  window.GN_FXL = FXL;
  const wrap = () => {
    try {
      const f = window.gnFx;
      if (typeof f === 'function' && !f.__hap) {
        const w = function (k, o) {
          try {
            const lv = FXL[k];
            if (lv && !(o && o.nohap) && !(lv === 'light' && o && o.vol != null && o.vol < 0.5)) GN_HAP.play(lv);
          } catch (e) {
            report(e);
          }
          return f.apply(this, arguments);
        };
        w.__hap = 1;
        window.gnFx = w;
      }
    } catch (e) {
      report(e);
    }
    try {
      const c = window.gnConfetti;
      if (typeof c === 'function' && !c.__hap) {
        const w = function () {
          try {
            GN_HAP.play('win');
          } catch (e) {
            report(e);
          }
          return c.apply(this, arguments);
        };
        w.__hap = 1;
        window.gnConfetti = w;
      }
    } catch (e) {
      report(e);
    }
  };
  /* the end-of-game card: win roll or lose thud, once per card */
  const card = n => {
    if (n.nodeType !== 1 || n.__hap || !n.classList || !n.classList.contains('chres')) return;
    n.__hap = 1;
    setTimeout(() => {
      const cap = n.querySelector('.chrescap');
      GN_HAP.play(
        cap && cap.classList.contains('win') ? 'win' : cap && cap.classList.contains('lose') ? 'lose' : 'medium',
      );
    }, 30);
  };
  window.addEventListener('load', () => {
    wrap();
    setTimeout(wrap, 1500);
    setTimeout(wrap, 5000);
    try {
      new MutationObserver(ms => {
        for (const m of ms) m.addedNodes.forEach(card);
      }).observe(document.body, { childList: true });
    } catch (e) {
      report(e);
    }
  });
})();
function gnBuzz(on) {
  window.GN_BUZZ = on;
  try {
    localStorage.setItem('gn-buzz', on ? '1' : '0');
  } catch (e) {
    report(e);
  }
}
/* one impact recipe for every game: haptic + sound now, flash at +20ms, shake (or just the flash with Reduce Motion) */
function gnImpact(kind, el) {
  kind = kind || 'light';
  const host = el || document.querySelector('#view .cpstage') || document.getElementById('view');
  try {
    navigator.vibrate(kind === 'heavy' ? 40 : kind === 'win' ? [20, 40, 60] : 24);
  } catch (e) {
    report(e);
  }
  if (!host) return;
  setTimeout(() => {
    const f = document.createElement('i');
    f.className = 'gnflash' + (kind === 'win' ? ' gold' : '');
    let r = host.getBoundingClientRect();
    if (r.width > innerWidth * 0.8) r = { left: 0, top: 0, width: innerWidth, height: innerHeight };
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 260);
  }, 20);
  if (!GN_RM && kind !== 'soft') {
    host.classList.remove('gnshake', 'gnshake2');
    void host.offsetWidth;
    host.classList.add(kind === 'heavy' || kind === 'win' ? 'gnshake2' : 'gnshake');
    setTimeout(() => host.classList.remove('gnshake', 'gnshake2'), 260);
  }
}
/* confetti burst over the whole screen (skipped with Reduce Motion) */
function gnConfetti(n) {
  if (GN_RM) return;
  n = n || 90;
  const cv = document.createElement('canvas');
  cv.className = 'gnconf';
  const W = innerWidth,
    H = innerHeight,
    d = Math.min(2, devicePixelRatio || 1);
  cv.width = W * d;
  cv.height = H * d;
  document.body.appendChild(cv);
  const c = cv.getContext('2d');
  c.scale(d, d);
  const cols = ['#FF2D87', '#1F6BFF', '#FFD60A', '#2BB673', '#FF9F1C', '#9B5CFF'],
    P = Array.from({ length: n }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 60,
      y: H * 0.38,
      vx: (Math.random() - 0.5) * 620,
      vy: -260 - Math.random() * 520,
      r: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 14,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      c: cols[Math.floor(Math.random() * cols.length)],
    }));
  let t0 = performance.now(),
    last = t0;
  const tick = t => {
    const dt = Math.min(0.04, (t - last) / 1000);
    last = t;
    c.clearRect(0, 0, W, H);
    for (const p of P) {
      p.vy += 900 * dt;
      p.vx *= 0.99;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.fillStyle = p.c;
      c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      c.restore();
    }
    if (t - t0 < 2600) requestAnimationFrame(tick);
    else cv.remove();
  };
  requestAnimationFrame(tick);
}
/*
 * shared little sounds, made on the fly (no files):
 * gnFx('tick'|'tok'|'clack'|'boing'|'whoosh'|'splash'|'thup'|'thwip'|'clank'|'swish'|'thunk'|'plip'|'crunch'|'pop'|'ratchet'|'note',
 * opt)
 */
function gnSparkle(el, n) {
  if (GN_RM || !el) return;
  const r = el.getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  for (let i = 0; i < (n || 10); i++) {
    const s = document.createElement('i');
    s.className = 'gnspk';
    const a = Math.random() * 6.283,
      d = 18 + Math.random() * 26;
    s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--c:${['#FFD60A', '#FF7AC3', '#7FE3FF', '#fff'][i % 4]}`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }
}
function gnFx(k, o) {
  window.__gnSndT = performance.now();
  if (GN_SND.muted) return;
  try {
    const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)());
    if (A.state === 'suspended') A.resume();
    const t = A.currentTime;
    o = o || {};
    const out = A.createGain();
    out.gain.value = o.vol != null ? o.vol : 1;
    out.connect(A.destination);
    const tone = (f, f2, d, type, vol, at) => {
      at = at || 0;
      const os = A.createOscillator(),
        g = A.createGain();
      os.type = type || 'sine';
      os.frequency.setValueAtTime(f, t + at);
      if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + at + d);
      g.gain.setValueAtTime(vol || 0.1, t + at);
      g.gain.exponentialRampToValueAtTime(0.0008, t + at + d);
      os.connect(g).connect(out);
      os.start(t + at);
      os.stop(t + at + d + 0.02);
    };
    const noise = (d, f, q, vol, at, type) => {
      at = at || 0;
      const n = Math.floor(A.sampleRate * d),
        b =
          (A.__nzc || (A.__nzc = {}))[n] ||
          (A.__nzc[n] = (() => {
            const b = A.createBuffer(1, n, A.sampleRate),
              ch = b.getChannelData(0);
            for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
            return b;
          })());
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
    const p = o.pitch || 1;
    switch (k) {
      case 'tick':
        tone(2100 * p, 1400 * p, 0.035, 'square', 0.035);
        break;
      case 'tok':
        tone(520 * p, 380 * p, 0.07, 'triangle', 0.12);
        noise(0.03, 1800, 2, 0.06);
        break;
      case 'clack':
        noise(0.05, 2600 * p, 3, 0.22);
        tone(900 * p, 600 * p, 0.04, 'triangle', 0.06);
        break;
      case 'boing':
        tone(180, 620, 0.18, 'sine', 0.12);
        tone(620, 240, 0.22, 'sine', 0.08, 0.16);
        break;
      case 'whoosh':
        noise(0.45, 700, 0.6, 0.18, 0, 'bandpass');
        break;
      case 'splash':
        noise(0.35, 1200, 0.5, 0.28);
        noise(0.2, 3200, 1, 0.12, 0.05);
        break;
      case 'thup':
        noise(0.08, 500, 1.2, 0.3);
        tone(140, 80, 0.08, 'sine', 0.12);
        break;
      case 'thwip':
        noise(0.09, 4200, 2, 0.14);
        tone(1200, 2400, 0.06, 'sine', 0.04);
        break;
      case 'clank':
        tone(520, 500, 0.4, 'triangle', 0.08);
        tone(1310, 1290, 0.35, 'sine', 0.05);
        noise(0.05, 3000, 4, 0.15);
        break;
      case 'swish':
        noise(0.28, 5200, 0.7, 0.16);
        break;
      case 'thunk':
        tone(160, 70, 0.12, 'sine', 0.22);
        noise(0.04, 900, 2, 0.15);
        break;
      case 'plip':
        tone(1400, 700, 0.09, 'sine', 0.09);
        break;
      case 'crunch':
        noise(0.16, 2400, 0.8, 0.3);
        noise(0.1, 900, 1, 0.2, 0.04);
        break;
      case 'pop':
        tone(320, 900, 0.07, 'sine', 0.14);
        break;
      case 'ratchet':
        noise(0.025, 3600, 5, 0.18);
        tone(1800, 1500, 0.02, 'square', 0.02);
        break;
      case 'note':
        tone(440 * p, 0, 0.16, 'triangle', 0.09);
        break;
      case 'clunk':
        tone(220, 120, 0.14, 'triangle', 0.18);
        noise(0.06, 700, 1.5, 0.2);
        break;
      case 'beep':
        tone(660 * p, 0, 0.06, 'square', 0.05);
        break;
    }
  } catch (e) {
    report(e);
  }
}
