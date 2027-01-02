/*
 * On a computer: the quick arcade games with the keyboard. A key does what a finger does on the glass
 * (the same down, move and up of the game), so scores stay fair between a phone and a keyboard.
 */
(function () {
  'use strict';
  const DIRECTIONS = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    KeyA: 'left',
    KeyD: 'right',
    KeyW: 'up',
    KeyS: 'down',
  };
  const STEP = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const DANCE_LANES = ['left', 'down', 'up', 'right'];
  const PLUNGER_SECONDS = 0.9;
  const held = new Map(); // key code: what happens when it is let go
  const running = () =>
    typeof ARS !== 'undefined' &&
    ARS?.S &&
    !ARS.S.over &&
    !ARS.hold &&
    ARS.hasPictures &&
    document.getElementById('arccv')
      ? ARS
      : null;
  const isGo = code => code === 'Space' || code === 'Enter';

  /* calls back in every picture until the key is let go or the run ends */
  function whileHeld(code, state, each) {
    const from = performance.now();
    const next = now => {
      if (!held.has(code) || !running() || ARS.S !== state) return;
      each((now - from) / 1000);
      requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
  }
  function swipe(card, state, [dx, dy]) {
    const at = { x: 50, y: state.H / 2, id: 'key' },
      to = { x: 50 + dx * 10, y: state.H / 2 + dy * 10, id: 'key' };
    card.down(state, at);
    card.move(state, to);
    card.up(state, to);
  }
  function press(card, state, code, x, y) {
    const finger = { x, y, id: code };
    card.down(state, finger);
    if (card.up) held.set(code, () => card.up(state, finger));
  }

  /* each game answers true when the key means something to it */
  const PLAY = {
    snake(card, state, code) {
      const direction = DIRECTIONS[code];
      if (direction) swipe(card, state, STEP[direction]);
      return !!direction;
    },
    roadhop(card, state, code) {
      const direction = DIRECTIONS[code] || (isGo(code) && 'up');
      if (direction) swipe(card, state, STEP[direction]);
      return !!direction;
    },
    stack(card, state, code) {
      if (!isGo(code) && code !== 'ArrowDown') return false;
      card.down(state, { x: 50, y: state.H / 2, id: code });
      return true;
    },
    hopper(card, state, code) {
      const direction = DIRECTIONS[code];
      if (direction === 'left' || direction === 'right') {
        const side = STEP[direction][0];
        held.set(code, () => {
          state.tx = state.p.x;
        });
        whileHeld(code, state, () => {
          state.tx = state.p.x + side * 18;
        });
        return true;
      }
      if (direction !== 'up' && !isGo(code)) return false;
      const at = { x: state.p.x, y: state.p.y, id: code };
      card.down(state, at);
      card.up(state, at);
      return true;
    },
    bubble(card, state, code) {
      const direction = DIRECTIONS[code],
        y = state.H - 12,
        aimed = state.keyAngle ?? -Math.PI / 2;
      const point = angle => ({ x: 50 + Math.cos(angle) * 40, y: y + Math.sin(angle) * 40, id: 'keys' });
      if (direction === 'left' || direction === 'right') {
        card.down(state, point(aimed));
        held.set(code, () => {});
        whileHeld(code, state, seconds => {
          // slow at first for a fine aim, then quicker
          const turned = STEP[direction][0] * (0.35 * seconds + 0.9 * seconds * seconds);
          state.keyAngle = Math.max(-Math.PI + 0.17, Math.min(-0.17, aimed + turned));
          card.move(state, point(state.keyAngle));
        });
        return true;
      }
      if (direction === 'down') {
        const next = {
          // the bubble that waits beside the shooter
          x: 67,
          y: state.H - 9,
          id: 'keys',
        };
        card.down(state, next);
        card.up(state, next);
        return true;
      }
      if (direction !== 'up' && !isGo(code)) return false;
      card.down(state, point(aimed));
      card.up(state, point(aimed));
      return true;
    },
    pinball(card, state, code) {
      const direction = DIRECTIONS[code];
      if (direction === 'left' || direction === 'right') {
        if (!state.wait) press(card, state, code, direction === 'left' ? 20 : 80, state.H * 0.8);
        return true;
      }
      if (direction === 'up') {
        // a short swipe up bumps the table
        const from = { x: 80, y: state.H * 0.8, id: code },
          to = { ...from, y: state.H * 0.7 };
        if (!state.wait) {
          card.down(state, from);
          card.move(state, to);
          card.up(state, to);
        }
        return true;
      }
      if (direction !== 'down' && !isGo(code)) return false;
      if (!state.wait || state.pull) return true;
      const finger = { x: 95, y: state.H * 0.6, id: code };
      card.down(state, finger);
      held.set(code, () => card.up(state, finger));
      whileHeld(code, state, seconds => {
        const pulled = Math.min(1, seconds / PLUNGER_SECONDS);
        card.move(state, { ...finger, y: finger.y + pulled * state.H * 0.22 });
      });
      return true;
    },
    piano(card, state, code) {
      const lane = Math.max(
        ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code),
        ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(code),
      );
      if (lane < 0) return false;
      const y = state.H - state.TH * (state.next + 1.7) + state.y;
      if (y > 14) press(card, state, code, lane * 25 + 12.5, y); // a tile that is still under the scores can't be played
      return true;
    },
    rock(card, state, code) {
      const lane = Math.max(
        ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(code),
        ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG'].indexOf(code),
      );
      if (lane < 0) return false;
      press(card, state, code, card.geo(state, 0, lane)[0], state.H * 0.9);
      return true;
    },
    dance(card, state, code) {
      const direction = DIRECTIONS[code];
      if (state.pick) {
        if (isGo(code)) {
          const [easy, full, tall] = card.choiceTops(state.H),
            top = Saved.get('gn-dance-diff') === 'BASIC' ? full : easy;
          card.down(state, { x: 50, y: top + tall / 2, id: code });
        } else if (direction === 'up' || direction === 'down')
          Saved.set('gn-dance-diff', direction === 'up' ? 'BEGINNER' : 'BASIC');
        else return false;
        return true;
      }
      if (!direction) return false;
      press(card, state, code, DANCE_LANES.indexOf(direction) * 25 + 12.5, state.H * 0.8);
      return true;
    },
    paintrush(card, state, code) {
      const direction = DIRECTIONS[code];
      if (!direction && !isGo(code)) return false;
      const thumb = (x, y) => ({ id: 'keys', x0: x, y0: y, x, y, t: performance.now(), mv: 0 });
      if (direction) {
        held.set(code, () => run());
        const run = () => {
          let dx = 0,
            dy = 0;
          for (const key of held.keys()) {
            const step = STEP[DIRECTIONS[key]];
            if (step) [dx, dy] = [dx + step[0], dy + step[1]];
          }
          const far = Math.hypot(dx, dy);
          if (state.js && state.js.id !== 'keys') return;
          state.js = far
            ? { ...thumb(20, state.H - 20), x: 20 + (dx / far) * 13, y: state.H - 20 + (dy / far) * 13, mv: 13 }
            : null;
        };
        run();
        return true;
      }
      if (state.aj) return true;
      const aim = (state.aj = thumb(80, state.H - 20));
      held.set(code, () => {
        if (state.aj !== aim) return;
        state.aj = null;
        if (performance.now() - aim.t < 260 && !state.over) card.tapShot(state, aim.x, aim.y);
      });
      return true;
    },
  };

  /* Kart Dash: ← → steer (a short tap turns a little), space drifts, ↑ or E uses the item, with ↓ held it goes backwards,
     ↓ brakes. With gas "I hold it" ↑ is the gas and E the item */
  PLAY.kart = (card, state, code) => {
    const race = state.G,
      direction = DIRECTIONS[code];
    if (!race) return false;
    if (race.fin) {
      if (!isGo(code)) return false;
      press(card, state, 'end', 50, state.H / 2);
      return true;
    }
    if (isGo(code)) {
      if (race.intro > 0) press(card, state, code, 50, state.H / 2);
      else {
        // held at the right moment of 3, 2, 1 it gives the quick start, like a thumb
        if (race.cd > 0) card.down(state, { x: 50, y: state.H / 2, id: code });
        KartSteering.held = true;
        held.set(code, () => {
          KartSteering.held = false;
          if (state.dr) card.up(state);
        });
      }
    } else if (direction === 'up' && KartArt.set.gas) {
      KartArt.gp = 'key';
      held.set(code, () => {
        if (KartArt.gp === 'key') KartArt.gp = null;
      });
    } else if (direction === 'up' || code === 'KeyE') card.use(state, KartArt.brk === 'key' ? -1 : undefined);
    else if (direction === 'down') {
      KartArt.brk = 'key';
      held.set(code, () => {
        if (KartArt.brk === 'key') KartArt.brk = null;
      });
    } else if (direction) {
      const side = STEP[direction][0];
      held.set(code, () => {
        if (KartSteering.keys * side > 0) KartSteering.keys = 0;
      });
      whileHeld(code, state, seconds => {
        // with both pressed the newer one counts
        const newest = [...held.keys()].filter(key => STEP[DIRECTIONS[key]]?.[0]).pop();
        if (newest === code) KartSteering.keys = side * Math.min(1, 0.35 + seconds * 3);
      });
    } else return false;
    return true;
  };
  /* Diner Rush: numbers for the tables, letters for the counter */
  PLAY.diner = (card, state, code) => window.dinerKey?.(state, code);
  /* Tilt Maze: the arrows lean the board, two at once lean it to a corner */
  PLAY.tilt = (card, state, code) => {
    const direction = DIRECTIONS[code];
    if (!direction && !(isGo(code) && !state.go)) return false;
    if (!state.go) card.begin(state, 'finger');
    if (state.mode !== 'finger' || !direction) return true;
    held.set(code, () => {
      if (![...held.keys()].some(key => DIRECTIONS[key])) state.drag = null;
    });
    whileHeld(code, state, () => {
      let dx = 0,
        dy = 0;
      for (const key of held.keys()) {
        const step = STEP[DIRECTIONS[key]];
        if (step) [dx, dy] = [dx + step[0], dy + step[1]];
      }
      const far = Math.hypot(dx, dy);
      state.drag = far ? { x: state.b.x + (dx / far) * 20, y: state.b.y + (dy / far) * 20 } : null;
    });
    return true;
  };

  addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const now = running();
    if (now && PLAY[now.key]) {
      if (event.target.closest?.('button') && isGo(event.code)) return; // the X was reached with Tab
      if (
        event.repeat ? held.has(event.code) || DIRECTIONS[event.code] : PLAY[now.key](ARC[now.key], now.S, event.code)
      )
        event.preventDefault();
      return;
    }
    // Simon Says: its four colors are 1 to 4, Space shows the pattern
    const pad = /^(?:Digit|Numpad)([1-4])$/.exec(event.code);
    if (!event.repeat && (pad || event.code === 'Space') && !document.querySelector('#modal .sheet, .chres')) {
      const color = pad && document.querySelector(`#view [data-act="simon-pad"][data-k="${pad[1] - 1}"]`),
        show = !pad && !event.target.closest?.('button') && document.querySelector('#view [data-act="simon-watch"]');
      if (color || show) {
        event.preventDefault();
        (color || show).click();
        return;
      }
    }
    // Enter starts the run from the page before it
    const start = document.querySelector('#view .arcplay');
    if (event.code === 'Enter' && !event.repeat && start && !document.querySelector('#modal .sheet, .chres')) {
      if (event.target.closest?.('button, a')) return;
      event.preventDefault();
      start.click();
    }
  });
  const letGo = code => {
    const end = held.get(code);
    if (!held.delete(code)) return;
    end();
  };
  addEventListener('keyup', event => letGo(event.code));
  addEventListener('blur', () => {
    for (const code of [...held.keys()]) letGo(code);
  });

  /* the first line of a game's rules, only where there is a keyboard */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches)
    window.arcadeKeys = {
      snake: 'the arrow keys turn',
      roadhop: 'the arrow keys hop',
      stack: 'space drops the block',
      hopper: '← → steer, space shoots',
      bubble: '← → aim, space shoots, ↓ swaps the two bubbles',
      pinball: 'hold space and let go to launch, ← → flip, ↑ nudges',
      piano: 'D, F, J, K are the four rows',
      rock: 'A, S, D, F, G are the five colors',
      dance: 'the arrow keys are the arrows',
      paintrush: 'the arrows run, space shoots at the nearest player you can see',
      simon: '1 to 4 are the four colors, space shows the pattern',
      diner:
        'space picks the next guests, a number seats them or goes to that table, the signs name the other keys, P pauses',
    };
})();
