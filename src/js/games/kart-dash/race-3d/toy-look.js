/* Made by tools/one-phone-screens.js from src/games/tvkengine/view-3d/toy-look.js. Do not edit here. */
// Kart Dash in 3D: karts look like shiny toys, karts and drivers get the soft rim, all throw a sun shadow
function toyLook() {
  for (const [, R] of RIG) {
    SCREEN.lookDone(R);
    R.grp.traverse(options => {
      if (!options.isMesh || options === R.shadow) return;
      options.castShadow = SCREEN.throwsShadow(options);
      let inP = false,
        f = options;
      while (f && f !== R.grp) {
        if (R.person && f === R.person.root) {
          inP = true;
          break;
        }
        f = f.parent;
      }
      [].concat(options.material).forEach(material => {
        if (!material) return;
        if (!inP && material.isMeshStandardMaterial && !material.userData.kfToy && !material.transparent) {
          material.userData.kfToy = 1;
          const hsl = material.color ? material.color.getHSL({}) : { l: 0.5 };
          if (hsl.l < 0.8) {
            material.roughness = Math.min(material.roughness, 0.38);
            material.envMapIntensity = 0.6;
          }
        }
        if (
          FIN &&
          !/hair|brow|lash|liner|eye/i.test(
            (options.name || '') + ' ' + ((options.parent && options.parent.name) || ''),
          )
        )
          FIN.rim(material);
      });
    });
  }
  if (W && W.boxes) W.boxes.castShadow = true;
  if (W && W.coins) W.coins.castShadow = true;
}
