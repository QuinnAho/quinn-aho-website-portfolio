// the messages that fade in and out in the header
const SHOW_MS = 3500;
const FADE_MS = 500; // matches the .guide transition in styles.css
const GAP_MS = 1000;

export function startGuide(box, { welcome, idle, reminders }) {
  const waiting = [...welcome];
  const done = new Set();
  let idleIndex = 0;
  let skipWait = () => {};

  const wait = ms => new Promise(resolve => {
    const timer = setTimeout(resolve, ms);
    skipWait = () => { clearTimeout(timer); resolve(); };
  });

  async function run() {
    for (;;) {
      box.textContent = waiting.shift() ?? idle[idleIndex++ % idle.length];
      box.classList.add('visible');
      await wait(SHOW_MS);
      box.classList.remove('visible');
      await new Promise(resolve => setTimeout(resolve, FADE_MS));
      if (!waiting.length) await wait(GAP_MS);
    }
  }
  run();

  // jumps the queue, so a reaction shows right after the thing it reacts to
  function say(text) {
    waiting.unshift(text);
    skipWait();
  }

  for (const { after, when, unless, text } of reminders) {
    setTimeout(() => {
      if ((!when || done.has(when)) && !done.has(unless)) waiting.push(text);
    }, after * 1000);
  }

  return {
    say,
    did(action, text) {
      done.add(action);
      if (text) say(text);
    },
  };
}
