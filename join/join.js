/* The first screens of Lavi Games: welcome, log in, create account. Uses acct.js; the app hands over what it knows in ready. */
(function () {
  'use strict';
  const A = window.LaviAcct,
    PIC = 'join/',
    esc = s =>
      String(s == null ? '' : s).replace(
        /[&<>"]/g,
        c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
      );
  const MINE = ['gn-rooms', 'gn-room', 'gn-person', 'gn2-me', 'gn-off', 'gn-links', 'gn-join', 'gn-link-in'];
  const forgetGames = () => window.caches && caches.delete('gn-last').catch(error => report(error));
  let app = null,
    box = null,
    spareKey = null;
  const LOGO = '<span class="lj-logo"><img src="' + PIC + 'lavi.webp?v=2" alt="">Lavi Games</span>';
  const field = (id, label, attr, hint) =>
    `<label class="lj-f" for="lj-${id}">${label}</label><input class="lj-i" id="lj-${id}" ${attr} aria-describedby="lj-${id}-h"><p class="lj-h" id="lj-${id}-h">${hint || ''}</p>`;
  const nameBox = (value, max) =>
    field(
      'user',
      'Your name',
      `autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false" maxlength="${max}" enterkeyhint="next" value="${esc(value)}"`,
    );
  const passBox = (id, label, fresh) =>
    '<div class="lj-pw">' +
    field(
      id,
      label,
      `type="password" autocomplete="${fresh ? 'new-password' : 'current-password'}" maxlength="64" enterkeyhint="go"`,
      fresh ? 'At least 8 letters or numbers' : '',
    ) +
    `<button type="button" class="lj-eye" data-ljeye="${id}" aria-pressed="false">Show</button></div>`;
  const TAKEN = 'Someone already has that name. Add a letter or a number.';
  const err = '<p class="lj-err" role="alert"></p>';

  function show(html, cls) {
    if (!box) {
      box = document.createElement('div');
      box.id = 'lj';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', 'Lavi Games');
      document.body.appendChild(box);
    }
    box.onclick = null;
    box.className = cls || '';
    box.innerHTML = html;
    box.scrollTop = 0;
    document.documentElement.classList.add('lj-on');
  }
  function close() {
    if (box) box.remove();
    box = null;
    document.documentElement.classList.remove('lj-on');
  }
  const $ = s => box.querySelector(s),
    val = id => ($('#lj-' + id) || {}).value || '';
  function hint(id, text, bad) {
    const element = $('#lj-' + id + '-h');
    if (element) {
      element.textContent = text;
      element.className = 'lj-h' + (bad ? ' bad' : text && id === 'user' ? ' good' : '');
    }
  }

  /* Runs one button at a time and shows what went wrong in plain words */
  async function submit(work) {
    const element = $('.lj-go'),
      e = $('.lj-err'),
      label = element.textContent;
    if (element.disabled) return;
    element.disabled = true;
    element.textContent = 'One moment…';
    e.textContent = '';
    try {
      await work();
    } catch (error) {
      if (box && box.contains(element)) {
        element.disabled = false;
        element.textContent = label;
        e.textContent = error.message || 'That didn’t work. Try again.';
      }
    }
  }
  const onSubmit = f => {
    $('form').addEventListener('input', () => {
      $('.lj-err').textContent = '';
    });
    $('form').addEventListener('submit', event => {
      event.preventDefault();
      submit(f);
    });
  };

  function welcome(note) {
    show(`<div class="lj-top">${LOGO}<img class="lj-crew" src="${PIC}crew.webp?v=4" alt=""></div>
      <div class="lj-card"><h1>Welcome to Lavi Games</h1>${note ? `<p class="lj-note">${esc(note)}</p>` : ''}<button class="lj-b" data-lj="login">Log in</button><button class="lj-b soft" data-lj="new">Create account</button><p class="lj-s">You need an invite to create one.</p></div>`);
  }
  function needInvite() {
    show(`<div class="lj-bar"><button class="lj-back" data-lj="welcome" aria-label="Back"></button><h1>Create account</h1></div><div class="lj-top"><img class="lj-one" src="${PIC}one.webp?v=4" alt=""></div>
      <div class="lj-card"><h2>Open your invite first</h2><p class="lj-note">Tap the link a friend sent you, and you can make your account there. No link yet? Ask someone who plays to send you one.</p><button class="lj-b" data-lj="welcome">OK</button></div>`);
  }
  function login(back) {
    show(`<div class="lj-bar"><button class="lj-back" data-lj="${back || 'welcome'}" aria-label="Back"></button><h1>Log in</h1></div><div class="lj-top"><img class="lj-one" src="${PIC}two.webp?v=4" alt=""></div>
      <form class="lj-card" novalidate>${nameBox('', 15)}${passBox('pass', 'Password')}${err}<button class="lj-b lj-go">Log in</button><button type="button" class="lj-link" data-lj="forgot">Forgot your password?</button><button type="button" class="lj-link" data-lj="code">I have a code</button></form>`);
    onSubmit(async () => {
      const s = await A.login(val('user'), val('pass'));
      if (!s.pkey) {
        if (!app) throw new Error('Open your invite link once more to finish making this account.');
        s.pkey = await app.newKey(s.u);
        await A.finish(s, { pkey: s.pkey, name: app.name() });
        await app.retire(s.pkey, s.u);
      }
      if (app) await app.moveInvite(s.pkey);
      MINE.forEach(k => localStorage.removeItem(k));
      forgetGames();
      try {
        sessionStorage.removeItem('gn-active');
      } catch (error) {
        report(error);
      }
      try {
        localStorage.setItem('gn-tour-' + s.pkey, '1');
      } catch (error) {
        report(error);
      }
      location.hash = 'p=' + s.pkey;
      location.reload();
    });
    $('#lj-user').focus();
  }
  /* the 6 numbers from "Get code" on the player's other phone */
  function code() {
    show(`<div class="lj-bar"><button class="lj-back" data-lj="login" aria-label="Back"></button><h1>Use a code</h1></div><div class="lj-top"><img class="lj-one" src="${PIC}two.webp?v=4" alt=""></div>
      <form class="lj-card" novalidate>${field('code', 'Your code', 'inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123 456" enterkeyhint="go"', 'On your other phone, open People and tap Get code.')}${err}<button class="lj-b lj-go">Sign in</button></form>`);
    onSubmit(async () => {
      const wrong = await window.LaviNav.useCode(val('code'));
      if (wrong) throw new Error(wrong);
    });
    $('#lj-code').focus();
  }
  function forgot() {
    show(`<div class="lj-bar"><button class="lj-back" data-lj="login" aria-label="Back"></button><h1>Forgot your password?</h1></div><div class="lj-top"><img class="lj-one" src="${PIC}two.webp?v=4" alt=""></div>
      <div class="lj-card"><h2>Ask a friend for a new link</h2><p class="lj-note">Any friend you play with can open People, tap your name and send you a new sign-in link. It opens your games with them again, and you pick a new name and password.</p><button class="lj-b" data-lj="login">Back to log in</button></div>`);
  }
  function create(opt) {
    opt = opt || {};
    const fresh = opt.fresh;
    show(`${fresh ? '' : '<div class="lj-bar"><button class="lj-back" data-lj="close" aria-label="Back"></button><h1>Your account</h1></div>'}<div class="lj-top small">${fresh ? LOGO + `<img class="lj-one" src="${PIC}one.webp?v=4" alt="">` : `<div class="lj-one lj-me">${app.figure()}</div>`}</div>
      <form class="lj-card" novalidate><h1>${fresh && (opt.by || !app.name()) ? 'You’re invited to play' : 'Add a password'}</h1>${fresh && opt.by ? `<p class="lj-note">${esc(opt.by)} is waiting for you. Lavi Games is 80 games to play together on your phones or the TV.</p>` : fresh ? '' : '<p class="lj-note">Then you can log in on any phone with your name. Your games, coins and character stay the same.</p>'}
      ${nameBox(/^Player [12]$/.test(app.name()) ? '' : app.name().slice(0, 12), 12)}${passBox('pass', 'Password', true)}${err}<button class="lj-b lj-go">${fresh ? 'Create account' : 'Save'}</button>${fresh ? '<p class="lj-s">Have an account? <button type="button" class="lj-link in" data-lj="login-invite">Log in</button></p>' : ''}</form>`);
    let t = 0,
      n = 0;
    const check = () => {
      clearTimeout(t);
      const u = val('user'),
        bad = A.nameProblem(u),
        my = ++n;
      hint('user', '');
      if (u)
        t = setTimeout(async () => {
          if (bad) return hint('user', bad, 1);
          try {
            const x = await A.taken(u);
            if (my === n && box) hint('user', x ? TAKEN : 'This name is free. You log in with it too.', x);
          } catch (error) {
            report(error);
          }
        }, 450);
    };
    $('#lj-user').addEventListener('input', check);
    check();
    onSubmit(async () => {
      const name = val('user').replace(/\s+/g, ' ').trim();
      if (!name) throw new Error('Type your name first.');
      if (A.nameProblem(name)) throw new Error(A.nameProblem(name));
      if (A.passProblem(val('pass'))) throw new Error(A.passProblem(val('pass')));
      const u = A.clean(name);
      if (await A.taken(u)) throw new Error(TAKEN);
      if (name !== app.name()) await app.setName(name);
      spareKey = spareKey || (await app.newKey(u));
      await A.create(u, val('pass'), { pkey: spareKey, name });
      await app.retire(spareKey, u);
      spareKey = null;
      app.done();
      if (fresh) look();
      else close();
    });
  }
  /* Four ready-made characters, so a new player is in within a tap. Everything can be changed later. */
  const LOOKS = [
    { hairstyle: 'mQuiff', hair: 'chestnut', top: 'hoodie', topcol: 'black', eye: 'hazel', skin: 'amber' },
    { hairstyle: 'pLongStraight', hair: 'darkbrown', top: 'hoodie', topcol: 'white', eye: 'green', skin: 'warm_beige' },
    { hairstyle: 'pBlondeBob', hair: 'copper', top: 'hoodie', topcol: 'sky', eye: 'blue', skin: 'rosy' },
    { hairstyle: 'mTwists', hair: 'black', top: 'hoodie', topcol: 'teal', eye: 'brown', skin: 'deep' },
  ];
  function look(pick) {
    const n = pick || 0;
    show(`<div class="lj-bar lj-in"><h1>Hi ${esc(app.name())}, pick a look</h1></div><div class="lj-look"><div class="lj-big"><img src="${PIC}look${n + 1}.webp?v=4" alt=""></div><div class="lj-four" role="group" aria-label="Looks">${LOOKS.map((_, i) => `<button data-ljlook="${i}" aria-label="Look ${i + 1}" aria-pressed="${i === n}"><img src="${PIC}look${i + 1}.webp?v=3" alt=""></button>`).join('')}</div>
      <button class="lj-b plain" data-ljgo="edit">Change hair, face and clothes</button><span class="lj-gap"></span><button class="lj-b" data-ljgo="play">Start playing</button></div>`);
    box.onclick = e => {
      const element = e.target.closest('[data-ljlook]'),
        g = e.target.closest('[data-ljgo]');
      if (element) {
        const i = +element.dataset.ljlook;
        look(i);
        $(`[data-ljlook="${i}"]`).focus();
      } else if (g) {
        close();
        app.setLook(LOOKS[n], g.dataset.ljgo === 'edit');
      }
    };
  }
  function password() {
    show(
      `<div class="lj-bar"><button class="lj-back" data-lj="close" aria-label="Back"></button><h1>Change password</h1></div><form class="lj-card alone" novalidate>${passBox('old', 'Password now')}${passBox('pass', 'New password', true)}${err}<button class="lj-b lj-go">Save</button></form>`,
    );
    onSubmit(async () => {
      await A.changePassword(val('old'), val('pass'));
      close();
      app.toast('Password changed');
    });
  }
  async function logout() {
    if (app) await app.leave();
    A.forget();
    MINE.forEach(k => localStorage.removeItem(k));
    forgetGames();
    try {
      sessionStorage.removeItem('gn-active');
    } catch (error) {
      report(error);
    }
    location.href = location.pathname + location.search;
  }
  const GO = {
    login: () => login(),
    'login-invite': () => login('create'),
    create: () => create({ fresh: 1, by: app && app.by() }),
    new: needInvite,
    welcome: () => welcome(),
    forgot,
    code,
    close,
    password,
    logout,
    add: addFriend,
    account: () => create(),
  };
  document.addEventListener(
    'click',
    event => {
      const eye = event.target.closest && event.target.closest('[data-ljeye]');
      if (eye) {
        const i = $('#lj-' + eye.dataset.ljeye),
          on = i.type === 'password';
        i.type = on ? 'text' : 'password';
        eye.textContent = on ? 'Hide' : 'Show';
        eye.setAttribute('aria-pressed', on);
        return;
      }
      const button = event.target.closest && event.target.closest('[data-lj]');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      GO[button.dataset.lj]();
    },
    true,
  );

  /* Friends by name. An ask waits in the other player's private inbox; their yes comes back to ours. */
  let inbox = [];
  async function checkInbox() {
    if (!A.me() || !app) return;
    let list;
    try {
      list = await A.asks();
    } catch (_) {
      return;
    }
    for (const a of list.filter(a => a.yes)) {
      try {
        if (await app.gotYes(a)) app.toast(a.name + ' said yes. You can play now.');
      } catch (error) {
        report(error); // no connection: their yes stays in the inbox for the next time
        continue;
      }
      await A.dropAsk(a.id).catch(() => {});
    }
    const had = inbox.length;
    inbox = list.filter(a => !a.yes && a.room);
    if (inbox.length > had) app.toast(inbox[inbox.length - 1].name + ' wants to play with you. Open People to answer.');
    if (inbox.length || had) app.redraw();
  }
  async function answer(id, yes) {
    const a = inbox.find(x => x.id === id);
    if (!a) return;
    inbox = inbox.filter(x => x !== a);
    app.redraw();
    try {
      if (yes) {
        await app.accept(a);
        await A.ask(a.u, { name: app.name(), room: a.room, yes: 1 });
        app.toast('You and ' + a.name + ' can play now.');
      }
      await A.dropAsk(id);
    } catch (error) {
      inbox.push(a);
      app.redraw();
      app.toast(error.message);
    }
  }
  function addFriend() {
    show(
      `<div class="lj-bar"><button class="lj-back" data-lj="close" aria-label="Back"></button><h1>Add a friend</h1></div><form class="lj-card alone" novalidate>${field('user', 'Their name', 'autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" maxlength="16" enterkeyhint="send"', 'They get to say yes or no.')}${err}<button class="lj-b lj-go">Ask to play</button></form>`,
    );
    onSubmit(async () => {
      const u = A.clean(val('user'));
      if (A.nameProblem(u)) throw new Error('Type their name.');
      const to = await A.find(u);
      if (await app.playsWith(u)) throw new Error('You already play with ' + to.name + '.');
      const room = await app.newFriendKey(u, to.name);
      await A.ask(u, { name: app.name(), room });
      close();
      app.toast('Asked ' + to.name + '. You’ll see them here when they say yes.');
    });
    $('#lj-user').focus();
  }
  function people() {
    if (!A.me()) return '';
    return inbox.length
      ? '<h2 class="hs">Wants to play with you</h2><div class="plist lj-asks">' +
          inbox
            .map(
              a =>
                `<div class="prow"><div class="ptx"><b>${esc(a.name)}</b>${A.clean(a.name) === a.u ? '' : `<small>${esc(a.u)}</small>`}</div><button class="btn sm" data-ljask="${esc(a.id)}" data-yes="1">Yes</button><button class="btn ghost sm" data-ljask="${esc(a.id)}">No</button></div>`,
            )
            .join('') +
          '</div>'
      : '';
  }
  document.addEventListener(
    'click',
    event => {
      const button = event.target.closest && event.target.closest('[data-ljask]');
      if (button) {
        event.preventDefault();
        event.stopPropagation();
        answer(button.dataset.ljask, !!button.dataset.yes);
      }
    },
    true,
  );

  /* called once the app knows who is on this phone */
  function ready(a) {
    app = a;
    if (a.isNew() && !A.me()) create({ fresh: 1, by: a.by() });
    checkInbox();
    document.addEventListener('visibilitychange', () => document.hidden || checkInbox());
  }
  /* the name to log in with: the player's own name, except for accounts made when the two could differ */
  const loginName = () => (A.clean(app && app.name()) === A.me().u ? app.name() : A.me().u);
  const settings = () =>
    A.me()
      ? ['Log in on any phone as ' + esc(loginName()), '<button class="btn ghost" data-lj="password">Change</button>']
      : ['Add one to log in on any phone', '<button class="btn ghost" data-lj="account">Add</button>'];

  window.LaviJoin = { welcome, ready, settings, loginName, people, checkInbox, signedIn: () => !!A.me() };
})();
