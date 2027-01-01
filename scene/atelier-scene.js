import * as THREE from 'three';
import { CAMERA_CONFIG, FLOOR_TOP, POLES, ROOM } from './config.js';
import { box, cyl, group, put, disposeSubtree, COLORS } from './build.js';
import { createOakFloorTextures, createPlasterTexture } from './textures.js';
import { createAtelierRenderer } from './renderer.js';
import { createAtelierCamera, createAtelierControls, clampAtelierPan } from './camera.js';
import { createReflectionEnv, addAtelierLighting, applyLightingMode } from './lighting.js';
import { createLightPools, applyNightPools, releaseNightPools } from './night-lights.js';
import { buildZoneRug } from './props/rug.js';
import { buildPoleDesk } from './props/desk.js';
import { buildLoungeLamp } from './props/floor-lamp.js';

function buildDetailedPlant(root, x, z, scale = 1) {
  const g = group(x, FLOOR_TOP, z);
  put(g, cyl(0.44 * scale, 0.34 * scale, 0.68 * scale, COLORS.plantPot, { rough: 0.88 }), 0, 0.34 * scale, 0);
  put(g, cyl(0.38 * scale, 0.38 * scale, 0.06 * scale, 0x3b2d22, { rough: 0.95, cast: false }), 0, 0.67 * scale, 0);

  const leafColors = [0x4c6e54, 0x5f8567, 0x769a7b];
  const count = 7;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = (0.28 + (i % 2) * 0.14) * scale;
    const h = (0.95 + (i % 3) * 0.26) * scale;
    const leaf = put(
      g,
      box(0.28 * scale, h, 0.06 * scale, leafColors[i % leafColors.length], { rough: 0.72 }),
      Math.cos(a) * r,
      0.66 * scale + h * 0.45,
      Math.sin(a) * r
    );
    leaf.rotation.y = -a;
    leaf.rotation.z = -0.22;
  }
  root.add(g);
}

function buildBookshelf(root) {
  const shelf = group(0, FLOOR_TOP, -ROOM.D / 2 + 0.44);
  put(shelf, box(4.8, 2.5, 0.58, COLORS.trimWood, { rough: 0.72 }), 0, 1.25, 0);
  const bookColors = [0xc9b89e, 0x8b9b8e, 0xb97b5c, 0x6f7d84, 0xd8cec0];
  for (const rowY of [0.55, 1.25, 1.95]) {
    put(shelf, box(4.45, 0.06, 0.62, 0x5d422d, { rough: 0.8 }), 0, rowY - 0.28, 0.02);
    for (let i = 0; i < 11; i++) {
      const bx = -1.9 + i * 0.38;
      const bh = 0.34 + ((i * 7) % 3) * 0.07;
      put(shelf, box(0.11, bh, 0.32, bookColors[i % bookColors.length], { rough: 0.85 }), bx, rowY - 0.25 + bh / 2, 0.06);
    }
  }
  root.add(shelf);
}

function buildShell(root) {
  const floorTex = createOakFloorTextures();
  const wallCreamTex = createPlasterTexture('#ebe6dc');
  const wallSageTex = createPlasterTexture('#c9d1c4');

  const slab = put(
    root,
    box(ROOM.W, ROOM.floorThickness, ROOM.D, 0xffffff, {
      map: floorTex.map,
      bumpMap: floorTex.bumpMap,
      bumpScale: 0.025,
      rough: 0.72,
    }),
    0,
    0,
    0
  );
  slab.receiveShadow = true;

  put(root, box(ROOM.W, 0.22, 0.08, COLORS.trimWood, { rough: 0.75 }), 0, FLOOR_TOP + 0.11, -ROOM.D / 2 + 0.16);
  put(root, box(0.08, 0.22, ROOM.D, COLORS.trimWood, { rough: 0.75 }), -ROOM.W / 2 + 0.16, FLOOR_TOP + 0.11, 0);

  const backWall = put(
    root,
    box(ROOM.W, ROOM.H, ROOM.wallT, 0xffffff, { map: wallCreamTex, rough: 0.92 }),
    0,
    FLOOR_TOP + ROOM.H / 2,
    -ROOM.D / 2
  );
  const leftWall = put(
    root,
    box(ROOM.wallT, ROOM.H, ROOM.D, 0xffffff, { map: wallSageTex, rough: 0.92 }),
    -ROOM.W / 2,
    FLOOR_TOP + ROOM.H / 2,
    0
  );
  backWall.receiveShadow = true;
  leftWall.receiveShadow = true;

  for (let i = -2; i <= 2; i++) {
    put(root, box(0.14, 3.2, 0.1, COLORS.glassFrame, { metal: 0.55, rough: 0.35 }), -ROOM.W / 2 + 0.18, 2.5, i * 1.9);
  }
  put(root, box(0.14, 0.1, 9.9, COLORS.glassFrame, { metal: 0.55, rough: 0.35 }), -ROOM.W / 2 + 0.18, 4.1, 0);
  put(root, box(0.14, 0.1, 9.9, COLORS.glassFrame, { metal: 0.55, rough: 0.35 }), -ROOM.W / 2 + 0.18, 0.9, 0);

  buildBookshelf(root);

  const loungeRug = put(root, box(5.4, 0.04, 3.8, COLORS.rugLounge, { rough: 0.96, cast: false }), 0, FLOOR_TOP + 0.015, 0.2);
  loungeRug.receiveShadow = true;

  for (const sx of [-1.45, 1.45]) {
    const sofa = group(sx, FLOOR_TOP, -0.7);
    put(sofa, box(2.1, 0.42, 0.85, COLORS.sofaLinen, { rough: 0.92 }), 0, 0.21, 0);
    put(sofa, box(2.1, 0.42, 0.22, COLORS.sofaLinen, { rough: 0.92 }), 0, 0.55, -0.32);
    put(sofa, box(0.2, 0.3, 0.8, COLORS.sofaLinen, { rough: 0.92 }), -0.96, 0.44, 0);
    put(sofa, box(0.2, 0.3, 0.8, COLORS.sofaLinen, { rough: 0.92 }), 0.96, 0.44, 0);
    root.add(sofa);
  }

  put(root, cyl(0.76, 0.76, 0.36, COLORS.tableStone, { segments: 24, rough: 0.68 }), 0, FLOOR_TOP + 0.18, 0.35);

  const armchair = group(0, FLOOR_TOP, 1.45);
  put(armchair, box(0.95, 0.4, 0.85, COLORS.sofaAccent, { rough: 0.92 }), 0, 0.2, 0);
  put(armchair, box(0.95, 0.42, 0.2, COLORS.sofaAccent, { rough: 0.92 }), 0, 0.5, -0.32);
  root.add(armchair);

  buildDetailedPlant(root, -7.6, -5.5, 1.05);
  buildDetailedPlant(root, 7.6, -5.4, 0.95);
  buildDetailedPlant(root, -7.6, 5.4, 1.0);
  buildDetailedPlant(root, 7.6, 5.4, 1.05);
}

