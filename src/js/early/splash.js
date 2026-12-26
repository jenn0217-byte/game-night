(function () {
  document.documentElement.classList.remove('gnboot');
  function kill() {
    var s = document.getElementById('splash');
    if (s) s.remove();
  }
  function arm() {
    setTimeout(kill, 8000);
  }
  if (document.readyState === 'complete') arm();
  else addEventListener('load', arm);
})();
