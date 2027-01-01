window.pixelBatch("9431-hi",[
function(){
const ani_budgie_blue_hi = (() => {
  // 青いセキセイインコ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint32Array(N * N);
  const wingBuf = new Uint32Array(N * N);
  const headBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.7) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#101b33"), 0.35);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.44 + 0.54 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.4 + 0.58 * Math.max(0, -0.42 * nx - 0.5 * ny + 0.74 * nz);
        const c = colFn(x, y, lit, s, ex / r);
        if (c) px(buf, x, y, c);
      }
    }
  }

  const rSky = ramp(["#1e5294", "#327ecc", "#5aaef0", "#8fd2ff", "#cdeaff"]);
  const rCobalt = ramp(["#12265c", "#1e4296", "#3162c8", "#5b8ee8"]);
  const rWhite = ramp(["#9ba5bd", "#c6cee0", "#e6eaf2", "#f9fafd", "#ffffff"]);
  const rBlack = ramp(["#141826", "#222940", "#3a4462"]);
  const rBeak = ramp(["#6e4a20", "#b88a48", "#e6be74", "#ffeaac"]);
  const rBark = ramp(["#331d17", "#5c3526", "#885236", "#b5764e"]);
  const rLeaf = ramp(["#1c4f28", "#34843a", "#66be50", "#b0e67e"]);
  const rFeet = ramp(["#8a4e5c", "#c6828e", "#ebb0b8", "#ffd6dc"]);
  const edge = hex("#182038");
  const white = hex("#ffffff");

  // Long pointed cobalt-blue budgie tail extending down-right behind perch
  work.fill(0);
  cap(work, 88, 92, 118, 142, 9.2, 3.2, (x, y, l, s) => {
    const shaft = Math.abs((x - 88) - (y - 92) * 0.6) < 0.8;
    if (shaft && s > 0.2) return hex("#142854");
    return rCobalt(l + (s < 0.2 ? 0.1 : -0.08), bayer(x, y) * 0.5);
  });
  stamp(backBuf, work, edge, false, false);

  // Gnarled wooden perch branch with crisp bark striations + sprouting green leaf
  work.fill(0);
  cap(work, 36, 112, 128, 112, 5.2, 4.6, (x, y, l, s, ex) => {
    const waveY = Math.sin(x * 0.08) * 1.4;
    if (Math.abs((y - 112) - waveY) > 5.0) return 0;
    const bark = Math.sin(x * 0.35 + noise(x * 0.2, y * 0.4) * 3) * 0.14;
    return rBark(l + bark - (ex > 0.3 ? 0.18 : 0), bayer(x, y) * 0.6);
  });
  // Small vibrant green twig leaf on left end of perch
  ell(work, 46, 108, 7.5, 3.6, -0.35, (x, y, l, u, v) => {
    if (Math.abs(v) < 0.2) return rLeaf(0.35);
    return rLeaf(l + 0.08, bayer(x, y) * 0.4);
  });
  stamp(backBuf, work, hex("#291614"), true, true);

  // Plump sky-blue budgie torso with silky feather barbule texture
  work.fill(0);
  ell(work, 78, 82, 23, 30, -0.38, (x, y, l, u, v) => {
    const barb = (noise(x * 0.55 + y * 0.18, y * 0.35) - 0.5) * 0.18;
    const scallop = Math.sin(u * 9 + Math.floor(v * 7) * 0.7) * 0.05;
    return rSky(l + 0.06 + scallop, barb + bayer(x, y) * 0.6);
  });
  // Pale fluffy vent / lower belly transition
  ell(work, 74, 98, 16, 14, -0.25, (x, y, l) => rSky(l + 0.18, bayer(x, y) * 0.6));
  stamp(backBuf, work, edge, true, false);

  // Tiny pink zygodactyl gripping toes wrapped around perch branch
  work.fill(0);
  for (const fx of [69, 82]) {
    cap(work, fx, 106, fx - 1, 114, 2.3, 2.0, (x, y, l) => rFeet(l + 0.1));
    cap(work, fx + 3, 106, fx + 2, 114, 2.1, 1.8, (x, y, l) => rFeet(l + 0.04));
  }
  stamp(backBuf, work, hex("#592c38"), true, false);

  // Layered white-and-black scalloped wing (overlapping organic feather crescents!)
  work.fill(0);
  cap(work, 80, 66, 108, 118, 14.2, 6.4, (x, y, l, s, ex) => {
    if (s > 0.65) {
      // Crisp overlapping cobalt-black primary flight feathers
      const fIdx = Math.floor((ex + 1.2) * 3.0);
      const blade = (((ex + 1.2) * 3.0) - fIdx);
      const darkRim = blade < 0.22 || blade > 0.84 || s > 0.93;
      return darkRim ? rBlack(0.28 + l * 0.3) : rCobalt(l + 0.1, bayer(x, y) * 0.4);
    }
    // Overlapping rounded scalloped wing coverts (authentic budgie plumage!)
    const row = s * 6.8;
    const rowIdx = Math.floor(row);
    const localU = ((ex * 2.4 + (rowIdx & 1) * 0.5) % 1 + 1) % 1 - 0.5;
    const localV = row - rowIdx;
    const scallopR = Math.hypot(localU * 1.4, (localV - 0.25) * 1.15);
    if (s > 0.06 && scallopR > 0.66 && scallopR < 0.88) return rBlack(0.28 + l * 0.3);
    if (s > 0.06 && scallopR <= 0.66 && scallopR > 0.54) return rWhite(l + 0.2);
    return rWhite(l + 0.14, bayer(x, y) * 0.4);
  });
  stamp(wingBuf, work, edge, true, false);

  // Charming budgie head with white face mask, black crown barring, cobalt cheek patch & throat dots!
  work.fill(0);
  ell(work, 67, 46, 18.5, 19.5, -0.1, (x, y, l, u, v) => {
    // White facial mask on front/lower face
    const crownMask = v < -0.22 + u * 0.35 || u > 0.35;
    if (crownMask && y < 56) {
      // Fine zebra/wave barring across crown and nape!
      const wave = Math.sin(y * 1.15 + Math.sin(x * 0.25) * 1.2);
      if (wave > 0.28 && (y > 31 || x > 62)) return rBlack(0.25 + l * 0.35);
      return rWhite(l + 0.1, bayer(x, y) * 0.5);
    }
    return rWhite(l + 0.18, bayer(x, y) * 0.4);
  });
  // Signature cobalt-blue cheek patch & neat black throat necklace spots!
  ell(work, 68, 52, 4.6, 3.0, -0.22, (x, y, l) => rCobalt(l + 0.18));
  ell(work, 61, 58, 1.8, 1.8, 0, () => rBlack(0.2));
  ell(work, 66, 59, 1.8, 1.8, 0, () => rBlack(0.2));
  ell(work, 72, 58, 1.7, 1.7, 0, () => rBlack(0.2));

  // Sky-blue waxy cere & curved hooked horn beak!
  ell(work, 49, 46, 3.8, 2.8, -0.2, (x, y, l) => rSky(l + 0.12));
  for (let y = 47; y <= 57; y++) {
    const t = (y - 47) / 10;
    const xL = 44 + t * 2.8 + (t * t) * 1.6;
    const xR = 52 - t * 3.8;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      px(work, x, y, rBeak(0.45 + (xR - x) * 0.08 - t * 0.25));
    }
  }
  stamp(headBuf, work, edge, true, false);

  function composite(src, pivotX, pivotY, ang, ox, oy) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 12; y < N - 12; y++) {
      for (let x = 16; x < N - 16; x++) {
        const dx = x - pivotX - ox, dy = y - pivotY - oy;
        const sx = Math.round(pivotX + dx * ca + dy * sa);
        const sy = Math.round(pivotY - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = src[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);
    out.set(backBuf);

    // Subtle playful wing flutter
    const flutter = (f >= 12 && f <= 22) ? Math.sin(((f - 12) / 10) * Math.PI * 4) * 0.14 : Math.sin(ph * 2) * 0.025;
    composite(wingBuf, 82, 68, -flutter, 0, 0);

    // Charming curious head tilt
    const tilt = Math.sin(ph) * 0.12;
    const bobY = Math.round(Math.sin(ph * 2) * 0.8);
    composite(headBuf, 68, 56, tilt, 0, bobY);

    // Bright glossy eye with thin white iris ring & blink!
    const ex = 60 + Math.round(Math.sin(tilt) * 8);
    const ey = 44 + bobY - Math.round(Math.sin(tilt) * 8);
    const shut = f >= 32 && f <= 34;
    if (shut) {
      for (let k = -3; k <= 3; k++) px(out, ex + k, ey, edge);
    } else {
      ell(out, ex, ey, 4.2, 4.2, 0, (x, y) => {
        const d = Math.hypot(x - ex, y - ey);
        return d > 3.1 ? hex("#e8edf8") : hex("#121520");
      });
      px(out, ex - 1, ey - 2, white);
      px(out, ex - 1, ey - 1, white);
      px(out, ex + 1, ey + 1, hex("#b6dcff"));
    }

    // Little happy musical chirp sparkle when fluttering!
    if (f >= 14 && f <= 20) {
      const k = f - 14;
      px(out, 36 - k, 38 - Math.round(k * 0.7), hex("#8cd6ff"));
      px(out, 37 - k, 38 - Math.round(k * 0.7), white);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_budgie_blue_hi;
},
function(){
const ani_red_fox_cub_hi = (() => {
  // アカギツネ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const tailBuf = new Uint32Array(N * N);
  const headBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const furTex = (x, y) => (noise(x * 0.48 + y * 0.16, y * 0.62) - 0.5) * 0.24;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.72) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#1a0c18"), 0.35);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.44 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.4 + 0.58 * Math.max(0, -0.44 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function tri(buf, p0, p1, p2, colFn) {
    const minX = Math.floor(Math.min(p0[0], p1[0], p2[0]));
    const maxX = Math.ceil(Math.max(p0[0], p1[0], p2[0]));
    const minY = Math.floor(Math.min(p0[1], p1[1], p2[1]));
    const maxY = Math.ceil(Math.max(p0[1], p1[1], p2[1]));
    const d = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((p1[1] - p2[1]) * (x - p2[0]) + (p2[0] - p1[0]) * (y - p2[1])) / d;
        const b = ((p2[1] - p0[1]) * (x - p2[0]) + (p0[0] - p2[0]) * (y - p2[1])) / d;
        const c = 1 - a - b;
        if (a >= 0 && b >= 0 && c >= 0) {
          const col = colFn(x, y, a, b, c);
          if (col) px(buf, x, y, col);
        }
      }
    }
  }

  const rFox = ramp(["#5a1d14", "#983216", "#cf521a", "#ef7a28", "#ffaa48", "#ffd484"]);
  const rCream = ramp(["#9e8c8c", "#ccc0bc", "#ebe0d6", "#faf2ea", "#fffdf9"]);
  const rSock = ramp(["#15121d", "#262030", "#3d3348", "#5c4f68"]);
  const rAmber = ramp(["#3d1d0e", "#8f4e18", "#d68c28", "#ffd268"]);
  const edge = hex("#30161e");
  const white = hex("#fffdf9");

  // Huge lush fluffy red fox tail with crisp snowy-white tip!
  work.fill(0);
  for (let t = 0; t <= 1; t += 0.015) {
    const tx = 96 + Math.sin(t * 2.1) * 28 + t * 14;
    const ty = 114 - t * 50;
    const r = 8.5 + Math.sin(t * Math.PI) * 9.5;
    ell(work, tx, ty, r, r * 0.94, 0, (x, y, l) => {
      const f = furTex(x, y) + bayer(x, y) * 0.7;
      const tipBoundary = 0.66 + noise(x * 0.28, y * 0.28) * 0.14;
      if (t > tipBoundary) return rCream(l + 0.1, f * 0.8);
      return rFox(l + 0.04, f);
    });
  }
  stamp(tailBuf, work, edge, false, false);

  // Far dark stocking legs
  work.fill(0);
  cap(work, 58, 102, 54, 136, 7.2, 5.2, (x, y, l, s) => s < 0.35 ? rFox(l * 0.72, furTex(x, y) * 0.5) : rSock(l * 0.78));
  cap(work, 84, 114, 86, 136, 8.8, 5.4, (x, y, l, s) => s < 0.35 ? rFox(l * 0.72) : rSock(l * 0.76));
  stamp(bodyBuf, work, edge, false, false);

  // Torso with flame-orange back & snowy chest ruff
  work.fill(0);
  ell(work, 78, 106, 26, 21, -0.18, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.8;
    if (x < 68 && y > 84) return rCream(l + 0.14, f * 0.7);
    if (v > 0.6) return rCream(l + 0.04, f * 0.6);
    return rFox(l + 0.04, f);
  });
  ell(work, 61, 95, 13, 15, 0.2, (x, y, l) => rCream(l + 0.16, furTex(x, y) * 0.8));
  stamp(bodyBuf, work, edge, true, true);

  // Near front leg & hind haunch with iconic black stockings
  work.fill(0);
  cap(work, 68, 100, 66, 137, 8.0, 5.6, (x, y, l, s) => s < 0.38 ? rFox(l + 0.08, furTex(x, y) * 0.6) : rSock(l + 0.04));
  ell(work, 62, 138, 6.8, 4.2, 0, (x, y, l) => rSock(l + 0.1));
  ell(work, 94, 114, 14, 13, -0.1, (x, y, l) => rFox(l + 0.04, furTex(x, y) * 0.8));
  cap(work, 96, 118, 94, 137, 7.6, 5.4, (x, y, l, s) => s < 0.28 ? rFox(l) : rSock(l + 0.05));
  ell(work, 90, 138, 7.0, 4.2, 0, (x, y, l) => rSock(l + 0.1));
  stamp(bodyBuf, work, edge, true, true);

  // Alert fox head with pointed dark-backed ears, snowy cheek tufts & slender snout!
  work.fill(0);
  tri(work, [51, 23], [49, 54], [67, 45], (x, y, a, b, c) => {
    if (a > 0.62) return rSock(0.32 + b * 0.2);
    if (b > 0.2 && c > 0.2) return rCream(0.75 + a * 0.2, furTex(x, y) * 0.5);
    return rFox(0.48 + a * 0.3);
  });
  tri(work, [79, 20], [67, 45], [84, 52], (x, y, a, b, c) => {
    if (a > 0.58) return rSock(0.32 + c * 0.25);
    if (b > 0.24 && c > 0.2) return rCream(0.82 + a * 0.15, furTex(x, y) * 0.5);
    return rFox(0.5 + a * 0.32);
  });
  // Round-triangular fox skull + cheek ruff
  ell(work, 60, 62, 22, 19, -0.08, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.7;
    if (v > 0.22 || (u < -0.35 && v > -0.1)) return rCream(l + 0.14, f * 0.7);
    return rFox(l + 0.08, f);
  });
  // Slender tapered fox muzzle!
  cap(work, 48, 63, 29, 67, 9.5, 4.8, (x, y, l, s) => {
    if (y > 66 || (s > 0.4 && y > 62)) return rCream(l + 0.14, bayer(x, y) * 0.5);
    return rFox(l + 0.08, furTex(x, y) * 0.6);
  });
  // Crisp white cheek flare tufts
  tri(work, [46, 70], [64, 65], [72, 79], (x, y) => rCream(0.85, furTex(x, y) * 0.6));
  // Glossy black fox nose
  ell(work, 26, 65, 3.8, 3.2, 0, (x, y, l) => rSock(l + 0.1));
  px(work, 25, 64, white);
  stamp(headBuf, work, edge, true, false);

  function composite(src, ox, oy) {
    for (let y = 3; y < N - 3; y++) {
      const dy = y + oy;
      if (dy < 3 || dy >= N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = src[y * N + x];
        if (c && x + ox >= 3 && x + ox < N - 3) out[dy * N + x + ox] = c;
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Smooth undulating fluffy tail sway (S-wave!)
    const sway = Math.sin(ph) * 0.15;
    const pxP = 96, pyP = 114;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    for (let y = 40; y <= 140; y++) {
      for (let x = 86; x <= 156; x++) {
        const dx = x - pxP, dy = y - pyP;
        const sx = Math.round(pxP + dx * ca + dy * sa);
        const sy = Math.round(pyP - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = tailBuf[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    for (let i = 0; i < N * N; i++) if (bodyBuf[i]) out[i] = bodyBuf[i];

    // Alert head bob + subtle ear twitch
    const hy = Math.round(Math.sin(ph * 2) * 1.1);
    const twitch = (f >= 14 && f <= 16) ? -1 : 0;
    composite(headBuf, 0, hy + twitch);

    // Gleaming golden-amber fox eye & blink
    const ex = 49, ey = 58 + hy + twitch;
    if (f >= 28 && f <= 30) {
      for (let k = -4; k <= 4; k++) px(out, ex + k, ey, edge);
    } else {
      ell(out, ex, ey, 4.4, 4.6, -0.1, (x, y) => {
        const u = (x - ex) / 4.4, v = (y - ey) / 4.6;
        if (u * u + v * v > 0.72) return hex("#1c1018");
        if (Math.abs(u) < 0.28) return hex("#140d16");
        return rAmber(0.35 + v * 0.55);
      });
      px(out, ex - 1, ey - 2, white); px(out, ex, ey - 2, white);
      px(out, ex - 1, ey - 1, white);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_fox_cub_hi;
},
function(){
const ani_asian_black_bear_hi = (() => {
  // ツキノワグマ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const armWave = new Uint32Array(N * N);
  const headBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const furTex = (x, y) => (noise(x * 0.46, y * 0.56) - 0.5) * 0.2;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.7) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#0f0f1a");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.4 + 0.58 * Math.max(0, -0.45 * nx - 0.54 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.38 + 0.6 * Math.max(0, -0.45 * nx - 0.54 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }

  // Glossy obsidian-charcoal fur shifted toward cool slate-indigo!
  const rBlack = ramp(["#11121c", "#1d1f30", "#2f334a", "#484f6e", "#6e779c"]);
  const rMoon = ramp(["#9da4bd", "#cfd4e3", "#edf0f7", "#ffffff"]);
  const rMuzzle = ramp(["#634c42", "#947564", "#c4a38c", "#e8ccb4"]);
  const rPad = ramp(["#473842", "#6e5a64", "#9c848c"]);
  const edge = hex("#0f0f1a");
  const white = hex("#ffffff");

  // Solid broad shaggy seated bear torso + seamlessly blended resting right arm!
  work.fill(0);
  ell(work, 84, 102, 34, 36, 0, (x, y, l) => {
    const f = furTex(x, y) * 1.15 + bayer(x, y) * 0.7;
    // Iconic curved snowy-white crescent-moon V-collar (tsukinowa!) with visible upward horns
    const dxU = x - 84, dyU = y - 82;
    const outerCres = (dxU * dxU) / 280 + (dyU * dyU) / 200 < 1.0;
    const innerCut = (dxU * dxU) / 185 + ((y - 77) * (y - 77)) / 145 < 1.0;
    if (outerCres && !innerCut && y > 77) {
      return rMoon(l + 0.16, f * 0.45);
    }
    return rBlack(l + 0.04, f);
  });
  // Blend resting right bear arm seamlessly onto shoulder without detached outline seam!
  cap(work, 106, 82, 114, 116, 12.2, 9.6, (x, y, l) => rBlack(l + 0.06, furTex(x, y) * 1.0));
  ell(work, 114, 119, 9.2, 6.2, 0.25, (x, y, l) => rPad(l * 0.7));
  // Subtle rounded fur shoulder overlap
  ell(work, 101, 83, 13, 11, 0.3, (x, y, l) => rBlack(l + 0.08, furTex(x, y)));
  stamp(bodyBuf, work, edge, true, true);

  // Heavy seated bear hind legs with soft taupe paw pads facing forward
  for (const [lx, sgn] of [[58, -1], [108, 1]]) {
    work.fill(0);
    ell(work, lx, 128, 14.5, 11.8, sgn * 0.22, (x, y, l) => rBlack(l + 0.05, furTex(x, y) * 0.8));
    ell(work, lx + sgn * 2, 133, 6.8, 4.8, sgn * 0.18, (x, y, l) => rPad(l + 0.08));
    for (let t = -1; t <= 1; t++) px(work, lx + sgn * 2 + t * 3, 127, rPad(0.76));
    stamp(bodyBuf, work, edge, true, true);
  }

  // Waving left forepaw raised friendly!
  work.fill(0);
  cap(work, 60, 86, 44, 62, 11.2, 9.4, (x, y, l) => rBlack(l + 0.12, furTex(x, y) * 0.9));
  ell(work, 42, 59, 6.6, 5.4, -0.35, (x, y, l) => rPad(l + 0.1));
  px(work, 36, 54, rPad(0.76)); px(work, 41, 52, rPad(0.8)); px(work, 46, 54, rPad(0.76));
  stamp(armWave, work, edge, true, false);

  // Lush broad bear head with rounded glossy ears & warm taupe snout
  work.fill(0);
  ell(work, 59, 32, 10.5, 10.5, 0, (x, y, l, u, v) => {
    const inner = Math.hypot(u, v) < 0.56;
    return inner ? rBlack(l * 0.55) : rBlack(l + 0.12, furTex(x, y) * 0.6);
  });
  ell(work, 107, 32, 10.5, 10.5, 0, (x, y, l, u, v) => {
    const inner = Math.hypot(u, v) < 0.56;
    return inner ? rBlack(l * 0.52) : rBlack(l + 0.04, furTex(x, y) * 0.6);
  });
  ell(work, 83, 52, 27, 23, 0, (x, y, l) => rBlack(l + 0.08, furTex(x, y) * 0.8 + bayer(x, y) * 0.6));
  // Soft rounded taupe muzzle & damp obsidian nose
  ell(work, 83, 60, 12.2, 9.4, 0, (x, y, l) => rMuzzle(l + 0.06, bayer(x, y) * 0.6));
  ell(work, 83, 56, 5.2, 3.6, 0, (x, y, l) => rBlack(l * 0.7 + (y < 55 ? 0.35 : 0)));
  px(work, 81, 55, white); px(work, 82, 55, hex("#98a2c4"));
  // Gentle curved bear smile
  px(work, 83, 60, edge);
  for (let k = -4; k <= 4; k++) px(work, 83 + k, 63 + (Math.abs(k) > 2 ? 0 : 1), edge);
  stamp(headBuf, work, edge, true, false);

  function compositeRot(src, pxP, pyP, ang, ox, oy) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 16; y < N - 16; y++) {
      for (let x = 16; x < N - 16; x++) {
        const dx = x - pxP - ox, dy = y - pyP - oy;
        const sx = Math.round(pxP + dx * ca + dy * sa);
        const sy = Math.round(pyP - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = src[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);
    out.set(bodyBuf);

    // Friendly slow paw wave!
    const wave = Math.sin(ph * 2) * 0.2;
    compositeRot(armWave, 60, 88, wave, 0, 0);

    // Soft swaying bear head
    const sway = Math.sin(ph) * 0.06;
    const hy = Math.round(Math.sin(ph * 2) * 0.8);
    compositeRot(headBuf, 83, 72, sway, 0, hy);

    // Warm glossy eyes + gentle blink
    const shut = f >= 24 && f <= 26;
    for (const ex0 of [71, 95]) {
      const ex = ex0 + Math.round(sway * 18);
      const ey = 49 + hy;
      if (shut) {
        for (let k = -3; k <= 3; k++) px(out, ex + k, ey, hex("#4a506e"));
      } else {
        ell(out, ex, ey, 3.6, 3.9, 0, () => hex("#0e0e18"));
        px(out, ex - 1, ey - 1, white);
        px(out, ex, ey - 1, hex("#dce2f5"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_asian_black_bear_hi;
},
function(){
const ani_red_king_crab_hi = (() => {
  // タラバガニ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const clawL = new Uint32Array(N * N);
  const clawR = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.72) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#290c14");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.4 + 0.58 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.36 + 0.62 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s, ey / r);
        if (c) px(buf, x, y, c);
      }
    }
  }

  const rShell = ramp(["#470d16", "#7e181a", "#b82e1c", "#e05626", "#f78642", "#ffc484"]);
  const rUnder = ramp(["#8a3a26", "#c46e48", "#e8a878", "#fce0b8"]);
  const rTooth = ramp(["#c8a88c", "#f0e2c8", "#ffffff"]);
  const edge = hex("#300c14");
  const white = hex("#fff8eb");

  // Six mighty jointed spiky walking legs (3 pairs radiating left & right!)
  function drawLeg(buf, joints, rads) {
    work.fill(0);
    for (let j = 0; j < joints.length - 1; j++) {
      const a = joints[j], b = joints[j + 1];
      cap(work, a[0], a[1], b[0], b[1], rads[j], rads[j + 1], (x, y, l, s, ey) => {
        const crag = (noise(x * 0.4, y * 0.4) - 0.5) * 0.16;
        if (ey > 0.45 && j < 2) return rUnder(l + crag, bayer(x, y) * 0.5);
        return rShell(l + crag, bayer(x, y) * 0.5);
      });
      // Calcified spiky joint knobs
      ell(work, b[0], b[1], rads[j + 1] + 0.6, rads[j + 1] + 0.6, 0, (x, y, l) => rShell(l + 0.16));
    }
    stamp(buf, work, edge, true, false);
  }
  const cx = 82, cy = 88;
  // Back-to-front legs (left & right mirrored cleanly)
  for (const s of [-1, 1]) {
    // Upper back leg
    drawLeg(bodyBuf, [[cx + s * 22, cy + 4], [cx + s * 46, cy - 10], [cx + s * 58, cy + 16], [cx + s * 62, cy + 36]], [5.5, 4.6, 3.6, 1.8]);
    // Mid grand leg
    drawLeg(bodyBuf, [[cx + s * 24, cy + 14], [cx + s * 52, cy + 8], [cx + s * 64, cy + 34], [cx + s * 60, cy + 50]], [6.0, 5.0, 3.8, 2.0]);
    // Front lower leg
    drawLeg(bodyBuf, [[cx + s * 19, cy + 22], [cx + s * 42, cy + 28], [cx + s * 49, cy + 48], [cx + s * 41, cy + 56]], [5.8, 4.8, 3.6, 1.8]);
  }

  // Craggy pentagonal heart-shaped armored red king crab carapace with tubercles/spines!
  work.fill(0);
  ell(work, cx, cy + 4, 28, 24, 0, (x, y, l, u, v) => {
    const n = noise(x * 0.25, y * 0.25);
    // Heart-like dorsal groove regions
    const groove = Math.abs(Math.abs(u) - 0.34) < 0.09 && v > -0.45 && v < 0.65;
    let lit = l + (n - 0.5) * 0.22 - (groove ? 0.24 : 0);
    // Raised spiky calcified tubercles
    const sp = noise(x * 0.52 + 3, y * 0.52 - 5);
    if (sp > 0.78 && Math.hypot(u, v) < 0.85) lit += 0.28;
    return rShell(lit, bayer(x, y) * 0.6);
  });
  // Perimeter carapace spikes
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const ang = -Math.PI * 0.5 + i * 0.42;
    const sx = cx + Math.cos(ang) * 28, sy = cy + 4 + Math.sin(ang) * 23;
    cap(work, sx, sy, sx + Math.cos(ang) * 4.5, sy + Math.sin(ang) * 4.5, 2.2, 0.8, (x, y, l) => rShell(l + 0.14));
  }
  // Stalked glossy bead eyes peeking forward
  for (const s of [-1, 1]) {
    cap(work, cx + s * 8, cy - 16, cx + s * 10, cy - 22, 2.2, 2.2, (x, y, l) => rShell(l));
    ell(work, cx + s * 10, cy - 23, 2.6, 2.6, 0, () => hex("#140d14"));
    px(work, cx + s * 10 - 1, cy - 24, white);
  }
  stamp(bodyBuf, work, edge, true, true);

  // Massive asymmetrical armored pincers (animated separately so they snip & raise!)
  function buildClaw(buf, s, scale) {
    work.fill(0);
    const sx = cx + s * 18, sy = cy - 6;
    const elbowX = cx + s * 40, elbowY = cy - 26;
    const wristX = cx + s * 28, wristY = cy - 46;
    cap(work, sx, sy, elbowX, elbowY, 5.8 * scale, 6.2 * scale, (x, y, l) => rShell(l + (noise(x * 0.35, y * 0.35) - 0.5) * 0.18));
    cap(work, elbowX, elbowY, wristX, wristY, 6.2 * scale, 7.6 * scale, (x, y, l) => rShell(l + 0.06));
    // Curved hooked armored pincers with serrated teeth & bright ridge glint!
    ell(work, wristX - s * 4, wristY - 5, 11.5 * scale, 9.0 * scale, s * 0.55, (x, y, l) => rShell(l + 0.1, bayer(x, y) * 0.5));
    cap(work, wristX - s * 8, wristY - 12, wristX - s * 22, wristY - 8, 4.4 * scale, 1.4, (x, y, l, st) => st > 0.7 ? rTooth(l) : rShell(l + 0.14));
    cap(work, wristX - s * 10, wristY - 1, wristX - s * 21, wristY - 5, 3.8 * scale, 1.3, (x, y, l, st) => st > 0.72 ? rTooth(l) : rShell(l + 0.04));
    stamp(buf, work, edge, true, false);
  }
  buildClaw(clawL, -1, 1.0);
  buildClaw(clawR, 1, 1.12); // king crabs naturally have a larger right crusher claw!

  function compositeRot(src, pxP, pyP, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 8; y < 105; y++) {
      for (let x = 8; x < N - 8; x++) {
        const dx = x - pxP, dy = y - pyP;
        const sx = Math.round(pxP + dx * ca + dy * sa);
        const sy = Math.round(pyP - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = src[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Subtle proud breathing bounce on legs/body
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    for (let y = 16; y < N - 8; y++) {
      const dy = y + bob;
      if (dy < 4 || dy >= N - 4) continue;
      for (let x = 8; x < N - 8; x++) {
        const c = bodyBuf[y * N + x];
        if (c) out[dy * N + x] = c;
      }
    }

    // Mighty pincers raising & snipping rhythmically!
    const snip = Math.sin(ph * 4) * 0.14;
    compositeRot(clawL, cx - 18, cy - 6 + bob, -snip);
    compositeRot(clawR, cx + 18, cy - 6 + bob, snip + Math.sin(ph * 2) * 0.06);

    // Gleaming specular water highlight dot sweeping carapace
    if (f % 24 < 10) {
      const gx = 72 + (f % 24) * 2;
      px(out, gx, 80 + bob, white);
      px(out, gx + 1, 80 + bob, hex("#ffd6a8"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_king_crab_hi;
},
function(){
const ani_turban_shell_hi = (() => {
  // サザエの貝　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const shellBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.7) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#18211b");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.38 + 0.6 * Math.max(0, -0.45 * nx - 0.54 * ny + 0.7 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.38 + 0.6 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }

  // Mottled rocky olive-moss / sienna-brown / calcified cream turban shell palettes!
  const rMoss = ramp(["#1c2e24", "#324f38", "#55784c", "#86a268", "#bec992"]);
  const rBrown = ramp(["#33211a", "#5e3d28", "#8c613c", "#be9262", "#e4c89c"]);
  const rLid = ramp(["#6e5f52", "#a89882", "#d8ccba", "#f0e7da", "#fffaf0"]);
  const edge = hex("#1d231c");
  const white = hex("#f6fcff");

  function shellColor(x, y, l, u, v) {
    const stria = Math.sin((u * 14 + v * 6) + noise(x * 0.25, y * 0.25) * 2.2) * 0.14;
    const mottle = noise(x * 0.12 + 2.1, y * 0.14 - 1.3);
    const band = Math.sin((y - 70) * 0.18 + mottle * 2.6);
    const lit = l + stria + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14;
    if (band > 0.22 || mottle > 0.58) return rBrown(lit, bayer(x, y) * 0.7);
    return rMoss(lit, bayer(x, y) * 0.7);
  }

  // Iconic knobby horned tubular spines jutting from whorls!
  function drawSpine(buf, x0, y0, x1, y1, r0, r1) {
    work.fill(0);
    cap(work, x0, y0, x1, y1, r0, r1, (x, y, l, s) => {
      if (s > 0.78) return rLid(l + 0.1);
      return shellColor(x, y, l + 0.08, s, 0.2);
    });
    stamp(buf, work, edge, true, false);
  }

  // Back spire spines
  drawSpine(shellBuf, 76, 36, 72, 20, 6.2, 3.2);
  drawSpine(shellBuf, 58, 56, 42, 46, 7.2, 3.4);
  drawSpine(shellBuf, 102, 56, 118, 44, 6.8, 3.4);

  // Tiered spiraled turban shell whorls with deep curved suture shadow grooves!
  work.fill(0);
  ell(work, 82, 42, 19, 14, -0.1, (x, y, l, u, v) => shellColor(x, y, l - (v > 0.55 ? 0.25 : 0), u, v));
  stamp(shellBuf, work, edge, true, false);

  work.fill(0);
  ell(work, 80, 64, 34, 21, -0.08, (x, y, l, u, v) => shellColor(x, y, l - (v > 0.58 ? 0.28 : 0) + (v < -0.5 ? 0.14 : 0), u, v));
  stamp(shellBuf, work, edge, true, false);

  work.fill(0);
  ell(work, 78, 94, 44, 31, -0.14, (x, y, l, u, v) => shellColor(x, y, l - (v > 0.58 ? 0.26 : 0) + (v < -0.52 ? 0.16 : 0), u, v));
  stamp(shellBuf, work, edge, true, true);

  // Prominent protruding sazae horn knobs framing silhouette
  drawSpine(shellBuf, 44, 88, 28, 86, 8.2, 4.0);
  drawSpine(shellBuf, 64, 82, 58, 66, 7.4, 3.8);
  drawSpine(shellBuf, 108, 82, 126, 74, 7.8, 3.8);
  drawSpine(shellBuf, 48, 112, 36, 122, 6.8, 3.6);

  // Deep aperture & smooth concentric pearly-ivory spiral operculum lid (futa!)
  work.fill(0);
  ell(work, 94, 112, 28, 26, 0.25, (x, y, l, u, v) => {
    const d = Math.hypot(u, v);
    if (d > 0.88) return rLid(l - 0.35);
    return hex("#241b1a");
  });
  // Round convex calcified lid sitting neatly inside aperture with crisp coiled spiral relief!
  ell(work, 95, 113, 24, 22, 0.2, (x, y, l, u, v) => {
    const rad = Math.hypot(u, v);
    const ang = Math.atan2(v, u);
    const coil = Math.sin(rad * 18 - ang * 1.0);
    const ridge = (rad < 0.78 && rad > 0.12) ? (coil > 0.55 ? -0.22 : coil < -0.55 ? 0.14 : 0) : 0;
    return rLid(l + 0.08 + ridge - (rad > 0.82 ? 0.26 : 0), bayer(x, y) * 0.5);
  });
  stamp(shellBuf, work, edge, true, true);

  // Rising tiny seawater bubbles
  const bubbles = [
    [32, 0, 2.2], [128, 16, 1.8], [46, 30, 1.5], [122, 40, 2.0]
  ];

  function drawSparkle(x, y, sz) {
    if (sz <= 0) return;
    const xi = Math.round(x), yi = Math.round(y);
    px(out, xi, yi, white);
    for (let k = 1; k <= sz; k++) {
      const c = k === sz ? hex("#a8e8ff") : white;
      px(out, xi - k, yi, c); px(out, xi + k, yi, c);
      px(out, xi, yi - k, c); px(out, xi, yi + k, c);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Subtle gentle rocking wobble as seawater eddies pass
    const rock = Math.sin(ph) * 0.05;
    const pxP = 80, pyP = 92;
    const ca = Math.cos(rock), sa = Math.sin(rock);
    for (let y = 14; y < N - 12; y++) {
      for (let x = 14; x < N - 12; x++) {
        const dx = x - pxP, dy = y - pyP;
        const sx = Math.round(pxP + dx * ca + dy * sa);
        const sy = Math.round(pyP - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = shellBuf[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Floating seawater bubbles
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const prog = ((f + b[1]) % P) / P;
      const bx = Math.round(b[0] + Math.sin(prog * 10 + i) * 3);
      const by = Math.round(126 - prog * 92);
      const r = b[2];
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= r && d >= r - 1.1) px(out, bx + ox, by + oy, ox <= 0 && oy <= 0 ? white : hex("#70c4eb"));
        }
      }
    }

    // Seawater sparkles gleaming near shell lid & wet apex
    const sp = [[4, 110, 96], [22, 62, 54], [36, 98, 130]];
    for (const [at, sx, sy] of sp) {
      const t = (f - at + P) % P;
      if (t < 10) drawSparkle(sx, sy, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][t]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_turban_shell_hi;
},
function(){
const ani_yellowtail_fish_hi = (() => {
  // 泳ぐブリ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fishBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.65) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#10213b");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function poly(buf, pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [x0, y0] = pts[j], [x1, y1] = pts[i];
        if ((y0 <= y + 0.5 && y1 > y + 0.5) || (y1 <= y + 0.5 && y0 > y + 0.5)) {
          xs.push(x0 + ((y + 0.5 - y0) * (x1 - x0)) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) {
          const c = fn(x, y);
          if (c) px(buf, x, y, c);
        }
      }
    }
  }

  const rBack = ramp(["#11274c", "#1d457c", "#326ea8", "#5ea0d4", "#98cff0"]);
  const rBelly = ramp(["#6c86a6", "#9fb8d1", "#cfdfeb", "#edf5fa", "#ffffff"]);
  const rGold = ramp(["#8f6416", "#cf9e24", "#f0c83e", "#ffea82"]);
  const rFin = ramp(["#22456e", "#3d6e96", "#6c9fc2", "#add0e6"]);
  const edge = hex("#13223b");
  const white = hex("#ffffff");

  // Dorsal fin, anal fin, pelvic fin, deeply forked caudal tail fin (with delicate ray lines!)
  work.fill(0);
  // First + second dorsal fins
  poly(work, [[46, 66], [62, 50], [74, 58]], (x, y) => {
    const ray = ((x - 46) % 3 === 0) ? -0.14 : 0.06;
    return rFin(0.55 + ray + (66 - y) * 0.02);
  });
  poly(work, [[72, 60], [108, 60], [116, 69], [74, 70]], (x, y) => {
    const ray = (x % 3 === 0) ? -0.14 : 0.06;
    return rFin(0.5 + ray + (70 - y) * 0.025);
  });
  // Ventral/anal fins
  poly(work, [[52, 99], [66, 114], [74, 102]], (x, y) => rGold(0.45 + (114 - y) * 0.02));
  poly(work, [[84, 98], [106, 110], [112, 97]], (x, y) => rGold(0.42 + (110 - y) * 0.02));
  // Forked tail fin (amber-blue yellowtail tail!)
  poly(work, [[118, 76], [146, 51], [139, 79], [147, 112], [118, 88]], (x, y) => {
    const ray = Math.sin((y - 80) * 0.9) * 0.12;
    const dist = (x - 118) / 28;
    return dist > 0.68 ? rFin(0.28 + ray) : mix(rGold(0.58 + ray), rFin(0.5), dist * 0.6);
  });
  stamp(fishBuf, work, edge, false, false);

  // Sleek fusiform swimming yellowtail torso (nose at x=20 .. tail peduncle at x=122)
  work.fill(0);
  const cx = 71, cy = 83;
  for (let x = 18; x <= 122; x++) {
    const u = (x - cx) / 52; // -1 nose .. +1 tail base
    if (Math.abs(u) > 1) continue;
    // Sleek amberjack profile: fuller near shoulder, smoothly tapered to peduncle
    const taper = u < 0
      ? Math.pow(Math.max(0, 1 - Math.pow(-u, 1.8)), 0.58)
      : Math.pow(Math.max(0, 1 - Math.pow(u, 1.35)), 0.68) * (1 - u * 0.25) + 0.12 * Math.pow(u, 2);
    const halfH = 22.5 * taper;
    const yMid = cy + Math.sin(u * 1.4) * 2.5;
    for (let y = Math.floor(yMid - halfH - 1); y <= Math.ceil(yMid + halfH + 1); y++) {
      const v = (y - yMid) / (halfH || 1);
      if (Math.abs(v) > 1) continue;
      const nz = Math.sqrt(Math.max(0, 1 - v * v));
      const lit = 0.34 + 0.64 * Math.max(0, -0.45 * v + 0.72 * nz);
      // Shimmering tiny diamond fish scales!
      const sx = Math.floor((x + (Math.floor(y / 3) & 1) * 2) / 4);
      const sy = Math.floor(y / 3);
      const scaleHi = ((x % 4 === 0 && y % 3 === 0) ? 0.14 : ((hash(sx, sy) > 0.85) ? 0.08 : 0));

      // Iconic bold bright golden-yellow lateral band running nose to tail!
      const bandCenter = 0.06 - u * 0.08;
      const bandDist = Math.abs(v - bandCenter);
      let col;
      if (bandDist < 0.22 && u > -0.92) {
        col = rGold(lit + 0.1 + scaleHi * 0.5, bayer(x, y) * 0.5);
      } else if (v < bandCenter) {
        col = rBack(lit + 0.04 + scaleHi, bayer(x, y) * 0.6);
      } else {
        col = rBelly(lit + 0.08 + scaleHi * 0.4, bayer(x, y) * 0.6);
      }
      // Curved gill operculum line & pectoral shadow
      if (x > 40 && x < 46 && Math.abs(x - (43 + Math.sin(v * 2.2) * 2.8)) < 0.9 && v > -0.4 && v < 0.75) {
        col = mix(col, edge, 0.55);
      }
      // Mouth seam
      if (x < 28 && Math.abs(y - (yMid + 3 + (x - 18) * 0.2)) < 0.8) col = edge;
      px(work, x, y, col);
    }
  }
  // Pointed pectoral side fin tucked on cheek-flank
  poly(work, [[46, 86], [62, 92], [58, 99], [46, 93]], (x, y) => mix(rFin(0.58 + (x - 46) * 0.01), rGold(0.5), 0.35));
  // Bright gleaming round eye
  for (let oy = -4; oy <= 4; oy++) {
    for (let ox = -4; ox <= 4; ox++) {
      const d = Math.hypot(ox, oy);
      if (d > 4.1) continue;
      if (d > 2.8) px(work, 33 + ox, 77 + oy, rGold(0.75));
      else px(work, 33 + ox, 77 + oy, hex("#111520"));
    }
  }
  px(work, 32, 75, white); px(work, 33, 75, white);
  stamp(fishBuf, work, edge, true, true);

  // Trailing blue-white swimming bubbles
  const bubbles = [
    [138, 70, 0, 2.2], [142, 90, 14, 1.7], [134, 82, 26, 2.5],
    [146, 62, 34, 1.4], [126, 98, 42, 1.9], [140, 76, 8, 1.5]
  ];

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Fluid S-wave swimming motion rippling smoothly from nose to forked tail!
    for (let x = 14; x < N - 8; x++) {
      const u = Math.max(0, (x - 24) / 120);
      const waveY = Math.round(Math.sin(ph * 4 - u * 4.5) * (1.2 + u * u * 7.8));
      for (let y = 32; y < 132; y++) {
        const c = fishBuf[y * N + x];
        if (!c) continue;
        const dy = y + waveY;
        if (dy > 4 && dy < N - 4) out[dy * N + x] = c;
      }
    }

    // Crisp trailing water bubbles drifting gently behind swimming tail
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const t = ((f + b[2]) % 24) / 24;
      const bx = Math.round(b[0] + t * 10);
      const by = Math.round(b[1] - t * 18 + Math.sin(t * 8 + i) * 2);
      const r = b[3];
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= r && d >= r - 1.1 && bx + ox < N - 4 && by + oy > 6) {
            out[(by + oy) * N + (bx + ox)] = ox <= 0 && oy <= 0 ? white : hex("#6ec2f0");
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_yellowtail_fish_hi;
},
function(){
const ani_pufferfish_cute_hi = (() => {
  // ふぐの丸姿　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.68) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#26191a");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }

  const rBack = ramp(["#3d281a", "#6b4728", "#9e6e3e", "#ca9c64", "#ebd09c"]);
  const rBelly = ramp(["#9c9484", "#ccc4ae", "#e8e1cc", "#faf4e6", "#ffffff"]);
  const rSpot = ramp(["#261812", "#472e1d", "#6c482d"]);
  const rFin = ramp(["#947852", "#c8a976", "#edd4a4", "#fff0c8"]);
  const rLip = ramp(["#9c4a58", "#d67b8a", "#f7b2be"]);
  const edge = hex("#30201b");
  const white = hex("#ffffff");
  const cx = 75, cy = 84;

  // Tiny perimeter puff spines around plump body
  work.fill(0);
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    if (Math.abs(ang - Math.PI) < 0.35 || Math.abs(ang) < 0.32 || Math.abs(ang - Math.PI * 2) < 0.32) continue;
    const bx = cx + Math.cos(ang) * 41, by = cy + Math.sin(ang) * 38;
    const tx = cx + Math.cos(ang) * 47, ty = cy + Math.sin(ang) * 43;
    for (let k = 0; k <= 6; k++) {
      const f = k / 6;
      ell(work, bx + (tx - bx) * f, by + (ty - by) * f, 2.2 * (1 - f * 0.65), 2.2 * (1 - f * 0.65), 0, () => rBelly(0.7 + f * 0.25));
    }
  }
  // Small rounded dorsal fin
  ell(work, cx + 22, cy - 36, 9, 12, 0.35, (x, y, l, u) => rFin(l + (Math.sin(u * 12) > 0.3 ? 0.12 : -0.1)));
  stamp(bodyBuf, work, edge, false, false);

  // Huge round puffed pufferfish body (organic spotted olive-tan back, creamy spiked belly!)
  const spots = [
    [-0.25, -0.55, 0.18], [0.16, -0.62, 0.15], [0.48, -0.32, 0.19],
    [-0.56, -0.38, 0.14], [0.06, -0.28, 0.16], [0.72, -0.1, 0.13],
    [-0.1, -0.82, 0.12], [0.36, -0.66, 0.13]
  ];
  work.fill(0);
  ell(work, cx, cy, 42, 39, 0, (x, y, l, u, v) => {
    const waveLine = -0.02 + Math.sin(u * 3.8) * 0.08 + noise(x * 0.16, y * 0.16) * 0.07;
    if (v > waveLine) {
      const sp = (Math.floor(x) % 9 === 0 && Math.floor(y) % 9 === 0 && hash(x, y) > 0.45);
      return sp ? rBack(0.65) : rBelly(l + 0.12, bayer(x, y) * 0.6);
    }
    for (let i = 0; i < spots.length; i++) {
      const [sx, sy, sr] = spots[i];
      if (Math.hypot((u - sx) * 0.95, (v - sy) * 1.15) < sr) return rSpot(l * 0.85, bayer(x, y) * 0.4);
    }
    return rBack(l + 0.08, bayer(x, y) * 0.6);
  });
  // Adorable puckered pink kissing lips protruding left!
  ell(work, cx - 41, cy + 4, 6.2, 5.2, 0, (x, y, l) => rLip(l + 0.1));
  px(work, cx - 45, cy + 4, hex("#591c2a"));
  px(work, cx - 44, cy + 4, hex("#591c2a"));
  // Huge charming glossy pufferfish eye!
  ell(work, cx - 22, cy - 8, 9.6, 10.2, 0, (x, y) => {
    const u = (x - (cx - 22)) / 9.6, v = (y - (cy - 8)) / 10.2;
    const d = u * u + v * v;
    if (d > 0.78) return rBelly(0.75);
    if (d > 0.55) return hex("#1f3b54");
    return hex("#11131e");
  });
  px(work, cx - 25, cy - 11, white); px(work, cx - 24, cy - 11, white);
  px(work, cx - 25, cy - 10, white); px(work, cx - 24, cy - 10, white);
  px(work, cx - 19, cy - 5, hex("#bae2ff"));
  // Second peeking far eye
  ell(work, cx - 35, cy - 9, 4.0, 7.6, 0, (x, y) => {
    const d = Math.hypot((x - (cx - 35)) / 4.0, (y - (cy - 9)) / 7.6);
    return d > 0.75 ? rBelly(0.72) : hex("#141926");
  });
  px(work, cx - 36, cy - 11, white);
  stamp(bodyBuf, work, edge, true, true);

  function drawFin(fx, fy, rx, ry, ang, colBase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let oy = -18; oy <= 18; oy++) {
      for (let ox = -18; ox <= 18; ox++) {
        const u = (ox * ca + oy * sa) / rx;
        const v = (-ox * sa + oy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const xi = Math.round(fx + ox), yi = Math.round(fy + oy);
        if (xi < 4 || xi >= N - 4 || yi < 4 || yi >= N - 4) continue;
        if (d > 0.86) out[yi * N + xi] = edge;
        else {
          const ray = Math.sin(Math.atan2(v, u) * 14) > 0.35 ? 0.14 : -0.1;
          out[yi * N + xi] = mix(out[yi * N + xi] || colBase, rFin(0.6 + ray), 0.84);
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Smooth breathing puff expand / relax cycle + gentle floating bob!
    const puff = 0.94 + Math.sin(ph * 2) * 0.08;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const inv = 1 / puff;

    // Fluttering golden-amber scalloped tail fin drawn behind body
    const tailAng = Math.sin(ph * 6) * 0.25;
    drawFin(cx + Math.round(47 * puff), cy + bob, 14, 17, tailAng, hex("#d8ba84"));

    // Scaled body blit around (cx, cy)
    for (let y = 20; y < N - 18; y++) {
      const sy = Math.round(cy + (y - cy - bob) * inv);
      if (sy < 12 || sy >= N - 12) continue;
      for (let x = 14; x < N - 24; x++) {
        const sx = Math.round(cx + (x - cx) * inv);
        if (sx < 12 || sx >= N - 12) continue;
        const c = bodyBuf[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Rapidly fluttering rounded pectoral fin on side
    const pecAng = Math.sin(ph * 8) * 0.32;
    drawFin(cx + Math.round(14 * puff), cy + 6 + bob, 10, 8, pecAng, hex("#e8cca0"));

    // Tiny cute water bubbles drifting up from puckered mouth
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const bx = Math.round(cx - 48 * puff - t * 6 + Math.sin(t * 10 + i) * 2);
      const by = Math.round(cy + bob - t * 44);
      if (bx > 8 && by > 12) {
        px(out, bx, by, white);
        px(out, bx + 1, by, hex("#84d4f8"));
        px(out, bx, by + 1, hex("#84d4f8"));
        px(out, bx + 1, by + 1, hex("#4aa4d8"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pufferfish_cute_hi;
},
function(){
const ani_king_dragonfly_hi = (() => {
  // オニヤンマ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const wingSets = [];
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.72) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#0f1118");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.38 + 0.6 * Math.max(0, -0.44 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s, ey / r);
        if (c) px(buf, x, y, c);
      }
    }
  }

  const rBlack = ramp(["#11121a", "#1e202c", "#323548", "#50546e"]);
  const rYellow = ramp(["#8a610c", "#c99416", "#f2c82c", "#ffea6c"]);
  const rEye = ramp(["#0d3b24", "#1b7840", "#3cc25c", "#9cf096"]);
  const edge = hex("#10111a");
  const white = hex("#f4fcff");
  const wingEdge = hex("#263042");
  const wingGlass = hex("#d8f0fc");
  const wingVein = hex("#4c5a70");
  const stigma = hex("#1b1d28");

  // Pre-build slender dragonfly body tilted diagonally (head at top-left, long tail down-right!)
  work.fill(0);
  // Tucked slender black legs beneath thorax
  for (const [lx, ly] of [[68, 66], [76, 72], [84, 78]]) {
    cap(work, lx, ly, lx - 14, ly + 8, 1.3, 1.0, () => rBlack(0.2));
    cap(work, lx - 14, ly + 8, lx - 10, ly + 18, 1.0, 0.8, () => rBlack(0.15));
  }
  // Long ringed black & vivid yellow abdomen (10 bold segments!)
  for (let i = 0; i < 9; i++) {
    const t0 = i / 9, t1 = (i + 1) / 9;
    const x0 = 84 + t0 * 52, y0 = 76 + t0 * 54;
    const x1 = 84 + t1 * 52, y1 = 76 + t1 * 54;
    const r0 = 4.6 - t0 * 1.1, r1 = 4.6 - t1 * 1.1;
    cap(work, x0, y0, x1, y1, r0, r1, (x, y, l, s) => {
      const band = s > 0.25 && s < 0.56;
      return band ? rYellow(l + 0.08, bayer(x, y) * 0.4) : rBlack(l + 0.04, bayer(x, y) * 0.4);
    });
  }
  // Tail clasper tip
  cap(work, 136, 130, 141, 135, 2.0, 0.9, () => rBlack(0.3));
  // Broad striped thorax connecting wings
  ell(work, 75, 65, 13.5, 9.8, 0.78, (x, y, l, u) => {
    const stripe = Math.sin(u * 10) > 0.25;
    return stripe ? rYellow(l + 0.06, bayer(x, y) * 0.4) : rBlack(l + 0.04, bayer(x, y) * 0.4);
  });
  // Huge jewel-like emerald-green compound eyes wrapping head!
  ell(work, 61, 51, 8.8, 8.2, 0.7, (x, y, l, u, v) => {
    const facet = ((x + y) % 3 === 0) ? 0.06 : -0.04;
    return rEye(l + 0.08 + facet, bayer(x, y) * 0.4);
  });
  ell(work, 56, 56, 6.2, 5.8, 0.7, (x, y, l) => rEye(l - 0.06));
  ell(work, 65, 47, 5.8, 5.4, 0.7, (x, y, l) => rEye(l + 0.14));
  px(work, 62, 46, white); px(work, 63, 46, white); px(work, 59, 49, white);
  // Yellow labrum face stripe
  ell(work, 52, 45, 3.2, 2.6, 0.7, () => rYellow(0.8));
  stamp(bodyBuf, work, edge, true, true);

  // Helper to precompute crisp translucent veined wing pair frames!
  function buildWingSet(angSpread, foreYOff) {
    const buf = new Uint32Array(N * N);
    const wDefs = [
      // Left-upper broad majestic forewing & hindwing
      [71, 61, 62, 11.2, -2.52 + angSpread * 0.24],
      [75, 65, 56, 12.8, -2.92 + angSpread * 0.18 + foreYOff * 0.05],
      // Right-upper broad majestic forewing & hindwing
      [77, 59, 62, 11.2, -0.58 - angSpread * 0.24],
      [81, 63, 56, 12.8, -0.18 - angSpread * 0.18 - foreYOff * 0.05]
    ];
    for (let w = 0; w < wDefs.length; w++) {
      const [ox, oy, len, wid, ang] = wDefs[w];
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let d = 0; d <= len; d += 0.65) {
        const f = d / len;
        const hw = wid * Math.sin(Math.pow(f, 0.65) * Math.PI);
        for (let v = -hw; v <= hw; v += 0.65) {
          const x = Math.round(ox + ca * d - sa * v);
          const y = Math.round(oy + sa * d + ca * v);
          if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
          const isEdge = Math.abs(v) > hw - 1.1 || f > 0.96;
          const isLeading = v < -hw + 1.6;
          const isStigma = f > 0.72 && f < 0.84 && v < -hw * 0.42;
          const isVein = Math.abs(v) < 0.6 || ((Math.round(d) % 7 === 0 || Math.round(v + 20) % 4 === 0) && (x + y) % 2 === 0);
          let col;
          if (isEdge || isLeading) col = wingEdge;
          else if (isStigma) col = stigma;
          else if (isVein) col = wingVein;
          else if ((x + y) % 3 === 0 || f > 0.45 && v < 0) col = white;
          else col = wingGlass;
          if (!buf[y * N + x] || isEdge || isStigma) buf[y * N + x] = col;
        }
      }
    }
    return buf;
  }
  wingSets.push(buildWingSet(-1.0, -1));
  wingSets.push(buildWingSet(0.0, 0));
  wingSets.push(buildWingSet(1.0, 1));
  wingSets.push(buildWingSet(0.25, -0.5));

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Crisp hovering vertical float bob
    const hoverY = Math.round(Math.sin(ph * 2) * 3.2);
    const ws = wingSets[f % wingSets.length];

    // Draw rapid shimmering wings BEHIND body thorax first (or blend lightly on glass!)
    for (let y = 4; y < N - 4; y++) {
      const dy = y + hoverY;
      if (dy < 4 || dy >= N - 4) continue;
      for (let x = 4; x < N - 4; x++) {
        const c = ws[y * N + x];
        if (c) out[dy * N + x] = c;
      }
    }

    // Crisp dragonfly body floating over wing roots
    for (let y = 12; y < N - 12; y++) {
      const dy = y + hoverY;
      if (dy < 4 || dy >= N - 4) continue;
      for (let x = 12; x < N - 12; x++) {
        const c = bodyBuf[y * N + x];
        if (c) out[dy * N + x] = c;
      }
    }

    // Subtle crisp hover speed flickers under wings!
    if (f % 2 === 0) {
      px(out, 28, 36 + hoverY, white); px(out, 30, 34 + hoverY, hex("#a8dcff"));
      px(out, 128, 46 + hoverY, white); px(out, 126, 48 + hoverY, hex("#a8dcff"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_king_dragonfly_hi;
},
function(){
const ani_red_dragonfly_hi = (() => {
  // 赤とんぼ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const wingSets = [];
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.7) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#300d14");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.44 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.4 + 0.58 * Math.max(0, -0.44 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }

  const rRed = ramp(["#4f0e1a", "#8c1a24", "#c92b28", "#ee4e36", "#ff845c", "#ffc4a0"]);
  const rAmber = ramp(["#6b2816", "#a84620", "#d97034", "#f5a65c"]);
  const rEye = ramp(["#47121c", "#8f2228", "#d4423b", "#ff907e"]);
  const edge = hex("#360f19");
  const white = hex("#fff8f4");
  const wingEdge = hex("#4c3a44");
  const wingGlass = hex("#f0ecf5");
  const wingTint = hex("#ffe8cc");
  const wingVein = hex("#7a6872");
  const stigma = hex("#9c2628");

  // Graceful red dragonfly tilted upper-right head -> lower-left long vermilion tail!
  work.fill(0);
  for (const [lx, ly] of [[92, 68], [84, 74], [76, 80]]) {
    cap(work, lx, ly, lx + 12, ly + 8, 1.2, 0.9, () => edge);
    cap(work, lx + 12, ly + 8, lx + 8, ly + 17, 0.9, 0.8, () => edge);
  }
  // Long slender segmented vermilion abdomen
  for (let i = 0; i < 8; i++) {
    const t0 = i / 8, t1 = (i + 1) / 8;
    const x0 = 80 - t0 * 48, y0 = 78 + t0 * 48;
    const x1 = 80 - t1 * 48, y1 = 78 + t1 * 48;
    const r0 = 4.2 - t0 * 0.9, r1 = 4.2 - t1 * 0.9;
    cap(work, x0, y0, x1, y1, r0, r1, (x, y, l, s) => {
      if (s < 0.14) return rRed(l - 0.25);
      return rRed(l + 0.08, bayer(x, y) * 0.4);
    });
  }
  cap(work, 32, 126, 27, 131, 1.9, 0.9, () => rRed(0.3));
  // Compact amber-red thorax
  ell(work, 88, 67, 13, 9.2, -0.78, (x, y, l, u) => {
    const suture = Math.abs(u - 0.1) < 0.12 || Math.abs(u + 0.4) < 0.1;
    return suture ? rRed(l - 0.22) : rAmber(l + 0.08, bayer(x, y) * 0.4);
  });
  // Large glossy ruby-mahogany compound eyes
  ell(work, 102, 53, 8.6, 8.0, -0.7, (x, y, l) => rEye(l + 0.1, bayer(x, y) * 0.4));
  ell(work, 107, 58, 5.8, 5.4, -0.7, (x, y, l) => rEye(l - 0.06));
  ell(work, 98, 49, 5.6, 5.2, -0.7, (x, y, l) => rEye(l + 0.16));
  px(work, 100, 48, white); px(work, 101, 48, white); px(work, 104, 51, white);
  stamp(bodyBuf, work, edge, true, true);

  function buildWingSet(angSpread, offY) {
    const buf = new Uint32Array(N * N);
    const wDefs = [
      // Upper-left wide translucent gossamer wings
      [85, 62, 62, 10.6, -2.55 + angSpread * 0.22],
      [81, 66, 56, 12.0, -2.95 + angSpread * 0.16 + offY * 0.05],
      // Upper-right wide translucent gossamer wings
      [91, 64, 60, 10.6, -0.58 - angSpread * 0.22],
      [87, 68, 54, 12.0, -0.18 - angSpread * 0.16 - offY * 0.05]
    ];
    for (let w = 0; w < wDefs.length; w++) {
      const [ox, oy, len, wid, ang] = wDefs[w];
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let d = 0; d <= len; d += 0.65) {
        const f = d / len;
        const hw = wid * Math.sin(Math.pow(f, 0.65) * Math.PI);
        for (let v = -hw; v <= hw; v += 0.65) {
          const x = Math.round(ox + ca * d - sa * v);
          const y = Math.round(oy + sa * d + ca * v);
          if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
          const isEdge = Math.abs(v) > hw - 1.05 || f > 0.96;
          const isLeading = v < -hw + 1.5;
          const isStigma = f > 0.72 && f < 0.85 && v < -hw * 0.4;
          const isVein = Math.abs(v) < 0.55 || ((Math.round(d) % 7 === 0 || Math.round(v + 20) % 4 === 0) && (x + y) % 2 === 0);
          let col;
          if (isEdge || isLeading) col = wingEdge;
          else if (isStigma) col = stigma;
          else if (isVein) col = wingVein;
          else if (f < 0.24) col = wingTint; // warm amber base tint characteristic of red dragonflies!
          else if ((x + y) % 3 === 0) col = white;
          else col = wingGlass;
          if (!buf[y * N + x] || isEdge || isStigma) buf[y * N + x] = col;
        }
      }
    }
    return buf;
  }
  wingSets.push(buildWingSet(-1.0, -1));
  wingSets.push(buildWingSet(0.0, 0));
  wingSets.push(buildWingSet(1.0, 1));
  wingSets.push(buildWingSet(0.25, -0.5));

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Light graceful vertical floating bob
    const hoverY = Math.round(Math.sin(ph * 2) * 5.2);
    const ws = wingSets[f % wingSets.length];

    for (let y = 4; y < N - 4; y++) {
      const dy = y + hoverY;
      if (dy < 4 || dy >= N - 4) continue;
      for (let x = 4; x < N - 4; x++) {
        const c = ws[y * N + x];
        if (c) out[dy * N + x] = c;
      }
    }
    for (let y = 12; y < N - 12; y++) {
      const dy = y + hoverY;
      if (dy < 4 || dy >= N - 4) continue;
      for (let x = 12; x < N - 12; x++) {
        const c = bodyBuf[y * N + x];
        if (c) out[dy * N + x] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_dragonfly_hi;
},
function(){
const ani_giant_stag_hi = (() => {
  // オオクワガタ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const jawL = new Uint32Array(N * N);
  const jawR = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.72) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = hex("#0a0c14");
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.34 + 0.64 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v, nz);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.32 + 0.66 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }

  // Deep obsidian lacquered beetle chitin shifting toward sleek indigo-steel sheen!
  const rChitin = ramp(["#0b0d17", "#181d2e", "#2b3552", "#4b5b82", "#8498c2", "#d8e6ff"]);
  const edge = hex("#090b12");
  const white = hex("#f0f6ff");
  const cx = 82;

  // Six sturdy jointed spined beetle legs with curved tarsal claws
  function drawLeg(joints, rads) {
    work.fill(0);
    for (let j = 0; j < joints.length - 1; j++) {
      const a = joints[j], b = joints[j + 1];
      cap(work, a[0], a[1], b[0], b[1], rads[j], rads[j + 1], (x, y, l, s) => {
        const sp = (j === 1 && s > 0.25 && s < 0.85 && Math.sin(s * 14) > 0.6) ? 0.14 : 0;
        return rChitin(l * 0.78 + sp, bayer(x, y) * 0.4);
      });
    }
    stamp(bodyBuf, work, edge, true, false);
  }
  for (const s of [-1, 1]) {
    // Front armored digging legs
    drawLeg([[cx + s * 18, 72], [cx + s * 42, 60], [cx + s * 54, 42], [cx + s * 50, 32]], [4.8, 3.8, 2.2, 1.1]);
    // Mid legs
    drawLeg([[cx + s * 22, 86], [cx + s * 46, 86], [cx + s * 56, 102], [cx + s * 52, 114]], [4.6, 3.6, 2.0, 1.0]);
    // Rear hind legs
    drawLeg([[cx + s * 18, 106], [cx + s * 42, 116], [cx + s * 50, 134], [cx + s * 44, 144]], [4.6, 3.6, 2.0, 1.0]);
    // Beaded bent antennae peeking by head
    cap(work, cx + s * 14, 58, cx + s * 28, 48, 1.3, 1.0, () => rChitin(0.4));
    cap(work, cx + s * 28, 48, cx + s * 34, 41, 1.0, 1.3, () => rChitin(0.5));
  }

  // Glossy lacquered oval elytra (wing-cases!) with fine longitudinal micro-striations
  work.fill(0);
  ell(work, cx, 114, 24, 30, 0, (x, y, l, u, v, nz) => {
    const seam = Math.abs(x - cx) < 1.1;
    if (seam) return edge;
    const stria = Math.sin(u * 26) * 0.06;
    const spec = nz > 0.85 && u < -0.1 && v < 0.2 ? 0.34 : 0;
    const micro = hash(x, y) > 0.96 ? -0.1 : 0;
    return rChitin(l * 0.88 + stria + spec + micro, bayer(x, y) * 0.5);
  });
  // Broad sculpted satin-matte pronotum shield
  ell(work, cx, 80, 26, 15, 0, (x, y, l, u, v, nz) => {
    const border = Math.hypot(u, v) > 0.88;
    if (border) return rChitin(l * 0.65);
    const spec = nz > 0.88 && u < 0 ? 0.22 : 0;
    return rChitin(l * 0.8 + spec, bayer(x, y) * 0.5);
  });
  // Armored head shield
  ell(work, cx, 64, 17, 10, 0, (x, y, l) => rChitin(l * 0.82, bayer(x, y) * 0.5));
  // Tiny glossy dark compound eyes on sides of head
  ell(work, cx - 16, 63, 2.5, 3.2, 0, () => hex("#141a2e"));
  ell(work, cx + 16, 63, 2.5, 3.2, 0, () => hex("#141a2e"));
  stamp(bodyBuf, work, edge, true, true);

  // Massive curving inward stag mandibles with sharp signature inner tooth!
  function buildMandible(buf, s) {
    work.fill(0);
    const pts = [];
    for (let t = 0; t <= 1; t += 0.02) {
      const mx = cx + s * (12 + Math.sin(t * Math.PI * 0.92) * 20 - Math.pow(t, 2.4) * 10);
      const my = 61 - t * 38;
      pts.push([mx, my, 5.4 * (1 - t * 0.68)]);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      cap(work, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], (x, y, l) => rChitin(l * 0.9 + 0.06, bayer(x, y) * 0.4));
    }
    // Signature sharp thick Dorcus inner tooth!
    cap(work, cx + s * 28, 39, cx + s * 17, 42, 3.2, 1.1, (x, y, l) => rChitin(l * 0.85));
    // Secondary minor cusp near tip
    cap(work, cx + s * 16, 26, cx + s * 10, 29, 1.8, 0.8, (x, y, l) => rChitin(l * 0.85));
    stamp(buf, work, edge, true, false);
  }
  buildMandible(jawL, -1);
  buildMandible(jawR, 1);

  function compositeJaw(src, pxP, pyP, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 10; y < 74; y++) {
      for (let x = 22; x < N - 22; x++) {
        const dx = x - pxP, dy = y - pyP;
        const sx = Math.round(pxP + dx * ca + dy * sa);
        const sy = Math.round(pyP - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = src[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Base stag beetle body
    out.set(bodyBuf);

    // Sweeping dramatic metallic specular gleam across lacquered elytra!
    const gleamX = 62 + ((f * 1.4) % 44);
    for (let y = 86; y < 138; y++) {
      const gx = Math.round(gleamX - (y - 110) * 0.25);
      if (Math.abs(gx - cx) < 19 && gx !== cx && out[y * N + gx]) {
        const intensity = 1 - Math.abs(y - 112) / 28;
        if (intensity > 0.2) {
          out[y * N + gx] = mix(out[y * N + gx], white, intensity * 0.55);
          if (out[y * N + gx + 1]) out[y * N + gx + 1] = mix(out[y * N + gx + 1], hex("#b4ceff"), intensity * 0.32);
        }
      }
    }

    // Mighty jaws smoothly clamping open & shut powerfully!
    const clamp = (Math.sin(ph * 2) * 0.5 + 0.5) * 0.2;
    compositeJaw(jawL, cx - 12, 60, -clamp);
    compositeJaw(jawR, cx + 12, 60, clamp);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_giant_stag_hi;
}
]);
