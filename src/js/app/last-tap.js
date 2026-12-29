/* time of the last click on anything actionable (boardZoom ignores a double-tap that follows one) */
document.addEventListener(
  'click',
  event => {
    const target = event.target;
    if (target && target.closest && target.closest('[data-act],button,a,input,select,summary,label'))
      window.boardTouchedAt = performance.now();
  },
  true,
);
