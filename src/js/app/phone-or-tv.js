/* every game: on the TV or on this phone */
(function () {
  const P2T = {
    clue: 'tvclue',
    hang: 'tvhang',
    wordle: 'tvword',
    dots: 'tvdots',
    golf: 'tvgolf',
    bowl: 'tvbowl',
    tower: 'tvjenga',
    fish: 'tvfish',
    trail: 'tvcandy',
    battle: 'tvsea',
    cup: 'tvcup',
    archery: 'tvarch',
    bb: 'tvsnow',
    bingo: 'tvbingo',
    dg: 'draw',
    hockey: 'tvhockey',
    flick: 'tvflick',
    skee: 'tvskee',
    tilt: 'tvtilt',
    memory: 'tvmemory',
    gin: 'tvgin',
    simon: 'tvsimon',
    tanks: 'tanks',
    knock: 'tvknock',
    cornhole: 'tvcorn',
    rock: 'tvrock',
    derby: 'tvderby',
    qb: 'tvqb',
    soccer: 'retrosoccer',
    kart: 'tvkart',
    boxing: 'tvbox',
    slides: 'tvchutes',
    ice: 'tvice',
    surgeon: 'tvop',
    race: 'tvsorry',
    mtrain: 'tvdom',
    life: 'tvlife',
    who: 'tvwho',
    c4: 'tvc4',
    ttt: 'tvttt',
    uttt: 'tvuttt',
    rps: 'tvrps',
    mancala: 'tvmanc',
    ws: 'tvws',
    xword: 'tvxw',
    hoops: 'tvhoops',
    pong: 'tvpong',
    pool: 'tvpool',
    paint: 'tvpaint',
    bubble: 'tvarcade',
    stack: 'tvarcade',
    snake: 'tvarcade',
    hopper: 'tvarcade',
    roadhop: 'tvarcade',
    piano: 'tvarcade',
    pinball: 'tvarcade',
    diner: 'tvarcade',
    salon: 'tvarcade',
    paintrush: 'tvarcade',
    dance: 'tvarcade',
  };
  const T2P = {};
  for (const [p, t] of Object.entries(P2T)) if (t !== 'tvarcade' && !T2P[t]) T2P[t] = p;
  T2P.tvtennis = 'tennis';
  T2P.tvisland = 'isl';
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const TT = () => (window.GNTV && GNTV._T) || {};
  function title(k) {
    try {
      return (__G()[k] || {}).title || k;
    } catch (_) {
      return k;
    }
  }
  function __G() {
    try {
      return G;
    } catch (_) {
      return {};
    }
  }
  /* 1) phone start sheet: "<Game> on the TV" */
  function addTv() {
    const m = document.getElementById('modal');
    if (!m || m.hidden) return;
    const mk = (typeof ui !== 'undefined' && ui.modal) || '';
    const k = (mk.match(/^(?:vb-with-|new-)(.+)$/) || [])[1];
    if (!k || k === 'tennis' || !P2T[k] || !TT().url) return;
    const sh = m.querySelector('.sheet');
    if (!sh || sh.querySelector('.bothtv')) return;
    const arc = P2T[k] === 'tvarcade',
      t = esc(title(k));
    const b = `<button class="g3dbig bothtv" data-act="tv-open" data-tvk="${P2T[k]}"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>${arc ? 'Arcade Party on the TV' : t + ' on the TV'}</b><small>${arc ? 'Playing together? Everyone plays at once, with every screen on the TV.' : 'Playing together? Everyone plays on the TV with their phone.'}</small></span><i>›</i></button>`;
    const cl = sh.querySelector('button.link[data-act="close"]');
    if (cl) cl.insertAdjacentHTML('beforebegin', b);
    else sh.insertAdjacentHTML('beforeend', b);
  }
  try {
    around(renderModal, (next, ...args) => {
      const o = next(...args);
      try {
        addTv();
      } catch (e) {
        report(e);
      }
      return o;
    });
  } catch (e) {
    report(e);
  }
  /* 2) the "On the TV" row: ask where */
  function close() {
    const o = document.querySelector('.bothsh');
    if (o) o.remove();
  }
  function ask(tk, name) {
    close();
    const pk = T2P[tk],
      d = document.createElement('div');
    d.className = 'bothsh';
    d.innerHTML = `<div class="bsin" role="dialog" aria-modal="true"><h3>${esc(name)}</h3>
   <button class="g3dbig" data-both="tv"><span class="g3dic gic gic-tv"></span><span class="g3dtx"><b>Play on the TV</b><small>Playing together? Everyone plays on the TV with their phone.</small></span><i>›</i></button>
   <button class="g3dbig" data-both="ph"><span class="g3dic gic gic-ph"></span><span class="g3dtx"><b>Play on this phone</b><small>${tk === 'headsup' ? 'One phone passed around the room. No TV needed.' : pk ? 'Play alone against the computer, or with someone else, right here.' : 'Just you on this phone, against computer players. Needs the TV on.'}</small></span><i>›</i></button>
   <button class="link" data-both="x">Cancel</button></div>`;
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-both]');
      if (e.target === d) {
        close();
        return;
      }
      if (!b) return;
      const a = b.dataset.both;
      close();
      if (a === 'tv') GNTV.open(tk);
      else if (a === 'ph') GNBOTH.phone(tk);
    });
    document.body.appendChild(d);
    try {
      gnSfx('tap');
    } catch (e) {
      report(e);
    }
  }
  function phone(tk) {
    const pk = T2P[tk];
    try {
      gnSfx('start');
    } catch (e) {
      report(e);
    }
    if (tk === 'headsup' && window.GNHU) {
      GNHU.open();
      return;
    }
    if (pk === 'tennis' && window.GNTN3D) {
      GNTN3D.open();
      return;
    }
    if (pk === 'isl' && window.GNISL) {
      GNISL.open();
      return;
    }
    if (pk && __G()[pk]) {
      const e = document.createElement('button');
      e.dataset.act = 'new';
      e.dataset.k = pk;
      e.hidden = true;
      (document.querySelector('#view') || document.body).appendChild(e);
      e.click();
      e.remove();
      return;
    }
    const T = TT();
    if (!T.url) return;
    if (T.st === 'off') {
      try {
        toast('The TV is off right now. Turn it on to play this here.');
      } catch (e) {
        report(e);
      }
      return;
    }
    let seat = null;
    try {
      seat = me === 'p1' || me === 'p2' ? me : null;
    } catch (e) {
      report(e);
    }
    const u = new URL('/solo', T.url);
    if (seat) u.searchParams.set('seat', seat);
    u.searchParams.set('game', tk);
    u.searchParams.set('app', location.origin + location.pathname);
    location.href = u.href;
  }
  window.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('.tvg[data-act="tv-open"]');
      if (!b) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const nm = (b.querySelector('b') || b).textContent.replace(/^📺\s*/, '');
      ask(b.dataset.tvk, nm);
    },
    true,
  );
  window.GNBOTH = { ask, phone, P2T, T2P };
})();
