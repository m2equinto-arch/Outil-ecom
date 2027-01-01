import { FLOOR_TOP } from '../config.js';
import { box, group, put } from '../build.js';

export function buildZoneRug(pole) {
  const g = group(pole.x, FLOOR_TOP + 0.01, pole.z);
  const base = put(g, box(3.6, 0.04, 2.7, pole.rugColor, { rough: 0.96, cast: false }), 0, 0.02, 0);
  base.userData.poleId = pole.id;

  const trim = put(g, box(3.68, 0.012, 2.78, pole.color, { rough: 0.9, cast: false }), 0, 0.004, 0);
  trim.userData.poleId = pole.id;

  return g;
}
