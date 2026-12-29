/*
 * Games both phones play at the same moment (Ping Pong, Air Hockey, Snowball Fight). Each phone counts the points it
 * lost. The count is kept on the phone, so a match goes on with the same score after the app was closed.
 */
const LiveScore = {
  SLOT: 'gn-live',
  read: id => Saved.json(LiveScore.SLOT, {})[id] || null,
  keep(id, score) {
    const { [id]: before, ...others } = Saved.json(this.SLOT, {}),
      newest = Object.entries(others).slice(-5);
    Saved.set(this.SLOT, JSON.stringify({ ...Object.fromEntries(newest), [id]: { ...before, ...score } }));
  },
  /* The result was written by one phone. Points this phone lost that the other had not heard of are put right here. */
  correct(game, field, lost) {
    const them = other(me);
    if (game.winner === them || lost <= (game[field]?.score?.[them] || 0)) return;
    store.update(game.id, { [field]: { score: { [them]: lost } } });
  },
  /* The phone that lost the match writes the result. If it was closed before it could, the winner's does, a moment later. */
  settle(state, game, result) {
    if (state.settling || game.status !== 'active') return;
    state.settling = setTimeout(() => {
      state.settling = 0;
      const latest = games.find(g => g.id === game.id);
      if (latest?.status === 'active') store.update(game.id, result);
    }, 6000);
  },
};
