// 產生「加到手機桌面」用的遊戲圖示（橘紅色底＋白色 × 符號，配合遊戲主題）
// 用法（在專案根目錄）：node tools/make-icons.js
// 只用 Node 內建的 zlib，不需要安裝套件。產出 icon-512.png、icon-192.png、apple-touch-icon.png
const fs = require('fs');
const zlib = require('zlib');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function inThickLine(px, py, x1, y1, x2, y2, halfW) {
  const dx = x2-x1, dy = y2-y1, len2 = dx*dx+dy*dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px-x1)*dx+(py-y1)*dy)/len2)) : 0;
  const nx = x1+t*dx, ny = y1+t*dy;
  return Math.sqrt((px-nx)*(px-nx)+(py-ny)*(py-ny)) < halfW;
}

function makeIcon(size) {
  const S = 4; // 4x4 超採樣消鋸齒
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let rr = 0, gg = 0, bb = 0;
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const px = (x + (sx + 0.5) / S) / size;
        const py = (y + (sy + 0.5) / S) / size;
        const t = py; // 上淺下深橘紅漸層
        // 底色：橘紅漸層（配合 --orange:#FF8C00）
        let c = [255 - 30*t, 140 - 60*t, 0 + 20*t];
        // 白色 × 符號（兩條斜線各寬 9%）
        const hw = 0.09;
        if (inThickLine(px, py, 0.21, 0.21, 0.79, 0.79, hw) ||
            inThickLine(px, py, 0.79, 0.21, 0.21, 0.79, hw)) {
          c = [255, 255, 255];
        }
        rr += c[0]; gg += c[1]; bb += c[2];
      }
      const o = y * (size * 3 + 1) + 1 + x * 3;
      raw[o] = rr / (S*S); raw[o+1] = gg / (S*S); raw[o+2] = bb / (S*S);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))
  ]);
}
for (const [name, size] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
  fs.writeFileSync(name, makeIcon(size));
  console.log('✅ ' + name + '（' + size + 'x' + size + '）');
}
