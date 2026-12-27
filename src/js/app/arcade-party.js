/*
 * Arcade Party on the TV: ?arcparty=KEY&seed=N runs just that arcade game (same seed for everyone),
 * saves nothing, and posts the score to the TV page
 */
if (/[?&]arcparty=/.test(location.search)) {
  const q = new URLSearchParams(location.search),
    k = q.get('arcparty'),
    sd = +q.get('seed') | 0 || 1;
  if (ARC[k]) {
    document.documentElement.classList.add('arcparty');
    me = 'p1';
    const g = {
      id: 'arcparty',
      type: k,
      status: 'active',
      seed: sd,
      res: {},
      by: 'p1',
      turn: 'p1',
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
    return;
  }
}
