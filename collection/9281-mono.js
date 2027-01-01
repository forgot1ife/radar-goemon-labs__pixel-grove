window.pixelBatch("9281-mono",[
function(){
const furn_cushion_pile_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N); // 0=clear 1=ink 2=paper
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const BAYER = new Float32Array(16);
  for (let i = 0; i < 16; i++) BAYER[i] = (BM[i] + 0.5) / 16;
  const LUT_SCALE = 1000;
  const LUT_N = 1200;
  const pow28Lut = new Float32Array(LUT_N);
  const pow27Lut = new Float32Array(LUT_N);
  const invPinchLut = new Float32Array(LUT_N);
  for (let i = 0; i < LUT_N; i++) {
    const t = i / LUT_SCALE;
    pow28Lut[i] = Math.pow(t, 2.8);
    pow27Lut[i] = Math.pow(t, 2.7);
    invPinchLut[i] = 1 / (1 - 0.08 * Math.exp(-t * t * 4));
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return BAYER[(y & 3) * 4 + (x & 3)]; }

  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  const dOff3 = [];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if ((dx || dy) && dx * dx + dy * dy <= 9.5) dOff3.push([dx, dy]);
  const dOff2 = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && dx * dx + dy * dy <= 4.5) dOff2.push([dx, dy]);
  function commitLayer(thick) {
    if (bx1 < bx0) return;
    const offs = thick >= 3 ? dOff3 : dOff2;
    const offLen = offs.length;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const v = layer[i];
        if (!v) continue;
        main[i] = v;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offLen; k++) {
          const xx = x + offs[k][0], yy = y + offs[k][1];
          const j = yy * S + xx;
          if (!layer[j] && xx >= 2 && yy >= 2 && xx <= S - 3 && yy <= S - 3) main[j] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      layer.fill(0, row + bx0, row + bx1 + 1);
    }
    bx0 = by0 = S;
    bx1 = by1 = 0;
  }
  function dot(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) main[yi * S + xi] = v;
  }
  function disc(cx, cy, r, v, targetMain) {
    const ri = Math.ceil(r + 0.5);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          if (targetMain) dot(x0 + dx, y0 + dy, v);
          else putL(x0 + dx, y0 + dy, v);
        }
      }
    }
  }
  function drawTassel(cx, cy, ang, len, thick) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let t = 0; t <= len; t += 0.5) {
      const r = thick * (0.6 + 0.5 * Math.sin(t / len * Math.PI));
      const px = cx + ca * t, py = cy + sa * t;
      disc(px, py, r, t > len * 0.55 ? 2 : 1, false);
    }
    commitLayer(2);
  }

  function drawCushion(cfg, sqX, sqY, dx, dy) {
    const cx = cfg.cx + dx;
    const cy = cfg.cy + dy;
    const rx = cfg.rx * sqX;
    const ry = cfg.ry * sqY;
    const invRx = 1 / rx, invRy = 1 / ry;
    const invTx = 1 / (rx * 0.34), invTy = 1 / (ry * 0.38);
    const ca = Math.cos(cfg.rot), sa = Math.sin(cfg.rot);

    // Corner tassels behind body
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const ex = sx * rx * 0.94, ey = sy * ry * 0.88;
      const wx = cx + ex * ca - ey * sa;
      const wy = cy + ex * sa + ey * ca;
      const ang = Math.atan2(sy * 0.9, sx) + cfg.rot;
      drawTassel(wx, wy, ang, cfg.tasselLen, cfg.tasselR);
    }

    const spanX = Math.ceil(rx * 1.25) + 4;
    const spanY = Math.ceil(ry * 1.25) + 4;
    const x0 = Math.max(3, Math.floor(cx - spanX)), x1 = Math.min(S - 4, Math.ceil(cx + spanX));
    const y0 = Math.max(3, Math.floor(cy - spanY)), y1 = Math.min(S - 4, Math.ceil(cy + spanY));
    const isLight = cfg.style === "light";
    const isMid = cfg.style === "mid";
    const shOffX = cfg.shOffX, shWidth = cfg.shWidth, topShadow = cfg.topShadow;
    const tuftX = cfg.tuftX, tuftY = cfg.tuftY;

    for (let y = y0; y <= y1; y++) {
      const dyc = y - cy;
      let lx = (x0 - cx) * ca + dyc * sa;
      let ly = -(x0 - cx) * sa + dyc * ca;
      const yHatch6 = (y % 6) === 0;
      const byRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++, lx += ca, ly -= sa) {
        const u = lx * invRx;
        const v = ly * invRy;
        const au0 = u < 0 ? -u : u;
        const av = v < 0 ? -v : v;
        if (au0 > 1.05 || av > 1.05) continue;
        // Plump superellipse with subtle puffed side bulge
        const vi = (av * LUT_SCALE) | 0;
        const ui = (au0 * invPinchLut[vi] * LUT_SCALE) | 0;
        if (ui >= LUT_N) continue;
        const cornerBulge = 0.14 * (u * u * v * v);
        const sd = pow28Lut[ui] + pow27Lut[vi] - cornerBulge;
        if (sd > 1.0) continue;

        const edgeDist = 1.0 - sd;
        // Button tuft dimple
        const tu = (lx - tuftX) * invTx;
        const tv = (ly - tuftY) * invTy;
        const td2 = tu * tu + tv * tv;
        const td = td2 < 1.0 ? Math.sqrt(td2) : 1.0;

        // Smooth normal-like height field
        let l = 0.56 - 0.34 * u - 0.44 * v + 0.25 * edgeDist;
        if (td < 1.0) {
          l -= (1.0 - td) * 0.32;
        }
        // Subtle fold crease shadows under overhanging upper pillow
        if (topShadow && v < -0.15) {
          const dsh = Math.abs(u - shOffX);
          if (dsh < shWidth) {
            const sh = (1 - dsh / shWidth) * clamp((-0.15 - v) / 0.65, 0, 1);
            l -= sh * 0.42;
          }
        }

        const bv = BAYER[byRow + (x & 3)];
        let ink = 0;
        if (edgeDist < 0.11 && sd > 0.72) {
          // Piped seam border along pillow rim
          ink = (v < -0.35 && u < 0.35) ? 0 : 1;
        } else if (isLight) {
          // Pale sky-cushion: snowy lit top, airy Bayer dots on shaded side & bottom
          let dark = clamp((0.64 - l) * 1.1, 0, 0.78);
          if (v > 0.42) dark += (v - 0.42) * 0.45;
          if (edgeDist < 0.18 && v < -0.25 && u < 0.45) dark = 0;
          ink = bv < dark ? 1 : 0;
          // Crisp light weave accent along bottom curve
          if (v > 0.52 && yHatch6 && bv < 0.55) ink = 1;
        } else if (isMid) {
          // Warm yellow-cushion: balanced woven tone with diagonal grain & soft shadow
          let dark = clamp((0.76 - l) * 0.92, 0.04, 0.84);
          if (l > 0.74) dark = 0.0;
          ink = bv < dark ? 1 : 0;
          if (!ink && v > 0.12 && l < 0.55 && (x + y) % 5 === 0) ink = 1;
          // Cozy curved crease highlight left-top
          if (v < -0.38 && u > -0.58 && u < 0.15 && edgeDist > 0.16 && edgeDist < 0.34) ink = 0;
        } else {
          // Deep red top cushion: rich dark cross-hatched woodcut velvet with bright glossy sheen
          let dark = clamp((0.92 - l) * 1.02, 0.28, 0.94);
          ink = bv < dark ? 1 : 0;
          if (!ink && l < 0.58 && ((x - y) & 3) === 0) ink = 1;
          // Crisp bright specular highlight arc on upper-left pillow dome
          const hu = (u + 0.38) / 0.34;
          const hv = (v + 0.42) / 0.16;
          if (hu * hu + hv * hv < 1.0 && edgeDist > 0.14) ink = 0;
          if (u > -0.72 && u < -0.56 && v > -0.25 && v < -0.05 && edgeDist > 0.16) ink = 0;
        }

        // Tuft center crease rays & soft small button dimple
        if (td < 0.14) {
          ink = 1;
        } else if (td < 0.24 && u + v < 0.05) {
          ink = 0;
        } else if (td < 0.52 && td > 0.18) {
          const ang = Math.atan2(tv, tu);
          const spoke = Math.abs(Math.sin(ang * 2.5));
          if (spoke > 0.975 && bv < 0.72) ink = 1;
        }

        // Small piping highlight dashes along top-left silhouette
        if (edgeDist > 0.08 && edgeDist < 0.16 && v < -0.45 && u > -0.65 && u < 0.5) {
          ink = 0;
        }

        putL(x, y, ink ? 1 : 2);
      }
    }
    commitLayer(3);

    // Extra crisp button gleam
    const bx = cx + tuftX * ca - tuftY * sa;
    const by = cy + tuftX * sa + tuftY * ca;
    disc(bx - 1.5, by - 1.5, 1.3, 2, true);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(xi + i, yi - 1, 1); dot(xi + i, yi + 1, 1);
      dot(xi - 1, yi + i, 1); dot(xi + 1, yi + i, 1);
    }
    dot(xi - r - 2, yi, 1); dot(xi + r + 2, yi, 1);
    dot(xi, yi - r - 2, 1); dot(xi, yi + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      dot(xi + i, yi, 2); dot(xi, yi + i, 2);
    }
    if (r >= 4) {
      dot(xi - 1, yi - 1, 2); dot(xi + 1, yi - 1, 2);
      dot(xi - 1, yi + 1, 2); dot(xi + 1, yi + 1, 2);
    }
  }

  const cBottom = {
    cx: 78, cy: 112, rx: 52, ry: 22, rot: -0.02,
    tuftX: -12, tuftY: 2, style: "light",
    tasselLen: 10, tasselR: 2.6, topShadow: true, shOffX: 0.05, shWidth: 0.92
  };
  const cMid = {
    cx: 81, cy: 79, rx: 43, ry: 21, rot: 0.04,
    tuftX: -6, tuftY: 1, style: "mid",
    tasselLen: 9, tasselR: 2.4, topShadow: true, shOffX: -0.1, shWidth: 0.85
  };
  const cTop = {
    cx: 75, cy: 44, rx: 38, ry: 21, rot: -0.08,
    tuftX: -3, tuftY: -1, style: "dark",
    tasselLen: 8, tasselR: 2.2, topShadow: false, shOffX: 0, shWidth: 0
  };

  function drawScene(t) {
    const p = t / 36 * Math.PI * 2;
    const b1 = Math.sin(p);
    const b2 = Math.sin(p - 0.65);
    const b3 = Math.sin(p - 1.3);

    // Subtle ground contact shadow oval
    for (let y = 130; y <= 141; y++) {
      for (let x = 28; x <= 128; x++) {
        const u = (x - 78) / (46 + b1 * 2);
        const v = (y - 135) / 4.8;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.78) dot(x, y, 1);
      }
    }

    drawCushion(cBottom, 1 + 0.03 * b1, 1 - 0.05 * b1, 0, Math.round(b1 * 1.4));
    drawCushion(cMid, 1 + 0.035 * b2, 1 - 0.05 * b2, Math.round(Math.sin(p) * 1.2), Math.round(b2 * 2.2));
    drawCushion(cTop, 1 + 0.04 * b3, 1 - 0.055 * b3, Math.round(Math.sin(p - 0.5) * 1.8), Math.round(b3 * 3.0));

    // Fresh cozy sparkles
    const sp1 = Math.max(0, Math.sin(p * 2 - 0.4));
    const sp2 = Math.max(0, Math.sin(p * 2 - 3.0));
    if (sp1 > 0.35) sparkle(122, 34, Math.round(2 + sp1 * 4));
    if (sp2 > 0.35) sparkle(28, 60, Math.round(2 + sp2 * 3.5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_cushion_pile_mono;
},
function(){
const furn_kotatsu_table_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildStaticTop() {
    // Ground wooden leg peek under front skirt corners
    clearL();
    for (let y = 122; y <= 134; y++) {
      for (let x = 28; x <= 42; x++) {
        putL(x, y, ((x + y) % 5 === 0) ? 2 : 1);
      }
      for (let x = 114; x <= 128; x++) {
        putL(x, y, ((x + y) % 5 === 0) ? 2 : 1);
      }
    }
    commit(base, 2);

    // Tabletop trapezoid with rounded corners & thick beveled front edge
    clearL();
    for (let y = 40; y <= 76; y++) {
      const t = clamp((y - 40) / 26, 0, 1);
      const halfW = 43 + t * 12;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const dx = Math.abs(x - 78) / halfW;
        if (y < 46 && dx > 0.72 + (y - 38) * 0.036) continue;
        if (y > 68 && dx > 0.88 + (76 - y) * 0.015) continue;
        const isFrontLip = y >= 65;
        let ink = 0;
        if (isFrontLip) {
          // Dark beveled wood side rim
          const lipV = (y - 65) / 11;
          ink = (lipV < 0.25) ? 0 : (bayer(x, y) < 0.62 + lipV * 0.25 ? 1 : 0);
        } else {
          // Sunlit wood grain tabletop
          const grainWave = Math.sin(x * 0.08 + y * 0.55) + Math.sin(x * 0.03 - y * 0.25) * 0.6;
          const dark = 0.08 + (y - 38) * 0.008 + (dx * dx) * 0.22;
          ink = bayer(x, y) < dark ? 1 : 0;
          if (Math.abs(grainWave) < 0.14 && (y % 4 === 0 || (x + y) % 9 < 2)) ink = 1;
          // Crisp bright sheen along top-left & lip crease
          if (y === 41 || y === 64) ink = 0;
          // Basket contact shadow
          const bu = (x - 78) / 29, bv = (y - 52) / 9;
          if (bu * bu + bv * bv < 1.0) ink = (bayer(x, y) < 0.72) ? 1 : 0;
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Mikan basket back rim behind oranges
    clearL();
    for (let y = 30; y <= 46; y++) {
      for (let x = 51; x <= 105; x++) {
        const u = (x - 78) / 27, v = (y - 38) / 8;
        if (u * u + v * v <= 1.0 && v < 0.2) putL(x, y, 1);
      }
    }
    commit(base, 1);

    // Small plump mikan oranges nestled inside
    const oranges = [
      [66, 36, 9.2],
      [90, 36, 9.2],
      [78, 30, 10.2],
      [59, 43, 8.6],
      [97, 43, 8.6],
      [78, 42, 9.8]
    ];
    for (const [ox, oy, r] of oranges) {
      clearL();
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = (dx * dx + dy * dy) / (r * r);
          if (d2 > 1.0) continue;
          const u = dx / r, v = dy / r;
          const z = Math.sqrt(Math.max(0, 1 - d2));
          const l = clamp(0.18 + 0.88 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), 0, 1);
          let ink = bayer(ox + dx, oy + dy) < (0.76 - l * 0.72) ? 1 : 0;
          // Citrus skin dimple texture
          if (!ink && hash((ox + dx) >> 1, (oy + dy) >> 1) > 0.90 && d2 < 0.85) ink = 1;
          // Crisp shiny white spot
          if ((u + 0.36) * (u + 0.36) + (v + 0.38) * (v + 0.38) < 0.14) ink = 0;
          putL(ox + dx, oy + dy, ink ? 1 : 2);
        }
      }
      commit(base, 2);
      // Tiny star calyx on crown
      dot(base, ox, oy - r * 0.55, 1);
      dot(base, ox - 1, oy - r * 0.55, 1);
      dot(base, ox + 1, oy - r * 0.55, 1);
      dot(base, ox, oy - r * 0.55 - 1, 1);
      // Little green leaf on topmost mikan
      if (oy === 30) {
        clearL();
        for (let i = 0; i < 11; i++) {
          const lx = ox + 2 + i * 0.9;
          const ly = oy - 9 - Math.sin(i / 10 * Math.PI) * 3.5;
          putL(lx, ly, 1);
          putL(lx, ly + 1, i % 3 === 0 ? 2 : 1);
          putL(lx, ly + 2, 2);
        }
        commit(base, 1);
      }
    }

    // Woven bamboo basket front bowl
    clearL();
    for (let y = 39; y <= 57; y++) {
      const v = (y - 39) / 18;
      const halfW = 27 - v * 6.5;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        if (y > 53 && Math.abs(u) > 0.82 - (y - 53) * 0.08) continue;
        // Over-under woven grid
        const row = Math.floor((y - 39) / 3);
        const col = Math.floor((x + (row % 2) * 3) / 6);
        const cellX = ((x + (row % 2) * 3) % 6 + 6) % 6;
        const cellY = (y - 39) % 3;
        let ink = 0;
        if (y <= 41) {
          // Rim braid
          ink = ((x + y) % 4 < 2) ? 1 : 0;
        } else {
          if (cellY === 2) ink = 1;
          else if (cellX === 0) ink = 1;
          else if (u > 0.35 || v > 0.72) ink = bayer(x, y) < 0.55 ? 1 : 0;
          else if ((col + row) % 2 === 0 && cellY === 0) ink = 0;
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 2);
  }

  function drawFuton(t) {
    const p = t / 36 * Math.PI * 2;
    const sway = Math.sin(p) * 2.2;
    const puff = Math.sin(p * 2) * 1.1;

    clearL();
    for (let y = 66; y <= 130; y++) {
      const v = (y - 66) / 64;
      // Soft draped flare with wavy folds
      const waveShift = sway * v * v;
      const baseW = 49 + Math.pow(v, 0.72) * 10 + puff * Math.sin(v * Math.PI);
      const xL = Math.round(78 - baseW + waveShift);
      const xR = Math.round(78 + baseW + waveShift);

      for (let x = xL; x <= xR; x++) {
        const u = (x - (78 + waveShift)) / baseW;
        // Pleat scalloped bottom hem
        const pleat = Math.sin(u * Math.PI * 3.5 + Math.sin(p) * 0.25);
        const hemY = 122 + pleat * 4.2 + (1 - u * u) * 2.6;
        if (y > hemY) continue;
        // Gentle rounded top shoulder tuck under table lip
        const topDip = Math.abs(u) > 0.85 ? (Math.abs(u) - 0.85) * 22 : 0;
        if (y < 67 + topDip) continue;

        // Cloth fold shading
        const foldShade = -pleat * 0.28 + Math.abs(u) * 0.22;
        const underLip = y < 74 ? (74 - y) * 0.08 : 0;

        // Authentic plaid check warped along pleats!
        const wx = (x - 78 - waveShift) + pleat * 2.8 + u * v * 9;
        const wy = (y - 66) + Math.abs(u) * 2.0;
        const gx = ((wx % 18) + 18) % 18;
        const gy = ((wy % 18) + 18) % 18;
        const isStripeX = gx < 3 || (gx > 8 && gx < 10);
        const isStripeY = gy < 3 || (gy > 8 && gy < 10);

        let ink = 0;
        if (isStripeX && isStripeY) {
          // Crisp intersection diamond highlight
          ink = 0;
        } else if (isStripeX || isStripeY) {
          // Bright crisp woven check stripe (stippled slightly in deep folds)
          ink = bayer(x, y) < (0.14 + underLip + Math.max(0, foldShade * 0.7)) ? 1 : 0;
        } else {
          // Deep cozy red-analog wool cloth field
          const dense = clamp(0.76 + foldShade * 0.55 + underLip, 0.58, 0.96);
          ink = bayer(x, y) < dense ? 1 : 0;
          // Subtle diagonal wool twill texture
          if (!ink && ((x + y) % 4 === 0)) ink = 1;
        }

        // Cream stitched trim band along lower hem
        if (y > hemY - 5 && y <= hemY - 2) {
          ink = ((x + Math.round(pleat)) % 4 < 2) ? 0 : 1;
        } else if (y > hemY - 2) {
          ink = 1;
        }
        // Highlighted soft fold ridge
        if (pleat > 0.78 && v > 0.14 && y < hemY - 6 && bayer(x, y) < 0.28) ink = 0;

        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(main, 3);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(main, xi + i, yi - 1, 1); dot(main, xi + i, yi + 1, 1);
      dot(main, xi - 1, yi + i, 1); dot(main, xi + 1, yi + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(main, xi + i, yi, 2); dot(main, xi, yi + i, 2);
    }
    dot(main, xi - r - 2, yi, 1); dot(main, xi + r + 2, yi, 1);
    dot(main, xi, yi - r - 2, 1); dot(main, xi, yi + r + 2, 1);
  }

  buildStaticTop();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    // Ground contact shadow first
    for (let y = 126; y <= 137; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 52, v = (y - 131.5) / 4.4;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.75) dot(main, x, y, 1);
      }
    }
    // Draw animated futon draped beneath tabletop overhang
    drawFuton(t);
    // Stamp static tabletop & mikan basket crisp on top
    for (let i = 0; i < N; i++) {
      if (base[i]) {
        // Keep legs behind futon (only copy tabletop y < 79)
        const y = (i / S) | 0;
        if (y < 78 || !main[i]) main[i] = base[i];
      }
    }

    // Mikan glossy gleam twinkle
    const p = t / 36 * Math.PI * 2;
    const g1 = Math.max(0, Math.sin(p * 2));
    const g2 = Math.max(0, Math.sin(p * 2 - 2.4));
    if (g1 > 0.3) sparkle(73, 25, Math.round(2 + g1 * 3.5));
    if (g2 > 0.35) sparkle(91, 33, Math.round(2 + g2 * 2.8));

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_kotatsu_table_mono;
},
function(){
const app_oven_toaster_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy) { return (((x * dx + y * dy) % gap) + gap) % gap === 0; }
  function rrectSD(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildBody() {
    // Contact shadow
    for (let y = 128; y <= 139; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 54, v = (y - 133) / 4.5;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }
    // Stubby retro feet
    for (const fx of [36, 120]) {
      clearL();
      for (let y = 119; y <= 132; y++) {
        const w = y > 128 ? 6 : 8;
        for (let x = fx - w; x <= fx + w; x++) {
          putL(x, y, (x < fx - 2 && y < 126) ? 2 : 1);
        }
      }
      commit(base, 2);
    }

    // Main rounded retro red-analog toaster body
    clearL();
    for (let y = 30; y <= 125; y++) {
      for (let x = 18; x <= 138; x++) {
        const d = rrectSD(x, y, 78, 78, 59, 46, 20);
        if (d > 0) continue;
        // Classic retro dome enamel: rich dark cross-hatch shading + crisp white chrome specular
        const u = (x - 78) / 59;
        const v = (y - 78) / 46;
        let dark = 0.62 + v * 0.24 + Math.max(0, u) * 0.16;
        if (y < 44) dark -= (44 - y) * 0.04;
        let ink = bayer(x, y) < clamp(dark, 0.22, 0.94) ? 1 : 0;
        if (!ink && y > 48 && hatch(x, y, 4, 1, -1)) ink = 1;
        // Crisp bright white top gloss arch & corner highlight
        if (y >= 34 && y <= 39 && x >= 34 && x <= 118 && d < -3.5) ink = 0;
        if (y >= 40 && y <= 43 && x >= 28 && x <= 48 && d < -3.5) ink = 0;
        // Side vent panel contour bevel
        if (x >= 111 && x <= 113 && y >= 48 && y <= 112) ink = 1;
        if (x === 114 && y >= 50 && y <= 110) ink = 0;
        // Bottom chrome trim strip
        if (y >= 114 && y <= 117 && d < -4) ink = 0;
        else if (y > 117 && y <= 121 && d < -4) ink = 1;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Chrome bezel frame around door pane
    clearL();
    for (let y = 47; y <= 111; y++) {
      for (let x = 26; x <= 110; x++) {
        const d = rrectSD(x, y, 68, 79, 41, 31, 10);
        if (d > 0) continue;
        // White metallic rim frame with lower shadow edge
        const ink = (y > 106 || (x > 105 && y > 62)) && bayer(x, y) < 0.55 ? 1 : 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 2);

    // Thick brushed handle bar above door pane
    clearL();
    for (let y = 46; y <= 53; y++) {
      for (let x = 36; x <= 100; x++) {
        const d = rrectSD(x, y, 68, 49.5, 31, 3.2, 2.5);
        if (d > 0) continue;
        putL(x, y, y <= 48 ? 2 : (bayer(x, y) < 0.65 ? 1 : 2));
      }
    }
    commit(base, 2);

    // Right control panel dials (temperature & timer)
    for (const [cy, ang] of [[68, -0.7], [93, 0.9]]) {
      clearL();
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const r2 = dx * dx + dy * dy;
          if (r2 > 81) continue;
          const rim = r2 > 54;
          let ink = rim ? (dy > 3 ? 1 : 0) : (bayer(124 + dx, cy + dy) < 0.72 ? 1 : 0);
          if (!rim && dx < -1 && dy < -1 && r2 < 38) ink = 0;
          putL(124 + dx, cy + dy, ink ? 1 : 2);
        }
      }
      commit(base, 2);
      // Pointer tick line
      for (let k = 1; k <= 6; k++) {
        const px = Math.round(124 + Math.cos(ang) * k);
        const py = Math.round(cy + Math.sin(ang) * k);
        dot(base, px, py, 2);
      }
    }
    // Tiny dial dot ticks around top dial
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.65;
      dot(base, Math.round(124 + Math.cos(a) * 11), Math.round(68 + Math.sin(a) * 11), 2);
    }
  }

  function drawWindowAndToast(t) {
    const p = t / 36 * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(p); // warm pulsing heater glow

    // Dark recessed glowing interior
    for (let y = 55; y <= 104; y++) {
      for (let x = 32; x <= 104; x++) {
        const d = rrectSD(x, y, 68, 79.5, 35, 24, 6);
        if (d > 0) continue;
        // Distance to top & bottom quartz heating elements
        const dTopTube = Math.abs(y - 60);
        const dBotTube = Math.abs(y - 99);
        const nearTube = Math.min(dTopTube, dBotTube);
        // Radiating light intensity inside oven
        const radial = Math.max(0, 1 - nearTube / (15 + glow * 8));
        const pulseInk = clamp(0.92 - radial * (0.62 + glow * 0.3), 0.08, 0.94);
        let ink = bayer(x, y) < pulseInk ? 1 : 0;
        // Crisp glowing heater rods themselves
        if (nearTube <= 2 && x >= 36 && x <= 100) {
          ink = (nearTube === 0 || (nearTube === 1 && glow > 0.25)) ? 0 : 1;
        }
        dot(main, x, y, ink ? 1 : 2);
      }
    }

    // Two slices of toasted bread sitting on wire rack
    const drawSlice = (cx, cy, tilt) => {
      clearL();
      for (let y = cy - 17; y <= cy + 16; y++) {
        for (let x = cx - 15; x <= cx + 15; x++) {
          const lx = x - cx, ly = y - cy;
          const u = (lx + ly * tilt) / 13.5;
          const v = ly / 14.5;
          // Iconic arched bread loaf top + flat bottom slice
          const isCrown = v < -0.15;
          const halfW = isCrown ? 1.0 + 0.14 * Math.sin((v + 1) * 2.5) : 0.90;
          if (Math.abs(u) > halfW || v > 0.96 || v < -1.04) continue;
          if (v < -0.78 && Math.abs(u) > Math.sqrt(Math.max(0, 1 - Math.pow((v + 0.45) / 0.62, 2))) * 1.1) continue;

          const crust = Math.abs(u) > halfW - 0.18 || v < -0.82 || v > 0.78;
          let ink = 0;
          if (crust) {
            ink = bayer(x, y) < (0.76 - glow * 0.18) ? 1 : 0;
          } else {
            // Soft toasted bread center brightening with heater glow!
            const centerLit = clamp(0.10 + (Math.abs(u) * 0.24) + (v + 0.4) * 0.18 - glow * 0.12, 0.0, 0.55);
            ink = bayer(x, y) < centerLit ? 1 : 0;
            // Subtle toast crumb specks
            if (!ink && (x * 7 + y * 13) % 23 === 0) ink = 1;
          }
          putL(x, y, ink ? 1 : 2);
        }
      }
      commit(main, 2);
    };

    drawSlice(52, 82, 0.06);
    drawSlice(84, 83, -0.05);

    // Metal horizontal grill rack bars in front of toast bottom
    for (const ry of [92, 95]) {
      for (let x = 33; x <= 103; x++) {
        dot(main, x, ry, 1);
      }
      for (let x = 34; x <= 102; x += 6) {
        dot(main, x, ry - 1, 2);
      }
    }

    // Crisp diagonal glass reflection streak across door pane
    for (let y = 57; y <= 98; y++) {
      const gx = 40 + (y - 57) * 0.65;
      if (y % 5 !== 0) {
        dot(main, Math.round(gx), y, 2);
        dot(main, Math.round(gx) + 1, y, 2);
      }
    }

    // Pulsing timer indicator lamp on control panel
    const lampX = 124, lampY = 109;
    const lr = glow > 0.45 ? 4 : 3;
    for (let dy = -lr - 1; dy <= lr + 1; dy++) {
      for (let dx = -lr - 1; dx <= lr + 1; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= (lr + 1) * (lr + 1)) {
          dot(main, lampX + dx, lampY + dy, d2 <= (lr - 1) * (lr - 1) ? 2 : 1);
        }
      }
    }
    if (glow > 0.65) {
      // Crisp radial glint on glowing lamp
      for (let i = -5; i <= 5; i++) {
        if (Math.abs(i) > 2) {
          dot(main, lampX + i, lampY, 2);
          dot(main, lampX, lampY + i, 2);
        }
      }
    }
    // Warm rising heat shimmer lines above top of toaster
    for (let k = 0; k < 2; k++) {
      const baseX = k === 0 ? 52 : 84;
      const shift = (t + k * 18) % 36;
      const alpha = Math.sin(shift / 36 * Math.PI);
      const len = Math.round(alpha * 10);
      for (let i = 0; i < len; i++) {
        const wx = baseX + Math.round(Math.sin((i + shift * 0.5) * 0.6) * 2.2);
        const wy = 26 - Math.round(shift * 0.35) - i;
        if (wy > 6) {
          dot(main, wx - 1, wy, 1);
          dot(main, wx, wy, 2);
          dot(main, wx + 1, wy, 1);
        }
      }
    }
  }

  buildBody();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.set(base);
    drawWindowAndToast(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_oven_toaster_mono;
},
function(){
const app_blender_mixer_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildStatic() {
    // Contact shadow
    for (let y = 132; y <= 142; y++) {
      for (let x = 34; x <= 122; x++) {
        const u = (x - 78) / 42, v = (y - 137) / 4.2;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }
    // Right glass pitcher C-handle
    clearL();
    for (let y = 36; y <= 84; y++) {
      const v = (y - 60) / 24;
      const archX = 114 + Math.cos(v * Math.PI * 0.5) * 14;
      for (let x = 104; x <= Math.round(archX); x++) {
        if (x < archX - 7.5 && y > 44 && y < 76) continue;
        const edge = x > archX - 2.8 ? 2 : 1;
        putL(x, y, bayer(x, y) < (edge === 2 ? 0.15 : 0.72) ? 1 : 2);
      }
    }
    commit(base, 2);

    // Tapered white motor base with feet
    clearL();
    for (let y = 92; y <= 135; y++) {
      const v = (y - 92) / 43;
      const halfW = 24 + v * 15;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        if (y > 130 && Math.abs(x - 78) < 20) continue;
        const u = (x - 78) / halfW;
        // Clean snowy white body curving gracefully to cool mid-dither on right
        let dark = clamp(0.03 + Math.pow(Math.max(0, u + 0.18), 1.7) * 0.68, 0, 0.75);
        if (y > 125) dark += 0.25;
        if (y < 97) dark += 0.16;
        let ink = bayer(x, y) < dark ? 1 : 0;
        // Crisp bright white vertical sheen on left
        if (u > -0.68 && u < -0.32 && y > 98 && y < 126) ink = 0;
        // Dark base collar seam
        if (y >= 92 && y <= 94) ink = 1;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Control dial housing & rotary knob on front face
    clearL();
    for (let y = 104; y <= 125; y++) {
      for (let x = 60; x <= 96; x++) {
        if (Math.abs(x - 78) + Math.abs(y - 114.5) > 22) continue;
        putL(x, y, (y < 107 || x < 63) ? 2 : (bayer(x, y) < 0.7 ? 1 : 2));
      }
    }
    commit(base, 2);
    // Chunky round dial button
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 36) {
          dot(base, 72 + dx, 114 + dy, d2 < 16 && dx < 1 && dy < 1 ? 2 : 1);
        }
      }
    }
    // Small speed indicator bars
    for (const [bx, by] of [[85, 110], [85, 115], [85, 120]]) {
      dot(base, bx, by, 2); dot(base, bx + 1, by, 2); dot(base, bx + 2, by, 2);
    }

    // Dark collar ring holding glass jar
    clearL();
    for (let y = 85; y <= 94; y++) {
      for (let x = 51; x <= 105; x++) {
        const u = (x - 78) / 27;
        const ink = (y === 88 && u < 0.35) ? 0 : (bayer(x, y) < 0.85 ? 1 : 0);
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 2);

    // Tall transparent glass jar body outline base (interior filled per frame)
    clearL();
    for (let y = 27; y <= 86; y++) {
      const v = (y - 27) / 59;
      const halfW = 35 - v * 11;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        putL(x, y, 2);
      }
    }
    commit(base, 3);

    // Dark domed lid + top cap
    clearL();
    for (let y = 14; y <= 31; y++) {
      const halfW = y < 20 ? 11 : y < 24 ? 32 : 38;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        if (y < 20 && Math.abs(x - 78) > 10 - (18 - y) * 0.2) continue;
        const u = (x - 78) / halfW;
        let ink = bayer(x, y) < (0.82 + u * 0.14) ? 1 : 0;
        if (y >= 24 && y <= 26 && u > -0.7 && u < 0.1) ink = 0;
        if (y >= 16 && y <= 18 && u < 0.0) ink = 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 2);
  }

  function drawSwirl(t) {
    const p = t / 24 * Math.PI * 2;
    // Render swirling fruit juice inside pitcher
    for (let y = 32; y <= 84; y++) {
      const v = (y - 27) / 59;
      const halfW = 34 - v * 11 - 2;
      const waveTop = 40 + Math.sin(p) * 2.5;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        // Swirling splash crown crest at liquid surface
        const crest = Math.sin(u * 4.2 + p) * 5.2 + Math.cos(u * 2.6 - p * 2) * 2.8;
        if (y < waveTop + crest) {
          // Empty upper glass with light specular sheen
          let ink = 0;
          if (Math.abs(u + 0.66) < 0.12) ink = 0;
          else if (Math.abs(u - 0.72) < 0.14 && bayer(x, y) < 0.35) ink = 1;
          dot(main, x, y, ink ? 1 : 2);
          continue;
        }
        // Rich swirling orange-juice vortex bands with high-contrast 1-bit readability
        const swirl = Math.sin((y - 44) * 0.24 + u * 4.2 - p * 2);
        const depth = clamp((y - 42) / 40, 0, 1);
        let dark = 0.56 + depth * 0.24 + swirl * 0.28 + Math.max(0, u) * 0.14;
        // Crisp bright white surface foam crest lip
        if (y < waveTop + crest + 3.6) dark = 0.10;
        // Bold curling white funnel vortex ribbon & deep shadow trough
        const ribbon = Math.sin(u * 2.8 + (y - 44) * 0.19 - p);
        if (Math.abs(ribbon) < 0.15 && depth > 0.12) dark = 0.06;
        else if (ribbon > 0.65 && depth > 0.15) dark = 0.90;

        let ink = bayer(x, y) < clamp(dark, 0, 0.95) ? 1 : 0;
        // Crisp left vertical glass highlight streak
        if (u > -0.82 && u < -0.66) ink = 0;
        if (Math.abs(u + 0.82) < 0.04) ink = 1;
        // Measurement tick marks right side of jar
        if (u > 0.62 && u < 0.85 && (y % 10 === 0)) ink = 1;
        dot(main, x, y, ink ? 1 : 2);
      }
    }

    // Floating swirling bubbles / droplets inside & above crest
    for (let i = 0; i < 6; i++) {
      const ang = p + i * 1.05;
      const bx = Math.round(78 + Math.cos(ang) * (10 + (i % 3) * 5));
      const by = Math.round(48 + Math.sin(ang * 2) * 9 + (i % 2) * 14);
      const r = i % 3 === 0 ? 3 : 2;
      for (let dy = -r - 1; dy <= r + 1; dy++) {
        for (let dx = -r - 1; dx <= r + 1; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1) * (r + 1)) {
            dot(main, bx + dx, by + dy, d2 <= (r - 0.8) * (r - 0.8) ? 2 : 1);
          }
        }
      }
    }
    // Crisp dark metal blade tip glimpse at bottom vortex
    dot(main, 78, 82, 1); dot(main, 77, 81, 1); dot(main, 79, 81, 1);
    const bladeW = Math.round(6 + Math.abs(Math.cos(p * 2)) * 8);
    for (let dx = -bladeW; dx <= bladeW; dx++) dot(main, 78 + dx, 83, 1);
  }

  buildStatic();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    main.set(base);
    drawSwirl(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_blender_mixer_mono;
},
function(){
const app_vacuum_canister_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy) { return (((x * dx + y * dy) % gap) + gap) % gap === 0; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }
  function cubic(p0, p1, p2, p3, u) {
    const v = 1 - u;
    return [
      v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
      v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]
    ];
  }

  function buildStatic() {
    // Contact shadow along floor line
    for (let y = 117; y <= 129; y++) {
      for (let x = 22; x <= 136; x++) {
        const u = (x - 79) / 56, v = (y - 123) / 4.8;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.68) dot(base, x, y, 1);
      }
    }

    // Wand shaft connecting flexible hose to suction head
    clearL();
    for (let k = 0; k <= 50; k++) {
      const f = k / 50;
      const wx = 48 - f * 9;
      const wy = 72 + f * 35;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 14) {
            putL(wx + dx, wy + dy, dx < 0 ? 2 : (bayer(wx + dx, wy + dy) < 0.72 ? 1 : 2));
          }
        }
      }
    }
    commit(base, 2);

    // Wide suction nozzle head on the left
    clearL();
    for (let y = 104; y <= 121; y++) {
      for (let x = 20; x <= 57; x++) {
        const u = (x - 38.5) / 18.5;
        const v = (y - 112.5) / 8.5;
        // Sloped wedge profile
        if (y < 105 + Math.max(0, -u - 0.1) * 9) continue;
        if (y > 120 && Math.abs(u) > 0.92) continue;
        let ink = 0;
        if (y > 116) ink = 1; // dark brush strip under head
        else if (y < 109 && u < 0.6) ink = 0;
        else ink = bayer(x, y) < (0.62 + u * 0.18 + v * 0.16) ? 1 : 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Ribbed accordion hose arching over top
    clearL();
    const steps = 95;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const pt = cubic([48, 72], [44, 24], [88, 22], [93, 74], u);
      const pt2 = cubic([48, 72], [44, 24], [88, 22], [93, 74], Math.min(1, u + 0.01));
      const tx = pt2[0] - pt[0], ty = pt2[1] - pt[1];
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len, ny = tx / len;
      const rib = (i % 5 < 2) ? 1 : 0;
      const rad = rib ? 7.6 : 6.4;
      for (let w = -rad; w <= rad; w += 0.5) {
        const px = pt[0] + nx * w, py = pt[1] + ny * w;
        let ink = rib ? (w > -2.5 ? 2 : 1) : 1;
        if (w > 2.2) ink = 1;
        putL(px, py, ink);
      }
    }
    commit(base, 2);

    // Front-top carry handle arch on canister body
    clearL();
    for (let y = 62; y <= 76; y++) {
      for (let x = 94; x <= 122; x++) {
        const u = (x - 108) / 14, v = (y - 72) / 9;
        const d = u * u + v * v;
        if (d <= 1.0 && d >= 0.35 && y <= 73) {
          putL(x, y, y < 67 ? 2 : 1);
        }
      }
    }
    commit(base, 2);

    // Rounded retro red-analog canister body
    clearL();
    for (let y = 67; y <= 116; y++) {
      for (let x = 67; x <= 136; x++) {
        const u = (x - 102) / 34;
        const v = (y - 92) / 24;
        // Asymmetric streamlined rounded dome
        const d = Math.pow(Math.abs(u), 2.3) + Math.pow(Math.abs(v), 2.3);
        if (d > 1.0) continue;
        // Subtle lower flat bumper curve
        if (y > 113 && Math.abs(u) > 0.72) continue;
        let dark = 0.45 + v * 0.36 + u * 0.14;
        // Dark bumper strip along bottom
        if (y > 106) dark = 0.90;
        let ink = bayer(x, y) < clamp(dark, 0.18, 0.95) ? 1 : 0;
        if (!ink && y > 82 && y <= 106 && hatch(x, y, 4, 1, -1)) ink = 1;
        // Crisp glossy curved white specular dome highlight
        const hu = (u + 0.25) / 0.42, hv = (v + 0.48) / 0.22;
        if (hu * hu + hv * hv < 1.0) ink = 0;
        // Hose port socket on nose
        const pu = (x - 86) / 7, pv = (y - 80) / 6;
        if (pu * pu + pv * pv < 1.0) ink = 1;
        // Power button dot
        if ((x - 109) * (x - 109) + (y - 79) * (y - 79) <= 10) ink = 2;
        putL(x, y, ink === 2 ? 2 : (ink ? 1 : 2));
      }
    }
    commit(base, 3);

    // Big side wheel with crisp hubcap star
    clearL();
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 169) continue;
        let ink = 1;
        if (d2 < 68 && d2 > 22) ink = ((dx * dy > 0) && bayer(120 + dx, 108 + dy) < 0.35) ? 1 : 2;
        else if (d2 <= 22) ink = 1;
        else if (dx < -4 && dy < -4 && d2 > 110) ink = 2;
        putL(120 + dx, 108 + dy, ink ? 1 : 2);
      }
    }
    commit(base, 2);

    // Small front caster wheel
    clearL();
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 36) putL(78 + dx, 115 + dy, dx * dx + dy * dy < 9 ? 2 : 1);
      }
    }
    commit(base, 2);
  }

  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    if (r <= 1) {
      dot(main, xi, yi, 2);
      dot(main, xi - 1, yi, 1); dot(main, xi + 1, yi, 1);
      dot(main, xi, yi - 1, 1); dot(main, xi, yi + 1, 1);
      return;
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(main, xi + i, yi - 1, 1); dot(main, xi + i, yi + 1, 1);
      dot(main, xi - 1, yi + i, 1); dot(main, xi + 1, yi + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(main, xi + i, yi, 2); dot(main, xi, yi + i, 2);
    }
    dot(main, xi - r - 2, yi, 1); dot(main, xi + r + 2, yi, 1);
    dot(main, xi, yi - r - 2, 1); dot(main, xi, yi + r + 2, 1);
  }

  buildStatic();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const bob = (t % 6 === 0 || t % 6 === 1) ? -1 : 0;

    main.fill(0);
    // Subtle motor hum shift on right canister only
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const sy = (x >= 62 && y >= 62 && y <= 118) ? y - bob : y;
        if (sy >= 0 && sy < S) {
          const v = base[sy * S + x];
          if (v) main[y * S + x] = v;
        }
      }
    }

    // Suction air-stream dashes & tiny sparkling dust stars drawn briskly into left nozzle!
    for (let i = 0; i < 4; i++) {
      const f = ((t + i * 9) % 36) / 36; // 0 = far left, 1 = inside nozzle mouth
      const ease = f * f;
      const sx = 8 + ease * 26;
      const sy = 96 + (i % 2 === 0 ? -12 : 12) * (1 - ease) + Math.sin(f * Math.PI * 2 + i) * 3;
      const r = f < 0.72 ? (i % 2 === 0 ? 3 : 2) : 1;
      if (f > 0.06 && f < 0.96) sparkle(sx, sy, r);
    }

    // Crisp suction motion streaks near nozzle mouth
    for (let k = 0; k < 2; k++) {
      const phase = ((t * 2 + k * 14) % 24) / 24;
      const lx = Math.round(10 + phase * 14);
      const ly = 111 + k * 5;
      for (let i = 0; i < 6; i++) {
        dot(main, lx + i, ly - 1, 1);
        dot(main, lx + i, ly, 2);
        dot(main, lx + i, ly + 1, 1);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_vacuum_canister_mono;
},
function(){
const app_iron_steam_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildIron() {
    // Sleek cordless steam iron facing left with hollow handle arch
    clearL();
    for (let y = 34; y <= 98; y++) {
      for (let x = 18; x <= 136; x++) {
        const t = clamp((x - 18) / 118, 0, 1);
        // Smoothly sloping front nose rising gently toward rounded rear heel arch
        const backDrop = t > 0.72 ? Math.pow((t - 0.72) / 0.28, 2) * 18 : 0;
        const topCurve = 93 - Math.pow(t, 0.56) * 53 + backDrop;
        if (y < topCurve) continue;
        // Slightly curved heel back edge
        if (x > 130 + (y - 60) * 0.14) continue;
        // Flat base line along y = 96
        if (y > 96) continue;

        // Cut hollow handle grip opening in upper arch!
        const hx = (x - 84) / 29;
        const hy = (y - 61) / 11;
        const holeSlope = hy - (hx * 0.42);
        if (y >= 49 && y <= 76 && hx * hx * 1.15 + holeSlope * holeSlope * 1.55 < 0.72) continue;

        let ink = 0;
        if (y >= 89) {
          // Polished metal soleplate along bottom
          ink = (y >= 94 || y === 89) ? 1 : (bayer(x, y) < (x % 14 < 5 ? 0.0 : 0.45) ? 1 : 0);
          // Steam vent ticks
          if (y === 95 && x % 14 === 0 && x > 30 && x < 120) ink = 2;
        } else if (x > 119 || (y < 46 && x > 92)) {
          // Dark rear grip heel & handle bridge top edge
          const u = (x - 110) / 26;
          ink = bayer(x, y) < clamp(0.65 + u * 0.25, 0.35, 0.92) ? 1 : 0;
          if (y < topCurve + 4 && x > 50 && x < 122) ink = 0;
        } else if (y >= 73 && x >= 44 && x <= 116) {
          // Airy white main body housing with gentle bottom shading
          const v = (y - 73) / 16;
          ink = bayer(x, y) < (v * 0.22 + Math.max(0, (x - 90) / 40) * 0.22) ? 1 : 0;
          // Recessed water reservoir sight panel on side
          if (y >= 76 && y <= 86 && x >= 52 && x <= 104) {
            if (y === 76 || y === 86 || x === 52 || x === 104) ink = 1;
            else if (y >= 81) {
              // Water fill tone inside tank
              ink = bayer(x, y) < 0.32 ? 1 : 0;
            } else {
              ink = 0;
            }
          }
        } else {
          // Pale sky-blue analog sloped outer body nose & upper arch
          const dTop = y - topCurve;
          let dark = 0.24 + (x / 136) * 0.22 + clamp(dTop / 28, 0, 0.25);
          if (dTop < 4.5) dark = 0.0; // crisp snowy sunlit ridge
          ink = bayer(x, y) < dark ? 1 : 0;
          // Crisp decorative trim line separating nose & white lower skirt
          if (Math.abs(y - (84 - (x - 18) * 0.09)) < 1.3 && x < 118) ink = 1;
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Inner dark contour line around handle cutout opening for depth
    for (let y = 47; y <= 78; y++) {
      for (let x = 52; x <= 116; x++) {
        if (base[y * S + x]) continue;
        let adj = false;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, -2], [0, 2]]) {
          if (base[(y + dy) * S + (x + dx)] === 2) { adj = true; break; }
        }
        if (adj) base[y * S + x] = 1;
      }
    }

    // Little temperature dial wheel nested inside handle opening
    clearL();
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if ((dx * dx) / 49 + (dy * dy) / 25 <= 1.0) {
          putL(77 + dx, 73 + dy, (dx % 3 === 0) ? 1 : 2);
        }
      }
    }
    commit(base, 2);

    // Spray button bump on nose top
    clearL();
    for (let y = 55; y <= 63; y++) {
      for (let x = 56; x <= 68; x++) {
        if ((x - 62) * (x - 62) + (y - 61) * (y - 61) <= 28) putL(x, y, y < 58 ? 2 : 1);
      }
    }
    commit(base, 2);

    // Nozzle tip dot at left nose
    dot(base, 31, 79, 1); dot(base, 30, 79, 1); dot(base, 31, 80, 1);
  }

  function drawSteam(t) {
    const p = t / 36 * Math.PI * 2;
    const puffs = [
      [34, 108, 12, 0.0],
      [54, 114, 15, 0.6],
      [76, 116, 17, 1.2],
      [98, 113, 15, 1.8],
      [118, 107, 12, 2.4],
      [44, 122, 11, 3.0],
      [66, 126, 13, 3.6],
      [90, 125, 12, 4.2],
      [110, 119, 10, 4.8]
    ];
    // Draw thick ink outline pass first, then crisp fluffy white puffs with light bottom stipple
    for (let pass = 0; pass < 2; pass++) {
      for (const [bx, by, br, ph] of puffs) {
        const cyc = (p + ph) % (Math.PI * 2);
        const driftX = Math.sin(cyc) * 4;
        const driftY = (1 - Math.cos(cyc)) * 3.5;
        const r = br * (0.82 + 0.24 * Math.sin(cyc));
        const cx = bx + driftX, cy = by + driftY;
        const rad = pass === 0 ? r + 2.6 : r;
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = (dx * dx + dy * dy) / (rad * rad);
            if (d2 > 1.0) continue;
            if (pass === 0) {
              dot(main, cx + dx, cy + dy, 1);
            } else {
              const v = dy / rad;
              const shade = v > 0.35 && bayer(cx + dx, cy + dy) < (v - 0.35) * 0.65;
              dot(main, cx + dx, cy + dy, shade ? 1 : 2);
            }
          }
        }
      }
    }
    // Crisp puff curl sparkle accents
    for (let i = 0; i < 3; i++) {
      const f = ((t + i * 12) % 36) / 36;
      const sx = Math.round(28 + i * 44 + Math.sin(f * Math.PI * 2) * 8);
      const sy = Math.round(134 - f * 10);
      if (f > 0.15 && f < 0.85) {
        dot(main, sx, sy, 2);
        dot(main, sx - 1, sy, 1); dot(main, sx + 1, sy, 1);
        dot(main, sx, sy - 1, 1); dot(main, sx, sy + 1, 1);
      }
    }
  }

  buildIron();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    const dy = Math.round(Math.sin(p) * 3);
    const dx = Math.round(Math.cos(p) * 2);

    main.fill(0);
    // Fluffy steam clouds billowing beneath soleplate
    drawSteam(t);
    // Draw gently bobbing iron body crisp on top
    for (let y = 0; y < S; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 0; x < S; x++) {
        const sx = x - dx;
        if (sx < 0 || sx >= S) continue;
        const v = base[sy * S + sx];
        if (v) main[y * S + x] = v;
      }
    }

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_iron_steam_mono;
},
function(){
const app_tv_flat_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function rrectSD(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildFrame() {
    // Ground contact shadow
    for (let y = 128; y <= 138; y++) {
      for (let x = 36; x <= 120; x++) {
        const u = (x - 78) / 40, v = (y - 133) / 4.2;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }
    // Center stand neck & curved pedestal foot
    clearL();
    for (let y = 109; y <= 124; y++) {
      for (let x = 67; x <= 89; x++) {
        putL(x, y, x < 74 ? 2 : 1);
      }
    }
    for (let y = 120; y <= 131; y++) {
      const v = (y - 120) / 11;
      const halfW = 30 + v * 7;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        if (y > 128 && Math.abs(u) > 0.9) continue;
        putL(x, y, (y <= 123 && u < 0.35) ? 2 : (bayer(x, y) < 0.85 ? 1 : 2));
      }
    }
    commit(base, 3);

    // Wide slim dark flat-panel bezel
    clearL();
    for (let y = 26; y <= 113; y++) {
      for (let x = 14; x <= 142; x++) {
        const d = rrectSD(x, y, 78, 69.5, 62, 42, 7);
        if (d > 0) continue;
        // Crisp dark cross-hatched bezel with slim inner specular lip
        let ink = 1;
        if (y === 28 && x > 22 && x < 134) ink = 0;
        else if (y === 110 && x > 22 && x < 134) ink = (x % 3 === 0 ? 0 : 1);
        else if (y >= 105 && x > 20 && x < 136 && bayer(x, y) < 0.78) ink = 1;
        else if (d < -1.5 && d > -3.5 && x < 120 && y < 70 && bayer(x, y) < 0.5) ink = 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Tiny decorative speaker notch dots on lower bezel
    for (let x = 66; x <= 90; x += 4) dot(base, x, 108, 2);
  }

  function drawCloud(cx, cy, sc) {
    const blobs = [[-10, 2, 7], [-3, -3, 9], [6, -1, 8], [13, 3, 6], [2, 4, 8]];
    for (let pass = 0; pass < 2; pass++) {
      for (const [ox, oy, rr] of blobs) {
        const px = cx + ox * sc, py = cy + oy * sc;
        const r = rr * sc + (pass === 0 ? 1.5 : 0);
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r) {
              const tx = Math.round(px + dx), ty = Math.round(py + dy);
              if (tx >= 21 && tx <= 135 && ty >= 33 && ty <= 102) {
                dot(main, tx, ty, pass === 0 ? 1 : 2);
              }
            }
          }
        }
      }
    }
  }

  function drawScreen(t) {
    const p = t / 36 * Math.PI * 2;
    const x0 = 21, x1 = 135, y0 = 33, y1 = 102;

    // 1. Bright airy sky gradient
    for (let y = y0; y <= y1; y++) {
      const v = (y - y0) / (y1 - y0);
      for (let x = x0; x <= x1; x++) {
        const skyDark = clamp(0.02 + (1 - v) * 0.14, 0, 0.25);
        dot(main, x, y, bayer(x, y) < skyDark ? 1 : 2);
      }
    }

    // 2. Bold high-contrast rainbow arc with traveling shimmer bands!
    const rcx = 78, rcy = 96;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const r = Math.hypot(x - rcx, (y - rcy) * 1.12);
        if (r < 28 || r > 56) continue;
        // 6 crisp distinct 1-bit tonal bands so rainbow reads vividly!
        const band = Math.floor((56 - r) / 4.65);
        const waveShift = Math.sin(p * 2 - band * 0.8 + x * 0.04);
        let ink = 0;
        if (band === 0) ink = 1; // outer solid dark stripe
        else if (band === 1) ink = bayer(x, y) < (waveShift > 0.3 ? 0.18 : 0.38) ? 1 : 0;
        else if (band === 2) ink = 0; // crisp snowy band
        else if (band === 3) ink = bayer(x, y) < (waveShift > 0.2 ? 0.45 : 0.72) ? 1 : 0;
        else if (band === 4) ink = ((x + y) % 3 === 0) ? 1 : 0; // hatched band
        else ink = 1; // inner crisp border
        // Crisp 1px separator edge on outer & inner arc
        if (Math.abs(r - 56) < 1.1 || Math.abs(r - 28) < 1.1) ink = 1;
        dot(main, x, y, ink ? 1 : 2);
      }
    }

    // 3. Drifting fluffy clouds flanking the rainbow
    drawCloud(39 + Math.round(Math.sin(p) * 3), 50, 0.92);
    drawCloud(117 - Math.round(Math.sin(p) * 3), 54, 0.82);

    // 4. Gently rolling grass hills across lower screen
    for (let y = 78; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const hBack = 85 + Math.sin(u * Math.PI * 2 + 0.5) * 6;
        const hFront = 92 + Math.cos(u * Math.PI * 1.8) * 5;
        if (y >= hFront) {
          // Dark foreground meadow with crisp top rim & mowing stripes
          const depth = (y - hFront) / 14;
          const ink = (y - hFront < 1.8) ? 1 : (bayer(x, y) < clamp(0.62 + depth * 0.25, 0.45, 0.88) ? 1 : 0);
          dot(main, x, y, ink ? 1 : 2);
        } else if (y >= hBack) {
          // Lighter rear hill with horizontal engraving lines
          const ink = (y - hBack < 1.5) ? 1 : (((y % 3 === 0) && bayer(x, y) < 0.55) ? 1 : 0);
          dot(main, x, y, ink ? 1 : 2);
        }
      }
    }

    // 5. Shimmering sparkle stars glinting along the rainbow arc
    for (let i = 0; i < 3; i++) {
      const f = ((t + i * 12) % 36) / 36;
      const a = Math.PI * (0.18 + f * 0.64);
      const rad = 42 + (i - 1) * 5;
      const sx = Math.round(rcx - Math.cos(a) * rad);
      const sy = Math.round(rcy - Math.sin(a) * rad / 1.12);
      const sr = f < 0.5 ? Math.round(1 + f * 7) : Math.round(1 + (1 - f) * 7);
      if (sr >= 2) {
        for (let k = -sr; k <= sr; k++) {
          if (sx + k >= x0 && sx + k <= x1) dot(main, sx + k, sy, 2);
          if (sy + k >= y0 && sy + k <= y1) dot(main, sx, sy + k, 2);
        }
        dot(main, sx - 1, sy - 1, 1); dot(main, sx + 1, sy + 1, 1);
      }
    }

    // 6. Diagonal subtle screen glass reflection streak
    for (let y = y0 + 2; y <= y1 - 8; y++) {
      const gx = 32 + (y - y0) * 0.85;
      if (gx < x1 - 4 && y % 3 !== 0) {
        dot(main, Math.round(gx), y, 2);
        dot(main, Math.round(gx) + 1, y, 2);
      }
    }

    // 7. Pulsing power LED lamp on lower-right bezel
    const ledOn = Math.sin(p * 2) > -0.2;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) dot(main, 128 + dx, 108 + dy, ledOn ? 2 : 1);
      }
    }
    if (ledOn) {
      dot(main, 125, 108, 2); dot(main, 131, 108, 2);
    }
  }

  buildFrame();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.set(base);
    drawScreen(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_tv_flat_mono;
},
function(){
const app_halogen_heater_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildBody() {
    // Contact shadow
    for (let y = 130; y <= 141; y++) {
      for (let x = 34; x <= 122; x++) {
        const u = (x - 78) / 42, v = (y - 135) / 4.5;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }

    // Sturdy rounded white pedestal base
    clearL();
    for (let y = 110; y <= 135; y++) {
      const v = (y - 110) / 25;
      const halfW = 30 + Math.sin(v * Math.PI * 0.85) * 10;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        if (y > 130 && Math.abs(u) > 0.86) continue;
        let dark = 0.04 + v * 0.28 + Math.max(0, u) * 0.22;
        if (y > 128) dark = 0.78;
        let ink = bayer(x, y) < clamp(dark, 0, 0.9) ? 1 : 0;
        if (y <= 116 && u < 0.35) ink = 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);
    // Rotary control knob on base front
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if ((dx * dx) / 36 + (dy * dy) / 16 <= 1.0) {
          dot(base, 78 + dx, 125 + dy, (dx * dx) / 16 + (dy * dy) / 9 < 0.7 ? 2 : 1);
        }
      }
    }
    dot(base, 78, 124, 1); dot(base, 78, 125, 1);

    // Short dark neck pillar
    clearL();
    for (let y = 100; y <= 115; y++) {
      for (let x = 67; x <= 89; x++) {
        putL(x, y, x < 74 ? 2 : 1);
      }
    }
    commit(base, 2);

    // Outer white circular dish housing bezel
    clearL();
    for (let dy = -47; dy <= 47; dy++) {
      for (let dx = -47; dx <= 47; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 47) continue;
        const u = dx / 47, v = dy / 47;
        // Clean snowy white curved bezel housing
        let ink = bayer(78 + dx, 63 + dy) < clamp(0.06 + (u * 0.28 + v * 0.36) * 0.65, 0, 0.72) ? 1 : 0;
        if (u < -0.1 && v < -0.1 && r > 37) ink = 0;
        if (r >= 34 && r <= 37) ink = 1; // crisp inner rim groove
        putL(78 + dx, 63 + dy, ink ? 1 : 2);
      }
    }
    commit(base, 3);
  }

  function drawDishHeat(t) {
    const p = t / 36 * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(p);
    const cx = 78, cy = 63;

    // Parabolic metal reflector dish with pulsing radiant heat waves
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 34) continue;
        const ang = Math.atan2(dy, dx);
        // Radiating heat wave ring moving outward from glowing core
        const wave = Math.sin(r * 0.42 - p * 2);
        const falloff = r / 34;
        // Bright glowing center fading to rich dark metallic outer dish
        let dark = clamp(falloff * 0.92 - (0.34 + pulse * 0.22) * (1 - falloff) + wave * 0.14, 0.02, 0.94);
        let ink = bayer(cx + dx, cy + dy) < dark ? 1 : 0;
        // Radial parabolic reflector sheen flutes
        const flute = Math.cos(ang * 16);
        if (r > 13 && r < 33 && Math.abs(flute) > 0.88 && wave < 0.2) ink = 0;

        // Wire safety guard grille (concentric crisp dark circles + crosshairs)
        if (Math.abs(r - 27) < 0.95 || Math.abs(r - 19) < 0.95 || Math.abs(r - 11.5) < 0.95) {
          ink = 1;
        }
        if (Math.abs(dx) <= 1 && r > 8) ink = 1;
        if (Math.abs(dy) <= 1 && r > 8) ink = 1;

        dot(main, cx + dx, cy + dy, ink ? 1 : 2);
      }
    }

    // Bright glowing central halogen core bulb & ceramic cap ring
    const coreR = 7.5 + pulse * 1.4;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const r = Math.hypot(dx, dy);
        if (r <= coreR + 2 && r >= coreR) dot(main, cx + dx, cy + dy, 1);
        else if (r < coreR) {
          // Crisp hot white glowing core with subtle pulsing ring
          dot(main, cx + dx, cy + dy, (r > coreR - 2 && pulse < 0.35 && bayer(cx + dx, cy + dy) < 0.45) ? 1 : 2);
        }
      }
    }

    // Tiny floating warmth glint sparks orbiting outside dish rim
    for (let i = 0; i < 4; i++) {
      const f = ((t + i * 9) % 36) / 36;
      const a = -Math.PI * 0.8 + i * 0.55 + Math.sin(f * Math.PI * 2) * 0.08;
      const dist = 51 + f * 9;
      const sx = Math.round(cx + Math.cos(a) * dist);
      const sy = Math.round(cy + Math.sin(a) * dist);
      if (f > 0.12 && f < 0.86 && sy > 6 && sx > 6 && sx < S - 6) {
        const big = f > 0.3 && f < 0.7;
        dot(main, sx, sy, 2);
        dot(main, sx - 1, sy, 1); dot(main, sx + 1, sy, 1);
        dot(main, sx, sy - 1, 1); dot(main, sx, sy + 1, 1);
        if (big) {
          dot(main, sx - 2, sy, 1); dot(main, sx + 2, sy, 1);
          dot(main, sx, sy - 2, 1); dot(main, sx, sy + 2, 1);
        }
      }
    }
  }

  buildBody();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.set(base);
    drawDishHeat(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_halogen_heater_mono;
},
function(){
const app_rice_warmer_pot_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildBody() {
    // Contact shadow
    for (let y = 132; y <= 142; y++) {
      for (let x = 38; x <= 118; x++) {
        const u = (x - 78) / 38, v = (y - 137) / 4.2;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }

    // Small protruding pouring spout on upper-left
    clearL();
    for (let y = 44; y <= 62; y++) {
      for (let x = 34; x <= 48; x++) {
        if (y < 46 + (48 - x) * 0.3) continue;
        putL(x, y, y < 50 ? 2 : (bayer(x, y) < 0.75 ? 1 : 2));
      }
    }
    commit(base, 2);

    // Subtle side carry handle curve on upper-right edge
    clearL();
    for (let y = 48; y <= 84; y++) {
      const v = (y - 66) / 18;
      const arch = Math.cos(v * Math.PI * 0.5) * 9;
      for (let x = 110; x <= Math.round(111 + arch); x++) {
        if (x < 107 + arch && y > 54 && y < 78) continue;
        putL(x, y, x > 109 + arch ? 2 : 1);
      }
    }
    commit(base, 2);

    // Tall rounded cylindrical electric thermos pot body
    clearL();
    for (let y = 32; y <= 135; y++) {
      const v = (y - 32) / 103;
      const halfW = v < 0.14 ? 32 + v * 35 : (v > 0.88 ? 37 - (v - 0.88) * 20 : 37);
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        if (y < 38 && Math.abs(u) > 0.65 + (y - 32) * 0.055) continue;
        if (y > 131 && Math.abs(u) > 0.88) continue;

        let ink = 0;
        if (y >= 122) {
          // Dark brushed bottom base collar
          ink = bayer(x, y) < clamp(0.75 + u * 0.2, 0.55, 0.96) ? 1 : 0;
          if (y === 124 && u < 0.2) ink = 0;
        } else if (y >= 46 && y <= 51) {
          // Upper lid seam chrome collar ring
          ink = (y === 47 || y === 50) ? 1 : (u > 0.45 ? 1 : 0);
        } else if (y < 46) {
          // Curved domed lid with silver-white sunlit top
          let dark = 0.08 + Math.max(0, u) * 0.42 + Math.max(0, (y - 36) / 15) * 0.18;
          ink = bayer(x, y) < dark ? 1 : 0;
          if (u > -0.62 && u < 0.0 && y < 42) ink = 0;
        } else {
          // Snowy white cylindrical body curving gracefully to cool mid-dither on right
          let dark = clamp(0.02 + Math.pow(Math.max(0, u + 0.12), 1.6) * 0.72, 0, 0.78);
          if (u < -0.68) dark += (-0.68 - u) * 0.75;
          ink = bayer(x, y) < dark ? 1 : 0;
          // Crisp bright vertical specular strip
          if (u > -0.58 && u < -0.34) ink = 0;
          // Subtle horizontal brushed silver band near top front
          if (y >= 54 && y <= 58) ink = (y === 58 ? 1 : (u > 0.25 && bayer(x, y) < 0.4 ? 1 : 0));
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Top round dispense button & small lock tab on crown lid
    clearL();
    for (let y = 27; y <= 37; y++) {
      for (let x = 67; x <= 91; x++) {
        const u = (x - 79) / 12, v = (y - 32) / 5;
        if (u * u + v * v <= 1.0) putL(x, y, v < 0.1 && u < 0.4 ? 2 : 1);
      }
    }
    commit(base, 2);

    // Upper small status indicator buttons (no text)
    for (const bx of [70, 86]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          dot(base, bx + dx, 63 + dy, Math.abs(dx) === 3 || Math.abs(dy) === 2 ? 1 : 2);
        }
      }
    }

    // Bezel frame around vertical water-level gauge slot
    clearL();
    for (let y = 71; y <= 116; y++) {
      for (let x = 68; x <= 88; x++) {
        putL(x, y, (y === 71 || y === 116 || x === 68 || x === 88) ? 1 : 2);
      }
    }
    commit(base, 2);
  }

  function drawGaugeAndSteam(t) {
    const p = t / 36 * Math.PI * 2;
    const gleamY = 112 - ((t * 1.4) % 42);

    // Water-level gauge with dark column & sliding shimmer glint
    for (let y = 74; y <= 113; y++) {
      for (let x = 71; x <= 85; x++) {
        const meniscus = 85 + Math.sin(p + (x - 71) * 0.4) * 1.2;
        if (y < meniscus) {
          dot(main, x, y, 2);
        } else {
          // Cool mid-dark water fill inside gauge
          let ink = bayer(x, y) < 0.56 ? 1 : 0;
          if (Math.abs(y - meniscus) < 1.5) ink = 0; // crisp bright meniscus rim
          // Travelling bright shimmer band sliding upward
          if (Math.abs(y - gleamY) < 3.2 && x < 81) ink = 0;
          dot(main, x, y, ink ? 1 : 2);
        }
      }
      // Crisp horizontal graduation tick marks along right inner wall
      if (y % 6 === 0 && y >= 78 && y <= 108) {
        dot(main, 82, y, 1); dot(main, 83, y, 1); dot(main, 84, y, 1);
      }
    }

    // Delicate curling steam wisps rising cleanly from spout & top vent
    for (let k = 0; k < 2; k++) {
      const originX = k === 0 ? 78 : 90;
      const startY = k === 0 ? 23 : 27;
      for (let pass = 0; pass < 2; pass++) {
        for (let step = 0; step <= 16; step++) {
          const f = step / 16;
          if (((f * 12 + t * 0.35 + k * 6) % 12) > 8.5) continue;
          const sx = originX + Math.sin(f * 5 - p * 2 + k * 2.1) * (2.6 + f * 2.2);
          const sy = startY - f * 17;
          if (sy < 6) continue;
          const r = pass === 0 ? 2.5 : (f < 0.7 ? 1.3 : 0.8);
          const ri = Math.ceil(r);
          for (let dy = -ri; dy <= ri; dy++) {
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy <= r * r + 0.1) {
                dot(main, Math.round(sx) + dx, Math.round(sy) + dy, pass === 0 ? 1 : 2);
              }
            }
          }
        }
      }
    }
  }

  buildBody();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.set(base);
    drawGaugeAndSteam(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_rice_warmer_pot_mono;
},
function(){
const app_sewing_electric_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function rrectSD(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildMachine() {
    // Contact shadow
    for (let y = 122; y <= 133; y++) {
      for (let x = 22; x <= 136; x++) {
        const u = (x - 79) / 56, v = (y - 127) / 4.5;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }

    // Fluted right-side handwheel
    clearL();
    for (let y = 46; y <= 76; y++) {
      for (let x = 124; x <= 137; x++) {
        const d = rrectSD(x, y, 130, 61, 6, 14, 4);
        if (d > 0) continue;
        const ink = (y % 4 === 0 || x > 133) ? 1 : 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 2);

    // Classic domestic white electric sewing machine body (flat bed + right pillar + upper arm + left nose)
    clearL();
    for (let y = 39; y <= 122; y++) {
      for (let x = 23; x <= 127; x++) {
        const inBed = rrectSD(x, y, 75, 114, 52, 8, 5) <= 0;
        const inPillar = rrectSD(x, y, 108, 82, 18, 38, 12) <= 0;
        const inArm = rrectSD(x, y, 79, 53, 47, 14, 10) <= 0;
        const inNose = rrectSD(x, y, 42, 62, 14, 22, 8) <= 0;
        if (!(inBed || inPillar || inArm || inNose)) continue;

        let dark = 0.04;
        // Soft cylindrical underside shading along upper arm & bedplate
        if (y > 60 && y < 74 && x > 54 && x < 98) dark = 0.28 + (y - 60) * 0.025;
        if (y > 113) dark = 0.42 + (y - 113) * 0.05;
        if (x > 114) dark += (x - 114) * 0.032;
        if (y < 46 && x < 110) dark = 0.0; // crisp snowy top highlight!
        let ink = bayer(x, y) < clamp(dark, 0, 0.78) ? 1 : 0;

        // Subtle recessed control seam & accent stripe along front
        if (y >= 55 && y <= 57 && x > 54 && x < 116) ink = (y === 56 ? 0 : 1);
        if (y >= 111 && y <= 112 && x > 28 && x < 120) ink = 1;
        // Small stitch-length dial knob on right pillar
        const du = (x - 108) / 8, dv = (y - 90) / 8;
        if (du * du + dv * dv <= 1.0) {
          ink = (du * du + dv * dv > 0.65 || (dxAbs(du) < 0.2 && dv < 0)) ? 1 : 0;
          if (du * du + dv * dv < 0.25) ink = 1;
        }
        // Tension dial bump on front nose
        const tu = (x - 31) / 4.5, tv = (y - 62) / 5.5;
        if (tu * tu + tv * tv <= 1.0) ink = 1;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Top thread spool mounted on pin (dark cross-wound bobbin)
    clearL();
    for (let y = 26; y <= 40; y++) {
      for (let x = 96; x <= 110; x++) {
        if (y <= 28 || y >= 38) {
          putL(x, y, y <= 28 && x < 105 ? 2 : 1);
        } else if (x >= 98 && x <= 108) {
          putL(x, y, (y % 2 === 0) ? 1 : 2);
        }
      }
    }
    commit(base, 2);

    // Fine taut thread running from spool across top arm down to left nose guide
    for (let x = 39; x <= 97; x++) dot(base, x, 34 + Math.round(Math.sin(x * 0.05) * 2), 1);
    for (let y = 35; y <= 84; y++) dot(base, 40, y, 1);
    // Tiny metal thread guide eye on nose crown
    dot(base, 39, 39, 1); dot(base, 40, 38, 2);
  }
  function dxAbs(v) { return v < 0 ? -v : v; }

  function drawAnimated(t) {
    const p = t / 24 * Math.PI * 2;
    // Fast rhythmic needle pumping (4 clean cycles per 24 frames!)
    const pump = Math.round(Math.sin(p * 4) * 5.5);
    const shift = t % 24;

    // Draped wavy blue-analog fabric flowing under needle off left bedplate edge
    clearL();
    for (let y = 94; y <= 119; y++) {
      for (let x = 16; x <= 68; x++) {
        const wave = Math.sin((x - shift * 0.5) * 0.14) * 2.5;
        const top = x < 30 ? 96 + (30 - x) * 0.65 + wave * 0.6 : 100 + wave * 0.25;
        const bot = x < 30 ? 112 + (30 - x) * 0.42 + wave * 0.5 : 107;
        if (y < top || y > bot) continue;
        // Rich mid-dark cloth weave texture
        let ink = bayer(x, y) < clamp(0.58 + (y - top) * 0.03 + Math.sin(x * 0.2) * 0.12, 0.35, 0.88) ? 1 : 0;
        if (y - top < 2.2) ink = 0; // crisp sunlit cloth edge
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(main, 2);

    // Advancing crisp white dashed stitch seam along top of cloth
    for (let x = 44; x <= 66; x++) {
      if (((x + (shift >> 1)) % 6) < 3) {
        dot(main, x, 102, 2);
        dot(main, x, 101, 1);
      }
    }

    // Pumping vertical needle bar & sharp needle
    const barTop = 83 + pump;
    const barBot = 95 + pump;
    for (let y = barTop; y <= barBot; y++) {
      dot(main, 41, y, 1); dot(main, 42, y, 2); dot(main, 43, y, 1);
    }
    // Tiny pointed needle tip descending right onto the cloth
    for (let y = barBot; y <= Math.min(104, barBot + 9); y++) {
      dot(main, 42, y, 1);
    }
    // Tiny presser foot bar behind needle
    for (let y = 83; y <= 101; y++) {
      dot(main, 46, y, 1);
    }
    for (let x = 41; x <= 50; x++) {
      dot(main, x, 101, 1);
      dot(main, x, 100, 2);
    }

    // Cute rhythmic sewing action glint spark on downstroke
    if (pump > 3) {
      for (const [dx, dy] of [[-4, -2], [-6, -4], [5, -3]]) {
        dot(main, 42 + dx, 100 + dy, 2);
        dot(main, 42 + dx - 1, 100 + dy, 1);
        dot(main, 42 + dx + 1, 100 + dy, 1);
      }
    }

    // Spinning notched mark on right handwheel
    const whY = Math.round(61 + Math.sin(p * 4) * 9);
    for (let x = 126; x <= 134; x++) dot(main, x, whY, 2);
  }

  buildMachine();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    main.set(base);
    drawAnimated(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_sewing_electric_mono;
}
]);
