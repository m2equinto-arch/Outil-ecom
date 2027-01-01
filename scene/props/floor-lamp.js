import * as THREE from 'three';
import { COLORS, footY } from '../config.js';
import { cyl, group, put } from '../build.js';

export function buildLoungeLamp(x = -2.2, z = -0.7) {
  const g = group(x, 0, z);
  put(g, cyl(0.28, 0.34, 0.08, COLORS.glassFrame, { metal: 0.6 }), 0, footY(0.08), 0);
  put(g, cyl(0.035, 0.035, 2.5, COLORS.glassFrame, { metal: 0.6 }), 0, 1.28, 0);

  const arm = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.03, 10, 24, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: COLORS.glassFrame, metalness: 0.6, roughness: 0.35 }));
  arm.position.set(1.05, 2.45, 0);
  arm.rotation.z = Math.PI * 0.05;
  g.add(arm);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xf4ead8,
    emissive: COLORS.lampWarm,
    emissiveIntensity: 0.65,
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.44, 16, 1, true), shadeMat);
  shade.position.set(1.9, 2.52, 0);
  g.add(shade);

  const bulb = new THREE.PointLight(COLORS.lampWarm, 18, 9, 2);
  bulb.position.set(1.9, 2.4, 0);
  g.add(bulb);

  return { group: g, shadeMat, bulb };
}
