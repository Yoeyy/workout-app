(() => {
  const WEIGHT_STEP = 5;
  // A workout left unfinished this long is closed, so the next visit starts fresh.
  const LAPSE_MS = 4 * 60 * 60 * 1000;

  const $ = (id) => document.getElementById(id);
  // Unsaved +/- changes per exercise, so switching cards does not lose them.
  const drafts = {};
  // "How to" tab: which exercise it is open for, if any.
  let howFor = null;
  let adviceOpen = false;
  let editing = false;
  // Choosing a library exercise: { slotId, group, out, missing }, or null.
  let choosing = null;

  const exerciseIn = (slot, name) => slot.exercises.find((e) => e.name === name);

  // Sets logged during this workout.
  const workoutSets = (workout) =>
    Store.getSets().filter((s) => s.loggedAt >= workout.startedAt);

  // What the short lists are built from.
  const lists = () => ({ hidden: Store.getHidden(), saved: Store.getActive() });

  function setList(slot, group, names) {
    Store.saveActive({ ...Store.getActive(), [Rotation.keyOf(slot, group)]: names });
  }

  function pickFor(slot) {
    return Rotation.pick(slot, {
      ...lists(),
      sets: Store.getSets(),
      history: Store.getHistory(),
    });
  }

  // Record a workout in history (only if something was logged) and close it.
  function finish(workout) {
    const done = [...new Set(workoutSets(workout).map((s) => s.exercise))];
    if (done.length) Store.addHistory({ startedAt: workout.startedAt, done });
    Store.clearWorkout();
    Rest.stop();
    Object.keys(drafts).forEach((name) => delete drafts[name]);
  }

  // The workout in progress, repaired if the deck file changed underneath it.
  function currentWorkout() {
    const workout = Store.getWorkout();
    if (!workout) return null;
    if (Date.now() - Date.parse(workout.activeAt) > LAPSE_MS) {
      finish(workout);
      return null;
    }
    const hidden = Store.getHidden();
    let changed = false;
    // A workout started with an older card layout: carry its exercises across.
    const before = { ...workout.picks };
    const logged = new Set(workoutSets(workout).map((s) => s.exercise));
    const carried = (slot) => {
      const names = Object.values(before).filter((n) => exerciseIn(slot, n) && !hidden.includes(n));
      const current = Rotation.active(slot, lists()).map((e) => e.name);
      return names.find((n) => logged.has(n)) ?? names.find((n) => current.includes(n));
    };
    Object.keys(before).forEach((id) => {
      if (DECK.slots.some((s) => s.id === id)) return;
      delete workout.picks[id];
      workout.slot = 0;
      changed = true;
    });
    DECK.slots.forEach((slot) => {
      const name = workout.picks[slot.id];
      const inUse = logged.has(name) || Rotation.active(slot, lists()).some((e) => e.name === name);
      if (exerciseIn(slot, name) && !hidden.includes(name) && inUse) return;
      const replacement = carried(slot) ?? pickFor(slot)?.name ?? null;
      if (replacement !== (name ?? null)) {
        workout.picks[slot.id] = replacement;
        changed = true;
      }
    });
    if (!DECK.slots[workout.slot]) {
      workout.slot = 0;
      changed = true;
    }
    if (changed) Store.saveWorkout(workout);
    return workout;
  }

  // The card on screen: its slot, exercise and the weight/reps being dialled in.
  function card(workout) {
    const slot = DECK.slots[workout.slot];
    const exercise = exerciseIn(slot, workout.picks[slot.id]);
    if (!exercise) return { slot, exercise: null };
    const previous = Store.getSets().filter((s) => s.exercise === exercise.name).at(-1);
    const source = drafts[exercise.name] ?? previous ?? exercise;
    return { slot, exercise, previous, weight: source.weight, reps: source.reps };
  }

  function setRows(sets) {
    return sets.map((set, i) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      const detail = document.createElement('strong');
      name.textContent = `Set ${i + 1}`;
      detail.textContent = `${set.weight} lb × ${set.reps}`;
      li.append(name, detail);
      return li;
    });
  }

  function howSections(how) {
    if (!how) return [document.createTextNode('No instructions for this one yet.')];
    return [['Set up', how.setup], ['Move', how.move], ['Avoid', how.avoid]].flatMap(([title, lines]) => {
      const heading = document.createElement('h3');
      heading.textContent = title;
      const list = document.createElement('ul');
      list.append(...lines.map((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        return li;
      }));
      return [heading, list];
    });
  }

  function showView(exercise) {
    const how = howFor === exercise.name;
    if (!how) howFor = null; // a different exercise always opens on Log
    $('how-panel').hidden = !how;
    $('log-panel').hidden = how;
    $('view-log').setAttribute('aria-pressed', String(!how));
    $('view-how').setAttribute('aria-pressed', String(how));
    if (how) $('how-panel').replaceChildren(...howSections(exercise.how));
  }

  function renderStart() {
    const last = Store.getHistory().at(-1);
    $('last-workout').textContent = last
      ? `Last workout: ${new Date(last.startedAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`
      : 'Legs first, then core and upper body.';
  }

  function renderWorkout(workout) {
    const logged = workoutSets(workout);
    const { slot, exercise, previous, weight, reps } = card(workout);
    const setsFor = (name) => logged.filter((s) => s.exercise === name);

    $('tabs').replaceChildren(...DECK.slots.map((s, i) => {
      const count = setsFor(workout.picks[s.id]).length;
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = count >= DECK.target.sets ? 'tab done' : 'tab';
      tab.setAttribute('aria-current', String(i === workout.slot));
      const title = document.createElement('span');
      const progress = document.createElement('small');
      title.textContent = s.label;
      progress.textContent = s.optional && !count ? 'optional' : `${count}/${DECK.target.sets}`;
      tab.append(title, progress);
      tab.addEventListener('click', () => goTo(i));
      return tab;
    }));

    $('card').hidden = !exercise;
    $('empty').hidden = Boolean(exercise);
    const sets = exercise ? setsFor(exercise.name) : [];
    $('sets').replaceChildren(...setRows(sets));
    $('undo').disabled = sets.length === 0;
    const following = DECK.slots[workout.slot + 1];
    $('next').hidden = !following;
    $('next').textContent = following?.optional ? 'Add a third leg exercise (optional)' : 'Next exercise';
    $('optional-hint').hidden = !slot.optional;
    $('count').textContent = sets.length > DECK.target.sets
      ? `${sets.length} sets`
      : `${sets.length} of ${DECK.target.sets} sets`;
    if (!exercise) return;

    $('exercise-name').textContent = exercise.name;
    showView(exercise);
    $('target').textContent = `Start with ${DECK.target.sets} sets of ${DECK.target.reps}, build to ${DECK.target.buildTo}`;
    $('note').textContent = exercise.note ?? '';
    $('note').hidden = !exercise.note;
    $('last-hint').textContent = previous
      ? `Last: ${previous.weight} lb × ${previous.reps}`
      : 'First time: adjust to a weight you can control';
    $('weight').textContent = weight;
    $('reps').textContent = reps;
    $('weight-down').disabled = weight <= 0;
    $('reps-down').disabled = reps <= 1;

    $('swap').disabled = !Rotation.next(slot, exercise.name, lists());
    const hidden = Store.getHidden();
    $('missing').disabled = !Rotation.library(slot, exercise.group)
      .some((e) => e.name !== exercise.name && !hidden.includes(e.name));
  }

  function render() {
    const workout = currentWorkout();
    // The beginner card comes before the first exercise, and on request.
    const advice = adviceOpen || Boolean(workout && !Store.getAdviceSeen());
    if (workout) editing = false;
    $('advice').hidden = !advice;
    $('chooser').hidden = advice || !choosing;
    $('edit-screen').hidden = advice || Boolean(choosing) || !editing;
    $('start-screen').hidden = advice || Boolean(choosing) || editing || Boolean(workout);
    $('workout-screen').hidden = advice || Boolean(choosing) || !workout;
    if (workout) renderWorkout(workout);
    else renderStart();
    if (editing) renderEdit();
    if (choosing) renderChooser();
    Rest.show();
  }

  // Run a change and show a message if the browser refuses to save it.
  function save(action) {
    $('error').hidden = true;
    try {
      action();
      render();
      Sync.flush();
    } catch (e) {
      console.error(e);
      $('error').hidden = false;
    }
  }

  const message = (text) => { $('sync-message').textContent = text; };

  // Show the saved Sheet connection (only when it changes, so typing is not overwritten).
  function fillSyncForm() {
    const config = Store.getSyncConfig();
    $('sync-url').value = config?.url ?? '';
    $('sync-token').value = config?.token ?? '';
    $('restore').disabled = !config;
    $('disconnect').disabled = !config;
  }

  // Change the workout in progress and note that it is still being used.
  function update(change) {
    save(() => {
      const workout = currentWorkout();
      if (!workout) return;
      change(workout);
      workout.activeAt = new Date().toISOString();
      Store.saveWorkout(workout);
    });
  }

  const goTo = (index) => update((workout) => { workout.slot = index; });

  function setHidden(name, hide) {
    const others = Store.getHidden().filter((n) => n !== name);
    Store.saveHidden(hide ? [...others, name] : others);
  }

  function adjust(dWeight, dReps) {
    update((workout) => {
      const { exercise, weight, reps } = card(workout);
      drafts[exercise.name] = {
        weight: Math.max(0, weight + dWeight),
        reps: Math.max(1, reps + dReps),
      };
    });
  }

  function swapCard(workout) {
    const slot = DECK.slots[workout.slot];
    const replacement = Rotation.next(slot, workout.picks[slot.id], lists());
    if (replacement) workout.picks[slot.id] = replacement.name;
  }

  function open(choice) {
    choosing = choice;
    render();
    scrollTo(0, 0);
  }

  // Put `name` (or nothing) where the chosen exercise was.
  function choose(name) {
    const { slotId, group, out, missing } = choosing;
    const slot = DECK.slots.find((s) => s.id === slotId);
    save(() => {
      const names = Rotation.chosen(slot, group, lists()).filter((n) => n !== out);
      if (name) names.push(name);
      if (missing) setHidden(out, true);
      setList(slot, group, names);
      choosing = null;
      const workout = missing && Store.getWorkout();
      if (workout) {
        const left = Rotation.chosen(slot, group, lists());
        workout.picks[slotId] = name ?? left[0] ?? null;
        workout.activeAt = new Date().toISOString();
        Store.saveWorkout(workout);
      }
    });
  }

  function button(text, className, onClick) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.textContent = text;
    element.addEventListener('click', onClick);
    return element;
  }

  function text(tag, content, className = '') {
    const element = document.createElement(tag);
    element.textContent = content;
    element.className = className;
    return element;
  }

  function renderChooser() {
    const { slotId, group, out, missing } = choosing;
    const slot = DECK.slots.find((s) => s.id === slotId);
    const current = Rotation.chosen(slot, group, lists());
    const hidden = Store.getHidden();
    const options = Rotation.library(slot, group)
      .filter((e) => !current.includes(e.name) && e.name !== out && !hidden.includes(e.name));

    $('chooser-title').textContent = out ? `Replace ${out}` : 'Add an exercise';
    $('chooser-options').replaceChildren(...options.map((e) => {
      const item = button(e.name, 'wide', () => choose(e.name));
      return item;
    }));
    if (!options.length) {
      $('chooser-options').append(text('p', 'Nothing else is left in this library.', 'hint'));
    }
    // A list may shrink only while it still has 2.
    const canDrop = missing && (current.filter((n) => n !== out).length >= Rotation.MIN || !options.length);
    $('chooser-drop').hidden = !canDrop;
  }

  function renderEdit() {
    const hidden = Store.getHidden();
    $('edit-lists').replaceChildren(...DECK.slots.flatMap((slot) =>
      Rotation.groupsOf(slot).map((group) => {
        const box = document.createElement('fieldset');
        const names = Rotation.chosen(slot, group, lists());
        box.append(text('legend', group ? `Upper body: ${group}` : slot.title));
        names.forEach((name) => {
          const row = text('div', '', 'edit-row');
          row.append(text('span', name));
          row.append(button('Swap', 'small', () => open({ slotId: slot.id, group, out: name })));
          if (names.length > Rotation.MIN) {
            row.append(button('Remove', 'small', () => {
              save(() => setList(slot, group, names.filter((n) => n !== name)));
            }));
          }
          box.append(row);
        });
        if (names.length < Rotation.MAX) {
          box.append(button('+ Add from library', 'link', () => open({ slotId: slot.id, group, out: null })));
        }
        Rotation.library(slot, group).filter((e) => hidden.includes(e.name)).forEach((e) => {
          const row = text('div', '', 'edit-row');
          row.append(text('span', `Not at my gym: ${e.name}`, 'muted'));
          row.append(button('Restore', 'small', () => save(() => setHidden(e.name, false))));
          box.append(row);
        });
        return box;
      })));
  }

  $('start').addEventListener('click', () => {
    save(() => {
      const now = new Date().toISOString();
      const picks = Object.fromEntries(DECK.slots.map((s) => [s.id, pickFor(s)?.name ?? null]));
      Store.saveWorkout({ startedAt: now, activeAt: now, picks, slot: 0 });
    });
  });

  $('show-advice').addEventListener('click', () => {
    adviceOpen = true;
    render();
  });
  $('advice-done').addEventListener('click', () => {
    adviceOpen = false;
    save(() => Store.setAdviceSeen());
  });

  $('view-log').addEventListener('click', () => {
    howFor = null;
    render();
  });
  $('view-how').addEventListener('click', () => {
    howFor = $('exercise-name').textContent;
    render();
  });

  $('weight-down').addEventListener('click', () => adjust(-WEIGHT_STEP, 0));
  $('weight-up').addEventListener('click', () => adjust(WEIGHT_STEP, 0));
  $('reps-down').addEventListener('click', () => adjust(0, -1));
  $('reps-up').addEventListener('click', () => adjust(0, 1));

  $('log').addEventListener('click', () => {
    update((workout) => {
      const { exercise, weight, reps } = card(workout);
      Store.addSet({ exercise: exercise.name, weight, reps });
      delete drafts[exercise.name];
      Rest.start(DECK.restSeconds);
    });
  });

  $('undo').addEventListener('click', () => {
    update((workout) => {
      const { exercise } = card(workout);
      const set = workoutSets(workout).filter((s) => s.exercise === exercise.name).at(-1);
      if (set) {
        Store.removeSet(set.id);
        Rest.stop();
      }
    });
  });

  $('swap').addEventListener('click', () => update(swapCard));

  // Nothing changes until a replacement is picked.
  $('missing').addEventListener('click', () => {
    const workout = currentWorkout();
    if (!workout) return;
    const { slot, exercise } = card(workout);
    open({ slotId: slot.id, group: exercise.group ?? null, out: exercise.name, missing: true });
  });

  $('edit').addEventListener('click', () => {
    editing = true;
    render();
    scrollTo(0, 0);
  });
  $('edit-done').addEventListener('click', () => {
    editing = false;
    render();
  });
  $('edit-reset').addEventListener('click', () => save(() => Store.clearActive()));
  $('chooser-drop').addEventListener('click', () => choose(null));
  $('chooser-cancel').addEventListener('click', () => open(null));

  $('next').addEventListener('click', () => update((workout) => { workout.slot += 1; }));

  $('finish').addEventListener('click', () => {
    save(() => {
      const workout = currentWorkout();
      if (workout) finish(workout);
    });
  });

  $('sync-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const url = $('sync-url').value.trim();
    const token = $('sync-token').value.trim();
    if (!Sync.allowed(url)) {
      message('That is not an Apps Script web app address. It starts with https://script.google.com/ and ends with /exec.');
      return;
    }
    save(() => Store.saveSyncConfig({ url, token }));
    fillSyncForm();
    message('Saved. Sending your sets…');
    Sync.flush().then(() => message(Sync.status()));
  });

  $('restore').addEventListener('click', async () => {
    message('Getting sets…');
    try {
      const added = await Sync.restore();
      render();
      message(`Added ${added} ${added === 1 ? 'set' : 'sets'} from the Sheet.`);
    } catch (e) {
      message(`Could not get sets: ${e.message}.`);
    }
  });

  $('disconnect').addEventListener('click', () => {
    save(() => Store.clearSyncConfig());
    fillSyncForm();
    message('Disconnected. Your sets are still on this device.');
  });

  Sync.onChange(() => { $('sync-status').textContent = Sync.status(); });

  // Offline support. Browsers only allow it over https or on this computer.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn(e));
  }
  // Ask the browser not to clear saved sets when space runs low.
  navigator.storage?.persist?.().catch(() => {});

  // A home screen app can stay open overnight; refresh when it returns.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) render();
  });

  fillSyncForm();
  render();
  Sync.flush();
})();
