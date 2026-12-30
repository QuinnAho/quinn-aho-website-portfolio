// clicks through the whole site in a real browser: node tools/check.mjs
// needs node 22+ and chrome or edge. screenshots land in check-output/
import { mkdir, readFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { home, sections } from '../content.js';
import { launchBrowser, sleep } from './browser.mjs';
import { startServer } from './serve.mjs';

const OUTPUT = fileURLToPath(new URL('../check-output/', import.meta.url));
const BROWSERS_AT_ONCE = Math.max(2, Math.min(5, Math.floor(availableParallelism() / 3)));
const PHONE = { width: 390, height: 844, touch: true, scale: 2 };

const site = await startServer();
const results = [];
const expect = (name, passed, details = '') => results.push({ name, passed: Boolean(passed), details });
const same = (name, actual, wanted) => expect(name, JSON.stringify(actual) === JSON.stringify(wanted), `got ${JSON.stringify(actual)}, wanted ${JSON.stringify(wanted)}`);

const pageTitles = [home.title, ...sections.map(section => section.title)];
const activeTitle = `document.querySelector('.page.active .page-title')?.textContent`;
const settled = `(() => { const p = document.getElementById('pager'); return Math.abs(p.scrollLeft % p.clientWidth) < 2; })()`;
const cubeReady = `document.getElementById('intro-cube').width > 300 || document.querySelector('.no-cube')`;
// the 3d library is a big download from another site, so it gets longer than the usual wait
const waitForCube = page => page.waitFor(cubeReady, 20000);
const atIntro = `Math.abs(document.getElementById('intro').getBoundingClientRect().top) < 2`;
const atHero = `scrollY < 2`;
const boxOf = selector => `(() => { const b = document.querySelector('${selector}').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`;

// how much of each straight line is drawn, 0 to 1, in the order top, right, left
const linesDrawn = `(() => {
  const intro = document.getElementById('intro');
  return ['top', 'right', 'left'].map(side => {
    const box = document.querySelector('.frame-line-' + side).getBoundingClientRect();
    return side === 'top' ? box.width / intro.offsetWidth : box.height / intro.offsetHeight;
  });
})()`;
// drawn, and finished moving: measuring a line in its last few frames gave a false fail once
const allLinesDrawn = `${linesDrawn}.every(drawn => drawn > 0.99) && !document.getAnimations().some(animation => animation.effect.target.matches?.('.frame-line'))`;

// a sheet has finished sliding up and drawing the lines over its cards
const sheetIsStill = id => `(() => { const sheet = document.getElementById('${id}-sheet'); return sheet.open && !sheet.getAnimations({ subtree: true }).length; })()`;
// how many cards have no line over them, or one that stops short
const cardsMissingALine = id => `[...document.querySelectorAll('#${id}-sheet .card')].filter(card => {
  const line = getComputedStyle(card, '::before');
  return line.scale !== 'none' || !(parseFloat(line.width) >= card.clientWidth - 1);
}).length`;
// a section of full width cards with text on both sides, and a way to compare where the two sides ended up
const wideCards = sections.find(section => section.layout === 'stack' && section.cards.some(card => card.text || card.bullets || card.links));
const headingAndBody = (id, test) => `(${test})(...['.card-heading', '.card-body'].map(part => document.querySelector('#${id}-sheet .card:has(.card-body) ' + part).getBoundingClientRect()))`;

// each line should be 2px thick, flat against its screen edge, and as long as that edge
const lineProblems = `(() => {
  const screenWidth = document.documentElement.clientWidth;
  const introHeight = document.getElementById('intro').offsetHeight;
  const wanted = { top: [0, 0, screenWidth, 2], right: [screenWidth - 2, 0, 2, introHeight], left: [0, 0, 2, introHeight] };
  return Object.entries(wanted).flatMap(([side, box]) => {
    const { left, top, width, height } = document.querySelector('.frame-line-' + side).getBoundingClientRect();
    const got = [left, top, width, height].map(Math.round);
    return String(got) === String(box) ? [] : [side + ' line is at ' + got + ', wanted ' + box];
  });
})()`;

// anything wider than the screen, cut off, or overlapping between the parts of the intro screen
const layoutProblems = `(() => {
  const problems = [];
  if (document.documentElement.scrollWidth > innerWidth) problems.push('page scrolls sideways');
  const parts = ['#intro-cube', '.page.active', '.site-footer'].map(s => [s, document.querySelector(s)]).filter(([, e]) => e.offsetParent);
  const boxes = parts.map(([s, e]) => [s, e.getBoundingClientRect()]);
  boxes.forEach(([s, b], i) => {
    if (b.left < -1 || b.right > innerWidth + 1) problems.push(s + ' is wider than the screen');
    if (i && boxes[i - 1][1].bottom > b.top + 1) problems.push(boxes[i - 1][0] + ' overlaps ' + s);
  });
  const introHeight = document.getElementById('intro').offsetHeight;
  if (innerHeight > 520 && introHeight > innerHeight + 1) problems.push('intro is ' + (introHeight - innerHeight) + 'px taller than the screen');
  const page = document.querySelector('.page.active');
  if (page.scrollHeight > page.clientHeight + 1) problems.push('page text is cut off');
  return problems;
})()`;

async function goToIntro(page) {
  await page.run(`document.querySelector('.scroll-cue').click()`);
  return page.waitFor(atIntro);
}

const scenarios = {
  async 'arrow keys'(open) {
    const page = await open();
    expect('hero shows first', await page.waitFor(atHero));
    expect('fluid is drawing', await page.waitFor(`document.getElementById('fluid').width === innerWidth || document.getElementById('fluid').width > 1000`));
    await page.drag(300, 300, 700, 200);
    await page.drag(1000, 600, -700, -150);
    await sleep(600);
    await page.screenshot(`${OUTPUT}desktop-hero.png`);
    expect('scroll arrow goes to the intro', await goToIntro(page));
    same('window knows it scrolled', await page.run('scrollY > 0'), true);
    expect('cube loaded', await waitForCube(page) && !await page.run(`document.querySelector('.no-cube')`));
    for (let i = 1; i < pageTitles.length; i++) {
      await page.press('ArrowRight');
      expect(`right arrow reaches ${pageTitles[i]}`, await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[i])} && ${settled}`));
      await sleep(700); // lets the cube finish turning for the picture
      await page.screenshot(`${OUTPUT}desktop-page-${i}.png`);
    }
    for (let i = 1; i < pageTitles.length; i++) await page.press('ArrowLeft');
    expect('quick left presses add up, back to the first page', await page.waitFor(`${activeTitle} === ${JSON.stringify(home.title)} && ${settled}`));
    await page.waitFor(allLinesDrawn);
    same('desktop layout', await page.run(layoutProblems), []);
    await page.screenshot(`${OUTPUT}desktop-page-0.png`);
    expect('footer is on screen', await page.run(`document.querySelector('.site-footer').getBoundingClientRect().bottom <= innerHeight + 1`));
    return page;
  },

  async 'mouse wheel'(open) {
    const page = await open();
    await goToIntro(page);
    await page.wheel(720, 700, 120);
    expect('wheel turns one page', await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[1])} && ${settled}`));
    await sleep(400);
    same('wheel turns only one page', await page.run(activeTitle), pageTitles[1]);
    await page.wheel(720, 700, -120);
    await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[0])} && ${settled}`);
    await sleep(400);
    await page.wheel(720, 700, -100);
    expect('wheel up from the first page returns to the hero', await page.waitFor(atHero));
    await page.wheel(720, 500, 100);
    expect('one wheel notch reaches the intro', await page.waitFor(atIntro));
    await sleep(300);
    same('without also turning a page', await page.run(activeTitle), pageTitles[0]);
    await page.press('ArrowUp');
    await page.waitFor(atHero);
    await page.press('ArrowDown');
    expect('down arrow reaches the intro', await page.waitFor(atIntro));
    await page.press('ArrowUp');
    expect('up arrow returns to the hero', await page.waitFor(atHero));
    return page;
  },

  async 'lines'(open) {
    const page = await open();
    same('no lines before you get there', await page.run(linesDrawn), [0, 0, 0]);
    await goToIntro(page);
    expect('the top line draws first', await page.waitFor(`(([top, , left]) => top > 0.99 && left === 0)(${linesDrawn})`));
    expect('then the right one, before the left', await page.waitFor(`(([, right, left]) => right > 0.99 && left === 0)(${linesDrawn})`));
    expect('then the left one', await page.waitFor(allLinesDrawn));
    same('lines sit on the screen edges', await page.run(lineProblems), []);
    await page.run(`location.hash = '${sections[0].id}'`);
    await page.waitFor(`document.getElementById('${sections[0].id}-sheet').open`);
    same('an open sheet keeps the lines round it', await page.run(`getComputedStyle(document.getElementById('${sections[0].id}-sheet')).borderWidth`), '2px 2px 0px');
    return page;
  },

  async 'cube'(open) {
    const page = await open();
    await goToIntro(page);
    await waitForCube(page);
    await sleep(500);
    const { x, y } = await page.run(boxOf('#intro-cube'));
    // half a pi of drag is one face, and dragging left brings in the right hand face, which is page 1
    await page.drag(x + 70, y, -157, 0);
    expect('dragging the cube turns the page', await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[1])} && ${settled}`));
    await page.drag(x - 70, y, 157, 0);
    expect('dragging back returns', await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[0])} && ${settled}`));
    await page.drag(x, y, 6, 4);
    await sleep(500);
    same('a tiny drag stays put', await page.run(activeTitle), pageTitles[0]);
    return page;
  },

  async 'sheets'(open) {
    const page = await open();
    await goToIntro(page);
    same('closed sheets are out of the tab order', await page.run(`[...document.querySelectorAll('.sheet a, .sheet button')].filter(e => e.checkVisibility()).length`), 0);
    for (const [i, section] of sections.entries()) {
      await page.run(`document.querySelector('.page a[href="#${section.id}"]').click()`);
      expect(`${section.title} opens`, await page.waitFor(`document.getElementById('${section.id}-sheet').open`));
      same(`${section.title} has every card`, await page.run(`document.querySelectorAll('#${section.id}-sheet .card').length`), section.cards.length);
      expect(`${section.title} takes the focus`, await page.run(`document.activeElement.closest('dialog')?.id === '${section.id}-sheet'`));
      expect(`${section.title} draws its lines`, await page.waitFor(sheetIsStill(section.id)));
      same(`${section.title} has a full line over every card`, await page.run(cardsMissingALine(section.id)), 0);
      same(`${section.title} fits the width`, await page.run(`(() => { const b = document.querySelector('#${section.id}-sheet .sheet-body'); return b.scrollWidth <= b.clientWidth; })()`), true);
      await page.screenshot(`${OUTPUT}desktop-sheet-${section.id}.png`);
      const before = await page.run(activeTitle);
      await page.press('ArrowRight');
      await sleep(150);
      same(`arrow keys ignored while ${section.title} is open`, await page.run(activeTitle), before);
      // a different way out each time
      if (section === wideCards) expect('wide cards put the heading beside the rest on a desktop', await page.run(headingAndBody(section.id, '(heading, body) => heading.right <= body.left')));
      if (i % 3 === 0) await page.press('Escape');
      if (i % 3 === 1) await page.run(`document.querySelector('#${section.id}-sheet .sheet-close').click()`);
      if (i % 3 === 2) await page.run('history.back()');
      expect(`${section.title} closes`, await page.waitFor(`!document.querySelector('dialog[open]') && !location.hash`));
      expect(`${section.title} is the page you land on`, await page.waitFor(`${activeTitle} === ${JSON.stringify(section.title)} && ${settled}`));
      await sleep(450);
    }
    return page;
  },

  async 'side menu and direct links'(open) {
    const page = await open(`/#${sections[2].id}`);
    expect('a shared link opens its sheet', await page.waitFor(`document.getElementById('${sections[2].id}-sheet').open`));
    await page.press('Escape');
    await page.waitFor(`!document.querySelector('dialog[open]')`);
    await sleep(500);
    const navLeft = `document.querySelector('.side-nav').getBoundingClientRect().left`;
    const handle = await page.run(boxOf('.side-nav-handle'));
    await page.move(handle.x, handle.y);
    expect('hovering the edge opens the menu', await page.waitFor(`${navLeft} > -1`));
    await sleep(500);
    expect('and it stays open under the mouse', await page.run(`${navLeft} > -1`));
    await page.screenshot(`${OUTPUT}desktop-menu.png`);
    await page.move(900, 400);
    expect('moving away closes it', await page.waitFor(`${navLeft} < -150`));
    const toggle = await page.run(boxOf('.nav-toggle'));
    await page.click(toggle.x, toggle.y);
    expect('menu button opens it', await page.waitFor(`${navLeft} > -1 && document.querySelector('.nav-toggle').ariaExpanded === 'true'`));
    await sleep(450);
    for (const section of sections) {
      expect(`menu lists ${section.title}`, await page.run(`Boolean(document.querySelector('.side-nav-links a[href="#${section.id}"]'))`));
    }
    const link = await page.run(boxOf(`.side-nav-links a[href="#${sections[0].id}"]`));
    await page.click(link.x, link.y);
    expect('menu link opens the sheet', await page.waitFor(`document.getElementById('${sections[0].id}-sheet').open`));
    same('and closes the menu', await page.run(`document.querySelector('.nav-toggle').ariaExpanded`), 'false');
    return page;
  },

  async 'phone'(open) {
    const page = await open('/', PHONE);
    await waitForCube(page);
    await sleep(500);
    await page.screenshot(`${OUTPUT}phone-hero.png`);
    await page.swipe(195, 650, 0, -500);
    expect('swiping up on the fluid scrolls the page', await page.waitFor(atIntro));
    await page.waitFor(allLinesDrawn);
    same('phone layout', await page.run(layoutProblems), []);
    await page.screenshot(`${OUTPUT}phone-intro.png`);
    const pager = await page.run(boxOf('.pager'));
    await page.swipe(pager.x + 120, pager.y, -260, 0);
    expect('swiping sideways turns the page', await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[1])} && ${settled}`));
    await page.run(`location.hash = 'projects'`);
    await page.waitFor(sheetIsStill('projects'));
    await page.screenshot(`${OUTPUT}phone-projects.png`);
    expect('project links show without hover', await page.run(`document.querySelector('#projects-sheet .card-links a').checkVisibility({ opacityProperty: true })`));
    same('links too small to tap', await page.run(`[...document.querySelectorAll('#projects-sheet .card-link')].filter(link => link.offsetHeight < 44).length`), 0);
    await page.run(`document.querySelector('#projects-sheet .sheet-close').click()`);
    await sleep(500);
    if (wideCards) {
      await page.run(`location.hash = '${wideCards.id}'`);
      await page.waitFor(sheetIsStill(wideCards.id));
      expect('wide cards fold into one column on a phone', await page.run(headingAndBody(wideCards.id, '(heading, body) => body.top >= heading.bottom')));
      await page.screenshot(`${OUTPUT}phone-${wideCards.id}.png`);
      await page.press('Escape');
      await sleep(500);
    }
    await page.run(`document.querySelector('.nav-toggle').click()`);
    await sleep(500);
    await page.screenshot(`${OUTPUT}phone-menu.png`);
    return page;
  },

  async 'still works without the 3d parts'(open) {
    const page = await open('/', { blockUrls: ['*unpkg.com*', '*fluid-sim.js*'] });
    expect('cube steps aside', await page.waitFor(`document.querySelector('.no-cube')`));
    await goToIntro(page);
    await page.press('ArrowRight');
    expect('pages still turn', await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[1])}`));
    await page.run(`location.hash = '${sections[0].id}'`);
    expect('sheets still open', await page.waitFor(`document.getElementById('${sections[0].id}-sheet').open`));
    page.problems.length = 0; // the blocked downloads are the point of this one
    return page;
  },
};

