/* Backyard Soccer: Retro Goal */
(() => {
  const Z = ARC.soccer;
  if (!Z) return;
  const W = 68,
    g = 1.36,
    OX = (100 - W * g) / 2;
  Z.rules = [
    'Most points wins',
    'Hold and drag to run with the ball.',
    'Flick in a direction to pass to the teammate that way.',
    'Near goal, flick toward it to shoot. A goal is 100, from outside the box 150.',
    'Get tackled or intercepted and the attack restarts.',
  ];

  Z.pm = function (S, p) {
    return [(p.x - OX) / g, p.y / g + S.camY];
  };
  Z.lose = function (S, why) {
    S.msg = { t: S.t, k: 'lose', txt: why };
    S.dead = 1.3;
    S.car = null;
    try {
      gnFx('clank', { vol: 0.5 });
      gnImpact('light');
    } catch (e) {
      report(e);
    }
  };
})();
