/* 12345 becomes "12,345". The phone's own toLocaleString() loads its language data first, which holds up the menu. */
window.withCommas = number =>
  Number.isInteger(+number)
    ? String(+number).replace(/\B(?=(?:\d{3})+$)/g, ',')
    : Number(number).toLocaleString('en-US');
