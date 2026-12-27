arcDefine('diner', {
  title: 'Diner Rush',
  blurb: 'Cook, carry, serve. Keep the customers happy.',
  c1: '#FF6B6B',
  c2: '#C92A2A',
  icon: arcIco(
    '#FF6B6B',
    '<rect x="5" y="22" width="28" height="4" rx="2" fill="#fff"/><circle cx="12" cy="15" r="5" fill="#FFE0B8"/><text x="25" y="20" font-size="10" text-anchor="middle">🍔</text><rect x="9" y="27" width="20" height="5" fill="#C92A2A"/>',
  ),
});

/* Diner Rush: Diner Dash */
(() => {
  const D = ARC.diner;
  if (!D || !(window.GameArt || {}).bg_diner) return;
  D.rules = [
    'Most tips wins',
    'Tap a customer in line, then tap a free table to seat them.',
    'When they raise a hand, tap their table to take the order. Then tap the order clip on the counter.',
    'When their plate is up on the counter, tap it, then tap their table.',
    'When they finish, tap the table for your tip, then again to clear the dirty plate.',
    'Hearts are their patience. Faster service = bigger tips. Out of hearts and they walk out.',
  ];
  D.hud = S => `${Math.max(0, Math.ceil(S.T - S.t))}s`;
})();
