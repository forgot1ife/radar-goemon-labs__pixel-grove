window.pixelBatch("6281-iso",[
function(){
const pill_crusher_iso = (() => {
  // 錠剤すりつぶし器　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  const scene = (function () {
    const [K, blue, blueL, blueD, glass, glassD, white, gray, grayD, pill, pillD, tray, trayL] =
      pal("251728 2d78e0 78c2ff 1a4699 d8f4ff 9bc8e4 ffffff c6cede 8b93aa ff8a80 d64a5c 5868a0 8a9bd0");
    return function (t) {
      const twist = t < 40 ? t / 40 : 1;
      part(K, () => drum(40, 60, 25, 3, trayL, tube(40, 25, [blueD, tray, trayL])));
      oval(40, 60, 21, 10.5, tray);
      arc(40, 60, 21, 10.5, 3.3, 6.1, blueD, 2);
      const h = t < 40 ? 1 + t / 40 * 8 : 9 * (48 - t) / 8;
      part(K, () => {
        oval(40, 64, h * 2.1, h * 0.8, white);
        poly([[40 - h * 2.1, 64], [40 - h * 0.5, 64 - h * 1.05], [40, 64 - h * 1.25], [40 + h * 0.7, 64 - h * 0.9], [40 + h * 2.1, 64]], white);
      });
      for (let i = 0; i < 14; i++) if (hash(i, 7) > 0.3) px(40 - h * 1.5 + hash(i, 3) * h * 3, 65 - hash(i, 5) * h * 0.6, gray);
      part(K, () => drum(40, 49, 5, 3, null, tube(40, 5, [grayD, gray, white])));
      part(K, () => drum(40, 31, 15, 13, glass, tube(40, 15, [glassD, glass, glass, white])));
      arc(40, 44, 15, 7.5, 0.2, Math.PI - 0.2, glassD);
      for (let x = 27; x <= 49; x += 6) {
        const y = 33 + 8 * Math.sqrt(Math.max(0, 1 - ((x + 2 - 40) / 17) ** 2));
        poly([[x, y], [x + 4, y], [x + 2, y + 2]], grayD);
      }
      const k = t % 12 < 6 ? 0 : 1;
      const br = t < 40 ? 1 - twist * 0.55 : 0.45 + (t - 40) / 8 * 0.55;
      part(K, () => {
        rov(35 - k, 45, 8 * br, 4.2 * br, -0.45, pill);
        rov(46 + k, 46, 6 * br, 3.2 * br, 0.5, gray);
      });
      line(34 - k, 47, 36 - k, 43, pillD);
      line(33 - k, 46, 35 - k, 42, white);
      for (let i = 0; i < 14; i++) if (i < 3 + twist * 11) px(29 + hash(i, 1) * 22, 47 + hash(i, 2) * 4 - (t + i) % 2, i % 3 ? gray : pill);
      line(27, 37, 27, 46, white, 2);
      for (let i = 0; i < 8; i++) if (t < 42) {
        const y = 55 + (t + i * 3) % 9;
        if (y < 64 - h * 1.1) rect(37 + (i * 5) % 7, y, i % 2 + 1, 2, white);
      }
      part(K, () => drum(40, 18, 17, 8, blueL, tube(40, 17, [blueD, blue, blueL])));
      const spin = t / 48 * TAU * 2;
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * TAU + spin;
        if (Math.sin(a) < 0.08) continue;
        const x = Math.round(40 + Math.cos(a) * 16.5), y = Math.round(19 + Math.sin(a) * 8.5);
        line(x, y + 1, x, y + 7, blueD);
        line(x - 1, y + 1, x - 1, y + 6, blueL);
      }
      oval(40, 18, 12, 6, blue);
      part(K, () => line(40 - Math.cos(spin) * 10, 17 - Math.sin(spin) * 5, 40 + Math.cos(spin) * 10, 17 + Math.sin(spin) * 5, white, 2));
      arc(40, 18, 15, 7.5, 3.6, 4.5, white);
      if (t < 40) {
        arc(40, 19, 23, 10, 3.35, 4.1, blueD, 2);
        poly([[27, 8], [33, 9], [29, 13]], blueD);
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
return pill_crusher_iso;
},
function(){
const smart_curtain_bot_iso = (() => {
  // 自動カーテン開閉ロボ　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, green, greenL, greenD, greenDD, rail, railL, white, gray, grayD, blue, blueL, gold, sky, skyL] =
      pal("251728 4cae5c 86d67a 2f7d4a 1f5a3c 8791a8 c9d2e2 ffffff dfe6f0 a5afc4 2f8fe8 9fe0ff e8b84c 9cd4f8 d4f0ff");
    const ox = 16, oy = 48;
    return function (t) {
      const q = ease(pulse(t, 4, 20, 27, 43));
      const w = Math.round(lerp(23, 9, q));
      const moving = (t > 4 && t < 20) || (t > 27 && t < 43);
      part(K, () => slab(ox, oy, 8, -6, 3, 32, 3, 25, white, (u, k) =>
        u < 3 || u > 29 || k < 3 || k > 22 || u === 16 || k === 13 ? white : (u + k) % 23 < 4 ? skyL : sky, grayD));
      const curtain = (u0) => {
        part(K, () => {
          for (let i = 0; i <= w; i++) {
            const u = u0 + i, ph = i / w * 4 * TAU, s = Math.sin(ph);
            const b = s > 0.3 ? 2 : s > -0.4 ? 1 : 0;
            const hem = 1 - Math.round(Math.cos(ph) * 1.2 + wav(t + i * 1.4, 16) * (moving ? 1.6 : 0.6));
            for (let z = hem; z < 33; z++) {
              const c = z === hem + 3 ? (s > -0.25 ? greenL : green) : s > 0.55 ? greenL : s > -0.25 ? green : s > -0.8 ? greenD : greenDD;
              px(ox + u - b, oy + ((u + b) >> 1) - z, c);
            }
          }
        });
        for (let i = 0; i < 4; i++) {
          const u = u0 + (i + 0.25) * w / 4, p = ip(ox, oy, u, 1, 33);
          oval(p[0], p[1], 1.3, 1.3, gold);
        }
        if (q > 0.55) part(K, () => slab(ox, oy, u0, 1, 13, w, 2, 3, gold, gold, gold));
      };
      curtain(0);
      curtain(48 - w);
      part(K, () => slab(ox, oy, -2, -1, 34, 52, 2, 3, railL, rail, grayD));
      for (const u of [-2, 50]) { const p = ip(ox, oy, u, 1, 35); part(K, () => oval(p[0], p[1], 2.5, 2.5, gold)); }
      const bu = Math.max(14, Math.min(34, 48 - w - 7));
      const blink = t % 24 === 20;
      part(K, () => slab(ox, oy, bu, -3, 37, 14, 7, 8, white, (u, k) => {
        if (u >= 2 && u <= 12 && k >= 2 && k <= 5) {
          if ((u === 4 || u === 5 || u === 9 || u === 10) && (blink ? k === 3 : k === 3 || k === 4)) return blueL;
          return K;
        }
        return k === 0 ? gray : u === 7 && k === 1 ? (moving ? blueL : blue) : white;
      }, (v, k) => k === 0 ? grayD : v === 3 && k === 4 ? blue : gray));
      part(K, () => slab(ox, oy, bu + 5, 3, 31, 4, 2, 4, gray, gray, grayD));
      if (moving) {
        const d = t < 24 ? 1 : -1, u = d > 0 ? bu - 4 : bu + 18;
        for (const z of [38, 41, 44]) iline(ox, oy, [u, 2, z], [u - d * 4, 2, z], blue);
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
return smart_curtain_bot_iso;
},
function(){
const beanbag_toss_iso = (() => {
  // コーンホール投げ板　12fps・40コマ // w3-s4
  const size = 80, pad = 0;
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
  const TAU = Math.PI * 2;
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, wood, woodL, woodD, grain, red, redL, redD, white, hole, blue, yellow, woodDD] =
      pal("251728 e0a75e f8cd86 a66b36 c4854a e23b44 ff8079 a01f3a ffffff 33202a 3b78d8 ffd84a 7a4a26");
    const ox = 48, oy = 40;
    return function (t) {
      const dy = [0, 2, -2, -1, 1, 0][t >= 20 && t < 32 ? Math.floor((t - 20) / 2) : 0];
      const zf = b => 16 - 12 * b / 38 + dy;
      const disc = (r, c, off = 0) => {
        const pts = [];
        for (let i = 0; i < 24; i++) {
          const an = i / 24 * TAU, b = 12 + Math.sin(an) * r;
          pts.push([12 + Math.cos(an) * r, b, zf(b) - off]);
        }
        ipoly(ox, oy, pts, c);
      };
      part(K, () => { slab(ox, oy, 1, 1, 0, 3, 3, 11 + dy, woodD, woodD, woodDD); slab(ox, oy, 20, 1, 0, 3, 3, 11 + dy, woodD, woodD, woodDD); });
      part(K, () => {
        ipoly(ox, oy, [[24, 0, zf(0)], [24, 38, zf(38)], [24, 38, 0], [24, 0, zf(0) - 4]], woodDD);
        ipoly(ox, oy, [[0, 38, zf(38)], [24, 38, zf(38)], [24, 38, 0], [0, 38, 0]], woodD);
      });
      part(K, () => ipoly(ox, oy, [[0, 0, zf(0)], [24, 0, zf(0)], [24, 38, zf(38)], [0, 38, zf(38)]], wood));
      ipoly(ox, oy, [[0, 0, zf(0)], [24, 0, zf(0)], [24, 3, zf(3)], [0, 3, zf(3)]], woodL);
      for (const a of [5, 18, 21]) iline(ox, oy, [a, 3, zf(3)], [a, 37, zf(37)], grain);
      iline(ox, oy, [1, 3, zf(3)], [1, 37, zf(37)], woodL, 2);
      ipoly(ox, oy, [[0, 26, zf(26)], [24, 26, zf(26)], [24, 31, zf(31)], [0, 31, zf(31)]], blue);
      iline(ox, oy, [0, 32, zf(32)], [24, 32, zf(32)], white);
      iline(ox, oy, [24, 20, 3], [24, 34, 2], woodD);
      disc(9, t >= 21 && t < 27 ? yellow : white);
      disc(7.5, woodD);
      disc(6.5, hole, 0.8);
      const bag = (x, y, a, sc) => {
        const pts = rot([[x - 7 * sc, y - 4 * sc], [x, y - 6 * sc], [x + 7 * sc, y - 4 * sc], [x + 6 * sc, y], [x + 7 * sc, y + 4 * sc], [x, y + 5 * sc], [x - 7 * sc, y + 4 * sc], [x - 6 * sc, y]], x, y, a);
        part(K, () => {
          poly(pts.map(p => [p[0], p[1] + 4 * sc]), redD);
          poly(pts, red);
        });
        if (sc > 0.6) {
          const p = rot([[x - 4, y - 3], [x + 1, y - 3], [x + 4, y + 2], [x - 3, y + 2]], x, y, a);
          line(p[0][0], p[0][1], p[1][0], p[1][1], redL, 2);
          line(p[2][0], p[2][1], p[3][0], p[3][1], redD);
          for (const v of rot([[x - 3, y], [x, y], [x + 3, y]], x, y, a)) px(v[0], v[1], white);
        }
      };
      const P0 = [15, 53], C = [22, -10], P1 = [49, 39];
      if (t < 16) {
        const p = bez(P0, C, P1, t / 16);
        bag(p[0], p[1], t / 16 * 3.1, 1);
        for (let k = 1; k < 4; k++) if (t - k * 1.5 > 0) {
          const o = bez(P0, C, P1, (t - k * 1.5) / 16);
          rect(o[0] - 1, o[1] - 1, 2, 2, redL);
        }
      } else if (t < 21) bag(49, 39 + (t - 16) * 0.4, 3.1, 1 - (t - 15) / 6);
      if (t >= 21 && t < 30) {
        const r = (t - 20) * 1.5;
        for (const a of [3.5, 4.2, 5.2, 5.9]) line(49 + Math.cos(a) * (10 + r / 2), 40 + Math.sin(a) * (6 + r / 2), 49 + Math.cos(a) * (13 + r), 40 + Math.sin(a) * (9 + r), yellow, 2);
      }
      if (t >= 28) {
        const q = ease(Math.min(1, (t - 28) / 7));
        bag(lerp(11, 15, q), 53 - Math.sin(q * Math.PI) * 9, lerp(-2.5, 0, q), Math.min(1, 0.5 + q * 0.5));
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
return beanbag_toss_iso;
},
function(){
const wax_melter_spoon_iso = (() => {
  // 封蝋の真鍮スプーン　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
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
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  const scene = (function () {
    const [K, brass, brassL, brassD, wood, woodL, woodD, red, redL, redD, white, fire, fireL, fireD, wax, waxD] =
      pal("251728 d9a53c ffdd7a 946522 9a5a34 c98652 6a3823 c4183c ff5a6a 7c0c2c ffffff ff9a1f ffe766 e8481c fff3d8 cbb99c");
    return function (t) {
      const m = t < 40 ? ease(pulse(t, 6, 28, 38, 40)) : 0;
      const refill = t >= 38 ? Math.min(1, (t - 38) / 8) : 1;
      part(K, () => drum(34, 63, 10, 7, white, tube(34, 10, [waxD, wax, white])));
      oval(34, 63, 6, 3, wax);
      line(34, 61, 34, 63, K);
      const fl = [0, 1, 2, 1, 0, -1, -2, -1][t % 8];
      part(K, () => {
        oval(34, 57, 5, 4, fireD);
        poly([[29, 57], [34 + fl, 46 - (t % 4 < 2 ? 1 : 0)], [39, 57]], fireD);
      });
      oval(34, 58, 3.5, 3.5, fire); poly([[31, 57], [34 + fl / 2, 51], [37, 57]], fire);
      oval(34, 59, 1.8, 2.5, fireL);
      part(K, () => {
        line(51, 30, 58, 26, brass, 4);
        line(58, 26, 70, 20, wood, 7);
        oval(70, 20, 3, 3.5, brassD);
      });
      line(58, 24, 68, 19, woodL, 2); line(60, 29, 69, 24, woodD, 2);
      line(56, 25, 59, 30, brassL, 3);
      part(K, () => {
        const pts = [];
        for (let i = 0; i <= 20; i++) {
          const a = i / 20 * Math.PI;
          pts.push([34 + Math.cos(a) * 21, 33 + Math.sin(a) * 15]);
        }
        poly(pts, tube(34, 21, [brassD, brass, brass, brassL]));
        oval(34, 33, 21, 10.5, brassL);
      });
      arc(34, 36, 17, 9, 1.9, 2.9, brassL, 2);
      oval(34, 33, 18, 8.8, brassD);
      oval(34, 34, 17, 7.8, brass);
      if (m > 0.05) {
        part(K, () => oval(34, 34, 6 + 10 * m, 2.5 + 4.5 * m, red));
        oval(34 + wav(t, 8) * 3, 35, 4 * m + 1, m * 2.5, redD);
        const wx = 34 + wav(t, 16) * 7 * m;
        line(wx - 5 * m, 32, wx + 1, 31, redL, 2);
        px(wx - 4 * m, 32, white);
      }
      const beads = [[24, 30], [33, 27], [43, 30], [27, 36], [37, 37], [44, 35], [34, 22]];
      for (let i = 0; i < beads.length; i++) {
        const k = Math.max(0, Math.min(1, m * 1.7 - i * 0.08 - (i === 6 ? -0.4 : 0)));
        const r = 4.8 * (1 - k);
        if (r < 1.2) continue;
        let [x, y] = beads[i];
        y += k * (34 - y);
        if (refill < 1) y -= Math.max(0, (1 - refill) * 20 - i);
        part(K, () => oval(x, y, r, r * (1 - k * 0.4), ball(x, y, r + 1, r + 1, [redD, red, red, redL], 0.3)));
        px(x - r * 0.4, y - r * 0.5, white);
      }
      const sm = pulse(t, 22, 28, 38, 44);
      if (sm > 0) for (let k = 0; k < 7; k++) {
        px(21 + wav(k + t / 2, 9) * 2, 22 - k - (t % 6) / 2, white);
        if (sm > 0.6) px(43 + wav(k + t / 2, 9, 2) * 2, 19 - k - (t % 6) / 2, white);
      }
      spark(18, 38, pulse(t, 2, 5, 6, 10) * 3, white);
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
return wax_melter_spoon_iso;
},
function(){
const apothecary_cabinet_iso = (() => {
  // 小引き出しの薬棚　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, wood, woodL, woodD, woodDD, brass, brassL, paper, leaf, leafL, leafD, white, tie] =
      pal("251728 7a442e a66542 55291f 35180f d9a53c ffe08a f4e4bc 4fae45 93d95c 24693a ffffff c4183c");
    const ox = 30, oy = 46;
    return function (t) {
      const q = ease(pulse(t, 4, 14, 34, 44)), p = Math.round(q * 12);
      part(K, () => { for (const [a, b] of [[32, 0], [0, 7], [32, 7]]) slab(ox, oy, a, b, -3, 4, 3, 3, woodD, woodD, woodDD); });
      part(K, () => slab(ox, oy, 0, 0, 0, 36, 10, 37, woodD, (u, z) => {
        const c = Math.floor(u / 12), lu = u % 12, r = Math.floor((z - 1) / 9), lz = (z - 1) % 9;
        if (z < 1 || r > 3 || lu === 0 || lz === 0 || c > 2) return woodDD;
        if (c === 1 && r === 2 && q >= 0.05) return woodDD;
        if (lu >= 4 && lu <= 8) {
          if (lz === 6 || lz === 5) return (lu === 5 || lu === 7) && lz === 5 ? woodD : paper;
          if (lz === 2 || lz === 3) return lu === 4 || (lu === 5 && lz === 3) ? ((t + c * 5 + r * 11) % 48 < 3 ? white : brassL) : brass;
        }
        if (lu === 1 || lz === 8) return woodL;
        return lu === 11 || lz === 1 ? woodD : wood;
      }, (v, z) => v < 2 || v > 8 || z < 3 || z > 33 ? woodD : v === 2 || z === 33 ? woodDD : wood));
      part(K, () => slab(ox, oy, -1, -1, 37, 38, 12, 2, woodL, wood, woodD));
      iline(ox, oy, [1, 1, 39], [34, 1, 39], wood);
      if (p > 0) {
        part(K, () => slab(ox, oy, 13, 10, 20, 10, p, 7, (a, b) => a < 1 || a > 9 || b > p - 2 ? woodL : woodDD, wood, woodD));
        const up = Math.round(q * 13);
        if (up > 2) {
          const base = ip(ox, oy, 18, 10 + p * 0.5, 27), bx = base[0], by = base[1] + 2, sway = wav(t, 12);
          part(K, () => {
            for (const [dx, h, a] of [[-6, 0.8, -0.8], [-2, 1.15, -0.3], [3, 1.25, 0.25], [7, 0.85, 0.8]]) {
              const tx = bx + dx + sway, ty = by - up * h;
              line(bx + dx * 0.3, by, tx, ty, leafD, 2);
              rov(tx, ty, 4.5 * q, 2.3 * q, a - 1.2, leaf);
              rov(tx - 2, ty + 4, 3 * q, 1.6 * q, a + 0.6, leafL);
            }
          });
          for (const dx of [-6, -2, 3, 7]) line(bx + dx + sway - 1, by - up * 0.9, bx + dx + sway, by - up * 1.1, leafL);
          rect(bx - 4, by - 4, 9, 2, tie);
        }
        part(K, () => slab(ox, oy, 13, 10 + p, 19, 10, 1, 9, woodL, (u, z) => {
          if (u >= 3 && u <= 7 && z >= 2 && z <= 3) return u === 3 ? brassL : brass;
          if (u >= 3 && u <= 7 && z >= 5 && z <= 6) return paper;
          return u === 0 || z === 8 ? woodL : z === 0 ? woodD : wood;
        }, woodD));
      }
      spark(20, 12, pulse(t, 20, 24, 25, 30) * 3, white);
      spark(58, 38, pulse(t, 38, 42, 43, 47) * 3, white, brass);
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
return apothecary_cabinet_iso;
},
function(){
const pendulum_wave_iso = (() => {
  // 連なる振り子ウェーブ　12fps・60コマ // w3-s4
  const size = 80, pad = 0;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, wood, woodL, woodD, str, silver, silverL, silverD, white, gold, trail] =
      pal("251728 b4763f e0a864 744422 8d94ad b9c4da e8f0ff 6b7698 ffffff e8b84c b8c2dc");
    const ox = 20, oy = 46;
    return function (t) {
      part(K, () => slab(ox, oy, -4, -5, -2, 52, 10, 2, woodL, wood, woodD));
      iline(ox, oy, [0, 0, 0], [44, 0, 0], woodD);
      part(K, () => slab(ox, oy, -2, -2, 0, 4, 4, 34, woodL, wood, woodD));
      part(K, () => slab(ox, oy, -2, -2, 32, 46, 4, 4, woodL, wood, woodD));
      const balls = [];
      for (let i = 0; i < 7; i++) {
        const an = TAU * (2 + i) * t / 60;
        const a = 5 + i * 5.7, b = Math.sin(an) * 6, z = 32 - (23.5 - i * 1.4);
        balls.push({ a, p: ip(ox, oy, a, b, z), top: ip(ox, oy, a, 0, 32), z: Math.cos(an) });
      }
      for (const o of balls) { line(o.top[0], o.top[1] + 1, o.p[0], o.p[1] - 3, str); px(o.top[0], o.top[1] + 1, gold); }
      for (const o of balls) {
        const [x, y] = o.p, r = 2.6 + (o.z > 0.5 ? 0.4 : 0);
        part(K, () => oval(x, y, r, r, ball(x, y, r + 0.6, r + 0.6, [silverD, silverD, silver, silverL], 0.4)));
        px(x - 1, y - 1, white);
      }
      part(K, () => slab(ox, oy, 42, -2, 0, 4, 4, 34, woodL, wood, woodD));
      part(K, () => slab(ox, oy, 42, -2, 32, 4, 4, 4, woodL, wood, woodD));
      for (let i = 0; i < 6; i++) {
        const a = balls[i].p, b = balls[i + 1].p;
        for (const k of [3, 5]) px(lerp(a[0], b[0], k / 8), lerp(a[1], b[1], k / 8), trail);
      }
      const al = t < 5 ? 5 - t : t > 55 ? t - 55 : 0;
      if (al > 1) { spark(balls[0].p[0] - 1, balls[0].p[1] - 6, al - 1, white, gold); spark(balls[6].p[0] + 1, balls[6].p[1] - 7, al - 1, white, gold); }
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
return pendulum_wave_iso;
},
function(){
const smart_pet_collar_iso = (() => {
  // 光る見守り首輪機器　12fps・36コマ // w3-s4
  const size = 80, pad = 0;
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
    const [K, blue, blueL, blueD, white, silver, silverD, lamp, lampL, lampD, wave, stitch, blueM] =
      pal("251728 2672d8 5fb0ff 17478f ffffff dde6f4 8f9ab8 27b8ff c8f6ff 1668b0 39c8f8 bfe4ff 1f5cb4");
    return function (t) {
      const sw = Math.round(wav(t, 36) * 2);
      const cx = 40, cy = 27, R = 27;
      const k = x => Math.sqrt(Math.max(0, 1 - ((x - cx) / (R + 0.3)) ** 2));
      part(K, () => {
        for (let x = cx - R; x <= cx + R; x++) {
          const y = Math.round(cy - 13.5 * k(x));
          for (let j = 0; j < 9; j++) px(x, y + j, j < 2 ? blue : j > 7 ? blueD : blueM);
        }
      });
      part(K, () => {
        for (let x = cx - R; x <= cx + R; x++) {
          const y = Math.round(cy + 13.5 * k(x));
          for (let j = 0; j < 9; j++) px(x, y + j, j < 2 ? blueL : j > 6 ? blueD : x > cx + 17 ? blueM : blue);
          if ((x - cx + 30) % 5 === 0) px(x, y + 5, stitch);
        }
      });
      part(K, () => poly([[51, 37], [62, 31], [62, 42], [51, 48]], silver));
      poly([[54, 39], [59, 36], [59, 40], [54, 43]], blueD);
      line(52, 38, 61, 33, white); line(53, 42, 60, 38, silverD);
      part(K, () => arc(15, 39, 3, 4, 0, TAU, silver, 2));
      const tx = 37 + sw, ty = 59;
      const face = (r, c, dx = 0, dy = 0) => {
        const n = Math.ceil(r);
        for (let u = -n; u <= n; u++) for (let v = -n; v <= n; v++) if (u * u + v * v <= r * r + r * 0.6) px(tx + u + dx, ty + (u >> 1) - v + dy, c);
      };
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 18) % 36) / 36, r = 13 + q * 6;
        for (const side of [0, Math.PI]) {
          const pts = [];
          for (let i = 0; i <= 8; i++) {
            const a = side - 0.55 + i * 1.1 / 8, u = Math.cos(a) * r, v = Math.sin(a) * r;
            pts.push([tx + u, ty + u / 2 - v]);
          }
          path(pts, q < 0.6 ? wave : lampL, q < 0.45 ? 2 : 1);
        }
      }
      part(K, () => arc(37 + sw / 2, 47, 2.5, 3.5, 0, TAU, silver, 2));
      part(K, () => { face(10.5, silverD, 2, -1); face(10.5, silverD, 1, 0); face(10.5, silver); });
      face(7.5, white);
      const glow = 0.5 + 0.5 * Math.sin(t / 18 * TAU - 1.5);
      face(6, lampD);
      face(3 + glow * 3, lamp);
      face(1 + glow * 2.5, lampL);
      rect(tx - 3, ty - 4, 2, 2, white);
      if (glow > 0.95) spark(tx + 8, ty - 7, 3, white, lamp);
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
return smart_pet_collar_iso;
},
function(){
const emergency_eyewash_iso = (() => {
  // 屋外の非常洗眼柱　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  const TAU = Math.PI * 2;
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  const scene = (function () {
    const [K, yel, yelL, yelD, green, greenL, greenD, water, waterL, white, metal, metalD, red] =
      pal("251728 ffcc1f ffee78 c98a0c 2fae5c 7ae090 19704a 49bdf5 b4ecff ffffff b9c4d8 717c98 e8483c");
    return function (t) {
      const q = ease(pulse(t, 4, 10, 38, 45));
      part(K, () => drum(40, 65, 16, 2, metal, metalD));
      oval(40, 65, 10, 5, metalD);
      part(K, () => drum(40, 50, 6, 14, null, tube(40, 6, [yelD, yel, yelL])));
      for (let i = 0; i < 3; i++) { arc(40, 54 + i * 4, 6, 3, 0.1, Math.PI - 0.1, K); arc(40, 55 + i * 4, 6, 3, 0.1, Math.PI - 0.1, K); }
      part(K, () => drum(40, 45, 14, 3, null, tube(40, 14, [greenD, greenD, green])));
      part(K, () => {
        drum(40, 40, 24, 3, null, tube(40, 24, [greenD, green, greenL]));
        oval(40, 40, 24, 12, greenL);
      });
      oval(40, 40, 20, 10, greenD);
      arc(40, 41, 18, 9, 0.3, 2.2, green, 2);
      if (q > 0.3) { oval(40, 43, 13 * q, 5 * q, water); arc(40, 43, 9 * q, 3.5 * q, 0, TAU, waterL); }
      const nz = [[-1, 27, 36], [1, 53, 42]];
      for (const [, nx, ny] of nz) {
        part(K, () => {
          drum(nx, ny - 5, 3, 7, null, tube(nx, 3, [yelD, yel, yelL]));
          drum(nx, ny - 8, 4, 2, white, tube(nx, 4, [metalD, metal, white]));
        });
      }
      const lv = lerp(-0.45, 0.55, q);
      const ex = 55 + Math.cos(lv) * 14, ey = 49 + Math.sin(lv) * 14;
      part(K, () => { line(54, 49, ex, ey, metal, 3); oval(ex, ey, 5, 6, yel); });
      oval(ex - 1, ey - 2, 2, 2, yelL); line(ex - 2, ey + 1, ex + 2, ey + 3, red, 2);
      if (q > 0.05) for (const [sx, nx, ny] of nz) {
        const p0 = [nx, ny - 9], p1 = [nx + sx * 2, 4 + (1 - q) * 21], p2 = [40 + sx, 14 + (1 - q) * 16];
        const p3 = [40 - sx * 9, 42 - sx * 3];
        const pt = u => u < 0.6 ? bez(p0, p1, p2, u / 0.6) : bez(p2, [40 - sx * 8, 19 + (1 - q) * 14], p3, (u - 0.6) / 0.4);
        const n = Math.floor(q * 40);
        part(K, () => { for (let i = 0; i <= n; i++) { const a = pt(i / 40), r = i < 24 ? 1.4 : 1; oval(a[0], a[1], r, r, water); } });
        for (let i = 0; i <= n; i++) if ((i - t * 2 + 96) % 8 < 3) { const a = pt(i / 40); px(a[0], a[1], white); px(a[0] - 1, a[1] - 1, waterL); }
        for (let j = 0; j < 3; j++) {
          const u = ((t + j * 5) % 15) / 15;
          const x = 40 + sx * (15 + u * 11), y = 18 + u * u * 16 + j * 2;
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
return emergency_eyewash_iso;
},
function(){
const cherry_blossom_station_iso = (() => {
  // 桜吹雪の小さな駅舎　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, pink, pinkL, pinkD, white, bark, barkD, wood, woodL, woodD, roof, roofL, stone, stoneD, rail, railL, glass, roofD, gravel, soil] =
      pal("251728 ffa9c4 ffd3e2 e9719c ffffff 7a4a3a 4f2c28 b98152 e0ab72 7f5030 4d5273 7a82a8 cfc8bc 938c88 8c93a8 f2f6ff a8dcf0 34384f a89c90 6e5a48");
    const ox = 40, oy = 38;
    return function (t) {
      part(K, () => slab(ox, oy, 0, 0, 0, 32, 32, 6,
        (a, b) => b < 19 ? (a % 8 === 0 || b % 9 === 0 ? stoneD : stone) : b < 22 ? woodL : a % 6 < 2 ? woodD : (a * 7 + b * 5) % 9 < 2 ? stoneD : gravel,
        (u, z) => z > 3 ? stoneD : (u + z * 3) % 7 < 2 ? barkD : soil,
        (v, z) => v < 22 ? (z > 3 ? stoneD : barkD) : barkD));
      for (const b of [24, 29]) { iline(ox, oy, [0, b, 7], [32, b, 7], railL); iline(ox, oy, [0, b + 1, 7], [32, b + 1, 7], rail); }
      const a = (t % 24) / 24 * 30;
      for (const [u, b] of [[a, 24], [30 - a, 29]]) { const p = ip(ox, oy, u + 1, b, 7); spark(p[0], p[1], 2, white); }
      part(K, () => slab(ox, oy, 10, 3, 6, 18, 11, 14, wood, (u, z) => {
        if (u >= 2 && u <= 7 && z <= 10) return u >= 3 && u <= 6 && z >= 5 && z <= 9 ? (u === 3 && z > 7 ? white : glass) : woodD;
        if (u >= 9 && u <= 16 && z >= 5 && z <= 11) return u === 9 || u === 16 || z === 5 || z === 11 ? woodD : z === 9 ? barkD : z === 7 && u > 10 && u < 15 ? roofL : white;
        return u % 4 === 0 ? woodD : wood;
      }, (v, z) => v >= 3 && v <= 8 && z >= 5 && z <= 10 ? (v === 5 || z === 8 ? woodD : glass) : v % 4 === 0 ? barkD : woodD));
      part(K, () => ipoly(ox, oy, [[8, 1, 20], [30, 1, 20], [30, 9, 28], [8, 9, 28]], roofD));
      part(K, () => ipoly(ox, oy, [[28, 3, 20], [28, 14, 20], [28, 9, 26]], woodD));
      part(K, () => ipoly(ox, oy, [[8, 17, 19], [30, 17, 19], [30, 9, 28], [8, 9, 28]], roof));
      for (const [b, z] of [[15, 21], [13, 23], [11, 26]]) iline(ox, oy, [9, b, z], [29, b, z], roofL);
      iline(ox, oy, [8, 9, 28], [30, 9, 28], roofL, 2);
      iline(ox, oy, [8, 17, 19], [30, 17, 19], roofD);
      part(K, () => {
        line(23, 47, 24, 34, bark, 6);
        line(24, 36, 15, 23, bark, 3);
        line(24, 35, 34, 19, bark, 3);
        line(24, 34, 23, 17, bark, 3);
        poly([[17, 48], [22, 42], [26, 42], [31, 47]], bark);
      });
      line(22, 45, 23, 34, barkD, 2); line(26, 40, 26, 45, barkD);
      const sw = Math.round(wav(t, 48));
      const blobs = [[18, 22, 10, 8], [30, 13, 10, 8], [42, 17, 8, 6], [17, 12, 9, 7], [29, 24, 8, 6], [13, 30, 6, 5], [42, 9, 6, 5]];
      blobs.forEach(([x, y, rx, ry], i) => {
        const dx = i % 2 ? sw : 0;
        part(pinkD, () => { oval(x + dx, y, rx, ry, pink); oval(x + dx - rx * 0.6, y + ry * 0.5, rx * 0.45, ry * 0.45, pink); oval(x + dx + rx * 0.6, y - ry * 0.4, rx * 0.4, ry * 0.4, pink); });
        oval(x + dx - rx * 0.2, y - ry * 0.3, rx * 0.55, ry * 0.45, pinkL);
        for (let k = 0; k < 7; k++) {
          const bx = x + dx + (hash(i, k) - 0.5) * rx * 1.6, by = y + (hash(k, i) - 0.5) * ry * 1.6;
          px(bx, by, white); px(bx + 1, by, pinkL); px(bx, by + 1, pinkL);
          if (k % 2) { px(bx + 3, by + 2, pinkD); px(bx + 2, by + 3, pinkD); }
        }
      });
      for (let i = 0; i < 14; i++) {
        const q = (t / 48 + hash(i, 11)) % 1;
        const x = 10 + ((hash(i, 2) * 70 - q * 30 + 100) % 56), y = 10 + q * 50 + wav(t + i * 7, 12) * 1.5;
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
return cherry_blossom_station_iso;
},
function(){
const bouncing_jelly_pad_iso = (() => {
  // ぷるんと跳ねるゼリー床　12fps・32コマ // w3-s4
  const size = 80, pad = 0;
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function prism(ox, oy, base, z0, h, ct, cl, cr) {
    let area = 0;
    for (let i = 0; i < base.length; i++) { const p = base[i], q = base[(i + 1) % base.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const faces = [];
    for (let i = 0; i < base.length; i++) {
      const p = base[i], q = base[(i + 1) % base.length];
      const s = area < 0 ? -1 : 1, nx = (q[1] - p[1]) * s, ny = (p[0] - q[0]) * s;
      if (nx + ny > 0.001) faces.push([p, q, ny >= nx ? cl : cr, p[0] + p[1] + q[0] + q[1]]);
    }
    faces.sort((a, b) => a[3] - b[3]);
    for (const [p, q, c] of faces) ipoly(ox, oy, [[p[0], p[1], z0 + h], [q[0], q[1], z0 + h], [q[0], q[1], z0], [p[0], p[1], z0]], c);
    if (ct) ipoly(ox, oy, base.map(p => [p[0], p[1], z0 + h]), ct);
  }
  const scene = (function () {
    const [K, red, redL, redD, redDD, pink, pinkL, white, base, baseL, baseD] =
      pal("251728 e8294f ff5c74 b31442 7c0c38 ff9aa8 ffd2d8 ffffff 6d7590 a7b0c8 474c68");
    const oct = [[4, 0], [28, 0], [32, 4], [32, 28], [28, 32], [4, 32], [0, 28], [0, 4]];
    return function (t) {
      const s = [0, 0.1, 0.3, 0.6, 0.9, 1, 0.8, 0.3, -0.25, -0.5, -0.4, -0.15, 0.1, 0.25, 0.15, 0][Math.floor(t / 2)];
      const rx = 22 + s * 4, h = 31 - s * 13, cx = 40, cy = 50;
      part(K, () => prism(40, 40, oct, 0, 6, baseL, base, baseD));
      for (const [a, b] of [[4, 4], [28, 4], [4, 28], [28, 28]]) { const p = ip(40, 40, a, b, 6); oval(p[0], p[1], 2, 1, base); px(p[0] - 1, p[1] - 1, white); }
      arc(cx, cy, rx + 3, (rx + 3) / 2, 0, TAU, baseD, 2);
      const dome = () => {
        for (let y = Math.round(cy - h); y <= cy; y++) {
          const v = (cy - y) / (h + 0.4);
          const w = rx * Math.pow(Math.max(0, 1 - v * v), 0.42);
          rect(cx - w, y, Math.round(w * 2) + 1, 1, red);
        }
        oval(cx, cy, rx, rx / 2, red);
      };
      part(K, dome);
      for (let y = Math.round(cy - h); y <= cy + rx / 2; y++) for (let x = cx; x <= cx + 28; x++) {
        const i = y * size + x;
        if (cur[i] === red && (x - cx) / rx + (y - (cy - h * 0.5)) / h * 0.55 > 0.68) px(x, y, redD);
      }
      arc(cx, cy, rx - 2, rx / 2 - 2, 0.15, Math.PI - 0.15, redDD, 2);
      arc(cx, cy - 2, rx - 3, rx / 2 - 3, 0.4, 2.3, pink, 2);
      oval(cx + s * 2 - 3, cy - h * 0.4, rx * 0.4, h * 0.24, redL);
      oval(cx + s * 2 - 3, cy - h * 0.34, rx * 0.2, h * 0.12, pink);
      const hy = cy - h * 0.74, lx = cx - rx * 0.55 + s * 3;
      rov(lx, hy + 2, 6, 3, -0.65 + s * 0.2, pinkL);
      rov(lx - 1, hy + 1, 3, 1.2, -0.65, white);
      px(lx - 4, hy + 8, white); rect(lx - 5, hy + 9, 2, 2, pinkL);
      for (let i = 0; i < 5; i++) {
        const bx = cx + (hash(i, 4) - 0.35) * rx * 1.1, by = cy - 1 - hash(i, 9) * h * 0.5 + wav(t + i * 6, 16);
        oval(bx, by, 1.3, 1.3, pink); px(bx - 1, by - 1, white);
      }
      arc(cx, cy - 2, rx - 2, h - 4, 5.3, 6.1, pink, 1);
      const hit = pulse(t, 4, 8, 12, 15);
      if (hit > 0.2) for (const x of [23, 40, 57]) {
        const y = cy - h - 10 + (x === 40 ? -2 : 3);
        line(x, y, x, y + 4 * hit, redD, 2);
      }
      const up = pulse(t, 15, 18, 20, 25);
      if (up > 0.2) { spark(13, 24, up * 4, white, redL); spark(66, 21, up * 3, white, redL); }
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
return bouncing_jelly_pad_iso;
}
]);
