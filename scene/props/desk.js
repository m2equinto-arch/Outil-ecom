import { COLORS, footY } from '../config.js';
import { box, cyl, group, put } from '../build.js';

export function buildPoleDesk(pole) {
  const g = group(pole.x, 0, pole.z);

  const setPole = (obj) => {
    obj.userData.poleId = pole.id;
    obj.traverse((child) => { child.userData.poleId = pole.id; });
    return obj;
  };

  // Plateau bois
  put(g, box(2.5, 0.1, 1.25, COLORS.deskWood, { rough: 0.65 }), 0, 1.05, 0);

  // Pieds métal
  for (const lx of [-1.1, 1.1]) {
    for (const lz of [-0.5, 0.5]) {
      put(g, box(0.09, 1.0, 0.09, COLORS.deskFrame, { metal: 0.5, rough: 0.45 }), lx, footY(1.0), lz);
    }
  }

  // Écran + pied
  put(g, box(0.32, 0.04, 0.24, COLORS.deskFrame, { metal: 0.5 }), 0, 1.12, -0.32);
  put(g, box(0.07, 0.34, 0.07, COLORS.deskFrame, { metal: 0.5 }), 0, 1.28, -0.34);
  put(g, box(1.05, 0.58, 0.05, COLORS.monitorBody, { rough: 0.35 }), 0, 1.56, -0.35);
  put(g, box(0.97, 0.5, 0.01, 0x26323d, { emissive: pole.color, emissiveIntensity: 0.22, rough: 0.2 }), 0, 1.56, -0.32);

  // Chaise ergonomique simplifiée
  const chair = group(0, 0, 0.92);
  put(chair, cyl(0.05, 0.06, 0.45, COLORS.deskFrame, { metal: 0.5 }), 0, footY(0.45), 0);
  put(chair, box(0.62, 0.07, 0.58, 0x45403b, { rough: 0.9 }), 0, 0.68, 0);
  put(chair, box(0.58, 0.52, 0.07, 0x45403b, { rough: 0.9 }), 0, 1.0, -0.26);
  g.add(chair);

  // Marqueur de pôle discret au coin du bureau
  const marker = put(g, cyl(0.14, 0.14, 0.05, pole.color, { emissive: pole.color, emissiveIntensity: 0.55 }), 1.02, 1.12, 0.42);

  return setPole(g);
}
