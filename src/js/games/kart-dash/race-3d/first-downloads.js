/*
 * Kart Dash in 3D: what the phone downloads, and when.
 * 1 The Kart files start to download the moment the Kart sheet opens, all at once. Then the 3D
 *   starts and every racer is prepared, all before Play is tapped.
 * 2 The pictures of other games wait (window.holdLazyPictures) while Kart loads and races.
 * 3 On the home screen, after a quiet moment, the Kart files are fetched once in the background.
 *   Not on a slow connection or one that saves data.
 */
const RIDES = ['kart', 'car', 'truck', 'moto', 'buggy', 'hotdog', 'scooter'];
// the seven rivals are the same people in every race: the numbers the character maker builds them from
const RIVALS = [11, 29, 47, 83, 131, 197, 263];
// every 3D file this page asked for: a second copy is never downloaded
const asked = new Set();
// files on their way: handed to the first one who asks for them
const early = new Map();
// background downloads: who asks for one waits for it, then gets it from the browser's cache
const quiet = new Map();
let lastRaceFrame = 0,
  kartLoading = false,
  picturesHeld = 0,
  heldSince = 0,
  kartReady = null;

const fullUrl = url => {
  try {
    return new URL(url, location.href).href;
  } catch (error) {
    return url;
  }
};
const pageFetch = window.fetch;
if (pageFetch)
  window.fetch = function (request, ...rest) {
    const ask = () => pageFetch.call(this, request, ...rest),
      url = fullUrl(typeof request === 'string' ? request : request?.url || '');
    if (url.includes('/c3d/')) asked.add(url);
    if (early.has(url)) {
      const file = early.get(url);
      early.delete(url);
      return file
        .then(body => new Response(body, { status: 200, headers: { 'Content-Type': 'application/octet-stream' } }))
        .catch(ask);
    }
    return quiet.has(url) ? quiet.get(url).then(ask) : ask();
  };
function downloadEarly(address) {
  const url = fullUrl(address);
  if (asked.has(url)) return Promise.resolve();
  asked.add(url);
  const file = pageFetch.call(window, address).then(answer => {
    if (!answer.ok) throw new Error(answer.status);
    return answer.arrayBuffer();
  });
  early.set(url, file);
  return file.catch(() => {});
}
function downloadQuietly(address) {
  const url = fullUrl(address);
  if (asked.has(url)) return Promise.resolve();
  asked.add(url);
  const file = pageFetch
    .call(window, address)
    .then(answer => answer.arrayBuffer())
    .catch(() => null)
    .then(() => {
      quiet.delete(url);
    });
  quiet.set(url, file);
  return file;
}
// rivals get a lighter copy of their hair while Kart loads
function useLightHair(models) {
  const loader = models?.Loader;
  if (!loader || loader.KartLive) return;
  loader.KartLive = 1;
  const load = loader.loadAsync.bind(loader);
  loader.loadAsync = (url, progress) => {
    if (kartLoading && typeof url === 'string')
      url = url.replace(/\/char\/hair\/([\w.-]+\.glb)\?v=\d+/, '/char/hair/lite/$1?v=11');
    return load(url, progress);
  };
}

const myId = () => Saved.get('gn2-me');
// only the rides this race uses
function ridesInRace() {
  try {
    if (!window.KartPictures?.npcVeh) return RIDES;
    const used = new Set(['kart']);
    for (let i = 0; i < 8; i++) used.add(KartPictures.npcVeh(i));
    if (myId() && window.wornGlove) used.add(String(wornGlove(myId(), 'kart') || '').replace(/^\|/, ''));
    return RIDES.filter(ride => used.has(ride));
  } catch (error) {
    return RIDES;
  }
}
const modelUrl = file => `${window.models3dRoot || '/'}${file}.glb?v=1`;
const bodyFiles = () => ['char/body12', 'char/body12_head'].map(modelUrl);
const rideFiles = () => ridesInRace().map(ride => modelUrl(SCREEN.vehicles + ride));
// me first, then the seven rivals
function racersInRace() {
  try {
    const maker = window.GNCH;
    if (!maker) return [];
    const rivals = maker.npc ? RIVALS.map(n => maker.npc(n)) : [];
    return [myId() && maker.get(myId()), ...rivals].filter(Boolean);
  } catch (error) {
    report(error);
    return [];
  }
}
const loadRacers = (models, racers) =>
  Promise.all(racers.map(racer => Promise.resolve(models.preload(racer)).catch(() => {})));

