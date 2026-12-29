/* What a finished game pays, by how long it took. The big screen has the same table (server/coin-rates.js) and writes
   what it paid into the game, so this one is for the games played on a phone. */
const COIN_RATES = [
  // from this many minutes: coins for finishing, and on top for a win
  { from: 30, done: 60, win: 20 },
  { from: 15, done: 40, win: 15 },
  { from: 8, done: 25, win: 10 },
  { from: 3, done: 15, win: 5 },
  { from: 0, done: 10, win: 5 },
];
/* games that ended before this keep the coins they paid then */
const RATES_SINCE = Date.UTC(2026, 11, 30, 5);
/* About how many minutes each game takes; the rest are quick. A game never pays for more than this, so a game with a
   friend that waits a day for a move, or one left open, pays like a game played in one go. */
const USUAL_MINUTES = {
  archery: 4,
  battle: 10,
  bingo: 5,
  bowl: 6,
  c4: 4,
  clue: 25,
  cornhole: 6,
  cup: 5,
  derby: 4,
  dg: 6,
  dots: 6,
  fish: 8,
  flick: 5,
  gin: 12,
  golf: 9,
  hang: 4,
  ice: 5,
  knock: 4,
  life: 12,
  mancala: 7,
  memory: 5,
  mtrain: 16,
  paint: 4,
  pool: 9,
  pong: 4,
  qb: 5,
  race: 16,
  rock: 4,
  slides: 7,
  soccer: 5,
  surgeon: 6,
  tanks: 6,
  tennis: 6,
  tower: 6,
  trail: 9,
  uttt: 9,
  who: 7,
  wordle: 5,
  xword: 8,
  'tv-headsup': 10,
  mystery: 15,
};
/* the same quick game over and over: from the 11th round in a day it pays half */
const QUICK_ROUNDS = 10;
const HALF_RATE = { done: 5, win: 3 };

const FIRST_RATE = { done: 10, win: 5 }; // what every game paid before this table
const onBigScreen = game => game.tv && !game.vb && !game.hu1;
const minutesOf = e => Math.min((e.t - (e.g.createdAt || e.t)) / 60000, USUAL_MINUTES[fam(e.type)] || 2);
/* what this game pays; quick = how many quick rounds each game had each day so far */
function rateOf(e, quick) {
  if (!(e.t >= RATES_SINCE)) return FIRST_RATE;
  const minutes = e.g.resigned && e.S === 0 ? 0 : minutesOf(e); // giving up pays like a quick game
  if (minutes >= 3) return COIN_RATES.find(rate => minutes >= rate.from);
  const key = dayNo(e.t) + fam(e.type);
  quick[key] = (quick[key] || 0) + 1;
  return quick[key] > QUICK_ROUNDS ? HALF_RATE : FIRST_RATE;
}
