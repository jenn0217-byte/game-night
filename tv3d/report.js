/* Made by tools/one-phone-screens.js from public/report.js. Do not edit here. */
/* Errors a game can carry on from are noted here instead of vanishing: once each in the console, and counted in
   window.problems for the tests and for Settings. Nothing is sent anywhere. */
window.problems = [];
window.report = error => {
  const what = String((error && error.message) || error);
  const known = problems.find(p => p.what === what);
  if (known) {
    known.times++;
    return;
  }
  if (problems.length >= 50) return;
  problems.push({ what, times: 1, stack: (error && error.stack) || '' });
  console.debug('[Lavi Games]', error);
};
addEventListener('error', ({ error, message }) => report(error || message));
addEventListener('unhandledrejection', ({ reason }) => report(reason));

// Runs one step that the rest can do without: when it fails, that is noted and the game goes on.
window.attempt = step => {
  try {
    step();
  } catch (error) {
    report(error);
  }
};
