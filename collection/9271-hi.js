window.pixelBatch("9271-hi",[
function(){
const bg_sunny_park_hi = (() => {
  // 晴れた公園広場　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inner = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.35) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_SKY = ramp(["#1f72db", "#3c94ed", "#64b6f7", "#94d4fc", "#c4ecff"]);
  const R_CLOUD = ramp(["#c8dcf2", "#e8f2fc", "#ffffff"]);
  const R_HILL = ramp(["#296934", "#3e8b3e", "#5db04a", "#82cc58"]);
  const R_GRASS = ramp(["#1c4f24", "#2c732e", "#469938", "#6ec046", "#9cde60", "#c4f082"]);
  const R_PATH = ramp(["#785e47", "#9e8162", "#c2a57f", "#dec69e", "#f0dfbe"]);
  const R_BARK = ramp(["#2a1916", "#45281e", "#633c29", "#825236", "#a16b47"]);
  const R_LEAF = ramp(["#163d21", "#245f2c", "#398537", "#59ad43", "#87d156", "#bbf078"]);
  const R_OAK = ramp(["#3c1f14", "#63341d", "#8c4d26", "#b66b32", "#d88f46", "#efb466"]);
  const R_IRON = ramp(["#181924", "#2b3040", "#454c61", "#687085"]);
  const R_FRAME = hex("#183354");

  // Sky background
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_FRAME;
      } else if (d <= -2.4) {
        inner[i] = 1;
        base[i] = pick(R_SKY, clamp((y - 12) / 86, 0, 1), x, y, 0.42);
      }
    }
  }

  // Rolling distant hill, bright foreground meadow, and curved gravel walkway
  const parkStatic = new Uint32Array(N * N);
  for (let y = 78; y < 154; y++) {
    for (let x = 10; x < 154; x++) {
      const i = y * N + x;
      if (!inner[i]) continue;
      const farHillY = 89 + Math.sin(x * 0.045 + 0.8) * 5;
      const midLawnY = 104 + Math.cos(x * 0.035) * 3;
      const pathY = 126 + Math.sin(x * 0.04) * 4;
      if (y >= farHillY && y < midLawnY) {
        const v = 0.72 - (y - farHillY) * 0.02 + (noise(x * 0.14, y * 0.2) - 0.5) * 0.2;
        parkStatic[i] = pick(R_HILL, clamp(v, 0, 1), x, y, 0.3);
      } else if (y >= midLawnY) {
        if (y >= pathY && y <= pathY + 19) {
          const edge = y < pathY + 1.8 || y > pathY + 17.2;
          if (edge) {
            parkStatic[i] = R_PATH[0];
          } else {
            const peb = noise(x * 0.45, y * 0.45);
            const spark = hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.08 ? -0.15 : 0;
            parkStatic[i] = pick(R_PATH, clamp(0.68 - Math.abs(y - (pathY + 9)) * 0.02 + (peb - 0.5) * 0.24 + spark, 0, 1), x, y, 0.3);
          }
        } else {
          const stripe = ((x + y * 0.3) % 16) < 8 ? 0.06 : -0.04;
          const n = noise(x * 0.22, y * 0.26);
          const v = 0.72 - (y - midLawnY) * 0.008 + stripe + (n - 0.5) * 0.24;
          parkStatic[i] = pick(R_GRASS, clamp(v, 0, 1), x, y, 0.32);
        }
      }
    }
  }

  // Park tree trunks (baked onto static landscape)
  const trees = [
    { tx: 36, ty: 108, tr: 5, th: 34, crownY: 64, rx: 24, ry: 21, ph: 0.0 },
    { tx: 82, ty: 105, tr: 4, th: 26, crownY: 71, rx: 18, ry: 15, ph: 1.5 },
    { tx: 128, ty: 109, tr: 6, th: 36, crownY: 63, rx: 25, ry: 22, ph: 2.9 }
  ];
  for (const tr of trees) {
    // Ground contact shadow
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -tr.rx; dx <= tr.rx; dx++) {
        if ((dx * dx) / (tr.rx * tr.rx) + (dy * dy) / 25 <= 1) {
          const i = (tr.ty + dy) * N + (tr.tx + dx);
          if (inner[i] && parkStatic[i]) parkStatic[i] = mix(parkStatic[i], R_GRASS[0], 0.34);
        }
      }
    }
    for (let y = tr.ty - tr.th; y <= tr.ty; y++) {
      const flare = y > tr.ty - 6 ? (y - (tr.ty - 6)) * 0.45 : 0;
      const hw = tr.tr + flare;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const x = tr.tx + dx;
        const i = y * N + x;
        if (!inner[i]) continue;
        if (Math.abs(dx) >= hw - 0.5) parkStatic[i] = R_BARK[0];
        else parkStatic[i] = pick(R_BARK, clamp(0.55 - (dx / hw) * 0.35 + (noise(x * 0.6, y * 0.2) - 0.5) * 0.2, 0, 1), x, y, 0.22);
      }
    }
  }

  // Pre-build swaying leafy crown stamps for each park tree
  function makeCrown(rx, ry, seed) {
    const W = rx * 2 + 16, H = ry * 2 + 16;
    const cx = Math.floor(W / 2), cy = Math.floor(H / 2);
    const buf = new Uint32Array(W * H);
    const puffs = [[0, -ry * 0.28, rx * 0.68, ry * 0.62], [-rx * 0.42, ry * 0.14, rx * 0.56, ry * 0.52], [rx * 0.42, ry * 0.1, rx * 0.56, ry * 0.54], [0, ry * 0.24, rx * 0.64, ry * 0.46]];
    for (const [px, py, prx, pry] of puffs) {
      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const u = (x - cx - px) / prx, v = (y - cy - py) / pry;
          const ang = Math.atan2(v, u);
          const sc = 1 + 0.09 * Math.sin(ang * 7 + seed) + 0.07 * noise(x * 0.3 + seed, y * 0.3);
          const d = (u * u + v * v) / (sc * sc);
          if (d <= 1) {
            const z = Math.sqrt(Math.max(0, 1 - d));
            const lf = noise(x * 0.42 + seed, y * 0.42 - seed);
            let lum = 0.36 + 0.62 * (-0.38 * u - 0.55 * v + 0.65 * z) + (lf - 0.5) * 0.32;
            if (lf < 0.25 && v > 0.15) lum -= 0.22;
            buf[y * W + x] = pick(R_LEAF, clamp(lum, 0, 1), x, y, 0.3);
          }
        }
      }
    }
    const edge = new Uint32Array(buf);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - W] || buf[i + W])) edge[i] = R_LEAF[0];
      }
    }
    const idx = [], col = [];
    for (let i = 0; i < W * H; i++) if (edge[i]) { idx.push(i); col.push(edge[i]); }
    return { W, H, cx, cy, idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  const crowns = trees.map((tr, i) => makeCrown(tr.rx, tr.ry, i * 3.7));

  // Classic slatted oak & charcoal wrought-iron park bench centered in foreground
  const bench = new Uint32Array(N * N);
  function bPx(x, y, c) { if (inner[y * N + x]) bench[y * N + x] = c; }
  // Ground shadow under bench
  for (let y = 132; y <= 141; y++) {
    for (let x = 48; x <= 116; x++) {
      if (parkStatic[y * N + x]) parkStatic[y * N + x] = mix(parkStatic[y * N + x], R_PATH[0], 0.38);
    }
  }
  // Wooden backrest slats (3 horizontal oak planks)
  for (const sy of [104, 111, 118]) {
    for (let x = 51; x <= 113; x++) {
      for (let dy = 0; dy < 5; dy++) {
        const g = (noise(x * 0.16, (sy + dy) * 0.6) - 0.5) * 0.22;
        const v = dy === 0 ? 0.88 : dy === 4 ? 0.2 : 0.62 - dy * 0.08 + g;
        bPx(x, sy + dy, pick(R_OAK, clamp(v, 0, 1), x, sy + dy, 0.22));
      }
    }
  }
  // Wooden seat slats (slightly tilted 3/4 depth perspective)
  for (let s = 0; s < 3; s++) {
    const sy = 124 + s * 3;
    const inset = 2 - s;
    for (let x = 49 + inset; x <= 115 - inset; x++) {
      for (let dy = 0; dy < 3; dy++) {
        const v = dy === 0 ? 0.92 - s * 0.06 : dy === 2 ? 0.24 : 0.66 - s * 0.05;
        bPx(x, sy + dy, pick(R_OAK, clamp(v, 0, 1), x, sy + dy, 0.2));
      }
    }
  }
  // Charcoal wrought-iron curved legs, armrests & vertical supports with bolt dots
  for (const lx of [56, 108]) {
    for (let y = 103; y <= 139; y++) {
      const spread = y > 130 ? (y - 130) * 0.28 : 0;
      const x1 = Math.round(lx - spread), x2 = Math.round(lx + spread);
      for (const px of (y > 130 ? [x1, x2] : [lx])) {
        bPx(px, y, R_IRON[0]);
        bPx(px + 1, y, R_IRON[2]);
        bPx(px + 2, y, R_IRON[1]);
      }
    }
    // Curved armrest loop
    for (let x = lx - 4; x <= lx + 4; x++) {
      bPx(x, 121, R_IRON[3]);
      bPx(x, 122, R_IRON[0]);
    }
    // Brass/silver slat rivets
    for (const ry of [106, 113, 120]) bPx(lx + 1, ry, hex("#f0d8a0"));
  }
  // Thin outline around bench
  const benchOut = new Uint32Array(bench);
  for (let y = 102; y < 142; y++) {
    for (let x = 46; x < 118; x++) {
      const i = y * N + x;
      if (!bench[i] && (bench[i - 1] || bench[i + 1] || bench[i - N] || bench[i + N])) benchOut[i] = R_IRON[0];
    }
  }
  const benchIdx = [], benchCol = [];
  for (let i = 0; i < N * N; i++) if (benchOut[i]) { benchIdx.push(i); benchCol.push(benchOut[i]); }

  // Drifting puffy clouds helper
  function drawCloud(cx, cy, s) {
    const blobs = [[-14, 3, 9], [-4, -3, 11], [7, -1, 10], [16, 4, 8]];
    for (const [bx, by, r] of blobs) {
      const rr = r * s, ox = cx + bx * s, oy = cy + by * s;
      for (let y = Math.floor(oy - rr); y <= Math.ceil(oy + rr); y++) {
        for (let x = Math.floor(ox - rr); x <= Math.ceil(ox + rr); x++) {
          const d = Math.hypot(x - ox, y - oy) / rr;
          if (d <= 1 && inner[y * N + x]) {
            const v = clamp(0.9 - (y - oy) / rr * 0.45, 0, 1);
            out[y * N + x] = pick(R_CLOUD, v, x, y, 0.25);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Slowly drifting white summer clouds
    drawCloud(36 + Math.sin(t) * 14, 31, 0.95);
    drawCloud(114 - Math.cos(t) * 10, 26, 0.8);

    // Static distant hill, lawn, gravel path, and tree trunks
    for (let i = 0; i < N * N; i++) if (parkStatic[i]) out[i] = parkStatic[i];

    // Gently swaying leafy park tree canopies
    for (let k = 0; k < trees.length; k++) {
      const tr = trees[k], c = crowns[k];
      const ox = Math.round(Math.sin(t + tr.ph) * 1.4);
      const oy = Math.round(Math.cos(t * 2 + tr.ph) * 0.4);
      const x0 = tr.tx - c.cx + ox, y0 = tr.crownY - c.cy + oy;
      for (let i = 0; i < c.idx.length; i++) {
        const p = c.idx[i];
        const x = x0 + (p % c.W), y = y0 + ((p / c.W) | 0);
        if (x > 10 && y > 10 && x < 153 && y < 153 && inner[y * N + x]) out[y * N + x] = c.col[i];
      }
    }

    // Crisp classic wooden & wrought-iron bench
    for (let i = 0; i < benchIdx.length; i++) out[benchIdx[i]] = benchCol[i];

    // Gentle sunlit pollen motes drifting peacefully over lawn
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 9.6) % 48) / 48;
      const mx = Math.round(22 + u * 116);
      const my = Math.round(84 + (k * 13) % 40 + Math.sin(u * Math.PI * 2 + k) * 4);
      if (inner[my * N + mx]) out[my * N + mx] = hex("#fffee0");
    }

    for (let i = 0; i < N * N; i++) if (borderMask[i]) out[i] = R_FRAME;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunny_park_hi;
},
function(){
const bg_castle_town_hi = (() => {
  // ファンタジー城下町　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inner = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.35) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_SKY = ramp(["#1e6cd6", "#3d94f0", "#6bbaf7", "#9cd8fc", "#d0f0ff"]);
  const R_CLOUD = ramp(["#c8dcf2", "#e8f2fc", "#ffffff"]);
  const R_HILL = ramp(["#1c4f24", "#2e7331", "#4b9c3d", "#74c250", "#9fe06e"]);
  const R_STONE = ramp(["#788296", "#9ca6ba", "#c2cce0", "#e2e8f5", "#fafcff"]);
  const R_SPIRE = ramp(["#19366e", "#2652a0", "#3a74d1", "#609cf0", "#99c8ff"]);
  const R_ROOF = ramp(["#5c1824", "#8a262c", "#ba3c34", "#de5a44", "#f58562"]);
  const R_PLASTER = ramp(["#9e8875", "#c7b49e", "#e6d8c4", "#f7eee1"]);
  const R_WOOD = ramp(["#2c1815", "#4c2a1f", "#73422c"]);
  const R_FLAG = ramp(["#781224", "#be2434", "#eb4648", "#ff8470"]);
  const R_ROAD = ramp(["#706259", "#998778", "#bfa995", "#deccb6"]);
  const R_GOLD = hex("#ffd84d");
  const R_FRAME = hex("#182b4d");

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_FRAME;
      } else if (d <= -2.4) {
        inner[i] = 1;
        base[i] = pick(R_SKY, clamp((y - 12) / 88, 0, 1), x, y, 0.4);
      }
    }
  }

  // Static town scene buffer rendered over drifting sky clouds
  const town = new Uint32Array(N * N);
  function tPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x > 10 && x < 153 && y > 10 && y < 153 && inner[y * N + x]) town[y * N + x] = c;
  }

  // Sculpted green castle hill & lower town meadow
  for (let y = 84; y < 154; y++) {
    for (let x = 10; x < 154; x++) {
      if (!inner[y * N + x]) continue;
      const castleBluff = 88 + ((x - 82) * (x - 82)) / 180;
      const edgeY = Math.min(castleBluff, 102 + Math.sin(x * 0.05) * 3);
      if (y >= edgeY) {
        const n = noise(x * 0.18, y * 0.22);
        const v = clamp(0.75 - (y - edgeY) * 0.011 + (n - 0.5) * 0.24, 0.08, 0.96);
        tPx(x, y, pick(R_HILL, v, x, y, 0.3));
      }
    }
  }

  // Winding pale cobblestone lane descending from the castle gate
  for (let y = 92; y < 154; y++) {
    const t = (y - 92) / 62;
    const cx = 82 + Math.sin(t * 2.5) * 6;
    const hw = 4 + t * 14;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      if (!inner[y * N + x]) continue;
      const isEdge = Math.abs(x - cx) > hw - 1.4;
      const cob = (Math.floor(x / 4 + ((y / 3) | 0) * 0.5) + Math.floor(y / 3)) & 1;
      tPx(x, y, isEdge ? R_ROAD[0] : pick(R_ROAD, clamp(0.55 + (cob ? 0.16 : -0.1) + (hash(x, y) - 0.5) * 0.15, 0, 1), x, y, 0.25));
    }
  }

  // Fairy-tale white limestone castle with soaring cobalt conical spires
  function drawTower(cx, botY, w, h, spireH) {
    const hw = Math.floor(w / 2);
    // Cylindrical masonry shaft
    for (let y = botY - h; y <= botY; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        const edge = x === cx - hw || x === cx + hw;
        const u = (x - cx) / hw;
        const masonry = (y % 5 === 0) ? -0.14 : (Math.floor(x / 4 + y / 5) % 2 ? 0.05 : -0.04);
        const c = edge ? hex("#2c334a") : pick(R_STONE, clamp(0.65 - u * 0.35 + masonry, 0, 1), x, y, 0.22);
        tPx(x, y, c);
      }
      // Small arched lancet slits
      if (y > botY - h + 6 && y < botY - 8 && (y % 12) < 4) {
        tPx(cx, y, hex("#202c4d"));
        if (w >= 14) tPx(cx - 1, y, hex("#202c4d"));
      }
    }
    // Battlement corbel collar
    for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
      tPx(x, botY - h, R_STONE[4]);
      tPx(x, botY - h + 1, R_STONE[0]);
    }
    // Cobalt conical spire roof
    for (let dy = 0; dy <= spireH; dy++) {
      const y = botY - h - dy;
      const rw = (hw + 2) * (1 - dy / spireH);
      for (let x = Math.floor(cx - rw); x <= Math.ceil(cx + rw); x++) {
        const u = rw > 0.5 ? (x - cx) / rw : 0;
        const edge = Math.abs(x - cx) >= rw - 0.8;
        const shingle = (dy % 3 === 0) ? -0.12 : 0;
        tPx(x, y, edge ? R_SPIRE[0] : pick(R_SPIRE, clamp(0.68 - u * 0.38 + shingle, 0, 1), x, y, 0.2));
      }
    }
    // Gold finial tip
    tPx(cx, botY - h - spireH - 1, R_GOLD);
    tPx(cx, botY - h - spireH - 2, R_GOLD);
  }

  // Main keep + twin flanking turrets + arched gatehouse
  for (let y = 66; y <= 94; y++) {
    for (let x = 62; x <= 102; x++) {
      const u = (x - 82) / 20;
      const batt = y === 66 && (x % 4 < 2);
      if (y === 66 && !batt) continue;
      const edge = x === 62 || x === 102 || y === 67;
      const brick = y % 5 === 0 ? -0.12 : 0;
      tPx(x, y, edge ? hex("#2c334a") : pick(R_STONE, clamp(0.66 - u * 0.24 + brick, 0, 1), x, y, 0.2));
    }
  }
  drawTower(58, 94, 12, 34, 18);
  drawTower(106, 94, 12, 34, 18);
  drawTower(82, 74, 18, 28, 22);
  // Castle arched main gate
  for (let y = 83; y <= 94; y++) {
    for (let x = 77; x <= 87; x++) {
      const d = y < 88 ? Math.hypot(x - 82, y - 88) : Math.abs(x - 82);
      if (d <= 5) tPx(x, y, d > 4 ? hex("#383447") : hex("#1b172b"));
    }
  }

  // Charming foreground medieval timber-framed houses with red tiled roofs
  function drawHouse(hx, by, w, h, roofH, chimney) {
    // Cream plaster walls + dark oak timber beams
    for (let y = by - h; y <= by; y++) {
      for (let x = hx; x <= hx + w; x++) {
        const isBeam = x === hx || x === hx + w || y === by - h || y === by || y === by - Math.floor(h / 2);
        const lit = clamp(0.75 - ((x - hx) / w) * 0.35 + (hash(x, y) - 0.5) * 0.1, 0, 1);
        tPx(x, y, isBeam ? R_WOOD[1] : pick(R_PLASTER, lit, x, y, 0.2));
      }
    }
    // Arched door & blue-paned shutters
    const doorX = hx + Math.floor(w * 0.48);
    for (let y = by - 7; y <= by; y++) {
      for (let x = doorX - 2; x <= doorX + 2; x++) {
        tPx(x, y, x === doorX - 2 || x === doorX + 2 || y === by - 7 ? R_WOOD[0] : R_WOOD[2]);
      }
    }
    for (const wx of [hx + 4, hx + w - 7]) {
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 4; dx++) {
          const isRim = dy === 0 || dy === 3 || dx === 0 || dx === 3;
          tPx(wx + dx, by - h + 4 + dy, isRim ? R_WOOD[0] : (dx === 1 && dy === 1 ? hex("#a8e6ff") : hex("#3b73a8")));
        }
      }
    }
    // Stone chimney
    if (chimney) {
      for (let y = by - h - roofH + 2; y <= by - h - 2; y++) {
        for (let x = hx + w - 6; x <= hx + w - 2; x++) tPx(x, y, x === hx + w - 6 ? R_STONE[3] : R_STONE[1]);
      }
    }
    // Steep red terracotta shingled gable roof
    for (let dy = 0; dy <= roofH; dy++) {
      const y = by - h - dy;
      const hw = (w * 0.5 + 3) * (1 - dy / roofH);
      const mid = hx + w * 0.5;
      for (let x = Math.floor(mid - hw); x <= Math.ceil(mid + hw); x++) {
        const u = hw > 0.5 ? (x - mid) / hw : 0;
        const edge = Math.abs(x - mid) >= hw - 0.9 || dy === 0;
        const tile = ((dy % 3 === 0) ? -0.18 : 0) + ((Math.floor(x / 3 + (dy / 3 | 0)) & 1) ? 0.08 : -0.06);
        tPx(x, y, edge ? R_ROOF[0] : pick(R_ROOF, clamp(0.66 - u * 0.32 + tile, 0, 1), x, y, 0.25));
      }
    }
  }

  drawHouse(20, 126, 26, 17, 13, true);
  drawHouse(48, 138, 22, 16, 12, false);
  drawHouse(94, 137, 24, 17, 13, true);
  drawHouse(119, 125, 25, 16, 13, false);

  // Small town oak bushes & trees flanking streets
  function bush(bx, by, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          tPx(bx + dx, by + dy, pick(R_HILL, clamp(0.68 - dx / r * 0.3 - dy / r * 0.38, 0, 1), bx + dx, by + dy, 0.2));
        }
      }
    }
  }
  bush(44, 114, 6);
  bush(118, 114, 6);
  bush(28, 138, 7);
  bush(134, 139, 7);

  function drawCloud(cx, cy, s) {
    const blobs = [[-13, 2, 8], [-3, -3, 10], [8, -1, 9], [16, 3, 7]];
    for (const [bx, by, r] of blobs) {
      const rr = r * s, ox = cx + bx * s, oy = cy + by * s;
      for (let y = Math.floor(oy - rr); y <= Math.ceil(oy + rr); y++) {
        for (let x = Math.floor(ox - rr); x <= Math.ceil(ox + rr); x++) {
          const d = Math.hypot(x - ox, y - oy) / rr;
          if (d <= 1 && inner[y * N + x]) out[y * N + x] = pick(R_CLOUD, clamp(0.92 - (y - oy) / rr * 0.45, 0, 1), x, y, 0.25);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Drifting bright white sky clouds behind the citadel spires
    drawCloud(36 + Math.sin(t) * 10, 32, 0.9);
    drawCloud(126 - Math.cos(t) * 11, 29, 0.85);

    // Tiny distant gliding bird silhouettes
    for (let k = 0; k < 2; k++) {
      const bx = Math.round(28 + ((f * 1.4 + k * 42) % 108));
      const by = Math.round(44 + k * 7 + Math.sin(t * 2 + k) * 2.5);
      const wing = Math.sin(t * 4 + k * 1.7) > 0 ? -1 : 1;
      if (inner[by * N + bx]) {
        out[by * N + bx] = hex("#2c4a75");
        out[(by + wing) * N + bx - 2] = hex("#2c4a75");
        out[(by + wing) * N + bx + 2] = hex("#2c4a75");
        out[by * N + bx - 1] = hex("#2c4a75");
        out[by * N + bx + 1] = hex("#2c4a75");
      }
    }

    // Static castle & red-roofed medieval town
    for (let i = 0; i < N * N; i++) if (town[i]) out[i] = town[i];

    // Fluttering royal crimson pennant atop highest castle spire
    const fx0 = 82, fy0 = 20;
    for (let y = fy0 - 6; y <= fy0 + 2; y++) {
      if (inner[y * N + fx0]) out[y * N + fx0] = R_GOLD;
    }
    for (let dx = 1; dx <= 15; dx++) {
      const wave = Math.sin(t * 2 - dx * 0.45) * (dx * 0.14);
      const hFlag = 3.2 * (1 - dx / 18);
      for (let dy = -Math.ceil(hFlag); dy <= Math.ceil(hFlag); dy++) {
        const py = Math.round(fy0 - 4 + dy + wave);
        const px = fx0 + dx;
        if (inner[py * N + px]) {
          out[py * N + px] = dy < 0 ? R_FLAG[3] : dy === 0 ? R_FLAG[2] : R_FLAG[1];
        }
      }
    }

    // Rising gentle chimney smoke puffs from left & right houses
    for (const [cx, cy, ph] of [[42, 99, 0], [114, 108, 24]]) {
      for (let p = 0; p < 4; p++) {
        const u = ((f + ph + p * 12) % 48) / 48;
        const sx = Math.round(cx + Math.sin(u * Math.PI * 2 + p) * 2.5 + u * 4);
        const sy = Math.round(cy - u * 18);
        const r = 1.6 + u * 1.4;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= r * r && inner[(sy + dy) * N + sx + dx]) {
              out[(sy + dy) * N + sx + dx] = u > 0.65 ? R_CLOUD[0] : R_CLOUD[1];
            }
          }
        }
      }
    }

    for (let i = 0; i < N * N; i++) if (borderMask[i]) out[i] = R_FRAME;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_castle_town_hi;
},
function(){
const furn_armchair_cozy_hi = (() => {
  // 一人掛けソファ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.3) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_MUST = ramp(["#4f270e", "#763d12", "#9e5917", "#c4781c", "#e49d28", "#f7be42", "#ffdb70", "#fff0aa"]);
  const R_WOOD = ramp(["#291513", "#4a261a", "#6e3b24", "#915230", "#b56e3e"]);
  const R_OUT = hex("#2d1617");

  function roundBox(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function weave(x, y) {
    return ((x + y) % 2 === 0 ? 0.028 : -0.024) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.09;
  }

  function put(x, y, c) {
    if (x > 4 && y > 4 && x < N - 5 && y < N - 5) base[y * N + x] = c;
  }

  // Tapered mid-century walnut wooden legs
  function drawLeg(xTop, yTop, xBot, yBot, wTop, wBot) {
    for (let y = yTop; y <= yBot; y++) {
      const u = (y - yTop) / (yBot - yTop);
      const cx = xTop + (xBot - xTop) * u;
      const hw = (wTop + (wBot - wTop) * u) * 0.5;
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const dx = (x - cx) / hw;
        if (Math.abs(dx) <= 1) {
          const isEdge = Math.abs(dx) > 0.78 || y === yBot;
          put(x, y, isEdge ? R_OUT : pick(R_WOOD, clamp(0.58 - dx * 0.35 + (noise(x * 0.5, y * 0.2) - 0.5) * 0.14, 0, 1), x, y, 0.2));
        }
      }
    }
  }
  // Back legs peeking slightly deeper + sturdy splayed front legs
  drawLeg(44, 114, 39, 139, 9, 6);
  drawLeg(120, 114, 125, 139, 9, 6);
  drawLeg(35, 116, 29, 143, 12, 7.5);
  drawLeg(129, 116, 135, 143, 12, 7.5);

  // Wooden base apron rail under chair body
  for (let y = 112; y <= 122; y++) {
    for (let x = 29; x <= 135; x++) {
      const edge = y === 122 || y === 112 || x === 29 || x === 135;
      put(x, y, edge ? R_OUT : pick(R_WOOD, clamp(0.56 - (y - 112) * 0.045 - (x - 82) * 0.002 + (noise(x * 0.16, y * 0.6) - 0.5) * 0.15, 0, 1), x, y, 0.22));
    }
  }

  // Tall plump tufted mustard-yellow backrest
  const backBuf = new Uint32Array(N * N);
  const tufts = [[61, 49], [103, 49], [82, 62]];
  for (let y = 21; y <= 92; y++) {
    for (let x = 35; x <= 129; x++) {
      const d = roundBox(x, y, 82, 56, 46, 34, 18);
      if (d > 0) continue;
      const u = (x - 82) / 46, v = (y - 56) / 34;
      let lum = 0.64 - u * 0.18 - v * 0.24 + clamp(-d / 16, 0, 1) * 0.2 + weave(x, y);
      // Button-tufted dimples & radiating fabric creases
      for (const [tx, ty] of tufts) {
        const td = Math.hypot(x - tx, y - ty);
        if (td < 14) lum -= (1 - td / 14) * 0.28;
        if (td < 3.0) lum = 0.08;
        const ang = Math.atan2(y - ty, x - tx);
        if (td > 3 && td < 17 && Math.abs(Math.sin(ang * 2)) < 0.16) lum -= 0.1;
      }
      // Upper-left piping highlight seam
      if (d > -2.5 && d <= -0.5) lum = v < 0.2 ? 0.92 : 0.16;
      if (d > -1.0) backBuf[y * N + x] = R_OUT;
      else backBuf[y * N + x] = pick(R_MUST, clamp(lum, 0, 1), x, y, 0.3);
    }
  }
  for (let i = 0; i < N * N; i++) if (backBuf[i]) base[i] = backBuf[i];

  // Rolled plush left & right armrests wrapping cleanly around the seat
  function drawArm(cx, side) {
    for (let y = 55; y <= 116; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const d = roundBox(x, y, cx, 85, 20, 29, 13);
        if (d > 0) continue;
        // Front rolled circular bolster face
        const dyF = y - 73;
        const frontD = Math.hypot((x - cx) / 17, dyF / 16);
        let lum = 0.56 - ((x - cx) / 20) * 0.24 - ((y - 85) / 29) * 0.22 + weave(x, y);
        if (frontD <= 1.0 && y < 90) {
          const z = Math.sqrt(Math.max(0, 1 - frontD * frontD));
          lum = 0.42 + 0.52 * z - ((x - cx) / 17) * 0.18 - (dyF / 16) * 0.3 + weave(x, y);
          // Piped spiral front seam
          if (frontD > 0.88) lum = 0.18;
        }
        if (d > -2.0 && y > 86 && Math.sign(x - cx) === -side) lum -= 0.22;
        if (d > -1.2) put(x, y, R_OUT);
        else put(x, y, pick(R_MUST, clamp(lum, 0, 1), x, y, 0.3));
      }
    }
  }
  drawArm(35, -1);
  drawArm(129, 1);

  // Build bouncy plush seat cushion stamp separately for gentle breathing/elastic animation!
  function buildCushion(squeezeY) {
    const buf = new Uint32Array(N * N);
    const cy = 97 + squeezeY * 0.5;
    const hh = 17 - squeezeY * 0.7;
    const hw = 39 + squeezeY * 0.7;
    for (let y = Math.floor(cy - hh - 3); y <= Math.ceil(cy + hh + 3); y++) {
      for (let x = Math.floor(82 - hw - 3); x <= Math.ceil(82 + hw + 3); x++) {
        const d = roundBox(x, y, 82, cy, hw, hh, 9);
        if (d > 0) continue;
        const u = (x - 82) / hw, v = (y - cy) / hh;
        const z = clamp(-d / 11, 0, 1);
        let lum = 0.58 - u * 0.16 - v * 0.34 + z * 0.24 + weave(x, y);
        // Subtle front cushion piping lip
        if (v > 0.18 && v < 0.34) lum = 0.86 - Math.abs(u) * 0.2;
        else if (v >= 0.34 && v < 0.44) lum = 0.22;
        // Crease shade where cushion meets backrest
        if (y < cy - hh + 4) lum -= 0.22;
        if (d > -1.2) buf[y * N + x] = R_OUT;
        else buf[y * N + x] = pick(R_MUST, clamp(lum, 0, 1), x, y, 0.3);
      }
    }
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  const cushionStates = [];
  for (let s = 0; s < 5; s++) cushionStates.push(buildCushion(s * 0.55));

  // Add subtle outline outside any remaining static pixels
  const outlined = new Uint32Array(base);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - N] || base[i + N])) outlined[i] = R_OUT;
    }
  }
  base.set(outlined);

  // Subtle inner sheen mask on upper backrest/cushion crest
  const sheenZone = [];
  for (let y = 26; y <= 108; y++) {
    for (let x = 38; x <= 126; x++) {
      const i = y * N + x;
      if (base[i] && base[i] !== R_OUT && y < 86 && backBuf[i] && backBuf[i] !== R_OUT) sheenZone.push(i);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Gentle sunlit diagonal velour sheen sweeping softly across backrest
    const band = 20 + ((f / 48) * 180) - 24;
    for (let k = 0; k < sheenZone.length; k++) {
      const i = sheenZone[k];
      const x = i % N, y = (i / N) | 0;
      const dist = Math.abs((x * 0.72 + y * 0.58) - band);
      if (dist < 10) {
        out[i] = mix(out[i], R_MUST[7], (1 - dist / 10) * 0.24);
      }
    }

    // Soft cozy elastic breathing cushion bounce
    const bounce = 0.5 + 0.5 * Math.sin(t);
    const cIdx = clamp(Math.round(bounce * 4), 0, 4);
    const c = cushionStates[cIdx];
    for (let i = 0; i < c.idx.length; i++) {
      out[c.idx[i]] = c.col[i];
    }

    // Subtle tiny warm sparkle glinting near cushion corner
    const sp = (f + 12) % 48;
    if (sp < 8) {
      const len = [0, 1, 2, 2, 1, 0, 0, 0][sp];
      const sx = 54, sy = 34;
      if (len > 0) {
        out[sy * N + sx] = hex("#fffce0");
        for (let d = 1; d <= len; d++) {
          out[sy * N + sx - d] = R_MUST[7];
          out[sy * N + sx + d] = R_MUST[7];
          out[(sy - d) * N + sx] = R_MUST[7];
          out[(sy + d) * N + sx] = R_MUST[7];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_armchair_cozy_hi;
},
function(){
const furn_bookshelf_mini_hi = (() => {
  // 小さな本棚　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.25) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_OAK = ramp(["#331a14", "#59301c", "#824926", "#ac6832", "#cf8a46", "#e6ab62", "#f5cb86"]);
  const R_BACK = ramp(["#1f1210", "#331e17", "#472a1e", "#5b3725"]);
  const R_PAGE = ramp(["#a89d8b", "#d6cbb6", "#f2ead8", "#fffcf2"]);
  const R_POT = ramp(["#4e211b", "#7a3425", "#a94c31", "#cf6a43", "#eb8e60"]);
  const R_SUCC = ramp(["#1a4734", "#296949", "#409162", "#67bd80", "#9be0a4", "#ccf5c4"]);
  const R_OUT = hex("#261515");
  const bookPalettes = [
    ramp(["#521520", "#8a2632", "#c44246", "#eb726b"]),
    ramp(["#17325c", "#26508f", "#3d78bf", "#6fa6eb"]),
    ramp(["#1e472c", "#2f6e3f", "#4a9952", "#7cc772"]),
    ramp(["#6e4110", "#a6661a", "#d69026", "#f5bc49"]),
    ramp(["#412054", "#6b3687", "#9954b5", "#c985e0"]),
    ramp(["#144d54", "#22737c", "#399ea3", "#6cd0cf"])
  ];

  function rectWood(x0, y0, x1, y1, horiz, shadeBias) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === y0 || y === y1;
        if (edge) { base[y * N + x] = R_OUT; continue; }
        const g = horiz ? (noise(x * 0.14, y * 0.72) - 0.5) * 0.24 : (noise(x * 0.72, y * 0.14) - 0.5) * 0.24;
        let v = 0.62 + shadeBias + g;
        if (horiz) v += y === y0 + 1 ? 0.22 : y === y1 - 1 ? -0.18 : (y0 - y) * 0.015;
        else v += x === x0 + 1 ? 0.16 : x === x1 - 1 ? -0.16 : 0;
        base[y * N + x] = pick(R_OAK, clamp(v, 0, 1), x, y, 0.24);
      }
    }
  }

  // Bookcase outer box: x=24..140 (116px wide), y=54..142 (plus top plant & books up to y=16 -> 132px tall!)
  // Recessed interior back panel
  for (let y = 61; y <= 135; y++) {
    for (let x = 31; x <= 133; x++) {
      const g = (noise(x * 0.12, y * 0.5) - 0.5) * 0.18;
      const topShade = (y < 69 || (y >= 101 && y < 109)) ? -0.22 : 0;
      const sideShade = (x < 37 || x > 127) ? -0.12 : 0;
      base[y * N + x] = pick(R_BACK, clamp(0.68 + topShade + sideShade + g, 0, 1), x, y, 0.28);
    }
  }

  // Helper for upright vintage hardcover book spine with embossed gilt bands
  function drawBook(x0, w, yBot, h, palIdx) {
    const pal = bookPalettes[palIdx % bookPalettes.length];
    const yTop = yBot - h;
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const edge = x === x0 || x === x0 + w - 1 || y === yTop || y === yBot;
        if (edge) { base[y * N + x] = R_OUT; continue; }
        const u = (x - x0) / (w - 1);
        const curve = Math.cos((u - 0.42) * 2.2) * 0.26;
        // Gold decorative horizontal spine bands
        const isBand = y === yTop + 5 || y === yBot - 6 || (h > 25 && y === yTop + 8);
        base[y * N + x] = isBand ? hex("#f5ce62") : pick(pal, clamp(0.55 + curve - (y - yTop) * 0.008, 0.05, 0.98), x, y, 0.2);
      }
    }
  }

  // Upper shelf books (yBot = 95)
  const topBooks = [[34, 9, 28, 0], [43, 8, 25, 1], [51, 10, 30, 3], [61, 8, 24, 2], [69, 9, 27, 4], [84, 8, 26, 5], [92, 10, 29, 0], [102, 8, 25, 3], [110, 9, 27, 1]];
  for (const [bx, bw, bh, pi] of topBooks) drawBook(bx, bw, 94, bh, pi);

  // Lower shelf books (yBot = 132) + neat horizontal stacked art books on right
  const botBooks = [[35, 10, 26, 2], [45, 9, 29, 4], [54, 11, 25, 1], [65, 8, 27, 3]];
  for (const [bx, bw, bh, pi] of botBooks) drawBook(bx, bw, 131, bh, pi);
  // Horizontal stacked reference volumes
  function drawHorizBook(x0, y0, w, h, palIdx) {
    const pal = bookPalettes[palIdx % bookPalettes.length];
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const edge = x === x0 || x === x0 + w - 1 || y === y0 || y === y0 + h - 1;
        if (edge) { base[y * N + x] = R_OUT; continue; }
        const isPage = x > x0 + 5 && x < x0 + w - 2 && y > y0 + 1 && y < y0 + h - 2;
        base[y * N + x] = isPage
          ? pick(R_PAGE, clamp(0.65 - (y - y0) * 0.08 + (y % 2 ? 0.1 : -0.08), 0.1, 0.96), x, y, 0.2)
          : pick(pal, clamp(0.68 - (y - y0) * 0.09, 0.1, 0.96), x, y, 0.2);
      }
    }
  }
  drawHorizBook(90, 123, 38, 9, 0);
  drawHorizBook(93, 115, 33, 8, 5);

  // Structural oak wood frame panels drawn cleanly over recess edges
  rectWood(24, 54, 140, 62, true, 0.12);   // Top slab
  rectWood(24, 95, 140, 102, true, 0.02);  // Center shelf divider
  rectWood(24, 132, 140, 140, true, -0.05);// Bottom base slab
  rectWood(24, 54, 32, 146, false, 0.08);  // Left upright leg stile
  rectWood(132, 54, 140, 146, false, -0.08);// Right upright leg stile

  // Top-left neatly stacked books resting on oak surface
  drawHorizBook(34, 45, 42, 9, 2);
  drawHorizBook(38, 37, 35, 8, 0);

  // Ribbed terracotta succulent pot on right top surface
  const potCx = 112, potBot = 54;
  for (let y = 34; y <= potBot; y++) {
    const rim = y < 40;
    const hw = rim ? 14 : 11.5 - ((y - 40) / 14) * 3;
    for (let x = Math.round(potCx - hw - 1); x <= Math.round(potCx + hw + 1); x++) {
      const dx = x - potCx;
      if (Math.abs(dx) > hw + 1) continue;
      if (Math.abs(dx) >= hw || y === 34 || y === 40 || y === potBot) base[y * N + x] = R_OUT;
      else {
        const u = dx / hw;
        const v = clamp(0.62 - u * 0.36 + (rim ? 0.12 : 0) - (y - 34) * 0.015, 0.08, 0.96);
        base[y * N + x] = pick(R_POT, v, x, y, 0.25);
      }
    }
  }

  // Highlight sheen zone on wood frame
  const sheenZone = [];
  for (let y = 55; y <= 140; y++) {
    for (let x = 25; x <= 139; x++) {
      const i = y * N + x;
      if (base[i] && base[i] !== R_OUT && (y <= 61 || y >= 96 && y <= 101 || x <= 31 || x >= 133)) {
        sheenZone.push(i);
      }
    }
  }

  // Animated plump rosette succulent leaves sitting inside terracotta pot
  const rosette = [
    { ang: -2.4, r: 13, w: 5.5, h: 9 }, { ang: -0.7, r: 13, w: 5.5, h: 9 },
    { ang: -1.57, r: 16, w: 6, h: 11 }, { ang: -2.0, r: 11, w: 5, h: 8 },
    { ang: -1.14, r: 11, w: 5, h: 8 }, { ang: -1.57, r: 8, w: 4.8, h: 7 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Subtle warm sunlit band sweeping softly across oak shelf face
    const band = 18 + (f / 48) * 190 - 25;
    for (let k = 0; k < sheenZone.length; k++) {
      const i = sheenZone[k];
      const x = i % N, y = (i / N) | 0;
      const dist = Math.abs((x * 0.72 + y * 0.55) - band);
      if (dist < 10) out[i] = mix(out[i], hex("#ffe8ad"), (1 - dist / 10) * 0.25);
    }

    // Gently swaying plump jade-green succulent leaves
    const sway = Math.sin(t) * 0.09;
    for (let k = 0; k < rosette.length; k++) {
      const lf = rosette[k];
      const ang = lf.ang + sway * (k === 2 ? 1.2 : 0.8);
      const lx = potCx + Math.cos(ang) * lf.r * 0.7;
      const ly = 32 + Math.sin(ang) * lf.r * 0.7;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const pts = [];
      for (let y = Math.floor(ly - lf.h); y <= Math.ceil(ly + lf.h); y++) {
        for (let x = Math.floor(lx - lf.h); x <= Math.ceil(lx + lf.h); x++) {
          const u = ((x - lx) * ca + (y - ly) * sa) / lf.h;
          const v = ((y - ly) * ca - (x - lx) * sa) / lf.w;
          if (u * u + v * v <= 1 && y <= 34) {
            const lum = clamp(0.55 + u * 0.28 - Math.abs(v) * 0.16 + (k >= 3 ? 0.16 : 0), 0.1, 0.98);
            pts.push([x, y, pick(R_SUCC, lum, x, y, 0.22)]);
          }
        }
      }
      const pset = new Set(pts.map(p => p[1] * N + p[0]));
      for (const [x, y] of pts) {
        if (!pset.has(y * N + x - 1)) out[y * N + x - 1] = R_SUCC[0];
        if (!pset.has(y * N + x + 1)) out[y * N + x + 1] = R_SUCC[0];
        if (!pset.has((y - 1) * N + x)) out[(y - 1) * N + x] = R_SUCC[0];
        if (!pset.has((y + 1) * N + x)) out[(y + 1) * N + x] = R_SUCC[0];
      }
      for (const [x, y, c] of pts) out[y * N + x] = c;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bookshelf_mini_hi;
},
function(){
const furn_kitchen_table_hi = (() => {
  // 丸いカフェテーブル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const topMask = new Uint8Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.25) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_WHITE = ramp(["#5a6378", "#808aa1", "#a9b4c9", "#ccd4e3", "#e6ebf5", "#f6f8fc", "#ffffff"]);
  const R_RED = ramp(["#63101d", "#961c2a", "#c93036", "#eb5852", "#ff8c7a"]);
  const R_CREAM = ramp(["#a89e9a", "#d9cbc4", "#f5eae4", "#fffaf5"]);
  const R_OUT = hex("#262233");
  const R_OUT_R = hex("#45101a");

  // Ornate central sculpted white café pedestal foot & column
  for (let y = 84; y <= 144; y++) {
    let hw;
    if (y < 92) hw = 18 - (y - 84) * 1.1;
    else if (y < 126) hw = 8.5 + Math.sin((y - 92) * 0.28) * 1.8;
    else if (y < 134) hw = 8.5 + ((y - 126) / 8) * 18;
    else hw = 28 + Math.sin(((y - 134) / 10) * Math.PI) * 5;
    for (let x = Math.round(82 - hw - 1); x <= Math.round(82 + hw + 1); x++) {
      const dx = x - 82;
      if (Math.abs(dx) > hw + 1) continue;
      if (Math.abs(dx) >= hw || y === 144) {
        base[y * N + x] = R_OUT;
      } else {
        const u = dx / hw;
        let v = 0.56 + 0.36 * Math.cos((u + 0.36) * 1.6);
        if (y < 94) v -= (94 - y) * 0.04;
        if (y === 134 || y === 135) v += 0.16;
        if (y > 140) v -= 0.2;
        base[y * N + x] = pick(R_WHITE, clamp(v, 0.08, 0.98), x, y, 0.26);
      }
    }
  }

  // Thick round white marble/enameled tabletop bevel underside rim
  const cx = 82, cyTop = 58, rxTop = 64, ryTop = 29;
  for (let y = cyTop - ryTop - 2; y <= cyTop + ryTop + 9; y++) {
    for (let x = cx - rxTop - 2; x <= cx + rxTop + 2; x++) {
      const dEdge = Math.hypot((x - cx) / rxTop, (y - (cyTop + 7)) / ryTop);
      const dTop = Math.hypot((x - cx) / rxTop, (y - cyTop) / ryTop);
      if (dTop <= 1.0) {
        const i = y * N + x;
        topMask[i] = 1;
        // Subtle delicate marble vein texture
        const vein = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(x * 0.08 + y * 0.12 + noise(x * 0.11, y * 0.11) * 3.5))), 14);
        let v = 0.88 - ((x - cx) / rxTop) * 0.1 - ((y - cyTop) / ryTop) * 0.08 - vein * 0.22;
        if (dTop > 0.95) v -= 0.18;
        base[i] = pick(R_WHITE, clamp(v, 0.45, 1.0), x, y, 0.25);
      } else if (dEdge <= 1.0 && y > cyTop) {
        const u = (x - cx) / rxTop;
        base[y * N + x] = pick(R_WHITE, clamp(0.45 - u * 0.22 - (y - cyTop - ryTop) * 0.04, 0.15, 0.72), x, y, 0.25);
      }
    }
  }

  // Crisp selective outline on static table base
  const outB = new Uint32Array(base);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - N] || base[i + N])) outB[i] = R_OUT;
    }
  }
  base.set(outB);

  // Tabletop gloss reflection sheen zone
  const sheenZone = [];
  for (let i = 0; i < N * N; i++) if (topMask[i]) sheenZone.push(i);

  // Draped red-and-cream gingham checkered cloth runner flowing over tabletop & front rim
  function ginghamCol(u, v, shade) {
    const cu = Math.floor(u / 7.5) & 1;
    const cv = Math.floor(v / 7.5) & 1;
    if (cu && cv) return pick(R_RED, clamp(shade * 0.74, 0.05, 0.9), u | 0, v | 0, 0.2);
    if (cu || cv) return pick(R_RED, clamp(shade * 0.95 + 0.18, 0.25, 0.98), u | 0, v | 0, 0.2);
    return pick(R_CREAM, clamp(shade + 0.1, 0.2, 1.0), u | 0, v | 0, 0.2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Subtle soft glossy light band gliding across white marble tabletop
    const band = 12 + (f / 48) * 195 - 24;
    for (let k = 0; k < sheenZone.length; k++) {
      const i = sheenZone[k];
      const x = i % N, y = (i / N) | 0;
      const dist = Math.abs((x * 0.7 + y * 0.55) - band);
      if (dist < 10) out[i] = mix(out[i], hex("#ffffff"), (1 - dist / 10) * 0.45);
    }

    // Draped gingham runner on tabletop top face (flat plane: y=29..86)
    for (let y = 29; y <= 86; y++) {
      for (let x = 56; x <= 108; x++) {
        if (!topMask[y * N + x]) continue;
        // Perspective slight narrowing toward back of round table
        const halfW = 24 + (y - 29) * 0.04;
        if (Math.abs(x - 82) > halfW) continue;
        const isEdge = Math.abs(x - 82) >= halfW - 1.1;
        out[y * N + x] = isEdge ? R_OUT_R : ginghamCol(x - 56, y - 29, 0.82 - (x - 82) * 0.005);
      }
    }

    // Overhanging pleated front flap gently waving in a soft café breeze (gap-free dense scanline!)
    const flapTop = 85;
    const flapH = 29;
    const flapMap = [];
    for (let dy = 0; dy <= flapH; dy++) {
      const u = dy / flapH;
      const breeze = Math.sin(t - u * 1.4) * 3.0 * u * u;
      const halfW = Math.round(26 + u * 1.6);
      for (let sx = -halfW; sx <= halfW; sx++) {
        const fold = Math.sin(sx * 0.25 + u * 1.2 + Math.sin(t) * 0.6) * u;
        const px = Math.round(82 + sx + breeze);
        const py = flapTop + dy;
        const edgeHem = Math.abs(sx) >= halfW - 1 || dy === flapH;
        const shade = clamp(0.64 - u * 0.14 + fold * 0.18 - (dy < 3 ? 0.2 : 0), 0.12, 0.96);
        const col = edgeHem ? R_OUT_R : ginghamCol(sx + 26, dy + 57, shade);
        flapMap.push(px, py, col);
      }
    }
    // Soft shadow cast directly beneath hanging cloth hem
    for (let sx = -27; sx <= 27; sx++) {
      const breeze = Math.sin(t - 1.4) * 3.0;
      const px = Math.round(82 + sx + breeze);
      for (let k = 1; k <= 3; k++) {
        const ti = (flapTop + flapH + k) * N + px;
        if (base[ti] && base[ti] !== R_OUT) out[ti] = mix(out[ti], R_OUT, 0.34 - k * 0.08);
      }
    }
    for (let k = 0; k < flapMap.length; k += 3) {
      const px = flapMap[k], py = flapMap[k + 1];
      if (px > 4 && px < N - 5 && py > 4 && py < N - 5) out[py * N + px] = flapMap[k + 2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_kitchen_table_hi;
},
function(){
const furn_loft_bed_hi = (() => {
  // ロフトベッド　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.25) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_OAK = ramp(["#331a14", "#5c321c", "#864c26", "#b26d34", "#d6904a", "#f0b46b", "#fad496"]);
  const R_BLUE = ramp(["#15305e", "#204d94", "#3270c9", "#5298e8", "#84c2fa", "#bee2ff"]);
  const R_PILLOW = ramp(["#9ba3b5", "#cfd6e3", "#edf1f7", "#ffffff"]);
  const R_RED = ramp(["#6e1d26", "#ab2d36", "#db4d4b", "#f78374"]);
  const R_OUT = hex("#261515");

  function woodBox(x0, y0, x1, y1, horiz, bias = 0) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === y0 || y === y1;
        if (edge) { base[y * N + x] = R_OUT; continue; }
        const g = horiz ? (noise(x * 0.14, y * 0.65) - 0.5) * 0.22 : (noise(x * 0.65, y * 0.14) - 0.5) * 0.22;
        let v = 0.6 + bias + g;
        if (horiz) v += y === y0 + 1 ? 0.22 : y === y1 - 1 ? -0.18 : 0;
        else v += x === x0 + 1 ? 0.18 : x === x1 - 1 ? -0.16 : 0;
        base[y * N + x] = pick(R_OAK, clamp(v, 0, 1), x, y, 0.24);
      }
    }
  }

  // Under-loft cozy study desk nook: back rail, wide wooden tabletop, mini stool, notebook & cup
  woodBox(26, 98, 126, 105, true, -0.14);   // Subtle recessed desk backboard rail
  woodBox(26, 106, 114, 114, true, 0.08);   // Desk tabletop slab
  // Desk side leg panel
  woodBox(26, 106, 33, 142, false, -0.04);
  woodBox(107, 106, 114, 142, false, -0.08);
  // Little wooden desk stool centered beneath tabletop
  woodBox(54, 125, 86, 131, true, 0.12);
  woodBox(58, 131, 64, 144, false, -0.04);
  woodBox(76, 131, 82, 144, false, -0.1);
  // Stacked red & cream notebook + warm yellow pencil cup on desk
  for (let y = 98; y <= 106; y++) {
    for (let x = 38; x <= 61; x++) {
      const edge = x === 38 || x === 61 || y === 98 || y === 106;
      if (edge) base[y * N + x] = R_OUT;
      else base[y * N + x] = y < 102 ? pick(R_RED, clamp(0.65 - (y - 98) * 0.1, 0, 1), x, y, 0.2) : pick(R_PILLOW, 0.85 - (y - 102) * 0.12, x, y, 0.2);
    }
  }
  for (let y = 93; y <= 106; y++) {
    for (let x = 72; x <= 82; x++) {
      const edge = x === 72 || x === 82 || y === 93 || y === 106;
      base[y * N + x] = edge ? R_OUT : pick(ramp(["#6e4312", "#c47d1c", "#f5be44", "#fff09c"]), clamp(0.6 - (x - 77) * 0.08, 0.1, 0.96), x, y, 0.2);
    }
  }
  // Tiny pencils sticking out of cup
  for (const [px, col] of [[75, hex("#3c92e6")], [78, hex("#eb4d52")]]) {
    for (let y = 87; y < 93; y++) base[y * N + px] = col;
  }

  // Loft bed main vertical corner posts (x=20..28, x=136..144, y=18..146)
  woodBox(20, 18, 28, 146, false, 0.08);
  woodBox(136, 18, 144, 146, false, -0.06);
  // Decorative rounded post finial caps
  for (const px of [24, 140]) {
    for (let x = px - 5; x <= px + 5; x++) {
      base[17 * N + x] = R_OAK[4];
      base[16 * N + x] = Math.abs(x - px) < 4 ? R_OAK[6] : R_OUT;
      base[15 * N + x] = Math.abs(x - px) < 3 ? R_OUT : 0;
    }
  }

  // Back slatted rail peek & horizontal main mattress platform beam
  woodBox(28, 30, 136, 36, true, -0.1);
  woodBox(20, 68, 144, 78, true, 0.1);

  // Protective vertical safety rail spindles on upper front (leaving ladder opening on right)
  for (let x = 38; x <= 102; x += 12) {
    woodBox(x, 38, x + 5, 68, false, -0.05);
  }
  // Front upper top safety bar
  woodBox(20, 36, 108, 43, true, 0.14);

  // Slatted wooden side ladder climbing up right end (x=112..136)
  woodBox(112, 36, 118, 146, false, 0.08);
  woodBox(131, 36, 137, 146, false, -0.04);
  for (const ry of [54, 74, 94, 114, 132]) {
    woodBox(116, ry, 133, ry + 6, true, 0.12);
  }

  // Plump ivory pillow tucked at left head of upper bunk
  const pillowPts = [];
  for (let y = 40; y <= 59; y++) {
    for (let x = 28; x <= 56; x++) {
      const u = (x - 42) / 13.5, v = (y - 49) / 9;
      if (u * u * 0.9 + v * v <= 1) {
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.8 - v * v * 0.9));
        pillowPts.push([x, y, pick(R_PILLOW, clamp(0.32 + 0.68 * z - u * 0.12 - v * 0.2, 0.1, 1), x, y, 0.25)]);
      }
    }
  }
  const pset = new Set(pillowPts.map(p => p[1] * N + p[0]));
  for (const [x, y] of pillowPts) {
    if (!pset.has(y * N + x - 1)) base[y * N + x - 1] = R_OUT;
    if (!pset.has(y * N + x + 1)) base[y * N + x + 1] = R_OUT;
    if (!pset.has((y - 1) * N + x)) base[(y - 1) * N + x] = R_OUT;
  }
  for (const [x, y, c] of pillowPts) base[y * N + x] = c;

  // Bolt dowel accents on corner joints
  for (const [bx, by] of [[24, 40], [24, 73], [24, 110], [140, 73], [115, 73]]) {
    base[by * N + bx] = R_OAK[0];
  }

  // Pre-build breathing quilt layer frames (0..4 swell amount)
  function makeQuilt(lift) {
    const buf = new Uint32Array(N * N);
    for (let x = 49; x <= 135; x++) {
      const u = (x - 49) / 86;
      const arch = Math.sin(u * Math.PI) * (3.2 + lift);
      const yTop = Math.round(47 - arch);
      for (let y = yTop; y <= 68; y++) {
        // Folded cream sheet cuff at left edge of duvet
        if (x < 57) {
          buf[y * N + x] = x === 49 || y === yTop ? R_OUT : pick(R_PILLOW, clamp(0.88 - (y - yTop) * 0.025, 0.35, 1), x, y, 0.2);
          continue;
        }
        const edge = x === 135 || y === yTop;
        if (edge) { buf[y * N + x] = R_OUT; continue; }
        const quiltSeam = ((x - 57) % 14 === 0) ? -0.18 : 0;
        const v = (y - yTop) / Math.max(1, 68 - yTop);
        const lum = clamp(0.76 - v * 0.48 - (u - 0.35) * 0.14 + quiltSeam + Math.sin((x - 57) * 0.45) * 0.08, 0.08, 0.98);
        buf[y * N + x] = pick(R_BLUE, lum, x, y, 0.26);
      }
    }
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  const quilts = [];
  for (let i = 0; i < 12; i++) quilts.push(makeQuilt((i / 11) * 3.4));

  // Foreground safety rail overlay so quilt sits realistically INSIDE the wooden slats
  const railOver = new Uint32Array(N * N);
  for (let y = 36; y <= 68; y++) {
    for (let x = 20; x <= 144; x++) {
      const inTopBar = x <= 108 && y >= 36 && y <= 43;
      const inSpindle = x >= 38 && x <= 107 && ((x - 38) % 12 <= 5) && y >= 38 && y <= 68;
      const inLadderL = x >= 112 && x <= 118 && y >= 36;
      const inLadderR = x >= 131 && x <= 137 && y >= 36;
      const inRung = x >= 116 && x <= 133 && y >= 54 && y <= 60;
      if (inTopBar || inSpindle || inLadderL || inLadderR || inRung) {
        if (base[y * N + x]) railOver[y * N + x] = base[y * N + x];
      }
    }
  }
  const railIdx = [], railCol = [];
  for (let i = 0; i < N * N; i++) if (railOver[i]) { railIdx.push(i); railCol.push(railOver[i]); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Gentle peaceful breathing rise on the plump blue quilt
    const qIdx = clamp(Math.round((0.5 + 0.5 * Math.sin(t)) * 11), 0, 11);
    const q = quilts[qIdx];
    for (let i = 0; i < q.idx.length; i++) out[q.idx[i]] = q.col[i];

    // Overlay front wooden guardrail spindles & ladder so quilt tucks cleanly behind
    for (let i = 0; i < railIdx.length; i++) out[railIdx[i]] = railCol[i];

    // Tiny soft sleepy sparkle floating above upper bunk pillow
    const sp = (f + 4) % 48;
    if (sp < 12) {
      const len = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][sp];
      const sx = 44, sy = 25;
      if (len > 0) {
        out[sy * N + sx] = hex("#ffffff");
        for (let k = 1; k <= len; k++) {
          out[sy * N + sx - k] = hex("#bee8ff");
          out[sy * N + sx + k] = hex("#bee8ff");
          out[(sy - k) * N + sx] = hex("#bee8ff");
          out[(sy + k) * N + sx] = hex("#bee8ff");
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_loft_bed_hi;
},
function(){
const furn_dressing_mirror_hi = (() => {
  // 姿見鏡　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const glassMask = new Uint8Array(N * N);
  const glassIdx = [];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.25) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_OAK = ramp(["#331a14", "#5c321c", "#864c26", "#b26d34", "#d6904a", "#f0b46b", "#fad496"]);
  const R_GLASS = ramp(["#5b7c9c", "#7ba1bf", "#9ec4dd", "#c2dfef", "#e0f2fa", "#f2fbff", "#ffffff"]);
  const R_BRASS = ramp(["#5e3c10", "#a6701c", "#e0a938", "#ffe078", "#fff7be"]);
  const R_OUT = hex("#261515");

  // Ornate wooden trestle stand base & side pivot posts
  function woodBox(x0, y0, x1, y1, horiz, bias = 0) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === y0 || y === y1;
        if (edge) { base[y * N + x] = R_OUT; continue; }
        const g = horiz ? (noise(x * 0.14, y * 0.65) - 0.5) * 0.22 : (noise(x * 0.65, y * 0.14) - 0.5) * 0.22;
        let v = 0.6 + bias + g;
        if (horiz) v += y === y0 + 1 ? 0.2 : y === y1 - 1 ? -0.18 : 0;
        else v += x === x0 + 1 ? 0.18 : x === x1 - 1 ? -0.16 : 0;
        base[y * N + x] = pick(R_OAK, clamp(v, 0, 1), x, y, 0.22);
      }
    }
  }

  // Lower stepped trestle feet & cross-stretcher beam
  woodBox(38, 134, 126, 141, true, 0.04);    // Horizontal stretcher bar
  woodBox(34, 138, 60, 146, true, -0.04);    // Left arched foot plinth
  woodBox(104, 138, 130, 146, true, -0.08);  // Right arched foot plinth
  woodBox(31, 142, 63, 148, true, -0.12);    // Left broad foot pad
  woodBox(101, 142, 133, 148, true, -0.14);  // Right broad foot pad
  // Upright side pivot standards holding the arched frame
  woodBox(40, 74, 48, 140, false, 0.08);
  woodBox(116, 74, 124, 140, false, -0.06);
  // Turned finial caps on top of side posts
  for (const px of [44, 120]) {
    for (let dy = -4; dy <= 0; dy++) {
      const hw = dy === -4 ? 2 : dy === -3 ? 4 : 5;
      for (let dx = -hw; dx <= hw; dx++) {
        base[(74 + dy) * N + px + dx] = Math.abs(dx) === hw || dy === -4 ? R_OUT : pick(R_OAK, clamp(0.75 - dx * 0.08, 0.1, 0.96), px + dx, 74 + dy, 0.2);
      }
    }
  }

  // Brushed brass thumbscrew pivot knobs on sides
  for (const px of [37, 127]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.1) {
          const x = px + dx, y = 86 + dy;
          base[y * N + x] = d > 3.1 ? R_OUT : pick(R_BRASS, clamp(0.62 - dx * 0.14 - dy * 0.14, 0.1, 0.98), x, y, 0.2);
        }
      }
    }
  }

  // Tall arched molded honey-oak mirror frame + crisp inner glass pane
  const cx = 82, archY = 47;
  const rxOut = 32, rxIn = 23;
  const botOut = 132, botIn = 123;
  for (let y = 14; y <= botOut; y++) {
    for (let x = cx - rxOut - 1; x <= cx + rxOut + 1; x++) {
      const dx = x - cx;
      const inArch = y < archY;
      const dOut = inArch ? Math.hypot(dx / rxOut, (y - archY) / (archY - 15)) : Math.abs(dx) / rxOut;
      const dIn = inArch ? Math.hypot(dx / rxIn, (y - archY) / (archY - 24)) : Math.abs(dx) / rxIn;
      const insideFrame = dOut <= 1.0 && y <= botOut;
      const insideGlass = dIn <= 1.0 && y <= botIn;
      if (!insideFrame) continue;
      const i = y * N + x;
      if (insideGlass) {
        glassMask[i] = 1;
        glassIdx.push(i);
        // Cool sky-to-ice-blue gradient mirror pane with faint subtle interior reflection band
        const v = clamp((y - 24) / 100, 0, 1);
        const softRefl = Math.abs((x - 74) * 0.65 + (y - 52) * 0.45) < 12 ? 0.14 : 0;
        let lum = 0.72 - v * 0.48 - ((x - cx) / rxIn) * 0.12 + softRefl;
        // Crisp inner bevel rim shadow along top-left & inner bright edge bottom-right
        if (dIn > 0.9 || y === 24) lum -= 0.26;
        else if (y === botIn || (dIn > 0.92 && dx > 0)) lum += 0.2;
        base[i] = pick(R_GLASS, clamp(lum, 0.04, 0.96), x, y, 0.3);
      } else {
        // Molded beveled oak wooden arch frame
        const rim = dOut > 0.94 || y === botOut || dIn > 1.0 && dIn < 1.06;
        if (rim) { base[i] = R_OUT; continue; }
        const mid = inArch ? (dOut + 1 / Math.max(0.1, dIn)) * 0.5 : Math.abs(dx);
        const ridge = inArch ? Math.cos((dOut - 0.85) * 14) * 0.16 : Math.cos((Math.abs(dx) - 27.5) * 0.7) * 0.16;
        const g = (noise(x * 0.5, y * 0.18) - 0.5) * 0.2;
        const lum = clamp(0.62 - (dx / rxOut) * 0.24 - (y - 72) * 0.002 + ridge + g, 0.08, 0.96);
        base[i] = pick(R_OAK, lum, x, y, 0.22);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Sweeping crisp slanted white/cyan specular light band across glass pane
    const band = 14 + (f / 48) * 175;
    for (let k = 0; k < glassIdx.length; k++) {
      const i = glassIdx[k];
      const x = i % N, y = (i / N) | 0;
      const dist = (x * 0.72 + y * 0.65) - band;
      if (Math.abs(dist) < 9.5) {
        const s = 1 - Math.abs(dist) / 9.5;
        out[i] = s > 0.65 ? hex("#ffffff") : mix(out[i], hex("#e6fbff"), s * 0.75);
      } else if (dist > 14 && dist < 19) {
        out[i] = mix(out[i], hex("#d8f6ff"), 0.55);
      }
    }

    // Crisp diamond sparkle glint catching upper bevel of mirror glass
    const sp = (f + 10) % 48;
    if (sp < 10) {
      const len = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][sp];
      const sx = 68, sy = 42;
      if (len > 0) {
        out[sy * N + sx] = hex("#ffffff");
        for (let d = 1; d <= len; d++) {
          if (glassMask[sy * N + sx - d]) out[sy * N + sx - d] = hex("#dff8ff");
          if (glassMask[sy * N + sx + d]) out[sy * N + sx + d] = hex("#dff8ff");
          if (glassMask[(sy - d) * N + sx]) out[(sy - d) * N + sx] = hex("#dff8ff");
          if (glassMask[(sy + d) * N + sx]) out[(sy + d) * N + sx] = hex("#dff8ff");
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_dressing_mirror_hi;
},
function(){
const furn_shoe_rack_hi = (() => {
  // 木製下駄箱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const woodSheen = [];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.25) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_OAK = ramp(["#331a14", "#5c321c", "#864c26", "#b26d34", "#d6904a", "#f0b46b", "#fad496"]);
  const R_RED = ramp(["#5c121e", "#8e1f2c", "#c4353c", "#eb5854", "#ff8d7a"]);
  const R_BLUE = ramp(["#142a5c", "#20478f", "#326ac4", "#5695e6", "#8ec2fa"]);
  const R_SOLE = ramp(["#8e94a3", "#c4c9d6", "#e6e9f2", "#ffffff"]);
  const R_OUT = hex("#261515");

  function woodBox(x0, y0, x1, y1, horiz, bias = 0, saveSheen = false) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === y0 || y === y1;
        if (edge) { base[y * N + x] = R_OUT; continue; }
        const g = horiz ? (noise(x * 0.14, y * 0.65) - 0.5) * 0.24 : (noise(x * 0.65, y * 0.14) - 0.5) * 0.24;
        let v = 0.6 + bias + g;
        if (horiz) v += y === y0 + 1 ? 0.22 : y === y1 - 1 ? -0.18 : 0;
        else v += x === x0 + 1 ? 0.18 : x === x1 - 1 ? -0.16 : 0;
        const i = y * N + x;
        base[i] = pick(R_OAK, clamp(v, 0, 1), x, y, 0.24);
        if (saveSheen) woodSheen.push(i);
      }
    }
  }

  // Two-tier natural oak entryway shoe rack: x=18..146 (128px wide = 78% occ)
  // Back recessed slatted rail strips (kept low behind the shoes)
  woodBox(26, 72, 138, 76, true, -0.22);
  woodBox(26, 111, 138, 115, true, -0.22);
  // Subtle lower tucked flat slip-ons on lower shelf
  for (let y = 109; y <= 116; y++) {
    for (let x = 42; x <= 68; x++) {
      const edge = x === 42 || x === 68 || y === 109 || y === 116;
      base[y * N + x] = edge ? R_OUT : y > 113 ? R_SOLE[2] : pick(R_BLUE, clamp(0.45 - (y - 109) * 0.08, 0.1, 0.8), x, y, 0.2);
    }
    for (let x = 94; x <= 120; x++) {
      const edge = x === 94 || x === 120 || y === 109 || y === 116;
      base[y * N + x] = edge ? R_OUT : y > 113 ? R_SOLE[2] : pick(R_RED, clamp(0.45 - (y - 109) * 0.08, 0.1, 0.8), x, y, 0.2);
    }
  }
  // Sturdy horizontal top shelf slab (y=75..85) and lower shelf slab (y=115..125)
  woodBox(18, 75, 146, 85, true, 0.1, true);
  woodBox(18, 115, 146, 125, true, 0.02, true);
  // Thick left & right upright oak side frame legs with brass screw dots (no bar slicing through shoes!)
  woodBox(18, 62, 28, 140, false, 0.08, true);
  woodBox(136, 62, 146, 140, false, -0.06, true);
  for (const [bx, by] of [[23, 80], [23, 120], [141, 80], [141, 120]]) {
    base[by * N + bx] = hex("#ffd670");
  }

  // Right shoe on top shelf: comfy rounded quilted blue house slipper facing LEFT
  const slW = 42, slH = 22;
  const slBuf = new Uint32Array(slW * slH);
  for (let y = 3; y <= 19; y++) {
    for (let x = 3; x <= 38; x++) {
      const toe = x < 24 && Math.hypot((x - 16) / 13, (y - 15) / 8.5) <= 1;
      const body = x >= 15 && x <= 37 && y >= 7 && y <= 15;
      const sole = x >= 4 && x <= 37 && y >= 15 && y <= 19;
      if (!(toe || body || sole)) continue;
      if (sole) {
        slBuf[y * slW + x] = pick(R_SOLE, clamp(0.84 - (y - 15) * 0.14, 0.12, 0.98), x, y, 0.18);
      } else if (x >= 20 && x <= 35 && y >= 7 && y <= 11 && Math.hypot((x - 27) / 8.5, (y - 9) / 3.8) <= 1) {
        // Dark navy cozy padded opening inside slipper collar
        slBuf[y * slW + x] = y <= 8 ? R_SOLE[2] : R_BLUE[0];
      } else {
        const stitch = ((x + y) % 5 === 0) ? -0.14 : 0;
        const rim = (y < 9 && x >= 19 && x <= 36) ? 0.2 : 0;
        slBuf[y * slW + x] = pick(R_BLUE, clamp(0.76 - (y - 7) * 0.045 - (x - 18) * 0.012 + stitch + rim, 0.1, 0.98), x, y, 0.22);
      }
    }
  }
  const slOut = new Uint32Array(slBuf);
  for (let y = 1; y < slH - 1; y++) {
    for (let x = 1; x < slW - 1; x++) {
      const i = y * slW + x;
      if (!slBuf[i] && (slBuf[i - 1] || slBuf[i + 1] || slBuf[i - slW] || slBuf[i + slW])) slOut[i] = R_OUT;
    }
  }
  for (let y = 0; y < slH; y++) {
    for (let x = 0; x < slW; x++) {
      if (slOut[y * slW + x]) base[(55 + y) * N + (89 + x)] = slOut[y * slW + x];
    }
  }

  // Pre-build hero sporty red canvas sneaker stamp (bouncy animation!)
  const snW = 46, snH = 30;
  const snBuf = new Uint32Array(snW * snH);
  for (let y = 4; y <= 26; y++) {
    for (let x = 3; x <= 42; x++) {
      // Iconic side profile sneaker pointing RIGHT (heel on left, rubber toe cap on right)
      const isCollar = x >= 6 && x <= 18 && y >= 5 && y <= 14;
      const isVamp = x > 14 && x <= 38 && y >= Math.round(9 + (x - 14) * 0.34) && y <= 21;
      const isToe = x > 32 && x <= 42 && y >= 15 && y <= 21 && Math.hypot((x - 35) / 7, (y - 21) / 6.5) <= 1;
      const isSole = x >= 5 && x <= 42 && y >= 21 && y <= 26;
      if (!(isCollar || isVamp || isToe || isSole)) continue;
      if (isSole) {
        const stripe = y === 23 ? 0.15 : 0;
        snBuf[y * snW + x] = pick(R_SOLE, clamp(0.86 - (y - 21) * 0.12 - stripe, 0.1, 1), x, y, 0.18);
      } else if (isToe) {
        snBuf[y * snW + x] = pick(R_SOLE, clamp(0.95 - (y - 15) * 0.08 - (x - 32) * 0.02, 0.2, 1), x, y, 0.2);
      } else if (isCollar && x >= 8 && x <= 16 && y <= 8) {
        snBuf[y * snW + x] = R_RED[0];
      } else {
        const canvasWeave = ((x + y) % 2 === 0 ? 0.03 : -0.025);
        const stitch = (y === 19 && x % 3 === 0) ? 0.2 : 0;
        const lace = x >= 19 && x <= 29 && Math.abs((y - 11) - (x - 19) * 0.35) < 1.3 && ((x - 19) % 3 === 0);
        snBuf[y * snW + x] = lace ? hex("#fffaf4") : pick(R_RED, clamp(0.68 - (y - 8) * 0.03 + canvasWeave + stitch, 0.08, 0.96), x, y, 0.22);
      }
    }
  }
  const snOut = new Uint32Array(snBuf);
  for (let y = 1; y < snH - 1; y++) {
    for (let x = 1; x < snW - 1; x++) {
      const i = y * snW + x;
      if (!snBuf[i] && (snBuf[i - 1] || snBuf[i + 1] || snBuf[i - snW] || snBuf[i + snW])) snOut[i] = R_OUT;
    }
  }
  const snIdx = [], snCol = [];
  for (let i = 0; i < snW * snH; i++) if (snOut[i]) { snIdx.push(i); snCol.push(snOut[i]); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Subtle warm sunlit sheen gliding across natural oak wood shelves
    const band = 14 + (f / 48) * 190 - 24;
    for (let k = 0; k < woodSheen.length; k++) {
      const i = woodSheen[k];
      const x = i % N, y = (i / N) | 0;
      const d = Math.abs((x * 0.72 + y * 0.5) - band);
      if (d < 11) out[i] = mix(out[i], hex("#ffecba"), (1 - d / 11) * 0.26);
    }

    // Playful gentle bounce on red canvas sneaker
    const hopWave = Math.max(0, Math.sin(t * 2));
    const lift = Math.round(hopWave * hopWave * 4.2);
    // Soft shrinking contact shadow beneath sneaker on shelf top
    const shHalf = Math.round(16 - lift * 0.8);
    for (let dx = -shHalf; dx <= shHalf; dx++) {
      out[75 * N + (56 + dx)] = mix(out[75 * N + (56 + dx)], R_OUT, 0.42 - lift * 0.04);
    }
    const sx0 = 33, sy0 = 49 - lift;
    for (let i = 0; i < snIdx.length; i++) {
      const k = snIdx[i];
      const x = sx0 + (k % snW), y = sy0 + ((k / snW) | 0);
      if (x > 4 && y > 4 && x < N - 5 && y < N - 5) out[y * N + x] = snCol[i];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_shoe_rack_hi;
},
function(){
const furn_chest_drawers_hi = (() => {
  // 木製チェスト　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const woodSheen = [];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.25) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_OAK = ramp(["#331a14", "#5c321c", "#864c26", "#b26d34", "#d6904a", "#f0b46b", "#fad496"]);
  const R_KNOB = ramp(["#2c1512", "#63321b", "#9e5929", "#d48b48", "#f7c782"]);
  const R_VASE = ramp(["#2c5a63", "#49878f", "#73b5b5", "#a9dbda", "#dbf5f3", "#ffffff"]);
  const R_STEM = ramp(["#193d20", "#2d632a", "#488f38", "#74bd4e"]);
  const R_PINK = ramp(["#7d2244", "#b83c66", "#e6668c", "#ff9cb5", "#ffd1dc"]);
  const R_GOLD = hex("#ffdc5c");
  const R_OUT = hex("#261515");

  // Main carcass & molded overhanging top slab (chest body x=26..138, y=58..146)
  for (let y = 62; y <= 141; y++) {
    for (let x = 28; x <= 136; x++) {
      const edge = x === 28 || x === 136 || y === 141;
      const g = (noise(x * 0.14, y * 0.55) - 0.5) * 0.2;
      base[y * N + x] = edge ? R_OUT : pick(R_OAK, clamp(0.45 - (x - 82) * 0.002 + g, 0.08, 0.92), x, y, 0.22);
    }
  }
  // Overhanging beveled tabletop slab (y=54..63, x=23..141)
  for (let y = 54; y <= 63; y++) {
    for (let x = 23; x <= 141; x++) {
      const edge = x === 23 || x === 141 || y === 54 || y === 63;
      const i = y * N + x;
      if (edge) { base[i] = R_OUT; continue; }
      const g = (noise(x * 0.14, y * 0.7) - 0.5) * 0.2;
      const v = y === 55 ? 0.9 : y === 62 ? 0.2 : 0.72 - (y - 54) * 0.04 + g;
      base[i] = pick(R_OAK, clamp(v, 0.08, 0.98), x, y, 0.22);
      woodSheen.push(i);
    }
  }
  // Short sturdy plinth legs beneath carcass
  for (const [lx, rx] of [[31, 44], [120, 133]]) {
    for (let y = 141; y <= 148; y++) {
      for (let x = lx; x <= rx; x++) {
        const edge = x === lx || x === rx || y === 148;
        base[y * N + x] = edge ? R_OUT : pick(R_OAK, clamp(0.48 - (x - (lx + rx) * 0.5) * 0.04 - (y - 141) * 0.04, 0.08, 0.9), x, y, 0.22);
      }
    }
  }

  // Four crisp recessed horizontal drawers with swirling grain & twin round wooden knobs
  for (let d = 0; d < 4; d++) {
    const y0 = 66 + d * 18;
    const y1 = y0 + 15;
    for (let y = y0; y <= y1; y++) {
      for (let x = 35; x <= 129; x++) {
        const edge = x === 35 || x === 129 || y === y0 || y === y1;
        const i = y * N + x;
        if (edge) { base[i] = R_OUT; continue; }
        const g = (noise(x * 0.1 + d * 3.1, y * 0.55) - 0.5) * 0.28 + Math.sin(x * 0.08 + d) * 0.06;
        let v = 0.62 - (y - y0) * 0.015 - d * 0.02 + g;
        if (y === y0 + 1) v = 0.88;
        if (y === y1 - 1) v = 0.22;
        base[i] = pick(R_OAK, clamp(v, 0.08, 0.96), x, y, 0.22);
        woodSheen.push(i);
      }
    }
    // Twin turned round wooden knobs on each drawer
    const ky = Math.round((y0 + y1) * 0.5);
    for (const kx of [62, 102]) {
      for (let dy = -3; dy <= 5; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dy > 3 && dist < 4.5 && base[(ky + dy) * N + (kx + dx)]) {
            // Soft cast shadow under knob
            base[(ky + dy) * N + (kx + dx)] = mix(base[(ky + dy) * N + (kx + dx)], R_OUT, 0.38);
          } else if (dist <= 3.6) {
            const z = Math.sqrt(Math.max(0, 1 - (dist / 3.6) ** 2));
            base[(ky + dy) * N + (kx + dx)] = dist > 2.9 ? R_OUT : pick(R_KNOB, clamp(0.28 + 0.72 * z - dx * 0.1 - dy * 0.14, 0.1, 0.98), kx + dx, ky + dy, 0.2);
          }
        }
      }
    }
  }

  // Glazed celadon/pale-aqua ceramic bud vase centered atop the chest
  const vCx = 82, vBot = 54;
  for (let y = 34; y <= vBot; y++) {
    let hw;
    if (y < 38) hw = 4.2 + (38 - y) * 0.4;
    else if (y < 43) hw = 3.8 + (y - 38) * 0.9;
    else hw = 8.4 + Math.sin(((y - 43) / 11) * Math.PI) * 2.2;
    for (let x = Math.round(vCx - hw - 1); x <= Math.round(vCx + hw + 1); x++) {
      const dx = x - vCx;
      if (Math.abs(dx) > hw + 1) continue;
      if (Math.abs(dx) >= hw || y === 34 || y === vBot) base[y * N + x] = R_OUT;
      else {
        const u = dx / hw;
        let v = 0.56 + 0.42 * Math.cos((u + 0.4) * 1.55) - (y - 34) * 0.008;
        if (Math.abs(u + 0.35) < 0.16 && y > 41 && y < 51) v = 0.96;
        base[y * N + x] = pick(R_VASE, clamp(v, 0.08, 0.98), x, y, 0.22);
      }
    }
  }

  // Subtle vase contact shadow on tabletop
  for (let dx = -10; dx <= 10; dx++) base[55 * N + vCx + dx] = mix(base[55 * N + vCx + dx], R_OUT, 0.35);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Subtle warm sunlight sheen band sweeping across oak drawers
    const band = 20 + (f / 48) * 195 - 24;
    for (let k = 0; k < woodSheen.length; k++) {
      const i = woodSheen[k];
      const x = i % N, y = (i / N) | 0;
      const d = Math.abs((x * 0.72 + y * 0.55) - band);
      if (d < 10) out[i] = mix(out[i], hex("#ffecba"), (1 - d / 10) * 0.24);
    }

    // Swaying single blooming pink flower & slender green leaves
    const sway = Math.sin(t) * 2.8;
    for (let s = 0; s <= 14; s++) {
      const u = s / 14;
      const sx = Math.round(vCx + sway * u * u);
      const sy = 34 - s;
      out[sy * N + sx] = R_STEM[1];
      out[sy * N + sx + 1] = R_STEM[2];
    }
    // Two curving slender green leaves flanking stem
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 6; s++) {
        const lx = Math.round(vCx + sway * 0.3 + side * (1 + s * 1.1));
        const ly = Math.round(30 - s * 0.45 + Math.sin(s * 0.6) * 1.2);
        out[ly * N + lx] = s > 3 ? R_STEM[3] : R_STEM[2];
        out[(ly + 1) * N + lx] = R_STEM[0];
      }
    }
    // 5-petal pink blossom centered at swaying tip
    const fx = vCx + sway;
    const fy = 20;
    for (let p = 0; p < 5; p++) {
      const ang = p * Math.PI * 2 / 5 - Math.PI * 0.5 + sway * 0.04;
      const px = fx + Math.cos(ang) * 4.5;
      const py = fy + Math.sin(ang) * 4.2;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.6) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (d > 2.8) out[y * N + x] = R_PINK[0];
            else out[y * N + x] = pick(R_PINK, clamp(0.8 - d * 0.14 - dy * 0.08, 0.2, 0.98), x, y, 0.2);
          }
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) out[Math.round(fy + dy) * N + Math.round(fx + dx)] = dy < 0 ? hex("#fff49c") : R_GOLD;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_chest_drawers_hi;
},
function(){
const furn_desk_lamp_green_hi = (() => {
  // 緑のデスクランプ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const bounceIdx = [], bounceCol = [];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.25) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  const R_BRASS = ramp(["#3d240c", "#6e4213", "#a86b1d", "#d89c2e", "#f7cc54", "#ffec94", "#fffce0"]);
  const R_GREEN = ramp(["#082419", "#11402d", "#1d6344", "#2e8a5e", "#4eb57c", "#84d99e", "#ccf7ce"]);
  const R_GLOW = ramp(["#d88c24", "#f5be42", "#ffe078", "#fff3b8", "#fffde0"]);
  const R_OUT = hex("#1b1718");

  // 1) Heavy stepped circular turned brushed-brass base centered at x=66, y=126..146
  for (let y = 124; y <= 145; y++) {
    let hw;
    if (y < 128) hw = 10 + (y - 124) * 1.4;
    else if (y < 134) hw = 16 + (y - 128) * 2.2;
    else if (y < 138) hw = 29;
    else hw = 32 - (y - 138) * 0.4;
    for (let x = Math.round(66 - hw - 1); x <= Math.round(66 + hw + 1); x++) {
      const dx = x - 66;
      if (Math.abs(dx) > hw + 1) continue;
      const i = y * N + x;
      if (Math.abs(dx) >= hw || y === 145 || y === 124) base[i] = R_OUT;
      else {
        const u = dx / hw;
        let v = 0.56 + 0.4 * Math.cos((u + 0.36) * 1.65);
        if (y === 129 || y === 134 || y === 138) v += 0.16;
        if (y === 144 || y === 133) v -= 0.2;
        base[i] = pick(R_BRASS, clamp(v, 0.08, 0.98), x, y, 0.22);
        if (dx > 0) { bounceIdx.push(i); bounceCol.push(base[i]); }
      }
    }
  }

  // 2) Graceful curved articulated brass gooseneck stem sweeping up-left then right over shade
  const armPts = [];
  for (let s = 0; s <= 100; s++) {
    const u = s / 100;
    const p0x = 66, p0y = 124;
    const p1x = 24, p1y = 66;
    const p2x = 58, p2y = 10;
    const p3x = 92, p3y = 32;
    const omt = 1 - u;
    const ax = omt * omt * omt * p0x + 3 * omt * omt * u * p1x + 3 * omt * u * u * p2x + u * u * u * p3x;
    const ay = omt * omt * omt * p0y + 3 * omt * omt * u * p1y + 3 * omt * u * u * p2y + u * u * u * p3y;
    armPts.push([ax, ay]);
  }
  for (let s = 0; s < armPts.length; s++) {
    const [ax, ay] = armPts[s];
    const r = s < 14 ? 4.2 : s > 88 ? 4.4 : 3.2;
    for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
      for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.9) {
          const x = Math.round(ax + dx), y = Math.round(ay + dy);
          if (x < 8 || y < 8 || x >= N - 8 || y >= N - 8) continue;
          const i = y * N + x;
          if (d > r - 0.15) {
            if (!base[i]) base[i] = R_OUT;
          } else {
            const lum = clamp(0.66 - (dx / r) * 0.28 - (dy / r) * 0.28, 0.1, 0.98);
            base[i] = pick(R_BRASS, lum, x, y, 0.2);
          }
        }
      }
    }
  }
  // Knurled brass socket cap collar at crown of shade
  for (let y = 30; y <= 38; y++) {
    for (let x = 84; x <= 102; x++) {
      const edge = x === 84 || x === 102 || y === 30;
      const u = (x - 93) / 9;
      base[y * N + x] = edge ? R_OUT : pick(R_BRASS, clamp(0.62 + 0.32 * Math.cos((u + 0.35) * 1.5), 0.1, 0.98), x, y, 0.2);
    }
  }

  // 3) Classic glossy deep emerald/hunter-green dome shade tilted slightly right-down
  const sCx = 94, sTop = 36, sBot = 76;
  for (let y = sTop; y <= sBot; y++) {
    const u = (y - sTop) / (sBot - sTop); // 0=top crown, 1=flared rim
    const hw = 10 + Math.pow(u, 0.72) * 32;
    for (let x = Math.round(sCx - hw - 1); x <= Math.round(sCx + hw + 1); x++) {
      const dx = x - sCx;
      if (Math.abs(dx) > hw + 1) continue;
      const i = y * N + x;
      if (Math.abs(dx) >= hw || y === sTop) {
        base[i] = R_OUT;
      } else {
        const nx = dx / hw;
        // Enamel glossy green highlight stripe running vertically along left-center curve
        let v = 0.56 + 0.36 * Math.cos((nx + 0.42) * 1.6) - u * 0.14;
        if (Math.abs(nx + 0.38) < 0.13 && u > 0.14 && u < 0.88) v = 0.92;
        if (y === sBot || y === sBot - 1) v = nx < 0.3 ? 0.38 : 0.16;
        base[i] = pick(R_GREEN, clamp(v, 0.04, 0.98), x, y, 0.24);
      }
    }
  }
  // Thin antique brass bead rim encircling bottom flare of green shade
  for (let x = sCx - 42; x <= sCx + 42; x++) {
    const u = (x - sCx) / 42;
    base[sBot * N + x] = Math.abs(u) > 0.96 ? R_OUT : pick(R_BRASS, clamp(0.68 - u * 0.25, 0.15, 0.98), x, sBot, 0.2);
  }
  // Glowing warm elliptical underside mouth + exposed golden bulb peeking slightly
  for (let y = sBot - 3; y <= sBot + 11; y++) {
    for (let x = sCx - 41; x <= sCx + 41; x++) {
      const d = Math.hypot((x - sCx) / 40, (y - sBot) / 9);
      if (d <= 1.0) {
        const i = y * N + x;
        if (d > 0.92) base[i] = R_OUT;
        else {
          const bulb = Math.hypot(x - sCx, y - (sBot + 1)) < 9;
          base[i] = bulb ? R_GLOW[4] : pick(R_GLOW, clamp(0.88 - d * 0.46, 0.2, 1), x, y, 0.24);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    const pulse = 0.84 + 0.16 * Math.sin(t);
    out.set(base);

    // Warm pulsing Bayer-dithered golden-amber light cone pouring down strictly opaque!
    const coneTop = sBot + 8;
    const coneBot = 143;
    for (let y = coneTop; y <= coneBot; y++) {
      const v = (y - coneTop) / (coneBot - coneTop); // 0=top rim, 1=pool base
      const hw = 32 + v * 22 * (0.94 + 0.06 * pulse);
      for (let x = Math.floor(sCx - hw); x <= Math.ceil(sCx + hw); x++) {
        if (x < 10 || x >= N - 10) continue;
        const i = y * N + x;
        if (base[i]) continue; // Stay cleanly behind brass base
        const u = Math.abs(x - sCx) / hw;
        const strength = (1 - u * u) * (1 - v * 0.72) * pulse;
        const thr = bayer[((y & 3) << 2) | (x & 3)] / 16;
        if (strength > thr * 0.92 + 0.08) {
          out[i] = strength > 0.65 ? R_GLOW[3] : strength > 0.42 ? R_GLOW[2] : R_GLOW[1];
        }
      }
    }

    // Subtle warm golden light bounce brightening right curve of brass base
    for (let k = 0; k < bounceIdx.length; k++) {
      out[bounceIdx[k]] = mix(bounceCol[k], R_GLOW[3], 0.26 * pulse);
    }

    // Gently drifting warm golden dust motes sparkling inside the light beam
    for (let k = 0; k < 7; k++) {
      const ph = ((f + k * 7) % 48) / 48;
      const my = Math.round(92 + ph * 46);
      const mx = Math.round(sCx + Math.sin(ph * Math.PI * 2 + k * 1.4) * (14 + k * 2));
      const i = my * N + mx;
      if (mx > 40 && mx < 148 && my > 88 && my < 142 && !base[i]) {
        out[i] = R_GLOW[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_desk_lamp_green_hi;
}
]);
