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
const TURN_SPEED = 8;
const DRAG_SPEED = 0.01;
const STILL_PIXELS = 0.2; // a corner that moves less than this in a frame leaves the fluid alone
const ICON_PIXELS = 512;

// the look: dark polished metal with sharp edges, sitting close to the black of the page
const CUBE_SIZE = 1.8;
const METAL = { color: 0x8e9299, metalness: 1, roughness: 0.22 };

// metal only looks like metal when it has something to reflect, so the cube sits in an unseen dark studio.
// each light is a glowing panel: where it is, how big, how bright. the cube is in the middle and you look at it from +z.
// lower numbers sink the cube further into the page
const STUDIO_GLOW = 0.004; // the dim walls, so the cube never goes fully black
const STUDIO_LIGHTS = [
  { at: [-3, 3, 10], size: [2.8, 2.8, 0.1], brightness: 0.8 }, // soft panel over your left shoulder: the glow in the top corner
  { at: [-10, 0, 3], size: [0.1, 12, 1.2], brightness: 1.3 },  // tall strips left and right: the streak
  { at: [10, 0, 3], size: [0.1, 12, 1.2], brightness: 1.3 },   // that crosses a face as it turns
  { at: [0, 10, 2], size: [12, 0.1, 1.2], brightness: 1.3 },   // strip overhead: the same when it turns up or down
  { at: [0, -10, 3], size: [12, 0.1, 4], brightness: 0.2 },    // faint glow off the floor
];

// in the fluid, the fluid lights the metal too: every face catches its glow, and a face turned away from you mirrors its colours
const FLUID_REACH = 1; // how far off to the side a face looks for them, in cube widths, when it's turned fully sideways
const FLUID_GLOW = 3;
const FLUID_MIRROR = 0.6;
const LIT_BY_FLUID = `#include <lights_fragment_end>
  vec3 toEye = normalize(vViewPosition);
  vec2 seen = place.xy + (gl_FragCoord.xy / pixels + reflect(-toEye, normal).xy * ${FLUID_REACH.toFixed(2)}) * place.zw;
  float turnedAway = smoothstep(0.02, 0.6, 1.0 - dot(toEye, normal));
  reflectedLight.indirectSpecular += texture2D(fluidGlow, seen).rgb * material.specularColor * ${FLUID_GLOW.toFixed(2)}
    + texture2D(fluidColours, seen).rgb * turnedAway * ${FLUID_MIRROR.toFixed(2)};`;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

async function loadIcon(THREE, url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: ICON_PIXELS, height: ICON_PIXELS });
  const pen = canvas.getContext('2d');
  pen.fillRect(0, 0, ICON_PIXELS, ICON_PIXELS); // black, because the icon is used as a glow map and black means no glow
  const margin = ICON_PIXELS * 0.2;
  pen.drawImage(image, margin, margin, ICON_PIXELS - margin * 2, ICON_PIXELS - margin * 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// bakes the studio into the picture the metal reflects
function buildReflections(THREE, renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color().setScalar(STUDIO_GLOW);
  const panel = new THREE.BoxGeometry();
  for (const { at, size, brightness } of STUDIO_LIGHTS) {
    const light = new THREE.Mesh(panel, new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(brightness) }));
    light.position.set(...at);
    light.scale.set(...size);
    studio.add(light);
  }
  const baker = new THREE.PMREMGenerator(renderer);
  const reflections = baker.fromScene(studio).texture;
  baker.dispose();
  return reflections;
}

