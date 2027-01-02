/* the saved island's shared store, small: entries are kept for as long as the test runs */
function islandStore() {
  const entries = new Map();
  const store = { entries, open: true, read: 0 };
  store.answer = route => {
    const request = route.request();
    if (!store.open) return route.abort();
    const reply = body =>
      route.fulfill({
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
        body: JSON.stringify(body),
      });
    if (request.url().includes(':runQuery')) {
      const { where } = JSON.parse(request.postData()).structuredQuery;
      const since = where ? Number(where.fieldFilter.value.integerValue) : 0;
      const found = [...entries.values()].filter(entry => Number(entry.fields.at.integerValue) >= since);
      store.read += found.length;
      return reply(found.map(document => ({ document })));
    }
    if (request.method() === 'POST') {
      entries.set(new URL(request.url()).searchParams.get('documentId'), JSON.parse(request.postData()));
      return reply({});
    }
    store.read += entries.size;
    return reply({ documents: [...entries.values()] });
  };
  return store;
}
module.exports = { islandStore };
