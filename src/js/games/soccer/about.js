/* Backyard Soccer: Retro Goal */
(() => {
  const Z = ARC.soccer;
  if (!Z) return;
  const W = 68,
    g = 1.36,
    OX = (100 - W * g) / 2;

  Z.pm = function (S, p) {
    return [(p.x - OX) / g, p.y / g + S.camY];
  };
  Z.lose = function (S, why) {
    S.msg = { t: S.t, k: 'lose', txt: why };
    S.dead = 1.3;
    S.car = null;
    playEffect('clank', { vol: 0.5 });
    hitFeel('light');
  };
})();
