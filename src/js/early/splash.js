(function () {
  document.documentElement.classList.remove('gnboot');
  function kill() {
    var splash = document.getElementById('splash');
    if (splash) splash.remove();
  }
  function arm() {
    setTimeout(kill, 8000);
  }
  if (document.readyState === 'complete') arm();
  else addEventListener('load', arm);
})();
