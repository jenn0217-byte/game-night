/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/toy-look.js. Do not edit here. */
// Kart Dash in 3D: karts look like shiny toys, karts and drivers get the soft rim, all throw a sun shadow
function toyLook() {
  for (const [, R] of RIG) {
    SCREEN.lookDone(R);
    R.grp.traverse(o => {
      if (!o.isMesh || o === R.shadow) return;
      o.castShadow = SCREEN.throwsShadow(o);
      let inP = false,
        f = o;
      while (f && f !== R.grp) {
        if (R.person && f === R.person.root) {
          inP = true;
          break;
        }
        f = f.parent;
      }
      [].concat(o.material).forEach(m => {
        if (!m) return;
        if (!inP && m.isMeshStandardMaterial && !m.userData.kfToy && !m.transparent) {
          m.userData.kfToy = 1;
          const hsl = m.color ? m.color.getHSL({}) : { l: 0.5 };
          if (hsl.l < 0.8) {
            m.roughness = Math.min(m.roughness, 0.38);
            m.envMapIntensity = 0.6;
          }
        }
        if (FIN && !/hair|brow|lash|liner|eye/i.test((o.name || '') + ' ' + ((o.parent && o.parent.name) || '')))
          FIN.rim(m);
      });
    });
  }
  if (W && W.boxes) W.boxes.castShadow = true;
  if (W && W.coins) W.coins.castShadow = true;
}
