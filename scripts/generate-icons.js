import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function createPng(width, height, getPixel) {
  const rowBytes = 1 + width * 4;
  const rawData = Buffer.alloc(rowBytes * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowBytes;
    rawData[rowOffset] = 0; // PNG filter: None
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = getPixel(x, y, width, height);
      const px = rowOffset + 1 + x * 4;
      rawData[px] = r;
      rawData[px + 1] = g;
      rawData[px + 2] = b;
      rawData[px + 3] = a;
    }
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const toCrc = Buffer.concat([typeBuf, data]);
    crcBuf.writeUInt32BE(crc32(toCrc), 0);
    return Buffer.concat([len, toCrc, crcBuf]);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(rawData, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Letter raster definitions (5x7 grid)
const GLYPH_L = [
  [1, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
];

const GLYPH_S = [
  [0, 1, 1, 1, 1],
  [1, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
  [0, 1, 1, 1, 0],
  [0, 0, 0, 0, 1],
  [0, 0, 0, 0, 1],
  [1, 1, 1, 1, 0],
];

function isInsideRoundedRect(x, y, rx, ry, rw, rh, radius) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  // Check 4 corners
  const cx = x < rx + radius ? rx + radius : x > rx + rw - radius ? rx + rw - radius : x;
  const cy = y < ry + radius ? ry + radius : y > ry + rh - radius ? ry + rh - radius : y;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function renderIcon(size, isMaskable = false) {
  const scale = size / 512;
  const marginScale = isMaskable ? 0.78 : 1.0;
  const offsetX = isMaskable ? size * 0.11 : 0;
  const offsetY = isMaskable ? size * 0.11 : 0;

  return createPng(size, size, (px, py) => {
    // Background gradient: rich slate 950 into indigo / midnight purple
    const t = (px + py) / (size * 2);
    let bgR = Math.round(15 + t * 18);
    let bgG = Math.round(23 + t * 10);
    let bgB = Math.round(42 + t * 35);
    let bgA = 255;

    // Outer squircle for non-maskable icons
    if (!isMaskable) {
      const cornerRadius = size * 0.22;
      if (!isInsideRoundedRect(px, py, 0, 0, size, size, cornerRadius)) {
        return [0, 0, 0, 0];
      }
    }

    // Map pixel to normalized 512x512 space inside margin
    const nx = (px - offsetX) / (scale * marginScale);
    const ny = (py - offsetY) / (scale * marginScale);

    let r = bgR;
    let g = bgG;
    let b = bgB;
    let a = bgA;

    // Letter Wheel Ring: Center (256, 268), radius 148, stroke width 6
    const dxWheel = nx - 256;
    const dyWheel = ny - 268;
    const distWheel = Math.hypot(dxWheel, dyWheel);
    if (distWheel >= 144 && distWheel <= 152) {
      const ringAlpha = 0.35;
      r = Math.round(r * (1 - ringAlpha) + 255 * ringAlpha);
      g = Math.round(g * (1 - ringAlpha) + 255 * ringAlpha);
      b = Math.round(b * (1 - ringAlpha) + 255 * ringAlpha);
    }

    // Connecting golden swipe line between (188, 188) and (324, 324)
    // Approximate segment distance
    const segX1 = 188, segY1 = 188, segX2 = 324, segY2 = 324;
    const lineLen = Math.hypot(segX2 - segX1, segY2 - segY1);
    const u = ((nx - segX1) * (segX2 - segX1) + (ny - segY1) * (segY2 - segY1)) / (lineLen * lineLen);
    if (u >= 0 && u <= 1) {
      const projX = segX1 + u * (segX2 - segX1);
      const projY = segY1 + u * (segY2 - segY1);
      const distLine = Math.hypot(nx - projX, ny - projY);
      if (distLine <= 10) {
        const lineAlpha = Math.max(0, 1 - distLine / 10) * 0.85;
        r = Math.round(r * (1 - lineAlpha) + 251 * lineAlpha);
        g = Math.round(g * (1 - lineAlpha) + 191 * lineAlpha);
        b = Math.round(b * (1 - lineAlpha) + 36 * lineAlpha);
      }
    }

    // Star node accents
    const nodes = [
      [256, 120],
      [390, 210],
      [122, 210],
      [256, 416],
    ];
    for (const [cx, cy] of nodes) {
      const d = Math.hypot(nx - cx, ny - cy);
      if (d <= 10) {
        const nodeAlpha = Math.max(0, 1 - d / 10);
        r = Math.round(r * (1 - nodeAlpha) + 253 * nodeAlpha);
        g = Math.round(g * (1 - nodeAlpha) + 224 * nodeAlpha);
        b = Math.round(b * (1 - nodeAlpha) + 71 * nodeAlpha);
      }
    }

    // Crossword Tile 1: (120, 120), size 136x136, radius 28 -> Magenta (#D946EF)
    // Shadow first
    if (isInsideRoundedRect(nx, ny, 120, 128, 136, 136, 28)) {
      r = Math.round(r * 0.5);
      g = Math.round(g * 0.5);
      b = Math.round(b * 0.5);
    }
    if (isInsideRoundedRect(nx, ny, 120, 120, 136, 136, 28)) {
      const tileProgress = (ny - 120) / 136;
      let tr = Math.round(244 - tileProgress * 52); // F472B6 -> C026D3
      let tg = Math.round(114 - tileProgress * 76);
      let tb = Math.round(182 + tileProgress * 29);

      // Border highlight
      const onBorder =
        !isInsideRoundedRect(nx, ny, 124, 124, 128, 128, 24);
      if (onBorder) {
        tr = 245; tg = 208; tb = 254; // #F5D0FE
      }

      // Glyph 'L' inside tile (centered in 120..256, 120..256)
      const glyphX = Math.floor((nx - 156) / 13);
      const glyphY = Math.floor((ny - 146) / 12);
      if (glyphX >= 0 && glyphX < 5 && glyphY >= 0 && glyphY < 7) {
        if (GLYPH_L[glyphY][glyphX]) {
          tr = 255; tg = 255; tb = 255;
        }
      }

      r = tr; g = tg; b = tb;
    }

    // Crossword Tile 2: (256, 256), size 136x136, radius 28 -> Sky Blue (#0EA5E9)
    if (isInsideRoundedRect(nx, ny, 256, 264, 136, 136, 28)) {
      r = Math.round(r * 0.5);
      g = Math.round(g * 0.5);
      b = Math.round(b * 0.5);
    }
    if (isInsideRoundedRect(nx, ny, 256, 256, 136, 136, 28)) {
      const tileProgress = (ny - 256) / 136;
      let tr = Math.round(56 - tileProgress * 54); // 38BDF8 -> 0284C7
      let tg = Math.round(189 - tileProgress * 57);
      let tb = Math.round(248 - tileProgress * 49);

      const onBorder =
        !isInsideRoundedRect(nx, ny, 260, 260, 128, 128, 24);
      if (onBorder) {
        tr = 186; tg = 230; tb = 253; // #BAE6FD
      }

      // Glyph 'S' inside tile
      const glyphX = Math.floor((nx - 292) / 13);
      const glyphY = Math.floor((ny - 282) / 12);
      if (glyphX >= 0 && glyphX < 5 && glyphY >= 0 && glyphY < 7) {
        if (GLYPH_S[glyphY][glyphX]) {
          tr = 255; tg = 255; tb = 255;
        }
      }

      r = tr; g = tg; b = tb;
    }

    return [r, g, b, a];
  });
}

const publicDir = path.resolve('./public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

console.log('Generating PWA icons...');

// 512x512
const icon512 = renderIcon(512, false);
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), icon512);

// 192x192
const icon192 = renderIcon(192, false);
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), icon192);

// Maskable 512x512 with safe zone padding
const iconMaskable = renderIcon(512, true);
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), iconMaskable);

// Apple touch icon 180x180
const appleIcon = renderIcon(180, false);
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), appleIcon);

console.log('Icons generated successfully:');
console.log(' - pwa-512x512.png (', icon512.length, 'bytes )');
console.log(' - pwa-192x192.png (', icon192.length, 'bytes )');
console.log(' - pwa-maskable-512x512.png (', iconMaskable.length, 'bytes )');
console.log(' - apple-touch-icon.png (', appleIcon.length, 'bytes )');
