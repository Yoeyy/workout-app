(() => {
  const EXERCISE = 'Goblet Squat';
  const WEIGHT_STEP = 5;
  const START = { weight: 25, reps: 10 }; // used only before the first logged set

  const $ = (id) => document.getElementById(id);

  const last = Store.getSets(EXERCISE).at(-1) || START;
  let weight = last.weight;
  let reps = last.reps;

  // Local calendar day, so an evening workout does not roll over at UTC midnight.
  const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();
  const todaysSets = () => Store.getSets(EXERCISE).filter((s) => isToday(s.loggedAt));

  function render() {
    const all = Store.getSets(EXERCISE);
    const today = all.filter((s) => isToday(s.loggedAt));
    const previous = all.at(-1);

    $('exercise-name').textContent = EXERCISE;
    $('last-hint').textContent = previous
      ? `Last: ${previous.weight} lb × ${previous.reps}`
      : 'First time: set your weight and reps';
    $('weight').textContent = weight;
    $('reps').textContent = reps;
    $('weight-down').disabled = weight <= 0;
    $('reps-down').disabled = reps <= 1;

    $('count').textContent = `${today.length} ${today.length === 1 ? 'set' : 'sets'}`;
    $('sets').replaceChildren(...today.map((set, i) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      const detail = document.createElement('strong');
      name.textContent = `Set ${i + 1}`;
      detail.textContent = `${set.weight} lb × ${set.reps}`;
      li.append(name, detail);
      return li;
    }));
    $('undo').disabled = today.length === 0;
  }

  // Run a save and show a message if the browser refuses it.
  function save(action) {
    $('error').hidden = true;
    try {
      action();
    } catch (e) {
      $('error').textContent = 'Could not save. Check that the browser allows storage.';
      $('error').hidden = false;
    }
    render();
  }

  function adjust(dWeight, dReps) {
    weight = Math.max(0, weight + dWeight);
    reps = Math.max(1, reps + dReps);
    render();
  }

  $('weight-down').addEventListener('click', () => adjust(-WEIGHT_STEP, 0));
  $('weight-up').addEventListener('click', () => adjust(WEIGHT_STEP, 0));
  $('reps-down').addEventListener('click', () => adjust(0, -1));
  $('reps-up').addEventListener('click', () => adjust(0, 1));

  $('log').addEventListener('click', () => {
    save(() => Store.addSet({ exercise: EXERCISE, weight, reps }));
  });

  $('undo').addEventListener('click', () => {
    save(() => {
      const set = todaysSets().at(-1);
      if (set) Store.removeSet(set.id);
    });
  });

  // A home screen app can stay open overnight; refresh "today" when it returns.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) render();
  });

  render();
})();
