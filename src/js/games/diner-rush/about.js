arcDefine('diner', {
  title: 'Diner Rush',
  blurb: 'Cook, carry, serve. Keep the customers happy.',
  c1: '#FF6B6B',
  c2: '#C92A2A',
  icon: arcadeIcon(
    '#FF6B6B',
    '<rect x="5" y="22" width="28" height="4" rx="2" fill="#fff"/><circle cx="12" cy="15" r="5" fill="#FFE0B8"/><text x="25" y="20" font-size="10" text-anchor="middle">🍔</text><rect x="9" y="27" width="20" height="5" fill="#C92A2A"/>',
  ),
});

/* Diner Rush: Diner Dash */
(() => {
  const diner = ARC.diner;
  if (!diner || !(window.GameArt || {}).bg_diner) return;
  diner.hud = state => `${Math.max(0, Math.ceil(state.T - state.t))}s`;
})();
