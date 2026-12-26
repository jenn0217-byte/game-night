/* Small pieces the board games share. */
function gpFit(sc) {
  if (!sc) return 0;
  scrollTo(0, 0);
  const H = Math.min(innerHeight, window.visualViewport ? visualViewport.height : innerHeight),
    pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
  let h = Math.max(300, Math.floor(H - sc.getBoundingClientRect().top - pb));
  sc.style.height = h + 'px';
  const over = document.documentElement.scrollHeight - innerHeight;
  if (over > 0) {
    h -= over + 1;
    sc.style.height = h + 'px';
  }
  return h;
}
function gpAv(p, lab, sub, on, inner) {
  return `<div class="gp-av ${p}${on ? ' on' : ''}"><i>${inner || ava(p)}</i><b>${lab}</b>${sub != null ? `<small>${sub}</small>` : ''}</div>`;
}
function gpOnce(key) {
  try {
    if (localStorage.getItem(key) === '1') return false;
    localStorage.setItem(key, '1');
  } catch (e) {
    report(e);
  }
  return true;
}
function wgFitModal() {
  const m = document.getElementById('modal'),
    vv = window.visualViewport;
  if (!m) return;
  if (!vv || m.hidden || !m.querySelector('.wgform')) {
    m.style.top = m.style.height = m.style.bottom = '';
    return;
  }
  m.style.top = vv.offsetTop + 'px';
  m.style.height = vv.height + 'px';
  m.style.bottom = 'auto';
  const ae = document.activeElement;
  if (ae && m.contains(ae) && ae.scrollIntoView) ae.scrollIntoView({ block: 'nearest' });
}
