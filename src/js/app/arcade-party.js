/*
 * Arcade Party on the TV: ?arcparty=KEY&seed=N runs just that arcade game (same seed for everyone),
 * saves nothing, and posts the score to the TV page
 */
if (/[?&]arcparty=/.test(location.search)) {
  const q = new URLSearchParams(location.search),
    k = q.get('arcparty'),
    sd = +q.get('seed') | 0 || 1;
  if (ARC[k]) {
    document.documentElement.classList.add('arcparty', 'ingame');
    document.body.classList.add('ingame'); // the game measures the page once: it must be full width already
    me = 'p1';
    // the player on this phone plays as their own character, in their own colour
    try {
      const { state, seat } = parent.L,
        own = state.chars && state.chars[seat];
      if (seat === 'p2') me = 'p2';
      if (own) window.chars = { [me]: own };
      const colour = state.chars && state.chars.cols && state.chars.cols[seat];
      if (colour) document.documentElement.style.setProperty(`--${me}c`, colour);
    } catch (e) {
      report(e);
    }
    const g = {
      id: 'arcparty',
      type: k,
      status: 'active',
      seed: sd,
      res: {},
      by: me,
      turn: me,
      createdAt: now(),
      updatedAt: now(),
    };
    games = [g];
    route = { screen: 'game', id: 'arcparty' };
    ARS = { gid: 'arcparty', key: k, on: true, counts: true, seed: sd };
    const post = o => {
      try {
        parent.postMessage(Object.assign({ ap: 1, k }, o), '*');
      } catch (e) {
        report(e);
      }
    };
    let last = -1,
      sent = 0;
    setInterval(() => {
      if (sent) return;
      const S = ARS && ARS.S;
      if (!S) {
        if (last >= 0 || !ARS) {
          sent = 1;
          post({ t: 'end', v: Math.max(0, last) });
        }
        return;
      }
      const v = Math.round(S.score || 0);
      if (S.over) {
        sent = 1;
        post({ t: 'end', v });
      } else if (v !== last) {
        last = v;
        post({ t: 'sc', v });
      }
    }, 250);
    post({ t: 'ready' });
    render();
    // the page settles in steps after the first drawing: the game must fill it, not the size it had at first
    const fit = () => {
      const cv = document.getElementById('arccv'),
        host = cv && cv.parentElement;
      if (host && window.remountArcade && Math.abs(host.clientWidth - cv.clientWidth) > 1) remountArcade();
    };
    for (const ms of [60, 300, 900, 2000]) setTimeout(fit, ms);
    return;
  }
}
