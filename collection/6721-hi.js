window.pixelBatch("6721-hi",[
function(){
const digital_pulse_oximeter_hi = (() => {
  // パルスオキシメータ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#182030"), w0: hx("#b5c2d9"), w1: hx("#e8effa"), w2: hx("#ffffff"),
    b0: hx("#1d4f8c"), b1: hx("#3885d4"), b2: hx("#82c2fa"),
    d0: hx("#0e1524"), d1: hx("#1a2640"),
    h0: hx("#ff3e5c"), h1: hx("#ff94a6"), e0: hx("#42e0ff"), g0: hx("#4ce68a")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const inside = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const base = new Uint32Array(S * S);
  // Lower blue hinged clip jaw
  for (let y = 86; y <= 130; y++) for (let x = 24; x <= 140; x++) {
    if (inside(x, y, 24, 86, 140, 130, 18)) {
      const gap = y >= 94 && y <= 106 && x >= 110;
      if (!gap) set(base, x, y, lerp(C.b0, C.b1, 0.8 - (y - 86) / 48));
    }
  }
  // Upper white rounded medical body shell
  for (let y = 34; y <= 98; y++) for (let x = 22; x <= 142; x++) {
    if (inside(x, y, 22, 34, 142, 98, 22)) {
      const u = (y - 34) / 64;
      const blueTrim = y >= 40 && y <= 90 && x >= 32 && x <= 132 && !inside(x, y, 36, 44, 128, 86, 10);
      set(base, x, y, blueTrim ? lerp(C.b1, C.b2, 0.65 - u * 0.4) : lerp(C.w0, C.w2, 0.9 - u * 0.42));
    }
  }
  // Dark OLED readout screen
  for (let y = 44; y <= 86; y++) for (let x = 36; x <= 128; x++) {
    if (inside(x, y, 36, 44, 128, 86, 9)) set(base, x, y, lerp(C.d0, C.d1, 0.4 + (x - 36) / 220));
  }
  // Round tactile power button on side edge
  disc(base, 118, 66, 5.5, C.b2);
  disc(base, 118, 66, 3.2, C.w2);
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Beating red heart icon on left of OLED screen
    const beat = (f % 16 < 4) ? 1.25 : 1.0;
    const hx0 = 51, hy0 = 58;
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) {
      const nx = i / (5.5 * beat), ny = j / (5.5 * beat);
      if ((nx * nx + ny * ny - 1) ** 3 - nx * nx * (-ny) ** 3 <= 0 && ny < 1.1) {
        set(buf, hx0 + i, hy0 + j, j < -1 ? C.h1 : C.h0);
      }
    }
    // Pulsing green readout bars on right side
    for (let r = 0; r < 2; r++) {
      const w = r === 0 ? 18 : 13;
      for (let x = 66; x <= 66 + w; x++) { set(buf, x, 54 + r * 7, C.e0); set(buf, x, 55 + r * 7, C.e0); }
    }
    // Scrolling cyan pulse oximetry ECG waveform across lower display
    for (let x = 42; x <= 106; x++) {
      const u = ((x - 42 + f * 3) % 34) / 34;
      let dy = 0;
      if (u > 0.35 && u < 0.45) dy = -(u - 0.35) / 0.1 * 8;
      else if (u >= 0.45 && u < 0.55) dy = -8 + (u - 0.45) / 0.1 * 12;
      else if (u >= 0.55 && u < 0.65) dy = 4 - (u - 0.55) / 0.1 * 4;
      const py = Math.round(74 + dy);
      set(buf, x, py, C.g0); set(buf, x, py + 1, C.g0);
    }
    // Subtle glowing sensor light peeking inside finger jaw slot
    const glow = Math.sin(ph * 3) * 0.5 + 0.5;
    if (glow > 0.3) disc(buf, 126, 100, 3.5, lerp(C.h0, C.h1, glow));
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return digital_pulse_oximeter_hi;
},
function(){
const retro_blender_berry_hi = (() => {
  // 苺のレトロミキサー（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c2430"), b0: hx("#2d6f8a"), b1: hx("#61b0cf"), b2: hx("#a6dcf0"),
    g0: hx("#6e9ab8"), g1: hx("#cfeaf7"), W: hx("#ffffff"),
    s0: hx("#c94262"), s1: hx("#f08ba4"), s2: hx("#ffd6e0"),
    r0: hx("#b51c3a"), r1: hx("#e8385a"),
    m0: hx("#4b566b"), m1: hx("#c6d1e3"), l0: hx("#266b38"), l1: hx("#5cc472")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  for (let y = 40; y <= 92; y++) {
    const t = (y - 40) / 52, x0 = 114 + Math.sin(t * Math.PI) * 14;
    for (let w = -5; w <= 5; w++) set(base, x0 + w, y, lerp(C.g0, C.g1, 0.7 - w / 10));
  }
  for (let x = 104; x <= 116; x++) { set(base, x, 40, C.g1); set(base, x, 42, C.g0); set(base, x, 90, C.g1); set(base, x, 92, C.g0); }
  for (let y = 96; y <= 140; y++) {
    const t = (y - 96) / 44, hw = 32 + t * 14;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      set(base, x, y, y < 103 ? lerp(C.m0, C.m1, 0.75 - Math.abs(u) * 0.4) : lerp(C.b0, C.b2, 0.72 - u * 0.45 - t * 0.14));
    }
  }
  disc(base, 82, 121, 9, C.m0); disc(base, 82, 121, 7, C.m1); disc(base, 82, 121, 2.5, C.b0);
  for (let y = 21; y <= 34; y++) {
    const t = (34 - y) / 13, hw = 36 * Math.sqrt(Math.max(0.2, 1 - t * t * 0.7));
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) set(base, x, y, lerp(C.b0, C.b2, 0.75 - (x - 82) / 68));
  }
  for (let y = 16; y <= 23; y++) for (let x = 72; x <= 92; x++) set(base, x, y, lerp(C.m0, C.m1, 0.75));
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const jit = (f % 4 < 2) ? 0 : 1;
    buf.set(base);
    // Smooth creamy pink strawberry milk vortex
    for (let y = 34; y <= 96; y++) {
      const t = (96 - y) / 62, hw = 25 + t * 12;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const u = (x - 82) / hw;
        const surfY = 48 + Math.sin(u * Math.PI * 1.3 + ph * 3) * 3.5 + u * u * 6;
        if (y >= surfY) {
          const rib = Math.sin((y - surfY) * 0.16 + Math.sin(u * 2.5 - ph * 3) * 1.2) * 0.2;
          let col = lerp(C.s0, C.s2, 0.58 + rib - u * 0.28 + (surfY + 20 - y) * 0.008);
          if (y < surfY + 3) col = lerp(col, C.W, 0.65);
          if (Math.abs(u) > 0.86) col = C.g1;
          set(buf, x + jit, y, col);
        } else set(buf, x + jit, y, lerp(C.g0, C.g1, 0.86 - Math.abs(u) * 0.42));
      }
    }
    // Floating bright red strawberries swirling in smoothie
    for (let k = 0; k < 3; k++) {
      const a = ph * 3 + k * Math.PI * 2 / 3;
      const bx = 82 + Math.cos(a) * 16 + jit, by = 68 + Math.sin(a * 1.5) * 9;
      disc(buf, bx, by, 5.5, C.r1); disc(buf, bx + 1, by + 1, 3.8, C.r0);
      disc(buf, bx - 1, by - 4, 2.2, C.l1); set(buf, bx - 2, by - 1, C.s2);
    }
    for (let y = 38; y <= 92; y++) {
      const gx = Math.round(82 - (25 + (96 - y) / 62 * 12) * 0.72) + jit;
      set(buf, gx, y, C.W); set(buf, gx + 1, y, C.g1);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return retro_blender_berry_hi;
},
function(){
const pastel_sticky_note_pad_hi = (() => {
  // めくれる付箋ブロック（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#26222e"), b0: hx("#4b88bf"), b1: hx("#8cccf0"), p0: hx("#bf6384"), p1: hx("#f7aac2"),
    y0: hx("#c99d22"), y1: hx("#f7dc56"), y2: hx("#fff6a8"), y3: hx("#e5c245"),
    sh: hx("#b59a38"), W: hx("#fffdf2")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Three crisp stacked pastel note layers (blue, pink, yellow)
  for (let y = 116; y <= 140; y++) for (let x = 24; x <= 140; x++) base[y * S + x] = lerp(C.b0, C.b1, (y % 4 === 0) ? 0.3 : 0.78);
  for (let y = 94; y <= 116; y++) for (let x = 24; x <= 140; x++) base[y * S + x] = lerp(C.p0, C.p1, (y % 4 === 0) ? 0.32 : 0.75);
  for (let y = 78; y <= 94; y++) for (let x = 24; x <= 140; x++) base[y * S + x] = lerp(C.y0, C.y1, (y % 4 === 0) ? 0.3 : 0.7);
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const curl = 18 + Math.round((Math.sin(ph) * 0.5 + 0.5) * 20);
    buf.set(base);
    // Clean flat yellow top sticky face (x: 24..140, y: 26..90)
    const xR = 140, yB = 90;
    for (let y = 26; y <= yB; y++) for (let x = 24; x <= xR; x++) {
      // Corner cut line from (xR - curl, yB) to (xR, yB - curl)
      const cut = (x - (xR - curl)) + (y - yB);
      if (cut > 0) {
        // Reveal yellow sheet underneath with soft shadow cast right below fold
        const sh = cut < 10 ? 0.45 : 0.85;
        set(buf, x, y, lerp(C.sh, C.y1, sh));
      } else {
        const adh = y < 38 ? -0.08 : 0;
        const t = 0.75 - (x - 24) / 220 - (y - 26) / 140 + adh;
        set(buf, x, y, lerp(C.y1, C.y2, t));
      }
    }
    // Crisp curled-back triangular underside flap reflecting across the diagonal!
    for (let v = 0; v <= curl; v++) for (let u = 0; u <= curl - v; u++) {
      // Diagonal fold runs from (xR - curl, yB) to (xR, yB - curl)
      const fx = xR - curl + u;
      const fy = yB - v;
      // Only fill triangle anchored tightly on diagonal folding slightly up-left
      const t = (u + v) / Math.max(1, curl);
      const lift = (curl - u - v) * 0.14;
      set(buf, fx - lift * 0.6, fy - lift * 0.9, lerp(C.y3, C.W, 0.35 + (1 - t) * 0.55));
    }
    // Crisp fold crease highlight
    for (let i = 0; i <= curl; i++) set(buf, xR - curl + i, yB - i, C.y0);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pastel_sticky_note_pad_hi;
},
function(){
const round_pouf_ottoman_hi = (() => {
  // 編み込みニットの丸オットマン（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#2e1e0c"), m0: hx("#6b4610"), m1: hx("#b57d1f"), m2: hx("#e3ad36"), m3: hx("#f7d572"),
    sh: hx("#4f330a")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    // Soft plush squish & rebound breathing
    const sq = Math.sin(ph) * 0.06;
    const rx = Math.round(60 * (1 + sq)), ry = Math.round(44 * (1 - sq));
    const cx = 82, cy = Math.round(92 + sq * 22);
    buf.fill(0);
    // Floor contact shadow grounding the pouf
    for (let y = 130; y <= 140; y++) for (let x = cx - rx + 6; x <= cx + rx - 6; x++) {
      if (((x - cx) / (rx - 6)) ** 2 + ((y - 135) / 5.5) ** 2 <= 1) set(buf, x, y, C.sh);
    }
    // Chunky cable-knit mustard pouf cushion body
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      const e = dx * dx + dy * dy;
      if (e > 1) continue;
      // Spherical latitude/longitude knit stitch pattern
      const lon = Math.atan2(dx, Math.sqrt(Math.max(0.01, 1 - e))) * 9;
      const lat = (dy + 1) * 10;
      const braid = Math.sin(lon * 2.2) * Math.sin(lat * 2.5 + (Math.floor(lon / Math.PI) % 2) * 1.4);
      const rib = Math.cos(lon * 2.2) * 0.1;
      const shade = 0.68 - dy * 0.34 - dx * 0.18 + braid * 0.15 + rib;
      const col = shade > 0.72 ? lerp(C.m2, C.m3, (shade - 0.72) * 2.8) : lerp(C.m0, C.m2, shade * 1.25);
      set(buf, x, y, col);
    }
    // Recessed button-tufted dimple on top center
    for (let j = -6; j <= 6; j++) for (let i = -9; i <= 9; i++) {
      const d = (i / 9) ** 2 + (j / 6) ** 2;
      if (d <= 1) set(buf, cx + i, cy - ry * 0.56 + j, d < 0.35 ? C.m0 : C.m1);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return round_pouf_ottoman_hi;
},
function(){
const glass_alcohol_burner_hi = (() => {
  // アルコールランプ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#182030"), g0: hx("#4b7aa3"), g1: hx("#b5dff5"), g2: hx("#edfaff"),
    l0: hx("#266b9c"), l1: hx("#6ec4ea"), m0: hx("#5c667a"), m1: hx("#b8c4d9"), W: hx("#ffffff"),
    w0: hx("#d4c49c"), w1: hx("#f7efe0"),
    f0: hx("#2675ff"), f1: hx("#78dbff"), o0: hx("#ff8e2b"), o1: hx("#ffe66b")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Wide rounded glass reservoir base
  for (let y = 78; y <= 142; y++) {
    const t = (y - 78) / 64;
    const hw = 48 * Math.sqrt(Math.max(0.28, 1 - ((t - 0.65) / 0.68) ** 2 * 0.65));
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      if (y >= 134) set(base, x, y, lerp(C.g0, C.g2, 0.72 - Math.abs(u) * 0.45));
      else if (y >= 100) {
        let col = lerp(C.l0, C.l1, 0.72 - u * 0.35 - (y - 100) * 0.008);
        if (Math.abs(u) > 0.85) col = C.g2;
        set(base, x, y, col);
      } else {
        set(base, x, y, lerp(C.g0, C.g2, 0.88 - Math.abs(u) * 0.4));
      }
    }
  }
  // Curved braided wick visible submerged inside alcohol
  for (let y = 66; y <= 130; y++) {
    const wx = 82 + Math.sin((y - 66) * 0.08) * 6;
    for (let w = -2; w <= 2; w++) set(base, wx + w, y, y < 78 ? C.w1 : lerp(C.w0, C.l0, 0.3));
  }
  // Silver collar neck & ceramic wick ferrule
  for (let y = 66; y <= 82; y++) {
    const hw = y < 74 ? 14 : 21;
    for (let x = 82 - hw; x <= 82 + hw; x++) set(base, x, y, lerp(C.m0, C.m1, 0.78 - Math.abs((x - 82) / hw) * 0.55));
  }
  // Left glass specular highlight ribbon
  for (let y = 84; y <= 130; y++) { set(base, 48, y, C.W); set(base, 49, y, C.g2); }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Gently dancing blue-and-amber alcohol flame
    const sway = Math.sin(ph * 2) * 3.5 + Math.cos(ph * 5) * 1.2;
    const fh = 38 + Math.sin(ph * 3) * 3.5;
    for (let y = Math.round(64 - fh); y <= 65; y++) {
      const t = (65 - y) / fh;
      const hw = Math.sin(Math.pow(t, 0.65) * Math.PI) * 14.5 * (1 - t * 0.25);
      const fx = 82 + sway * t * t;
      for (let x = Math.round(fx - hw); x <= Math.round(fx + hw); x++) {
        const u = Math.abs(x - fx) / Math.max(1, hw);
        let col;
        if (t < 0.28) col = u < 0.5 ? C.f1 : C.f0;
        else if (t < 0.68) col = u < 0.42 ? C.W : u < 0.78 ? C.o1 : C.o0;
        else col = lerp(C.o0, C.o1, 1 - t);
        set(buf, x, y, col);
      }
    }
    // Crisp meniscus wave inside glass bottle
    for (let x = 38; x <= 126; x++) {
      const wy = 100 + Math.sin(x * 0.14 + ph) * 1.2;
      set(buf, x, wy, C.g2);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_alcohol_burner_hi;
},
function(){
const handheld_walkie_talkie_hi = (() => {
  // 携帯トランシーバー（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#161922"), c0: hx("#262b38"), c1: hx("#4b5369"), c2: hx("#78839e"),
    y0: hx("#9c6e12"), y1: hx("#e5ac26"), y2: hx("#ffde66"),
    s0: hx("#263d35"), s1: hx("#4c8c72"), g0: hx("#38f288"), g1: hx("#b8ffd6"),
    r0: hx("#d43a3a"), r1: hx("#82e2ff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const inside = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const base = new Uint32Array(S * S);
  // Stubby rubberized antenna mounted on top left
  for (let y = 18; y <= 52; y++) {
    const hw = 4.5 + (y - 18) * 0.06;
    for (let x = Math.round(62 - hw); x <= Math.round(62 + hw); x++) set(base, x, y, lerp(C.c0, C.c2, 0.72 - (x - 62) / 10));
  }
  disc(base, 62, 18, 4.5, C.c1);
  // Top rotary volume knob
  for (let y = 39; y <= 52; y++) for (let x = 86; x <= 104; x++) set(base, x, y, lerp(C.c0, C.c2, 0.65 - (x - 86) / 30));
  // Side PTT grip button
  for (let y = 72; y <= 98; y++) for (let x = 40; x <= 48; x++) set(base, x, y, lerp(C.y0, C.y2, 0.7 - (y - 72) / 40));
  // Rugged charcoal & high-vis yellow transceiver housing
  for (let y = 50; y <= 142; y++) for (let x = 48; x <= 116; x++) {
    if (!inside(x, y, 48, 50, 116, 142, 12)) continue;
    const edge = x < 56 || x > 108 || y > 134;
    const u = (x - 48) / 68;
    set(base, x, y, edge ? lerp(C.y0, C.y2, 0.78 - u * 0.45) : lerp(C.c0, C.c1, 0.78 - u * 0.42 - (y - 50) / 190));
  }
  // Recessed LCD readout panel
  for (let y = 60; y <= 82; y++) for (let x = 60; x <= 104; x++) {
    set(base, x, y, (y < 62 || x < 62) ? C.c0 : lerp(C.s0, C.s1, 0.65 - (y - 60) / 42));
  }
  for (const [bx, col] of [[68, C.r0], [82, C.y2], [96, C.c2]]) disc(base, bx, 91, 3.2, col);
  // Slotted front speaker grill
  for (let sy = 102; sy <= 130; sy += 6) for (let x = 60; x <= 104; x++) {
    const off = Math.abs(x - 82) > 16 ? 2 : 0;
    if (Math.abs(x - 82) < 20 - off) { set(base, x, sy, C.K); set(base, x, sy + 1, C.c0); }
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const on = (f % 16) < 9;
    buf.set(base);
    // Blinking green receive LED + LCD signal bars
    disc(buf, 100, 56, 3.2, on ? C.g1 : C.s0);
    for (let k = 0; k < 4; k++) {
      if (on || k < 2) {
        const bx = 66 + k * 5;
        for (let y = 78 - k * 3; y <= 78; y++) { set(buf, bx, y, C.g0); set(buf, bx + 2, y, C.g0); }
      }
    }
    // Radiating radio wave arcs expanding from antenna tip
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      if (u < 0.78) {
        const rad = 12 + u * 26;
        for (let a = -0.9; a <= 0.9; a += 0.05) {
          set(buf, 62 + Math.cos(a) * rad, 24 + Math.sin(a) * rad, u < 0.4 ? C.g1 : C.r1);
          set(buf, 62 + Math.cos(a) * (rad + 1), 24 + Math.sin(a) * (rad + 1), u < 0.4 ? C.g0 : C.r1);
        }
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return handheld_walkie_talkie_hi;
},
function(){
const lavender_hills_sunset_hi = (() => {
  // 夕焼けのラベンダー畑（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const C = {
    K: hx("#261529"), s0: hx("#5c265e"), s1: hx("#bd4b5c"), s2: hx("#f2944c"), s3: hx("#ffe28c"),
    l0: hx("#3d1c5e"), l1: hx("#733b9c"), l2: hx("#aa6be0"), l3: hx("#dfbeff"),
    g0: hx("#2d4f38"), g1: hx("#4b784e")
  };
  const inside = (x, y) => {
    const x0 = 13, y0 = 13, x1 = 150, y1 = 150, r = 22;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const sky = new Uint32Array(S * S);
  for (let y = 13; y <= 150; y++) for (let x = 13; x <= 150; x++) {
    if (!inside(x, y)) continue;
    const d = (BM[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.05;
    const t = Math.max(0, Math.min(1, (y - 13) / 76 + d));
    let col = t < 0.38 ? lerp(C.s0, C.s1, t / 0.38) : t < 0.72 ? lerp(C.s1, C.s2, (t - 0.38) / 0.34) : lerp(C.s2, C.s3, (t - 0.72) / 0.28);
    // Warm setting sun disk perched behind rolling ridge
    const sd = Math.hypot(x - 98, y - 66);
    if (sd < 16) col = lerp(C.s3, hx("#fffbe8"), 1 - sd / 16);
    // Soft distant horizon hill silhouette
    const hFar = 74 + Math.sin(x * 0.045) * 6;
    if (y >= hFar) col = lerp(C.s0, C.l0, 0.55 + (y - hFar) * 0.02);
    sky[y * S + x] = col;
  }
  const border = [];
  for (let y = 11; y <= 152; y++) for (let x = 11; x <= 152; x++) {
    const i = y * S + x;
    if (!inside(x, y) && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) border.push(i);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.set(sky);
    // Sweeping sunlit lavender rows waving softly in evening breeze
    for (let y = 84; y <= 150; y++) {
      const depth = (y - 84) / 66;
      const freq = 0.075 + (1 - depth) * 0.16;
      for (let x = 13; x <= 150; x++) {
        if (!inside(x, y)) continue;
        const hMid = 84 + Math.sin(x * 0.04 + 1.2) * 5;
        if (y < hMid) continue;
        const wave = Math.sin(x * 0.09 + y * 0.06 - ph) * 2.2;
        const row = (x - 82 + wave) * (0.28 / (0.18 + depth * 0.82));
        const stripe = Math.sin(row * 0.55) * 0.5 + 0.5;
        const breeze = Math.sin(x * 0.08 - ph * 2 + depth * 3) * 0.14;
        let col;
        if (stripe < 0.25) col = lerp(C.g0, C.g1, depth * 0.7);
        else {
          const sh = 0.35 + stripe * 0.52 + breeze + (1 - depth) * 0.12;
          col = sh > 0.82 ? lerp(C.l2, C.l3, (sh - 0.82) * 4) : lerp(C.l0, C.l2, sh * 1.15);
        }
        out[y * S + x] = col;
      }
    }
    for (const i of border) out[i] = C.K;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return lavender_hills_sunset_hi;
},
function(){
const ice_floe_drift_tile_hi = (() => {
  // 流氷ブロック（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#12243b"), s0: hx("#b5d9f2"), s1: hx("#e6f6ff"), s2: hx("#ffffff"),
    i0: hx("#2d78ad"), i1: hx("#6ec4ea"), i2: hx("#a6e4ff"),
    w0: hx("#144475"), w1: hx("#246ea3"), w2: hx("#56a6d9")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 4);
    buf.fill(0);
    // Cold arctic sea water lapping around floe bottom
    for (let y = 96; y <= 142; y++) for (let x = 14; x <= 150; x++) {
      const dx = (x - 82) / 68, dy = (y - 118) / 22;
      if (dx * dx + dy * dy <= 1) {
        const rip = Math.sin(x * 0.16 + y * 0.45 - ph * 2) * 0.5 + 0.5;
        set(buf, x, y, rip > 0.8 ? C.s1 : lerp(C.w0, C.w2, 0.5 + rip * 0.35 - dy * 0.3));
      }
    }
    // Translucent cyan ice slab wall beneath snowy cap
    for (let y = 74 + bob; y <= 118 + bob; y++) for (let x = 20; x <= 144; x++) {
      const dx = (x - 82) / 61, dy = (y - (74 + bob)) / 26;
      const wBot = 114 + bob + Math.sqrt(Math.max(0, 1 - dx * dx)) * 12;
      if (Math.abs(dx) <= 1 && y <= wBot) {
        const crack = Math.sin(x * 0.18 + y * 0.06) > 0.85 ? 0.25 : 0;
        set(buf, x, y, lerp(C.i0, C.i2, 0.72 - (y - (74 + bob)) / 50 + crack - dx * 0.25));
      }
    }
    // Rounded sculpted snow-white drifting floe top deck
    for (let y = 44 + bob; y <= 98 + bob; y++) for (let x = 20; x <= 144; x++) {
      const dx = (x - 82) / 61, dy = (y - (71 + bob)) / 26;
      const lumps = Math.sin(Math.atan2(dy, dx) * 5) * 0.06;
      if (dx * dx + dy * dy <= 1 + lumps) {
        set(buf, x, y, lerp(C.s0, C.s2, 0.82 - dy * 0.3 - dx * 0.15));
      }
    }
    // Small sparkling snow crystals floating along rim
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 9) % 48) / 48;
      if (u < 0.28) {
        const sx = 34 + k * 24, sy = 64 + bob + (k % 2) * 14;
        set(buf, sx, sy, C.s2); set(buf, sx - 1, sy, C.s2); set(buf, sx + 1, sy, C.s2);
        set(buf, sx, sy - 1, C.s2); set(buf, sx, sy + 1, C.s2);
      }
    }
    // Crisp white foam splash hugging waterline
    for (let x = 24; x <= 140; x++) {
      const dx = (x - 82) / 60;
      const fy = 114 + bob + Math.sqrt(Math.max(0, 1 - dx * dx)) * 12 + Math.sin(x * 0.3 + ph * 2) * 1.6;
      set(buf, x, fy, C.s2); set(buf, x, fy + 1, C.s1);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_floe_drift_tile_hi;
},
function(){
const plaid_wool_scarf_knot_hi = (() => {
  // タータンチェックのマフラー（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261214"), r0: hx("#781822"), r1: hx("#bd2d38"), r2: hx("#eb5b63"),
    g0: hx("#1c4a2d"), g1: hx("#2f7546"), y0: hx("#f0d46b"), w0: hx("#f2ebe0")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const tartan = (u, v, lit) => {
    const px = ((Math.round(u) % 24) + 24) % 24;
    const py = ((Math.round(v) % 24) + 24) % 24;
    let col = C.r1;
    if (px < 7 && py < 7) col = C.g0;
    else if (px < 7 || py < 7) col = C.g1;
    if (px === 13 || py === 13) col = C.y0;
    if (px === 19 || py === 19) col = C.w0;
    const weave = ((u + v) & 1) ? 0.05 : -0.05;
    return lerp(lit < 0 ? C.r0 : col, C.w0, Math.max(0, lit + weave) * 0.25);
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.fill(0);
    // Two fluttering scarf tails blowing softly in winter breeze
    for (let t = 0; t <= 62; t++) {
      const swayL = Math.sin(ph - t * 0.05) * (t * 0.14);
      const swayR = Math.sin(ph - 0.6 - t * 0.05) * (t * 0.14);
      for (let w = -13; w <= 13; w++) {
        set(buf, 62 + w + swayL, 74 + t, tartan(w + 13, t, -0.05));
        set(buf, 102 + w + swayR, 76 + t, tartan(w + 13, t + 6, 0.1));
      }
    }
    // Delicate swaying wool tassels on tail tips
    for (let k = -12; k <= 12; k += 3) {
      const sL = Math.sin(ph - 3.1) * 9, sR = Math.sin(ph - 3.7) * 9;
      for (let j = 0; j < 11; j++) {
        set(buf, 62 + k + sL + Math.sin(ph + k) * j * 0.14, 136 + j, k % 2 ? C.r1 : C.w0);
        set(buf, 102 + k + sR + Math.sin(ph + k + 1) * j * 0.14, 138 + j, k % 2 ? C.g1 : C.y0);
      }
    }
    // Plump cozy neck loop behind knot
    for (let y = 24; y <= 76; y++) for (let x = 32; x <= 132; x++) {
      const dx = (x - 82) / 50, dy = (y - 50) / 26;
      const e = dx * dx + dy * dy;
      if (e <= 1 && !(dx * dx * 1.9 + ((y - 44) / 14) ** 2 < 0.72)) {
        set(buf, x, y, tartan(x, y, 0.25 - dy * 0.35 - Math.abs(dx) * 0.25));
      }
    }
    // Central folded knot cinching the scarf
    for (let y = 52; y <= 84; y++) for (let x = 58; x <= 106; x++) {
      const dx = (x - 82) / 24, dy = (y - 68) / 16;
      if (dx * dx + dy * dy <= 1.04) set(buf, x, y, tartan(x + 4, y + 6, 0.35 - dy * 0.35));
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return plaid_wool_scarf_knot_hi;
},
function(){
const mint_mojito_tall_glass_hi = (() => {
  // ミント葉モヒート（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#132620"), g0: hx("#5c8c9c"), g1: hx("#c9eff2"), g2: hx("#f0fcff"), W: hx("#ffffff"),
    l0: hx("#78b88a"), l1: hx("#c4f0d4"), m0: hx("#18542e"), m1: hx("#389652"), m2: hx("#72d47e"),
    r0: hx("#2d7822"), r1: hx("#82cc38"), p0: hx("#d4f5a6"), st0: hx("#244234"), st1: hx("#4b7862")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const leaf = (b, cx, cy, rx, ry, ang) => {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let v = -ry; v <= ry; v++) for (let u = -rx; u <= rx; u++) {
      if ((u / rx) ** 2 + (v / ry) ** 2 <= 1) {
        set(b, cx + u * cs - v * sn, cy + u * sn + v * cs, Math.abs(v) < 0.9 ? C.m2 : lerp(C.m0, C.m1, 0.72 - v / (ry * 1.8)));
      }
    }
  };
  const base = new Uint32Array(S * S);
  // Thin dark green sipping straw angled right
  for (let i = 0; i < 60; i++) for (let w = -3; w <= 3; w++) set(base, 94 + i * 0.34 + w, 68 - i * 0.88, lerp(C.st0, C.st1, 0.7 - w / 6));
  // Lush mint sprig bursting out above rim
  leaf(base, 62, 34, 17, 8, -0.7);
  leaf(base, 78, 25, 16, 8, -0.2);
  leaf(base, 94, 34, 15, 7, 0.45);
  // Tall straight collins glass filled with lime-tinted sparkling soda
  for (let y = 40; y <= 142; y++) {
    const hw = 34 + (142 - y) * 0.06;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      if (y >= 131) set(base, x, y, lerp(C.g0, C.g2, 0.78 - Math.abs(u) * 0.45));
      else if (y >= 54) {
        let col = lerp(C.l0, C.l1, 0.65 - u * 0.32 + (142 - y) * 0.003);
        // Crushed sparkling ice crystal facets
        if (((Math.floor(x / 9) + Math.floor(y / 9)) % 3 === 0) && y < 120) col = lerp(col, C.W, 0.42);
        if (Math.abs(u) > 0.85) col = C.g2;
        set(base, x, y, col);
      } else set(base, x, y, lerp(C.g0, C.g2, 0.88 - Math.abs(u) * 0.4));
    }
  }
  // Vibrant lime wheels nestled inside soda
  const lime = (lx, ly, r) => {
    for (let y = ly - r; y <= ly + r; y++) for (let x = lx - r; x <= lx + r; x++) {
      const d = Math.hypot(x - lx, y - ly);
      if (d <= r) set(base, x, y, d > r - 3 ? C.r0 : d > r - 5 ? C.W : (Math.abs(Math.sin(Math.atan2(y - ly, x - lx) * 4)) < 0.14 ? C.W : C.p0));
    }
  };
  lime(68, 86, 14);
  lime(96, 114, 13);
  // Fresh mint leaves suspended among ice
  leaf(base, 94, 72, 11, 5, 0.5);
  leaf(base, 65, 116, 10, 5, -0.6);
  const bubbles = Array.from({ length: 20 }, (_, i) => [56 + (i * 19) % 52, (i * 13) % 48]);
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(base);
    for (const [bx, p0] of bubbles) {
      const u = ((f + p0) % 48) / 48;
      const sy = Math.round(128 - u * 72);
      const sx = Math.round(bx + Math.sin(u * Math.PI * 3 + p0) * 3);
      set(buf, sx, sy, C.W); set(buf, sx + 1, sy, C.g2); set(buf, sx, sy - 1, C.W);
    }
    for (let y = 46; y <= 130; y++) { set(buf, 54, y, C.W); set(buf, 55, y, C.g2); }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mint_mojito_tall_glass_hi;
}
]);
