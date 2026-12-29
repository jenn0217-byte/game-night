/*
 * Kart Dash in 3D: the drivers are made on the Kart page, one every quarter of a second, and handed
 * to the race when it starts. Who is not used within 3 minutes is thrown away.
 */
const readyDrivers = new Map();
let madeEarly = false;
function makeDriversEarly() {
  if (!G3 || madeEarly || RIG.size) return;
  madeEarly = true;
  const racers = racersInRace();
  const makeNext = () => {
    if (!racers.length || RIG.size) return;
    const racer = racers.shift(),
      key = JSON.stringify(racer);
    if (!readyDrivers.has(key))
      attempt(() => {
        const driver = G3.make(racer),
          move = driver.update;
        driver.isWaiting = true;
        driver.update = function (dt) {
          return driver.isWaiting ? undefined : move.call(this, dt);
        };
        readyDrivers.set(key, driver);
      });
    setTimeout(makeNext, 250);
  };
  loadRacers(G3, racers).then(() => setTimeout(makeNext, 50));
  setTimeout(() => {
    for (const driver of readyDrivers.values()) attempt(() => driver.dispose());
    readyDrivers.clear();
  }, 180000);
}
function takeReadyDriver(racer) {
  const key = JSON.stringify(racer),
    driver = readyDrivers.get(key);
  if (!driver) return null;
  readyDrivers.delete(key);
  driver.isWaiting = false;
  return driver;
}
