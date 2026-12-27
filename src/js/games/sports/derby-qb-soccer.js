/* Home Run Derby, QB Toss and Backyard Soccer */
/* Home Run Derby */
arcDefine('derby', {
  title: 'Home Run Derby',
  blurb: 'Time your swing. Ten pitches. Longest bombs win.',
  c1: '#2D6A4F',
  c2: '#1B4332',
  icon: arcIco(
    '#2D6A4F',
    '<path d="M4 34L19 18 34 34z" fill="#C9A35A"/><path d="M19 22l2 2-2 2-2-2z" fill="#fff"/><path d="M8 10l12 12" stroke="#E8C07D" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="9" r="3" fill="#fff"/>',
  ),
});

/* QB Toss (backyard football) */
arcDefine('qb', {
  title: 'QB Toss',
  blurb: 'Lead your receivers. Hit them in stride. 8 throws.',
  c1: '#6A994E',
  c2: '#386641',
  icon: arcIco(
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
  title: 'Backyard Soccer',
  blurb: 'Dribble past defenders, then bury it. 75 seconds.',
  c1: '#38B000',
  c2: '#007200',
  icon: arcIco(
    '#38B000',
    '<rect x="9" y="5" width="20" height="9" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="19" cy="27" r="5" fill="#fff"/><path d="M19 24l2.4 1.8-1 2.8h-2.8l-1-2.8z" fill="#1E2233"/>',
  ),
  attack(S) {
    const r = S.rnd;
    S.px = 50;
    S.dist = 0;
    S.len = 140 + S.att * 20;
    S.sp = 34 + S.att * 5;
    S.defs = [];
    for (let d = 30; d < S.len - 25; d += 16 + r() * 12)
      S.defs.push({ d, x: 15 + r() * 70, vx: (r() - 0.5) * (10 + S.att * 4) });
    S.coins = [];
    for (let d = 20; d < S.len - 20; d += 9) if (r() < 0.5) S.coins.push({ d, x: 15 + r() * 70 });
    S.shoot = 0;
    S.shot = null;
    S.gk = { x: 50, dir: 1 };
    S.tackled = 0;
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
  const Z = ARC.soccer;
  if (!Z) return;
})();
