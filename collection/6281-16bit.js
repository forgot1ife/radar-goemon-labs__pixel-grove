window.pixelBatch("6281-16bit",[
function(){
const pill_crusher_16bit = (() => {
  // 錠剤すりつぶし器　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  const scene = (function () {
    const [K, blue, blueL, blueD, glass, glassD, white, gray, grayD, pill, pillD, tray, trayL] =
      pal("251728 2d78e0 78c2ff 1a4699 d8f4ff 9bc8e4 ffffff c6cede 8b93aa ff8a80 d64a5c 5868a0 8a9bd0");
    return function (t) {
      const twist = t < 40 ? t / 40 : 1;
      part(K, () => {
        poly([[8, 56], [64, 56], [59, 66], [13, 66]], tray);
        oval(36, 56, 28, 4, trayL);
      });
      oval(36, 56, 24, 2.5, blueD);
      line(16, 62, 56, 62, trayL);
      const h = t < 40 ? 1 + t / 40 * 8 : 9 * (48 - t) / 8;
      part(K, () => poly([[36 - h * 2.2, 57], [36 - h * 0.6, 57 - h * 0.85], [36, 57 - h], [36 + h * 0.8, 57 - h * 0.7], [36 + h * 2.2, 57]], white));
      for (let i = 0; i < 12; i++) if (hash(i, 7) > 0.35) px(36 - h * 1.5 + hash(i, 3) * h * 3, 56 - hash(i, 5) * h * 0.4, gray);
      part(K, () => {
        poly([[18, 25], [54, 25], [54, 38], [44, 46], [28, 46], [18, 38]], glass);
      });
      rect(46, 26, 8, 11, glassD);
      rect(21, 27, 3, 10, white);
      const k = t % 12 < 6 ? 0 : 1;
      const br = t < 40 ? 1 - twist * 0.6 : 0.4 + (t - 40) / 8 * 0.6;
      part(K, () => {
        rov(31 - k, 35, 8 * br, 4 * br, -0.4, pill);
        rov(43 + k, 36, 6 * br, 3 * br, 0.5, white);
      });
      for (let i = 0; i < 14; i++) if (i < 3 + twist * 11) {
        px(23 + hash(i, 1) * 26, 37 + hash(i, 2) * 4 - (t + i) % 2, i % 3 ? white : pill);
      }
      for (let x = 20; x <= 52; x += 6) poly([[x, 25], [x + 6, 25], [x + 3, 29 + k]], grayD);
      part(K, () => { rect(29, 45, 15, 5, gray); rect(31, 48, 11, 2, grayD); });
      for (let i = 0; i < 9; i++) if (t < 42) {
        const y = 50 + (t * 1 + i * 3) % 9;
        if (y < 57 - h * 0.8) rect(33 + (i * 5) % 7, y, i % 2 + 1, 2, white);
      }
      part(K, () => {
        rect(13, 10, 47, 13, blue);
        oval(36, 23, 23, 3, blue);
        oval(36, 10, 23, 4, blueL);
      });
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU + t / 48 * TAU * 2;
        if (Math.sin(a) < 0.05) continue;
        const x = Math.round(36 + Math.cos(a) * 22);
        rect(x, 14, 2, 11 - (Math.abs(x - 36) > 17 ? 1 : 0), blueD);
        rect(x - 1, 14, 1, 10, blueL);
      }
      oval(36, 10, 16, 2.5, blue);
      const a = t / 48 * TAU * 2;
      part(K, () => line(36 - Math.cos(a) * 12, 10 - Math.sin(a) * 2, 36 + Math.cos(a) * 12, 10 + Math.sin(a) * 2, white, 2));
      line(18, 8, 27, 7, white);
      if (t < 40) {
        arc(36, 9, 30, 6, 3.5, 4.1, blueD, 2);
        poly([[52, 2], [58, 6], [51, 8]], blueD);
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pill_crusher_16bit;
},
function(){
const smart_curtain_bot_16bit = (() => {
  // 自動カーテン開閉ロボ　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [K, green, greenL, greenD, greenDD, rail, railL, white, gray, grayD, blue, blueL, gold] =
      pal("251728 4cae5c 86d67a 2f7d4a 1f5a3c 8791a8 c9d2e2 ffffff dfe6f0 a5afc4 2f8fe8 9fe0ff e8b84c");
    return function (t) {
      const q = ease(pulse(t, 4, 20, 27, 43));
      const w = Math.round(lerp(29, 13, q));
      const moving = (t > 4 && t < 20) || (t > 27 && t < 43);
      part(K, () => { rect(6, 13, 60, 3, rail); rect(6, 13, 60, 1, railL); oval(6, 14, 2, 2, gold); oval(66, 14, 2, 2, gold); });
      const curtain = (x0, outer) => {
        const folds = 4;
        part(K, () => {
          for (let i = 0; i < w; i++) {
            const x = x0 + i, ph = i / w * folds * TAU;
            const s = Math.sin(ph);
            const hem = 62 + Math.round(Math.cos(ph) * 1.5 + wav(t + i * 1.4, 16) * (moving ? 2 : 1));
            const flare = outer > 0 ? i / w : 1 - i / w;
            rect(x, 18, 1, hem - 18, s > 0.55 ? greenL : s > -0.25 ? green : s > -0.8 ? greenD : greenDD);
            if (flare > 0.8 && !moving) px(x, hem, greenD);
            px(x, hem - 3, s > -0.25 ? greenL : green);
          }
        });
        for (let i = 0; i < folds; i++) {
          const x = x0 + (i + 0.25) * w / folds;
          oval(x, 17, 1.5, 1.5, gold);
        }
      };
      curtain(7, -1);
      curtain(65 - w, 1);
      if (q > 0.55) {
        part(K, () => { rect(7, 40, w + 1, 3, gold); rect(64 - w, 40, w + 1, 3, gold); });
      }
      const bx = Math.max(29, Math.min(50, 65 - w - 7));
      part(K, () => {
        oval(bx + 3, 12, 2, 2, grayD); oval(bx + 13, 12, 2, 2, grayD);
        rect(bx, 4, 17, 8, white); rect(bx + 1, 3, 15, 10, white);
        rect(bx + 6, 13, 5, 6, gray);
      });
      rect(bx + 1, 10, 15, 3, gray);
      rect(bx + 3, 5, 11, 4, K);
      const blink = t % 24 === 20;
      if (!blink) { rect(bx + 5, 6, 2, 2, blueL); rect(bx + 10, 6, 2, 2, blueL); }
      else { rect(bx + 5, 7, 2, 1, blueL); rect(bx + 10, 7, 2, 1, blueL); }
      px(bx + 8, 11, moving ? blueL : blue);
      if (moving) {
        const d = t < 24 ? 1 : -1;
        const sx = d > 0 ? bx - 4 : bx + 19;
        line(sx, 5, sx - d * 4, 5, blue); line(sx, 8, sx - d * 4, 8, blue); line(sx, 11, sx - d * 3, 11, blue);
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return smart_curtain_bot_16bit;
},
function(){
const beanbag_toss_16bit = (() => {
  // コーンホール投げ板　12fps・40コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
  }
  function rot(pts, ox, oy, a) {
    const co = Math.cos(a), si = Math.sin(a);
    return pts.map(p => [ox + (p[0] - ox) * co - (p[1] - oy) * si, oy + (p[0] - ox) * si + (p[1] - oy) * co]);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [K, wood, woodL, woodD, grain, red, redL, redD, white, hole, blue, yellow] =
      pal("251728 e0a75e f8cd86 a66b36 c4854a e23b44 ff8079 a01f3a ffffff 33202a 3b78d8 ffd84a");
    return function (t) {
      const kick = [0, 2, -2, -1, 1, 0][t >= 20 && t < 32 ? Math.floor((t - 20) / 2) : 0];
      const dy = kick;
      part(K, () => { rect(34, 26 + dy, 4, 30 - dy, woodD); rect(56, 26 + dy, 4, 30 - dy, woodD); });
      part(K, () => poly([[18, 57], [60, 57], [60, 63], [18, 63]], woodD));
      part(K, () => poly([[31, 24 + dy], [59, 24 + dy], [63, 58], [16, 58]], wood));
      poly([[31, 24 + dy], [59, 24 + dy], [59, 27 + dy], [31, 27 + dy]], woodL);
      line(39, 27 + dy, 29, 56, grain); line(52, 27 + dy, 52, 56, grain); line(56, 34, 59, 54, grain);
      line(33, 27 + dy, 19, 56, woodL, 2);
      poly([[24, 49], [61, 49], [62, 54], [20, 54]], blue);
      line(22, 54, 60, 54, woodL);
      const hcx = 45, hcy = 36 + dy;
      oval(hcx, hcy, 10, 6, t >= 21 && t < 27 ? yellow : white);
      oval(hcx, hcy, 8, 4.5, woodD);
      oval(hcx, hcy + 0.5, 7, 3.5, hole);
      const bag = (x, y, a, sc) => {
        part(K, () => poly(rot([[x - 7 * sc, y - 5 * sc], [x, y - 6 * sc], [x + 7 * sc, y - 5 * sc], [x + 6 * sc, y], [x + 7 * sc, y + 5 * sc], [x, y + 6 * sc], [x - 7 * sc, y + 5 * sc], [x - 6 * sc, y]], x, y, a), red));
        if (sc > 0.6) {
          const p = rot([[x - 4, y - 3], [x + 1, y - 3], [x + 4, y + 3], [x - 3, y + 3]], x, y, a);
          line(p[0][0], p[0][1], p[1][0], p[1][1], redL, 2);
          line(p[2][0], p[2][1], p[3][0], p[3][1], redD, 2);
          const s = rot([[x - 4, y], [x - 1, y], [x + 2, y]], x, y, a);
          for (const v of s) px(v[0], v[1], white);
        }
      };
      if (t < 16) {
        const p = bez([13, 48], [22, -12], [45, 34], t / 16);
        bag(p[0], p[1], t / 16 * 3.1, 1 - pulse(t, -1, 0, 1, 1) * 0);
        for (let k = 1; k < 4; k++) if (t - k * 1.5 > 0) {
          const o = bez([13, 48], [22, -12], [45, 34], (t - k * 1.5) / 16);
          rect(o[0] - 1, o[1] - 1, 2, 2, redL);
        }
      } else if (t < 21) {
        const sc = 1 - (t - 15) / 6;
        bag(45, 35 + (t - 16) * 0.4, 3.1, sc);
      }
      if (t >= 21 && t < 30) {
        const r = (t - 20) * 1.6;
        for (const a of [3.5, 4.2, 5.2, 5.9]) line(hcx + Math.cos(a) * (8 + r / 2), hcy + Math.sin(a) * (5 + r / 2), hcx + Math.cos(a) * (12 + r), hcy + Math.sin(a) * (9 + r), yellow, 2);
      }
      if (t >= 28) {
        const q = ease(Math.min(1, (t - 28) / 7));
        bag(lerp(9, 13, q), 48 - Math.sin(q * Math.PI) * 9, lerp(-2.5, 0, q), Math.min(1, 0.5 + q * 0.5));
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 40) + 40) % 40);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beanbag_toss_16bit;
},
function(){
const wax_melter_spoon_16bit = (() => {
  // 封蝋の真鍮スプーン　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  const scene = (function () {
    const [K, brass, brassL, brassD, wood, woodL, woodD, red, redL, redD, white, fire, fireL, fireD, wax, waxD] =
      pal("251728 d9a53c ffdd7a 946522 9a5a34 c98652 6a3823 c4183c ff5a6a 7c0c2c ffffff ff9a1f ffe766 e8481c fff3d8 cbb99c");
    return function (t) {
      const m = t < 40 ? ease(pulse(t, 6, 28, 38, 40)) : 0;
      const refill = t >= 38 ? Math.min(1, (t - 38) / 8) : 1;
      part(K, () => { rect(23, 57, 19, 8, wax); oval(32, 65, 9, 2, wax); oval(32, 57, 9, 2.5, white); });
      rect(37, 58, 4, 7, waxD);
      line(32, 55, 32, 57, K);
      const fl = [0, 1, 2, 1, 0, -1, -2, -1][t % 8];
      part(K, () => {
        oval(32, 51, 5, 5, fireD);
        poly([[27, 51], [32 + fl, 40 - (t % 4 < 2 ? 1 : 0)], [37, 51]], fireD);
      });
      oval(32, 52, 3.5, 4, fire); poly([[29, 51], [32 + fl / 2, 45], [35, 51]], fire);
      oval(32, 53, 1.8, 2.8, fireL);
      part(K, () => {
        line(45, 29, 53, 22, brass, 4);
        line(52, 22, 64, 10, wood, 9);
        oval(65, 9, 3, 3, brassD);
      });
      line(52, 19, 61, 10, woodL, 2); line(56, 24, 65, 15, woodD, 2);
      line(50, 22, 55, 26, brassL, 3);
      line(46, 27, 51, 23, brassL);
      part(K, () => {
        poly([[10, 29], [50, 29], [47, 35], [40, 40], [30, 42], [20, 40], [13, 35]], brass);
        oval(30, 29, 20, 6, brassL);
      });
      path([[14, 35], [22, 39], [31, 40]], brassL, 2);
      path([[33, 40], [41, 38], [48, 32]], brassD, 2);
      oval(30, 29, 17, 4.5, brassD);
      oval(30, 30, 16, 3.5, brass);
      if (m > 0.05) {
        part(K, () => oval(30, 29.5, 5 + 11 * m, 1.5 + 2.5 * m, red));
        oval(30 + wav(t, 8) * 3, 30, 4 * m + 1, m * 1.5, redD);
        const wx = 30 + wav(t, 16) * 7 * m;
        line(wx - 5 * m, 28, wx + 1, 27, redL, 2);
        px(wx - 4 * m, 28, white);
      }
      const beads = [[19, 27], [28, 24], [38, 25], [24, 30], [34, 29], [42, 29], [31, 19]];
      for (let i = 0; i < beads.length; i++) {
        const k = Math.max(0, Math.min(1, m * 1.7 - i * 0.08 - (i === 6 ? -0.4 : 0)));
        const r = 4.6 * (1 - k) * (refill < 1 ? 1 : 1);
        if (r < 1.2) continue;
        let [x, y] = beads[i];
        y += k * (30 - y);
        if (refill < 1) y -= Math.max(0, (1 - refill) * 22 - i);
        part(K, () => oval(x, y, r, r * (1 - k * 0.4), red));
        oval(x + 1, y + 1.5, r * 0.5, r * 0.3, redD);
        rect(x - r * 0.55, y - r * 0.55, 2, 2, redL);
        px(x - r * 0.55, y - r * 0.55, white);
      }
      const sm = pulse(t, 22, 28, 38, 44);
      if (sm > 0) for (let k = 0; k < 7; k++) {
        px(17 + wav(k + t / 2, 9) * 2, 20 - k - (t % 6) / 2, white);
        if (sm > 0.6) px(39 + wav(k + t / 2, 9, 2) * 2, 17 - k - (t % 6) / 2, white);
      }
      spark(16, 33, pulse(t, 2, 5, 6, 10) * 3, white);
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wax_melter_spoon_16bit;
},
function(){
const apothecary_cabinet_16bit = (() => {
  // 小引き出しの薬棚　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  const scene = (function () {
    const [K, wood, woodL, woodD, woodDD, brass, brassL, paper, leaf, leafL, leafD, white, tie] =
      pal("251728 7a442e a66542 55291f 35180f d9a53c ffe08a f4e4bc 4fae45 93d95c 24693a ffffff c4183c");
    const drawer = (x, y, lit) => {
      rect(x, y, 14, 10, wood);
      rect(x, y, 14, 1, woodL); rect(x, y, 1, 10, woodL);
      rect(x + 1, y + 9, 13, 1, woodD); rect(x + 13, y + 1, 1, 9, woodD);
      rect(x + 4, y + 2, 6, 2, paper); px(x + 5, y + 2, woodD); px(x + 7, y + 3, woodD);
      rect(x + 5, y + 6, 4, 2, brass); px(x + 4, y + 6, brassL); px(x + 9, y + 6, brass);
      px(x + 5, y + 6, lit ? white : brassL);
    };
    return function (t) {
      const q = ease(pulse(t, 4, 14, 34, 44));
      part(K, () => { rect(10, 62, 6, 4, woodD); rect(56, 62, 6, 4, woodD); });
      part(K, () => { rect(9, 11, 54, 52, woodD); });
      part(K, () => { rect(6, 7, 60, 5, woodL); });
      rect(6, 10, 60, 2, wood);
      rect(9, 60, 54, 3, wood);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        const x = 12 + c * 17, y = 14 + r * 12;
        rect(x - 1, y - 1, 16, 12, woodDD);
        if (!(r === 1 && c === 1) || q < 0.05) drawer(x, y, (t + c * 5 + r * 11) % 48 < 3);
      }
      if (q >= 0.05) {
        const dx = 29, dy = 26, p = Math.round(q * 12);
        part(K, () => {
          poly([[dx, dy], [dx + 14, dy], [dx + 16, dy + p], [dx - 2, dy + p]], woodL);
        });
        poly([[dx + 2, dy + 1], [dx + 12, dy + 1], [dx + 13, dy + p - 1], [dx + 1, dy + p - 1]], woodDD);
        const up = Math.round(q * 11);
        if (up > 2) {
          const by = dy + p - 1, sway = wav(t, 12);
          part(K, () => {
            for (const [ox, h, a] of [[-6, 0.8, -0.8], [-2, 1.1, -0.3], [3, 1.2, 0.25], [7, 0.85, 0.8]]) {
              const tx = 36 + ox + sway, ty = by - up * h;
              line(36 + ox * 0.3, by, tx, ty, leafD, 2);
              rov(tx, ty, 4.5 * q, 2.3 * q, a - 1.2, leaf);
              rov(tx - 2, ty + 4, 3 * q, 1.6 * q, a + 0.6, leafL);
            }
          });
          for (const ox of [-6, -2, 3, 7]) line(36 + ox + sway - 1, by - up * 0.9, 36 + ox + sway, by - up * 1.1, leafL);
          rect(32, by - 3, 9, 2, tie);
        }
        part(K, () => rect(dx - 2, dy + p, 19, 11, wood));
        rect(dx - 2, dy + p, 19, 1, woodL); rect(dx - 1, dy + p + 10, 18, 1, woodD);
        rect(dx + 4, dy + p + 2, 7, 2, paper); px(dx + 6, dy + p + 2, woodD); px(dx + 8, dy + p + 3, woodD);
        rect(dx + 5, dy + p + 6, 5, 3, brass); rect(dx + 5, dy + p + 6, 2, 1, brassL);
      }
      spark(19, 8, pulse(t, 20, 24, 25, 30) * 3, white);
      spark(55, 33, pulse(t, 38, 42, 43, 47) * 3, white, brass);
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return apothecary_cabinet_16bit;
},
function(){
const pendulum_wave_16bit = (() => {
  // 連なる振り子ウェーブ　12fps・60コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [K, wood, woodL, woodD, str, silver, silverL, silverD, white, gold, trail] =
      pal("251728 b4763f e0a864 744422 8d94ad b9c4da e8f0ff 6b7698 ffffff e8b84c b8c2dc");
    return function (t) {
      part(K, () => { rect(7, 11, 4, 50, wood); rect(61, 11, 4, 50, wood); });
      part(K, () => { rect(4, 60, 10, 5, woodD); rect(58, 60, 10, 5, woodD); });
      part(K, () => { rect(5, 6, 62, 6, wood); });
      rect(6, 6, 60, 2, woodL); rect(6, 11, 60, 1, woodD);
      rect(8, 14, 1, 44, woodL); rect(62, 14, 1, 44, woodL);
      part(K, () => rect(11, 56, 50, 2, woodD));
      const pos = [];
      for (let i = 0; i < 7; i++) {
        const a = TAU * (2 + i) * t / 60;
        const x = 15.5 + i * 6.9, y = 45 - i * 2 + Math.sin(a) * 9;
        pos.push([x, y, Math.cos(a)]);
      }
      for (const [x, y] of pos) { oval(x, 13, 1, 1, gold); line(x, 13, x, y - 4, str); }
      for (const [x, y, z] of pos) {
        const r = 3.5 + (z > 0.5 ? 0.5 : 0);
        part(K, () => oval(x, y, r, r, silver));
        oval(x + 1, y + 1, r - 1.5, r - 1.5, silverD);
        oval(x - 0.5, y - 0.5, r - 2, r - 2, silver);
        rect(x - 2, y - 2, 2, 2, silverL); px(x - 2, y - 2, white);
      }
      for (let i = 0; i < 6; i++) {
        const a = pos[i], b = pos[i + 1];
        for (let k = 3; k <= 5; k++) if (k !== 4) px(lerp(a[0], b[0], k / 8), lerp(a[1], b[1], k / 8), trail);
      }
      const al = t < 5 ? 5 - t : t > 55 ? t - 55 : 0;
      if (al > 1) { spark(15, 40, al - 1, white, gold); spark(57, 28, al - 1, white, gold); }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 60) + 60) % 60);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pendulum_wave_16bit;
},
function(){
const smart_pet_collar_16bit = (() => {
  // 光る見守り首輪機器　12fps・36コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [K, blue, blueL, blueD, white, silver, silverD, lamp, lampL, lampD, wave, stitch] =
      pal("251728 2672d8 5fb0ff 17478f ffffff dde6f4 8f9ab8 27b8ff c8f6ff 1668b0 39c8f8 bfe4ff");
    return function (t) {
      const sw = wav(t, 36) * 2;
      const half = (a0, a1, c, w) => arc(36, 21, 26, 11, a0, a1, c, w);
      part(K, () => half(Math.PI, TAU, blueD, 6));
      part(K, () => half(-0.05, Math.PI + 0.05, blue, 9));
      arc(36, 19, 26, 11, 0.2, Math.PI - 0.2, blueL, 2);
      for (let i = 1; i < 14; i++) {
        const a = i / 14 * Math.PI;
        px(36 + Math.cos(a) * 26, 23 + Math.sin(a) * 11, stitch);
      }
      part(K, () => { rect(53, 24, 11, 10, silver); });
      rect(56, 27, 5, 4, blueD); line(55, 29, 61, 29, silverD); rect(54, 25, 9, 1, white);
      part(K, () => { arc(13, 30, 3, 4, 0, TAU, silver, 2); });
      const cx = 36 + sw, cy = 48;
      const p = (t % 18) / 18;
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 18) % 36) / 36, r = 14 + q * 13;
        for (const [a0, a1] of [[-0.55, 0.55], [Math.PI - 0.55, Math.PI + 0.55]]) arc(cx, cy, r, r * 0.8, a0, a1, q < 0.6 ? wave : lampL, q < 0.45 ? 2 : 1);
      }
      part(K, () => { arc(36 + sw / 2, 36, 2.5, 3.5, 0, TAU, silver, 2); });
      part(K, () => oval(cx, cy, 11.5, 11.5, silver));
      arc(cx, cy, 10, 10, 0.2, 1.9, silverD, 2);
      arc(cx, cy, 10, 10, 3.5, 4.6, white, 2);
      part(K, () => oval(cx, cy, 7.5, 7.5, white));
      const glow = 0.5 + 0.5 * Math.sin(t / 18 * TAU - 1.5);
      oval(cx, cy, 6, 6, lampD);
      oval(cx, cy, 3 + glow * 3, 3 + glow * 3, lamp);
      oval(cx, cy, 1 + glow * 2.5, 1 + glow * 2.5, lampL);
      rect(cx - 3, cy - 3, 2, 2, white);
      if (p < 0.01 || glow > 0.95) spark(cx + 7, cy - 8, 3, white, lamp);
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return smart_pet_collar_16bit;
},
function(){
const emergency_eyewash_16bit = (() => {
  // 屋外の非常洗眼柱　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [K, yel, yelL, yelD, green, greenL, greenD, water, waterL, white, metal, metalD, red] =
      pal("251728 ffcc1f ffee78 c98a0c 2fae5c 7ae090 19704a 49bdf5 b4ecff ffffff b9c4d8 717c98 e8483c");
    return function (t) {
      const q = ease(pulse(t, 4, 10, 38, 45));
      part(K, () => { oval(36, 63, 17, 3.5, metalD); });
      oval(36, 62, 14, 2, metal);
      part(K, () => rect(31, 42, 11, 21, yel));
      rect(33, 43, 3, 19, yelL); rect(39, 43, 3, 19, yelD);
      for (let i = 0; i < 3; i++) poly([[31, 52 + i * 4], [41, 49 + i * 4], [41, 50 + i * 4], [31, 54 + i * 4]], K);
      part(K, () => {
        poly([[11, 37], [61, 37], [55, 45], [44, 49], [28, 49], [17, 45]], green);
        oval(36, 37, 25, 5, greenL);
      });
      oval(36, 37, 21, 3, greenD);
      path([[16, 43], [26, 47], [36, 47]], greenL, 2);
      if (q > 0.3) oval(36, 38, 12 * q, 1.6 * q, water);
      for (const sx of [-1, 1]) {
        part(K, () => {
          rect(36 + sx * 12 - 2, 30, 5, 9, yel);
          rect(36 + sx * 12 - 3, 27, 7, 4, metal);
        });
        rect(36 + sx * 12 - 2, 28, 3, 1, white);
        rect(36 + sx * 12 - 1, 31, 1, 7, yelL);
      }
      const lv = lerp(-0.55, 0.5, q);
      const ex = 46 + Math.cos(lv) * 16, ey = 42 + Math.sin(lv) * 16;
      part(K, () => { line(45, 42, ex, ey, metal, 3); oval(ex, ey, 5, 6, yel); });
      oval(ex - 1, ey - 2, 2, 2, yelL); rect(ex - 2, ey + 2, 5, 1, red);
      if (q > 0.05) for (const sx of [-1, 1]) {
        const p0 = [36 + sx * 12, 27], p1 = [36 + sx * 14, 2 + (1 - q) * 20], p2 = [36 + sx * 1, 12 + (1 - q) * 14];
        const p3 = [36 - sx * 9, 33];
        const pt = u => u < 0.6 ? bez(p0, p1, p2, u / 0.6) : bez(p2, [36 - sx * 8, 17 + (1 - q) * 12], p3, (u - 0.6) / 0.4);
        const n = Math.floor(q * 40);
        part(K, () => { for (let i = 0; i <= n; i++) { const a = pt(i / 40); oval(a[0], a[1], i < 24 ? 2 : 1.5, i < 24 ? 2 : 1.5, water); } });
        for (let i = 0; i <= n; i++) if ((i - t * 2 + 96) % 8 < 3) { const a = pt(i / 40); px(a[0], a[1], white); px(a[0] - 1, a[1] - 1, waterL); }
        for (let k = 0; k < 3; k++) {
          const u = ((t + k * 5) % 15) / 15;
          const x = 36 + sx * (14 + u * 12), y = 17 + u * u * 16 + k * 2;
          if (q > 0.8) { rect(x, y, 2, 2, water); px(x, y, white); }
        }
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return emergency_eyewash_16bit;
},
function(){
const cherry_blossom_station_16bit = (() => {
  // 桜吹雪の小さな駅舎　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [K, pink, pinkL, pinkD, white, bark, barkD, wood, woodL, woodD, roof, roofL, stone, stoneD, rail, railL, glass, green] =
      pal("251728 ffa9c4 ffd3e2 e9719c ffffff 7a4a3a 4f2c28 b98152 e0ab72 7f5030 4d5273 7a82a8 cfc8bc 938c88 8c93a8 f2f6ff a8dcf0 6fae54");
    return function (t) {
      part(K, () => { rect(5, 55, 62, 10, stoneD); });
      for (let x = 7; x < 64; x += 7) rect(x, 56, 3, 9, woodD);
      for (const y of [57, 62]) { rect(5, y, 62, 2, rail); rect(5, y, 62, 1, railL); }
      const g = 8 + (t % 24) * 2.4;
      spark(g, 57, 2, white); spark(72 - g, 62, 1, white);
      part(K, () => { rect(6, 48, 60, 7, stone); });
      rect(6, 48, 60, 2, woodL);
      for (let x = 10; x < 66; x += 9) line(x, 50, x, 54, stoneD);
      part(K, () => rect(33, 32, 29, 16, wood));
      for (let x = 36; x < 62; x += 4) line(x, 33, x, 47, woodD);
      part(K, () => { rect(37, 35, 9, 13, woodD); });
      rect(39, 37, 5, 6, glass); line(41, 37, 41, 42, woodD); px(39, 37, white); px(40, 38, white);
      part(K, () => { rect(49, 36, 11, 6, white); });
      rect(51, 38, 7, 1, barkD); rect(52, 40, 5, 1, green);
      rect(49, 44, 12, 1, woodL); rect(50, 45, 1, 3, woodD); rect(59, 45, 1, 3, woodD);
      part(K, () => poly([[29, 33], [36, 23], [61, 23], [66, 33]], roof));
      for (let y = 26; y <= 32; y += 3) line(36 - (y - 23) * 0.6, y, 62 + (y - 23) * 0.5, y, roofL);
      rect(36, 23, 27, 1, roofL);
      part(K, () => { rect(31, 33, 2, 15, woodL); rect(62, 33, 2, 15, woodL); });
      part(K, () => {
        line(18, 55, 19, 38, bark, 8);
        line(19, 40, 9, 24, bark, 4);
        line(20, 39, 32, 20, bark, 4);
        line(19, 38, 19, 18, bark, 4);
        poly([[11, 55], [17, 48], [22, 48], [28, 55]], bark);
      });
      line(16, 53, 17, 36, barkD, 2); line(21, 45, 21, 53, barkD);
      const sw = Math.round(wav(t, 48));
      const blobs = [[16, 27, 10, 8], [28, 15, 11, 8], [40, 21, 10, 7], [17, 17, 10, 8], [27, 27, 9, 7], [12, 34, 6, 5], [42, 14, 8, 6]];
      blobs.forEach(([x, y, rx, ry], i) => {
        const ox = i % 2 ? sw : 0;
        part(pinkD, () => { oval(x + ox, y, rx, ry, pink); oval(x + ox - rx * 0.6, y + ry * 0.5, rx * 0.45, ry * 0.45, pink); oval(x + ox + rx * 0.6, y - ry * 0.4, rx * 0.45, ry * 0.45, pink); });
        oval(x + ox - rx * 0.2, y - ry * 0.3, rx * 0.55, ry * 0.45, pinkL);
        for (let k = 0; k < 7; k++) {
          const bx = x + ox + (hash(i, k) - 0.5) * rx * 1.6, by = y + (hash(k, i) - 0.5) * ry * 1.6;
          px(bx, by, white); px(bx + 1, by, pinkL); px(bx, by + 1, pinkL);
          if (k % 2) { px(bx + 3, by + 2, pinkD); px(bx + 2, by + 3, pinkD); }
        }
      });
      for (let i = 0; i < 14; i++) {
        const q = (t / 48 + hash(i, 11)) % 1;
        const x = 8 + ((hash(i, 2) * 70 - q * 30 + 100) % 54), y = 10 + q * 50 + wav(t + i * 7, 12) * 1.5;
        part(pinkD, () => { if ((t + i * 3) % 12 < 6) rect(x, y, 3, 2, pinkL); else rect(x, y, 2, 3, pink); });
      }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cherry_blossom_station_16bit;
},
function(){
const bouncing_jelly_pad_16bit = (() => {
  // ぷるんと跳ねるゼリー床　12fps・32コマ // w3-s4
  const size = 72, pad = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const scene = (function () {
    const [K, red, redL, redD, redDD, pink, pinkL, white, base, baseL, baseD] =
      pal("251728 e8294f ff5c74 b31442 7c0c38 ff9aa8 ffd2d8 ffffff 6d7590 a7b0c8 474c68");
    return function (t) {
      const s = [0, 0.1, 0.3, 0.6, 0.9, 1, 0.8, 0.3, -0.25, -0.5, -0.4, -0.15, 0.1, 0.25, 0.15, 0][Math.floor(t / 2)];
      const rx = 26 + s * 5, h = 33 - s * 13, cy = 54;
      part(K, () => { rect(5, 55, 62, 7, base); oval(36, 62, 30, 3, baseD); oval(36, 55, 31, 5, baseL); });
      for (const x of [11, 24, 48, 61]) { oval(x, 60, 1.5, 1.5, baseL); }
      const dome = (kx, ky, c) => {
        for (let y = Math.round(cy - h * ky); y <= cy; y++) {
          const v = (cy - y) / (h * ky + 0.4);
          const w = rx * kx * Math.pow(Math.max(0, 1 - v * v), 0.42);
          rect(36 - w, y, Math.round(w * 2) + 1, 1, c);
        }
        oval(36, cy, rx * kx, 5 * kx, c);
      };
      part(K, () => dome(1, 1, red));
      oval(36, cy + 1, rx - 3, 3, redD);
      for (let y = Math.round(cy - h); y <= cy + 5; y++) for (let x = 36; x <= 66; x++) {
        const i = y * size + x;
        if (cur[i] === red && (x - 36) / rx + (y - (cy - h * 0.5)) / h * 0.6 > 0.62) px(x, y, redD);
      }
      arc(36, cy, rx - 3, 4, 0.15, Math.PI - 0.15, pink, 2);
      oval(36 + s * 2, cy - h * 0.38, rx * 0.42, h * 0.26, redL);
      oval(36 + s * 2, cy - h * 0.3, rx * 0.22, h * 0.13, pink);
      const hy = cy - h * 0.72, lx = 36 - rx * 0.55 + s * 3;
      rov(lx, hy + 2, 6, 3, -0.75 + s * 0.2, pinkL);
      rov(lx - 1, hy + 1, 3, 1.2, -0.75, white);
      px(lx - 6, hy + 8, white); rect(lx - 7, hy + 9, 2, 2, pinkL);
      for (let i = 0; i < 5; i++) {
        const bx = 36 + (hash(i, 4) - 0.35) * rx * 1.2, by = cy - 3 - hash(i, 9) * h * 0.55 + wav(t + i * 6, 16);
        oval(bx, by, 1.3, 1.3, pink); px(bx - 1, by - 1, white);
      }
      arc(36, cy - 1, rx - 2, h - 2, 5.3, 6.1, pink, 1);
      const hit = pulse(t, 4, 8, 12, 15);
      if (hit > 0.2) for (const x of [17, 36, 55]) {
        const y = 54 - h - 9 + (x === 36 ? -2 : 3);
        line(x, y, x, y + 4 * hit, redD, 2);
      }
      const up = pulse(t, 15, 18, 20, 25);
      if (up > 0.2) { spark(9, 24, up * 4, white, redL); spark(62, 20, up * 3, white, redL); }
      rim(K);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 32) + 32) % 32);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bouncing_jelly_pad_16bit;
}
]);
