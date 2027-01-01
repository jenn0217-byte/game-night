/* Piano Tiles */
const PIANO_SONG = [
  0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2,
  1, 1, 0,
]; // an original-ish nursery tune, as scale steps
arcDefine('piano', {
  title: 'Piano Tiles',
  endMs: 1500,
  leadSignAt: 0.2,
  blurb: 'Tap the dark tiles in order. Don’t tap an empty lane.',
  c1: '#2A2F42',
  c2: '#0D0F18',
  icon: arcadeIcon(
    '#1E2233',
    '<rect x="6" y="6" width="6" height="26" fill="#fff"/><rect x="13" y="6" width="6" height="26" fill="#fff"/><rect x="20" y="6" width="6" height="26" fill="#fff"/><rect x="27" y="6" width="5" height="26" fill="#fff"/><rect x="13" y="8" width="6" height="11" fill="#1E2233"/><rect x="27" y="18" width="5" height="11" fill="#1E2233"/>',
  ),
  init(state) {
    state.TH = state.H / 4.2;
    state.rows = [];
    for (let i = 0; i < 40; i++) state.rows.push(Math.floor(state.rnd() * 4));
    state.y = 0;
    state.sp = state.H * 0.6;
    state.next = 0;
    state.started = false;
    state.hit = {};
  },
});

/* Piano Tiles: Piano Tiles 2 look */
(() => {
  const piano = ARC.piano;
  if (!piano) return;
})();
