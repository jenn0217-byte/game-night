/* Made by tools/one-phone-screens.js from public/ui/phone-wheel.js. Do not edit here. */
/*
 * The phone as a steering wheel: the only reader for Kart Dash, on the big screen's phones and on one phone.
 *
 * Gravity says which way is up inside the phone, so the wheel angle is how far the phone is turned in your hands.
 * Leaning it toward or away from you does not steer. Straight ahead is level, plus the small lean you hold still
 * during the countdown. Some people turn a wheel gently and some turn it far, so the angle of the sharpest turn
 * follows the person's own turns. Call follow() while the countdown runs, value() every picture (-1 left to 1 right).
 */
(function () {
  const DEG = 180 / Math.PI;
  const DEAD_ZONE = 2; // degrees around straight ahead that do nothing
  const LEAST_REACH = 21; // degrees for the sharpest turn, for a person who turns the phone gently
  const MOST_REACH = 31; // and for one who turns it far
  const EASY_LEAN = 12; // a crooked grip up to here counts as straight ahead at once
  const MOST_LEAN = 20; // and up to here when it is held for a while; past it less and less, at twice this nothing
  const STILL = 25; // degrees a second: slower than this is holding, faster is steering
  const QUIET = 1500; // ms without a reading before the sensor counts as gone

  // where "up" points in the phone for each grip: upright, upside down, sideways with the top left, or right
  const UP = { P: [0, 1], D: [0, -1], L: [1, 0], R: [-1, 0] };
  const sideways = grip => grip === 'L' || grip === 'R';

  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

  const wheel = (window.PhoneWheel = { grip: '', angle: 0, straight: 0, permission: '' });
  let up = null, // smoothed, length about 1
    readAt = -1e9,
    orientationAt = -1e9,
    followUntil = 0,
    speed = 0,
    reach = 26, // degrees for the sharpest turn of the person who drives now
    peak = 0, // the farthest point of the turn that is going on
    turns = [], // and of the last ones
    newGrip = '',
    newGripAt = 0;

  /* how much of a crooked grip is straight ahead. No edge where it suddenly stops: one degree more never pulls */
  function leanOf(angle) {
    const size = Math.abs(angle);
    return size <= MOST_LEAN ? angle : Math.sign(angle) * Math.max(0, 2 * MOST_LEAN - size);
  }

  function gripOf([x, y], least = 0.35) {
    if (Math.hypot(x, y) < least) return ''; // nearly flat: gravity does not say
    if (Math.abs(x) > Math.abs(y) * 1.15) return x > 0 ? 'L' : 'R';
    if (Math.abs(y) > Math.abs(x) * 1.15) return y > 0 ? 'P' : 'D';
    return '';
  }

  function gripOfScreen() {
    const angle = (screen.orientation ? screen.orientation.angle : window.orientation) || 0;
    return { 90: 'L', 180: 'D', 270: 'R' }[((angle % 360) + 360) % 360] || 'P';
  }

  function angleFrom(grip) {
    const [ax, ay] = UP[grip];
    const along = up[0] * ax + up[1] * ay,
      across = up[1] * ax - up[0] * ay;
    // nearly flat, a small wobble would swing the angle all the way: pull it gently toward straight
    const flat = Math.max(0, 0.4 - Math.hypot(up[0], up[1]));
    return Math.atan2(across, along + flat) * DEG;
  }

  // How long a new grip must last before it counts. A hard turn can look like a new grip, so a wheel that is held
  // sideways keeps its grip for long; picking the phone up into the wheel position counts at once.
  function patience(from, seen, now) {
    if (now < followUntil) return 150;
    if (sideways(seen) && !sideways(from)) return 350;
    if (sideways(seen)) return 600;
    return 3000;
  }

  function readGrip(now) {
    // picked up nearly flat, gravity does not say yet how it is held: go by the screen
    // (in the countdown it is held still, so less is enough)
    const seen = gripOf(up, now < followUntil ? 0.2 : 0.35),
      mine = wheel.grip || gripOfScreen();
    if (seen && seen === mine) wheel.grip = seen;
    // a phone nearly level with one side pushed down looks turned as well: that is a turn of the wheel
    const unsure = sideways(mine) && !sideways(seen) && Math.hypot(up[0], up[1]) < 0.6;
    if (!seen || seen === mine || unsure || Math.abs(angleFrom(mine)) < 65) {
      newGrip = '';
      return;
    }
    if (seen !== newGrip) {
      newGrip = seen;
      newGripAt = now;
    } else if (now - newGripAt > patience(mine, seen, now)) {
      wheel.grip = seen;
      wheel.straight = 0;
      newGrip = '';
      speed = 0;
      wheel.angle = angleFrom(seen);
    }
  }

  function read(vector, calm) {
    const size = Math.hypot(...vector);
    if (size < 0.2) return;
    const now = performance.now(),
      dt = clamp((now - readAt) / 1000, 0.001, 0.2),
      target = vector.map(v => v / size);
    readAt = now;
    if (!up) up = target;
    else {
      // steady hands are smoothed, a real turn goes straight through
      const far = Math.hypot(...target.map((v, i) => v - up[i]));
      const k = 1 - Math.exp(-dt / (calm / (1 + far * 40)));
      up = up.map((v, i) => v + (target[i] - v) * k);
    }
    const before = wheel.angle;
    wheel.angle = angleFrom(wheel.grip || gripOfScreen());
    speed += (Math.abs(wheel.angle - before) / dt - speed) * Math.min(1, dt / 0.1);
    readGrip(now);
    // a large lean takes longer: turning early for the first bend is not a crooked grip
    if (now < followUntil && speed < STILL) {
      const patient = Math.abs(wheel.angle) <= EASY_LEAN ? 0.25 : 0.9;
      wheel.straight += (leanOf(wheel.angle) - wheel.straight) * Math.min(1, dt / patient);
    }
  }

  function onOrientation(e) {
    if (e.beta == null || e.gamma == null) return;
    orientationAt = performance.now();
    const b = e.beta / DEG,
      g = e.gamma / DEG;
    read([-Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g)], 0.04);
  }

  // phones without orientation: plain gravity, which iPhones report the other way round
  function onMotion(e) {
    if (performance.now() - orientationAt < 600) return;
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null) return;
    const v = [a.x, a.y, a.z || 0].map(n => (ios ? -n : n)),
      size = Math.hypot(...v);
    if (size > 6 && size < 14) read(v, 0.12); // a shake says nothing about which way is up
  }

  wheel.listen = () => {
    window.addEventListener('deviceorientation', onOrientation);
    window.addEventListener('devicemotion', onMotion);
  };
  wheel.live = () => performance.now() - readAt < QUIET;
  wheel.follow = () => (followUntil = performance.now() + 150);

  /* straight ahead is how the phone is held now; in the middle of a turn it is simply level */
  wheel.center = () => {
    wheel.straight = speed < STILL ? leanOf(wheel.angle) : 0;
  };

  /*
   * Learns from the last turns when the wheel is back near straight, so the steering never changes in the middle of
   * one. The farthest of them, and a little more, becomes the sharpest turn: an easy bend alone says nothing.
   */
  function learnReach(size) {
    if (size > 6) peak = Math.max(peak, size);
    else if (size < 4 && peak) {
      if (peak < 75) turns.push(peak); // more is picking the phone up, not steering
      peak = 0;
      if (turns.length < 3) return;
      if (turns.length > 6) turns.shift();
      reach += (clamp(Math.max(...turns) * 1.2, LEAST_REACH, MOST_REACH) - reach) * 0.4;
    }
  }

  wheel.value = () => {
    if (!wheel.live()) return 0;
    let turned = wheel.angle - wheel.straight;
    if (turned > 180) turned -= 360;
    if (turned < -180) turned += 360;
    const size = Math.abs(turned);
    if (performance.now() > followUntil) learnReach(size);
    const n = clamp((size - DEAD_ZONE) / (reach - DEAD_ZONE), 0, 1);
    return Math.sign(turned) * n * (0.6 + 0.4 * n);
  };

  /* iPhones ask before they share motion, and only right after a tap */
  const asker = [window.DeviceOrientationEvent, window.DeviceMotionEvent].find(
    event => event && typeof event.requestPermission === 'function',
  );
  wheel.mustAsk = () => !!asker && !wheel.live() && wheel.permission !== 'granted';
  wheel.ask = async () => {
    if (!asker) return true;
    wheel.permission = 'pending';
    try {
      wheel.permission = await asker.requestPermission();
    } catch (_) {
      wheel.permission = 'denied';
    }
    return wheel.permission === 'granted';
  };

  /*
   * Android turns the page over in the middle of a hard turn unless the page is full screen and locked sideways.
   * Call it from a tap. iPhones cannot lock; there the page is drawn turned instead.
   */
  let locked = false;
  wheel.lockSideways = async () => {
    const page = document.documentElement;
    if (ios || locked || !screen.orientation || !screen.orientation.lock || !page.requestFullscreen) return;
    locked = true;
    const mine = !document.fullscreenElement;
    try {
      if (mine) await page.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation.lock('landscape');
    } catch (_) {
      if (mine && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  };
  wheel.unlock = () => {
    if (!locked) return;
    locked = false;
    screen.orientation.unlock();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  /* steering without touching the glass would let the screen go dark: call it every picture of a race */
  let awake = null,
    awakeUntil = 0;
  wheel.stayAwake = () => {
    awakeUntil = performance.now() + 3000;
    if (awake || !navigator.wakeLock || document.hidden) return;
    awake = navigator.wakeLock.request('screen').then(
      lock => {
        lock.addEventListener('release', () => (awake = null));
        const check = setInterval(() => {
          if (performance.now() < awakeUntil && !lock.released) return;
          clearInterval(check);
          if (!lock.released) lock.release();
        }, 1000);
      },
      () => setTimeout(() => (awake = null), 5000),
    );
  };

  wheel.listen();
})();
