// turns content.js into page elements

// text goes in as text, never as html, so content can hold & and < safely
function element(tag, { data = {}, ...props } = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  Object.assign(node.dataset, data);
  node.append(...children.flat().filter(Boolean));
  return node;
}

export const sheetId = section => `${section.id}-sheet`;

function renderLink({ label, url }) {
  const opensNewTab = url.startsWith('http');
  return element('a', { className: 'card-link', href: url, ...(opensNewTab && { target: '_blank', rel: 'noopener' }) }, label);
}

// a picture, or with a poster a clip. neither loads until its sheet is open
function renderMedia({ src, alt, poster }) {
  const frame = { className: 'card-media', src, width: 640, height: 480 };
  return poster
    ? element('video', { ...frame, poster, muted: true, loop: true, playsInline: true, preload: 'none', ariaLabel: alt })
    : element('img', { ...frame, alt, loading: 'lazy' });
}

// order is the card's place in its sheet, the styles use it to draw the lines in one after another
function renderCard({ title, subtitle, meta, figures, logo, media, text, bullets, links }, order) {
  const hasBody = text || bullets || links;
  return element('article', { className: 'card', style: `--order: ${order}` },
    media && renderMedia(media),
    element('header', { className: 'card-heading' },
      element('h3', {}, title),
      subtitle && element('p', {}, subtitle),
      meta && element('p', { className: 'card-meta' }, meta.map(item => element('span', {}, item))),
      figures && element('p', { className: 'card-figures' }, figures.map(({ value, label }) => element('span', {}, element('b', {}, value), label))),
      // the name is right beside it, so a screen reader skips the mark
      logo && element('img', { className: 'card-logo', src: logo, alt: '' }),
    ),
    hasBody && element('div', { className: 'card-body' },
      text && element('p', {}, text),
      bullets && element('ul', {}, bullets.map(item => element('li', {}, item))),
      links && element('div', { className: 'card-links' }, links.map(renderLink)),
    ),
  );
}

function renderSheet(section) {
  const titleId = `${section.id}-title`;
  const sheet = element('dialog', { className: 'sheet', id: sheetId(section) },
    element('header', { className: 'sheet-header' },
      element('h2', { id: titleId }, section.title),
      element('button', { className: 'sheet-close', type: 'button', ariaLabel: `Close ${section.title}` }),
    ),
    element('div', { className: 'sheet-body' },
      element('div', { className: `cards cards-${section.layout}` }, section.cards.map(renderCard)),
    ),
  );
  sheet.setAttribute('aria-labelledby', titleId);
  return sheet;
}

function renderHomePage(home) {
  return element('section', { className: 'page' },
    element('h1', { className: 'page-title' }, home.title),
    element('p', { className: 'page-blurb' }, home.blurb),
    element('a', { className: 'button', id: 'resume', href: home.resume, download: '' }, 'Resume'),
  );
}

function renderSectionPage(section) {
  return element('section', { className: 'page' },
    element('h2', { className: 'page-title' }, section.title),
    element('a', { className: 'button', href: `#${section.id}`, ariaLabel: `View ${section.title}` }, 'View', element('span', { className: 'button-arrow', ariaHidden: 'true' }, '\u2191')),
  );
}

export function renderSite(home, sections) {
  document.querySelector('.side-nav-links').append(
    ...sections.map(section => element('li', {}, element('a', { href: `#${section.id}` }, section.title))),
  );
  document.getElementById('pager').append(renderHomePage(home), ...sections.map(renderSectionPage));
  document.getElementById('sheets').append(...sections.map(renderSheet));
}
