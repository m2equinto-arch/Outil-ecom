import { COLORS, footY } from '../build.js';
import { box, cyl, group, put } from '../build.js';
import { createScreenTexture } from '../textures.js';

export function buildPoleDesk(pole) {
  const g = group(pole.x, 0, pole.z);

  const setPole = (obj) => {
    obj.userData.poleId = pole.id;
    obj.traverse((child) => { child.userData.poleId = pole.id; });
    return obj;
  };

  put(g, box(2.55, 0.1, 1.3, COLORS.deskWood, { rough: 0.62 }), 0, 1.05, 0);
  put(g, box(2.45, 0.025, 1.2, COLORS.trimWood, { rough: 0.72, cast: false }), 0, 1.105, 0);

  for (const lx of [-1.12, 1.12]) {
    for (const lz of [-0.5, 0.5]) {
      put(g, box(0.09, 1.0, 0.09, COLORS.deskFrame, { metal: 0.55, rough: 0.42 }), lx, footY(1.0), lz);
    }
  }

  const screenTex = createScreenTexture('#' + pole.color.toString(16).padStart(6, '0'));
  put(g, box(0.34, 0.04, 0.24, COLORS.deskFrame, { metal: 0.5 }), 0, 1.12, -0.32);
  put(g, box(0.07, 0.34, 0.07, COLORS.deskFrame, { metal: 0.5 }), 0, 1.28, -0.34);
  put(g, box(1.12, 0.62, 0.055, COLORS.monitorBody, { rough: 0.35 }), 0, 1.56, -0.35);
  put(g, box(1.02, 0.52, 0.015, 0xffffff, {
    map: screenTex,
    emissive: pole.color,
    emissiveIntensity: 0.14,
    rough: 0.25,
  }), 0, 1.56, -0.315);

  put(g, box(0.68, 0.025, 0.22, 0x2c2b29, { rough: 0.75 }), -0.1, 1.12, 0.22);
  put(g, box(0.24, 0.01, 0.26, pole.rugColor, { rough: 0.92, cast: false }), 0.52, 1.11, 0.22);

  const chair = group(0, 0, 0.95);
  put(chair, cyl(0.05, 0.06, 0.45, COLORS.deskFrame, { metal: 0.5 }), 0, footY(0.45), 0);
  put(chair, box(0.66, 0.08, 0.6, 0x45403b, { rough: 0.9 }), 0, 0.68, 0);
  put(chair, box(0.62, 0.54, 0.075, 0x45403b, { rough: 0.9 }), 0, 1.0, -0.27);
  g.add(chair);

  put(g, cyl(0.15, 0.15, 0.05, pole.color, { emissive: pole.color, emissiveIntensity: 0.5 }), 1.04, 1.12, 0.45);

  return setPole(g);
}
