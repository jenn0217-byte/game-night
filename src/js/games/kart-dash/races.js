/*
 * "Tracks and cups" on the Kart Dash start page: a race, a team race, a Time Trial or a cup on the track you pick,
 * against the computer and just for fun. A race on two phones picks its track from the same page.
 */
const KartRaces = (() => {
  const KINDS = {
    race: ['Race', 'You and 7 karts. Pick a track.'],
    team: ['Team race', '4 against 4. Pick a track.'],
    tt: ['Time Trial', 'Alone against your best run. Pick a track.'],
    cup: ['Cups', '3 races, the points add up.'],
  };
  const RANDOM = ['city', 'candy', 'reef'];
  const button = `<button class="btn ghost kart-setup-open" data-kart-race="open">Tracks and cups</button>`;
  let kind = 'race',
    picked = null; // what happens with the track of a race on two phones

  /* the later tracks and cups join the first ones when a race is built; the page knows them before that */
  const tracks = () => [
    ...new Map([...KartTracks.TRACKS, ...KartExtras.TRACKS, ...KartTrackKit.NEW].map(t => [t.id, t])).values(),
  ];
  const cups = () =>
    [...new Map([...KartModes.MODES, ...KartExtras.CUPS, KartTrackKit.CUP].map(m => [m.id, m])).values()].filter(
      m => m.cup,
    );
  const nameOfTrack = id => tracks().find(t => t.id === id)?.n || '';
  const nameOfCup = id => (cups().find(m => m.id === id)?.n || '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

  const picture = id => {
    const track = tracks().find(t => t.id === id),
      sky = track.sky || ['#59C6FF', '#A6E0FF', '#E6F7FF'],
      ground = track.map?.['#4FB847'] || '#4FB847',
      far = KartPictureKit.panos?.[id];
    return `<i style="background-image:${far ? `url('${far}'),` : ''}linear-gradient(${sky[0]},${sky[1]} 45%,${sky[2]} 72%,${ground} 72%)"></i>`;
  };
  const tile = (start, id, ids, name, note = '') =>
    `<button data-kart-race="${start}" data-v="${id}"><span>${ids.map(picture).join('')}</span><b>${name}</b>${note ? `<small>${note}</small>` : ''}</button>`;
  const trackTiles = start =>
    [
      ...tracks().map(track => tile(start, track.id, [track.id], track.n)),
      tile(start, 'random', RANDOM, 'Surprise me'),
    ].join('');
  const cupTiles = () =>
    cups()
      .map(cup => tile('cup', cup.id, cup.cup, nameOfCup(cup.id), cup.cup.map(nameOfTrack).join(', ')))
      .join('');
  const chips = () =>
    Object.entries(KINDS)
      .map(
        ([id, [name]]) =>
          `<button data-kart-race="kind" data-v="${id}" class="${id === kind ? 'on' : ''}" aria-pressed="${id === kind}">${name}</button>`,
      )
      .join('');

  function show() {
    let sheet = document.getElementById('kart-races');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'kart-races';
      sheet.className = 'bottom-sheet';
      document.body.appendChild(sheet);
    }
    KartTrackKit.paintings();
    const title = picked ? 'Pick the track' : 'Tracks and cups',
      note = picked ? 'You both race on it.' : KINDS[kind][1],
      tiles = picked ? trackTiles('live') : kind === 'cup' ? cupTiles() : trackTiles('race');
    sheet.innerHTML = `<div class="gnxc" role="dialog" aria-label="${title}"><b>${title}</b>${picked ? '' : `<div class="kart-kinds">${chips()}</div>`}<p>${note}</p><div class="kart-tracks${!picked && kind === 'cup' ? ' cups' : ''}">${tiles}</div><button class="btn" data-kart-race="close">Close</button></div>`;
  }
  const close = () => document.getElementById('kart-races')?.remove();

  document.addEventListener('click', event => {
    const pressed = event.target.closest?.('[data-kart-race]'),
      { kartRace: what, v } = pressed ? pressed.dataset : {};
    if (event.target.id === 'kart-races' || what === 'close') return close();
    if (!pressed) return;
    playEffect('tick');
    if (what === 'open') {
      picked = null;
      return show();
    }
    if (what === 'kind') {
      kind = v;
      return show();
    }
    close();
    if (what === 'live') return picked?.(v);
    KartModes.save(what === 'cup' ? v : kind);
    if (what === 'race') KartTracks.save(v);
    G.kart.act('kart-practice', pressed, cur());
  });

  /* a race on two phones: calls back with the track */
  function pickTrack(then) {
    picked = then;
    show();
  }

  /* one line about a race for fun, when it is over */
  function result(state) {
    const fin = state.G?.fin,
      prix = state.gp,
      place = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th');
    if (!fin) return '';
    if (prix?.done) return `${nameOfCup(prix.cup)}: you came ${place(KartModes.rank(prix))}`;
    const track = nameOfTrack(state.trkId);
    if (state.tt) {
      const minutes = Math.floor(fin.time / 60),
        seconds = (fin.time % 60).toFixed(1).padStart(4, '0');
      return `${track}: your time is ${minutes}:${seconds}`;
    }
    return `${track}: you came ${place(fin.place)}`;
  }
  /* how such a race goes into the history, where it pays coins like every game: only when it was driven to the end */
  function record(state) {
    const race = state.G,
      fin = race?.fin,
      prix = state.gp;
    if (!fin || (prix && !prix.done)) return null;
    const doc = { n: state.tt ? 2 : 8, ms: 1000 * (prix ? state.t : fin.time) };
    if (prix) return { ...doc, win: KartModes.rank(prix) === 1 };
    // a Time Trial is won by beating your own best run
    if (state.tt) return { ...doc, win: !!race.tt?.best && fin.time < race.tt.best.t };
    if (race.team) {
      const score = KartTeams.score(state, race),
        mine = race.me.team;
      return { ...doc, win: score[mine] > score[1 - mine], tie: score[0] === score[1] };
    }
    return { ...doc, win: fin.place === 1 };
  }
  return { button, pickTrack, result, record };
})();
window.KartRaces = KartRaces; // the race on two phones asks for its track (live-race.js)
