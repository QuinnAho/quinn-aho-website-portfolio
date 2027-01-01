// starts everything and connects the parts to each other
import { home, sections, guide as messages } from '../content.js';
import { renderSite } from './render.js';
import { startPager } from './intro-pages.js';
import { startWheel } from './wheel.js';
import { startCube } from './intro-cube.js';
import { startSheets } from './sheets.js';
import { startSideNav } from './side-nav.js';
import { startGuide } from './dynamic-guide.js';

const hero = document.getElementById('hero');
const intro = document.getElementById('intro');

renderSite(home, sections);
startSideNav();

const guide = startGuide(document.getElementById('guide'), messages);

const pageArea = document.getElementById('pager');
const pager = startPager(pageArea, intro);
startWheel(hero, intro, pageArea, pager);

let showOnCube = () => {}; // filled in once the cube has loaded
pager.onChange = page => {
  showOnCube(page);
  if (page > 0) guide.did('paged');
};

startSheets(sections, {
  onOpen(section) {
    // so closing the sheet lands on the matching page
    intro.scrollIntoView();
    pager.goTo(sections.indexOf(section) + 1); // page 0 is home
    guide.did('opened', messages.onOpenSection);
    if (section.id === 'contact') guide.did('contacted');
  },
  onClose: () => guide.say(messages.onCloseSection),
});

// the visuals are extras: if webgl or the three.js download fails, the site still works.
// the cube is drawn inside the fluid when there is one, and on its own when there isn't
const fluid = import('./fluid-sim.js').catch(error => console.warn('fluid sim skipped:', error));
startCube(document.getElementById('intro-cube'), [home.icon, ...sections.map(section => section.icon)], pager.goTo, fluid)
  .then(cube => {
    cube.show(pager.current);
    showOnCube = cube.show;
  })
  .catch(error => {
    console.warn('cube skipped:', error);
    intro.classList.add('no-cube');
  });

// header messages that react to the visitor
document.querySelector('.scroll-cue').addEventListener('click', () => guide.say(messages.onExplore));
document.getElementById('resume').addEventListener('click', () => guide.say(messages.onResume));

let paintClicks = 0;
hero.addEventListener('pointerdown', () => {
  const message = messages.onPaint[++paintClicks];
  if (message) guide.say(message);
});

new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  intro.classList.add('seen');
  guide.did('explored', messages.onCube);
}, { threshold: 0.3 }).observe(intro);

// clips on the cards play while they're on screen. with motion turned down they wait for a press
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const onScreen = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) isIntersecting ? target.play().catch(() => {}) : target.pause();
}, { threshold: 0.25 });
for (const clip of document.querySelectorAll('video.card-media')) still ? clip.controls = true : onScreen.observe(clip);

document.getElementById('year').textContent = new Date().getFullYear();
