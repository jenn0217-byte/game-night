/* characters */
var GCTC = [0, 8, 12, 16, 4, 5, 7, 10],
  withinTime = (p, ms) =>
    Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, ms || 1500))]);
var GCOLS = ['#FF2D87', '#1F6BFF', '#5D2C14', '#1C1C22', '#FFE81A', '#138613', '#66F5FF', '#560891'],
  GCOLN = ['Pink', 'Blue', 'Brown', 'Black', 'Yellow', 'Green', 'Sky', 'Purple'];
