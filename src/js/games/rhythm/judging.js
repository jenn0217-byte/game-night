function judgeNote(state, lane) {
  let best = null,
    bd = 1;
  for (const note of state.notes) {
    if (note.s || note.l !== lane) continue;
    const d = Math.abs(note.t - state.t);
    if (d < bd) {
      bd = d;
      best = note;
    }
    if (note.t - state.t > 0.4) break;
  }
  if (!best || bd > 0.22) {
    state.combo = 0;
    state.bad = state.t;
    return null;
  }
  const g = bd < 0.07 ? ['PERFECT', 300, '#FFD60A'] : bd < 0.14 ? ['GREAT', 150, '#7FE3FF'] : ['GOOD', 50, '#fff'];
  best.s = 1;
  state.combo++;
  state.maxc = Math.max(state.maxc || 0, state.combo);
  const m = Math.min(2, 1 + state.combo / 20);
  state.score += Math.round(g[1] * m);
  state.lastG = { g: g[0], col: g[2], t: state.t };
  return best;
}
arcDefine('dance', {
  title: 'Arrow Dance',
  blurb: 'Real songs, full band. Hit the arrows on the beat and you dance the tune!',
  c1: '#3A0CA3',
  c2: '#7209B7',
  icon: arcadeIcon(
    '#7209B7',
    '<text x="10" y="17" font-size="10" fill="#FF7DB8" text-anchor="middle" font-weight="900">←</text><text x="19" y="17" font-size="10" fill="#7FE3FF" text-anchor="middle" font-weight="900">↓</text><text x="28" y="17" font-size="10" fill="#FFD60A" text-anchor="middle" font-weight="900">↑</text><text x="19" y="31" font-size="10" fill="#B8F5C8" text-anchor="middle" font-weight="900">→</text>',
  ),
});
arcDefine('rock', {
  title: 'Rhythm Rock',
  blurb: 'Real songs, full band. Hit the notes and you play the melody!',
  c1: '#FF4D6D',
  c2: '#590D22',
  icon: arcadeIcon(
    '#C9184A',
    '<path d="M12 6L4 32h30L26 6z" fill="#1E1E2A"/><path d="M15 6l-4 26M19 6v26M23 6l4 26" stroke="#555" stroke-width=".6"/><circle cx="10" cy="27" r="2.6" fill="#2BD96B"/><circle cx="16" cy="18" r="2.2" fill="#FF3B30"/><circle cx="22" cy="12" r="1.8" fill="#FFD60A"/><path d="M6 28h26" stroke="#fff" stroke-width="1.2"/>',
  ),
});