const otherSizes = {
  'small phone': { width: 320, height: 568, touch: true, scale: 2 },
  'phone sideways': { width: 844, height: 390, touch: true, scale: 2 },
  tablet: { width: 820, height: 1180, touch: true },
  'short laptop': { width: 1280, height: 600 },
  'wide desktop': { width: 2560, height: 1300 },
};
for (const [name, size] of Object.entries(otherSizes)) {
  scenarios[`size ${name}`] = async open => {
    const page = await open('/', { ...size, reducedMotion: true });
    await waitForCube(page);
    await page.run(`document.getElementById('intro').scrollIntoView({ behavior: 'instant' })`);
    const problems = [];
    for (let i = 0; i < pageTitles.length; i++) {
      await page.run(`document.getElementById('pager').scrollTo({ left: ${i} * document.getElementById('pager').clientWidth, behavior: 'instant' })`);
      await page.waitFor(`${activeTitle} === ${JSON.stringify(pageTitles[i])}`);
      problems.push(...await page.run(layoutProblems));
    }
    same(`${name} layout`, problems, []);
    expect(`${name} shows its lines at once with motion turned off`, await page.waitFor(allLinesDrawn, 1500));
    await sleep(300);
    await page.screenshot(`${OUTPUT}size-${name.replaceAll(' ', '-')}.png`);
    return page;
  };
}

