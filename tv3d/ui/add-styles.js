/* Made by tools/one-phone-screens.js from public/ui/add-styles.js. Do not edit here. */
/*
 * Puts a style sheet written in a script on the page.
 * Give it a name when the code can run more than once: the second time does nothing.
 */
'use strict';
function addStyles(css, name) {
  if (name && document.getElementById(name)) return;
  const sheet = document.createElement('style');
  if (name) sheet.id = name;
  sheet.textContent = css;
  document.head.append(sheet);
}
window.addStyles = addStyles;
