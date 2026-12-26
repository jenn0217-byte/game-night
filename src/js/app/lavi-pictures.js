/* fetch the two pictures quietly after the start; the class switches her on only when they are here */
(() => {
  if (/[?&]lvm=0\b/.test(location.search)) return;
  const g = (u, c, ms) =>
    setTimeout(() => {
      const i = new Image();
      i.onload = () => document.documentElement.classList.add(c);
      i.src = u;
    }, ms);
  g('lvm/h1.webp', 'lvhok', 1500);
  g('lvm/p1.webp', 'lvpok', 4000);
})();
