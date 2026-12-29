/* Vibration that also works on iPhones, and the Reduce Motion setting */
window.buzzOn = Saved.get('gn-buzz') !== '0';
const LESS_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
/*
 * The only web haptic on an iPhone is the system tick when an <input type=checkbox switch> toggles
 * (iOS 18+). Path A, script: click hidden switch labels any time. Works on iOS 18 to 26.4; Apple
 * blocked it in iOS 26.5. Path B, real tap: at touchend an invisible label goes under the finger
 * inside the tapped [data-act] element (or a game canvas's parent), so the real click lands on it and
 * still bubbles to the app. A switch dropped into it ticks on every iOS 18+ version, including 26.5+.
 * One tick per tap. LEVELS (use these names everywhere): light = UI and small taps; medium = a move
 * or hit; heavy = big hit, crash, strike; burst = a make or score; win = winning; lose = losing.
 * navigator.vibrate(ms|pattern) and hitFeel are mapped onto the levels. Android plays the levels with navigator.vibrate.
 */
window.PhoneBuzz = (() => {
  const lights = { tl: null, armed: 0, want: 0, rmT: 0, busyUntil: 0, busyRank: -1, lastLight: 0, timers: [] };
  const native = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
  const isApple = (() => {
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
  const makeSwitch = () => {
    const element = document.createElement('input');
    element.type = 'checkbox';
    element.setAttribute('switch', '');
    element.tabIndex = -1;
    element.setAttribute('aria-hidden', 'true');
    element.className = 'gnhapsw';
    element.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none';
    return element;
  };
  /* 4 hidden switches for script ticks */
  const switches = [];
  const sw = () => {
    if (switches.length === 4 && switches[0].isConnected) return switches;
    switches.length = 0;
    attempt(() => {
      for (let k = 0; k < 4; k++) {
        const element = document.createElement('label');
        element.className = 'gnhapsl';
        element.setAttribute('aria-hidden', 'true');
        element.style.cssText = hide;
        element.appendChild(makeSwitch());
        document.body.appendChild(element);
        switches.push(element);
      }
    });
    return switches;
  };
  const hit = n => {
    attempt(() => {
      const s = sw();
      for (let k = 0; k < Math.min(n, s.length); k++) s[k].click();
    });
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
    lights.timers.forEach(clearTimeout);
    lights.timers = [];
  };
  /* mixer: a stronger level cuts in, a weaker one is dropped while a stronger one plays; light ticks max one per 60ms */
  lights.play = (lv, skipFirst) => {
    const d = L[lv];
    if (!d || !window.buzzOn) return false;
    const now = performance.now();
    if (now < lights.busyUntil && d.rank <= lights.busyRank && !(d.rank === 0 && lights.busyRank === 0)) return false;
    if (d.rank === 0) {
      if (now - lights.lastLight < 60) return false;
      lights.lastLight = now;
    }
    const last = d.ios[d.ios.length - 1][0],
      dur = native ? (Array.isArray(d.and) ? d.and.reduce((a, b) => a + b, 0) : d.and) : last;
    lights.busyUntil = now + Math.max(60, dur + 20);
    lights.busyRank = d.rank;
    if (native) {
      attempt(() => native(d.and));
      return true;
    }
    if (!isApple) return false;
    stop();
    d.ios.forEach(([t, n], i) => {
      if (i === 0 && skipFirst && n === 1) return;
      if (t === 0) hit(n);
      else lights.timers.push(setTimeout(() => hit(n), t));
    });
    return true;
  };
  /* real-tap path */
  const drop = () => {
    clearTimeout(lights.rmT);
    lights.tl?.remove();
    lights.tl = null;
    lights.armed = 0;
  };
  const place = (host, x, y) => {
    drop();
    attempt(() => {
      const element = document.createElement('label');
      element.className = 'gnhaptap';
      element.setAttribute('aria-hidden', 'true');
      element.style.cssText = `position:fixed;left:${x - 22}px;top:${y - 22}px;width:44px;height:44px;margin:0;padding:0;border:0;opacity:0;background:transparent;z-index:2147483647;display:block;pointer-events:auto;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none`;
      host.appendChild(element);
      const rect = element.getBoundingClientRect();
      if (Math.abs(rect.left - (x - 22)) > 1 || Math.abs(rect.top - (y - 22)) > 1) {
        element.style.left = 2 * (x - 22) - rect.left + 'px';
        element.style.top = 2 * (y - 22) - rect.top + 'px';
      }
      lights.tl = element;
      lights.rmT = setTimeout(drop, 700);
    });
  };
  const okHost = parentElement =>
    parentElement &&
    parentElement instanceof HTMLElement &&
    !/^(CANVAS|IMG|VIDEO|IFRAME|INPUT|TEXTAREA|SELECT|OPTION)$/.test(parentElement.tagName) &&
    !parentElement.closest('a[href],summary,label,form,[contenteditable],[data-nohap]');
  const canvasHostAt = (clientX, clientY) => {
    const el = document.elementFromPoint(clientX, clientY);
    return el && el.tagName === 'CANVAS' && okHost(el.parentElement) ? el.parentElement : null;
  };
  const arm = () => {
    if (!lights.tl) return false;
    if (!lights.armed) {
      attempt(() => {
        lights.tl.appendChild(makeSwitch());
        lights.armed = 1;
      });
    }
    return true;
  };
  const TAP_EVENTS = { click: 1, pointerdown: 1, pointerup: 1, touchstart: 1, touchend: 1, mousedown: 1, mouseup: 1 };
  lights.inTap = () => {
    const events = window.event;
    if (!events || !TAP_EVENTS[events.type]) return false;
    if (events.type === 'click') return !!lights.tl && events.target === lights.tl;
    return events.pointerType === 'touch' || !!events.touches || events.type.indexOf('mouse') === 0;
  };
  /* tick on the current tap if we can (all iOS 18+); returns true if the tap tick is armed */
  lights.tapTick = () => {
    const events = window.event;
    if (lights.tl) return arm();
    if (!events || events.type === 'click') return false;
    if (events.type === 'pointerup' || events.type === 'touchend' || events.type === 'mouseup') {
      const event = events.changedTouches ? events.changedTouches[0] : events,
        h = event && event.clientX != null && canvasHostAt(event.clientX, event.clientY);
      if (h) {
        place(h, event.clientX, event.clientY);
        return arm();
      }
      return false;
    }
    lights.want = 1;
    return true;
  };
  if (isApple && !native) {
    window.addEventListener(
      'touchstart',
      () => {
        lights.want = 0;
        drop();
      },
      { capture: true, passive: true },
    );
    window.addEventListener(
      'touchend',
      event => {
        if (event.touches && event.touches.length) return;
        const changedTouch = event.changedTouches && event.changedTouches[0];
        if (!changedTouch) return;
        const element = document.elementFromPoint(changedTouch.clientX, changedTouch.clientY);
        if (element && element.classList && element.classList.contains('gnhaptap')) return;
        const h = element && element.closest && element.closest('[data-act]');
        if (okHost(h)) {
          place(h, changedTouch.clientX, changedTouch.clientY);
          if (lights.want) arm();
        } else if (lights.want) {
          const c = canvasHostAt(changedTouch.clientX, changedTouch.clientY);
          if (c) {
            place(c, changedTouch.clientX, changedTouch.clientY);
            arm();
          }
        }
        lights.want = 0;
      },
      { capture: true, passive: true },
    );
    for (const k of ['click', 'input', 'change'])
      window.addEventListener(
        k,
        event => {
          const target = event.target;
          if (
            target &&
            target.classList &&
            (target.classList.contains('gnhapsw') || target.classList.contains('gnhapsl'))
          )
            event.stopImmediatePropagation();
          if (k === 'click' && lights.tl && target !== lights.tl && !/gnhap/.test((target && target.className) || ''))
            drop();
          /* every button tap in the app gets a light tick, like a controller's click */
          if (k === 'click' && target === lights.tl) {
            if (window.buzzOn) arm();
            lights.lastLight = performance.now();
            setTimeout(drop, 0);
          }
        },
        true,
      );
  } else if (native) {
    /* Android: light tick on every button tap too */
    window.addEventListener(
      'click',
      event => {
        const h = event.target && event.target.closest && event.target.closest('[data-act]');
        if (h && okHost(h)) setTimeout(() => lights.play('light'), 0);
      },
      true,
    );
  }
  /* level for an old-style vibrate value */
  lights.levelOf = pattern => {
    const arr = Array.isArray(pattern),
      on = arr ? pattern.filter((x, i) => i % 2 === 0) : [+pattern || 0],
      mx = Math.max(0, ...on),
      sum = arr ? pattern.reduce((a, b) => a + (+b || 0), 0) : mx;
    if (mx <= 0) return null;
    if (arr && pattern.length >= 3) return sum >= 160 ? 'win' : sum >= 120 ? 'heavy' : mx >= 20 ? 'burst' : 'medium';
    if (arr) return 'medium';
    return mx >= 40 ? 'heavy' : mx >= 12 ? 'medium' : 'light';
  };
  /* play a level, using the real-tap tick when inside a tap (so iOS 26.5+ still feels taps) */
  lights.fire = lv => {
    if (!lv || !window.buzzOn) return false;
    if (isApple && !native && lights.inTap()) {
      const ok = lights.tapTick();
      return lights.play(lv, ok) || ok;
    }
    return lights.play(lv);
  };
  return {
    iOS: isApple,
    play: lv => {
      lights.lastAt = performance.now();
      return lights.fire(lv);
    },
    lastAt: 0,
    levelOf: lights.levelOf,
    tap() {
      return lights.fire('light');
    },
    inTap: () => lights.inTap(),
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
function setBuzz(on) {
  window.buzzOn = on;
  Saved.set('gn-buzz', on ? '1' : '0');
}
