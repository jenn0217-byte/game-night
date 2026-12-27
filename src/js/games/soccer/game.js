/*
 * Retro Soccer v1: plays like Retro Goal. Landscape angled pitch, highlights only (one chance at a
 * time), drag anywhere to aim a pass or shot, flick to slide tackle, set pieces, GOAL! + replay.
 * Season vs the computer and live on two phones (one attacks, the other defends each chance). The TV
 * builds its engine from this file (tools/build_rs.py).
 */
try {
  (() => {
    const Z = ARC.soccer;
    if (!Z) return;
    const PX = 2.4,
      BH = 240,
      L = 105,
      WD = 68,
      SQ = 0.46,
      MID = WD / 2,
      GW = 7.32,
      G0 = MID - GW / 2,
      G1 = MID + GW / 2,
      GH = 2.44,
      MX = 14,
      MY = 18;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
      hyp = Math.hypot,
      rnd0 = Math.random;
    const KITS = [
      ['#D7263D', '#FFFFFF', '#D7263D'],
      ['#1D4ED8', '#FFFFFF', '#1D4ED8'],
      ['#F4F4F4', '#1E2233', '#F4F4F4'],
      ['#FFD60A', '#1E2233', '#FFD60A'],
      ['#16A34A', '#FFFFFF', '#16A34A'],
      ['#7C3AED', '#F4F4F4', '#7C3AED'],
      ['#F97316', '#1E2233', '#F97316'],
      ['#111827', '#111827', '#E5E7EB'],
      ['#06B6D4', '#0E3A4A', '#06B6D4'],
      ['#EC4899', '#FFFFFF', '#EC4899'],
    ];
    const NM = [
      'EVANS',
      'KAI',
      'ROSA',
      'MAYA',
      'LEO',
      'SKYE',
      'NIA',
      'JACK',
      'LILY',
      'IMANI',
      'OWEN',
      'ZOE',
      'DEV',
      'ARI',
      'SOL',
      'BEA',
      'MILO',
      'IVY',
      'REX',
      'TESS',
      'HANK',
      'RORY',
      'WALT',
      'MEI',
      'TYLER',
      'GRACE',
      'MATEO',
      'ZURI',
      'FRANK',
      'JUNE',
      'OTTO',
      'PIA',
    ];
    const SKIN = ['#F1C7A5', '#D9A07A', '#A86B45', '#6E4329', '#F3D2B8'],
      HAIR = ['#2B1B12', '#5A3A22', '#C9A15A', '#111', '#8B3A1A'];
    /* 4-4-2, as fractions of the half the team defends (x from own goal, y across) */
    const FORM = [
      ['G', 0.03, 0.5],
      ['D', 0.2, 0.14],
      ['D', 0.17, 0.38],
      ['D', 0.17, 0.62],
      ['D', 0.2, 0.86],
      ['M', 0.4, 0.13],
      ['M', 0.37, 0.38],
      ['M', 0.37, 0.62],
      ['M', 0.4, 0.87],
      ['F', 0.55, 0.4],
      ['F', 0.55, 0.6],
    ];
    const LSJ = (k, d) => ({
      get() {
        try {
          return JSON.parse(localStorage.getItem(k) || 'null') || d();
        } catch (_) {
          return d();
        }
      },
      set(o) {
        try {
          localStorage.setItem(k, JSON.stringify(o));
        } catch (e) {
          report(e);
        }
      },
    });
    /*ART*/
    const RSART = {
      faces: 'gi/8fbe60251db8a9.png?v=1',
      crowd: 'gi/881328b054fed7.png?v=1',
      trophy: 'gi/f5e58936fe197e.png?v=1',
      goal: 'gi/680616859da231.png?v=1',
    };
    const RSIMG = {};
    Object.keys(RSART).forEach(k => {
      try {
        const i = new Image();
        i.src = RSART[k];
        RSIMG[k] = i;
      } catch (e) {
        report(e);
      }
    });
    const rsImg = k => {
      const i = RSIMG[k];
      return i && i.complete && i.naturalWidth ? i : null;
    };
    const TIPK = LSJ('gn-rs-tips', () => ({})),
      WXK = LSJ('gn-rs-wx', () => ({ w: 'random' })),
      KITK = LSJ('gn-rs-kit', () => ({ k: 0 })),
      RECK = LSJ('gn-rs-rec', () => ({}));
    const wxPick = w => {
      w = w || WXK.get().w || 'random';
      if (w !== 'random') return w;
      const r = rnd0();
      return r < 0.5 ? 'clear' : r < 0.67 ? 'rain' : r < 0.84 ? 'snow' : 'night';
    };
    let gnFxS = (n, o) => {
        try {
          gnFx(n, o);
        } catch (e) {
          report(e);
        }
      },
      HAP = k => {
        try {
          gnImpact && gnImpact(k);
        } catch (e) {
          report(e);
        }
      };
    const geo = S => {
      if (innerWidth > innerHeight) {
        let vis = S.H;
        try {
          const cv = document.getElementById('arccv');
          vis = Math.min(S.H, (innerHeight - cv.getBoundingClientRect().top) / ARS.k);
        } catch (e) {
          report(e);
        }
        const k = vis / 100;
        return { rot: 0, W: 100 / k, k };
      }
      return { rot: 1, W: S.H, k: 1 };
    };
    const toL = (S, p) => {
      const G = geo(S);
      return G.rot ? { x: p.y, y: 100 - p.x } : { x: p.x / G.k, y: p.y / G.k };
    };
    const T = (b, s, x, y, sz, col, al, sh) => {
      b.font = `${sz}px PS2P`;
      b.textAlign = al || 'left';
      b.textBaseline = 'middle';
      if (sh) {
        b.fillStyle = sh;
        b.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
      }
      b.fillStyle = col;
      b.fillText(s, Math.round(x), Math.round(y));
    };
    const abbr = n =>
      String(n || 'YOU')
        .replace(/[^A-Za-z ]/g, '')
        .trim()
        .slice(0, 3)
        .toUpperCase() || 'YOU';
    const dirOf = (S, t) => ((t === 0) === (S.half === 1) ? 1 : -1),
      goalX = (S, t) => (dirOf(S, t) > 0 ? L : 0);
    const VWm = S => S.FBW / S.PPM;
    const HOME = (S, p, bx, by, A) => {
      const d = dirOf(S, p.t),
        own = d > 0 ? 0 : L;
      if (p.r === 'G') return [own + d * p.fx0 * L, p.fy0 * WD];
      const att = p.t === A;
      let hx =
          bx -
          d * (att ? 3 : 13) +
          d * (p.fx0 - 0.37) * L * 0.72 +
          (att ? d * (p.r === 'F' ? 9 : p.r === 'M' ? 3 : -2) : 0),
        hy = MID + (p.fy0 - 0.5) * WD * 0.74 + (by - MID) * 0.38;
      if (d > 0) hx = Math.max(hx, own + 5 + p.fx0 * 20);
      else hx = Math.min(hx, own - 5 - p.fx0 * 20);
      return [clamp(hx, 3, L - 3), clamp(hy, 3, WD - 3)];
    };
    Z.title = 'Retro Soccer';
    try {
      G.soccer.title = 'Retro Soccer';
      G.soccer.blurb = 'Retro Goal style. Pass, shoot, slide tackle. Play a season or live.';
    } catch (e) {
      report(e);
    }
    Z.how =
      'Turn your phone sideways. One chance at a time. Attacking: drag anywhere to aim (longer = harder), let go to pass or shoot; double tap for a quick shot; a quick swipe dribbles. Defending: drag to run, flick at the ball to slide tackle (not from behind!). Free kicks, corners and penalties use the same drag.';
    Z.rules = [
      'Turn your phone sideways.',
      'Matches are highlights: about 5 chances each. The clock jumps between them.',
      'Attacking: drag anywhere to aim. The dotted line shows where the ball goes; a longer drag kicks harder. Let go to pass or shoot.',
      'Double tap for a quick shot. A short quick swipe dribbles past a man.',
      'Time slows while you aim, but defenders still close in.',
      'Defending: you control the yellow-ringed player. Drag to run, flick toward the ball to slide tackle. Tackles from behind are fouls (yellow, then red).',
      'Fouls in the box are penalties. Drag to aim the kick; as keeper, tap the side to dive.',
      'Live: both phones at once. Whoever has the chance attacks, the other defends. A tie goes to penalties.',
      'Weather: rain makes the ball skid, snow slows everyone, night uses floodlights.',
    ];
    /* sprites */
    const SC = {};
    function spr(kit, sk, hr, fr, flip, gk) {
      const key = kit.join() + sk + hr + fr + (flip ? 1 : 0) + (gk ? 1 : 0);
      if (SC[key]) return SC[key];
      const o = document.createElement('canvas');
      o.width = 8;
      o.height = 14;
      const c = o.getContext('2d');
      const px = (x, y, col, w, h) => {
        c.fillStyle = col;
        c.fillRect(flip ? 8 - x - (w || 1) : x, y, w || 1, h || 1);
      };
      const sh = gk ? '#2E2E2E' : kit[0],
        st = gk ? '#2E2E2E' : kit[1],
        so = gk ? '#2E2E2E' : kit[2];
      px(2, 0, hr, 4, 1);
      px(2, 1, hr, 1, 1);
      px(3, 1, sk, 3, 2);
      px(2, 2, sk, 1, 1);
      px(5, 1, hr, 1, 1);
      px(2, 3, sh, 4, 4);
      px(3, 3, gk ? '#555' : kit[1], 2, 1);
      px(1, 4, fr === 2 ? sk : sh, 1, 2);
      px(6, 4, fr === 1 ? sk : sh, 1, 2);
      px(1, 6, sk);
      px(6, 6, sk);
      px(4, 3, 'rgba(0,0,0,.15)');
      px(2, 7, st, 4, 2);
      if (fr === 0) {
        px(2, 9, sk, 1, 2);
        px(5, 9, sk, 1, 2);
        px(2, 11, so, 1, 2);
        px(5, 11, so, 1, 2);
        px(2, 13, '#111', 2, 1);
        px(5, 13, '#111', 2, 1);
      } else if (fr === 1) {
        px(2, 9, sk, 1, 2);
        px(5, 9, sk, 1, 1);
        px(6, 10, so, 1, 2);
        px(1, 11, so, 1, 2);
        px(1, 13, '#111', 2, 1);
        px(6, 12, '#111', 2, 1);
      } else {
        px(5, 9, sk, 1, 2);
        px(2, 9, sk, 1, 1);
        px(1, 10, so, 1, 2);
        px(6, 11, so, 1, 2);
        px(6, 13, '#111', 2, 1);
        px(1, 12, '#111', 2, 1);
      }
      return (SC[key] = o);
    }
    /* pitch cache */
    let PC = null,
      PCk = '';
    function pitch(PPM) {
      const key = PPM.toFixed(2) + (rsImg('crowd') ? 'c' : '');
      if (PC && PCk === key) return PC;
      PCk = key;
      const w = Math.round((L + 2 * MX) * PPM),
        h = Math.round((WD + 2 * MY) * PPM * SQ),
        o = document.createElement('canvas');
      o.width = w;
      o.height = h;
      const c = o.getContext('2d');
      c.imageSmoothingEnabled = false;
      const X = x => Math.round((x + MX) * PPM),
        Y = y => Math.round((y + MY) * PPM * SQ);
      c.fillStyle = '#2E8F1E';
      c.fillRect(0, 0, w, h);
      c.save();
      c.beginPath();
      c.rect(X(-7), Y(-2.2), X(L + 7) - X(-7), Y(WD + 3) - Y(-2.2));
      c.clip();
      for (let r = 80, i = 0; r > 0; r -= 4.4, i++) {
        c.fillStyle = i % 2 ? '#3FAE29' : '#48BC30';
        c.beginPath();
        c.ellipse(X(L / 2), Y(MID), r * PPM, r * PPM * SQ, 0, 0, 7);
        c.fill();
      }
      c.restore();
      /* crowd and ad boards along the far touchline */
      c.fillStyle = '#5B4636';
      c.fillRect(0, 0, w, Y(-4.6));
      let s = 11;
      const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const CI = rsImg('crowd');
      if (CI) {
        const hh = Y(-4.6),
          ww = Math.round((CI.width * hh) / CI.height);
        for (let x = 0; x < w; x += ww) c.drawImage(CI, x, 0, ww, hh);
        c.fillStyle = 'rgba(0,0,0,.18)';
        c.fillRect(0, 0, w, hh);
      } else
        for (let y = 2; y < Y(-5.2); y += 3)
          for (let x = y % 6 ? 1 : 0; x < w; x += 3) {
            const r = R();
            c.fillStyle =
              r < 0.16
                ? '#E9E2D0'
                : r < 0.3
                  ? '#C0392B'
                  : r < 0.42
                    ? '#2E5AAC'
                    : r < 0.52
                      ? '#F2C14E'
                      : r < 0.62
                        ? '#222'
                        : r < 0.7
                          ? '#E8A0B4'
                          : '#7A6250';
            c.fillRect(x, y, 2, 2);
          }
      c.fillStyle = '#2A2F3A';
      c.fillRect(0, Y(-4.6), w, Y(-2.6) - Y(-4.6));
      for (let x = 0, i = 0; x < w; x += Math.round(16 * PPM), i++) {
        c.fillStyle = i % 2 ? '#C81E3A' : '#1E3A8A';
        c.fillRect(x, Y(-4.4), Math.round(16 * PPM) - 2, Y(-2.8) - Y(-4.4));
        c.font = '6px PS2P';
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.fillText(
          i % 3 === 0 ? 'LAVI GAMES' : i % 3 === 1 ? 'GOAL!' : 'PLAY TOGETHER',
          x + 8 * PPM,
          Math.round((Y(-4.4) + Y(-2.8)) / 2) + 1,
        );
      }
      c.fillStyle = '#8A6A4A';
      c.fillRect(0, Y(WD + 3), w, h - Y(WD + 3));
      c.fillStyle = '#2E8F1E';
      c.fillRect(0, Y(WD + 2.2), w, Y(WD + 3) - Y(WD + 2.2));
      /* lines */
      c.strokeStyle = '#F2F7EE';
      c.lineWidth = Math.max(1, Math.round(PPM * 0.14));
      const ln = (a, b, cc, d) => {
        c.beginPath();
        c.moveTo(X(a), Y(b));
        c.lineTo(X(cc), Y(d));
        c.stroke();
      };
      c.strokeRect(X(0), Y(0), X(L) - X(0), Y(WD) - Y(0));
      ln(L / 2, 0, L / 2, WD);
      c.beginPath();
      c.ellipse(X(L / 2), Y(MID), 9.15 * PPM, 9.15 * PPM * SQ, 0, 0, 7);
      c.stroke();
      [
        [0, 1],
        [L, -1],
      ].forEach(([gx, s]) => {
        c.strokeRect(
          Math.min(X(gx), X(gx + s * 16.5)),
          Y(MID - 20.16),
          Math.abs(X(gx + s * 16.5) - X(gx)),
          Y(MID + 20.16) - Y(MID - 20.16),
        );
        c.strokeRect(
          Math.min(X(gx), X(gx + s * 5.5)),
          Y(MID - 9.16),
          Math.abs(X(gx + s * 5.5) - X(gx)),
          Y(MID + 9.16) - Y(MID - 9.16),
        );
        c.fillStyle = '#F2F7EE';
        c.fillRect(X(gx + s * 11) - 1, Y(MID) - 1, 3, 2);
        c.beginPath();
        c.ellipse(
          X(gx + s * 11),
          Y(MID),
          9.15 * PPM,
          9.15 * PPM * SQ,
          0,
          s > 0 ? -0.93 : Math.PI - 0.93,
          s > 0 ? 0.93 : Math.PI + 0.93,
        );
        c.save();
        c.beginPath();
        c.rect(s > 0 ? X(gx + 16.5) : 0, 0, s > 0 ? w : X(gx - 16.5), h);
        c.clip();
        c.beginPath();
        c.ellipse(X(gx + s * 11), Y(MID), 9.15 * PPM, 9.15 * PPM * SQ, 0, 0, 7);
        c.stroke();
        c.restore();
      });
      c.fillStyle = '#F2F7EE';
      c.fillRect(X(L / 2) - 1, Y(MID) - 1, 3, 2);
      [
        [0, 0],
        [L, 0],
        [0, WD],
        [L, WD],
      ].forEach(([x, y]) => {
        c.fillStyle = '#ddd';
        c.fillRect(X(x), Y(y) - Math.round(PPM * 1.3), 1, Math.round(PPM * 1.3));
        c.fillStyle = '#E4002B';
        c.fillRect(X(x) + 1, Y(y) - Math.round(PPM * 1.3), 4, 3);
      });
      return (PC = o);
    }
    /* state */
    const mkTeam = (S, t, kit, names, str) =>
      FORM.map((f, i) => ({
        i: t * 11 + i,
        t,
        r: f[0],
        fx0: f[1],
        fy0: f[2],
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        fa: 1,
        nm: names[i],
        sk: SKIN[(i * 3 + t) % 5],
        hr: HAIR[(i * 7 + t * 2) % 5],
        spd: clamp(Math.round(str + (f[0] === 'F' ? 1 : f[0] === 'D' ? -0.5 : 0) + ((i % 3) - 1) * 0.5), 1, 5),
        drb: clamp(Math.round(str + (f[0] === 'F' ? 0.5 : 0)), 1, 5),
        tck: clamp(Math.round(str + (f[0] === 'D' ? 1 : 0)), 1, 5),
        tec: clamp(Math.round(str), 1, 5),
        sl: 0,
        sdx: 0,
        sdy: 0,
        dn: 0,
        yc: 0,
        off: 0,
        kit,
      }));
    Z.init = function (S) {
      this.view(S);
      let cfg = null;
      try {
        cfg = ARS && ARS.rsm;
      } catch (e) {
        report(e);
      }
      cfg = cfg || { mode: 'quick' };
      S.cfg = cfg;
      S.tv = !!cfg.tv;
      S.live = cfg.mode === 'live';
      const my = cfg.my || { name: cfg.myName || nameOf(me) || 'Tampa Bay', kit: KITK.get().k, str: 3 },
        op = cfg.op || { name: 'Harbor Town', kit: 1, str: 3 };
      if (op.kit === my.kit) op.kit = (my.kit + 1) % KITS.length;
      S.M = { my, op, sc: [0, 0], label: cfg.label || '', playoff: 0 };
      S.half = 1;
      S.min = 0;
      S.ci = 0;
      S.ph = 'intro';
      S.gr = S.t;
      S.res = null;
      S.rp = 0;
      S.frs = [];
      S.tk = null;
      S.hum = S.live || (S.tv && cfg.mode === 'vs') ? [1, 1] : [1, 0];
      S.me = S.live && cfg.role === 'guest' ? 1 : 0;
      S.wx = S.live && cfg.role === 'guest' ? null : wxPick(cfg.wx);
      S.cards = [0, 0];
      S.stat = { sh: [0, 0], ot: [0, 0], tk: [0, 0] };
      S.pens = null;
      const sh = (a, s) => {
        a = a.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(s() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      };
      const nm = sh(NM, S.rnd);
      S.P = mkTeam(S, 0, KITS[my.kit], nm.slice(0, 11), my.str || 3).concat(
        mkTeam(S, 1, KITS[op.kit], nm.slice(11, 22), op.str || 3),
      );
      if (cfg.myNames)
        cfg.myNames.forEach((n, i) => {
          if (S.P[i]) S.P[i].nm = n;
        });
      /* the chances: 5 each, shuffled, minutes go up; a stronger team gets an extra one */
      const d = (my.str || 3) - (op.str || 3);
      let L0 = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
      if (!S.live && d >= 1) L0.push(0);
      if (!S.live && d <= -1) L0.push(1);
      if (S.live || S.tv) L0 = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
      const seq = S.live || S.tv ? L0 : sh(L0, S.rnd);
      const n = seq.length;
      S.list = seq.map((t, i) => ({
        t,
        min: Math.round((i < n / 2 ? 3 + (i * 40) / (n / 2) : 48 + ((i - n / 2) * 40) / (n / 2)) + S.rnd() * 6),
        k: S.rnd() < 0.14 ? 'fk' : S.rnd() < 0.1 ? 'corner' : 'open',
      }));
      S.ball = { x: L / 2, y: MID, z: 0, vx: 0, vy: 0, vz: 0, o: -1, lt: 0, kt: 0, kp: -1 };
      S.cam = { x: L / 2, y: MID };
      S.sel = [-1, -1];
      S.in = [{}, {}];
      S.aimT = 0;
      S.hint = 0;
      if (S.live) {
        S.ph = 'lobby';
        this.liveInit && this.liveInit(S);
      }
    };
    Z.hud = null;
    /* place everyone for a chance */
    Z.place = function (S) {
      const ch = S.ch,
        A = ch.t,
        D = 1 - A,
        dA = dirOf(S, A),
        gA = goalX(S, A);
      let bx, by;
      if (ch.k === 'corner') {
        bx = gA - dA * 0.6;
        by = S.rnd() < 0.5 ? 0.6 : WD - 0.6;
      } else if (ch.k === 'fk') {
        bx = gA - dA * (19 + S.rnd() * 9);
        by = MID + (S.rnd() - 0.5) * 24;
      } else {
        bx = gA - dA * (38 + S.rnd() * 24);
        by = 10 + S.rnd() * (WD - 20);
      }
      S.P.forEach(p => {
        const d = dirOf(S, p.t);
        let [hx, hy] = HOME(S, p, bx, by, A);
        if (ch.k !== 'open' && p.t === A && p.r !== 'G' && p.r !== 'D') {
          hx = gA - dA * (7 + S.rnd() * 9);
          hy = MID + (S.rnd() - 0.5) * 20;
        }
        if (ch.k !== 'open' && p.t === D && p.r !== 'G') {
          hx = gA - dA * (4 + S.rnd() * 11);
          hy = MID + (S.rnd() - 0.5) * 24;
        }
        p.x = clamp(hx, 1, L - 1);
        p.y = clamp(hy, 1, WD - 1);
        p.vx = p.vy = 0;
        p.sl = 0;
        p.dn = 0;
        p.fa = d;
        p.hx = p.x;
        p.hy = p.y;
      });
      S.P.filter(p => p.off).forEach(p => {
        p.x = -30;
        p.y = -30;
      });
      if (ch.k === 'fk') {
        const w = S.P.filter(p => p.t === D && p.r !== 'G' && !p.off)
          .sort((a, b) => hyp(a.x - bx, a.y - by) - hyp(b.x - bx, b.y - by))
          .slice(0, 4);
        const ux = gA - bx,
          uy = MID - by,
          ul = hyp(ux, uy) || 1;
        w.forEach((p, i) => {
          p.x = bx + (ux / ul) * 9.15 - (uy / ul) * (i - 1.5) * 0.9;
          p.y = by + (uy / ul) * 9.15 + (ux / ul) * (i - 1.5) * 0.9;
          p.wall = 1;
        });
      }
      const att = S.P.filter(p => p.t === A && !p.off && p.r !== 'G').sort(
        (a, b) => hyp(a.x - bx, a.y - by) - hyp(b.x - bx, b.y - by),
      )[0];
      att.x = bx - dA * 0.7;
      att.y = by;
      S.ball = { x: bx, y: by, z: 0, vx: 0, vy: 0, vz: 0, o: att.i, lt: A, kt: S.t, kp: att.i };
      S.setp = ch.k !== 'open' ? ch.k : null;
      S.cam = { x: clamp(bx + dA * 10, VWm(S) / 2 - MX + 2, L + MX - 2 - VWm(S) / 2), y: clamp(by, 8, WD - 8) };
      S.frs = [];
      S.sel = [-1, -1];
      S.shot = null;
      S.tg = null;
      S.posT = [0, 0];
      S.chT = 0;
      S.in = [{}, {}];
      S.gk = [0, 0];
    };
    /* input */
    Z.view = function (S) {
      const G = geo(S),
        FBW = Math.round(G.W * PX);
      S.FBW = FBW;
      S.PPM = BH / (62 * SQ);
      return { W: FBW };
    };
    Z.toB = function (S, p) {
      const l = toL(S, p);
      return { bx: l.x * PX, by: l.y * PX };
    };
    Z.toW = function (S, b) {
      return { X: (b.bx - S.FBW / 2) / S.PPM + S.cam.x, Y: (b.by - BH * 0.55) / (S.PPM * SQ) + S.cam.y };
    };
    Z.down = function (S, p) {
      const b = this.toB(S, p);
      if (S.net && S.net.role === 'guest') return this.gEv(S, 'd', b);
      this.hIn(S, S.me, 'd', b, performance.now() / 1000);
    };
    Z.move = function (S, p) {
      const b = this.toB(S, p);
      if (S.net && S.net.role === 'guest') return this.gEv(S, 'm', b);
      this.hIn(S, S.me, 'm', b, performance.now() / 1000);
    };
    Z.up = function (S, p) {
      const b = this.toB(S, p);
      if (S.net && S.net.role === 'guest') return this.gEv(S, 'u', b);
      this.hIn(S, S.me, 'u', b, performance.now() / 1000);
    };
    const PAUSE_X = W => Math.round(W * 0.5) + 60;
    /*
     * one handler for both phones (and the TV pads): t = which team is touching, b = point in screen
     * pixels, rt = that phone's clock
     */
    Z.hIn = function (S, t, k, b, rt, wp) {
      const I = S.in[t],
        W = S.FBW;
      if (k === 'd') {
        if (S.paused) {
          S.paused = 0;
          return;
        }
        if (!S.live && !S.tv && b.by < 24 && Math.abs(b.bx - PAUSE_X(W)) < 22 && S.ph !== 'ft') {
          S.paused = 1;
          return;
        }
        if (S.rp && S._rp) {
          this.rpEnd(S);
          return;
        }
        if (S.ph === 'intro') {
          if (S.t - S.gr > 0.5) this.nextChance(S);
          return;
        }
        if (S.ph === 'pen') {
          this.penIn(S, t, b);
          return;
        }
        if (S.ph !== 'play') return;
        const tap2 = I.lt && rt - I.lt < 0.32 && I.lw < 10;
        I.d = { bx: b.bx, by: b.by, rt };
        I.c = { bx: b.bx, by: b.by };
        I.lt = rt;
        I.lw = 99;
        if (tap2 && this.hasBall(S, t)) {
          I.d = null;
          this.quickShot(S, t);
          return;
        }
        return;
      }
      if (!I.d) return;
      if (k === 'm') {
        I.c = { bx: b.bx, by: b.by };
        return;
      }
      if (k === 'u') {
        if (S.tip && S.t - S.tip.t > 0.6) S.tip = null;
        I.c = { bx: b.bx, by: b.by };
        const A0 = S.ph === 'play' && this.hasBall(S, t) ? this.aimInfo(S, t) : null;
        const dx = b.bx - I.d.bx,
          dy = b.by - I.d.by,
          len = hyp(dx, dy),
          dur = rt - I.d.rt;
        I.d = null;
        I.c = null;
        I.lw = len;
        if (S.ph !== 'play') return;
        if (this.hasBall(S, t)) {
          if (len < 10) {
            if (dur < 0.3 && !S.tv) {
              const w = wp && wp.X != null ? wp : this.toW(S, b),
                c = S.P[S.ball.o];
              let q = null,
                bd = 3.6;
              S.P.forEach(o => {
                if (o.t !== t || o === c || o.off || o.r === 'G') return;
                const d2 = hyp(o.x - w.X, o.y - w.Y);
                if (d2 < bd) {
                  bd = d2;
                  q = o;
                }
              });
              if (q) {
                I.lt = 0;
                return this.passTo(S, t, q);
              }
            }
            return;
          }
          if (dur < 0.22 && len < 46) return this.dribble(S, t, dx, dy);
          return this.kick(S, t, dx, dy, len, A0);
        }
        if (len > 12 && dur < 0.3) this.slide(S, t, dx, dy);
      }
    };
    Z.hasBall = (S, t) => {
      const o = S.ball.o;
      return o >= 0 && S.P[o].t === t;
    };
    const wdir = (dx, dy) => {
      const x = dx,
        y = dy / SQ,
        l = hyp(x, y) || 1;
      return [x / l, y / l];
    };
    Z.aimInfo = function (S, t) {
      const I = S.in[t];
      if (!I.d || !I.c || !this.hasBall(S, t)) return null;
      const dx = I.c.bx - I.d.bx,
        dy = I.c.by - I.d.by,
        len = hyp(dx, dy);
      if (len < 10) return null;
      const [ux, uy] = wdir(dx, dy),
        p = clamp(len / (S.FBW * 0.24), 0.08, 1),
        c = S.P[S.ball.o],
        gx = goalX(S, t),
        d = dirOf(S, t);
      const toG = Math.abs(gx - c.x),
        ty = ux * d > 0.15 ? c.y + (uy / Math.abs(ux)) * toG : null,
        shot = toG < 36 && ty != null && ty > G0 - 9 && ty < G1 + 9;
      const crn = S.setp === 'corner',
        shot2 = shot && !crn;
      let dist = shot2 ? toG + 2 : 4 + p * 41,
        loft = crn || (!shot && p > 0.74),
        ax = ux,
        ay = uy,
        mate = -1;
      /* aim assist: a pass that lands near a teammate goes to him (a step ahead of where he is running) */
      if (!shot2) {
        const tx = c.x + ux * dist,
          ty0 = c.y + uy * dist;
        let bd = crn ? 9 : 7;
        S.P.forEach(q => {
          if (q.t !== t || q === c || q.off || q.r === 'G') return;
          const d2 = hyp(q.x - tx, q.y - ty0);
          if (d2 < bd) {
            bd = d2;
            mate = q.i;
          }
        });
        if (mate >= 0) {
          const q = S.P[mate],
            qx = q.x + q.vx * 0.45 + d * 1.2,
            qy = q.y + q.vy * 0.45,
            vx = qx - c.x,
            vy = qy - c.y,
            l = hyp(vx, vy) || 1;
          if (l > 3) {
            ax = vx / l;
            ay = vy / l;
            dist = l;
            loft = crn || (loft && l > 18);
          } else mate = -1;
        }
      }
      return { ux: ax, uy: ay, p, shot: shot2, dist, loft, tx: c.x + ax * dist, ty: c.y + ay * dist, cy: ty, mate };
    };
    Z.kick = function (S, t, dx, dy, len, A0) {
      S.setp = null;
      const A =
        A0 ||
        this.aimInfo(S, t) ||
        (() => {
          const [ux, uy] = wdir(dx, dy);
          return { ux, uy, p: clamp(len / (S.FBW * 0.24), 0.08, 1), shot: 0, dist: 20, loft: 0 };
        })();
      const B = S.ball,
        c = S.P[B.o];
      B.o = -1;
      B.kt = S.t;
      B.kp = c.i;
      B.lt = t;
      S.hint = Math.max(S.hint, 1);
      gnFxS('tok');
      HAP('light');
      if (A.shot) return this.shoot(S, t, c, A.cy, A.p, 0);
      if (A.loft) {
        const T0 = 0.9 + A.p * 0.9;
        B.vz = 4.9 * T0;
        B.vx = (A.ux * A.dist) / T0;
        B.vy = (A.uy * A.dist) / T0;
      } else {
        const v = A.dist * 0.75 + 3;
        B.vx = A.ux * v;
        B.vy = A.uy * v;
        B.vz = 0;
      }
      S.tg = { x: clamp(c.x + A.ux * A.dist, 1, L - 1), y: clamp(c.y + A.uy * A.dist, 1, WD - 1), t, until: S.t + 2.4 };
    };
    Z.passTo = function (S, t, q) {
      const c = S.P[S.ball.o],
        d = dirOf(S, t),
        qx = q.x + q.vx * 0.45 + d * 1.2,
        qy = q.y + q.vy * 0.45,
        vx = qx - c.x,
        vy = qy - c.y,
        l = hyp(vx, vy) || 1;
      this.kick(S, t, 0, 0, 0, {
        ux: vx / l,
        uy: vy / l,
        p: 0.5,
        shot: 0,
        dist: l,
        loft: l > 26,
        tx: qx,
        ty: qy,
        cy: null,
        mate: q.i,
      });
    };
    Z.quickShot = function (S, t) {
      const B = S.ball,
        c = S.P[B.o];
      B.o = -1;
      B.kt = S.t;
      B.kp = c.i;
      B.lt = t;
      const err = (6 - c.tec) * 0.9;
      this.shoot(S, t, c, MID + (S.rnd() - 0.5) * (GW + err * 2), 0.8, 1);
      gnFxS('tok');
      HAP('medium');
    };
    Z.shoot = function (S, t, c, cy, p, quick) {
      const B = S.ball,
        gx = goalX(S, t),
        d = dirOf(S, t);
      cy = cy + (S.rnd() - 0.5) * (5.5 - c.tec) * 0.5;
      const dist = hyp(gx - c.x, cy - c.y),
        v = 15 + p * 19,
        tc = dist / v;
      B.vx = (gx - c.x) / tc + d * 0.3;
      B.vy = (cy - c.y) / tc;
      const cz = p > 0.86 ? 2.2 + (p - 0.86) * 14 : p > 0.6 ? (p - 0.6) * 5 : 0.3;
      B.vz = (cz + 4.9 * tc * tc) / tc;
      B.x = c.x;
      B.y = c.y;
      S.stat.sh[t]++;
      const K = S.P.find(q => q.t !== t && q.r === 'G' && !q.off),
        on = cy > G0 && cy < G1 && cz < GH;
      let save = 0,
        par = 0;
      if (on && K) {
        const need = Math.abs(cy - K.y) - 0.5,
          cover = Math.max(0, tc - 0.3) * (4.6 + K.tck * 0.35),
          edge = Math.min(Math.abs(cy - G0), Math.abs(cy - G1));
        const pr =
          need <= Math.min(cover, 3.4)
            ? (edge < 0.7 ? 0.4 : edge < 1.6 ? 0.6 : 0.8) - (quick ? 0.05 : 0)
            : need < cover + 0.8
              ? 0.2
              : 0.03;
        save = S.rnd() < pr ? 1 : 0;
        par = save && S.rnd() < (S.wx === 'rain' ? 0.55 : 0.3) ? 1 : 0;
      }
      const wood =
        !save &&
        (((Math.abs(cy - G0) < 0.32 || Math.abs(cy - G1) < 0.32) && cz < GH) ||
          (cz > GH - 0.18 && cz < GH + 0.3 && cy > G0 && cy < G1));
      if (on) S.stat.ot[t]++;
      S.shot = {
        t,
        wood,
        cy: clamp(cy, G0 - 4, G1 + 4),
        cz,
        tc,
        t0: S.t,
        save,
        par,
        on,
        k: K ? K.i : -1,
        kx: K ? K.x : 0,
        ky: K ? K.y : 0,
        dist: Math.round(hyp(gx - c.x, MID - c.y)),
        who: c.i,
      };
      S.tg = null;
    };
    Z.dribble = function (S, t, dx, dy) {
      const B = S.ball,
        c = S.P[B.o];
      const [ux, uy] = wdir(dx, dy);
      c.bur = S.t;
      c.bx = ux;
      c.by = uy;
      B.o = -1;
      B.kt = S.t - 0.1;
      B.kp = c.i;
      B.lt = t;
      B.vx = ux * 9.5;
      B.vy = uy * 9.5;
      B.vz = 0;
      c.drib = S.t;
      gnFxS('tok', { pitch: 1.4 });
    };
    Z.slide = function (S, t, dx, dy) {
      const p = S.P[S.sel[t]];
      if (!p || p.sl > 0 || p.dn > 0) return;
      let [ux, uy] = wdir(dx, dy);
      const B = S.ball,
        bx = B.x - p.x,
        by = B.y - p.y,
        bl = hyp(bx, by);
      if (bl < 4.5 && bl > 0.1 && (ux * bx + uy * by) / bl > 0.35) {
        ux = bx / bl;
        uy = by / bl;
      }
      p.sl = 0.55;
      p.sdx = ux;
      p.sdy = uy;
      p.fa = ux >= 0 ? 1 : -1;
      gnFxS('thup', { pitch: 1.3 });
      HAP('light');
    };
    /* the flow */
    Z.tick = function (S, txt, sub) {
      S.tk = { txt, sub: sub || '', t: S.t };
    };
    Z.nextChance = function (S) {
      if (S.ci >= S.list.length) return this.fullTime(S);
      const ch = S.list[S.ci++];
      if (S.half === 1 && S.ci > S.list.length / 2) {
        S.half = 2;
        gnFxS('beep', { pitch: 1.6 });
        S.ph = 'half';
        S.gr = S.t;
        S.ci--;
        this.tick(
          S,
          'HALF TIME',
          `${S.M.my.name} ${S.M.sc[0]} - ${S.M.sc[1]} ${S.M.op.name} · shots ${S.stat.sh[0]}-${S.stat.sh[1]}`,
        );
        gnFxS('beep', { pitch: 1.6 });
        return;
      }
      S.ch = Object.assign({}, ch);
      S.min = ch.min;
      this.place(S);
      const nmT = ch.t ? S.M.op.name : S.M.my.name,
        U = String(nmT).toUpperCase();
      if (S.ci === S.list.length && Math.abs(S.M.sc[0] - S.M.sc[1]) <= 1) {
        this.tick(
          S,
          `LAST CHANCE! ${U} ${ch.k === 'fk' ? 'WIN A FREE KICK' : ch.k === 'corner' ? 'WIN A CORNER' : 'GO FOR IT'}`,
        );
        S.ph = 'pre';
        S.gr = S.t;
        S.last = 1;
        return;
      }
      this.tick(
        S,
        ch.k === 'fk'
          ? `${U} WIN A FREE KICK`
          : ch.k === 'corner'
            ? `${U} WIN A CORNER`
            : S.rnd() < 0.5
              ? `${U} HAVE IT IN MIDFIELD`
              : `${U} BREAK FORWARD`,
      );
      S.ph = 'pre';
      S.gr = S.t;
    };
    Z.endChance = function (S, txt, sub, ok) {
      if (S.ph !== 'play' && S.ph !== 'pen') return;
      S.ph = 'after';
      S.gr = S.t;
      S.res = { txt, sub: sub || '', t: S.t, ok: !!ok };
      S.tg = null;
      S.shot = null;
      S.in = [{}, {}];
    };
    Z.goal = function (S, t, how) {
      S.M.sc[t]++;
      const sc = S.P[S.ball.kp] || { nm: '?' };
      S.ph = 'after';
      S.gr = S.t;
      const H1 = S.shot || S.lastShot,
        dd = H1 ? H1.dist : 0,
        line =
          how ||
          (dd >= 24
            ? 'what a strike!'
            : dd && dd < 9
              ? 'tap in'
              : S.woodT && S.t - S.woodT < 3
                ? 'in off the rebound'
                : '');
      S.res = { txt: 'GOAL!', sub: `${sc.nm} ${S.min}'${line ? ' · ' + line : ''}`, t: S.t, ok: 1, goal: 1 };
      S.cel = { i: sc.i, t: S.t, team: t };
      gnFxS('swish');
      gnFxS('whoosh', { vol: 0.7 });
      gnFxS('thunk');
      HAP('heavy');
      const H0 = S.shot || S.lastShot;
      S.lastFar = H0 ? H0.dist : 0;
      if (!S.live && !S.tv && t === 0) {
        const R = RECK.get();
        if (H0 && H0.dist > (R.far || 0) && H0.dist >= 12) {
          R.far = H0.dist;
          RECK.set(R);
          S.pop = { t: S.t, txt: `Longest goal: ${H0.dist} m` };
        }
      }
      S._rw = 1;
      S.shot = null;
      S.tg = null;
    };
    Z.fullTime = function (S) {
      const a = S.M.sc[0],
        b = S.M.sc[1];
      if (a === b && (S.live || S.tv || S.cfg.ko) && !S.pens) {
        S.pens = { n: [0, 0], k: [0, 0], i: 0 };
        S.ph = 'half';
        S.gr = S.t;
        this.tick(S, 'PENALTIES!', 'Five each, then sudden death');
        return;
      }
      S.ph = 'ft';
      S.gr = S.t;
      S.final = 1;
      const w = a > b ? 0 : b > a ? 1 : -1;
      S.res = {
        txt: 'FULL TIME',
        sub: `${S.M.my.name} ${a} - ${b} ${S.M.op.name}${S.pens ? ` (pens ${S.pens.k[0]}-${S.pens.k[1]})` : ` · shots ${S.stat.sh[0]}-${S.stat.sh[1]}`}`,
        t: S.t,
        ok: w === S.me,
        fin: 1,
      };
      S.liveRes = { a, b, w: S.pens ? (S.pens.k[0] > S.pens.k[1] ? 0 : 1) : w };
      gnFxS(w === S.me ? 'win' : w < 0 ? 'ding' : 'lose');
      if (!S.live && !S.tv) {
        const R = RECK.get();
        if (a - b > (R.win || 0)) {
          R.win = a - b;
          S.pop = { t: S.t, txt: `Biggest win: ${a}-${b}` };
        }
        if (a > (R.gf || 0)) R.gf = a;
        if (!b) R.cs = (R.cs || 0) + 1;
        RECK.set(R);
      }
    };
    /* penalties (fouls in the box and shootouts) */
    Z.penStart = function (S, t, shootout) {
      S.ph = 'pen';
      S.gr = S.t;
      const gx = goalX(S, t),
        d = dirOf(S, t),
        K = S.P.find(q => q.t !== t && q.r === 'G' && !q.off),
        tk =
          S.P.filter(q => q.t === t && q.r === 'F' && !q.off)[0] || S.P.find(q => q.t === t && !q.off && q.r !== 'G');
      S.P.forEach(p => {
        if (p.off) return;
        p.x = gx - d * (20 + ((p.i * 7) % 9));
        p.y = MID - 14 + ((p.i * 5) % 28);
        p.vx = p.vy = 0;
        p.sl = 0;
        p.dn = 0;
      });
      K.x = gx + d * 0.3;
      K.y = MID;
      tk.x = gx - d * 12;
      tk.y = MID;
      S.frs = [];
      S.pen = { t, tk: tk.i, k: K.i, dv: null, kick: null, so: !!shootout };
      S.ball = { x: gx - d * 11, y: MID, z: 0, vx: 0, vy: 0, vz: 0, o: -1, lt: t, kt: S.t, kp: tk.i };
      S.cam = { x: clamp(gx - d * 8, VWm(S) / 2 - MX + 2, L + MX - 2 - VWm(S) / 2), y: MID };
      S.shot = null;
      S.in = [{}, {}];
    };
    Z.penIn = function (S, t, b) {
      const P = S.pen;
      if (!P || P.kick) return;
      const I = S.in[t];
      if (t === P.t) {
        if (!I.pd) {
          I.pd = b;
          I.pc = b;
          return;
        }
      } else {
        if (P.dv == null) {
          const w = this.toW(S, b);
          P.dv = w.Y < MID - 1.2 ? -1 : w.Y > MID + 1.2 ? 1 : 0;
          gnFxS('tok');
        }
        return;
      }
    };
    Z.penUp = function (S, t, b) {
      const P = S.pen,
        I = S.in[t];
      if (!P || P.kick || t !== P.t || !I.pd) return;
      const dx = b.bx - I.pd.bx,
        dy = b.by - I.pd.by,
        len = hyp(dx, dy);
      I.pd = null;
      if (len < 10) return;
      const [ux, uy] = wdir(dx, dy),
        gx = goalX(S, t),
        d = dirOf(S, t),
        p = clamp(len / (S.FBW * 0.24), 0.1, 1);
      const ang = Math.atan2(uy, Math.max(0.05, ux * d)),
        cy = ux * d > 0 ? MID + (clamp(ang / 0.45, -1.35, 1.35) * GW) / 2 : MID + (uy > 0 ? 9 : -9);
      this.penKick(S, cy, p);
    };
    Z.penKick = function (S, cy, p) {
      const P = S.pen,
        B = S.ball,
        t = P.t,
        gx = goalX(S, t),
        d = dirOf(S, t);
      cy = clamp(cy, G0 - 3, G1 + 3);
      const cz = p > 0.9 ? 2.3 + (p - 0.9) * 12 : 0.3 + p * 1.2,
        tc = 0.5;
      if (P.dv == null) P.dv = S.hum[1 - t] && (S.live || S.tv) ? 0 : [-1, 0, 1][Math.floor(S.rnd() * 3)];
      P.kick = { cy, cz, t0: S.t };
      B.vx = (gx - B.x) / tc;
      B.vy = (cy - B.y) / tc;
      B.vz = (cz + 4.9 * tc * tc) / tc;
      B.kt = S.t;
      const zone = cy < MID - 1.2 ? -1 : cy > MID + 1.2 ? 1 : 0,
        on = cy > G0 && cy < G1 && cz < GH,
        save = on && zone === P.dv && S.rnd() < (Math.abs(cy - MID) > 3 ? 0.55 : 0.85);
      P.save = save;
      P.on = on;
      S.stat.sh[t]++;
      gnFxS('tok');
      HAP('medium');
    };
    Z.penStep = function (S, dt) {
      const P = S.pen,
        B = S.ball,
        t = P.t,
        K = S.P[P.k],
        tk = S.P[P.tk],
        gx = goalX(S, t),
        d = dirOf(S, t);
      if (!P.kick) {
        mvP(tk, B.x - d * 0.8, B.y, 3, dt);
        if (!S.hum[t] && S.t - S.gr > 2.2) this.penKick(S, MID + (S.rnd() - 0.5) * (GW + 2), 0.55 + S.rnd() * 0.3);
        if (S.hum[t] && S.t - S.gr > 9 && !S.in[t].pd) this.penKick(S, MID + (S.rnd() - 0.5) * 4, 0.5);
        if (!S.hum[1 - t] && P.dv == null && S.t - S.gr > 1) P.dv = null;
        return;
      }
      const e = S.t - P.kick.t0;
      if (P.dv != null) mvP(K, gx + d * 0.2, MID + P.dv * 3, 8, dt);
      if (e < 0.5) {
        B.x += B.vx * dt;
        B.y += B.vy * dt;
        B.vz -= 9.8 * dt;
        B.z = Math.max(0, B.z + B.vz * dt);
        if (P.save && e > 0.38) {
          B.vx *= -0.3;
          B.vy *= 0.2;
          B.vz = 2;
        }
        return;
      }
      if (P.done) return;
      P.done = 1;
      const so = P.so;
      if (P.on && !P.save) {
        if (so) {
          S.pens.k[t]++;
          this.penNext(S, 'SCORED!');
        } else {
          S.ball.kp = P.tk;
          this.goal(S, t, 'penalty');
        }
      } else {
        const tx = P.save ? 'SAVED!' : 'MISSED!';
        if (so) this.penNext(S, tx);
        else this.endChance(S, tx, P.save ? 'The keeper guessed right' : 'Off target');
      }
    };
    Z.penNext = function (S, txt) {
      const N = S.pens;
      N.n[S.pen.t]++;
      S.ph = 'after';
      S.gr = S.t;
      S.res = { txt, sub: `Penalties ${N.k[0]} - ${N.k[1]}`, t: S.t, ok: 0, so: 1 };
    };
    Z.soDone = function (S) {
      const N = S.pens,
        a = N.k[0],
        b = N.k[1],
        na = N.n[0],
        nb = N.n[1];
      if (na === nb && na >= 5 && a !== b) return true;
      if (na <= 5 && nb <= 5) {
        if (a + (5 - na) < b || b + (5 - nb) < a) return true;
      }
      return false;
    };
    /* simulation */
    function mvP(p, tx, ty, sp, dt) {
      const dx = tx - p.x,
        dy = ty - p.y,
        d = hyp(dx, dy);
      if (d < 0.05) {
        p.vx = p.vy = 0;
        return;
      }
      const s = Math.min(d, sp * dt);
      p.vx = (dx / d) * sp;
      p.vy = (dy / d) * sp;
      p.x += (dx / d) * s;
      p.y += (dy / d) * s;
      if (Math.abs(dx) > 0.05) p.fa = dx > 0 ? 1 : -1;
    }
    const SPD = (S, p) => (6.2 + p.spd * 0.45) * (S.wx === 'snow' ? 0.9 : 1);
    Z.step = function (S, dt) {
      if (S.paused) return;
      if (!S.PPM) this.view(S);
      if (S._rp) {
        this.rpStep(S, dt);
        return;
      }
      if (S.ph === 'lobby' || S.ph === 'count') return;
      if (S.ph === 'intro') return;
      if (S.ph === 'pre') {
        if (S.t - S.gr > 1.7) {
          S.ph = S.ch.k === 'pen' ? 'pen' : 'play';
          S.gr = S.t;
          S.chT = 0;
          S.tk = null;
        }
        this.cam(S, dt);
        return;
      }
      if (S.ph === 'half') {
        if (S.t - S.gr > 2.6) {
          if (S.pens) {
            this.penStart(S, S.pens.n[0] > S.pens.n[1] ? 1 : 0, 1);
            return;
          }
          this.nextChance(S);
        }
        return;
      }
      if (S.ph === 'after' && S.cel && !S._rp && S.t - S.cel.t < 2.6) {
        const C = S.P[S.cel.i];
        if (C) {
          const fx = C.x + (C.x < L / 2 ? 6 : -6),
            fy = C.y < MID ? C.y - 4 : C.y + 4;
          mvP(C, clamp(fx, 2, L - 2), clamp(fy, 2, WD - 2), 5, dt);
          S.P.forEach(q => {
            if (q.t === C.t && q !== C && q.r !== 'G' && hyp(q.x - C.x, q.y - C.y) < 25) mvP(q, C.x, C.y, 5.5, dt);
          });
        }
      }
      if (S.ph === 'after') {
        if (S._rw && S.t - S.gr > 1.3 && S.frs.length > 20) {
          S._rw = 0;
          this.rpStart(S);
          return;
        }
        if (S.t - S.gr > (S.res && S.res.goal ? 2.6 : 2.2)) {
          S.res = null;
          if (S.pens) {
            if (this.soDone(S)) {
              S.pens.fin = 1;
              return this.fullTime2(S);
            }
            return this.penStart(S, S.pens.n[0] > S.pens.n[1] ? 1 : 0, 1);
          }
          this.nextChance(S);
        }
        this.cam(S, dt);
        return;
      }
      if (S.ph === 'ft') {
        return;
      }
      if (S.ph === 'pen') {
        this.penStep(S, dt);
        this.cam(S, dt);
        return;
      }
      if (S.ph !== 'play') return;
      if (!S.live && !S.tv && !S.tip) {
        const TP = TIPK.get(),
          me = S.me,
          mine = this.hasBall(S, me),
          o = S.ball.o >= 0 ? S.P[S.ball.o] : null;
        let k = null;
        if (mine && !TP.att) k = 'att';
        else if (o && o.t !== me && !TP.def) k = 'def';
        else if (mine && !TP.shoot && hyp(goalX(S, me) - o.x, MID - o.y) < 26) k = 'shoot';
        if (k) {
          TP[k] = 1;
          TIPK.set(TP);
          S.tip = {
            k,
            t: S.t,
            txt: {
              att: 'Tap a teammate to pass. Or drag toward where the ball should go and let go. Longer = harder.',
              def: 'Drag to run. Flick at the ball to slide in. Not from behind!',
              shoot: 'In range! Drag at the goal and let go, or double tap to shoot.',
            }[k],
          };
        }
      }
      if (S.tip && S.t - S.tip.t > 4.5) S.tip = null;
      const aim = [0, 1].some(t => S.hum[t] && this.aimInfo(S, t));
      if (aim) {
        S.aimT += dt;
      } else S.aimT = 0;
      const ts = S.tip && !aim ? 0.35 : aim && S.aimT < 2.2 ? 0.3 : 1;
      dt *= ts;
      S.chT += dt;
      this.sim(S, dt);
      this.cam(S, dt);
      (S.frs = S.frs || []).push(this.rpF(S));
      while (S.frs.length > 2 && S.t - S.frs[0].ts > 4) S.frs.shift();
    };
    Z.fullTime2 = function (S) {
      S.ph = 'play';
      this.fullTime(S);
    };
    Z.cam = function (S, dt) {
      const B = S.ball,
        vw = VWm(S),
        vh = BH / (S.PPM * SQ);
      let tx = B.x,
        ty = B.y;
      if (S.ph === 'pen') {
        tx = goalX(S, S.pen.t) - dirOf(S, S.pen.t) * 8;
        ty = MID;
      }
      tx = clamp(tx, vw / 2 - MX + 1, L + MX - 1 - vw / 2);
      ty = clamp(ty, vh * 0.55 - MY + 2, WD + MY - 2 - vh * 0.45);
      const k = Math.min(1, dt * 3);
      S.cam.x += (tx - S.cam.x) * k;
      S.cam.y += (ty - S.cam.y) * k;
    };
    Z.sim = function (S, dt) {
      const B = S.ball,
        ch = S.ch,
        A = ch.t,
        P = S.P;
      /* who each human controls when they don't have the ball: the nearest player to the ball (switches with a margin) */
      [0, 1].forEach(t => {
        if (!S.hum[t]) return;
        if (this.hasBall(S, t)) {
          S.sel[t] = B.o;
          return;
        }
        const c = P.filter(p => p.t === t && p.r !== 'G' && !p.off && p.dn <= 0);
        if (!c.length) return;
        const bd = p => hyp(p.x - B.x, p.y - B.y),
          best = c.reduce((a, b) => (bd(a) < bd(b) ? a : b)),
          cur = P[S.sel[t]];
        if (
          !cur ||
          cur.t !== t ||
          cur.r === 'G' ||
          cur.off ||
          (cur.sl <= 0 && bd(best) < bd(cur) - 3 && S.t - (S.selT || 0) > 0.4)
        ) {
          S.sel[t] = best.i;
          S.selT = S.t;
        }
      });
      if (S.setp && B.o >= 0) {
        P.forEach(p => {
          p.vx = p.vy = 0;
        });
        const tk = P[B.o];
        if (!S.hum[tk.t] && S.chT > 1.6) this.cpuKick(S, tk);
        if (S.hum[tk.t] && S.chT > 12) this.cpuKick(S, tk);
        return;
      }
      P.forEach(p => {
        if (p.off) return;
        if (p.dn > 0) {
          p.dn -= dt;
          p.vx = p.vy = 0;
          return;
        }
        if (p.sl > 0) {
          p.sl -= dt;
          const v = 9 * Math.max(0.2, p.sl / 0.55);
          p.x += p.sdx * v * dt;
          p.y += p.sdy * v * dt;
          p.vx = p.sdx * v;
          p.vy = p.sdy * v;
          if (p.sl <= 0) p.dn = 0.55;
          this.slideHit(S, p);
          return;
        }
        const isC = B.o === p.i,
          hum = S.hum[p.t] && S.sel[p.t] === p.i;
        if (isC) return this.carry(S, p, dt, hum);
        if (p.r === 'G') return this.keeper(S, p, dt);
        const passing = S.tg && S.tg.t === p.t && S.t < S.tg.until && B.o < 0;
        if (hum && !this.hasBall(S, p.t) && !passing) {
          const sk = S.stk && S.stk[p.t];
          if (sk) {
            const l = hyp(sk.x, sk.y);
            if (l > 0.15) {
              const [ux, uy] = wdir(sk.x, sk.y);
              mvP(p, p.x + ux * 5, p.y + uy * 5, SPD(S, p) * Math.min(1, l), dt);
              return;
            }
          }
          const I = S.in[p.t];
          if (I.d && I.c) {
            const dx = I.c.bx - I.d.bx,
              dy = I.c.by - I.d.by,
              l = hyp(dx, dy);
            if (l > 6) {
              const [ux, uy] = wdir(dx, dy),
                f = Math.min(1, l / 40);
              mvP(p, p.x + ux * 5, p.y + uy * 5, SPD(S, p) * f, dt);
              return;
            }
          }
          const o = B.o >= 0 ? P[B.o] : null;
          mvP(p, o ? o.x - dirOf(S, o.t) * 1.2 : B.x, o ? o.y : B.y, SPD(S, p) * 0.72, dt);
          return;
        }
        this.ai(S, p, dt);
      });
      /* ball */
      if (B.o >= 0) {
        const c = P[B.o];
        B.x = c.x + c.fa * 0.55;
        B.y = c.y + 0.15;
        B.z = 0;
        B.vx = c.vx;
        B.vy = c.vy;
      } else {
        B.x += B.vx * dt;
        B.y += B.vy * dt;
        if (B.z > 0 || B.vz > 0) {
          B.vz -= 9.8 * dt;
          B.z += B.vz * dt;
          if (B.z < 0) {
            B.z = 0;
            B.vz = Math.abs(B.vz) > 2 ? -B.vz * 0.42 : 0;
            B.vx *= 0.85;
            B.vy *= 0.85;
          }
        } else {
          const f = Math.exp(-(S.wx === 'rain' ? 0.5 : S.wx === 'snow' ? 1.1 : 0.75) * dt);
          B.vx *= f;
          B.vy *= f;
        }
        this.shotCheck(S);
        /* pick up a loose ball */
        if (B.o < 0 && !(S.shot && S.shot.save != null && S.t - S.shot.t0 < S.shot.tc + 0.1)) {
          let best = null,
            bd = 0.95;
          P.forEach(p => {
            if (p.off || p.dn > 0 || (p.r === 'G' && !this.inBox(S, p, 1 - p.t))) return;
            if (B.z > 1.7 && p.r !== 'G') return;
            if (p.i === B.kp && S.t - B.kt < 0.3) return;
            const d = hyp(p.x - B.x, p.y - B.y) - (p.t === S.ch.t ? 0.45 : 0);
            if (d < bd) {
              bd = d;
              best = p;
            }
          });
          if (best) {
            if (B.z > 0.8 && best.r !== 'G' && best.t === B.lt && this.inBox(S, best, best.t)) {
              this.header(S, best);
              return;
            }
            if (best.r === 'G' && best.t !== A && S.ph === 'play') {
              B.o = best.i;
              this.endChance(S, 'SAVED BY THE KEEPER', '', best.t === S.me);
              return;
            }
            if (best.t !== B.lt && best.t !== A && S.ph === 'play') S.stat.tk[best.t]++;
            B.o = best.i;
            B.lt = best.t;
            B.vz = 0;
            B.z = 0;
            S.tg = null;
            if (S.setp) S.setp = null;
            best.card = S.t;
            gnFxS('tok', { pitch: 0.8 });
          }
        }
      }
      /* out of play */
      if (S.ph === 'play' && B.o < 0 && !S.shot) {
        if (B.y < -0.3 || B.y > WD + 0.3)
          return this.endChance(S, 'OUT OF PLAY', A === S.me ? 'The move breaks down' : '', A !== S.me);
        if (B.x < -0.2 || B.x > L + 0.2) {
          const lastDef = B.lt !== A;
          if (lastDef && S.rnd() < 0.8) {
            S.ch.k = 'corner';
            S.chT = 0;
            this.cornerSet(S);
            return;
          }
          return this.endChance(S, 'WIDE!', 'Goal kick', A !== S.me);
        }
      }
      /* the defending team has it: clear or hold = chance over */
      if (S.ph === 'play') {
        const owner = B.o >= 0 ? P[B.o].t : -1;
        if (owner === 1 - A) {
          S.posT[1 - A] += dt;
          if (S.posT[1 - A] > 1.5 || (dirOf(S, A) > 0 ? B.x < L / 2 - 8 : B.x > L / 2 + 8))
            return this.endChance(
              S,
              S.hum[1 - A] ? 'WELL DEFENDED!' : 'CLEARED',
              S.hum[1 - A] ? 'You won the ball' : '',
              S.me === 1 - A,
            );
        } else S.posT[1 - A] = 0;
        if (S.chT > 30) return this.endChance(S, 'THE MOVE BREAKS DOWN', '', A !== S.me);
      }
    };
    Z.inBox = (S, p, t) => {
      const gx = goalX(S, t);
      return Math.abs(p.x - gx) < 16.5 && Math.abs(p.y - MID) < 20.2;
    };
    Z.cornerSet = function (S) {
      const A = S.ch.t,
        gA = goalX(S, A),
        dA = dirOf(S, A),
        by = S.ball.y < MID ? 0.6 : WD - 0.6;
      const att = S.P.filter(p => p.t === A && !p.off && p.r !== 'G').sort(
        (a, b) => hyp(a.x - gA, a.y - by) - hyp(b.x - gA, b.y - by),
      )[0];
      att.x = gA - dA * 0.6;
      att.y = by + (by < 1 ? -0.6 : 0.6);
      S.P.forEach(p => {
        if (p.off || p === att || p.r === 'G') return;
        if (p.t === A && p.r !== 'D') {
          p.x = gA - dA * (6 + S.rnd() * 8);
          p.y = MID + (S.rnd() - 0.5) * 16;
        }
        if (p.t !== A && p.r !== 'M') {
          p.x = gA - dA * (3 + S.rnd() * 10);
          p.y = MID + (S.rnd() - 0.5) * 18;
        }
      });
      S.ball = { x: gA - dA * 0.6, y: by, z: 0, vx: 0, vy: 0, vz: 0, o: att.i, lt: A, kt: S.t, kp: att.i };
      S.setp = 'corner';
      S.shot = null;
      this.tick(S, `${String(A ? S.M.op.name : S.M.my.name).toUpperCase()} WIN A CORNER`);
    };
    Z.header = function (S, p) {
      const B = S.ball,
        t = p.t,
        gx = goalX(S, t);
      B.o = -1;
      B.kp = p.i;
      B.kt = S.t;
      B.lt = t;
      S.tg = null;
      gnFxS('thup');
      p.jump = S.t;

      this.shoot(S, t, { x: p.x, y: p.y, tec: p.tec }, MID + (S.rnd() - 0.5) * (GW + 1.5), 0.55 + S.rnd() * 0.25, 1);
      S.hdr = S.t;
      this.tick(S, 'HEADER!');
      B.x = p.x;
      B.y = p.y;
      B.z = 1.9;
      B.vz = Math.min(B.vz, 3);
    };
    Z.shotCheck = function (S) {
      const H = S.shot,
        B = S.ball;
      if (!H) return;
      const gx = goalX(S, H.t),
        e = S.t - H.t0,
        K = S.P[H.k];
      if (K && H.save != null) {
        const f = Math.min(1, e / Math.max(0.2, H.tc));
        K.x = H.kx + (gx - (gx > L / 2 ? 0.3 : -0.3) - H.kx) * 0;
        K.y = H.ky + ((H.save ? H.cy : H.cy + (H.cy > K.y ? -1.6 : 1.6)) - H.ky) * Math.min(1, f * 1.3);
        K.dive = H.cy > H.ky ? 1 : -1;
        K.dvT = S.t;
      }
      if (H.save && e >= H.tc - 0.04) {
        S.shot = null;
        const t = H.t;
        if (H.par) {
          B.vx = -B.vx * 0.25;
          B.vy = (B.y < MID ? -1 : 1) * 8;
          B.vz = 3;
          B.lt = 1 - t;
          B.kt = S.t;
          B.kp = K.i;
          gnFxS('thup');
          HAP('medium');
          setTimeout(() => {}, 0);
          this.tick(S, 'SAVED! TIPPED AROUND THE POST');
          S.parT = S.t;
          return;
        }
        B.o = K.i;
        B.vx = B.vy = B.vz = 0;
        B.z = 0;
        gnFxS('thup');
        HAP('medium');
        return this.endChance(
          S,
          H.cz > 1.4 || Math.min(Math.abs(H.cy - G0), Math.abs(H.cy - G1)) < 1.6
            ? 'WHAT A SAVE!'
            : 'SAVED BY THE KEEPER',
          K.nm,
          t !== S.me,
        );
      }
      if (H.wood && Math.abs(B.x - L / 2) > L / 2 - 0.3) {
        S.shot = null;
        B.x = gx > 50 ? L - 0.4 : 0.4;
        B.vx = -B.vx * 0.4;
        B.vy = (S.rnd() - 0.5) * 10;
        B.vz = Math.max(2.5, B.vz * 0.3);
        B.lt = H.t;
        B.kt = S.t;
        gnFxS('clank');
        HAP('heavy');
        this.tick(S, H.cz > 2.2 && Math.abs(H.cy - MID) < GW / 2 - 0.3 ? 'OFF THE BAR!' : 'OFF THE POST!');
        S.woodT = S.t;
        return;
      }
      if (Math.abs(B.x - L / 2) > L / 2) {
        S.shot = null;
        S.lastShot = H;
        if (H.on && !H.save && B.y > G0 && B.y < G1 && B.z < GH) {
          B.vx *= 0.15;
          B.vy *= 0.15;
          B.vz = 0;
          return this.goal(S, H.t, S.hdr && S.t - S.hdr < 2 ? 'header' : '');
        }
        if (S.parT && S.t - S.parT < 2) {
          S.parT = 0;
          S.ch.k = 'corner';
          S.chT = 0;
          this.cornerSet(S);
          return;
        }
        const miss = Math.min(Math.abs(B.y - G0), Math.abs(B.y - G1));
        return this.endChance(
          S,
          B.z >= GH ? (B.z < GH + 0.8 ? 'JUST OVER!' : 'OVER THE BAR!') : miss < 1.2 ? 'INCHES WIDE!' : 'WIDE!',
          'Goal kick',
          H.t !== S.me,
        );
      }
    };
    Z.slideHit = function (S, p) {
      const B = S.ball;
      if (B.z > 1) return;
      if (B.o < 0 && B.lt === p.t) return;
      const d = hyp(p.x + p.sdx * 0.5 - B.x, p.y + p.sdy * 0.5 - B.y);
      if (d > 1.1) return;
      const o = B.o >= 0 ? S.P[B.o] : null;
      if (o && o.t === p.t) return;
      if (o) {
        const v = hyp(o.vx, o.vy) || 1,
          c = (p.sdx * o.vx + p.sdy * o.vy) / v;
        const behind = c > 0.55 && S.rnd() < 0.75,
          late = S.rnd() < 0.12;
        if (behind || late) {
          p.sl = 0;
          p.dn = 0.8;
          o.dn = 0.7;
          return this.foul(S, p, o, behind);
        }
        o.dn = 0.5;
        B.o = -1;
        B.lt = p.t;
        B.kp = p.i;
        B.kt = S.t;
        B.vx = p.sdx * 6;
        B.vy = p.sdy * 6;
        S.stat.tk[p.t]++;
        gnFxS('thup', { pitch: 0.8 });
        HAP('medium');
        return;
      }
      B.vx = p.sdx * 6;
      B.vy = p.sdy * 6;
      B.lt = p.t;
      B.kp = p.i;
      B.kt = S.t;
    };
    Z.foul = function (S, p, o, behind) {
      const pen = this.inBox(S, o, o.t) && o.t === S.ch.t;
      let card = '';
      if (behind && S.rnd() < 0.6) {
        p.yc++;
        if (p.yc >= 2) {
          p.off = 1;
          card = `RED CARD! ${p.nm} IS OFF`;
          S.cards[p.t]++;
        } else card = `YELLOW CARD FOR ${p.nm}`;
      }
      gnFxS('beep', { pitch: 1.6 });
      HAP('heavy');
      if (o.t !== S.ch.t) {
        return this.endChance(S, 'FOUL!', card || 'Free kick', o.t === S.me);
      }
      if (pen) {
        S.ch.k = 'pen';
        this.tick(S, 'PENALTY!', card);
        this.penStart(S, o.t, 0);
        return;
      }
      const B = S.ball;
      S.ch.k = 'fk';
      S.setp = 'fk';
      B.o = o.i;
      B.vx = B.vy = 0;
      B.x = o.x;
      B.y = o.y;
      S.chT = 0;
      o.dn = 0;
      S.P.forEach(q => {
        q.sl = 0;
        if (q.t === p.t && hyp(q.x - B.x, q.y - B.y) < 9.15 && q.r !== 'G') {
          const ux = q.x - B.x,
            uy = q.y - B.y,
            l = hyp(ux, uy) || 1;
          q.x = B.x + (ux / l) * 9.2;
          q.y = B.y + (uy / l) * 9.2;
        }
      });
      this.tick(S, 'FREE KICK!', card);
    };
    Z.carry = function (S, p, dt, hum) {
      const t = p.t,
        gx = goalX(S, t),
        d = dirOf(S, t),
        near = S.P.filter(q => q.t !== t && !q.off && q.dn <= 0).reduce(
          (a, q) => Math.min(a, hyp(q.x - p.x, q.y - p.y)),
          99,
        );
      if (S.setp) return;
      let sp = SPD(S, p) * 0.86;
      const toG = hyp(gx - p.x, MID - p.y);
      if (hum) {
        if (S.in[t].d) sp *= 0.35;
        const ty = clamp(p.y + (MID - p.y) * 0.02, 2, WD - 2);
        mvP(p, p.x + d * 4, ty, near < 2.4 ? sp * 0.45 : sp * 0.8, dt);
        return;
      }
      /* the computer carrier: run at goal, pass when pressed, shoot in range */
      if (toG < 23 && S.rnd() < dt * (toG < 15 ? 2.6 : 1.1)) return this.cpuShoot(S, p);
      if (near < 2.8 && S.rnd() < dt * 1.6) {
        const m = this.bestMate(S, p);
        if (m) return this.cpuPass(S, p, m);
      }
      if (S.chT > 9 && S.rnd() < dt * 0.6) {
        const m = this.bestMate(S, p);
        if (m) return this.cpuPass(S, p, m);
      }
      mvP(p, p.x + d * 4, p.y + (MID - p.y) * 0.08 + Math.sin(S.t * 1.7 + p.i) * 1.2, sp, dt);
    };
    Z.bestMate = function (S, p) {
      const d = dirOf(S, p.t);
      let best = null,
        bs = -1e9;
      S.P.forEach(q => {
        if (q.t !== p.t || q === p || q.off || q.r === 'G') return;
        const dist = hyp(q.x - p.x, q.y - p.y);
        if (dist < 6 || dist > 34) return;
        const open = S.P.filter(o => o.t !== p.t && !o.off).reduce(
            (a, o) => Math.min(a, hyp(o.x - q.x, o.y - q.y)),
            99,
          ),
          fw = (q.x - p.x) * d;
        const s = open * 1.6 + fw * 0.5 - dist * 0.1 + S.rnd() * 3;
        if (s > bs) {
          bs = s;
          best = q;
        }
      });
      return best;
    };
    Z.cpuPass = function (S, p, m) {
      const B = S.ball,
        lead = 2.5,
        tx = m.x + dirOf(S, p.t) * lead,
        ty = m.y,
        dx = tx - p.x,
        dy = ty - p.y,
        dist = hyp(dx, dy),
        v = dist * 0.75 + 3;
      B.o = -1;
      B.kt = S.t;
      B.kp = p.i;
      B.lt = p.t;
      const err = (5 - p.tec) * 0.04;
      const a = Math.atan2(dy, dx) + (S.rnd() - 0.5) * err;
      B.vx = Math.cos(a) * v;
      B.vy = Math.sin(a) * v;
      B.vz = dist > 26 ? 3.5 : 0;
      S.tg = { x: tx, y: ty, t: p.t, until: S.t + 2 };
      gnFxS('tok');
    };
    Z.cpuShoot = function (S, p) {
      const B = S.ball;
      B.o = -1;
      B.kt = S.t;
      B.kp = p.i;
      B.lt = p.t;
      this.shoot(S, p.t, p, MID + (S.rnd() - 0.5) * (GW + 1.2), 0.55 + S.rnd() * 0.4, 0);
      gnFxS('tok');
    };
    Z.cpuKick = function (S, p) {
      const B = S.ball,
        t = p.t;
      S.setp = null;
      if (S.ch.k === 'corner') {
        const tx = goalX(S, t) - dirOf(S, t) * (6 + S.rnd() * 6),
          ty = MID + (S.rnd() - 0.5) * 10,
          dx = tx - p.x,
          dy = ty - p.y,
          T0 = 1.4;
        B.o = -1;
        B.kt = S.t;
        B.kp = p.i;
        B.lt = t;
        B.vz = 4.9 * T0;
        B.vx = dx / T0;
        B.vy = dy / T0;
        S.tg = { x: tx, y: ty, t, until: S.t + 2 };
        gnFxS('tok');
        return;
      }
      if (hyp(goalX(S, t) - p.x, MID - p.y) < 30) return this.cpuShoot(S, p);
      const m = this.bestMate(S, p);
      if (m) this.cpuPass(S, p, m);
      else this.cpuShoot(S, p);
    };
    Z.keeper = function (S, p, dt) {
      const B = S.ball,
        gx = dirOf(S, p.t) > 0 ? 0 : L,
        s = gx < 1 ? 1 : -1;
      if (S.shot && S.shot.k === p.i) return;
      const ty = clamp(MID + (B.y - MID) * 0.25, G0 + 0.5, G1 - 0.5),
        tx = gx + s * (Math.abs(B.x - gx) < 25 ? 1.2 : 3);
      mvP(p, tx, ty, 4.5, dt);
      if (
        B.o < 0 &&
        B.z < 2.3 &&
        hyp(B.x - p.x, B.y - p.y) < 1.3 &&
        !S.shot &&
        S.t - B.kt > 0.2 &&
        B.lt !== p.t &&
        S.ph === 'play'
      ) {
        B.o = p.i;
        B.vx = B.vy = B.vz = 0;
        B.z = 0;
        this.endChance(S, 'SAVED BY THE KEEPER', p.nm, p.t === S.me);
      }
    };
    Z.ai = function (S, p, dt) {
      const B = S.ball,
        t = p.t,
        A = S.ch.t,
        d = dirOf(S, t),
        sp = SPD(S, p);
      let [hx, hy] = HOME(S, p, B.x, B.y, A);
      if (p.wall && S.setp) {
        return;
      }
      p.wall = 0;
      if (t === A) {
        if (S.tg && S.tg.t === t && S.t < S.tg.until) {
          const nr = S.P.filter(
            q => q.t === t && !q.off && q.r !== 'G' && B.o !== q.i && !(q.i === B.kp && S.t - B.kt < 1),
          ).reduce((a, q) => (hyp(q.x - S.tg.x, q.y - S.tg.y) < hyp(a.x - S.tg.x, a.y - S.tg.y) ? q : a));
          if (nr === p) {
            const near = hyp(B.x - S.tg.x, B.y - S.tg.y) < 12 || hyp(B.vx, B.vy) < 6;
            return mvP(p, near ? B.x : S.tg.x, near ? B.y : S.tg.y, sp, dt);
          }
        }
        if (B.o < 0 && !S.shot) {
          const nr = S.P.filter(q => q.t === t && !q.off && q.r !== 'G' && !(q.i === B.kp && S.t - B.kt < 0.6)).reduce(
            (a, q) => (hyp(q.x - B.x, q.y - B.y) < hyp(a.x - B.x, a.y - B.y) ? q : a),
          );
          if (nr === p) return mvP(p, B.x, B.y, sp, dt);
        }
        if (p.r === 'F') hx = d > 0 ? Math.min(hx, L - 9) : Math.max(hx, 9);
        mvP(p, clamp(hx, 2, L - 2), clamp(hy + Math.sin(S.t * 0.8 + p.i) * 3, 2, WD - 2), sp * 0.85, dt);
        return;
      }
      /* defending: nearest presses (and tackles), the rest hold shape */
      const cand = S.P.filter(q => q.t === t && !q.off && q.r !== 'G' && !(S.hum[t] && S.sel[t] === q.i) && q.dn <= 0),
        pr = cand.length
          ? cand.reduce((a, q) => (hyp(q.x - B.x, q.y - B.y) < hyp(a.x - B.x, a.y - B.y) ? q : a))
          : null;
      if (pr === p && !S.setp && S.chT > 1.2) {
        const o = B.o >= 0 ? S.P[B.o] : null;
        mvP(p, o ? o.x - d * 0.6 : B.x, o ? o.y : B.y, sp * (S.hum[t] ? 0.82 : 0.93), dt);
        if (
          o &&
          o.t !== t &&
          hyp(o.x - p.x, o.y - p.y) < 1.2 &&
          S.t - (p.tkT || 0) > 0.9 &&
          !(S.hum[o.t] && S.t - (o.card || 0) < 1.1)
        ) {
          p.tkT = S.t;
          const pw = 0.42 + 0.08 * (p.tck - o.drb) - (o.drib && S.t - o.drib < 0.6 ? 0.3 : 0) - (S.hum[o.t] ? 0.18 : 0);
          if (S.rnd() < 0.1) return this.foul(S, p, o, S.rnd() < 0.4);
          if (S.rnd() < pw) {
            B.o = p.i;
            B.lt = t;
            o.dn = 0.4;
            S.stat.tk[t]++;
            gnFxS('thup', { pitch: 0.8 });
            if (S.hum[o.t]) HAP('medium');
          }
        }
        return;
      }
      const mk = S.P.filter(q => q.t === A && !q.off && q.r !== 'G').reduce((a, q) =>
        hyp(q.x - hx, q.y - hy) < hyp(a.x - hx, a.y - hy) ? q : a,
      );
      const nb = hyp(mk.x - B.x, mk.y - B.y) < 22;
      hx = hx * (nb ? 0.5 : 0.7) + (mk.x - d * 2.4) * (nb ? 0.5 : 0.3);
      hy = hy * (nb ? 0.5 : 0.7) + mk.y * (nb ? 0.5 : 0.3);
      mvP(p, clamp(hx, 1, L - 1), clamp(hy, 1, WD - 1), sp * 0.8, dt);
    };
    /* replays */
    Z.rpF = function (S) {
      return {
        ts: S.t,
        P: S.P.map(p => [+p.x.toFixed(2), +p.y.toFixed(2), p.fa, p.sl > 0 ? 1 : 0]),
        b: [S.ball.x, S.ball.y, S.ball.z],
        cam: [S.cam.x, S.cam.y],
      };
    };
    Z.rpSet = function (S, f) {
      S.P.forEach((p, i) => {
        const a = f.P[i];
        if (a) {
          p.x = a[0];
          p.y = a[1];
          p.fa = a[2];
          p.rsl = a[3];
        }
      });
      S.ball.x = f.b[0];
      S.ball.y = f.b[1];
      S.ball.z = f.b[2];
      S.cam.x = f.cam[0];
      S.cam.y = f.cam[1];
    };
    Z.rpStart = function (S) {
      const f = S.frs.slice();
      S._rp = { f, k: 0, i: 0, len: Math.max(0.5, f[f.length - 1].ts - f[0].ts), end: this.rpF(S), o: S.ball.o };
      S.ball.o = -1;
      S.rp = 1;
    };
    Z.rpStep = function (S, dt) {
      const R = S._rp;
      R.k += dt * 0.5;
      const t0 = R.f[0].ts;
      while (R.i < R.f.length - 1 && R.f[R.i + 1].ts - t0 <= R.k) R.i++;
      this.rpSet(S, R.f[R.i]);
      S.gr += dt;
      if (R.k >= R.len) this.rpEnd(S);
    };
    Z.rpEnd = function (S) {
      const R = S._rp;
      if (!R) return;
      this.rpSet(S, R.end);
      S.ball.o = R.o;
      S.P.forEach(p => (p.rsl = 0));
      S._rp = null;
      S.rp = 0;
      S.frs = [];
      S.gr = S.t - 1.6;
    };
    /* drawing */
    let FBUF = null;
    Z.draw = function (c, S, t) {
      const G = geo(S);
      this.view(S);
      const shk = S.cel && S.t - S.cel.t < 0.45 && S.ph === 'after' ? Math.round(Math.sin(S.t * 90) * 2) : 0;
      const W = S.FBW,
        PPM = S.PPM;
      if (!FBUF) FBUF = document.createElement('canvas');
      if (FBUF.width !== W || FBUF.height !== BH) {
        FBUF.width = W;
        FBUF.height = BH;
      }
      const d = FBUF.getContext('2d');
      d.imageSmoothingEnabled = false;
      d.setTransform(1, 0, 0, 1, 0, 0);
      d.globalAlpha = 1;
      if (S.ph === 'lobby' || S.ph === 'count') {
        this.lobbyDraw(d, S, W);
      } else {
        const X = x => Math.round((x - S.cam.x) * PPM + W / 2) + shk,
          Y = y => Math.round((y - S.cam.y) * PPM * SQ + BH * 0.55),
          ZS = PPM * 0.8;
        const pc = pitch(PPM);
        d.fillStyle = '#2E8F1E';
        d.fillRect(0, 0, W, BH);
        d.drawImage(pc, Math.round(X(-MX)), Math.round(Y(-MY)));
        /* goals (back net first) */
        const goalD = (gx, s, front) => {
          /* a goal with depth: posts lean back a little so the frame reads in 3D */ const k = GH * ZS,
            lean = -s * Math.round(k * 0.32),
            xf = X(gx),
            xb = X(gx - s * 2.2),
            P = (x, y, z, l) => [x + (l ? Math.round(lean * z) : 0), Y(y) - Math.round(k * z)];
          if (!front) {
            const T0 = P(xf, G0, 1, 1),
              T1 = P(xf, G1, 1, 1),
              B0 = P(xb, G0, 0.82, 1),
              B1 = P(xb, G1, 0.82, 1);
            d.fillStyle = 'rgba(255,255,255,.14)';
            d.beginPath();
            d.moveTo(T0[0], T0[1]);
            d.lineTo(T1[0], T1[1]);
            d.lineTo(B1[0], B1[1]);
            d.lineTo(B0[0], B0[1]);
            d.fill();
            d.beginPath();
            d.moveTo(xb, Y(G0));
            d.lineTo(xb, Y(G1));
            d.lineTo(B1[0], B1[1]);
            d.lineTo(B0[0], B0[1]);
            d.fill();
            d.strokeStyle = 'rgba(255,255,255,.5)';
            d.lineWidth = 1;
            for (let i = 0; i <= 10; i++) {
              const y = G0 + (GW * i) / 10,
                a = P(xf, y, 1, 1),
                b = P(xb, y, 0.82, 1);
              d.beginPath();
              d.moveTo(a[0], a[1]);
              d.lineTo(b[0], b[1]);
              d.lineTo(xb, Y(y));
              d.stroke();
            }
            for (let j = 1; j <= 4; j++) {
              const z = (0.82 * j) / 5,
                a = P(xb, G0, z, 1),
                b = P(xb, G1, z, 1);
              d.beginPath();
              d.moveTo(a[0], a[1]);
              d.lineTo(b[0], b[1]);
              d.stroke();
            }
            return;
          }
          const T0 = P(xf, G0, 1, 1),
            T1 = P(xf, G1, 1, 1);
          d.strokeStyle = '#000';
          d.lineWidth = 4;
          d.lineCap = 'round';
          d.beginPath();
          d.moveTo(xf, Y(G0));
          d.lineTo(T0[0], T0[1]);
          d.lineTo(T1[0], T1[1]);
          d.lineTo(xf, Y(G1));
          d.globalAlpha = 0.25;
          d.stroke();
          d.globalAlpha = 1;
          d.strokeStyle = '#fff';
          d.lineWidth = 2;
          d.stroke();
          d.lineCap = 'butt';
          d.lineWidth = 1;
        };
        goalD(0, 1, 0);
        goalD(L, -1, 0);
        if (S.wx === 'rain' || S.wx === 'snow' || S.wx === 'night') wx(d, S, W, t, 1);
        /* aim line */
        [0, 1].forEach(tm => {
          if (!S.hum[tm] || (S.live && tm !== S.me && !S.tv)) return;
          const A = this.aimInfo(S, tm) || (S.aimN && S.aimN[tm]);
          if (!A || S.ph !== 'play') return;
          const c = S.P[S.ball.o];
          if (!c) return;
          d.fillStyle = 'rgba(255,255,255,.9)';
          const n = Math.round(A.dist / 1.6);
          for (let i = 1; i <= n; i++) {
            const f = i / n,
              x = c.x + A.ux * A.dist * f,
              y = c.y + A.uy * A.dist * f,
              z = A.loft ? 4 * f * (1 - f) * Math.min(9, A.dist * 0.35) : 0;
            if (i % 2) d.fillRect(X(x) - 1, Y(y) - Math.round(z * ZS) - 1, 2, 2);
          }
          if (A.mate >= 0 && S.P[A.mate]) {
            const q = S.P[A.mate],
              qx = X(q.x),
              qy = Y(q.y) - 22;
            d.font = '6px PS2P';
            const tw = Math.round(d.measureText('HAVE IT!').width + 8);
            d.fillStyle = '#fff';
            d.fillRect(qx - tw / 2, qy - 7, tw, 11);
            d.fillRect(qx - 1, qy + 4, 3, 3);
            T(d, 'HAVE IT!', qx, qy - 1, 6, '#111', 'center');
          }
          if (!A.shot) {
            d.strokeStyle = '#FFE14A';
            d.lineWidth = 1;
            d.beginPath();
            d.ellipse(X(A.tx), Y(A.ty), 5, 3, 0, 0, 7);
            d.stroke();
          } else {
            d.fillStyle = '#FFE14A';
            d.fillRect(X(goalX(S, tm)) - 2, Y(clamp(A.cy, G0 - 5, G1 + 5)) - Math.round(ZS * 1.2) - 2, 4, 4);
          }
        });
        /* players + ball, sorted by depth */
        const B = S.ball,
          list = S.P.filter(p => !p.off)
            .map(p => ({ y: p.y, p }))
            .concat([{ y: B.y + 0.01, b: 1 }])
            .sort((a, b) => a.y - b.y);
        list.forEach(o => {
          if (o.b) {
            const bx = X(B.x),
              by = Y(B.y);
            d.fillStyle = 'rgba(0,0,0,.3)';
            d.fillRect(bx - 2, by, 4, 2);
            const bz = by - Math.round(B.z * ZS) - 3;
            d.fillStyle = '#111';
            d.fillRect(bx - 2, bz - 1, 4, 4);
            d.fillStyle = '#fff';
            d.fillRect(bx - 1, bz, 2, 2);
            return;
          }
          const p = o.p,
            x = X(p.x),
            y = Y(p.y);
          if (x < -10 || x > W + 10) return;
          const ctl = S.hum[p.t] && S.sel[p.t] === p.i && S.ph === 'play' && (!S.live || p.t === S.me || S.tv);
          d.fillStyle = 'rgba(0,0,0,.28)';
          d.fillRect(x - 4, y, 8, 2);
          if (ctl) {
            const cc = S.tv ? (p.t ? '#FF7AB6' : '#FFE14A') : '#FFE14A';
            d.strokeStyle = cc;
            d.lineWidth = 2;
            d.beginPath();
            d.ellipse(x, y + 1, 7, 3, 0, 0, 7);
            d.stroke();
            d.lineWidth = 1;
            if (B.o !== p.i) {
              const ay = y - 28 - Math.round(Math.abs(Math.sin(t / 180)) * 3);
              d.fillStyle = cc;
              d.beginPath();
              d.moveTo(x - 4, ay);
              d.lineTo(x + 4, ay);
              d.lineTo(x, ay + 5);
              d.fill();
            }
          }
          const mv = hyp(p.vx, p.vy) > 0.6,
            fr = mv ? (Math.floor(t / 110 + p.i) % 2 ? 1 : 2) : 0,
            sl = p.sl > 0 || p.rsl,
            dn = p.dn > 0 && !sl;
          const o2 = spr(p.kit, p.sk, p.hr, fr, p.fa < 0, p.r === 'G');
          if (sl || dn) {
            d.save();
            d.translate(x, y - 3);
            d.rotate((((p.fa > 0 ? 1 : -1) * Math.PI) / 2) * (sl ? 1 : 0.9));
            d.drawImage(o2, -4, -7);
            d.restore();
          } else if (p.dvT && S.t - p.dvT < 0.7 && p.r === 'G') {
            d.save();
            d.translate(x, y - 6);
            d.rotate(((p.dive || 1) * Math.PI) / 2.6);
            d.drawImage(o2, -4, -7);
            d.restore();
          } else d.drawImage(o2, x - 4, y - 13);
          if (ctl || B.o === p.i) {
            d.font = '6px PS2P';
            const nm = ctl && S.live && !S.tv ? 'YOU' : p.nm;
            T(d, nm, x, y - 19, 6, ctl ? '#FFE14A' : '#fff', 'center', '#000');
          }
        });
        goalD(0, 1, 1);
        goalD(L, -1, 1);
        if (S.wx === 'night' || S.wx === 'rain' || S.wx === 'snow') wx(d, S, W, t, 0);
        this.hudDraw(d, S, W, t, X, Y);
      }
      if (S.paused) {
        d.fillStyle = 'rgba(0,0,0,.55)';
        d.fillRect(0, 0, W, BH);
        band(d, W, 'PAUSED', S.tv ? 'Press START on a phone to keep playing' : 'Tap anywhere to keep playing');
      }
      c.save();
      c.imageSmoothingEnabled = false;
      if (G.rot) {
        c.translate(100, 0);
        c.rotate(Math.PI / 2);
      } else c.scale(G.k, G.k);
      c.drawImage(FBUF, 0, 0, G.W, 100);
      c.restore();
      c.imageSmoothingEnabled = true;
      const h = document.getElementById('archud');
      if (h) h.style.display = 'none';
    };
    function wx(d, S, W, t, under) {
      if (S.wx === 'night' && !under) {
        d.fillStyle = 'rgba(6,10,30,.42)';
        d.fillRect(0, 0, W, BH);
        [0.12, 0.88].forEach(x => {
          const g = d.createRadialGradient(W * x, 8, 2, W * x, 8, 150);
          g.addColorStop(0, 'rgba(255,250,210,.28)');
          g.addColorStop(1, 'rgba(255,250,210,0)');
          d.fillStyle = g;
          d.fillRect(0, 0, W, BH);
        });
      }
      if (S.wx === 'rain' && !under) {
        d.strokeStyle = 'rgba(200,215,255,.45)';
        d.lineWidth = 1;
        const s = t / 1000;
        for (let i = 0; i < 80; i++) {
          const x = ((i * 53.3 + s * 90) % (W + 20)) - 10,
            y = (i * 29.1 + s * 260) % BH;
          d.beginPath();
          d.moveTo(x, y);
          d.lineTo(x - 3, y + 9);
          d.stroke();
        }
      }
      if (S.wx === 'snow' && !under) {
        d.fillStyle = 'rgba(255,255,255,.9)';
        const s = t / 1000;
        for (let i = 0; i < 70; i++) {
          const x = ((i * 61.7 + Math.sin(s + i) * 8 + s * 12) % (W + 6)) - 3,
            y = (i * 37.3 + s * 28) % BH;
          d.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3);
        }
      }
      if (S.wx === 'snow' && under) {
        d.fillStyle = 'rgba(255,255,255,.12)';
        d.fillRect(0, 0, W, BH);
      }
    }
    function band(d, W, s, sub, col) {
      const h = sub ? 40 : 28,
        y = Math.round(BH * 0.46 - h / 2);
      d.fillStyle = 'rgba(8,10,8,.82)';
      d.fillRect(16, y, W - 32, h);
      d.strokeStyle = 'rgba(255,255,255,.5)';
      d.lineWidth = 1;
      d.strokeRect(16.5, y + 0.5, W - 33, h - 1);
      T(
        d,
        s,
        W / 2,
        y + (sub ? 14 : h / 2 + 1),
        s.length > 22 ? 8 : s.length > 16 ? 10 : 12,
        col || '#fff',
        'center',
        '#000',
      );
      if (sub) T(d, sub, W / 2, y + 30, 6, '#DDE8D0', 'center');
    }
    function tbar(d, W, s, yy, tip) {
      const sz = s.length > 34 ? 7 : 8;
      d.font = sz + 'px PS2P';
      let lines = [s];
      if (d.measureText(s).width > W - 44) {
        const ws = s.split(' ');
        let a = '';
        const out = [];
        ws.forEach(x => {
          const tt = a ? a + ' ' + x : x;
          if (d.measureText(tt).width > W - 44 && a) {
            out.push(a);
            a = x;
          } else a = tt;
        });
        out.push(a);
        lines = out.slice(0, 3);
      }
      const w = Math.min(W - 24, Math.round(Math.max(...lines.map(l => d.measureText(l).width)) + 30)),
        h = lines.length * 12 + 8,
        y = Math.round((yy || BH * 0.42) - (lines.length - 1) * 6);
      d.fillStyle = tip ? 'rgba(20,60,140,.92)' : 'rgba(8,10,8,.86)';
      d.fillRect(Math.round(W / 2 - w / 2), y, w, h);
      d.strokeStyle = tip ? '#FFE14A' : 'rgba(255,255,255,.45)';
      d.strokeRect(Math.round(W / 2 - w / 2) + 0.5, y + 0.5, w - 1, h - 1);
      lines.forEach((l, i) => T(d, l, W / 2, y + 10 + i * 12, sz, '#fff', 'center'));
    }
    Z.hudDraw = function (d, S, W, t, X, Y) {
      const M = S.M,
        k0 = KITS[M.my.kit],
        k1 = KITS[M.op.kit];
      if (S.rp) {
        d.fillStyle = 'rgba(0,0,0,.6)';
        d.fillRect(70, 4, 74, 15);
        d.fillStyle = '#E4002B';
        d.fillRect(74, 9, 5, 5);
        T(d, 'REPLAY', 110, 12, 7, '#fff', 'center');
      } else {
        /* stopwatch + score bug */ const o0 = S.tv ? 4 : 70;
        d.fillStyle = 'rgba(10,12,10,.85)';
        d.fillRect(o0, 4, 30, 15);
        d.fillStyle = '#fff';
        d.beginPath();
        d.arc(o0 + 8, 11.5, 4.5, 0, 7);
        d.fill();
        d.fillStyle = '#111';
        d.fillRect(o0 + 8, 8, 1, 4);
        d.fillRect(o0 + 8, 11, 3, 1);
        T(d, `${S.min || 0}'`, o0 + 22, 12, 6, '#fff', 'center');
        const a = abbr(M.my.name),
          b = abbr(M.op.name),
          s = `${a} ${M.sc[0]} - ${M.sc[1]} ${b}`;
        d.font = '7px PS2P';
        const w = Math.round(d.measureText(s).width + 26);
        const sx = o0 + 33;
        d.fillStyle = '#F2F2F2';
        d.fillRect(sx, 4, w, 15);
        d.fillStyle = k0[0];
        d.fillRect(sx, 4, 5, 15);
        d.fillStyle = k1[0];
        d.fillRect(sx + w - 5, 4, 5, 15);
        T(d, s, sx + w / 2, 12, 7, '#111', 'center');
      }
      if (!S.live && !S.tv && S.ph !== 'ft') {
        const px = PAUSE_X(W);
        d.fillStyle = '#fff';
        d.fillRect(px - 4, 5, 3, 10);
        d.fillRect(px + 2, 5, 3, 10);
      }
      if (S.wx && S.wx !== 'clear' && !S.rp)
        T(d, { rain: 'RAIN', snow: 'SNOW', night: 'NIGHT' }[S.wx] || '', W - 6, 11, 6, '#fff', 'right', '#000');
      /* mini-map */
      if (S.ph === 'play' || S.ph === 'pre' || S.ph === 'after') {
        const mw = 56,
          mh = 36,
          mx = 4,
          my = BH - mh - 4;
        d.fillStyle = 'rgba(20,70,20,.75)';
        d.fillRect(mx, my, mw, mh);
        d.strokeStyle = 'rgba(255,255,255,.7)';
        d.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);
        d.beginPath();
        d.moveTo(mx + mw / 2, my);
        d.lineTo(mx + mw / 2, my + mh);
        d.stroke();
        S.P.forEach(p => {
          if (p.off) return;
          d.fillStyle = KITS[p.t ? M.op.kit : M.my.kit][0];
          d.fillRect(mx + Math.round((p.x / L) * mw) - 1, my + Math.round((p.y / WD) * mh) - 1, 2, 2);
        });
        d.fillStyle = '#fff';
        d.fillRect(mx + Math.round((S.ball.x / L) * mw) - 1, my + Math.round((S.ball.y / WD) * mh) - 1, 3, 3);
      }
      /* player card for whoever just got the ball on a human team */
      const o = S.ball.o >= 0 ? S.P[S.ball.o] : null;
      if (o && S.hum[o.t] && o.card && S.t - o.card < 2.2 && S.ph === 'play' && (!S.live || o.t === S.me)) {
        const cx = 64,
          cy = BH - 48;
        d.fillStyle = 'rgba(10,12,10,.88)';
        d.fillRect(cx, cy, 86, 44);
        d.fillStyle = o.kit[0];
        d.fillRect(cx, cy, 86, 9);
        T(d, o.nm, cx + 3, cy + 5, 6, '#fff', 'left', '#000');
        [
          ['SPD', o.spd],
          ['DRB', o.drb],
          ['TCK', o.tck],
          ['TEC', o.tec],
        ].forEach(([k, v], i) => T(d, `${k} ${v}`, cx + 3, cy + 15 + i * 8, 6, '#fff'));
        const FI = rsImg('faces');
        if (FI) {
          const fi = [...String(o.nm)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 16;
          d.drawImage(FI, (fi % 4) * 32, Math.floor(fi / 4) * 32, 32, 32, cx + 52, cy + 10, 32, 32);
        } else {
          d.fillStyle = o.sk;
          d.fillRect(cx + 52, cy + 16, 16, 16);
          d.fillStyle = o.hr;
          d.fillRect(cx + 52, cy + 14, 16, 5);
        }
      }
      {
        const o = S.ball.o >= 0 ? S.P[S.ball.o] : null;
        if (
          o &&
          S.ph === 'play' &&
          S.hum[o.t] &&
          (!S.live || o.t === S.me || S.tv) &&
          !this.aimInfo(S, o.t) &&
          !S.setp
        ) {
          const gx = goalX(S, o.t);
          if (hyp(gx - o.x, MID - o.y) < 26 && (gx - o.x) * dirOf(S, o.t) > 4) {
            const pl = Math.floor(t / 260) % 2;
            T(d, 'SHOOT!', X(o.x), Y(o.y) - 32, 7, pl ? '#FFE14A' : '#fff', 'center', '#000');
          }
        }
      }
      /* power bar while aiming */
      const A = S.tv ? this.aimInfo(S, 0) || this.aimInfo(S, 1) : S.hum[S.me] && this.aimInfo(S, S.me);
      if (A && S.ph === 'play') {
        const bw = 60,
          bx = W - bw - 8,
          by = BH - 14;
        d.fillStyle = 'rgba(0,0,0,.6)';
        d.fillRect(bx - 2, by - 2, bw + 4, 10);
        d.fillStyle = A.p > 0.86 && A.shot ? '#E4002B' : '#7CFC00';
        d.fillRect(bx, by, Math.round(bw * A.p), 6);
        T(d, A.shot ? 'SHOOT' : A.loft ? 'CROSS' : 'PASS', bx + bw / 2, by - 8, 6, '#fff', 'center', '#000');
      }
      /* text */
      if (S.ph === 'pre' || (S.tk && S.t - S.tk.t < 1.8 && S.ph === 'play')) tbar(d, W, S.tk ? S.tk.txt : '');
      if (S.ph === 'half') band(d, W, S.tk ? S.tk.txt : '', S.tk && S.tk.sub);
      if (S.ph === 'intro') {
        band(
          d,
          W,
          `${String(S.M.my.name).toUpperCase()} v ${String(S.M.op.name).toUpperCase()}`,
          S.M.label || 'Tap to kick off',
        );
      }
      if (S.cel && S.ph === 'after' && !S.rp && S.t - S.cel.t < 2.4) {
        const e = S.t - S.cel.t,
          K = KITS[S.cel.team ? M.op.kit : M.my.kit];
        if (e < 0.12) {
          d.fillStyle = 'rgba(255,255,255,.55)';
          d.fillRect(0, 0, W, BH);
        }
        for (let i = 0; i < 60; i++) {
          const x = (i * 37.7 + e * 20 * ((i % 5) + 1)) % W,
            y = ((i * 23.3) % 60) + e * 70 * (0.6 + (i % 4) * 0.2) - 20;
          d.fillStyle = [K[0], K[1], '#FFE14A'][i % 3];
          d.fillRect(Math.round(x), Math.round(y), 2, 3);
        }
      }
      if (S.res && !S.rp && (S.ph === 'after' || S.ph === 'ft')) {
        if (S.res.goal) {
          const s = 1 + Math.min(0.3, (S.t - S.res.t) * 0.6);
          d.save();
          d.translate(W / 2, BH * 0.4);
          d.scale(s, s);
          T(d, 'GOAL!', 2, 2, 26, '#000', 'center');
          T(d, 'GOAL!', 0, 0, 26, '#FFE14A', 'center', '#7A4B00');
          d.restore();
          T(d, S.res.sub, W / 2, BH * 0.4 + 26, 7, '#fff', 'center', '#000');
        } else {
          band(d, W, S.res.txt, S.res.sub, S.res.ok ? '#FFE14A' : '#fff');
          const TI = rsImg('trophy');
          if (S.res.fin && S.cfg && S.cfg.cup && S.liveRes && S.liveRes.w === 0 && TI) {
            const bob = Math.round(Math.sin(t / 200) * 2);
            d.drawImage(TI, Math.round(W / 2 - 24), Math.round(BH * 0.46 - 20 - 62 + bob), 48, 56);
            T(d, 'CUP WINNERS!', W / 2, BH * 0.46 + 30, 8, '#FFE14A', 'center', '#000');
          }
        }
      }
      if (S.ph === 'pen' && S.pen) {
        const P = S.pen,
          att = S.hum[P.t] && (P.t === S.me || S.tv),
          kp = S.hum[1 - P.t] && (1 - P.t === S.me || S.tv);
        if (!P.kick) {
          const yb = BH - 30;
          if (S.tv) tbar(d, W, 'PENALTY: shooter aims on the phone, keeper picks X, A or B', yb);
          else if (att) tbar(d, W, 'Drag toward the goal and let go to shoot', yb);
          else if (kp)
            tbar(
              d,
              W,
              P.dv == null
                ? 'Tap above or below the keeper to dive'
                : P.dv
                  ? 'Diving ' + (P.dv < 0 ? 'up' : 'down')
                  : 'Staying in the middle',
              yb,
            );
        }
        if (S.pens) T(d, `PENS ${S.pens.k[0]}-${S.pens.k[1]}`, W - 6, 24, 6, '#FFE14A', 'right', '#000');
        const pd = S.in[P.t] && S.in[P.t].pd,
          pc = S.in[P.t] && S.in[P.t].pc;
        if (att && pd && pc) {
          d.strokeStyle = '#FFE14A';
          d.beginPath();
          d.moveTo(pd.bx, pd.by);
          d.lineTo(pc.bx, pc.by);
          d.stroke();
        }
      }
      if (S.ph === 'play' && S.tip) {
        tbar(d, W, S.tip.txt, BH - 84, 1);
      }
      if (S.pop && S.t - S.pop.t < 2.5) {
        d.fillStyle = 'rgba(30,90,30,.9)';
        d.fillRect(W / 2 - 80, 22, 160, 16);
        T(d, S.pop.txt, W / 2, 30, 6, '#fff', 'center');
      }
    };
    Z.lobbyDraw = function (d, S, W) {
      d.fillStyle = '#1F7A1F';
      d.fillRect(0, 0, W, BH);
      for (let i = 0; i < 12; i++) {
        d.fillStyle = i % 2 ? '#2A8F2A' : '#237F23';
        d.fillRect(0, i * 20, W, 20);
      }
      const N = S.net,
        o = other(me);
      band(
        d,
        W,
        S.ph === 'count'
          ? `KICK OFF IN ${Math.max(1, Math.ceil((N && N.goAt ? N.goAt - performance.now() : S.goN || 0) / 1000))}`
          : `Waiting for ${String(nameOf(o))}`,
        S.ph === 'count' ? 'Get ready' : 'Ask them to tap Play live on their phone',
      );
    };
    /* quit/forfeit + finish hook */
    window.__rs = Z;
    Z.goalXp = (S, t) => goalX(S, t);
    /* for the TV pads */
    Z.tvSwitch = function (S, t) {
      const B = S.ball,
        c = S.P.filter(p => p.t === t && p.r !== 'G' && !p.off && p.i !== S.sel[t]).sort(
          (a, b) => hyp(a.x - B.x, a.y - B.y) - hyp(b.x - B.x, b.y - B.y),
        );
      if (c[0]) {
        S.sel[t] = c[0].i;
        S.selT = S.t + 1.2;
        gnFxS('tok');
      }
    };
    Z.tvSlide = function (S, t) {
      const p = S.P[S.sel[t]];
      if (!p) return;
      const sk = S.stk && S.stk[t];
      let dx, dy;
      if (sk && hyp(sk.x, sk.y) > 0.2) {
        dx = sk.x;
        dy = sk.y;
      } else {
        dx = S.ball.x - p.x;
        dy = (S.ball.y - p.y) * SQ;
      }
      this.slide(S, t, dx, dy);
    };
    Z.tvDrib = function (S, t) {
      if (!this.hasBall(S, t)) return;
      const d = dirOf(S, t),
        sk = S.stk && S.stk[t];
      this.dribble(S, t, d * 1, sk ? sk.y * 0.6 : 0);
    };
    /* LIVE: both phones at once */
    const SNK = [
      't',
      'ph',
      'half',
      'min',
      'ci',
      'ch',
      'M',
      'P',
      'ball',
      'tk',
      'res',
      'sel',
      'shot',
      'tg',
      'rp',
      'final',
      'liveRes',
      'pen',
      'pens',
      'setp',
      'wx',
      'chT',
      'hint',
      'pop',
      'gr',
      'aimN',
      'stat',
      'cards',
      'over',
    ];
    Z.liveInit = function (S) {
      const role = S.cfg.role;
      S.net = { role, seq: 0, out: [], seen: 0, last: 0, ot: 0, goAt: 0 };
      const db = store.db,
        gid = ARS && ARS.gid;
      if (!db || !gid) return;
      try {
        S.net.my = db.doc('live/' + gid + '_rs_' + me);
        S.net.unsub = db.doc('live/' + gid + '_rs_' + other(me)).onSnapshot(
          s => {
            const d = s.exists ? s.data() : null;
            if (ARS && ARS.S === S && S.net) rsIn(S, d);
          },
          () => {},
        );
      } catch (e) {
        report(e);
      }
      rsSend(S, true);
    };
    function rsSend(S, force) {
      const N = S.net;
      if (!N || !N.my) return;
      const n = performance.now(),
        host = N.role === 'host';
      if (!force) {
        if (host) {
          if (n - N.last < 110) return;
        } else if (!(N.dirty && n - N.last >= 60) && n - N.last < 1000) {
          if (N.dirty && !N.tm)
            N.tm = setTimeout(() => {
              N.tm = 0;
              rsSend(S);
            }, 65);
          return;
        }
      }
      N.last = n;
      N.dirty = 0;
      let body;
      if (host) {
        S.aimN = [0, 1].map(t => {
          const A = Z.aimInfo(S, t);
          return A
            ? {
                ux: +A.ux.toFixed(3),
                uy: +A.uy.toFixed(3),
                p: +A.p.toFixed(2),
                shot: A.shot,
                dist: +A.dist.toFixed(1),
                loft: A.loft,
                tx: +A.tx.toFixed(1),
                ty: +A.ty.toFixed(1),
                cy: A.cy,
              }
            : null;
        });
        const Zs = {};
        SNK.forEach(k => (Zs[k] = S[k]));
        Zs.go = N.goAt ? Math.max(0, N.goAt - n) : 0;
        Zs.cam = S.cam;
        body = {
          rs: 1,
          host: 1,
          at: Date.now(),
          kit: S.M.my.kit,
          s: JSON.stringify(Zs, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)),
        };
      } else body = { rs: 1, host: 0, at: Date.now(), kit: KITK.get().k, acts: JSON.stringify(N.out) };
      try {
        N.my.set(body).catch(() => {});
      } catch (e) {
        report(e);
      }
    }
    function rsIn(S, d) {
      const N = S.net;
      if (!d || !d.rs) return;
      const fresh = !d.bye && Math.abs(Date.now() - d.at) < 8000;
      if (N.role === 'host') {
        if (d.host) {
          if (fresh && S.ph === 'lobby' && me === 'p2') {
            N.role = 'guest';
            S.cfg.role = 'guest';
            S.me = 1;
            S.wx = null;
            N.last = 0;
            rsSend(S, true);
            try {
              rsApply(S, JSON.parse(d.s));
            } catch (e) {
              report(e);
            }
          }
          return;
        }
        if (d.bye) {
          N.gone = 1;
          return;
        }
        if (!fresh) return;
        N.ot = performance.now();
        N.gone = 0;
        if (S.ph === 'lobby' && d.kit != null) {
          let k = d.kit;
          if (k === S.M.my.kit) k = (k + 1) % KITS.length;
          S.M.op.kit = k;
          S.P.forEach(p => {
            if (p.t === 1) p.kit = KITS[k];
          });
        }
        let acts = [];
        try {
          acts = JSON.parse(d.acts || '[]');
        } catch (e) {
          report(e);
        }
        if (S.ph === 'lobby' || S.ph === 'count') {
          acts.forEach(a => {
            if (a.n > N.seen) N.seen = a.n;
          });
          return;
        }
        acts.forEach(a => {
          if (a.n <= N.seen) return;
          N.seen = a.n;
          if (S.over) return;
          const b = { bx: a.x, by: a.y };
          if (S.ph === 'pen' && a.k === 'u' && S.pen && S.pen.t === 1) return Z.penUp(S, 1, b);
          if (S.ph === 'pen' && a.k === 'm' && S.in[1].pd) {
            S.in[1].pc = b;
            return;
          }
          if (S.ph === 'pen' && a.k === 'd' && S.pen && S.pen.t !== 1 && a.Y != null) {
            if (S.pen.dv == null) {
              S.pen.dv = a.Y < MID - 1.2 ? -1 : a.Y > MID + 1.2 ? 1 : 0;
            }
            return;
          }
          Z.hIn(S, 1, a.k, b, a.rt, { X: a.X, Y: a.Y });
        });
        return;
      }
      if (!d.host) return;
      if (d.bye) {
        N.gone = 1;
        return;
      }
      if (!fresh || !d.s) return;
      N.ot = performance.now();
      N.gone = 0;
      let z;
      try {
        z = JSON.parse(d.s);
      } catch (_) {
        return;
      }
      rsApply(S, z);
    }
    function rsApply(S, z) {
      const N = S.net,
        old = S.P || [];
      N.go = z.go;
      S.camT = z.cam;
      const ov = z.over;
      delete z.cam;
      delete z.go;
      delete z.over;
      (z.P || []).forEach((q, i) => {
        const o = old[i];
        q._tx = q.x;
        q._ty = q.y;
        if (o && hyp(o.x - q.x, o.y - q.y) < 6) {
          q.x = o.x;
          q.y = o.y;
        }
      });
      const ob = S.ball;
      Object.assign(S, z);
      S.me = 1;
      S.hum = [1, 1];
      if (ob && S.ball && hyp(ob.x - S.ball.x, ob.y - S.ball.y) < 5) {
        S.ball._tx = S.ball.x;
        S.ball._ty = S.ball.y;
        S.ball.x = ob.x;
        S.ball.y = ob.y;
      }
      if (!S.cam || Math.abs(S.cam.x - S.camT.x) > 30) S.cam = Object.assign({}, S.camT);
      if (ov && S.final)
        setTimeout(() => {
          if (ARS && ARS.S === S) S.over = true;
        }, 800);
    }
    Z.gEv = function (S, k, b) {
      const N = S.net;
      if (!N) return;
      if (S.ph === 'lobby' || S.ph === 'count') return;
      const w = this.toW(S, b),
        e = {
          n: ++N.seq,
          k,
          x: +b.bx.toFixed(1),
          y: +b.by.toFixed(1),
          X: +w.X.toFixed(2),
          Y: +w.Y.toFixed(2),
          rt: +(performance.now() / 1000).toFixed(3),
        };
      const Ls = N.out[N.out.length - 1];
      if (k === 'm' && Ls && Ls.k === 'm' && !N.sentM) N.out[N.out.length - 1] = e;
      else N.out.push(e);
      N.sentM = 0;
      if (N.out.length > 40) N.out.splice(0, N.out.length - 40);
      N.dirty = 1;
      /* draw our own aim right away */ if (k === 'd') N.dn = b;
      if (k === 'm' && N.dn) N.cur = b;
      if (k === 'u') {
        N.dn = null;
        N.cur = null;
      }
      rsSend(S);
    };
    function gStep(S, dt) {
      const k = Math.min(1, dt * 14);
      (S.P || []).forEach(p => {
        if (p._tx == null) return;
        p.x += (p._tx - p.x) * k;
        p.y += (p._ty - p.y) * k;
      });
      const B = S.ball;
      if (B && B._tx != null) {
        B.x += (B._tx - B.x) * k;
        B.y += (B._ty - B.y) * k;
      }
      if (S.camT && S.cam) {
        S.cam.x += (S.camT.x - S.cam.x) * k;
        S.cam.y += (S.camT.y - S.cam.y) * k;
      }
    }
    {
      const st0 = Z.step,
        in0 = Z.hIn;
      Z.step = function (S, dt) {
        if (!S.live) return st0.call(this, S, dt);
        const N = S.net;
        if (!N) {
          return st0.call(this, S, dt);
        }
        if (N.role === 'guest') {
          gStep(S, dt);
          rsSend(S);
          return;
        }
        const n = performance.now();
        if (S.ph === 'lobby') {
          if (N.ot && n - N.ot < 4000 && !N.gone) {
            S.ph = 'count';
            N.goAt = n + 3000;
          }
          rsSend(S);
          return;
        }
        if (S.ph === 'count') {
          if (n >= N.goAt) {
            N.goAt = 0;
            this.nextChance(S);
          }
          rsSend(S);
          return;
        }
        if (N.gone && !S.final) {
          rsSend(S);
          return;
        }
        st0.call(this, S, dt);
        rsSend(S, !!S.over || !!S.final);
      };
      /* penalties: the kicker's drag is read on up */
      Z.hIn = function (S, t, k, b, rt, wp) {
        if (S.ph === 'pen' && S.pen) {
          if (k === 'u' && S.pen.t === t) return this.penUp(S, t, b);
          if (k === 'm' && S.in[t].pd) {
            S.in[t].pc = b;
            return;
          }
        }
        return in0.call(this, S, t, k, b, rt, wp);
      };
    }
    /* the guest draws its own drag right away (the host's copy arrives a moment later) */
    {
      const ai0 = Z.aimInfo;
      Z.aimInfo = function (S, t) {
        if (S.net && S.net.role === 'guest') {
          if (t !== S.me) return null;
          const N = S.net;
          if (!N.dn || !N.cur || !this.hasBall(S, t)) return null;
          const I = { d: N.dn, c: N.cur };
          const sv = S.in[t];
          S.in[t] = I;
          const r = ai0.call(this, S, t);
          S.in[t] = sv;
          return r;
        }
        return ai0.call(this, S, t);
      };
    }
    function rsStop(S) {
      const N = S && S.net;
      if (!N) return;
      try {
        N.unsub && N.unsub();
      } catch (e) {
        report(e);
      }
      try {
        N.my && N.my.set({ rs: 1, host: N.role === 'host' ? 1 : 0, at: 0, bye: 1 }).catch(() => {});
      } catch (e) {
        report(e);
      }
      S.net = null;
    }
    /* lost connection */
    {
      const dr0 = Z.draw;
      Z.draw = function (c, S, t) {
        dr0.call(this, c, S, t);
        const N = S.net;
        if (!S.live || !N || S.final) return;
        const n = performance.now();
        if ((N.gone || (N.ot && n - N.ot > 6000)) && S.ph !== 'lobby') {
          const G = geo(S);
          c.save();
          if (G.rot) {
            c.translate(100, 0);
            c.rotate(Math.PI / 2);
          } else c.scale(G.k, G.k);
          c.fillStyle = 'rgba(0,0,0,.6)';
          c.fillRect(0, 40, G.W, 20);
          c.fillStyle = '#fff';
          c.font = '4px PS2P';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(N.gone ? 'SHE LEFT THE GAME' : 'LOST CONNECTION...', G.W / 2, 48);
          c.font = '2.6px PS2P';
          c.fillText(N.gone ? 'Tap the menu button to leave' : 'Waiting for their phone', G.W / 2, 54.5);
          c.restore();
        }
      };
    }
    window.__rsLive = { rsStop };
    /* season vs the computer + the game card */
    const TEAMS = [
      ['Harbor Town', 1, 3],
      ['Pine Hill', 4, 2],
      ['Red Rock', 6, 3],
      ['Kingsport', 3, 4],
      ['Westfield', 8, 2],
      ['Northgate', 2, 3],
      ['Riverside', 5, 4],
      ['Ashford', 9, 2],
      ['Lakeview', 7, 5],
    ];
    const SVS = LSJ('gn-rs-season', () => null);
    const SVnew = () => {
      const kit = KITK.get().k,
        ts = [{ name: nameOf(me) === 'Jen' || !nameOf(me) ? 'Tampa Bay' : nameOf(me) + ' FC', kit, str: 3 }].concat(
          TEAMS.map(a => ({ name: a[0], kit: a[1] === kit ? (kit + 2) % KITS.length : a[1], str: a[2] })),
        );
      const n = ts.length,
        ids = ts.map((_, i) => i),
        wk = [];
      for (let r = 0; r < n - 1; r++) {
        const pr = [];
        for (let i = 0; i < n / 2; i++) {
          const a = ids[i],
            b = ids[n - 1 - i];
          pr.push(r % 2 ? [b, a] : [a, b]);
        }
        wk.push(pr);
        ids.splice(1, 0, ids.pop());
      }
      return {
        yr: 1,
        ts,
        wk,
        w: 0,
        tab: ts.map(() => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 })),
        last: null,
        champ: null,
      };
    };
    const tbl = SV =>
      SV.tab
        .map((r, i) => Object.assign({ i, pts: r.w * 3 + r.d, gd: r.gf - r.ga }, r))
        .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
    const simG = (a, b, r) => {
      const g = s => {
        let n = 0;
        const lam = 1.15 + 0.28 * s;
        for (let i = 0; i < 8; i++) if (r() < lam / 8) n++;
        return n;
      };
      return [g(a.str - b.str), g(b.str - a.str)];
    };
    function SVafter(SV, my, op) {
      const pr = SV.wk[SV.w],
        mine = pr.find(p => p[0] === 0 || p[1] === 0);
      pr.forEach(p => {
        let a, b;
        if (p === mine) {
          [a, b] = p[0] === 0 ? [my, op] : [op, my];
        } else [a, b] = simG(SV.ts[p[0]], SV.ts[p[1]], Math.random);
        const A = SV.tab[p[0]],
          B = SV.tab[p[1]];
        A.p++;
        B.p++;
        A.gf += a;
        A.ga += b;
        B.gf += b;
        B.ga += a;
        if (a > b) {
          A.w++;
          B.l++;
        } else if (b > a) {
          B.w++;
          A.l++;
        } else {
          A.d++;
          B.d++;
        }
      });
      SV.last = { my, op, vs: SV.ts[mine[0] === 0 ? mine[1] : mine[0]].name };
      SV.w++;
      if (SV.w >= SV.wk.length) {
        const t = tbl(SV);
        SV.pos = t.findIndex(r => r.i === 0) + 1;
        SV.lg = t[0].i === 0 ? 1 : 0;
        if (SV.pos <= 2) {
          SV.cup = { op: t[SV.pos === 1 ? 1 : 0].i };
        } else SV.champ = 0;
      }
    }
    function SVcup(SV, my, op, pw) {
      SV.last = { my, op, vs: SV.ts[SV.cup.op].name, cup: 1 };
      SV.champ = pw === 0 ? 1 : 0;
      SV.cup = null;
    }
    const RSUI = { pick: null };
    const kitSw = (cur, act) =>
      `<div class="qbsw">${KITS.map((k, i) => `<button class="${i === cur ? 'on' : ''}" style="background:linear-gradient(90deg,${k[0]} 60%,${k[1]} 60%)" data-act="${act}" data-k="${i}" aria-label="Kit ${i + 1}"></button>`).join('')}</div>`;
    const wxChips = () =>
      `<div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'snow', 'night'].map(w => `<button class="${WXK.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="soccer-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`;
    function seasonHTML() {
      let SV = SVS.get();
      if (!SV) {
        SV = SVnew();
        SVS.set(SV);
      }
      const t = tbl(SV),
        me0 = SV.ts[0];
      let h = `<div class="qbs"><img src="${RSART.goal}" alt="" style="width:102px;height:80px;image-rendering:pixelated;align-self:center"><h3>${esc(me0.name)} · Season ${SV.yr}</h3>`;
      if (SV.last)
        h += `<div class="qbbox"><small>Last match</small><b>${esc(me0.name)} ${SV.last.my} - ${SV.last.op} ${esc(SV.last.vs)}</b></div>`;
      if (SV.cup) {
        const o = SV.ts[SV.cup.op];
        h += `<div class="qbbox"><img src="${RSART.trophy}" alt="" style="width:48px;height:56px;image-rendering:pixelated;border-radius:8px;align-self:center"><small>Cup final${SV.lg ? ' · league champions!' : ''}</small><b>vs ${esc(o.name)}</b><span>Win it and the season is yours. A draw goes to penalties.</span><button class="btn arcplay" data-act="soccer-sgo">▶ Play the final</button></div>`;
      } else if (SV.w < SV.wk.length) {
        const p = SV.wk[SV.w].find(p => p[0] === 0 || p[1] === 0),
          o = SV.ts[p[0] === 0 ? p[1] : p[0]];
        h += `<div class="qbbox"><small>Week ${SV.w + 1} of ${SV.wk.length}</small><b>vs ${esc(o.name)}</b><span>Strength ${'★'.repeat(o.str)}${'☆'.repeat(5 - o.str)}</span><button class="btn arcplay" data-act="soccer-sgo">▶ Play match</button></div>`;
      } else
        h += `<div class="qbbox"><small>Season over</small>${SV.champ ? `<img src="${RSART.trophy}" alt="" style="width:72px;height:84px;image-rendering:pixelated;border-radius:10px;align-self:center">` : ''}<b>${SV.champ ? 'Cup winners!' : SV.pos <= 2 ? 'Lost the final' : `Finished ${SV.pos}${['st', 'nd', 'rd'][SV.pos - 1] || 'th'}`}</b><span>${SV.lg ? 'League champions too.' : `League: ${SV.pos}${['st', 'nd', 'rd'][SV.pos - 1] || 'th'}`}</span><button class="btn arcplay" data-act="soccer-snext">▶ Next season</button></div>`;
      h += `<div class="qbbox"><small>Table</small><div style="font:700 .78rem var(--body);display:grid;grid-template-columns:1.4em 1fr 2em 2.4em 2.2em;gap:2px 6px">${t.map((r, i) => `<span>${i + 1}</span><span style="${r.i === 0 ? 'color:#1E2233;font-weight:900' : ''}">${esc(SV.ts[r.i].name)}</span><span>${r.p}</span><span>${r.gd > 0 ? '+' : ''}${r.gd}</span><b style="font-size:.85rem">${r.pts}</b>`).join('')}</div></div>`;
      h += `<div class="qbbox"><small>Weather</small>${wxChips()}<small style="margin-top:6px">Your kit</small>${kitSw(SV.ts[0].kit, 'soccer-skit')}</div><button class="btn ghost" data-act="soccer-back">← Back</button></div>`;
      return h;
    }
    function recLine() {
      const R = RECK.get(),
        a = [];
      if (R.win) a.push(`biggest win by ${R.win}`);
      if (R.far) a.push(`longest goal ${R.far} m`);
      if (R.gf) a.push(`most goals ${R.gf}`);
      if (R.cs) a.push(`clean sheets ${R.cs}`);
      return a.length ? `<div class="qbbox"><small>Your records</small><span>${a.join(' · ')}</span></div>` : '';
    }
    function liveBox(g) {
      const o = other(me),
        Lw = g && g.rsl,
        w = (Lw && Lw.w) || {};
      let rec = '';
      if (Lw && (w[me] || w[o]))
        rec = `<span>Live wins: ${esc(nameOf(me))} ${w[me] || 0} · ${esc(nameOf(o))} ${w[o] || 0}</span>`;
      return `<div class="qbbox"><small>Play live together</small><span>Both phones at once. Whoever has the chance attacks, the other defends.</span>${rec}<small style="margin-top:6px">Weather</small>${wxChips()}<small style="margin-top:6px">Your kit</small>${kitSw(KITK.get().k, 'soccer-kit')}<button class="btn arcplay" data-act="soccer-live">▶ Play live</button></div>`;
    }
    {
      const GZ = G.soccer,
        ov = GZ.view,
        oa = GZ.act;
      GZ.view = function (g) {
        const playing = ARS && ARS.gid === g.id && ARS.on,
          html = ov.call(this, g);
        if (playing) return html;
        const i = html.indexOf('<div class="arccard">');
        if (i < 0) return html;
        let card;
        if (RSUI.pick === 'season') card = seasonHTML();
        else
          card = html
            .slice(i + '<div class="arccard">'.length)
            .replace(/<\/div><\/div>\s*$/, '')
            .replace(
              /(<\/p>)/,
              `$1<div style="display:flex;gap:8px;margin:2px 0 10px"><button class="btn" style="flex:1" data-act="soccer-season">🏆 Season</button></div>${liveBox(g)}${recLine()}`,
            );
        let top = html
          .slice(0, i)
          .replace(
            'You both get the same level. Higher score wins.',
            RSUI.pick === 'season'
              ? 'Your season vs the computer'
              : 'Take turns: you both play the same match vs the computer. 100 a goal, minus 50 a goal against.',
          );
        return top + '<div class="arccard">' + card + '</div></div>';
      };
      GZ.act = async function (a, t, g) {
        if (a === 'soccer-wx') {
          WXK.set({ w: t.dataset.w });
          render();
          return;
        }
        if (a === 'soccer-kit') {
          KITK.set({ k: +t.dataset.k });
          render();
          return;
        }
        if (a === 'soccer-skit') {
          const SV = SVS.get();
          if (SV) {
            SV.ts[0].kit = +t.dataset.k;
            SV.ts.forEach((q, i) => {
              if (i && q.kit === SV.ts[0].kit) q.kit = (q.kit + 3) % KITS.length;
            });
            SVS.set(SV);
          }
          KITK.set({ k: +t.dataset.k });
          render();
          return;
        }
        if (a === 'soccer-season') {
          RSUI.pick = 'season';
          render();
          return;
        }
        if (a === 'soccer-back') {
          RSUI.pick = null;
          render();
          return;
        }
        if (a === 'soccer-snext') {
          const o = SVS.get(),
            n = SVnew();
          n.yr = ((o && o.yr) || 0) + 1;
          if (o) n.ts[0] = o.ts[0];
          SVS.set(n);
          render();
          return;
        }
        if (a === 'soccer-sgo' && g) {
          const SV = SVS.get();
          if (!SV) return;
          if (SV.cup) {
            const o = SV.ts[SV.cup.op];
            RSUI.pick = null;
            ARS = {
              gid: g.id,
              key: 'soccer',
              on: true,
              counts: false,
              seed: Math.floor(Math.random() * 1e9) + 1,
              rsm: {
                mode: 'season',
                ko: 1,
                cup: 1,
                my: { name: SV.ts[0].name, kit: SV.ts[0].kit, str: 3 },
                op: { name: o.name, kit: o.kit, str: o.str },
                label: 'Cup final',
              },
            };
            render();
            return;
          }
          if (SV.w >= SV.wk.length) return;
          const p = SV.wk[SV.w].find(p => p[0] === 0 || p[1] === 0),
            o = SV.ts[p[0] === 0 ? p[1] : p[0]];
          RSUI.pick = null;
          ARS = {
            gid: g.id,
            key: 'soccer',
            on: true,
            counts: false,
            seed: Math.floor(Math.random() * 1e9) + 1,
            rsm: {
              mode: 'season',
              my: { name: SV.ts[0].name, kit: SV.ts[0].kit, str: 3 },
              op: { name: o.name, kit: o.kit, str: o.str },
              label: `Week ${SV.w + 1}`,
            },
          };
          render();
          return;
        }
        if (a === 'soccer-live' && g) {
          if (!store.db) {
            toast('Playing live needs you both online');
            return;
          }
          let done = false,
            un = null;
          const go = role => {
            RSUI.pick = null;
            ARS = {
              gid: g.id,
              key: 'soccer',
              on: true,
              counts: false,
              seed: Math.floor(Math.random() * 1e9) + 1,
              rsm: {
                mode: 'live',
                role,
                my: { name: nameOf(role === 'host' ? me : other(me)), kit: KITK.get().k, str: 3 },
                op: { name: nameOf(role === 'host' ? other(me) : me), kit: (KITK.get().k + 1) % KITS.length, str: 3 },
              },
            };
            render();
          };
          try {
            un = store.db.doc('live/' + g.id + '_rs_' + other(me)).onSnapshot(
              s => {
                if (done) return;
                done = true;
                setTimeout(() => {
                  try {
                    un && un();
                  } catch (e) {
                    report(e);
                  }
                }, 0);
                const d = s.exists ? s.data() : null;
                go(d && d.rs && d.host && !d.bye && Math.abs(Date.now() - d.at) < 6000 ? 'guest' : 'host');
              },
              () => toast('Could not connect'),
            );
          } catch (_) {
            toast('Could not connect');
          }
          return;
        }
        if (a === 'soccer-quit' && ARS && ARS.rsm) {
          if (!ARS.quitAsk) {
            ARS.quitAsk = 1;
            toast(
              ARS.rsm.mode === 'live'
                ? 'Tap again to leave the live game'
                : 'Tap again to leave. This match will not count.',
            );
            setTimeout(() => {
              if (ARS) ARS.quitAsk = 0;
            }, 2500);
            return;
          }
          const S = ARS.S;
          if (S) rsStop(S);
          ARS = null;
          render();
          return;
        }
        return oa.call(this, a, t, g);
      };
    }
    window.rsDone = async (g, m, S) => {
      try {
        if (m.mode === 'live') {
          const role = S.net ? S.net.role : m.role,
            r = S.liveRes;
          rsStop(S);
          if (!r || role !== 'host') return;
          const o = other(me),
            win = r.w === 0 ? me : o;
          try {
            gnSfx(win === me ? 'win' : 'lose');
          } catch (e) {
            report(e);
          }
          const gg = games.find(x => x.id === g.id) || g,
            Lw = JSON.parse(JSON.stringify(gg.rsl || { w: {} }));
          Lw.w = Lw.w || {};
          Lw.w[win] = (Lw.w[win] || 0) + 1;
          Lw.last = { [me]: r.a, [o]: r.b, at: Date.now() };
          await store.update(g.id, { rsl: Lw });
          return;
        }
        if (m.mode === 'season') {
          const SV = SVS.get();
          if (!SV) return;
          if (m.cup && SV.cup) {
            SVcup(SV, S.M.sc[0], S.M.sc[1], S.liveRes ? S.liveRes.w : S.M.sc[0] > S.M.sc[1] ? 0 : 1);
            SVS.set(SV);
            RSUI.pick = 'season';
            return;
          }
          SVafter(SV, S.M.sc[0], S.M.sc[1]);
          SVS.set(SV);
          RSUI.pick = 'season';
          return;
        }
      } catch (e) {
        console.error(e);
      }
    };
    /*
     * the quick match (the card's Play button) uses the same engine vs the computer and counts as the
     * shared score: goal difference
     */
    {
      const fin = Z.fullTime;
      Z.fullTime = function (S) {
        fin.call(this, S);
        if (S.final && !S.live && !S.tv && (!S.cfg || S.cfg.mode === 'quick')) {
          S.score = Math.max(0, S.M.sc[0] * 100 - S.M.sc[1] * 50);
          setTimeout(() => {
            if (ARS && ARS.S === S) S.over = true;
          }, 2600);
        } else if (S.final && S.cfg && S.cfg.mode === 'season')
          setTimeout(() => {
            if (ARS && ARS.S === S) S.over = true;
          }, 2600);
        else if (S.final && S.live && S.net && S.net.role === 'host')
          setTimeout(() => {
            if (ARS && ARS.S === S) S.over = true;
          }, 2600);
      };
    }
    window.__rsS = { get: () => SVS.get(), set: o => SVS.set(o) };
  })();
} catch (e) {
  console.error('retro soccer', e);
}
