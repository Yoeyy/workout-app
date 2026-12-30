// Which exercise each slot serves. No storage and no screen code in here.
const Rotation = (() => {
  const MIN = 2;
  const MAX = 3;

  // Upper body keeps a separate short list for push and for pull.
  const groupsOf = (slot) => (slot.alternate ? ['push', 'pull'] : [null]);
  const keyOf = (slot, group) => (group ? `${slot.id}:${group}` : slot.id);
  const library = (slot, group) => slot.exercises.filter((e) => !group || e.group === group);

  // The names in one short list: the saved choice (or the defaults) without the
  // ones the gym lacks, topped up from the library if fewer than 2 are left.
  function chosen(slot, group, { hidden, saved }) {
    const usable = library(slot, group).map((e) => e.name).filter((n) => !hidden.includes(n));
    const wanted = saved[keyOf(slot, group)] ?? slot.defaults;
    const names = wanted.filter((n) => usable.includes(n)).slice(0, MAX);
    for (const name of usable) {
      if (names.length >= MIN) break;
      if (!names.includes(name)) names.push(name);
    }
    return names;
  }

  // Every exercise the workouts may draw from, in library order.
  function active(slot, lists) {
    const names = groupsOf(slot).flatMap((group) => chosen(slot, group, lists));
    return slot.exercises.filter((e) => names.includes(e.name));
  }

  // Prefer what was not in the last workout, then whatever was done longest ago
  // (never done counts as oldest). Ties are shuffled.
  function pick(slot, { hidden, saved, sets, history }) {
    let options = active(slot, { hidden, saved });

    // Push and pull take turns: deal the group not done most recently.
    if (slot.alternate) {
      const groupOf = Object.fromEntries(slot.exercises.map((e) => [e.name, e.group]));
      const last = sets.filter((s) => s.exercise in groupOf).at(-1);
      const want = last && groupOf[last.exercise] === 'push' ? 'pull' : 'push';
      const wanted = options.filter((e) => e.group === want);
      if (wanted.length) options = wanted;
    }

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

  // The next active exercise after `name` in library order, wrapping around.
  function next(slot, name, lists) {
    const names = active(slot, lists).map((e) => e.name);
    const all = slot.exercises;
    const from = all.findIndex((e) => e.name === name);
    for (let step = 1; step <= all.length; step++) {
      const candidate = all[(from + step) % all.length];
      if (candidate.name !== name && names.includes(candidate.name)) return candidate;
    }
    return null;
  }

  return { MIN, MAX, groupsOf, keyOf, library, chosen, active, pick, next };
})();
