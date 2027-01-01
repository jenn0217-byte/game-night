/*
 * Kart Dash in 3D: before the start lights a card asks to turn the phone sideways. It holds the race
 * until the phone is sideways (or Ready is tapped, for a phone that does not turn) and the track, the
 * karts and the drivers are there, so nothing pops in after the start.
 */
// my own kart is enough after 14 seconds; after 45 seconds the race starts with what there is
const WAIT_FOR_ALL = 14,
  WAIT_AT_MOST = 45;
let CARD = null;
// the race is drawn twice behind the card before it goes away
const raceReady = { started: false, done: false, frames: 0 };

const loadingParts = () => {
  const drivers = [...RIG.values()].map(R => !R.pBusy),
    rides = Object.values(vglb).map(ride => !!(ride.o || ride.bad));
  return [...drivers, ...rides];
};
const stillLoading = () => !V.ok || !W || loadingParts().includes(false);

function showTrack(element) {
  const track = window.KartTracks?.cur,
    picture = track && window.KartPictureKit?.panos?.[track.id],
    top = element.querySelector('.tk');
  if (picture) {
    top.style.backgroundImage = `url("${picture}")`;
    top.style.backgroundColor =
      { star: '#1B1748', city: '#2B2766', volcano: '#D9532F', beach: '#FFCF94' }[track.id] || '';
  }
  top.querySelector('b').textContent = track?.n || 'Kart Dash';
}
function makeCard() {
  const element = document.createElement('div'),
    withMouse = matchMedia('(hover: hover) and (pointer: fine)').matches,
    device = Math.min(innerWidth, innerHeight) >= 600 ? 'tablet' : 'phone',
    [title, hint] = withMouse
      ? ['Ready to race?', 'Steer with the arrow keys']
      : [`Turn your ${device} sideways`, 'Hold it like a steering wheel'];
  element.id = 'kvturn';
  element.innerHTML = `<div class="tk"><b></b></div><img class="mp" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><div class="ph"><i></i></div>
    <h2 class="t">${title}</h2><p class="t">${hint}</p>
    <h2 class="l" style="display:none">Getting the karts ready</h2><p class="s">Slow internet: still loading your kart</p>
    <div class="bar"><b></b></div><button type="button">Ready</button>`;
  attempt(() => showTrack(element));
  // touches on the card do not reach the race under it
  for (const kind of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'])
    element.addEventListener(kind, event => event.stopPropagation(), { passive: true });
  element.querySelector('button').addEventListener('click', event => {
    CARD.tapped = true;
    if (CARD.race) CARD.race.cardTapped = 1;
    event.target.textContent = 'Loading…';
  });
  document.body.append(element);
  CARD = { el: element, tapped: false, since: performance.now(), seen: 0, frames: 0, hasFace: false, timer: 0 };
  // the race stopped asking for it: gone
  CARD.timer = setInterval(() => {
    if (CARD && performance.now() - CARD.seen > 3000) closeTurn();
  }, 300);
}
function showMyFace() {
  CARD.hasFace = true;
  const id = myId(),
    me = id && window.GNCH?.get(id),
    img = CARD.el.querySelector('.mp');
  if (!me) return;
  Promise.resolve(G3.portrait(me, 184))
    .then(url => {
      if (!url || !img.isConnected) return;
      img.src = url;
      img.classList.add('on');
    })
    .catch(() => {});
}
function showProgress(waited, busy, sideways) {
  const { el: element } = CARD,
    parts = loadingParts(),
    loaded = parts.length ? parts.filter(Boolean).length / parts.length : 0,
    percent = !V.ok ? 8 : !W ? 20 : Math.round(25 + 75 * loaded);
  element.classList.toggle('land', sideways);
  element.querySelector('h2.l').style.display = sideways ? '' : 'none';
  element.querySelector('.bar b').style.width = Math.min(100, percent) + '%';
  element.querySelector('p.s').classList.toggle('on', busy && waited > 8);
}
// true when the race was made ready and drawn twice behind the card
function drawnBehindCard() {
  if (!raceReady.started) {
    const done = () => {
      raceReady.done = true;
    };
    raceReady.started = true;
    raceReady.done = false;
    raceReady.frames = 0;
    setTimeout(done, 8000);
    compileRace().then(done);
  }
  return raceReady.done && ++raceReady.frames >= 3;
}
// true while the card is up
function turnCard(G) {
  if (!CARD) makeCard();
  CARD.seen = performance.now();
  CARD.race = G;
  if (G.cardTapped) CARD.tapped = true;
  if (!CARD.hasFace && V.ok && G3) attempt(() => showMyFace());
  const waited = (performance.now() - CARD.since) / 1000,
    busy = stillLoading(),
    sideways = innerWidth > innerHeight,
    myKart = !!RIG.get(V._meKey)?.person;
  showProgress(waited, busy, sideways);
  let isReady = !busy || (waited > WAIT_FOR_ALL && myKart) || waited > WAIT_AT_MOST;
  if (isReady && !busy && scene && cam) isReady = drawnBehindCard();
  const grip = window.PhoneWheel?.grip;
  if (!isReady || !(sideways || grip === 'L' || grip === 'R' || CARD.tapped)) return true;
  closeTurn();
  return false;
}
function closeTurn() {
  if (!CARD) return;
  clearInterval(CARD.timer);
  CARD.el.remove();
  CARD = null;
}
// leaving the game takes the card away
V.turnOff = closeTurn;
