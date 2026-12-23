import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const HEIGHT = 8;
const SEGMENTS = 44;
const CROSS_SEGMENTS = 6;

function makeTexture(palette, stripes) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const context = canvas.getContext('2d');
  const image = context.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const base = palette[Math.floor(x * stripes / canvas.width) % palette.length];
      const grain = (Math.random() - .5) * 20 + Math.sin(y * 1.7 + x * .68) * 3;
      const offset = (y * canvas.width + x) * 4;
      image.data[offset] = base[0] + grain;
      image.data[offset + 1] = base[1] + grain;
      image.data[offset + 2] = base[2] + grain;
      image.data[offset + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeStrip(material) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, SEGMENTS, CROSS_SEGMENTS), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

function makeEnvelope() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 384;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 640, 384);
  gradient.addColorStop(0, '#9c4654');
  gradient.addColorStop(1, '#59182d');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 640, 384);
  context.strokeStyle = '#bd7b7d90';
  context.lineWidth = 2;
  context.strokeRect(1, 1, 638, 382);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshStandardMaterial({ map, roughness: .94 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 2.088), material);
  mesh.position.set(1.42, 1.27, .052);
  mesh.rotation.z = -.225;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function drawStrip(mesh, points, width, twist) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const positions = mesh.geometry.attributes.position;
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const normal = new THREE.Vector3();
  for (let step = 0; step <= SEGMENTS; step++) {
    const t = step / SEGMENTS;
    const center = curve.getPoint(t);
    curve.getTangent(t, tangent).normalize();
    side.set(-tangent.y, tangent.x, 0).normalize().applyAxisAngle(tangent, twist(t));
    normal.crossVectors(tangent, side);
    for (let across = 0; across <= CROSS_SEGMENTS; across++) {
      const edge = across / CROSS_SEGMENTS * 2 - 1;
      const offset = edge * width(t) / 2;
      const loft = (1 - edge * edge) * .085;
      positions.setXYZ(across * (SEGMENTS + 1) + step,
        center.x + side.x * offset + normal.x * loft,
        center.y + side.y * offset + normal.y * loft,
        center.z + side.z * offset + normal.z * loft);
    }
  }
  positions.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
}

function fold(t) {
  return t * t * (3 - 2 * t);
}

function blend(from, to, amount) {
  return from.map((point, index) => point.map((axis, axisIndex) => THREE.MathUtils.lerp(axis, to[index][axisIndex], amount)));
}

