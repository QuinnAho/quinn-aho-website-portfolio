// the menu button. hovering the left edge also opens the menu, that part is css
export function startSideNav() {
  const nav = document.getElementById('side-nav');
  const toggle = document.querySelector('.nav-toggle');

  function setOpen(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });
}
