/*
 * Kart Dash against the computer: the player you picked to beat really races. It drives one of the seven karts under
 * its own name, and its result is where that kart finished. Easy, Medium and Hard set how fast all seven drive.
 */
const KART_LEVEL = {
  easy: { pace: 0.95, from: 5 },
  med: { pace: 1.01, from: 2 },
  hard: { pace: 1.025, from: 1 },
}; // from: how many of the seven are faster than the one to beat
const KartAgainst = {
  init(G) {
    const g = cur();
    if (!botEngine.on(g) || g.type !== 'kart' || G.kl || G.tt) return;
    const level = KART_LEVEL[g.bot.lvl] || KART_LEVEL.med;
    for (const rival of G.cpu) rival.top *= level.pace;
    const rival = [...G.cpu].sort((a, b) => b.top - a.top)[level.from];
    rival.name = String(nameOf(other(me)) || 'Computer').slice(0, 10);
    rival.toBeat = true;
  },
  /* its score, worked out like yours: the place first, then the time. A race you leave counts as it stands. */
  score(state) {
    const race = state.G,
      far = rival => rival.wraps * race.LEN + rival.z,
      rival = race && race.cpu.find(C => C.toBeat);
    if (!rival) return null;
    const ahead = race.cpu.filter(C => far(C) > far(rival)).length,
      yours = race.fin ? race.fin.place : 8,
      place = ahead + 1 + (ahead + 1 >= yours ? 1 : 0),
      gap = (far(rival) - race.me.tot - PZ) / MAX;
    return (9 - place) * 1000 + clamp(Math.round((100 - race.rt + (race.fin ? gap : 0)) * 10), 0, 999);
  },
};
