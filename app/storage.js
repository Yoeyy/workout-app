// The only file that knows where data lives. A later Google Sheet sync
// belongs here (or behind these same functions), not in app.js.
//
// A logged set: { id, loggedAt (ISO string), exercise, weight (lb), reps }
const Store = (() => {
  const KEY = 'workout.sets.v1';

  function read() {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return [];
    try {
      const sets = JSON.parse(raw);
      if (Array.isArray(sets)) return sets;
    } catch (e) {
      // fall through to the backup below
    }
    // Keep unreadable data aside so the next save cannot destroy it.
    localStorage.setItem(`${KEY}.corrupt.${Date.now()}`, raw);
    localStorage.removeItem(KEY);
    return [];
  }

  function write(sets) {
    localStorage.setItem(KEY, JSON.stringify(sets));
  }

  return {
    // All sets for one exercise, oldest first.
    getSets(exercise) {
      return read().filter((s) => s.exercise === exercise);
    },

    addSet({ exercise, weight, reps }) {
      const set = {
        // not crypto.randomUUID: it is unavailable over plain http on a LAN address
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        loggedAt: new Date().toISOString(),
        exercise,
        weight,
        reps,
      };
      write([...read(), set]);
      return set;
    },

    removeSet(id) {
      write(read().filter((s) => s.id !== id));
    },
  };
})();
