window.pixelBatch("9331-hi",[
function(){
const street_drinking_fountain_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const CERAMIC = R(["#6c7694", "#8e99b5", "#b2bcd4", "#d1d9e8", "#e8eef5", "#f6f9fc", "#ffffff"]);
  const STONE = R(["#343d4f", "#4d586e", "#69768f", "#8896ad", "#aebbd1"]);
  const CHROME = R(["#303a52", "#505f80", "#7c8eb3", "#adc0de", "#deebfa", "#ffffff"]);
  const WATER = R(["#1870b8", "#2d9be3", "#5fc7fa", "#a8e8ff", "#e8fbff", "#ffffff"]);
  const GRASS = R(["#185224", "#287a32", "#42ab43", "#73d455", "#b2f07d"]);
  const OUT_D = hex("#1f2840");
  const OUT_L = hex("#6b7999");
  const WHITE = hex("#ffffff");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }

  const cx = 82;

  // Low park stone mounting slab under the pedestal
  for (let y = 128; y <= 146; y++) {
    for (let x = 36; x <= 128; x++) {
      const dx = (x - cx) / 42, dy = (y - 137) / 8.5;
      if (dx * dx + dy * dy <= 1) {
        const sp = (hash2(x, y) - 0.5) * 0.16;
        let t = 0.65 - dy * 0.35 - dx * 0.22 + sp;
        if (y > 139) t -= 0.26;
        setL(x, y, pick(STONE, t, x, y, 0.18));
      }
    }
  }
  commit(OUT_D, hex("#5e6b85"));

  // Sculpted white glazed ceramic flared pedestal foot & fluted column
  for (let y = 84; y <= 140; y++) {
    let hw;
    if (y < 118) hw = 18 - Math.sin(((y - 84) / 34) * Math.PI) * 3.5;
    else hw = 16 + Math.pow((y - 118) / 22, 1.3) * 16;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) <= 1) {
        // Gentle elliptical front curve along lower rim
        if (y > 134 && (y - 134) > Math.sqrt(Math.max(0, 1 - u * u)) * 5.5) continue;
        // Subtle vertical ceramic fluting
        const flute = y < 120 ? Math.cos(u * 10) * 0.08 : 0;
        const micro = (hash2(x >> 1, y >> 1) - 0.5) * 0.03;
        let t = 0.36 + Math.cos((u + 0.38) * 1.45) * 0.55 + flute + micro;
        if (y < 93) t -= (93 - y) * 0.055; // rich AO shadow under wide ceramic bowl
        if (y === 120 || y === 121) t += 0.18; // molded ring collar
        setL(x, y, pick(CERAMIC, t, x, y, 0.16));
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Outer sculpted wide rounded ceramic basin bowl
  const bcy = 72;
  for (let y = 55; y <= 98; y++) {
    const v = (y - bcy) / 27;
    const hw = y <= bcy + 2 ? 43 : 43 * Math.sqrt(Math.max(0, 1 - Math.pow((y - (bcy + 2)) / 27, 1.85)));
    if (hw < 4) continue;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) <= 1) {
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        // Subtle scalloped vertical ribs on ceramic bowl exterior
        const rib = y > 68 ? Math.sin(u * 13) * 0.05 : 0;
        let t = 0.32 + nz * 0.52 - u * 0.25 - Math.max(0, v) * 0.42 + rib;
        if (y >= 64 && y <= 69) t += 0.18; // thick rolled glazed lip highlight
        if (y > 86) t -= 0.18;
        setL(x, y, pick(CERAMIC, t, x, y, 0.16));
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Top glazed oval rim + recessed basin interior + clear shallow turquoise pool
  const poolCx = 82, poolCy = 66, poolRx = 31, poolRy = 10.5;
  for (let y = 49; y <= 84; y++) {
    for (let x = 38; x <= 126; x++) {
      const ox = (x - cx) / 42.5, oy = (y - 66) / 16.5;
      if (ox * ox + oy * oy <= 1) {
        const ix = (x - poolCx) / poolRx, iy = (y - poolCy) / poolRy;
        const id = ix * ix + iy * iy;
        if (id > 1) {
          // Glazed white rounded basin lip
          const t = 0.72 - oy * 0.25 - ox * 0.22 + (id < 1.18 ? 0.14 : 0);
          base[y * N + x] = pick(CERAMIC, t, x, y, 0.14);
        } else {
          // Basin ceramic inner wall curving down into turquoise shallow pool
          if (iy < -0.45 && id > 0.55) {
            base[y * N + x] = pick(CERAMIC, 0.38 + iy * 0.28 + ix * 0.1, x, y, 0.14);
          } else {
            const wt = 0.30 + (1 - id) * 0.45 - iy * 0.18 - ix * 0.1;
            base[y * N + x] = pick(WATER, wt * 0.75, x, y, 0.18);
          }
        }
      }
    }
  }
  // Brushed stainless circular drain grate inside center of pool
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx / 5, dy / 3) <= 1) {
        base[(69 + dy) * N + cx + dx] = ((dx + dy) & 1) === 0 ? hex("#143452") : hex("#467396");
      }
    }
  }

  // Brushed chrome/silver curved faucet bubbler spout & push-button on left rim
  for (let y = 39; y <= 65; y++) {
    for (let x = 44; x <= 68; x++) {
      const neck = x >= 47 && x <= 55 && y >= 43 && y <= 64;
      const head = Math.hypot((x - 56) / 7, (y - 46) / 4.8) <= 1;
      const nozzle = x >= 56 && x <= 64 && y >= 41 && y <= 46 && (y - 41 >= Math.abs(x - 60) * 0.35 - 1.5);
      const knob = Math.hypot((x - 46) / 4.5, (y - 54) / 3.5) <= 1;
      if (neck || head || nozzle || knob) {
        const t = 0.55 + Math.cos(((x - 51) / 9 + 0.3) * 1.6) * 0.38 - (y - 44) * 0.015;
        setL(x, y, pick(CHROME, t, x, y, 0.12));
      }
    }
  }
  // Nozzle tip bore facing right-up
  for (let dy = -1; dy <= 2; dy++) setL(64, 43 + dy, hex("#193b5c"));
  commit(OUT_D, hex("#7d8fb3"));

  // Base static grass tufts framing the stone slab (slightly animated tips in loop)
  function drawBlade(bx, by, h, bend, colDark, colLit) {
    for (let s = 0; s <= h; s++) {
      const p = s / h;
      const px = Math.round(bx + bend * p * p);
      const py = Math.round(by - s);
      if (px >= 4 && px < N - 4 && py >= 4 && py < N - 4) {
        out[py * N + px] = p > 0.55 ? colLit : colDark;
        if (p < 0.65 && px + 1 < N - 4) out[py * N + px + 1] = colDark;
      }
    }
  }

  // Parabolic arching water jet path from spout (64,43) into basin pool (100,67)
  const spX = 63, spY = 43, landX = 99, landY = 67;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = f * Math.PI * 2 / 24;
    out.set(base);

    // Expanding concentric white & aqua ripple rings in basin water pool
    for (let r = 0; r < 2; r++) {
      const p = ((f / 24) + r * 0.5) % 1;
      const rx = 3 + p * 17;
      const ry = 1.5 + p * 6.5;
      const steps = 40;
      const rCol = p < 0.35 ? WHITE : WATER[3];
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const px = Math.round(landX + Math.cos(a) * rx);
        const py = Math.round(landY + Math.sin(a) * ry);
        // Clip strictly inside inner pool ellipse
        const ix = (px - poolCx) / (poolRx - 1), iy = (py - poolCy) / (poolRy - 1);
        if (ix * ix + iy * iy <= 1) {
          out[py * N + px] = rCol;
        }
      }
    }

    // Crisp flowing parabolic stream of crystal-clear sky-blue water!
    const samples = 56;
    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      const wx = spX + (landX - spX) * u;
      const wy = spY + (landY - spY) * u - Math.sin(u * Math.PI) * 23;
      const rad = 2.6 + u * 1.1 + Math.sin(u * 14 - ph * 3) * 0.55;
      const flow = Math.sin(u * 16 - ph * 4) * 0.5 + 0.5;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad + 0.8) {
            const x = Math.round(wx + dx), y = Math.round(wy + dy);
            if (d > rad - 0.1) {
              out[y * N + x] = WATER[0]; // crisp aqua outline
            } else {
              const streak = (flow > 0.55 && dy < 0.6) ? 1.0 : (dy < -0.5 ? 0.85 : 0.45 - dy * 0.15);
              out[y * N + x] = d < 1.2 && flow > 0.4 ? WHITE : pick(WATER, streak, x, y, 0.1);
            }
          }
        }
      }
    }

    // Crisp splash crown + bouncing water droplets sparkling around impact point!
    for (let d = 0; d < 6; d++) {
      const dp = ((f / 24) * 2 + d / 6) % 1;
      const ang = -2.5 + d * 0.42 + (d % 2 === 0 ? -0.1 : 0.1);
      const speed = 10 + (d % 3) * 4;
      const dx = Math.cos(ang) * speed * dp;
      const dy = Math.sin(ang) * speed * dp + dp * dp * 14;
      const px = Math.round(landX + dx);
      const py = Math.round(landY - 2 + dy);
      if (px > 4 && px < N - 4 && py > 4 && py < N - 4) {
        out[py * N + px] = dp < 0.5 ? WHITE : WATER[3];
        if (dp < 0.4) out[py * N + px + 1] = WATER[2];
        if (dp > 0.15 && dp < 0.7) out[(py + 1) * N + px] = WATER[1];
      }
    }
    // White splash foam crown right at impact
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) <= 2 || (f & 1) === 0) out[(landY - 1) * N + landX + dx] = WHITE;
      out[landY * N + landX + dx] = WATER[4];
    }

    // Lively swaying park grass tufts around stone slab base
    const sway = Math.sin(ph) * 2.0;
    const blades = [
      [42, 139, 13, -5 + sway], [46, 141, 16, -2 + sway], [51, 143, 11, 2 + sway],
      [111, 143, 12, -3 + sway], [116, 142, 16, 2 + sway], [122, 139, 13, 5 + sway]
    ];
    for (const [bx, by, h, b] of blades) drawBlade(bx, by, h, b, GRASS[1], GRASS[4]);

    // Tiny fresh sunlight sparkle on faucet head
    if (f < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f];
      for (let d = -r; d <= r; d++) {
        out[42 * N + 56 + d] = Math.abs(d) <= 1 ? WHITE : WATER[3];
        out[(42 + d) * N + 56] = Math.abs(d) <= 1 ? WHITE : WATER[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_drinking_fountain_hi;
},
function(){
const street_bike_rack_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const metalMask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const STEEL = R(["#343e54", "#4f5d78", "#7282a1", "#98a9c7", "#bfcde3", "#e2ebf7", "#ffffff"]);
  const RAIL = R(["#181d2c", "#262e42", "#38435e", "#4e5c7d", "#6c7ca3"]);
  const BLUE_REF = R(["#0e3073", "#1856ba", "#2e8ef2", "#75ccff", "#e0f7ff", "#ffffff"]);
  const OUT_D = hex("#1b2236");
  const OUT_L = hex("#61708f");
  const WHITE = hex("#ffffff");

  function setL(x, y, c, isMetal) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
    if (isMetal) metalMask[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function fillPoly(poly, fn) {
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (const [px, py] of poly) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inside(poly, x, y)) {
          const c = fn(x, y);
          if (c) setL(x, y, c, false);
        }
      }
    }
  }

  // Heavy angled dark-slate steel mounting rail base (3/4 perspective matching ref)
  fillPoly([[14, 118], [134, 92], [150, 102], [30, 130]], (x, y) => {
    const gr = (hash2(x, y) - 0.5) * 0.08;
    let t = 0.72 - (x - 14) / 220 + gr;
    if (y > 116 && x < 45) t += 0.1;
    return pick(RAIL, t, x, y, 0.16);
  });
  // Front vertical side face of rail
  fillPoly([[14, 118], [30, 130], [30, 138], [14, 126]], (x, y) => pick(RAIL, 0.42 - (y - 118) * 0.025, x, y, 0.14));
  fillPoly([[30, 130], [150, 102], [150, 110], [30, 138]], (x, y) => {
    const brush = (hash2(x >> 2, y) - 0.5) * 0.05;
    let t = 0.48 - (x - 30) / 300 - (y - 115) * 0.015 + brush;
    if (y <= 132 - (x - 30) * 0.23) t = 0.85;
    return pick(RAIL, t, x, y, 0.14);
  });
  commit(OUT_D, hex("#526182"));

  // Draw 3 staggered tubular brushed-steel bicycle parking arches (back-to-front!)
  const arches = [
    { cx: 112, cy: 103, rx: 19, h: 48, thick: 5.8, shadeBias: -0.05 }, // rear-right
    { cx: 80,  cy: 111, rx: 20, h: 50, thick: 6.1, shadeBias: 0.02 },  // middle
    { cx: 48,  cy: 119, rx: 21, h: 52, thick: 6.4, shadeBias: 0.08 }   // front-left
  ];

  // Small helper to compute distance to inverted U-arch tube centerline
  function drawArch(a) {
    // Mounting flange base plates with subtle bolts
    for (const side of [-1, 1]) {
      const fx = a.cx + side * a.rx;
      const fy = a.cy - side * 4;
      for (let dy = -3; dy <= 4; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          if (Math.hypot(dx / 9, dy / 3.8) <= 1) {
            setL(Math.round(fx + dx), Math.round(fy + dy), pick(STEEL, 0.48 - dx * 0.02 - dy * 0.06, Math.round(fx + dx), Math.round(fy + dy), 0.14), false);
          }
        }
      }
      // Subtle anchor bolt dots
      setL(Math.round(fx - 5), Math.round(fy), RAIL[0], false);
      setL(Math.round(fx + 5), Math.round(fy), RAIL[0], false);
    }

    // Cast diagonal ground shadow onto rail
    const shX0 = a.cx - a.rx + 4, shY0 = a.cy + 2;
    for (let dx = 0; dx < 12; dx++) {
      const sx = Math.round(shX0 + dx), sy = Math.round(shY0 - dx * 0.2);
      if (base[sy * N + sx]) base[sy * N + sx] = mix(base[sy * N + sx], RAIL[0], 0.45);
    }

    // Sweep dense points along the 3/4 tilted U-arch centerline (smooth cylinder!)
    const pts = [];
    // Left vertical leg
    for (let s = 0; s <= 18; s++) {
      const p = s / 18;
      pts.push([a.cx - a.rx, a.cy + 3 - p * (a.h - a.rx)]);
    }
    // Semicircular top crown tilted gently along perspective
    for (let s = 0; s <= 30; s++) {
      const ang = Math.PI + (s / 30) * Math.PI;
      const px = a.cx + Math.cos(ang) * a.rx;
      const py = a.cy + 3 - (a.h - a.rx) + Math.sin(ang) * (a.rx * 1.12) - (Math.cos(ang) + 1) * 4;
      pts.push([px, py]);
    }
    // Right vertical leg
    for (let s = 0; s <= 18; s++) {
      const p = s / 18;
      pts.push([a.cx + a.rx, a.cy - 5 - (a.h - a.rx) + p * (a.h - a.rx)]);
    }

    // Evaluate min distance + normal across bounding box
    const x0 = Math.floor(a.cx - a.rx - a.thick - 3);
    const x1 = Math.ceil(a.cx + a.rx + a.thick + 3);
    const y0 = Math.floor(a.cy - a.h - a.thick - 10);
    const y1 = Math.ceil(a.cy + a.thick + 6);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let bestD = 999, bestDx = 0, bestDy = 0;
        for (let k = 0; k < pts.length; k++) {
          const dx = x - pts[k][0], dy = y - pts[k][1];
          const d = Math.hypot(dx, dy);
          if (d < bestD) { bestD = d; bestDx = dx; bestDy = dy; }
        }
        if (bestD <= a.thick) {
          const nx = bestDx / Math.max(0.1, bestD);
          const ny = bestDy / Math.max(0.1, bestD);
          const nz = Math.sqrt(Math.max(0, 1 - (bestD / a.thick) * (bestD / a.thick)));
          const brush = (hash2(x >> 1, y) - 0.5) * 0.06;
          // Crisp chrome/brushed-steel metallic reflection curve!
          let t = 0.25 + (-nx * 0.42 - ny * 0.55 + nz * 0.55) * 0.65 + brush + a.shadeBias;
          // Sky reflection band along upper-left edge & cool ground bounce on lower-right
          if (t > 0.78) t = 0.96;
          if (ny > 0.5 && nx > 0.25) t += 0.14;
          setL(x, y, pick(STEEL, t, x, y, 0.15), true);
        }
      }
    }
    commit(OUT_D, OUT_L);
  }

  for (const a of arches) drawArch(a);

  // Two crisp blue prismatic safety reflector panels on front-left & rear-right arches
  const refs = [
    { cx: 28, cy: 96, hw: 5.5, hh: 7.5 },
    { cx: 131, cy: 82, hw: 5.2, hh: 7.0 }
  ];
  for (const rf of refs) {
    for (let dy = -rf.hh - 1; dy <= rf.hh + 1; dy++) {
      for (let dx = -rf.hw - 1; dx <= rf.hw + 1; dx++) {
        const x = Math.round(rf.cx + dx), y = Math.round(rf.cy + dy);
        if (Math.abs(dx) <= rf.hw && Math.abs(dy) <= rf.hh) {
          if (Math.abs(dx) >= rf.hw - 1 || Math.abs(dy) >= rf.hh - 1) {
            base[y * N + x] = RAIL[0];
          } else {
            const prism = ((dx + dy) & 1) === 0 ? 0.16 : -0.10;
            base[y * N + x] = pick(BLUE_REF, 0.48 - dx * 0.04 - dy * 0.05 + prism, x, y, 0.14);
          }
        }
      }
    }
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  // Precompute steel pixel indices for ultra-fast specular light band sweep!
  const steelPix = [];
  for (let i = 0; i < N * N; i++) {
    if (metalMask[i]) steelPix.push([i, i % N, (i / N) | 0]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.set(base);

    // Smooth diagonal bright specular light band sweeping across all three silver arches!
    const sweep = -10 + (f * 5.2);
    for (let k = 0; k < steelPix.length; k++) {
      const [i, x, y] = steelPix[k];
      const d = (x + y * 0.45) - sweep;
      if (d > 0 && d < 12) {
        const core = d > 4 && d < 8;
        out[i] = core ? WHITE : mix(out[i], WHITE, 0.52);
      }
    }

    // Flash prismatic blue safety reflectors as the light band sweeps over them
    const fL = f;
    if (fL >= 10 && fL < 20) {
      const rf = refs[0];
      for (let dy = -rf.hh + 2; dy <= rf.hh - 2; dy++) {
        for (let dx = -rf.hw + 2; dx <= rf.hw - 2; dx++) {
          if (((dx + dy) & 1) === 0) out[(rf.cy + dy) * N + rf.cx + dx] = WHITE;
        }
      }
      spark(rf.cx, rf.cy, [1, 3, 5, 6, 5, 4, 3, 2, 1, 0][fL - 10], BLUE_REF[3]);
    }
    const fR = (f + 16) % 36;
    if (fR >= 10 && fR < 20) {
      const rf = refs[1];
      for (let dy = -rf.hh + 2; dy <= rf.hh - 2; dy++) {
        for (let dx = -rf.hw + 2; dx <= rf.hw - 2; dx++) {
          if (((dx + dy) & 1) === 0) out[(rf.cy + dy) * N + rf.cx + dx] = WHITE;
        }
      }
      spark(rf.cx, rf.cy, [1, 3, 5, 6, 5, 4, 3, 2, 1, 0][fR - 10], BLUE_REF[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bike_rack_hi;
},
function(){
const street_road_mirror_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const ORANGE = R(["#6b200a", "#a3350d", "#d44d14", "#f06d1f", "#ff943d", "#ffc478", "#ffe6b8"]);
  const POLE = R(["#283045", "#434f6b", "#667699", "#94a5c7", "#c9d6ed", "#ffffff"]);
  const GASKET = R(["#121624", "#20273b", "#323c59", "#4b577d"]);
  const SKY = R(["#1e68c4", "#328be3", "#5bb4f5", "#94d4fc", "#cceeff"]);
  const HILL = R(["#1f592c", "#32823b", "#50ab4b", "#82d160"]);
  const ROAD = R(["#2b3347", "#414c66", "#5a6785", "#7a89a8"]);
  const OUT_D = hex("#2e181a");
  const OUT_L = hex("#8a3918");
  const WHITE = hex("#ffffff");
  const GOLD = hex("#fff09e");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }

  const cx = 82, cy = 69, mr = 42;

  // Heavy circular metal base flange & sturdy mounting pole below mirror
  for (let y = 132; y <= 148; y++) {
    for (let x = 58; x <= 106; x++) {
      const dx = (x - cx) / 21, dy = (y - 140) / 7.2;
      if (dx * dx + dy * dy <= 1) {
        let t = 0.62 - dy * 0.35 - dx * 0.25;
        if (y > 142) t -= 0.22;
        setL(x, y, pick(POLE, t, x, y, 0.14));
      }
    }
  }
  commit(hex("#1b2236"), hex("#5e6d8f"));

  for (let y = 108; y <= 141; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      const u = (x - cx) / 5.2;
      let t = 0.35 + Math.cos((u + 0.38) * 1.45) * 0.56;
      if (y < 118) t -= (118 - y) * 0.04; // cast hood shadow
      setL(x, y, pick(POLE, t, x, y, 0.14));
    }
  }
  commit(hex("#1b2236"), hex("#5e6d8f"));

  // Deep orange outer protective hood visor projecting toward upper-left/front
  for (let dy = -50; dy <= 50; dy++) {
    for (let dx = -50; dx <= 50; dx++) {
      const x = cx + dx, y = cy - 1 + dy;
      const dHood = Math.hypot(dx / 49, dy / 49);
      const dTopVisor = Math.hypot((dx + 1) / 51, (dy + 4) / 48);
      if (dHood <= 1 || (dy < 8 && dTopVisor <= 1)) {
        const ang = Math.atan2(dy, dx);
        const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.05;
        let t = 0.62 - dx * 0.008 - dy * 0.011 + grain;
        // Bold rounded visor overhang sheen on upper crown
        if (dy < -24 && dTopVisor > 0.85) t = 0.94;
        if (dy > 20 && dx > 12) t -= 0.25;
        // Inner dark shadow cast onto underside of visor
        if (dy < -16 && Math.hypot(dx / 43, dy / 43) <= 1 && Math.sin(ang) < -0.25) t -= 0.35;
        setL(x, y, pick(ORANGE, t, x, y, 0.16));
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Dark rubber gasket rim sealing convex mirror dome
  const mirrorPix = [];
  for (let dy = -mr; dy <= mr; dy++) {
    for (let dx = -mr; dx <= mr; dx++) {
      const r = Math.hypot(dx, dy);
      const x = cx + dx, y = cy + 2 + dy;
      if (r <= mr && r > mr - 4.2) {
        const t = 0.50 - dx * 0.012 - dy * 0.014;
        setL(x, y, pick(GASKET, t, x, y, 0.14));
      } else if (r <= mr - 4.2) {
        // Record convex mirror coordinates for live distorted reflection rendering!
        const u = dx / (mr - 4.2);
        const v = dy / (mr - 4.2);
        const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Fisheye spherical curvature warps horizon upward at edges!
        const fishU = u * (0.72 + 0.45 * (1 - nz));
        const fishV = v * (0.72 + 0.45 * (1 - nz)) + (u * u) * 0.22;
        mirrorPix.push([x, y, u, v, nz, fishU, fishV]);
        setL(x, y, SKY[2]);
      }
    }
  }
  commit(hex("#1c1726"), hex("#5e6b85"));

  // Top visor sunlit specular strip
  for (let i = -24; i <= 14; i++) {
    const x = cx + i;
    const y = Math.round(cy - 49 + (i * i) * 0.016);
    if (y >= 4 && base[y * N + x]) base[y * N + x] = ORANGE[6];
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    const cloudDrift = Math.sin(ph) * 0.16;
    const sheenPos = -1.6 + (f / 36) * 3.4;

    // Live spherical convex glass reflection: summer sky, clouds, green hills & receding road!
    for (let k = 0; k < mirrorPix.length; k++) {
      const [x, y, u, v, nz, fu, fv] = mirrorPix[k];
      let c = 0;
      const horizon = 0.20 + fu * fu * 0.12;
      if (fv < horizon) {
        // Vivid convex summer sky gradient + distinct puffy drifting cumulus clouds
        const st = clamp(0.14 + (fv + 0.9) * 0.74, 0, 1);
        const cf = fu + cloudDrift;
        const c1 = Math.min(
          Math.hypot((cf + 0.34) / 0.26, (fv + 0.28) / 0.14),
          Math.hypot((cf + 0.16) / 0.19, (fv + 0.36) / 0.15),
          Math.hypot((cf + 0.04) / 0.16, (fv + 0.26) / 0.12)
        );
        const c2 = Math.min(
          Math.hypot((cf - 0.32) / 0.22, (fv + 0.16) / 0.12),
          Math.hypot((cf - 0.45) / 0.15, (fv + 0.24) / 0.12),
          Math.hypot((cf - 0.18) / 0.14, (fv + 0.13) / 0.09)
        );
        const cloudD = Math.min(c1, c2);
        if (cloudD < 1.0 && fv < 0.02) {
          c = cloudD < 0.78 && fv < -0.17 ? WHITE : fv > -0.16 ? hex("#b8e0fa") : hex("#e3f4ff");
        } else {
          c = pick(SKY, st, x, y, 0.18);
        }
      } else {
        // Curved green roadside hills flanking a receding asphalt street with dashed white line!
        const roadWidth = 0.10 + (fv - horizon) * 0.85;
        if (Math.abs(fu) < roadWidth) {
          const rt = 0.45 + (fv - horizon) * 0.22;
          c = pick(ROAD, rt, x, y, 0.16);
          // White shoulder stripes
          if (Math.abs(Math.abs(fu) - roadWidth + 0.05) < 0.045) c = hex("#d8e3f2");
          // Dashed center road stripe
          if (Math.abs(fu) < 0.032 + (fv - horizon) * 0.025) {
            const dash = ((fv - horizon) * 14) % 1;
            if (dash > 0.22 && dash < 0.75) c = WHITE;
          }
        } else {
          const hillH = Math.sin(fu * 4.2 + 0.5) * 0.06;
          c = pick(HILL, 0.35 + (fv - horizon) * 0.7 + hillH, x, y, 0.16);
        }
      }

      // Soft cast orange hood shadow hugging inner top rim of glass
      if (v < -0.58 && nz < 0.86) {
        c = mix(c, hex("#182442"), 0.36);
      }
      // Subtle curved Fresnel glass rim brightness
      if (nz < 0.40) c = mix(c, hex("#bce8ff"), 0.28);

      // Animated curved diagonal glass sheen bands gliding smoothly across convex dome!
      const band = (u + v * 0.55) - sheenPos;
      if (band > 0 && band < 0.22) {
        c = mix(c, WHITE, band > 0.06 && band < 0.15 ? 0.72 : 0.38);
      } else if (band > 0.30 && band < 0.38) {
        c = mix(c, WHITE, 0.46);
      }
      out[y * N + x] = c;
    }

    // Crisp permanent upper-left specular catchlight glint on convex glass
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 2; dx++) {
      if (Math.hypot(dx / 2.6, dy / 2) <= 1) out[(50 + dy) * N + 63 + dx] = WHITE;
    }

    // Bright glint sparkle on orange visor rim
    if (f >= 6 && f < 16) {
      spark(56, 30, [0, 2, 4, 5, 6, 4, 3, 2, 1, 0][f - 6], GOLD);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_road_mirror_hi;
},
function(){
const street_bollards_chain_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const RED = R(["#611220", "#941d2d", "#c72a38", "#e8434a", "#ff706e", "#ffb3ad"]);
  const WHT = R(["#7a849e", "#a1acc4", "#c4cede", "#dfe6f0", "#f2f5fa", "#ffffff"]);
  const FOOT = R(["#161a29", "#242a40", "#353f5e", "#4d5a80", "#6c7ca6"]);
  const CHAIN = R(["#283045", "#4a5673", "#7382a3", "#a2b2cf", "#d4dff2", "#ffffff"]);
  const OUT_D = hex("#1f1826");
  const OUT_L = hex("#6e2b33");
  const WHITE = hex("#ffffff");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }

  function drawBollard(cx, isLeft) {
    // Flared circular dark-charcoal ground base plate
    for (let y = 122; y <= 138; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const dx = (x - cx) / 19.5, dy = (y - 130) / 7.2;
        if (dx * dx + dy * dy <= 1) {
          let t = 0.65 - dy * 0.35 - dx * 0.25;
          if (y > 132) t -= 0.22;
          setL(x, y, pick(FOOT, t, x, y, 0.14));
        }
      }
    }
    commit(OUT_D, hex("#505c7d"));

    // Main cylindrical striped bollard post with rounded red enamel dome cap!
    for (let y = 34; y <= 130; y++) {
      const taper = (y - 46) / 84;
      const hw = y < 48 ? Math.sqrt(Math.max(0, 1 - Math.pow((48 - y) / 14, 2))) * 11.5 : 11.5 + taper * 2.2;
      if (hw < 1) continue;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) <= 1) {
          // Slight curved bottom lip
          if (y > 125 && (y - 125) > Math.sqrt(Math.max(0, 1 - u * u)) * 4.5) continue;
          // Crisp alternating red & white horizontal stripes curved gently across cylinder
          const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 2.4;
          const isRed = curveY < 56 || (curveY >= 73 && curveY < 89) || (curveY >= 106 && curveY < 121);
          const ramp = isRed ? RED : WHT;
          const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.03;
          let t = 0.28 + Math.cos((u + 0.38) * 1.48) * 0.62 + grain;
          if (y < 46) t += (46 - y) * 0.025;
          if (y >= 123) t -= 0.2;
          // Crisp glossy vertical enamel specular highlight streak
          if (u > -0.58 && u < -0.32 && y >= 42 && y <= 122) t += 0.24;
          setL(x, y, pick(ramp, t, x, y, 0.16));
        }
      }
    }
    commit(OUT_D, OUT_L);

    // Metallic bolted chain eyelet ring collar on inner flank
    const ex = cx + (isLeft ? 13 : -13);
    const ey = 62;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.5, dy / 5.5);
        if (d <= 1 && d >= 0.48) {
          setL(ex + dx, ey + dy, pick(CHAIN, 0.65 - dx * 0.05 - dy * 0.06, ex + dx, ey + dy, 0.12));
        }
      }
    }
    commit(OUT_D, hex("#7d8eb3"));
  }

  drawBollard(36, true);
  drawBollard(128, false);

  function drawLink(lx, ly, ang, frontFacing, glintAmt) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rx = 5.4;
    const ry = frontFacing ? 3.5 : 1.7;
    const pad = 7;
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const x = Math.round(lx + dx), y = Math.round(ly + dy);
        if (x < 3 || x >= N - 3 || y < 3 || y >= N - 3) continue;
        const dOuter = Math.hypot(u / rx, v / ry);
        const dInner = frontFacing ? Math.hypot(u / (rx - 2.3), v / (ry - 1.8)) : 99;
        if (dOuter <= 1.25 && dInner >= 0.65) {
          if (dOuter > 0.98 || (frontFacing && dInner < 0.95)) {
            if (!out[y * N + x] || dOuter <= 1.05) {
              if (out[y * N + x] === 0 || frontFacing) out[y * N + x] = OUT_D;
            }
          } else {
            let t = 0.45 - (v / ry) * 0.35 - (u / rx) * 0.15 + glintAmt;
            if (!frontFacing) t += 0.18;
            out[y * N + x] = pick(CHAIN, t, x, y, 0.12);
          }
        }
      }
    }
  }

  const startX = 48, endX = 116, anchorY = 62;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    // Organic gentle breeze catenary sway across 11 interlocking chrome chain links!
    const swayX = Math.sin(ph) * 2.2;
    const sag = 33 + Math.sin(ph * 2) * 2.8;
    const glintPos = (f / 36) * 14 - 1.5;

    const links = 11;
    // Draw back links (edge-on) first, then front oval links for authentic interlocking depth!
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < links; i++) {
        const isFront = (i & 1) === 0;
        if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
        const s = (i + 0.5) / links;
        const w = 4 * s * (1 - s); // 0 at anchors, 1 at center
        const lx = startX + (endX - startX) * s + swayX * w;
        const ly = anchorY + sag * w;
        // Tangent angle along swaying catenary curve
        const ds = 0.02;
        const s2 = clamp(s + ds, 0, 1);
        const w2 = 4 * s2 * (1 - s2);
        const tx = (endX - startX) * (s2 - s) + swayX * (w2 - w);
        const ty = sag * (w2 - w);
        const ang = Math.atan2(ty, tx);
        const dG = Math.abs(i - glintPos);
        const glintAmt = dG < 1.3 ? 0.55 * (1 - dG / 1.3) : 0;
        drawLink(lx, ly, ang, isFront, glintAmt);
      }
    }

    // Crisp metallic sparkle dancing near center swinging chain link
    const sf = (f + 4) % 36;
    if (sf < 10) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][sf];
      const cxp = Math.round(82 + swayX), cyp = Math.round(anchorY + sag - 2);
      for (let d = -r; d <= r; d++) {
        out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : CHAIN[4];
        out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : CHAIN[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bollards_chain_hi;
},
function(){
const street_manhole_round_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const heightMap = new Float32Array(N * N);
  const occ = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const IRON = R(["#1b2130", "#293247", "#3a4661", "#4e5d7d", "#667799", "#8596b8", "#b0c0de"]);
  const WAVE_IRON = R(["#182738", "#243d54", "#335875", "#487799", "#6a9cbf", "#9cc7e6"]);
  const PETAL = R(["#592b33", "#85404b", "#b05865", "#d47a85", "#edb0b5"]);
  const BRASS = R(["#593f16", "#8c6522", "#bf8f32", "#e8c05a", "#fff0a8"]);
  const OUT_D = hex("#141926");
  const WHITE = hex("#ffffff");

  const cx = 82, cy = 81, R_OUT = 62;

  // Compute detailed cast-iron relief heightmap for genuine 3D carved Japanese manhole cover!
  const matType = new Uint8Array(N * N); // 0=iron, 1=wave, 2=petal, 3=brass, 4=rust
  for (let y = 14; y <= 152; y++) {
    for (let x = 14; x <= 152; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r <= R_OUT) {
        const i = y * N + x;
        occ[i] = 1;
        const ang = Math.atan2(dy, dx);
        let h = 0.25;
        let mt = 0;

        // Outer beveled cast-iron lip frame with anti-slip notch tabs
        if (r > 56.5) {
          h = 0.85 - (r - 56.5) * 0.08;
          if (Math.sin(ang * 24) > 0.72 && r > 57 && r < 60.5) h += 0.12;
        }
        // Subtle seam groove ring
        else if (r > 54.0) {
          h = 0.12;
          // Hinge block at top & keyhole lifting notches at left/right
          if (Math.abs(dx) < 5 && dy < -50) h = 0.88;
        }
        // Concentric band of Seigaiha-inspired sculpted ocean wave scallops!
        else if (r > 35.5) {
          mt = 1;
          const ringF = (r - 35.5) / 18.5;
          const wRow = Math.floor(ringF * 2);
          const waveCount = wRow === 0 ? 12 : 16;
          const aPhase = ((ang + Math.PI) / (Math.PI * 2) * waveCount + wRow * 0.5) % 1;
          const rr = (ringF * 2) % 1;
          const arcD = Math.hypot((aPhase - 0.5) * 1.15, rr);
          const ridge = Math.abs(Math.sin(arcD * 10.5));
          h = ridge > 0.62 ? 0.80 : 0.22;
        }
        // Thin raised braided ring separator
        else if (r > 33.2) {
          h = 0.88;
        }
        // Inner decorative stud & lattice anti-slip ring
        else if (r > 23.0) {
          const boss = Math.sin(ang * 20) * Math.cos((r - 23) * 1.1);
          h = boss > 0.22 ? 0.84 : 0.20;
        }
        // Inner recessed medallion bed housing blooming 6-petal sakura/ume blossom!
        else {
          h = 0.24;
          const normA = ang + Math.PI * 0.5;
          const petalAngle = Math.abs(((normA * 3 / Math.PI) % 1 + 1.5) % 1 - 0.5) * 2; // 0 center, 1 gap
          const pRadius = 19.5 * (0.68 + 0.32 * Math.cos(petalAngle * Math.PI * 0.85));
          if (r < 6.4) {
            // Raised golden-brass center stamen ring
            mt = 3;
            h = r < 2.8 ? 0.92 : Math.abs(r - 4.8) < 1.1 ? 0.95 : 0.42;
          } else if (r <= pRadius && petalAngle < 0.78) {
            // Sculpted rosy patina blossom petal with crisp ridge crease!
            mt = 2;
            const notch = r > pRadius - 2.6 && petalAngle < 0.22 ? -0.35 : 0;
            h = 0.82 - petalAngle * 0.14 + notch;
          } else if (r < 21.8 && r > 19.8) {
            h = 0.85;
          }
          // Subtle iron stamen dot tips
          if (r >= 6.4 && r <= 8.2 && petalAngle < 0.15) {
            mt = 3; h = 0.90;
          }
        }
        // Keyhole lifting slots on horizontal flanks
        if (Math.abs(dy) < 2.4 && Math.abs(Math.abs(dx) - 51) < 3.6) {
          h = 0.02; mt = 0;
        }

        heightMap[i] = h;
        matType[i] = mt;
      }
    }
  }

  // Slight thick vertical iron lip peeking underneath bottom edge for 3/4 weight
  for (let y = cy + 48; y <= cy + R_OUT + 4; y++) {
    for (let x = cx - R_OUT; x <= cx + R_OUT; x++) {
      const dx = x - cx, dy = y - (cy + 4);
      if (Math.hypot(dx, dy) <= R_OUT && !occ[y * N + x]) {
        base[y * N + x] = pick(IRON, 0.20 - (dx / R_OUT) * 0.16, x, y, 0.12);
        occ[y * N + x] = 2; // side rim lip
      }
    }
  }

  // Shade relief cover from heightmap gradients (upper-left key light!) + pitted cast-iron grain
  const ridgePix = [];
  for (let y = 14; y <= 152; y++) {
    for (let x = 14; x <= 152; x++) {
      const i = y * N + x;
      if (occ[i] !== 1) continue;
      const h = heightMap[i];
      const gx = heightMap[i + 1] - heightMap[i - 1];
      const gy = heightMap[i + N] - heightMap[i - N];
      const pit = (hash2(x, y) - 0.5) * 0.12;
      const patina = hash2(x >> 2, y >> 2);
      const dx = (x - cx) / R_OUT, dy = (y - cy) / R_OUT;

      let t = 0.30 + h * 0.45 - gx * 0.65 - gy * 0.72 - dx * 0.12 - dy * 0.14 + pit;
      const mt = matType[i];
      let ramp = IRON;
      if (mt === 1) ramp = WAVE_IRON;
      else if (mt === 2) ramp = PETAL;
      else if (mt === 3) ramp = BRASS;

      let col = pick(ramp, t, x, y, 0.18);
      // Authentic tiny warm rust/patina micro-flecks inside deep iron recesses
      if (mt <= 1 && h < 0.32 && patina > 0.86) {
        col = mix(col, hex("#5c3a28"), 0.45);
      }
      base[i] = col;

      if (h > 0.66) ridgePix.push([i, x, y, mt]);
    }
  }

  // Crisp colored outer outline wrapping circular manhole lid
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (!occ[i] && (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N])) {
        base[i] = y < 56 ? hex("#435170") : OUT_D;
      }
    }
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.set(base);

    // Sweeping crisp white specular sheen catching ONLY raised iron relief ridges!
    const sweep = -100 + (f * 6.2);
    for (let k = 0; k < ridgePix.length; k++) {
      const [i, x, y, mt] = ridgePix[k];
      const d = ((x - cx) + (y - cy) * 0.85) - sweep;
      if ((d > 0 && d < 12) || (d > 17 && d < 22)) {
        const strength = d < 12 ? (d > 3 && d < 9 ? 0.68 : 0.36) : 0.34;
        const hi = mt === 3 ? hex("#fff9d6") : WHITE;
        out[i] = mix(out[i], hi, strength);
      }
    }

    // Glints winking on central flower petals & rim hinge
    if (f >= 12 && f < 22) spark(cx - 8, cy - 10, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][f - 12], WHITE);
    const f2 = (f + 16) % 36;
    if (f2 >= 10 && f2 < 18) spark(cx + 10, cy + 8, [0, 1, 2, 3, 2, 1, 0, 0][f2 - 10], BRASS[4]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_manhole_round_hi;
},
function(){
const street_public_clock_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const STEEL = R(["#343e54", "#4f5e7a", "#7484a3", "#9fb0cc", "#cbd8ed", "#edf3fc", "#ffffff"]);
  const NAVY = R(["#0e152b", "#172240", "#22325c", "#32487d", "#4c67a3", "#7390cf"]);
  const LED = R(["#4f340c", "#996512", "#de991d", "#ffc938", "#ffea78", "#fffbe0"]);
  const LED_OFF = hex("#182545");
  const OUT_D = hex("#141b30");
  const OUT_L = hex("#586e9e");
  const WHITE = hex("#ffffff");
  const CYAN = hex("#70d8ff");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function sdRoundBox(u, v, hw, hh, r) {
    const qx = Math.abs(u) - (hw - r), qy = Math.abs(v) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const cx = 82;

  // Heavy flared silver-steel pedestal base plate with anchor bolts
  for (let y = 126; y <= 146; y++) {
    for (let x = 46; x <= 118; x++) {
      const dx = (x - cx) / 31, dy = (y - 137) / 8.5;
      if (dx * dx + dy * dy <= 1) {
        let t = 0.68 - dy * 0.36 - dx * 0.25;
        if (y > 139) t -= 0.26;
        setL(x, y, pick(STEEL, t, x, y, 0.14));
      }
    }
  }
  // Anchor bolt studs
  for (const [bx, by] of [[60, 136], [104, 136], [82, 141]]) {
    setL(bx, by, STEEL[0]); setL(bx + 1, by, STEEL[0]); setL(bx, by - 1, STEEL[5]);
  }
  commit(OUT_D, hex("#6a7a9c"));

  // Sturdy brushed silver cylindrical pole rising to display housing
  for (let y = 84; y <= 136; y++) {
    for (let x = cx - 9; x <= cx + 9; x++) {
      const u = (x - cx) / 9;
      if (y > 132 && (y - 132) > Math.sqrt(Math.max(0, 1 - u * u)) * 3.8) continue;
      const brush = (hash2(x, y >> 2) - 0.5) * 0.05;
      let t = 0.36 + Math.cos((u + 0.38) * 1.48) * 0.56 + brush;
      if (y < 97) t -= (97 - y) * 0.045; // deep AO under wide clock head
      if (y === 129 || y === 130) t += 0.18; // base flange collar
      setL(x, y, pick(STEEL, t, x, y, 0.15));
    }
  }
  // Mounting bracket collar connecting pole to housing
  for (let y = 86; y <= 96; y++) {
    for (let x = cx - 18; x <= cx + 18; x++) {
      const u = (x - cx) / 18;
      if (Math.abs(u) <= 1) setL(x, y, pick(NAVY, 0.48 - (y - 86) * 0.04 - u * 0.18, x, y, 0.12));
    }
  }
  commit(OUT_D, OUT_L);

  // Subtle side/back housing thickness of weatherproof clock casing
  for (let y = 34; y <= 92; y++) {
    for (let x = 16; x <= 150; x++) {
      const d = sdRoundBox(x - (cx + 2), y - 61, 63, 27, 9);
      if (d <= 0) setL(x, y, pick(NAVY, 0.22 - (y - 34) * 0.004, x, y, 0.14));
    }
  }
  commit(OUT_D, NAVY[3]);

  // Main modern dark navy horizontal display housing with chamfered brushed frame
  const panelPix = [];
  for (let y = 32; y <= 90; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = x - cx, v = y - 60;
      const dOuter = sdRoundBox(u, v, 62, 26, 9);
      if (dOuter <= 0) {
        const dRim = sdRoundBox(u, v, 57, 21.5, 6);
        if (dRim > 0) {
          let t = 0.65 - u / 180 - v / 80;
          if (dOuter > -2.5 && v < -8) t = 0.94;
          if (v > 18) t -= 0.25;
          // Brushed silver-slate inner bevel ring
          if (dRim <= 1.8) setL(x, y, pick(STEEL, 0.55 - v * 0.015, x, y, 0.12));
          else setL(x, y, pick(NAVY, t, x, y, 0.15));
        } else {
          // Deep recessed dark LED matrix glass background
          const grid = (Math.abs(u) % 4 === 0 || Math.abs(v) % 4 === 0) ? -0.04 : 0.04;
          setL(x, y, pick(NAVY, 0.14 + grid - v * 0.004, x, y, 0.10));
          panelPix.push([x, y, u, v]);
        }
      }
    }
  }
  // Small glowing top solar sensor dot above housing bezel
  for (let dy = -2; dy <= 2; dy++) for (let dx = -6; dx <= 6; dx++) {
    if (Math.abs(dx) <= 5 && Math.abs(dy) <= 1) setL(cx + dx, 36 + dy, dy < 0 ? CYAN : NAVY[4]);
  }
  commit(OUT_D, OUT_L);

  function drawDot(dx, dy, colIdx, hot) {
    const cxp = Math.round(dx), cyp = Math.round(dy);
    const main = colIdx < 0 ? LED_OFF : LED[clamp(colIdx, 0, LED.length - 1)];
    const core = hot ? WHITE : main;
    for (let y = -1; y <= 1; y++) {
      for (let x = -1; x <= 1; x++) {
        if (Math.abs(x) + Math.abs(y) <= 1) {
          out[(cyp + y) * N + cxp + x] = (x === 0 && y === 0) ? core : main;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    // Left panel: abstract modern radial 12-dot glowing amber clock ring (NO text/digits!)
    const ringCx = 50, ringCy = 60, ringR = 13.5;
    const activeTick = Math.floor((f / 36) * 12);
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * 0.5 + (i / 12) * Math.PI * 2;
      const dx = ringCx + Math.cos(a) * ringR;
      const dy = ringCy + Math.sin(a) * ringR;
      const dist = (activeTick - i + 12) % 12;
      if (dist === 0) drawDot(dx, dy, 5, true);
      else if (dist === 1) drawDot(dx, dy, 4, false);
      else if (dist === 2) drawDot(dx, dy, 3, false);
      else if (dist <= 4) drawDot(dx, dy, 2, false);
      else drawDot(dx, dy, 1, false);
    }
    // Center small radial pulsing sun-dot + minimal spinning hand tick
    drawDot(ringCx, ringCy, 4, (f % 6) < 2);
    const ha = -Math.PI * 0.5 + (activeTick / 12) * Math.PI * 2;
    drawDot(ringCx + Math.cos(ha) * 6.5, ringCy + Math.sin(ha) * 6.5, 4, false);

    // Middle vertical pulsing colon dot indicator
    const colonOn = (f % 12) < 6;
    drawDot(73, 53, colonOn ? 5 : 1, colonOn);
    drawDot(73, 67, colonOn ? 5 : 1, colonOn);

    // Right panel: vibrant abstract yellow LED dot-matrix equalizer / sparkle grid (NO text!)
    const cols = 10, rows = 6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = 84 + c * 5.2;
        const py = 47.5 + r * 5.0;
        const hWave = 2.6 + Math.sin(ph + c * 0.72) * 1.9 + Math.cos(ph * 2 - c * 0.45) * 0.9;
        const levelFromBot = (rows - 1 - r);
        if (levelFromBot <= hWave) {
          const isCap = levelFromBot > hWave - 1;
          drawDot(px, py, isCap ? 5 : levelFromBot > 2 ? 4 : 3, isCap && ((f + c) % 4 === 0));
        } else {
          // Subtle dim amber standby dot
          out[Math.round(py) * N + Math.round(px)] = LED_OFF;
        }
      }
    }

    // Subtle sweeping glass screen diagonal glare ribbon
    const sheen = -110 + (f * 6.8);
    for (let k = 0; k < panelPix.length; k++) {
      const [x, y, u, v] = panelPix[k];
      const d = (u + v * 0.8) - sheen;
      if ((d > 0 && d < 10) || (d > 14 && d < 17)) {
        const i = y * N + x;
        out[i] = mix(out[i], WHITE, d < 10 ? 0.17 : 0.11);
      }
    }

    // Subtle top edge cyan beacon pulse
    const bOn = Math.sin(ph * 2) > 0;
    for (let dx = -3; dx <= 3; dx++) out[36 * N + cx + dx] = bOn ? WHITE : CYAN;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_public_clock_hi;
},
function(){
const deco_wind_chime_glass_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const GLASS = R(["#1b5c9e", "#2d87cc", "#57b7eb", "#8cd9fc", "#c4efff", "#ebfbff", "#ffffff"]);
  const GLASS_IN = R(["#113d75", "#1c62a6", "#378ed1", "#6dc1f0"]);
  const FISH = R(["#8c1814", "#cc2d1b", "#f05024", "#ff7f38", "#ffb366", "#ffe8bf"]);
  const PAPER = R(["#701322", "#a61e30", "#d93040", "#f2555a", "#ff8582", "#ffc2be"]);
  const GOLD = R(["#9e6e18", "#d49b2a", "#f7cc54", "#fff4b0"]);
  const CORD = hex("#30426e");
  const OUT_G = hex("#1b3f73");
  const OUT_R = hex("#4d1322");
  const WHITE = hex("#ffffff");
  const WATER_LINE = hex("#d8f6ff");

  // Precompute static upper hanging string loop + wooden knot
  for (let y = 14; y <= 31; y++) {
    base[y * N + 82] = CORD;
    base[y * N + 81] = hex("#5973ab");
  }
  // Small red silk knot collar sitting right atop glass dome opening
  for (let dy = -3; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++) {
    if (Math.hypot(dx / 4, dy / 2.5) <= 1) base[(30 + dy) * N + 82 + dx] = dy < 0 ? PAPER[4] : PAPER[1];
  }

  function setPx(x, y, c) {
    if (x >= 3 && x < N - 3 && y >= 3 && y < N - 3) out[y * N + x] = c;
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      setPx(cxp + d, cyp, Math.abs(d) <= 1 ? WHITE : col);
      setPx(cxp, cyp + d, Math.abs(d) <= 1 ? WHITE : col);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(base);

    // Gentle breeze sway: bell tilts slightly, clapper & red tanzaku strip flutter widely!
    const bellTilt = Math.sin(ph) * 0.055;
    const bellOffX = Math.sin(ph) * 2.2;
    const bcx = 82 + bellOffX, bcy = 57;
    const rx = 27.5, ry = 25.5;

    // Draw hanging ceramic clapper bead (zetsu) visible slightly under dome lip
    const clapperX = bcx + Math.sin(ph - 0.5) * 6.5;
    const clapperY = bcy + 16;
    for (let y = Math.round(bcy - 22); y <= Math.round(clapperY + 4); y++) {
      const p = clamp((y - (bcy - 22)) / 38, 0, 1);
      const sx = Math.round(bcx + (clapperX - bcx) * p);
      setPx(sx, y, CORD);
    }

    // Translucent blown-glass furin bell dome with scalloped lower edge!
    const bellBuf = new Uint8Array(N * N);
    for (let dy = -29; dy <= 28; dy++) {
      for (let dx = -31; dx <= 31; dx++) {
        const u = dx / rx;
        const v = dy / ry;
        const r2 = u * u + v * v;
        // Scalloped lower glass opening cut-off around v = 0.65
        const rimCurve = 0.62 + 0.14 * Math.sqrt(Math.max(0, 1 - u * u)) + Math.sin(u * 14) * 0.03;
        if (r2 <= 1 && v <= rimCurve) {
          const x = Math.round(bcx + dx + dy * bellTilt);
          const y = Math.round(bcy + dy);
          if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
          const idx = y * N + x;
          bellBuf[idx] = 1;
          const nz = Math.sqrt(Math.max(0, 1 - r2));

          // Thick refractive sky-blue glass edge & crystal-clear airy center!
          let t = 0.88 - nz * 0.42 - u * 0.16 - v * 0.18;
          // Bright crisp rim Fresnel refraction on left/right curves
          if (r2 > 0.72) t = 0.25 + (1 - nz) * 0.35;
          if (v > rimCurve - 0.10) {
            // Thickened curved scalloped glass mouth lip
            out[idx] = pick(GLASS, 0.22 + (u < 0 ? 0.3 : 0.08), x, y, 0.12);
          } else {
            out[idx] = pick(GLASS, t, x, y, 0.22);
          }

          // Subtle turquoise water ripple arcs painted on lower glass curve
          const waveY1 = 0.28 + Math.sin(u * 7.5 + ph) * 0.05;
          const waveY2 = 0.44 + Math.cos(u * 6.5 - ph) * 0.04;
          if ((Math.abs(v - waveY1) < 0.032 || Math.abs(v - waveY2) < 0.025) && r2 < 0.82 && Math.abs(u) < 0.8) {
            out[idx] = WATER_LINE;
          }
        }
      }
    }

    // Back dark glass opening cavity glimpsed behind clapper bead!
    for (let dx = -21; dx <= 21; dx++) {
      const u = dx / 21.5;
      const topR = bcy + 15.5 + 3.2 * Math.sqrt(Math.max(0, 1 - u * u));
      const botR = topR + 5.8 * Math.sqrt(Math.max(0, 1 - u * u));
      for (let y = Math.round(topR); y <= Math.round(botR); y++) {
        const x = Math.round(bcx + dx + 14 * bellTilt);
        const ix = (y - topR) / Math.max(1, botR - topR);
        setPx(x, y, pick(GLASS_IN, 0.25 + ix * 0.55 - Math.abs(u) * 0.2, x, y, 0.14));
      }
    }
    // Redraw dangling clapper bead clearly peeking at bottom glass mouth
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) {
          setPx(Math.round(clapperX + dx), Math.round(clapperY + 4 + dy),
            dx < 0 && dy < 0 ? GLASS[4] : dx * dx + dy * dy < 3 ? GLASS_IN[2] : GLASS_IN[0]);
        }
      }
    }

    // Hand-painted charming vermilion goldfish (kingyo) swimming across front glass dome!
    const fx0 = bcx + 1 + Math.sin(ph) * 1.4;
    const fy0 = bcy - 1;
    // Flowing translucent-look tail fins fanning leftward
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -15; dx <= -4; dx++) {
        const u = (-dx - 4) / 11;
        const spread = 2.5 + u * 6.8;
        const flutter = Math.sin(u * 4.5 + ph * 2) * 1.2;
        if (Math.abs(dy - flutter) <= spread && (dy - flutter) * (dy - flutter) < spread * spread) {
          const split = Math.abs(dy - flutter) < u * 2.2 - 0.3;
          if (!split) {
            const x = Math.round(fx0 + dx), y = Math.round(fy0 + dy);
            const t = 0.72 - u * 0.18 + Math.sin(dy * 0.8) * 0.12;
            setPx(x, y, u > 0.75 ? WHITE : pick(FISH, t, x, y, 0.12));
          }
        }
      }
    }
    // Plump painted goldfish body
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 9; dx++) {
        const d = Math.hypot((dx - 1) / 8.5, dy / 5.4);
        if (d <= 1) {
          const x = Math.round(fx0 + dx), y = Math.round(fy0 + dy);
          let t = 0.75 - d * 0.35 - dy * 0.08 + (dx < -2 ? -0.15 : 0);
          // Classic cute calico white patch on flank
          if (dx > -3 && dx < 2 && dy > 0.5 && dy < 3.8) setPx(x, y, FISH[5]);
          else setPx(x, y, d > 0.86 ? FISH[0] : pick(FISH, t, x, y, 0.12));
        }
      }
    }
    // Dorsal & pectoral fins
    for (let dx = -2; dx <= 4; dx++) setPx(Math.round(fx0 + dx), Math.round(fy0 - 6 + Math.abs(dx - 1) * 0.35), FISH[4]);
    // Tiny cute black goldfish eye + bright white pinpoint highlight
    setPx(Math.round(fx0 + 6), Math.round(fy0 - 1), hex("#171324"));
    setPx(Math.round(fx0 + 6), Math.round(fy0 - 2), WHITE);

    // Crisp curved sky reflection sheen over glass dome (gives authentic wet glass luster!)
    for (let s = 0; s <= 24; s++) {
      const a = -2.65 + (s / 24) * 1.15;
      const rx1 = rx * 0.76, ry1 = ry * 0.72;
      const px = Math.round(bcx + Math.cos(a) * rx1 + Math.sin(a) * ry1 * bellTilt);
      const py = Math.round(bcy + Math.sin(a) * ry1);
      for (let t = -1; t <= 1; t++) {
        setPx(px + t, py, Math.abs(t) === 0 ? WHITE : GLASS[5]);
      }
    }
    // Crisp secondary arc glint on right lower curve
    for (let s = 0; s <= 10; s++) {
      const a = 0.15 + (s / 10) * 0.55;
      const px = Math.round(bcx + Math.cos(a) * rx * 0.82);
      const py = Math.round(bcy + Math.sin(a) * ry * 0.80);
      setPx(px, py, GLASS[5]);
    }

    // Crisp colored outline wrapping glass dome silhouette
    for (let y = 24; y <= 88; y++) {
      for (let x = 44; x <= 122; x++) {
        const i = y * N + x;
        if (!bellBuf[i] && (bellBuf[i - 1] || bellBuf[i + 1] || bellBuf[i - N] || bellBuf[i + N])) {
          out[i] = y < 44 ? hex("#3b73b5") : OUT_G;
        }
      }
    }

    // Delicate dangling cord from clapper to fluttering red tanzaku paper strip!
    const topTx = clapperX + Math.sin(ph - 0.8) * 4.5;
    const topTy = clapperY + 18;
    for (let s = 0; s <= 14; s++) {
      const p = s / 14;
      const sx = Math.round(clapperX + (topTx - clapperX) * p);
      const sy = Math.round(clapperY + 6 + (topTy - (clapperY + 6)) * p);
      setPx(sx, sy, CORD);
    }

    // Wide graceful sinusoidal breeze-fluttering RED tanzaku paper slip!
    const stripH = 54;
    const stripW = 14.5;
    const phaseLag = ph - 0.9;
    const stripBuf = new Uint8Array(N * N);
    for (let s = 0; s <= stripH; s++) {
      const p = s / stripH;
      // Progressive whipping curvature like real light washi paper catching a cool breeze
      const cxS = topTx + Math.sin(phaseLag - p * 1.15) * (10 + p * 18) * (0.28 + p * 0.72);
      const yS = Math.round(topTy + s * (0.97 - Math.abs(Math.cos(phaseLag)) * 0.04));
      // Subtle 3D paper twist foreshortening width smoothly
      const halfW = stripW * 0.5 * (0.78 + 0.22 * Math.cos(phaseLag - p * 1.2));
      const slopeShade = Math.sin(phaseLag - p * 1.2) * 0.24;
      for (let wx = -Math.ceil(halfW); wx <= Math.ceil(halfW); wx++) {
        const x = Math.round(cxS + wx);
        if (x < 4 || x >= N - 4 || yS < 4 || yS >= N - 4) continue;
        const u = wx / Math.max(1, halfW);
        const idx = yS * N + x;
        stripBuf[idx] = 1;
        const fiber = (hash2(x, s) - 0.5) * 0.06;
        // Gold ornamental bottom band + cream geometric stripe near top (NO text!)
        if (p > 0.85 && p < 0.94) {
          out[idx] = pick(GOLD, 0.55 - u * 0.25 + slopeShade, x, yS, 0.14);
        } else if (p > 0.10 && p < 0.15) {
          out[idx] = pick(GOLD, 0.65 - u * 0.2 + slopeShade, x, yS, 0.14);
        } else if (p > 0.30 && p < 0.72 && Math.abs(u) < 0.18 && s % 4 < 2) {
          // Subtle minimalist decorative gold dots (pure ornament, zero characters!)
          out[idx] = GOLD[2];
        } else {
          const t = 0.58 - u * 0.24 - p * 0.14 + slopeShade + fiber;
          out[idx] = pick(PAPER, t, x, yS, 0.18);
        }
      }
    }
    // Crisp dark ruby paper outline wrapping tanzaku slip
    for (let y = Math.floor(topTy) - 2; y <= Math.ceil(topTy + stripH) + 2; y++) {
      for (let x = 20; x < N - 20; x++) {
        const i = y * N + x;
        if (!stripBuf[i] && (stripBuf[i - 1] || stripBuf[i + 1] || stripBuf[i - N] || stripBuf[i + N])) {
          out[i] = OUT_R;
        }
      }
    }
    // Top pinhole grommet dot
    setPx(Math.round(topTx), Math.round(topTy + 2), GOLD[3]);

    // Summer breeze sparkles dancing around cool blue glass!
    const t1 = (f + 6) % 48;
    if (t1 < 12) spark(53, 39, [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 0][t1], GLASS[5]);
    const t2 = (f + 28) % 48;
    if (t2 < 10) spark(112, 66, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][t2], WHITE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_wind_chime_glass_hi;
},
function(){
const deco_table_plant_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const potBuf = new Uint32Array(N * N);
  const potOcc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const POT = R(["#6b718f", "#8e96b3", "#b2b9d1", "#cfd6e8", "#e8ecf5", "#f6f8fc", "#ffffff"]);
  const SOIL = R(["#1c1110", "#2e1c17", "#452c22", "#614132"]);
  const LEAF_D = R(["#0e331f", "#144d2a", "#1f6e38", "#309446", "#4db854", "#82d96a"]);
  const LEAF_L = R(["#154524", "#216b31", "#33943f", "#53bd4d", "#85de66", "#c4f79c"]);
  const STEM = R(["#194d23", "#2b7332", "#47a343", "#7ed162"]);
  const OUT_P = hex("#262a42");
  const OUT_L = hex("#10291b");
  const WHITE = hex("#ffffff");
  const GOLD = hex("#e8ff9e");

  const cx = 82;

  // Precompute charming rounded matte white ceramic pot (drawn in middle depth pass!)
  for (let y = 89; y <= 145; y++) {
    let hw;
    if (y < 101) hw = 30.5 + Math.sin(((y - 89) / 12) * Math.PI) * 3.5; // rolled thick collar lip
    else if (y < 139) hw = 31 + Math.sin(((y - 101) / 38) * Math.PI) * 4.5 - ((y - 101) / 38) * 10;
    else hw = 25 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 139) / 6.5, 2)));
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / Math.max(1, hw);
      if (Math.abs(u) <= 1) {
        if (y > 136 && (y - 136) > Math.sqrt(Math.max(0, 1 - u * u)) * 8) continue;
        const grain = (hash2(x, y) - 0.5) * 0.04;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let t = 0.25 + nz * 0.55 - u * 0.30 - Math.max(0, (y - 110) / 40) * 0.28 + grain;
        if (y >= 91 && y <= 98) t += 0.14; // rounded glazed lip gleam
        if (y >= 100 && y <= 104) t -= 0.34; // deep AO shadow cast under rim collar!
        if (y === 120 && hash2(x >> 2, y) > 0.7) t -= 0.08;
        // Subtle stoneware glaze speckles
        if (hash2(x * 3, y * 5) > 0.96) t -= 0.2;
        potBuf[y * N + x] = pick(POT, t, x, y, 0.18);
        potOcc[y * N + x] = 1;
      }
    }
  }
  // Top oval rim + rich dark potting soil peeking at opening
  for (let y = 83; y <= 98; y++) {
    for (let x = 50; x <= 114; x++) {
      const ox = (x - cx) / 30, oy = (y - 90) / 7.5;
      if (ox * ox + oy * oy <= 1) {
        const ix = (x - cx) / 24.5, iy = (y - 90) / 4.8;
        if (ix * ix + iy * iy <= 1) {
          const clump = hash2(x, y);
          potBuf[y * N + x] = clump > 0.85 ? SOIL[3] : pick(SOIL, 0.25 + clump * 0.5, x, y, 0.15);
          potOcc[y * N + x] = 1;
        } else {
          potBuf[y * N + x] = pick(POT, 0.78 - oy * 0.22 - ox * 0.16, x, y, 0.14);
          potOcc[y * N + x] = 1;
        }
      }
    }
  }
  // Outline pot buffer
  const potFinal = new Uint32Array(potBuf);
  for (let y = 80; y <= 148; y++) {
    for (let x = 44; x <= 122; x++) {
      const i = y * N + x;
      if (!potOcc[i] && (potOcc[i - 1] || potOcc[i + 1] || potOcc[i - N] || potOcc[i + N])) {
        potFinal[i] = y < 95 ? hex("#666e8a") : OUT_P;
      }
    }
  }

  // Heart-shaped lush waxy foliage leaf renderer with midrib, veins & selective outline!
  const lyr = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);

  function drawHeartLeaf(bx, by, len, wid, angle, ramp, phase, curl) {
    lyr.fill(0); locc.fill(0);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const Rmax = Math.ceil(len + wid + 5);
    const x0 = Math.max(4, Math.floor(bx - Rmax)), x1 = Math.min(N - 5, Math.ceil(bx + Rmax));
    const y0 = Math.max(4, Math.floor(by - Rmax)), y1 = Math.min(N - 5, Math.ceil(by + Rmax));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - bx, dy = y - by;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca - curl * (u / len) * (u / len);
        if (u < -wid * 0.42 || u > len) continue;
        // Organic plump heart-leaf width profile (rounded twin lobes at base, tapered tip!)
        let hw = 0;
        if (u >= 0) {
          const f = u / len;
          hw = wid * Math.pow(1 - f, 0.72) * (0.95 + 0.35 * Math.sin(f * Math.PI * 0.9));
        } else {
          // Heart base twin lobes notched at center
          const fb = -u / (wid * 0.42);
          if (fb > 1) continue;
          const notch = Math.abs(v) < wid * 0.24 * (1 - fb * 0.2) ? (wid * 0.24 - Math.abs(v)) * 1.15 : 0;
          if (u < -wid * 0.38 + notch) continue;
          hw = wid * 0.95 * Math.sqrt(Math.max(0, 1 - fb * fb * 0.85));
        }
        if (Math.abs(v) <= hw) {
          const i = y * N + x;
          locc[i] = 1;
          const f = clamp(u / len, 0, 1);
          const vn = v / Math.max(1, hw);
          // Folded 3D midrib valley & bright angled lateral secondary leaf veins!
          const ribDist = Math.abs(v);
          const midRib = ribDist < 0.95 ? 0.26 : ribDist < 1.9 ? -0.16 : 0;
          const veinWave = Math.sin((u - Math.abs(v) * 0.75) * 0.65);
          const vein = veinWave > 0.82 && Math.abs(vn) > 0.16 && Math.abs(vn) < 0.82 ? 0.14 : 0;
          const gloss = f > 0.22 && f < 0.56 && vn < -0.12 && vn > -0.58 ? 0.20 : 0;
          const light = 0.42 - vn * 0.22 + (0.5 - Math.abs(f - 0.38)) * 0.36 + midRib + vein + gloss - phase * 0.06;
          lyr[i] = pick(ramp, light, x, y, 0.16);
        }
      }
    }

    // Soft cast shadow onto pot/lower leaves directly below & right
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (locc[i]) {
          const si = (y + 3) * N + (x + 2);
          if (y + 3 < N - 2 && x + 2 < N - 2 && out[si] && !locc[si]) {
            out[si] = mix(out[si], OUT_L, 0.26);
          }
        }
      }
    }
    // Composite with crisp dark-forest colored selective outline
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (locc[i]) out[i] = lyr[i];
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!out[i] || y > by - 2) out[i] = OUT_L;
        }
      }
    }
  }

  function drawStem(x0, y0, x1, y1, bend) {
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const mx = (x0 + x1) * 0.5 + bend;
      const my = (y0 + y1) * 0.5 - Math.abs(bend) * 0.35;
      const x = Math.round((1 - p) * (1 - p) * x0 + 2 * (1 - p) * p * mx + p * p * x1);
      const y = Math.round((1 - p) * (1 - p) * y0 + 2 * (1 - p) * p * my + p * p * y1);
      for (let dx = -1; dx <= 1; dx++) {
        if (x + dx >= 4 && x + dx < N - 4 && y >= 4 && y < N - 4) {
          out[y * N + x + dx] = dx === -1 ? STEM[3] : dx === 0 ? STEM[2] : STEM[0];
        }
      }
    }
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.fill(0);

    // 1. Back layer lush dark-emerald heart leaves peeking behind pot
    const sw1 = Math.sin(ph) * 0.065;
    const sw2 = Math.sin(ph - 0.9) * 0.085;
    const sw3 = Math.sin(ph - 1.7) * 0.075;

    drawStem(76, 89, 54, 48, -10);
    drawHeartLeaf(54 + sw1 * 18, 49, 32, 18, -2.18 + sw1, LEAF_D, 1, 2);

    drawStem(88, 89, 108, 46, 12);
    drawHeartLeaf(108 + sw2 * 16, 47, 33, 18.5, -0.92 + sw2, LEAF_D, 0.8, -2);

    drawStem(82, 88, 82, 42, -3);
    drawHeartLeaf(82 + sw3 * 14, 43, 31, 17.5, -1.58 + sw3, LEAF_L, 0.4, 1.5);

    // 2. White glazed ceramic pot with dark potting soil
    for (let i = 0; i < N * N; i++) {
      if (potFinal[i]) out[i] = potFinal[i];
    }

    // 3. Mid-tier vibrant arching heart leaves overhanging ceramic rim!
    drawStem(72, 89, 50, 74, -8);
    drawHeartLeaf(51 + sw2 * 12, 74, 29, 16.5, -2.72 + sw2 * 1.1, LEAF_L, 0.2, 1.8);

    drawStem(92, 89, 114, 72, 9);
    drawHeartLeaf(113 + sw1 * 12, 72, 30, 16.8, -0.42 + sw1 * 1.1, LEAF_L, 0.3, -1.8);

    // 4. Front hero sunlit glossy heart-shaped leaves draping gracefully over front lip
    drawStem(76, 90, 62, 86, -5);
    drawHeartLeaf(64 + sw3 * 10, 86, 26, 15.5, 2.38 + sw3, LEAF_L, -0.35, -1.5);

    drawStem(88, 90, 102, 84, 5);
    drawHeartLeaf(99 + sw1 * 10, 84, 27, 15.8, 0.72 + sw1, LEAF_L, -0.25, 1.5);

    // Central small crisp bright baby sprout leaf popping upward!
    drawStem(82, 90, 80, 68, -2);
    drawHeartLeaf(81 + sw2 * 8, 69, 23, 13.5, -1.52 + sw2 * 1.3, LEAF_L, -0.5, 1);

    // Crisp sunlit dew sparkles winking along fresh leaves
    const t1 = (f + 4) % 48;
    if (t1 < 12) spark(72, 54, [0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0, 0][t1], GOLD);
    const t2 = (f + 26) % 48;
    if (t2 < 10) spark(114, 62, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][t2], WHITE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_table_plant_hi;
},
function(){
const deco_star_garland_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const ROPE = R(["#382115", "#613a21", "#8c5731", "#b87c49", "#deac76"]);
  const BRASS = R(["#613e10", "#996818", "#d49c2a", "#f5ce54", "#fff5b8", "#ffffff"]);
  const YEL = R(["#8c520d", "#c97d14", "#f5ae22", "#ffd64a", "#fff294", "#fffde0"]);
  const BLU = R(["#123c7d", "#1d64bd", "#3694eb", "#6ec4ff", "#b8e9ff", "#eefaff"]);
  const PNK = R(["#7d1946", "#bd2d69", "#eb528d", "#ff8ab5", "#ffc4d9", "#fff0f5"]);
  const OUT_R = hex("#36201a");
  const WHITE = hex("#ffffff");

  const pins = [[19, 36], [145, 36]];

  // Draw fixed decorative brushed brass mounting thumbtack pins on ends
  function drawPin(px, py) {
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.8 && d > 5.6) base[(py + dy) * N + px + dx] = OUT_R;
        else if (d <= 5.6) {
          const nz = Math.sqrt(Math.max(0, 1 - (d / 5.6) * (d / 5.6)));
          const t = 0.25 + nz * 0.55 - dx * 0.06 - dy * 0.08;
          base[(py + dy) * N + px + dx] = pick(BRASS, t, px + dx, py + dy, 0.14);
        }
      }
    }
    base[(py - 2) * N + px - 2] = WHITE;
  }
  drawPin(pins[0][0], pins[0][1]);
  drawPin(pins[1][0], pins[1][1]);

  function setPx(x, y, c) {
    if (x >= 3 && x < N - 3 && y >= 3 && y < N - 3) out[y * N + x] = c;
  }

  // Sculpted plump 3D-faceted origami/foil 5-point star!
  function drawStar(cx, cy, rOuter, angle, ramp, edgeCol, shine) {
    const rInner = rOuter * 0.46;
    const pad = Math.ceil(rOuter + 3);
    const x0 = Math.max(4, Math.floor(cx - pad)), x1 = Math.min(N - 5, Math.ceil(cx + pad));
    const y0 = Math.max(4, Math.floor(cy - pad)), y1 = Math.min(N - 5, Math.ceil(cy + pad));
    const starMask = new Uint8Array((x1 - x0 + 3) * (y1 - y0 + 3));
    const mw = x1 - x0 + 3;

    // 10 vertices alternating outer tip / inner valley
    const vx = [], vy = [];
    for (let k = 0; k < 10; k++) {
      const a = angle - Math.PI * 0.5 + (k * Math.PI) / 5;
      const rr = (k & 1) === 0 ? rOuter : rInner;
      vx.push(cx + Math.cos(a) * rr);
      vy.push(cy + Math.sin(a) * rr);
    }

    // Evaluate crisp 3D pyramid facets meeting at center vertex!
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        let a = Math.atan2(dy, dx) - (angle - Math.PI * 0.5);
        a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const wedge = Math.PI / 5;
        const wi = Math.floor(a / wedge); // 0..9 facet index!
        const frac = (a - wi * wedge) / wedge; // 0..1 within facet
        const rA = (wi & 1) === 0 ? rOuter : rInner;
        const rB = (wi & 1) === 0 ? rInner : rOuter;
        // Exact straight-edge polar interpolation between adjacent star vertices
        const p0x = Math.cos(0) * rA, p0y = Math.sin(0) * rA;
        const p1x = Math.cos(wedge) * rB, p1y = Math.sin(wedge) * rB;
        const angL = frac * wedge;
        const rx = Math.cos(angL), ry = Math.sin(angL);
        const denom = rx * (p1y - p0y) - ry * (p1x - p0x);
        const tEdge = (p0x * (p1y - p0y) - p0y * (p1x - p0x)) / (Math.abs(denom) < 1e-5 ? 1e-5 : denom);
        const dist = Math.hypot(dx, dy);
        if (dist <= tEdge) {
          const mi = (y - y0 + 1) * mw + (x - x0 + 1);
          starMask[mi] = 1;
          // Facet normal lighting: alternating crisp bright/shaded foil planes!
          const facetAng = angle - Math.PI * 0.5 + (wi + 0.5) * wedge;
          const isLitSlope = (wi & 1) === 0 ? 0.14 : -0.14;
          const dirLit = (-Math.cos(facetAng) * 0.35 - Math.sin(facetAng) * 0.45) * 0.48;
          const centerLift = (1 - dist / Math.max(1, tEdge)) * 0.25;
          const t = 0.45 + dirLit + isLitSlope + centerLift + shine;
          out[y * N + x] = dist < 2.2 ? ramp[ramp.length - 1] : pick(ramp, t, x, y, 0.16);
        }
      }
    }
    // Crisp colored selective outline wrapping rotating star
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const mi = (y - y0 + 1) * mw + (x - x0 + 1);
        if (!starMask[mi] && (starMask[mi - 1] || starMask[mi + 1] || starMask[mi - mw] || starMask[mi + mw])) {
          out[y * N + x] = edgeCol;
        }
      }
    }
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      setPx(cxp + d, cyp, Math.abs(d) <= 1 ? WHITE : col);
      setPx(cxp, cyp + d, Math.abs(d) <= 1 ? WHITE : col);
    }
  }

  // 5 stars evenly hung along draped catenary hemp cord!
  const starDefs = [
    { s: 0.15, drop: 23, r: 15.5, ramp: YEL, edge: hex("#4d2b0a"), phase: 0.0 },
    { s: 0.32, drop: 38, r: 16.5, ramp: BLU, edge: hex("#0f2859"), phase: 1.4 },
    { s: 0.50, drop: 44, r: 19.0, ramp: PNK, edge: hex("#4a102b"), phase: 2.6 },
    { s: 0.68, drop: 36, r: 16.5, ramp: YEL, edge: hex("#4d2b0a"), phase: 3.9 },
    { s: 0.85, drop: 22, r: 15.5, ramp: BLU, edge: hex("#0f2859"), phase: 5.1 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    // Subtle organic bounce on twisted brown hemp garland cord
    const sag = 34 + Math.sin(ph) * 2.0;
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const w = 4 * s * (1 - s);
      const px = Math.round(pins[0][0] + (pins[1][0] - pins[0][0]) * s);
      const py = Math.round(pins[0][1] + sag * w);
      const twist = ((i >> 1) & 1);
      setPx(px, py - 2, OUT_R);
      setPx(px, py - 1, twist ? ROPE[4] : ROPE[3]);
      setPx(px, py, twist ? ROPE[2] : ROPE[1]);
      setPx(px, py + 1, ROPE[0]);
    }
    // Re-stamp pins neatly over rope ends
    for (const [px, py] of pins) {
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) <= 5.2) out[(py + dy) * N + px + dx] = base[(py + dy) * N + px + dx];
      }
    }

    // 5 joyful swinging beveled foil stars hanging on thin vertical twine strings!
    for (let i = 0; i < starDefs.length; i++) {
      const sd = starDefs[i];
      const w = 4 * sd.s * (1 - sd.s);
      const ax = pins[0][0] + (pins[1][0] - pins[0][0]) * sd.s;
      const ay = pins[0][1] + sag * w;

      const swing = Math.sin(ph + sd.phase) * 0.22;
      const sx = ax + Math.sin(swing) * sd.drop;
      const sy = ay + Math.cos(swing) * sd.drop;

      // Vertical hanging twine string connecting cord to star top point
      const sSteps = 32;
      for (let k = 0; k <= sSteps; k++) {
        const p = k / sSteps;
        const tx = Math.round(ax + (sx - ax) * p);
        const ty = Math.round(ay + (sy - sd.r * 0.72 - ay) * p);
        setPx(tx, ty, ROPE[1]);
        setPx(tx + 1, ty, ROPE[3]);
      }
      // Small wrapped hemp knot where string ties to main garland
      setPx(Math.round(ax) - 1, Math.round(ay), ROPE[0]);
      setPx(Math.round(ax), Math.round(ay), ROPE[4]);
      setPx(Math.round(ax) + 1, Math.round(ay), ROPE[0]);

      const shine = Math.max(0, Math.sin(ph * 2 + sd.phase)) * 0.28;
      drawStar(sx, sy, sd.r, swing * 1.15, sd.ramp, sd.edge, shine);

      // Alternating twinkling 4-point sparkles winking beside stars!
      const spF = (f + i * 7) % 36;
      if (spF < 10) {
        spark(Math.round(sx + (i % 2 === 0 ? sd.r * 0.85 : -sd.r * 0.85)), Math.round(sy - sd.r * 0.65),
          [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][spF], sd.ramp[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_star_garland_hi;
},
function(){
const deco_snow_globe_tree_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const RED = R(["#4f0c1d", "#7a1428", "#ab1d31", "#d42f3e", "#f05456", "#ff877d", "#ffc7be"]);
  const GOLD = R(["#6e4710", "#a66f18", "#db9e2a", "#f7cc54", "#fff4b0"]);
  const SKY_G = R(["#183666", "#255291", "#3e78ba", "#6ea8de", "#a8d4f2", "#e0f3ff"]);
  const SNOW = R(["#91abd1", "#b5c9e6", "#d6e4f7", "#edf4ff", "#ffffff"]);
  const PINE = R(["#0b2b20", "#13422e", "#1d5e3d", "#2c804d", "#45a65e", "#73cc77"]);
  const TRUNK = R(["#2e1712", "#4f2a1d", "#75412b", "#9c5e3f"]);
  const OUT_R = hex("#2e0f1c");
  const OUT_G = hex("#1b355e");
  const WHITE = hex("#ffffff");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }

  const cx = 82, gcy = 67, gr = 49;

  // 1. Inside spherical crystal glass globe (deep winter dusk sky, snowy mound, layered fir tree!)
  const globePix = [];
  for (let dy = -gr; dy <= gr; dy++) {
    for (let dx = -gr; dx <= gr; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= gr) {
        const x = cx + dx, y = gcy + dy;
        const u = dx / gr, v = dy / gr;
        const nz = Math.sqrt(Math.max(0, 1 - r * r / (gr * gr)));
        // Soft winter azure-to-icy-frost sky backdrop inside globe
        const skyT = 0.22 + (v + 1) * 0.42 + nz * 0.14;
        setL(x, y, pick(SKY_G, skyT, x, y, 0.20));
        globePix.push([x, y, dx, dy, r, u, v, nz]);
      }
    }
  }
  commit(OUT_G, hex("#598ec7"));

  // Plump domed snowy ground filling lower curve inside globe
  for (const [x, y, dx, dy, r, u, v] of globePix) {
    const mound = 0.28 + Math.cos(u * 1.45) * -0.10 + Math.sin(u * 5.2) * 0.025;
    if (v > mound && r <= gr - 1.5) {
      const st = 0.85 - (v - mound) * 0.65 - u * 0.14;
      const glint = hash2(x, y) > 0.94 ? 0.25 : 0;
      base[y * N + x] = pick(SNOW, st + glint, x, y, 0.16);
    }
  }

  // Fir tree warm wooden trunk resting in snow
  for (let y = 84; y <= 94; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      base[y * N + x] = pick(TRUNK, 0.55 - (x - cx) * 0.1, x, y, 0.12);
    }
  }
  // Subtle cast blue shadow on snow beneath fir tree
  for (let dy = -3; dy <= 5; dy++) for (let dx = -22; dx <= 22; dx++) {
    if (Math.hypot(dx / 22, dy / 4.2) <= 1) {
      const y = 93 + dy, x = cx + dx;
      if (base[y * N + x]) base[y * N + x] = mix(base[y * N + x], SKY_G[1], 0.34);
    }
  }

  // Lush 4-tiered sculpted emerald fir tree with scalloped needle clusters & fluffy snow caps!
  const tiers = [
    { topY: 71, botY: 91, hw: 26 },
    { topY: 57, botY: 78, hw: 21 },
    { topY: 45, botY: 64, hw: 15.5 },
    { topY: 34, botY: 51, hw: 10.5 }
  ];
  for (let t = 0; t < tiers.length; t++) {
    const tr = tiers[t];
    for (let y = tr.topY; y <= tr.botY; y++) {
      const p = (y - tr.topY) / (tr.botY - tr.topY);
      const scallop = Math.sin(p * Math.PI * 1.1) * 1.5;
      const hw = p * tr.hw + scallop;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        const dropEdge = Math.sin((u * 3.5 + t) * Math.PI) * 1.6;
        if (y > tr.botY - 2.2 + dropEdge) continue;
        const needle = (hash2(x, y) - 0.5) * 0.18;
        let light = 0.25 + (1 - Math.abs(u)) * 0.35 - u * 0.22 + (1 - p) * 0.28 + needle;
        // Dark AO shadow under upper overlapping tier
        if (t < 3 && p < 0.28) light -= 0.22;
        base[y * N + x] = pick(PINE, light, x, y, 0.18);
        // Fluffy white snow tufts resting cleanly along outer bough tips!
        if ((p > 0.62 && Math.abs(u) > 0.45 && Math.sin(x * 0.6 + t) > -0.2) ||
            (t === 3 && p < 0.38)) {
          base[y * N + x] = pick(SNOW, 0.85 - u * 0.12 - (p - 0.6) * 0.25, x, y, 0.14);
        }
      }
    }
  }

  // Tiny cheerful twinkling tree ornaments coordinates!
  const baubles = [
    [cx - 8, 59, hex("#ff4757")], [cx + 7, 63, hex("#ffd64a")],
    [cx - 12, 74, hex("#5ed4ff")], [cx + 11, 76, hex("#ff4757")],
    [cx - 3, 69, hex("#ffd64a")], [cx + 3, 53, hex("#ff708d")],
    [cx - 15, 85, hex("#ffd64a")], [cx + 14, 86, hex("#5ed4ff")],
    [cx + 1, 80, hex("#ff4757")]
  ];

  // 2. Glossy ruby-red lacquered pedestal base with antique brass trim ring & blank plaque!
  // Upper brass neck collar cradling spherical glass dome
  for (let y = 104; y <= 116; y++) {
    const hw = 37 + (y - 104) * 0.22;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (y > 110 && (y - 110) > Math.sqrt(Math.max(0, 1 - u * u)) * 5.8) continue;
      const t = 0.36 + Math.cos((u + 0.38) * 1.48) * 0.56;
      setL(x, y, pick(GOLD, t, x, y, 0.14));
    }
  }
  commit(hex("#4a2d0a"), GOLD[3]);

  // Sculpted plump ruby-red stepped dome base
  for (let y = 111; y <= 146; y++) {
    let hw;
    if (y < 136) hw = 38 + Math.pow((y - 111) / 25, 0.85) * 9.5;
    else hw = 48.5 - (y - 136) * 0.35; // subtle flared foot lip
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) <= 1) {
        if (y > 138 && (y - 138) > Math.sqrt(Math.max(0, 1 - u * u)) * 8.2) continue;
        const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.03;
        let t = 0.24 + Math.cos((u + 0.42) * 1.46) * 0.62 + grain;
        if (y < 115) t -= (115 - y) * 0.06; // AO under brass collar
        if (y >= 134 && y <= 137) t += 0.20; // stepped bevel glossy highlight
        if (y > 140) t -= 0.22;
        // Crisp glossy enamel reflection stripe on upper-left curved shoulder
        if (u > -0.62 && u < -0.35 && y > 116 && y < 133) t += 0.26;
        setL(x, y, pick(RED, t, x, y, 0.16));
      }
    }
  }
  // Decorative blank antique brass front name plaque plate (NO text!)
  for (let y = 123; y <= 133; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      if (Math.abs(x - cx) === 14 && (y === 123 || y === 133)) continue;
      const border = x === cx - 14 || x === cx + 14 || y === 123 || y === 133;
      const t = border ? 0.22 : 0.72 - (y - 123) * 0.045 - (x - cx) * 0.012;
      setL(x, y, pick(GOLD, t, x, y, 0.14));
    }
  }
  // Tiny corner brass plaque rivets
  for (const [rx, ry] of [[cx - 11, 125], [cx + 11, 125], [cx - 11, 131], [cx + 11, 131]]) {
    setL(rx, ry, GOLD[0]);
  }
  commit(OUT_R, hex("#8a2b35"));

  // Deterministic falling snow particles suspended inside circular glass globe!
  const flakes = [];
  for (let i = 0; i < 30; i++) {
    flakes.push({
      x0: (hash2(i, 5) - 0.5) * 86,
      y0: hash2(11, i),
      sp: (i % 3 === 0) ? 2 : 1,
      swayAmp: 2.5 + hash2(i, 17) * 4.5,
      ph: hash2(23, i) * Math.PI * 2,
      big: i % 5 === 0
    });
  }

  function star(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(base);

    // Golden tree topper star twinkling atop fir tree!
    const topHot = Math.sin(ph * 2) > 0.25;
    star(cx, 32, topHot ? 5 : 4, GOLD[3]);
    out[32 * N + cx - 1] = GOLD[4]; out[32 * N + cx + 1] = GOLD[4];
    out[31 * N + cx] = GOLD[4]; out[33 * N + cx] = GOLD[4];

    // Twinkling colorful ornament baubles on the fir tree
    for (let i = 0; i < baubles.length; i++) {
      const [bx, by, col] = baubles[i];
      const hot = Math.sin(ph * 2 + i * 1.4) > 0.45;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          out[(by + dy) * N + bx + dx] = (dx === 0 && dy === 0 && hot) ? WHITE : col;
        }
      }
      if (hot) out[(by - 1) * N + bx - 1] = WHITE;
    }

    // Smoothly falling swirling white snowflakes clipped strictly inside glass dome!
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const p = (fl.y0 + (f * fl.sp) / 48) % 1;
      const fy = gcy - gr + 5 + p * (gr * 1.72);
      const fx = cx + fl.x0 + Math.sin(ph * fl.sp + fl.ph) * fl.swayAmp;
      const dx = fx - cx, dy = fy - gcy;
      if (dx * dx + dy * dy <= (gr - 4.5) * (gr - 4.5) && fy < 105) {
        const px = Math.round(fx), py = Math.round(fy);
        out[py * N + px] = WHITE;
        if (fl.big) {
          out[py * N + px + 1] = SNOW[3];
          out[(py + 1) * N + px] = SNOW[2];
        }
      }
    }

    // Thick Fresnel glass edge refraction + curved upper-left glare sheen!
    const shimmer = Math.sin(ph) * 0.06;
    for (let k = 0; k < globePix.length; k++) {
      const [x, y, dx, dy, r, u, v, nz] = globePix[k];
      if (y >= 106) continue;
      // Subtle cool icy glass Fresnel rim ring
      if (r > gr - 3.6) {
        out[y * N + x] = mix(out[y * N + x], SKY_G[5], 0.45);
      }
      // Crisp curved upper-left specular glare highlight
      const ang = Math.atan2(dy, dx);
      if (r > gr - 10.5 && r < gr - 5.2 && ang > -2.65 + shimmer && ang < -1.85 + shimmer) {
        out[y * N + x] = r > gr - 9 && r < gr - 6.6 ? WHITE : SKY_G[5];
      }
      // Soft secondary curved glint on lower-right curve
      if (r > gr - 8.5 && r < gr - 6.0 && ang > 0.15 && ang < 0.72) {
        out[y * N + x] = mix(out[y * N + x], WHITE, 0.52);
      }
    }

    // Tiny glossy glass catchlight dot & outer magic winter sparkle
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) out[(44 + dy) * N + 56 + dx] = WHITE;
    const tS = (f + 8) % 48;
    if (tS < 12) star(43, 35, [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 0][tS], SKY_G[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_snow_globe_tree_hi;
}
]);
