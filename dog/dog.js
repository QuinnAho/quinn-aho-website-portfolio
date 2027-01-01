// one frame number drives the two films, the joints and the graph
import dog from './data.js';

const $ = id => document.getElementById(id);
const film = $('film'), chart = $('chart');
const TAKES = ['before', 'after']; // the film holds the before take over the after take
const INK = { before: '#8a8a93', after: '#fff' };

const rows = dog.after.points.length;
const REAL_FOREARM = [-30, -75]; // degrees from level as a real dog's paw lands, read from video
const NECK = dog.bones.indexOf('neck'), HIPS = dog.bones.indexOf('Spine_base');
const SPINE = [...Array(10).keys()];
const leg = name => dog.bones.indexOf(`thigh_${name}`); // then elbow or knee, wrist or hock, paw, claws
const degrees = value => `${value > 0 ? '+' : value < 0 ? '\u2212' : ''}${Math.round(Math.abs(value))}\u00b0`;

let shown = -1;
let held = false;
let plot;

function penFor(canvas) {
  const ratio = devicePixelRatio || 1, width = canvas.clientWidth, height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * ratio)) [canvas.width, canvas.height] = [Math.round(width * ratio), Math.round(height * ratio)];
  const pen = canvas.getContext('2d');
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, width, height);
  pen.lineJoin = pen.lineCap = 'round';
  return [pen, width, height];
}

// ---------- joints: both takes cross the same block ----------
const VIEW_CM = 400, PAST_BLOCK_CM = 65, UNDER_GROUND_CM = 12;

function drawJoints(row) {
  const [pen, width, height] = penFor($('joints')), scale = width / VIEW_CM;
  const { face, far, top } = dog.block, left = far + PAST_BLOCK_CM;
  const x = cm => (left - cm) * scale; // the dog comes in from the right, as in the film
  const y = cm => height - (cm + UNDER_GROUND_CM) * scale;
  const line = (spots, colour, thick, dash = []) => {
    pen.beginPath();
    spots.forEach(([along, up], i) => pen[i ? 'lineTo' : 'moveTo'](x(along), y(up)));
    pen.setLineDash(dash);
    pen.strokeStyle = colour;
    pen.lineWidth = thick;
    pen.stroke();
  };

  line([[left - VIEW_CM, 0], [face, 0], [face, top], [left, top]], 'rgb(255 255 255 / 0.3)', 1);
  for (const take of TAKES) {
    const points = dog[take].points, ink = INK[take];
    const bone = (i, at = row) => [points[at][i * 2], points[at][i * 2 + 1]];
    const trunk = at => [(bone(NECK, at)[0] + bone(HIPS, at)[0]) / 2, (bone(NECK, at)[1] + bone(HIPS, at)[1]) / 2];
    const chain = (name, root) => [bone(root), ...[0, 1, 2, 3, 4].map(i => bone(leg(name) + i))];
    const elbow = bone(leg('f_L') + 1), wrist = bone(leg('f_L') + 2);

    const [from, to] = REAL_FOREARM.map(pitch => Math.PI + pitch * Math.PI / 180).sort();
    pen.beginPath();
    pen.moveTo(x(elbow[0]), y(elbow[1]));
    pen.arc(x(elbow[0]), y(elbow[1]), 34 * scale, from, to);
    pen.closePath();
    pen.fillStyle = 'rgb(255 255 255 / 0.14)';
    pen.fill();

    line(Array.from({ length: row + 1 }, (_, at) => trunk(at)), ink, 1, [2, 4]); // where the trunk has been
    pen.globalAlpha = 0.5;
    line(chain('f_R', NECK), ink, 1);
    line(chain('b_R', HIPS), ink, 1);
    pen.globalAlpha = 1;
    line(SPINE.map(i => bone(i)), ink, 2);
    line(chain('f_L', NECK), ink, 2);
    line(chain('b_L', HIPS), ink, 2);
    line([elbow, wrist], ink, 4);
  }
}

// ---------- graph: the forearm angle, and the handle on the frame ----------
const PAD = { left: 40, right: 10, top: 10, bottom: 26 }, DEGREES = [-95, 75];

function svg(tag, attributes, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.textContent = text;
  return node;
}

