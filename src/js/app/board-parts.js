/* Small pieces the board games share. */
function fitGameHeight(element) {
  if (!element) return 0;
  scrollTo(0, 0);
  const H = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  let h = Math.max(300, Math.floor(H - element.getBoundingClientRect().top - pb));
  element.style.height = h + 'px';
  const over = document.documentElement.scrollHeight - innerHeight;
  if (over > 0) {
    h -= over + 1;
    element.style.height = h + 'px';
  }
  return h;
}
function playerBadge(p, lab, sub, on, inner) {
  return `<div class="gp-av ${p}${on ? ' on' : ''}"><i>${inner || ava(p)}</i><b>${lab}</b>${sub != null ? `<small>${sub}</small>` : ''}</div>`;
}
/* the line under a player's name; a move being shown keeps the old square there until the pawn arrives */
function badgeLine(player, text) {
  const line = document.querySelector(`#view .gp-top .gp-av.${player} small`);
  if (line && line.textContent !== text) line.textContent = text;
}
/* the ring shows whose move is being played, and goes on to the next player when the pawn has arrived */
function ringAround(player) {
  for (const badge of document.querySelectorAll('#view .gp-top .gp-av')) {
    badge.classList.toggle('on', badge.classList.contains(player));
  }
}
function showOnce(key) {
  if (Saved.get(key) === '1') return false;
  Saved.set(key, '1');
  return true;
}
function fitModal() {
  const modal = document.getElementById('modal'),
    viewport = window.visualViewport;
  if (!modal) return;
  if (!viewport || modal.hidden || !modal.querySelector('.wgform')) {
    modal.style.top = modal.style.height = modal.style.bottom = '';
    return;
  }
  modal.style.top = viewport.offsetTop + 'px';
  modal.style.height = viewport.height + 'px';
  modal.style.bottom = 'auto';
  const focused = document.activeElement;
  if (focused && modal.contains(focused) && focused.scrollIntoView) focused.scrollIntoView({ block: 'nearest' });
}