export async function startCube(canvas, icons, onPick, fluidLoading) {
  const [THREE, fluid] = await Promise.all([import(THREE_URL), fluidLoading]);
  const textures = await Promise.all(icons.map(url => loadIcon(THREE, url)));

  // with a fluid on the page the cube is drawn inside the fluid's picture, using the fluid's own gl.
  // the canvas here is then only the cube's place on the page and the thing you drag
  const renderer = new THREE.WebGLRenderer({ canvas: fluid?.canvas ?? canvas, context: fluid?.gl, alpha: true, antialias: true });
  const pixelRatio = Math.min(devicePixelRatio, 2);
  if (!fluid) renderer.setPixelRatio(pixelRatio);
  const picture = fluid && new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 5.4;
  scene.environment = buildReflections(THREE, renderer);

  const materials = FACES.map(() => new THREE.MeshStandardMaterial(METAL));
  // what the metal's shader is told about the fluid: its colours, its glow, and the cube picture's place on the screen and size
  const light = { fluidColours: { value: new THREE.Texture() }, fluidGlow: { value: new THREE.Texture() }, place: { value: [0, 0, 1, 1] }, pixels: { value: [1, 1] } };
  if (fluid) {
    for (const material of materials) {
      material.onBeforeCompile = shader => {
        Object.assign(shader.uniforms, light);
        shader.fragmentShader = shader.fragmentShader
          .replace('void main() {', 'uniform sampler2D fluidColours, fluidGlow; uniform vec4 place; uniform vec2 pixels;\nvoid main() {')
          .replace('#include <lights_fragment_end>', LIT_BY_FLUID)
          // a picture gets no colour correction from three.js the way the screen does, so it's done here
          .replace('#include <colorspace_fragment>', 'gl_FragColor = sRGBTransferOETF( gl_FragColor );');
      };
    }
  }
  const cube = new THREE.Mesh(new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE), materials);
  scene.add(cube);

  const faceTurns = FACES.map(({ turn }) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn, 0)));
  const target = new THREE.Quaternion();
  const pageOnFace = [];
  let currentPage = 0;
  let seen = false;

  function putPageOnFace(page, face) {
    pageOnFace[face] = page;
    const material = materials[FACES[face].material];
    material.emissiveMap = textures[page];
    material.emissive.set(0xffffff); // the icon glows white
    material.needsUpdate = true;
  }
  icons.slice(0, FACES.length).forEach((_, page) => putPageOnFace(page, page));

  function show(page) {
    currentPage = page;
    const face = page % FACES.length; // past six pages the faces get reused
    if (pageOnFace[face] !== page) putPageOnFace(page, face);
    target.copy(faceTurns[face]);
    if (!seen) cube.quaternion.copy(target); // until it has been on screen it just starts on that page, with no turn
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
    if (fluid) {
      Object.assign(canvas, { width: clientWidth * pixelRatio, height: clientHeight * pixelRatio }); // nothing is drawn on it, it just keeps the size
      light.pixels.value = [canvas.width, canvas.height];
      picture.setSize(canvas.width, canvas.height);
      picture.scissor.set(1, 1, canvas.width - 2, canvas.height - 2); // leaves a clear rim, so a corner that pokes out can't smear across the fluid
      picture.scissorTest = true;
    } else {
      renderer.setSize(clientWidth, clientHeight, false);
    }
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }).observe(canvas);

  // the corners facing you push the fluid, each the way it just moved on screen
  const corners = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => new THREE.Vector3(x, y, z).multiplyScalar(CUBE_SIZE / 2))));
  let lastSpots = [];
  function stirFluid() {
    const box = canvas.getBoundingClientRect();
    const spots = corners.map(corner => {
      const spot = corner.clone().applyQuaternion(cube.quaternion);
      const facesYou = spot.z > 0;
      spot.project(camera);
      return { x: box.left + (spot.x + 1) / 2 * box.width, y: box.top + (1 - spot.y) / 2 * box.height, facesYou };
    });
    spots.forEach(({ x, y, facesYou }, i) => {
      const dx = x - lastSpots[i]?.x, dy = y - lastSpots[i]?.y;
      if (facesYou && Math.hypot(dx, dy) > STILL_PIXELS) fluid.stir(x, y, dx, dy);
    });
    lastSpots = spots;
  }

  const clock = new THREE.Clock();
  function turn() {
    seen = true;
    const blend = reducedMotion.matches ? 1 : 1 - Math.exp(-TURN_SPEED * Math.min(clock.getDelta(), 0.1));
    if (!drag) cube.quaternion.slerp(target, blend);
    cube.scale.setScalar(THREE.MathUtils.lerp(cube.scale.x, hovered ? 1.07 : 1, blend));
  }

  if (fluid) {
    renderer.resetState(); // setting up changed gl, and the fluid wants it back the way it left it
    // the fluid asks for the cube once a frame, and lays the picture into its own
    let lastTop;
    fluid.hold((colours, glow) => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > innerHeight) return null; // no point drawing it while it's scrolled away
      const carried = box.top !== lastTop; // the page is sliding and taking the cube with it, which is no push of the cube's own
      lastTop = box.top;
      turn();
      const screen = fluid.canvas;
      light.place.value = [box.left / screen.clientWidth, 1 - box.bottom / screen.clientHeight, box.width / screen.clientWidth, box.height / screen.clientHeight];
      renderer.properties.get(light.fluidColours.value).__webglTexture = colours;
      renderer.properties.get(light.fluidGlow.value).__webglTexture = glow;
      renderer.resetState(); // the fluid has used gl since the last frame
      renderer.setRenderTarget(picture);
      renderer.render(scene, camera);
      renderer.resetState();
      if (carried) lastSpots = [];
      else if (!reducedMotion.matches) stirFluid();
      return { picture: renderer.properties.get(picture.texture).__webglTexture, place: light.place.value, carried };
    });
  } else {
    // no point drawing it while it's scrolled away
    const draw = () => { turn(); renderer.render(scene, camera); };
    new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? draw : null)).observe(canvas);
  }

  return { show };
}