// other games' pictures wait until the race has been off the screen for 4 seconds
function holdPictures() {
  window.holdLazyPictures = 1;
  kartLoading = true;
  heldSince = performance.now();
  if (picturesHeld) return;
  picturesHeld = setInterval(() => {
    const now = performance.now();
    if (window.arcadePlaying?.() === 'kart' && document.getElementById('arccv')) lastRaceFrame = now;
    if (now - Math.max(lastRaceFrame, heldSince) <= (lastRaceFrame ? 4000 : 40000)) return;
    clearInterval(picturesHeld);
    picturesHeld = 0;
    lastRaceFrame = 0;
    window.holdLazyPictures = 0;
    kartLoading = false;
  }, 1000);
}
// the small faces in the list of places: no picture is drawn while a race runs, so everybody's plain face comes first
const drawMyFace = mood => window.GNCH?.img && myId() && attempt(() => GNCH.img(myId(), mood));
function drawRival(number) {
  const rival = window.GNCH?.npc?.(number);
  if (rival) attempt(() => GNCH.svgBust(rival, ''));
}
function drawFaces() {
  drawMyFace('');
  RIVALS.forEach(drawRival);
  ['shocked', 'cheer', 'pout'].forEach(drawMyFace);
}
V.prefetch = function () {
  if (dead) return null;
  holdPictures();
  if (kartReady) return kartReady;
  // the driver's body and head first (the 3D waits for them), then the rides
  if (V.ok) ridesInRace().forEach(vehicleProto);
  else
    Promise.all(bodyFiles().map(downloadEarly)).then(() => {
      if (!V.ok) rideFiles().forEach(downloadEarly);
    });
  // the heavier start of the 3D waits until the sheet shows
  const sheetShows = new Promise(go => setTimeout(go, 400));
  const racers = window.Models3d
    ? sheetShows
        .then(() => window.Models3d())
        .then(models => {
          if (!models) return null;
          useLightHair(models);
          return loadRacers(models, racersInRace());
        })
        .catch(() => {})
    : null;
  sheetShows.then(() => setTimeout(drawFaces, 1500));
  kartReady = sheetShows
    .then(() => V.boot())
    .then(ok => {
      if (!ok || !G3) return null;
      ridesInRace().forEach(vehicleProto);
      return racers || loadRacers(G3, racersInRace());
    })
    .catch(() => {});
  kartReady.then(() => setTimeout(makeDriversEarly, 300));
  return kartReady;
};
// the first touch on the Kart picture, its sheet or Play
const startOn = selector => event => {
  if (event.target?.closest?.(selector)) V.prefetch();
};
const KART_BUTTONS = '[data-k="kart"],[data-act="kart-play"],[data-kart-race]';
document.addEventListener('pointerdown', startOn(`${KART_BUTTONS},[data-act="kart-mode"]`), {
  capture: true,
  passive: true,
});
document.addEventListener('click', startOn(KART_BUTTONS), { capture: true, passive: true });

// any other game that is open, or opening, comes first
const otherGameOpen = () =>
  !!document.getElementById('arccv') ||
  !!window.arcadePlaying?.() ||
  !!document.querySelector('body.ingame,#tv3d,#g3d,#tn3d,#gisl,#early-game,.bothsh,#splash');
// the rivals' faces one by one, so that the very first race has them; while somebody taps through the menus they wait
function drawRivalsQuietly(resting, left = [...RIVALS]) {
  if (!left.length || kartReady || otherGameOpen()) return;
  if (resting()) drawRival(left.shift());
  setTimeout(() => drawRivalsQuietly(resting, left), 900);
}
// once per phone and again when the characters look different, in a quiet moment on the home screen
function downloadWhenQuiet() {
  const DONE = 'gn-kpf1',
    look = window.C3D?.pictureKey || '1';
  if (Saved.get(DONE) === look) return;
  let lastTap = performance.now();
  addEventListener(
    'pointerdown',
    () => {
      lastTap = performance.now();
    },
    { capture: true, passive: true },
  );
  const slow = () => {
    const connection = navigator.connection;
    return (
      !!connection &&
      (connection.saveData || connection.type === 'cellular' || /(^|-)(2g|3g)$/.test(connection.effectiveType || ''))
    );
  };
  const timer = setInterval(() => {
    if (kartReady || kartLoading) {
      clearInterval(timer);
      return;
    }
    const now = performance.now();
    if (now < 15000 || now - lastTap < 4000 || document.hidden) return;
    if (otherGameOpen()) return;
    clearInterval(timer);
    if (slow()) return;
    Promise.all([...bodyFiles().map(downloadEarly), ...rideFiles().map(downloadQuietly)])
      .then(() => window.Models3d?.())
      .then(models => {
        if (!models) return null;
        useLightHair(models);
        kartLoading = true;
        return loadRacers(models, racersInRace().slice(1)).finally(() => {
          if (!picturesHeld) kartLoading = false;
        });
      })
      .then(() => {
        Saved.set(DONE, look);
        drawRivalsQuietly(() => performance.now() - lastTap > 2500 && !document.hidden);
      })
      .catch(() => {});
  }, 1000);
}
downloadWhenQuiet();
