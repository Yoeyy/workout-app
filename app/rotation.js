// Which exercise each slot serves. No storage and no screen code in here.
const Rotation = (() => {
  const visible = (slot, hidden) => slot.exercises.filter((e) => !hidden.includes(e.name));

  // Prefer what was not in the last workout, then whatever was done longest ago
  // (never done counts as oldest). Ties are shuffled.
  function pick(slot, { hidden, sets, history }) {
    let options = visible(slot, hidden);

    // Push and pull take turns: deal the group not done most recently.
    if (slot.alternate) {
      const groupOf = Object.fromEntries(slot.exercises.map((e) => [e.name, e.group]));
      const last = sets.filter((s) => s.exercise in groupOf).at(-1);
      const want = last && groupOf[last.exercise] === 'push' ? 'pull' : 'push';
      const wanted = options.filter((e) => e.group === want);
      if (wanted.length) options = wanted;
    }

    // An "every: N" exercise waits for N - 1 workouts without it.
    const due = options.filter((e) => !e.every || (history.length >= 3 &&
      !history.slice(1 - e.every).some((w) => w.done.includes(e.name))));
    if (due.length) options = due;

    const previous = history.at(-1)?.done ?? [];
    const fresh = options.filter((e) => !previous.includes(e.name));
    const pool = fresh.length ? fresh : options;

    const lastDone = (name) => {
      const fromSets = sets.filter((s) => s.exercise === name).map((s) => s.loggedAt);
      const fromHistory = history.filter((w) => w.done.includes(name)).map((w) => w.startedAt);
      return [...fromSets, ...fromHistory].sort().at(-1) ?? '';
    };

    const oldest = pool.map((e) => lastDone(e.name)).sort()[0];
    const ties = pool.filter((e) => lastDone(e.name) === oldest);
    return ties[Math.floor(Math.random() * ties.length)];
  }

  // The next visible exercise in the slot after `name`, wrapping around.
  function next(slot, name, hidden) {
    const all = slot.exercises;
    const from = all.findIndex((e) => e.name === name);
    for (let step = 1; step <= all.length; step++) {
      const candidate = all[(from + step) % all.length];
      if (!hidden.includes(candidate.name)) return candidate;
    }
    return null;
  }

  return { visible, pick, next };
})();
