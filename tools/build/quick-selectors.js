/*
 * Writes `.a :is(.b, .c)` as `.a .b, .a .c` in the page that players download.
 *
 * A browser files every rule under the class, id or tag its selector ends in, and tries only the matching
 * rules on an element. A selector that ends in a choice, `:is(...)`, has nothing to be filed under and is
 * tried on every element of the page. With hundreds of them, each new page and each move in a game took
 * noticeably longer. Written out, the rules mean exactly the same: the order stays, and where the choices
 * weigh differently the lighter ones get a `:not(...)` that is always true.
 */
'use strict';
const LISTS = ['is', 'where', 'not', 'has', 'any'];
const FILED = ['class', 'id', 'type'];
const NEVER = { id: 'z0', class: 'z0', type: 'z0' }; // names nothing in the app has

/* weight as [ids, classes, tags], or null for something this file does not know */
function weigh(selector) {
  const sum = [0, 0, 0];
  for (const part of selector) {
    let add;
    if (part.type === 'id') add = [1, 0, 0];
    else if (part.type === 'class' || part.type === 'attribute') add = [0, 1, 0];
    else if (part.type === 'type' || part.type === 'pseudo-element') add = [0, 0, 1];
    else if (part.type === 'combinator' || part.type === 'universal') add = [0, 0, 0];
    else if (part.type !== 'pseudo-class') return null;
    else if (part.kind === 'where') add = [0, 0, 0];
    else if (LISTS.includes(part.kind)) add = heaviest(part.selectors);
    else if (part.selectors || part.selector || /^nth/.test(part.kind)) return null;
    else add = [0, 1, 0];
    if (!add) return null;
    add.forEach((n, i) => (sum[i] += n));
  }
  return sum;
}
const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
function heaviest(selectors) {
  const all = selectors.map(weigh);
  return all.includes(null) ? null : all.reduce((a, b) => (compare(a, b) < 0 ? b : a), [0, 0, 0]);
}

/* the parts that make up for a lighter choice; null when it is heavier in some way, like `p` beside `.b` */
function makeUp(from, to) {
  if (from.some((n, i) => n > to[i])) return null;
  return ['id', 'class', 'type'].flatMap((type, i) =>
    Array.from({ length: to[i] - from[i] }, () => ({
      type: 'pseudo-class',
      kind: 'not',
      selectors: [[{ type, name: NEVER[type] }]],
    })),
  );
}

/* one unknown name would switch the whole written-out rule off, so only plain, old parts are written out */
const plain = selector =>
  selector.every(
    part =>
      FILED.includes(part.type) ||
      ['attribute', 'universal', 'combinator'].includes(part.type) ||
      (part.type === 'pseudo-class' &&
        (['is', 'not'].includes(part.kind)
          ? part.selectors.every(plain)
          : ['first-child', 'last-child', 'only-child', 'empty', 'disabled', 'checked', 'hover', 'active'].includes(
              part.kind,
            ))),
  );

function writeOut(selector) {
  const isJoin = part => part.type === 'combinator' && part.value !== 'pseudo-element';
  const start = selector.findLastIndex(isJoin) + 1;
  const last = selector.slice(start);
  if (last.some(part => FILED.includes(part.type) || part.type === 'nesting')) return null;
  const at = last.findIndex(part => part.type === 'pseudo-class' && part.kind === 'is' && part.selectors.length > 1);
  if (at < 0) return null;
  const choices = last[at].selectors,
    weight = heaviest(choices);
  if (!weight || !choices.every(plain)) return null;
  const before = last.slice(0, at).filter(part => part.type !== 'universal');
  return choices.map(choice => {
    let extra = makeUp(weigh(choice), weight),
      own = choice.filter(part => part.type !== 'universal');
    if (choice.some(isJoin)) own = [{ ...last[at], selectors: [choice] }];
    if (!extra) {
      own = [{ ...last[at], kind: 'where', selectors: [choice] }]; // weighs nothing
      extra = makeUp([0, 0, 0], weight);
    }
    return [...selector.slice(0, start), ...own, ...before, ...extra, ...last.slice(at + 1)];
  });
}
/* a choice inside a choice comes out as another choice, so go on until there is none left */
const allOut = selector => {
  const out = writeOut(selector);
  return out ? out.flatMap(allOut) : [selector];
};

const quickSelectors = {
  Selector(selector) {
    const out = allOut(selector);
    return out.length > 1 ? out : undefined;
  },
};
module.exports = { quickSelectors };
