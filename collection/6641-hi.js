window.pixelBatch("6641-hi",[
function(){
const obsidian_lava_ledge_hi = (() => {
  // 溶岩が脈打つ黒曜石の足場　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const obsTop = R("#141224", "#1f1b36", "#2e284d", "#423a68", "#5b5185", "#7f74ab", "#b2a8d9");
  const obsSide = R("#0b0917", "#141126", "#211c3a", "#332b52", "#4c4170", "#6a5f94");
  const lavaRamp = R("#4d0c19", "#8c161f", "#c93118", "#f06118", "#ff9b24", "#ffd24d", "#fff6a8", "#ffffff");
  const outDark = hex("#070512");
  const outLit = hex("#4e4478");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  function ptInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1), 0, 1);
    return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
  }

  // Dramatic beveled floating obsidian slab top & jagged crystalline underside facets!
  const topPoly = [
    [22, 62], [46, 46], [88, 44], [126, 52], [146, 66],
    [134, 80], [92, 86], [42, 80], [20, 72]
  ];
  // Jagged obsidian cliff underside silhouette facets
  const bodyPoly = [
    [20, 72], [42, 80], [92, 86], [134, 80], [146, 66],
    [140, 88], [126, 108], [116, 104], [108, 128], [94, 114],
    [82, 138], [68, 116], [56, 130], [46, 106], [34, 118], [24, 92]
  ];

  // Jagged organic volcanic magma crack veins branching across top & spilling down cliff face
  const veins = [
    // Irregular branching main fissure across top deck
    [[29, 66], [49, 61], 1.8],
    [[49, 61], [66, 69], 2.5],
    [[66, 69], [91, 56], 2.8],
    [[91, 56], [118, 64], 2.3],
    [[118, 64], [137, 58], 1.6],
    // Organic top side forks
    [[66, 69], [58, 52], 1.5],
    [[91, 56], [106, 48], 1.5],
    [[118, 64], [126, 75], 1.4],
    // Dramatic molten magma cascades zig-zagging down jagged obsidian cliff spikes
    [[49, 61], [46, 84], 2.3],
    [[46, 84], [55, 108], 1.9],
    [[55, 108], [52, 124], 1.2],
    [[66, 69], [74, 88], 2.6],
    [[74, 88], [86, 106], 2.8],
    [[86, 106], [82, 134], 1.9],
    [[91, 56], [100, 82], 2.1],
    [[100, 82], [112, 98], 2.0],
    [[112, 98], [107, 123], 1.3],
    // Subtle diagonal branch spark veins
    [[74, 88], [62, 100], 1.4],
    [[100, 82], [86, 106], 1.6]
  ];

  // Pre-bake base glassy obsidian geometry, crystal facets & vein distance map!
  const rockBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const veinDist = new Float32Array(N * N);
  veinDist.fill(99);
  const veinThick = new Float32Array(N * N);

  for (let y = 38; y < 144; y++) {
    for (let x = 14; x < 152; x++) {
      const idx = y * N + x;
      const onTop = ptInPoly(x, y, topPoly);
      const onBody = ptInPoly(x, y, bodyPoly);
      if (!onTop && !onBody) continue;
      occ[idx] = 1;
      const d = bayer(x, y);

      // Compute closest molten crack distance
      let minD = 99, bestT = 2.0;
      for (let v = 0; v < veins.length; v++) {
        const seg = veins[v];
        const ds = distSeg(x, y, seg[0][0], seg[0][1], seg[1][0], seg[1][1]);
        const wob = (snoise(x * 0.28, y * 0.28) - 0.5) * 1.9;
        const dd = ds + wob;
        if (dd < minD) { minD = dd; bestT = seg[2]; }
      }
      veinDist[idx] = minD;
      veinThick[idx] = bestT;

      if (onTop) {
        // Glassy flat conchoidal obsidian fractures + violet-indigo sky sheen!
        const fracture = Math.sin((x * 0.14 + y * 0.22) + snoise(x * 0.1, y * 0.1) * 4.5);
        const ridge = Math.abs(fracture) < 0.18 ? 0.18 : 0;
        const edgeDist = Math.min(
          distSeg(x, y, 22, 62, 46, 46),
          distSeg(x, y, 46, 46, 88, 44),
          distSeg(x, y, 20, 72, 42, 80),
          distSeg(x, y, 42, 80, 92, 86)
        );
        const bevel = edgeDist < 3.6 ? 0.28 : 0;
        let val = 0.28 + 0.24 * (1 - (x - 20) / 126) + ridge + bevel + (hash2(x, y) - 0.5) * 0.04;
        // Crisp glassy diagonal specular glint on front-left basalt flat
        if (x > 34 && x < 74 && Math.abs((x - 40) + (y - 60) * 1.8) < 5) val += 0.22;
        rockBuf[idx] = sample(obsTop, val, d);
      } else {
        // Angular crystalline faceted cliff underside (alternating lit/deep planes!)
        const facetId = Math.floor((x - 20) / 16) + ((y > 96) ? 3 : 0);
        const planeTone = ((facetId * 37) % 10) / 10;
        const crispEdge = Math.abs(((x - 20) % 16) - 8) < 0.9 || Math.abs(y - 98 - Math.sin(x * 0.15) * 6) < 1.2;
        let val = 0.12 + planeTone * 0.34 + (crispEdge ? 0.22 : 0) - ((y - 72) / 68) * 0.14;
        // Crisp violet glassy highlight along sharp leftmost cliff ridge
        if (x < 40 && y < 104) val += 0.18;
        rockBuf[idx] = sample(obsSide, val, d);
      }
    }
  }

  // Selective crisp obsidian outline
  const baseOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = rockBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = y < 60 ? outLit : outDark;
      }
    }
  }

  // Rising glowing molten embers floating cleanly upward from the lava cracks
  const embers = [
    { x0: 56, y0: 62, phase: 0.0 },
    { x0: 84, y0: 58, phase: 0.28 },
    { x0: 112, y0: 62, phase: 0.56 },
    { x0: 74, y0: 64, phase: 0.78 },
    { x0: 96, y0: 56, phase: 0.14 }
  ];

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    out.set(baseOut);

    // Animate molten magma veins & warm radiant bounce lighting on cracked obsidian rims!
    for (let y = 42; y < 140; y++) {
      const row = y * N;
      for (let x = 18; x < 148; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const dd = veinDist[i];
        const th = veinThick[i];
        if (dd > th + 5.5) continue;
        const d = bayer(x, y);
        const heatWave = 0.16 * Math.sin(y * 0.18 - ph * 2 + x * 0.08);
        if (dd < th) {
          // Blazing molten core (white-yellow center -> bright orange -> crimson crust!)
          const core = 1 - Math.max(0, dd) / th;
          const v = clamp(0.32 + core * 0.70 + (pulse - 0.5) * 0.24 + heatWave, 0, 1);
          out[i] = sample(lavaRamp, v, d);
        } else {
          // Hot ember reflection glow hugging the dark jagged obsidian crack walls
          const glow = 1 - (dd - th) / 5.5;
          if (glow * (0.45 + 0.45 * pulse) > d * 0.85) {
            out[i] = glow > 0.55 ? lavaRamp[2] : lavaRamp[0];
          }
        }
      }
    }

    // Small crisp floating ember sparks drifting slowly up off the magma deck
    for (let i = 0; i < embers.length; i++) {
      const em = embers[i];
      const u = ((t / 48) + em.phase) % 1;
      const ex = Math.round(em.x0 + Math.sin(u * Math.PI * 4 + i * 1.4) * 5);
      const ey = Math.round(em.y0 - u * 34);
      const c = u < 0.35 ? lavaRamp[6] : u < 0.7 ? lavaRamp[4] : lavaRamp[2];
      putPx(ex, ey, c);
      if (u < 0.55) {
        putPx(ex + 1, ey, lavaRamp[3]);
        putPx(ex, ey + 1, lavaRamp[2]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_lava_ledge_hi;
},
function(){
const knit_pom_earmuffs_hi = (() => {
  // ぽんぽん付き白いニット耳当て　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const yarnRamp = R("#6e657d", "#8d829c", "#aba0b8", "#c9bfd4", "#e3dce9", "#f4eff7", "#fbf9fc", "#ffffff");
  const furRamp = R("#8f7c91", "#ad99ad", "#cab9c9", "#e3d6e2", "#f4ecf3", "#fbf7fb", "#ffffff");
  const blushFur = hex("#ffdbe6");
  const suedeRamp = R("#4d2a1c", "#734129", "#9b5d3b", "#c27d51", "#dea171", "#f0c69c");
  const outDark = hex("#322940");
  const outMid = hex("#584d69");
  const outLit = hex("#847896");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  const cx = 82;
  const bandBuf = new Uint32Array(N * N);
  const bandOcc = new Uint8Array(N * N);

  // Pre-bake plush braided cable-knit arched headband & warm tan suede connector cuffs!
  for (let y = 18; y < 86; y++) {
    for (let x = 28; x < 136; x++) {
      const dx = x - cx;
      const dy = y - 68;
      // Arched elliptical knit headband
      const rx = 44, ry = 40;
      const rNorm = Math.hypot(dx / rx, dy / ry);
      if (dy > 4) continue;
      if (rNorm < 0.72 || rNorm > 1.06) continue;
      const idx = y * N + x;
      bandOcc[idx] = 1;
      const d = bayer(x, y);
      const ang = Math.atan2(dy / ry, dx / rx); // -pi left .. 0 right
      const cross = (rNorm - 0.89) / 0.17; // -1 inner .. +1 outer
      // Deep chunky braided cable-knit yarn texture with bold twist creases!
      const braidA = Math.sin(ang * 14.0 + cross * 2.5);
      const braidB = Math.sin(ang * 14.0 - cross * 2.5 + 1.4);
      const twist = Math.max(braidA, braidB * 0.90);
      const stitchCrease = (twist < -0.15) ? -0.26 : (twist > 0.55 ? 0.16 : 0.0);
      const woolFuzz = (snoise(x * 0.5, y * 0.5) - 0.5) * 0.08;
      const dome = Math.cos(cross * 1.15);
      const topLight = 0.22 + 0.54 * Math.max(0, -dy / ry) + dome * 0.14 + stitchCrease + woolFuzz;
      // Crisp ribbed cuff edge trim
      const rib = Math.abs(cross) > 0.78 ? -0.22 : 0;
      bandBuf[idx] = sample(yarnRamp, topLight + rib, d);
    }
  }

  // Warm stitched bronze/tan suede connector clasps anchoring cups to knit band
  for (const dir of [-1, 1]) {
    const lx = cx + dir * 39;
    for (let y = 58; y <= 76; y++) {
      for (let x = lx - 10; x <= lx + 10; x++) {
        const dx = (x - lx) / 9.5;
        const dy = (y - 67) / 7.5;
        if (dx * dx + dy * dy > 1.25 && (Math.abs(dx) > 0.95 || Math.abs(dy) > 0.95)) continue;
        const idx = y * N + x;
        bandOcc[idx] = 1;
        const d = bayer(x, y);
        const stitch = (Math.abs(dy) > 0.62 && ((x & 3) < 2)) ? 0.16 : 0;
        let val = 0.36 + 0.36 * clamp(Math.cos((dx + 0.28) * 1.4), 0, 1) - dy * 0.14 + stitch;
        if (Math.abs(dy) < 0.18) val -= 0.16; // center clasp seam
        bandBuf[idx] = sample(suedeRamp, val, d);
      }
    }
  }

  const bandOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (bandOcc[i]) { bandOut[i] = bandBuf[i]; continue; }
      if (bandOcc[i - 1] || bandOcc[i + 1] || bandOcc[i - N] || bandOcc[i + N]) {
        bandOut[i] = y < 44 ? outLit : outDark;
      }
    }
  }

  function paintFluffBall(pcx, pcy, rad, addPinkTint = false, squashY = 1) {
    const mask = new Uint8Array(N * N);
    const cols = new Uint32Array(N * N);
    const ri = Math.ceil(rad + 4);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const ang = Math.atan2(dy, dx);
        // Fluffy scalloped faux-fur edge tufts!
        const tuft = Math.sin(ang * 9.0 + pcx) * 1.4 + Math.cos(ang * 15.0 - pcy) * 0.8 + (snoise(dx * 0.35 + pcx, dy * 0.35) - 0.5) * 1.8;
        const dist = Math.hypot(dx, dy / squashY);
        if (dist > rad + tuft * 0.72) continue;
        const px = Math.round(pcx + dx), py = Math.round(pcy + dy);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const idx = py * N + px;
        mask[idx] = 1;
        const nx = dx / rad, ny = (dy / squashY) / rad;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
        const d = bayer(px, py);
        const ndotl = -0.40 * nx - 0.56 * ny + 0.72 * nz;
        const furTex = (snoise(px * 0.42, py * 0.42) - 0.5) * 0.14 + (hash2(px, py) - 0.5) * 0.04;
        let val = 0.24 + 0.70 * clamp(ndotl, 0, 1) + furTex;
        // Soft fluffy crown puff specular
        if (Math.hypot(nx + 0.28, ny + 0.38) < 0.35) val += 0.16;
        // Subtle rosy warm blush bounce deep in plush ear-cup center!
        if (addPinkTint && Math.hypot(nx, ny - 0.15) < 0.44 && d < 0.45 && val > 0.45) {
          cols[idx] = blushFur;
        } else {
          cols[idx] = sample(furRamp, val, d);
        }
      }
    }
    const y0 = Math.max(3, Math.floor(pcy - ri - 2)), y1 = Math.min(N - 4, Math.ceil(pcy + ri + 2));
    const x0 = Math.max(3, Math.floor(pcx - ri - 2)), x1 = Math.min(N - 4, Math.ceil(pcx + ri + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (mask[i]) { out[i] = cols[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          out[i] = y > pcy + rad * 0.3 ? outDark : outMid;
        }
      }
    }
  }

  function drawCord(x0, y0, x1, y1) {
    const steps = 20;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u);
      for (let ox = -1; ox <= 2; ox++) {
        const col = ox === -1 ? outMid : ox === 2 ? outDark : ((s & 2) ? yarnRamp[6] : yarnRamp[3]);
        if (px + ox >= 4 && px + ox < N - 4 && py >= 4 && py < N - 4) out[py * N + (px + ox)] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.sin(ph * 2);
    const bandY = Math.round(-bounce * 3.2);
    const squash = 1 + Math.sin(ph * 2 - 0.6) * 0.045;
    const pomSwing = Math.sin(ph) * 4.5;

    out.fill(0);
    // Copy pre-baked knit headband & suede clasps
    for (let y = 4; y < N - 4; y++) {
      const sy = y - bandY;
      if (sy < 0 || sy >= N) continue;
      const dst = y * N, src = sy * N;
      for (let x = 4; x < N - 4; x++) {
        if (bandOut[src + x]) out[dst + x] = bandOut[src + x];
      }
    }

    // Braided hanging pom-pom cords behind fluffy balls
    const cupLY = 90 + bandY, cupRY = 90 + bandY;
    const pomLY = 128 + Math.round(-bounce * 4.8);
    const pomRY = 128 + Math.round(-bounce * 4.8);
    const pomLX = 47 + Math.round(pomSwing);
    const pomRX = 117 + Math.round(pomSwing);
    drawCord(41, cupLY + 16, pomLX, pomLY - 10);
    drawCord(123, cupRY + 16, pomRX, pomRY - 10);

    // Big fluffy round white faux-fur ear cups
    paintFluffBall(41, cupLY, 23, true, squash);
    paintFluffBall(123, cupRY, 23, true, squash);

    // Adorable dangling fluffy pom-poms swinging merrily below!
    paintFluffBall(pomLX, pomLY, 14, false, 1 / squash);
    paintFluffBall(pomRX, pomRY, 14, false, 1 / squash);

    // Tiny cozy winter sparkle glint near top knit band
    const g = Math.max(0, Math.sin(ph * 2));
    if (g > 0.45) {
      const r = Math.round(g * 4.5);
      for (let k = -r; k <= r; k++) {
        out[(22 + bandY) * N + (62 + k)] = yarnRamp[7];
        out[(22 + bandY + k) * N + 62] = yarnRamp[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return knit_pom_earmuffs_hi;
},
function(){
const spiced_chai_clay_cup_hi = (() => {
  // 素焼きカップの湯気立つチャイ　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const clayRamp = R("#3d1c16", "#5c2b1e", "#7d3c27", "#a15132", "#c2693e", "#db8654", "#eba673", "#f7c79c");
  const chaiRamp = R("#8f552b", "#b3733e", "#d19358", "#e8b478", "#f7d3a0", "#ffead0", "#fff7eb");
  const spiceSpeck = hex("#5c2a12");
  const cinRamp = R("#2e130c", "#4d2213", "#70361b", "#964f27", "#bc6d37", "#d99252");
  const steamRamp = R("#c9c6d6", "#e4e0eb", "#f5f2f7", "#ffffff");
  const outDark = hex("#26110e");
  const outMid = hex("#4f2318");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  const cx = 78, rimY = 74, botY = 140;
  const rxTop = 44, ryTop = 16;
  const rxBot = 28, ryBot = 10;

  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Paint tilted rolled cinnamon bark stick leaning out upper-right behind front rim!
  const cX0 = 90, cY0 = 76;
  const cX1 = 122, cY1 = 44;
  const cdx = cX1 - cX0, cdy = cY1 - cY0;
  const cLen = Math.hypot(cdx, cdy);
  const cnx = -cdy / cLen, cny = cdx / cLen;
  for (let s = 0; s <= cLen; s += 0.5) {
    const t = s / cLen;
    const scx = cX0 + cdx * t, scy = cY0 + cdy * t;
    for (let w = -5.5; w <= 5.5; w += 0.5) {
      const px = Math.round(scx + cnx * w);
      const py = Math.round(scy + cny * w);
      const idx = py * N + px;
      occ[idx] = 1;
      const d = bayer(px, py);
      const u = w / 5.5;
      const bark = (snoise(s * 0.4, w * 0.8) - 0.5) * 0.16;
      const val = 0.28 + 0.58 * clamp(Math.cos((u + 0.35) * 1.45), 0, 1) + bark;
      baseBuf[idx] = sample(cinRamp, val, d);
    }
  }
  // Hollow curled spiral tip on top end of cinnamon stick
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist > 5.8) continue;
      const px = Math.round(cX1 + dx), py = Math.round(cY1 + dy);
      const idx = py * N + px;
      occ[idx] = 1;
      const curl = Math.abs(dist - 3.2) < 1.2 ? 0.65 : dist < 2.2 ? 0.12 : 0.42;
      baseBuf[idx] = sample(cinRamp, curl, bayer(px, py));
    }
  }

  // Paint hand-thrown unglazed terracotta kulhad clay tumbler body (horizontal wheel ridges + grit!)
  for (let y = rimY - ryTop - 2; y <= botY + ryBot; y++) {
    for (let x = cx - rxTop - 2; x <= cx + rxTop + 2; x++) {
      const dx = x - cx;
      const d = bayer(x, y);
      const idx = y * N + x;

      // Top rim ellipse
      const dyTop = y - rimY;
      const topE = (dx / rxTop) ** 2 + (dyTop / ryTop) ** 2;
      const innerE = (dx / (rxTop - 6.5)) ** 2 + ((y - (rimY + 1)) / (ryTop - 3.5)) ** 2;

      if (topE <= 1.0) {
        // Do not overwrite cinnamon stick emerging out of the tea on the right back half
        if (innerE <= 1.0) {
          occ[idx] = 1;
          // Rich frothy golden-tan spiced chai milk tea!
          if (y < rimY + 1 && x > 86 && baseBuf[idx] && y < 74) continue;
          const chaiDist = Math.sqrt(innerE);
          const foamNoise = snoise(x * 0.35, y * 0.45);
          const froth = Math.pow(foamNoise, 1.4) * 0.32 + (chaiDist > 0.72 ? 0.18 : 0);
          let val = 0.48 + froth - (dyTop / ryTop) * 0.14 - (dx / rxTop) * 0.12;
          // Tiny delicate micro-foam bubbles & ground cardamom/cinnamon spice specks
          if (hash2(x, y) > 0.965 && foamNoise > 0.45) {
            baseBuf[idx] = spiceSpeck;
          } else if (hash2(x + 17, y - 9) > 0.955 && chaiDist < 0.85) {
            baseBuf[idx] = chaiRamp[6];
          } else {
            baseBuf[idx] = sample(chaiRamp, val, d);
          }
          // Soft dark contact ring around cinnamon stick dipping into tea
          if (Math.hypot(x - 93, y - 72) < 7.5 && Math.hypot(x - 93, y - 72) > 4.2 && y > 69) {
            baseBuf[idx] = chaiRamp[0];
          }
        } else {
          occ[idx] = 1;
          // Hand-shaped gritty unglazed terracotta clay rim bevel!
          const u = dx / rxTop;
          const v = dyTop / ryTop;
          const grit = (hash2(x, y) - 0.5) * 0.12 + (snoise(x * 0.5, y * 0.5) - 0.5) * 0.10;
          let val = 0.68 - u * 0.18 - v * 0.12 + grit;
          baseBuf[idx] = sample(clayRamp, val, d);
        }
        continue;
      }

      // Tapered cylindrical kulhad body below rim
      if (y > rimY && y <= botY + ryBot) {
        const k = clamp((y - rimY) / (botY - rimY), 0, 1);
        // Classic subtle flared belly + tapered base!
        const bulge = Math.sin(k * Math.PI) * 3.5;
        const hw = rxTop * (1 - k) + rxBot * k + bulge;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - (dx / rxBot) ** 2)) * ryBot;
        if (Math.abs(dx) <= hw && y <= botCurve) {
          occ[idx] = 1;
          const u = dx / hw;
          const cyl = Math.cos((u + 0.32) * 1.48);
          // Authentic horizontal potter's wheel throwing ridges!
          const wheelRib = Math.sin(y * 0.68 + u * 0.8) * 0.085;
          // Gritty unglazed earthenware mineral speckles!
          const grit = (snoise(x * 0.45, y * 0.35) - 0.5) * 0.12 + (hash2(x, y) - 0.5) * 0.09;
          // Deep decorative carved ring groove near upper lip
          const lipGroove = Math.abs(y - (rimY + 18)) < 2.2 ? -0.18 : 0;
          const baseAO = k > 0.78 ? (k - 0.78) * 0.85 : 0;
          let val = 0.20 + 0.64 * clamp(cyl, 0, 1) + wheelRib + grit + lipGroove - baseAO;
          // Highlight warm left rim curve
          if (u > -0.62 && u < -0.25 && k < 0.72) val += 0.10;
          // Ground kiln-toasted darkening near bottom heel
          if (k > 0.88) val -= 0.16;
          baseBuf[idx] = sample(clayRamp, val, d);
        }
      }
    }
  }

  // Selective warm-to-umber clay outline
  const baseOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = (y > 110 || x > cx + 22) ? outDark : outMid;
      }
    }
  }

  function drawSteam(t) {
    // Three graceful curling creamy spiced-chai steam wisps always visible above rim!
    const ribbons = [
      { bx: 58, phase: 0.0, amp: 7.0 },
      { bx: 78, phase: 0.33, amp: 6.5 },
      { bx: 94, phase: 0.66, amp: 5.5 }
    ];
    for (let r = 0; r < ribbons.length; r++) {
      const rb = ribbons[r];
      const life = ((t / 48) + rb.phase) % 1;
      const baseY = 64 - life * 42;
      const fade = 0.35 + 0.65 * Math.sin(life * Math.PI);
      for (let s = 0; s < 26; s++) {
        const k = s / 26;
        const pyCenter = Math.round(baseY + s * 1.35);
        if (pyCenter > rimY - 2) continue;
        const pxCenter = Math.round(rb.bx + Math.sin(life * Math.PI * 3.0 + k * 3.8 + r * 2.1) * rb.amp);
        const rad = Math.round((3.0 + (1 - k) * 2.8) * fade);
        if (rad < 1) continue;
        for (let dy = -rad; dy <= rad; dy++) {
          for (let dx = -rad; dx <= rad; dx++) {
            const dist = Math.hypot(dx, dy) / rad;
            if (dist > 1.0) continue;
            const px = pxCenter + dx, py = pyCenter + dy;
            if (px < 6 || py < 6 || px > N - 7 || py > N - 7) continue;
            if (dist > 0.72 && bayer(px, py) > fade) continue;
            const v = clamp(0.45 + 0.55 * (1 - dist) - (dx > 0 ? 0.14 : 0), 0, 1);
            out[py * N + px] = sample(steamRamp, v, bayer(px, py));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baseOut);

    // Subtle tiny creamy foam sheen shimmer gliding gently across hot chai surface
    const sx = Math.round(cx - 10 + Math.sin(ph) * 6);
    for (let dx = -5; dx <= 5; dx++) {
      const py = rimY + 2;
      if (bayer(sx + dx, py) < 0.7) out[py * N + (sx + dx)] = chaiRamp[6];
    }

    drawSteam(t);

    // Subtle warm clay highlight spark on upper-left rim
    const sp = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp > 0.55) {
      const lx = 44, ly = 72;
      const r = Math.round(sp * 3);
      for (let k = -r; k <= r; k++) {
        out[ly * N + (lx + k)] = clayRamp[7];
        out[(ly + k) * N + lx] = clayRamp[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiced_chai_clay_cup_hi;
},
function(){
const wooden_marionette_cat_hi = (() => {
  // 糸で踊る木製あやつり黒猫　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const catRamp = R("#11121f", "#1e1f33", "#2d2f4a", "#414366", "#5a5d85", "#7d81ab", "#a8ace0");
  const woodRamp = R("#4d2817", "#734022", "#9c5c30", "#c27d44", "#de9f61", "#f0c690");
  const stringRamp = R("#856647", "#b89670", "#e0c9a8", "#f7ead4");
  const eyeRamp = R("#9c580e", "#d98d14", "#ffd230", "#fff49e", "#ffffff");
  const earPink = R("#9c405c", "#d96c87", "#ffa6ba");
  const redBow = R("#5e0d22", "#9c192d", "#d92f3b", "#ff6859");
  const bellGold = R("#8a5414", "#cf9020", "#ffda54", "#fff9bf");
  const outDark = hex("#090914");
  const outWood = hex("#2e180f");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawString(x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u);
      putPx(px, py, (i % 4 < 2) ? stringRamp[2] : stringRamp[0]);
    }
  }

  // Layer helper so cat parts get crisp dark outlines and clean articulated wood joints
  const mask = new Uint8Array(N * N);
  const cols = new Uint32Array(N * N);
  const outlineCol = new Uint32Array(N * N);

  function fillDisc(cx, cy, rx, ry, ramp, edgeCol = outDark) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const ndotl = -0.44 * nx - 0.54 * ny + 0.72 * nz;
        const idx = y * N + x;
        mask[idx] = 1;
        outlineCol[idx] = edgeCol;
        cols[idx] = sample(ramp, 0.16 + 0.72 * clamp(ndotl, 0, 1), bayer(x, y));
      }
    }
  }

  function fillLimb(x0, y0, x1, y1, rad, ramp, edgeCol = outDark) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.max(1, Math.ceil(len * 1.4));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + dx * u, cy = y0 + dy * u;
      const ri = Math.ceil(rad + 0.5);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy > rad * rad) continue;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
          const side = (ox * nx + oy * ny) / rad;
          const z = Math.sqrt(Math.max(0, 1 - side * side));
          const ndotl = -0.4 * (ox / rad) - 0.5 * (oy / rad) + 0.7 * z;
          const idx = py * N + px;
          mask[idx] = 1;
          outlineCol[idx] = edgeCol;
          cols[idx] = sample(ramp, 0.18 + 0.68 * clamp(ndotl, 0, 1), bayer(px, py));
        }
      }
    }
  }

  function ptInTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !(((s1 < 0) || (s2 < 0) || (s3 < 0)) && ((s1 > 0) || (s2 > 0) || (s3 > 0)));
  }

  function flushLayer() {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (mask[i]) { out[i] = cols[i]; continue; }
        const n = mask[i - 1] ? outlineCol[i - 1] :
                  mask[i + 1] ? outlineCol[i + 1] :
                  mask[i - N] ? outlineCol[i - N] :
                  mask[i + N] ? outlineCol[i + N] : 0;
        if (n) out[i] = n;
      }
    }
    mask.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const dance = Math.sin(ph * 2);
    const tilt = Math.sin(ph) * 0.08;
    const headBob = Math.round(Math.abs(dance) * -3.5);
    const armL = Math.sin(ph * 2) * 14;
    const armR = -Math.sin(ph * 2) * 14;
    const legL = Math.max(0, Math.sin(ph * 2)) * -11;
    const legR = Math.max(0, -Math.sin(ph * 2)) * -11;
    const tailWag = Math.sin(ph * 2 + 0.8) * 10;

    out.fill(0);

    // Rigging wooden cross-bar coordinates (tilting merrily with dance!)
    const barY = 26;
    const barTilt = Math.sin(ph * 2) * 5;
    const lArmStrX = 52, lArmStrY = barY + barTilt + 2;
    const rArmStrX = 112, rArmStrY = barY - barTilt + 2;
    const lLegStrX = 62, lLegStrY = barY + barTilt * 0.5 + 3;
    const rLegStrX = 102, rLegStrY = barY - barTilt * 0.5 + 3;

    // Joint anchor points on marionette black cat
    const catX = 82 + Math.round(tilt * 18);
    const torsoY = 102 + headBob;
    const headY = 74 + headBob;
    const lPawX = catX - 24, lPawY = 96 + headBob - Math.round(armL);
    const rPawX = catX + 24, rPawY = 96 + headBob - Math.round(armR);
    const lFootX = catX - 11, lFootY = 138 + headBob + Math.round(legL);
    const rFootX = catX + 11, rFootY = 138 + headBob + Math.round(legR);

    // Draw hemp rigging strings behind wooden bar & cat foreground limbs
    drawString(catX, barY + 2, catX, headY - 12);
    drawString(lArmStrX, lArmStrY, lPawX, lPawY);
    drawString(rArmStrX, rArmStrY, rPawX, rPawY);
    drawString(lLegStrX, lLegStrY, lFootX - 2, lFootY - 6);
    drawString(rLegStrX, rLegStrY, rFootX + 2, rFootY - 6);

    // Turned wooden cross-bar marionette controller at top!
    mask.fill(0);
    // Perspective back crossbar slat
    fillLimb(68, 22 - barTilt * 0.35, 96, 31 + barTilt * 0.35, 4.2, woodRamp, outWood);
    // Main long wooden crossbar slat
    fillLimb(42, barY + barTilt, 122, barY - barTilt, 5.2, woodRamp, outWood);
    // Turned brass center peg atop controller
    fillDisc(82, barY - 2, 4.5, 4.5, bellGold, outWood);
    flushLayer();

    // Curled wagging cat tail behind torso
    mask.fill(0);
    const tPts = [
      [catX + 10, torsoY + 12],
      [catX + 26, torsoY + 10 + tailWag * 0.3],
      [catX + 34, torsoY - 4 + tailWag * 0.7],
      [catX + 30, torsoY - 14 + tailWag]
    ];
    for (let i = 0; i < tPts.length - 1; i++) {
      fillLimb(tPts[i][0], tPts[i][1], tPts[i + 1][0], tPts[i + 1][1], 4.2 - i * 0.3, catRamp);
    }
    flushLayer();

    // Wooden articulated legs & arms + round painted wooden ball joints!
    mask.fill(0);
    // Legs
    fillLimb(catX - 9, torsoY + 14, lFootX, lFootY - 5, 6.2, catRamp);
    fillDisc(lFootX - 1, lFootY, 7.2, 5.2, catRamp);
    fillLimb(catX + 9, torsoY + 14, rFootX, rFootY - 5, 6.2, catRamp);
    fillDisc(rFootX + 1, rFootY, 7.2, 5.2, catRamp);
    // Arms
    fillLimb(catX - 12, torsoY - 7, lPawX, lPawY, 5.8, catRamp);
    fillDisc(lPawX, lPawY, 6.0, 5.5, catRamp);
    fillLimb(catX + 12, torsoY - 7, rPawX, rPawY, 5.8, catRamp);
    fillDisc(rPawX, rPawY, 6.0, 5.5, catRamp);
    // Rounded plump black cat wooden torso
    fillDisc(catX, torsoY, 16, 20, catRamp);
    // Cute tiny warm satin sheen belly oval
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if ((dx / 8) ** 2 + (dy / 10) ** 2 <= 1.0 && bayer(catX + dx, torsoY + 4 + dy) < 0.72) {
          cols[(torsoY + 4 + dy) * N + (catX + dx)] = catRamp[3];
        }
      }
    }
    // Little turned tan wooden peg joints showing authentic marionette construction!
    for (const jp of [[catX - 12, torsoY - 6], [catX + 12, torsoY - 6], [catX - 9, torsoY + 16], [catX + 9, torsoY + 16]]) {
      fillDisc(jp[0], jp[1], 2.5, 2.5, woodRamp);
    }
    flushLayer();

    // Red marionette ribbon collar & gleaming tiny brass jingle bell!
    mask.fill(0);
    fillLimb(catX - 13, headY + 16, catX + 13, headY + 16, 3.2, redBow, hex("#3b0716"));
    fillDisc(catX, headY + 20, 4.5, 4.5, bellGold, hex("#4a2d08"));
    flushLayer();

    // Expressive cute satin-black wooden cat head + pointed ears with pink inside!
    mask.fill(0);
    // Pointed triangular ears
    const lEar = [[catX - 20, headY - 6], [catX - 18, headY - 29], [catX - 3, headY - 14]];
    const rEar = [[catX + 20, headY - 6], [catX + 18, headY - 29], [catX + 3, headY - 14]];
    for (let y = headY - 32; y <= headY + 24; y++) {
      for (let x = catX - 26; x <= catX + 26; x++) {
        if (ptInTri(x, y, lEar[0][0], lEar[0][1], lEar[1][0], lEar[1][1], lEar[2][0], lEar[2][1]) ||
            ptInTri(x, y, rEar[0][0], rEar[0][1], rEar[1][0], rEar[1][1], rEar[2][0], rEar[2][1])) {
          const i = y * N + x;
          mask[i] = 1;
          outlineCol[i] = outDark;
          cols[i] = sample(catRamp, 0.34 - (y - (headY - 28)) * 0.015 - (x - catX) * 0.008, bayer(x, y));
        }
      }
    }
    // Head sphere
    fillDisc(catX, headY, 22, 18.5, catRamp);
    // Soft pink triangular inner ears
    const lIn = [[catX - 16, headY - 10], [catX - 15, headY - 23], [catX - 7, headY - 14]];
    const rIn = [[catX + 16, headY - 10], [catX + 15, headY - 23], [catX + 7, headY - 14]];
    for (let y = headY - 26; y <= headY - 6; y++) {
      for (let x = catX - 19; x <= catX + 19; x++) {
        if (ptInTri(x, y, lIn[0][0], lIn[0][1], lIn[1][0], lIn[1][1], lIn[2][0], lIn[2][1]) ||
            ptInTri(x, y, rIn[0][0], rIn[0][1], rIn[1][0], rIn[1][1], rIn[2][0], rIn[2][1])) {
          const i = y * N + x;
          cols[i] = sample(earPink, 0.45 + (headY - 10 - y) * 0.04, bayer(x, y));
        }
      }
    }
    flushLayer();

    // Bright golden-yellow round painted eyes + pupils + crisp catchlights + tiny pink nose & whiskers!
    for (const dir of [-1, 1]) {
      const ex = catX + dir * 8.5, ey = headY - 1;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const e = (dx / 5) ** 2 + (dy / 6) ** 2;
          if (e > 1.0) continue;
          const v = 0.35 + 0.55 * (1 - Math.sqrt(e)) - (dy > 0 ? 0.12 : -0.10);
          putPx(Math.round(ex + dx), Math.round(ey + dy), sample(eyeRamp, v, bayer(dx + 10, dy + 10)));
        }
      }
      // Cute crisp dark vertical oval pupil
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if ((dx / 1.8) ** 2 + (dy / 3.4) ** 2 <= 1.0) {
            putPx(Math.round(ex + dx), Math.round(ey + dy), outDark);
          }
        }
      }
      // Twin lively eye catchlight sparkles
      putPx(Math.round(ex - 2), Math.round(ey - 3), eyeRamp[4]);
      putPx(Math.round(ex - 1), Math.round(ey - 3), eyeRamp[4]);
      putPx(Math.round(ex + 2), Math.round(ey + 2), eyeRamp[3]);
    }
    // Cute tiny pink nose & sweet smile
    putPx(catX - 1, headY + 6, earPink[1]);
    putPx(catX, headY + 6, earPink[2]);
    putPx(catX + 1, headY + 6, earPink[1]);
    putPx(catX, headY + 7, earPink[0]);
    putPx(catX - 3, headY + 9, catRamp[5]);
    putPx(catX - 2, headY + 10, catRamp[5]);
    putPx(catX + 3, headY + 9, catRamp[5]);
    putPx(catX + 2, headY + 10, catRamp[5]);
    // Tiny cute pale painted wood whiskers
    for (const dir of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        putPx(catX + dir * (16 + k), headY + 5 - Math.floor(k / 4), catRamp[6]);
        putPx(catX + dir * (16 + k), headY + 9 + Math.floor(k / 4), catRamp[5]);
      }
    }

    // Subtle wooden nose-string knot & joy sparkle around dancing cat!
    if (Math.abs(dance) > 0.72) {
      const sx = catX + (dance > 0 ? -34 : 34), sy = headY - 22;
      for (let k = -3; k <= 3; k++) {
        putPx(sx + k, sy, bellGold[2]);
        putPx(sx, sy + k, bellGold[2]);
      }
    }
    void hash2;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_marionette_cat_hi;
},
function(){
const brass_ship_bell_wall_hi = (() => {
  // 真鍮の壁掛けマリンベル　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const brassRamp = R("#45240e", "#6e3e12", "#9c5f18", "#c9851c", "#ebad2a", "#ffd14d", "#ffea8f", "#fffbe0");
  const brassIn = R("#1a0c0a", "#331a0d", "#542f12", "#784619");
  const woodRamp = R("#381c14", "#5c2e1c", "#824528", "#a86136", "#cb824b", "#e6aa6c");
  const ropeRamp = R("#5e4026", "#875f38", "#b38452", "#d6ae76", "#efd2a0");
  const outDark = hex("#26130d");
  const outLit = hex("#7a4c18");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Pre-bake static turned mahogany wall plaque & curved nautical brass mounting bracket (upper-left!)
  const wallBuf = new Uint32Array(N * N);
  const wallOcc = new Uint8Array(N * N);

  const pxC = 32, pyC = 42, prX = 16, prY = 23;
  for (let y = 14; y <= 70; y++) {
    for (let x = 12; x <= 56; x++) {
      const dx = x - pxC, dy = y - pyC;
      const eBack = ((dx + 3) / prX) ** 2 + (dy / prY) ** 2;
      const eFront = (dx / prX) ** 2 + (dy / prY) ** 2;
      if (eBack > 1.0 && eFront > 1.0) continue;
      const idx = y * N + x;
      wallOcc[idx] = 1;
      const d = bayer(x, y);
      const grain = (Math.sin(y * 0.45 + snoise(x * 0.14, y * 0.25) * 4.5) * 0.5) * 0.14;
      if (eFront <= 1.0) {
        const edge = Math.sqrt(eFront);
        let val = 0.56 - (dy / prY) * 0.24 - (dx / prX) * 0.16 + grain;
        if (edge > 0.78) val -= 0.18;
        wallBuf[idx] = sample(woodRamp, val, d);
        // Brass mounting bolt screws top & bottom of plaque
        if (Math.hypot(dx, dy + 15) < 3.0 || Math.hypot(dx, dy - 15) < 3.0) {
          wallBuf[idx] = sample(brassRamp, 0.75 - dx * 0.08, d);
        }
      } else {
        wallBuf[idx] = sample(woodRamp, 0.16 + grain * 0.5, d);
      }
    }
  }

  // Curved cast-brass bracket arm extending rightward from plaque to bell crown pivot (86, 40)!
  for (let s = 0; s <= 56; s++) {
    const u = s / 56;
    const bx = 34 + u * 52;
    const by = 40 - Math.sin(u * Math.PI) * 14;
    const rad = 5.4 - Math.sin(u * Math.PI) * 1.0;
    for (let oy = -6; oy <= 6; oy++) {
      for (let ox = -6; ox <= 6; ox++) {
        if (ox * ox + oy * oy > rad * rad) continue;
        const px = Math.round(bx + ox), py = Math.round(by + oy);
        const idx = py * N + px;
        wallOcc[idx] = 1;
        const d = bayer(px, py);
        const v = 0.46 - (oy / rad) * 0.34 - (ox / rad) * 0.08;
        wallBuf[idx] = sample(brassRamp, v, d);
      }
    }
  }
  // Ornate stepped brass mounting flange collar at wall plaque
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -5; dx <= 6; dx++) {
      if ((dx / 5.5) ** 2 + (dy / 9) ** 2 > 1.0) continue;
      const px = 38 + dx, py = 41 + dy;
      const idx = py * N + px;
      wallOcc[idx] = 1;
      wallBuf[idx] = sample(brassRamp, 0.58 - dy * 0.04 - dx * 0.05, bayer(px, py));
    }
  }
  // Pivot bracket collar ring above bell
  for (let dy = -7; dy <= 8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      if (Math.hypot(dx, dy) > 7.5) continue;
      const px = 86 + dx, py = 39 + dy;
      const idx = py * N + px;
      wallOcc[idx] = 1;
      wallBuf[idx] = sample(brassRamp, 0.45 + 0.45 * clamp((-dx - dy) / 10 + 0.3, 0, 1), bayer(px, py));
    }
  }

  const wallOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (wallOcc[i]) { wallOut[i] = wallBuf[i]; continue; }
      if (wallOcc[i - 1] || wallOcc[i + 1] || wallOcc[i - N] || wallOcc[i + N]) {
        wallOut[i] = y < 32 ? outLit : outDark;
      }
    }
  }

  // Pre-bake lush spun-brass bell + interior cavity + turned clapper in local space centered at pivot (86, 40)!
  const pivX = 86, pivY = 40;
  const bellBuf = new Uint32Array(N * N);
  const bellOcc = new Uint8Array(N * N);
  const bellSpec = new Uint8Array(N * N);

  // Local bell profile: y from 44 (crown) down to 108 (flared skirt rim)
  function bellRadius(ly) {
    const t = clamp((ly - 44) / 62, 0, 1);
    if (t < 0.16) return 9 + Math.sin((t / 0.16) * Math.PI * 0.5) * 14;
    if (t < 0.65) return 23 + Math.pow((t - 0.16) / 0.49, 1.35) * 11;
    return 34 + Math.pow((t - 0.65) / 0.35, 1.8) * 15;
  }

  // Dark concave brass interior cavity + underside lip oval
  for (let y = 94; y <= 122; y++) {
    for (let x = 38; x <= 134; x++) {
      const dx = x - pivX, dy = y - 106;
      const e = (dx / 47) ** 2 + (dy / 13) ** 2;
      if (e > 1.0) continue;
      const idx = y * N + x;
      bellOcc[idx] = 1;
      const v = 0.18 + 0.52 * clamp(1 - Math.sqrt(e) * 0.6 + (dx / 47) * 0.35, 0, 1);
      bellBuf[idx] = sample(brassIn, v, bayer(x, y));
    }
  }

  // Turned brass clapper sphere peeking cleanly inside bottom rim!
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > 81) continue;
      const px = pivX + dx, py = 110 + dy;
      const idx = py * N + px;
      bellOcc[idx] = 1;
      const nx = dx / 9, ny = dy / 9, nz = Math.sqrt(Math.max(0, 1 - d2 / 81));
      const v = 0.22 + 0.68 * clamp(-0.4 * nx - 0.5 * ny + 0.7 * nz, 0, 1);
      bellBuf[idx] = sample(brassRamp, v, bayer(px, py));
    }
  }

  // Flared spun-brass bell outer dome body! (Continuous vertical row mapping = zero gaps!)
  for (let x = pivX - 50; x <= pivX + 50; x++) {
    const dx = x - pivX;
    // Find maximum y where |dx| <= bellRadius(y) for crisp silhouette rim curve
    for (let y = 44; y <= 120; y++) {
      const tEst = clamp((y - 44) / 64, 0, 1);
      const yUnwarped = y > 96 ? 96 + (y - 96) * 0.58 : y;
      const hw = bellRadius(Math.min(108, yUnwarped));
      if (Math.abs(dx) > hw) continue;
      const u = dx / hw;
      const lipMaxY = 108 + Math.sqrt(Math.max(0, 1 - (dx / 49) ** 2)) * 11.5;
      if (y > lipMaxY) continue;
      const idx = y * N + x;
      bellOcc[idx] = 1;
      const d = bayer(x, y);
      // Authentic anisotropic spun-brass vertical reflection ribbons!
      const latheLines = (hash2(0, y) - 0.5) * 0.04;
      const mainKey = Math.cos((u + 0.36) * 1.65);
      const darkStripe = Math.abs(u - 0.18) < 0.13 ? -0.22 : 0;
      const bounceStripe = Math.abs(u - 0.68) < 0.15 ? 0.28 : 0;
      // Stepped ornate molded decorative rings around bell waist & lip
      const ringA = Math.abs(tEst - 0.22) < 0.025 ? 0.16 : 0;
      const ringB = Math.abs(y - (lipMaxY - 9)) < 1.8 ? 0.18 : 0;
      const ringShadow = (Math.abs(tEst - 0.25) < 0.02 || Math.abs(y - (lipMaxY - 6)) < 1.4) ? -0.18 : 0;
      let val = 0.26 + 0.56 * clamp(mainKey, 0, 1) + darkStripe + bounceStripe + ringA + ringB + ringShadow + latheLines;
      if (u > -0.58 && u < -0.26) {
        val += 0.26;
        bellSpec[idx] = 1;
      }
      if (lipMaxY - y < 3.2) val += 0.16;
      bellBuf[idx] = sample(brassRamp, val, d);
    }
  }

  // Selective brass-to-espresso outline around bell
  const bellOut = new Uint32Array(N * N);
  const specOut = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (bellOcc[i]) {
        bellOut[i] = bellBuf[i];
        specOut[i] = bellSpec[i];
        continue;
      }
      if (bellOcc[i - 1] || bellOcc[i + 1] || bellOcc[i - N] || bellOcc[i + N]) {
        bellOut[i] = (y > 90 || x > pivX + 20) ? outDark : outLit;
      }
    }
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawRopeAndTassel(topX, topY, swingAng) {
    // Braided nautical hemp rope lanyard + fat knotted Turk's-head bell pull tassel!
    const len = 29;
    const tx = topX + Math.sin(swingAng) * len;
    const ty = topY + Math.cos(swingAng) * len;
    const steps = 32;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const rx = topX + (tx - topX) * u + Math.sin(u * Math.PI) * swingAng * 5;
      const ry = topY + (ty - topY) * u;
      const thick = u > 0.56 ? 3.5 + (u - 0.56) * 5.0 : 2.6;
      for (let oy = -Math.ceil(thick); oy <= Math.ceil(thick); oy++) {
        for (let ox = -Math.ceil(thick); ox <= Math.ceil(thick); ox++) {
          if (ox * ox + oy * oy > thick * thick) continue;
          const px = Math.round(rx + ox), py = Math.round(ry + oy);
          const twist = ((s + ox + oy) & 3) < 2 ? 0.14 : -0.14;
          const edge = Math.hypot(ox, oy) > thick - 0.9;
          putPx(px, py, edge ? outDark : sample(ropeRamp, 0.52 - ox * 0.12 + twist, bayer(px, py)));
        }
      }
    }
    // Frayed hanging hemp tassel skirt strands
    for (let f = -3; f <= 3; f++) {
      const fx0 = tx + f * 1.4;
      for (let k = 0; k < 6 + (Math.abs(f) & 1) * 2; k++) {
        const px = Math.round(fx0 + Math.sin(swingAng * 1.3) * k * 0.45);
        const py = Math.round(ty + k);
        putPx(px, py, (f < 0) ? ropeRamp[3] : ropeRamp[1]);
        putPx(px, py + 1, outDark);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const swing = Math.sin(ph * 2) * 0.145; // joyful ringing clang sway!
    const ropeLag = Math.sin(ph * 2 - 0.65) * 0.28;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const sweepPos = -0.6 + (0.5 + 0.5 * Math.sin(ph)) * 1.25;

    // 1. Static turned wood wall plaque & brass mount bracket
    out.set(wallOut);

    // 2. Hanging braided hemp lanyard swinging beneath clapper (with natural inertia lag)
    const clapX = pivX + Math.sin(swing) * 70;
    const clapY = pivY + Math.cos(swing) * 70;
    drawRopeAndTassel(clapX, clapY, ropeLag);

    // 3. Rotated gleaming spun-brass bell over bracket pivot
    for (let y = 30; y < 140; y++) {
      const dy = y - pivY;
      for (let x = 24; x < 148; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const si = sy * N + sx;
        const col = bellOut[si];
        if (!col) continue;
        // Dazzling white-gold specular gleam sweeping cleanly across spun brass dome!
        const uApprox = (sx - pivX) / 38;
        if (sy > 52 && sy < 104 && Math.abs(uApprox - sweepPos) < 0.14 && specOut[si]) {
          out[y * N + x] = brassRamp[7];
        } else {
          out[y * N + x] = col;
        }
      }
    }

    // Bright ringing sparkle burst popping near bell shoulder on peak clang frames!
    const ringPeak = Math.abs(Math.sin(ph * 2));
    if (ringPeak > 0.78) {
      const r = Math.round((ringPeak - 0.70) * 22);
      const sx = Math.round(pivX + (swing > 0 ? 44 : -44));
      const sy = 96;
      for (let k = -r; k <= r; k++) {
        putPx(sx + k, sy, brassRamp[6]);
        putPx(sx, sy + k, brassRamp[6]);
      }
      putPx(sx, sy, brassRamp[7]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ship_bell_wall_hi;
},
function(){
const shuttlecock_feather_arc_hi = (() => {
  // 羽根が綺麗なバドミントンシャトル 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const zbuf = new Float32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_FEATHER = [
    hex("#3f4e6b"), hex("#5d6f8f"), hex("#7f92b0"), hex("#a4b4cf"),
    hex("#c7d4e8"), hex("#e0e8f5"), hex("#f2f6fc"), hex("#ffffff")
  ];
  const R_CORK = [
    hex("#7a6c75"), hex("#9e8f96"), hex("#c2b3b6"), hex("#dfd2d2"),
    hex("#f2e8e6"), hex("#faf4f2"), hex("#fffdfb")
  ];
  const R_BAND = [
    hex("#4d1226"), hex("#781934"), hex("#a62241"), hex("#cf3650"),
    hex("#eb576c"), hex("#ff8896")
  ];
  const R_TRIM = [
    hex("#734a1a"), hex("#a67226"), hex("#d9a03a"), hex("#f5c95a"), hex("#fff099")
  ];
  const R_GOLD = [
    hex("#c4801e"), hex("#f0b53a"), hex("#ffe269"), hex("#fff9cc")
  ];
  const OUT_DARK = hex("#231f36");
  const OUT_MID = hex("#3f3857");
  const OUT_WARM = hex("#5c3342");

  const BASE_ANG = -0.62;

  function renderPose(cx, cy, tilt, spinPhase, target) {
    buf.fill(0);
    tag.fill(0);
    zbuf.fill(-999);

    const ang = BASE_ANG + tilt;
    const ax = Math.cos(ang), ay = Math.sin(ang);
    const px = -ay, py = ax;

    // 1. 16 crisp overlapping goose feathers forming tighter, better-proportioned skirt
    const fCount = 16;
    const fBase = 6;
    const fTip = -55;
    const rBase = 15.5;
    const rTip = 41.5;

    for (let fi = 0; fi < fCount; fi++) {
      const th = (fi / fCount) * Math.PI * 2 + spinPhase;
      const cosT = Math.cos(th), sinT = Math.sin(th);
      const isFront = cosT > -0.25;
      const steps = isFront ? 72 : 52;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const axial = fBase + (fTip - fBase) * u;
        const rad = rBase + (rTip - rBase) * Math.pow(u, 0.90) + Math.sin(u * Math.PI) * 2.0;
        const halfW = (u < 0.28 ? 2.8 + u * 13.0 : 6.4 + (u - 0.28) * 10.6) * (u > 0.87 ? 1.0 - (u - 0.87) * 4.2 : 1.0);
        const wSteps = Math.max(3, Math.ceil(halfW * 1.45));

        for (let ws = -wSteps; ws <= wSteps; ws++) {
          const v = ws / wSteps;
          const cup = (1 - v * v) * 1.6;
          const rCur = rad + cup;
          const lat = sinT * rCur + v * halfW * cosT * 0.90;
          const dep = cosT * rCur - v * halfW * sinT * 0.90 + (v < 0 ? 1.1 * (-v) : -0.6 * v);

          const sx = Math.round(cx + axial * ax + lat * px);
          const sy = Math.round(cy + axial * ay + lat * py);
          if (sx < 8 || sy < 8 || sx > N - 9 || sy > N - 9) continue;
          const idx = sy * N + sx;
          if (dep <= zbuf[idx]) continue;
          zbuf[idx] = dep;
          tag[idx] = 1;

          const nx = px * sinT - ax * 0.32;
          const ny = py * sinT - ay * 0.32;
          const nz = cosT * 0.92;
          const ndl = clamp((-0.52 * nx - 0.68 * ny + 0.52 * nz), -1, 1);

          let val = 0.50 + ndl * 0.38;
          if (cosT < -0.05) val -= 0.28 * (-cosT);
          if (u < 0.22) val -= (0.22 - u) * 0.95;
          // Crisp shingle edge shadow separating each feather unmistakably!
          if (v < -0.76) val += 0.16;
          else if (v > 0.72) val -= 0.34;
          else if (v > 0.55) val -= 0.14;

          const quillDist = Math.abs(v + 0.06);
          if (quillDist < (u < 0.45 ? 0.15 : 0.10)) {
            val += u < 0.35 ? 0.20 : 0.14;
          } else if (u > 0.27) {
            const barb = Math.abs((u * 20.0 - Math.abs(v) * 3.0) % 1 - 0.5);
            if (barb < 0.11) val -= 0.11;
          } else {
            if (Math.abs(v) > 0.38) { zbuf[idx] = -999; tag[idx] = 0; continue; }
            val -= Math.abs(v) * 0.48;
          }

          if (u > 0.26 && u < 0.31) {
            const rope = Math.sin(th * 12 + u * 50) * 0.16;
            buf[idx] = pick(R_TRIM, clamp(0.42 + ndl * 0.28 + rope, 0.08, 0.96), sx, sy, 0.35);
            tag[idx] = 3;
          } else if (u > 0.47 && u < 0.51) {
            buf[idx] = pick(R_CORK, clamp(0.38 + ndl * 0.32, 0.1, 0.94), sx, sy, 0.35);
          } else {
            buf[idx] = pick(R_FEATHER, clamp(val, 0.04, 0.99), sx, sy, 0.42);
          }
        }
      }
    }

    // 2. Crimson silk tape collar & metallic gold trim rings
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const axial = 2 + u * 18;
      const rad = 16.5 + u * 1.2;
      for (let t = -32; t <= 32; t++) {
        const th = (t / 32) * Math.PI * 0.98;
        const cosT = Math.cos(th), sinT = Math.sin(th);
        const lat = sinT * rad;
        const dep = cosT * rad + 6.0;
        const sx = Math.round(cx + axial * ax + lat * px);
        const sy = Math.round(cy + axial * ay + lat * py);
        if (sx < 8 || sy < 8 || sx > N - 9 || sy > N - 9) continue;
        const idx = sy * N + sx;
        if (dep <= zbuf[idx]) continue;
        zbuf[idx] = dep;
        tag[idx] = 2;
        const ndl = clamp(0.46 - 0.50 * px * sinT - 0.65 * py * sinT + 0.48 * cosT, 0, 1);
        if (u < 0.14 || u > 0.86) {
          buf[idx] = pick(R_TRIM, clamp(0.22 + ndl * 0.72, 0.05, 0.99), sx, sy, 0.35);
        } else {
          const weave = ((Math.floor(th * 9 + u * 9) + Math.floor(th * 9 - u * 9)) & 1) ? 0.04 : -0.04;
          buf[idx] = pick(R_BAND, clamp(0.18 + ndl * 0.74 + weave, 0.04, 0.99), sx, sy, 0.4);
        }
      }
    }

    // 3. Matte kidskin-covered cork dome nose
    const corkC = 19, corkRx = 23.0, corkRy = 18.2;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const sx = Math.round(cx + corkC * ax + dx);
        const sy = Math.round(cy + corkC * ay + dy);
        if (sx < 8 || sy < 8 || sx > N - 9 || sy > N - 9) continue;
        const la = dx * ax + dy * ay, ll = dx * px + dy * py;
        if (la < -2) continue;
        const q = (la / corkRx) ** 2 + (ll / corkRy) ** 2;
        if (q > 1.0) continue;
        const lz = Math.sqrt(Math.max(0, 1.0 - q));
        const dep = lz * corkRy + 7.5 + (la > 0 ? 1.5 : 0);
        const idx = sy * N + sx;
        if (dep <= zbuf[idx]) continue;
        zbuf[idx] = dep;
        tag[idx] = 2;

        const nxL = (la / (corkRx * corkRx)) * ax + (ll / (corkRy * corkRy)) * px;
        const nyL = (la / (corkRx * corkRx)) * ay + (ll / (corkRy * corkRy)) * py;
        const nzL = lz / corkRy;
        const nl = Math.hypot(nxL, nyL, nzL) || 1;
        const ndl = clamp((-0.46 * nxL - 0.66 * nyL + 0.58 * nzL) / nl, 0, 1);
        const grain = snoise(sx * 0.35, sy * 0.35) * 0.10 - 0.05;
        const spec = Math.pow(Math.max(0, ndl - 0.62), 2.2) * 0.50;
        buf[idx] = pick(R_CORK, clamp(0.20 + ndl * 0.68 + grain + spec, 0.05, 0.99), sx, sy, 0.45);
      }
    }

    // 4. Selective tinted outline
    target.fill(0);
    for (let y = 6; y < N - 6; y++) {
      for (let x = 6; x < N - 6; x++) {
        const i = y * N + x;
        if (buf[i]) { target[i] = buf[i]; continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          const isCork = tag[i - 1] === 2 || tag[i + 1] === 2 || tag[i - N] === 2 || tag[i + N] === 2;
          target[i] = isCork ? OUT_WARM : (y > 88 || buf[i - N] ? OUT_DARK : OUT_MID);
        }
      }
    }
  }

  // Pre-bake 8 spin keyframes for fast init (<35ms) and ultra-fast runtime (<0.3ms/frame)
  const SPIN_FRAMES = 8;
  const spinBank = [];
  for (let k = 0; k < SPIN_FRAMES; k++) {
    const fbuf = new Uint32Array(N * N);
    renderPose(86, 82, 0, (k / SPIN_FRAMES) * (Math.PI * 2 / 16), fbuf);
    spinBank.push(fbuf);
  }

  function putSpark(x, y, rad) {
    x = Math.round(x); y = Math.round(y);
    const r = Math.round(rad);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) < r * 0.35 ? R_GOLD[3] : Math.abs(d) < r * 0.7 ? R_GOLD[2] : R_GOLD[1];
      if (x + d >= 6 && x + d <= N - 7 && y >= 6 && y <= N - 7) out[y * N + x + d] = col;
      if (y + d >= 6 && y + d <= N - 7 && x >= 6 && x <= N - 7) out[(y + d) * N + x] = col;
    }
    if (r >= 3) {
      out[(y - 1) * N + x - 1] = R_GOLD[2];
      out[(y + 1) * N + x + 1] = R_GOLD[2];
      out[(y - 1) * N + x + 1] = R_GOLD[2];
      out[(y + 1) * N + x - 1] = R_GOLD[2];
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const ox = Math.round(Math.sin(ph) * 4.5);
    const oy = Math.round(Math.sin(ph * 2.0) * 4.0 - Math.cos(ph) * 2.0);
    const src = spinBank[Math.floor((t / 48) * SPIN_FRAMES * 2) % SPIN_FRAMES];

    for (let y = 6; y < N - 6; y++) {
      const sy = y - oy;
      if (sy < 6 || sy >= N - 6) continue;
      const sr = sy * N, dr = y * N;
      for (let x = 6; x < N - 6; x++) {
        const sx = x - ox;
        if (sx < 6 || sx >= N - 6) continue;
        const c = src[sr + sx];
        if (c) out[dr + x] = c;
      }
    }

    // Crisp trailing golden sparkle arc + cork highlights
    const s1 = Math.max(0, Math.sin(ph * 2.0 + 0.4));
    const s2 = Math.max(0, Math.sin(ph * 2.0 + 2.4));
    const s3 = Math.max(0, Math.sin(ph * 2.0 + 4.3));
    if (s1 > 0.25) putSpark(126 + ox, 44 + oy, 2 + s1 * 4.5);
    if (s2 > 0.25) putSpark(104 + ox, 32 + oy, 1.5 + s2 * 3.5);
    if (s3 > 0.25) putSpark(134 + ox, 68 + oy, 1.5 + s3 * 3.5);
    const tr = Math.max(0, Math.sin(ph * 2.0 + 1.5));
    if (tr > 0.3) putSpark(36 + ox, 118 + oy, 1.5 + tr * 2.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shuttlecock_feather_arc_hi;
},
function(){
const brass_french_horn_mini_hi = (() => {
  // 渦巻き輝く小さなホルン楽器 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const zbuf = new Float32Array(N * N);
  const kind = new Uint8Array(N * N); // 1=brass, 2=bell-inner, 3=pearl, 4=mouthpiece

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const R_BRASS = [
    hex("#422014"), hex("#633319"), hex("#8c4d1b"), hex("#b56c1f"),
    hex("#d98f26"), hex("#f0b536"), hex("#ffd45c"), hex("#ffea8f"), hex("#fff8cc")
  ];
  const R_INNER = [
    hex("#240d10"), hex("#3a1514"), hex("#572115"), hex("#783219"), hex("#9c491d")
  ];
  const R_STEEL = [
    hex("#556073"), hex("#7a889e"), hex("#a8b5c9"), hex("#d8e1ed"), hex("#f5f8fc")
  ];
  const R_PEARL = [
    hex("#7b8ba1"), hex("#a9bad1"), hex("#d7e4f2"), hex("#f2f7fc"), hex("#ffffff")
  ];
  const R_NOTE = [
    hex("#5a2768"), hex("#8c3e9e"), hex("#bd5ad1"), hex("#e491f2"), hex("#f9d6ff")
  ];
  const R_GOLD = [
    hex("#bf7e1c"), hex("#ebb034"), hex("#ffe063"), hex("#fff9cc")
  ];
  const OUT_DARK = hex("#2a1314");
  const OUT_WARM = hex("#4c2416");

  function paintTube(pts, rFn, depBase, kTag) {
    for (let i = 0; i < pts.length - 1; i++) {
      const x0 = pts[i][0], y0 = pts[i][1];
      const x1 = pts[i + 1][0], y1 = pts[i + 1][1];
      const u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1);
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const steps = Math.max(1, Math.ceil(len * 2.2));
      const nx = -dy / len, ny = dx / len;

      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const u = u0 + (u1 - u0) * f;
        const cx = x0 + dx * f, cy = y0 + dy * f;
        const r = typeof rFn === "function" ? rFn(u) : rFn;
        const ir = Math.ceil(r + 1);
        for (let t = -ir; t <= ir; t++) {
          const dist = t;
          if (Math.abs(dist) > r) continue;
          const q = dist / r;
          const nz = Math.sqrt(Math.max(0, 1 - q * q));
          const sx = Math.round(cx + nx * dist);
          const sy = Math.round(cy + ny * dist);
          if (sx < 4 || sy < 4 || sx > N - 5 || sy > N - 5) continue;
          const dep = depBase + nz * r + (typeof pts[i][2] === "number" ? pts[i][2] : 0);
          const idx = sy * N + sx;
          if (dep <= zbuf[idx]) continue;
          zbuf[idx] = dep;
          kind[idx] = kTag || 1;

          // Cylindrical specular lighting with dual reflections (metal!)
          const snx = nx * q, sny = ny * q;
          const l1 = clamp(-0.52 * snx - 0.68 * sny + 0.52 * nz, 0, 1);
          const l2 = clamp(0.45 * snx + 0.55 * sny + 0.45 * nz, 0, 1);
          const spec = Math.pow(l1, 4.5) * 0.68;
          const rim = Math.pow(l2, 2.5) * 0.24;
          const grain = (hash2(sx, sy) - 0.5) * 0.04;
          // Brushed longitudinal brass reflection bands
          const band = Math.sin(q * 3.1 + u * 5.0) * 0.05;
          const val = clamp(0.14 + l1 * 0.58 + spec + rim + band + grain, 0.02, 0.99);
          const ramp = kTag === 4 ? R_STEEL : R_BRASS;
          base[idx] = pick(ramp, val, sx, sy, 0.45);
        }
      }
    }
  }

  function paintDisk(cx, cy, rx, ry, rot, depBase, ramp, kTag) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        const q = (lx / rx) * (lx / rx) + (ly / ry) * (ly / ry);
        if (q > 1.0) continue;
        const sx = Math.round(cx + dx), sy = Math.round(cy + dy);
        if (sx < 4 || sy < 4 || sx > N - 5 || sy > N - 5) continue;
        const dep = depBase + (1 - q) * 3;
        const idx = sy * N + sx;
        if (dep <= zbuf[idx]) continue;
        zbuf[idx] = dep;
        kind[idx] = kTag;
        const nx = lx / rx, ny = ly / ry;
        const nz = Math.sqrt(Math.max(0, 1 - q));
        const val = kTag === 2
          ? clamp(0.05 + q * 0.52 + (nx * 0.22 - ny * 0.26), 0.02, 0.96)
          : clamp(0.28 + (-0.52 * nx - 0.65 * ny + 0.55 * nz) * 0.65 + (q > 0.72 ? -0.15 : 0.1), 0.04, 0.99);
        base[idx] = pick(ramp, val, sx, sy, 0.45);
      }
    }
  }

  // Pre-bake the entire richly coiled horn onto base buffer!
  for (let i = 0; i < N * N; i++) zbuf[i] = -999;

  const hcx = 72, hcy = 84;

  // 1. Rear cross-braces & valve slide loops (depth behind main coil)
  const slide1 = [[48, 70], [48, 92], [58, 92], [58, 68]];
  const slide2 = [[64, 62], [64, 102], [75, 102], [75, 62]];
  const slide3 = [[81, 66], [81, 98], [91, 98], [91, 66]];
  paintTube(slide1, 3.8, -6, 1);
  paintTube(slide2, 4.0, -4, 1);
  paintTube(slide3, 3.8, -5, 1);

  // Connecting brass support struts
  paintTube([[45, 76], [96, 76]], 2.2, -7, 1);
  paintTube([[42, 92], [92, 94]], 2.0, -8, 1);
  paintTube([[72, 44], [72, 122]], 2.2, -9, 1);

  // 2. Inner coiled horn loop (second spiral wrap)
  const innerCoil = [];
  for (let i = 0; i <= 44; i++) {
    const a = -2.2 + (i / 44) * (Math.PI * 2 + 0.25);
    innerCoil.push([hcx + Math.cos(a) * 28, hcy + Math.sin(a) * 26, Math.sin(a) * 1.5]);
  }
  paintTube(innerCoil, 5.2, -1, 1);

  // 3. Leadpipe extending upper-left to gleaming steel mouthpiece
  const leadPipe = [
    [45, 64], [38, 56], [30, 48], [22, 40]
  ];
  paintTube(leadPipe, (u) => 4.2 - u * 1.2, 5, 1);
  // Mouthpiece receiver ferrule (brass ring)
  paintTube([[29, 47], [25, 43]], 4.9, 7, 1);
  // Silver mouthpiece cup
  paintTube([[25, 43], [19, 37]], 3.6, 8, 4);
  paintDisk(18, 36, 5.5, 4.2, -0.78, 9, R_STEEL, 4);
  paintDisk(17.5, 35.5, 2.8, 2.0, -0.78, 10, R_INNER, 2);

  // 4. Main outer sweeping brass coil curving smoothly via cubic Bezier into the flared bell!
  const mainCoil = [];
  for (let i = 0; i <= 58; i++) {
    const f = i / 58;
    const a = Math.PI * 0.72 + f * (Math.PI * 1.98);
    mainCoil.push([hcx + Math.cos(a) * 43, hcy + Math.sin(a) * 41, Math.cos(a) * 2.0]);
  }
  const ex0 = mainCoil[mainCoil.length - 1][0], ey0 = mainCoil[mainCoil.length - 1][1];
  for (let i = 1; i <= 22; i++) {
    const u = i / 22;
    const v = 1 - u;
    const bx = v * v * v * ex0 + 3 * v * v * u * 96 + 3 * v * u * u * 116 + u * u * u * 118;
    const by = v * v * v * ey0 + 3 * v * v * u * 124 + 3 * v * u * u * 108 + u * u * u * 78;
    mainCoil.push([bx, by, 2.0 + u * 5.0]);
  }
  paintTube(mainCoil, (u) => 5.6 + u * 5.8 + (u > 0.70 ? Math.pow((u - 0.70) / 0.30, 1.85) * 17.5 : 0), 3, 1);

  // 5. Three crisp central rotary valve drums + prominent mother-of-pearl key levers
  for (let v = 0; v < 3; v++) {
    const vx = 55 + v * 15;
    const vy = 72 + (v === 1 ? -2 : 1);
    paintDisk(vx, vy, 6.2, 6.2, 0, 15, R_BRASS, 1);
    paintDisk(vx, vy, 4.1, 4.1, 0, 16, R_PEARL, 3);
    paintTube([[vx - 1, vy - 6], [vx - 5, vy - 20]], 2.0, 14, 1);
    paintDisk(vx - 6, vy - 21, 4.4, 2.6, -0.32, 16, R_BRASS, 1);
  }

  // 6. Decorative brass ferrule bands along outer coil
  for (const ang of [-1.8, -0.6, 1.2, 2.5]) {
    const fx = hcx + Math.cos(ang) * 44;
    const fy = hcy + Math.sin(ang) * 41;
    paintDisk(fx, fy, 7.6, 3.8, ang + Math.PI * 0.5, 9.5, R_BRASS, 1);
  }

  // 7. Flared bell lip & deep dark mahogany-bronze mouth opening (angled right-up!)
  const bx = 118, by = 78;
  const brot = -0.32;
  // Thick rolled brass outer rim
  paintDisk(bx, by, 21.5, 29.0, brot, 12, R_BRASS, 1);
  // Subtle recessed inner rim bevel
  paintDisk(bx + 1.5, by + 0.5, 17.5, 24.5, brot, 13, R_INNER, 2);
  // Deep dark throat bore shifted slightly left inside bell
  paintDisk(bx + 0.0, by + 1.0, 11.5, 16.5, brot, 14, R_INNER, 2);
  // Crisp curved bright rim highlight along top-left lip
  for (let i = 0; i <= 32; i++) {
    const a = -2.2 + (i / 32) * 1.9;
    const lx = Math.cos(a) * 19.8, ly = Math.sin(a) * 27.2;
    const sx = Math.round(bx + lx * Math.cos(brot) - ly * Math.sin(brot));
    const sy = Math.round(by + lx * Math.sin(brot) + ly * Math.cos(brot));
    if (sx > 4 && sy > 4 && sx < N - 5 && sy < N - 5) {
      base[sy * N + sx] = R_BRASS[8];
      if (sy + 1 < N - 4) base[(sy + 1) * N + sx] = R_BRASS[7];
    }
  }
  // Tiny dark inner throat hole
  for (let dy = -6; dy <= 6; dy++) for (let dx = -4; dx <= 4; dx++) {
    if ((dx / 4) * (dx / 4) + (dy / 6) * (dy / 6) <= 1) {
      base[(Math.round(by) + dy + 2) * N + Math.round(bx) + dx - 2] = R_INNER[0];
    }
  }

  // Selective outline pre-baked onto sprite
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (base[i]) { sprite[i] = base[i]; continue; }
      if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) {
        sprite[i] = (y > 90 || base[i - N]) ? OUT_DARK : OUT_WARM;
      }
    }
  }
  // Firm lower contour reinforcement
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 80 && base[i - N] && !base[i + N]) sprite[i] = OUT_DARK;
    }
  }

  function putNote(nx, ny, s) {
    const cx = Math.round(nx), cy = Math.round(ny);
    if (cx < 8 || cy < 16 || cx > N - 12 || cy > N - 8) return;
    // Note head oval
    for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (((dx * 0.9 + dy * 0.35) / 4.2) ** 2 + ((dy * 0.9 - dx * 0.35) / 3.0) ** 2 <= 1.0) {
        const x = cx + dx, y = cy + dy;
        out[y * N + x] = dx < 0 && dy < 0 ? R_NOTE[4] : dx + dy > 2 ? R_NOTE[1] : R_NOTE[2];
      }
    }
    // Stem
    for (let k = 0; k < Math.round(13 * s); k++) {
      out[(cy - k) * N + cx + 3] = R_NOTE[0];
      out[(cy - k) * N + cx + 4] = R_NOTE[2];
    }
    // Flag curling right
    const ty = cy - Math.round(13 * s);
    for (let k = 0; k < 6; k++) {
      const fx = cx + 4 + k, fy = ty + Math.round(k * 0.75 + (k > 3 ? (k - 3) * 0.6 : 0));
      out[fy * N + fx] = R_NOTE[2];
      out[(fy + 1) * N + fx] = R_NOTE[1];
    }
    // Outline pixels around note head
    for (let dy = -5; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
      const x = cx + dx, y = cy + dy;
      const i = y * N + x;
      if (!out[i] && (out[i - 1] === R_NOTE[2] || out[i + 1] === R_NOTE[2] || out[i - N] === R_NOTE[2] || out[i + N] === R_NOTE[2])) {
        out[i] = R_NOTE[0];
      }
    }
  }

  function putSpark(sx, sy, rad) {
    sx = Math.round(sx); sy = Math.round(sy);
    const r = Math.round(rad);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) < r * 0.4 ? R_GOLD[3] : R_GOLD[2];
      if (sx + d >= 3 && sx + d <= N - 4 && sy >= 3 && sy <= N - 4) out[sy * N + sx + d] = col;
      if (sy + d >= 3 && sy + d <= N - 4 && sx >= 3 && sx <= N - 4) out[(sy + d) * N + sx] = col;
    }
    if (r >= 3) {
      out[(sy - 1) * N + sx - 1] = R_GOLD[1];
      out[(sy + 1) * N + sx + 1] = R_GOLD[1];
      out[(sy - 1) * N + sx + 1] = R_GOLD[1];
      out[(sy + 1) * N + sx - 1] = R_GOLD[1];
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const puff = Math.max(0, Math.sin(ph * 2.0));

    // Blit pre-baked horn shifted softly with musical breathing
    for (let y = 3; y < N - 3; y++) {
      const sy = y - bob;
      if (sy < 3 || sy >= N - 3) continue;
      const src = sy * N, dst = y * N;
      for (let x = 3; x < N - 3; x++) {
        let col = sprite[src + x];
        if (!col) continue;
        // Subtle travelling golden specular shimmer sweeping diagonally across brass!
        if (kind[src + x] === 1) {
          const band = (x + y * 0.8 - (t / 48) * 260 + 260) % 130;
          if (band < 6) col = R_BRASS[8];
          else if (band < 12) col = R_BRASS[7];
        }
        out[dst + x] = col;
      }
    }

    // Floating musical note & sparkling golden motes blooming out of the bell
    const nu = (t % 48) / 48;
    const nx1 = 128 + Math.sin(ph) * 4 + nu * 14;
    const ny1 = 56 + bob - nu * 26;
    if (nu < 0.88) putNote(nx1, ny1, 0.9 + puff * 0.15);

    const g1 = Math.max(0, Math.sin(ph * 2.0 + 0.8));
    const g2 = Math.max(0, Math.sin(ph * 2.0 + 2.9));
    const g3 = Math.max(0, Math.sin(ph * 2.0 + 4.8));
    if (g1 > 0.2) putSpark(142, 48 + bob - Math.sin(ph) * 6, 2 + g1 * 4);
    if (g2 > 0.2) putSpark(138, 92 + bob + Math.cos(ph) * 4, 1.5 + g2 * 3.5);
    if (g3 > 0.2) putSpark(48, 34 + bob, 1.5 + g3 * 3.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_french_horn_mini_hi;
},
function(){
const polished_amber_fossil_hi = (() => {
  // 葉を閉じ込めた琥珀の原石 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inside = new Uint8Array(N * N);
  const coreDist = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_AMBER = [
    hex("#4d170c"), hex("#78280e"), hex("#a64010"), hex("#cf6114"),
    hex("#eb841a"), hex("#faa628"), hex("#ffc447"), hex("#ffdf73"),
    hex("#fff0a8"), hex("#fffbe0")
  ];
  const R_LEAF = [
    hex("#1e3d21"), hex("#2e5c2b"), hex("#417d33"), hex("#5d9c3d"),
    hex("#7cb84c"), hex("#a4cf65"), hex("#cce089")
  ];
  const R_GOLD = [
    hex("#f2b632"), hex("#ffe269"), hex("#fffad4")
  ];
  const OUT_DARK = hex("#3b110d");
  const OUT_WARM = hex("#7a2d10");

  // Compute organic ancient fern leaf silhouette distance in leaf-local space
  function leafSample(x, y) {
    // Tilted diagonally upward-left inside the amber stone
    const lx = (x - 81) * 0.88 + (y - 84) * 0.47;
    const ly = -(x - 81) * 0.47 + (y - 84) * 0.88;
    // Slight graceful spine curve
    const spineX = lx + Math.sin(ly * 0.05) * 4.0;
    if (ly < -36 || ly > 37) return -1;
    // Tapered ancient fern frond with delicate serrated paired pinnae
    const t = (ly + 36) / 73; // 0=top tip, 1=stem bottom
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI) * 24.5;
    const pinnaPhase = t * 8.5;
    const pFrac = pinnaPhase - Math.floor(pinnaPhase);
    const pinna = (0.35 + 0.65 * Math.pow(Math.sin(pFrac * Math.PI), 0.72));
    const halfW = env * (t < 0.08 ? 1.0 : pinna);
    // Petiole stem at very bottom
    if (t > 0.90) {
      return Math.abs(spineX) < 1.9 ? 0.42 : -1;
    }
    const dist = halfW - Math.abs(spineX);
    if (dist < 0) return -1;
    // Crisp dark edge contour, central midrib, and lateral leaflet veins
    const midrib = Math.abs(spineX) < 1.4 ? 1 : 0;
    const vein = Math.abs(pFrac - 0.5) < 0.09 && Math.abs(spineX) > 2.0 ? 1 : 0;
    const edgeShade = clamp(dist / Math.max(1, halfW), 0, 1);
    let shade = 0.50 + (1 - t) * 0.24 + (spineX < 0 ? 0.14 : -0.10) + (edgeShade < 0.20 ? -0.32 : 0.06);
    if (midrib) shade -= 0.26;
    else if (vein) shade -= 0.16;
    return clamp(shade, 0.04, 0.96);
  }

  // Trapped prehistoric micro-bubbles floating inside resin
  const bubbles = [
    [52, 62, 4.2], [112, 70, 3.0], [108, 114, 4.8], [62, 116, 2.8],
    [98, 52, 2.2], [47, 94, 2.0], [122, 92, 2.5], [74, 44, 1.8]
  ];

  const cx = 82, cy = 83;
  const rx = 62, ry = 65;

  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const ang = Math.atan2(dy, dx);
      // Natural hand-tumbled pebble contour (smooth organic rounded cabochon)
      const wobble = 1.0 + 0.035 * Math.sin(ang * 3.0 + 0.6) + 0.024 * Math.cos(ang * 2.0 - 0.9) + 0.014 * Math.sin(ang * 5.0);
      const q = Math.hypot(dx, dy) / wobble;
      if (q > 1.0) continue;

      const idx = y * N + x;
      inside[idx] = 1;
      coreDist[idx] = q;

      // 3D hemispherical dome normal
      const nz = Math.sqrt(Math.max(0.01, 1.0 - q * q));
      const nx = dx / wobble, ny = dy / wobble;
      const ndl = clamp(-0.52 * nx - 0.64 * ny + 0.56 * nz, 0, 1);

      // Subsurface honey-amber glow: warm bright core + deep sienna upper-right/bottom rim + bottom-right caustic!
      const caustic = Math.exp(-(((dx - 0.34) * (dx - 0.34) + (dy - 0.42) * (dy - 0.42)) / 0.17));
      const flow = snoise(x * 0.055 + 2.1, y * 0.055 - 1.4) * 0.14 - 0.07;
      const micro = snoise(x * 0.19, y * 0.19) * 0.06 - 0.03;
      const swirl = Math.sin(q * 6.0 + Math.atan2(dy, dx) * 1.5 + flow * 12.0) * 0.035;

      let val = 0.72 - q * 0.44 + ndl * 0.18 + caustic * 0.36 + flow + micro + swirl;
      // Rich dark internal rim refraction hugging edge
      if (q > 0.85) val -= ((q - 0.85) / 0.15) * 0.34;
      // Subtle translucent back-lit rim glint along lower-right curve
      if (q > 0.78 && q < 0.90 && dx > 0.15 && dy > 0.15) val += 0.22;

      // Blend fossil leaf trapped deep in the glowing amber!
      const leafV = leafSample(x, y);
      if (leafV >= 0) {
        // Soft drop shadow beneath leaf onto rear amber wall
        base[idx] = pick(R_LEAF, clamp(leafV * 0.92 + caustic * 0.12, 0.06, 0.96), x, y, 0.52);
        continue;
      }
      // Subtle soft warm amber shadow offset under-right of the leaf
      if (leafSample(x - 3, y - 4) >= 0) val -= 0.16;

      // Internal trapped resin air bubbles with bright rim glints
      for (let bi = 0; bi < bubbles.length; bi++) {
        const b = bubbles[bi];
        const bdx = x - b[0], bdy = y - b[1];
        const bd = Math.hypot(bdx, bdy);
        if (bd <= b[2]) {
          if (bd > b[2] - 1.15) val = 0.18 + (bdx < 0 && bdy < 0 ? 0.65 : 0);
          else if (bdx < -0.5 && bdy < -0.5) val = 0.95;
          else val += 0.14;
        }
      }

      // Glossy top-left curved glass-like cabochon reflection streak
      const specA = Math.hypot((dx + 0.36) * 1.4, (dy + 0.42) * 1.0);
      const specCurve = Math.abs(Math.hypot(dx + 0.06, dy + 0.08) - 0.64);
      if (dx < -0.10 && dy < -0.14 && specCurve < 0.055 && specA < 0.56) {
        val = 0.96;
      } else if (dx < -0.25 && dy < -0.18 && Math.hypot(dx + 0.48, dy + 0.30) < 0.12) {
        val = 0.90;
      }

      // Tiny diagonal internal conchoidal glint lines
      const frac = Math.abs((x * 0.6 - y * 0.8) + 22);
      if (frac < 1.2 && q > 0.55 && q < 0.82 && x < 72 && y > 96) val += 0.18;

      base[idx] = pick(R_AMBER, clamp(val, 0.02, 0.99), x, y, 0.48);
    }
  }

  // Selective outline pre-baked
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (inside[i]) { sprite[i] = base[i]; continue; }
      if (inside[i - 1] || inside[i + 1] || inside[i - N] || inside[i + N]) {
        sprite[i] = y > 96 || x > 110 ? OUT_DARK : OUT_WARM;
      }
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 102 && inside[i - N] && !inside[i + N]) sprite[i] = OUT_DARK;
    }
  }

  function putSpark(sx, sy, rad) {
    sx = Math.round(sx); sy = Math.round(sy);
    const r = Math.round(rad);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) < r * 0.35 ? R_GOLD[2] : Math.abs(d) < r * 0.72 ? R_GOLD[1] : R_GOLD[0];
      if (sx + d >= 3 && sx + d <= N - 4 && sy >= 3 && sy <= N - 4) out[sy * N + sx + d] = col;
      if (sy + d >= 3 && sy + d <= N - 4 && sx >= 3 && sx <= N - 4) out[(sy + d) * N + sx] = col;
    }
    if (r >= 3) {
      out[(sy - 1) * N + sx - 1] = R_GOLD[1];
      out[(sy + 1) * N + sx + 1] = R_GOLD[1];
      out[(sy - 1) * N + sx + 1] = R_GOLD[1];
      out[(sy + 1) * N + sx - 1] = R_GOLD[1];
    }
  }

  return function(frame = 0) {
    out.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sheenPos = -110 + (t / 48) * 320;
    const pulse = 0.5 + 0.5 * Math.sin(ph);

    // Subtle slow diagonal golden subsurface light sweep inside the amber
    for (let y = 14; y < N - 14; y++) {
      const row = y * N;
      for (let x = 14; x < N - 14; x++) {
        const i = row + x;
        if (!inside[i]) continue;
        const d = Math.abs((x - 82) * 0.72 + (y - 83) * 0.69 - sheenPos * 0.55);
        if (d < 8 && coreDist[i] < 0.88) {
          if (leafSample(x, y) < 0) {
            out[i] = d < 3 ? R_AMBER[8] : R_AMBER[7];
          } else if (d < 4 && pulse > 0.35) {
            out[i] = R_LEAF[6];
          }
        }
      }
    }

    // Gentle floating golden sparkles inside & orbiting softly outside rim
    const s1 = Math.max(0, Math.sin(ph + 0.3));
    const s2 = Math.max(0, Math.sin(ph + 2.4));
    const s3 = Math.max(0, Math.sin(ph + 4.2));
    if (s1 > 0.25) putSpark(36, 46 + Math.sin(ph) * 2, 2 + s1 * 4);
    if (s2 > 0.25) putSpark(130, 56 - Math.sin(ph) * 2, 1.5 + s2 * 3.5);
    if (s3 > 0.25) putSpark(66 + Math.cos(ph) * 4, 108, 1.5 + s3 * 3);

    // Outer subtle warm glint beside top-left polish crest
    const s4 = Math.max(0, Math.sin(ph * 2.0 + 1.1));
    if (s4 > 0.4) putSpark(52, 48, 2 + s4 * 3.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polished_amber_fossil_hi;
},
function(){
const copper_kettle_whistle_hi = (() => {
  // 湯気吹く赤銅の丸いヤカン 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const zbuf = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_COPPER = [
    hex("#38151d"), hex("#5e221e"), hex("#87341f"), hex("#b04e23"),
    hex("#d46d2c"), hex("#ea9046"), hex("#f7b26d"), hex("#ffd39c"), hex("#ffedd2")
  ];
  const R_BRASS = [
    hex("#593317"), hex("#875320"), hex("#ba7d2b"), hex("#e3ad42"), hex("#ffd975"), hex("#fff2b2")
  ];
  const R_BAKELITE = [
    hex("#1c1824"), hex("#2e2938"), hex("#474154"), hex("#696278"), hex("#968fa6")
  ];
  const R_STEAM = [
    hex("#c8d6eb"), hex("#e1eaf7"), hex("#f2f6fc"), hex("#ffffff")
  ];
  const OUT_DARK = hex("#281219");
  const OUT_MID = hex("#471f1d");

  for (let i = 0; i < N * N; i++) zbuf[i] = -999;

  // 1. Curved graceful copper spout rising on the right
  const spoutPts = [];
  for (let i = 0; i <= 36; i++) {
    const u = i / 36;
    const x = 104 + Math.pow(u, 0.78) * 28 + Math.sin(u * Math.PI) * 3.5;
    const y = 104 - Math.pow(u, 1.05) * 40 - Math.sin(u * Math.PI) * 2.0;
    spoutPts.push([x, y, 10.5 - u * 4.2]);
  }
  for (let i = 0; i < spoutPts.length - 1; i++) {
    const p0 = spoutPts[i], p1 = spoutPts[i + 1];
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.max(2, Math.ceil(len * 2.5));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const cx = p0[0] + dx * f, cy = p0[1] + dy * f;
      const r = p0[2] + (p1[2] - p0[2]) * f;
      for (let t = -Math.ceil(r); t <= Math.ceil(r); t++) {
        if (Math.abs(t) > r) continue;
        const q = t / r;
        const nz = Math.sqrt(Math.max(0, 1 - q * q));
        const sx = Math.round(cx + nx * t), sy = Math.round(cy + ny * t);
        if (sx < 4 || sy < 4 || sx > N - 5 || sy > N - 5) continue;
        const dep = nz * r + 2.0;
        const idx = sy * N + sx;
        if (dep <= zbuf[idx]) continue;
        zbuf[idx] = dep;
        const ndl = clamp(-0.48 * nx * q - 0.68 * ny * q + 0.56 * nz, 0, 1);
        const spec = Math.pow(ndl, 4.0) * 0.6;
        const ham = (snoise(sx * 0.25, sy * 0.25) - 0.5) * 0.1;
        base[idx] = pick(R_COPPER, clamp(0.14 + ndl * 0.62 + spec + ham, 0.02, 0.99), sx, sy, 0.45);
      }
    }
  }
  // Spout brass whistle cap tip
  for (let dy = -6; dy <= 6; dy++) for (let dx = -8; dx <= 8; dx++) {
    const q = (dx * 0.9 + dy * 0.4) / 6.5;
    const r = (dy * 0.9 - dx * 0.4) / 3.8;
    if (q * q + r * r <= 1) {
      const sx = 132 + dx, sy = 64 + dy;
      const idx = sy * N + sx;
      zbuf[idx] = 16;
      base[idx] = pick(R_BRASS, clamp(0.35 - r * 0.4 - q * 0.15 + (r < -0.3 ? 0.28 : 0), 0.05, 0.99), sx, sy, 0.4);
    }
  }

  // 2. Round hammered copper kettle body (squat vintage dome silhouette)
  const kcx = 72, kcy = 104;
  for (let y = 66; y < 145; y++) {
    for (let x = 22; x < 126; x++) {
      const v = (y - kcy) / 36; // -1..1
      if (v < -0.96 || v > 1.0) continue;
      // Plump lower belly curving smoothly up to rounded shoulder
      const wProfile = v > 0.35
        ? 45.0 * Math.sqrt(Math.max(0, 1.0 - Math.pow((v - 0.28) / 0.72, 2.0) * 0.32))
        : 45.0 * Math.sqrt(Math.max(0, 1.0 - Math.pow((v - 0.15) / 1.12, 2.0)));
      const dx = x - kcx;
      if (Math.abs(dx) > wProfile) continue;
      const q = dx / wProfile;
      const nz = Math.sqrt(Math.max(0, 1.0 - q * q));
      const dep = nz * wProfile + 4.0;
      const idx = y * N + x;
      if (dep <= zbuf[idx]) continue;
      zbuf[idx] = dep;

      const nx = q * 0.92;
      const ny = v * 0.85;
      const nl = Math.hypot(nx, ny, nz) || 1;
      const ndl = clamp((-0.48 * nx - 0.62 * ny + 0.62 * nz) / nl, 0, 1);

      // Subtle artisanal hammered dimples
      const h1 = Math.sin(snoise(x * 0.22, y * 0.22) * 9.0) * 0.055;
      // Broad warm specular panel highlight matching copper kettle feel
      const sheen = Math.exp(-(((q + 0.42) * (q + 0.42)) / 0.05 + ((v + 0.25) * (v + 0.25)) / 0.14)) * 0.48;
      // Secondary softer right rim bounce light
      const rimR = q > 0.55 ? (q - 0.55) * 0.46 : 0;
      // Rolled copper belly groove bead
      const seam = Math.abs(v - 0.32) < 0.045 ? -0.22 : Math.abs(v - 0.27) < 0.03 ? 0.14 : 0;
      // Flat thick bottom brass-rimmed foot base
      if (v > 0.80) {
        base[idx] = pick(R_BRASS, clamp(0.18 + ndl * 0.56 + (v > 0.92 ? -0.14 : 0.1), 0.02, 0.95), x, y, 0.42);
      } else {
        base[idx] = pick(R_COPPER, clamp(0.12 + ndl * 0.62 + sheen + rimR + h1 + seam, 0.02, 0.99), x, y, 0.45);
      }
    }
  }

  // 3. Brass collar rim & domed copper lid + ebony bakelite finial knob
  for (let y = 50; y <= 76; y++) {
    for (let x = 44; x <= 102; x++) {
      const dx = (x - kcx) / 25.5;
      if (Math.abs(dx) > 1) continue;
      // Collar band
      if (y >= 68 && y <= 75) {
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx));
        const idx = y * N + x;
        zbuf[idx] = 48 + nz * 12;
        base[idx] = pick(R_BRASS, clamp(0.24 + (-0.4 * dx + 0.65 * nz) * 0.6 + (y === 70 ? 0.14 : 0), 0.04, 0.98), x, y, 0.4);
      } else if (y >= 54 && y < 68) {
        // Domed lid
        const v = (68 - y) / 14;
        if (dx * dx + v * v > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - v * v));
        const idx = y * N + x;
        zbuf[idx] = 48 + nz * 12;
        const ndl = clamp(-0.5 * dx - 0.6 * v + 0.6 * nz, 0, 1);
        base[idx] = pick(R_COPPER, clamp(0.18 + ndl * 0.65 + (Math.pow(ndl, 3.0) * 0.35), 0.02, 0.99), x, y, 0.42);
      }
    }
  }
  // Bakelite knob on top of lid
  for (let dy = -9; dy <= 7; dy++) for (let dx = -12; dx <= 12; dx++) {
    const q = (dx / 9.5) ** 2 + (dy / 5.5) ** 2;
    if (dy > 2 && Math.abs(dx) > 4.5) continue;
    if (dy <= 2 && q > 1.0) continue;
    const x = kcx + dx, y = 47 + dy;
    const idx = y * N + x;
    zbuf[idx] = 62;
    const nx = dx / 9.5, ny = dy / 5.5;
    base[idx] = pick(R_BAKELITE, clamp(0.32 - 0.35 * nx - 0.45 * ny + (q < 0.3 ? 0.2 : 0), 0.05, 0.96), x, y, 0.4);
  }

  // 4. Tall curved arched retro black handle + brass mount brackets
  for (let i = 0; i <= 140; i++) {
    const a = Math.PI + (i / 140) * Math.PI;
    const hx = kcx + Math.cos(a) * 35.5;
    const hy = 72 + Math.sin(a) * 44.5;
    const isGrip = i > 36 && i < 104;
    const r = isGrip ? 5.6 : 3.2;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > r) continue;
      const sx = Math.round(hx + dx), sy = Math.round(hy + dy);
      if (sx < 4 || sy < 4 || sx > N - 5 || sy > N - 5) continue;
      const dep = (isGrip ? 70 : 40) + Math.sqrt(Math.max(0, r * r - d * d));
      const idx = sy * N + sx;
      if (dep <= zbuf[idx]) continue;
      zbuf[idx] = dep;
      const val = clamp(0.35 - 0.32 * (dx / r) - 0.46 * (dy / r), 0.06, 0.96);
      base[idx] = pick(isGrip ? R_BAKELITE : R_BRASS, val, sx, sy, 0.4);
    }
  }
  // Handle rivets
  for (const rx of [kcx - 35, kcx + 35]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 16) {
        const x = rx + dx, y = 76 + dy;
        base[y * N + x] = pick(R_BRASS, clamp(0.4 - dx * 0.08 - dy * 0.1, 0.1, 0.95), x, y, 0.3);
      }
    }
  }

  // Selective outline pre-baked onto sprite
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (base[i]) { sprite[i] = base[i]; continue; }
      if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) {
        sprite[i] = (y > 96 || base[i - N]) ? OUT_DARK : OUT_MID;
      }
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 134 && base[i - N] && !base[i + N]) sprite[i] = OUT_DARK;
    }
  }

  function drawPuff(px, py, r) {
    const cr = Math.round(r);
    if (cr < 2) return;
    const cx = Math.round(px), cy = Math.round(py);
    for (let dy = -cr - 1; dy <= cr + 1; dy++) {
      for (let dx = -cr - 1; dx <= cr + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cr + 1) continue;
        const x = cx + dx, y = cy + dy;
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const i = y * N + x;
        if (d > cr) {
          if (!out[i]) out[i] = R_STEAM[0];
        } else {
          const val = clamp(0.68 - 0.32 * (dy / cr) - 0.16 * (dx / cr), 0.1, 0.99);
          out[i] = pick(R_STEAM, val, x, y, 0.45);
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const shake = (t % 12 < 6 ? 1 : 0) * (Math.sin(ph * 4.0) > 0 ? 1 : 0);

    for (let y = 3; y < N - 3; y++) {
      const sy = y + shake;
      if (sy < 3 || sy >= N - 3) continue;
      const src = sy * N, dst = y * N;
      for (let x = 3; x < N - 3; x++) {
        const col = sprite[src + x];
        if (col) out[dst + x] = col;
      }
    }

    // Dynamic whistling steam jet rising briskly from spout tip!
    for (let k = 0; k < 4; k++) {
      const u = ((t / 48) + k / 4) % 1.0;
      const sx = 135 + u * 8 + Math.sin(u * Math.PI * 2.5 + k) * 4.5;
      const sy = 56 - u * 44;
      const rad = Math.sin(u * Math.PI) * (5.5 + u * 5.5) + 2.0;
      if (u < 0.92) drawPuff(sx, sy, rad);
    }
    // Crisp whistle star glint at spout opening
    if (Math.sin(ph * 3.0) > 0.3) {
      const sx = 138, sy = 57 - shake;
      for (let d = -4; d <= 4; d++) {
        out[sy * N + sx + d] = R_BRASS[5];
        out[(sy + d) * N + sx] = R_BRASS[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_kettle_whistle_hi;
},
function(){
const frost_crystal_burst_hi = (() => {
  // 弾け広がる氷結晶の衝撃波 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_ICE = [
    hex("#1b437a"), hex("#2660a3"), hex("#3a83c9"), hex("#5ca9e6"),
    hex("#89ccf5"), hex("#b5e5fc"), hex("#dcf4ff"), hex("#f5fcff"), hex("#ffffff")
  ];
  const OUT_DEEP = hex("#142f5c");
  const OUT_MID = hex("#265294");

  function drawFacetShard(cx, cy, ang, len, halfW, target) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(len * 1.8);
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const w = u < 0.72 ? halfW * (0.42 + u * 0.8) : halfW * (1.0 - (u - 0.72) / 0.28);
      const ws = Math.ceil(w * 1.4);
      for (let t = -ws; t <= ws; t++) {
        if (Math.abs(t) > w) continue;
        const sx = Math.round(cx + ca * len * u + nx * t);
        const sy = Math.round(cy + sa * len * u + ny * t);
        if (sx < 6 || sy < 6 || sx > N - 7 || sy > N - 7) continue;
        const side = t < 0 ? 1 : -1;
        const ridge = 1.0 - Math.abs(t) / Math.max(0.5, w);
        // Sharp two-tone faceted crystal bevel: top-left lit, bottom-right deep ice!
        const lit = side * (-sa * 0.55 + ca * 0.45) * 0.22;
        const val = clamp(0.46 + ridge * 0.38 + u * 0.14 + lit, 0.08, 0.99);
        const i = sy * N + sx;
        const col = pick(R_ICE, val, sx, sy, 0.35);
        if (!target[i] || col > target[i]) target[i] = col;
      }
    }
  }

  // Pre-bake base symmetrical 6-point hexagonal crystal core + feathered ice arms
  const cx = 82, cy = 82;
  for (let aIdx = 0; aIdx < 6; aIdx++) {
    const ang = -Math.PI * 0.5 + (aIdx / 6) * Math.PI * 2;
    // Main spear arm
    drawFacetShard(cx, cy, ang, 54, 7.6, base);
    // Double V-shaped herringbone crystal side barbs
    const mx1 = cx + Math.cos(ang) * 26, my1 = cy + Math.sin(ang) * 26;
    drawFacetShard(mx1, my1, ang - 0.72, 23, 4.8, base);
    drawFacetShard(mx1, my1, ang + 0.72, 23, 4.8, base);

    const mx2 = cx + Math.cos(ang) * 39, my2 = cy + Math.sin(ang) * 39;
    drawFacetShard(mx2, my2, ang - 0.75, 13, 3.6, base);
    drawFacetShard(mx2, my2, ang + 0.75, 13, 3.6, base);

    // Secondary short diagonal faceted star-ray tucked between main arms
    const ang2 = ang + Math.PI / 6;
    drawFacetShard(cx, cy, ang2, 29, 4.6, base);
  }

  // Faceted hexagonal jewel core
  for (let dy = -20; dy <= 20; dy++) {
    for (let dx = -20; dx <= 20; dx++) {
      const d = Math.max(Math.abs(dx) * 0.866 + Math.abs(dy) * 0.5, Math.abs(dy));
      if (d > 16.5) continue;
      const sx = cx + dx, sy = cy + dy;
      const q = d / 16.5;
      const sector = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 6);
      const bevel = (sector === 0 || sector === 4 || sector === 5) ? 0.14 : -0.10;
      const val = clamp(0.95 - q * 0.42 + bevel + (d < 6 ? 0.25 : 0), 0.15, 0.99);
      base[sy * N + sx] = pick(R_ICE, val, sx, sy, 0.35);
    }
  }

  // Selective crisp icy-indigo outline around core crystal
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (base[i]) { sprite[i] = base[i]; continue; }
      if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) {
        sprite[i] = y > 90 ? OUT_DEEP : OUT_MID;
      }
    }
  }

  function putDiamond(px, py, r, colHi, colLo) {
    px = Math.round(px); py = Math.round(py);
    const rr = Math.round(r);
    if (rr < 1) return;
    for (let dy = -rr; dy <= rr; dy++) {
      const w = rr - Math.abs(dy);
      for (let dx = -w; dx <= w; dx++) {
        const x = px + dx, y = py + dy;
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        out[y * N + x] = (dx < 0 && dy <= 0) ? colHi : (dx + dy === 0 ? R_ICE[7] : colLo);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pulse = 1.0 + Math.sin(ph) * 0.04 + Math.sin(ph * 2.0) * 0.015;

    // Slight crystalline scale pulse keeping outer tips inside [20..144]
    for (let y = 10; y < N - 10; y++) {
      const sy = Math.round(cy + (y - cy) / pulse);
      if (sy < 10 || sy >= N - 10) continue;
      for (let x = 10; x < N - 10; x++) {
        const sx = Math.round(cx + (x - cx) / pulse);
        if (sx < 10 || sx >= N - 10) continue;
        const col = sprite[sy * N + sx];
        if (col) out[y * N + x] = col;
      }
    }

    // Crisp dotted expanding shockwave ring of icy frost beads
    const waveR = 54 + (t / 48) * 14;
    const fade = 1.0 - (t / 48);
    const dots = 24;
    for (let i = 0; i < dots; i++) {
      const a = (i / dots) * Math.PI * 2 + ph * 0.5;
      const dx = cx + Math.cos(a) * waveR;
      const dy = cy + Math.sin(a) * waveR;
      const r = (i % 2 === 0 ? 3.2 : 2.0) * (0.65 + fade * 0.55);
      if (r >= 1.2) putDiamond(dx, dy, r, R_ICE[8], i % 2 === 0 ? R_ICE[2] : R_ICE[3]);
    }

    // Bright outer twinkling frost shards
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI * 0.5 + (k / 6) * Math.PI * 2 + Math.PI / 6;
      const tw = Math.max(0, Math.sin(ph + k * 1.1));
      if (tw > 0.2) {
        const dist = 60 + tw * 6;
        putDiamond(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 1.5 + tw * 3.0, R_ICE[8], R_ICE[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_crystal_burst_hi;
}
]);
