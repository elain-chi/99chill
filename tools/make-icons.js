// 產生「加到手機桌面」用的遊戲圖示（橘紅色底＋白色大字「99」）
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

// 數字「9」的 7×5 bitmap（row 由上到下，col 由左到右；1＝白色像素）
const DIGIT_9 = [
  [0,1,1,1,0],
  [1,0,0,0,1],
  [1,0,0,0,1],
  [0,1,1,1,1],
  [0,0,0,0,1],
  [1,0,0,0,1],
  [0,1,1,1,0],
];
// 「99」：兩個 9 並排，中間留 1 格空白；總寬 11、總高 7
function in99(px, py, cx, cy, cellSize) {
  // cx, cy 是「99」整體的中心（像素座標），cellSize 是每格像素大小
  const totalW = 11 * cellSize, totalH = 7 * cellSize;
  const startX = cx - totalW / 2, startY = cy - totalH / 2;
  for (let d = 0; d < 2; d++) {  // d=0 左側 9, d=1 右側 9
    const offX = startX + d * 6 * cellSize;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (!DIGIT_9[row][col]) continue;
        const x0 = offX + col * cellSize, y0 = startY + row * cellSize;
        if (px >= x0 && px < x0 + cellSize && py >= y0 && py < y0 + cellSize) return true;
      }
    }
  }
  return false;
}

function makeIcon(size) {
  const S = 4; // 4x4 超採樣消鋸齒
  const cellSize = size * 0.077; // 每格約佔圖示 7.7%，讓「99」佔約 85% 寬
  const cx = size * 0.5, cy = size * 0.5;
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let rr = 0, gg = 0, bb = 0;
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const px = x + (sx + 0.5) / S;
        const py = y + (sy + 0.5) / S;
        const t = py / size; // 上淺下深漸層
        // 底色：橘紅漸層（配合 --orange:#FF8C00）
        let c = [255 - 30*t, 140 - 60*t, 20*t];
        if (in99(px, py, cx, cy, cellSize)) c = [255, 255, 255];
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
