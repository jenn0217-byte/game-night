/* Made by tools/one-phone-screens.js from public/games/timekit.js. Do not edit here. */
/*
 * Timing kit for the TV timing sports (Home Run Derby, Tennis, Boxing). Builds on swingkit.js
 * (window.SwingKit) motion samples. A timing game needs WHEN the swing happened, not just how hard:
 * TimingKit.watch spots a swing while it's your ball (no button needed, just swing like a bat or racket),
 * finds the moment of peak arm speed (that's when the bat meets the ball) and turns it into
 * server-clock time (L.now), so phone lag and network lag don't change the result. Tap fallback for
 * phones with no motion. TimingKit.punch spots a punch (a sharp shove of the phone) for boxing. Also: extra
 * moves (bat, forehand, backhand, serve, jab, hook, uppercut, guard, hit, down, dodge) for the 3D
 * characters.
 */
(function () {
  if (window.TimingKit) return;
  const K = window.SwingKit;
  if (!K) return;
  const clamp = K.clamp,
    now = () => performance.now();
  // serve the samples: SwingKit keeps ~600 rotation samples ({t, a, b, g, gx, gy, gz}); we also keep linear acceleration for punches
  const AC = [];
  let acOn = false;
  function acListen() {
    if (acOn) return;
    acOn = true;
    addEventListener('devicemotion', e => {
      const a = e.acceleration,
        G = e.accelerationIncludingGravity || {};
      AC.push({ t: now(), x: a && a.x, y: a && a.y, z: a && a.z, gx: G.x, gy: G.y, gz: G.z });
      if (AC.length > 400) AC.splice(0, 100);
    });
  }
  const spd = x => Math.hypot(x.a, x.b, x.g);
  /*
   * better shared clock. lib.js sets L.off from one ping every 10 s (half the round trip is guessed,
   * so one slow trip through the Funnel can shift the clock by 100+ ms). Here we listen to the same
   * pongs, keep the last ~24 with their round trips, and use the 3 fastest (NTP style): those were
   * the least delayed, so their halves are the most honest. One that took much longer than the fastest is left out.
   */
  const CK = { s: [] };
  function listenToClock() {
    const ws = L.ws;
    if (!ws || ws.keepsTime) return;
    ws.keepsTime = 1;
    ws.addEventListener('message', e => {
      if (typeof e.data !== 'string' || e.data.indexOf('pong') < 0) return;
      let m;
      try {
        m = JSON.parse(e.data);
      } catch (_) {
        return;
      }
      if (m.t !== 'pong' || !m.c || !m.now) return;
      const t = Date.now(),
        rtt = t - m.c;
      if (rtt < 0 || rtt > 3000) return;
      CK.s.push({ at: t, rtt, off: m.now + rtt / 2 - t });
      if (CK.s.length > 24) CK.s.shift();
    });
    setTimeout(() => sync(8), 200); // a good clock from the first ball on, not after half a minute
  }
  function bestClock() {
    const t = Date.now(),
      r = CK.s
        .filter(x => t - x.at < 180000)
        .sort((a, b) => a.rtt - b.rtt)
        .filter((x, i, l) => i < 3 && x.rtt <= l[0].rtt * 1.3 + 15);
    if (!r.length) return null;
    return { off: r.reduce((a, x) => a + x.off, 0) / r.length, rtt: r[0].rtt, n: CK.s.length };
  }
  (function () {
    if (L.timeKeepingOff) return;
    L.timeKeepingOff = 1;
    let raw = L.off || 0;
    attempt(() =>
      Object.defineProperty(L, 'off', {
        configurable: true,
        get() {
          const b = bestClock();
          return b && b.n >= 3 ? b.off : raw;
        },
        set(v) {
          raw = v;
          attempt(() => listenToClock());
        },
      }),
    );
    listenToClock();
  })();
  /* a burst of pings (n, spaced 90 ms) so the clock is good before a timing game starts. Safe to call often. */
  function sync(n) {
    try {
      listenToClock();
      const ws = L.ws;
      if (!ws || ws.readyState !== 1) return;
      for (let i = 0; i < (n || 6); i++)
        setTimeout(() => {
          if (L.ws === ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'ping', c: Date.now() }));
        }, i * 90);
    } catch (error) {
      report(error);
    }
  }
  /*
   * watch for swings. o: { can -> bool, onSwing({t: perf ms of peak, at: server ms, pow 0..1, raw
   * deg/s, how:'swing'}), lo, hi, thr }
   */
  /*
   * o.early (deg/s, ): fire as soon as the arm speed passes this on the way UP, instead of waiting
   * for the swing to end. Real bat swings go from ~500 deg/s to their peak in 50-130 ms (about 80),
   * and the peak is where the bat meets the ball, so the contact time is the crossing + o.lead
   * (default 75 ms). The message leaves ~0.2 s sooner than before, so the TV shows the bat and the
   * hit right away. o.onPower(pow) follows once the peak is known. Gentle swings that never reach
   * o.early still fire at their peak as before.
   */
  function watch(o) {
    const lo = o.lo || 260,
      hi = o.hi || 1100,
      thr = o.thr || 300,
      early = o.early || 0,
      lead = o.lead == null ? 75 : o.lead;
    let last = now(),
      sw = null,
      held = null,
      cool = 0,
      iv;
    // o.load: { before (ms), under (deg/s) }: bringing the bat back while the ball is still far away is not a swing
    const loading = s => !!o.load && s.pk < o.load.under && o.wait() > o.load.before;
    const tick = () => {
      if (!K.MO.ok) return;
      const S = K.MO.s,
        t = now();
      if (held && t >= held.until && !sw) {
        fire(held.sw);
        cool = held.sw.tp + 650;
        held = null;
      }
      if (!o.can || !o.can()) {
        held = null;
        if (!(sw && sw.fired)) {
          sw = null;
          last = t;
          return;
        }
      } // a fired swing still gets its power read
      const fresh = S.filter(x => x.t > last);
      if (fresh.length) last = fresh[fresh.length - 1].t;
      for (const x of fresh) {
        const v = spd(x);
        if (!sw) {
          if (v > thr && x.t > cool) sw = { t0: x.t, pk: v, tp: x.t };
        } else {
          if (v > sw.pk) {
            sw.pk = v;
            sw.tp = x.t;
          }
          if (early && !sw.fired && v >= early && !loading(sw)) {
            sw.fired = true;
            sw.tf = x.t;
            held = null;
            fireAt(sw, x.t + lead, o.pow0 || 0.75);
          }
          if (v < sw.pk * 0.55 || x.t - sw.t0 > 420) {
            if (sw.fired) {
              try {
                o.onPower?.(pw(sw.pk), sw);
              } catch (e) {
                console.error(e);
              }
              dbg(sw);
            } else if (loading(sw)) {
              sw = null;
              continue;
            } else {
              const wait = (o.wait && o.wait()) || 0; // ms until the ball is there
              if (held && sw.pk < held.sw.pk) {
                sw = null;
                continue;
              }
              if (wait > 0) {
                held = { sw, until: t + wait };
                sw = null;
                continue;
              }
              held = null;
              fire(sw);
            }
            sw = null;
            cool = x.t + 650;
          }
        }
      }
    };
    const pw = pk => Math.round(clamp((pk - lo) / (hi - lo), 0, 1) * 100) / 100;
    const fireAt = (s, tc, p0) => {
      const at = L.now() - (now() - tc);
      try {
        o.onSwing({
          t: tc,
          at: Math.round(at),
          pow: Math.round(clamp(p0, 0.3, 1) * 100) / 100,
          raw: Math.round(s.pk),
          how: 'swing',
          early: 1,
        });
      } catch (e) {
        console.error(e);
      }
    };
    const dbg = s => {
      attempt(() => {
        const b = bestClock();
        L.g('dbg', {
          r: {
            pk: Math.round(s.pk),
            pow: pw(s.pk),
            tf: s.tf != null ? Math.round(s.tf - s.t0) : null,
            tp: Math.round(s.tp - s.t0),
            rtt: b && b.rtt,
          },
          s: K.MO.s
            .filter(x => x.t > s.t0 - 300)
            .slice(-60)
            .map(x => [Math.round(x.t - s.t0), Math.round(x.a), Math.round(x.b), Math.round(x.g)]),
          ua: navigator.userAgent.slice(0, 80),
        });
      });
    };
    const fire = s => {
      const at = L.now() - (now() - s.tp),
        pow = clamp((s.pk - lo) / (hi - lo), 0, 1);
      try {
        o.onSwing({
          t: s.tp,
          at: Math.round(at),
          pow: Math.round(pow * 100) / 100,
          raw: Math.round(s.pk),
          how: 'swing',
        });
      } catch (e) {
        console.error(e);
      }
      dbg(s);
    };
    // read each motion sample the moment it lands (the 25 ms timer alone added up to 25 ms of lag)
    const onMo = () => {
      attempt(() => tick());
    };
    if (early) addEventListener('devicemotion', onMo);
    iv = setInterval(tick, 25);
    return {
      stop() {
        clearInterval(iv);
        removeEventListener('devicemotion', onMo);
      },
    };
  }
  /* a big tap pad: tap = swing now. With swipe: up -> 'top', down -> 'lob'. The time is when the finger went down. */
  function tapPad(el, o) {
    let d = null;
    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (o.can && !o.can()) return;
      if (K.needPerm() && !K.MO.ok && !K.MO.asked) K.askMotion();
      d = { id: e.pointerId, y: e.clientY, t: now(), at: L.now() };
      el.classList.add('dn');
      L.buzz?.(12);
      if (!o.swipe) {
        const x = d;
        d = null;
        setTimeout(() => el.classList.remove('dn'), 140);
        o.onSwing({ t: x.t, at: Math.round(x.at), pow: 0.7, how: 'tap' });
      }
    });
    const up = e => {
      if (!d || e.pointerId !== d.id) return;
      const x = d;
      d = null;
      el.classList.remove('dn');
      const dy = x.y - e.clientY;
      o.onSwing({
        t: x.t,
        at: Math.round(x.at),
        pow: dy > 50 ? 0.9 : 0.7,
        how: dy > 50 ? 'top' : dy < -50 ? 'lob' : 'tap',
      });
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', e => {
      d = null;
      el.classList.remove('dn');
    });
  }
  /*
   * punches: a sharp shove (linear acceleration spike). Type from the turn of the wrist: big roll/yaw
   * = hook, big pitch up = uppercut.
   */
  /*
   * One punch is one punch, however the arm comes home. A punch is a burst out, a stop, a pull back and
   * another stop, and each of those is as hard as the next, so the bursts alone counted most punches twice.
   * Here the speed of the fist is kept as well: pulling back never counts, the next push out does.
   * o.shake: count every burst (shake the phone to get up).
   */
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    unit = v => {
      const n = Math.hypot(...v);
      return n > 1e-6 ? v.map(x => x / n) : null;
    };
  const PUNCH_LOOK = 90, // ms of a punch seen before its kind is decided
    PUNCH_LONGEST = 1800, // ms
    PUNCH_TURN = 330; // deg/s
  function punchKind(t0) {
    // turning level = hook, turning up or pushing up = uppercut. Rolling the fist over is part of any punch.
    const near = AC.filter(x => x.t > t0 - 40),
      ready = AC.filter(x => x.t > t0 - 160 && x.t < t0 - 10 && x.gx != null && x.x != null),
      // which way is up: the pull with the hand's own push taken out, so it also holds right after another punch
      pull = ready.reduce((a, x) => [a[0] + x.gx - x.x, a[1] + x.gy - x.y, a[2] + x.gz - x.z], [0, 0, 0]),
      turn = K.MO.s.filter(x => x.t > t0 - 160),
      sign = window.PhoneMotion && PhoneMotion.ios ? -1 : 1,
      up = unit(pull.map(v => v * sign)),
      push = near.reduce((a, x) => (Math.hypot(x.x, x.y, x.z) > Math.hypot(...a) ? [x.x, x.y, x.z] : a), [0, 0, 0]),
      out = unit(push.map(v => v * sign));
    const most = f => turn.reduce((a, y) => Math.max(a, Math.abs(f([y.b, y.g, y.a]))), 0);
    if (!up || !out) return 'jab';
    if (dot(out, up) > 0.75) return 'upper';
    const level = unit(cross(up, out)),
      round = most(w => dot(w, up)),
      lift = level ? most(w => dot(w, level)) : 0;
    if (lift > PUNCH_TURN && lift > round) return 'upper';
    return round > PUNCH_TURN ? 'hook' : 'jab';
  }
  /*
   * punches: a sharp shove (linear acceleration spike). Type from the turn of the wrist: big roll/yaw
   * = hook, big pitch up = uppercut.
   */
  function punchWatch(o) {
    acListen();
    const thr = o.thr || 13;
    let last = now(),
      cool = 0,
      prev = 0,
      v = [0, 0, 0], // speed of the fist, in the phone's own directions
      calm = 0, // since when the phone is still
      hit = null; // the punch under way: { t, dir (which way it went), top (its best speed), sent, home }
    const call = x => {
      try {
        o.onPunch(x);
      } catch (e) {
        console.error(e);
      }
    };
    const burst = (x, m) => {
      if (m <= thr || x.t <= cool) return;
      cool = x.t + 330;
      call({ type: 'jab', m: Math.round(m), how: 'swing' });
    };
    const step = x => {
      const a = [x.x, x.y, x.z],
        m = Math.hypot(...a),
        dt = clamp((x.t - prev) / 1000, 0, 0.05),
        y = K.MO.s.findLast ? K.MO.s.findLast(q => q.t <= x.t + 4) : null,
        w = y ? [y.b, y.g, y.a].map(d => (d * Math.PI) / 180) : [0, 0, 0],
        spin = u => {
          const c = cross(w, u);
          return u.map((k, i) => k - c[i] * dt);
        };
      if (hit && x.t - prev > 60) hit.rough = true; // the phone skipped a beat: its speed is a guess until the arm rests
      prev = x.t;
      v = spin(v).map((k, i) => k + a[i] * dt);
      if (hit && hit.dir) hit.dir = spin(hit.dir);
      if (m > 3) calm = 0;
      else if (!calm) calm = x.t;
      if (calm && x.t - calm > 90) v = [0, 0, 0];
      if (hit) {
        const n = Math.hypot(...v);
        if (x.t - hit.t < 260 && n > hit.top) {
          hit.top = n;
          hit.dir = unit(v);
        }
        if (!hit.sent && x.t - hit.t >= PUNCH_LOOK) {
          hit.sent = true;
          call({ type: punchKind(hit.t), m: Math.round(hit.m), how: 'swing' });
        }
        const along = hit.dir ? dot(v, hit.dir) : 0;
        if (along < -0.25 * hit.top) hit.home = true;
        // a slow puncher is still on the way back after a second: only a fist that came home ends the punch
        if (x.t - hit.t > PUNCH_LONGEST || (hit.home && calm && x.t - calm > 60)) hit = null;
        else if (!(hit.home && along > 0.2 * hit.top && m > thr && x.t - hit.t > (hit.rough ? 700 : 300))) return;
        else hit = null;
      }
      if (m > thr) hit = { t: x.t, m, top: 0, dir: null };
    };
    const iv = setInterval(() => {
      const t = now(),
        fresh = AC.filter(x => x.t > last);
      last = t;
      if (!o.can || !o.can()) {
        hit = null;
        v = [0, 0, 0];
        return;
      }

      for (const x of fresh) {
        const m =
          x.x != null ? Math.hypot(x.x, x.y, x.z) : x.gx != null ? Math.abs(Math.hypot(x.gx, x.gy, x.gz) - 9.81) : 0;
        if (o.shake || x.x == null) burst(x, m);
        else step(x);
      }
    }, 30);
    return {
      stop() {
        clearInterval(iv);
      },
    };
  }
  /* a hard sideways tilt of the phone = a dodge (lean) */
  function leanWatch(o) {
    let last = now(),
      cool = 0;
    const iv = setInterval(() => {
      const t = now();
      if (!K.MO.ok || !o.can || !o.can()) {
        last = t;
        return;
      }
      const fresh = K.MO.s.filter(x => x.t > last);
      last = t;
      for (const x of fresh) {
        if (x.t < cool) continue;
        const g = x.g;
        if (Math.abs(g) > (o.thr || 260) && Math.abs(g) > Math.abs(x.b) * 1.4 && Math.abs(g) > Math.abs(x.a) * 1.2) {
          cool = x.t + 700;
          o.onLean(g > 0 ? 'R' : 'L');
        }
      }
    }, 30);
    return {
      stop() {
        clearInterval(iv);
      },
    };
  }

  /* extra moves for the 3D characters (only used when GamePlayers3d has loaded a body) */
  const lk = (keys, t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++)
      if (t <= keys[i][0]) {
        const [t0, v0] = keys[i - 1],
          [t1, v1] = keys[i],
          k = (t - t0) / (t1 - t0),
          e = k * k * (3 - 2 * k);
        return v0 + (v1 - v0) * e;
      }
    return keys[keys.length - 1][1];
  };
  const AD = 68; // arms down from the stand-in's A pose
  const MOVES = {
    batready: {
      loop: true,
      f(t, o) {
        const b = Math.sin(t * 2.4) * 3;
        o.push(
          ['uparm_R', 'z', AD - 50],
          ['uparm_R', 'x', -60],
          ['farm_R', 'x', -95],
          ['uparm_L', 'z', -AD + 40],
          ['uparm_L', 'x', -70],
          ['farm_L', 'x', -80],
          ['spine1', 'y', 20 + b],
          ['thigh_L', 'x', -10],
          ['shin_L', 'x', 12],
          ['shin_R', 'x', 14],
          ['head', 'y', -30],
        );
      },
    },
    bat: {
      len: 0.9,
      at: 0.22,
      f(t, o) {
        const tw = lk(
            [
              [0, 20],
              [0.22, -50],
              [0.5, -85],
              [0.9, -80],
            ],
            t,
          ),
          a = lk(
            [
              [0, -60],
              [0.22, -10],
              [0.5, 10],
              [0.9, 0],
            ],
            t,
          );
        o.push(
          ['spine1', 'y', tw],
          ['uparm_R', 'z', AD - 50],
          ['uparm_R', 'x', a],
          ['farm_R', 'x', -70],
          ['uparm_L', 'z', -AD + 40],
          ['uparm_L', 'x', a - 10],
          ['farm_L', 'x', -60],
          ['thigh_L', 'x', -18],
          ['shin_L', 'x', 10],
          ['head', 'y', -30],
        );
      },
    },
    racket: {
      loop: true,
      f(t, o) {
        const b = Math.sin(t * 3) * 4;
        o.push(
          ['uparm_R', 'z', AD - 30],
          ['uparm_R', 'x', -30],
          ['farm_R', 'x', -60],
          ['uparm_L', 'z', -AD + 20],
          ['thigh_L', 'x', -20 + b],
          ['thigh_R', 'x', -20 - b],
          ['shin_L', 'x', 30],
          ['shin_R', 'x', 30],
          ['spine1', 'x', 12],
        );
        return { y: -0.05 };
      },
    },
    forehand: {
      len: 0.7,
      at: 0.25,
      f(t, o) {
        const tw = lk(
          [
            [0, 45],
            [0.25, -20],
            [0.7, -60],
          ],
          t,
        );
        o.push(
          ['spine1', 'y', tw],
          [
            'uparm_R',
            'z',
            lk(
              [
                [0, 30],
                [0.25, 10],
                [0.7, -40],
              ],
              t,
            ),
          ],
          [
            'uparm_R',
            'x',
            lk(
              [
                [0, 20],
                [0.25, -40],
                [0.7, -110],
              ],
              t,
            ),
          ],
          ['farm_R', 'x', -30],
          ['thigh_L', 'x', -25],
          ['shin_L', 'x', 20],
        );
      },
    },
    backhand: {
      len: 0.7,
      at: 0.25,
      f(t, o) {
        const tw = lk(
          [
            [0, -50],
            [0.25, 15],
            [0.7, 55],
          ],
          t,
        );
        o.push(
          ['spine1', 'y', tw],
          ['uparm_R', 'z', AD - 10],
          [
            'uparm_R',
            'x',
            lk(
              [
                [0, -60],
                [0.25, -40],
                [0.7, -100],
              ],
              t,
            ),
          ],
          ['farm_R', 'x', -20],
          ['uparm_L', 'z', -AD + 30],
          ['uparm_L', 'x', -40],
          ['thigh_R', 'x', -25],
          ['shin_R', 'x', 20],
        );
      },
    },
    serve: {
      len: 1.2,
      at: 0.65,
      f(t, o) {
        const up = lk(
            [
              [0, 0],
              [0.4, 1],
              [0.65, 1],
              [1.2, 0.2],
            ],
            t,
          ),
          sw = lk(
            [
              [0, 0],
              [0.45, -150],
              [0.65, -170],
              [0.8, -40],
              [1.2, -20],
            ],
            t,
          );
        o.push(
          [
            'uparm_L',
            'z',
            -AD +
              160 *
                lk(
                  [
                    [0, 0],
                    [0.35, 1],
                    [0.6, 0.3],
                    [1.2, 0],
                  ],
                  t,
                ),
          ],
          ['uparm_R', 'z', AD - 70 * up],
          ['uparm_R', 'x', sw],
          ['farm_R', 'x', -40 * up],
          [
            'spine1',
            'x',
            -15 * up +
              25 *
                lk(
                  [
                    [0, 0],
                    [0.65, 0],
                    [0.9, 1],
                    [1.2, 0.5],
                  ],
                  t,
                ),
          ],
        );
      },
    },
    guard: {
      loop: true,
      f(t, o) {
        const b = Math.sin(t * 6) * 3;
        o.push(
          ['uparm_L', 'z', -AD + 45],
          ['uparm_R', 'z', AD - 45],
          ['uparm_L', 'x', -75],
          ['uparm_R', 'x', -75],
          ['farm_L', 'x', -120],
          ['farm_R', 'x', -120],
          ['farm_L', 'y', 25],
          ['farm_R', 'y', -25],
          ['spine1', 'x', 10 + b],
          ['head', 'x', 12],
        );
      },
    },
    fight: {
      loop: true,
      f(t, o) {
        const b = Math.sin(t * 7) * 4;
        o.push(
          ['uparm_L', 'z', -AD + 30],
          ['uparm_R', 'z', AD - 30],
          ['uparm_L', 'x', -55 + b],
          ['uparm_R', 'x', -55 - b],
          ['farm_L', 'x', -110],
          ['farm_R', 'x', -110],
          ['thigh_L', 'x', -15],
          ['shin_L', 'x', 18],
          ['shin_R', 'x', 10],
          ['spine1', 'x', 8],
        );
        return { y: Math.abs(Math.sin(t * 7)) * 0.025 };
      },
    },
    jab_L: {
      len: 0.38,
      at: 0.2,
      f(t, o) {
        const p = lk(
          [
            [0, 0],
            [0.2, 1],
            [0.38, 0],
          ],
          t,
        );
        o.push(
          ['uparm_L', 'z', -AD + 30],
          ['uparm_L', 'x', -55 - 35 * p],
          ['farm_L', 'x', -110 + 105 * p],
          ['uparm_R', 'z', AD - 30],
          ['uparm_R', 'x', -60],
          ['farm_R', 'x', -115],
          ['spine1', 'y', -18 * p],
        );
      },
    },
    jab_R: {
      len: 0.38,
      at: 0.2,
      f(t, o) {
        const p = lk(
          [
            [0, 0],
            [0.2, 1],
            [0.38, 0],
          ],
          t,
        );
        o.push(
          ['uparm_R', 'z', AD - 30],
          ['uparm_R', 'x', -55 - 35 * p],
          ['farm_R', 'x', -110 + 105 * p],
          ['uparm_L', 'z', -AD + 30],
          ['uparm_L', 'x', -60],
          ['farm_L', 'x', -115],
          ['spine1', 'y', 18 * p],
        );
      },
    },
    hook_L: {
      len: 0.6,
      at: 0.36,
      f(t, o) {
        const w = lk(
          [
            [0, 0],
            [0.2, -1],
            [0.36, 1],
            [0.6, 0],
          ],
          t,
        );
        o.push(
          ['uparm_L', 'z', -AD + 80],
          ['uparm_L', 'x', -40],
          ['farm_L', 'x', -90],
          ['farm_L', 'y', 40],
          ['spine1', 'y', -35 * w],
          ['uparm_R', 'z', AD - 30],
          ['uparm_R', 'x', -60],
          ['farm_R', 'x', -115],
        );
      },
    },
    hook_R: {
      len: 0.6,
      at: 0.36,
      f(t, o) {
        const w = lk(
          [
            [0, 0],
            [0.2, -1],
            [0.36, 1],
            [0.6, 0],
          ],
          t,
        );
        o.push(
          ['uparm_R', 'z', AD - 80],
          ['uparm_R', 'x', -40],
          ['farm_R', 'x', -90],
          ['farm_R', 'y', -40],
          ['spine1', 'y', 35 * w],
          ['uparm_L', 'z', -AD + 30],
          ['uparm_L', 'x', -60],
          ['farm_L', 'x', -115],
        );
      },
    },
    upper_L: {
      len: 0.65,
      at: 0.42,
      f(t, o) {
        const p = lk(
          [
            [0, 0],
            [0.25, -0.6],
            [0.42, 1],
            [0.65, 0],
          ],
          t,
        );
        o.push(
          ['uparm_L', 'z', -AD + 20],
          ['uparm_L', 'x', -30 - 80 * Math.max(0, p)],
          ['farm_L', 'x', -120],
          ['thigh_L', 'x', -20 * Math.max(0, -p)],
          ['shin_L', 'x', 30 * Math.max(0, -p)],
          ['spine1', 'x', 15 * -p],
        );
        return { y: 0.05 * p };
      },
    },
    upper_R: {
      len: 0.65,
      at: 0.42,
      f(t, o) {
        const p = lk(
          [
            [0, 0],
            [0.25, -0.6],
            [0.42, 1],
            [0.65, 0],
          ],
          t,
        );
        o.push(
          ['uparm_R', 'z', AD - 20],
          ['uparm_R', 'x', -30 - 80 * Math.max(0, p)],
          ['farm_R', 'x', -120],
          ['thigh_R', 'x', -20 * Math.max(0, -p)],
          ['shin_R', 'x', 30 * Math.max(0, -p)],
          ['spine1', 'x', 15 * -p],
        );
        return { y: 0.05 * p };
      },
    },
    hit: {
      len: 0.45,
      f(t, o) {
        const k = lk(
          [
            [0, 0],
            [0.08, 1],
            [0.45, 0],
          ],
          t,
        );
        o.push(
          ['spine2', 'x', -18 * k],
          ['neck', 'x', -15 * k],
          ['head', 'x', -20 * k],
          ['uparm_L', 'z', -AD + 30],
          ['uparm_R', 'z', AD - 30],
          ['uparm_L', 'x', -40],
          ['uparm_R', 'x', -40],
          ['farm_L', 'x', -100],
          ['farm_R', 'x', -100],
        );
        return { z: -0.08 * k };
      },
    },
    down: {
      loop: true,
      f(t, o) {
        o.push(
          ['thigh_L', 'x', -80],
          ['thigh_R', 'x', -70],
          ['shin_L', 'x', 60],
          ['shin_R', 'x', 40],
          ['spine1', 'x', -20],
          ['uparm_L', 'z', -AD - 10],
          ['uparm_R', 'z', AD + 10],
          ['head', 'x', -10 + 3 * Math.sin(t * 2)],
        );
        return { y: -0.62 };
      },
    },
    dodge_L: {
      len: 0.48,
      f(t, o) {
        const k = lk(
          [
            [0, 0],
            [0.12, 1],
            [0.36, 1],
            [0.48, 0],
          ],
          t,
        );
        o.push(
          ['spine1', 'z', 22 * k],
          ['spine2', 'z', 12 * k],
          ['uparm_L', 'z', -AD + 40],
          ['uparm_R', 'z', AD - 40],
          ['uparm_L', 'x', -70],
          ['uparm_R', 'x', -70],
          ['farm_L', 'x', -120],
          ['farm_R', 'x', -120],
        );
        return { y: -0.06 * k };
      },
    },
    dodge_R: {
      len: 0.48,
      f(t, o) {
        const k = lk(
          [
            [0, 0],
            [0.12, 1],
            [0.36, 1],
            [0.48, 0],
          ],
          t,
        );
        o.push(
          ['spine1', 'z', -22 * k],
          ['spine2', 'z', -12 * k],
          ['uparm_L', 'z', -AD + 40],
          ['uparm_R', 'z', AD - 40],
          ['uparm_L', 'x', -70],
          ['uparm_R', 'x', -70],
          ['farm_L', 'x', -120],
          ['farm_R', 'x', -120],
        );
        return { y: -0.06 * k };
      },
    },
  };
  MOVES.dodge_B = MOVES.dodge_L;
  let added = false;
  function addMoves() {
    if (added || !window.GamePlayers3d || !GamePlayers3d.on) return;
    const p = GamePlayers3d.load();
    if (p && p.then)
      p.then(g => {
        if (g && g.ANIMS && !added) {
          added = true;
          for (const k in MOVES) if (!g.ANIMS[k]) g.ANIMS[k] = MOVES[k];
        }
      });
  }
  addMoves();
  document.addEventListener('DOMContentLoaded', addMoves);
  /* figure helper for these games: 3D body when there is one, else the 2D picture as a sprite (via SwingKit.figs) */
  const act3 = (W, s, name, o) => {
    try {
      return !!(window.GamePlayers3d && GamePlayers3d.ready && GamePlayers3d.act(W, s, name, o));
    } catch (_) {
      return false;
    }
  };
  window.TimingKit = { watch, tapPad, punchWatch, leanWatch, act3, MOVES, sync, clock: bestClock };
})();
