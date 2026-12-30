// opens and closes the detail sheets. the address bar decides which one is open,
// so any link to #projects works, links can be shared, and the back button closes a sheet
import { sheetId } from './render.js';

export function startSheets(sections, { onOpen, onClose }) {
  const sheetFor = section => document.getElementById(sheetId(section));

  function followAddress() {
    const wanted = sections.find(section => `#${section.id}` === location.hash);
    for (const section of sections) {
      if (section !== wanted && sheetFor(section).open) sheetFor(section).close();
    }
    if (wanted && !sheetFor(wanted).open) {
      sheetFor(wanted).showModal();
      sheetFor(wanted).querySelector('.sheet-body').scrollTop = 0;
      onOpen(wanted);
    }
  }

  for (const section of sections) {
    const sheet = sheetFor(section);
    sheet.addEventListener('click', event => {
      const emptySpace = event.target.matches('.sheet-body, .cards');
      if (emptySpace || event.target.closest('.sheet-close')) sheet.close();
    });
    // esc closes a dialog by itself, so the clean up hangs off the close event
    sheet.addEventListener('close', () => {
      if (location.hash === `#${section.id}`) history.replaceState(null, '', location.pathname + location.search);
      onClose(section);
    });
  }

  window.addEventListener('hashchange', followAddress);
  followAddress();
}
