/* Made by tools/one-phone-screens.js from public/games/tvflick.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvflick. Change it there. */
/*
 * Flick Kick on the TV, 2-5 players: a penalty shootout. The TV shows the phone game's stadium, goal
 * and the Blender keeper (FK5), big, with the kicker's character by the ball. The kicker swipes up on
 * their phone exactly like the phone Flick Kick; the swipe comes here and is played with the phone
 * game's own shot and keeper code, then the TV reports goal
 * / corner / target / save / miss to the server.
 */

/* one soft shadow */
window.flickShadow = function (c, x, y, rx, ry, op) {
  c.save();
  c.translate(x, y);
  c.scale(rx * 1.25, ry * 1.35);
  const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  g.addColorStop(0, 'rgba(8,26,40,' + op + ')');
  g.addColorStop(0.5, 'rgba(8,26,40,' + op * 0.72 + ')');
  g.addColorStop(1, 'rgba(8,26,40,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 1, 0, 7);
  c.fill();
  c.restore();
};

(() => {
  // Flick Kick: names, icons and sounds
  const { esc } = L;
  const paint = (el, h) => {
    if (el.__hk === h && el.firstChild) return false;
    el.__hk = h;
    return L.paint(el, h);
  };
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  /* what the phone game's code expects around it */
  const mgFont = (px, w) =>
    `${w || 800} ${px}px "Lavi Display",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif`;
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16),
      k = v => Math.max(0, Math.min(255, Math.round(v + (f < 0 ? v * f : (255 - v) * f))));
    return '#' + [k((n >> 16) & 255), k((n >> 8) & 255), k(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  };
  const WII = {
    bigText(c, t, x, y, s, c1, c2) {
      if (/^#(FFD60A|FFE14A|FFB21F)$/i.test(c1) && /^#F0(8A12|5A12)$/i.test(c2)) {
        c1 = '#FF9CC8';
        c2 = '#E0317D';
      }
      c.save();
      c.font = mgFont(s, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = s * 0.34;
      c.strokeStyle = '#fff';
      c.strokeText(t, x, y);
      c.lineWidth = s * 0.14;
      c.strokeStyle = shade(c2, -0.35);
      c.strokeText(t, x, y);
      const g = c.createLinearGradient(0, y - s / 2, 0, y + s / 2);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      c.fillStyle = g;
      c.fillText(t, x, y);
      c.restore();
    },
  };
  const arcRng = seed => {
    let s = seed >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
  };
  const arcIco = () => '',
    toast = () => {},
    gnImpact = () => {};
  /* soft sounds only: a low thump for the kick, bright chimes for goals */
  window.flickSounds = (k, pw) => {
    if (window.SoundKit && L.sfx) {
      L.sfx(
        {
          touch: 'tap',
          kick: 'thud',
          goal: 'score',
          bins: 'right',
          bull: 'strike',
          save: 'thud',
          bar: 'rim',
          miss: 'miss',
        }[k] || k,
        { vol: k === 'kick' ? 0.8 + (pw || 0.5) * 0.4 : 1 },
      );
      return;
    }
    try {
      const A = L.ac && L.ac();
      if (!A || L.muted) return;
      const tone = (f, d, vol, t0, type, slide) => {
        const t = A.currentTime + (t0 || 0),
          o = A.createOscillator(),
          g = A.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(A.destination);
        o.start(t);
        o.stop(t + d + 0.03);
      };
      if (k === 'kick') {
        const p = pw || 0.5;
        tone(150 - p * 30, 0.16, 0.35 + p * 0.15, 0, 'sine', 70);
        tone(420, 0.05, 0.08, 0.005, 'triangle');
      } else if (k === 'goal') {
        tone(660, 0.14, 0.2, 0, 'triangle');
        tone(990, 0.3, 0.18, 0.1, 'triangle');
      } else if (k === 'bins') {
        [660, 880, 1320].forEach((f, i) => tone(f, 0.28, 0.17, i * 0.1, 'triangle'));
      } else if (k === 'bull') {
        [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.3, 0.17, i * 0.09, 'triangle'));
      } else if (k === 'save') {
        tone(240, 0.14, 0.3, 0, 'sine', 160);
      } else if (k === 'bar') {
        tone(1250, 0.35, 0.12, 0, 'sine');
        tone(1870, 0.25, 0.06, 0.01, 'sine');
      } else if (k === 'miss') {
        tone(330, 0.25, 0.12, 0, 'sine', 250);
      }
    } catch (error) {
      report(error);
    }
  };

  const FKX = (() => {
    // Flick Kick: sizes and round corners
    const FK = { n: 0 };

    function fkG(H) {
      const gT = H * 0.17,
        gB = H * 0.5;
      return { gT, gB, gL: 5, gR: 95, hor: H * 0.38, bY: H * 0.83 };
    }
    function rr(c, x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    // the floodlights
    function floodlights(c, H) {
      /* floodlights */
      for (const x of [10, 90]) {
        c.fillStyle = '#2A3448';
        c.fillRect(x - 0.6, H * 0.02, 1.2, H * 0.14);
        c.fillStyle = '#2A3448';
        rr(c, x - 6, H * 0.015, 12, 3.4, 0.8);
        c.fill();
        c.fillStyle = '#FFF6C8';
        for (let k = 0; k < 5; k++)
          for (let j = 0; j < 2; j++) {
            c.beginPath();
            c.arc(x - 4.6 + k * 2.3, H * 0.015 + 0.95 + j * 1.5, 0.6, 0, 7);
            c.fill();
          } // lamps, not blank boxes
        const rg = c.createRadialGradient(x, H * 0.03, 1, x, H * 0.03, 28);
        rg.addColorStop(0, 'rgba(255,255,240,.45)');
        rg.addColorStop(1, 'rgba(255,255,240,0)');
        c.fillStyle = rg;
        c.fillRect(0, 0, 100, H * 0.4);
      }
    }
    // the little fans in the stands
    function littleFans(c, rnd, { sT, sB, CR }) {
      const SK = ['#F6D2B8', '#E8B48F', '#C98A62', '#8D5A3B'],
        HR = ['#2B1A12', '#5A3418', '#A0642A', '#E2C07A', '#1A1A1A'],
        P = a => a[Math.floor(rnd() * a.length)];
      let q = 0;
      for (let y = sT + 1.6; y < sB - 1.6; y += 2.75, q++)
        for (let x = (q % 2) * 1.2 - 0.2; x < 101; x += 2.4) {
          if (rnd() < 0.07) continue;
          const X = x + (rnd() - 0.5) * 0.3,
            Y = y - rnd() * 0.35;
          c.globalAlpha = 0.8;
          c.fillStyle = P(CR);
          rr(c, X - 0.8, Y + 0.55, 1.6, 1.7, 0.5);
          c.fill();
          c.fillStyle = P(SK);
          c.beginPath();
          c.arc(X, Y, 0.68, 0, 7);
          c.fill();
          c.fillStyle = P(HR);
          c.beginPath();
          c.arc(X, Y - 0.14, 0.72, Math.PI, 0);
          c.fill();
        }
      c.globalAlpha = 1;
    }
    // the beach
    function beachArena(c, H, rnd, TH) {
      if (TH === 1) {
        const yB = H * 0.332,
          sea = H * 0.2;
        let q = c.createLinearGradient(0, 0, 0, sea);
        q.addColorStop(0, '#2FA4EC');
        q.addColorStop(1, '#CDF0FF');
        c.fillStyle = q;
        c.fillRect(0, 0, 100, yB);
        q = c.createRadialGradient(76, H * 0.07, 1, 76, H * 0.07, 17);
        q.addColorStop(0, 'rgba(255,250,205,1)');
        q.addColorStop(0.25, 'rgba(255,240,160,.8)');
        q.addColorStop(1, 'rgba(255,240,160,0)');
        c.fillStyle = q;
        c.fillRect(50, 0, 50, sea);
        c.fillStyle = 'rgba(255,255,255,.92)';
        for (const [x, y, s] of [
          [24, 0.06, 1],
          [52, 0.1, 0.7],
          [93, 0.13, 0.6],
        ]) {
          c.beginPath();
          for (const [a, b, r] of [
            [0, 0, 3],
            [3.6, -1.4, 3.7],
            [7.4, 0, 2.9],
          ]) {
            c.moveTo(x + a * s + r * s, H * y + b * s);
            c.arc(x + a * s, H * y + b * s, r * s, 0, 7);
          }
          c.fill();
        }
        q = c.createLinearGradient(0, sea, 0, yB);
        q.addColorStop(0, '#1C86CF');
        q.addColorStop(0.7, '#35C3DC');
        q.addColorStop(1, '#A8F0EA');
        c.fillStyle = q;
        c.fillRect(0, sea, 100, yB - sea);
        c.fillStyle = '#3E9E6A';
        c.beginPath();
        c.ellipse(16, sea + 0.2, 13, 3.4, 0, Math.PI, 0);
        c.fill();
        c.fillStyle = '#57B87C';
        c.beginPath();
        c.ellipse(27, sea + 0.2, 8, 2.1, 0, Math.PI, 0);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.6)';
        c.lineWidth = 0.35;
        for (let i = 0; i < 26; i++) {
          const y = sea + 1 + (yB - sea) * rnd(),
            x = rnd() * 100,
            w = 2 + rnd() * 4;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + w / 2, y - 0.7, x + w, y);
          c.stroke();
        }
        for (const [x, s, k] of [
          [40, 1, '#F2559A'],
          [63, 0.75, '#FF9F2E'],
        ]) {
          const y = sea + 2.2;
          c.fillStyle = '#fff';
          c.beginPath();
          c.moveTo(x, y - 7 * s);
          c.lineTo(x + 4 * s, y - 1);
          c.lineTo(x, y - 1);
          c.fill();
          c.fillStyle = k;
          c.beginPath();
          c.moveTo(x - 0.5, y - 6 * s);
          c.lineTo(x - 3 * s, y - 1);
          c.lineTo(x - 0.5, y - 1);
          c.fill();
          c.fillStyle = '#7A4A2C';
          c.beginPath();
          c.moveTo(x - 3.6 * s, y - 0.6);
          c.lineTo(x + 4.4 * s, y - 0.6);
          c.lineTo(x + 3 * s, y + 1);
          c.lineTo(x - 2.6 * s, y + 1);
          c.fill();
        }
        for (const [x, k] of [
          [13, '#FF5C8A'],
          [31, '#FFB63E'],
          [52, '#5AA9F0'],
          [70, '#8F6BE8'],
          [86, '#34B98A'],
        ]) {
          const y = yB;
          c.strokeStyle = '#fff';
          c.lineWidth = 0.5;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y - 7);
          c.stroke();
          for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 ? '#fff' : k;
            c.beginPath();
            c.moveTo(x, y - 8.6);
            c.arc(x, y - 4.6, 5, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
            c.fill();
          }
        }
        const palm = (x, f) => {
          c.strokeStyle = '#8A5A34';
          c.lineWidth = 1.7;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x, yB);
          c.quadraticCurveTo(x + f * 1, yB - H * 0.13, x + f * 5, H * 0.09);
          c.stroke();
          const X = x + f * 5,
            Y0 = H * 0.09;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * 6.283 + 0.2,
              dx = Math.cos(a) * 10,
              dy = Math.sin(a) * 3 + 2.6;
            c.fillStyle = i % 2 ? '#1F8F4E' : '#35B064';
            c.beginPath();
            c.moveTo(X, Y0);
            c.quadraticCurveTo(X + dx * 0.5, Y0 + dy - 6, X + dx, Y0 + dy + 1.6);
            c.quadraticCurveTo(X + dx * 0.5, Y0 + dy - 2.6, X, Y0);
            c.fill();
          }
          c.fillStyle = '#6B4226';
          for (const d of [-0.9, 0.9]) {
            c.beginPath();
            c.arc(X + d, Y0 + 1, 1, 0, 7);
            c.fill();
          }
        };
        palm(4, 1);
        palm(97, -1);
      }
    }
    // the city roof at dusk
    function roofArena(c, H, rnd, TH) {
      if (TH === 2) {
        const yB = H * 0.332;
        let q = c.createLinearGradient(0, 0, 0, yB);
        q.addColorStop(0, '#2A1B5E');
        q.addColorStop(0.55, '#A2478F');
        q.addColorStop(1, '#FFAD72');
        c.fillStyle = q;
        c.fillRect(0, 0, 100, yB);
        for (let i = 0; i < 40; i++) {
          c.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`;
          c.beginPath();
          c.arc(rnd() * 100, rnd() * H * 0.13, 0.12 + rnd() * 0.2, 0, 7);
          c.fill();
        }
        q = c.createRadialGradient(50, H * 0.27, 1, 50, H * 0.27, 26);
        q.addColorStop(0, 'rgba(255,236,170,.95)');
        q.addColorStop(0.3, 'rgba(255,190,110,.6)');
        q.addColorStop(1, 'rgba(255,190,110,0)');
        c.fillStyle = q;
        c.fillRect(0, 0, 100, yB);
        for (const [col, h0, hv, w0, on] of [
          ['#7A3E86', 0.1, 0.09, 6, 0.25],
          ['#3C2566', 0.06, 0.1, 8, 0.5],
        ]) {
          for (let x = -2; x < 101;) {
            const w = w0 + rnd() * 5,
              h = H * (h0 + rnd() * hv),
              y = yB - h;
            c.fillStyle = col;
            c.fillRect(x, y, w, h);
            if (rnd() < 0.35) {
              c.fillRect(x + w / 2 - 0.25, y - 3, 0.5, 3);
            }
            for (let a = x + 1; a < x + w - 1.2; a += 1.9)
              for (let b = y + 1.2; b < yB - 1; b += 2.3)
                if (rnd() < on) {
                  c.fillStyle = rnd() < 0.7 ? '#FFE08A' : '#8FE3FF';
                  c.fillRect(a, b, 0.95, 1.2);
                }
            x += w + 0.3;
          }
        }
        c.strokeStyle = 'rgba(30,18,60,.9)';
        c.lineWidth = 0.3;
        for (const y0 of [0.045, 0.075]) {
          c.beginPath();
          for (let x = 0; x <= 100; x += 2) {
            const y = H * y0 + Math.sin(((x % 25) / 25) * Math.PI) * 3;
            x ? c.lineTo(x, y) : c.moveTo(x, y);
          }
          c.stroke();
          for (let x = 2; x < 100; x += 4.2) {
            const y = H * y0 + Math.sin(((x % 25) / 25) * Math.PI) * 3 + 0.7,
              k = '#FFD98A',
              gg = c.createRadialGradient(x, y, 0.2, x, y, 2.2);
            gg.addColorStop(0, k);
            gg.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = gg;
            c.fillRect(x - 2.2, y - 2.2, 4.4, 4.4);
            c.fillStyle = '#fff';
            c.beginPath();
            c.arc(x, y, 0.5, 0, 7);
            c.fill();
          }
        }
        c.strokeStyle = 'rgba(225,215,255,.4)';
        c.lineWidth = 0.22;
        for (let x = -20; x < 120; x += 2.6) {
          c.beginPath();
          c.moveTo(x, yB);
          c.lineTo(x + H * 0.12, yB - H * 0.12);
          c.moveTo(x + H * 0.12, yB);
          c.lineTo(x, yB - H * 0.12);
          c.stroke();
        }
        c.strokeStyle = '#D8CFF2';
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(0, yB - H * 0.12);
        c.lineTo(100, yB - H * 0.12);
        c.stroke();
      }
    }
    // the ad boards behind the goal
    function adBoards(c, sim, aY, aH) {
      const INK = '#2A2035',
        bw = 12.5;
      const bunny = (cx, cy, r) => {
        c.lineWidth = r * 0.16;
        c.strokeStyle = INK;
        for (const s of [-1, 1]) {
          c.save();
          c.translate(cx + s * r * 0.42, cy - r * 1.05);
          c.rotate(s * 0.22);
          c.fillStyle = '#fff';
          c.beginPath();
          c.ellipse(0, 0, r * 0.3, r * 0.85, 0, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = '#FFB3CF';
          c.beginPath();
          c.ellipse(0, r * 0.08, r * 0.13, r * 0.55, 0, 0, 7);
          c.fill();
          c.restore();
        }
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(cx, cy, r * 1.02, r * 0.9, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = '#FFB3CF';
        for (const s of [-1, 1]) {
          c.beginPath();
          c.arc(cx + s * r * 0.6, cy + r * 0.25, r * 0.2, 0, 7);
          c.fill();
        }
        c.fillStyle = INK;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.arc(cx + s * r * 0.36, cy - r * 0.08, r * 0.13, 0, 7);
          c.fill();
        }
        c.fillStyle = '#FF6FA5';
        c.beginPath();
        c.ellipse(cx, cy + r * 0.2, r * 0.13, r * 0.09, 0, 0, 7);
        c.fill();
      };
      const carrot = (cx, cy, r) => {
        c.save();
        c.translate(cx, cy);
        c.rotate(-0.5);
        c.lineWidth = r * 0.16;
        c.strokeStyle = INK;
        c.fillStyle = '#3FB950';
        for (const a of [-0.45, 0, 0.45]) {
          c.beginPath();
          c.ellipse(Math.sin(a) * r * 0.5, -r * 1.05, r * 0.2, r * 0.5, a, 0, 7);
          c.fill();
          c.stroke();
        }
        c.fillStyle = '#FF8A1F';
        c.beginPath();
        c.moveTo(-r * 0.55, -r * 0.65);
        c.quadraticCurveTo(0, -r * 0.95, r * 0.55, -r * 0.65);
        c.lineTo(0, r * 1.15);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      };
      const heart = (cx, cy, r) => {
        c.lineWidth = r * 0.16;
        c.strokeStyle = INK;
        c.fillStyle = '#FF5C8A';
        c.beginPath();
        c.moveTo(cx, cy + r * 0.95);
        c.bezierCurveTo(cx - r * 1.7, cy - r * 0.2, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.45);
        c.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.7, cy - r * 0.2, cx, cy + r * 0.95);
        c.fill();
        c.stroke();
      };
      const B = sim
        ? [
            ['#FFFFFF', 't'],
            ['#FFD1E3', 'b'],
            ['#C9F2D0', 'c'],
            ['#CFE8FF', 'b'],
            ['#FFFFFF', 'h'],
            ['#E3D5FF', 'b'],
            ['#FFD1E3', 'c'],
            ['#FFFFFF', 't'],
          ]
        : [
            ['#FFD60A', 't'],
            ['#FFD1E3', 'b'],
            ['#C9F2D0', 'c'],
            ['#CFE8FF', 'b'],
            ['#FFF1C9', 'h'],
            ['#E3D5FF', 'b'],
            ['#FFE0C2', 'c'],
            ['#FFD60A', 't'],
          ];
      for (let i = 0; i < 8; i++) {
        const [bg, k] = B[i],
          x = i * bw,
          cx = x + bw / 2,
          cy = aY + aH / 2;
        c.fillStyle = bg;
        c.fillRect(x, aY, bw, aH);
        c.fillStyle = 'rgba(255,255,255,.35)';
        c.fillRect(x, aY, bw, aH * 0.14);
        c.fillStyle = 'rgba(0,0,0,.18)';
        c.fillRect(x + bw - 0.25, aY, 0.25, aH);
        if (k === 't') {
          c.fillStyle = INK;
          c.font = mgFont(aH * 0.58, 900);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('LAVI', cx, cy + 0.2);
        } else if (k === 'b') bunny(cx, cy + aH * 0.16, aH * 0.3);
        else if (k === 'c') carrot(cx, cy + aH * 0.05, aH * 0.3);
        else heart(cx, cy, aH * 0.3);
      }
    }
    // Flick Kick: the goal, the grass and the crowd
    function fkStatic(c, H, rnd) {
      const G = fkG(H);
      let g = c.createLinearGradient(0, 0, 0, H * 0.3);
      g.addColorStop(0, '#0B1630');
      g.addColorStop(1, '#1D3768');
      c.fillStyle = g;
      c.fillRect(0, 0, 100, H);
      floodlights(c, H);
      /* stands: three tiers of crowd */
      const sT = H * 0.075,
        sB = H * 0.33;
      g = c.createLinearGradient(0, sT, 0, sB);
      g.addColorStop(0, '#1E2A44');
      g.addColorStop(1, '#2C3B5E');
      c.fillStyle = g;
      c.fillRect(0, sT, 100, sB - sT);
      const CR = ['#E63946', '#F1FAEE', '#FFD60A', '#3A86FF', '#FF7AB6', '#2EC4B6', '#FB8500', '#FFFFFF', '#8338EC'];
      littleFans(c, rnd, { sT, sB, CR }); // little fans, were dots
      c.fillStyle = 'rgba(0,0,0,.25)';
      for (const y of [sT + (sB - sT) * 0.33, sT + (sB - sT) * 0.66]) c.fillRect(0, y, 100, 0.5);
      /* the rendered stand over the painted one */
      const SCF = window.SceneryPainter ? SceneryPainter : null,
        sim =
          SCF &&
          SCF.plate('stand', () => {
            window.flickReduced = 1;
          });
      if (sim) {
        const yB = H * 0.332,
          w = Math.max(100, yB / 0.38),
          h = w * 0.38;
        c.imageSmoothingQuality = 'high';
        c.drawImage(sim, 50 - w / 2, yB - h, w, h);
        const lg = c.createLinearGradient(0, 0, 0, yB);
        lg.addColorStop(0, 'rgba(12,22,54,.45)');
        lg.addColorStop(0.35, 'rgba(12,22,54,0)');
        c.fillStyle = lg;
        c.fillRect(0, 0, 100, yB);
      }
      /* arenas: 0 stadium, 1 beach, 2 city rooftop at dusk */
      const TH = L.pickById((window.L && L.state && L.state.pub && L.state.pub.gid) || 0, 3);
      beachArena(c, H, rnd, TH);
      roofArena(c, H, rnd, TH);
      /* ad boards */
      const aY = H * 0.33,
        aH = H * 0.03;

      adBoards(c, sim, aY, aH);
      /* pitch: mowed stripes in perspective */
      const top = aY + aH;
      for (let i = 0; i < 14; i++) {
        const f0 = Math.pow(i / 14, 1.7),
          f1 = Math.pow((i + 1) / 14, 1.7),
          y0 = top + (H - top) * f0,
          y1 = top + (H - top) * f1;
        c.fillStyle = [
          ['#47AD52', '#3E9E4A'],
          ['#F6D795', '#EFCB82'],
          ['#4B66C9', '#435CBB'],
        ][TH][i % 2];
        c.fillRect(0, y0, 100, y1 - y0 + 0.2);
      }
      if (TH === 1) {
        for (let i = 0; i < 2600; i++) {
          const f = Math.pow(rnd(), 1.4),
            y = top + (H - top) * f;
          c.fillStyle = rnd() < 0.5 ? 'rgba(150,100,40,.22)' : 'rgba(255,250,225,.5)';
          c.fillRect(rnd() * 100, y, 0.2 + f * 0.5, 0.12 + f * 0.22);
        }
      }
      if (sim && !TH) {
        // mown grass: short blades that grow toward the camera
        const R = SCF.rng(5);
        for (let i = 0; i < 15000; i++) {
          const f = Math.pow(R(), 1.5),
            y = top + (H - top) * f,
            z = 0.25 + f * 1.1;
          c.fillStyle = R() < 0.5 ? 'rgba(24,92,36,.20)' : 'rgba(170,226,120,.17)';
          c.fillRect(R() * 100, y, 0.13 * z, 0.62 * z);
        }
      }
      g = c.createLinearGradient(0, top, 0, H);
      g.addColorStop(0, ['rgba(0,30,0,.25)', 'rgba(120,70,0,.16)', 'rgba(20,0,60,.4)'][TH]);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(0, top, 100, H - top);
      /* lines: goal line, six-yard box, 18-yard box, penalty arc */
      c.strokeStyle = 'rgba(255,255,255,.85)';
      c.lineWidth = 0.45;
      const P = (x, d) => {
        const y = G.gB + (H * 1.05 - G.gB) * Math.pow(d, 1.25),
          k = 1 + d * 1.6;
        return [50 + (x - 50) * k, y];
      };
      const ln = pts => {
        c.beginPath();
        pts.forEach(([x, d], i) => {
          const [X, Y] = P(x, d);
          i ? c.lineTo(X, Y) : c.moveTo(X, Y);
        });
        c.stroke();
      };
      ln([
        [-40, 0],
        [140, 0],
      ]);
      ln([
        [36, 0],
        [36, 0.08],
        [64, 0.08],
        [64, 0],
      ]);
      ln([
        [20, 0],
        [20, 0.26],
        [80, 0.26],
        [80, 0],
      ]);
      c.beginPath();
      for (let a = 0.25; a <= Math.PI - 0.25; a += 0.05) {
        const [X, Y] = P(50 + Math.cos(a) * 11, 0.26 + Math.sin(a) * 0.08);
        a === 0.25 ? c.moveTo(X, Y) : c.lineTo(X, Y);
      }
      c.stroke();
      /* goal: net back, side nets, posts and bar */
      const nb = 3,
        nT = G.gT + 2.4,
        nL = G.gL + 4.5,
        nR = G.gR - 4.5;
      c.fillStyle = 'rgba(225,232,245,.42)';
      c.beginPath();
      c.moveTo(G.gL, G.gT);
      c.lineTo(G.gR, G.gT);
      c.lineTo(nR, nT);
      c.lineTo(nR, G.gB - nb);
      c.lineTo(nL, G.gB - nb);
      c.lineTo(nL, nT);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 0.18;
      for (let x = nL; x <= nR; x += 1.2) {
        c.beginPath();
        c.moveTo(x, nT);
        c.lineTo(x, G.gB - nb);
        c.stroke();
      }
      for (let y = nT; y <= G.gB - nb; y += 1.2) {
        c.beginPath();
        c.moveTo(nL, y);
        c.lineTo(nR, y);
        c.stroke();
      }
      for (let k = 0; k <= 1; k += 0.2) {
        c.beginPath();
        c.moveTo(G.gL + (nL - G.gL) * k, G.gT + (nT - G.gT) * k);
        c.lineTo(G.gL + (nL - G.gL) * k, G.gB - nb * k);
        c.stroke();
        c.beginPath();
        c.moveTo(G.gR + (nR - G.gR) * k, G.gT + (nT - G.gT) * k);
        c.lineTo(G.gR + (nR - G.gR) * k, G.gB - nb * k);
        c.stroke();
      }
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.fillRect(G.gL, G.gB - 0.2, G.gR - G.gL, 0.8);
      const post = (x0, y0, x1, y1) => {
        c.strokeStyle = '#C9CED8';
        c.lineWidth = 1.6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
        c.strokeStyle = '#fff';
        c.lineWidth = 0.55;
        c.beginPath();
        c.moveTo(x0 - 0.2, y0);
        c.lineTo(x1 - 0.2, y1);
        c.stroke();
      };
      post(G.gL, G.gB, G.gL, G.gT);
      post(G.gR, G.gB, G.gR, G.gT);
      post(G.gL, G.gT, G.gR, G.gT);
      return G;
    }

    // Flick Kick: the wall, the kicker and the ball
    const FKW = new Image();
    FKW.src =
      'data:image/webp;base64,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';
    function fkWallP(c, x, y) {
      if (FKW.complete && FKW.naturalWidth) {
        const h = 25,
          w = (h * FKW.naturalWidth) / FKW.naturalHeight;
        c.fillStyle = 'rgba(0,0,0,.25)';
        c.beginPath();
        c.ellipse(x, y, 5.6, 1.4, 0, 0, 7);
        c.fill();
        const sm = c.imageSmoothingEnabled;
        c.imageSmoothingEnabled = false;
        c.drawImage(FKW, x - w / 2, y - h + 0.4, w, h);
        c.imageSmoothingEnabled = sm;
      } else fkPlayer(c, x, y, 1, '#E63946', 'wall');
    }
    function fkPlayer(c, x, y, s, shirt, pose, skin) {
      /* little footballer, feet at (x,y), height ~14*s */
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.beginPath();
      c.ellipse(0, 0, 3.6, 0.9, 0, 0, 7);
      c.fill();
      const arm = pose === 'dive' ? -1 : 0;
      c.fillStyle = '#1B1F2B';
      c.fillRect(-1.9, -5, 1.5, 5);
      c.fillRect(0.4, -5, 1.5, 5);
      c.fillStyle = '#fff';
      c.fillRect(-2.1, -5.6, 4.2, 1.3);
      c.fillStyle = shirt;
      rr(c, -2.6, -11, 5.2, 6.2, 1.2);
      c.fill();
      c.fillRect(-4.3, -10.6 + arm * 3, 1.8, 4.6);
      c.fillRect(2.5, -10.6 + arm * 3, 1.8, 4.6);
      c.fillStyle = skin || '#E9B48A';
      c.beginPath();
      c.arc(0, -12.8, 1.9, 0, 7);
      c.fill();
      c.fillStyle = '#3A2418';
      c.beginPath();
      c.arc(0, -13.4, 1.9, Math.PI, 0);
      c.fill();
      c.restore();
    }
    function fkBall(c, x, y, r, rot) {
      const sp = window.SportScenery && SportScenery.keeper3;
      if (sp && sp.ok) {
        c.save();
        c.translate(x, y);
        c.rotate(rot || 0);
        c.drawImage(sp.img, -r * 1.06, -r * 1.06, r * 2.12, r * 2.12);
        c.restore();
        return;
      }
      c.save();
      c.translate(x, y);
      c.rotate(rot || 0);
      const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, '#C7CCD6');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.fill();
      c.fillStyle = '#1E2233';
      const pent = (px, py, pr) => {
        c.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + i * 1.2566;
          c.lineTo(px + Math.cos(a) * pr, py + Math.sin(a) * pr);
        }
        c.fill();
      };
      pent(0, 0, r * 0.34);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * 1.2566;
        c.save();
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.clip();
        pent(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, r * 0.26);
        c.restore();
      }
      c.strokeStyle = 'rgba(0,0,0,.35)';
      c.lineWidth = r * 0.07;
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.stroke();
      c.restore();
    }

    // Flick Kick: the kick, the ball's way and the points
    const FKGAME = {
      title: 'Flick Kick',
      blurb: 'Bend it past the keeper. 10 kicks.',
      c1: '#2BB673',
      c2: '#166534',
      how: 'Swipe up from the ball to shoot. Curve your swipe to bend it. Top corners and the target score more. 10 kicks.',
      rules: [
        'Most points in 10 kicks wins',
        'Swipe up from the ball toward the goal. A longer, faster swipe goes higher.',
        'Curve your swipe to bend the ball.',
        'Goal 10, top corner 30, through the gold target 50. The keeper gets quicker each kick.',
      ],
      icon: arcIco(
        '#2BB673',
        '<rect x="6" y="7" width="26" height="13" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M6 7l26 13M32 7L6 20" stroke="rgba(255,255,255,.3)" stroke-width=".6"/><circle cx="19" cy="29" r="4.2" fill="#fff"/><path d="M19 25l2 2.4-2 2.4-2-2.4z" fill="#1E2233"/>',
      ),
      /*
       * FlickKick3d+FK4: animated jointed keeper (FK4); no replay, soft sounds, kick fires mid-swipe with a
       * contact moment, keeper in front of the net and dives to the ball, target hits burst
       */
      init(S) {
        S.kick = 0;
        S.ball = null;
        S.res = [];
        this.setup(S);
      },
      setup(S) {
        const r = S.rnd;
        S.bx = 50 + (r() - 0.5) * 24;
        S.wind = 0;
        S.wall = 0;
        S.gk = { x: 50, dir: r() < 0.5 ? -1 : 1, dive: 0, dx: 0, dv: null };
        S.tg = S.kick >= 1 && r() < 0.7 ? { x: 26 + r() * 48, y: 0.3 + r() * 0.45 } : null;
      },
      hud: S => `kick ${Math.min(10, S.kick + 1)} of 10`,
      down(S, p) {
        /* the score pill sits over the canvas: a tap there explains scoring */
        if (p.y < 11 && p.x > 18 && p.x < 82) {
          toast('Goal 10 · top corner 30 · gold target 50');
          fkSnd('touch');
          return;
        }
        if (!S.ball && !S.wait) {
          S.sw = [{ ...p, t: performance.now() }];
          fkSnd('touch');
        }
      },
      move(S, p) {
        if (!S.sw) return;
        S.sw.push({ ...p, t: performance.now() });
        /* a long swipe kicks right away, no need to lift the finger */
        const a = S.sw[0];
        if (a.y - p.y >= 34 && S.sw.length >= 3) {
          const w = S.sw;
          S.sw = null;
          this.shoot(S, w);
        }
      },
      up(S, p) {
        const w = S.sw;
        S.sw = null;
        if (!w || S.ball || w.length < 2) return;
        this.shoot(S, w);
      },
      shoot(S, w) {
        if (S.ball || S.wait) return;
        /* time the swipe from when the finger really starts moving, so a slow start doesn't weaken the kick */
        const s0 = w[0];
        let i0 = 0;
        while (i0 < w.length - 2 && Math.hypot(w[i0 + 1].x - s0.x, w[i0 + 1].y - s0.y) < 1.5) i0++;
        const a = w[0],
          b = w[w.length - 1];
        if (a.y - b.y < 6) return;
        const G = fkG(S.H);
        const mid = w[Math.floor(w.length / 2)],
          curve = (mid.x - (a.x + b.x) / 2) * -1.1,
          len = a.y - b.y,
          dt = Math.max(30, b.t - w[i0].t),
          sp = (len / dt) * 16;
        const h = Math.max(-0.05, Math.min(1.35, (sp - 2) / 6 + (len - 15) / 110));
        const tx =
          S.bx +
          ((b.x - a.x) / Math.max(6, a.y - b.y)) * (G.bY - G.gB) * 0.9 * (window.flickStretch || 1) +
          S.wind * 2.2 -
          curve * 0.4;
        S.ball = {
          t: 0,
          hold: 0.05,
          dur: Math.max(0.46, 0.92 - sp / 15),
          x0: S.bx,
          y0: G.bY,
          tx,
          ty: G.gB - h * (G.gB - G.gT),
          h,
          curve: curve + S.wind * 1.4,
          pw: Math.min(1, sp / 9),
        };
        S.kfx = { t: performance.now(), x: S.bx, y: G.bY, pw: S.ball.pw };
        fkSnd('kick', S.ball.pw);
        navigator.vibrate && navigator.vibrate(14);
      },
      /* keeper: decides once, dives so his glove meets the ball (save) or stretches and just misses */
      plan(S, B) {
        const G = fkG(S.H),
          g = S.gk,
          gx = B.tx,
          gy = B.ty,
          inG = gx > G.gL + 0.8 && gx < G.gR - 0.8 && gy > G.gT + 0.6 && gy < G.gB,
          dist = gx - g.x,
          reach = 19 + S.kick * 0.7;
        const save = inG && Math.abs(dist) < reach && gy > G.gT + 4.5;
        const side = dist < 0 ? -1 : 1,
          t0 = B.t;
        if (!inG && Math.abs(dist) > reach + 14) {
          g.dv = { idle: 1 };
          return;
        }
        let tx = gx,
          ty = gy;
        if (!save) {
          const sh = Math.abs(dist) >= reach ? Math.min(Math.abs(dist) - reach * 0.75, 7) + 5 : 6;
          tx = gx - side * sh;
          if (gy < G.gT + 4.5) ty = gy + 6;
        }
        const stand = Math.abs(tx - g.x) < 5;
        g.dv = {
          side,
          save,
          stand,
          t0,
          sx: g.x + side * (stand ? 2.5 : 5),
          sy: G.gB - 12,
          tx: Math.max(G.gL - 2, Math.min(G.gR + 2, tx)),
          ty: Math.min(G.gB - 2, ty),
        };
      },
      glove(S) {
        const g = S.gk,
          d = g.dv,
          B = S.ball;
        if (!d || d.idle || !B) return null;
        const u = Math.max(0, Math.min(1, (B.t - d.t0) / Math.max(0.05, 1 - d.t0))),
          e = 1 - Math.pow(1 - u, 2.2);
        let x = d.sx + (d.tx - d.sx) * e,
          y = d.sy + (d.ty - d.sy) * e - Math.sin(e * Math.PI) * 2.5;
        /* after the moment: a save holds on, then he drops to the grass */
        if (B.res && B.t > B.tr) {
          const f = Math.min(1, Math.max(0, (B.t - B.tr - 0.35) / 0.55));
          y += (fkG(S.H).gB - 3 - y) * f * f;
        }
        return { x, y, u };
      },
      step(S, dt) {
        const G = fkG(S.H),
          g = S.gk,
          spd = 14 + S.kick * 3.2;
        g.set = (g.set || 0) + ((S.sw || (S.ball && !g.dv) ? 1 : 0) - (g.set || 0)) * Math.min(1, dt * 10);
        if (!g.dv) {
          g.x += g.dir * spd * dt;
          if (g.x > G.gR - 12) g.dir = -1;
          if (g.x < G.gL + 12) g.dir = 1;
        }
        const B = S.ball;
        if (!B) return;
        if (B.hold > 0) {
          B.hold -= dt;
          return;
        }
        B.t += dt / B.dur;
        if (!g.dv && B.t > 0.5) this.plan(S, B);
        if (S.wall && !B.wallChk && B.t >= 0.55) {
          B.wallChk = 1;
          const wx = this.wallX(S),
            wl = wx - S.wall * 4.2,
            wr = wx + S.wall * 4.2,
            x = this.bx(B, 0.55);
          if (x > wl && x < wr && B.h < 0.62) {
            B.done = 1;
            this.fin(S, 0, 'BLOCKED!', x);
          }
        }
        if (B.t >= 1 && !B.done) {
          B.done = 1;
          if (!g.dv) this.plan(S, B);
          const gx = B.tx,
            gy = B.ty,
            inG = gx > G.gL + 0.8 && gx < G.gR - 0.8 && gy > G.gT + 0.6 && gy < G.gB;
          const saved = !!(g.dv && g.dv.save);
          let pts = 0,
            txt = 'MISS';
          if (saved) {
            txt = 'SAVED!';
            fkSnd('save');
          } else if (inG) {
            const corner =
              Math.hypot(gx - (G.gL + 9), gy - (G.gT + 7)) < 10 || Math.hypot(gx - (G.gR - 9), gy - (G.gT + 7)) < 10;
            const ty = S.tg && G.gB - S.tg.y * (G.gB - G.gT),
              tg = S.tg && Math.hypot(gx - S.tg.x, gy - ty) < 9;
            pts = tg ? 50 : corner ? 30 : 10;
            txt = tg ? 'BULLSEYE!' : corner ? 'TOP BINS!' : 'GOAL!';
            if (tg) S.burst = { t: performance.now(), x: S.tg.x, y: ty, c: ['#FFD60A', '#E63946'], n: '50' };
            else if (corner) {
              const cx = gx < 50 ? G.gL + 9 : G.gR - 9;
              S.burst = { t: performance.now(), x: cx, y: G.gT + 7, c: ['#F2559A', '#FFFFFF'], n: '30' };
            }
            fkSnd(tg ? 'bull' : corner ? 'bins' : 'goal');
            gnImpact(pts >= 30 ? 'win' : 'light');
          } else if (gx > G.gL - 1 && gx < G.gR + 1 && gy > G.gT - 1.5 && gy < G.gT + 1) {
            txt = 'CROSSBAR!';
            fkSnd('bar');
          } else fkSnd('miss');
          this.fin(S, pts, txt, gx);
        }
      },
      bx(B, t) {
        const e = 1 - Math.pow(1 - t, 2);
        return B.x0 + (B.tx - B.x0) * e + Math.sin(t * Math.PI) * B.curve;
      },
      wallX(S) {
        return S.bx + (50 - S.bx) * 0.45;
      },
      fin(S, pts, txt, x) {
        if (S.ball) {
          const B = S.ball;
          B.res = pts
            ? 'goal'
            : /SAVED/.test(txt)
              ? 'save'
              : /BLOCK/.test(txt)
                ? 'block'
                : /CROSSBAR/.test(txt)
                  ? 'bar'
                  : 'miss';
          B.tr = B.t;
          B.kx = S.gk.x;
        }
        S.score += pts;
        S.res.push(pts > 0);
        S.flash = { txt, pts, t: performance.now() };
        S.wait = 1;
        S.done = 1;
      },
      word37(c, S, H, now) {
        if (S.flash) {
          const F = S.flash,
            a = (now - F.t) / 1000,
            big = F.pts ? (F.txt.length < 9 ? 17 : 12.5) : F.txt.length < 9 ? 12 : 9.5,
            end = F.pts ? 1.7 : 1.1,
            pop = a < 0.18 ? 0.7 + (a / 0.18) * 0.4 : a < 0.3 ? 1.1 - ((a - 0.18) / 0.12) * 0.1 : 1;
          c.save();
          c.globalAlpha = Math.min(1, a * 6) * (a > end ? Math.max(0, 1 - (a - end) * 4) : 1);
          c.translate(50, H * 0.6);
          c.scale(pop, pop);
          WII.bigText(c, F.txt, 0, 0, big, F.pts ? '#FFD60A' : '#FFFFFF', F.pts ? '#F08A12' : '#9BB4D6');
          if (F.pts)
            WII.bigText(
              c,
              '+' + F.pts,
              0,
              big * 0.88,
              10,
              F.pts >= 50 ? '#FFD60A' : '#FFFFFF',
              F.pts >= 50 ? '#F08A12' : '#F2559A',
            );
          c.restore();
        }
      },
      draw(c, S) {
        const H = S.H,
          tf = c.getTransform(),
          key = tf.a + '|' + H + '|' + L.pickById((window.L && L.state && L.state.pub && L.state.pub.gid) || 0, 3),
          now = performance.now();
        if (window.flickReduced) {
          window.flickReduced = 0;
          FK.key = '';
        }
        if (!FK.bg || FK.key !== key) {
          const o = document.createElement('canvas');
          o.width = Math.round(100 * tf.a);
          o.height = Math.round(H * tf.d);
          const oc = o.getContext('2d');
          oc.setTransform(tf.a, 0, 0, tf.d, 0, 0);
          FK.G = fkStatic(oc, H, arcRng(7));
          FK.bg = o;
          FK.key = key;
        }
        const G = FK.G;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(FK.bg, 0, 0);
        c.restore();
        /* bullseyes: top corners x3, gold target 50 */
        const eye = (x, y, R0, cA, cB, lab, sc) => {
          const ga = c.globalAlpha;
          c.save();
          c.translate(x, y);
          c.scale(sc || 1, sc || 1);
          for (let k = 3; k >= 1; k--) {
            c.fillStyle = k % 2 ? cA : cB;
            c.globalAlpha = 0.85 * ga;
            c.beginPath();
            c.arc(0, 0, (R0 * k) / 3, 0, 7);
            c.fill();
          }
          c.globalAlpha = ga;
          c.strokeStyle = '#fff';
          c.lineWidth = 0.5;
          c.beginPath();
          c.arc(0, 0, R0, 0, 7);
          c.stroke();
          c.font = mgFont(R0 * 0.55, 900);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.lineWidth = 0.8;
          c.strokeStyle = '#1E2233';
          c.strokeText(lab, 0, 0.2);
          c.fillStyle = '#fff';
          c.fillText(lab, 0, 0.2);
          c.restore();
        };
        const B = S.ball;
        if (!(B && B.res)) {
          const pl = 1 + Math.sin(now / 300) * 0.04;
          eye(G.gL + 9, G.gT + 7, 7.5, '#F2559A', '#FFFFFF', '30');
          eye(G.gR - 9, G.gT + 7, 7.5, '#F2559A', '#FFFFFF', '30');
          if (S.tg) {
            const x = S.tg.x,
              y = G.gB - S.tg.y * (G.gB - G.gT),
              kn = FK.kx != null && Math.abs(FK.kx - x) < 11 && Math.abs(FK.ky - y) < 16;
            if (kn) c.globalAlpha = 0.4;
            eye(x, y, 6.5, '#FFD60A', '#E63946', '50', pl);
            c.globalAlpha = 1;
          }
        }
        /* ball position */
        const ballAt = t => {
          const e = 1 - Math.pow(1 - t, 2),
            x = this.bx(B, t),
            gy = B.y0 + (B.ty - B.y0) * e,
            lift = Math.sin(Math.min(1, t) * Math.PI) * 6 * (0.4 + B.h);
          return [
            x,
            gy - lift * (1 - e * 0.3),
            window.FlickKick3d && FlickKick3d.on && FlickKick3d.UM
              ? (2.6 - 1.35 * e) * (FlickKick3d.BS || 1)
              : 7 - 3.4 * e,
            B.y0 + (G.gB - B.y0) * e,
          ];
        };
        const gl = this.glove(S),
          K = kPose(S, G, B, gl, now),
          KH = kHands(K.P),
          hand = [K.hx + KH[0], K.hy + KH[1]];
        FK.kx = K.hx;
        FK.ky = K.hy - 14;
        let bp = null,
          net = null,
          inNet = false;
        if (B) {
          let t = Math.min(1, B.t),
            [x, y, r, gy] = ballAt(B.res ? Math.min(t, B.tr) : t),
            al = 1;
          if (B.res && B.t > B.tr) {
            const u = Math.min(1, (B.t - B.tr) / 1.1),
              e = 1 - Math.pow(1 - u, 2);
            if (B.res === 'goal') {
              inNet = true;
              const dep = Math.min(1, u * 3);
              y =
                y -
                1.5 * dep +
                (u > 0.33 ? (G.gB - 1 - y) * Math.min(1, (u - 0.33) * 2.2) * Math.min(1, (u - 0.33) * 2.2) : 0);
              r = r * (1 - 0.25 * dep);
              net = { x, y, a: Math.sin(Math.min(1, u * 3) * Math.PI) * (1 - u) };
            } else if (B.res === 'save' && S.gk.dv && S.gk.dv.stand) {
              x = hand[0];
              y = hand[1] + 0.6;
              gy = G.gB;
            } else if (B.res === 'save' || B.res === 'bar' || B.res === 'block') {
              const d = S.gk.dv,
                dir = B.res === 'save' && d && !d.idle ? d.side : x < 50 ? -1 : 1;
              x += dir * e * 14;
              y += e * (B.res === 'block' ? 20 : 28) - Math.sin(u * Math.PI) * 8;
              r = r * (1 + e * 0.8);
              gy = y + r * 0.6;
            } else {
              const dx2 = ((B.tx - B.x0) / Math.max(1, Math.abs(B.tx - B.x0))) * e * 16;
              x += dx2;
              y -= e * 5;
              r *= 1 - e * 0.4;
              al = 1 - u;
            }
          }
          if (!B.res || B.t <= B.tr + 0.15) {
            (B.trail = B.trail || []).push([x, y, r]);
            if (B.trail.length > 9) B.trail.shift();
          }
          bp = { x, y, r, gy, al };
        }
        // Fireball: a really hard kick burns on its way to the goal (looks only)
        const FB = B && true && B.pw >= 0.8;
        const drawBall = () => {
          if (!bp) return;
          const { x, y, r, gy, al } = bp;
          if (FB && B.trail) {
            const fo = B.res ? Math.max(0, 1 - (B.t - B.tr) * 4) : 1;
            if (fo > 0) {
              c.save();
              c.globalCompositeOperation = 'lighter';
              B.trail.forEach(([tx, ty, tr], i) => {
                const k = (i + 1) / B.trail.length,
                  R9 = (tr * 0.8 + 1.6) * (0.5 + k) * (1 + 0.14 * Math.sin(now / 30 + i * 2)),
                  X = tx + Math.sin(now / 45 + i * 1.7) * 0.5,
                  q = c.createRadialGradient(X, ty, 0, X, ty, R9);
                q.addColorStop(0, `rgba(255,236,150,${0.8 * k * fo})`);
                q.addColorStop(0.45, `rgba(255,130,30,${0.6 * k * fo})`);
                q.addColorStop(1, 'rgba(255,40,60,0)');
                c.fillStyle = q;
                c.fillRect(X - R9, ty - R9, R9 * 2, R9 * 2);
              });
              c.restore();
            }
          }
          /* the trail fades out once the shot is decided (no ghost ball left in the net) */
          const tf2 = B.res ? Math.max(0, 1 - (B.t - B.tr) * 4) : 1;
          if (tf2 > 0 && B.trail)
            B.trail.forEach(([tx, ty, tr], i) => {
              c.fillStyle = `rgba(255,255,255,${(0.06 + i * 0.035) * tf2})`;
              c.beginPath();
              c.arc(tx, ty, tr * (0.4 + i * 0.06), 0, 7);
              c.fill();
            });
          c.globalAlpha = al;
          flickShadow(c, x, gy + r * 0.5, r * 0.9, r * 0.3, 0.42 * al);
          /* contact: squash on the boot, stretch as it leaves */
          const kt = (now - (S.kfx ? S.kfx.t : -1e9)) / 1000;
          let sx = 1,
            sy = 1;
          if (kt < 0.05) {
            sx = 1.22;
            sy = 0.8;
          } else if (kt < 0.16) {
            const q = (kt - 0.05) / 0.11;
            sx = 0.88 + 0.12 * q;
            sy = 1.14 - 0.14 * q;
          }
          c.save();
          c.translate(x, y);
          c.scale(sx, sy);
          fkBall(c, 0, 0, r, (B.res ? Math.min(B.t, B.tr + 1) : Math.min(1, B.t)) * 14);
          c.restore();
          c.globalAlpha = 1;
        };
        /* net ripple and the ball in the net sit BEHIND the keeper */
        if (net) {
          const sh = Math.sin(now / 40) * net.a * 1.2;
          c.save();
          c.strokeStyle = 'rgba(255,255,255,.8)';
          c.lineWidth = 0.3;
          for (let x = G.gL + 5; x < G.gR - 4; x += 2.4) {
            c.beginPath();
            c.moveTo(x, G.gT + 2.4);
            c.lineTo(x + sh * Math.sin(x), G.gB - 3);
            c.stroke();
          }
          c.restore();
        }
        if (net && net.a > 0) {
          c.strokeStyle = 'rgba(255,255,255,.75)';
          c.lineWidth = 0.35;
          for (let i = -3; i <= 3; i++) {
            c.beginPath();
            c.ellipse(net.x, net.y, 2.2 + Math.abs(i) * 0.9, 1.6 + Math.abs(i) * 0.7, 0, 0, 7);
            c.globalAlpha = net.a * (1 - Math.abs(i) / 4);
            c.stroke();
          }
          c.globalAlpha = 1;
        }
        if (inNet) drawBall();
        /* keeper (FK4: jointed, animated) */
        {
          const air = Math.max(0, G.gB - 2 - K.hy - 8);
          const fsh = window.FlickKick3d && FlickKick3d.sh;
          flickShadow(
            c,
            fsh ? fsh[0] : K.hx,
            fsh ? fsh[1] : G.gB,
            Math.max(3, 6 - air * 0.25) + (S.gk.dv && !S.gk.dv.stand && !S.gk.dv.idle ? 4 : 0),
            1.1,
            0.42,
          );
          if (window.FlickKick3d) FlickKick3d.gy = G.gB;
          kDraw(c, K.P, K.hx, K.hy, K.mood, K.look, now);
        }
        /* wall */
        const wy = G.bY - (G.bY - G.gB) * 0.55;
        const drawWall = () => {
          if (!S.wall) return;
          const wx = this.wallX(S);
          c.save();
          c.globalAlpha = 0.5;
          for (let i = 0; i < S.wall; i++) fkWallP(c, wx + (i - (S.wall - 1) / 2) * 8, wy);
          c.restore();
        };
        const behind = B && B.t > 0.55;
        if (behind) drawWall();
        if (!inNet) drawBall();
        if (!behind) drawWall();
        /* kick contact: a quick white ring and a few grass flecks at the boot */
        if (S.kfx) {
          const k = (now - S.kfx.t) / 260;
          if (k < 1) {
            const e = 1 - Math.pow(1 - k, 3),
              K = S.kfx;
            c.save();
            c.globalAlpha = (1 - k) * 0.9;
            c.strokeStyle = '#fff';
            c.lineWidth = 1.4 * (1 - k) + 0.3;
            c.beginPath();
            c.ellipse(K.x, K.y + 2, 4 + e * (9 + K.pw * 5), 2 + e * (3.5 + K.pw * 2), 0, 0, 7);
            c.stroke();
            c.fillStyle = ['#7BD389', '#F6D795', '#B9C6FF'][
              L.pickById((window.L && L.state && L.state.pub && L.state.pub.gid) || 0, 3)
            ];
            for (let i = 0; i < 6; i++) {
              const a = Math.PI * (0.15 + i * 0.14),
                dd = e * (6 + (i % 3) * 2);
              c.beginPath();
              c.arc(K.x + Math.cos(a) * dd * (i % 2 ? 1 : -1), K.y + 5 - Math.sin(a) * dd * 0.8 + k * k * 4, 0.7, 0, 7);
              c.fill();
            }
            c.restore();
          }
        }
        /* target / top-corner hit: it pops and bursts */
        if (S.burst) {
          const q = (now - S.burst.t) / 900,
            Bu = S.burst;
          if (q < 1) {
            const e = 1 - Math.pow(1 - q, 3);
            c.save();
            if (q < 0.35) {
              const s = 1 + Math.sin((q / 0.35) * Math.PI) * 0.45;
              eye(Bu.x, Bu.y, 6.5, Bu.c[0], Bu.c[1], Bu.n, s);
            }
            c.globalAlpha = 1 - q;
            for (let k = 0; k < 3; k++) {
              c.strokeStyle = Bu.c[k % 2];
              c.lineWidth = 1.2 - k * 0.3;
              c.beginPath();
              c.arc(Bu.x, Bu.y, 4 + e * (10 + k * 6), 0, 7);
              c.stroke();
            }
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2 + 0.3,
                dd = 4 + e * 16;
              c.fillStyle = i % 2 ? Bu.c[0] : '#fff';
              c.save();
              c.translate(Bu.x + Math.cos(a) * dd, Bu.y + Math.sin(a) * dd);
              c.rotate(a + q * 4);
              c.fillRect(-0.8, -0.8, 1.6, 1.6);
              c.restore();
            }
            c.restore();
          }
        }
        if (!(window.FlickKick3d && FlickKick3d.kick)) this.word37(c, S, H, now);
        if (!B && !S.over && !S.wait) {
          const on = !!S.sw,
            r0 =
              window.FlickKick3d && FlickKick3d.on && FlickKick3d.UM
                ? (on ? 2.9 : 2.6) * (FlickKick3d.BS || 1)
                : on
                  ? 7.7
                  : 7,
            q0 = r0 / 7;
          flickShadow(c, S.bx + 0.8 * q0, G.bY + 6 * q0, 6.2 * q0, 1.8 * q0, 0.5);
          if (on) {
            c.save();
            c.globalAlpha = 0.35 + 0.15 * Math.sin(now / 90);
            c.strokeStyle = '#fff';
            c.lineWidth = 0.8;
            c.beginPath();
            c.arc(S.bx, G.bY, r0 + 2, 0, 7);
            c.stroke();
            c.restore();
          }
          fkBall(c, S.bx, G.bY, r0, 0);
        }
        /* kick pips */
        S.res.forEach((ok, i) => {
          c.fillStyle = ok ? '#FFD60A' : 'rgba(255,255,255,.35)';
          c.beginPath();
          c.arc(8 + i * 4.2, H - 4, 1.4, 0, 7);
          c.fill();
        });
        for (let i = S.res.length; i < FK.n; i++) {
          c.strokeStyle = 'rgba(255,255,255,.45)';
          c.lineWidth = 0.3;
          c.beginPath();
          c.arc(8 + i * 4.2, H - 4, 1.4, 0, 7);
          c.stroke();
        }
        if (S.sw && S.sw.length > 1) {
          c.strokeStyle = 'rgba(255,255,255,.65)';
          c.lineWidth = 0.9;
          c.lineCap = 'round';
          c.beginPath();
          S.sw.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
          c.stroke();
        }
      },
    };

    // Flick Kick: how the goalie dives and stands
    /* Blender goalie parts, [w,h,pivotX,pivotY,url] at 26 px per rig unit */
    const GKA = {
      px: 26,
      p: {
        chest: [
          170,
          224,
          85.28,
          192.4,
          'data:image/webp;base64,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',
        ],
        footL: [
          102,
          66,
          54.6,
          19.5,
          'data:image/webp;base64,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',
        ],
        footR: [
          102,
          66,
          46.8,
          19.5,
          'data:image/webp;base64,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',
        ],
        foreL: [
          65,
          120,
          32.5,
          32.5,
          'data:image/webp;base64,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',
        ],
        foreR: [
          65,
          120,
          32.5,
          32.5,
          'data:image/webp;base64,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',
        ],
        handL: [
          104,
          115,
          42.9,
          35.36,
          'data:image/webp;base64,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',
        ],
        handR: [
          104,
          115,
          61.75,
          35.36,
          'data:image/webp;base64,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',
        ],
        head_blink: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_focus: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_focus_L: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_focus_R: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_happy: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_normal: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_phew: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_sad: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        head_strain: [
          240,
          248,
          120.36,
          228.23,
          'data:image/webp;base64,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',
        ],
        pelvis: [
          164,
          94,
          82.16,
          31.2,
          'data:image/webp;base64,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',
        ],
        shinL: [
          74,
          166,
          36.66,
          35.1,
          'data:image/webp;base64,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',
        ],
        shinR: [
          74,
          166,
          36.66,
          35.1,
          'data:image/webp;base64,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',
        ],
        thighL: [
          76,
          167,
          38.22,
          38.22,
          'data:image/webp;base64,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',
        ],
        thighR: [
          76,
          167,
          38.22,
          38.22,
          'data:image/webp;base64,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',
        ],
        upperL: [
          70,
          146,
          35.1,
          35.1,
          'data:image/webp;base64,UklGRkALAABXRUJQVlA4WAoAAAAQAAAARQAAkQAAQUxQSEgEAAABCcZt20iCZCOv6b/h2XsbiOj/BLDPzECAtuREBXB/ap35D5+ItmUlajlUjxhq27ZhpP8vt1PmiEjAEN8QSAj/32sRE5CeaNs2bdvatlL73Pucc23btu17Y7bvjd/gDdkK2bZt27ZtbO+Jod7r9WijzX0Vi4gJkEPhPZOEbSShvVm58fcy/7Co5iuqcKbLX+OyFzn3uXTo8B9++vUfdbBySyWaz3KzO97iUmfin3c/+/h7PrmTlEj4gg944FUErQlhUAG+84pXHkJZpHaW+z704qZJ4p/bLuIXzzxTk3LAVe91cTcV5jcX3f3aOEXjRlelqRDbzLWug7WYfPrVzlxVWLCd+Wqn2QuJg2cFsWgx5zyDZc1ozOLGu0Vc+kOg5QR/GovjxLcRKQtfQ2Hmy0dXzuFy+Ms4qOlrX6CRtPG5b6vFFF6LSCveRAlpvO3LpeVp5atvpUUU7na9VvLg69yJElF5ICZx4yHUgMK1bk7JVLj5NSjzxO1Pr8qkesat0SxVbkX6O1BnwQWuTslVuNr50RxxxQuR/kKXizgfVi5ZF5wHZ8MkN2ci8Oz7cM6IM7OHZ5sn6j54nvdjmgfTKUP5Kpo3kl70eN6UDwYC96KdIqaIEWUTNWJiD7uIMZ8YI3rkXIYhYmAP6zxT96BVPAe6KV+dCOxrvjZEjHsw1Yhhylc9z4x70No86Id8PXjeNOYbiWwjzmXGGjGOpB+miNrn60KmId9QI2qHc5kuxD3pB8+z6PJ1yHOAPl9PoNjsg+ZBn29DoPKZAc0jHwyEdjiX6KKUC3YxA+mHU0SPTgFihyM6lAsGQnek72N6lEtx6bcxG+RMVozpK8lbj+fBZso27ggdarbax/Tppi7C7Ppsw4jnwThkGwdCpwFnMkPQ2JO8G2Nquj5o3GXbtZja4Uymn2IYSL4Fz7PY5BOBYp1tFwNDti2hYpPLjCgCBpxJrAleo0ywi+pIHiT6bBsUYTYokxgI7kje4ZgdyiQ6gjtSi5NRG+Q8hj7GbBuJTdviCNhOmWDaEbwecvWbGNN3ucYeR8Bul2u7Jbjf4jxms4saNqTejFHjCZzHHAuyOE7qNXIE4mSu44jgdSZzIkocyyTWhJ/IBJu4Ta6jccdRHrGO+xXFWVz4RVTjx4dJfOjHtBj44y9wFvOeg1aMy/i1TM9HBIs3U7IUbttWUY2PfkY1R9XHqIryqj2NkqPwdArhVe95p2qGSe98T2NB8cgjKy/nA0cfQ1mile88nOalbB72zcLSVwItI3M1Flc7cB7sJQznXTUtBawKclyDdpCUqr9lZcfYB+rvJpJq+trvUPM8t7L63denkgX4/Pu7Ulq1/5mxV6vuVS8htX75knetVVY0EIYiyvrdz0U4kRFfeNQTP3ES8U/X3/zAh0Akb6tmyiWvfdWLnufc5cihX33/az+vFFo2oKiZv5f5+5Ube1qEbSThxp4L8/9hVlA4INIGAAAQJgCdASpGAJIAPj0aiUMiKaEXWs2gmAPEsiI7kGcgB2aX/fCcqHzhFoeicy/7TpyfnL/VeqR5yXrE8y368frv7sf+i/pPsS/Wb2AP5l/hfVc/4HsIf1P/VewB/Ef6P6rf+x/ar4Ff2u/8P/G+AT9Xf+p+f/cAeoB/AOso6z9eXW76IHEXpXPz3yuedH/ueT78y/y//i9wX+Uf0zrEfsl7AH63It1YjQh4uVpelDnqomOr21r/8lgLJUlmaATUKtS0A+sbmZv3e1+lWgNFXXGBH5fKRRk8I0zP/hTeT9PxRJtN+zu9X71Ot5PW4Q7iWW8f83apMPomXziLfn+5qnpJ36D1aIwcVAoP65/gPEbDDwKBOofzOnUiJjD9CnEAtiFTAQ+lWqPPDjTiGHRiXFmrfBSOC84pVXFAAP7/5OFz//0OjXxObq6kxMJc0ip2CEXO7v9ozcoMT1fL+O6TWCRbGBhCpEzNy2ggT15xVxfxuqG/XHJWGMG3Q/zM3VrNvuleTTyIbMqpSykExohbOil9QMbj5OFe5e/C0Q6tfYpSJfbeJIbYbAMs66TTsmQqcEhI711m+Zxofh2lnm/m6EMlhfTqfBASrPz3fbVZicWfqzlENGmhvi0vP5j+EI6gF5lSl/AZvVKC0m4JOB7Ie/CGbOUuKAiWJvV+/80t2fh0xd/8YEdKAJuEJ6h3basU4Og5AjKfsStHmVc8GUMZ/JaGf+CVEO+rH8+l8WT3zK9nPnsT5c+MtzcGSCfQHBhZQqhiI8GNkLQWbjTTS/uijY4vrobarBAShGLDJMQYQW51sEqhdiwvrBbn/6pJ508zGXrNu1vxfJpaZbcADtN/G73x5LbrmXW08DiXo0w9blfsJGLa3QLrwgsxPLKRYR5c0aB8FYgm3hbop/JV3pt2V/dMuVemX5ZtPx5kFuHM5dvmR3f69En8/tNngGLuakREs0PfTY7JPb4B8kp1Ay8UU6zee/N1RdHkeDDhLevbBkwSf9W3f5tp+RBiaKc/Bq9ED2NGeTR9RT2t57ImdNDTnv7yHEKG4A1MTX7MG+OBOaNoDxN2fBgDlxuoeIoELJ1awLvTg1j8SoBRP/W4fOL8sZPrOW6bHqAghyhkfXdbDRVxFbU8yGovvGPpQHWIK3hKEqwS3vzSuiY5H016+Isyltkiw8ozvRnjen18qTpwbh49r4zSY8+osCIQHTeUZbJNwbdzuBe6EtPIesCQDDw1m+ZKO0/Xdm7+OotZqh3nrhrU6DyUYfHJIDggXfy7+j5OB3+BY04QYeP/fijILmv0neErYhhMwew9JlsvyjvpHE0sd7qFKBTaLW/CcA+M3n8GQLYrwwqWAMlm450V/JQlB4Go+p5R4N71SRqmwrgcH/4EwhChsUwAPEhhS7ggncoTYMHtroBDQyTYExJtWFtaOMDo0NtbUh0fc99zuZE7AYoCsV86qf494s4mTIwL1acNap25DH7NnTUN+iD8R7EcO++oN//e9HjFLQFlBW+zrWzV/fd1kBEYWok6pOg9WeTvmuzKK/1eac7aY0EIvGQz4PwwbWPbkNyrbNNp/jlrB/A8H+A9V6IERtHk7Y8719Q9j1HTCLUIGk545OrR1zKRAfOWd6+1YPCWvx+s4p/yWXn4w7UTeb+e9kdTOsaBsARgQ0KSphMq7KUPTThqNzQ3DQwqB9iA3eV3/6ay4LG5DTc3dGn1Pb/EDokMIifHZASgtPpqBX2AVFlnyUEnHVSusCi8BGU9zAiNuwht9Tgbi9+P3aJO0Ez/qxoj1MYt6x8HFMaz4IU65Rrn9xwK8p2+k24LiMEQao2q7NLT4Mbw75pvTNd+6jJ+IAuoSglEuGgREw0TJuVxf2dCtSBVMntvSQe/2PyrBeAv8Y7J/UyW7VhkQq1hKJoeH94n1P8o+I21wXR8kq/ZMBNSs77BoJghdXrUgkqYIFZm39lDLOTHnPDnFs/+yyZPkvc453t3yP3ldMu7Ngz/9qgwGcTsh3KCH396++2vLAV1C0VxdPozYD3Fj/NtW96OaISUKAM3cOw5sE9urogxH5cjQlazDQHn6OrczKpYwh7olgSp6AED2Zvfm61XBU9dGXvt6P/azVL50q+sa3IImQpplIcdtKnnXosDbDbj+7OhZDgb02+CmphUCQl/E+lsDSg+Sn6TK+cVRdZn7vHYdXw/08/GMRjauFG+LuWUwZx3D24Cdx0Tsr+1n0iw9evVonSVUoK8Iw3SymNzqO6LnCO3IElvHZ5y+N6eVfSf/TH633F+H0DTfkt7//1SRVD7SyAyrvsFS9gNbn58IrkF+o1YXO+7JkAAAAAAAAA=',
        ],
        upperR: [
          70,
          146,
          35.1,
          35.1,
          'data:image/webp;base64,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',
        ],
      },
    };
    /*
     * The keeper is drawn from Blender-rendered parts (GKA), one picture per body piece, each turning
     * on its own joint: neck, waist, shoulders, elbows, wrists, hips, knees, ankles. Body frame: hip
     * at (0,0), up is -y. Limb angle a points along (sin a, cos a): 0 = down, PI = up, + = toward +x.
     * Extra joints (all default 0): w waist bend, n neck tilt, hL/hR wrist bend, fL/fR ankle bend
     * (added to the limb below).
     */
    const KC = {
      ink: '#2A2035',
      shirt: '#FF7A00',
      shirtL: '#FFA040',
      shorts: '#1E2233',
      sock: '#FF7A00',
      boot: '#1B1F2B',
      glove: '#FFD60A',
      gloveL: '#FFF1A0',
      skin: '#F2C29B',
      cheek: '#F59AA0',
      hair: '#6B3A1E',
    };
    const KL = {
      T: 5.6,
      UA: 3.0,
      FA: 3.0,
      TH: 3.6,
      SH: 3.8,
      SHW: 2.3,
      HW: 1.25,
      HR: 3.9,
      WR: 2.1,
      WA: 0.3,
    }; // player-character proportions
    const kD = a => [Math.sin(a), Math.cos(a)];
    const KX = ['w', 'n', 'hL', 'hR', 'fL', 'fR'];
    const KP = {
      ready: {
        rot: 0,
        aL: [-0.95, -0.35],
        aR: [0.95, 0.35],
        lL: [-0.42, -0.05],
        lR: [0.42, 0.05],
        hL: -0.25,
        hR: 0.25,
        fL: 0,
        fR: 0,
      },
      set: {
        rot: 0,
        w: 0,
        aL: [-1.2, -0.62],
        aR: [1.2, 0.62],
        lL: [-0.62, 0.08],
        lR: [0.62, -0.08],
        hL: -0.7,
        hR: 0.7,
        fL: 0.15,
        fR: -0.15,
      },
      dive: {
        rot: 0,
        w: -0.12,
        n: -0.15,
        aL: [2.25, 2.4],
        aR: [4.0, 3.88],
        lL: [-0.08, -0.02],
        lR: [0.55, -0.45],
        hL: -0.25,
        hR: 0.25,
        fL: -0.35,
        fR: 0.55,
      },
      lie: {
        rot: 0,
        w: -0.05,
        n: -0.25,
        aL: [2.2, 2.35],
        aR: [4.0, 3.9],
        lL: [-0.05, 0],
        lR: [0.4, -0.3],
        hL: 0.2,
        hR: -0.2,
        fL: -0.3,
        fR: 0.4,
      },
      celeb: { rot: 0, aL: [-2.55, -2.75], aR: [2.55, 2.75], lL: [-0.22, 0], lR: [0.3, 0.05], hL: -0.4, hR: 0.4 },
      hold: { rot: 0, aL: [-2.7, -2.85], aR: [2.7, 2.85], lL: [-0.2, 0], lR: [0.2, 0], hL: 0.35, hR: -0.35 },
      slump: {
        rot: 0,
        w: 0.06,
        n: 0.18,
        aL: [-0.12, -0.02],
        aR: [0.12, 0.02],
        lL: [-0.18, 0.05],
        lR: [0.18, -0.05],
        hL: 0.1,
        hR: -0.1,
      },
      phew: {
        rot: 0,
        w: 0,
        n: -0.08,
        aL: [-1.4, -2.6],
        aR: [1.4, 2.6],
        lL: [-0.25, 0],
        lR: [0.25, 0],
        hL: -0.5,
        hR: 0.5,
      },
    };

    // Flick Kick: where the goalie's arms and legs are
    const kMir = P => ({
      rot: -P.rot,
      w: -(P.w || 0),
      n: -(P.n || 0),
      aL: [-P.aR[0], -P.aR[1]],
      aR: [-P.aL[0], -P.aL[1]],
      lL: [-P.lR[0], -P.lR[1]],
      lR: [-P.lL[0], -P.lL[1]],
      hL: -(P.hR || 0),
      hR: -(P.hL || 0),
      fL: -(P.fR || 0),
      fR: -(P.fL || 0),
    });
    const kLerp = (A, B, e) => {
      const l = (a, b) => (a || 0) + ((b || 0) - (a || 0)) * e,
        v = (a, b) => [l(a[0], b[0]), l(a[1], b[1])];
      const R = { rot: l(A.rot, B.rot), aL: v(A.aL, B.aL), aR: v(A.aR, B.aR), lL: v(A.lL, B.lL), lR: v(A.lR, B.lR) };
      for (const k of KX) R[k] = l(A[k], B[k]);
      return R;
    };
    const KZ = 1.3; // keeper size
    function kRig(P) {
      const J = kRig0(P),
        m = q => [q[0] * KZ, q[1] * KZ];
      for (const k in J) J[k] = J[k].map(m);
      return J;
    }
    /* waist bend turns the chest, shoulders and head around the waist point */
    const kWaist = (P, p) => {
      const w = P.w || 0,
        c = Math.cos(w),
        s = Math.sin(w),
        y = p[1] + KL.WA;
      return [p[0] * c - y * s, p[0] * s + y * c - KL.WA];
    };
    function kRig0(P) {
      const T = KL.T,
        J = {};
      /* arm: shoulder -> elbow -> wrist (sleeve end) -> glove centre (bent by the wrist) */
      const arm = (o, a1, a2, h) => {
        const d1 = kD(a1),
          m = [o[0] + d1[0] * KL.UA, o[1] + d1[1] * KL.UA],
          d2 = kD(a2),
          wr = [m[0] + d2[0] * KL.WR, m[1] + d2[1] * KL.WR],
          d3 = kD(a2 + (h || 0)),
          L = KL.FA - KL.WR;
        return [o, m, [wr[0] + d3[0] * L, wr[1] + d3[1] * L], wr];
      };
      const leg = (o, a1, a2) => {
        const d1 = kD(a1),
          m = [o[0] + d1[0] * KL.TH, o[1] + d1[1] * KL.TH],
          d2 = kD(a2);
        return [o, m, [m[0] + d2[0] * KL.SH, m[1] + d2[1] * KL.SH]];
      };
      J.armL = arm(kWaist(P, [-KL.SHW, -T + 1]), P.aL[0], P.aL[1], P.hL);
      J.armR = arm(kWaist(P, [KL.SHW, -T + 1]), P.aR[0], P.aR[1], P.hR);
      J.legL = leg([-KL.HW, 0], P.lL[0], P.lL[1]);
      J.legR = leg([KL.HW, 0], P.lR[0], P.lR[1]);
      J.neck = [kWaist(P, [0, -T])];
      return J;
    }
    const kW = (P, p) => {
      const c = Math.cos(P.rot),
        s = Math.sin(P.rot);
      return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
    };
    /* hip y that puts the lower boot on the grass */
    function kStandHip(P, gy) {
      const J = kRig(P);
      const f = Math.max(kW(P, J.legL[2])[1], kW(P, J.legR[2])[1]);
      return gy - f - 1;
    }
    function kHands(P) {
      const J = kRig(P),
        a = kW(P, J.armL[2]),
        b = kW(P, J.armR[2]);
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    }

    // Flick Kick: the drawn goalie
    /* Blender parts: decode once; until they are ready the FK4 vector keeper is drawn */
    const GKI = {};
    let GKok = 0;
    function gkLoad() {
      if (GKok) return GKok > 0;
      GKok = -1;
      let n = 0;
      const ks = Object.keys(GKA.p);
      for (const k of ks) {
        const im = new Image();
        im.onload = () => {
          if (++n === ks.length) GKok = 1;
        };
        im.src = GKA.p[k][4];
        GKI[k] = im;
      }
      return false;
    }
    function kDraw(c, P, hx, hy, mood, look, t) {
      if (window.FlickKick3d && FlickKick3d.draw(c, P, hx, hy, mood, kRig(P))) return;
      if (!(GKok > 0)) {
        gkLoad();
        return kDrawV(c, P, hx, hy, mood, look, t);
      }
      const J = kRig0(P),
        s = 1 / GKA.px;
      c.save();
      c.translate(hx, hy);
      c.rotate(P.rot);
      c.scale(KZ, KZ);
      /* one part: pivot at p, image "down" turned to angle a (limbs) or rotated by r (body pieces) */
      const part = (k, p, ang, z) => {
        const m = GKA.p[k],
          im = GKI[k];
        if (!m) return;
        c.save();
        c.translate(p[0], p[1]);
        c.rotate(ang);
        if (z) c.scale(z, z);
        c.drawImage(im, -m[2] * s, -m[3] * s, m[0] * s, m[1] * s);
        c.restore();
      };
      const limbA = (a, b) => -Math.atan2(b[0] - a[0], b[1] - a[1]);
      const w = P.w || 0;
      for (const S of ['L', 'R']) {
        const L = J['leg' + S];
        part('thigh' + S, [L[0][0], L[0][1]], limbA(L[0], L[1]));
      }
      for (const S of ['L', 'R']) {
        const L = J['leg' + S],
          a = limbA(L[1], L[2]);
        part('shin' + S, L[1], a);
        part('foot' + S, L[2], a - (P['f' + S] || 0));
      }
      part('pelvis', [0, 0], 0);
      part('chest', [0, -KL.WA], w);
      /* head: in front of the arms while diving or lying (arms stretch past it), behind raised gloves when standing */
      let hk = 'head_' + (mood || 'normal');
      if (mood === 'focus' || mood === 'normal') {
        const lk = look || 0;
        if (lk < -0.35) hk = 'head_focus_L';
        else if (lk > 0.35) hk = 'head_focus_R';
        if ((t || 0) % 3400 < 130) hk = 'head_blink';
      }
      if (!GKA.p[hk]) hk = 'head_normal';
      const head = () => part(hk, J.neck[0], w + (P.n || 0));
      const arms = () => {
        for (const S of ['L', 'R']) {
          const A = J['arm' + S],
            a2 = limbA(A[1], A[3]);
          part('upper' + S, A[0], limbA(A[0], A[1]));
          part('fore' + S, A[1], a2);
          part('hand' + S, A[3], a2 - (P['h' + S] || 0));
        }
      };
      if (Math.abs(P.rot) > 0.6) {
        arms();
        head();
      } else {
        head();
        arms();
      }
      c.restore();
    }
    function kDrawV(c, P, hx, hy, mood, look, t) {
      const J = kRig0(P),
        T = KL.T;
      c.save();
      c.translate(hx, hy);
      c.rotate(P.rot);
      c.scale(KZ, KZ);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const seg = (L, w1, w2, col, o) => {
        c.strokeStyle = o ? KC.ink : col;
        c.lineWidth = (o ? 0.9 : 0) + w1;
        c.beginPath();
        c.moveTo(L[0][0], L[0][1]);
        c.lineTo(L[1][0], L[1][1]);
        c.stroke();
        c.lineWidth = (o ? 0.9 : 0) + w2;
        c.beginPath();
        c.moveTo(L[1][0], L[1][1]);
        c.lineTo(L[2][0], L[2][1]);
        c.stroke();
      };
      const boot = (L, o) => {
        const e = L[2],
          d = [L[2][0] - L[1][0], L[2][1] - L[1][1]],
          a = Math.atan2(d[1], d[0]);
        c.save();
        c.translate(e[0], e[1]);
        c.rotate(a - Math.PI / 2);
        c.fillStyle = o ? KC.ink : KC.boot;
        c.beginPath();
        c.ellipse((L === J.legL ? -1 : 1) * 0.35, 0.3, (o ? 0.45 : 0) + 1.5, (o ? 0.45 : 0) + 1.05, 0, 0, 7);
        c.fill();
        c.restore();
      };
      const glove = (L, o) => {
        const e = L[2];
        c.fillStyle = o ? KC.ink : KC.glove;
        c.beginPath();
        c.arc(e[0], e[1], (o ? 0.45 : 0) + 1.55, 0, 7);
        c.fill();
        if (!o) {
          c.fillStyle = KC.gloveL;
          c.beginPath();
          c.arc(e[0] - 0.4, e[1] - 0.45, 0.55, 0, 7);
          c.fill();
        }
      };
      const torso = o => {
        const g = o ? 0.45 : 0;
        c.fillStyle = o ? KC.ink : KC.shirt;
        rrK(c, -3.1 - g, -T - 0.6 - g, 6.2 + 2 * g, T + 1.6 + 2 * g, 1.8 + g);
        c.fill();
        if (!o) {
          c.fillStyle = KC.shirtL;
          rrK(c, -2.4, -T + 0.4, 1.4, T - 1.6, 0.7);
          c.fill();
          c.fillStyle = 'rgba(42,32,53,.25)';
          c.fillRect(-3.1, -T * 0.45, 6.2, 0.55);
          c.fillStyle = '#fff';
          c.font = mgFont(2.6, 900);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('1', 0.4, -T * 0.62);
        }
      };
      const shorts = o => {
        const g = o ? 0.45 : 0;
        c.fillStyle = o ? KC.ink : KC.shorts;
        rrK(c, -3 - g, -0.9 - g, 6 + 2 * g, 2.9 + 2 * g, 1 + g);
        c.fill();
      };
      const head = o => {
        const hy2 = -T - KL.HR * 0.92;
        if (o) {
          c.fillStyle = KC.ink;
          c.beginPath();
          c.arc(0, hy2, KL.HR + 0.45, 0, 7);
          c.fill();
          return;
        }
        c.fillStyle = KC.skin;
        c.beginPath();
        c.arc(0, hy2, KL.HR, 0, 7);
        c.fill();
        c.fillStyle = KC.hair;
        c.beginPath();
        c.arc(0, hy2 - 0.2, KL.HR + 0.05, Math.PI * 1.02, Math.PI * 1.98);
        c.lineTo(KL.HR * 0.75, hy2 - 0.9);
        c.quadraticCurveTo(0.6, hy2 - 1.6, -0.2, hy2 - 1.05);
        c.quadraticCurveTo(-1.4, hy2 - 1.6, -KL.HR * 0.85, hy2 - 0.6);
        c.closePath();
        c.fill();
        const lx = Math.max(-1, Math.min(1, look || 0)) * 0.55,
          ey = hy2 + 0.35;
        c.fillStyle = KC.cheek;
        c.globalAlpha = 0.55;
        c.beginPath();
        c.arc(-1.9, ey + 1, 0.6, 0, 7);
        c.arc(1.9, ey + 1, 0.6, 0, 7);
        c.fill();
        c.globalAlpha = 1;
        c.strokeStyle = KC.ink;
        c.fillStyle = KC.ink;
        c.lineWidth = 0.42;
        if (mood === 'happy') {
          for (const s of [-1, 1]) {
            c.beginPath();
            c.arc(s * 1.1, ey + 0.25, 0.55, Math.PI * 1.1, Math.PI * 1.9);
            c.stroke();
          }
        } else if (mood === 'strain') {
          for (const s of [-1, 1]) {
            c.beginPath();
            c.moveTo(s * 0.6, ey - 0.4);
            c.lineTo(s * 1.6, ey);
            c.lineTo(s * 0.6, ey + 0.35);
            c.stroke();
          }
        } else {
          for (const s of [-1, 1]) {
            c.beginPath();
            c.arc(s * 1.1 + lx, ey + (mood === 'sad' ? 0.25 : 0), 0.48, 0, 7);
            c.fill();
          }
          c.lineWidth = 0.38;
          for (const s of [-1, 1]) {
            c.beginPath();
            if (mood === 'sad') {
              c.moveTo(s * 0.5, ey - 0.75);
              c.lineTo(s * 1.7, ey - 1.05);
            } else if (mood === 'focus') {
              c.moveTo(s * 0.5, ey - 0.95);
              c.lineTo(s * 1.7, ey - 0.75);
            } else {
              c.moveTo(s * 0.5, ey - 1);
              c.lineTo(s * 1.7, ey - 1.05);
            }
            c.stroke();
          }
        }
        const my = hy2 + 1.75;
        c.lineWidth = 0.42;
        c.beginPath();
        if (mood === 'happy') {
          c.fillStyle = '#8A2A3A';
          c.arc(0, my - 0.2, 1, 0, Math.PI);
          c.closePath();
          c.fill();
          c.stroke();
        } else if (mood === 'strain') {
          c.fillStyle = '#8A2A3A';
          c.ellipse(0, my, 0.75, 0.6 + 0.15 * Math.sin(t / 40), 0, 0, 7);
          c.fill();
          c.stroke();
        } else if (mood === 'sad') {
          c.arc(0, my + 0.7, 0.8, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();
        } else if (mood === 'phew') {
          c.ellipse(0, my, 0.45, 0.35, 0, 0, 7);
          c.stroke();
        } else {
          c.moveTo(-0.6, my);
          c.lineTo(0.6, my);
          c.stroke();
        }
      };
      for (const o of [1, 0]) {
        seg(J.legL, 2.3, 2.1, KC.sock, o);
        seg(J.legR, 2.3, 2.1, KC.sock, o);
        boot(J.legL, o);
        boot(J.legR, o);
        if (!o) {
          c.strokeStyle = KC.skin;
          c.lineWidth = 2.1;
          for (const L of [J.legL, J.legR]) {
            c.beginPath();
            c.moveTo(L[0][0], L[0][1]);
            c.lineTo(L[1][0], L[1][1]);
            c.stroke();
          }
        }
        shorts(o);
        torso(o);
        seg(J.armL, 2.1, 2, KC.shirt, o);
        seg(J.armR, 2.1, 2, KC.shirt, o);
        glove(J.armL, o);
        glove(J.armR, o);
        head(o);
      }
      c.restore();
    }
    function rrK(c, x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    // Flick Kick: what the goalie does now
    /* the keeper's pose this frame: shuffle, set, dive/catch to the planned glove point, land, react */
    function kPose(S, G, B, gl, now) {
      const g = S.gk,
        d = g.dv,
        gy = G.gB,
        ee = x => 1 - Math.pow(1 - x, 2.2);
      const ph = g.x * 0.6,
        sL = Math.max(0, Math.sin(ph)),
        sR = Math.max(0, -Math.sin(ph)),
        moving = !d,
        set = g.set || 0;
      let base = kLerp(KP.ready, KP.set, set);
      if (moving) {
        base = {
          ...base,
          lL: [base.lL[0] - 0.35 * sL, base.lL[1] + 0.55 * sL],
          lR: [base.lR[0] + 0.35 * sR, base.lR[1] - 0.55 * sR],
          fL: -0.5 * sL,
          fR: 0.5 * sR,
          w: Math.sin(ph) * 0.05,
        };
      }
      const bxw = B ? B.x0 + (B.tx - B.x0) * Math.min(1, B.t || 0) : S.bx,
        look = (bxw - g.x) / 18;
      if (!d || d.idle) {
        let P = base,
          mood = set > 0.5 || B ? 'focus' : 'normal',
          x = g.x;
        if (d && d.idle) {
          x = g.x + (B ? Math.max(-2, Math.min(2, (B.tx - g.x) * 0.08)) : 0);
          if (B && B.res && B.t > B.tr + 0.25) {
            P = kLerp(base, KP.phew, Math.min(1, (B.t - B.tr - 0.25) * 3));
            mood = 'phew';
          }
        }
        const br = Math.sin(now / 560);
        P = {
          ...P,
          w: (P.w || 0) + br * 0.025,
          n: (P.n || 0) + Math.max(-0.22, Math.min(0.22, look * 0.18)),
          aL: [P.aL[0] - br * 0.04, P.aL[1] - br * 0.07],
          aR: [P.aR[0] + br * 0.04, P.aR[1] + br * 0.07],
        };
        return {
          P,
          hx: x,
          hy: kStandHip(P, gy) - (set > 0.5 && !B ? Math.abs(Math.sin(now / 230)) * 0.45 * set : 0),
          mood,
          look,
        };
      }
      const s = d.side,
        u = gl ? gl.u : 0,
        res = B && B.res,
        after = res && B.t > B.tr ? B.t - B.tr : 0;
      if (d.stand) {
        /* catch / block without diving: step in, aim both hands at the ball, hop if it's high */
        const e = ee(Math.min(1, u * 1.15)),
          hx = g.x + (gl.x - g.x) * e * 0.8;
        let hy = kStandHip(base, gy);
        const shy = hy - (KL.T - 1) * KZ,
          hop = Math.min(7, Math.max(0, shy - gl.y - 5.5)) * Math.sin(Math.min(1, u) * Math.PI * 0.5);
        hy -= hop;
        const aL = Math.atan2(gl.x - (hx - KL.SHW * KZ), gl.y - (hy - (KL.T - 1) * KZ)),
          aR = Math.atan2(gl.x - (hx + KL.SHW * KZ), gl.y - (hy - (KL.T - 1) * KZ));
        const reachP = kLerp(
          base,
          {
            rot: 0,
            w: Math.max(-0.25, Math.min(0.25, (gl.x - g.x) * -0.03)),
            n: Math.max(-0.2, Math.min(0.2, (gl.x - g.x) * -0.02)),
            aL: [aL, aL],
            aR: [aR, aR],
            lL: [-0.3, 0.05],
            lR: [0.3, -0.05],
            hL: -0.45,
            hR: 0.45,
            fL: 0.2,
            fR: -0.2,
          },
          e,
        );
        let P = reachP,
          mood = u > 0.1 ? 'strain' : 'focus';
        if (after) {
          const back = Math.min(1, after * 2.5);
          hy += (kStandHip(base, gy) - hy) * back;
          if (d.save) {
            P = kLerp(reachP, KP.hold, Math.min(1, Math.max(0, (after - 0.2) * 3)));
            mood = 'happy';
            hy = kStandHip(P, gy);
            if (after > 0.6) hy -= Math.abs(Math.sin((after - 0.6) * 9)) * 1.6;
          } else {
            P = kLerp(reachP, KP.slump, Math.min(1, after * 2));
            hy = kStandHip(P, gy);
            mood = 'sad';
          }
        }
        return { P, hx, hy, mood, look: look * 0.5, stand: 1 };
      }
      /* dive: tilt so the arms point at the glove spot, launch after a quick crouch */
      const sx = g.x,
        sy = kStandHip(KP.set, gy) - KL.T * KZ;
      const th = Math.max(0.4, Math.min(1.5, Math.atan2(Math.abs(d.tx - sx), sy - d.ty)));
      const D0 = s > 0 ? KP.dive : kMir(KP.dive),
        Dv = { ...D0, rot: s * th },
        hd = kHands(Dv);
      const tgt = [gl.x - hd[0], Math.min(gy - 2.2, gl.y - hd[1])];
      const pre = Math.min(1, u / 0.16),
        go = Math.max(0, (u - 0.16) / 0.84),
        e = ee(go);
      const crouch = { ...kLerp(base, KP.set, pre), rot: s * 0.18 * pre },
        stand = [g.x + s * 0.6 * pre, kStandHip(KP.set, gy) + 0.8 * pre];
      let P = kLerp(crouch, Dv, e),
        hx = stand[0] + (tgt[0] - stand[0]) * e,
        hy = stand[1] + (tgt[1] - stand[1]) * e - Math.sin(e * Math.PI) * 1.5,
        mood = go > 0 ? 'strain' : 'focus';
      if (after) {
        /* land on the grass, then react */
        const f = Math.min(1, Math.max(0, (after - 0.3) / 0.45)),
          fe = f * f;
        const L0 = s > 0 ? KP.lie : kMir(KP.lie),
          L = { ...L0, rot: s * 1.52 };
        P = kLerp(P, L, fe);
        hy += (gy - 2.3 - hy) * fe;
        if (f >= 1) {
          const k = after - 0.75;
          if (d.save) {
            mood = 'happy';
            const pump = Math.abs(Math.sin(k * 10)) * Math.min(1, k * 3); // top arm punches the air
            if (s > 0) P = { ...P, aL: [P.aL[0] - pump * 1.1, P.aL[1] - pump * 1.6] };
            else P = { ...P, aR: [P.aR[0] + pump * 1.1, P.aR[1] + pump * 1.6] };
          } else if (res === 'goal') {
            mood = 'sad';
            const th2 = Math.max(0, Math.sin(k * 11)) * Math.min(1, k * 3) * (k < 0.9 ? 1 : 0); // thumps the grass
            if (s > 0) P = { ...P, aR: [P.aR[0] - th2 * 0.7, P.aR[1] - th2 * 1.2] };
            else P = { ...P, aL: [P.aL[0] + th2 * 0.7, P.aL[1] + th2 * 1.2] };
          } else mood = 'phew';
        } else mood = d.save ? 'strain' : 'sad';
      }
      return { P, hx, hy, mood, look: s };
    }
    /* FlickKick3d sounds: the soft bubble / wood / chime family (voices), no samples */
    function fkSnd(k, pw) {
      return window.flickSounds && window.flickSounds(k, pw);
    }

    return { FKGAME, FK, fkG, fkBall, fkStatic };
  })();
  // Flick Kick: sends a kick and plays it
  const { FKGAME, fkG, fkBall, fkStatic } = FKX;
  /* the scene: the phone game's 100-unit-wide world, H tall, on the left of the TV */
  const H = 84,
    K = 1080 / H,
    SW = Math.round(100 * K),
    PH_H = 160; // PH_H: a phone's game height, so aiming feels the same as on the phone
  window.flickStretch = PH_H / H;
  let W = null;
  const seedOf = (gid, kid) => {
    let h = 2166136261;
    for (const ch of String(gid) + ':' + kid) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  function fresh(p) {
    const S = { H, rnd: arcRng(seedOf(p.gid, p.kid)), kick: p.level, res: [], score: 0, ball: null };
    FKGAME.setup(S);
    S.kick = p.level; // setup puts the gold target in from the 2nd round
    W = { gid: p.gid, kid: p.kid, s: p.kicker, S, shot: false, sent: false, tl: 0 };
    return W;
  }
  function step(S0, dt) {
    const p = S0.pub,
      S = W.S;
    if (p.shot && p.shot.kid === W.kid && !W.shot) {
      W.shot = true;
      S.sw = null;
      W.kt = performance.now();
      W.pend = p.shot.w;
      W.run = 0.72;
    }
    if (W.pend && performance.now() - W.kt >= W.run * 1000) {
      FKGAME.shoot(S, W.pend);
      W.pend = null;
      if (!S.ball) sendKick(0, 'MISS');
    }
    FKGAME.step(S, dt);
    if (S.flash && !W.sent) sendKick(S.flash.pts || 0, S.flash.txt);
  }
  function sendKick(pts, txt) {
    if (W.sent) return;
    W.sent = true;
    W.res = { pts, txt };
    L.g('res', { kid: W.kid, pts, txt });
  }

  // Flick Kick: the picture and the score board
  function draw(el, S0) {
    const cv = el.querySelector('canvas.fkc'),
      c = cv.getContext('2d'),
      S = W.S;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, SW, 1080);
    c.setTransform(K, 0, 0, K, 0, 0);
    S.res = [];
    FKGAME.draw(c, S);
    if (window.FlickKick3d && FlickKick3d.kick) {
      FlickKick3d.kick(c, W, S, H, fkG(H));
      FKGAME.word37(c, S, H, performance.now());
    }
  }
  /* the kicker's character stands just left of the ball, steps in and kicks when the shot goes */
  function figPos(el, S0) {
    const f = el.querySelector('.fkfig');
    if (!f || !W) return;
    const S = W.S,
      kt = W.kt ? (performance.now() - W.kt) / 1000 : -1;
    const x = S.bx * K - 440,
      y = 1036,
      run = W.kt ? Math.min(1, kt / 0.12) : 0;
    f.style.transform = `translate(${(x + run * 110).toFixed(0)}px,${y.toFixed(0)}px)`;
    f.classList.toggle('kick', W.kt && kt < 0.5);
  }
  /* right-hand panel: the shootout scoreboard */
  function pip(v) {
    if (v == null) return '<i class="e"></i>';
    if (!v) return '<i class="x">✕</i>';
    return `<i class="g g${v}">${v}</i>`;
  }
  function boardHTML(S0) {
    const p = S0.pub,
      now = L.now(),
      left = p.phase === 'aim' && p.dl ? Math.max(0, Math.ceil((p.dl - now) / 1000)) : null;
    const rows = p.P.map(s => {
      const h = p.hist[s] || [],
        n = Math.max(p.n, h.length);
      return `<div class="fkrow${s === p.kicker && p.phase !== 'end' ? ' up' : ''}${p.sd && !p.kickers.includes(s) ? ' out' : ''}" style="--pc:${colOf(S0, s)}">${L.av(s)}<div class="mid"><b>${nm(S0, s)}</b><div class="pips">${Array.from({ length: n }, (_, i) => (i === p.n ? '<span class="sdl">SD</span>' : '') + pip(h[i])).join('')}</div></div><em>${p.scores[s]}</em></div>`;
    }).join('');
    const sub = p.sd ? `Sudden death${p.sd > 1 ? ' ' + p.sd : ''}` : `Round ${p.round} of ${p.n}`;
    const who = p.kicker
      ? `<div class="fkup" style="--pc:${colOf(S0, p.kicker)}"><span>${p.phase === 'aim' ? 'Up now' : 'Kicking'}</span><b>${nm(S0, p.kicker)}</b>${left != null ? `<em class="${left <= 5 ? 'low' : ''}">${left}s</em>` : ''}</div>`
      : '';
    return `<div class="fkhd"><b>Flick Kick</b><span>${sub}</span></div>${who}<div class="fkrows">${rows}</div><div class="fkkey"><span><i class="g g10">10</i>Goal</span><span><i class="g g30">30</i>Pink corners</span><span class="${p.level >= 1 ? '' : 'soon'}"><i class="g g50">50</i>${p.level >= 1 ? 'Gold target' : 'Gold target, from round 2'}</span></div>`;
  }
  function msgHTML(S0) {
    const p = S0.pub;
    if (p.phase === 'aim')
      return `<div class="fkcall" style="--pc:${colOf(S0, p.kicker)}">${nm(S0, p.kicker)}${S0.seats[p.kicker] && S0.seats[p.kicker].bot ? ' is lining up' : ': swipe up on your phone'}</div>`;
    if (p.phase === 'after' && p.last && p.last.auto)
      return `<div class="fkcall" style="--pc:${colOf(S0, p.last.s)}">Kicked for ${nm(S0, p.last.s)}</div>`;
    return '';
  }
  function setupHTML(S0) {
    const p = S0.pub;
    return `<div class="fkset"><h1>Flick Kick</h1><p>A penalty shootout. Take turns swiping up on your phone to shoot. Bend it past the keeper!</p>
      <div class="nfwho">${p.P.map(s => `<span>${L.fig(s, 'cheer')}<em>${nm(S0, s)}</em></span>`).join('')}</div>
      <div class="how"><div><b>Swipe</b>Swipe up from the ball on your phone. Faster goes higher, curve it to bend it</div><div><b>Score</b>Goal 10, top corner 30, through the gold target 50</div><div><b>${p.n} kicks each</b>The keeper gets quicker every round. A tie goes to sudden death</div></div>
      <p style="margin-top:20px;opacity:.85">${nm(S0, p.P[0])} starts the game on their phone</p></div>`;
  }
  function frame(el, S0) {
    const p = S0.pub;
    if (!p || !p.P) return;
    if (p.phase === 'setup') {
      W = null;
      return paint(el, `<div class="fktv">${setupHTML(S0)}</div>`);
    }
    if (!el.querySelector('.fktv.play')) {
      el.__hk = null;
      L.paint(
        el,
        `<div class="fktv play"><canvas class="fkc" width="${SW}" height="1080"></canvas><div class="fkfw"></div><div class="fkmsg"></div><div class="fkside"></div></div>`,
      );
    }
    if (p.kicker && (!W || W.gid !== p.gid || W.kid !== p.kid)) {
      fresh(p);
      el.querySelector('.fkfw').__hk = null;
    }
    if (!W) return paint(el.querySelector('.fkside'), boardHTML(S0));
    const t = performance.now(),
      dt = Math.min(0.033, (t - (W.tl || t)) / 1000);
    W.tl = t;
    step(S0, dt);
    draw(el, S0);
    const mood = W.res ? (W.res.pts ? 'cheer' : 'pout') : '';
    paint(
      el.querySelector('.fkfw'),
      W.s && !(window.FlickKick3d && FlickKick3d.kickOn)
        ? `<div class="fkfig" style="--pc:${colOf(S0, W.s)}">${L.fig(W.s, mood, 'fkf')}</div>`
        : '',
    );
    figPos(el, S0);
    paint(el.querySelector('.fkmsg'), msgHTML(S0));
    paint(el.querySelector('.fkside'), boardHTML(S0));
  }

  // Flick Kick: how the TV and the phones look
  // for the end-to-end test
  addStyles(`
      html.ingame:has(.fktv) .tvtop,
      html.ingame:has(.fktv) #host,
      html.ingame:has(.fktv) #bubble {
        display: none !important;
      }
      html.ingame:has(.fktv) #stage {
        top: 0;
        padding: 0;
      }
      .fktv {
        position: absolute;
        inset: 0;
        overflow: hidden;
        font-family: "Lavi Text", ui-rounded, system-ui, sans-serif;
        color: #fff;
        background: linear-gradient(#0b1630, #1d3768 40%, #16305a);
      }
      .fktv canvas {
        position: absolute;
        left: 0;
        top: 0;
        width: ${SW}px;
        height: 1080px;
      }
      .fkfw {
        position: absolute;
        left: 0;
        top: 0;
        width: ${SW}px;
        height: 1080px;
        overflow: hidden;
        pointer-events: none;
        z-index: 2;
      }
      .fkfig {
        position: absolute;
        left: 0;
        top: 0;
        width: 300px;
        height: 440px;
        margin-top: -440px;
        will-change: transform;
      }
      .fkfig .fig {
        width: 300px;
        height: 440px;
        transform-origin: 50% 100%;
        transition: transform 0.12s;
        filter: drop-shadow(0 10px 8px rgba(0, 0, 0, 0.25));
      }
      .fkfig.kick .fig {
        transform: rotate(-12deg) translateX(30px);
      }
      .fkfig b {
        position: absolute;
        left: 50%;
        top: -34px;
        transform: translateX(-50%);
        white-space: nowrap;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 30px;
        padding: 2px 16px;
        border-radius: 999px;
        background: var(--pc);
        box-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
      }
      :root .fkfig .fig .av,
      :root .fkfig .fig svg {
        max-width: 100%;
        max-height: 100%;
      }
      .fkmsg {
        position: absolute;
        left: 0;
        width: ${SW}px;
        bottom: 26px;
        z-index: 3;
        text-align: center;
        pointer-events: none;
      }
      .fkcall {
        display: inline-block;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-size: 40px;
        padding: 8px 30px;
        border-radius: 999px;
        background: rgba(11, 22, 48, 0.82);
        border: 5px solid var(--pc);
        animation: fkpop 0.4s cubic-bezier(0.2, 1.6, 0.4, 1) both;
      }
      @keyframes fkpop {
        from {
          transform: scale(0.4);
          opacity: 0;
        }
      }
      .fkside {
        position: absolute;
        left: ${SW}px;
        right: 0;
        top: 0;
        bottom: 0;
        padding: 96px 28px 26px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        background: linear-gradient(#12204a, #0c1733);
        box-shadow: -10px 0 30px rgba(0, 0, 0, 0.35);
        z-index: 4;
      }
      .fkhd {
        padding: 10px 22px;
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.08);
        border-left: 10px solid #2bb673;
      }
      .fkhd b {
        display: block;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 46px;
        line-height: 1.05;
      }
      .fkhd span {
        font-size: 24px;
        font-weight: 700;
        opacity: 0.85;
      }
      .fkup {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px 20px;
        border-radius: 22px;
        background: var(--pc);
        box-shadow: 0 5px 0 rgba(0, 0, 0, 0.25);
      }
      .fkup span {
        font-size: 22px;
        font-weight: 700;
        opacity: 0.9;
      }
      .fkup b {
        flex: 1;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 40px;
        text-shadow: 0 3px 0 rgba(0, 0, 0, 0.25);
      }
      .fkup em {
        font-style: normal;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-size: 42px;
        min-width: 62px;
        height: 62px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.28);
      }
      .fkup em.low {
        background: #e5322b;
      }
      .fkrows {
        display: flex;
        flex-direction: column;
        gap: 10px;
        flex: 1;
      }
      .fkrow {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 10px 16px 10px 10px;
        border-radius: 24px;
        background: rgba(255, 255, 255, 0.07);
        border: 4px solid transparent;
      }
      .fkrow.up {
        border-color: var(--pc);
        background: rgba(255, 255, 255, 0.14);
      }
      .fkrow.out {
        opacity: 0.45;
      }
      :root .fkrow .av {
        width: 70px !important;
        height: 70px !important;
        flex: none;
        overflow: hidden;
        display: grid;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 0 0 4px var(--pc);
        border: 0 !important;
        box-sizing: border-box;
      }
      :root .fkrow .av > * {
        width: 100% !important;
        height: 100% !important;
        border: 0 !important;
        box-sizing: border-box;
      }
      .fkrow .mid {
        flex: 1;
        min-width: 0;
      }
      .fkrow .mid b {
        display: block;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 32px;
        line-height: 1.1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .fkrow em {
        font-style: normal;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-size: 46px;
        color: #ffc1da;
        min-width: 70px;
        text-align: right;
      }
      .pips {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 4px;
        align-items: center;
      }
      .fktv i {
        font-style: normal;
        display: inline-grid;
        place-items: center;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        font-size: 14px;
        font-weight: 900;
        box-sizing: border-box;
      }
      .fktv i.e {
        border: 3px solid rgba(255, 255, 255, 0.35);
      }
      .fktv i.x {
        background: rgba(229, 50, 43, 0.85);
        font-size: 15px;
      }
      .fktv i.g {
        background: #2bb673;
        color: #fff;
      }
      .fktv i.g30 {
        background: #ff8a00;
      }
      .fktv i.g50 {
        background: #ffd60a;
        color: #5a3d00;
      }
      .sdl {
        font-size: 13px;
        font-weight: 900;
        padding: 2px 6px;
        border-radius: 8px;
        background: #e5322b;
      }
      .fkkey {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 19px;
        font-weight: 700;
        opacity: 0.9;
      }
      .fkkey span {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .fkset {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(#1f8a52, #0f4d2d);
        border: 6px solid #f2559a;
        border-radius: 34px;
        padding: 34px 60px;
        text-align: center;
        box-shadow: 0 18px 60px rgba(0, 0, 0, 0.5);
        min-width: 900px;
        z-index: 6;
      }
      .fkset h1 {
        margin: 0;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 84px;
        color: #ffc1da;
        text-shadow: 0 6px 0 rgba(0, 0, 0, 0.45);
      }
      .fkset p {
        font-size: 28px;
        font-weight: 700;
        margin: 10px 0;
      }
      .fkset .ppl {
        display: flex;
        justify-content: center;
        gap: 26px;
        margin: 22px 0;
      }
      .fkset .ppl > div {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        font-size: 22px;
        font-weight: 700;
      }
      :root .fkset .ppl .av {
        width: 84px !important;
        height: 84px !important;
        overflow: hidden;
        display: grid;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 0 0 5px var(--pc);
        border: 0 !important;
        box-sizing: border-box;
      }
      :root .fkset .ppl .av > * {
        width: 100% !important;
        height: 100% !important;
        border: 0 !important;
        box-sizing: border-box;
      }
      .fkset .how {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-top: 20px;
      }
      .fkset .how div {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 20px;
        padding: 14px;
        font-size: 21px;
        font-weight: 700;
      }
      .fkset .how b {
        display: block;
        font-family: "Lavi Display", ui-rounded, sans-serif;
        font-weight: 400;
        font-size: 30px;
        color: #ffc1da;
      }

      .fkp {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        width: 100%;
        text-align: center;
      }
      .fkhd2 {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        min-height: 52px;
      }
      .fkp .fkt {
        font-size: 22px;
        font-weight: 900;
      }
      .fkp .sub {
        font-size: 15px;
        font-weight: 700;
        opacity: 0.8;
      }
      .fkpad {
        position: relative;
        width: 100%;
        height: min(68vh, 600px);
        border-radius: 26px;
        overflow: hidden;
        touch-action: none;
        -webkit-user-select: none;
        user-select: none;
        background: #efcb85;
        box-shadow:
          0 0 0 5px var(--pc),
          0 10px 22px rgba(120, 40, 80, 0.2);
      }
      .fkpad .pitch {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .fkpad .ball {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: none;
        animation: fkready 1.5s ease-in-out infinite;
      }
      @keyframes fkready {
        50% {
          transform: translate(-50%, -56%);
        }
      }
      .fkpad .fkarrow {
        position: absolute;
        width: 18px;
        height: 17%;
        margin-left: -9px;
        pointer-events: none;
        background: linear-gradient(#fff, rgba(255, 255, 255, 0));
        clip-path: polygon(50% 0, 100% 22%, 68% 22%, 68% 100%, 32% 100%, 32% 22%, 0 22%);
        animation: fkgo 1.5s ease-in-out infinite;
      }
      @keyframes fkgo {
        0% {
          transform: translateY(14%);
          opacity: 0.2;
        }
        50% {
          opacity: 1;
        }
        100% {
          transform: translateY(-14%);
          opacity: 0.2;
        }
      }
      .fkpad .hint {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        bottom: 2.5%;
        padding: 5px 18px;
        border-radius: 99px;
        background: #fff;
        font-weight: 900;
        font-size: 19px;
        white-space: nowrap;
        color: #2a2d3a;
        pointer-events: none;
      }
      .fkpad.wait .fkarrow {
        display: none;
      }
      .fkpad.demo {
        height: min(44vh, 360px);
        margin-top: 14px;
      }
      .fkpips {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
      }
      .fkpips i {
        font-style: normal;
        display: inline-grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        font-size: 14px;
        font-weight: 900;
        color: #fff;
      }
      .fkpips i.g {
        background: #2bb673;
      }
      .fkpips i.g30 {
        background: #f2559a;
      }
      .fkpips i.g50 {
        background: #e39a12;
      }
      .fkpips i.x {
        background: #d9534b;
      }
      .fkpad svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .fkkicks {
        display: flex;
        gap: 8px;
        width: 100%;
      }
      .fkkicks button {
        flex: 1;
        border: 0;
        border-radius: 14px;
        padding: 14px 4px;
        font: inherit;
        font-weight: 900;
        font-size: 17px;
        background: rgba(127, 127, 127, 0.15);
        color: inherit;
      }
      .fkkicks button.on {
        background: #2bb673;
        color: #fff;
      }
      .fkwait {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        text-align: center;
        padding-top: 8px;
      }
      .fkwait b {
        font-size: 24px;
      }
      .fkwait span {
        font-size: 16px;
        font-weight: 700;
        opacity: 0.85;
      }
    `);

  // Flick Kick: the phone's pitch
  /* phone: swipe up from the ball, like the phone game */
  const PH = { sw: null, sent: 0 };
  function minutes(p) {
    const m = Math.max(1, Math.round((p.P.length * p.n * 9) / 60));
    return m === 1 ? '1 minute' : m + ' minutes';
  }
  /* the pad shows the same pitch as the big screen, with this kick's ball spot and targets */
  function drawPad(pad, p) {
    const cv = pad.querySelector('canvas'),
      w = pad.clientWidth,
      h = pad.clientHeight;
    if (!cv || !w || !h) return;
    const k = (w * Math.min(2, window.devicePixelRatio || 1)) / 100,
      /* one phone: the goal is already on the screen above, so the pad is only the grass and the ball */
      near = document.documentElement.classList.contains('focus'),
      PHH = near ? 150 : (100 * h) / w,
      top = near ? 124.5 - ((100 * h) / w) * 0.56 : 0;
    cv.width = Math.round(100 * k);
    cv.height = Math.round((100 * h * k) / w);
    const c = cv.getContext('2d');
    c.setTransform(k, 0, 0, k, 0, -top * k);
    const G = fkStatic(c, PHH, arcRng(7)),
      S = { H: PHH, rnd: arcRng(seedOf(p.gid, p.kid || 1)), kick: p.level || 0 };
    FKGAME.setup(S);
    if (!p.kicker) {
      S.bx = 50;
      S.tg = { x: 50, y: 0.45 };
    }
    target(c, G.gL + 11, G.gT + 9, 8.5, '#F2559A', '#FFFFFF', '30');
    target(c, G.gR - 11, G.gT + 9, 8.5, '#F2559A', '#FFFFFF', '30');
    if (S.tg) target(c, S.tg.x, G.gB - S.tg.y * (G.gB - G.gT), 8, '#FFD60A', '#E63946', '50');
    c.fillStyle = 'rgba(60, 40, 20, 0.28)';
    c.beginPath();
    c.ellipse(S.bx, G.bY + 9.5, 9.5, 2.8, 0, 0, 7);
    c.fill();
    const ball = pad.querySelector('.ball'),
      bc = ball.getContext('2d'),
      bs = Math.round(24 * k);
    ball.width = ball.height = bs;
    bc.setTransform(k, 0, 0, k, bs / 2, bs / 2);
    fkBall(bc, 0, 0, 10.5, 0);
    ball.style.cssText = `width:24%;left:${S.bx}%;top:${((G.bY - top) * w) / h}%`;
    const arrow = pad.querySelector('.fkarrow');
    arrow.style.left = S.bx + '%';
    arrow.style.bottom = `${100 - ((G.bY - top - 14) * w) / h}%`;
  }
  function target(c, x, y, R0, a, b, label) {
    for (let i = 3; i >= 1; i--) {
      c.fillStyle = i % 2 ? a : b;
      c.beginPath();
      c.arc(x, y, (R0 * i) / 3, 0, 7);
      c.fill();
    }
    c.strokeStyle = '#fff';
    c.lineWidth = 0.7;
    c.beginPath();
    c.arc(x, y, R0, 0, 7);
    c.stroke();
    c.font = `900 ${R0 * 0.62}px "Lavi Display", ui-rounded, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 1.2;
    c.strokeStyle = '#1E2233';
    c.strokeText(label, x, y + 0.3);
    c.fillStyle = '#fff';
    c.fillText(label, x, y + 0.3);
  }
  /* the crowd picture may still be loading the first time */
  function redrawLater(pad, p) {
    for (const ms of [900, 2600]) setTimeout(() => pad.isConnected && !pad.matches('.wait') && drawPad(pad, p), ms);
  }
  /* the ball leaves the phone the way it was swiped, the big screen shows the rest */
  function flyBall(pad, w) {
    const a = w[0],
      b = w[w.length - 1],
      ball = pad.querySelector('.ball'),
      h = pad.clientHeight,
      up = h * 0.62,
      side = ((b.px - a.px) / Math.max(12, a.py - b.py)) * up;
    ball.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1.12, 0.86)' },
        { transform: 'translate(-50%, -50%) scale(1)', offset: 0.12 },
        {
          transform: `translate(calc(-50% + ${side}px), calc(-50% - ${up}px)) scale(0.3) rotate(540deg)`,
          opacity: 1,
          offset: 0.9,
        },
        {
          transform: `translate(calc(-50% + ${side}px), calc(-50% - ${up}px)) scale(0.26) rotate(560deg)`,
          opacity: 0,
        },
      ],
      { duration: 620, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' },
    );
  }
  function padHTML(S0, me, demo) {
    return `<div class="fkpad ${demo || ''}" style="--pc:${colOf(S0, me)}"><canvas class="pitch"></canvas><div class="fkarrow"></div><canvas class="ball"></canvas>${demo ? '' : '<div class="hint">Swipe up from the ball</div>'}<svg><polyline points="" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/></svg></div>`;
  }
  function wirePad(pad) {
    const pt = e => {
      const r = pad.getBoundingClientRect(),
        k = 100 / r.width;
      return {
        x: (e.clientX - r.left) * k,
        y: (e.clientY - r.top) * k,
        t: performance.now(),
        px: e.clientX - r.left,
        py: e.clientY - r.top,
      };
    };
    const line = () => {
      const pl = pad.querySelector('polyline');
      if (pl) pl.setAttribute('points', PH.sw ? PH.sw.map(q => q.px.toFixed(0) + ',' + q.py.toFixed(0)).join(' ') : '');
    };
    const fire = () => {
      const w = PH.sw;
      PH.sw = null;
      line();
      if (!w || w.length < 2 || w[0].y - w[w.length - 1].y < 6) return;
      const S0 = L.state,
        p = S0 && S0.pub;
      if (!p || p.phase !== 'aim' || p.kicker !== L.seat || PH.sent === p.kid) return;
      PH.sent = p.kid;
      {
        let hi = -1e9,
          i = w.length - 1;
        for (const q of w) if (q.y > hi) hi = q.y;
        while (i > 0 && w[i].y < hi - 1.2) i--;
        if (i < w.length - 1) {
          w.splice(0, i);
          if (w[1].t - w[0].t > 50) w[0].t = w[1].t - 16;
        }
      }
      // a finger resting on the ball does not slow the kick
      const t0 = w[0].t,
        step = Math.max(1, Math.ceil(w.length / 40)),
        out = w
          .filter((q, i) => i % step === 0 || i === w.length - 1)
          .slice(-40)
          .map(q => ({ x: +q.x.toFixed(2), y: +q.y.toFixed(2), t: Math.round(q.t - t0) }));
      L.g('kick', { w: out });
      navigator.vibrate && navigator.vibrate(14);
      pad.classList.add('wait');
      flyBall(pad, w);
      const h = pad.querySelector('.hint');
      if (h) h.textContent = 'Watch the TV!';
    };
    pad.addEventListener('pointerdown', e => {
      e.preventDefault();
      const p = L.state && L.state.pub;
      if (!p || p.phase !== 'aim' || p.kicker !== L.seat || PH.sent === p.kid) return;
      L.holdPointer(pad, e.pointerId);
      PH.id = e.pointerId;
      PH.sw = [pt(e)];
      line();
    });
    pad.addEventListener('pointermove', e => {
      if (!PH.sw) return;
      const q = pt(e);
      PH.sw.push(q);
      line();
      if (PH.sw[0].y - q.y >= 34 && PH.sw.length >= 3) fire();
    }); // a long swipe kicks right away, like the phone game
    pad.addEventListener('pointerup', e => {
      if (e.pointerId === PH.id) fire();
    });
    pad.addEventListener('pointercancel', () => {
      PH.sw = null;
      line();
    });
  }

  // Flick Kick: the game itself
  L.game('tvflick', {
    title: 'Flick Kick',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      const run = () => {
        const S2 = L.state;
        if (!S2 || S2.key !== 'tvflick' || !el.isConnected) {
          el.__raf = 0;
          return;
        }
        el.__rt = performance.now();
        if (S2.pub) frame(el, S2);
        el.__raf = requestAnimationFrame(run);
      };
      if (el.__raf && performance.now() - el.__rt < 700) return;
      cancelAnimationFrame(el.__raf);
      run();
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat;
      if (p.over)
        return paint(
          el,
          `<div class="fkwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      if (!p.P.includes(me))
        return paint(el, `<div class="fkwait"><b>Watch the TV</b><span>Flick Kick is on</span></div>`);
      if (p.phase === 'setup') {
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="fkwait">${L.fig(me, 'happy')}<b>Flick Kick</b><span>${nm(S, p.P[0])} starts the game. When it is your turn, swipe up from the ball to shoot.</span></div>`,
          );
        paint(
          el,
          `<h1 class="h">Flick Kick</h1><p class="hs">A penalty shootout on the TV. Take turns swiping up to shoot past the keeper.</p><div style="font-weight:900;font-size:14px;opacity:.7;margin:8px 0 6px">How many kicks?</div><div class="fkkicks">${p.kicks.map(n => `<button class="${p.n === n ? 'on' : ''}" data-a="fk-n" data-v="${n}">${n} kicks</button>`).join('')}</div><p class="hs">About ${minutes(p)}.</p>${document.documentElement.classList.contains('focus') ? '' : padHTML(S, me, 'demo')}<button class="btn pink" data-a="fk-go" style="margin-top:12px">Start</button>`,
        );
        const demo = el.querySelector('.fkpad.demo');
        if (demo && !demo.dataset.drawn) {
          demo.dataset.drawn = 1;
          drawPad(demo, p);
          redrawLater(demo, p);
        }
        return;
      }
      const mine = p.kicker === me,
        hist = p.hist[me] || [],
        round = p.sd ? 'Sudden death' : `Round ${p.round} of ${p.n}`;
      if (mine && (p.phase === 'aim' || p.phase === 'shot')) {
        const head = `<div class="fkt">Your kick! · ${p.scores[me]} ${p.scores[me] === 1 ? 'point' : 'points'}</div><div class="sub">${round} · ${p.phase === 'aim' ? 'swipe faster to go higher' : 'Watch the TV!'}</div>`;
        if (el.querySelector('.fkpad') && el.__kid === p.kid) {
          paint(el.querySelector('.fkhd2'), head);
          return;
        }
        el.__kid = p.kid;
        PH.sw = null;
        paint(
          el,
          `<div class="fkp" style="--pc:${colOf(S, me)}"><div class="fkhd2">${head}</div>${padHTML(S, me)}</div>`,
        );
        el.querySelector('.fkhd2').__hk = head;
        const pad = el.querySelector('.fkpad');
        if (PH.sent === p.kid || p.phase !== 'aim') {
          pad.classList.add('wait');
          pad.querySelector('.hint').textContent = 'Watch the TV!';
        }
        drawPad(pad, p);
        redrawLater(pad, p);
        wirePad(pad);
        return;
      }
      el.__kid = null;
      const last = p.last && p.last.s === me && p.phase === 'after' ? p.last : null;
      const title = last
        ? last.pts
          ? last.pts >= 30
            ? last.txt + ' +' + last.pts
            : 'Goal! +' + last.pts
          : /SAVED/.test(last.txt)
            ? 'Saved!'
            : last.txt === 'CROSSBAR!'
              ? 'Off the bar!'
              : 'Missed'
        : p.kicker
          ? `${nm(S, p.kicker)} is kicking`
          : 'Watch the TV';
      const myIdx = p.kickers.indexOf(me),
        upIn = p.kicker && myIdx > p.kickers.indexOf(p.kicker) ? myIdx - p.kickers.indexOf(p.kicker) : 0;
      return paint(
        el,
        `<div class="fkwait">${L.fig(last ? me : p.kicker || me, last ? (last.pts ? 'cheer' : 'pout') : 'happy')}<b>${title}</b><span>You have ${p.scores[me]} points · ${round}${upIn === 1 ? ' · you are next!' : ''}</span><span class="fkpips">${hist.map(v => pip(v)).join('')}</span></div>`,
      );
    },
    act(a, b, S) {
      const d = b && b.dataset ? b.dataset : b || {};
      if (a === 'fk-n') L.g('n', { n: +d.v });
      if (a === 'fk-go') L.g('go');
    },
  });
})();
(() => {
  // Flick Kick: the 3D goalie
  /*
   * real keeper technique: set stance (feet wider than hips, knees bent forward, weight forward, gloves
   * out in front at waist, feet flat ON the grass), side shuffle without crossing feet, dive = body
   * stretched sideways with BOTH arms extended together past the head to the ball (head between the
   * arms, eyes on the ball, bottom leg straight, top knee driving), high ball = jump off one leg with
   * the other knee up and both hands up behind the ball; the 3D feet are pinned to the 2D feet (no
   * floating).: the Flick Kick keeper is a real goalie made on our 3D character body (gn3d): orange #1
   * keeper shirt, dark track pants, black boots, big yellow keeper gloves, short hair. Same moves as
   * before (shuffle, set, dive, stand catch, hold, cheer, slump), posed every frame from the 2D keeper
   * rig: each limb bone points where the 2D limb points, waist/neck bend the same, the figure turns
   * with P.rot. When reaching for the ball (dive or catch) the figure is placed so the GLOVES land on
   * the ball spot (a high catch lifts the feet = a jump); standing, the feet stay on the grass. Old
   * keeper shows until 3D is ready.
   */
  if (window.FlickKick3d) return;
  const FlickKick3d = (window.FlickKick3d = { on: !/[?&]no3d\b/.test(location.search), w: 0 });
  const GOALIE = {
    c3: {
      top: 'tshirt',
      topHex: '#FF7A00',
      pattern: 'plain',
      bottom: 'jeans',
      pants: '#1E2233',
      shoes: 'sneakers',
      shoecol: 'black',
      legs: 'bare',
      hairstyle: 'elvsmaxwellhair',
      hair: 'chestnut',
      skin: 'light_tan',
      eye: 'brown',
      eyes: 'round',
      nose: 'button',
      mouth: 'smile',
      brows: 'default',
      lashes: false,
      blush: 0.3,
    },
  };
  FlickKick3d.GOALIE = GOALIE;
  /* the keeper is the next player's own character in keeper kit (a computer player made like ours when you play alone) */
  const FKK_HB = [0, 2, 4, 5, 6];
  function fkBot(base, key) {
    let h = 2166136261;
    for (const ch of String(key)) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const r = n => {
      h ^= h << 13;
      h >>>= 0;
      h ^= h >>> 17;
      h ^= h << 5;
      h >>>= 0;
      return h % n;
    };
    return Object.assign({}, base, {
      skin: r(10),
      hb: FKK_HB[r(5)],
      hf: r(12),
      hc: r(11),
      eye: r(8),
      ec: r(5),
      nose: r(6),
      mouth: r(8),
      brow: r(6),
      lash: r(2),
      freck: 0,
      c3: null,
      wear: [],
    });
  }
  function fkKeeperSeat() {
    try {
      const st = window.L && L.state,
        P = (st && st.pub && st.pub.P) || [],
        k = FlickKick3d.W && FlickKick3d.W.s;
      if (!k || P.length < 2) return null;
      const i = P.indexOf(k);
      return P[(i + 1) % P.length];
    } catch (_) {
      return null;
    }
  }
  function fkKeeper() {
    const ks = fkKeeperSeat();
    let ch = null;
    try {
      if (ks) ch = CH.get(ks);
      else {
        const k = (FlickKick3d.W && FlickKick3d.W.s) || 'p1';
        ch = fkBot(CH.get(k) || {}, 'fkkeep' + ((window.L && L.state && L.state.pub && L.state.pub.k) || 1));
      }
    } catch (error) {
      report(error);
    }
    if (!ch) return { key: 'old', ch: GOALIE };
    const L0 = G.look(ch),
      c3 = Object.assign({}, L0, {
        top: 'tshirt',
        topHex: '#FF7A00',
        pattern: 'plain',
        bottom: 'jeans',
        pants: '#1E2233',
        shoes: 'sneakers',
        shoecol: 'black',
        legs: 'bare',
        wear: (L0.wear || []).filter(w => w && /^w-(frk|gems|stars)/.test(w.id || '')),
      });
    return { key: (ks || 'bot') + '|' + JSON.stringify(c3), ch: { c3 } };
  }

  // Flick Kick: gloves, shirt numbers and materials
  const FKC = new Map();
  let G = null,
    T = null,
    R = null,
    sc = null,
    cam = null,
    cur = null,
    loading = false,
    N = 512;
  function load() {
    if (!window.GamePlayers3d) {
      if (!document.querySelector('script[data-fk3]')) {
        const sc = document.createElement('script');
        sc.src = './gn3dgames.js';
        sc.dataset.fk3 = 1;
        sc.onload = () => load();
        document.head.appendChild(sc);
      }
      return;
    }
    if (G || loading) return;
    loading = true;
    Promise.resolve(GamePlayers3d.load && GamePlayers3d.load())
      .then(g => {
        g = g || GamePlayers3d.G;
        if (!g) return;
        G = g;
        T = g.T;
      })
      .catch(() => {});
  }
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55 }, o || {}));
  /* keeper glove: padded palm + finger block + thumb + wrist strap, on the hand bone, pointing along hand -> middle finger */
  function glove(p, sd) {
    const B = p.bones,
      h = B['hand' + sd],
      f = B['middle1' + sd] || B['palm' + sd];
    if (!h || !f) return;
    p.root.updateMatrixWorld(true);
    const hw = h.getWorldPosition(new T.Vector3()),
      fw = f.getWorldPosition(new T.Vector3()),
      len = Math.max(0.02, hw.distanceTo(fw)) * 1.9;
    const g = new T.Group(),
      yel = std('#FFD60A', { roughness: 0.45 }),
      dk = std('#1F8A4C', { roughness: 0.5 }),
      wh = std('#FFFFFF', { roughness: 0.5 });
    const ell = (rx, ry, rz, m, y) => {
      const s = new T.Mesh(new T.SphereGeometry(1, 28, 20), m);
      s.scale.set(rx, ry, rz);
      s.position.y = y;
      g.add(s);
      return s;
    };
    ell(len * 0.62, len * 0.62, len * 0.34, yel, len * 0.45); // palm pad
    ell(len * 0.58, len * 0.5, len * 0.3, yel, len * 1.0); // fingers block
    const th = ell(len * 0.2, len * 0.38, len * 0.2, yel, len * 0.5);
    th.position.x = (sd === 'L' ? 1 : -1) * len * 0.55;
    th.rotation.z = (sd === 'L' ? -1 : 1) * 0.5;
    const cf = new T.Mesh(new T.CylinderGeometry(len * 0.5, len * 0.52, len * 0.38, 24), dk);
    cf.position.y = len * 0.02;
    g.add(cf); // cuff
    const st = new T.Mesh(new T.CylinderGeometry(len * 0.53, len * 0.53, len * 0.08, 24), wh);
    st.position.y = len * 0.14;
    g.add(st);
    // into the hand bone's space, y along hand -> finger
    const inv = new T.Matrix4().copy(h.matrixWorld).invert(),
      lf = fw.clone().applyMatrix4(inv).normalize(),
      sw = new T.Vector3();
    h.getWorldScale(sw);
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), lf);
    g.scale.setScalar(1 / sw.x);
    h.add(g);
    for (const m of p.meshes ? Object.values(p.meshes) : []) {
      const n = (m.name || '').toLowerCase();
      if (/hand|finger/.test(n) && !/hood/.test(n)) m.userData.fkHide = 1;
    }
  }
  /* "1" on the chest: a small decal riding the chest bone */
  function number(p) {
    const ch = p.bones.chest;
    if (!ch) return;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const x = cv.getContext('2d');
    x.font = '900 104px system-ui,sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineWidth = 14;
    x.strokeStyle = '#1E2233';
    x.strokeText('1', 64, 70);
    x.fillStyle = '#fff';
    x.fillText('1', 64, 70);
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    p.root.updateMatrixWorld(true);
    const box = new T.Box3();
    for (const m of Object.values(p.meshes || {}))
      if (/top|tshirt|shirt|torso|body/i.test(m.name || '')) box.expandByObject(m);
    const cw = ch.getWorldPosition(new T.Vector3()),
      H = G.height || 1.6,
      front = isFinite(box.max.z) ? box.max.z : cw.z + H * 0.1;
    const pl = new T.Mesh(
      new T.PlaneGeometry(H * 0.09, H * 0.09),
      new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: true }),
    );
    const inv = new T.Matrix4().copy(ch.matrixWorld).invert(),
      pos = new T.Vector3(cw.x, cw.y - H * 0.03, front + 0.004).applyMatrix4(inv);
    pl.position.copy(pos);
    const sw = new T.Vector3();
    ch.getWorldScale(sw);
    pl.scale.setScalar(1 / sw.x);
    const wq = ch.getWorldQuaternion(new T.Quaternion()).invert();
    pl.quaternion.copy(wq);
    ch.add(pl);
    FlickKick3d.numZ = front;
  }

  // Flick Kick: builds the goalie
  /*
   * a figure that is still being made ready: the flat one stays up the first time, later the place stays empty for a moment.
   * One figure is built per picture.
   */
  const drawnOnce = {};
  let builtAt = 0,
    made = null;
  function renderer() {
    R = new T.WebGLRenderer({ antialias: true, alpha: true });
    R.__wmAny = 1; // this picture is never on the page itself, prepare it bit by bit all the same
    R.setSize(N, N, false);
    R.outputColorSpace = T.SRGBColorSpace;
  }
  function readySoon(scene, who) {
    if (scene.__warm && !scene.__warm.shown) return true;
    drawnOnce[who] = true;
    return false;
  }
  function build(kp) {
    kp = kp || fkKeeper();
    if (FKC.has(kp.key)) {
      const o = FKC.get(kp.key);
      sc = o.sc;
      cur = o.cur;
      return;
    }
    if (!R) renderer();
    sc = Object.assign(new T.Scene(), { __aw: 1 });
    G.lights(sc);
    const p = made && made.key === kp.key ? made.p : G.make(kp.ch);
    made = null;
    G.people.delete(p);
    sc.add(p.root);
    if (p.shadow) p.shadow.visible = false;
    p.play('idle');
    p.mixer.update(0.4);
    p.mixer.stopAllAction && 0;
    p.root.rotation.y = 0;
    p.root.updateMatrixWorld(true);
    const B = p.bones,
      base = {},
      bpos = {};
    for (const k in B)
      if (B[k].isBone) {
        base[k] = B[k].quaternion.clone();
        bpos[k] = B[k].position.clone();
      }
    try {
      glove(p, 'L');
      glove(p, 'R');
    } catch (e) {
      console.warn('fk3 glove', e);
    }
    try {
      number(p);
    } catch (e) {
      console.warn('fk3 number', e);
    }
    const wp = n => B[n].getWorldPosition(new T.Vector3());
    const hip = wp('thighL').add(wp('thighR')).multiplyScalar(0.5),
      leg = wp('thighL').distanceTo(wp('shinL')) + wp('shinL').distanceTo(wp('footL')) + 0.04;
    const left = wp('upper_armL').x < wp('upper_armR').x ? 'L' : 'R',
      right = left === 'L' ? 'R' : 'L';
    const H = G.height || 1.6,
      RW = H * 1.05;
    cam = new T.OrthographicCamera(-RW, RW, RW, -RW, 0.05, 20);
    cam.position.set(hip.x, hip.y, 6);
    cam.lookAt(hip.x, hip.y, 0);
    const fq = {};
    for (const sd of ['L', 'R']) fq[sd] = B['foot' + sd].getWorldQuaternion(new T.Quaternion());
    const sole = Math.min(wp('footL').y, wp('footR').y) - box0(p).min.y;
    cur = { p, base, bpos, hip, leg, RW, left, right, fq, sole, key: kp.key };
    FKC.set(kp.key, { sc, cur });
  }

  // Flick Kick: feet and stretching
  const LOWY = new Map();
  function lowBox(b, root) {
    /* only the pieces that reach down to the feet (only min.y is used) */
    const L = [];
    let lo = Infinity,
      hi = -Infinity;
    root.updateWorldMatrix(false, true);
    root.traverse(o => {
      const g = o.geometry;
      if (!g || !g.attributes || !g.attributes.position || o.userData.src) return; // an outline is its own shape once more
      if (!g.boundingBox) g.computeBoundingBox();
      const q = o.isSkinnedMesh ? g.boundingBox.clone().applyMatrix4(o.bindMatrix) : null;
      L.push([o, q]);
      if (q) {
        lo = Math.min(lo, q.min.y);
        hi = Math.max(hi, q.max.y);
      }
    });
    const lim = lo + (hi - lo) * 0.2;
    for (const [o, q] of L)
      if (!q || q.min.y <= lim) {
        if (o.isSkinnedMesh) {
          /* only the points near the feet count */
          const ps = o.geometry.attributes.position,
            m = o.bindMatrix.elements,
            v = new T.Vector3();
          for (let i = 0; i < ps.count; i++) {
            v.fromBufferAttribute(ps, i);
            if (m[1] * v.x + m[5] * v.y + m[9] * v.z + m[13] > lim) continue;
            b.expandByPoint(o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld));
          }
        } else b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
      }
    if (!isFinite(b.min.y)) b.setFromObject(root);
    return b;
  }
  function box0(p) {
    const b = new T.Box3();
    for (const m of Object.values(p.meshes || {}))
      if (m.visible !== false && /shoe|sneaker|boot|foot/i.test(m.name || '')) {
        const P = m.geometry && m.geometry.attributes.position;
        if (!P || !m.isMesh || P.count < 900) b.expandByObject(m);
        else {
          const v = new T.Vector3();
          m.updateWorldMatrix(true, false);
          for (let i = 0; i < P.count; i += 3) b.expandByPoint(m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld));
        }
      }
    if (!isFinite(b.min.y)) {
      const f = p.bones.footL,
        k = f ? f.getWorldPosition(new T.Vector3()).y.toFixed(4) : '';
      if (k && LOWY.has(k)) {
        b.min.set(0, LOWY.get(k), 0);
        b.max.copy(b.min);
      } else {
        lowBox(b, p.root);
        if (k) LOWY.set(k, b.min.y);
      }
    }
    return b;
  }
  function flatFoot(sd) {
    const f = cur.p.bones['foot' + sd];
    if (!f) return;
    const pw = f.parent.getWorldQuaternion(new T.Quaternion());
    f.quaternion.copy(pw.invert().multiply(cur.fq[sd].clone()));
    f.updateMatrixWorld(true);
  }
  function stretch(sd, s) {
    const B = cur.p.bones,
      fa = B['forearm' + sd],
      h = B['hand' + sd];
    if (!fa || !h) return;
    fa.position.copy(cur.bpos['forearm' + sd]).multiplyScalar(s);
    h.position.copy(cur.bpos['hand' + sd]).multiplyScalar(s);
  }
  function aim(b, c, d) {
    const B = cur.p.bones,
      b0 = B[b],
      c0 = B[c];
    if (!b0 || !c0) return;
    b0.updateMatrixWorld(true);
    const pb = b0.getWorldPosition(new T.Vector3()),
      pc = c0.getWorldPosition(new T.Vector3()),
      now = pc.sub(pb).normalize();
    const qw = new T.Quaternion().setFromUnitVectors(now, d.clone().normalize()),
      bw = b0.getWorldQuaternion(new T.Quaternion()),
      pw = b0.parent.getWorldQuaternion(new T.Quaternion());
    b0.quaternion.copy(pw.invert().multiply(qw.multiply(bw)));
    b0.updateMatrixWorld(true);
  }
  function twist(b, ang) {
    const b0 = cur.p.bones[b];
    if (!b0 || !ang) return;
    const bw = b0.getWorldQuaternion(new T.Quaternion()),
      pw = b0.parent.getWorldQuaternion(new T.Quaternion()),
      qz = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -ang);
    b0.quaternion.copy(pw.invert().multiply(qz.multiply(bw)));
    b0.updateMatrixWorld(true);
  }

  // Flick Kick: how the goalie stands, jumps and dives
  const AZ = (FlickKick3d.AZ = 0.45);
  const dir = (a, z) => new T.Vector3(Math.sin(a), -Math.cos(a), z || 0);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  /* which move this frame is, from the 2D keeper's state */
  function mode(P, mood) {
    if (FW.on) return 'walk';
    if (Math.abs(P.rot || 0) > 0.3)
      return mood === 'happy' || mood === 'sad' ? (Math.abs(P.rot) > 0.9 ? 'land' : 'react') : 'dive';
    if (mood === 'happy') return 'hold';
    if (mood === 'strain') return Math.abs(P.aL[0]) > 2.0 ? 'high' : 'catch';
    if (mood === 'focus' || mood === 'normal') return 'stance';
    return 'react';
  }
  function pose(P, mood) {
    const B = cur.p.bones;
    for (const k in cur.base) {
      B[k].quaternion.copy(cur.base[k]);
      B[k].position.copy(cur.bpos[k]);
    }
    cur.p.root.updateMatrixWorld(true);
    const Ls = cur.left,
      Rs = cur.right,
      M = mode(P, mood);
    cur.mode = M;
    const lean = M === 'stance' ? 0.22 : M === 'catch' ? 0.12 : 0;
    if (lean) {
      const sp = B.spine;
      if (sp) {
        sp.rotateX(lean);
        sp.updateMatrixWorld(true);
      }
    }
    twist('spine', (P.w || 0) * 0.6);
    twist('chest', (P.w || 0) * 0.4);
    twist('neck', P.n || 0);
    const leg = (sd, a, zk, zs) => {
      aim('thigh' + sd, 'shin' + sd, dir(a[0], zk));
      aim('shin' + sd, 'foot' + sd, dir(a[1], zs));
    };
    if (M === 'walk') {
      /* walking / jogging (free moves between shots): legs step from the gait phase, arms swing low; stands in the set
         position when he stops. FW.vz = forward speed, FW.vx = sideways */
      const ph = FW.ph,
        mv = FW.mv,
        jog = FW.jog ? 1 : 0,
        sw = Math.sin(ph),
        cw = Math.cos(ph),
        fw = Math.sign(FW.vz || 1),
        side = Math.min(1, (Math.abs(FW.vx) / (Math.abs(FW.vx) + Math.abs(FW.vz * 11) + 0.001)) * 1.5);
      for (const [sd, sg, ps] of [
        [Ls, -1, 1],
        [Rs, 1, -1],
      ]) {
        const st = sw * ps,
          lift = Math.max(0, cw * ps) * mv; // this leg swings forward when st > 0 and lifts on the way
        const zt = (st * (0.5 + 0.3 * jog) * fw * (1 - side) + 0.15) * mv + (1 - mv) * 0.45,
          xt = sg * (0.18 + 0.12 * side * Math.max(0, st));
        aim('thigh' + sd, 'shin' + sd, V(xt, -1 + lift * 0.45, zt + lift * 0.5));
        aim('shin' + sd, 'foot' + sd, V(sg * 0.08, -1 + lift * 0.3, -0.2 - lift * (0.7 + 0.5 * jog)));
        if (!lift) flatFoot(sd);
        const arm = mv * (1 - side); // arms swing opposite to the legs when walking straight
        aim(
          'upper_arm' + sd,
          'forearm' + sd,
          V(sg * (0.35 + 0.25 * (1 - mv)), -0.8 + 0.2 * (1 - mv), -st * 0.45 * arm + 0.45 * (1 - mv)),
        );
        aim(
          'forearm' + sd,
          'hand' + sd,
          V(sg * (0.3 + 0.25 * (1 - mv)), -0.5 + 0.5 * (1 - mv), 0.4 - st * 0.3 * arm + 0.45 * (1 - mv)),
        );
      }
      const sp = B.spine;
      if (sp) {
        sp.rotateX(0.08 + 0.1 * jog * mv);
        sp.updateMatrixWorld(true);
      }
    } else if (M === 'stance') {
      /* set position: gloves out in front at waist, palms to the ball; knees bent forward over the toes, feet flat */
      const set = Math.min(1, Math.max(0, (Math.abs(P.aL[0]) - 0.9) / 0.35)); // ready -> set (2D arm spread)
      for (const [sd, sg] of [
        [Ls, -1],
        [Rs, 1],
      ]) {
        aim('upper_arm' + sd, 'forearm' + sd, V(sg * 0.6, -0.65, 0.55 + 0.15 * set));
        aim('forearm' + sd, 'hand' + sd, V(sg * 0.55, 0.1 - 0.3 * (1 - set), 0.85));
      }
      /*
       * legs: shuffle lifts come from the 2D legs, the stance itself is a goalie's (knees forward,
       * feet a little wider than hips)
       */
      const lift = (a, s0) => Math.max(0, s0 * a[1] - 0.1) * 1.4; // 2D shuffle bends the shin
      for (const [sd, a, sg] of [
        [Ls, P.lL, -1],
        [Rs, P.lR, 1],
      ]) {
        const k = 0.4 + 0.4 * set,
          up = lift(a, sg === -1 ? 1 : -1);
        aim('thigh' + sd, 'shin' + sd, V(sg * (0.22 + 0.06 * set), -1 + up * 0.55, 0.3 + k + up));
        aim('shin' + sd, 'foot' + sd, V(sg * (0.16 + 0.04 * set), -1, -0.25 - k * 0.8 - up * 0.3));
        flatFoot(sd);
      }
    } else if (M === 'dive') {
      /* full-stretch dive: both arms past the head toward the ball, hands together (top hand behind the ball),
         head between the arms; bottom leg long, top knee drives up */
      const s = P.rot > 0 ? 1 : -1; // = diving to screen right; body up-axis points at the ball after the 2D rotation
      for (const [sd, sg] of [
        [Ls, -1],
        [Rs, 1],
      ]) {
        stretch(sd, 1.75);
        aim('upper_arm' + sd, 'forearm' + sd, V(sg * 0.45, 1, 0.15));
        aim('forearm' + sd, 'hand' + sd, V(sg * 0.22, 1, 0.12));
      }
      twist('neck', s * 0.3);
      const lo = s > 0 ? Rs : Ls,
        hi = s > 0 ? Ls : Rs,
        sh = s > 0 ? 1 : -1; // bottom leg = side nearest the ground after the tilt
      aim('thigh' + lo, 'shin' + lo, V(sh * 0.18, -1, 0.05));
      aim('shin' + lo, 'foot' + lo, V(sh * 0.15, -1, -0.05));
      aim('thigh' + hi, 'shin' + hi, V(-sh * 0.55, -0.55, 0.55));
      aim('shin' + hi, 'foot' + hi, V(-sh * 0.25, -1, -0.25));
    } else if (M === 'high' || M === 'catch') {
      /* stand catch / jump catch: hands to the ball together (W grip behind it); high ball = jump off one leg, other knee up */
      const a = (P.aL[0] + P.aR[0]) / 2,
        hi = M === 'high',
        st = hi ? 1.45 : 1.15;
      for (const [sd, sg] of [
        [Ls, -1],
        [Rs, 1],
      ]) {
        stretch(sd, st);
        const d = dir(a, hi ? 0.25 : 0.6);
        d.x += sg * 0.08;
        aim('upper_arm' + sd, 'forearm' + sd, d);
        const e = dir(a, hi ? 0.15 : 0.5);
        e.x += sg * 0.05;
        aim('forearm' + sd, 'hand' + sd, e);
      }
      if (hi) {
        leg(Ls, [-0.12, 0.02], 0.05, -0.05);
        aim('thigh' + Rs, 'shin' + Rs, V(0.15, -0.35, 0.9));
        aim('shin' + Rs, 'foot' + Rs, V(0.05, -1, 0.05));
        flatFoot(Ls);
      } else {
        for (const [sd, sg] of [
          [Ls, -1],
          [Rs, 1],
        ]) {
          aim('thigh' + sd, 'shin' + sd, V(sg * 0.3, -1, 0.4));
          aim('shin' + sd, 'foot' + sd, V(sg * 0.08, -1, -0.35));
          flatFoot(sd);
        }
      }
    } else if (M === 'land') {
      /* on the grass after the dive: bottom arm stays stretched along the grass, top arm punches the sky (save) or
         drops (goal); legs from the 2D pose */
      const r = P.rot,
        top = r > 0 ? Ls : Rs,
        bot = r > 0 ? Rs : Ls,
        sky = V(-Math.sin(r), Math.cos(r), 0.15),
        sb = r > 0 ? 1 : -1;
      stretch(bot, 1.3);
      aim('upper_arm' + bot, 'forearm' + bot, V(sb * 0.25, 1, 0.2));
      aim('forearm' + bot, 'hand' + bot, V(sb * 0.15, 1, 0.2));
      if (mood === 'happy') {
        const pump = Math.min(1, Math.abs(P.aL[0] - 2.2) + Math.abs(P.aR[0] + 2.2));
        const d = V(0, 1, 0.2).lerp(sky, 0.4 + 0.6 * pump);
        aim('upper_arm' + top, 'forearm' + top, d);
        aim('forearm' + top, 'hand' + top, d.clone().add(V(0, 0.3, 0)));
      } else {
        aim('upper_arm' + top, 'forearm' + top, V(-sb * 0.1, 0.4, 0.9));
        aim('forearm' + top, 'hand' + top, V(-sb * 0.2, -0.3, 1));
      }
      twist('neck', sb * 0.25);
      leg(Ls, P.lL, 0.15, -0.1);
      leg(Rs, P.lR, 0.15, -0.1);
    } else if (M === 'hold') {
      /* stand save: ball held up in both gloves, then brought in */
      for (const [sd, a] of [
        [Ls, P.aL],
        [Rs, P.aR],
      ]) {
        stretch(sd, 1.35);
        aim('upper_arm' + sd, 'forearm' + sd, dir(a[0], 0.35));
        aim('forearm' + sd, 'hand' + sd, dir(a[1], 0.3));
      }
      leg(Ls, P.lL, 0.15, -0.1);
      leg(Rs, P.lR, 0.15, -0.1);
      flatFoot(Ls);
      flatFoot(Rs);
    } else {
      /* cheer / phew / slump / landed on the grass: follow the 2D pose (feet flat when upright) */
      aim('upper_arm' + Ls, 'forearm' + Ls, dir(P.aL[0], AZ));
      aim('forearm' + Ls, 'hand' + Ls, dir(P.aL[1], AZ));
      aim('upper_arm' + Rs, 'forearm' + Rs, dir(P.aR[0], AZ));
      aim('forearm' + Rs, 'hand' + Rs, dir(P.aR[1], AZ));
      leg(Ls, P.lL, 0.15, -0.1);
      leg(Rs, P.lR, 0.15, -0.1);
      if (Math.abs(P.rot || 0) < 0.5) {
        flatFoot(Ls);
        flatFoot(Rs);
      }
    }
    try {
      cur.p.applyFix && cur.p.applyFix();
    } catch (error) {
      report(error);
    }
    cur.p.root.updateMatrixWorld(true);
  }

  // Flick Kick: the hands reach for the ball
  /* draw at the 2D keeper's hip; returns false to let the old keeper draw */
  function armsTo(tgt) {
    for (const [sd, sg] of [
      [cur.left, -1],
      [cur.right, 1],
    ]) {
      const B = cur.p.bones;
      stretch(sd, 1);
      cur.p.root.updateMatrixWorld(true);
      const sh = B['upper_arm' + sd].getWorldPosition(new T.Vector3()),
        hd = B['hand' + sd].getWorldPosition(new T.Vector3()),
        fa = B['forearm' + sd].getWorldPosition(new T.Vector3());
      const L = sh.distanceTo(fa) + fa.distanceTo(hd) + 0.03,
        t = tgt.clone().add(new T.Vector3(sg * 0.045, 0, 0)),
        dv = t.clone().sub(sh),
        st = Math.min(1.5, Math.max(1, dv.length() / L));
      stretch(sd, st);
      const d = dv.normalize();
      aim('upper_arm' + sd, 'forearm' + sd, d.clone().add(new T.Vector3(sg * 0.12, -0.08, 0.1)));
      aim('forearm' + sd, 'hand' + sd, d);
    }
    cur.p.root.updateMatrixWorld(true);
  }
  const W3 = n => cur.p.bones[n].getWorldPosition(new T.Vector3());
  /*
   * J = kRig(P) from the game (2D joints in the body frame, hip at 0,0). The 3D figure is placed so
   * its soles sit on the
   *     2D boots (standing, shuffling, landing: never floating) or, when reaching, so its gloves sit
   *     on the 2D gloves (= the ball).
   */
  /*
   * free moves between shots: while the kicker lines up he walks out a step or two and back onto his
   * line (the rules want him ON the line at the kick); after a parry he gets up and jogs after the
   * loose ball; after a goal he walks back into the net for it; at the next kick he walks back to the
   * middle instead of jumping there. z = metres in front of the line (negative = in the net).
   */
  const FW = (FlickKick3d.FW = {
    on: false,
    x: null,
    z: 0,
    vx: 0,
    vz: 0,
    ph: 0,
    mv: 0,
    jog: false,
    kid: null,
    t0: 0,
    rise: 0,
    rot: 0,
  });

  // Flick Kick: a player moves the goalie
  const DPM = 0.0605; // pitch depth fraction per metre (the penalty spot, 11 m, is at.665 of the drawn pitch)
  FlickKick3d.zy = (z, H) => {
    const gB = H * 0.5,
      sp = H * 1.05 - gB,
      d = z * DPM;
    return d >= 0 ? gB + sp * Math.pow(d, 1.25) : gB - sp * 0.55 * Math.pow(-d, 1.25);
  };
  FlickKick3d.zs = z => 1 + 1.6 * z * DPM;
  function freeCtl(hx, P, mood, now, H) {
    const W = FlickKick3d.W,
      dt = Math.min(0.05, (now - (FW.tl || now)) / 1000);
    FW.tl = now;
    if (FW.x == null) FW.x = hx;
    if (W && W.kid !== FW.kid) {
      FW.kid = W.kid;
      FW.t0 = now;
    }
    const kt = W && W.kt ? (now - W.kt) / 1000 : -1;
    /* the result comes from the game's own flash (S.flash = {txt, pts, t}); it lands ~3.5 s after the kick, so the
       chase / net fetch runs on into the next player's aim time, and the step-out starts after it */
    const fl = FlickKick3d.S && FlickKick3d.S.flash;
    if (fl && fl.t !== FW.ft) {
      FW.ft = fl.t;
      const sv = /SAVED/.test(fl.txt || ''),
        bx = FlickKick3d.S.ball && FlickKick3d.S.ball.tx != null ? FlickKick3d.S.ball.tx : FW.ballX;
      FW.post =
        sv && FW.lastRot
          ? { k: 'chase', x: Math.max(12, Math.min(88, FW.x + Math.sign(FW.lastRot) * 14)), z: 3.4, t: now }
          : fl.pts
            ? { k: 'net', x: bx != null ? Math.max(14, Math.min(86, bx)) : hx, z: -0.9, t: now }
            : null;
      FW.lastRot = 0;
    }
    const pt = FW.post ? (now - FW.post.t) / 1000 : 99;
    if (FW.post && pt > 4.6) FW.post = null;
    if (FW.post && FW.t0 < FW.post.t + 4600) FW.t0 = FW.post.t + 4600; // step-out waits for the fetch
    const aimT = (now - FW.t0) / 1000;
    let on = false,
      xT = hx,
      zT = 0,
      jog = false;
    if (FW.post && pt > 0.9 && pt < 3.6) {
      on = true;
      jog = FW.post.k === 'chase';
      xT = FW.post.x;
      zT = FW.post.z;
    } // chase / fetch
    else if (FW.post && pt >= 3.6) {
      on = true;
      xT = hx;
      zT = 0;
    } // walk back to the middle
    else if (!W) on = false;
    else if (kt < 0) {
      on = true;
      zT = 2.8 * sm(0.3, 2.0, aimT) * (1 - sm(2.6, 4.4, aimT));
      xT = hx;
    } // step out, then back onto the line
    else on = false; // the shot itself: 2D-driven moves
    if (!on) {
      FW.x = hx;
      FW.z += (0 - FW.z) * Math.min(1, dt * 12);
      FW.mv = 0;
      FW.on = FW.z > 0.05 ? 'ease' : false;
      if (Math.abs(P.rot || 0) > 0.3) {
        FW.lastRot = P.rot;
        FW.lastX = hx;
      }
      FW.rot = P.rot || 0;
      return;
    }
    if (!FW.on && Math.abs(FW.rot) > 0.3) FW.rise = 1; // was lying: get up first
    FW.on = true;
    FW.jog = jog;
    if (FW.rise > 0) {
      FW.rise = Math.max(0, FW.rise - dt / 0.45);
      FW.mv = 0;
      return;
    }
    const sx = jog ? 26 : 13,
      sz = jog ? 3.2 : 1.9,
      dx = xT - FW.x,
      dz = zT - FW.z;
    FW.vx = Math.max(-sx, Math.min(sx, dx * 5));
    FW.vz = Math.max(-sz, Math.min(sz, dz * 4));
    FW.x += FW.vx * dt;
    FW.z += FW.vz * dt;
    const sp = Math.hypot(FW.vx / 11.35, FW.vz);
    FW.mv += ((sp > 0.15 ? 1 : 0) - FW.mv) * Math.min(1, dt * 8);
    FW.ph += sp * dt * (jog ? 7 : 6.5);
  }

  // Flick Kick: draws the goalie
  FlickKick3d.draw = function (c, P, hx, hy, mood, J) {
    if (!FlickKick3d.on) return false;
    if (!G) {
      load();
      return false;
    }
    try {
      {
        const kp = fkKeeper();
        if (!cur || cur.key !== kp.key) {
          if (!FKC.has(kp.key)) {
            if (performance.now() - builtAt < 60) return !!drawnOnce.goalie;
            /* three pictures: the drawing surface, the character, the goalie's things */
            if (!R) renderer();
            else if (!made || made.key !== kp.key) made = { key: kp.key, p: G.make(kp.ch) };
            else build(kp);
            builtAt = performance.now();
            return !!drawnOnce.goalie;
          }
          build(kp);
        }
      }
      const nowT = performance.now(),
        Hc = FlickKick3d.gy ? FlickKick3d.gy * 2 : 84;
      freeCtl(hx, P, mood, nowT, Hc);
      if (FW.on === true) {
        const Pst = { rot: 0, aL: [-1.2, -0.62], aR: [1.2, 0.62], lL: [-0.6, 0.08], lR: [0.6, -0.08] };
        pose(Pst, 'focus');
        R.render(sc, cam);
        if (readySoon(sc, 'goalie')) return !!drawnOnce.goalie;
        const k = ((FlickKick3d.UM * (FlickKick3d.GKM || 1.88)) / (G.height || 1.04)) * FlickKick3d.zs(FW.z),
          half = cur.RW * k,
          h = cur.hip;
        const sole = Math.min(W3('footL').y, W3('footR').y) - cur.sole,
          fy = FlickKick3d.zy(FW.z, Hc),
          rr = FW.rot * FW.rise * FW.rise;
        FlickKick3d.sh = [FW.x, fy];
        FlickKick3d.last = { mode: 'walk', x: FW.x, z: FW.z, mv: FW.mv };
        FlickKick3d.cv = R.domElement;
        c.save();
        c.translate(FW.x, fy);
        c.rotate(rr);
        c.drawImage(R.domElement, -half, -half - (h.y - sole) * k, half * 2, half * 2);
        c.restore();
        return true;
      }
      FlickKick3d.sh = null;
      pose(P, mood);
      const k = (FlickKick3d.UM * (FlickKick3d.GKM || 1.88)) / (G.height || 1.04),
        half = cur.RW * k;
      /* standing catch / hold: feet stay planted, both gloves reach to where the ball is (the 2D glove spot) */
      if (J && (cur.mode === 'catch' || cur.mode === 'hold')) {
        const h = cur.hip,
          sole = Math.min(W3('footL').y, W3('footR').y) - cur.sole,
          fy = Math.max(J.legL[2][1], J.legR[2][1]) + 1.05 + (sole - h.y) * k;
        const m2 = [(J.armL[2][0] + J.armR[2][0]) / 2, (J.armL[2][1] + J.armR[2][1]) / 2],
          tgt = new T.Vector3(h.x + m2[0] / k, h.y + (fy - m2[1]) / k, 0.12);
        armsTo(tgt);
      }
      R.render(sc, cam);
      if (readySoon(sc, 'goalie')) return !!drawnOnce.goalie;
      const reach = cur.mode === 'dive' || cur.mode === 'high' || cur.mode === 'catch' ? 1 : 0;
      FlickKick3d.w += (reach - FlickKick3d.w) * 0.3;
      let sx = 0,
        sy = 0;
      if (J) {
        const h = cur.hip,
          sole = Math.min(W3('footL').y, W3('footR').y) - cur.sole; // lowest sole, world y
        const fb = Math.max(J.legL[2][1], J.legR[2][1]) + 1.05; // 2D boot bottom (body frame)
        const fy = fb + (sole - h.y) * k;
        let gx = 0,
          gy = fy;
        if (FlickKick3d.w > 0.01) {
          const m2 = [(J.armL[2][0] + J.armR[2][0]) / 2, (J.armL[2][1] + J.armR[2][1]) / 2],
            gl = W3('middle1' + cur.left)
              .add(W3('middle1' + cur.right))
              .multiplyScalar(0.5);
          gx = m2[0] - (gl.x - h.x) * k;
          gy = m2[1] + (gl.y - h.y) * k;
        }
        const wy = cur.mode === 'catch' ? 0 : FlickKick3d.w;
        sx = gx * FlickKick3d.w;
        sy = fy + (gy - fy) * wy;
        /* a jump can't go higher than the 2D keeper's own hop: past that the gloves fall short of a ball that's over the bar */
        if (cur.mode === 'high' && sy < fy - 2.5) sy = fy - 2.5;
        /* ground: after a dive he lands ON the grass (lowest part of the body touches it) and never sinks into it */
        const G0 = FlickKick3d.gy;
        if (G0 != null) {
          const r = P.rot || 0,
            cs = Math.cos(r),
            sn = Math.sin(r);
          const pts = [
            ['footL', 0],
            ['footR', 0],
            ['hips', 0.07],
            ['chest', 0.09],
            ['head', 0.2],
            ['handL', 0.05],
            ['handR', 0.05],
            ['shinL', 0.04],
            ['shinR', 0.04],
          ];
          let low = -1e9;
          for (const [n, rad] of pts) {
            const b = cur.p.bones[n];
            if (!b) continue;
            const q = b.getWorldPosition(new T.Vector3());
            if (n === 'head') q.y += 0.17;
            const bx = sx + (q.x - h.x) * k,
              by = sy - (q.y - h.y) * k,
              Y = hy + bx * sn + by * cs + rad * k;
            if (Y > low) low = Y;
          }
          const near = Math.min(1, Math.max(0, (5.5 - (G0 - hy)) / 3)),
            lying = Math.abs(r) > 0.9 ? near : 0;
          let d = 0;
          if (low > G0) d = G0 - low;
          if (lying) d = d + (G0 - low - d) * lying;
          sx += d * sn;
          sy += d * cs;
        }
      }
      FlickKick3d.last = { mode: cur.mode, sx, sy, w: FlickKick3d.w };
      FlickKick3d.cv = R.domElement;
      c.save();
      if (FW.z > 0.02 && J) {
        const Hc2 = FlickKick3d.gy ? FlickKick3d.gy * 2 : 84,
          fb = hy + Math.max(J.legL[2][1], J.legR[2][1]) + 1.05,
          q = FlickKick3d.zs(FW.z);
        c.translate(hx, FlickKick3d.zy(FW.z, Hc2));
        c.scale(q, q);
        c.translate(-hx, -fb);
      }
      c.translate(hx, hy);
      c.rotate(P.rot || 0);
      c.drawImage(R.domElement, -half + sx, -half + sy, half * 2, half * 2);
      c.restore();
      return true;
    } catch (e) {
      console.warn('fk3', e && e.message);
      FlickKick3d.err = String(e && e.stack).slice(0, 400);
      FlickKick3d.on = false;
      return false;
    }
  };
  /*
   * real sizes: the goal is 7.32 x 2.44 m = 90 x 27.7 units, so 1 m = 11.35 units on the goal line;
   * nearer the camera things grow like the pitch lines (FlickKick3d.per). Keeper 1.88 m, ball 22 cm, kicker
   * 1.32 m so their head stays below the goal and never hides the keeper or a target, standing a step behind and left of the ball.
   */
  FlickKick3d.UM = 11.35;
  FlickKick3d.BS = 1.75; // ball drawn 1.75x real size so it reads right next to our big-headed characters
  FlickKick3d.per = (y, H) => {
    const gB = H * 0.5,
      d = Math.max(0, Math.min(1.2, (y - gB) / (H * 1.05 - gB)));
    return 1 + 1.6 * Math.pow(d, 0.8);
  };

  // Flick Kick: the 3D kicker
  /* the kicker: their own 3D character seen from behind; sets up, plants, swings the kicking leg through the ball */
  let KS = null;
  function kbuild(s) {
    const ch = (window.CH && CH.get && CH.get(s)) || {};
    const key = s + '|' + JSON.stringify(G.look(ch));
    if (KS && KS.key === key) return KS;
    if (performance.now() - builtAt < 60) return null; // the goalie was just built
    builtAt = performance.now();
    const sc2 = KS ? KS.sc : new T.Scene();
    if (!KS) G.lights(sc2);
    else sc2.remove(KS.p.root);
    const p = G.make(ch);
    G.people.delete(p);
    sc2.add(p.root);
    if (p.shadow) p.shadow.visible = false;
    p.play('idle');
    p.mixer.update(0.3);
    p.root.updateMatrixWorld(true);
    /*
     * the character faces +z; the camera sits behind them (z -6 looking toward +z), so we see their
     * back as they face the goal
     */
    const Hh = G.height || 1.04,
      RW = Hh * 0.8,
      cam2 = new T.OrthographicCamera(-RW, RW, RW, -RW, 0.05, 20);
    cam2.position.set(0, Hh * 0.5, -6);
    cam2.lookAt(0, Hh * 0.5, 0);
    KS = { key, s, p, sc: sc2, cam: cam2, RW, Hh, anim: 'idle', tl: performance.now() };
    return KS;
  }

  // Flick Kick: turns the kicker's arms and legs
  /* a pose is laid over the clip with a weight, and taken off again before the clip moves on */
  const KB = [
    'spine',
    'chest',
    'head',
    'thighL',
    'thighR',
    'shinL',
    'shinR',
    'upper_armL',
    'upper_armR',
    'forearmL',
    'forearmR',
  ];
  function kclean(K) {
    if (K.base) for (const n in K.base) K.p.bones[n].quaternion.copy(K.base[n]);
  }
  function ksave(K) {
    const B = K.base || (K.base = {});
    for (const n of KB) {
      const b = K.p.bones[n];
      if (b) (B[n] || (B[n] = new T.Quaternion())).copy(b.quaternion);
    }
  }
  function kmix(p, w, f) {
    const q = KB.map(n => p.bones[n] && p.bones[n].quaternion.clone());
    f();
    if (w < 1)
      KB.forEach((n, i) => {
        const b = p.bones[n];
        if (b) b.quaternion.copy(q[i].slerp(b.quaternion, w));
      });
    p.root.updateMatrixWorld(true);
  }
  function krot(p, n, x, y, z) {
    const b = p.bones[n];
    if (!b) return;
    b.parent.updateMatrixWorld(true);
    const pw = b.parent.getWorldQuaternion(new T.Quaternion()),
      r = new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
    b.quaternion.premultiply(pw.clone().invert().multiply(r).multiply(pw));
    b.updateMatrixWorld(true);
  }
  function kaim(p, b, c, d) {
    const B = p.bones,
      b0 = B[b],
      c0 = B[c];
    if (!b0 || !c0) return;
    b0.updateMatrixWorld(true);
    const pb = b0.getWorldPosition(new T.Vector3()),
      pc = c0.getWorldPosition(new T.Vector3()),
      now = pc.sub(pb).normalize();
    const qw = new T.Quaternion().setFromUnitVectors(now, d.clone().normalize()),
      bw = b0.getWorldQuaternion(new T.Quaternion()),
      pw = b0.parent.getWorldQuaternion(new T.Quaternion());
    b0.quaternion.copy(pw.invert().multiply(qw.multiply(bw)));
    b0.updateMatrixWorld(true);
  }

  // Flick Kick: the run-up and the kick
  const sm = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  function kpose(K, u) {
    const p = K.p,
      Vv = (x, y, z) => new T.Vector3(x, y, z),
      lerp = (a, b, t) => a.clone().lerp(b, t);
    /* seen from behind, screen-right = world -x; the right-footed kicker's kicking leg is the one on screen right */
    const rs = p.bones.thighR && p.bones.thighR.getWorldPosition(new T.Vector3()).x < 0 ? 'R' : 'L',
      ls = rs === 'R' ? 'L' : 'R',
      sx = -1;
    const back = sm(0, 0.35, u),
      hit = sm(0.35, 0.5, u),
      fol = sm(0.5, 0.8, u),
      rel = 0;
    /* the trunk: opens on the backswing, folds over the ball, leans back as the leg goes up */
    {
      const lean = -0.1 * back * (1 - hit) + 0.3 * hit * (1 - fol) - 0.16 * fol,
        tw = -0.3 * back * (1 - hit) + 0.28 * hit * (1 - fol * 0.5),
        sd = 0.13 * back;
      krot(p, 'spine', lean * 0.55, tw * 0.5, -sd * 0.6);
      krot(p, 'chest', lean * 0.45, tw * 0.5, -sd * 0.4);
      krot(p, 'head', -lean * 0.8 + 0.22 * back * (1 - fol) - 0.1 * fol, -tw * 0.7, sd * 0.8);
    }
    const th0 = Vv(0, -1, 0),
      thB = Vv(-0.35, -0.85, -0.4),
      thH = Vv(-0.05, -0.9, 0.45),
      thF = Vv(-0.5, 0.02, 1);
    const sh0 = Vv(0, -1, 0),
      shB = Vv(-0.45, 0.75, -0.5),
      shH = Vv(-0.02, -1, 0.25),
      shF = Vv(-0.55, 0.3, 0.85);
    let th = lerp(th0, thB, back),
      sh = lerp(sh0, shB, back);
    th = lerp(th, thH, hit);
    sh = lerp(sh, shH, hit);
    th = lerp(th, thF, fol);
    sh = lerp(sh, shF, fol);
    th = lerp(th, th0, rel);
    sh = lerp(sh, sh0, rel);
    kaim(p, 'thigh' + rs, 'shin' + rs, th);
    kaim(p, 'shin' + rs, 'foot' + rs, sh);
    const pl = back * (1 - rel);
    kaim(p, 'thigh' + ls, 'shin' + ls, Vv(-sx * 0.08, -1, 0.25 * pl));
    kaim(p, 'shin' + ls, 'foot' + ls, Vv(-sx * 0.05, -1, -0.2 * pl));
    const arm = Math.max(back, hit) * (1 - rel); // arms out for balance
    kaim(p, 'upper_arm' + ls, 'forearm' + ls, Vv(-sx * 0.9, -0.35 - 0.3 * (1 - arm), 0.25 * arm));
    kaim(p, 'forearm' + ls, 'hand' + ls, Vv(-sx * 0.8, -0.3, 0.3 * arm));
    kaim(p, 'upper_arm' + rs, 'forearm' + rs, Vv(sx * 0.5, -0.8, -0.4 * arm));
    kaim(p, 'forearm' + rs, 'hand' + rs, Vv(sx * 0.4, -0.8, -0.3 * arm));
  }
  /* c: the TV canvas (game units), W: the TV round state, S: the shot sim, G0: the goal frame (fkG) */
  FlickKick3d.kick = function (c, W, S, H, G0) {
    if (!FlickKick3d.on || !W || !W.s) return false;
    if (!G) {
      load();
      return false;
    }
    try {
      if (!R) renderer();
      /* the TV can hold a second, idle copy of this game (it never gets the kick): keep the copy that is really playing */
      const nw = performance.now(),
        pw = FlickKick3d.W,
        keep =
          pw &&
          pw !== W &&
          pw.kid === W.kid &&
          (pw.kt || pw.res) &&
          !(W.kt || W.res) &&
          nw - (FlickKick3d.wt || 0) < 400;
      if (!keep) {
        FlickKick3d.W = W;
        FlickKick3d.S = S;
        FlickKick3d.wt = nw;
      } else if (pw === W) FlickKick3d.wt = nw;
      if (FlickKick3d.W === W) FlickKick3d.wt = nw;
      if (FlickKick3d.S && FlickKick3d.S.ball && FlickKick3d.S.ball.tx != null) FW.ballX = FlickKick3d.S.ball.tx;
      FlickKick3d.nW = FlickKick3d.lw !== W ? (FlickKick3d.nW || 0) + 1 : FlickKick3d.nW || 0;
      FlickKick3d.lw = W;
      const K = kbuild(W.s);
      if (!K) return !!drawnOnce.kicker;
      const now = performance.now(),
        dt = Math.min(0.05, (now - K.tl) / 1000);
      K.tl = now;
      const RUN = W.run || (W.kt ? 0 : 0.72) /* wait where the run starts */,
        kt0 = W.kt ? (now - W.kt) / 1000 : -1,
        kt = kt0 >= 0 ? kt0 - RUN : -1,
        res = W.res; // kt = time since the foot met the ball
      const SW = 0.275,
        runup = kt0 >= 0 && kt0 < RUN - SW + 0.19; // the backswing (.19 s) starts while the last step lands
      let want = 'idle';
      if (res && kt > 0.8) want = res.pts ? 'cheer' : 'sulk';
      const WO = res && res.pts ? 2.9 : 2.0;
      if (res && kt > WO) want = 'walk'; // a goal is cheered longer
      if (runup) want = 'walk';
      {
        const ty =
            want === 'walk'
              ? runup
                ? -0.55
                : Math.PI / 2
              : want === 'cheer'
                ? 2.75
                : kt0 >= 0 && kt < 0.45
                  ? -0.5
                  : kt0 < 0
                    ? -0.3
                    : 0,
          d = kt0 >= 0 && kt < 0.45 ? 16 : 8;
        K.yw = K.yw == null || K.w0 !== W.kid ? ty : K.yw + (ty - K.yw) * Math.min(1, dt * d);
        K.w0 = W.kid;
        K.p.root.rotation.y = K.yw;
      }
      if (K.anim !== want) {
        K.p.play(want, runup ? { fade: 0.08 } : undefined);
        K.anim = want;
      }
      kclean(K);
      K.p.mixer.update(runup ? dt * 2.1 : dt);
      ksave(K);
      K.p.root.updateMatrixWorld(true);
      if (runup) {
        // jog: lean in, arms pumping from the walk
        K.p.root.rotation.x = 0.12;
        K.p.root.updateMatrixWorld(true);
        kmix(K.p, 0.6 * sm(0, 0.15, kt0), () => {
          const f = new T.Vector3(Math.sin(K.yw), 0.25, Math.cos(K.yw));
          for (const q of ['L', 'R']) kaim(K.p, 'forearm' + q, 'hand' + q, f);
        });
      } else K.p.root.rotation.x = 0;
      const KU = kt0 >= 0 ? Math.max(0, (kt + SW) / 0.55) : -1,
        kw = KU < 0 ? 0 : sm(0, 0.16, KU) * (1 - sm(1.0, 1.75, KU)),
        hop = KU > 0.45 && KU < 1.05 ? Math.sin(((KU - 0.45) / 0.6) * Math.PI) : 0;
      if (want === 'idle' && kw > 0.002) kmix(K.p, kw, () => kpose(K, KU));
      if (want === 'idle' && kt > 0.3 && kt < 1.1) krot(K.p, 'head', -0.16 * sm(0.3, 0.5, kt), 0, 0); // watches it fly
      try {
        K.p.applyFix && K.p.applyFix();
      } catch (error) {
        report(error);
      }
      R.render(K.sc, K.cam);
      if (readySoon(K.sc, 'kicker')) {
        if (drawnOnce.kicker) FlickKick3d.kickOn = true;
        return !!drawnOnce.kicker;
      }
      /* a step behind and left of the ball; on the kick they step in so the plant foot lands beside the ball */
      const ru = RUN ? (kt0 >= 0 ? Math.min(1, kt0 / RUN) : 0) : kt >= 0 ? sm(0, 0.3, kt / 0.55) : 0,
        go = RUN ? ru * (2 - ru) * 0.55 + 0.45 * ru : ru,
        back0 = RUN ? 1 - ru : 0,
        off = res && kt > WO ? sm(WO, WO + 1.8, kt) : 0,
        fy = G0.bY + 4 + 2 * back0 - 2.5 * go + 3 * off;
      const DX = 70 + 22 * (RUN ? 1 : 0);
      let fx = S.bx - 6 - DX + (14 + DX * 0.85) * go - 16 * (kt >= 0 ? sm(0.42, 0.95, kt) : 0) - 32 * off; // after reacting they walk off to the left
      const k = ((FlickKick3d.UM * (FlickKick3d.KM || 1.32)) / K.Hh) * FlickKick3d.per(fy, H),
        half = K.RW * k;
      if (!off) fx = Math.max(fx, half * 0.5 + 10);
      c.save();
      flickShadow(c, fx, fy, K.Hh * 0.22 * k, K.Hh * 0.05 * k, 0.45);
      c.drawImage(R.domElement, fx - half, fy - (K.Hh * 0.5 + K.RW) * k - hop * K.Hh * 0.055 * k, half * 2, half * 2);
      c.restore();
      FlickKick3d.kickOn = true;
      return true;
    } catch (e) {
      console.warn('fk3 kick', e && e.message);
      FlickKick3d.kerr = String(e && e.stack).slice(0, 400);
      FlickKick3d.kickOn = false;
      return false;
    }
  };
  if (location.pathname.startsWith('/tv')) setTimeout(load, 300);
})();
addStyles(`
/* Flick Kick: styles that come after the others */
html.tv .fktv {
  background: linear-gradient(#fff6fa, #ffdcea) !important;
}
html.tv .fkside {
  color: #2a2d3a !important;
  background: linear-gradient(#fff6fa, #ffdcea) !important;
}
html.tv .fkhd {
  background: #fff !important;
  border-left-color: #f2559a !important;
  box-shadow: 0 0.4rem 1rem rgba(194, 58, 120, 0.12);
}
html.tv .fkrow {
  background: #fff !important;
  box-shadow: 0 0.3rem 0 rgba(194, 58, 120, 0.1);
}
html.tv .fkrow.up {
  background: #fff !important;
}
html.tv .fkrow em {
  color: #c23a78 !important;
}
html.tv .fkside i.e {
  border-color: rgba(42, 45, 58, 0.22) !important;
}
html.tv .fkkey {
  color: #2a2d3a !important;
  opacity: 1 !important;
}
html.tv .fkup {
  color: #fff !important;
}
`);
