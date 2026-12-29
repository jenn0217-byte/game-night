/* Backyard Soccer: Retro Goal */
(() => {
  const soccer = ARC.soccer;
  if (!soccer) return;
  const W = 68,
    g = 1.36,
    OX = (100 - W * g) / 2;

  soccer.pm = function (state, p) {
    return [(p.x - OX) / g, p.y / g + state.camY];
  };
  soccer.lose = function (state, why) {
    state.msg = { t: state.t, k: 'lose', txt: why };
    state.dead = 1.3;
    state.car = null;
    playEffect('clank', { vol: 0.5 });
    hitFeel('light');
  };
})();
