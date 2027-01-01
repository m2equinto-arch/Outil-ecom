import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return tex;
}

/** Parquet chêne chaud (lames, joints, micro-variations + bump subtil) */
export function createOakFloorTextures() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = makeCanvas(512, 512);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#c59d6c';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  const palette = ['#c9a273', '#be9564', '#cfab7c', '#b78d5c', '#c49b6a'];

  for (let row = 0; row < planks; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      const tone = palette[(row * 3 + col + 9) % palette.length];
      ctx.fillStyle = tone;
      ctx.fillRect(x, y, 256, plankH);

      ctx.strokeStyle = 'rgba(84, 54, 28, 0.09)';
      ctx.lineWidth = 1;
      for (let f = 5; f < plankH - 4; f += 6) {
        ctx.beginPath();
        ctx.moveTo(x, y + f);
        ctx.bezierCurveTo(x + 80, y + f + 1.5, x + 170, y + f - 1.5, x + 256, y + f);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(72, 46, 24, 0.28)';
      ctx.fillRect(x, y + plankH - 1.5, 256, 1.5);
      ctx.fillRect(x + 254, y, 1.5, plankH);

      bctx.fillStyle = '#525252';
      bctx.fillRect(x, y + plankH - 2, 256, 2);
      bctx.fillRect(x + 254, y, 2, plankH);
    }
  }

  return {
    map: toTexture(c, 3, 2.5, true),
    bumpMap: toTexture(b, 3, 2.5, false),
  };
}

/** Enduit mural mat avec léger grain */
export function createPlasterTexture(baseHex = '#ebe6dc') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const alpha = (i % 5 === 0) ? 0.045 : 0.025;
    ctx.fillStyle = (i % 2 === 0) ? `rgba(255,255,255,${alpha})` : `rgba(60,52,44,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return toTexture(c, 2, 1.5, true);
}

/** Texture d'écran minimaliste avec liseré éditorial */
export function createScreenTexture(accentHex = '#d7c4a8') {
  const c = makeCanvas(256, 160);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b2229';
  ctx.fillRect(0, 0, 256, 160);

  ctx.fillStyle = accentHex;
  ctx.fillRect(14, 14, 72, 8);

  ctx.fillStyle = 'rgba(245,242,235,0.22)';
  ctx.fillRect(14, 34, 140, 6);
  ctx.fillRect(14, 48, 108, 6);

  ctx.fillStyle = 'rgba(215,196,168,0.16)';
  ctx.fillRect(14, 72, 106, 62);
  ctx.fillRect(132, 72, 110, 62);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
