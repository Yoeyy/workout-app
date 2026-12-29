// The only file that knows where data lives. A later Google Sheet sync
// belongs here (or behind these same functions), not in app.js.
//
// A logged set: { id, loggedAt (ISO string), exercise, weight (lb), reps }
// A workout:    { startedAt, activeAt (ISO), picks: { slotId: name }, slot }
const Store = (() => {
  const SETS = 'workout.sets.v1';
  const CURRENT = 'workout.current.v1';
  const HISTORY = 'workout.history.v1';
  const HIDDEN = 'workout.hidden.v1';

  function read(key, fallback, isValid) {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    try {
      const value = JSON.parse(raw);
      if (isValid(value)) return value;
    } catch (e) {
      // fall through to the backup below
    }
    // Keep unreadable data aside so the next save cannot destroy it.
    localStorage.setItem(`${key}.corrupt.${Date.now()}`, raw);
    localStorage.removeItem(key);
    return fallback;
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const readSets = () => read(SETS, [], Array.isArray);

  return {
    // All sets, oldest first.
    getSets() {
      return readSets();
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
      write(SETS, [...readSets(), set]);
      return set;
    },

    removeSet(id) {
      write(SETS, readSets().filter((s) => s.id !== id));
    },

    // The workout in progress, or null.
    getWorkout() {
      return read(CURRENT, null, (v) => v !== null && typeof v.picks === 'object');
    },

    saveWorkout(workout) {
      write(CURRENT, workout);
    },

    clearWorkout() {
      localStorage.removeItem(CURRENT);
    },

    // Finished workouts, oldest first.
    getHistory() {
      return read(HISTORY, [], Array.isArray);
    },

    addHistory(entry) {
      write(HISTORY, [...this.getHistory(), entry]);
    },

    // Names of exercises the gym does not have.
    getHidden() {
      return read(HIDDEN, [], Array.isArray);
    },

    saveHidden(names) {
      write(HIDDEN, names);
    },
  };
})();