export function createAtelierScene({ canvas, onSelectPole, onProjectPoles }) {
  const renderer = createAtelierRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.bgBackdrop);

  const env = createReflectionEnv(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.24;

  const getAspect = () => (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
  const camera = createAtelierCamera(getAspect());
  const controls = createAtelierControls(camera, canvas);
  const lights = addAtelierLighting(scene);

  const root = new THREE.Group();
  scene.add(root);
  buildShell(root);

  const clickableObjects = [];
  const poleAnchors = [];

  for (const pole of POLES) {
    const rug = buildZoneRug(pole);
    const desk = buildPoleDesk(pole);
    root.add(rug, desk);
    clickableObjects.push(rug, desk);
    poleAnchors.push({
      id: pole.id,
      label: pole.label,
      color: '#' + pole.color.toString(16).padStart(6, '0'),
      worldPos: new THREE.Vector3(pole.x, FLOOR_TOP + 2.35, pole.z),
    });
  }

  const lamp = buildLoungeLamp(-2.3, -0.8);
  root.add(lamp.group);

  const pools = createLightPools(POLES.map((p) => [p.x, p.z]), 2.6);
  root.add(pools.group);

  let lightsMode = 'auto';
  let rafId = 0;
  let disposed = false;

  const resize = () => {
    if (disposed) return;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    const f = CAMERA_CONFIG.frustum;
    camera.left = -f * aspect;
    camera.right = f * aspect;
    camera.top = f;
    camera.bottom = -f;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  window.addEventListener('resize', resize);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = null;

  const onPointerDown = (e) => { downPos = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e) => {
    if (!downPos) return;
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    downPos = null;
    if (dist > 6) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableObjects, true);
    const poleId = hits[0]?.object?.userData?.poleId;
    if (poleId) onSelectPole?.(poleId);
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);

  const projVec = new THREE.Vector3();
  const tick = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(tick);

    const amount = lightsMode === 'on' ? 1 : lightsMode === 'day' ? 0 : 0.15;
    applyNightPools(pools.pools, amount);
    lamp.bulb.intensity = lightsMode === 'on' ? 42 : lightsMode === 'day' ? 4 : 18;
    lamp.shadeMat.emissiveIntensity = lightsMode === 'on' ? 1.2 : lightsMode === 'day' ? 0.25 : 0.65;

    controls.update();
    clampAtelierPan(camera, controls);
    renderer.render(scene, camera);

    if (onProjectPoles) {
      const rect = canvas.getBoundingClientRect();
      const projected = poleAnchors.map((a) => {
        projVec.copy(a.worldPos).project(camera);
        return {
          id: a.id,
          label: a.label,
          color: a.color,
          x: (projVec.x * 0.5 + 0.5) * rect.width,
          y: (-projVec.y * 0.5 + 0.5) * rect.height,
          visible: projVec.z >= -1 && projVec.z <= 1,
        };
      });
      onProjectPoles(projected);
    }
  };
  tick();

  return {
    zoomBy(factor) {
      camera.zoom = Math.max(CAMERA_CONFIG.minZoom, Math.min(CAMERA_CONFIG.maxZoom, camera.zoom * factor));
      camera.updateProjectionMatrix();
    },
    resetCamera() {
      camera.position.set(...CAMERA_CONFIG.position);
      controls.target.set(...CAMERA_CONFIG.target);
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      controls.update();
    },
    cycleLightsMode() {
      lightsMode = lightsMode === 'auto' ? 'on' : lightsMode === 'on' ? 'day' : 'auto';
      applyLightingMode(lights, lightsMode);
      return lightsMode;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposeSubtree(root);
      releaseNightPools();
      env.dispose();
      renderer.dispose();
    },
  };
}
```[cite: 41, 42, 43, 44]

Une fois ces fichiers mis à jour sur GitHub, fais un `Ctrl+Shift+R` / `Cmd+Shift+R` pour vérifier le parquet texturé, la bibliothèque, les plantes et les vignettes des 5 pôles.
