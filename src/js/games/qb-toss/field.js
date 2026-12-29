/* QB Toss: Retro Bowl */

(() => {
  const passing = ARC.qb;
  if (!passing) return;
  const ROUTES = [
    [[16, 0]],
    [
      [6, 0],
      [0, 9],
    ],
    [
      [3, 0],
      [9, -6],
    ],
    [
      [10, 0],
      [-2, 0],
    ],
    [
      [8, 0],
      [8, -8],
    ],
    [
      [5, 0],
      [0, -7],
      [8, 0],
    ],
  ];
  passing.play = function (state) {
    const random = state.rnd,
      los = state.los;
    const ys = [9, 19, 44];
    state.rec = ys.map((y, i) => {
      const rt = ROUTES[Math.floor(random() * ROUTES.length)].map(([dx, dy]) => [dx, y < 26.6 ? dy : -dy]);
      return { x: los, y, x0: los, y0: y, rt, sp: 7.4 + random() * 0.8, run: 0, nm: ['D.Z', 'J.K', 'T.M'][i] };
    });
    state.def = state.rec.map(R => ({
      x: R.x + 6 + random() * 2,
      y: R.y + (random() - 0.5) * 3,
      sp: 6.4 + random() * 0.5,
      tgt: R,
    }));
    state.def.push({ x: los + 15, y: 26.6, sp: 6.6, tgt: null });
    state.line = [
      [-0.8, 20.6, 0],
      [-0.8, 24.6, 0],
      [-0.8, 28.6, 0],
      [-0.8, 32.6, 0],
      [1.4, 22.2, 1],
      [1.4, 26.8, 1],
      [1.4, 31, 1],
    ];
    state.qb = { x: los - 2, y: 26.6 };
    state.ball = null;
    state.carrier = null;
    state.res = null;
    state.p0 = state.t;
    state.ph = 'pre';
    state.aim = null;
  };
  passing.toU = function (state, x, y) {
    const view = this.view(state);
    return [(x - state.cam) * view.g, view.fy + y * view.g];
  };
  passing.toY = function (state, u, v) {
    const view = this.view(state);
    return [u / view.g + state.cam, (v - view.fy) / view.g];
  };
  passing.result = function (state, txt, ok, endX, td) {
    const gained = Math.round(endX - state.los);
    let pts = 0;
    if (ok) {
      pts = Math.max(0, gained) + (td ? 50 : 0);
      state.score += pts;
    }
    state.res = { t: state.t, txt: td ? 'TOUCHDOWN!' : txt, ok, pts };
    playEffect(td ? 'clunk' : ok ? 'thup' : 'thunk', { pitch: ok ? 1 : 0.7 });
    if (td) hitFeel('win');
    if (td) {
      state.nlos = 35;
      state.nfd = 45;
      state.ndown = 1;
    } else if (ok) {
      state.nlos = Math.min(105, endX);
      if (state.nlos >= state.fd) {
        state.nfd = Math.min(110, state.nlos + 10);
        state.ndown = 1;
      } else {
        state.nfd = state.fd;
        state.ndown = Math.min(4, state.down + 1);
      }
    } else {
      state.nlos = state.los + (txt === 'SACKED!' ? -6 : 0);
      state.nfd = state.fd;
      state.ndown = Math.min(4, state.down + 1);
    }
  };
})();
