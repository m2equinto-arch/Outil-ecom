// Configuration centrale de l'Atelier 3D Maison Japandi
export const ROOM = {
  W: 18,
  D: 14,
  H: 5.5,
  wallT: 0.28,
  floorThickness: 0.24,
};

export const FLOOR_TOP = ROOM.floorThickness / 2;

export const COLORS = {
  bgBackdrop: 0xf2eee6,
  wallCream: 0xebe6dc,
  wallSage: 0xc9d1c4,
  floorOak: 0xc59d6c,
  floorOakAlt: 0xb78e5d,
  trimWood: 0x76563c,
  glassFrame: 0x2f2b28,
  glassTint: 0xdbe6ec,
  rugLounge: 0xf2ede4,
  sofaLinen: 0xd8cec0,
  sofaAccent: 0xc47b5c,
  tableStone: 0xd7c4a8,
  deskWood: 0x9b724b,
  deskFrame: 0x34302d,
  monitorBody: 0x1e2024,
  plantLeaf: 0x5c7d63,
  plantPot: 0xb97b5c,
  lampWarm: 0xffe4b5,
};

export const POLES = [
  { id: 1, label: '1. Fiche & notes', x: -5.2, z: -3.2, color: 0x638a6a, rugColor: 0xc5d8c8 },
  { id: 2, label: '2. Champs méta', x: 5.2, z: -3.0, color: 0xcc8949, rugColor: 0xe3d2bc },
  { id: 3, label: '3. Blocs B1/B2', x: -5.6, z: 3.1, color: 0x5c849c, rugColor: 0xc6d6e0 },
  { id: 4, label: '4. Galerie 4:5', x: 0.0, z: 4.9, color: 0x9c6c5c, rugColor: 0xdfc8c2 },
  { id: 5, label: '5. SEO & contrôle', x: 5.6, z: 3.1, color: 0x7b5c9c, rugColor: 0xd2c9de },
];

export const CAMERA_CONFIG = {
  frustum: 13.5,
  position: [19, 17.5, 19],
  target: [0, 0.8, 0],
  minZoom: 0.65,
  maxZoom: 3.4,
  panBounds: { minX: -9, maxX: 9, minZ: -8, maxZ: 8 },
};
