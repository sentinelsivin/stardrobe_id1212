// Рисует иконки приложения для установки на телефон: web/icon-192.png и web/icon-512.png.
// Запуск из корня репозитория: node tools/icons.js (нужен только Node, без библиотек).
const fs = require('fs'), path = require('path'), zlib = require('zlib');

function png(w, h, px) { // px: Uint8Array RGBA
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(px.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const mix = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

function icon(S) {
  const px = new Uint8Array(S * S * 4), c1 = hex('#071736'), c2 = hex('#2f5fd0'), c3 = hex('#6f63ff'), SS = 3;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let r = 0, g = 0, b = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const u = (x + (sx + .5) / SS) / S, v = (y + (sy + .5) / SS) / S;
      // фон: ночное небо, к низу и вправо светлее
      const t = Math.min(1, (u * .6 + v) / 1.4);
      let col = t < .6 ? c1.map((c, i) => mix(c, c2[i], t / .6)) : c2.map((c, i) => mix(c, c3[i], (t - .6) / .4));
      // звезда-искра в центре и свечение вокруг
      const dx = Math.abs(u - .5) / .34, dy = Math.abs(v - .5) / .34, d = Math.pow(dx, 2 / 3) + Math.pow(dy, 2 / 3);
      const glow = Math.exp(-Math.hypot(u - .5, v - .5) * 9) * .55;
      const a = d <= 1 ? 1 : glow;
      col = col.map((c, i) => mix(c, [240, 248, 255][i], a));
      r += col[0]; g += col[1]; b += col[2];
    }
    const o = (y * S + x) * 4, n = SS * SS;
    px[o] = r / n; px[o + 1] = g / n; px[o + 2] = b / n; px[o + 3] = 255;
  }
  return png(S, S, px);
}
for (const S of [192, 512]) {
  const f = path.join(__dirname, '..', 'web', `icon-${S}.png`);
  fs.writeFileSync(f, icon(S)); console.log(f);
}
