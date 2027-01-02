/* Diner Rush: the pictures of the menus, each a place in one sheet. The sheet is asked for when the first one is shown */
const ICONS_IN_A_ROW = 8,
  VIEWS_IN_A_ROW = 3,
  DINER_VIEWS = ['0', '1', '2', '3', '4', 'mint', 'berry', 'sunny', 'night'];
const pieceOfSheet = (sheet, place, across, rows) =>
  `url('${pictureAddress(sheet)}') ${((place % across) / (across - 1)) * 100}% ${(Math.floor(place / across) / (rows - 1)) * 100}%/${across * 100}% ${rows * 100}%`;
/* something you can buy or win, `size` high and wide */
const menuPicture = (name, size = '1.3em') => {
  const { icons } = PICTURE_PLACES,
    place = icons.indexOf(name);
  return `<span class="diner-icon" aria-hidden="true" style="width:${size};height:${size};background:${pieceOfSheet('icons', place, ICONS_IN_A_ROW, Math.ceil(icons.length / ICONS_IN_A_ROW))}"></span>`;
};
/* the same, large on a soft pink tile: the front of a row in the shop */
const shopPicture = name => `<span class="diner-tile">${menuPicture(name, '40px')}</span>`;
/* a restaurant (its number) or a style (its name) as it looks in the game */
const viewPicture = (name, more = '') =>
  `<span class="diner-view${more}" aria-hidden="true" style="background:${pieceOfSheet('views', DINER_VIEWS.indexOf(String(name)), VIEWS_IN_A_ROW, DINER_VIEWS.length / VIEWS_IN_A_ROW)}"></span>`;