function drawChart() {
  const width = chart.clientWidth, height = chart.clientHeight, right = width - PAD.right, bottom = height - PAD.bottom;
  const x = row => PAD.left + row / (rows - 1) * (right - PAD.left);
  const y = value => PAD.top + (DEGREES[1] - value) / (DEGREES[1] - DEGREES[0]) * (bottom - PAD.top);
  const path = series => `M${series.map((value, row) => `${x(row).toFixed(1)},${y(value).toFixed(1)}`).join('L')}`;
  const [high, low] = REAL_FOREARM;
  const head = svg('line', { class: 'head', y1: PAD.top, y2: bottom });
  const dots = Object.fromEntries(TAKES.map(take => [take, svg('circle', { class: `dot ${take}`, r: 4 })]));

  chart.replaceChildren(
    ...[-60, 0, 60].flatMap(value => [
      svg('line', { class: 'grid', x1: PAD.left, x2: right, y1: y(value), y2: y(value) }),
      svg('text', { x: PAD.left - 8, y: y(value) + 4, 'text-anchor': 'end' }, degrees(value)),
    ]),
    ...[[0, 'lift-off'], [1, '+1 s']].map(([seconds, label]) => svg('text', { x: x(dog.liftRow + seconds * dog.fps), y: bottom + 18, 'text-anchor': 'middle' }, label)),
    svg('rect', { class: 'band', x: PAD.left, width: right - PAD.left, y: y(high), height: y(low) - y(high) }),
    head,
    ...TAKES.flatMap((take, line) => {
      const { forearm, lands, forearmAtLanding } = dog[take], key = PAD.top + 16 + line * 18;
      return [
        svg('path', { class: `series ${take}`, d: path(forearm) }),
        svg('circle', { class: `landing ${take}`, r: 4, cx: x(lands), cy: y(forearm[lands]) }), // a ring where the paw lands
        svg('circle', { class: `landing ${take}`, r: 4, cx: right - 118, cy: key - 4 }),
        svg('text', { x: right - 108, y: key }, `${take} lands ${degrees(forearmAtLanding)}`),
      ];
    }),
    ...Object.values(dots),
  );
  plot = { x, y, head, dots, rowAt: clientX => Math.round((clientX - chart.getBoundingClientRect().left - PAD.left) / (right - PAD.left) * (rows - 1)) };
}

// ---------- the frame ----------
function show(row) {
  shown = row;
  const frameHeight = film.videoHeight / TAKES.length;
  TAKES.forEach((take, half) => {
    const [pen, width, height] = penFor($(take));
    if (frameHeight) pen.drawImage(film, 0, half * frameHeight, film.videoWidth, frameHeight, 0, 0, width, height);
    plot.dots[take].setAttribute('cx', plot.x(row));
    plot.dots[take].setAttribute('cy', plot.y(dog[take].forearm[row]));
  });
  drawJoints(row);
  plot.head.setAttribute('x1', plot.x(row));
  plot.head.setAttribute('x2', plot.x(row));
  chart.setAttribute('aria-valuenow', row);
}

function seek(row) {
  film.currentTime = (Math.max(0, Math.min(rows - 1, row)) + 0.5) / dog.fps;
}

function hold() {
  held = true;
  film.pause();
}

function everyFrame() {
  const row = Math.min(rows - 1, Math.floor(film.currentTime * dog.fps + 0.01));
  if (row !== shown) show(row);
  requestAnimationFrame(everyFrame);
}

const redraw = () => { shown = -1; };

$('play').addEventListener('click', () => {
  if (film.paused) { held = false; film.play(); } else hold();
});
for (const event of ['play', 'pause']) film.addEventListener(event, () => { $('play').textContent = film.paused ? 'Play' : 'Pause'; });
for (const event of ['loadeddata', 'seeked']) film.addEventListener(event, redraw); // a paused film has a new picture only now
chart.addEventListener('pointerdown', event => { hold(); chart.setPointerCapture(event.pointerId); seek(plot.rowAt(event.clientX)); });
chart.addEventListener('pointermove', event => { if (event.buttons) seek(plot.rowAt(event.clientX)); });
chart.addEventListener('keydown', event => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  hold();
  seek(shown + step);
});
new ResizeObserver(() => { drawChart(); redraw(); }).observe(chart);

for (const take of TAKES) {
  const angle = dog[take].forearmAtLanding;
  $(`lands-${take}`).textContent = `${Math.abs(angle)}\u00b0 ${angle > 0 ? 'above' : 'below'} level`;
}

chart.setAttribute('aria-valuemin', 0);
chart.setAttribute('aria-valuemax', rows - 1);
film.playbackRate = film.defaultPlaybackRate = 0.25;
drawChart();
everyFrame();

// films play while they're on screen. with motion turned down they wait for a press
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const onScreen = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    const video = target.matches('video') ? target : film;
    isIntersecting && !(video === film && held) ? video.play().catch(() => {}) : video.pause();
  }
}, { threshold: 0.25 });
if (still) for (const clip of document.querySelectorAll('.clip')) clip.controls = true;
else for (const target of [...document.querySelectorAll('.clip'), $('after')]) onScreen.observe(target);
