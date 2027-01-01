import * as THREE from 'three';
import { COLORS, FLOOR_TOP } from './config.js';

const _mats = new Map();

export function mat(color, opts = {}) {
  const {
    rough = 0.82,
    metal = 0.0,
    emissive = 0x000000,
    emissiveIntensity = 0,
    map = null,
    bumpMap = null,
    bumpScale = 0.02,
    side = THREE.FrontSide,
  } = opts;

  const key = [
    color, rough, metal, emissive, emissiveIntensity,
    map?.uuid || '', bumpMap?.uuid || '', bumpScale, side,
  ].join('|');

  if (_mats.has(key)) return _mats.get(key);
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: rough,
    metalness: metal,
    emissive,
    emissiveIntensity,
    map,
    bumpMap,
    bumpScale,
    side,
  });
  _mats.set(key, m);
  return m;
}

export function box(w, h, d, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts));
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  return m;
}

export function cyl(rTop, rBot, h, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, opts.segments || 14), mat(color, opts));
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  return m;
}

export function group(x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  return g;
}

export function put(parent, obj, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}

export function footY(h) {
  return FLOOR_TOP - 0.015 + h / 2;
}

export function disposeSubtree(root) {
  const disposables = new Set();
  root?.traverse((obj) => {
    if (obj.geometry) disposables.add(obj.geometry);
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      disposables.add(m);
      for (const k of ['map', 'emissiveMap', 'roughnessMap', 'bumpMap', 'normalMap']) {
        if (m[k]) disposables.add(m[k]);
      }
    }
    obj.shadow?.dispose?.();
  });
  for (const d of disposables) d.dispose?.();
  _mats.clear();
}

export { COLORS };
