import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAMERA_CONFIG } from './config.js';

export function createAtelierCamera(aspect) {
  const f = CAMERA_CONFIG.frustum;
  const camera = new THREE.OrthographicCamera(-f * aspect, f * aspect, f, -f, 0.1, 200);
  camera.position.set(...CAMERA_CONFIG.position);
  camera.lookAt(...CAMERA_CONFIG.target);
  return camera;
}

export function createAtelierControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);
  controls.target.set(...CAMERA_CONFIG.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableRotate = true;
  controls.rotateSpeed = 0.5;
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.42;
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.enableZoom = true;
  controls.minZoom = CAMERA_CONFIG.minZoom;
  controls.maxZoom = CAMERA_CONFIG.maxZoom;
  controls.update();
  return controls;
}

export function clampAtelierPan(camera, controls) {
  const b = CAMERA_CONFIG.panBounds;
  const t = controls.target;
  const cx = Math.min(b.maxX, Math.max(b.minX, t.x));
  const cz = Math.min(b.maxZ, Math.max(b.minZ, t.z));
  if (cx !== t.x || cz !== t.z) {
    const dx = cx - t.x;
    const dz = cz - t.z;
    t.x = cx;
    t.z = cz;
    camera.position.x += dx;
    camera.position.z += dz;
  }
}
