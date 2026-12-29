/* The character editor's back arrow asks before it changes your character */
function askToKeepLook() {
  const old = document.getElementById('chkeep');
  if (old) old.remove();
  const box = document.createElement('div');
  box.id = 'chkeep';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'chkeept');
  box.innerHTML =
    '<div><h2 id="chkeept">Keep your new look?</h2><button type="button" class="btn" data-ck="1">Keep it</button><button type="button" class="btn ghost" data-ck="0">Go back to the old one</button></div>';
  box.onclick = e => {
    const button = e.target.closest('[data-ck]');
    if (!button) {
      if (e.target === box) box.remove();
      return;
    }
    box.remove();
    if (button.dataset.ck === '1') window.leaveWithoutAsking = 1;
    else if (window.makerEditor) makerEditor().dirty = false;
    const back = document.querySelector('[data-act=ch-back]');
    if (back) back.click();
  };
  document.body.appendChild(box);
  box.querySelector('button').focus();
}
