/* Kart Dash (racing) */
arcDefine('kart', {
  title: 'Kart Dash',
  blurb: 'Steer, dodge, boost. Go as far as you can in 60 seconds.',
  c1: '#F77F00',
  c2: '#D62828',
  cx(S, d) {
    return 50 + Math.sin(d * 0.012 + S.seedA) * 18 + Math.sin(d * 0.027 + S.seedB) * 10;
  },
});
