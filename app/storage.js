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
  const REST = 'workout.rest.v1';     // when the current rest ends
  const ADVICE = 'workout.advice.v1'; // beginner card has been dismissed
  const ACTIVE = 'workout.active.v1'; // your own short lists, per slot
  const OUTBOX = 'workout.outbox.v1'; // changes not yet sent to the Sheet
  const SYNC = 'workout.sync.v1';     // Sheet address and token, this device only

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
  const readOutbox = () => read(OUTBOX, [], Array.isArray);
  const readSync = () => read(SYNC, null, (v) => v !== null && typeof v.url === 'string');
  const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  function queue(ops) {
    write(OUTBOX, [...readOutbox(), ...ops.map((op) => ({ opId: newId(), ...op }))]);
  }

  return {
    // All sets, oldest first.
    getSets() {
      return readSets();
    },

    addSet({ exercise, weight, reps }) {
      const set = {
        // not crypto.randomUUID: it is unavailable over plain http on a LAN address
        id: newId(),
        loggedAt: new Date().toISOString(),
        exercise,
        weight,
        reps,
      };
      write(SETS, [...readSets(), set]);
      // Without a Sheet there is nothing to queue: connecting one sends every set.
      if (readSync()) queue([{ type: 'put', set }]);
      return set;
    },

    removeSet(id) {
      write(SETS, readSets().filter((s) => s.id !== id));
      // Always queued, so an undo made while disconnected still reaches the Sheet.
      queue([{ type: 'delete', id }]);
    },

    // Add sets from the Sheet and drop ones undone elsewhere. Returns the number added.
    mergeSets(incoming, deleted) {
      const undone = new Set([
        ...deleted,
        ...readOutbox().filter((op) => op.type === 'delete').map((op) => op.id),
      ]);
      const mine = readSets().filter((s) => !undone.has(s.id));
      const known = new Set(mine.map((s) => s.id));
      const added = incoming.filter((s) => !known.has(s.id) && !undone.has(s.id));
      write(SETS, [...mine, ...added].sort((a, b) => a.loggedAt.localeCompare(b.loggedAt)));
      return added.length;
    },

    getOutbox() {
      return readOutbox();
    },

    dropFromOutbox(opIds) {
      write(OUTBOX, readOutbox().filter((op) => !opIds.includes(op.opId)));
    },

    getSyncConfig() {
      return readSync();
    },

    // Connecting queues every set, so earlier workouts reach the Sheet too.
    saveSyncConfig(config) {
      write(SYNC, config);
      queue(readSets().map((set) => ({ type: 'put', set })));
    },

    clearSyncConfig() {
      localStorage.removeItem(SYNC);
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

    getRest() {
      return read(REST, null, (v) => v !== null && typeof v.endsAt === 'number');
    },

    saveRest(rest) {
      write(REST, rest);
    },

    clearRest() {
      localStorage.removeItem(REST);
    },

    getAdviceSeen() {
      return read(ADVICE, false, (v) => typeof v === 'boolean');
    },

    setAdviceSeen() {
      write(ADVICE, true);
    },

    // Short lists changed from the defaults: { slotId or slotId:group: [names] }
    getActive() {
      return read(ACTIVE, {}, (v) => v !== null && typeof v === 'object' &&
        Object.values(v).every(Array.isArray));
    },

    saveActive(lists) {
      write(ACTIVE, lists);
    },

    clearActive() {
      localStorage.removeItem(ACTIVE);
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
