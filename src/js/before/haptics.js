/* Vibration that also works on iPhones, and the Reduce Motion setting */
window.buzzOn = Saved.get('gn-buzz') !== '0';
const GN_RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
/*
 * The only web haptic on an iPhone is the system tick when an <input type=checkbox switch> toggles
 * (iOS 18+). Path A, script: click hidden switch labels any time. Works on iOS 18 to 26.4; Apple
 * blocked it in iOS 26.5. Path B, real tap: at touchend an invisible label goes under the finger
 * inside the tapped [data-act] element (or a game canvas's parent), so the real click lands on it and
 * still bubbles to the app. A switch dropped into it ticks on every iOS 18+ version, including 26.5+.
 * One tick per tap. LEVELS (use these names everywhere): light = UI and small taps; medium = a move
 * or hit; heavy = big hit, crash, strike; burst = a make or score; win = winning; lose = losing.
 * navigator.vibrate(ms|pattern) and gnImpact are mapped onto the levels. Android plays the levels with navigator.vibrate.
 */
const PhoneBuzz = (() => {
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
    if (!d || !window.buzzOn) return false;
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
    H.tl && H.tl.remove();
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
            if (window.buzzOn) arm();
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
        const h = e.target && e.target.closest && e.target.closest('[data-act]');
        if (h && okHost(h)) setTimeout(() => H.play('light'), 0);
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
    if (!lv || !window.buzzOn) return false;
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
/* navigator.vibrate everywhere in the app goes through the levels. Chrome logs an error for a buzz before the first
   touch, so those are left out */
Object.defineProperty(navigator, 'vibrate', {
  configurable: true,
  writable: true,
  value(pattern) {
    const { userActivation } = navigator;
    if (!window.buzzOn || (userActivation && !userActivation.hasBeenActive)) return false;
    const level = PhoneBuzz.levelOf(pattern);
    return level ? PhoneBuzz.play(level) : false;
  },
});
function gnBuzz(on) {
  window.buzzOn = on;
  Saved.set('gn-buzz', on ? '1' : '0');
}
