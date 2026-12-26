(function () {
  var R = document.documentElement;
  try {
    if (localStorage.getItem('gn-bigtext') === '1') R.classList.add('gnbig');
  } catch (e) {
    report(e);
  }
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
    function (ev) {
      var t = ev.target.closest && ev.target.closest('[data-ppbig],[data-ppcred],[data-ppcx],#ppcred');
      if (!t) return;
      if (t.id === 'ppcred' && ev.target !== t) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (t.dataset.ppbig != null) {
        var b = t.dataset.ppbig === '1';
        R.classList.toggle('gnbig', b);
        try {
          localStorage.setItem('gn-bigtext', b ? '1' : '0');
        } catch (e) {
          report(e);
        }
        var p = t.parentNode;
        [].forEach.call(p.children, function (x) {
          x.classList.toggle('on', x === t);
        });
        return;
      }
      if (t.dataset.ppcred) {
        var d = document.createElement('div');
        d.id = 'ppcred';
        d.innerHTML =
          '<div><img src="' +
          getComputedStyle(R).getPropertyValue('--pplogo').trim().slice(5, -2) +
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
          '<p class="ppthanks">Thanks for playing!</p><button class="btn" data-ppcx="1">Done</button></div>';
        document.body.appendChild(d);
        return;
      }
      var c = document.getElementById('ppcred');
      if (c) c.remove();
    },
    true,
  );
})();
