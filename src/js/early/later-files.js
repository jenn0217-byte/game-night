/* sounds + Tilt Maze physics are separate files */ window.__gsx = function (u) {
  try {
    var x = new XMLHttpRequest();
    x.open('GET', u, false);
    x.send();
    return x.status == 200 ? x.responseText : '';
  } catch (e) {
    return '';
  }
};
window.__GSP = null;
window.__gatob = function (t) {
  if (String(t).charAt(0) !== '@') return atob(t);
  if (!window.__GSP) {
    try {
      window.__GSP = JSON.parse(__gsx('snd/pack.json?v=1'));
    } catch (e) {
      window.__GSP = {};
    }
  }
  return atob(window.__GSP[t.slice(1)] || '');
};
addEventListener('load', function () {
  setTimeout(function () {
    try {
      fetch('snd/pack.json?v=1')
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          if (!window.__GSP) window.__GSP = j;
        })
        .catch(function () {});
      setTimeout(function () {
        var el = document.getElementById('gn-planck');
        if (el && !el.textContent)
          fetch('lib/planck.js?v=1')
            .then(function (r) {
              return r.text();
            })
            .then(function (t) {
              if (!el.textContent) el.textContent = t;
            })
            .catch(function () {});
      }, 4000);
    } catch (e) {
      report(e);
    }
  }, 1500);
});
