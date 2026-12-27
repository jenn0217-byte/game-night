/* Made by tools/one-phone-screens.js from public/saved.js. Do not edit here. */
/* What this screen or phone remembers: Saved stays, Visit is forgotten when the page is closed. Some private windows switch
   storage off; there every get is null and nothing is kept. */
function storageOf(kind) {
  const use = work => {
    try {
      return work(window[kind]);
    } catch (e) {
      report(e);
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
      } catch (e) {
        report(e);
        return fallback;
      }
    },
  };
}
const Saved = storageOf('localStorage');
const Visit = storageOf('sessionStorage');
