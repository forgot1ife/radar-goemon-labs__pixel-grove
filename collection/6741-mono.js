window.pixelBatch("6741-mono",[
function(){
const feathered_ranger_hood_mono = (() => {
  // 羽根飾りの深緑フード（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, sw = Math.sin(a * 2) * 5.5, fSw = Math.sin(a * 2 - 0.6) * 4;
    poly([[44, 82], [112, 82], [130 + sw, 121], [105 + sw * 0.7, 130], [78 + sw * 0.5, 121], [50 + sw * 0.7, 128], [25 + sw, 119]], (x, y) => ((x + y) % 6 === 0) ? 2 : (x < 78 ? (bay(x, y) < 0.45 ? 2 : 1) : 1));
    poly([[25, 62], [50, 27], [94, 30], [110, 62], [105, 92], [48, 92], [36, 76]], (x, y) => y < 50 ? (bay(x, y) < 0.62 ? 2 : 1) : (bay(x, y) < 0.25 ? 2 : 1));
    ell(82, 67, 20, 23, 1);
    ell(78, 94, 9, 7.5, 2); ell(78, 94, 4, 3, 1);
    for (let i = 0; i <= 36; i++) {
      const t = i / 36, fx = 48 - t * 23 + fSw * t, fy = 50 - t * 23, w = 7.2 * Math.sin(t * Math.PI);
      ell(fx, fy, w + 1.5, w * 0.65 + 1.5, (xx, yy) => Math.abs(yy - fy) < 1.2 ? 2 : (bay(xx, yy) < 0.55 ? 2 : 1));
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return feathered_ranger_hood_mono;
},
function(){
const opening_cherry_blossom_mono = (() => {
  // 満開の桜一輪（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
    }
  };
  function outline(buf, w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && buf[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) buf[i] = 1;
  }
  function petal(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.8) {
      const t = u / len, w = wid * Math.sin(Math.pow(t, 0.65) * Math.PI * 0.94);
      for (let v = -w; v <= w; v += 0.8) {
        if (t > 0.8 && Math.abs(v) < (t - 0.8) * wid * 2.2) continue;
        const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
        const edge = Math.abs(v) > w - 1.8;
        dot(x, y, edge ? 1 : bay(Math.round(x), Math.round(y)) < (0.4 + t * 0.58) ? 2 : 1);
      }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, rot = Math.sin(a) * 0.08, cy = 78 + Math.sin(a * 2) * 2.5;
    for (let k = 0; k < 5; k++) petal(73, cy, -Math.PI / 2 + rot + k * Math.PI * 2 / 5, 51, 24);
    ell(73, cy, 10, 10, 1); ell(73, cy, 6, 6, 2);
    for (let k = 0; k < 8; k++) {
      const st = rot + k * Math.PI / 4;
      ell(73 + Math.cos(st) * 16.5, cy + Math.sin(st) * 16.5, 3, 3, 2);
      dot(73 + Math.cos(st) * 16.5, cy + Math.sin(st) * 16.5, 1);
    }
    outline(g, 3);
    const u = f / N, px0 = 96 + u * 36 + Math.sin(u * Math.PI * 4) * 5, py0 = 32 + u * 94;
    if (py0 < 134 && px0 < 134) {
      const fp = new Uint8Array(S * S); const prev = g; g = fp;
      ell(px0, py0, 9.5, 5.5, 2); g = prev; outline(fp, 2);
      for (let i = 0; i < S * S; i++) if (fp[i]) g[i] = fp[i];
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return opening_cherry_blossom_mono;
},
function(){
const wooden_hand_plane_tool_mono = (() => {
  // 木製かんな道具（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, ox = Math.round(Math.sin(a) * 10);
    poly([[60 + ox, 89], [83 + ox, 89], [105 + ox, 41], [87 + ox, 41]], (x, y) => bay(x, y) < (x < 94 + ox ? 0.85 : 0.35) ? 2 : 1);
    poly([[28 + ox, 89], [128 + ox, 89], [132 + ox, 119], [23 + ox, 119]], (x, y) => {
      if (y < 97 || y > 114) return y < 97 ? 2 : 1;
      return (y % 7 === 0) ? 1 : (bay(x, y) < 0.72 ? 2 : 1);
    });
    const curl = Math.sin(a * 2) * 3.5;
    for (let i = 0; i <= 50; i++) {
      const t = i / 50, sx = 68 + ox - Math.sin(t * Math.PI * 2.2) * (15 + t * 7) - t * 14, sy = 85 - t * 41 + Math.cos(t * Math.PI * 2.2) * 8 + curl * t;
      for (let w = -4; w <= 4; w++) dot(sx, sy + w, w > 2 ? 1 : 2);
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_hand_plane_tool_mono;
},
function(){
const clockwork_beetle_bot_mono = (() => {
  // からくりカブトムシ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const seg = (x0, y0, x1, y1, r, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, nod = Math.sin(a * 2) * 0.12;
    for (const [lx, rx] of [[41, 28], [64, 57], [87, 89]]) { seg(lx, 105, rx, 119, 3, 1); seg(rx, 119, rx - 4, 130, 2.5, 2); }
    ell(60, 59, 25, 25, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.72 && Math.cos((Math.atan2(v, u) - a * 2) * 6) < 0.15) return 0;
      if (d < 0.34) return 1;
      return bay(x, y) < (0.85 - (u + v) * 0.25) ? 2 : 1;
    });
    ell(60, 94, 38, 25, (x, y, u, v) => Math.abs(v + 0.15) < 0.08 ? 1 : (bay(x, y) < (0.72 - 0.38 * u - 0.4 * v) ? 2 : 1));
    ell(96, 94, 17, 19, (x, y, u, v) => bay(x, y) < (0.6 - (u + v) * 0.3) ? 2 : 1);
    ell(103, 92, 5.5, 5.5, 2); dot(102, 90, 1);
    const ca = Math.cos(-nod), sa = Math.sin(-nod);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, lu = t * 32 - Math.sin(t * Math.PI * 0.7) * 5, lv = -t * t * 52;
      ell(105 + lu * ca - lv * sa, 89 + lu * sa + lv * ca, 7 * (1 - t * 0.65), 7 * (1 - t * 0.65), t > 0.6 ? 2 : 1);
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockwork_beetle_bot_mono;
},
function(){
const florist_bouquet_girl_mono = (() => {
  // 花束のお花屋さん（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, bob = Math.round(Math.sin(a * 2) * 1.5), bSw = Math.sin(a * 2 - 0.5) * 3;
    ell(78, 48 + bob, 28, 25, 1);
    ell(78, 52 + bob, 20, 17, 2);
    rect(55, 41 + bob, 7, 27, 1); rect(94, 41 + bob, 7, 27, 1); rect(59, 34 + bob, 38, 9, 1);
    for (const side of [-1, 1]) rect(78 + side * 8 - 2, 50 + bob, 4, 6, 1);
    for (let dx = -5; dx <= 5; dx++) dot(78 + dx, 60 + bob, 1);
    rect(46, 73 + bob, 64, 57, (x, y) => x >= 53 && x <= 103 ? (bay(x, y) < 0.45 ? 2 : 1) : 2);
    const bx = 78 + bSw * 0.5, by = 92 + bob;
    poly([[bx - 23, by - 5], [bx + 23, by - 5], [bx + 7, by + 30], [bx - 7, by + 30]], (x, y) => bay(x, y) < 0.85 ? 2 : 1);
    rect(bx - 11, by + 16, 22, 4, 1);
    for (const [tx, ty] of [[-14, -14], [0, -18], [14, -14], [-7, -5], [7, -5]]) ell(bx + tx + bSw, by + ty, 8, 9, (x, y, u, v) => bay(x, y) < (0.9 - v * 0.35) ? 2 : 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return florist_bouquet_girl_mono;
},
function(){
const search_magnifier_scan_mono = (() => {
  // 検索虫眼鏡UI（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const seg = (x0, y0, x1, y1, r, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const bob = Math.round(Math.sin(f * Math.PI * 4 / N) * 3.5), sweep = (f % 32) * 4.8 - 40;
    const cx = 66, cy = 64 + bob;
    seg(cx + 27, cy + 27, cx + 57, cy + 57, 9.5, 1);
    seg(cx + 25, cy + 25, cx + 55, cy + 55, 3.8, 2);
    ell(cx, cy, 42, 42, (x, y, u, v) => bay(x, y) < (0.72 - 0.5 * u - 0.5 * v) ? 2 : 1);
    ell(cx, cy, 31, 31, (x, y, u, v) => {
      const d = (x - cx) + (y - cy) - sweep;
      if (Math.abs(d) < 7) return 2;
      if (u + v < -0.65) return 2;
      return bay(x, y) < 0.78 ? 2 : 1;
    });
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return search_magnifier_scan_mono;
},
function(){
const alpaca_fluffy_chew_mono = (() => {
  // もふもふアルパカ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, c); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, chew = Math.sin(a * 6) * 3, nod = Math.round(Math.sin(a * 2) * 1.5);
    for (const lx of [50, 66, 89, 103]) { rect(lx, 105, 11, 25, 2); rect(lx, 125, 11, 5, 1); }
    for (const [cx, cy, r] of [[48, 94, 14], [55, 87, 14], [73, 82, 16], [92, 87, 15], [62, 103, 12], [85, 103, 12]]) {
      ell(cx, cy, r, r * 0.85, (x, y, u, v) => bay(x, y) < (0.98 - Math.max(0, v) * 0.3) ? 2 : 1);
    }
    ell(96, 69 + nod, 14, 28, 2);
    ell(89, 30 + nod, 5, 11, 2); ell(108, 30 + nod, 5, 11, 2);
    ell(101, 48 + nod, 20, 17, 2);
    ell(96, 32 + nod, 11, 7, 2);
    ell(112 + chew * 0.5, 50 + nod, 11, 9, (x, y, u, v) => bay(x, y) < (0.85 - Math.max(0, v) * 0.4) ? 2 : 1);
    ell(119 + chew * 0.5, 48 + nod, 2.5, 2, 1);
    if (f >= 20 && f <= 23) for (let dx = -3; dx <= 3; dx++) dot(103 + dx, 46 + nod, 1);
    else { ell(103, 46 + nod, 3.8, 4.2, 1); dot(102, 44 + nod, 2); }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return alpaca_fluffy_chew_mono;
},
function(){
const colorful_macaron_tower_mono = (() => {
  // 三段パステルマカロン（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  function mac(cx, cy, rx, toneBase) {
    ell(cx, cy + 10, rx, 12, (x, y, u, v) => bay(x, y) < (toneBase - u * 0.25 - v * 0.25) ? 2 : 1);
    for (let x = Math.floor(cx - rx + 2); x <= Math.ceil(cx + rx - 2); x++) { dot(x, cy + 2, 2); dot(x, cy + 3, 2); dot(x, cy + 4, 2); dot(x, cy + 5, 1); }
    for (let x = Math.floor(cx - rx + 2); x <= Math.ceil(cx + rx - 2); x += 4) { dot(x, cy, 1); dot(x, cy + 6, 1); }
    ell(cx, cy - 6, rx, 13, (x, y, u, v) => bay(x, y) < (toneBase + 0.2 - u * 0.3 - v * 0.35) ? 2 : 1);
    ell(cx - rx * 0.38, cy - 10, 7, 3, 2);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) { dot(cx + k, cy, 1); dot(cx, cy + k, 1); }
    for (let k = -r; k <= r; k++) { dot(cx + k, cy, 2); dot(cx, cy + k, 2); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    mac(78, 112, 40, 0.55);
    mac(78 + Math.sin(a * 2) * 2.5, 78, 36, 0.8);
    mac(78 + Math.sin(a * 2 - 0.7) * 4.5, 44, 32, 0.65);
    outline(3);
    for (const [gx, gy, at] of [[32, 39, 0], [124, 71, 16], [32, 108, 32]]) {
      const t = (f - at + 48) % 48;
      if (t < 10) star(gx, gy, [0, 2, 4, 6, 7, 6, 4, 2, 1, 0][t]);
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colorful_macaron_tower_mono;
},
function(){
const clapping_happy_hands_mono = (() => {
  // 拍手する明るい両手（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const seg = (x0, y0, x1, y1, r, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  function hand(side, ang, off) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 78 + side * (16 + off), pivY = 108;
    const pt = (u, v) => [pivX + side * (u * ca - v * sa), pivY + u * sa + v * ca];
    seg(...pt(7, 7), ...pt(16, 16), 10, (x, y) => bay(x, y) < 0.45 ? 2 : 1);
    ell(...pt(0, -21), 15, 21, (x, y, u) => bay(x, y) < (side < 0 ? 0.92 : 0.72 - u * 0.25) ? 2 : 1);
    for (const [fu, fv, fl] of [[-8, -37, 20], [-2, -43, 24], [4, -41, 22], [10, -34, 18]]) {
      seg(...pt(fu, fv + fl * 0.45), ...pt(fu, fv - fl * 0.45), 4.6, 2);
    }
    seg(...pt(10, -12), ...pt(21, -26), 5, 2);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const bt = f % 12, clap = bt < 4 ? 0 : Math.sin((bt - 4) / 8 * Math.PI);
    hand(-1, 0.04 + clap * 0.28, clap * 10);
    hand(1, 0.04 + clap * 0.28, clap * 10);
    outline(3);
    if (bt < 5) {
      const sp = bt * 3;
      for (const [dx, dy] of [[0, -1], [-0.8, -0.7], [0.8, -0.7], [-1, 0], [1, 0]]) {
        seg(78 + dx * (18 + sp), 48 + dy * (16 + sp), 78 + dx * (26 + sp), 48 + dy * (24 + sp), 1.8, 1);
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clapping_happy_hands_mono;
},
function(){
const ice_pack_cloth_bag_mono = (() => {
  // レトロ氷嚢パック（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, pulse = Math.sin(a * 2) * 2;
    ell(78, 94, 49 + pulse, 38 - pulse, (x, y, u, v) => {
      const pl = Math.sin(Math.atan2(v + 0.85, u) * 10) * 3;
      const gx = (Math.floor((x + pl) / 9) & 1) === 0, gy = (Math.floor((y + pl * 0.7) / 9) & 1) === 0;
      if (gx && gy) return 1;
      if (gx || gy) return bay(x, y) < 0.5 ? 2 : 1;
      return 2;
    });
    rect(60, 50, 36, 9, (x, y) => (Math.floor(x / 6) & 1) ? 1 : 2);
    rect(57, 43, 42, 9, (x, y) => x < 72 ? 2 : (bay(x, y) < 0.45 ? 2 : 1));
    ell(78, 34, 19, 10, (x, y, u, v) => v < -0.15 ? 2 : (x % 4 === 0 ? 1 : 2));
    outline(3);
    for (const [dx, dy, ph] of [[25, 55, 0], [129, 64, 12], [32, 110, 24], [124, 108, 36]]) {
      const u = ((f + ph) % 48) / 48;
      if (u < 0.75) {
        const sx = Math.round(dx), sy = Math.round(dy - u * 10);
        for (let k = -3; k <= 3; k++) { dot(sx + k, sy, 1); dot(sx, sy + k, 1); }
        dot(sx, sy, 2);
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_pack_cloth_bag_mono;
}
]);
