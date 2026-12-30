// Rest timer. It stores the time the rest ends, not a countdown, so it is still
// right after the phone locks or the app sits in the background.
const Rest = (() => {
  const FORGET_MS = 5 * 60 * 1000; // hide "rest over" after this long
  const $ = (id) => document.getElementById(id);
  let audio = null;
  let lock = null;
  let announced = 0; // end time already beeped for

  // Browsers only allow sound that was set up during a tap.
  function unlockSound() {
    try {
      audio = audio ?? new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
    } catch (e) { /* no sound; the screen still changes */ }
  }

  function beep() {
    navigator.vibrate?.([200, 100, 200]); // not available on iPhone
    if (!audio) return;
    [0, 0.25, 0.5].forEach((delay) => {
      const tone = audio.createOscillator();
      tone.frequency.value = 880;
      tone.connect(audio.destination);
      tone.start(audio.currentTime + delay);
      tone.stop(audio.currentTime + delay + 0.15);
    });
  }

  // Ask the screen to stay on while resting, where the browser supports it.
  async function keepAwake(wanted) {
    try {
      if (wanted && !lock && !document.hidden && navigator.wakeLock) {
        lock = 'asking';
        lock = await navigator.wakeLock.request('screen');
        lock.addEventListener('release', () => { lock = null; });
      } else if (!wanted && lock?.release) {
        await lock.release();
        lock = null;
      }
    } catch (e) {
      lock = null;
    }
  }

  function show() {
    let rest = Store.getRest();
    if (rest && Date.now() - rest.endsAt > FORGET_MS) {
      Store.clearRest();
      rest = null;
    }
    const left = rest ? Math.max(0, Math.ceil((rest.endsAt - Date.now()) / 1000)) : 0;
    $('rest').hidden = !rest;
    document.body.classList.toggle('resting', Boolean(rest));
    keepAwake(left > 0);
    if (!rest) return;

    $('rest').classList.toggle('over', left === 0);
    $('rest-label').textContent = left ? 'Rest' : 'Rest over';
    $('rest-time').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (!left && announced !== rest.endsAt) {
      announced = rest.endsAt;
      // no late beep when you come back long after it ended
      if (Date.now() - rest.endsAt < 3000) beep();
    }
  }

  function start(seconds) {
    unlockSound();
    Store.saveRest({ endsAt: Date.now() + seconds * 1000 });
    show();
  }

  function stop() {
    Store.clearRest();
    show();
  }

  $('rest-more').addEventListener('click', () => {
    const rest = Store.getRest();
    if (!rest) return;
    unlockSound();
    Store.saveRest({ endsAt: Math.max(rest.endsAt, Date.now()) + 30 * 1000 });
    show();
  });
  $('rest-skip').addEventListener('click', stop);
  document.addEventListener('visibilitychange', show);
  setInterval(show, 250);

  return { start, stop, show };
})();
