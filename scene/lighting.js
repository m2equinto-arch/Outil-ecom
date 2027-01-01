import * as THREE from 'three';

export function createReflectionEnv(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xeae4d8);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff8ec, side: THREE.DoubleSide })
  );
  panel.position.set(6, 10, 6);
  panel.lookAt(0, 0, 0);
  envScene.add(panel);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(envScene, 0.05, 0.1, 40);
  pmrem.dispose();
  panel.geometry.dispose();
  panel.material.dispose();
  return target;
}

export function addAtelierLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xf6f0e6, 0xb8966b, 1.05);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe7c2, 1.65);
  sun.position.set(16, 24, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 70;
  const d = 16;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 3;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xd9e6f2, 0.45);
  fill.position.set(-14, 10, -10);
  scene.add(fill);

  return { hemi, sun, fill };
}

export function applyLightingMode(lights, mode) {
  if (mode === 'on') {
    lights.hemi.intensity = 0.65;
    lights.sun.intensity = 0.35;
    lights.sun.color.setHex(0x9cb4d8);
    lights.fill.intensity = 0.25;
  } else if (mode === 'day') {
    lights.hemi.intensity = 1.25;
    lights.sun.intensity = 1.9;
    lights.sun.color.setHex(0xfff1d6);
    lights.fill.intensity = 0.6;
  } else {
    lights.hemi.intensity = 1.05;
    lights.sun.intensity = 1.65;
    lights.sun.color.setHex(0xffe7c2);
    lights.fill.intensity = 0.45;
  }
}
