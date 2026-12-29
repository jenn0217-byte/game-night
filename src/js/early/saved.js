/* What this phone remembers: Saved stays, Visit is forgotten when the app is closed. Some private windows switch
   storage off; there every get is null and nothing is kept. */
function storageOf(kind) {
  const use = work => {
    try {
      return work(window[kind]);
    } catch (error) {
      report(error);
      return null;
    }
  };
  return {
    get: key => use(storage => storage.getItem(key)),
    set: (key, value) => use(storage => storage.setItem(key, value)),
    remove: key => use(storage => storage.removeItem(key)),
    /* something kept as JSON; the fallback stands in when it is missing or damaged */
    json(key, fallback) {
      try {
        return JSON.parse(this.get(key)) || fallback;
      } catch (error) {
        report(error);
        return fallback;
      }
    },
  };
}
const Saved = storageOf('localStorage');
const Visit = storageOf('sessionStorage');
