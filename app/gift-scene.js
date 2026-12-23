import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const HEIGHT = 8;
const SEGMENTS = 44;
const CROSS_SEGMENTS = 6;
const ENVELOPE_ANGLE = -.225;
const ENVELOPE_NUDGE_DELAY = 3000;
const ENVELOPE_NUDGE_DURATION = 640;

function makeVelvetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const context = canvas.getContext('2d');
  const image = context.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const grain = (Math.random() - .5) * 20 + Math.sin(y * 1.7 + x * .68) * 3;
      const offset = (y * canvas.width + x) * 4;
      image.data[offset] = 93 + grain;
      image.data[offset + 1] = 4 + grain * .25;
      image.data[offset + 2] = 16 + grain * .5;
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

function makeEnvelope(palette) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 384;
  const context = canvas.getContext('2d');
  // Match the radial paper finish on the CSS envelope used for the pull animation.
  const centerX = canvas.width * .24;
  const centerY = canvas.height * .10;
  const radiusX = canvas.width - centerX;
  const radiusY = canvas.height - centerY;
  context.save();
  context.translate(centerX, centerY);
  context.scale(radiusX, radiusY);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, Math.SQRT2 * .76);
  gradient.addColorStop(0, palette.getPropertyValue('--envelope-front-highlight').trim());
  gradient.addColorStop(1, palette.getPropertyValue('--envelope-front-red').trim());
  context.fillStyle = gradient;
  context.fillRect(-centerX / radiusX, -centerY / radiusY, canvas.width / radiusX, canvas.height / radiusY);
  context.restore();
  context.strokeStyle = palette.getPropertyValue('--envelope-edge').trim();
  context.lineWidth = 2;
  context.strokeRect(1, 1, 638, 382);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 2.088), material);
  mesh.position.set(1.42, 1.27, .052);
  mesh.rotation.z = ENVELOPE_ANGLE;
  mesh.castShadow = true;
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

function easeBetween(value, start, end) {
  return fold(THREE.MathUtils.clamp((value - start) / (end - start), 0, 1));
}

function blend(from, to, amount) {
  return from.map((point, index) => point.map((axis, axisIndex) => THREE.MathUtils.lerp(axis, to[index][axisIndex], amount)));
}

