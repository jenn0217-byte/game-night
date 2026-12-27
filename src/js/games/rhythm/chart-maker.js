/*
 * Own-song chart maker v2: beat tracking that follows the song, notes on its real hits, louder parts
 * busier, lanes follow the tune. Runs on the device.
 */
(() => {
  if (window.rkAnalyze && window.rkAnalyze.v >= 2) return;
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let b = n >> 1;
      for (; j & b; b >>= 1) j ^= b;
      j ^= b;
      if (i < j) {
        let t = re[i];
        re[i] = re[j];
        re[j] = t;
        t = im[i];
        im[i] = im[j];
        im[j] = t;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const a = (-2 * Math.PI) / len,
        wr = Math.cos(a),
        wi = Math.sin(a);
      for (let i = 0; i < n; i += len) {
        let cr = 1,
          ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const k = i + j,
            l = k + len / 2,
            xr = re[l] * cr - im[l] * ci,
            xi = re[l] * ci + im[l] * cr;
          re[l] = re[k] - xr;
          im[l] = im[k] - xi;
          re[k] += xr;
          im[k] += xi;
          const t = cr * wr - ci * wi;
          ci = cr * wi + ci * wr;
          cr = t;
        }
      }
    }
  }
  const idle = () => new Promise(r => setTimeout(r, 0));
  const hann = n => {
    const w = new Float32Array(n);
    for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
    return w;
  };
  function envelope(fl, fps) {
    /* half-wave flux minus a moving mean, scaled so its 95th percentile is 1 */
    const n = fl.length,
      w = Math.max(1, Math.round(fps * 0.15)),
      o = new Float32Array(n);

    const cs = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) cs[i + 1] = cs[i] + fl[i];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - w * 2),
        b = Math.min(n, i + w + 1);
      o[i] = Math.max(0, fl[i] - (cs[b] - cs[a]) / (b - a));
    }
    const srt = Array.from(o)
        .filter(v => v > 0)
        .sort((a, b) => a - b),
      p = srt.length ? srt[Math.floor(srt.length * 0.95)] : 1;
    for (let i = 0; i < n; i++) o[i] /= p || 1;
    return o;
  }
  async function analyze(buf, prog) {
    prog = prog || (() => {});
    const sr0 = buf.sampleRate,
      ds = Math.max(1, Math.round(sr0 / 11025)),
      sr = sr0 / ds,
      ch = [];
    for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) ch.push(buf.getChannelData(c));
    const dur = buf.duration,
      useDur = Math.min(dur, 330),
      N = Math.floor(useDur * sr),
      x = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      const o = i * ds;
      for (const d of ch) for (let k = 0; k < ds; k++) s += d[o + k] || 0;
      x[i] = s / (ds * ch.length);
    }
    const W = 1024,
      H = 128,
      fps = sr / H,
      nf = Math.max(0, Math.floor((N - W) / H)),
      win = hann(W),
      nb = W / 2,
      bin = sr / W;
    const B = [
      [Math.max(1, Math.round(30 / bin)), Math.round(160 / bin)],
      [Math.round(160 / bin) + 1, Math.round(2500 / bin)],
      [Math.round(2500 / bin) + 1, nb - 1],
    ];
    const fl = [new Float32Array(nf), new Float32Array(nf), new Float32Array(nf)],
      rms = new Float32Array(nf),
      prev = new Float32Array(nb),
      re = new Float32Array(W),
      im = new Float32Array(W);
    for (let f = 0; f < nf; f++) {
      const o = f * H;
      let e = 0;
      for (let i = 0; i < W; i++) {
        const v = x[o + i];
        e += v * v;
        re[i] = v * win[i];
        im[i] = 0;
      }
      rms[f] = Math.sqrt(e / W);
      fft(re, im);
      for (let b = 0; b < 3; b++) {
        let s = 0;
        for (let k = B[b][0]; k <= B[b][1]; k++) {
          const m = Math.log(1 + 100 * Math.hypot(re[k], im[k])),
            d = m - prev[k];
          if (d > 0) s += d;
          prev[k] = m;
        }
        fl[b][f] = s;
      }
      if (f % 600 === 599) {
        prog((f / nf) * 0.6);
        await idle();
      }
    }
    const E3 = fl.map(a => envelope(a, fps)),
      on = new Float32Array(nf);
    for (let f = 0; f < nf; f++) on[f] = 0.4 * E3[0][f] + 0.4 * E3[1][f] + 0.2 * E3[2][f];
    /* tempo: autocorrelation, also rewarding the double and half lags, leaning toward 90-150 bpm */
    const ac = L => {
      let s = 0;
      const a = Math.floor(L),
        u = L - a;
      for (let f = a + 1; f < nf; f++) s += on[f] * (on[f - a] * (1 - u) + on[f - a - 1] * u);
      return s / (nf - L);
    };
    let best = -1,
      per = fps / 2;
    const lo = (fps * 60) / 200,
      hi = (fps * 60) / 60;
    for (let L = lo; L <= hi; L += 0.5) {
      const bpm = (60 * fps) / L,
        s = (ac(L) + 0.35 * ac(2 * L)) * Math.exp(-0.5 * Math.pow(Math.log2(bpm / 125) / 0.95, 2));
      if (s > best) {
        best = s;
        per = L;
      }
    }
    /* a waltz often looks like a slower beat: if two-thirds of the period fits nearly as well, it is the real beat */
    {
      const L3 = per / 1.5,
        b3 = (60 * fps) / L3;
      if (b3 <= 190 && ac(L3) >= 0.8 * ac(per)) per = L3;
    }
    /* a very slow beat is usually half the real one */
    {
      const L2 = per / 2;
      if ((60 * fps) / per < 92 && ac(L2) >= 0.55 * ac(per)) per = L2;
    }
    {
      let bs = -1,
        p0 = per;
      for (let L = p0 - 1; L <= p0 + 1; L += 0.05) {
        const s = ac(L) + 0.5 * ac(2 * L);
        if (s > bs) {
          bs = s;
          per = L;
        }
      }
    }
    prog(0.68);
    await idle();
    /*
     * beat tracking by dynamic programming: beats land on strong hits but keep a steady pulse, and
     * can follow a song that speeds up or slows down
     */
    let sd = 0;
    {
      let m = 0;
      for (let f = 0; f < nf; f++) m += on[f];
      m /= nf || 1;
      for (let f = 0; f < nf; f++) sd += (on[f] - m) * (on[f] - m);
      sd = Math.sqrt(sd / (nf || 1)) || 1;
    }
    const C = new Float32Array(nf),
      bk = new Int32Array(nf).fill(-1),
      TIGHT = 6,
      pmin = Math.round(per * 0.5),
      pmax = Math.round(per * 2);
    for (let f = 0; f < nf; f++) {
      let bv = 0,
        bp = -1;
      for (let p = f - pmax; p <= f - pmin; p++) {
        if (p < 0) continue;
        const r = Math.log((f - p) / per),
          v = C[p] - TIGHT * r * r;
        if (bp < 0 || v > bv) {
          bv = v;
          bp = p;
        }
      }
      C[f] = on[f] / sd + (bp >= 0 ? Math.max(0, bv) : 0);
      bk[f] = bp >= 0 && bv > 0 ? bp : -1;
    }
    let end = 0;
    {
      let m = -1e9;
      for (let f = Math.max(0, nf - Math.round(per * 2)); f < nf; f++)
        if (C[f] > m) {
          m = C[f];
          end = f;
        }
    }
    const bf = [];
    for (let f = end; f >= 0; f = bk[f]) bf.push(f);
    bf.reverse();
    const OFF = W / 2 / sr + 0.022;
    let beats = bf.map(f => f / fps + OFF);
    /* fill a lost stretch with the steady beat so the grid never has holes */
    {
      const spb0 = per / fps,
        o = [];
      for (let i = 0; i < beats.length; i++) {
        o.push(beats[i]);
        const g = i < beats.length - 1 ? beats[i + 1] - beats[i] : 0;
        if (g > spb0 * 1.6) {
          const k = Math.round(g / spb0);
          for (let j = 1; j < k; j++) o.push(beats[i] + (g * j) / k);
        }
      }
      const st = o[0];
      for (let t = st - spb0; t > 0.05; t -= spb0) o.unshift(t);
      for (let t = o[o.length - 1] + spb0; t < useDur; t += spb0) o.push(t);
      beats = o;
    }
    let spb = per / fps;
    {
      const n = beats.length;
      if (n > 8) {
        let mx = (n - 1) / 2,
          my = 0,
          sxy = 0,
          sxx = 0;
        for (let i = 0; i < n; i++) my += beats[i];
        my /= n;
        for (let i = 0; i < n; i++) {
          sxy += (i - mx) * (beats[i] - my);
          sxx += (i - mx) * (i - mx);
        }
        if (sxy > 0) spb = sxy / sxx;
      }
    }
    const bpm = 60 / spb;
    /* which beat starts each bar: the one with the most kick drum */
    let dph = 0;
    {
      let bs = -1;
      for (let m = 0; m < 4; m++) {
        let s = 0;
        for (let k = m; k < beats.length; k += 4) {
          const f = Math.round((beats[k] - OFF) * fps);
          for (let j = -2; j <= 2; j++) {
            const q = f + j;
            if (q >= 0 && q < nf) s += E3[0][q] + 0.3 * on[q];
          }
        }
        if (s > bs) {
          bs = s;
          dph = m;
        }
      }
    }
    prog(0.75);
    await idle();
    /* candidate notes: hits in each band, snapped to the beat's quarter grid when close */
    const grid = [];
    for (let k = 0; k < beats.length - 1; k++) {
      const a = beats[k],
        b = beats[k + 1];
      for (let q = 0; q < 4; q++)
        grid.push({
          t: a + ((b - a) * q) / 4,
          w: q === 0 ? ((k - dph) % 4 === 0 ? 1.9 : 1.5) : q === 2 ? 1.2 : 1,
          k,
          q: q === 0 ? 4 : q === 2 ? 8 : 16,
        });
    }
    const gAt = t => {
      let lo2 = 0,
        hi2 = grid.length - 1;
      while (lo2 < hi2) {
        const m = (lo2 + hi2) >> 1;
        if (grid[m].t < t) lo2 = m + 1;
        else hi2 = m;
      }
      let g = grid[lo2];
      if (lo2 > 0 && Math.abs(grid[lo2 - 1].t - t) < Math.abs(g.t - t)) g = grid[lo2 - 1];
      return g;
    };
    const cand = [];
    for (let b = 0; b < 3; b++) {
      const e = E3[b],
        w = Math.round(fps * 0.5);
      let s = 0;
      const cs = new Float64Array(nf + 1);
      for (let f = 0; f < nf; f++) cs[f + 1] = cs[f] + e[f];
      for (let f = 2; f < nf - 2; f++) {
        const v = e[f];
        if (v < 0.18 || !(v >= e[f - 1] && v > e[f + 1] && v >= e[f - 2] && v >= e[f + 2])) continue;
        const a = Math.max(0, f - w),
          c = Math.min(nf, f + w);
        if (v < (1.4 * (cs[c] - cs[a])) / (c - a)) continue;
        let t = f / fps + OFF;
        const g = gAt(t),
          tol = Math.min(0.07, spb / 7);
        let wt = 0.55,
          q = 16;
        if (g && Math.abs(g.t - t) < tol) {
          t = g.t;
          wt = g.w;
          q = g.q;
        }
        cand.push({ t, v: v * wt * (b === 1 ? 1.1 : b === 0 ? 1 : 0.8), b, q });
      }
    }
    cand.sort((a, b) => a.t - b.t);
    const mg = [];
    for (const c of cand) {
      const l = mg[mg.length - 1];
      if (l && Math.abs(l.t - c.t) < 0.045) {
        l.v += c.v * 0.6;
        l.bs |= 1 << c.b;
        l.q = Math.min(l.q, c.q);
        if (c.v > l.v0) {
          l.v0 = c.v;
        }
      } else mg.push({ t: c.t, v: c.v, v0: c.v, bs: 1 << c.b, q: c.q });
    }
    /* how busy each bar is follows how loud it is: quiet verses get fewer notes, big choruses more */
    const bars = [];
    for (let k = dph; k < beats.length; k += 4) {
      const a = beats[Math.max(0, k)],
        b = k + 4 < beats.length ? beats[k + 4] : Math.min(useDur, a + spb * 4);
      let e = 0,
        n = 0;
      for (let f = Math.round((a - OFF) * fps); f < Math.round((b - OFF) * fps) && f < nf; f++) {
        if (f >= 0) {
          e += rms[f];
          n++;
        }
      }
      bars.push({ a, b, e: n ? e / n : 0 });
    }
    if (dph > 0) bars.unshift({ a: 0, b: beats[dph], e: 0 });
    const es = bars.map(b => b.e).sort((a, b) => a - b),
      eMax = es[Math.floor(es.length * 0.95)] || 1;
    bars.forEach(b => {
      const r = es.filter(v => v <= b.e).length / es.length;
      b.r = r;
      b.q = b.e < eMax * 0.06;
    });
    const GAP = 0.2,
      keep = [];
    const taken = t => {
      let lo2 = 0,
        hi2 = keep.length;
      while (lo2 < hi2) {
        const m = (lo2 + hi2) >> 1;
        if (keep[m] < t) lo2 = m + 1;
        else hi2 = m;
      }
      return (lo2 < keep.length && keep[lo2] - t < GAP) || (lo2 > 0 && t - keep[lo2 - 1] < GAP);
    };
    const put = t => {
      let lo2 = 0,
        hi2 = keep.length;
      while (lo2 < hi2) {
        const m = (lo2 + hi2) >> 1;
        if (keep[m] < t) lo2 = m + 1;
        else hi2 = m;
      }
      keep.splice(lo2, 0, t);
    };
    const notes = [];
    let ci = 0;
    for (const bar of bars) {
      if (bar.q) continue;
      const len = bar.b - bar.a;
      if (len <= 0) continue;
      const budget = Math.max(1, Math.round(len * (1.4 + 2.2 * bar.r)));
      while (ci < mg.length && mg[ci].t < bar.a - 0.01) ci++;
      const inBar = [];
      for (let j = ci; j < mg.length && mg[j].t < bar.b - 0.01; j++)
        if (mg[j].t >= 1.2 && mg[j].t <= useDur - 0.4) inBar.push(mg[j]);
      inBar.sort((a, b) => b.v - a.v);
      let n = 0;
      for (const c of inBar) {
        if (n >= budget) break;
        if (c.v < 0.35 && n >= Math.ceil(budget / 2)) continue;
        if (taken(c.t)) continue;
        put(c.t);
        notes.push(c);
        n++;
      }
      if (!n && bar.a >= 1.2 && bar.e > eMax * 0.15 && !taken(bar.a)) {
        put(bar.a);
        notes.push({ t: bar.a, v: 0.3, bs: 1, q: 4 });
      }
    }
    notes.sort((a, b) => a.t - b.t);
    prog(0.85);
    await idle();
    /* pitch of each note, so the frets follow the tune: harmonic sum on a longer window just after the hit */
    const PW = 2048,
      pw = hann(PW),
      pre = new Float32Array(PW),
      pim = new Float32Array(PW),
      pb = sr / PW;
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i],
        o = Math.round((n.t + 0.03) * sr);
      for (let j = 0; j < PW; j++) {
        pre[j] = (x[o + j] || 0) * pw[j];
        pim[j] = 0;
      }
      fft(pre, pim);
      const mag = k => {
        const a = Math.floor(k),
          u = k - a;
        return Math.hypot(pre[a], pim[a]) * (1 - u) + Math.hypot(pre[a + 1] || 0, pim[a + 1] || 0) * u;
      };
      let bm = 60,
        bv = -1,
        tot = 0;
      for (let m = 40; m <= 88; m++) {
        const f0 = 440 * Math.pow(2, (m - 69) / 12);
        let s = 0;
        for (let h = 1; h <= 5; h++) {
          const k = (h * f0) / pb;
          if (k >= PW / 2 - 1) break;
          s += Math.pow(0.75, h - 1) * mag(k);
        }
        tot += s;
        if (s > bv) {
          bv = s;
          bm = m;
        }
      }
      n.m = bm;
      n.cf = bv / (tot / 49 || 1);
      if (i % 60 === 59) {
        prog(0.85 + (0.13 * i) / notes.length);
        await idle();
      }
    }
    /* lanes: within a few notes, the highest notes go right and the lowest left; the same note keeps its fret; up stays up */
    let pl = 2;
    const out = notes.map((n, i) => {
      let lo2 = 1e9,
        hi2 = -1e9;
      for (let j = Math.max(0, i - 5); j <= Math.min(notes.length - 1, i + 5); j++) {
        lo2 = Math.min(lo2, notes[j].m);
        hi2 = Math.max(hi2, notes[j].m);
      }
      if (hi2 - lo2 < 5) {
        const c = (hi2 + lo2) / 2;
        lo2 = c - 2.5;
        hi2 = c + 2.5;
      }
      let l = Math.max(0, Math.min(4, Math.round(((n.m - lo2) / (hi2 - lo2)) * 4)));
      if (i) {
        const p = notes[i - 1],
          d = n.m - p.m;
        if (d === 0 && n.t - p.t < 1.5) l = pl;
        else if (d && l !== pl && Math.sign(l - pl) !== Math.sign(d)) l = Math.max(0, Math.min(4, pl + Math.sign(d)));
        else if (d && l === pl && n.t - p.t < 1) l = Math.max(0, Math.min(4, pl + Math.sign(d)));
      }
      pl = l;
      return { t: +n.t.toFixed(3), l, q: n.q || 16 };
    });
    prog(1);
    const t0 = (((beats[dph] || 0) % spb) + spb) % spb;
    return {
      v: 2,
      bpm: +bpm.toFixed(2),
      t0: +t0.toFixed(3),
      dur: +useDur.toFixed(2),
      fdur: +dur.toFixed(2),
      notes: out,
      beats: beats.map(b => +b.toFixed(3)),
      dph,
    };
  }
  analyze.v = 2;
  window.rkAnalyze = analyze;
})();
