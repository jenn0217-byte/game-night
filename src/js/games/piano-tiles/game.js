/* Piano Tiles */
const PT_SONG = [
  0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2,
  1, 1, 0,
]; /* an original-ish nursery tune, as scale steps */
arcDefine('piano', {
  title: 'Piano Tiles',
  blurb: 'Tap the black tiles in order. Don’t touch the white.',
  c1: '#2A2F42',
  c2: '#0D0F18',
  icon: arcIco(
    '#1E2233',
    '<rect x="6" y="6" width="6" height="26" fill="#fff"/><rect x="13" y="6" width="6" height="26" fill="#fff"/><rect x="20" y="6" width="6" height="26" fill="#fff"/><rect x="27" y="6" width="5" height="26" fill="#fff"/><rect x="13" y="8" width="6" height="11" fill="#1E2233"/><rect x="27" y="18" width="5" height="11" fill="#1E2233"/>',
  ),
  init(S) {
    S.TH = S.H / 4.2;
    S.rows = [];
    for (let i = 0; i < 40; i++) S.rows.push(Math.floor(S.rnd() * 4));
    S.y = 0;
    S.sp = S.H * 0.6;
    S.next = 0;
    S.started = false;
    S.hit = {};
  },
});

/* Piano Tiles: Piano Tiles 2 look */
(() => {
  const P = ARC.piano;
  if (!P) return;
})();
