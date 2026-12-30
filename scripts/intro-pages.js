// the sideways pages under the cube. tabs, arrow keys, the wheel and the cube all turn pages through here
export function startPager(scroller, tabBar, screen) {
  const pages = [...scroller.children];
  const tabs = [...tabBar.children];
  let headingTo = null; // the page a turn is still on its way to

  const pager = {
    current: -1,
    onChange: () => {},
    goTo(index) {
      headingTo = Math.max(0, Math.min(pages.length - 1, index));
      scroller.scrollTo({ left: headingTo * scroller.clientWidth });
    },
    // steps from where we're heading, so quick key presses add up. false when there's no page that way
    turn(step) {
      const next = (headingTo ?? pager.current) + step;
      if (next < 0 || next >= pages.length) return false;
      pager.goTo(next);
      return true;
    },
  };

  function setCurrent(index) {
    if (index === headingTo) headingTo = null;
    if (index === pager.current) return;
    scroller.dataset.direction = index > pager.current ? 'right' : 'left'; // the title underline wipes this way
    pager.current = index;
    pages.forEach((page, i) => page.classList.toggle('active', i === index));
    tabs.forEach((tab, i) => tab.setAttribute('aria-current', i === index));
    pager.onChange(index);
  }

  scroller.addEventListener('scroll', () => setCurrent(Math.round(scroller.scrollLeft / scroller.clientWidth)), { passive: true });
  scroller.addEventListener('touchstart', () => { headingTo = null; }, { passive: true }); // a finger takes over
  tabs.forEach((tab, i) => tab.addEventListener('click', () => pager.goTo(i)));

  // a width change (window size, or the scrollbar hiding behind a sheet) would leave us between pages
  new ResizeObserver(() => {
    scroller.scrollTo({ left: (headingTo ?? Math.max(0, pager.current)) * scroller.clientWidth, behavior: 'instant' });
  }).observe(scroller);

  let onScreen = false;
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }, { threshold: 0.5 }).observe(screen);
  document.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || !onScreen || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    pager.turn(step);
  });

  setCurrent(0);
  return pager;
}
