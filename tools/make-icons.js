// 產生「加到手機桌面」用的遊戲圖示（金黃底＋橙色帳篷，配合首頁 🎪 按鈕）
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

function inPoly(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inThickLine(px, py, x1, y1, x2, y2, hw) {
  const dx = x2-x1, dy = y2-y1, len2 = dx*dx+dy*dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px-x1)*dx+(py-y1)*dy)/len2)) : 0;
  const nx = x1+t*dx, ny = y1+t*dy;
  return Math.sqrt((px-nx)**2+(py-ny)**2) < hw;
}

function makeIcon(size) {
  const S = 4;
  const s = size; // 方便縮寫

  // ── 帳篷各部位（比例座標，0~1）──
  // 主帳篷三角形（橙色）
  const tentMain = [[0.5,0.13],[0.06,0.70],[0.94,0.70]];
  // 底橫條（深橙）
  const tentBase = [[0.06,0.70],[0.94,0.70],[0.94,0.78],[0.06,0.78]];
  // 入口三角形（深棕，往上挖空）
  const door = [[0.5,0.72],[0.36,0.78],[0.64,0.78]];  // 底部居中小三角切口（往上尖）
  // 帳篷中線（白色細線，讓兩半有顏色差）：從頂到底邊中間
  const lineHW = size * 0.013;

  const raw = Buffer.alloc(s * (s * 3 + 1));
  for (let y = 0; y < s; y++) {
    raw[y * (s * 3 + 1)] = 0;
    for (let x = 0; x < s; x++) {
      let rr = 0, gg = 0, bb = 0;
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const px = (x + (sx + 0.5) / S) / s;
        const py = (y + (sy + 0.5) / S) / s;
        const pxp = px * s, pyp = py * s; // 像素座標（給 inThickLine 用）

        // 底色：金黃（#FFD700）到橘黃漸層
        let c = [255, 215 - 20*py, 0];

        // 主帳篷（橙色 #FF6600）
        if (inPoly(px, py, tentMain)) c = [255, 102, 0];

        // 帳篷左半（深一點，製造立體感）
        if (inPoly(px, py, tentMain) && px < 0.5) c = [220, 80, 0];

        // 底橫條（更深橙）
        if (inPoly(px, py, tentBase)) c = [200, 70, 0];

        // 入口（挖掉，顯示黃色底）
        if (inPoly(px, py, door)) c = [255, 215 - 20*py, 0];

        // 中線（白色）
        if (inThickLine(pxp, pyp, s*0.5, s*0.13, s*0.5, s*0.70, lineHW)) c = [255, 255, 200];

        rr += c[0]; gg += c[1]; bb += c[2];
      }
      const o = y * (s * 3 + 1) + 1 + x * 3;
      raw[o] = rr/(S*S); raw[o+1] = gg/(S*S); raw[o+2] = bb/(S*S);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(s, 0); ihdr.writeUInt32BE(s, 4);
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
