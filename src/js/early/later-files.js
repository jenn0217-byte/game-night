// sounds + Tilt Maze physics are separate files
window.loadGameScript = function (u) {
  try {
    var request = new XMLHttpRequest();
    request.open('GET', u, false);
    request.send();
    return request.status == 200 ? request.responseText : '';
  } catch (error) {
    return '';
  }
};
addEventListener('load', function () {
  setTimeout(function () {
    setTimeout(function () {
      var element = document.getElementById('gn-planck');
      if (element && !element.textContent)
        fetch('lib/planck.js?v=1')
          .then(function (r) {
            return r.text();
          })
          .then(function (t) {
            if (!element.textContent) element.textContent = t;
          })
          .catch(function () {});
    }, 4000);
  }, 1500);
});
