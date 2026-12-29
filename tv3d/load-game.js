/* fetches the files of the game this page was opened for (map.js knows them), its rules and the computer players */
'use strict';
(function () {
  const asked = new URLSearchParams(window.TV3DQ || location.search),
    game = asked.get('g') || 'tvbowl',
    screens = ((window.TV3D_MAP || {})[game] || [game]).map(name => name + '.js');
  // ch3d turns every drawn face into the player's own character, in every game
  if (!screens.includes('ch3d.js')) screens.unshift('ch3d.js');
  for (const file of [...screens, `srv/${game}.js`, 'srv/bots.js', 'host.js']) {
    const script = document.createElement('script');
    script.async = false; // run in this order
    script.src = file + (window.TV3D_V ? '?v=' + TV3D_V : '');
    script.onerror = () => console.error('load', file);
    document.body.appendChild(script);
  }
})();
