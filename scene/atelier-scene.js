import * as THREE from 'three';
import { CAMERA_CONFIG, FLOOR_TOP, POLES, ROOM } from './config.js';
import { box, cyl, group, put, disposeSubtree, COLORS } from './build.js';
import { createAtelierRenderer } from './renderer.js';
import { createAtelierCamera, createAtelierControls, clampAtelierPan } from './camera.js';
import { createReflectionEnv, addAtelierLighting, applyLightingMode } from './lighting.js';
import { createLightPools, applyNightPools, releaseNightPools } from './night-lights.js';
import { buildZoneRug } from './props/rug.js';
import { buildPoleDesk } from './props/desk.js';
import { buildLoungeLamp } from './props/floor-lamp.js';

function buildShell(root) {
  // Parquet chêne
  const slab = put(root, box(ROOM.W, ROOM.floorThickness, ROOM.D, COLORS.floorOak, { rough: 0.78 }), 0, 0, 0);
  slab.receiveShadow = true;

  // Murs arrière et gauche
  const backWall = put(root, box(ROOM.W, ROOM.H, ROOM.wallT, COLORS.wallCream, { rough: 0.9 }), 0, FLOOR_TOP + ROOM.H / 2, -ROOM.D / 2);
  const leftWall = put(root, box(ROOM.wallT, ROOM.H, ROOM.D, COLORS.wallSage, { rough: 0.9 }), -ROOM.W / 2, FLOOR_TOP + ROOM.H / 2, 0);
  backWall.receiveShadow = true;
  leftWall.receiveShadow = true;

  // Verrière minimaliste sur le mur gauche
  for (let i = -2; i <= 2; i++) {
    put(root, box(0.08, 3.2, 0.08, COLORS.glassFrame, { metal: 0.5 }), -ROOM.W / 2 + 0.16, 2.5, i * 1.9);
  }
  put(root, box(0.08, 0.08, 9.8, COLORS.glassFrame, { metal: 0.5 }), -ROOM.W / 2 + 0.16, 4.1, 0);

  // Bibliothèque arrière
  const shelf = group(0, FLOOR_TOP, -ROOM.D / 2 + 0.42);
  put(shelf, box(4.6, 2.4, 0.55, COLORS.trimWood, { rough: 0.75 }), 0, 1.2, 0);
  root.add(shelf);

  // Coin Lounge central
  const loungeRug = put(root, box(5.4, 0.04, 3.8, COLORS.rugLounge, { rough: 0.96, cast: false }), 0, FLOOR_TOP + 0.015, 0.2);
  loungeRug.receiveShadow = true;

  const sofaA = group(-1.45, FLOOR_TOP, -0.7);
  put(sofaA, box(2.1, 0.42, 0.85, COLORS.sofaLinen, { rough: 0.92 }), 0, 0.21, 0);
  put(sofaA, box(2.1, 0.42, 0.22, COLORS.sofaLinen, { rough: 0.92 }), 0, 0.55, -0.32);
  root.add(sofaA);

  const sofaB = group(1.45, FLOOR_TOP, -0.7);
  put(sofaB, box(2.1, 0.42, 0.85, COLORS.sofaLinen, { rough: 0.92 }), 0, 0.21, 0);
  put(sofaB, box(2.1, 0.42, 0.22, COLORS.sofaLinen, { rough: 0.92 }), 0, 0.55, -0.32);
  root.add(sofaB);

  put(root, cyl(0.75, 0.75, 0.36, COLORS.tableStone, { segments: 24, rough: 0.7 }), 0, FLOOR_TOP + 0.18, 0.35);

  const armchair = group(0, FLOOR_TOP, 1.45);
  put(armchair, box(0.95, 0.4, 0.85, COLORS.sofaAccent, { rough: 0.92 }), 0, 0.2, 0);
  put(armchair, box(0.95, 0.42, 0.2, COLORS.sofaAccent, { rough: 0.92 }), 0, 0.5, -0.32);
  root.add(armchair);

  // Plantes d'ambiance
  for (const [px, pz] of [[-7.6, -5.5], [7.6, -5.4], [-7.6, 5.4], [7.6, 5.4]]) {
    const pot = put(root, cyl(0.42, 0.34, 0.68, COLORS.plantPot, { rough: 0.88 }), px, FLOOR_TOP + 0.34, pz);
    pot.castShadow = true;
    put(root, cyl(0.15, 0.68, 1.35, COLORS.plantLeaf, { segments: 9, rough: 0.82 }), px, FLOOR_TOP + 1.35, pz);
  }
}

export function createAtelierScene({ canvas, onSelectPole }) {
  const renderer = createAtelierRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.bgBackdrop);

  const env = createReflectionEnv(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.22;

  const getAspect = () => (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
  const camera = createAtelierCamera(getAspect());
  const controls = createAtelierControls(camera, canvas);
  const lights = addAtelierLighting(scene);

  const root = new THREE.Group();
  scene.add(root);
  buildShell(root);

  const clickableObjects = [];
  for (const pole of POLES) {
    const rug = buildZoneRug(pole);
    const desk = buildPoleDesk(pole);
    root.add(rug, desk);
    clickableObjects.push(rug, desk);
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

  // Clic (sans drag) sur un pôle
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
