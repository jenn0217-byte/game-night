// Splits a style sheet into its top-level rules, and gives a rule a short fingerprint.
'use strict';
const crypto = require('crypto');
/* spaces do not count, so tidying a file changes nothing */
const fingerprint = text => crypto.createHash('md5').update(text.replace(/\s+/g, '')).digest('hex').slice(0, 14);

function rules(css) {
  const out = [];
  let i = 0;
  for (;;) {
    for (;;) {
      // spaces and comments between rules
      while (i < css.length && /\s/.test(css[i])) i++;
      if (!css.startsWith('/*', i)) break;
      i = css.indexOf('*/', i) + 2;
    }
    if (i >= css.length) return out;
    const start = i;
    let depth = 0,
      quote = null;
    for (; i < css.length; i++) {
      const c = css[i];
      if (quote) {
        if (c === '\\') i++;
        else if (c === quote) quote = null;
      } else if (c === '"' || c === "'") quote = c;
      else if (c === '/' && css[i + 1] === '*') i = css.indexOf('*/', i) + 1;
      else if (c === '{') depth++;
      else if (c === '}') {
        if (--depth === 0) {
          i++;
          break;
        }
      } else if (c === ';' && depth === 0) {
        i++;
        break;
      }
    }
    out.push(css.slice(start, i));
  }
}
module.exports = { fingerprint, rules };
