window.pixelBatch("6601-hi",[
function(){
const winking_freckle_face_hi = (() => {
  // そばかすのウインク顔　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const SKIN = R("#9f4b4a", "#be645b", "#da8371", "#eda389", "#f8c0a4", "#ffd5b8", "#ffe6d1", "#fff4e6");
  const HAIR = R("#2d161b", "#452222", "#613026", "#7d412d", "#9b5837", "#ba7445", "#d4945a", "#e8b97c");
  const CHEEK = R("#e85f78", "#f47e91", "#fc9dad", "#ffbdc7");
  const FRECK = R("#7c3d2a", "#9c5234", "#b76942");
  const IRIS = R("#1e1018", "#351d20", "#552d26", "#7d422c", "#ab6638", "#d9924d", "#f5c57a");
  const MOUTH = R("#380c20", "#5b1530", "#7d1f3e", "#9e2e4f");
  const TONGUE = R("#b22e4f", "#d64a68", "#f06d83", "#ff96a5", "#ffc1c9");
  const TEETH = R("#cac5d8", "#e8e5ef", "#fffefe");
  const OUT_T = hex("#6d382c");
  const OUT_M = hex("#4c2128");
  const OUT_D = hex("#2c1220");
  const WHITE = hex("#ffffff");
  const GOLD = R("#b96f18", "#f2b82e", "#ffe35e", "#fff8c4");

  function setPx(buf, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    buf[y * N + x] = c;
  }
  function blendOver(dst, src, a) {
    if (a <= 0) return dst;
    if (a >= 1) return src;
    const r0 = dst & 255, g0 = (dst >> 8) & 255, b0 = (dst >> 16) & 255;
    const r1 = src & 255, g1 = (src >> 8) & 255, b1 = (src >> 16) & 255;
    return (0xff000000 |
      (Math.round(r0 + (r1 - r0) * a)) |
      (Math.round(g0 + (g1 - g0) * a) << 8) |
      (Math.round(b0 + (b1 - b0) * a) << 16)) >>> 0;
  }

  // Pre-bake base head, ears, hair bangs & selective outline
  const cx = 82, cy = 86;
  const rx = 55, ry = 50;
  const baseHead = new Uint32Array(N * N);
  const headOcc = new Uint8Array(N * N);

  function inEar(x, y, sx) {
    const ex = cx + sx * 53, ey = cy + 3;
    const dx = (x - ex) / 12.5, dy = (y - ey) / 16.5;
    return dx * dx + dy * dy <= 1.0 ? { dx, dy, ex, ey } : null;
  }
  function inFace(x, y) {
    const dx = (x - cx) / rx;
    // slightly chubbier lower cheeks
    const cheekW = y > cy ? 1.0 + 0.045 * Math.sin(((y - cy) / ry) * Math.PI) : 1.0;
    const dy = (y - cy) / ry;
    return (dx / cheekW) * (dx / cheekW) + dy * dy <= 1.0;
  }
  // Bangs contour: sculpted asymmetric anime hair locks framing forehead
  function bangsBottom(x) {
    const u = (x - cx) / 56;
    if (Math.abs(u) > 1.08) return -99;
    const arch = 56 + 11 * u * u;
    const centerLock = Math.exp(-Math.pow((u - 0.04) / 0.16, 2)) * 12;
    const leftLock1 = Math.exp(-Math.pow((u + 0.36) / 0.14, 2)) * 9.5;
    const leftLock2 = Math.exp(-Math.pow((u + 0.68) / 0.13, 2)) * 8.0;
    const rightLock1 = Math.exp(-Math.pow((u - 0.42) / 0.14, 2)) * 10.0;
    const rightLock2 = Math.exp(-Math.pow((u - 0.72) / 0.12, 2)) * 7.5;
    return arch + Math.max(centerLock, leftLock1, leftLock2, rightLock1, rightLock2) - 4;
  }
  function inHair(x, y) {
    const dx = (x - cx) / 58.5;
    const dy = (y - (cy - 7)) / 52.5;
    if (dx * dx + dy * dy > 1.0) return false;
    const bY = bangsBottom(x);
    if (y <= bY) return true;
    // Sideburns framing cheeks
    if (Math.abs(x - cx) > 45 && y < cy - 4) return true;
    return false;
  }

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      const earL = inEar(x, y, -1);
      const earR = inEar(x, y, 1);
      const f = inFace(x, y);
      if (f) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Warm sunlit key from upper-left + soft bounce light from lower-right
        let l = 0.26 + 0.64 * Math.max(0, -0.44 * u - 0.56 * v + 0.70 * z);
        if (v > 0.68) l += 0.08 * ((v - 0.68) / 0.32); // chin bounce
        // Soft ambient shadow cast by hair bangs onto forehead
        const bY = bangsBottom(x);
        const under = y - bY;
        if (under >= 0 && under < 10 && Math.abs(x - cx) < 52) {
          l -= 0.24 * (1 - under / 10);
        }
        // Subtle nose warmth & side jaw cool tint
        if (u > 0.45 && v > 0.1) l -= 0.12 * (u - 0.45);
        l += (hash2(x, y) - 0.5) * 0.025;
        let col = pick(SKIN, l, x, y, 0.36);
        // Sculpted tiny nose hint (warm light center)
        const nx = (x - (cx + 1)) / 9, ny = (y - (cy + 4)) / 6.5;
        const nr = nx * nx + ny * ny;
        if (nr < 1.0 && ny > 0.28) col = SKIN[2];
        baseHead[i] = col;
        headOcc[i] = 1;
      } else if (earL || earR) {
        const e = earL || earR;
        const side = earL ? -1 : 1;
        const z = Math.sqrt(Math.max(0, 1 - e.dx * e.dx - e.dy * e.dy));
        let l = 0.28 + 0.54 * z - side * 0.18 + (e.dy < 0 ? 0.12 : -0.10);
        const inner = Math.hypot((e.dx - side * 0.12) * 1.4, (e.dy + 0.02) * 1.1);
        if (inner < 0.62 && inner > 0.20) l -= 0.28;
        if (inner <= 0.22) l -= 0.14;
        baseHead[i] = pick(SKIN, l, x, y, 0.32);
        headOcc[i] = 1;
      }

      if (inHair(x, y)) {
        const u = (x - cx) / 58, v = (y - (cy - 10)) / 50;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Flowing radial hair strands radiating from crown (cx - 12, cy - 36)
        const ox = x - (cx - 10), oy = y - (cy - 34);
        const ang = Math.atan2(oy, ox);
        const strand = Math.sin(ang * 22 + smoothNoise(x * 0.09, y * 0.09) * 2.2);
        const groove = Math.sin(ang * 9.5 + 0.4);
        let l = 0.26 + 0.46 * z - 0.18 * u - 0.22 * v;
        l += strand * 0.09 + groove * 0.07;
        // Glossy halo sheen curve across sunlit crown
        const haloD = Math.abs(Math.hypot((x - (cx - 6)) / 42, (y - (cy - 28)) / 22) - 0.58);
        if (haloD < 0.22 && y < cy - 16) l += (1 - haloD / 0.22) * (0.24 + 0.08 * strand);
        // Darken tips of bangs for crisp contrast against bright forehead
        const bY = bangsBottom(x);
        if (bY - y < 4 && bY - y >= 0) l -= 0.22;
        if (y > cy - 10 && x > cx + 28) l -= 0.14;
        baseHead[i] = pick(HAIR, l, x, y, 0.35);
        headOcc[i] = 2;
      }
    }
  }

  // Selective 2px tinted outline around static head + ears + hair
  const baseOutlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (headOcc[i]) { baseOutlined[i] = baseHead[i]; continue; }
      let hit = 0;
      if (headOcc[i - 1] || headOcc[i + 1] || headOcc[i - N] || headOcc[i + N]) hit = 1;
      if (hit) {
        const isHair = headOcc[i - 1] === 2 || headOcc[i + 1] === 2 || headOcc[i + N] === 2 || headOcc[i - N] === 2;
        baseOutlined[i] = y < 52 ? (isHair ? OUT_M : OUT_T) : y > 112 || x > 122 ? OUT_D : OUT_M;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!baseOutlined[i] && y > 82 && (headOcc[i - N] || headOcc[i - 1] && headOcc[i - N - 1])) {
        if (headOcc[i - N] && !headOcc[i + N]) baseOutlined[i] = OUT_D;
      }
    }
  }

  // Draw crisp pixel disk helper
  function disk(buf, ox, oy, rx0, ry0, colFn) {
    for (let y = Math.floor(oy - ry0 - 1); y <= Math.ceil(oy + ry0 + 1); y++) {
      for (let x = Math.floor(ox - rx0 - 1); x <= Math.ceil(ox + rx0 + 1); x++) {
        const dx = (x - ox) / rx0, dy = (y - oy) / ry0;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) {
          const c = typeof colFn === "function" ? colFn(x, y, dx, dy, d2) : colFn;
          if (c) setPx(buf, x, y, c);
        }
      }
    }
  }
  function thickArc(buf, ox, oy, rx0, ry0, a0, a1, w, colFn) {
    const steps = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx0, ry0) * 2.5));
    for (let s = 0; s <= steps; s++) {
      const a = a0 + (a1 - a0) * (s / steps);
      const px = ox + Math.cos(a) * rx0;
      const py = oy + Math.sin(a) * ry0;
      disk(buf, px, py, w, w, colFn);
    }
  }

  function sparkle(buf, sx, sy, rad) {
    const r = Math.round(rad);
    if (r < 2) return;
    // outline pass
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const inside = (ax === 0 && ay <= r) || (ay === 0 && ax <= r) || (ax <= r * 0.42 && ay <= r * 0.42 && ax + ay <= r * 0.65);
        if (!inside) {
          const near =
            (Math.abs(dx - 1) === 0 && ay <= r) || (Math.abs(dx + 1) === 0 && ay <= r) ||
            (Math.abs(dy - 1) === 0 && ax <= r) || (Math.abs(dy + 1) === 0 && ax <= r) ||
            (ax <= r * 0.42 + 1 && ay <= r * 0.42 + 1 && ax + ay <= r * 0.65 + 1);
          if (near) setPx(buf, sx + dx, sy + dy, GOLD[0]);
        }
      }
    }
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if ((ax === 0 && ay <= r) || (ay === 0 && ax <= r) || (ax <= r * 0.42 && ay <= r * 0.42 && ax + ay <= r * 0.65)) {
          const d = Math.hypot(dx, dy) / Math.max(1, r);
          setPx(buf, sx + dx, sy + dy, d < 0.25 ? GOLD[3] : d < 0.58 ? GOLD[2] : GOLD[1]);
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  // Freckle clusters relative to each cheek center
  const FRECKLES_L = [
    [-8, -1, 2.0], [-2, 3, 1.7], [4, -2, 1.8], [-12, 4, 1.6], [8, 4, 1.6], [-4, -5, 1.4], [1, 7, 1.5]
  ];
  const FRECKLES_R = [
    [8, -1, 2.0], [2, 3, 1.7], [-4, -2, 1.8], [12, 4, 1.6], [-8, 4, 1.6], [4, -5, 1.4], [-1, 7, 1.5]
  ];

  // Precompute frame-0 independent static details on layer? We composite fast each frame (~0.4ms).
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const bounce = Math.sin(t / 48 * Math.PI * 2) * 0.5 + 0.5;
    const winkPulse = pulse(t, 4, 14, 30, 42);
    const dyHead = Math.round(Math.sin(t / 48 * Math.PI * 2) * 2.2);
    const cheekLift = Math.round(winkPulse * 3.2);

    out.fill(0);
    // Copy pre-baked outlined head shifted by dyHead
    for (let y = 6; y < N - 6; y++) {
      const sy = y - dyHead;
      if (sy < 0 || sy >= N) continue;
      const dst = y * N, src = sy * N;
      for (let x = 10; x < N - 10; x++) {
        const c = baseOutlined[src + x];
        if (c) out[dst + x] = c;
      }
    }

    // Rosy feathered blush cheeks
    const cheekY = cy + 6 + dyHead - cheekLift;
    const cheekRx = 14 + Math.round(winkPulse * 2);
    const cheekRy = 8 + Math.round(winkPulse * 1.5);
    for (const sc of [-1, 1]) {
      const ccx = cx + sc * 34;
      for (let y = cheekY - cheekRy - 1; y <= cheekY + cheekRy + 1; y++) {
        for (let x = ccx - cheekRx - 1; x <= ccx + cheekRx + 1; x++) {
          const i = y * N + x;
          if (!out[i] || y < 52 || x < 24 || x > 140) continue;
          const q = Math.hypot((x - ccx) / cheekRx, (y - cheekY) / cheekRy);
          if (q < 1.0) {
            const str = (1 - q) * (0.55 + 0.25 * winkPulse);
            if (bayer(x, y) < str + 0.12) {
              const shade = q < 0.36 ? CHEEK[0] : q < 0.66 ? CHEEK[1] : CHEEK[2];
              out[i] = blendOver(out[i], shade, q < 0.45 ? 0.62 : 0.40);
            }
          }
        }
      }
      // tiny glossy cheek highlight dot
      disk(out, ccx - sc * 4, cheekY - 3, 2.8, 1.4, CHEEK[3]);
    }

    // Cute warm brown freckles clustered across cheeks & nose bridge
    for (const [fx, fy, fr] of FRECKLES_L) {
      disk(out, cx - 30 + fx, cheekY + fy - 1, fr, fr * 0.85, (x, y, dx, dy, d2) => d2 < 0.4 ? FRECK[0] : FRECK[1]);
      setPx(out, cx - 30 + fx - 0.5, cheekY + fy - 1.5, FRECK[2]);
    }
    for (const [fx, fy, fr] of FRECKLES_R) {
      disk(out, cx + 30 + fx, cheekY + fy - 1, fr, fr * 0.85, (x, y, dx, dy, d2) => d2 < 0.4 ? FRECK[0] : FRECK[1]);
      setPx(out, cx + 30 + fx - 0.5, cheekY + fy - 1.5, FRECK[2]);
    }
    // subtle bridge freckles
    disk(out, cx - 10, cheekY - 6, 1.2, 1.0, FRECK[1]);
    disk(out, cx + 9, cheekY - 5, 1.3, 1.0, FRECK[1]);
    disk(out, cx - 1, cheekY - 3, 1.1, 0.9, FRECK[2]);

    // Soft rounded nose highlight + warm underside crease
    const ny = cy + 6 + dyHead - Math.round(cheekLift * 0.35);
    disk(out, cx, ny - 2, 3.2, 2.0, SKIN[7]);
    thickArc(out, cx, ny - 1, 5.5, 3.8, 0.55, 2.55, 1.05, SKIN[1]);

    // Soft brown eyebrows
    const browL = cy - 22 + dyHead - Math.round(winkPulse * 1.5);
    const browR = cy - 20 + dyHead + Math.round(winkPulse * 2.0);
    thickArc(out, cx - 23, browL + 6, 13, 6.5, Math.PI * 1.18, Math.PI * 1.80, 1.9, (x, y) => y < browL + 1 ? HAIR[4] : HAIR[2]);
    thickArc(out, cx + 23, browR + 5, 12, 6.0, Math.PI * 1.22, Math.PI * 1.82, 1.9, (x, y) => y < browR + 1 ? HAIR[4] : HAIR[2]);

    // LEFT EYE (viewer left): huge glossy open warm brown anime-painterly eye
    const elx = cx - 22, ely = cy - 5 + dyHead - Math.round(winkPulse * 0.8);
    // slight upper eyelid shadow
    thickArc(out, elx, ely - 1, 13.5, 11.5, Math.PI * 1.08, Math.PI * 1.92, 2.4, SKIN[1]);
    // sclera
    disk(out, elx, ely, 12.2, 11.4, (x, y, dx, dy) => dy < -0.35 ? hex("#d9d1e0") : WHITE);
    // dark iris & rich layered warm amber reflection
    disk(out, elx + 1, ely + 0.5, 8.8, 9.6, (x, y, dx, dy, d2) => {
      if (d2 > 0.78) return IRIS[0];
      if (dy < -0.15) return d2 < 0.25 ? IRIS[0] : IRIS[1];
      if (dy > 0.22) {
        const arcG = Math.max(0, 1 - Math.abs(Math.hypot(dx, dy - 0.15) - 0.55) * 3.5);
        return pick(IRIS, 0.48 + arcG * 0.45, x, y, 0.28);
      }
      return d2 < 0.24 ? IRIS[0] : IRIS[2];
    });
    // deep pupil
    disk(out, elx + 1, ely, 4.1, 4.7, IRIS[0]);
    // crisp catchlights
    disk(out, elx - 3.0, ely - 4.2, 3.2, 2.8, WHITE);
    disk(out, elx + 4.4, ely + 3.8, 1.7, 1.5, hex("#fff5d8"));
    // upper sweeping lush eyelash line
    thickArc(out, elx, ely, 12.4, 11.4, Math.PI * 1.04, Math.PI * 1.98, 1.9, (x, y) => x < elx - 8 ? OUT_D : HAIR[0]);
    // tiny lash flicks
    thickArc(out, elx - 10, ely - 6, 4.5, 3.0, Math.PI * 0.85, Math.PI * 1.45, 1.2, OUT_D);
    thickArc(out, elx, ely + 1, 11.2, 10.6, Math.PI * 0.22, Math.PI * 0.76, 0.9, SKIN[1]);

    // RIGHT EYE (viewer right): cheerful curved wink squeezing warmly!
    const erx = cx + 23, ery = cy - 4 + dyHead + Math.round(winkPulse * 1.2);
    // rosy lower cheek push crease
    thickArc(out, erx, ery + 5, 10, 5, Math.PI * 0.15, Math.PI * 0.85, 1.1, SKIN[2]);
    // tight winking smile curve (arched upward happily)
    thickArc(out, erx, ery + 6, 13.0, 9.8 - winkPulse * 1.8, Math.PI * 1.12, Math.PI * 1.90, 2.5, OUT_D);
    // crisp darker eyelash flick on outer wink corner
    thickArc(out, erx + 12, ery - 1, 5.2, 2.8, Math.PI * 1.15, Math.PI * 1.78, 1.5, OUT_D);
    // subtle warm crease right above winking lid
    thickArc(out, erx, ery + 1, 11.0, 8.2 - winkPulse * 1.4, Math.PI * 1.22, Math.PI * 1.82, 1.0, SKIN[1]);
    // cute corner wink crinkles
    thickArc(out, erx + 11, ery - 2, 4.5, 2.5, Math.PI * 1.2, Math.PI * 1.75, 1.2, OUT_D);
    thickArc(out, erx + 11, ery + 2, 4.2, 2.2, Math.PI * 0.25, Math.PI * 0.75, 1.1, OUT_M);

    // Wide open joyful mouth with teeth & sculpted rosy tongue
    const mx = cx + 1, my = cy + 20 + dyHead - Math.round(winkPulse * 1.2);
    const mw = 23 + winkPulse * 2.5;
    const mh = 18 + winkPulse * 2.8;
    // fill interior mouth cavity + outline
    for (let y = Math.floor(my - 4); y <= Math.ceil(my + mh + 2); y++) {
      for (let x = Math.floor(mx - mw - 2); x <= Math.ceil(mx + mw + 2); x++) {
        const u = (x - mx) / mw;
        if (Math.abs(u) > 1.08) continue;
        const topY = my + u * u * 3.8;
        const botY = my + (1 - u * u) * mh;
        if (y >= topY - 1.8 && y <= botY + 2.0) {
          if (y < topY || y > botY || Math.abs(u) > 0.96) {
            setPx(out, x, y, MOUTH[0]);
          } else {
            // inside mouth
            const v = (y - topY) / Math.max(1, botY - topY);
            let col = pick(MOUTH, 0.22 + v * 0.65, x, y, 0.3);
            // upper teeth band
            if (y - topY < 4.5 && Math.abs(u) < 0.76) {
              col = y - topY > 3.2 ? TEETH[0] : Math.abs(u) > 0.56 ? TEETH[1] : TEETH[2];
            }
            // curved plump tongue in lower half
            const tu = u / 0.66;
            const tv = (y - (botY - 10.5)) / 10.5;
            if (tu * tu + Math.max(0, 1 - tv) * Math.max(0, 1 - tv) * 0.4 < 0.95 && y > my + 6.5) {
              const tl = 0.22 + 0.68 * Math.max(0, 1 - Math.hypot(tu * 0.85, (tv - 0.35) * 0.9));
              col = pick(TONGUE, tl, x, y, 0.35);
              if (Math.abs(x - mx) < 1 && y < botY - 4) col = TONGUE[0];
              if (y > botY - 9 && y < botY - 6 && Math.abs(x - (mx - 4)) < 4) col = TONGUE[4];
            }
            setPx(out, x, y, col);
          }
        }
      }
    }
    // Lower lip highlight & subtle chin dimple shadow
    thickArc(out, mx, my + mh * 0.25, mw * 0.62, mh * 0.88, Math.PI * 0.28, Math.PI * 0.72, 1.3, SKIN[6]);
    thickArc(out, mx, my + mh + 3, 9, 3, Math.PI * 0.2, Math.PI * 0.8, 1.0, SKIN[2]);
    // Mouth corner joyful dimples
    setPx(out, mx - mw - 2, my + 2, SKIN[1]);
    setPx(out, mx + mw + 2, my + 2, SKIN[1]);

    // Animated golden 4-point sparkle top-left (matching 16bit motif!)
    const sp1 = Math.sin(t / 48 * Math.PI * 2) * 0.5 + 0.5;
    sparkle(out, 27, 29 + dyHead, 5 + sp1 * 7.5);
    const sp2 = Math.sin((t + 24) / 48 * Math.PI * 2) * 0.5 + 0.5;
    if (sp2 > 0.35) sparkle(out, 138, 34 + dyHead, 2 + (sp2 - 0.35) * 6);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return winking_freckle_face_hi;
},
function(){
const ear_thermometer_gun_hi = (() => {
  // ピッと測る赤外線耳体温計　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Cool pearlescent medical-ABS white ramp, teal LCD, glossy buttons & cyan IR waves
  const BODY = R("#465874", "#667e9e", "#8ca4c1", "#b0c5da", "#cee0ee", "#e4eff7", "#f2f8fc", "#ffffff");
  const GRIP = R("#5b718f", "#7a92b0", "#9cb3cb", "#bdd0e2");
  const METAL = R("#384659", "#60738a", "#93a6bc", "#c8d6e4", "#eef4fa");
  const PROBE = R("#1a5884", "#2779ab", "#3fa1d2", "#6ec7ec", "#a7e3fa", "#dcf6ff");
  const LCD = R("#1f4d3b", "#327054", "#4f9a71", "#7bc692", "#aae5b4", "#d6f7d6");
  const LCD_GLOW = R("#41946b", "#6cc48c", "#9be7aa", "#cbffca", "#efffdf");
  const BTN_R = R("#6e1f2c", "#a32f3d", "#d44a55", "#f07277", "#ffa8aa");
  const BTN_B = R("#1c4a82", "#2d6bb0", "#4990d6", "#78b8f0", "#b8ddff");
  const WAVE = R("#1e6e9e", "#389fd1", "#68ccf2", "#aae9ff", "#e8fbff");
  const OUT_L = hex("#455b78");
  const OUT_D = hex("#212f45");
  const DIGIT_DARK = hex("#183c2c");

  // Smooth capsule distance helper
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  // Ergonomic ear thermometer SDF facing right!
  function bodySDF(x, y) {
    // Upper rounded display head
    const head = Math.hypot((x - 62) / 36, (y - 60) / 26) - 1;
    const headPx = head * 28;
    // Slight tapered snout connecting head to probe collar
    const snout = sdSeg(x, y, 76, 56, 104, 57) - (13.5 - clamp((x - 76) / 30, 0, 1) * 3.0);
    // Curved ergonomic grip handle dropping down-left from head
    const handle1 = sdSeg(x, y, 48, 70, 56, 108) - 20.5;
    const handle2 = sdSeg(x, y, 56, 108, 61, 128) - 18.0;
    const hUnion = smin(handle1, handle2, 10);
    // Lower battery heel bulge
    const heel = Math.hypot((x - 63) / 18.5, (y - 129) / 14) - 1;
    let d = smin(headPx, hUnion, 12);
    d = smin(d, heel * 14, 9);
    d = smin(d, snout, 8);
    // Carve comfortable curved front finger groove on right side of grip
    const fingerCut = Math.hypot((x - 91) / 18, (y - 96) / 22) - 1;
    d = Math.max(d, -fingerCut * 15 + 1.5);
    return d;
  }

  function probeSDF(x, y) {
    // Tapered blue ear-tip nozzle pointing right
    const dAxis = sdSeg(x, y, 105, 57, 128, 57);
    const t = clamp((x - 105) / 23, 0, 1);
    const r = 10.5 - t * 4.2;
    return dAxis - r;
  }

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N); // 1=body, 2=probe, 3=collar

  // Pre-bake base thermometer with full specular curvature & panel seams
  for (let y = 18; y < N - 14; y++) {
    for (let x = 18; x < N - 14; x++) {
      const db = bodySDF(x, y);
      const dp = probeSDF(x, y);
      const i = y * N + x;

      if (db <= 0) {
        const eps = 1.5;
        const gx = bodySDF(x + eps, y) - bodySDF(x - eps, y);
        const gy = bodySDF(x, y + eps) - bodySDF(x, y - eps);
        const gl = Math.hypot(gx, gy) || 1;
        const nx = gx / gl, ny = gy / gl;
        // Simulate rounded depth from SDF value
        const z = clamp(Math.sqrt(clamp(-db / 18, 0, 1)), 0, 1);
        const lVec = (-0.52 * nx - 0.62 * ny) * (1 - z * 0.65) + 0.72 * z;
        let lum = 0.20 + clamp(lVec, 0, 1) * 0.80;
        // Crisp glossy medical-plastic highlight streak on top barrel & left handle ridge
        if (y < 46 && x > 32 && x < 88 && db > -10 && db < -2.5) lum += 0.16;
        if (x > 34 && x < 46 && y > 76 && y < 126 && ny < 0.2) lum += 0.11;
        // Shadow crease along lower handle right underside
        if (x > 64 && y > 95) lum -= 0.14;
        // Fine anti-slip matte texture on lower grip heel (subtle clustered ribs)
        const isGrip = y > 100 && Math.abs(x - 61) < 12 && y % 4 === 0;
        let col = isGrip ? pick(GRIP, lum * 0.88, x, y, 0.20) : pick(BODY, lum, x, y, 0.18);
        // Subtle molded casing seam line down side of handle
        if (Math.abs((x - 43) - (y - 68) * 0.16) < 0.7 && y > 70 && y < 135) col = BODY[2];
        // Tiny battery cover seam near bottom heel
        if (Math.abs(y - 122 + (x - 58) * 0.08) < 0.65 && x > 48 && x < 76) col = BODY[2];
        base[i] = col;
        occ[i] = 1;
      }

      // Metallic collar ring separating white barrel and blue ear tip
      if (x >= 100 && x <= 107 && Math.abs(y - 57) <= 11.2) {
        const u = (y - 57) / 11.2;
        const mLum = clamp(0.45 - u * 0.55 + Math.cos(u * Math.PI) * 0.38, 0, 1);
        base[i] = pick(METAL, mLum, x, y, 0.25);
        occ[i] = 3;
      }

      // Blue rounded ear tip nozzle
      if (dp <= 0 && x >= 106) {
        const u = (y - 57) / Math.max(4, 10.5 - clamp((x - 105) / 23, 0, 1) * 4.2);
        const lum = clamp(0.42 - u * 0.52 + Math.cos(u * Math.PI) * 0.32, 0, 1);
        let col = pick(PROBE, lum, x, y, 0.30);
        // glossy specular ridge on top of blue tip
        if (u > -0.62 && u < -0.28 && x > 109 && x < 126) col = PROBE[5];
        // recessed dark ear-sensor lens at tip end
        if (x >= 127 && Math.abs(u) < 0.7) col = PROBE[0];
        base[i] = col;
        occ[i] = 2;
      }
    }
  }

  // Sculpted button sockets & glossy domes on handle face
  function paintButton(cx, cy, rx0, ry0, ramp, ringCol) {
    for (let y = Math.floor(cy - ry0 - 3); y <= Math.ceil(cy + ry0 + 3); y++) {
      for (let x = Math.floor(cx - rx0 - 3); x <= Math.ceil(cx + rx0 + 3); x++) {
        const q = Math.hypot((x - cx) / rx0, (y - cy) / ry0);
        if (q <= 1.25 && q > 1.0) {
          base[y * N + x] = ringCol;
        } else if (q <= 1.0) {
          const dx = (x - cx) / rx0, dy = (y - cy) / ry0;
          const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
          const l = clamp(0.24 + 0.76 * (-0.38 * dx - 0.52 * dy + 0.76 * z), 0, 1);
          let c = pick(ramp, l, x, y, 0.28);
          if (Math.hypot(dx + 0.34, dy + 0.38) < 0.28) c = ramp[ramp.length - 1];
          base[y * N + x] = c;
        }
      }
    }
  }
  paintButton(51, 90, 6.2, 6.2, BTN_R, BODY[1]); // power button (red)
  paintButton(56, 108, 7.2, 5.2, BTN_B, BODY[1]); // mode button (blue)
  // Small tiny silver speaker grille dots below buttons
  for (const [gx, gy] of [[49, 121], [54, 121], [59, 121], [51, 125], [56, 125]]) {
    base[gy * N + gx] = BODY[1];
    base[gy * N + gx + 1] = BODY[0];
  }

  // Selective 2px tinted outline
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = (y < 48 || (x < 42 && y < 100)) ? OUT_L : OUT_D;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!sprite[i] && (y > 76 || x > 86) && occ[i - N] && !occ[i + N]) sprite[i] = OUT_D;
    }
  }

  // Crisp 5x7 pixel font for "36.5"
  const GLYPHS = {
    "3": ["1110", "0001", "0001", "0110", "0001", "0001", "1110"],
    "6": ["0111", "1000", "1000", "1110", "1001", "1001", "0110"],
    "5": ["1111", "1000", "1000", "1110", "0001", "0001", "1110"],
    ".": ["0", "0", "0", "0", "0", "1", "1"]
  };
  function drawLCD(buf, dy, glowAmt) {
    const x0 = 37, y0 = 46 + dy, w = 47, h = 23;
    const ramp = glowAmt > 0.35 ? LCD_GLOW : LCD;
    // Recessed plastic bezel
    for (let y = y0 - 2; y <= y0 + h + 1; y++) {
      for (let x = x0 - 2; x <= x0 + w + 1; x++) {
        const dx = x < x0 ? x0 - x : x >= x0 + w ? x - (x0 + w - 1) : 0;
        const dy2 = y < y0 ? y0 - y : y >= y0 + h ? y - (y0 + h - 1) : 0;
        if (dx + dy2 > 3) continue;
        if (x < x0 || x >= x0 + w || y < y0 || y >= y0 + h) {
          buf[y * N + x] = y < y0 ? BODY[0] : BODY[3];
        } else {
          // inner backlit LCD gradient + crisp upper bezel shadow (clear digits!)
          const u = (x - x0) / w, v = (y - y0) / h;
          let lum = 0.56 + 0.30 * (1 - v) + glowAmt * 0.22;
          if (u > 0.78 && v < 0.38) lum += 0.14;
          if (y === y0 || x === x0) lum -= 0.26;
          buf[y * N + x] = pick(ramp, lum, x, y, 0.18);
        }
      }
    }
    // Draw crisp "36.5" digits (2px wide scale for clean high-bit readability)
    const chars = ["3", "6", ".", "5"];
    let cx = x0 + 5;
    const cy = y0 + 5;
    for (const ch of chars) {
      const g = GLYPHS[ch];
      const gw = g[0].length;
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < gw; c++) {
          if (g[r][c] === "1") {
            const px = cx + c * 2, py = cy + r * 2;
            buf[py * N + px] = DIGIT_DARK;
            buf[py * N + px + 1] = DIGIT_DARK;
            buf[(py + 1) * N + px] = DIGIT_DARK;
            buf[(py + 1) * N + px + 1] = DIGIT_DARK;
          }
        }
      }
      cx += (gw + 1) * 2;
    }
    // tiny degree circle & C indicator
    const dx = x0 + 39, dyC = y0 + 5;
    buf[dyC * N + dx] = DIGIT_DARK;
    buf[dyC * N + dx + 1] = DIGIT_DARK;
    buf[(dyC + 2) * N + dx + 2] = DIGIT_DARK;
    buf[(dyC + 2) * N + dx + 3] = DIGIT_DARK;
    buf[(dyC + 3) * N + dx + 2] = DIGIT_DARK;
    buf[(dyC + 4) * N + dx + 2] = DIGIT_DARK;
    buf[(dyC + 5) * N + dx + 2] = DIGIT_DARK;
    buf[(dyC + 5) * N + dx + 3] = DIGIT_DARK;
  }

  function drawArcWave(buf, ox, oy, rad, halfAng, thick, colRamp, bright) {
    const steps = Math.max(18, Math.ceil(rad * halfAng * 4));
    for (let s = 0; s <= steps; s++) {
      const a = -halfAng + (2 * halfAng * s) / steps;
      const edgeFade = 1 - Math.abs(s / steps * 2 - 1);
      const px = ox + Math.cos(a) * rad;
      const py = oy + Math.sin(a) * rad;
      const tMax = thick * (0.55 + 0.55 * edgeFade);
      for (let ry = -Math.ceil(tMax + 1); ry <= Math.ceil(tMax + 1); ry++) {
        for (let rx = -Math.ceil(tMax + 1); rx <= Math.ceil(tMax + 1); rx++) {
          const d = Math.hypot(rx, ry);
          const tx = Math.round(px + rx), ty = Math.round(py + ry);
          if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
          if (d <= tMax) {
            const lum = clamp(0.28 + 0.65 * (1 - d / (tMax + 0.3)) + bright * 0.25, 0, 1);
            buf[ty * N + tx] = pick(colRamp, lum, tx, ty, 0.22);
          } else if (d <= tMax + 1.0 && edgeFade > 0.2 && !buf[ty * N + tx]) {
            buf[ty * N + tx] = colRamp[0];
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const bob = Math.round(Math.sin(p * Math.PI * 2) * 1.8);
    // Double beep-pulse glow timing
    const beep = Math.max(0, Math.sin(p * Math.PI * 4)) * 0.7;

    out.fill(0);
    for (let y = 12; y < N - 10; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= N) continue;
      const dr = y * N, sr = sy * N;
      for (let x = 14; x < N - 14; x++) {
        const c = sprite[sr + x];
        if (c) out[dr + x] = c;
      }
    }

    drawLCD(out, bob, beep);

    // Status LED dot near top of head blinking soft mint-green
    const lx = 87, ly = 49 + bob;
    const ledC = beep > 0.35 ? LCD_GLOW[4] : beep > 0.15 ? LCD_GLOW[2] : LCD[1];
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 4) out[(ly + dy) * N + (lx + dx)] = d <= 1 ? ledC : LCD[0];
      }
    }

    // 3 expanding crisp curved IR measurement radio rings radiating right from nozzle tip!
    const ox = 119, oy = 57 + bob;
    for (let k = 0; k < 3; k++) {
      const phase = (p * 2 + k / 3) % 1;
      const rad = 11 + phase * 26;
      const fade = 1 - phase;
      const thick = 1.6 + fade * 1.4;
      if (fade > 0.08) {
        drawArcWave(out, ox, oy, rad, 0.56 + phase * 0.16, thick, WAVE, fade * 0.7);
      }
    }

    // Bright glint pulse right on the sensor tip lens
    if (beep > 0.2) {
      const gx = 129, gy = 57 + bob;
      const r = Math.round(2 + beep * 3);
      for (let d = -r; d <= r; d++) {
        out[gy * N + clamp(gx + d, 4, N - 5)] = WAVE[4];
        out[clamp(gy + d, 4, N - 5) * N + gx] = WAVE[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ear_thermometer_gun_hi;
},
function(){
const retro_pop_toaster_hi = (() => {
  // 焼きたて食パンのポップトースター　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.36) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const MINT = R("#1e4646", "#2e6865", "#468d86", "#6ab2a8", "#93d2c6", "#bae7dc", "#dcf4ee", "#f4fcfa");
  const CHROME = R("#222d3f", "#405168", "#6b8098", "#9cb0c4", "#cad7e4", "#ebf2f8", "#ffffff");
  const CRUST = R("#4d2010", "#753315", "#9d4a1b", "#c46825", "#de8a38");
  const CRUMB = R("#b86420", "#d47f2a", "#e89e3c", "#f6bd59", "#ffd87d", "#ffeca8", "#fff7d2");
  const RED_BTN = R("#5e1828", "#9c2838", "#d4444e", "#f26e72", "#ffaaa8");
  const FOOT = R("#171923", "#2b2f3f", "#495066");
  const SLOT = R("#12171e", "#1e2730", "#303d48");
  const STEAM = R("#c9d9e0", "#e6f0f3", "#f6fbfc", "#ffffff");
  const OUT_L = hex("#325d5b");
  const OUT_D = hex("#182530");
  const OUT_B = hex("#4c2313");

  // Helper to pre-bake a thick rounded-crown shokupan toast slice
  function bakeToast(w, h, flip) {
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        // classic puffy mountain-top shokupan bread slice silhouette
        const u = (x - w * 0.5) / (w * 0.44);
        let inside = false;
        let edgeDist = 99;
        if (y >= h * 0.36) {
          const hw = 0.84 - Math.max(0, (y - h * 0.72) / h) * 0.06;
          if (Math.abs(u) <= hw) {
            inside = true;
            edgeDist = (hw - Math.abs(u)) * w * 0.44;
          }
        } else {
          // rounded crown loaf top with plump side ears
          const c = Math.hypot(u / 0.94, (y - h * 0.40) / (h * 0.34));
          if (c <= 1.0) {
            inside = true;
            edgeDist = (1 - c) * 18;
          }
        }
        if (!inside) continue;
        const i = y * w + x;
        occ[i] = 1;
        // 3D golden-brown crust rim around top & sides
        const isCrust = edgeDist < 4.8 || y < 10;
        const pore = smoothNoise(x * 0.28 + (flip ? 7 : 0), y * 0.28);
        const fine = hash2(x * 2, y * 2);
        if (isCrust) {
          let l = 0.46 + (x < w * 0.45 ? 0.28 : -0.14) - (y > h * 0.5 ? 0.20 : 0) + (pore - 0.5) * 0.20;
          buf[i] = pick(CRUST, l, x, y, 0.28);
        } else {
          // golden toasted center with organic pan-browning gradient
          const cx0 = (x - w * 0.48) / (w * 0.38), cy0 = (y - h * 0.52) / (h * 0.38);
          const toastCenter = Math.max(0, 1 - Math.hypot(cx0, cy0 * 1.1));
          let l = 0.78 - toastCenter * 0.36 + (x < w * 0.42 ? 0.14 : -0.05);
          if (y < h * 0.30) l += 0.12;
          if (pore > 0.68 && fine > 0.35) l -= 0.20; // bread air pocket pores
          if (pore < 0.22) l += 0.08;
          // melty warm butter pat on front slice!
          if (!flip && Math.abs(x - w * 0.52) < 9 && Math.abs(y - h * 0.42) < 5.5) {
            const bq = Math.hypot((x - w * 0.52) / 9, (y - h * 0.42) / 5.5);
            if (bq < 0.85) l = 0.84 + (1 - bq) * 0.16;
          }
          buf[i] = pick(CRUMB, l, x, y, 0.28);
        }
      }
    }
    // outline toast
    const outB = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (occ[i]) { outB[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - w] || occ[i + w]) {
          outB[i] = y < h * 0.45 ? CRUST[1] : OUT_B;
        }
      }
    }
    return { buf: outB, w, h };
  }

  const toastBack = bakeToast(68, 56, true);
  const toastFront = bakeToast(72, 60, false);

  // Pre-bake retro mint toaster chassis (static front + curved top + chrome skirt + feet)
  const chassis = new Uint32Array(N * N);
  const chOcc = new Uint8Array(N * N);

  function inBody(x, y) {
    // slightly flared rounded vintage trapezoid box
    if (y < 60 || y > 134) return false;
    const t = (y - 60) / 74;
    const hw = 49 + t * 5.5;
    const dx = Math.abs(x - 79);
    // round top corners strongly, bottom softly
    const cr = y < 86 ? 20 : 10;
    const rx = hw - cr;
    if (dx > hw) return false;
    if (y < 60 + cr && dx > rx) {
      return Math.hypot(dx - rx, 60 + cr - y) <= cr;
    }
    if (y > 134 - cr && dx > rx) {
      return Math.hypot(dx - rx, y - (134 - cr)) <= cr;
    }
    return true;
  }

  // Rubber feet first (behind skirt slightly)
  for (const fx of [36, 122]) {
    for (let y = 132; y <= 142; y++) {
      for (let x = fx - 8; x <= fx + 8; x++) {
        const q = Math.hypot((x - fx) / 8.5, (y - 135) / 7.5);
        if (q <= 1.0) {
          chassis[y * N + x] = pick(FOOT, 0.55 - (y - 132) * 0.08 - (x - fx) * 0.04, x, y, 0.2);
          chOcc[y * N + x] = 1;
        }
      }
    }
  }

  for (let y = 58; y <= 136; y++) {
    for (let x = 22; x <= 140; x++) {
      if (!inBody(x, y)) continue;
      const i = y * N + x;
      chOcc[i] = 1;
      const t = (y - 60) / 74;
      const u = (x - 79) / (49 + t * 5.5);

      if (y >= 122) {
        // Lower polished brushed chrome skirt reflecting sky & ground
        const v = (y - 122) / 13;
        let m = 0.72 - v * 0.58 - u * 0.22;
        if (v > 0.28 && v < 0.44) m = 0.28; // dark horizon reflection band
        if (v < 0.22 && u < 0.4) m = 0.94;
        chassis[i] = pick(CHROME, m, x, y, 0.25);
      } else if (y < 76) {
        // Rounded top chrome deck rim + dual dark toaster slots
        const v = (y - 60) / 16;
        let m = 0.85 - v * 0.40 - u * 0.16;
        if (Math.abs(u) > 0.72 && v > 0.5) m -= 0.22;
        let col = pick(MINT, 0.55 + m * 0.45, x, y, 0.28);
        if (y >= 62 && y <= 65 && Math.abs(x - 79) < 35) col = SLOT[0];
        if (y >= 69 && y <= 73 && Math.abs(x - 79) < 39) col = SLOT[0];
        chassis[i] = col;
      } else {
        // Main painted pale-mint enameled housing with curved sunlit gloss!
        let l = 0.58 - u * 0.30 - (t - 0.25) * 0.32;
        // bright curved highlight streak left-front
        if (u > -0.78 && u < -0.45 && y > 78 && y < 120) l += 0.22;
        // retro ribbed horizontal chrome accent grooves
        if (y === 82 || y === 86 || y === 116) l = 0.92;
        if (y === 83 || y === 87 || y === 117) l = 0.22;
        // fine subtle enamel speckle
        l += (hash2(x, y) - 0.5) * 0.03;
        let col = pick(MINT, l, x, y, 0.34);
        // right-side recessed dark side bevel curve
        if (u > 0.78) col = pick(MINT, l - 0.22, x, y, 0.28);
        // subtle specular chrome rim band separating mint body from bottom chrome skirt
        if (y === 120) col = CHROME[6];
        if (y === 121) col = CHROME[1];
        chassis[i] = col;
      }
    }
  }

  // Front circular chrome browning dial (left side)
  const dcx = 56, dcy = 102;
  for (let y = dcy - 13; y <= dcy + 13; y++) {
    for (let x = dcx - 13; x <= dcx + 13; x++) {
      const r = Math.hypot(x - dcx, y - dcy);
      if (r <= 12.2 && r > 10.2) chassis[y * N + x] = MINT[0];
      else if (r <= 10.2) {
        const dx = (x - dcx) / 10.2, dy = (y - dcy) / 10.2;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const m = 0.25 + 0.72 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.7 * z);
        chassis[y * N + x] = pick(CHROME, m, x, y, 0.24);
        if (r > 7.5 && r < 9.5 && Math.abs(Math.sin(Math.atan2(dy, dx) * 12)) > 0.85) {
          chassis[y * N + x] = CHROME[1];
        }
      }
    }
  }
  // Dial notch indicator line pointing up-left
  for (let k = 2; k <= 7; k++) {
    chassis[(dcy - k) * N + (dcx - Math.round(k * 0.4))] = CHROME[0];
  }

  // Cherry-red rectangular pop/cancel button on front right
  const bx0 = 76, by0 = 96, bw = 13, bh = 11;
  for (let y = by0 - 1; y <= by0 + bh; y++) {
    for (let x = bx0 - 1; x <= bx0 + bw; x++) {
      if (x < bx0 || x >= bx0 + bw || y < by0 || y >= by0 + bh) {
        chassis[y * N + x] = MINT[0];
      } else {
        const v = (y - by0) / bh, u = (x - bx0) / bw;
        let l = 0.72 - v * 0.48 - u * 0.16;
        if (v < 0.25 && u < 0.7) l += 0.22;
        chassis[y * N + x] = pick(RED_BTN, l, x, y, 0.22);
      }
    }
  }
  // tiny indicator LED jewel beside red button
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) chassis[(101 + dy) * N + (96 + dx)] = (dx <= 0 && dy <= 0) ? hex("#ff9e8a") : RED_BTN[1];
    }
  }
  // vertical dark slot track on right edge for plunger lever
  for (let y = 78; y <= 118; y++) {
    chassis[y * N + 132] = SLOT[0];
    chassis[y * N + 133] = SLOT[1];
    chassis[y * N + 134] = MINT[0];
  }

  // Precompute selective outline on chassis
  const chOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (chOcc[i]) { chOut[i] = chassis[i]; continue; }
      if (chOcc[i - 1] || chOcc[i + 1] || chOcc[i - N] || chOcc[i + N]) {
        chOut[i] = y < 68 && x < 110 ? OUT_L : OUT_D;
      }
    }
  }

  function blitMasked(srcObj, dx, dy, clipY) {
    const { buf, w, h } = srcObj;
    const maxY = Math.min(N - 3, clipY);
    for (let y = 0; y < h; y++) {
      const ty = dy + y;
      if (ty < 3 || ty >= maxY) continue;
      for (let x = 0; x < w; x++) {
        const tx = dx + x;
        if (tx < 3 || tx > N - 4) continue;
        const c = buf[y * w + x];
        if (c) out[ty * N + tx] = c;
      }
    }
  }

  function steamWisp(cx, baseY, phase, amp) {
    const life = phase % 1;
    const rise = life * 26;
    const sx = cx + Math.sin(life * Math.PI * 2.5 + amp) * 4.5;
    const sy = baseY - rise;
    const r = (1 - Math.abs(life - 0.35) * 1.4) * 3.8;
    if (r < 0.9 || sy < 8) return;
    for (let y = Math.floor(sy - r - 1); y <= Math.ceil(sy + r + 1); y++) {
      for (let x = Math.floor(sx - r - 1); x <= Math.ceil(sx + r + 1); x++) {
        if (y < 6 || y > N - 6 || x < 6 || x > N - 6) continue;
        const d = Math.hypot((x - sx) / r, (y - sy) / (r * 1.35));
        if (d < 0.85 && !out[y * N + x]) {
          out[y * N + x] = d < 0.42 ? STEAM[3] : d < 0.68 ? STEAM[2] : STEAM[0];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Start frame 0 popped UP warmly so golden toast & steam shine immediately!
    const p = ((t / 48) + 0.32) % 1;
    let pop = 0;
    if (p < 0.14) {
      const k = p / 0.14;
      pop = k * k * (3 - 2 * k) * 1.14; // springy pop overshoot!
    } else if (p < 0.24) {
      const k = (p - 0.14) / 0.10;
      pop = 1.14 - k * 0.14;
    } else if (p < 0.78) {
      pop = 1.0 + Math.sin((p - 0.24) / 0.54 * Math.PI * 2) * 0.04;
    } else {
      const k = (p - 0.78) / 0.22;
      pop = 1.0 - k * k * (3 - 2 * k);
    }

    const lift = Math.round(pop * 28);
    const chBounce = p > 0.05 && p < 0.18 ? -1 : p > 0.78 && p < 0.90 ? 1 : 0;

    out.fill(0);
    // Draw back & front golden toasted bread emerging from toaster slots
    blitMasked(toastBack, 38, 56 - Math.round(lift * 0.94), 76 + chBounce);
    blitMasked(toastFront, 54, 59 - lift, 80 + chBounce);

    // Draw toaster chassis shifted down 6px to frame tall popped toast cleanly!
    for (let y = 62; y < 152; y++) {
      const sy = y - 6 - chBounce;
      if (sy < 0 || sy >= N) continue;
      const dr = y * N, sr = sy * N;
      for (let x = 22; x < 145; x++) {
        const c = chOut[sr + x];
        if (c) out[dr + x] = c;
      }
    }

    // Animated side plunger handle knob descending / popping up in sync
    const leverY = 118 - Math.round(pop * 27) + chBounce;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -3; dx <= 12; dx++) {
        const px = 132 + dx, py = leverY + dy;
        const q = Math.hypot((dx - 4.5) / 7.5, dy / 4.2);
        if (q <= 1.0) {
          out[py * N + px] = pick(CHROME, 0.85 - (dy + 4) * 0.08, px, py, 0.2);
        } else if (q <= 1.25) {
          out[py * N + px] = OUT_D;
        }
      }
    }

    // Soft steam wisps curling gently up from the warm golden toast
    if (pop > 0.35) {
      const topY = 48 - lift;
      steamWisp(68, topY, p * 2.0, 0.0);
      steamWisp(90, topY - 4, p * 2.0 + 0.33, 1.8);
      steamWisp(106, topY + 2, p * 2.0 + 0.66, 3.6);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return retro_pop_toaster_hi;
},
function(){
const bamboo_water_pistol_hi = (() => {
  // 竹筒の水鉄砲遊び　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.36) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const BAMBOO = R("#1c3515", "#2d521e", "#447227", "#619131", "#82b03d", "#a5cb54", "#cae372", "#e7f5a3");
  const NODE = R("#382b15", "#5a4620", "#82692e", "#ae9145", "#d4b86a", "#eed796");
  const PITH = R("#614722", "#8e6b35", "#bd9550", "#e2c27e", "#f7e3b1");
  const WOOD = R("#402814", "#664021", "#8e5c31", "#b57e46", "#d9a96c", "#f0cf99");
  const WATER = R("#0e4a7d", "#1870ad", "#2c9cd6", "#58c4f0", "#96e0fc", "#d4f5ff", "#ffffff");
  const OUT_G = hex("#182c14");
  const OUT_L = hex("#365922");
  const OUT_W = hex("#11416c");

  // Axis from barrel back (bx, by) to front nozzle (nx, ny)
  const bx = 46, by = 112;
  const nx = 96, ny = 70;
  const dx = nx - bx, dy = ny - by;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  // perpendicular pointing upper-left (lit side)
  const px = uy, py = -ux;

  // Draw cylinder helper in local barrel coordinates (s along axis, r perpendicular)
  function drawBambooBarrel(buf, occ, sx0, sy0) {
    const rad = 14.5;
    for (let y = 34; y < N - 14; y++) {
      for (let x = 18; x < 126; x++) {
        const vx = x - sx0, vy = y - sy0;
        const s = vx * ux + vy * uy;
        const r = vx * px + vy * py;
        if (s < -6 || s > len + 6) continue;
        // Slight raised bulge at two natural bamboo node joints
        const n1 = Math.exp(-Math.pow((s - 18) / 3.8, 2));
        const n2 = Math.exp(-Math.pow((s - 50) / 3.8, 2));
        const localR = rad + (n1 + n2) * 2.8;
        // Check end cut ellipses
        if (s < 0) {
          const cap = Math.hypot(s / 5.2, r / localR);
          if (cap > 1.0) continue;
          const lum = 0.25 + 0.55 * (r / localR + 1) * 0.5;
          buf[y * N + x] = pick(BAMBOO, lum * 0.55, x, y, 0.28);
          occ[y * N + x] = 1;
          continue;
        }
        if (s > len - 4) {
          // angled cut front hollow mouth showing golden inner pith rim & dark water hole
          const ds = (s - len) / 5.8;
          const dr = r / (localR - 0.6);
          const cap = Math.hypot(ds, dr);
          if (cap <= 1.0) {
            if (cap < 0.58) {
              buf[y * N + x] = WATER[0];
            } else {
              const pLum = clamp(0.45 + 0.48 * dr - ds * 0.25, 0, 1);
              buf[y * N + x] = pick(PITH, pLum, x, y, 0.28);
            }
            occ[y * N + x] = 2;
            continue;
          }
          if (s > len) continue;
        }
        if (Math.abs(r) > localR) continue;
        const nr = r / localR;
        const nz = Math.sqrt(Math.max(0, 1 - nr * nr));
        // Longitudinal organic bamboo fiber streaks running along s!
        const fiber = smoothNoise(r * 0.95 + 4, s * 0.12);
        const fineF = hash2(Math.round(r * 3), Math.round(s * 0.4));
        let lum = 0.22 + 0.62 * Math.max(0, 0.52 * nr + 0.72 * nz) + (fiber - 0.5) * 0.18 + (fineF - 0.5) * 0.05;
        // Waxy specular streak along upper sunlit ridge
        if (nr > 0.34 && nr < 0.58) lum += 0.18;
        // Warm nodal ring ridge coloring & crisp shadow groove
        const nearNode = Math.max(n1, n2);
        let col;
        if (nearNode > 0.48) {
          const isGroove = Math.abs(s - 18) < 1.1 || Math.abs(s - 50) < 1.1;
          if (isGroove) {
            col = NODE[0];
          } else {
            col = pick(NODE, lum * 0.92, x, y, 0.28);
          }
        } else {
          col = pick(BAMBOO, lum, x, y, 0.32);
        }
        buf[y * N + x] = col;
        occ[y * N + x] = 1;
      }
    }
  }

  // Draw bamboo plunger rod + turned wooden push knob at bottom-left
  function drawPlunger(buf, occ, sx0, sy0, pushDist) {
    const startS = -28 + pushDist;
    const endS = 4 + pushDist;
    for (let y = 85; y < N - 8; y++) {
      for (let x = 10; x < 75; x++) {
        const vx = x - sx0, vy = y - sy0;
        const s = vx * ux + vy * uy;
        const r = vx * px + vy * py;
        // Rod shaft
        if (s >= startS + 6 && s <= endS && Math.abs(r) <= 5.0) {
          const nr = r / 5.0;
          const lum = clamp(0.32 + 0.52 * nr + 0.3 * Math.sqrt(1 - nr * nr), 0, 1);
          buf[y * N + x] = pick(WOOD, lum, x, y, 0.26);
          occ[y * N + x] = 3;
        }
        // Round ergonomic end grip ball/disc
        const ds = (s - startS) / 7.2, dr = r / 8.8;
        const q = Math.hypot(ds, dr);
        if (q <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - q * q));
          const lum = clamp(0.24 + 0.55 * dr + 0.45 * z - 0.12 * ds, 0, 1);
          buf[y * N + x] = pick(WOOD, lum, x, y, 0.26);
          occ[y * N + x] = 3;
        }
      }
    }
  }

  function addOutline(src, occ, dst) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) { dst[i] = src[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          dst[i] = (y < 92 && x < 92) ? OUT_L : OUT_G;
        }
      }
    }
  }

  function drawDrop(buf, cx, cy, rx0, ry0, rot) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const pad = Math.ceil(Math.max(rx0, ry0) + 2);
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
        if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
        const lx = (dx * cr + dy * sr) / rx0;
        const ly = (-dx * sr + dy * cr) / ry0;
        const d = Math.hypot(lx, ly);
        if (d <= 1.0) {
          let lum = 0.45 + 0.50 * (1 - d) - ly * 0.25 - lx * 0.15;
          if (Math.hypot(lx + 0.3, ly + 0.35) < 0.32) lum = 1.0;
          buf[ty * N + tx] = pick(WATER, lum, tx, ty, 0.24);
        } else if (d <= 1.28 && !buf[ty * N + tx]) {
          buf[ty * N + tx] = OUT_W;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    // Rhythmic pump cycle: push IN firmly to squirt stream, slowly pull back
    const pushPhase = (p * 2) % 1;
    const push = pushPhase < 0.42
      ? Math.sin((pushPhase / 0.42) * Math.PI * 0.5)
      : 1 - Math.pow((pushPhase - 0.42) / 0.58, 1.3);
    const pushDist = push * 13;
    const recoil = Math.round(push * 2.2);
    const sx0 = bx - ux * recoil, sy0 = by - uy * recoil;

    const raw = new Uint32Array(N * N);
    const occ = new Uint8Array(N * N);
    out.fill(0);

    drawPlunger(raw, occ, sx0, sy0, pushDist);
    drawBambooBarrel(raw, occ, sx0, sy0);
    addOutline(raw, occ, out);

    // Glistening crystal water stream arc shooting out from upper-right bamboo mouth!
    const jetX = sx0 + ux * (len + 2);
    const jetY = sy0 + uy * (len + 2);
    const streamLife = 1.0;
    const segs = 32;
    for (let k = 0; k < segs; k++) {
      const f = k / (segs - 1);
      const wave = ((p * 4 - f * 1.4) % 1 + 1) % 1;
      const gap = Math.sin(wave * Math.PI * 2);
      const sx = jetX + f * 38;
      const sy = jetY - Math.sin(f * Math.PI * 0.85) * 29 + f * f * 36 + Math.sin(f * 14 - p * Math.PI * 8) * 1.2;
      if (sx > N - 12 || sy < 14 || sy > N - 14) continue;
      // continuous tight stream near mouth, breaking into sparkling droplets at right arc!
      if (f < 0.62) {
        const rad = 4.2 - f * 1.8 + gap * 0.7;
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -6; dx <= 6; dx++) {
            const d = Math.hypot(dx, dy);
            const tx = Math.round(sx + dx), ty = Math.round(sy + dy);
            if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
            if (d <= rad) {
              const lum = clamp(0.45 + 0.55 * (1 - d / rad) - dy * 0.14 + (gap > 0.45 ? 0.25 : 0), 0, 1);
              out[ty * N + tx] = pick(WATER, lum, tx, ty, 0.22);
            } else if (d <= rad + 1.05 && !out[ty * N + tx]) {
              out[ty * N + tx] = OUT_W;
            }
          }
        }
      } else if (k % 3 === 0 || (k % 2 === 0 && push > 0.4)) {
        const dr = 2.4 + (1 - f) * 2.2;
        drawDrop(out, sx, sy, dr * 1.25, dr * 0.9, 0.7 + f * 0.6);
      }
    }

    // Extra splashing droplets falling sparkling down on right side
    for (let d = 0; d < 6; d++) {
      const ph = (p * 2 + d * 0.17) % 1;
      const dxp = jetX + 28 + d * 3.8 + ph * 14;
      const dyp = jetY - 12 + (d % 3) * 6 + ph * ph * 56;
      if (dxp < N - 8 && dyp < N - 10 && dyp > 12) {
        const sizeR = 1.6 + (1 - ph) * 2.2;
        drawDrop(out, dxp, dyp, sizeR, sizeR * 1.25, 0.2);
      }
    }

    // Crisp splash crown right at mouth lip when pushing
    if (push > 0.25) {
      drawDrop(out, jetX + 5, jetY - 7, 2.0, 1.8, -0.5);
      drawDrop(out, jetX + 10, jetY + 5, 1.7, 1.7, 0.4);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_water_pistol_hi;
},
function(){
const rattan_peacock_chair_hi = (() => {
  // 孔雀背もたれのラタン編み椅子　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const RATTAN = R("#36180b", "#542712", "#783c1a", "#9e5623", "#c3762e", "#e0993e", "#f4be62", "#ffe090", "#fff1bf");
  const CUSH = R("#6e656c", "#958a8a", "#b9afa9", "#d6cfc7", "#ece7e0", "#f7f5f0", "#ffffff");
  const OUT_L = hex("#582e14");
  const OUT_D = hex("#2d140a");

  const chairBuf = new Uint32Array(N * N);
  const chairOcc = new Uint8Array(N * N);

  function paintReed(x, y, nx, ny, lit, phase, widthScale = 1) {
    const weave = Math.sin(phase * Math.PI * 2);
    const l = clamp(lit + weave * 0.14 - (nx * 0.14 + ny * 0.16) + (hash2(x, y) - 0.5) * 0.05, 0, 1);
    return pick(RATTAN, l, x, y, 0.30);
  }

  // Build ornate fan backrest (centered at 82, 76, fanning upward like peacock feathers!)
  const fx = 82, fy = 78;
  for (let y = 16; y <= 146; y++) {
    for (let x = 20; x <= 144; x++) {
      const i = y * N + x;
      const dx = x - fx, dy = y - fy;
      const r = Math.hypot(dx / 55, dy / 58);
      const ang = Math.atan2(dy, dx); // -PI..0 is upper fan

      // 1) Soaring peacock fan backrest (above seat horizon y <= 92)
      if (y <= 92 && r <= 1.02) {
        const outerRim = r >= 0.90;
        const innerRing1 = Math.abs(r - 0.72) < 0.055;
        const innerRing2 = Math.abs(r - 0.50) < 0.055;
        const innerRing3 = Math.abs(r - 0.34) < 0.045;
        // radial fan spokes
        const spokeAng = ((ang + Math.PI * 2) / (Math.PI / 13));
        const spokeDist = Math.abs(spokeAng - Math.round(spokeAng));
        const onSpoke = spokeDist < (0.14 + (1 - r) * 0.08);
        // decorative criss-cross lattice arcs in outer band & dense reed backing behind seat!
        const diag1 = Math.abs(Math.sin((ang * 13 + r * 11)));
        const diag2 = Math.abs(Math.sin((ang * 13 - r * 11)));
        const onLattice = r > 0.72 && r < 0.90 && (diag1 > 0.74 || diag2 > 0.74);
        const onTightWeave = r < 0.50 && (diag1 > 0.36 || diag2 > 0.36);
        const backFill = r < 0.34;
        // middle arched keyhole ovals open to background!
        const keyhole = r >= 0.50 && r <= 0.72 && !onSpoke && Math.abs(spokeAng - Math.round(spokeAng)) > 0.16;

        if (outerRim) {
          // thick braided outer halo rim catching sunlit top-left sheen
          const braid = Math.sin(ang * 42 + r * 28);
          const l = 0.42 + (y < 48 ? 0.34 : 0.08) - (dx / 55) * 0.22 + braid * 0.16;
          chairBuf[i] = pick(RATTAN, l, x, y, 0.28);
          chairOcc[i] = 1;
        } else if (innerRing1 || innerRing2 || innerRing3) {
          const l = 0.44 + (y < 52 ? 0.26 : 0.04) - (dx / 55) * 0.18 + Math.sin(ang * 56) * 0.12;
          chairBuf[i] = pick(RATTAN, l, x, y, 0.28);
          chairOcc[i] = 1;
        } else if (onSpoke || onLattice || onTightWeave || backFill || (!keyhole && r < 0.56)) {
          const rib = onSpoke ? 0.14 : -0.05;
          const l = 0.36 + rib + (1 - r) * 0.10 - (dx / 55) * 0.20 + (dy < -25 ? 0.18 : 0);
          chairBuf[i] = paintReed(x, y, dx / 55, dy / 58, l, r * 14 + ang * 2.5);
          chairOcc[i] = 1;
        }
      }

      // 2) Flared woven hourglass pedestal base (y: 92..144)
      if (y >= 92 && y <= 144) {
        const t = (y - 92) / 52;
        // graceful hourglass waist curve
        const hw = 34 - Math.sin(t * Math.PI * 0.92) * 8 + t * t * 6;
        if (Math.abs(dx) <= hw) {
          const u = dx / hw;
          // dark shadow recess right under seat lip
          const shadow = t < 0.16 ? 0.35 + t * 3 : 1.0;
          const hBand = Math.sin(y * 0.95);
          const diagA = Math.sin((dx + y) * 0.35);
          const diagB = Math.sin((dx - y) * 0.35);
          const cross = t > 0.20 && t < 0.85 && (Math.abs(diagA) > 0.72 || Math.abs(diagB) > 0.72);
          // solid rim bands top & bottom
          const isRim = t < 0.08 || t > 0.88;
          let lum = (0.50 - Math.abs(u) * 0.28 - u * 0.16 + hBand * 0.08) * shadow;
          if (isRim) lum = (0.58 - u * 0.20 + Math.sin(dx * 0.7) * 0.14) * shadow;
          else if (cross) lum += 0.12;
          else lum -= 0.16; // recessed weave backing
          chairBuf[i] = pick(RATTAN, lum, x, y, 0.30);
          chairOcc[i] = 1;
        }
      }
    }
  }

  // Sculpted curving armrests sweeping smoothly down from fan waist to front seat corners!
  function drawTubeArm(side) {
    const steps = 60;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const ax = fx + side * (50 - f * 11 + Math.sin(f * Math.PI) * 5);
      const ay = 78 + f * 22 + Math.sin(f * Math.PI) * -5;
      const tr = 4.6 + Math.sin(f * Math.PI) * 0.8;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= tr) {
            const px = Math.round(ax + dx), py = Math.round(ay + dy);
            const z = Math.sqrt(Math.max(0, 1 - (d / tr) * (d / tr)));
            const wrap = Math.sin(f * 26 + dx * 0.35);
            const l = 0.24 + 0.56 * z - dy * 0.06 - side * 0.08 + wrap * 0.09;
            chairBuf[py * N + px] = pick(RATTAN, l, px, py, 0.24);
            chairOcc[py * N + px] = 1;
          }
        }
      }
    }
  }
  drawTubeArm(-1);
  drawTubeArm(1);

  // Braided woven rim lip across front edge of seat
  for (let x = 44; x <= 120; x++) {
    const u = (x - fx) / 38;
    const ey = Math.round(97 + (1 - u * u) * 5);
    for (let dy = -4; dy <= 4; dy++) {
      const wrap = Math.sin(x * 0.65 + dy * 0.4);
      const l = 0.46 - dy * 0.08 - u * 0.16 + wrap * 0.14;
      chairBuf[(ey + dy) * N + x] = pick(RATTAN, l, x, ey + dy, 0.24);
      chairOcc[(ey + dy) * N + x] = 1;
    }
  }

  // Selective outline around rattan chair
  const chOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (chairOcc[i]) { chOut[i] = chairBuf[i]; continue; }
      if (chairOcc[i - 1] || chairOcc[i + 1] || chairOcc[i - N] || chairOcc[i + N]) {
        chOut[i] = (y < 62 && x < 115) ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const puff = Math.sin(p * Math.PI * 2);
    const glintX = 36 + p * 96;

    out.set(chOut);

    // Subtle warm sunlit sparkle sweeping gently across upper braided rattan fan rim
    for (let y = 18; y < 58; y++) {
      for (let x = 28; x < 136; x++) {
        const i = y * N + x;
        if (!chairOcc[i]) continue;
        const d = Math.hypot((x - glintX) / 14, (y - (32 + Math.abs(x - fx) * 0.22)) / 9);
        if (d < 1.0 && Math.abs(Math.hypot((x - fx) / 55, (y - fy) / 58) - 0.94) < 0.07) {
          out[i] = d < 0.42 ? RATTAN[8] : RATTAN[7];
        }
      }
    }

    // Plump tufted cream-white cushion bouncing softly inside seat! (strict integer coords!)
    const cLift = Math.round(puff * 2.2);
    const cRx = Math.round(33 - puff * 1.1);
    const cRy = Math.round(12 + puff * 1.2);
    const cCx = fx, cCy = 90 - cLift;
    for (let y = cCy - cRy - 2; y <= cCy + cRy + 2; y++) {
      for (let x = cCx - cRx - 2; x <= cCx + cRx + 2; x++) {
        if (x < 6 || x > N - 7 || y < 6 || y > N - 7) continue;
        const dx = (x - cCx) / cRx, dy = (y - cCy) / cRy;
        const d = Math.hypot(dx, dy);
        if (d <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          // subtle dimpled linen tuft at center
          const tuft = Math.hypot(dx * 2.6, (dy + 0.1) * 2.6);
          const crease = tuft < 1.0 ? (1 - tuft) * 0.22 : 0;
          const linen = (x + y) % 4 === 0 ? -0.025 : 0;
          let lum = 0.28 + 0.72 * Math.max(0, -0.35 * dx - 0.55 * dy + 0.74 * z) - crease + linen;
          // piping cord rim along lower lip
          if (d > 0.88 && dy > 0) lum -= 0.20;
          out[y * N + x] = pick(CUSH, lum, x, y, 0.28);
        } else if (d <= 1.10) {
          out[y * N + x] = OUT_D;
        }
      }
    }
    // Cute soft button center dimple
    out[(cCy - 1) * N + cCx] = CUSH[1];
    out[(cCy - 1) * N + cCx + 1] = CUSH[2];
    out[cCy * N + cCx] = CUSH[2];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rattan_peacock_chair_hi;
},
function(){
const newton_cradle_desk_hi = (() => {
  // カチカチ揺れるニュートン振り子　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.30) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const WOOD = R("#2d180e", "#4a2815", "#6c3b1e", "#8e5128", "#b26d38", "#cf8c4e", "#e6b072");
  const STEEL = R("#202938", "#3a4a62", "#5c718c", "#8399b4", "#aec0d4", "#d4e1ee", "#eef5fa", "#ffffff");
  const BRASS = R("#4d2f0e", "#8a5a18", "#c48d2a", "#e8c052", "#fff0a6");
  const WARM_R = hex("#9d6336");
  const STRING_C = hex("#95a8be");
  const OUT_D = hex("#1b2130");
  const OUT_W = hex("#2e180d");
  const SPARK = R("#8cd9ff", "#d4f2ff", "#ffffff");

  const baseBuf = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);

  function drawTube(ax, ay, bx, by, rad, buf, occ) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(ax, bx) - rad - 2);
    const maxX = Math.ceil(Math.max(ax, bx) + rad + 2);
    const minY = Math.floor(Math.min(ay, by) - rad - 2);
    const maxY = Math.ceil(Math.max(ay, by) + rad + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1);
        const cx = ax + dx * t, cy = ay + dy * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= rad) {
          const z = Math.sqrt(Math.max(0, 1 - (d / rad) * (d / rad)));
          const n = ((x - cx) * -0.5 + (y - cy) * -0.6) / rad;
          const lum = clamp(0.28 + 0.56 * z + 0.42 * n, 0, 1);
          buf[y * N + x] = pick(STEEL, lum, x, y, 0.22);
          occ[y * N + x] = 1;
        }
      }
    }
  }

  // Back inverted-U tubular chrome rail (slightly up-right for 3D depth)
  drawTube(40, 114, 40, 44, 3.0, baseBuf, baseOcc);
  drawTube(40, 44, 48, 36, 3.0, baseBuf, baseOcc);
  drawTube(48, 36, 122, 36, 3.0, baseBuf, baseOcc);
  drawTube(122, 36, 130, 44, 3.0, baseBuf, baseOcc);
  drawTube(130, 44, 130, 114, 3.0, baseBuf, baseOcc);

  // Wooden walnut desk plinth with beveled top surface & front face
  for (let y = 109; y <= 134; y++) {
    for (let x = 22; x <= 142; x++) {
      if (y <= 118) {
        // perspective top face
        const t = (y - 109) / 9;
        const inset = (1 - t) * 7;
        if (x < 22 + inset || x > 142 - inset) continue;
        const grain = smoothNoise(x * 0.14, y * 0.85);
        let l = 0.68 - t * 0.18 + (grain - 0.5) * 0.24;
        // soft reflection shadow ellipses cast by spheres onto glossy wood top
        for (let k = 0; k < 5; k++) {
          const sx = 52 + k * 15;
          if (Math.hypot((x - sx) / 7, (y - 114) / 3) < 1) l -= 0.24;
        }
        baseBuf[y * N + x] = pick(WOOD, l, x, y, 0.28);
        baseOcc[y * N + x] = 2;
      } else if (y <= 130) {
        // front vertical face
        const v = (y - 118) / 12;
        const grain = smoothNoise(x * 0.12 + 3, y * 0.72);
        let l = 0.48 - v * 0.24 - (x > 110 ? 0.12 : 0) + (grain - 0.5) * 0.22;
        if (y === 119) l += 0.18; // sharp sunlit bevel lip
        if (y === 130) l -= 0.16;
        baseBuf[y * N + x] = pick(WOOD, l, x, y, 0.28);
        baseOcc[y * N + x] = 2;
      }
    }
  }
  // Tiny brass nameplate centered on front wood panel
  for (let y = 122; y <= 126; y++) {
    for (let x = 73; x <= 91; x++) {
      const border = y === 122 || y === 126 || x === 73 || x === 91;
      baseBuf[y * N + x] = border ? BRASS[1] : pick(BRASS, 0.72 - (y - 122) * 0.12 - (x - 73) * 0.015, x, y, 0.2);
    }
  }
  // Small dark rubber bun feet under plinth corners
  for (const fx of [31, 133]) {
    for (let y = 131; y <= 135; y++) {
      for (let x = fx - 6; x <= fx + 6; x++) {
        if (Math.hypot((x - fx) / 6.5, (y - 131) / 4.2) <= 1) {
          baseBuf[y * N + x] = y < 133 ? WOOD[1] : WOOD[0];
          baseOcc[y * N + x] = 2;
        }
      }
    }
  }

  // Front inverted-U chrome frame slightly lower-left for depth
  drawTube(30, 117, 30, 50, 3.3, baseBuf, baseOcc);
  drawTube(30, 50, 38, 42, 3.3, baseBuf, baseOcc);
  drawTube(38, 42, 112, 42, 3.3, baseBuf, baseOcc);
  drawTube(112, 42, 120, 50, 3.3, baseBuf, baseOcc);
  drawTube(120, 50, 120, 117, 3.3, baseBuf, baseOcc);

  // Small metallic collar mounts where tubes enter wooden deck
  for (const [mx, my] of [[30, 116], [120, 116], [40, 112], [130, 112]]) {
    for (let y = my - 2; y <= my + 2; y++) {
      for (let x = mx - 5; x <= mx + 5; x++) {
        if (Math.abs(y - my) < 2.2) {
          baseBuf[y * N + x] = pick(STEEL, 0.65 - (x - mx) * 0.08, x, y, 0.2);
          baseOcc[y * N + x] = 1;
        }
      }
    }
  }

  // Precompute selective outline on static base/frame
  const baseOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (baseOcc[i]) { baseOut[i] = baseBuf[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        const isWood = baseOcc[i - 1] === 2 || baseOcc[i + 1] === 2 || baseOcc[i - N] === 2 || baseOcc[i + N] === 2;
        baseOut[i] = isWood ? OUT_W : OUT_D;
      }
    }
  }

  function drawLine(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= steps; s++) {
      const tx = Math.round(x0 + (x1 - x0) * (s / steps));
      const ty = Math.round(y0 + (y1 - y0) * (s / steps));
      if (tx >= 3 && tx < N - 3 && ty >= 3 && ty < N - 3) {
        out[ty * N + tx] = col;
      }
    }
  }

  function drawChromeBall(cx, cy, rad) {
    const r = Math.ceil(rad + 1.2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
        if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
        const d = Math.hypot(dx, dy);
        if (d <= rad) {
          const nx = dx / rad, ny = dy / rad;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          // classic mirror-chrome horizon reflection band!
          let col;
          if (Math.hypot(nx + 0.34, ny + 0.38) < 0.28) {
            col = STEEL[7]; // pure specular sky glint
          } else if (ny < -0.15) {
            col = pick(STEEL, clamp(0.68 - ny * 0.32 - nx * 0.16, 0, 1), tx, ty, 0.22);
          } else if (ny < 0.12) {
            col = pick(STEEL, 0.12 + nz * 0.18, tx, ty, 0.22); // dark horizon band
          } else if (ny < 0.55) {
            col = pick(STEEL, 0.42 + (ny - 0.12) * 0.85, tx, ty, 0.22);
          } else {
            col = ny > 0.72 && Math.abs(nx) < 0.5 ? WARM_R : STEEL[2]; // subtle walnut bounce!
          }
          if (d > rad - 1.1) col = STEEL[0];
          out[ty * N + tx] = col;
        } else if (d <= rad + 1.0) {
          out[ty * N + tx] = OUT_D;
        }
      }
    }
    // little silver top mounting ring eyelet
    out[Math.round(cy - rad - 1) * N + Math.round(cx)] = STEEL[5];
  }

  // Ball rest centers: 5 steel spheres spaced tightly (radius 7.5, spacing 15)
  const restXs = [50, 65, 80, 95, 110];
  const pivotY = 40;
  const ropeL = 56;
  const maxAng = 0.62;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Start frame 0 mid-swing so kinetic pendulum motion reads immediately!
    const ph = ((t / 48) + 0.85) % 1;
    const sWave = Math.sin(ph * Math.PI * 2);
    // crisp pendulum transfer: left sphere swings left when sWave < 0, right sphere swings right when sWave > 0
    const angL = sWave < 0 ? sWave * maxAng : 0;
    const angR = sWave > 0 ? sWave * maxAng : 0;

    out.set(baseOut);

    // Draw suspension strings first (front + back rails!)
    const pos = [];
    for (let k = 0; k < 5; k++) {
      const ang = k === 0 ? angL : k === 4 ? angR : 0;
      const bx = restXs[k] + Math.sin(ang) * ropeL;
      const by = pivotY + Math.cos(ang) * ropeL;
      pos.push([bx, by]);
      // dual V wires anchored to back & front horizontal rails
      drawLine(restXs[k] + 5, 36, bx, by - 7.5, STRING_C);
      drawLine(restXs[k] - 5, 42, bx, by - 7.5, STEEL[5]);
    }

    // Draw 5 mirror-chrome steel spheres
    for (let k = 0; k < 5; k++) {
      drawChromeBall(pos[k][0], pos[k][1], 7.4);
    }

    // Crisp clack spark right at impact frames (ph near 0 or 0.5)!
    if (t <= 2 || t >= 46 || (t >= 23 && t <= 25)) {
      const sx = t <= 2 || t >= 46 ? 57.5 : 102.5;
      const sy = pivotY + ropeL;
      for (let d = -4; d <= 4; d++) {
        out[(sy + d) * N + Math.round(sx)] = Math.abs(d) < 2 ? SPARK[2] : SPARK[0];
        out[sy * N + Math.round(sx + d)] = Math.abs(d) < 2 ? SPARK[2] : SPARK[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return newton_cradle_desk_hi;
},
function(){
const portable_cassette_deck_hi = (() => {
  // 窓からテープ回る携帯カセット機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.30) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const SILVER = R("#38465c", "#586b84", "#8196b0", "#abbccb", "#d0dce8", "#ecf2f8", "#ffffff");
  const NAVY = R("#111b32", "#1c2c4d", "#29406b", "#3a578b", "#5173aa", "#7194c7");
  const GLASS = R("#0e131e", "#1a2436", "#2b3b54", "#465e7e", "#7693b5");
  const TAPE_LBL = R("#7a2e16", "#b84c20", "#df732b", "#f5a54a", "#ffd080");
  const REEL = R("#707e94", "#a8b6c8", "#dae3ee", "#ffffff");
  const BTN_R = R("#611728", "#a12938", "#d94650", "#f77c7f", "#ffbab9");
  const NOTE_Y = R("#945911", "#df9a20", "#ffd647", "#fff7a8");
  const NOTE_B = R("#1b4c80", "#2f7ac2", "#5eb5f5", "#bae6ff");
  const NOTE_P = R("#7a2351", "#c23b78", "#f26ba4", "#ffc2dc");
  const OUT_L = hex("#36455d");
  const OUT_D = hex("#141b2c");

  const body = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  // Top physical mechanical deck buttons (play/rew/ff/eject)
  for (const [bx, bw, bh, isRed] of [[39, 13, 6, true], [55, 13, 5, false], [71, 13, 5, false], [108, 16, 5, false]]) {
    for (let y = 50 - bh; y <= 52; y++) {
      for (let x = bx; x <= bx + bw; x++) {
        const l = 0.72 - (y - (50 - bh)) * 0.08;
        body[y * N + x] = isRed ? pick(BTN_R, l, x, y, 0.2) : pick(SILVER, l, x, y, 0.2);
        occ[y * N + x] = 1;
      }
    }
  }

  // Main rounded rectangular brushed silver & navy cassette player body
  for (let y = 50; y <= 140; y++) {
    for (let x = 24; x <= 140; x++) {
      if (!inRoundRect(x, y, 24, 50, 140, 140, 11)) continue;
      const i = y * N + x;
      occ[i] = 1;
      const u = (x - 82) / 58, v = (y - 95) / 45;
      // brushed aluminum vertical grain
      const brush = (hash2(x, 7) - 0.5) * 0.05 + (hash2(x, y) - 0.5) * 0.025;
      if (x < 50 || y < 58 || y > 132 || x > 133) {
        // Anodized silver chassis frame
        let l = 0.72 - u * 0.20 - v * 0.26 + brush;
        if (x < 34 && y < 120) l += 0.14; // bright left bevel
        if (y === 50 || y === 51) l = 0.96;
        if (y > 134) l -= 0.22;
        body[i] = pick(SILVER, l, x, y, 0.28);
      } else {
        // Deep navy blue face door
        let l = 0.52 - u * 0.24 - v * 0.22 + brush * 0.7;
        // crisp metallic trim groove bordering navy face
        if (x === 50 || x === 133 || y === 58 || y === 132) {
          body[i] = (x === 50 || y === 58) ? SILVER[6] : SILVER[1];
        } else {
          body[i] = pick(NAVY, l, x, y, 0.30);
        }
      }
    }
  }

  // Left-side silver control panel details (stop/play tactile buttons + speaker vents)
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 6.2 && r > 4.8) body[(76 + dy) * N + (37 + dx)] = SILVER[1];
      else if (r <= 4.8) body[(76 + dy) * N + (37 + dx)] = pick(BTN_R, 0.75 - dy * 0.08 - dx * 0.05, 37 + dx, 76 + dy, 0.2);
    }
  }
  for (let row = 0; row < 3; row++) {
    for (let dx = -6; dx <= 6; dx += 3) {
      for (let t = 0; t < 2; t++) {
        body[(98 + row * 6) * N + (37 + dx + t)] = NAVY[1];
        body[(99 + row * 6) * N + (37 + dx + t)] = SILVER[6];
      }
    }
  }
  // Tiny subtle embossed metallic stripe along bottom right of navy door
  for (let x = 57; x <= 125; x++) {
    body[123 * N + x] = NAVY[4];
    body[124 * N + x] = NAVY[0];
  }
  // Recessed dark glass cassette viewing pane frame (x=57..125, y=73..114)
  for (let y = 71; y <= 116; y++) {
    for (let x = 55; x <= 127; x++) {
      if (x < 57 || x > 125 || y < 73 || y > 114) {
        body[y * N + x] = y < 73 || x < 57 ? NAVY[0] : SILVER[4];
      } else {
        // Warm retro orange-amber cassette label border above reels
        if (y >= 77 && y <= 84 && x >= 63 && x <= 119) {
          body[y * N + x] = pick(TAPE_LBL, 0.78 - (x - 63) / 90 - (y - 77) * 0.08, x, y, 0.24);
        } else if (y >= 106 && y <= 112 && x >= 65 && x <= 117) {
          body[y * N + x] = TAPE_LBL[1]; // lower tape guide edge
        } else {
          body[y * N + x] = pick(GLASS, 0.22 + (y - 73) / 90, x, y, 0.24);
        }
      }
    }
  }
  // Dark brown magnetic tape spools visible behind left & right hubs inside pane
  for (const rcx of [75, 107]) {
    for (let y = 85; y <= 105; y++) {
      for (let x = rcx - 12; x <= rcx + 12; x++) {
        if (Math.hypot(x - rcx, y - 95) <= 11.2 && x >= 57 && x <= 125 && y >= 85 && y <= 106) {
          body[y * N + x] = hex("#362018");
        }
      }
    }
  }

  // Selective outline
  const baseOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = body[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = y < 58 && x < 100 ? OUT_L : OUT_D;
      }
    }
  }

  function drawReel(cx, cy, ang) {
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.6) continue;
        const tx = cx + dx, ty = cy + dy;
        if (d < 2.2) {
          out[ty * N + tx] = GLASS[0];
        } else if (d < 5.0) {
          const a = Math.atan2(dy, dx) + ang;
          const tooth = Math.cos(a * 6);
          out[ty * N + tx] = tooth > 0.35 ? REEL[0] : REEL[3];
        } else {
          const a = Math.atan2(dy, dx) + ang;
          const spoke = Math.cos(a * 3);
          let col = spoke > 0.45 ? REEL[3] : spoke > -0.15 ? REEL[2] : REEL[1];
          if (d > 7.6) col = REEL[0];
          out[ty * N + tx] = col;
        }
      }
    }
  }

  function drawNote(cx, cy, kind, ramp, outC) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (x0 < 8 || x0 > N - 10 || y0 < 8 || y0 > N - 10) return;
    // crisp stamp helper with outline
    const pts = [];
    // note head oval
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx * 0.8 + dy * 0.35) ** 2 + (dy * 1.1 - dx * 0.25) ** 2 <= 16) {
          pts.push([x0 + dx, y0 + dy]);
        }
      }
    }
    // stem
    for (let k = 0; k < 14; k++) {
      pts.push([x0 + 4, y0 - k]);
      pts.push([x0 + 5, y0 - k]);
    }
    // flag or double beam!
    if (kind === 1) {
      for (let k = 0; k < 11; k++) {
        pts.push([x0 + 4 + k, y0 - 13 + Math.round(k * 0.35)]);
        pts.push([x0 + 4 + k, y0 - 12 + Math.round(k * 0.35)]);
        pts.push([x0 + 4 + k, y0 - 11 + Math.round(k * 0.35)]);
      }
      for (let k = 0; k < 14; k++) {
        pts.push([x0 + 14, y0 - 9 + k]);
        pts.push([x0 + 15, y0 - 9 + k]);
      }
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 14) pts.push([x0 + 11 + dx, y0 + 4 + dy]);
        }
      }
    } else {
      for (let k = 0; k < 8; k++) {
        pts.push([x0 + 5 + k, y0 - 13 + Math.round(k * 0.65)]);
        pts.push([x0 + 5 + k, y0 - 12 + Math.round(k * 0.65)]);
      }
    }
    // outline pass
    for (const [px, py] of pts) {
      if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (!out[(py + oy) * N + (px + ox)]) out[(py + oy) * N + (px + ox)] = outC;
      }
    }
    // fill pass
    for (const [px, py] of pts) {
      if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
      const lum = clamp(0.95 - (py - (y0 - 13)) / 24, 0, 1);
      out[py * N + px] = pick(ramp, lum, px, py, 0.2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const ang = p * Math.PI * 4; // two full spins per loop!
    const bob = Math.round(Math.sin(p * Math.PI * 2) * 1.2);

    out.fill(0);
    for (let y = 44; y < 144; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= N) continue;
      const dr = y * N, sr = sy * N;
      for (let x = 22; x < 144; x++) {
        const c = baseOut[sr + x];
        if (c) out[dr + x] = c;
      }
    }

    // Spinning white cassette reels inside center viewing pane
    drawReel(75, 95 + bob, ang);
    drawReel(107, 95 + bob, ang + 0.5);

    // Crisp clean diagonal glass pane specular highlight band (no checkerboard noise!)
    for (let y = 74 + bob; y <= 113 + bob; y++) {
      const sy = y - (73 + bob);
      const sx1 = 68 + Math.round(sy * 0.45);
      for (let dx = 0; dx < 5; dx++) {
        const px = sx1 + dx;
        if (px < 58 || px > 124) continue;
        const c = out[y * N + px];
        if (c === GLASS[0] || c === GLASS[1] || c === GLASS[2]) {
          out[y * N + px] = dx < 2 ? GLASS[4] : GLASS[3];
        }
      }
    }

    // Subtle blinking power LED dot on top-left corner of navy face
    const ledOn = Math.sin(p * Math.PI * 4) > 0;
    const ledCol = ledOn ? hex("#ff6e61") : BTN_R[0];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        out[(65 + bob + dy) * N + (120 + dx)] = ledCol;
      }
    }

    // Playful floating colorful music notes bobbing above the deck!
    const ny1 = 30 - Math.sin(p * Math.PI * 2) * 5;
    const ny2 = 28 - Math.sin((p + 0.35) * Math.PI * 2) * 6;
    const ny3 = 31 - Math.sin((p + 0.70) * Math.PI * 2) * 5;
    drawNote(46, ny1, 0, NOTE_Y, hex("#5c3208"));
    drawNote(80, ny2, 1, NOTE_B, hex("#0e2b4d"));
    drawNote(118, ny3, 0, NOTE_P, hex("#4c1230"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_cassette_deck_hi;
},
function(){
const wrought_iron_hydrant_hi = (() => {
  // 公園の赤いレトロ水飲み栓　12fps・48コマ（鋳鉄製深緑水飲み台）
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Deep forest-green hammered cast iron + brushed silver faucet + sparkling pool water
  const IRON = R("#0e211c", "#17332b", "#224a3e", "#326654", "#48856d", "#65a78b", "#8ecab0", "#bfe6d4");
  const STEEL = R("#222d3d", "#415268", "#6b8098", "#9cb0c4", "#cad7e4", "#ecf2f8", "#ffffff");
  const POOL = R("#14598c", "#2080b8", "#3ca9de", "#70ccf5", "#aee7fd", "#e4f9ff", "#ffffff");
  const STONE = R("#383d4a", "#525866", "#71798a", "#949cae", "#bac2d2");
  const OUT_L = hex("#2a4f42");
  const OUT_D = hex("#0f1b1a");
  const OUT_W = hex("#11456e");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const cx = 82;

  // Ground stone plinth circle under fountain base
  for (let y = 132; y <= 150; y++) {
    for (let x = 32; x <= 132; x++) {
      const q = Math.hypot((x - cx) / 46, (y - 139) / 10);
      if (q <= 1.0) {
        const l = 0.58 - (y - 132) * 0.03 - (x - cx) / 96 + (hash2(x, y) - 0.5) * 0.05;
        base[y * N + x] = pick(STONE, l, x, y, 0.22);
        occ[y * N + x] = 1;
      }
    }
  }

  // Cast-iron flared pedestal shaft with classical flutes (y: 72..139)
  for (let y = 72; y <= 139; y++) {
    const t = (y - 72) / 67;
    // graceful classic park fountain silhouette: narrow neck, collar ring, flared bottom foot
    let hw = 16 + t * t * 15;
    if (y > 126) hw += Math.sin(((y - 126) / 13) * Math.PI * 0.8) * 9;
    if (y >= 92 && y <= 99) hw += 4.0; // decorative mid-ring molding
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // smooth hammered iron flutes (subtle organic variation, no noisy sand stipple)
      const grain = (hash2(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.07;
      const flute = Math.cos(u * Math.PI * 6) * 0.11;
      let lum = 0.26 + 0.58 * Math.max(0, -0.45 * u + 0.72 * z) + flute + grain;
      if (y < 82) lum *= 0.65; // shadow right under scalloped basin!
      if (y >= 92 && y <= 99) lum += Math.sin(((y - 92) / 7) * Math.PI) * 0.22;
      if (y >= 126 && y <= 130) lum += 0.18;
      base[y * N + x] = pick(IRON, lum, x, y, 0.22);
      occ[y * N + x] = 1;
    }
  }

  // Wide scalloped cast-iron drinking basin bowl (cx=82, cy=64)
  for (let y = 44; y <= 84; y++) {
    for (let x = 28; x <= 136; x++) {
      const dx = (x - cx) / 50;
      if (y >= 60) {
        // rounded underside of bowl
        const v = (y - 60) / 24;
        const bw = Math.sqrt(Math.max(0, 1 - v * v));
        if (Math.abs(dx) <= bw) {
          const u = dx / bw;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const scallop = Math.cos(Math.atan2(v, u) * 14) * 0.07;
          const grain = (hash2(Math.round(x * 0.7), Math.round(y * 0.7)) - 0.5) * 0.12;
          let lum = 0.22 + 0.64 * Math.max(0, -0.42 * u - 0.35 * v + 0.76 * z) + scallop + grain;
          if (y <= 64) lum += 0.16; // rim lip catchlight
          base[y * N + x] = pick(IRON, lum, x, y, 0.32);
          occ[y * N + x] = 1;
        }
      }
      // top rim lip ellipse
      const rim = Math.hypot((x - cx) / 50, (y - 59) / 14);
      if (rim <= 1.0 && rim >= 0.76) {
        const u = (x - cx) / 50, v = (y - 59) / 14;
        const lum = clamp(0.56 - u * 0.28 - v * 0.24 + (hash2(x, y) - 0.5) * 0.08, 0, 1);
        base[y * N + x] = pick(IRON, lum, x, y, 0.3);
        occ[y * N + x] = 1;
      }
    }
  }

  // Side chrome push-button valve handle projecting on right rim
  for (let y = 61; y <= 72; y++) {
    for (let x = 123; x <= 140; x++) {
      const dy = (y - 66.5) / 5.2;
      if (Math.abs(dy) <= 1.0) {
        const lum = clamp(0.65 - dy * 0.45 - (x > 135 ? 0.16 : 0), 0, 1);
        base[y * N + x] = pick(STEEL, lum, x, y, 0.22);
        occ[y * N + x] = 2;
      }
    }
  }
  // Curved silver bubbler spout faucet rising from upper-left rim (x=46..64, y=18..56)
  for (let k = 0; k <= 40; k++) {
    const f = k / 40;
    const sx = 47 + Math.sin(f * Math.PI * 0.65) * 14;
    const sy = 56 - f * 31 + (f > 0.65 ? (f - 0.65) * 20 : 0);
    const tr = 4.6 - f * 0.8;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= tr) {
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          const z = Math.sqrt(Math.max(0, 1 - (d / tr) * (d / tr)));
          const lum = clamp(0.32 + 0.58 * z - dx * 0.08 - dy * 0.10, 0, 1);
          base[py * N + px] = pick(STEEL, lum, px, py, 0.22);
          occ[py * N + px] = 2;
        }
      }
    }
  }
  // metallic flange ring where faucet attaches to iron basin
  for (let y = 52; y <= 57; y++) {
    for (let x = 41; x <= 53; x++) {
      base[y * N + x] = pick(STEEL, 0.72 - (x - 41) / 16 - (y - 52) * 0.1, x, y, 0.2);
      occ[y * N + x] = 2;
    }
  }

  // Selective tinted outline
  const baseOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = y < 60 && x < 102 ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    out.set(baseOut);

    // Clear shimmering water pool surface inside basin with animated concentric ripples!
    const impactX = 88, impactY = 59;
    for (let y = 48; y <= 70; y++) {
      for (let x = 44; x <= 120; x++) {
        const rim = Math.hypot((x - cx) / 38.5, (y - 59) / 10.6);
        if (rim > 1.0) continue;
        const r = Math.hypot((x - impactX) / 1.0, (y - impactY) * 2.8);
        const w1 = Math.sin(r * 0.45 - p * Math.PI * 6);
        const w2 = Math.sin(r * 0.25 - p * Math.PI * 4 + 1.5);
        let lum = 0.42 + (1 - rim) * 0.22 + (w1 > 0.62 ? 0.34 : 0) + (w2 > 0.72 ? 0.18 : 0);
        if (y < 53) lum -= 0.18;
        out[y * N + x] = pick(POOL, lum, x, y, 0.26);
      }
    }

    // Continuous shimmering clear water jet arc curving from spout (60, 33) into pool (88, 59)!
    const segs = 36;
    for (let k = 0; k < segs; k++) {
      const f = k / (segs - 1);
      const sx = 60 + f * 28;
      const sy = 33 - Math.sin(f * Math.PI * 0.82) * 14 + f * f * 33;
      const wave = Math.sin((p * 6 - f * 2.6) * Math.PI * 2);
      const rad = 2.6 + (1 - Math.abs(f - 0.3)) * 1.1 + wave * 0.45;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          const tx = Math.round(sx + dx), ty = Math.round(sy + dy);
          if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
          if (d <= rad) {
            const lum = clamp(0.55 + 0.45 * (1 - d / rad) + (wave > 0.5 ? 0.24 : 0), 0, 1);
            out[ty * N + tx] = pick(POOL, lum, tx, ty, 0.20);
          } else if (d <= rad + 0.9 && !baseOut[ty * N + tx]) {
            out[ty * N + tx] = OUT_W;
          }
        }
      }
    }

    // Little splashing crown beads around water impact point in basin
    for (let b = 0; b < 4; b++) {
      const ph = (p * 3 + b * 0.25) % 1;
      const bx = impactX + (b < 2 ? -1 : 1) * (2 + ph * 8 + (b % 2) * 4);
      const by = impactY - Math.sin(ph * Math.PI) * (6 + (b % 2) * 3);
      out[Math.round(by) * N + Math.round(bx)] = POOL[6];
      out[Math.round(by) * N + Math.round(bx) + 1] = POOL[4];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wrought_iron_hydrant_hi;
},
function(){
const misty_cedar_shrine_hi = (() => {
  // 朝霧の杉並木と赤い鳥居　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const CEDAR = R("#0f221d", "#163526", "#204c31", "#2e673b", "#428446", "#5da156", "#81bf6c");
  const TRUNK = R("#261614", "#3d2219", "#593322", "#78462c", "#985c3a");
  const TORII = R("#3e0c14", "#6b151a", "#9c221d", "#cc3923", "#eb5c32", "#ff8b52", "#ffc08a");
  const TILE = R("#141926", "#232c3f", "#36445e", "#526585", "#7a8fad");
  const STONE = R("#3c4352", "#5a6273", "#7d8699", "#a3acc0", "#cbd3e3");
  const MOSS = R("#1c3d22", "#31632c", "#508b36", "#79b448");
  const GOLD = R("#946218", "#d6a02c", "#ffe064");
  const MIST = R("#bfd2df", "#d8e5ed", "#edf4f8", "#ffffff");
  const MOTE = R("#ffd966", "#fff1a6", "#ffffff");
  const OUT_D = hex("#101b1b");

  const scene = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Mossy shrine ground island & flagstone path receding through gate (tighter framing!)
  for (let y = 104; y <= 138; y++) {
    const t = (y - 104) / 34;
    const hw = 48 + Math.sin(t * Math.PI) * 10 - t * 6;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const i = y * N + x;
      if (y > 128 && Math.abs(x - 82) > hw * 0.78) continue;
      occ[i] = 1;
      // center flagstone path narrowing toward back
      const pathW = 10 + t * 13;
      const inPath = Math.abs(x - 82) < pathW;
      if (inPath) {
        const stoneBlock = ((Math.floor(y / 6) + (Math.abs(x - 82) > 5 ? 1 : 0)) % 2);
        const seam = (y % 6 === 0) || (Math.abs(x - 82 - (stoneBlock ? 6 : 0)) < 1 && y > 109);
        const l = seam ? 0.14 : 0.45 + (1 - t) * 0.25 + (hash2(x, y) - 0.5) * 0.10;
        scene[i] = pick(STONE, l, x, y, 0.22);
      } else {
        const n = smoothNoise(x * 0.18, y * 0.18);
        const l = 0.28 + n * 0.48 - t * 0.22;
        scene[i] = pick(MOSS, l, x, y, 0.24);
      }
    }
  }

  // Helper to paint layered painterly Japanese cedar (sugi) tree
  function drawCedar(cx, topY, botY, maxW, seed) {
    // tall straight cedar bark trunk
    for (let y = topY + 20; y <= botY; y++) {
      const tw = 4 + ((y - topY) / (botY - topY)) * 3.5;
      for (let x = Math.floor(cx - tw); x <= Math.ceil(cx + tw); x++) {
        const u = (x - cx) / tw;
        const bark = Math.sin(x * 1.4 + seed) * 0.12;
        scene[y * N + x] = pick(TRUNK, 0.42 - u * 0.28 + bark, x, y, 0.28);
        occ[y * N + x] = 1;
      }
    }
    // tiered overlapping needle boughs from top to mid-trunk
    const tiers = 7;
    for (let tr = 0; tr < tiers; tr++) {
      const tf = tr / (tiers - 1);
      const ty = topY + tf * (botY - topY - 38);
      const tw = 8 + tf * maxW;
      const th = 16 + tf * 6;
      for (let dy = 0; dy <= th; dy++) {
        const df = dy / th;
        const hw = tw * (0.18 + df * 0.88);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const px = Math.round(cx + dx), py = Math.round(ty + dy);
          if (px < 6 || px > N - 7 || py < 8 || py > N - 8) continue;
          const jag = Math.sin(dx * 0.55 + tr * 2.1 + seed) * 2.2;
          if (dy > th - 3.5 + jag) continue;
          const n = smoothNoise(px * 0.22 + seed, py * 0.25);
          // top sunlit needle tips, deep cool pine shadows underneath boughs
          let l = 0.24 + (1 - df) * 0.44 - (dx / (hw + 1)) * 0.22 + (n - 0.5) * 0.28;
          if (dy < 4) l += 0.16;
          scene[py * N + px] = pick(CEDAR, l, px, py, 0.34);
          occ[py * N + px] = 1;
        }
      }
    }
  }

  // Symmetrical cedar grove flanking left & right framing the shrine gate
  drawCedar(40, 34, 122, 18, 1.3);
  drawCedar(124, 30, 122, 19, 4.7);
  drawCedar(54, 46, 116, 15, 2.9);
  drawCedar(110, 44, 116, 15, 6.2);

  // Iconic lacquered vermilion torii gate standing proudly in center!
  const tCx = 82;
  // Dark basalt column stone bases (kamebara)
  for (const px of [tCx - 24, tCx + 24]) {
    for (let y = 114; y <= 126; y++) {
      const hw = 5.5 + (y - 114) * 0.18;
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const u = (x - px) / hw;
        scene[y * N + x] = pick(TILE, 0.48 - u * 0.30, x, y, 0.24);
        occ[y * N + x] = 2;
      }
    }
    // Tall slightly tilted vermilion pillars (hashira)
    for (let y = 58; y <= 115; y++) {
      const tilt = ((115 - y) / 57) * (px < tCx ? 2.5 : -2.5);
      const colX = px + tilt;
      const hw = 4.6;
      for (let x = Math.floor(colX - hw); x <= Math.ceil(colX + hw); x++) {
        const u = (x - colX) / hw;
        const grain = (hash2(Math.round(x * 1.1), Math.round(y * 0.25)) - 0.5) * 0.08;
        let l = 0.52 - u * 0.36 + (y < 68 ? -0.18 : 0) + grain;
        if (u < -0.45 && u > -0.8) l += 0.16; // lacquer highlight stripe
        scene[y * N + x] = pick(TORII, l, x, y, 0.26);
        occ[y * N + x] = 2;
      }
    }
  }
  // Lower horizontal tie beam (nuki) with black side wedges
  for (let y = 70; y <= 76; y++) {
    for (let x = tCx - 38; x <= tCx + 38; x++) {
      const l = 0.62 - (y - 70) * 0.08 - (x > tCx + 15 ? 0.14 : 0);
      scene[y * N + x] = pick(TORII, l, x, y, 0.24);
      occ[y * N + x] = 2;
    }
  }
  // Upper vermilion shimaki lintel beam + sweeping curved dark kasagi roof cap!
  for (let x = tCx - 48; x <= tCx + 48; x++) {
    const u = (x - tCx) / 48;
    const curve = u * u * -6.5; // graceful upward curved eaves!
    const topY = Math.round(52 + curve);
    for (let y = topY; y <= topY + 12; y++) {
      if (y <= topY + 5) {
        // dark slate-tiled kasagi roof cap
        const tileRib = Math.sin(x * 0.85) * 0.08;
        let l = 0.58 - (y - topY) * 0.12 - u * 0.18 + tileRib;
        if (y === topY) l = 0.88;
        scene[y * N + x] = pick(TILE, l, x, y, 0.22);
      } else {
        // vivid vermilion shimaki beam beneath roof
        let l = 0.66 - (y - (topY + 6)) * 0.09 - u * 0.16;
        if (Math.abs(u) > 0.90) l = 0.82;
        scene[y * N + x] = (Math.abs(u) > 0.93 && y <= topY + 9)
          ? pick(GOLD, 0.65 - (y - topY) * 0.08, x, y, 0.2)
          : pick(TORII, l, x, y, 0.24);
      }
      occ[y * N + x] = 2;
    }
  }
  // Central wooden tablet plaque (gakuzuka) framed in gold under kasagi
  for (let y = 59; y <= 71; y++) {
    for (let x = tCx - 5; x <= tCx + 5; x++) {
      const border = y === 59 || y === 71 || x === tCx - 5 || x === tCx + 5;
      scene[y * N + x] = border ? GOLD[1] : TILE[0];
      if (!border && x === tCx && y >= 62 && y <= 68 && y % 2 === 0) scene[y * N + x] = GOLD[2];
    }
  }

  // Selective crisp outline
  const baseOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = scene[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = OUT_D;
      }
    }
  }

  // Soft painterly billowing morning mist ribbons (clustered opaque puffs, NO checkerboard grid!)
  function mistRibbon(cx, cy, rx, ry, drift) {
    const puffs = [
      [-rx * 0.58, 2, ry * 0.78],
      [-rx * 0.18, -1, ry * 0.96],
      [rx * 0.22, 1, ry * 0.90],
      [rx * 0.60, 2, ry * 0.72]
    ];
    for (const [ox, oy, pr] of puffs) {
      const px0 = cx + ox, py0 = cy + oy + Math.sin(ox * 0.12 + drift) * 1.4;
      const prx = pr * 1.85, pry = pr * 0.92;
      for (let y = Math.floor(py0 - pry); y <= Math.ceil(py0 + pry); y++) {
        for (let x = Math.floor(px0 - prx); x <= Math.ceil(px0 + prx); x++) {
          if (x < 22 || x > N - 23 || y < 22 || y > N - 26) continue;
          const q = Math.hypot((x - px0) / prx, (y - py0) / pry);
          if (q < 0.92) {
            out[y * N + x] = q < 0.42 ? MIST[3] : q < 0.72 ? MIST[2] : MIST[1];
          }
        }
      }
    }
  }

  function mote(x, y, rad) {
    const r = Math.round(rad);
    if (r < 1) return;
    const tx = Math.round(x), ty = Math.round(y);
    for (let d = -r; d <= r; d++) {
      out[ty * N + clamp(tx + d, 6, N - 7)] = Math.abs(d) < 1 ? MOTE[2] : MOTE[0];
      out[clamp(ty + d, 6, N - 7) * N + tx] = Math.abs(d) < 1 ? MOTE[2] : MOTE[1];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    out.set(baseOut);

    // Slow drifting morning mist ribbons curling past trunks & torii base
    const s1 = Math.sin(p * Math.PI * 2) * 10;
    const s2 = Math.cos(p * Math.PI * 2) * 9;
    mistRibbon(62 + s1, 107, 22, 6.2, p * Math.PI * 2);
    mistRibbon(104 + s2, 117, 20, 5.5, p * Math.PI * 2 + 2);
    mistRibbon(82 - s1 * 0.5, 95, 16, 4.8, p * Math.PI * 2 + 4);

    // Twinkling dappled golden morning sunbeam motes drifting gently around canopy
    const motes = [[72, 26, 0.0], [96, 30, 0.33], [60, 48, 0.62], [108, 52, 0.18], [82, 82, 0.80]];
    for (const [mx, my, ph0] of motes) {
      const tw = Math.sin((p + ph0) * Math.PI * 2) * 0.5 + 0.5;
      if (tw > 0.3) {
        mote(mx + Math.sin((p + ph0) * Math.PI * 2) * 3, my - Math.cos((p + ph0) * Math.PI * 2) * 2, 1 + (tw - 0.3) * 4.5);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_cedar_shrine_hi;
},
function(){
const basalt_column_steps_hi = (() => {
  // 六角玄武岩の階段地形　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const ROCK = R("#161b2a", "#242c3e", "#364156", "#4b5972", "#657690", "#8496ae", "#a7b8cc", "#ccd9e6");
  const MOSS = R("#18381c", "#295c24", "#40822d", "#63ac37", "#8ed04a", "#bdf06c");
  const DROP = R("#1c6ca1", "#48b6e8", "#9ae6ff", "#ffffff");
  const OUT_D = hex("#101521");

  const scene = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Ordered back-to-front hexagonal basalt columns (cx, topY, botY, rx, ry, seed, hasMoss)
  const COLS = [
    [52, 26, 104, 20, 10.5, 1.1, true],
    [88, 36, 110, 21, 11.0, 2.7, true],
    [121, 50, 122, 19, 10.0, 3.9, true],
    [38, 56, 128, 21, 11.0, 5.2, true],
    [72, 64, 134, 22, 11.5, 6.4, true],
    [106, 74, 138, 20, 10.5, 7.8, false],
    [128, 82, 140, 19, 10.0, 8.9, true],
    [46, 90, 144, 21, 11.0, 9.5, true],
    [82, 96, 148, 22, 11.5, 10.4, true]
  ];

  // Draw one flat-topped hexagonal basalt column with 3 distinct faceted vertical sides!
  function drawHexCol(cx, topY, botY, rx, ry, seed, hasMoss) {
    // Hex vertices for top cap (flat-side front)
    const vTop = [];
    for (let k = 0; k < 6; k++) {
      const a = k * (Math.PI / 3) + Math.PI / 6;
      vTop.push([cx + Math.sin(a) * rx, topY + Math.cos(a) * ry]);
    }
    // Vertices: 5=top-left, 0=top-right? Let's define explicitly cleanly:
    // Front 3 visible faces: left (from -rx to -rx*0.48), center (-rx*0.48 to +rx*0.48), right (+rx*0.48 to +rx)
    const pFL = cx - rx * 0.48, pFR = cx + rx * 0.48;
    const pL = cx - rx, pR = cx + rx;
    const yMid = topY, yFront = topY + ry * 0.92, yBack = topY - ry * 0.92;

    // 1) Draw vertical faceted sides down to botY
    for (let y = Math.floor(yMid); y <= Math.ceil(botY); y++) {
      const dyBot = botY - y;
      for (let x = Math.floor(pL); x <= Math.ceil(pR); x++) {
        // follow angled lower front lip of hex column at top edge
        let topLimit = yMid;
        if (x < pFL) {
          topLimit = yMid + ((x - pL) / (pFL - pL)) * (yFront - yMid);
        } else if (x <= pFR) {
          topLimit = yFront;
        } else {
          topLimit = yMid + ((pR - x) / (pR - pFR)) * (yFront - yMid);
        }
        if (y < topLimit) continue;

        const n = smoothNoise(x * 0.22 + seed, y * 0.14);
        const crack = Math.abs(Math.sin(y * 0.22 + n * 3.0 + seed));
        const sp = (hash2(x, y) - 0.5) * 0.08;
        let lum = 0.5;
        if (x < pFL) {
          // sunlit left facet
          lum = 0.58 - ((y - topLimit) / 48) * 0.24 + (n - 0.5) * 0.16 + sp;
        } else if (x <= pFR) {
          // mid front facet
          lum = 0.42 - ((y - topLimit) / 48) * 0.22 + (n - 0.5) * 0.14 + sp;
        } else {
          // deep cool indigo-shadow right facet
          lum = 0.22 - ((y - topLimit) / 48) * 0.12 + (n - 0.5) * 0.10 + sp;
        }
        // horizontal rock fracture striations
        if (crack > 0.94 && dyBot > 4) lum -= 0.18;
        // crisp bevel corner highlight at left-center ridge
        if (Math.abs(x - pFL) < 1.1) lum += 0.18;
        if (Math.abs(x - pFR) < 0.9) lum -= 0.12;
        if (dyBot < 3) lum -= 0.14;
        scene[y * N + x] = pick(ROCK, lum, x, y, 0.30);
        occ[y * N + x] = 1;
      }
    }

    // 2) Draw flat chiseled hexagonal top cap
    for (let y = Math.floor(yBack); y <= Math.ceil(yFront); y++) {
      for (let x = Math.floor(pL); x <= Math.ceil(pR); x++) {
        // Check inside hexagon (symmetric trapezoid top & bottom)
        const vDist = Math.abs(y - yMid) / (ry * 0.92);
        if (vDist > 1.0) continue;
        const maxDx = rx * (1.0 - vDist * 0.52);
        if (Math.abs(x - cx) > maxDx) continue;
        const n = smoothNoise(x * 0.24 + seed, y * 0.28 + seed);
        const edge = Math.min(1 - vDist, (maxDx - Math.abs(x - cx)) / rx);
        let lum = 0.68 + (n - 0.5) * 0.22 - ((x - cx) / rx) * 0.16 + ((yMid - y) / ry) * 0.12;
        if (edge < 0.12) lum += 0.20; // sharp chiseled mineral rim highlight!
        scene[y * N + x] = pick(ROCK, lum, x, y, 0.30);
        occ[y * N + x] = 1;
      }
    }

    // 3) Lush velvety green moss tufts draping over top crevices & front edge
    if (hasMoss) {
      const mCx = cx + (Math.sin(seed * 3) * rx * 0.28);
      const mCy = yFront - 2;
      const mRx = rx * 0.56, mRy = ry * 0.52;
      for (let y = Math.floor(mCy - mRy - 2); y <= Math.ceil(mCy + mRy + 9); y++) {
        for (let x = Math.floor(mCx - mRx - 2); x <= Math.ceil(mCx + mRx + 2); x++) {
          const u = (x - mCx) / mRx;
          if (Math.abs(u) > 1.05) continue;
          const drip = Math.max(0, Math.sin(u * 4.5 + seed) * 6.5 + smoothNoise(x * 0.4, seed) * 3.5);
          if (y >= mCy - mRy * (1 - u * u) && y <= mCy + mRy * 0.65 + drip) {
            const v = (y - (mCy - mRy)) / (mRy * 2 + drip);
            const clump = smoothNoise(x * 0.45 + seed, y * 0.45);
            const lum = 0.28 + (1 - v) * 0.52 + (clump - 0.5) * 0.32 - u * 0.16;
            scene[y * N + x] = pick(MOSS, lum, x, y, 0.34);
            occ[y * N + x] = 2;
          }
        }
      }
    }
  }

  for (const c of COLS) drawHexCol(...c);

  // Selective crisp outline
  const baseOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = scene[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = OUT_D;
      }
    }
  }

  // Water bead locations on mossy basalt ledges
  const DROPS = [
    [55, 34, 0.0, 26],
    [92, 44, 0.34, 24],
    [76, 73, 0.62, 22],
    [125, 59, 0.18, 22],
    [48, 98, 0.80, 18]
  ];

  function drawDropBead(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx / r, (dy - 0.4) / (r * 1.3));
        if (d <= 1.0) {
          out[(y0 + dy) * N + (x0 + dx)] = (dx <= 0 && dy <= 0) ? DROP[3] : d < 0.6 ? DROP[2] : DROP[1];
        } else if (d <= 1.35) {
          out[(y0 + dy) * N + (x0 + dx)] = DROP[0];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    out.set(baseOut);

    for (const [dx, dy, ph0, fallLen] of DROPS) {
      const ph = (p + ph0) % 1;
      if (ph < 0.55) {
        // swelling & glistening on mossy rim!
        const sz = 1.2 + (ph / 0.55) * 1.3;
        drawDropBead(dx, dy, sz);
        if (ph > 0.32 && ph < 0.48) {
          // tiny crisp sparkle cross
          out[(dy - 3) * N + dx] = DROP[3];
          out[(dy - 1) * N + dx - 3] = DROP[3];
          out[(dy - 1) * N + dx + 3] = DROP[3];
        }
      } else {
        // falling cleanly down basalt face
        const k = (ph - 0.55) / 0.45;
        const fy = dy + k * k * fallLen;
        if (fy < 138) drawDropBead(dx, fy, 1.55);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return basalt_column_steps_hi;
}
]);
