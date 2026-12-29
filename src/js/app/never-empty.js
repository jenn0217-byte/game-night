/* The page must never stay empty: when nothing is drawn for a moment it is drawn again, and if that did not help the app opens anew (once). */
(() => {
  if (window.top !== window) return;
  const COVERS = '#splash,#tv3d,#g3d,#gisl,#tn3d,#lj,#chx';
  const empty = () =>
    me && !document.hidden && !ui.modal && !document.querySelector(COVERS) && !$('#view').firstElementChild;
  let looks = 0;
  setInterval(() => {
    looks = empty() ? looks + 1 : 0;
    if (looks === 2) render();
    if (looks !== 4 || Date.now() - Visit.get('gn-reopened') < 60000) return;
    Visit.set('gn-reopened', Date.now());
    location.reload();
  }, 700);
})();
