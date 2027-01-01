import * as THREE from 'three';
import { FLOOR_TOP } from './config.js';

let _poolTex = null;

function getPoolTexture() {
  if (_poolTex) return _poolTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 224, 172, 0.95)');
  g.addColorStop(0.5, 'rgba(255, 206, 140, 0.32)');
  g.addColorStop(1, 'rgba(255, 206, 140, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  _poolTex = new THREE.CanvasTexture(canvas);
  _poolTex.colorSpace = THREE.SRGBColorSpace;
  return _poolTex;
}

export function createLightPools(positions, radius = 3.2) {
  const group = new THREE.Group();
  const pools = [];
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);

  for (const [x, z] of positions) {
    const mat = new THREE.MeshBasicMaterial({
      map: getPoolTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, FLOOR_TOP + 0.03, z);
    group.add(mesh);
    pools.push(mesh);
  }

  return { group, pools };
}

export function applyNightPools(pools, amount) {
  const clamped = Math.max(0, Math.min(1, amount));
  for (const p of pools) {
    p.material.opacity = clamped * 0.55;
    p.visible = clamped > 0.01;
  }
}

export function releaseNightPools() {
  _poolTex?.dispose();
  _poolTex = null;
}
