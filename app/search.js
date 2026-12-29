/* Finds games when the search has a typing mistake: "conect 4", "bowlng", "manacala". */
(function () {
  'use strict';
  const words = s =>
    String(s)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean);

  // number of wrong, missing, extra or swapped letters between two words
  function distance(typed, b) {
    const d = Array.from({ length: typed.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= typed.length; i++)
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (typed[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && typed[i - 1] === b[j - 2] && typed[i - 2] === b[j - 1])
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    return d[typed.length][b.length];
  }
  const allowed = n => (n < 4 ? 0 : n < 7 ? 1 : 2);

  // how far one typed word is from the nearest word of a game; the start of a word counts too, for a search still being typed
  function nearest(typed, list) {
    let best = Infinity;
    for (const w of list) {
      best = Math.min(best, distance(typed, w));
      if (w.length > typed.length && typed.length > 3)
        best = Math.min(best, distance(typed, w.slice(0, typed.length)) + 0.5);
    }
    return best;
  }

  /* games: [[key, "title and other names"],...]; gives back the keys of the closest games, best first */
  window.LaviFind = function (query, games) {
    const typed = words(query);
    if (!typed.length) return [];
    const joined = typed.join('');
    return games
      .map(([key, names]) => {
        const list = words(names),
          pairs = list.slice(1).map((w, i) => list[i] + w);
        let sum = 0;
        for (const t of typed) {
          const d = nearest(t, list);
          if (d > allowed(t.length) + 0.5) {
            sum = Infinity;
            break;
          }
          sum += d;
        }
        const whole = nearest(joined, list.concat(pairs));
        return [key, Math.min(sum, whole <= allowed(joined.length) ? whole : Infinity)];
      })
      .filter(game => game[1] < Infinity)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 6)
      .map(game => game[0]);
  };
})();
