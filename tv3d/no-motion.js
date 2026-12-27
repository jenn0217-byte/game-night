/* one phone plays with swipes and buttons: the games must not find motion sensors */
'use strict';
(function () {
  try {
    window.DeviceMotionEvent = undefined;
  } catch (error) {
    report(error);
  }
  const listen = window.addEventListener;
  window.addEventListener = function (type, ...rest) {
    if (type !== 'devicemotion') return listen.call(this, type, ...rest);
  };
})();
