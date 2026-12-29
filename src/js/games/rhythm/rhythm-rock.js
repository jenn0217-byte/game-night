(() => {
  const rock = ARC.rock;
  if (!rock) return;
  const image = new Image();
  if ((window.GameArt || {}).bg_rock) image.src = GameArt.bg_rock;
  rock.geo = function (state, u, l) {
    const height = state.H,
      top = height * 0.36,
      st = height - 22,
      p = 1 - u,
      y = top + (st - top) * p * p,
      w = 0.28 + 0.72 * p * p,
      x = 50 + (l - 2) * 17.5 * w;
    return [x, y, w];
  };
  rock.mult = state => Math.min(4, 1 + Math.floor(state.combo / 10));
  rock.hud = state => `${rock.mult(state)}x${state.combo > 2 ? ' · ' + state.combo + ' streak' : ''}`;
})();
