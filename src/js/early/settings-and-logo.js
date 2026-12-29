(function () {
  var root = document.documentElement;
  if (Saved.get('gn-bigtext') === '1') root.classList.add('gnbig');
  var C = [
    ['Made by', ['Jen']],
    ['Lavi', ['3D cat model by JonasDichelle (Blend Swap 18519, CC-BY 4.0)']],
    ['Music', ['Public-domain music from FreePD.com']],
    ['Sounds', ['Kenney (CC0) and other CC0 sound packs', 'Lavi Sound Kit made for Lavi Games']],
    ['3D models and textures', ['Kenney, Quaternius and ambientCG (CC0)', 'Poly Pizza creators', 'Blender Studio']],
    ['Fonts', ['Fredoka, Nunito and friends (SIL Open Font License)']],
    ['Code libraries', ['three.js, Firebase, Planck.js and meshoptimizer']],
  ];
  function e(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  document.addEventListener(
    'click',
    function (event) {
      var target = event.target.closest && event.target.closest('[data-ppcred],[data-ppcx],#ppcred');
      if (!target) return;
      if (target.id === 'ppcred' && event.target !== target) return;
      event.preventDefault();
      event.stopPropagation();
      if (target.dataset.ppcred) {
        var element = document.createElement('div');
        element.id = 'ppcred';
        element.innerHTML =
          '<div><img src="' +
          getComputedStyle(root)
            .getPropertyValue('--pplogo')
            .replace(/^\s*url\(["']?|["']?\)\s*$/g, '') +
          '" alt=""><h2>Lavi Games</h2>' +
          C.map(function (s) {
            return (
              '<h4>' +
              e(s[0]) +
              '</h4>' +
              s[1]
                .map(function (x) {
                  return '<p>' + e(x) + '</p>';
                })
                .join('')
            );
          }).join('') +
          '<p class="ppthanks">Thanks for playing!</p><button class="play-btn wide" data-ppcx="1">Done</button></div>';
        document.body.appendChild(element);
        return;
      }
      var c = document.getElementById('ppcred');
      if (c) c.remove();
    },
    true,
  );
})();
