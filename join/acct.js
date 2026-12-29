/*
 * Lavi Games accounts: a name and a password. The name players see is also the name they log in with.
 *    The password goes straight to Google's sign-in service (Firebase Authentication) and is never
 *    stored by the app.
 *    That service names accounts by e-mail address, so a name is sent as
 *    <name>@<project>.firebaseapp.com. Nobody sees or types it.
 */
(function () {
  'use strict';
  const firebaseTools = () => window.firebaseTools || {},
    DOMAIN = () => firebaseTools().projectId + '.firebaseapp.com',
    KEY = 'lavi-acct';
  const authService = p =>
    (firebaseTools().emuAuth
      ? firebaseTools().emuAuth + '/identitytoolkit.googleapis.com'
      : 'https://identitytoolkit.googleapis.com') +
    '/v1/' +
    p +
    '?key=' +
    firebaseTools().apiKey;
  const TOKEN = () =>
    (firebaseTools().emuAuth
      ? firebaseTools().emuAuth + '/securetoken.googleapis.com'
      : 'https://securetoken.googleapis.com') +
    '/v1/token?key=' +
    firebaseTools().apiKey;
  const DOCS = p =>
    (firebaseTools().emuDb || 'https://firestore.googleapis.com') +
    '/v1/projects/' +
    firebaseTools().projectId +
    '/databases/(default)/documents/' +
    p;

  const SAY = {
    offline: 'No connection. Check your internet and try again.',
    taken: 'Someone already has that name. Add a letter or a number.',
    wrong: 'That name and password don’t match.',
    many: 'Too many tries. Wait a few minutes, then try again.',
    weak: 'Use at least 8 letters or numbers.',
    off: 'Accounts aren’t switched on yet.',
    other: 'That didn’t work. Try again.',
  };
  class AccountError extends Error {
    constructor(code) {
      super(SAY[code] || SAY.other);
      this.code = code;
    }
  }
  const CODES = [
    [/EMAIL_EXISTS/, 'taken'],
    [/EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_LOGIN_CREDENTIALS|USER_DISABLED|INVALID_EMAIL/, 'wrong'],
    [/TOO_MANY/, 'many'],
    [/WEAK_PASSWORD/, 'weak'],
    [/CONFIGURATION_NOT_FOUND|OPERATION_NOT_ALLOWED/, 'off'],
  ];

  async function call(url, opt) {
    let game;
    try {
      game = await fetch(url, opt);
    } catch (_) {
      throw new AccountError('offline');
    }
    if (game.status === 404 && opt.missing) return null;
    const j = await game.json().catch(() => ({}));
    if (game.ok) return j;
    const msg = String((j.error && (j.error.message || j.error.status || j.error)) || game.status),
      hit = CODES.find(c => c[0].test(msg));
    throw Object.assign(new AccountError(hit ? hit[1] : 'other'), { detail: msg });
  }
  const post = (url, body) =>
    call(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

  /* Small Firestore records: strings and numbers only */
  const pack = o => ({
    fields: Object.fromEntries(
      Object.entries(o).map(([k, v]) => [
        k,
        typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) },
      ]),
    ),
  });
  const unpack = d =>
    d &&
    Object.fromEntries(
      Object.entries(d.fields || {}).map(([k, v]) => [k, 'integerValue' in v ? +v.integerValue : v.stringValue]),
    );
  const head = t => Object.assign({ 'content-type': 'application/json' }, t ? { authorization: 'Bearer ' + t } : {});
  const read = async (p, t) => unpack(await call(DOCS(p), { headers: head(t), missing: true }));
  const write = (p, o, t) => call(DOCS(p), { method: 'PATCH', headers: head(t), body: JSON.stringify(pack(o)) });

  /* How a name is kept for logging in: "Mary Ann" and "maryann" are the same person */
  const clean = name =>
    String(name || '')
      .normalize('NFD')
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');
  function nameProblem(u) {
    if (clean(u).length < 2) return 'Use at least 2 letters or numbers.';
    if (String(u).trim().length > 15) return 'Use a shorter name.';
    return '';
  }
  const passProblem = p => (String(p || '').length < 8 ? SAY.weak : '');

  function saved() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch (_) {
      return null;
    }
  }
  function save(a) {
    try {
      a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY);
    } catch (error) {
      report(error);
    }
  }
  const mail = u => clean(u) + '@' + DOMAIN();

  const taken = async u => !!(await read('unames/' + clean(u)));
  async function claim(s, person) {
    await write('unames/' + s.u, { uid: s.uid, name: person.name || s.u }, s.token);
    await write('acct/' + s.uid, { u: s.u, pkey: person.pkey, at: Date.now() }, s.token);
  }
  const session = (u, j) => {
    const s = { u: clean(u), uid: j.localId, rt: j.refreshToken };
    save(s);
    return Object.assign({ token: j.idToken }, s);
  };

  /* person = { pkey, name }: the secret key of the player's saved record */
  async function create(u, pass, person) {
    const bad = nameProblem(u) || passProblem(pass);
    if (bad) throw Object.assign(new AccountError('other'), { message: bad });
    if (await taken(u)) throw new AccountError('taken');
    const s = session(
      u,
      await post(authService('accounts:signUp'), { email: mail(u), password: pass, returnSecureToken: true }),
    );
    await claim(s, person);
    return s;
  }
  /* returns { u, uid, token, pkey }; pkey is null if making the account was cut off half way, and finish completes it */
  async function login(u, pass) {
    if (nameProblem(u) || !pass) throw new AccountError('wrong');
    const j = await post(authService('accounts:signInWithPassword'), {
      email: mail(u),
      password: pass,
      returnSecureToken: true,
    });
    const rec = await read('acct/' + j.localId, j.idToken);
    return Object.assign(session(u, j), { pkey: (rec && rec.pkey) || null });
  }
  const finish = claim;
  async function token() {
    const s = saved();
    if (!s) return null;
    const j = await post(TOKEN(), { grant_type: 'refresh_token', refresh_token: s.rt });
    if (j.refresh_token && j.refresh_token !== s.rt) save(Object.assign(s, { rt: j.refresh_token }));
    return j.id_token;
  }
  async function changePassword(old, next) {
    const s = saved(),
      bad = passProblem(next);
    if (!s) throw new AccountError('wrong');
    if (bad) throw new AccountError('weak');
    const j = await post(authService('accounts:signInWithPassword'), {
      email: mail(s.u),
      password: old,
      returnSecureToken: true,
    });
    session(
      s.u,
      await post(authService('accounts:update'), { idToken: j.idToken, password: next, returnSecureToken: true }),
    );
  }

  /* Friends: ask by name, the other person says yes */
  async function find(u) {
    const to = await read('unames/' + clean(u));
    if (!to)
      throw Object.assign(new AccountError('other'), { message: 'Nobody has that name. Check how they spell it.' });
    if (to.uid === saved().uid) throw Object.assign(new AccountError('other'), { message: 'That’s you.' });
    return to;
  }
  async function ask(u, note) {
    const s = saved(),
      to = await find(u);
    await write('acct/' + to.uid + '/asks/' + s.uid, Object.assign({ u: s.u, at: Date.now() }, note), await token());
    return to;
  }
  async function asks() {
    const s = saved();
    if (!s) return [];
    const j = await call(DOCS('acct/' + s.uid + '/asks'), { headers: head(await token()) });
    return (j.documents || []).map(d => Object.assign({ id: d.name.split('/').pop() }, unpack(d)));
  }
  async function dropAsk(id) {
    const s = saved();
    await call(DOCS('acct/' + s.uid + '/asks/' + id), { method: 'DELETE', headers: head(await token()) });
  }

  window.LaviAcct = {
    create,
    login,
    finish,
    taken,
    token,
    changePassword,
    find,
    ask,
    asks,
    dropAsk,
    clean,
    nameProblem,
    passProblem,
    me: saved,
    forget: () => save(null),
  };
})();
