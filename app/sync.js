// Sends queued changes to your Google Sheet. Logging never waits for this: if
// the phone is offline the changes stay queued and are retried.
const Sync = (() => {
  const BATCH = 100;
  const RETRY_MS = 60 * 1000;
  let running = null;
  let problem = '';
  let listener = () => {};

  // The token is only ever sent to Google (or to a test server on this computer).
  const allowed = (url) =>
    /^https:\/\/script\.google\.com\/.+\/exec$/.test(url) ||
    /^http:\/\/(localhost|127\.0\.0\.1):\d+\//.test(url);

  async function call(body) {
    const config = Store.getSyncConfig();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      // A plain text body keeps this a "simple" request, which Apps Script requires.
      const response = await fetch(config.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...body, token: config.token }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error === 'token' ? 'wrong token' : 'the Sheet refused');
      return result;
    } catch (e) {
      if (e.message === 'wrong token' || e.message === 'the Sheet refused') throw e;
      throw new Error('cannot reach the Sheet');
    } finally {
      clearTimeout(timer);
    }
  }

  async function send() {
    try {
      let batch = Store.getOutbox().slice(0, BATCH);
      while (batch.length && Store.getSyncConfig()) {
        await call({ action: 'sync', ops: batch });
        Store.dropFromOutbox(batch.map((op) => op.opId));
        batch = Store.getOutbox().slice(0, BATCH);
      }
      problem = '';
    } catch (e) {
      problem = e.message;
    }
  }

  // Safe to call at any time; only one send runs at once.
  function flush() {
    if (!Store.getSyncConfig() || !Store.getOutbox().length) {
      listener();
      return Promise.resolve();
    }
    if (!running) {
      running = send().finally(() => {
        running = null;
        listener();
      });
      listener();
    }
    return running;
  }

  // Bring sets from the Sheet onto this device. Returns how many were new.
  async function restore() {
    await flush();
    const result = await call({ action: 'list' });
    return Store.mergeSets(result.sets, result.deleted);
  }

  function status() {
    if (!Store.getSyncConfig()) return '';
    const waiting = Store.getOutbox().length;
    if (!waiting) return 'Sheet: up to date';
    const changes = `${waiting} ${waiting === 1 ? 'change' : 'changes'} waiting`;
    return problem ? `Sheet: ${changes} (${problem})` : `Sheet: ${changes}`;
  }

  window.addEventListener('online', flush);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) flush();
  });
  setInterval(flush, RETRY_MS);

  return { allowed, flush, restore, status, onChange: (fn) => { listener = fn; } };
})();
