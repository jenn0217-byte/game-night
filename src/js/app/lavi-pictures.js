/* fetch the two pictures quietly after the start; the class switches her on only when they are here */
(() => {
  const g = (u, c, ms) =>
    setTimeout(() => {
      const image = new Image();
      image.onload = () => document.documentElement.classList.add(c);
      image.src = u;
    }, ms);
  g('lvm/h1.webp', 'lvhok', 1500);
  g('lvm/p1.webp', 'lvpok', 4000);
})();
