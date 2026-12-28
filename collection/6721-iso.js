window.pixelBatch("6721-iso",[
function(){
const digital_pulse_oximeter_iso = (() => {
  // パルスオキシメータ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#182030"), w0 = C("#b5c2d9"), w1 = C("#eaf0fa"), W = C("#ffffff");
  const b0 = C("#1d4f8c"), b1 = C("#3885d4"), d0 = C("#0e1524"), h0 = C("#ff3e5c"), g0 = C("#42f088"), e0 = C("#42e0ff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const beat = (f % 16) < 4;
    out.fill(0);
    // Blue lower clip jaw housing
    box(-18, -11, 0, 36, 22, 7, b1, b1, b0);
    // Dark recessed finger clamp slot opening on front-right end
    box(14, -7, 4, 4, 14, 4, K, K, K);
    // Upper white medical clip shell + dark OLED readout panel
    box(-18, -11, 8, 36, 22, 7, W, w1, w0);
    box(-13, -7, 15, 22, 14, 1, d0, d0, d0);
    // White tactile power button on top edge
    box(11, -3, 15, 4, 6, 1.5, b1, b0, b0);
    // Glowing heartbeat dot & scrolling ECG wave on dark OLED top panel
    const hp = iso(-8, -2, 16.5);
    px(hp[0], hp[1], h0);
    if (beat) { px(hp[0] - 1, hp[1], h0); px(hp[0] + 1, hp[1], h0); px(hp[0], hp[1] - 1, h0); }
    for (let i = 0; i < 14; i++) {
      const u = ((i + f) % 10) / 10;
      const dy = (u > 0.3 && u < 0.5) ? -2 : 0;
      const wp = iso(-9 + i * 1.1, 3, 16.5 - dy);
      px(wp[0], wp[1], i % 2 ? g0 : e0);
    }
    // Red optical sensor glint peeking inside jaw opening
    if (beat) { const sp = iso(17, 0, 6); px(sp[0], sp[1], h0); }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return digital_pulse_oximeter_iso;
},
function(){
const retro_blender_berry_iso = (() => {
  // 苺のレトロミキサー（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c2430"), b0 = C("#2d6f8a"), b1 = C("#61b0cf"), b2 = C("#a6dcf0");
  const g0 = C("#8ab5cf"), g1 = C("#d8f0fa"), W = C("#ffffff"), s0 = C("#c94262"), s1 = C("#f08ba4"), r0 = C("#e0264b"), m0 = C("#5c687d"), m1 = C("#c9d4e8");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 65 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Larger retro berry blender (~78% occ)
    for (let z = 0; z <= 17; z += 0.7) {
      const r = 18 - z * 0.25;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.48, z > 15 ? m1 : b0);
      ell(p[0] - 1, p[1], r * 0.88, r * 0.42, z > 15 ? m1 : b1);
    }
    const dl = iso(7, 14, 7.5); ell(dl[0], dl[1], 3.5, 3.5, m1); px(dl[0], dl[1], b0);
    for (let z = 21; z <= 41; z += 1) { const p = iso(17, -5, z); ell(p[0], p[1], 3, 2.2, g1); }
    for (let z = 17; z <= 44; z += 0.7) {
      const r = 13.5 + (z - 17) * 0.16;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.48, g1);
      if (z < 37) ell(p[0], p[1], r - 1.8, (r - 1.8) * 0.42, (Math.sin(z * 0.65 - ph * 4) > 0 ? s1 : s0));
    }
    const top = iso(0, 0, 37); ell(top[0], top[1], 14.5, 6.5, s1);
    for (let k = 0; k < 2; k++) {
      const a = ph * 4 + k * Math.PI;
      const sp = iso(Math.cos(a) * 7, Math.sin(a) * 6, 37.5);
      ell(sp[0], sp[1], 3, 2.4, r0); px(sp[0] - 1, sp[1] - 1, W);
    }
    for (let z = 44; z <= 49; z += 0.7) {
      const r = 17 * Math.sqrt(Math.max(0.2, 1 - ((z - 44) / 6) ** 2));
      const p = iso(0, 0, z); ell(p[0], p[1], r, r * 0.48, b2);
    }
    const cap = iso(0, 0, 50); ell(cap[0], cap[1], 4.8, 2.8, m1);
    for (let z = 19; z <= 42; z++) { const p = iso(-11, 7, z); px(p[0], p[1], W); }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return retro_blender_berry_iso;
},
function(){
const pastel_sticky_note_pad_iso = (() => {
  // めくれる付箋ブロック（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#26222e"), b0 = C("#4b88bf"), b1 = C("#8cccf0"), p0 = C("#bf6384"), p1 = C("#f7aac2");
  const y0 = C("#c99d22"), y1 = C("#f7dc56"), y2 = C("#fff6a8"), W = C("#fffdf2");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 54 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const lift = 3 + (Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5) * 6;
    out.fill(0);
    // Compact stacked pastel sticky note pad (~78% occ)
    box(-14.5, -14.5, 0, 29, 29, 7, b1, b1, b0);
    box(-14.5, -14.5, 7, 29, 29, 7, p1, p1, p0);
    box(-14.5, -14.5, 14, 29, 29, 6, y1, y1, y0);
    poly([iso(-14.5, -14.5, 20), iso(14.5, -14.5, 20), iso(14.5, 14.5, 20 + lift), iso(-14.5, 14.5, 20 + lift * 0.25)], y2);
    poly([iso(5, 14.5, 20), iso(14.5, 14.5, 20 + lift), iso(14.5, 5, 20)], W);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pastel_sticky_note_pad_iso;
},
function(){
const round_pouf_ottoman_iso = (() => {
  // 編み込みニットの丸オットマン（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2e1e0c"), m0 = C("#6e4610"), m1 = C("#b87f20"), m2 = C("#e8b63a"), m3 = C("#fae085");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 54 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sq = Math.sin(f * Math.PI * 2 / N) * 0.08;
    const rx = 29 * (1 + sq), h = 25 * (1 - sq);
    out.fill(0);
    // Larger plush knitted mustard ottoman (~80% occ)
    for (let z = 0; z <= h; z += 0.65) {
      const t = z / h;
      const r = rx * Math.sin(Math.pow(t, 0.55) * Math.PI * 0.85 + 0.25);
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.55, z < 5 ? m0 : m1);
      ell(p[0] - 1, p[1], r * 0.9, r * 0.48, (Math.floor(z / 3.5) % 2) ? m2 : m1);
      ell(p[0] - 5, p[1] - 1, r * 0.48, r * 0.3, z > h * 0.6 ? m3 : m2);
    }
    const top = iso(0, 0, h);
    ell(top[0], top[1], 23, 12.5, m2);
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
      for (let r = 4; r <= 22; r += 3.5) {
        const p = iso(Math.cos(a) * r, Math.sin(a) * r, h + 0.5);
        px(p[0], p[1], r % 7 < 3.5 ? m3 : m0);
      }
    }
    ell(top[0], top[1], 5, 3, m0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return round_pouf_ottoman_iso;
},
function(){
const glass_alcohol_burner_iso = (() => {
  // アルコールランプ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#182030"), g0 = C("#5c8ab0"), g1 = C("#c4e6f7"), l0 = C("#2e75b5"), l1 = C("#72c8f0");
  const m0 = C("#5c687d"), m1 = C("#cbd4e4"), f0 = C("#2675ff"), f1 = C("#78dbff"), o0 = C("#ff8e2b"), o1 = C("#ffe66b"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 62 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph * 2) * 1.8;
    out.fill(0);
    // Wide round glass alcohol lamp base filled with translucent sky-blue liquid
    for (let z = 0; z <= 22; z += 0.7) {
      const t = z / 22;
      const r = 21 * Math.sin(Math.pow(1 - t, 0.5) * Math.PI * 0.55 + 0.35);
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.48, g1);
      if (z >= 2 && z < 15) ell(p[0], p[1], r - 1.5, (r - 1.5) * 0.42, z < 7 ? l0 : l1);
    }
    const surf = iso(0, 0, 15); ell(surf[0], surf[1], 18, 8, l1);
    // Vertical specular glass streak
    for (let z = 3; z <= 18; z++) { const p = iso(-13, 10, z); px(p[0], p[1], W); }
    // Silver collar ferrule neck
    for (let z = 22; z <= 28; z += 0.8) { const p = iso(0, 0, z); ell(p[0], p[1], 6, 3.2, m0); ell(p[0] - 1, p[1], 4.5, 2.2, m1); }
    // Swaying blue-core amber alcohol flame
    const fh = 18 + Math.sin(ph * 3) * 2;
    for (let z = 28; z <= 28 + fh; z += 0.8) {
      const t = (z - 28) / fh;
      const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * 6;
      const p = iso(sw * t, 0, z);
      ell(p[0], p[1], r, r, t < 0.35 ? f0 : o0);
      if (r > 2) ell(p[0], p[1], r * 0.55, r * 0.55, t < 0.35 ? f1 : o1);
      if (t > 0.3 && t < 0.6) px(p[0], p[1], W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_alcohol_burner_iso;
},
function(){
const handheld_walkie_talkie_iso = (() => {
  // 携帯トランシーバー（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#161922"), c0 = C("#262b38"), c1 = C("#4b5369"), c2 = C("#78839e");
  const y0 = C("#a87514"), y1 = C("#f0bc38"), s0 = C("#264236"), g0 = C("#38f288"), a0 = C("#82e2ff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 60 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const on = (f % 16) < 9;
    out.fill(0);
    // Stubby antenna & volume knob mounted atop rugged transceiver
    box(-10, -3, 30, 4, 4, 16, c2, c1, c0);
    box(3, -3, 30, 5, 5, 5, c2, c1, c0);
    // Yellow armor trim shell surrounding charcoal body
    box(-12, -8, 0, 24, 16, 30, y1, y1, y0);
    box(-10, -7, 2, 20, 14, 26, c2, c1, c0);
    // Recessed green LCD panel + blinking status LED on front face
    box(-7, 7.5, 16, 14, 1, 9, s0, s0, s0);
    const led = iso(6, 8.5, 27); px(led[0], led[1], on ? g0 : c0);
    for (let k = 0; k < 3; k++) { const b = iso(-4 + k * 3, 8.6, 19); px(b[0], b[1], on || k === 0 ? g0 : s0); }
    // Slotted speaker grill stripes across lower face
    for (const sz of [5, 8, 11]) {
      const a = iso(-7, 8.2, sz), b = iso(7, 8.2, sz);
      for (let x = a[0]; x <= b[0]; x++) px(x, a[1] + (x - a[0]) * 0.5, K);
    }
    // Radiating radio wave arcs expanding from antenna tip
    const u = (f % 24) / 24;
    if (u < 0.78) {
      const rad = 5 + u * 11;
      const tip = iso(-8, -1, 44);
      for (let a = -0.8; a <= 0.8; a += 0.14) px(tip[0] + Math.cos(a) * rad, tip[1] + Math.sin(a) * rad, u < 0.4 ? g0 : a0);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return handheld_walkie_talkie_iso;
},
function(){
const lavender_hills_sunset_iso = (() => {
  // 夕焼けのラベンダー畑（アイソメジオラマ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261529"), s0 = C("#5c3424"), s1 = C("#844c30"), g0 = C("#356838"), g1 = C("#56924a");
  const lv0 = C("#4c2a7c"), lv1 = C("#8c5cc4"), lv2 = C("#d8b0fa"), sun0 = C("#f2944c"), sun1 = C("#ffe28c");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const base = new Uint32Array(S * S);
  out.fill(0);
  // Compact terraced lavender hills sunset diorama (~80% occ)
  ell(40, 23, 12, 12, sun0); ell(40, 23, 8.5, 8.5, sun1);
  box(-14.5, -14.5, -7, 29, 29, 7, g1, s1, s0);
  box(-14.5, -14.5, 0, 29, 16, 5, g1, s1, s0);
  box(-14.5, -14.5, 5, 29, 8, 4.5, g0, s1, s0);
  poly([iso(-14.5, 14.5, 0), iso(14.5, 14.5, 0), iso(14.5, 14.5, -2), iso(-14.5, 14.5, -2)], g0);
  rim();
  base.set(out);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.set(base);
    for (let x = -11; x <= 11; x += 5.5) {
      for (let y = -12; y <= 12; y += 4.2) {
        const z = y < -6.5 ? 9.5 : y < 1.5 ? 5 : 0;
        const p = iso(x, y, z);
        const sw = Math.round(Math.sin(ph + x * 0.25 + y * 0.2) * 1.3);
        px(p[0], p[1] - 1, g0); px(p[0] + sw, p[1] - 3, lv0);
        px(p[0] + sw - 1, p[1] - 4, lv1); px(p[0] + sw + 1, p[1] - 4, lv1);
        px(p[0] + sw, p[1] - 5, lv2);
      }
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return lavender_hills_sunset_iso;
},
function(){
const ice_floe_drift_tile_iso = (() => {
  // 流氷ブロック（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#12243b"), s0 = C("#c4e0f5"), W = C("#ffffff");
  const i0 = C("#2d78ad"), i1 = C("#72c8f0"), w0 = C("#144475"), w1 = C("#2675ad"), w2 = C("#69c2ed");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const bob = Math.sin(f * Math.PI * 2 / N) * 2;
    out.fill(0);
    // Compact arctic sea slab (~78% occ)
    box(-14.5, -14.5, -6, 29, 29, 6, w1, w0, w0);
    for (let k = 0; k < 4; k++) { const p = iso(-9 + k * 6, 10, 0.3); px(p[0], p[1], w2); px(p[0] + 1, p[1], W); }
    box(-9.5, -9.5, bob, 19, 19, 8, s0, i1, i0);
    box(-8.5, -8.5, 8 + bob, 17, 17, 2, W, s0, i1);
    box(-5.5, -7, 10 + bob, 9, 8, 4, W, s0, i1);
    if (f % 24 < 10) { const sp = iso(-8.5, 8.5, 9 + bob); px(sp[0], sp[1], W); px(sp[0] - 1, sp[1], W); px(sp[0], sp[1] - 1, W); }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_floe_drift_tile_iso;
},
function(){
const plaid_wool_scarf_knot_iso = (() => {
  // タータンチェックのマフラー（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261214"), r0 = C("#781822"), r1 = C("#bd2d38"), g0 = C("#1c4a2d"), g1 = C("#337d4c"), y0 = C("#f0d46b"), W = C("#f7f0e4");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const plaid = (u, v) => {
    const a = ((Math.round(u) % 8) + 8) % 8, b = ((Math.round(v) % 8) + 8) % 8;
    if (a < 2 && b < 2) return g0;
    if (a < 2 || b < 2) return g1;
    if (a === 4 || b === 4) return y0;
    if (a === 6 && b === 6) return W;
    return r1;
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Draped wool scarf tails extending clearly forward-left & forward-right
    for (let t = 0; t <= 16; t += 0.65) {
      const sw = Math.sin(ph - t * 0.16) * (t * 0.12);
      for (let w = -5; w <= 5; w += 0.65) {
        const p1 = iso(w + sw - 2, 10 + t, 1); px(p1[0], p1[1], plaid(w + 5, t)); px(p1[0], p1[1] + 1, r0);
        const p2 = iso(10 + t, w + sw * 0.6 + 2, 3); px(p2[0], p2[1], plaid(w + 5, t + 2)); px(p2[0], p2[1] + 1, r0);
      }
    }
    for (let w = -4; w <= 4; w += 2) {
      const s = Math.sin(ph - 2.4) * 2;
      const p1 = iso(w + s - 2, 27.5, 0.5); px(p1[0], p1[1], w % 4 ? W : r1);
      const p2 = iso(27.5, w + s * 0.6 + 2, 2.5); px(p2[0], p2[1], w % 4 ? y0 : g1);
    }
    // Lower raised wool neck ring clearly showing hollow center opening
    for (let z = 6; z <= 18; z += 0.65) {
      const p = iso(-1, -1, z);
      for (let dy = -8; dy <= 8; dy++) for (let dx = -15; dx <= 15; dx++) {
        const e = (dx / 14) ** 2 + (dy / 7.5) ** 2;
        if (e <= 1 && e >= 0.42) px(p[0] + dx, p[1] + dy, plaid(dx + 15, z));
      }
    }
    // Dark hollow inside ring neck opening so silhouette reads clearly as a scarf
    const hole = iso(-1, -1, 18.2); ell(hole[0], hole[1], 8.5, 4.2, r0);
    // Central folded knot cinching front of scarf
    const kn = iso(5, 10, 10);
    ell(kn[0], kn[1], 7, 5, r0);
    for (let j = -3; j <= 3; j++) for (let i = -5; i <= 5; i++) px(kn[0] + i, kn[1] + j, plaid(i + 5, j + 4));
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return plaid_wool_scarf_knot_iso;
},
function(){
const mint_mojito_tall_glass_iso = (() => {
  // ミント葉モヒート（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#132620"), g0 = C("#5c8c9c"), g1 = C("#c9eff2"), W = C("#ffffff");
  const l0 = C("#78b88a"), l1 = C("#c4f0d4"), m0 = C("#18542e"), m1 = C("#48ab62"), m2 = C("#80e088");
  const r0 = C("#2d7822"), r1 = C("#96e056"), st0 = C("#244234");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 64 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Dark green straw rising cleanly above tall glass
    for (let i = 0; i < 20; i++) { const p = iso(3 + i * 0.25, -2, 34 + i * 0.85); ell(p[0], p[1], 1.8, 1.8, st0); }
    // Tall straight collins glass filled with crisp crushed ice & lime soda
    for (let z = 0; z <= 38; z += 0.8) {
      const r = 13.5 + (z / 38) * 1.5;
      const p = iso(0, 0, z);
      if (z < 4) ell(p[0], p[1], r, r * 0.45, g0);
      else if (z < 33) {
        ell(p[0], p[1], r, r * 0.45, g1);
        ell(p[0], p[1], r - 1.5, (r - 1.5) * 0.42, (Math.floor(z / 4) % 2) ? l1 : l0);
      } else ell(p[0], p[1], r, r * 0.45, g1);
    }
    // Crushed ice glint + lime wedges + lush mint sprig atop glass
    const top = iso(0, 0, 33); ell(top[0], top[1], 13, 5.8, l1);
    ell(top[0] - 4, top[1] + 1, 5, 3, W);
    const lm = iso(-6, 8, 22); ell(lm[0], lm[1], 5.5, 4.5, r0); ell(lm[0], lm[1], 3.5, 3, r1);
    const mA = iso(-3, -3, 38), mB = iso(6, -1, 40), mC = iso(-7, 2, 41);
    ell(mA[0], mA[1], 6, 3.5, m1); ell(mB[0], mB[1], 5.5, 3, m2); ell(mC[0], mC[1], 5.5, 3, m0);
    // Rising fizzy bubbles & glass highlight
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 48) / 48;
      const bp = iso(-5 + (k * 4) % 11, 8, 6 + u * 26);
      px(bp[0], bp[1], W);
    }
    for (let z = 6; z <= 35; z++) { const p = iso(-10, 7, z); px(p[0], p[1], W); }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mint_mojito_tall_glass_iso;
}
]);
