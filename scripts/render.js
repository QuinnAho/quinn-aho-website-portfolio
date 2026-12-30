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
  return element('a', { className: 'button button-small', href: url, ...(opensNewTab && { target: '_blank', rel: 'noopener' }) }, label);
}

function renderCard({ title, subtitle, meta, text, bullets, links }) {
  return element('article', { className: 'card' },
    element('h3', {}, title),
    subtitle && element('p', { className: 'card-subtitle' }, subtitle),
    meta && element('p', { className: 'card-meta' }, meta.map(item => element('span', {}, item))),
    text && element('p', {}, text),
    bullets && element('ul', {}, bullets.map(item => element('li', {}, item))),
    links && element('div', { className: 'card-links' }, links.map(renderLink)),
  );
}

function renderSheet(section) {
  const titleId = `${section.id}-title`;
  const sheet = element('dialog', { className: 'sheet', id: sheetId(section) },
    element('header', { className: 'sheet-header' },
      element('h2', { id: titleId }, section.title),
      element('button', { className: 'sheet-close', type: 'button', ariaLabel: `Close ${section.title}` }, '\u2715'),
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
    element('a', { className: 'button', id: 'resume', href: home.resume, download: '' }, 'Download Resume'),
  );
}

function renderSectionPage(section) {
  return element('section', { className: 'page' },
    element('h2', { className: 'page-title page-title-underlined' }, section.title),
    element('p', { className: 'page-blurb' }, section.blurb),
    element('a', { className: 'button', href: `#${section.id}` }, `View ${section.title}`, element('span', { className: 'button-arrow', ariaHidden: 'true' }, '\u2191')),
  );
}

function renderTab({ title, icon }) {
  const picture = element('span', { className: 'tab-icon' });
  picture.style.setProperty('--icon', `url("${new URL(icon, document.baseURI)}")`);
  return element('button', { className: 'tab', type: 'button' }, picture, element('span', { className: 'tab-label' }, title));
}

export function renderSite(home, sections) {
  document.querySelector('.side-nav-links').append(
    ...sections.map(section => element('li', {}, element('a', { href: `#${section.id}` }, section.title))),
  );
  document.getElementById('pager').append(renderHomePage(home), ...sections.map(renderSectionPage));
  document.getElementById('pager-tabs').append(...[{ title: 'Home', icon: home.icon }, ...sections].map(renderTab));
  document.getElementById('sheets').append(...sections.map(renderSheet));
}