export function createGiftScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  const depth = HEIGHT / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  camera.position.set(0, 0, depth);

  const ambient = new THREE.HemisphereLight(0xffe8c6, 0x4a3030, 1.75);
  const key = new THREE.DirectionalLight(0xffe0ba, 2.6);
  key.position.set(-4, 5, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: .5, far: 27 });
  key.shadow.bias = -.00025;
  key.shadow.normalBias = .012;
  key.shadow.radius = 3;
  scene.add(ambient, key);

  const paperTexture = makeTexture([[58, 71, 32], [133, 151, 77]], 25);
  const paper = new THREE.MeshStandardMaterial({ map: paperTexture, roughness: .98, side: THREE.DoubleSide });
  const velvetTexture = makeTexture([[127, 14, 37]], 1);
  const velvet = new THREE.MeshPhysicalMaterial({ map: velvetTexture, roughness: .72, sheen: .8,
    sheenColor: new THREE.Color('#9a243c'), sheenRoughness: .72, side: THREE.DoubleSide });
  const ribbon = new THREE.Group();
  scene.add(ribbon);
  const envelope = makeEnvelope();
  scene.add(envelope);
  const knot = new THREE.Mesh(new RoundedBoxGeometry(.68, .68, .53, 4, .15), velvet);
  knot.position.set(0, .28, .55);
  knot.rotation.z = -.08;
  knot.castShadow = true;
  ribbon.add(knot);

  const leaves = [-1, 1].map((sign) => {
    const pivot = new THREE.Group();
    const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
    const uv = geometry.attributes.uv;
    for (let index = 0; index < uv.count; index++) uv.setX(index, (uv.getX(index) + (sign > 0 ? 1 : 0)) / 2);
    const panel = new THREE.Mesh(geometry, paper);
    panel.receiveShadow = true;
    pivot.add(panel);
    scene.add(pivot);
    const strips = Array.from({ length: 4 }, () => makeStrip(velvet));
    ribbon.add(...strips);
    return { sign, pivot, panel, strips };
  });

  let width = HEIGHT;
  let frame = 0;
  let ribbonProgress = 0;
  let paperProgress = 0;
  let previousRibbon = -1;

  function shapeRibbon(progress) {
    const half = width / 2;
    const bow = Math.min(1, width / 11);
    const loosen = fold(Math.min(1, progress * 1.45));

    for (const { sign, strips: [horizontal, vertical, loop, tail] } of leaves) {
      const mirror = (points) => points.map(([x, y, z]) => [x * sign, y, z]);
      drawStrip(horizontal, mirror(blend([[0, .25, .11], [half * .28, .25, .11], [half * .69, .25, .11], [half + 1, .25, .11]],
        [[.22, .35, .3], [half * .28, -.23, .8], [half * .69, .64, 1.05], [half + 1, .22, .9]], loosen)), () => .69, (t) => Math.sin(t * Math.PI * 2) * loosen * .45);
      drawStrip(vertical, mirror(blend([[.01, HEIGHT / 2 + 1, .14], [.01, 1.75, .14], [.01, -.9, .13], [.01, -HEIGHT / 2 - 1, .13]],
        [[.04, HEIGHT / 2 + 1, .15], [.13, 1.6, .39], [1 * bow, -.96, .75], [3.4 * bow, -3.95, 1.12]], loosen)), () => .51, (t) => sign * t * loosen * .75);
      drawStrip(loop, mirror(blend([[.09, .3, .66], [1.2 * bow, .99, .79], [2.85 * bow, 1.44, .52], [2.93 * bow, .56, .77], [1.55 * bow, .2, .84], [.13, .28, .56]],
        [[.17, .31, .62], [1.18 * bow, .63, .89], [2.4 * bow, .76, 1.11], [3.25 * bow, .47, 1.14], [4.05 * bow, .39, 1.17], [4.75 * bow, .57, 1.32]], loosen)),
      (t) => THREE.MathUtils.lerp(.17 + .93 * Math.sin(t * Math.PI), .52, loosen), (t) => sign * (.5 * Math.sin(t * Math.PI * 2) + .35 * t * loosen));
      drawStrip(tail, mirror(blend([[.1, .25, .58], [.73 * bow, -.31, .69], [1.43 * bow, -1.51, .44], [2.65 * bow, -2.88, .36], [3.67 * bow, -3.4, .45]],
        [[.21, .2, .56], [.87 * bow, -.51, .94], [1.74 * bow, -1.22, 1.02], [2.8 * bow, -2.42, 1.18], [3.89 * bow, -3.46, 1.41]], loosen)),
      (t) => (.33 + .52 * Math.sin(t * Math.PI)) * Math.min(1, (1 - t) * 12 + .08), (t) => sign * (t * .7 - .3 - loosen * .44));
    }
    knot.scale.setScalar(Math.max(.001, 1 - loosen));
    knot.rotation.z = -.08 + loosen * .9;
    knot.visible = loosen < .995;
  }

  function render() {
    if (ribbonProgress !== previousRibbon) {
      shapeRibbon(ribbonProgress);
      previousRibbon = ribbonProgress;
    }
    const p = fold(paperProgress);
    const loosened = fold(ribbonProgress);
    ribbon.position.z = loosened * 2.1 + p * 2.4;
    ribbon.position.y = -loosened * .8 - p * 9;
    ribbon.rotation.z = loosened * -.12 - p * .18;
    ribbon.visible = paperProgress < .78;
    for (const { sign, pivot } of leaves) {
      pivot.rotation.y = sign * p * 1.59;
      pivot.position.x = sign * (width / 2 + p * .8);
    }
    renderer.render(scene, camera);
  }

  function resize() {
    const displayWidth = canvas.clientWidth || window.innerWidth;
    const displayHeight = canvas.clientHeight || window.innerHeight;
    camera.aspect = displayWidth / displayHeight;
    camera.updateProjectionMatrix();
    width = HEIGHT * camera.aspect;
    const envelopeScale = Math.min(1, width / 8.5);
    envelope.scale.setScalar(envelopeScale);
    envelope.position.x = 1.42 * envelopeScale;
    renderer.setSize(displayWidth, displayHeight, false);
    for (const { sign, panel } of leaves) {
      panel.scale.set(width / 2 + .025, HEIGHT + .1, 1);
      panel.position.x = -sign * width / 4;
    }
    previousRibbon = -1;
    render();
  }

  function setPhase(phase, duration) {
    cancelAnimationFrame(frame);
    envelope.visible = phase === 'wrapped' || phase === 'loading';
    const untying = phase === 'untying';
    const opening = phase === 'opening';
    if (phase === 'untied') {
      ribbonProgress = 1;
      paperProgress = 0;
      render();
      return;
    }
    if (!untying && !opening) { render(); return; }
    const started = performance.now();
    function animate(now) {
      const progress = duration === 0 ? 1 : Math.min(1, (now - started) / duration);
      ribbonProgress = untying ? progress : 1;
      paperProgress = opening ? progress : 0;
      render();
      if (progress < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize);
  return {
    setPhase,
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      scene.traverse((object) => object.geometry?.dispose());
      paperTexture.dispose();
      velvetTexture.dispose();
      paper.dispose();
      velvet.dispose();
      envelope.material.map.dispose();
      envelope.material.dispose();
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}
