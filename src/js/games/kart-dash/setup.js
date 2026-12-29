/*
 * "Set up my kart" on the Kart Dash start page: kart, wheels, view and gas. They used to be four small buttons over the
 * countdown, where nobody has time to read them. The choices are kept on the phone.
 */
const KartSetup = (() => {
  const KARTS = ['Quickest off the line', 'A bit of everything', 'Highest top speed'];
  const WHEELS = { std: 'Standard', slick: 'Slick', off: 'Off-road' };
  const button = `<button class="btn ghost kart-setup-open" data-kart-set="open">Set up my kart</button>`;

  const choice = (name, value, label, on, level) =>
    `<button data-kart-set="${name}" data-v="${value}" class="${on ? 'on' : ''}" aria-pressed="${on}"${level ? ' disabled' : ''}>${label}${level ? `<small>Level ${level}</small>` : ''}</button>`;
  const row = (title, note, choices) =>
    `<div class="tile-lv kart-set"><span>${title}${note ? `<small>${note}</small>` : ''}</span>${choices.join('')}</div>`;
  const pickOne = (name, labels) => labels.map((label, i) => choice(name, i, label, i === KartArt.set[name]));
  const card = () => `<div class="gnxc" role="dialog" aria-label="Set up my kart"><b>Set up my kart</b>
    ${row('Kart', KARTS[KartArt.set.w], pickOne('w', ['Light', 'Medium', 'Heavy']))}
    ${row(
      'Wheels',
      '',
      KartExtras.wheels().map(wheel =>
        choice('wheel', wheel.id, WHEELS[wheel.id], wheel.id === KartExtras.wheel().id, wheel.locked ? wheel.lv : 0),
      ),
    )}
    ${row('View', '', pickOne('cam', ['Near', 'Normal', 'Far']))}
    ${row('Gas', '', pickOne('gas', ['Automatic', 'I hold it']))}
    <button class="btn" data-kart-set="done">Done</button></div>`;

  function show() {
    let sheet = document.getElementById('kart-setup');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'kart-setup';
      sheet.className = 'bottom-sheet';
      document.body.appendChild(sheet);
    }
    sheet.innerHTML = card();
  }
  document.addEventListener('click', event => {
    const button = event.target.closest && event.target.closest('[data-kart-set]'),
      { kartSet: name, v } = button ? button.dataset : {};
    if (event.target.id === 'kart-setup' || name === 'done') return document.getElementById('kart-setup').remove();
    if (!button) return;
    if (name === 'wheel') KartExtras.pickWheel(v);
    else if (name !== 'open') KartArt.pick(name, +v);
    playEffect('tick');
    show();
  });
  return { button };
})();
