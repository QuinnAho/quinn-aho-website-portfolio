// the 3d cube: each page gets a face with its icon, and dragging the cube turns the pages
const THREE_URL = 'https://unpkg.com/three@0.158.0/build/three.module.min.js';

// faces in page order, each next to the one before it so turning a page turns the cube once.
// material is the slot three.js gives that side of a box
const FACES = [
  { material: 4, normal: [0, 0, 1], turn: [0, 0] },             // front
  { material: 0, normal: [1, 0, 0], turn: [0, -Math.PI / 2] },  // right
  { material: 5, normal: [0, 0, -1], turn: [0, Math.PI] },      // back
  { material: 1, normal: [-1, 0, 0], turn: [0, Math.PI / 2] },  // left
  { material: 2, normal: [0, 1, 0], turn: [Math.PI / 2, 0] },   // top
  { material: 3, normal: [0, -1, 0], turn: [-Math.PI / 2, 0] }, // bottom
];
const REST_TILT = [0.22, -0.32]; // a slight angle so it reads as a cube and not a square
const TURN_SPEED = 8;
const DRAG_SPEED = 0.01;
const ICON_PIXELS = 512;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

async function loadIcon(THREE, url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: ICON_PIXELS, height: ICON_PIXELS });
  const margin = ICON_PIXELS * 0.2;
  canvas.getContext('2d').drawImage(image, margin, margin, ICON_PIXELS - margin * 2, ICON_PIXELS - margin * 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

export async function startCube(canvas, icons, onPick) {
  const THREE = await import(THREE_URL);
  const textures = await Promise.all(icons.map(url => loadIcon(THREE, url)));

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 5.4;

  const box = new THREE.BoxGeometry(1.8, 1.8, 1.8);
  const materials = FACES.map(() => new THREE.MeshBasicMaterial({ color: 0x0d0d0d }));
  const iconMaterials = FACES.map(() => new THREE.MeshBasicMaterial({ transparent: true, visible: false }));
  const cube = new THREE.Group();
  cube.add(
    new THREE.Mesh(box, materials),
    new THREE.Mesh(box.clone().scale(1.002, 1.002, 1.002), iconMaterials),
    new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })),
  );
  const tilt = new THREE.Group();
  tilt.rotation.set(...REST_TILT, 0);
  tilt.add(cube);
  scene.add(tilt);

  const faceTurns = FACES.map(({ turn }) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn, 0)));
  const target = new THREE.Quaternion();
  const pageOnFace = [];
  let currentPage = 0;

  function putPageOnFace(page, face) {
    pageOnFace[face] = page;
    const material = iconMaterials[FACES[face].material];
    material.map = textures[page];
    material.visible = true;
    material.needsUpdate = true;
  }
  icons.slice(0, FACES.length).forEach((_, page) => putPageOnFace(page, page));

  function show(page) {
    currentPage = page;
    const face = page % FACES.length; // past six pages the faces get reused
    if (pageOnFace[face] !== page) putPageOnFace(page, face);
    target.copy(faceTurns[face]);
  }

  function faceTowardsViewer() {
    const depth = ({ normal }) => new THREE.Vector3(...normal).applyQuaternion(cube.quaternion).z;
    return FACES.reduce((best, face, i) => (depth(face) > depth(FACES[best]) ? i : best), 0);
  }

  let drag = null;
  canvas.addEventListener('pointerdown', event => {
    drag = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag) return;
    const turn = new THREE.Euler((event.clientY - drag.y) * DRAG_SPEED, (event.clientX - drag.x) * DRAG_SPEED, 0);
    cube.quaternion.premultiply(new THREE.Quaternion().setFromEuler(turn));
    drag = { x: event.clientX, y: event.clientY };
  });
  // fires after pointerup and pointercancel both, so one handler covers every way a drag ends
  canvas.addEventListener('lostpointercapture', () => {
    drag = null;
    const page = pageOnFace[faceTowardsViewer()] ?? currentPage;
    show(page);
    onPick(page);
  });

  let hovered = false;
  canvas.addEventListener('pointerenter', () => { hovered = true; });
  canvas.addEventListener('pointerleave', () => { hovered = false; });

  new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }).observe(canvas);

  const clock = new THREE.Clock();
  function draw() {
    const blend = reducedMotion.matches ? 1 : 1 - Math.exp(-TURN_SPEED * Math.min(clock.getDelta(), 0.1));
    if (!drag) cube.quaternion.slerp(target, blend);
    cube.scale.setScalar(THREE.MathUtils.lerp(cube.scale.x, hovered ? 1.07 : 1, blend));
    renderer.render(scene, camera);
  }
  // no point drawing it while it's scrolled away
  new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? draw : null)).observe(canvas);

  return { show };
}
