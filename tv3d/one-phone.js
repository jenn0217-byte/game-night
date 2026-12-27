/* tells the shared screens that there is no big screen here: this phone draws everything itself */
'use strict';
L.onePhone = true;
window.GN3D_ROOT = new URL('../c3d/', document.baseURI).href; // where the 3D characters are
L.connect = () => {};
L.fig = (seat, mood, cls) => `<div class="fig ${cls || ''} ${seat}">${L.full(seat, mood || '')}</div>`;
