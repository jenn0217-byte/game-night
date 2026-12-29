/* Made by tools/one-phone-screens.js from public/ui/score-panel.js. Do not edit here. */
/*
 * one Lavi score panel for every TV game. ScorePanel.paint(host, {title, goal, players:[{av, name,
 * col, sub, score, on, tag}]}) puts the panel at the top of a 1920x1080 stage. ScorePanel.room(host,
 * name) puts a themed room (art/rooms/<name>.svg) behind the game.
 */
(function () {
  const esc = s =>
    String(s == null ? '' : s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  function card(p, r) {
    return `<div class="score-panel-card${r ? ' r' : ''}${p.on ? ' on' : ''}${p.out ? ' out' : ''}" style="--c:${esc(p.col || '#F2559A')}"><div class="score-panel-face">${p.av || ''}</div><div class="score-panel-text"><b>${esc(p.name)}</b>${p.sub ? `<small>${esc(p.sub)}</small>` : ''}</div><div class="score-panel-score">${esc(p.score)}</div>${p.on && p.tag ? `<i class="score-panel-tag">${esc(p.tag)}</i>` : ''}</div>`;
  }
  function html(o) {
    const P = o.players || [],
      mid = `<div class="score-panel-middle"><b>${esc(o.title)}</b>${o.goal ? `<small>${esc(o.goal)}</small>` : ''}</div>`;
    if (P.length === 2) return `<div class="score-panel two">${card(P[0])}${mid}${card(P[1], 1)}</div>`;
    return `<div class="score-panel many">${mid}<div class="score-panel-row">${P.map(p => card(p)).join('')}</div></div>`;
  }
  window.ScorePanel = {
    paint(host, o, fit) {
      if (!host) return;
      let w = host.querySelector(':scope>.score-panel-wrap');
      if (!w) {
        w = document.createElement('div');
        w.className = 'score-panel-wrap' + (fit ? ' fit' : '');
        host.appendChild(w);
      }
      const h = html(o);
      if (w.__h !== h) {
        w.__h = h;
        w.innerHTML = h;
      }
    },
    room(host, name) {
      if (!host) return;
      let r = host.querySelector(':scope>.score-panel-room');
      if (!r) {
        r = document.createElement('div');
        r.className = 'score-panel-room';
        host.insertBefore(r, host.firstChild);
      }
      if (r.dataset.n !== name) {
        r.dataset.n = name;
        r.style.backgroundImage = `url(./art/rooms/${name}.svg?v=1)`;
        if (name === 'hockey' && window.SceneryPainter) {
          // the rendered room
          const put = im => {
              if (r.dataset.n === name) {
                r.style.backgroundImage = `url(${im.src})`;
                r.style.backgroundSize = 'cover';
              }
            },
            im = SceneryPainter.plate('hockey-room', put);
          if (im) put(im);
        }
      }
    },
    html(o, fit) {
      return `<div class="score-panel-wrap${fit ? ' fit' : ''}">${html(o)}</div>`;
    },
    /* turn games: S.pub.P players, p.cur index, score(s), sub(s) */
    turn(S, o) {
      let w9 = false;
      try {
        w9 = !!(window.resultDelay && window.resultDelay());
      } catch (error) {
        report(error);
      }
      const k9 = S.key + ':' + S.pub.gid;
      if (w9 && ScorePanel.__h && ScorePanel.__k === k9) return ScorePanel.__h;
      const h9 = ScorePanel.turn0(S, o);
      if (!w9) {
        ScorePanel.__h = h9;
        ScorePanel.__k = k9;
      }
      return h9;
    },
    turn0(S, o) {
      const p = S.pub,
        cur = o.cur !== undefined ? o.cur : p.P[p.cur],
        col = s => (o.col ? o.col(S, s) : S.chars && S.chars.cols && S.chars.cols[s]) || '#F2559A';
      return ScorePanel.html(
        {
          title: o.title,
          goal: o.goal,
          players: p.P.map(s => ({
            av: L.av(s),
            name: (S.names || {})[s] || s,
            col: col(s),
            score: o.score(s),
            sub: o.sub ? o.sub(s, s === cur) : '',
            on: s === cur,
            tag: o.tag,
          })),
        },
        1,
      );
    },
    clear(host) {
      if (!host) return;
      host.querySelectorAll(':scope>.score-panel-wrap,:scope>.score-panel-room').forEach(e => e.remove());
    },
  };
})();