export function createGiftScene(canvas, paperImage) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  const depth = HEIGHT / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  camera.position.set(0, 0, depth);

  const ambient = new THREE.HemisphereLight(0xfff2eb, 0x482830, 1.45);
  const key = new THREE.DirectionalLight(0xfff1ed, 2.6);
  key.position.set(-4, 5, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: .5, far: 27 });
  key.shadow.bias = -.00025;
  key.shadow.normalBias = .012;
  key.shadow.radius = 3;
  scene.add(ambient, key);

  const paperTexture = new THREE.Texture(paperImage);
  paperTexture.colorSpace = THREE.SRGBColorSpace;
  paperTexture.anisotropy = 4;
  paperTexture.needsUpdate = true;
  const paper = new THREE.MeshBasicMaterial({ map: paperTexture, side: THREE.DoubleSide });
  const paperShadow = new THREE.ShadowMaterial({ color: '#201710', opacity: .42 });
  const velvetTexture = makeVelvetTexture();
  const velvet = new THREE.MeshPhysicalMaterial({ map: velvetTexture, roughness: .72, specularIntensity: .25, sheen: .8,
    sheenColor: new THREE.Color('#8f1023'), sheenRoughness: .72, side: THREE.DoubleSide });
  const ribbon = new THREE.Group();
  scene.add(ribbon);
  const vertical = makeStrip(velvet);
  ribbon.add(vertical);
  const envelope = makeEnvelope(getComputedStyle(canvas));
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
    const shadow = new THREE.Mesh(geometry.clone(), paperShadow);
    shadow.position.z = .004;
    shadow.receiveShadow = true;
    panel.add(shadow);
    pivot.add(panel);
    scene.add(pivot);
    const strips = Array.from({ length: 3 }, () => makeStrip(velvet));
    ribbon.add(...strips);
    return { sign, pivot, panel, strips };
  });

  let width = HEIGHT;
  let frame = 0;
  let envelopeTimer;
  let currentPhase = 'loading';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ribbonProgress = 0;
  let paperProgress = 0;
  let previousRibbon = -1;
  function shapeRibbon(progress) {
    const half = width / 2;
    const bow = Math.min(1, width / 11);
    const drawUp = easeBetween(progress, .32, .94);
    vertical.visible = drawUp < 1;
    if (vertical.visible) {
      const lift = drawUp * 9.9;
      drawStrip(vertical, [
        [0, 5.1 + lift, .12], [0, 2 + lift, .12], [drawUp * .19, -.7 + lift, .14],
        [drawUp * .66, -4.9 + lift, .15 + drawUp * .37],
      ],
      () => .54, (t) => -.37 * t * drawUp);
    }

    for (const { sign, strips: [horizontal, loop, tail] } of leaves) {
      const mirror = (points) => points.map(([x, y, z]) => [x * sign, y, z]);
      const release = easeBetween(progress, sign > 0 ? .2 : .33, sign > 0 ? .76 : .88);
      const settling = Math.max(0, (progress - .66) / .34);
      const flutter = Math.sin(settling * Math.PI * 2.5) * (1 - settling) ** 2 * release;
      const looseBand = [
        [half * (sign > 0 ? .23 : .19) + flutter * .32, (sign > 0 ? -3.05 : -2.51) + flutter * .43, .32],
        [half * .27, -2.03 + flutter * .23, .53],
        [half * .39, -1.18, .66],
        [half * .57, -.48, .39],
        [half * .81, -.22, .18],
        [half + 1, .25, .11],
      ];
      const flatBand = [0, .21, .41, .63, .82, 1].map((step) => [step * (half + 1), .25, .11]);
      drawStrip(horizontal, mirror(blend(flatBand, looseBand, release)), () => .69,
        (t) => sign * release * (1 - t) * (.6 * Math.cos(t * Math.PI) + .24 * flutter));

      const remainingBow = 1 - easeBetween(progress, sign > 0 ? .44 : .54, sign > 0 ? .72 : .84);
      loop.visible = remainingBow > .001;
      tail.visible = loop.visible;
      if (loop.visible) {
        const cinch = easeBetween(progress, .02, sign > 0 ? .32 : .47);
        const loopPoints = [[.09, .3, .66], [1.2 * bow, .99, .79], [2.85 * bow, 1.44, .52],
          [2.93 * bow, .56, .77], [1.55 * bow, .2, .84], [.13, .28, .56]]
          .map(([x, y, z]) => [x * (1 - cinch * .74), .26 + (y - .26) * (1 - cinch * .76), z + cinch * .12]);
        drawStrip(loop, mirror(loopPoints), (t) => remainingBow * (.17 + .93 * Math.sin(t * Math.PI)),
          (t) => sign * .5 * Math.sin(t * Math.PI * 2));
        const tiedTail = [[.1, .25, .58], [.73 * bow, -.31, .69], [1.43 * bow, -1.51, .44], [2.65 * bow, -2.88, .36], [3.67 * bow, -3.4, .45]];
        drawStrip(tail, mirror(blend(tiedTail, looseBand.slice(0, 5).reverse(), release)),
          (t) => remainingBow * (.33 + .52 * Math.sin(t * Math.PI)) * Math.min(1, (1 - t) * 12 + .08),
          (t) => sign * (t * .7 - .3));
      }
    }
    const releaseKnot = easeBetween(progress, .28, .59);
    knot.scale.setScalar(Math.max(.001, 1 - releaseKnot));
    knot.position.x = releaseKnot * .31;
    knot.rotation.z = -.08 - releaseKnot * .68;
    knot.visible = releaseKnot < .995;
  }

  function render() {
    if (ribbonProgress !== previousRibbon) {
      shapeRibbon(ribbonProgress);
      previousRibbon = ribbonProgress;
    }
    const p = fold(paperProgress);
    const fall = paperProgress ** 1.55;
    ribbon.position.z = fall * .7;
    ribbon.position.y = -fall * 10;
    ribbon.rotation.z = -fall * .12;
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
    // Match the calendar's centered cover crop across both paper panels.
    const paperAspect = paperImage.naturalWidth / paperImage.naturalHeight;
    paperTexture.repeat.set(Math.min(1, camera.aspect / paperAspect), Math.min(1, paperAspect / camera.aspect));
    paperTexture.offset.set((1 - paperTexture.repeat.x) / 2, (1 - paperTexture.repeat.y) / 2);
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

  function stopEnvelopeNudge() {
    clearTimeout(envelopeTimer);
    cancelAnimationFrame(frame);
    envelope.rotation.z = ENVELOPE_ANGLE;
  }

  function scheduleEnvelopeNudge() {
    if (reduceMotion.matches) return;
    envelopeTimer = window.setTimeout(() => {
      const start = performance.now();
      function nudge(now) {
        const progress = Math.min(1, (now - start) / ENVELOPE_NUDGE_DURATION);
        const wiggle = Math.sin(progress * Math.PI * 4) * Math.sin(progress * Math.PI) ** 2;
        envelope.rotation.z = ENVELOPE_ANGLE + .067 * wiggle;
        render();
        if (progress < 1) frame = requestAnimationFrame(nudge);
        else scheduleEnvelopeNudge();
      }
      frame = requestAnimationFrame(nudge);
    }, ENVELOPE_NUDGE_DELAY);
  }

  function updateNudgePreference() {
    if (currentPhase !== 'wrapped') return;
    stopEnvelopeNudge();
    render();
    scheduleEnvelopeNudge();
  }

  function setPhase(phase, duration) {
    stopEnvelopeNudge();
    currentPhase = phase;
    envelope.visible = phase === 'wrapped' || phase === 'loading';
    if (phase === 'wrapped') scheduleEnvelopeNudge();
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
  reduceMotion.addEventListener('change', updateNudgePreference);
  return {
    setPhase,
    dispose() {
      stopEnvelopeNudge();
      window.removeEventListener('resize', resize);
      reduceMotion.removeEventListener('change', updateNudgePreference);
      scene.traverse((object) => object.geometry?.dispose());
      paperTexture.dispose();
      velvetTexture.dispose();
      paper.dispose();
      paperShadow.dispose();
      velvet.dispose();
      envelope.material.map.dispose();
      envelope.material.dispose();
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}
