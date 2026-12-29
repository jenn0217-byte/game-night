/* Home Run Derby, QB Toss and Backyard Soccer */
/* Home Run Derby */
arcDefine('derby', {
  title: 'Home Run Derby',
  blurb: 'Ten pitches. Most home runs wins.',
  c1: '#2D6A4F',
  c2: '#1B4332',
  icon: arcadeIcon(
    '#2D6A4F',
    '<path d="M4 34L19 18 34 34z" fill="#C9A35A"/><path d="M19 22l2 2-2 2-2-2z" fill="#fff"/><path d="M8 10l12 12" stroke="#E8C07D" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="9" r="3" fill="#fff"/>',
  ),
});

/* QB Toss (backyard football) */
arcDefine('qb', {
  title: 'QB Toss',
  blurb: 'Lead your receivers. Hit them in stride.',
  c1: '#6A994E',
  c2: '#386641',
  icon: arcadeIcon(
    '#6A994E',
    '<path d="M4 8h30M4 16h30M4 24h30" stroke="#fff" stroke-width=".8" opacity=".6"/><ellipse cx="19" cy="20" rx="7" ry="4.4" fill="#8B4513" transform="rotate(-30 19 20)"/><path d="M16 21l6-3" stroke="#fff" stroke-width=".9"/>',
  ),
  path(R, t, H) {
    const s = R.sp * t,
      turn = 22;
    const Y0 = R.y0;
    if (s < turn) return [R.x0, Y0 - s];
    const k = s - turn,
      dir = R.x0 < 50 ? 1 : R.x0 > 50 ? -1 : R.route % 2 ? 1 : -1;
    switch (R.route) {
      case 0:
        return [R.x0, Y0 - s];
      case 1:
        return [R.x0 + dir * k * 0.9, Y0 - turn - k * 0.4];
      case 2:
        return [R.x0 + dir * k * 0.7, Y0 - turn - k * 0.7];
      default:
        return [R.x0 - dir * k * 0.8, Y0 - turn - k * 0.5];
    }
  },
});

/* Backyard Soccer (dribble past defenders, then shoot) */
arcDefine('soccer', {
  title: 'Retro Soccer',
  blurb: 'Pass, shoot and slide tackle through the big moments of the match.',
  c1: '#38B000',
  c2: '#007200',
  icon: arcadeIcon(
    '#38B000',
    '<rect x="9" y="5" width="20" height="9" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="19" cy="27" r="5" fill="#fff"/><path d="M19 24l2.4 1.8-1 2.8h-2.8l-1-2.8z" fill="#1E2233"/>',
  ),
  attack(state) {
    const random = state.rnd;
    state.px = 50;
    state.dist = 0;
    state.len = 140 + state.att * 20;
    state.sp = 34 + state.att * 5;
    state.defs = [];
    for (let d = 30; d < state.len - 25; d += 16 + random() * 12)
      state.defs.push({ d, x: 15 + random() * 70, vx: (random() - 0.5) * (10 + state.att * 4) });
    state.coins = [];
    for (let d = 20; d < state.len - 20; d += 9) if (random() < 0.5) state.coins.push({ d, x: 15 + random() * 70 });
    state.shoot = 0;
    state.shot = null;
    state.gk = { x: 50, dir: 1 };
  },
});

/* Retro Bowl / Retro Goal */

/* QB Toss: Retro Bowl */
(() => {
  const Q = ARC.qb;
  if (!Q) return;
})();

/* Backyard Soccer: Retro Goal */
(() => {
  const soccer = ARC.soccer;
  if (!soccer) return;
})();
