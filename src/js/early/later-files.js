/* sounds + Tilt Maze physics are separate files */ window.loadGameScript = function (u) {
  try {
    var x = new XMLHttpRequest();
    x.open('GET', u, false);
    x.send();
    return x.status == 200 ? x.responseText : '';
  } catch (e) {
    return '';
  }
};
addEventListener('load', function () {
  setTimeout(function () {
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
  }, 1500);
});