// the content itself: every section complete, ids unique, every local file really there
const ids = sections.map(section => section.id);
same('section ids are unique', ids.length, new Set(ids).size);
for (const file of [home.icon, home.resume, ...sections.map(section => section.icon), 'media/icons/favicon.svg', 'media/icons/apple-touch-icon.png', 'media/img/social-preview.jpg']) {
  expect(`${file} exists`, await readFile(new URL(`../${file}`, import.meta.url)).then(data => data.length > 0, () => false));
}
for (const { title, url } of sections.flatMap(section => section.cards.flatMap(card => (card.links ?? []).map(link => ({ title: card.title, url: link.url }))))) {
  expect(`link on ${title} is valid`, URL.canParse(url), url);
}

await mkdir(OUTPUT, { recursive: true });
const only = process.argv[2]; // node tools/check.mjs phone runs just the matching ones
const queue = Object.entries(scenarios).filter(([name]) => !only || name.includes(only));
if (!queue.length) expect(`a check called "${only}" exists`, false);
await Promise.all(Array.from({ length: BROWSERS_AT_ONCE }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, scenario] = next;
    const browser = await launchBrowser();
    try {
      // script builds the page, and a slow font download can hold that back for seconds, so wait for it before poking anything
      const page = await scenario(async (path = '/', options) => {
        const opened = await browser.openPage(site.url + path, options);
        await opened.waitFor(`document.querySelector('.page')`, 30000);
        return opened;
      });
      same(`no errors during "${name}"`, page.problems, []);
    } catch (error) {
      expect(`"${name}" ran to the end`, false, error.stack);
    } finally {
      await browser.close();
    }
  }
}));
site.close();

const failed = results.filter(result => !result.passed);
for (const { name, details } of failed) console.log(`FAIL  ${name}  ${details}`);
console.log(`${results.length - failed.length} of ${results.length} checks passed`);
process.exitCode = failed.length ? 1 : 0;
