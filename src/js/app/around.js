/* Adding a step around a shared function.
   A screen or a game that needs something done before or after, say, every render adds a step:

     around(render, (next, ...args) => { before(); const out = next(...args); after(); return out; });

   The newest step runs first. around() hands back what it wraps, for a step that calls it later.
   The function itself opts in: function render(...args) { return throughSteps(render, drawScreen, args); } */
function around(fn, step) {
  const steps = (fn.steps = fn.steps || []);
  const below = steps.length;
  steps.push(step);
  return (...args) => runFrom(fn, below, args);
}
/* the same for a function that belongs to an object, such as the after() of one game: addStep(G.clue, 'after', step) */
function addStep(owner, name, step) {
  const before = owner[name];
  owner[name] = function (...args) {
    return step((...next) => before?.apply(this, next), ...args);
  };
}
function runFrom(fn, count, args) {
  if (!count) return fn.base(...args);
  return fn.steps[count - 1]((...next) => runFrom(fn, count - 1, next), ...args);
}
function throughSteps(fn, base, args) {
  fn.base = base;
  return runFrom(fn, fn.steps ? fn.steps.length : 0, args);
}
