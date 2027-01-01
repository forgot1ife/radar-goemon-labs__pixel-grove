window.pixelBatch("8831-hi",[
function(){
const ani_toy_poodle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }

  const APRI = ["#72361c", "#a45226", "#ce743e", "#ea9a64", "#f8be8e", "#ffdfc2"].map(hex);
  const OUT = rgb(78, 36, 22);

  function curlColor(x, y, baseL) {
    // Authentic curly poodle wool bumps via layered cellular-ish wave noise
    const c1 = Math.sin(x * 0.65 + noise(x * 0.16, y * 0.16) * 4.5);
    const c2 = Math.cos(y * 0.65 + noise(x * 0.16 + 7, y * 0.16) * 4.5);
    const wool = c1 * c2 * 0.22;
    const c = pick(APRI, baseL + wool, x, y, 0.30);
    return rgb(c[0], c[1], c[2]);
  }
  function puffCluster(buf, puffs, over, yMax = 144) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [px, py, r] of puffs) {
      x0 = Math.min(x0, Math.floor(px - r - 2)); y0 = Math.min(y0, Math.floor(py - r - 2));
      x1 = Math.max(x1, Math.ceil(px + r + 2)); y1 = Math.max(y1, Math.ceil(py + r + 2));
    }
    x0 = Math.max(4, x0); y0 = Math.max(4, y0); x1 = Math.min(N - 5, x1); y1 = Math.min(N - 5, Math.min(yMax, y1));
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let best = 999, bl = 0;
      for (const [px, py, r, lBias = 0] of puffs) {
        const dx = (x - px) / r, dy = (y - py) / r, d = dx * dx + dy * dy;
        if (d <= 1.0 && d < best) {
          best = d;
          bl = 0.24 + 0.58 * Math.max(0, -0.45 * dx - 0.52 * dy + 0.72 * Math.sqrt(Math.max(0, 1 - d))) + lBias;
        }
      }
      if (best <= 1.0) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = curlColor(x, y, bl); }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }

  // Fluffy pom-pom tail sprites (5 wag positions!)
  function makeTail(ang) {
    const buf = new Uint32Array(N * N);
    const tx = 48 - Math.cos(ang) * 14, ty = 92 - Math.sin(ang) * 16;
    puffCluster(buf, [
      [54, 102, 7], [48, 97, 8],
      [tx, ty, 10.5, 0.08], [tx - 5, ty - 4, 6.5, 0.12], [tx + 5, ty - 3, 6.2, 0.05]
    ], true);
    const arr = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) arr.push(i, buf[i]);
    return Int32Array.from(arr);
  }
  const tailPoses = [-0.15, 0.15, 0.45, 0.75, 1.05].map(makeTail);

  // Cute sitting curly poodle body grounded flat at y=141!
  const bodyBuf = new Uint32Array(N * N);
  // Hind back puff + curled hip
  puffCluster(bodyBuf, [
    [66, 114, 19, -0.05], [56, 119, 14, -0.08], [62, 130, 12, -0.08],
    [76, 124, 16, 0], [58, 137, 8.5, -0.02]
  ], false, 141);
  // Fluffy curly torso & plush scalloped chest ruff
  puffCluster(bodyBuf, [
    [84, 96, 19, 0.04], [81, 115, 20, -0.02], [93, 92, 14, 0.08],
    [76, 86, 14, 0.06], [85, 83, 15, 0.10]
  ], true, 139);
  // Fluffy leg columns + cute pom-pom ankles + grounded paws at y=141
  for (const [lx, rx] of [[78, 8.2], [96, 8.2]]) {
    puffCluster(bodyBuf, [
      [lx, 106, rx, 0.02], [lx, 118, rx - 0.5, 0.0],
      [lx, 129, rx + 2.0, 0.04], // signature poodle ankle pom-pom!
      [lx - 3, 137, 6.2, 0.0], [lx + 4, 137, 6.4, 0.0]
    ], true, 141);
  }

  // Curly fluffy poodle head + round pom-pom crown + floppy rounded ears (tilts smoothly!)
  const headBuf = new Uint32Array(N * N);
  // Round fluffy floppy ears behind sides of face
  puffCluster(headBuf, [
    [60, 56, 12.5, -0.06], [56, 68, 11.5, -0.08], [58, 79, 9.5, -0.1],
    [114, 56, 12.5, -0.04], [117, 68, 11.5, -0.06], [114, 79, 9.5, -0.08]
  ], false);
  // Main curly head + iconic round fluffy poodle topknot cloud!
  puffCluster(headBuf, [
    [87, 54, 21.5, 0.04], [73, 56, 13.5, 0.02], [101, 56, 13.5, 0.02],
    [87, 37, 15.5, 0.10], [74, 41, 11.5, 0.08], [100, 41, 11.5, 0.08],
    [87, 29, 10.0, 0.14], // top crown puff!
    [76, 67, 10.5, 0.0], [98, 67, 10.5, 0.0]
  ], true);
  // Soft rounded lighter muzzle puff
  puffCluster(headBuf, [
    [88, 65, 11.2, 0.16], [82, 66, 6.8, 0.12], [94, 66, 6.8, 0.12]
  ], true);
  // Glossy black nose + tiny cute smile
  for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    if ((dx * dx) / 16 + (dy * dy) / 9 <= 1.0) headBuf[(63 + dy) * N + (88 + dx)] = (dx < -1 && dy < -1) ? rgb(120, 116, 138) : rgb(24, 16, 24);
  }
  for (const [mx, my] of [[84, 68], [85, 69], [86, 69], [87, 68], [88, 67], [89, 68], [90, 69], [91, 69], [92, 68]]) headBuf[my * N + mx] = OUT;

  const pivX = 87, pivY = 74;
  function buildHeadPose(ang, blink) {
    const out = [], ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 16; y <= 88; y++) for (let x = 44; x <= 130; x++) {
      const sx = Math.round(pivX + (x - pivX) * ca + (y - pivY) * sa);
      const sy = Math.round(pivY - (x - pivX) * sa + (y - pivY) * ca);
      if (sx < 40 || sy < 12 || sx >= 134 || sy >= 92) continue;
      let c = headBuf[sy * N + sx];
      if (!c) continue;
      for (const ecx of [77.5, 98.0]) {
        const ecy = 55.0;
        if (blink) {
          if (Math.abs(sx - ecx) <= 5 && Math.abs(sy - (ecy + 1 - (sx - ecx) ** 2 / 24)) < 0.8) c = OUT;
        } else {
          const d = Math.hypot(sx - ecx, sy - ecy);
          if (d <= 4.7) c = d <= 3.5 ? rgb(22, 14, 18) : rgb(86, 48, 32);
          if (Math.hypot(sx - (ecx - 1.5), sy - (ecy - 1.6)) <= 1.5) c = rgb(255, 255, 255);
          else if (Math.hypot(sx - (ecx + 1.6), sy - (ecy + 1.6)) <= 0.7) c = rgb(255, 232, 212);
        }
      }
      out.push(y * N + x, c);
    }
    return Int32Array.from(out);
  }
  const headPoses = [-0.08, -0.05, -0.02, 0.01, 0.04, 0.07, 0.10].map(a => buildHeadPose(a, false));
  const headBlink = buildHeadPose(0.04, true);

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const wag = Math.max(0, Math.min(4, Math.round((Math.sin(ph * 4) + 1) * 2)));
    const pi = Math.max(0, Math.min(6, Math.round((Math.sin(ph + 0.4) + 1) * 3)));

    px32.fill(0);
    const tp = tailPoses[wag];
    for (let k = 0; k < tp.length; k += 2) px32[tp[k]] = tp[k + 1];
    for (let y = 68; y < 146; y++) for (let x = 40; x < 120; x++) {
      const c = bodyBuf[y * N + x];
      if (c) px32[y * N + x] = c;
    }
    const hp = (f === 22 || f === 23) ? headBlink : headPoses[pi];
    for (let k = 0; k < hp.length; k += 2) px32[hp[k]] = hp[k + 1];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_toy_poodle_hi;
},
function(){
const ani_golden_retriever_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }

  const GOLD = ["#7a4818", "#aa6b20", "#d49430", "#f0ba4e", "#ffda7c", "#fff0b2"].map(hex);
  const TONGUE = ["#9c2c42", "#d24860", "#f27284", "#ff9ea8"].map(hex);
  const OUT = rgb(78, 42, 18);

  function fur(x, y, baseL) {
    // Silky long golden retriever feathering
    const g = (noise(x * 0.36 + y * 0.08, y * 0.13) - 0.5) * 0.24;
    const c = pick(GOLD, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }
  function stamp(buf, x0, y0, x1, y1, fn, over) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }

  // Lush feathery golden tail sweeping gracefully left!
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[64, 128], [46, 118], [37, 98], [39, 74], [46, 54]];
  const tailR = [10.0, 12.2, 13.0, 12.0, 8.2];
  stamp(tailBuf, 18, 42, 76, 142, (x, y) => {
    let best = 999, bestL = 0;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const feather = Math.sin(s.t * 15 + k * 2) * 1.8;
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t + feather;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bestL = 0.28 + 0.56 * Math.max(0, -0.42 * nx - 0.5 * ny + 0.72 * nz);
      }
    }
    return best <= 1.0 ? fur(x, y, bestL) : null;
  }, false);

  // Broad noble seated golden retriever body grounded at y=141
  const bodyBuf = new Uint32Array(N * N);
  // Hind haunch & tucked hind paw
  stamp(bodyBuf, 40, 92, 102, 143, (x, y) => {
    if (y > 140) return null;
    const ux = (x - 67) / 24, uy = (y - 118) / 22.5;
    if (ux * ux + uy * uy > 1.0) return null;
    return fur(x, y, 0.24 + 0.56 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy))) - (y > 136 ? 0.14 : 0));
  }, false);
  stamp(bodyBuf, 44, 130, 74, 144, (x, y) => {
    const ux = (x - 58) / 11, uy = (y - 137) / 4.8;
    if (ux * ux + uy * uy <= 1.0 && y <= 141) return fur(x, y, 0.30 + 0.52 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)) - (uy > 0.35 ? 0.2 : 0));
    return null;
  }, true);
  // Broad muscular golden torso
  stamp(bodyBuf, 54, 60, 128, 141, (x, y) => {
    if (y > 138) return null;
    const t = (y - 64) / 74;
    if (t < 0) return null;
    const cx0 = 92 - t * 8, hw = 20.0 + Math.sin(t * Math.PI * 0.86) * 9.0 + t * 3.0;
    const ux = (x - cx0) / hw;
    if (Math.abs(ux) > 1.0) return null;
    return fur(x, y, 0.28 + 0.56 * Math.max(0, -0.42 * ux - 0.35 * (t - 0.4) + 0.74 * Math.sqrt(Math.max(0.01, 1 - ux * ux))));
  }, true);
  // Lush feathered golden chest mane
  stamp(bodyBuf, 68, 66, 124, 108, (x, y) => {
    const dx = (x - 98) / 21.5, dy = (y - 84) / 16.5;
    if (dx * dx + dy * dy <= 1.0 + 0.11 * Math.sin(Math.atan2(dy, dx) * 10)) {
      return fur(x, y, 0.40 + 0.52 * Math.sqrt(Math.max(0.01, 1 - Math.min(0.99, dx * dx + dy * dy))) - dy * 0.22);
    }
    return null;
  }, true);
  // Sturdy feathered front legs & grounded paws at y=141
  for (const [lx, px0] of [[86, 87], [104, 106]]) {
    stamp(bodyBuf, lx - 14, 92, lx + 16, 144, (x, y) => {
      if (y <= 138) {
        const s = distSeg(x, y, lx, 98, px0, 135);
        const r = 8.4 - s.t * 0.6;
        if (s.d <= r) return fur(x, y, 0.32 + 0.54 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)));
      }
      const pu = (x - (px0 + 2.0)) / 9.8, pv = (y - 137.5) / 4.6;
      if (pu * pu + pv * pv <= 1.0 && y <= 141) {
        let l = 0.36 + 0.50 * Math.max(0, -0.4 * pu - 0.45 * pv + 0.7 * Math.sqrt(Math.max(0, 1 - pu * pu - pv * pv)));
        if ((Math.abs(pu + 0.28) < 0.08 || Math.abs(pu - 0.30) < 0.08) && pv > 0.05) l -= 0.28;
        return fur(x, y, l);
      }
      return null;
    }, true);
  }

  // Gentle soft drooping velvety ear sprites (swaying gently!)
  function makeFlopEar(cx0, cy0, rx, ry, ang) {
    const arr = [], x0 = Math.floor(cx0 - 20), y0 = Math.floor(cy0 - 26), w = 40, h = 54;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = x - cx0, dy = y - cy0;
      const ux = (dx * ca + dy * sa) / rx, uy = (-dx * sa + dy * ca) / ry;
      const env = 0.72 + Math.max(0, uy) * 0.32;
      if ((ux / env) ** 2 + uy * uy <= 1.0) {
        const k = (y - y0) * w + (x - x0);
        loc[k] = 1;
        col[k] = fur(x, y, 0.20 + 0.50 * Math.max(0, -0.3 * ux - 0.45 * uy + 0.65));
      }
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const earLPoses = [0.22, 0.28, 0.34].map(a => makeFlopEar(68, 49, 10.8, 20.5, a));
  const earRPoses = [-0.24, -0.30, -0.36].map(a => makeFlopEar(126, 48, 9.8, 19.0, a));

  // Noble friendly broad retriever head + smiling muzzle
  const headBuf = new Uint32Array(N * N);
  stamp(headBuf, 64, 18, 144, 78, (x, y) => {
    const ux = (x - 98) / 24.5, uy = (y - 46) / 22.0, d = ux * ux + uy * uy;
    if (d <= 1.0) return fur(x, y, 0.30 + 0.58 * Math.max(0, -0.38 * ux - 0.5 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - d))));
    const su = (x - 115) / 16.5, sv = (y - 54.0) / 12.2;
    if (su * su + sv * sv <= 1.0) return fur(x, y, 0.36 + 0.54 * Math.sqrt(Math.max(0, 1 - su * su - sv * sv)) - sv * 0.2);
    return null;
  }, false);
  // Warm gentle brown eyes (wider, brighter, sweeter expression!)
  for (const [ex, ey] of [[91, 44], [112, 43]]) {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.7) headBuf[(ey + dy) * N + (ex + dx)] = d <= 3.4 ? rgb(26, 16, 16) : rgb(98, 56, 28);
    }
    headBuf[(ey - 2) * N + (ex - 1)] = rgb(255, 255, 255);
    headBuf[(ey - 2) * N + ex] = rgb(255, 255, 255);
    headBuf[(ey - 1) * N + (ex - 1)] = rgb(255, 244, 218);
  }
  // Big glossy wet black nose + broad happy retriever smile
  for (let dy = -4; dy <= 4; dy++) for (let dx = -6; dx <= 6; dx++) {
    if ((dx * dx) / 36 + (dy * dy) / 16 <= 1.0) headBuf[(52 + dy) * N + (123 + dx)] = (dx < -1 && dy < -1) ? rgb(120, 120, 146) : rgb(24, 18, 28);
  }
  for (let x = 104; x <= 126; x++) {
    const my = Math.round(58 + Math.sin(((x - 104) / 22) * Math.PI) * 3.8);
    headBuf[my * N + x] = OUT; headBuf[(my - 1) * N + x] = OUT;
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 9.5;
    const breath = Math.round(Math.sin(ph * 2) * 0.65);
    const ei = Math.max(0, Math.min(2, Math.round(Math.sin(ph * 2 + 0.5) + 1)));

    px32.fill(0);

    // 1) Broad sweeping golden tail
    for (let y = 42; y < 142; y++) {
      const flex = Math.max(0, (124 - y) / 76);
      const dx = Math.round(sway * flex * flex);
      for (let x = 18; x < 76; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }

    // 2) Seated golden body
    for (let y = 60; y < 146; y++) {
      const srcY = y - (y < 92 ? breath : 0);
      if (srcY < 60 || srcY >= 145) continue;
      for (let x = 40; x < 130; x++) {
        const c = bodyBuf[srcY * N + x];
        if (c) px32[y * N + x] = c;
      }
    }

    // 3) Head & swaying floppy ears
    for (let y = 18; y < 78; y++) for (let x = 64; x < 142; x++) {
      const c = headBuf[y * N + x];
      if (c) px32[(y + breath) * N + x] = c;
    }
    const el = earLPoses[ei], er = earRPoses[2 - ei];
    for (let k = 0; k < el.length; k += 2) px32[el[k] + breath * N] = el[k + 1];
    for (let k = 0; k < er.length; k += 2) px32[er[k] + breath * N] = er[k + 1];

    // 4) Happy panting coral tongue
    const pant = Math.sin(ph * 4) * 1.5;
    for (let y = 61; y <= Math.round(70 + pant); y++) {
      const t = (y - 61) / (9 + pant), hw = Math.sin(t * Math.PI * 0.65 + 0.9) * 4.8;
      for (let x = Math.floor(115 - hw); x <= Math.ceil(115 + hw); x++) {
        const c = pick(TONGUE, 0.34 + 0.54 * (1 - t * 0.45) - (Math.abs(x - 115) < 0.7 ? 0.25 : 0), x, y, 0.25);
        px32[(y + breath) * N + x] = rgb(c[0], c[1], c[2]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_golden_retriever_hi;
},
function(){
const ani_chihuahua_dog_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay, v1x = bx - ax, v1y = by - ay, v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y, d01 = v0x * v1x + v0y * v1y, d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y, d12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (d00 * d11 - d01 * d01);
    const u = (d11 * d02 - d01 * d12) * inv, v = (d00 * d12 - d01 * d02) * inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  const CREAM = ["#9c7c60", "#c4a07e", "#e2c6a6", "#f4e4cc", "#fff8ee"].map(hex);
  const EAR_IN = ["#a86268", "#d68c90", "#f2b8ba", "#ffdce0"].map(hex);
  const OUT = rgb(78, 52, 38);

  function fur(x, y, baseL) {
    const g = (noise(x * 0.34 + y * 0.08, y * 0.16) - 0.5) * 0.16;
    const c = pick(CREAM, baseL + g, x, y, 0.30);
    return rgb(c[0], c[1], c[2]);
  }
  function stamp(buf, x0, y0, x1, y1, fn, over) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }

  // Cute curled sickle tail shivering/wagging rapidly!
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[64, 128], [49, 120], [45, 102], [50, 86], [44, 74]];
  const tailR = [6.4, 6.2, 5.8, 5.2, 4.2];
  stamp(tailBuf, 30, 64, 76, 140, (x, y) => {
    let best = 999, bestL = 0;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bestL = 0.28 + 0.56 * Math.max(0, -0.45 * nx - 0.5 * ny + 0.72 * nz);
      }
    }
    return best <= 1.0 ? fur(x, y, bestL) : null;
  }, false);

  // Delicate small seated chihuahua body grounded flat at y=140
  const bodyBuf = new Uint32Array(N * N);
  stamp(bodyBuf, 46, 98, 98, 142, (x, y) => {
    if (y > 139) return null;
    const ux = (x - 70) / 18, uy = (y - 120) / 19;
    if (ux * ux + uy * uy > 1.0) return null;
    return fur(x, y, 0.28 + 0.54 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy))));
  }, false);
  stamp(bodyBuf, 58, 76, 118, 140, (x, y) => {
    if (y > 138) return null;
    const t = (y - 80) / 58;
    if (t < 0) return null;
    const cx0 = 88 - t * 5, hw = 14.0 + Math.sin(t * Math.PI * 0.9) * 6.5 + t * 2.5;
    const ux = (x - cx0) / hw;
    if (Math.abs(ux) > 1.0) return null;
    return fur(x, y, 0.32 + 0.54 * Math.max(0, -0.42 * ux - 0.35 * (t - 0.4) + 0.74 * Math.sqrt(Math.max(0.01, 1 - ux * ux))));
  }, true);
  // Slender dainty front legs & tiny grounded paws
  for (const [lx, px0] of [[82, 84], [97, 99]]) {
    stamp(bodyBuf, lx - 10, 98, lx + 12, 143, (x, y) => {
      if (y <= 137) {
        const s = distSeg(x, y, lx, 102, px0, 134);
        const r = 6.4 - s.t * 1.1;
        if (s.d <= r) return fur(x, y, 0.34 + 0.52 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)));
      }
      const pu = (x - (px0 + 1.5)) / 7.2, pv = (y - 137) / 3.8;
      if (pu * pu + pv * pv <= 1.0 && y <= 140) return fur(x, y, 0.38 + 0.52 * Math.sqrt(Math.max(0, 1 - pu * pu - pv * pv)));
      return null;
    }, true);
  }

  // GIANT erect triangular chihuahua bat-ears (animated twitches!)
  function makeEar(outT, inT) {
    const arr = [], x0 = 32, y0 = 14, w = 112, h = 58;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (!inTri(x, y, ...outT)) continue;
      const k = (y - y0) * w + (x - x0);
      loc[k] = 1;
      if (inTri(x, y, ...inT)) {
        const c = pick(EAR_IN, 0.28 + 0.56 * ((y - 18) / 38), x, y, 0.32);
        col[k] = rgb(c[0], c[1], c[2]);
      } else col[k] = fur(x, y, 0.32 + 0.48 * (1 - (y - 18) / 42));
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const earLRest = makeEar([68, 60, 41, 22, 83, 45], [68, 55, 49, 31, 79, 46]);
  const earLTw = makeEar([68, 60, 35, 29, 83, 45], [68, 55, 43, 35, 79, 46]);
  const earRRest = makeEar([97, 45, 134, 22, 112, 60], [100, 46, 126, 31, 111, 55]);
  const earRTw = makeEar([97, 45, 139, 30, 112, 60], [100, 46, 131, 36, 111, 55]);

  // Iconic large apple-dome head & delicate dainty muzzle
  const headBuf = new Uint32Array(N * N);
  stamp(headBuf, 58, 34, 122, 88, (x, y) => {
    const ux = (x - 89.5) / 26.5, uy = (y - 59) / 23.0;
    const d = ux * ux + uy * uy;
    if (d > 1.0) return null;
    const nz = Math.sqrt(Math.max(0, 1 - d));
    let l = 0.30 + 0.58 * Math.max(0, -0.4 * ux - 0.5 * uy + 0.72 * nz);
    // Subtle brighter cream forehead & muzzle
    if (uy > 0.25 && Math.abs(ux) < 0.55) l += 0.14;
    return fur(x, y, l);
  }, false);
  // Soft rosy blush ovals
  for (const cx0 of [71, 108]) for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    if (dx * dx / 16 + dy * dy / 9 <= 1 && B4[((67 + dy) & 3) * 4 + ((cx0 + dx) & 3)] > 6) headBuf[(67 + dy) * N + (cx0 + dx)] = rgb(246, 188, 186);
  }
  // Tiny glossy dark button nose & sweet smile
  for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    if ((dx * dx) / 16 + (dy * dy) / 9 <= 1.0) headBuf[(66 + dy) * N + (90 + dx)] = (dx < -1 && dy < -1) ? rgb(120, 112, 130) : rgb(30, 18, 22);
  }
  for (const [mx, my] of [[86, 71], [87, 72], [88, 72], [89, 71], [90, 70], [91, 71], [92, 72], [93, 72], [94, 71]]) headBuf[my * N + mx] = OUT;

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const shiver = Math.sin(ph * 8) * 3.8; // brisk happy small-dog tail wag!
    const breath = Math.round(Math.sin(ph * 2) * 0.55);

    px32.fill(0);
    // 1) Briskly wagging sickle tail
    for (let y = 64; y < 140; y++) {
      const flex = Math.max(0, (124 - y) / 54);
      const dx = Math.round(shiver * flex);
      for (let x = 30; x < 76; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }
    // 2) Body
    for (let y = 74; y < 144; y++) for (let x = 44; x < 120; x++) {
      const c = bodyBuf[y * N + x];
      if (c) px32[(y < 96 ? y + breath : y) * N + x] = c;
    }
    // 3) Giant twitching ears
    const el = (f === 10 || f === 11 || f === 14 || f === 15) ? earLTw : earLRest;
    const er = (f === 30 || f === 31 || f === 34 || f === 35) ? earRTw : earRRest;
    for (let k = 0; k < el.length; k += 2) px32[el[k] + breath * N] = el[k + 1];
    for (let k = 0; k < er.length; k += 2) px32[er[k] + breath * N] = er[k + 1];
    // 4) Apple-dome head
    for (let y = 34; y < 88; y++) for (let x = 58; x < 122; x++) {
      const c = headBuf[y * N + x];
      if (c) px32[(y + breath) * N + x] = c;
    }
    // 5) Huge sparkling doe eyes with blink
    const blink = (f === 22 || f === 23);
    for (const [ex, ey] of [[78.5, 58.0 + breath], [100.5, 58.0 + breath]]) {
      if (blink) {
        for (let dx = -6; dx <= 6; dx++) px32[Math.round(ey + 1.2 - dx * dx / 28) * N + Math.round(ex + dx)] = OUT;
      } else {
        for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy / 1.05);
          if (d <= 6.2) px32[Math.round(ey + dy) * N + Math.round(ex + dx)] = d <= 4.7 ? rgb(24, 14, 16) : rgb(104, 62, 38);
          if (Math.hypot(dx + 2.0, dy + 2.2) <= 2.1) px32[Math.round(ey + dy) * N + Math.round(ex + dx)] = rgb(255, 255, 255);
          else if (Math.hypot(dx - 2.4, dy - 2.4) <= 1.0) px32[Math.round(ey + dy) * N + Math.round(ex + dx)] = rgb(255, 232, 208);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chihuahua_dog_hi;
},
function(){
const ani_dachshund_dog_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }

  const BLACK = ["#12101a", "#201d30", "#322e48", "#4d486a", "#726a8e"].map(hex);
  const TAN = ["#6a2e12", "#9e4a1c", "#d2702c", "#f49c48", "#ffc476"].map(hex);
  const OUT = rgb(14, 12, 22);

  function coat(x, y, baseL, isTan) {
    const g = (noise(x * 0.36 + y * 0.08, y * 0.14) - 0.5) * 0.16;
    const c = pick(isTan ? TAN : BLACK, baseL + g, x, y, 0.30);
    return rgb(c[0], c[1], c[2]);
  }
  function stamp(buf, x0, y0, x1, y1, fn, over) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }

  // Long glossy black-and-tan sausage torso + proud chest + elongated snout facing right
  const bodyBuf = new Uint32Array(N * N);
  stamp(bodyBuf, 28, 66, 122, 118, (x, y) => {
    const s = distSeg(x, y, 42, 88, 102, 86);
    const r = 16.5 - s.t * 1.2 + Math.sin(s.t * Math.PI) * 1.4;
    if (s.d > r) return null;
    const uy = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2));
    // Warm rust-tan chest & underbelly stripe!
    const isTan = (uy > 0.56) || (s.t > 0.84 && uy > -0.15);
    let l = 0.24 + 0.56 * Math.max(0, -0.3 * (s.t - 0.5) - 0.55 * uy + 0.72 * nz);
    if (!isTan && uy < -0.25 && uy > -0.68) l += 0.16; // glossy dachshund coat sheen!
    return coat(x, y, l, isTan);
  }, false);

  // Sleek neck & classic elongated snout head
  stamp(bodyBuf, 94, 46, 152, 92, (x, y) => {
    // Neck bridge
    const ns = distSeg(x, y, 102, 83, 112, 66);
    if (ns.d <= 12.2) return coat(x, y, 0.26 + 0.54 * Math.sqrt(Math.max(0.01, 1 - (ns.d / 12.2) ** 2)), x > 107 && y > 74);
    // Smooth rounded cranium
    const hx = (x - 116) / 16.5, hy = (y - 63) / 14.5, hd = hx * hx + hy * hy;
    if (hd <= 1.0) {
      const brow = Math.hypot(x - 122, y - 55) < 2.6;
      const cheekTan = hy > 0.38 && hx > 0.1;
      return coat(x, y, 0.28 + 0.56 * Math.max(0, -0.38 * hx - 0.5 * hy + 0.72 * Math.sqrt(Math.max(0, 1 - hd))), brow || cheekTan);
    }
    // Signature long dachshund snout extending right
    const ss = distSeg(x, y, 126, 65, 144, 67);
    const sr = 8.4 - ss.t * 2.4;
    if (ss.d <= sr) {
      const uy = (y - ss.qy) / sr;
      return coat(x, y, 0.30 + 0.54 * Math.sqrt(Math.max(0.01, 1 - (ss.d / sr) ** 2)), uy > 0.12);
    }
    return null;
  }, true);

  // Bright dark eye, shiny wet black nose & smiling mouth
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (dx * dx + dy * dy <= 9) bodyBuf[(60 + dy) * N + (123 + dx)] = rgb(18, 12, 18);
  }
  bodyBuf[59 * N + 122] = rgb(255, 255, 255);
  for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    if ((dx * dx) / 16 + (dy * dy) / 9 <= 1) bodyBuf[(65 + dy) * N + (146 + dx)] = (dx < -1 && dy < -1) ? rgb(120, 118, 144) : rgb(20, 14, 24);
  }
  for (let x = 132; x <= 146; x++) bodyBuf[Math.round(70 + Math.sin((x - 132) / 14 * Math.PI) * 1.5) * N + x] = OUT;

  // Helper to build a short tan dachshund leg sprite for trotting!
  function makeLeg(lx, ly, lift, shadeOff) {
    const arr = [], x0 = Math.floor(lx - 12), y0 = Math.floor(ly - 6), w = 28, h = 36;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const s = distSeg(x, y, lx, ly, lx + 2, ly + 22 - lift);
      const r = 6.2 - s.t * 0.4;
      const pu = (x - (lx + 4.5)) / 7.2, pv = (y - (ly + 23 - lift)) / 3.8;
      if (s.d <= r || (pu * pu + pv * pv <= 1.0 && y <= ly + 25 - lift)) {
        const k = (y - y0) * w + (x - x0);
        loc[k] = 1;
        col[k] = coat(x, y, 0.28 + 0.48 * (s.d <= r ? Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)) : 0.7) + shadeOff, true);
      }
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if (y > ly + 4 && ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w]))) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const legStatesBL = [0, 3, 6].map(l => makeLeg(48, 96, l, -0.18));
  const legStatesFL = [0, 3, 6].map(l => makeLeg(96, 95, l, -0.18));
  const legStatesBN = [0, 3, 6].map(l => makeLeg(41, 96, l, 0.04));
  const legStatesFN = [0, 3, 6].map(l => makeLeg(104, 95, l, 0.04));

  // Long velvety drooping glossy ear
  function makeEar(ang) {
    const arr = [], x0 = 90, y0 = 50, w = 36, h = 44;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = x - 109, dy = y - 70;
      const ux = (dx * ca + dy * sa) / 9.2, uy = (-dx * sa + dy * ca) / 16.5;
      const env = 0.72 + Math.max(0, uy) * 0.34;
      if ((ux / env) ** 2 + uy * uy <= 1.0) {
        const k = (y - y0) * w + (x - x0);
        loc[k] = 1;
        col[k] = coat(x, y, 0.24 + 0.50 * Math.max(0, -0.3 * ux - 0.45 * uy + 0.65), false);
      }
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const earPoses = [0.24, 0.34, 0.44].map(makeEar);

  // Thin happy wagging tail on left
  function makeTail(ang) {
    const arr = [], x0 = 10, y0 = 46, w = 34, h = 44;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    const bx = 32, by = 82, tx = bx - Math.cos(ang) * 18, ty = by - Math.sin(ang) * 20;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const s = distSeg(x, y, bx, by, tx, ty), r = 4.2 - s.t * 1.4;
      if (s.d <= r) {
        const k = (y - y0) * w + (x - x0);
        loc[k] = 1;
        col[k] = coat(x, y, 0.30 + 0.48 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)), false);
      }
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const tailPoses = [0.35, 0.65, 0.95, 1.25].map(makeTail);

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const stepA = Math.max(0, Math.min(2, Math.round((Math.sin(ph * 4) + 1))));
    const stepB = 2 - stepA;
    const bounce = Math.round(Math.abs(Math.sin(ph * 4)) * -2.0);
    const wag = Math.max(0, Math.min(3, Math.round((Math.sin(ph * 4 + 0.4) + 1) * 1.5)));
    const ei = Math.max(0, Math.min(2, Math.round(Math.sin(ph * 4 + 0.8) + 1)));

    px32.fill(0);

    // 1) Far legs trotting (diagonal pair)
    const bl = legStatesBL[stepB], fl = legStatesFL[stepA];
    for (let k = 0; k < bl.length; k += 2) px32[bl[k]] = bl[k + 1];
    for (let k = 0; k < fl.length; k += 2) px32[fl[k]] = fl[k + 1];

    // 2) Wagging tail
    const tp = tailPoses[wag];
    for (let k = 0; k < tp.length; k += 2) px32[tp[k] + bounce * N] = tp[k + 1];

    // 3) Glossy long torso + snout head
    for (let y = 44; y < 118; y++) for (let x = 26; x < 154; x++) {
      const c = bodyBuf[y * N + x];
      if (c) px32[(y + bounce) * N + x] = c;
    }

    // 4) Near legs trotting
    const bn = legStatesBN[stepA], fn = legStatesFN[stepB];
    for (let k = 0; k < bn.length; k += 2) px32[bn[k]] = bn[k + 1];
    for (let k = 0; k < fn.length; k += 2) px32[fn[k]] = fn[k + 1];

    // 5) Velvety drooping ear jiggling slightly with trot
    const ep = earPoses[ei];
    for (let k = 0; k < ep.length; k += 2) px32[ep[k] + bounce * N] = ep[k + 1];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_dachshund_dog_hi;
},
function(){
const ani_husky_dog_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay, v1x = bx - ax, v1y = by - ay, v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y, d01 = v0x * v1x + v0y * v1y, d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y, d12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (d00 * d11 - d01 * d01);
    const u = (d11 * d02 - d01 * d12) * inv, v = (d00 * d12 - d01 * d02) * inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  const GRAY = ["#343c52", "#4e5872", "#6e7a96", "#94a0bc", "#b6c0d8"].map(hex);
  const WHITE = ["#98a4be", "#c4cde2", "#e4e9f4", "#f4f7fc", "#ffffff"].map(hex);
  const EYE_ICE = ["#144a8e", "#2b88df", "#70c8ff", "#daf4ff"].map(hex);
  const OUT = rgb(36, 40, 58);

  function coat(x, y, baseL, isWhite) {
    const g = (noise(x * 0.34 + y * 0.08, y * 0.16) - 0.5) * 0.22;
    const c = pick(isWhite ? WHITE : GRAY, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }
  function stamp(buf, x0, y0, x1, y1, fn, over) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }

  // Thick fluffy curled wolf-tail behind left haunch
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[62, 128], [45, 118], [36, 98], [39, 76], [48, 58], [38, 48]];
  const tailR = [11.5, 13.0, 12.6, 11.4, 9.6, 7.2];
  stamp(tailBuf, 16, 36, 76, 144, (x, y) => {
    let best = 999, bestL = 0, isTip = false;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t + Math.sin(s.t * 12) * 1.4;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bestL = 0.28 + 0.56 * Math.max(0, -0.45 * nx - 0.5 * ny + 0.72 * nz);
        isTip = (ny > 0.25 && k <= 2) || k >= 4;
      }
    }
    return best <= 1.0 ? coat(x, y, bestL, isTip) : null;
  }, false);

  // Regal sturdy seated husky body grounded at y=141
  const bodyBuf = new Uint32Array(N * N);
  // Hind haunch (gray outer, snowy lower leg/paw)
  stamp(bodyBuf, 40, 92, 100, 143, (x, y) => {
    if (y > 140) return null;
    const ux = (x - 67) / 23.5, uy = (y - 118) / 22.5;
    if (ux * ux + uy * uy > 1.0) return null;
    return coat(x, y, 0.24 + 0.56 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy))) - (y > 136 ? 0.14 : 0), uy > 0.55);
  }, false);
  stamp(bodyBuf, 44, 130, 74, 144, (x, y) => {
    const ux = (x - 58) / 10.5, uy = (y - 137) / 4.8;
    if (ux * ux + uy * uy <= 1.0 && y <= 141) return coat(x, y, 0.34 + 0.5 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)) - (uy > 0.35 ? 0.2 : 0), true);
    return null;
  }, true);
  // Broad wolf torso with sharp slate-gray coat & snow-white chest
  stamp(bodyBuf, 54, 62, 126, 141, (x, y) => {
    if (y > 138) return null;
    const t = (y - 66) / 72;
    if (t < 0) return null;
    const cx0 = 89 - t * 6, hw = 19.5 + Math.sin(t * Math.PI * 0.88) * 9.0 + t * 2.5;
    const ux = (x - cx0) / hw;
    if (Math.abs(ux) > 1.0) return null;
    const isWhite = ux > -0.25 && ux < 0.72;
    return coat(x, y, 0.28 + 0.56 * Math.max(0, -0.42 * ux - 0.3 * (t - 0.4) + 0.74 * Math.sqrt(Math.max(0.01, 1 - ux * ux))), isWhite);
  }, true);
  // Thick fluffy white wolf chest ruff
  stamp(bodyBuf, 68, 66, 122, 108, (x, y) => {
    const dx = (x - 96) / 20.5, dy = (y - 84) / 16.0;
    if (dx * dx + dy * dy <= 1.0 + 0.1 * Math.sin(Math.atan2(dy, dx) * 9)) {
      return coat(x, y, 0.38 + 0.54 * Math.sqrt(Math.max(0.01, 1 - Math.min(0.99, dx * dx + dy * dy))) - dy * 0.22, true);
    }
    return null;
  }, true);
  // Sturdy snowy forelegs & flat wolf paws
  for (const [lx, px0] of [[84, 86], [102, 104]]) {
    stamp(bodyBuf, lx - 13, 92, lx + 15, 144, (x, y) => {
      if (y <= 138) {
        const s = distSeg(x, y, lx, 98, px0, 135);
        const r = 8.0 - s.t * 0.6;
        if (s.d <= r) return coat(x, y, 0.34 + 0.52 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)), true);
      }
      const pu = (x - (px0 + 1.5)) / 9.2, pv = (y - 137.5) / 4.5;
      if (pu * pu + pv * pv <= 1.0 && y <= 141) {
        let l = 0.36 + 0.52 * Math.max(0, -0.4 * pu - 0.45 * pv + 0.7 * Math.sqrt(Math.max(0, 1 - pu * pu - pv * pv)));
        if ((Math.abs(pu + 0.28) < 0.08 || Math.abs(pu - 0.3) < 0.08) && pv > 0.05) l -= 0.28;
        return coat(x, y, l, true);
      }
      return null;
    }, true);
  }

  // Sharp upright wolf ears (right static, left twitches!)
  stamp(bodyBuf, 94, 15, 120, 50, (x, y) => {
    if (!inTri(x, y, 97, 38, 113, 18, 115, 48)) return null;
    return coat(x, y, 0.34 + 0.48 * ((y - 18) / 28), inTri(x, y, 101, 38, 110, 25, 111, 44));
  }, true);
  function makeLeftEar(tipX, tipY) {
    const arr = [], x0 = 52, y0 = 14, w = 36, h = 38;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (!inTri(x, y, 66, 48, tipX, tipY, 85, 38)) continue;
      const k = (y - y0) * w + (x - x0);
      loc[k] = 1;
      col[k] = coat(x, y, 0.34 + 0.48 * ((y - tipY) / 28), inTri(x, y, 70, 44, tipX + 3, tipY + 7, 81, 38));
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const earLRest = makeLeftEar(68, 17);
  const earLTw = makeLeftEar(60, 22);

  // Regal husky head & iconic dark-cap white mask + ice-blue eyes!
  const headBuf = new Uint32Array(N * N);
  stamp(headBuf, 64, 24, 138, 78, (x, y) => {
    const ux = (x - 95) / 24.0, uy = (y - 49) / 21.0, d = ux * ux + uy * uy;
    if (d <= 1.0) {
      // Iconic smooth wolf mask: slate-gray cap curving gracefully over rounded white eye-arch mask
      const capDip = Math.exp(-Math.pow((ux - 0.14) * 5.0, 2)) * 0.34;
      const eyeArch = Math.exp(-Math.pow((Math.abs(ux - 0.14) - 0.38) * 4.5, 2)) * 0.14;
      const isWhite = uy > (-0.28 + capDip - eyeArch);
      return coat(x, y, 0.30 + 0.56 * Math.max(0, -0.38 * ux - 0.5 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - d))), isWhite);
    }
    const su = (x - 114) / 14.5, sv = (y - 56.5) / 10.5;
    if (su * su + sv * sv <= 1.0) return coat(x, y, 0.38 + 0.52 * Math.sqrt(Math.max(0, 1 - su * su - sv * sv)) - sv * 0.2, true);
    return null;
  }, false);

  // Piercing glacier-blue wolf eyes + dark eyebrows
  for (const [ex, ey] of [[91, 47], [108, 47]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = (dx * dx) / 25 + (dy * dy) / 16;
      if (d <= 1.0) {
        if (Math.hypot(dx, dy) <= 1.7) headBuf[(ey + dy) * N + (ex + dx)] = rgb(16, 22, 38);
        else {
          const c = pick(EYE_ICE, 0.30 + 0.54 * (dy * 0.2 + 0.5), ex + dx, ey + dy, 0.24);
          headBuf[(ey + dy) * N + (ex + dx)] = rgb(c[0], c[1], c[2]);
        }
      } else if (d <= 1.38) headBuf[(ey + dy) * N + (ex + dx)] = OUT;
    }
    headBuf[(ey - 1) * N + (ex - 1)] = rgb(255, 255, 255);
  }
  // Sharp glossy black nose & composed noble smile
  for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
    if ((dx * dx) / 25 + (dy * dy) / 12 <= 1.0) headBuf[(54 + dy) * N + (123 + dx)] = (dx < -1 && dy < -1) ? rgb(120, 126, 152) : rgb(22, 22, 34);
  }
  for (let x = 109; x <= 123; x++) headBuf[Math.round(60 + Math.sin(((x - 109) / 14) * Math.PI) * 2.0) * N + x] = OUT;

  function drawBreathPuff(cx, cy, r, edgeCol) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
      const d = Math.hypot(dx, dy);
      const x = cx + dx, y = cy + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (d <= r) px32[y * N + x] = (dx < -0.5 || dy < -0.5) ? rgb(250, 252, 255) : rgb(216, 228, 246);
      else if (d <= r + 1.05) px32[y * N + x] = edgeCol;
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const sway = Math.sin(ph) * 6.5;
    const breath = Math.round(Math.sin(ph) * 0.8);

    px32.fill(0);

    // 1) Swaying fluffy curled tail
    for (let y = 36; y < 144; y++) {
      const flex = Math.max(0, (124 - y) / 78);
      const dx = Math.round(sway * flex * flex);
      for (let x = 16; x < 76; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }

    // 2) Husky body
    for (let y = 14; y < 146; y++) {
      const srcY = y - (y < 90 ? breath : 0);
      if (srcY < 14 || srcY >= 145) continue;
      for (let x = 40; x < 128; x++) {
        const c = bodyBuf[srcY * N + x];
        if (c) px32[y * N + x] = c;
      }
    }

    // 3) Twitching left wolf ear
    const el = (f === 16 || f === 17 || f === 20 || f === 21) ? earLTw : earLRest;
    for (let k = 0; k < el.length; k += 2) px32[el[k] + breath * N] = el[k + 1];

    // 4) Regal husky head
    for (let y = 24; y < 78; y++) for (let x = 64; x < 138; x++) {
      const c = headBuf[y * N + x];
      if (c) px32[(y + breath) * N + x] = c;
    }

    // 5) Frosty white winter breath puffs exhaled smoothly!
    const bt = (f % 24) / 24;
    if (bt < 0.85) {
      const bx = 128 + bt * 18;
      const by = 56 + breath - bt * 8;
      const r1 = Math.sin(bt / 0.85 * Math.PI) * 5.2;
      drawBreathPuff(bx, by, r1, rgb(146, 162, 198));
      if (bt > 0.25 && bt < 0.78) drawBreathPuff(bx + 5, by - 3, r1 * 0.68, rgb(162, 178, 212));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_husky_dog_hi;
},
function(){
const ani_cockatiel_bird_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }

  const CREAM = ["#a69264", "#d0be88", "#eee0a8", "#faf0ca", "#fffce8"].map(hex);
  const CREST = ["#aa800c", "#dca81c", "#f8d438", "#ffec6c", "#fff8b8"].map(hex);
  const CHEEK = ["#ac3216", "#de5a20", "#fa8836", "#ffb064"].map(hex);
  const GRAY = ["#444650", "#686b76", "#90939e", "#babcc4", "#e0e2e8"].map(hex);
  const WHITE = ["#a8abb8", "#d2d5de", "#eceef4", "#ffffff"].map(hex);
  const BEAK = ["#3c3c48", "#626270", "#8e8e9c", "#b8b8c6"].map(hex);
  const WOOD = ["#341e14", "#58341e", "#82522c", "#ab7644", "#cf9c66"].map(hex);
  const FOOT = ["#745258", "#9e747a", "#c89ea2", "#e8c4c4"].map(hex);
  const OUT = rgb(52, 38, 30);

  function stamp(buf, x0, y0, x1, y1, fn, over, edgeCol = OUT) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = edgeCol;
      }
    }
  }

  // Static rustic textured wood perch branch + perched bird body & long tail!
  const perchBuf = new Uint32Array(N * N);
  stamp(perchBuf, 28, 108, 136, 134, (x, y) => {
    const cy0 = 122 + Math.sin(x * 0.04) * 2.2 - (x - 82) * 0.05;
    const hw = 5.4 - Math.abs(x - 82) * 0.015;
    const dy = y - cy0;
    if (Math.abs(dy) > hw) return null;
    const nz = Math.sqrt(Math.max(0.01, 1 - (dy / hw) ** 2));
    const grain = (noise(x * 0.14, y * 0.65) - 0.5) * 0.24 + (Math.sin(y * 0.9 + noise(x * 0.1, y * 0.2) * 3) > 0.72 ? -0.18 : 0);
    const c = pick(WOOD, 0.26 + 0.56 * nz - (dy / hw) * 0.28 + grain, x, y, 0.3);
    return rgb(c[0], c[1], c[2]);
  }, false, rgb(36, 20, 14));

  // Long graceful tail feathers angling down-left beneath branch!
  const bodyBuf = new Uint32Array(N * N);
  stamp(bodyBuf, 28, 96, 86, 152, (x, y) => {
    const s = distSeg(x, y, 72, 104, 41, 144);
    const r = 10.5 - s.t * 6.0;
    if (s.d > r) return null;
    const ny = (y - s.qy) / r;
    const featherSeam = Math.sin((ny * 6.0)) > 0.85 ? -0.18 : 0;
    const c = pick(GRAY, 0.24 + 0.50 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)) + featherSeam, x, y, 0.3);
    return rgb(c[0], c[1], c[2]);
  }, false);

  // Sleek perched pearl-gray & soft-cream cockatiel torso
  stamp(bodyBuf, 54, 56, 114, 126, (x, y) => {
    const s = distSeg(x, y, 89, 68, 72, 112);
    const r = 16.5 + Math.sin(s.t * Math.PI * 0.92) * 6.5 - s.t * 2.0;
    if (s.d > r) return null;
    const ux = (x - s.qx) / r, nz = Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2));
    // Soft cream breast facing right, silky pearl-gray back & folded wing on left!
    const isWing = ux < 0.28 - s.t * 0.14;
    const isWhiteBar = isWing && ux > -0.18 && ux < 0.18 && s.t > 0.18 && s.t < 0.72;
    const ftex = (noise(x * 0.36, y * 0.16) - 0.5) * 0.18;
    if (isWhiteBar) {
      const c = pick(WHITE, 0.34 + 0.52 * nz + ftex, x, y, 0.28);
      return rgb(c[0], c[1], c[2]);
    }
    if (isWing) {
      const barb = Math.sin(y * 0.48 - x * 0.18) > 0.82 ? -0.14 : 0;
      const c = pick(GRAY, 0.30 + 0.52 * nz - 0.18 * ux + ftex + barb, x, y, 0.32);
      return rgb(c[0], c[1], c[2]);
    }
    const c = pick(CREAM, 0.32 + 0.52 * nz - 0.18 * ux + ftex, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }, true);

  // Cute pink-taupe toes gripping over wood branch
  const footBuf = new Uint32Array(N * N);
  for (const fx of [72, 86]) {
    for (let k = -1; k <= 1; k++) {
      stamp(footBuf, fx - 6, 114, fx + 8, 129, (x, y) => {
        const s = distSeg(x, y, fx + k * 2.8, 117, fx + k * 3.0 + 1, 124);
        if (s.d <= 1.8) {
          const c = pick(FOOT, 0.35 + 0.52 * (1 - s.d / 1.8), x, y, 0.26);
          return rgb(c[0], c[1], c[2]);
        }
        return null;
      }, true);
    }
  }

  // Head + sweeping lemon-yellow crest (moves rhythmically up & down!)
  function buildHead(lift, crestPerk) {
    const buf = new Uint32Array(N * N);
    // Iconic swept sunny-yellow crest feathers!
    const fts = [
      [[84, 38 + lift], [74, 24 + lift - crestPerk], [64, 15 + lift - crestPerk * 1.4]],
      [[88, 37 + lift], [80, 22 + lift - crestPerk], [74, 12 + lift - crestPerk * 1.6]],
      [[92, 38 + lift], [88, 25 + lift - crestPerk * 0.8], [86, 17 + lift - crestPerk * 1.2]]
    ];
    stamp(buf, 54, 8, 108, 52 + lift, (x, y) => {
      let best = 999, bl = 0;
      for (const [p0, p1, p2] of fts) {
        const s1 = distSeg(x, y, p0[0], p0[1], p1[0], p1[1]);
        const s2 = distSeg(x, y, p1[0], p1[1], p2[0], p2[1]);
        const r1 = 3.4 - s1.t * 1.0, r2 = 2.4 - s2.t * 1.5;
        if (s1.d <= r1 && s1.d / r1 < best) { best = s1.d / r1; bl = 0.45 + 0.45 * (1 - best) + s1.t * 0.1; }
        if (s2.d <= r2 && s2.d / r2 < best) { best = s2.d / r2; bl = 0.55 + 0.42 * (1 - best); }
      }
      if (best <= 1.0) { const c = pick(CREST, bl, x, y, 0.28); return rgb(c[0], c[1], c[2]); }
      return null;
    }, false);
    // Curved slate-pearl hooked cockatiel beak!
    stamp(buf, 100, 42 + lift, 124, 66 + lift, (x, y) => {
      const ux = (x - 106) / 11.5, uy = (y - (50 + lift)) / 7.8;
      if (ux >= 0 && ux * ux + uy * uy <= 1.0 && uy < 0.72 - ux * 0.3) {
        const c = pick(BEAK, 0.30 + 0.56 * Math.max(0, -0.3 * ux - 0.55 * uy + 0.5), x, y, 0.28);
        return rgb(c[0], c[1], c[2]);
      }
      // Sharp curved downward tip
      const s = distSeg(x, y, 113, 49 + lift, 117, 58 + lift);
      if (s.d <= 3.0 - s.t * 2.1) {
        const c = pick(BEAK, 0.24 + 0.4 * (1 - s.t), x, y, 0.26);
        return rgb(c[0], c[1], c[2]);
      }
      return null;
    }, false);
    // Rounded cream-vanilla head with soft lemon forehead
    stamp(buf, 68, 28 + lift, 116, 76 + lift, (x, y) => {
      const ux = (x - 91) / 17.5, uy = (y - (51 + lift)) / 18.0, d = ux * ux + uy * uy;
      if (d > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - d));
      const ftex = (noise(x * 0.38, y * 0.38) - 0.5) * 0.14;
      const isCrown = uy < -0.25;
      const c = pick(isCrown ? CREST : CREAM, 0.34 + 0.52 * nz - 0.18 * ux - 0.18 * uy + ftex, x, y, 0.30);
      return rgb(c[0], c[1], c[2]);
    }, true);
    // Iconic vibrant tangerine cheek circle!
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.6) {
        const c = pick(CHEEK, 0.34 + 0.52 * (1 - d / 6.0) - dy * 0.04, 92 + dx, 54 + lift + dy, 0.28);
        buf[(54 + lift + dy) * N + (92 + dx)] = rgb(c[0], c[1], c[2]);
      }
    }
    // Bright glossy black bead eye with crisp pale eyering
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.7) buf[(47 + lift + dy) * N + (100 + dx)] = d <= 2.9 ? rgb(20, 16, 22) : rgb(186, 174, 152);
    }
    buf[(46 + lift) * N + 99] = rgb(255, 255, 255);
    const out = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) out.push(i, buf[i]);
    return Int32Array.from(out);
  }

  // 9 silky smooth head-bob + crest-perk poses!
  const headPoses = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(l => buildHead(l, -l * 0.55));

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const bobWave = Math.sin(ph * 2);
    const hi = Math.max(0, Math.min(8, Math.round((bobWave + 1) * 4)));
    const bodyBob = Math.round(bobWave * 1.4);

    px32.fill(0);

    // 1) Long tail + body behind branch (tiny vertical rhythm bounce)
    for (let y = 52; y < 152; y++) {
      const srcY = y - (y < 118 ? bodyBob : 0);
      if (srcY < 52 || srcY >= 152) continue;
      for (let x = 28; x < 118; x++) {
        const c = bodyBuf[srcY * N + x];
        if (c) px32[y * N + x] = c;
      }
    }
    // 2) Wood perch branch
    for (let y = 108; y < 134; y++) for (let x = 28; x < 136; x++) {
      const c = perchBuf[y * N + x];
      if (c) px32[y * N + x] = c;
    }
    // 3) Delicate curled toes over branch
    for (let y = 114; y < 130; y++) for (let x = 64; x < 98; x++) {
      const c = footBuf[y * N + x];
      if (c) px32[y * N + x] = c;
    }
    // 4) Dancing bobbing head with perky yellow crest
    const hp = headPoses[hi];
    for (let k = 0; k < hp.length; k += 2) px32[hp[k]] = hp[k + 1];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_cockatiel_bird_hi;
},
function(){
const ani_chipmunk_cute_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }

  const BROWN = ["#5e2c14", "#8e481e", "#bc682e", "#e08e48", "#f6b874"].map(hex);
  const STRIPE_D = ["#1e100c", "#3a2016", "#583422"].map(hex);
  const CREAM = ["#b49678", "#dcc2a2", "#f4e2c8", "#fff6e8"].map(hex);
  const ACORN_CAP = ["#442c1a", "#6c482a", "#946a40", "#bc9060"].map(hex);
  const ACORN_NUT = ["#5c3012", "#8e4c1a", "#be722a", "#e49c4c"].map(hex);
  const OUT = rgb(48, 26, 16);

  function stamp(buf, x0, y0, x1, y1, fn, over) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }
  function fur(x, y, baseL, ramp) {
    const g = (noise(x * 0.36 + y * 0.1, y * 0.18) - 0.5) * 0.20;
    const c = pick(ramp, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }

  // Big fluffy russet squirrel tail sweeping gracefully behind back on left
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[64, 128], [46, 118], [36, 96], [39, 70], [49, 46], [56, 36]];
  const tailR = [11.5, 14.5, 16.0, 15.0, 12.2, 8.2];
  stamp(tailBuf, 14, 24, 78, 144, (x, y) => {
    let best = 999, bl = 0, band = false;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t + Math.sin(s.t * 14 + k * 2) * 1.6;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bl = 0.26 + 0.56 * Math.max(0, -0.45 * nx - 0.5 * ny + 0.72 * nz);
        band = (best > 0.65 && best < 0.85 && nx < 0.1);
      }
    }
    return best <= 1.0 ? fur(x, y, bl, band ? STRIPE_D : BROWN) : null;
  }, false);

  // Plump striped chipmunk body grounded flat at y=140
  const bodyBuf = new Uint32Array(N * N);
  // Cute hind foot peeking out below
  stamp(bodyBuf, 60, 128, 108, 144, (x, y) => {
    const ux = (x - 84) / 17, uy = (y - 137) / 5.2;
    if (ux * ux + uy * uy <= 1.0 && y <= 141) return fur(x, y, 0.30 + 0.50 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)), BROWN);
    return null;
  }, false);
  // Plump curved russet back with iconic BLACK-WHITE-BLACK dorsal stripes!
  stamp(bodyBuf, 50, 68, 118, 140, (x, y) => {
    if (y > 138) return null;
    const ux = (x - 82) / 24.5, uy = (y - 104) / 30.0, d = ux * ux + uy * uy;
    if (d > 1.0) return null;
    const nz = Math.sqrt(Math.max(0, 1 - d));
    // Soft plump cream belly on right side
    if (ux > 0.32 && uy > -0.35) return fur(x, y, 0.36 + 0.52 * nz - uy * 0.2, CREAM);
    // Iconic crisp longitudinal chipmunk stripes curving along the left back!
    let r = BROWN;
    if (uy > -0.78 && uy < 0.80) {
      const sOff = ux + uy * 0.12;
      if (sOff > -0.72 && sOff < -0.54) r = STRIPE_D;
      else if (sOff >= -0.54 && sOff < -0.34) r = CREAM;
      else if (sOff >= -0.34 && sOff < -0.14) r = STRIPE_D;
      else if (sOff >= -0.14 && sOff < 0.04) r = CREAM;
    }
    return fur(x, y, 0.28 + 0.56 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * nz), r);
  }, true);

  // Cute rounded chipmunk ears
  for (const [ex, ey] of [[73, 40], [102, 41]]) {
    stamp(bodyBuf, ex - 10, ey - 10, ex + 10, ey + 10, (x, y) => {
      const ux = (x - ex) / 7.8, uy = (y - ey) / 8.2;
      if (ux * ux + uy * uy <= 1.0) {
        return fur(x, y, 0.30 + 0.52 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)), (ux * ux + (uy + 0.1) ** 2 < 0.36) ? CREAM : BROWN);
      }
      return null;
    }, false);
  }

  // Head + chubby cheek-pouch puffing helper (2 animated chew states!)
  function buildHead(puff) {
    const buf = new Uint32Array(N * N);
    stamp(buf, 58, 34, 128, 86, (x, y) => {
      const ux = (x - 91) / 21.5, uy = (y - 59) / 18.5;
      // Plump stuffed cheek pouches bulging right & bottom-left!
      const c1 = ((x - 106) / (11.5 + puff)) ** 2 + ((y - 65) / (9.2 + puff * 0.5)) ** 2;
      const c2 = ((x - 77) / (10.5 + puff)) ** 2 + ((y - 66) / (8.6 + puff * 0.5)) ** 2;
      const d = Math.min(ux * ux + uy * uy, c1, c2);
      if (d > 1.0) return null;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(0.99, d)));
      // Creamy cheek mask & soft subtle outer eye-corner stripe (leaves eye clear & expressive!)
      const isCheek = (c1 < 1.0 || c2 < 1.0) && y > 60;
      const isEyeStripe = !isCheek && Math.abs(y - 54.5) < 1.9 && x > 76 && x < 91;
      return fur(x, y, 0.30 + 0.56 * Math.max(0, -0.4 * ux - 0.5 * uy + 0.72 * nz), isCheek ? CREAM : isEyeStripe ? STRIPE_D : BROWN);
    }, false);
    // Rosy blush dot on stuffed cheek
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx / 16 + dy * dy / 9 <= 1 && B4[((67 + dy) & 3) * 4 + ((105 + dx) & 3)] > 6) buf[(67 + dy) * N + (105 + dx)] = rgb(246, 174, 168);
    }
    // Bright glossy dark chipmunk eye with sweet pale rim
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.7) buf[(54 + dy) * N + (98 + dx)] = d <= 3.7 ? rgb(20, 12, 14) : rgb(242, 224, 198);
    }
    buf[52 * N + 97] = rgb(255, 255, 255);
    buf[52 * N + 96] = rgb(255, 255, 255);
    // Cute tiny dark pink nose
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if ((dx * dx) / 9 + (dy * dy) / 4 <= 1.0) buf[(60 + dy) * N + (112 + dx)] = rgb(138, 62, 68);
    }
    const arr = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) arr.push(i, buf[i]);
    return Int32Array.from(arr);
  }
  const headP0 = buildHead(0);
  const headP1 = buildHead(2.4);

  // Cute textured acorn + tiny grasping front paws (bobs rhythmically to munch!)
  const acornBuf = new Uint32Array(N * N);
  stamp(acornBuf, 98, 72, 134, 110, (x, y) => {
    const ux = (x - 115) / 10.5, uy = (y - 91) / 11.2, d = ux * ux + uy * uy;
    if (d > 1.0) return null;
    if (uy < -0.18) {
      // Cross-hatched bumpy acorn cap
      const hatch = ((x + y) % 4 === 0 || (x - y + 64) % 4 === 0) ? -0.18 : 0.08;
      const c = pick(ACORN_CAP, 0.30 + 0.54 * Math.sqrt(Math.max(0, 1 - d)) + hatch, x, y, 0.28);
      return rgb(c[0], c[1], c[2]);
    }
    const c = pick(ACORN_NUT, 0.28 + 0.62 * Math.max(0, -0.42 * ux - 0.5 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - d))), x, y, 0.28);
    return rgb(c[0], c[1], c[2]);
  }, false);
  // Tiny acorn stem
  acornBuf[78 * N + 115] = OUT; acornBuf[77 * N + 116] = OUT;
  // Little front paws gripping acorn sides
  stamp(acornBuf, 96, 86, 128, 108, (x, y) => {
    const p1 = Math.hypot((x - 104) / 6.2, (y - 94) / 4.2);
    const p2 = Math.hypot((x - 114) / 5.4, (y - 99) / 3.8);
    if (p1 <= 1.0 || p2 <= 1.0) return fur(x, y, 0.36 + 0.50 * (1 - Math.min(p1, p2) * 0.5), BROWN);
    return null;
  }, true);
  const acornList = [];
  for (let i = 0; i < N * N; i++) if (acornBuf[i]) acornList.push(i, acornBuf[i]);

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const sway = Math.sin(ph) * 8.0;
    const munch = Math.round(Math.sin(ph * 6) * 2.0); // cheerful nibbling bob!
    const puffy = Math.sin(ph * 6 + 0.8) > 0;

    px32.fill(0);

    // 1) Lush swaying fluffy tail
    for (let y = 24; y < 144; y++) {
      const flex = Math.max(0, (124 - y) / 90);
      const dx = Math.round(sway * flex * flex);
      for (let x = 14; x < 78; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }

    // 2) Striped plump body & rounded ears
    for (let y = 28; y < 144; y++) for (let x = 48; x < 120; x++) {
      const c = bodyBuf[y * N + x];
      if (c) px32[y * N + x] = c;
    }

    // 3) Puffing chewing head!
    const hp = puffy ? headP1 : headP0;
    for (let k = 0; k < hp.length; k += 2) px32[hp[k]] = hp[k + 1];

    // 4) Munching acorn & little paws bobbing to mouth!
    for (let k = 0; k < acornList.length; k += 2) {
      const i = acornList[k] + munch * N;
      if (i >= 0 && i < N * N) px32[i] = acornList[k + 1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chipmunk_cute_hi;
},
function(){
const ani_arctic_fox_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }

  const SNOW = ["#6e7da4", "#92a4c6", "#bacae4", "#dce6f6", "#f0f5fc", "#ffffff"].map(hex);
  const OUT = rgb(72, 86, 122);

  function fur(x, y, baseL) {
    const g = (noise(x * 0.32 + y * 0.1, y * 0.18) - 0.5) * 0.20;
    const c = pick(SNOW, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }
  function stamp(buf, x0, y0, x1, y1, fn, over) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }

  // Ultra-plush curled snow-white arctic fox body + small rounded ears!
  const bodyBuf = new Uint32Array(N * N);
  // Rear back puff of tail wrapping behind left side
  stamp(bodyBuf, 20, 68, 86, 134, (x, y) => {
    const ux = (x - 49) / 22.5, uy = (y - 102) / 21.5;
    const fluff = Math.sin(Math.atan2(uy, ux) * 10) * 0.06;
    const d = ux * ux + uy * uy;
    if (d > 1.0 + fluff) return null;
    return fur(x, y, 0.28 + 0.56 * Math.max(0, -0.4 * ux - 0.5 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - Math.min(0.99, d)))));
  }, false);
  // Seated fluffy body & chest ruff
  stamp(bodyBuf, 44, 66, 118, 128, (x, y) => {
    const ux = (x - 82) / 27.5, uy = (y - 98) / 26.0, d = ux * ux + uy * uy;
    if (d > 1.0) return null;
    return fur(x, y, 0.30 + 0.58 * Math.max(0, -0.42 * ux - 0.45 * uy + 0.72 * Math.sqrt(Math.max(0, 1 - d))));
  }, true);
  // Signature small rounded fluffy Arctic Fox ears!
  for (const [ex, ey] of [[68, 39], [104, 39]]) {
    stamp(bodyBuf, ex - 13, ey - 13, ex + 13, ey + 13, (x, y) => {
      const ux = (x - ex) / 10.2, uy = (y - ey) / 10.8;
      if (ux * ux + uy * uy <= 1.0) {
        const inner = (ux * ux + (uy - 0.12) ** 2 < 0.36);
        return fur(x, y, inner ? 0.22 + 0.42 * ((y - ey + 10) / 20) : 0.38 + 0.52 * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)));
      }
      return null;
    }, false);
  }
  // Plush wide-cheeked snow fox head & delicate muzzle
  stamp(bodyBuf, 50, 34, 126, 88, (x, y) => {
    const dx = x - 86, dy = y - 61;
    const ruff = dy > 2 && dy < 18 ? Math.sin(((dy - 2) / 16) * Math.PI) * 5.8 + Math.sin(dy * 1.4) * 1.1 : 0;
    const rx = 24.5 + ruff, ry = 19.8;
    const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (d <= 1.0) {
      return fur(x, y, 0.32 + 0.58 * Math.max(0, -0.42 * (dx / rx) - 0.5 * (dy / ry) + 0.72 * Math.sqrt(Math.max(0, 1 - d))));
    }
    // Delicate pointed snowy fox muzzle projecting gently right-front
    const mu = (x - 102) / 12.2, mv = (y - 66) / 8.8;
    if (mu * mu + mv * mv <= 1.0) return fur(x, y, 0.40 + 0.52 * Math.sqrt(Math.max(0, 1 - mu * mu - mv * mv)));
    return null;
  }, true);
  // Glossy tiny charcoal-navy button nose & serene gentle smile
  for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    if ((dx * dx) / 16 + (dy * dy) / 9 <= 1.0) bodyBuf[(65 + dy) * N + (107 + dx)] = (dx < -1 && dy < -1) ? rgb(118, 132, 168) : rgb(24, 28, 48);
  }
  for (let x = 97; x <= 108; x++) bodyBuf[Math.round(70 + Math.sin(((x - 97) / 11) * Math.PI) * 2.0) * N + x] = OUT;

  // ENORMOUS luxurious fluffy white tail wrapping around its front paws!
  function buildWrapTail(shift) {
    const buf = new Uint32Array(N * N);
    const pts = [[38, 118], [58, 128 + shift * 0.4], [86, 128 + shift * 0.6], [116, 120 + shift * 0.8], [134, 108 + shift]];
    const rs = [16.5, 19.0, 20.0, 17.5, 9.5];
    stamp(buf, 16, 86, 148, 152, (x, y) => {
      let best = 999, bl = 0;
      for (let k = 0; k < pts.length - 1; k++) {
        const s = distSeg(x, y, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
        const fluff = Math.sin(s.t * 14 + k * 2) * 1.4;
        const r = rs[k] + (rs[k + 1] - rs[k]) * s.t + fluff;
        if (s.d <= r && s.d / r < best) {
          best = s.d / r;
          const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
          bl = 0.28 + 0.60 * Math.max(0, -0.35 * nx - 0.55 * ny + 0.72 * nz);
        }
      }
      return best <= 1.0 ? fur(x, y, bl) : null;
    }, false);
    const arr = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) arr.push(i, buf[i]);
    return Int32Array.from(arr);
  }
  const tailPoses = [-3.0, -1.5, 0, 1.5, 3.0].map(buildWrapTail);

  function drawFlake(fx, fy, sz) {
    fx = Math.round(fx); fy = Math.round(fy);
    const set = (x, y, col) => { if (x > 2 && y > 2 && x < N - 3 && y < N - 3) px32[y * N + x] = col; };
    const W = rgb(255, 255, 255), I = rgb(168, 214, 255);
    set(fx, fy, W);
    for (let k = 1; k <= sz; k++) {
      set(fx - k, fy, I); set(fx + k, fy, I); set(fx, fy - k, I); set(fx, fy + k, I);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph * 2) * 0.6);
    const ti = Math.max(0, Math.min(4, Math.round((Math.sin(ph) + 1) * 2)));

    px32.fill(0);

    // 1) Plush winter arctic fox body & ears
    for (let y = 24; y < 136; y++) {
      const srcY = y - (y < 92 ? breath : 0);
      if (srcY < 24 || srcY >= 135) continue;
      for (let x = 18; x < 128; x++) {
        const c = bodyBuf[srcY * N + x];
        if (c) px32[y * N + x] = c;
      }
    }

    // 2) Serene gentle dark eyes with soft arctic glint & blink
    const blink = (f === 26 || f === 27);
    for (const [ex, ey] of [[78, 57 + breath], [98, 57 + breath]]) {
      if (blink) {
        for (let dx = -5; dx <= 5; dx++) px32[Math.round(ey + 1 - dx * dx / 22) * N + Math.round(ex + dx)] = OUT;
      } else {
        for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx / 1.1, dy);
          if (d <= 3.8) px32[Math.round(ey + dy) * N + Math.round(ex + dx)] = d <= 2.6 ? rgb(22, 24, 40) : rgb(86, 98, 134);
        }
        px32[(ey - 1) * N + (ex - 1)] = rgb(255, 255, 255);
      }
    }

    // 3) Enormous luxuriously billowing wrapped snow tail!
    const tp = tailPoses[ti];
    for (let k = 0; k < tp.length; k += 2) px32[tp[k]] = tp[k + 1];

    // 4) Delicate twinkling frost sparkles / drifting snow crystals
    const s1 = Math.sin(ph * 2);
    if (s1 > 0.1) drawFlake(34, 44 + Math.round(Math.sin(ph) * 4), s1 > 0.65 ? 3 : 2);
    const s2 = Math.sin(ph * 2 + 2.4);
    if (s2 > 0.15) drawFlake(132, 40 + Math.round(Math.cos(ph) * 4), s2 > 0.7 ? 3 : 2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_arctic_fox_hi;
},
function(){
const ani_snow_crab_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }

  const SHELL = ["#6c1410", "#a42216", "#d63c20", "#f26032", "#ff8e54", "#ffc28c"].map(hex);
  const UNDER = ["#b89278", "#e2c2a8", "#fae6d0"].map(hex);
  const OUT = rgb(68, 16, 16);

  function stamp(buf, x0, y0, x1, y1, fn, over) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (over || !buf[i]) buf[i] = OUT;
      }
    }
  }

  // Helper to build a jointed slender walking leg pair frame (left/right mirror)
  function buildLegSet(wave) {
    const buf = new Uint32Array(N * N);
    const legs = [
      { bx: 58, by: 96, kx: 34, ky: 84, fx: 20, fy: 108, r0: 4.5, ph: 0 },
      { bx: 60, by: 102, kx: 32, ky: 98, fx: 22, fy: 126, r0: 4.2, ph: 1.2 },
      { bx: 65, by: 106, kx: 40, ky: 112, fx: 34, fy: 138, r0: 4.0, ph: 2.4 },
      { bx: 72, by: 109, kx: 54, ky: 122, fx: 49, fy: 144, r0: 3.6, ph: 3.6 }
    ];
    for (const side of [-1, 1]) {
      for (const lg of legs) {
        const wOff = Math.sin(wave + lg.ph) * 3.5;
        const bx = 82 + side * (82 - lg.bx);
        const kx = 82 + side * (82 - lg.kx);
        const ky = lg.ky + wOff * 0.4;
        const fx = 82 + side * (82 - lg.fx);
        const fy = lg.fy + wOff;
        stamp(buf, Math.max(8, Math.min(bx, kx, fx) - 7), Math.max(66, Math.min(lg.by, ky, fy) - 7),
          Math.min(155, Math.max(bx, kx, fx) + 7), Math.min(154, Math.max(lg.by, ky, fy) + 7), (x, y) => {
            const s1 = distSeg(x, y, bx, lg.by, kx, ky);
            const s2 = distSeg(x, y, kx, ky, fx, fy);
            const r1 = lg.r0 - s1.t * 1.0, r2 = (lg.r0 - 1.0) * (1 - s2.t * 0.65);
            if (s1.d <= r1) {
              const nz = Math.sqrt(Math.max(0.01, 1 - (s1.d / r1) ** 2));
              const c = pick(SHELL, 0.28 + 0.58 * nz - (y - s1.qy) / r1 * 0.2, x, y, 0.30);
              return rgb(c[0], c[1], c[2]);
            }
            if (s2.d <= r2) {
              const nz = Math.sqrt(Math.max(0.01, 1 - (s2.d / r2) ** 2));
              const ramp = s2.t > 0.72 ? UNDER : SHELL;
              const c = pick(ramp, 0.32 + 0.54 * nz - (y - s2.qy) / r2 * 0.2, x, y, 0.28);
              return rgb(c[0], c[1], c[2]);
            }
            return null;
          }, true);
      }
    }
    const arr = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) arr.push(i, buf[i]);
    return Int32Array.from(arr);
  }
  const legStates = [0, 1, 2, 3, 4, 5].map(i => buildLegSet((i / 6) * Math.PI * 2));

  // Helper to build raised forward pincer claws (open vs snapping shut!)
  function buildClawPair(openAmt) {
    const buf = new Uint32Array(N * N);
    for (const side of [-1, 1]) {
      const arm0x = 82 + side * 20, arm0y = 82;
      const elbx = 82 + side * 38, elby = 68;
      const clawx = 82 + side * 34, clawy = 48;
      // Arm segments
      stamp(buf, Math.min(arm0x, elbx, clawx) - 10, 36, Math.max(arm0x, elbx, clawx) + 10, 92, (x, y) => {
        const s1 = distSeg(x, y, arm0x, arm0y, elbx, elby);
        const s2 = distSeg(x, y, elbx, elby, clawx, clawy);
        if (s1.d <= 5.4 || s2.d <= 6.2) {
          const r = s1.d <= 5.4 ? 5.4 : 6.2;
          const d = Math.min(s1.d / 5.4, s2.d / 6.2);
          const nz = Math.sqrt(Math.max(0.01, 1 - d * d));
          const c = pick(SHELL, 0.30 + 0.56 * nz, x, y, 0.28);
          return rgb(c[0], c[1], c[2]);
        }
        return null;
      }, false);
      // Plump articulated snow-crab pincer claw (outer stationary + inner movable snipping jaw!)
      stamp(buf, clawx - 16, 18, clawx + 16, 56, (x, y) => {
        // Palm bulb
        const pu = (x - clawx) / 9.8, pv = (y - 44) / 10.6;
        if (pu * pu + pv * pv <= 1.0) {
          const c = pick(SHELL, 0.32 + 0.56 * Math.max(0, -0.35 * pu - 0.48 * pv + 0.72 * Math.sqrt(Math.max(0, 1 - pu * pu - pv * pv))), x, y, 0.30);
          return rgb(c[0], c[1], c[2]);
        }
        // Outer jaw curving inward
        const o1 = distSeg(x, y, clawx + side * 4.5, 40, clawx + side * (5.5 + openAmt * 2.5), 25);
        const o2 = distSeg(x, y, clawx + side * (5.5 + openAmt * 2.5), 25, clawx + side * 1.0, 22);
        const dOut = Math.min(o1.d / (4.4 - o1.t * 2.0), o2.d / (2.4 - o2.t * 0.9));
        if (dOut <= 1.0) {
          const c = pick(SHELL, 0.40 + 0.48 * (1 - dOut * 0.6), x, y, 0.28);
          return rgb(c[0], c[1], c[2]);
        }
        // Inner movable snipping jaw!
        const i1 = distSeg(x, y, clawx - side * 4.0, 39, clawx - side * (4.5 + openAmt * 4.5), 26);
        const dIn = i1.d / (3.8 - i1.t * 1.8);
        if (dIn <= 1.0) {
          const ramp = i1.t > 0.65 ? UNDER : SHELL;
          const c = pick(ramp, 0.40 + 0.48 * (1 - dIn * 0.6), x, y, 0.28);
          return rgb(c[0], c[1], c[2]);
        }
        return null;
      }, true);
    }
    const arr = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) arr.push(i, buf[i]);
    return Int32Array.from(arr);
  }
  const clawPoses = [0.0, 0.55, 1.0, 0.45].map(buildClawPair);

  // Plump bumpy vermilion carapace + cute stalked glossy black eyes!
  const bodyBuf = new Uint32Array(N * N);
  stamp(bodyBuf, 44, 62, 120, 118, (x, y) => {
    const ux = (x - 82) / 31.0, uy = (y - 91) / 23.0;
    // Slight classic triangular-heart snow crab shell flare + marginal spines
    const widthMod = 1 - Math.max(0, -uy) * 0.16;
    const scallop = Math.sin(Math.atan2(uy, ux) * 18) * 0.03;
    const d = (ux / widthMod) ** 2 + uy * uy;
    if (d > 1.0 + scallop) return null;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(0.99, d)));
    // Bumpy dorsal shell lobes & speckles
    const lobe = Math.sin(ux * 6.5) * Math.exp(-uy * uy * 2.5) * 0.08;
    const bump = (noise(x * 0.4, y * 0.4) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.16 : 0);
    if (uy > 0.68) {
      const c = pick(UNDER, 0.34 + 0.52 * nz, x, y, 0.28);
      return rgb(c[0], c[1], c[2]);
    }
    const c = pick(SHELL, 0.26 + 0.58 * Math.max(0, -0.35 * ux - 0.55 * uy + 0.72 * nz) + lobe + bump, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }, false);

  // Cute raised stalked black glossy eyes
  for (const ex of [73, 91]) {
    stamp(bodyBuf, ex - 5, 62, ex + 5, 76, (x, y) => {
      if (Math.abs(x - ex) <= 1.6 && y >= 67 && y <= 73) return rgb(196, 56, 32);
      const d = Math.hypot(x - ex, y - 66);
      if (d <= 3.6) return d <= 2.6 ? rgb(20, 12, 16) : rgb(104, 34, 24);
      return null;
    }, true);
    bodyBuf[65 * N + (ex - 1)] = rgb(255, 255, 255);
  }
  // Tiny subtle smiling crab mouth groove
  for (let x = 76; x <= 88; x++) bodyBuf[Math.round(98 + Math.sin(((x - 76) / 12) * Math.PI) * 1.4) * N + x] = OUT;

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const li = Math.floor((f / totalFrames) * 6) % 6;
    const ci = Math.floor(((f % 24) / 24) * 4) % 4;
    const bob = Math.round(Math.sin(ph * 4) * 1.1);

    px32.fill(0);

    // 1) Rhythmically waving jointed walking legs
    const lp = legStates[li];
    for (let k = 0; k < lp.length; k += 2) px32[lp[k]] = lp[k + 1];

    // 2) Crisp snipping pincer claws!
    const cp = clawPoses[ci];
    for (let k = 0; k < cp.length; k += 2) px32[cp[k] + bob * N] = cp[k + 1];

    // 3) Plump vermilion carapace + glossy stalked eyes
    for (let y = 60; y < 120; y++) for (let x = 42; x < 122; x++) {
      const c = bodyBuf[y * N + x];
      if (c) px32[(y + bob) * N + x] = c;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_snow_crab_hi;
},
function(){
const ani_swallowtail_butterfly_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.30) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t };
  }

  const CREAM = ["#b8a66c", "#ddd092", "#f2eab4", "#fdf7d4", "#ffffec"].map(hex);
  const INK = ["#100f1c", "#201e30", "#3a3850", "#585672"].map(hex);
  const BLUE = ["#1e4a98", "#3a84de", "#7cc6ff", "#c4ebff"].map(hex);
  const RED = ["#8a1622", "#dc2e3a", "#ff7266", "#ffb0a4"].map(hex);
  const OUT = rgb(16, 14, 26);

  // Build crisp high-res right wing half (x: 0..64 from body center, y: 18..146)
  // Then mirror & perspective-foreshorten per frame for silky butterfly flap!
  const WW = 68, WH = 140;
  const wingR = new Uint32Array(WW * WH);
  const wingOcc = new Uint8Array(WW * WH);

  // Check if point (u, v) lies inside forewing, hindwing, or elongated swallowtail tail!
  function inForewing(u, v) {
    // Sweeping triangular-curved upper wing (body hinge around u=2, v=58)
    const dx = u - 2, dy = v - 56;
    if (dx < 0 || dx > 63) return false;
    const topEdge = -dx * 0.56 - 2 - Math.sin((dx / 63) * Math.PI) * 7.5;
    const botEdge = dx * 0.22 + 12 + Math.sin((dx / 63) * Math.PI) * 4.5;
    const outerCut = Math.hypot((dx - 44) / 21, (dy + 12) / 36);
    return dy >= topEdge && dy <= botEdge && (dx < 52 || outerCut <= 1.0);
  }
  function inHindwing(u, v) {
    const dx = u - 2, dy = v - 76;
    if (dx < 0 || dx > 44) return false;
    const topE = -12 + dx * 0.14;
    const rEnv = 36 + Math.sin(Math.atan2(dy, dx) * 14) * 1.6;
    const d = Math.hypot(dx * 0.94, (dy - 4) * 0.96);
    if (dy >= topE && d <= rEnv) return true;
    // Signature graceful elongated swallowtail spur!
    const ts = distSeg(u, v, 24, 108, 30, 130);
    return ts.d <= (3.6 - ts.t * 1.8);
  }

  for (let v = 0; v < WH; v++) {
    for (let u = 0; u < WW; u++) {
      const fw = inForewing(u, v);
      const hw = !fw && inHindwing(u, v);
      if (!fw && !hw) continue;
      wingOcc[v * WW + u] = 1;

      let col;
      if (fw) {
        const dx = u - 2, dy = v - 56;
        // Scalloped black outer border + cream lunule spots
        const topDist = dy - (-dx * 0.56 - 2 - Math.sin((dx / 63) * Math.PI) * 7.5);
        const isBorder = dx > 49 || topDist < 6.5 || (dx > 22 && dy > dx * 0.22 + 6);
        const lunule = dx > 53 && dx < 60 && ((Math.round((v + 4) / 10) * 10 - (v + 4)) ** 2 < 5.5);
        // Dramatic radiating tiger/swallowtail black wing veins!
        const ang = Math.atan2(dy + 6, dx + 6);
        const vein = Math.abs(Math.sin(ang * 9.5)) < 0.16 && dx > 4;
        // Iconic bold black costal bars across upper forewing
        const bar = topDist < 18 && (Math.abs(dx - 24) < 3.6 || Math.abs(dx - 38) < 3.4);

        if (lunule) col = pick(CREAM, 0.72, u, v, 0.22);
        else if (isBorder || vein || bar) col = pick(INK, 0.25 + 0.35 * (1 - dx / 65), u, v, 0.24);
        else {
          const l = 0.44 + 0.42 * (1 - dx / 70) - Math.abs(dy + 12) * 0.005;
          col = pick(CREAM, l, u, v, 0.26);
        }
      } else {
        const dx = u - 2, dy = v - 76;
        const d = Math.hypot(dx * 0.94, (dy - 4) * 0.96);
        const isTail = v > 110;
        const isBorder = isTail || d > 27.5;
        // Iridescent swallowtail blue scale dusting band along hindwing margin!
        const blueBand = d > 20.5 && d <= 29.0 && !isTail && Math.sin(Math.atan2(dy, dx) * 12) > -0.25;
        // Cream outer scalloped marginal crescents
        const lunule = d > 31.2 && d < 35.5 && Math.sin(Math.atan2(dy, dx) * 14) > 0.35;
        // Vibrant crimson eyespot (目玉紋) at inner hindwing corner!
        const eyeD = Math.hypot(u - 12, v - 103);
        const vein = Math.abs(Math.sin(Math.atan2(dy - 2, dx + 2) * 8.0)) < 0.14 && dx > 3 && d < 28;

        if (eyeD <= 5.2 && !isTail) {
          if (eyeD > 3.9) col = INK[0];
          else if (eyeD > 1.8) col = pick(RED, 0.38 + 0.48 * (1 - eyeD / 4.2), u, v, 0.24);
          else col = pick(BLUE, 0.65, u, v, 0.22);
        } else if (lunule) col = pick(CREAM, 0.72, u, v, 0.22);
        else if (blueBand) col = pick(BLUE, 0.32 + 0.56 * (1 - Math.abs(d - 24.5) / 5.5), u, v, 0.32);
        else if (isBorder || vein) col = pick(INK, 0.24 + 0.3 * (1 - d / 40), u, v, 0.24);
        else col = pick(CREAM, 0.42 + 0.44 * (1 - d / 42), u, v, 0.26);
      }
      wingR[v * WW + u] = rgb(col[0], col[1], col[2]);
    }
  }
  // Crisp outer ink border around wing silhouette
  for (let v = 1; v < WH - 1; v++) for (let u = 1; u < WW - 1; u++) {
    const k = v * WW + u;
    if (!wingOcc[k] && (wingOcc[k - 1] || wingOcc[k + 1] || wingOcc[k - WW] || wingOcc[k + WW])) {
      wingR[k] = OUT;
    }
  }

  // Slender segmented butterfly thorax, abdomen & gracefully curved clubbed antennae!
  const bodyBuf = new Uint32Array(N * N);
  for (let y = 48; y <= 116; y++) {
    const t = (y - 48) / 68;
    const hw = y < 60 ? 4.8 : (y < 76 ? 5.6 : 4.2 - (t - 0.4) * 3.0);
    for (let x = Math.floor(82 - hw - 1); x <= Math.ceil(82 + hw + 1); x++) {
      const dx = Math.abs(x - 82);
      if (dx <= hw) {
        const stripe = y > 76 && (y % 5 < 2);
        const nz = Math.sqrt(Math.max(0.01, 1 - (dx / hw) ** 2));
        const c = pick(stripe ? CREAM : INK, 0.26 + 0.56 * nz, x, y, 0.26);
        bodyBuf[y * N + x] = rgb(c[0], c[1], c[2]);
      } else if (dx <= hw + 1.1) bodyBuf[y * N + x] = OUT;
    }
  }
  // Head & delicate curved antennae with rounded tips
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    if (dx * dx + dy * dy <= 21) bodyBuf[(52 + dy) * N + (82 + dx)] = INK[0];
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const ax = Math.round(82 + side * (3 + t * 14 + Math.sin(t * Math.PI) * 3));
      const ay = Math.round(48 - t * 22);
      bodyBuf[ay * N + ax] = OUT;
      if (t > 0.88) { bodyBuf[ay * N + ax + side] = OUT; bodyBuf[(ay - 1) * N + ax] = OUT; }
    }
  }

  function drawPollen(px, py, r) {
    px = Math.round(px); py = Math.round(py);
    const set = (x, y, col) => { if (x > 2 && y > 2 && x < N - 3 && y < N - 3) px32[y * N + x] = col; };
    const W = rgb(255, 255, 236), G = rgb(255, 224, 118);
    set(px, py, W);
    for (let k = 1; k <= r; k++) {
      set(px - k, py, G); set(px + k, py, G); set(px, py - k, G); set(px, py + k, G);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    // Start fully open at frame 0 for dramatic majestic wingspread, then gracefully flap!
    const flap = 0.44 + (Math.cos(ph * 2) * 0.5 + 0.5) * 0.56;
    const hoverY = Math.round(Math.sin(ph * 2 - 0.8) * 5.0);
    const hoverX = Math.round(Math.sin(ph) * 2.5);

    px32.fill(0);

    // Draw mirrored left & right perspective-foreshortened wings!
    const baseOY = 12 + hoverY;
    const cx = 82 + hoverX;
    for (let v = 0; v < WH; v++) {
      const y = baseOY + v;
      if (y < 4 || y >= N - 4) continue;
      for (let u = 0; u < WW; u++) {
        const c = wingR[v * WW + u];
        if (!c) continue;
        // Subtle gentle upward dihedral tip bend as wings fold inward!
        const liftY = Math.round((1 - flap) * -(u * 0.14));
        const ty = y + liftY;
        if (ty < 4 || ty >= N - 4) continue;
        const dx = Math.round(u * flap);
        const rx = cx + dx, lx = cx - dx;
        if (rx > 4 && rx < N - 5) px32[ty * N + rx] = c;
        if (lx > 4 && lx < N - 5) px32[ty * N + lx] = c;
      }
    }

    // Butterfly thorax, striped abdomen & clubbed antennae
    for (let y = 24; y < 120; y++) {
      const ty = y + hoverY;
      if (ty < 4 || ty >= N - 4) continue;
      for (let x = 60; x < 104; x++) {
        const c = bodyBuf[y * N + x];
        if (c) px32[ty * N + (x + hoverX)] = c;
      }
    }

    // Twinkling golden pollen sparkles floating nearby
    const s1 = Math.sin(ph * 2);
    if (s1 > 0.2) drawPollen(26, 36 + Math.round(Math.sin(ph) * 4), s1 > 0.7 ? 2 : 1);
    const s2 = Math.sin(ph * 2 + 2.5);
    if (s2 > 0.25) drawPollen(138, 32 + Math.round(Math.cos(ph) * 4), s2 > 0.72 ? 2 : 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_swallowtail_butterfly_hi;
}
]);
