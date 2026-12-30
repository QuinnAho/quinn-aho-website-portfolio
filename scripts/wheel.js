// one scroll gesture makes one move: hero to intro, or page to page.
// without this a gentle scroll isn't far enough to reach the next screen and snaps straight back
const QUIET_MS = 120;   // a pause this long means a new gesture
const REPEAT_MS = 1200; // or keep moving this often while the wheel keeps spinning

const scrollsFreely = matchMedia('(max-height: 520px)'); // same limit as in styles.css

export function startWheel(hero, intro, pageArea, pager) {
  let lastEvent = 0;
  let lastMove = 0;

  addEventListener('wheel', event => {
    const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY); // trackpads page sideways by themselves
    if (sideways || event.ctrlKey || scrollsFreely.matches || document.querySelector('dialog[open]')) return;
    event.preventDefault();

    const now = performance.now();
    const sameGesture = now - lastEvent < QUIET_MS && now - lastMove < REPEAT_MS;
    lastEvent = now;
    if (sameGesture) return;
    lastMove = now;

    const step = Math.sign(event.deltaY);
    const onHero = scrollY < intro.offsetTop / 2;
    if (onHero) {
      if (step > 0) intro.scrollIntoView();
      return;
    }
    const turned = pageArea.contains(event.target) && pager.turn(step);
    if (!turned && step < 0) hero.scrollIntoView();
  }, { passive: false });
}
