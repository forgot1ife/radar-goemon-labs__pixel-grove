window.pixelBatch("7131-hi",[
function(){
const ceramic_sleeping_cat_pot_hi = (() => {
  // 眠る白猫型の小さな多肉鉢飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint32Array(N * N);
  const frontBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.5) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#282336");
  const OUT_L = rgb("#565c78");
  const OUT_LF = rgb("#18362a");
  const CER = ramp("#727d96", "#8f9ab3", "#adb7cc", "#cbd3e3", "#e2e7f2", "#f2f4fa", "#fbfcfe", "#ffffff");
  const EAR_P = ramp("#bd7687", "#dba0ad", "#f0c2cc", "#fce0e6");
  const SOIL = ramp("#21120f", "#382118", "#523224", "#6e4633", "#8a5c44");
  const LEAF_A = ramp("#1d4230", "#2d6342", "#438754", "#63ab66", "#8dce7f", "#bae69e");
  const LEAF_B = ramp("#193d38", "#295c50", "#3d7d69", "#5ba185", "#86c4a4", "#b8e3c7");
  const TIP_P = ramp("#c96b7e", "#e892a1", "#fcc7d0");
  const BLUSH = ramp("#eb9eb0", "#f7c6d0");
  const FEATURE = rgb("#4c425e");
  const NOSE = rgb("#e68298");
  const SHADOW = rgb("#475166");

  let cur = backBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(dest, draw, edgeFn, thick = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (!edgeFn) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function catEdge(x, y) { return y > 118 || x > 130 ? OUT_D : y < 65 ? OUT_L : OUT_D; }

  function buildStatic() {
    backBuf.fill(0);
    cur = backBuf;
    // Contact shadow beneath porcelain sleeping cat
    ell(82, 138, 57, 8.6, SHADOW);

    // Back pot rim & rich textured potting soil inside the cat's back
    part(backBuf, () => {
      ell(97, 77, 33, 12.6, (x, y, u, v) => pick(CER, 0.72 - v * 0.25 - u * 0.14, x, y, 0.4));
      ell(97, 77, 27.5, 9.6, (x, y, u, v) => {
        const peb = noise(x >> 1, y >> 1) * 0.55 + noise(x, y) * 0.45;
        return pick(SOIL, peb * (0.85 - v * 0.25), x, y, 0.4);
      });
      // Tiny perlite/grit specks in soil
      for (const [sx, sy] of [[84, 77], [108, 79], [94, 81], [116, 75]]) px(sx, sy, CER[4]);
    }, catEdge, 2);

    // Foreground porcelain body, curled tail, sleeping cat head & tucked paw
    frontBuf.fill(0);
    part(frontBuf, () => {
      // Plump curled porcelain body & flank
      ell(95, 107, 45.5, 28.5, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const glaze = -0.35 * u - 0.42 * v + 0.72 * z;
        const lum = clamp(0.18 + glaze * 0.85, 0, 1);
        return pick(CER, lum, x, y, 0.45);
      });
      // Flat rested porcelain belly edge
      for (let y = 123; y <= 133; y++) {
        for (let x = 42; x <= 132; x++) {
          const lum = y >= 132 ? 0.12 : x < 84 ? 0.46 : 0.28;
          px(x, y, pick(CER, lum, x, y, 0.35));
        }
      }
      // Front porcelain rim lip curving around soil cavity
      for (let dx = -29; dx <= 29; dx++) {
        const rimY = 79 + Math.sqrt(Math.max(0, 1 - (dx / 30.5) ** 2)) * 7.2;
        px(97 + dx, rimY - 1, CER[7]);
        px(97 + dx, rimY, CER[7]);
        px(97 + dx, rimY + 1, CER[5]);
        px(97 + dx, rimY + 2, CER[3]);
      }
      // Glossy specular reflection along right porcelain flank
      seg(115, 92, 128, 103, CER[7], 5.2);
      seg(116, 93, 127, 102, rgb("#ffffff"), 2.4);
      ell(130, 108, 2.8, 2.2, rgb("#ffffff"));
    }, catEdge, 2);

    // Curled porcelain tail sweeping right to front center
    part(frontBuf, () => {
      seg(132, 114, 138, 125, CER[2], 10);
      seg(138, 125, 118, 133, CER[3], 10.5);
      seg(118, 133, 104, 131, CER[4], 8.5);
      // Glaze highlight along tail curve
      seg(134, 116, 136, 124, CER[7], 2.2);
      seg(135, 125, 116, 131, CER[7], 2.4);
      seg(116, 131, 105, 129, CER[6], 2.0);
    }, OUT_D, 2);

    // Adorable sleeping white cat head (left side)
    part(frontBuf, () => {
      // Far right ear
      poly([[52, 78], [62, 52], [73, 76]], (x, y) => pick(CER, 0.72 - (x - 52) * 0.015, x, y, 0.35));
      poly([[57, 73], [62, 60], [68, 73]], (x, y) => pick(EAR_P, 0.85 - (y - 60) * 0.03, x, y, 0.35));
      // Near left ear
      poly([[25, 84], [30, 56], [49, 77]], (x, y) => pick(CER, 0.9 - (y - 56) * 0.012, x, y, 0.35));
      poly([[30, 79], [33, 64], [43, 76]], (x, y) => pick(EAR_P, 0.78 - (y - 64) * 0.025, x, y, 0.35));
      px(33, 65, EAR_P[3]);
      // Round porcelain head sphere
      ell(48, 97, 27.5, 24.0, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        return pick(CER, clamp(0.18 + (-0.38 * u - 0.44 * v + 0.72 * z) * 0.86, 0, 1), x, y, 0.42);
      });
      // Soft porcelain glaze crescent on forehead
      ell(38, 84, 7.2, 4.0, rgb("#ffffff"), -0.45);
    }, catEdge, 2);

    // Peaceful sleeping facial features (drawn crisp on head surface)
    cur = frontBuf;
    // Closed curved smiling eyes
    seg(28, 96, 31, 99, FEATURE, 2.0); seg(31, 99, 37, 99, FEATURE, 2.0); seg(37, 99, 39, 96, FEATURE, 1.8);
    seg(48, 96, 51, 99, FEATURE, 2.0); seg(51, 99, 57, 99, FEATURE, 2.0); seg(57, 99, 59, 96, FEATURE, 1.8);
    // Airbrushed rosy cheek blushes
    ell(29, 105, 5.2, 3.0, (x, y, u, v, d2) => d2 < 0.45 ? BLUSH[0] : (bayer(x, y) > 0.35 ? BLUSH[1] : 0));
    ell(58, 105, 5.2, 3.0, (x, y, u, v, d2) => d2 < 0.45 ? BLUSH[0] : (bayer(x, y) > 0.35 ? BLUSH[1] : 0));
    // Dainty pink nose & gentle mouth
    ell(43, 102, 2.1, 1.5, NOSE);
    px(42, 101, EAR_P[3]);
    seg(40, 106, 43, 104, FEATURE, 1.4);
    seg(43, 104, 46, 106, FEATURE, 1.4);
    // Delicate cat whiskers (subtle soft slate)
    seg(21, 99, 26, 101, CER[1], 1);
    seg(21, 104, 26, 103, CER[1], 1);
    seg(62, 101, 67, 99, CER[1], 1);
    seg(62, 103, 67, 104, CER[1], 1);

    // Tucked plump front paw on lower left
    part(frontBuf, () => {
      ell(51, 126, 13.0, 7.6, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        return pick(CER, clamp(0.18 + (-0.3 * u - 0.5 * v + 0.72 * z) * 0.85, 0, 1), x, y, 0.35);
      });
      seg(46, 126, 46, 132, CER[1], 1.5);
      seg(53, 126, 53, 132, CER[1], 1.5);
      ell(45, 122, 3.2, 1.6, rgb("#ffffff"), -0.2);
    }, OUT_D, 2);
  }
  buildStatic();

  function drawLeaf(dest, ox, oy, ang, len, wid, rmp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(dest, () => {
      const steps = Math.round(len * 1.45);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const al = t * len;
        const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
        const iw = Math.ceil(w);
        for (let s = -iw; s <= iw; s++) {
          const x = ox + al * ca - s * sa;
          const y = oy + al * sa + s * ca;
          if (t > 0.84) {
            px(x, y, pick(TIP_P, (t - 0.84) / 0.16, Math.round(x), Math.round(y), 0.35));
          } else {
            const prof = 1 - Math.abs(s) / (w + 0.8);
            const lum = 0.2 + prof * 0.52 + t * 0.26;
            px(x, y, pick(rmp, lum, Math.round(x), Math.round(y), 0.4));
          }
        }
      }
      // Subtle plump center rib sheen
      for (let d = 5; d < len - 6; d += 2) {
        px(ox + d * ca - 1.2 * sa, oy + d * sa + 1.2 * ca, rmp[rmp.length - 1]);
      }
    }, OUT_LF, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const breath = Math.sin(ph);
    const sw = breath * 0.085;
    const lift = breath * 1.8;

    work.set(backBuf);

    // Gently breathing plump succulent rosette planted in cat's back
    drawLeaf(work, 87, 72, -2.14 + sw, 34, 10.2, LEAF_B);
    drawLeaf(work, 107, 72, -0.94 - sw, 34, 10.2, LEAF_B);
    drawLeaf(work, 97, 70, -1.55 + sw * 0.6, 37, 11.2, LEAF_A);
    drawLeaf(work, 92, 74 - lift * 0.4, -2.48 + sw * 1.1, 31, 9.5, LEAF_A);
    drawLeaf(work, 102, 74 - lift * 0.4, -0.60 - sw * 1.1, 31, 9.5, LEAF_A);
    drawLeaf(work, 95, 74 - lift * 0.6, -1.92 + sw * 0.8, 29, 9.0, LEAF_B);
    drawLeaf(work, 99, 74 - lift * 0.6, -1.18 - sw * 0.8, 29, 9.0, LEAF_B);
    // Cute central budding leaf heart
    part(work, () => {
      ell(97, 67 - lift * 0.8, 8.2, 6.8, (x, y, u, v, d2) => pick(LEAF_A, 0.78 - v * 0.3 - d2 * 0.12, x, y, 0.35));
      px(95, 65 - lift * 0.8, LEAF_A[5]);
      px(97, 62 - lift * 0.8, TIP_P[2]);
    }, OUT_LF, 1);

    // Overlay foreground porcelain cat rim, body, tail & head
    for (let i = 0; i < work.length; i++) {
      if (frontBuf[i]) work[i] = frontBuf[i];
    }

    // Crisp morning dew sparkle on leaf tip & porcelain glaze glint
    cur = work;
    const dew = f % 48;
    if (dew >= 8 && dew < 18) {
      const r = [0, 1, 2, 3, 3, 2, 2, 1, 0, 0][dew - 8];
      const dx = 85, dy = 50 - Math.round(lift);
      px(dx, dy, rgb("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? rgb("#c7ffd9") : rgb("#ffffff");
        px(dx - k, dy, c); px(dx + k, dy, c);
        px(dx, dy - k, c); px(dx, dy + k, c);
      }
    }
    const g2 = (f + 24) % 48;
    if (g2 >= 4 && g2 < 12) {
      px(41, 82, rgb("#ffffff"));
      if (g2 >= 6 && g2 <= 9) {
        px(40, 82, CER[6]); px(42, 82, CER[6]);
        px(41, 81, CER[6]); px(41, 83, CER[6]);
      }
    }

    // Serene floating sleep mote rising gently above head
    const p1 = f / 48;
    const zy = Math.round(54 - p1 * 24);
    const zx = Math.round(64 + Math.sin(ph * 2) * 4.0);
    if (zy > 20) {
      ell(zx, zy, p1 < 0.7 ? 1.8 : 1.1, p1 < 0.7 ? 1.8 : 1.1, p1 < 0.65 ? rgb("#dce7fa") : rgb("#f0f5ff"));
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_sleeping_cat_pot_hi;
},
function(){
const beekeeping_hive_tool_hi = (() => {
  // 巣枠を起こす赤い養蜂用金属へら　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.45) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#21121f");
  const OUT_R = rgb("#4a131c");
  const RED = ramp("#4a0c16", "#6e1320", "#991b27", "#c42b2e", "#e3463d", "#f56b58", "#ff9b80", "#ffcbb8");
  const STEEL = ramp("#2e3747", "#485469", "#69778f", "#8e9eb5", "#b6c5d9", "#dbe5f0", "#f2f7fc", "#ffffff");
  const WAX = ramp("#7d4208", "#a8610e", "#d4881a", "#f0b42c", "#ffd859", "#fff09c", "#fffad4");
  const SHADOW = rgb("#4c5366");

  // Pre-build high-detail local tool buffer in unrotated space (u: -64..64, v: -36..52)
  const TW = 148, TH = 96;
  const OX = 68, OY = 38;
  const tMat = new Uint8Array(TW * TH); // 0 empty, 1 steel, 2 red, 3 side steel, 4 side red, 5 wax, 6 hole edge
  const tCol = new Uint32Array(TW * TH);
  const tBladeU = new Float32Array(TW * TH);

  function buildToolTemplate() {
    // 1. Thick extruded lower side edge (layer 2->1) then crisp top flat steel/red face (layer 0)
    for (let layer = 2; layer >= 0; layer--) {
      const yOff = Math.round(layer * 2.6);
      for (let u = -56; u <= 50; u++) {
        let hw;
        if (u < -24) hw = 14.0 + ((-24 - u) / 32) * 4.8;
        else if (u < 31) hw = 11.8 + Math.sin(((u + 24) / 55) * Math.PI) * 1.9;
        else hw = 11.4;
        const ihw = Math.ceil(hw);
        for (let v = -ihw; v <= ihw; v++) {
          const sx = u + OX, sy = v + OY + yOff;
          if (sx < 1 || sy < 1 || sx >= TW - 1 || sy >= TH - 1) continue;
          const idx = sy * TW + sx;
          // Punched teardrop hanging slot near u=17
          const inHole = (u - 17) * (u - 17) + v * v < 28;
          if (inHole && layer === 0) continue;
          const isSteel = u < -26 || u > 39;
          if (inHole && layer > 0) {
            tMat[idx] = 4;
            tCol[idx] = rgb("#2b1724");
            continue;
          }
          if (layer > 0) {
            tMat[idx] = isSteel ? 3 : 4;
            tCol[idx] = isSteel ? STEEL[layer === 2 ? 0 : 1] : RED[layer === 2 ? 0 : 1];
            continue;
          }
          // Top enameled red or brushed steel surface
          tBladeU[idx] = u;
          if (isSteel) {
            const brush = (noise(sx, sy >> 1) - 0.5) * 0.08;
            let lum = 0.62 - (v / hw) * 0.24 + (u < -46 ? 0.26 : 0) + brush;
            if (v < -hw + 2.2) lum = 0.9;
            tMat[idx] = 1;
            tCol[idx] = pick(STEEL, lum, sx, sy, 0.35);
          } else {
            const wear = Math.abs(u + 26) < 2.2 && Math.abs(v) > hw - 4.2;
            if (wear) {
              tMat[idx] = 1;
              tCol[idx] = STEEL[4];
              continue;
            }
            const paint = (noise(sx, sy) - 0.5) * 0.05;
            let lum = 0.72 - (v / hw) * 0.34 - (u * 0.002) + paint;
            if (v < -hw + 2.4) lum = 0.92;
            else if (v > hw - 2.6) lum = 0.2;
            // Embossed structural spine bevel
            if (Math.abs(v) < 1.8 && u > -16 && u < 8) lum += 0.14;
            tMat[idx] = 2;
            tCol[idx] = pick(RED, lum, sx, sy, 0.4);
          }
        }
      }
    }

    // Slot inner painted bevel ring
    for (let u = 11; u <= 23; u++) {
      for (let v = -8; v <= 8; v++) {
        const d = Math.hypot(u - 17, v);
        if (d >= 5.2 && d < 7.0) {
          const sx = u + OX, sy = v + OY;
          tCol[sy * TW + sx] = v < 0 ? RED[0] : RED[5];
        }
      }
    }

    // Small raised steel rivets flanking enameled body (no text)
    for (const [ru, rv] of [[-14, -6], [-14, 6], [2, -6], [2, 6]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) {
            const sx = ru + dx + OX, sy = rv + dy + OY;
            tCol[sy * TW + sx] = dx + dy < 0 ? RED[6] : RED[0];
          }
        }
      }
    }

    // Curved right-end J-hook steel pry claw (curved downward in tool space)
    for (let k = 0; k <= 34; k++) {
      const t = k / 34;
      const hu = 49 + t * 10.0;
      const hv = 8.0 + t * 26.0;
      for (let w = -11; w <= 11; w++) {
        const sx = Math.round(hu - w * 0.34) + OX;
        const sy = Math.round(hv + w * 0.14) + OY;
        if (sx < 1 || sy < 1 || sx >= TW - 1 || sy >= TH - 1) continue;
        const idx = sy * TW + sx;
        const lum = 0.68 - t * 0.22 + (t > 0.78 ? 0.25 : 0) - (w / 11) * 0.2;
        tMat[idx] = 1;
        tBladeU[idx] = 48 + k * 0.2;
        tCol[idx] = pick(STEEL, lum, sx, sy, 0.35);
      }
    }

    // Glistening golden beeswax clumps & glossy drip clinging to front scraper blade
    const waxSpots = [[-49, -5, 6.2, 4.2], [-46, 3, 5.4, 3.8], [-42, 8, 4.4, 3.2], [-52, -1, 4.2, 3.4]];
    for (const [wu, wv, rx, ry] of waxSpots) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d2 = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (d2 > 1.0) continue;
          const sx = Math.round(wu + dx + OX), sy = Math.round(wv + dy + OY);
          if (sx < 1 || sy < 1 || sx >= TW - 1 || sy >= TH - 1) continue;
          const idx = sy * TW + sx;
          tMat[idx] = 5;
          tCol[idx] = pick(WAX, 0.85 - (dy / ry) * 0.35 - (dx / rx) * 0.2, sx, sy, 0.35);
        }
      }
    }
    // Tiny dangling amber wax bead at blade tip
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.0) {
          const sx = -58 + OX + dx, sy = 3 + OY + dy;
          if (sx >= 0 && sy >= 0 && sx < TW && sy < TH) {
            tMat[sy * TW + sx] = 5;
            tCol[sy * TW + sx] = dx < 0 && dy < 0 ? WAX[6] : WAX[3];
          }
        }
      }
    }
  }
  buildToolTemplate();

  function drawStar(cx, cy, r, tint) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    work[cy * N + cx] = rgb("#ffffff");
    for (let i = 1; i <= r; i++) {
      const c = i === r ? tint : rgb("#ffffff");
      if (cx - i > 2) work[cy * N + (cx - i)] = c;
      if (cx + i < N - 3) work[cy * N + (cx + i)] = c;
      if (cy - i > 2) work[(cy - i) * N + cx] = c;
      if (cy + i < N - 3) work[(cy + i) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const ang = -0.64 + Math.sin(ph) * 0.13;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 77, pivY = 82;
    const shinePos = ((f % 24) / 24) * 48 - 58;

    work.fill(0);
    tmp.fill(0);

    // Subtle ground shadow beneath lever pivot
    for (let y = 131; y <= 141; y++) {
      for (let x = 36; x <= 114; x++) {
        const u = (x - 75) / 39, v = (y - 136) / 5.0;
        if (u * u + v * v <= 1.0) work[y * N + x] = SHADOW;
      }
    }

    // Crisp inverse-mapped nearest-neighbor rotation into tmp buffer
    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (let y = 12; y < N - 12; y++) {
      const dy = y - pivY;
      for (let x = 12; x < N - 12; x++) {
        const dx = x - pivX;
        const u = Math.round(dx * ca + dy * sa) + OX;
        const v = Math.round(-dx * sa + dy * ca) + OY;
        if (u < 0 || v < 0 || u >= TW || v >= TH) continue;
        const tidx = v * TW + u;
        const mat = tMat[tidx];
        if (!mat) continue;
        let col = tCol[tidx];
        // Gliding sharp metallic sheen across front scraper steel blade
        if (mat === 1 && tBladeU[tidx] < -25) {
          const dist = Math.abs(tBladeU[tidx] - shinePos);
          if (dist < 3.6) col = STEEL[7];
          else if (dist < 7.2) col = STEEL[6];
        }
        tmp[y * N + x] = col;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }

    // Selective 2px outer outline (deep red-plum on upper red face, firm plum-black on bottom/hook)
    if (bx1 >= bx0) {
      const xS = Math.max(4, bx0 - 2), xE = Math.min(N - 5, bx1 + 2);
      const yS = Math.max(4, by0 - 2), yE = Math.min(N - 5, by1 + 2);
      for (let y = yS; y <= yE; y++) {
        for (let x = xS; x <= xE; x++) {
          const i = y * N + x;
          if (tmp[i]) { work[i] = tmp[i]; continue; }
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
              tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) {
            work[i] = y > 96 || x > 105 ? OUT_D : OUT_R;
          }
        }
      }
    }

    function tr(u, v) { return [pivX + u * ca - v * sa, pivY + u * sa + v * ca]; }
    // Sparkles dancing on steel scraper, beeswax drip & hook tip
    const s1 = tr(-58, -9);
    const k1 = f % 48;
    if (k1 >= 4 && k1 < 16) drawStar(s1[0], s1[1], [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][k1 - 4], rgb("#d4ebff"));
    const s2 = tr(-50, 4);
    const k2 = (f + 22) % 48;
    if (k2 >= 2 && k2 < 14) drawStar(s2[0], s2[1], [0, 1, 2, 4, 4, 3, 2, 1, 1, 0, 0, 0][k2 - 2], rgb("#fff29e"));
    const s3 = tr(59, 32);
    const k3 = (f + 36) % 48;
    if (k3 < 10) drawStar(s3[0], s3[1], [0, 1, 2, 4, 4, 3, 2, 1, 0, 0][k3], rgb("#ffffff"));

    // Tiny subtle motion arc indicator near blade tip
    const tip = tr(-64, 0);
    if (Math.cos(ph) > 0.35) {
      const tx = Math.round(tip[0] - 4), ty = Math.round(tip[1] - 7);
      if (tx > 6 && ty > 6) { work[ty * N + tx] = WAX[5]; work[ty * N + tx + 1] = WAX[4]; }
    } else if (Math.cos(ph) < -0.35) {
      const tx = Math.round(tip[0] - 4), ty = Math.round(tip[1] + 7);
      if (tx > 6 && ty < N - 7) { work[ty * N + tx] = WAX[5]; work[ty * N + tx + 1] = WAX[4]; }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beekeeping_hive_tool_hi;
},
function(){
const embroidered_obi_sash_hi = (() => {
  // 金糸の丸帯と赤い帯締め　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const goldMask = new Uint8Array(N * N);
  const goldShade = new Float32Array(N * N);
  const goldX = new Uint8Array(N * N);
  const goldV = new Float32Array(N * N);
  const cordOverlay = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.45) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }

  const OUT_D = rgb("#21111e");
  const OUT_R = rgb("#4c1220");
  const VERM = ramp("#4a0a14", "#6e111a", "#941920", "#bd2b24", "#de4433", "#f26349", "#ff8c70");
  const GOLD = ramp("#5e390b", "#8a5712", "#b87c1c", "#dfa32c", "#f5c749", "#ffe375", "#fff4ab", "#fffce0");
  const CORD = ramp("#3b0814", "#610f20", "#8f172b", "#be2436", "#e03d48", "#f76368", "#ff9999");
  const OBIAGE = ramp("#c97988", "#e8a5b2", "#f7cbd3", "#ffebf0");
  const SHADOW = rgb("#4a2936");

  // High-res concentric seigaiha ocean wave pattern
  function isSeigaihaGold(x, y) {
    const rw = 34, rh = 17;
    for (let row = 9; row >= 0; row--) {
      const cy = 28 + row * rh;
      const off = (row & 1) * (rw * 0.5);
      for (let colI = -1; colI <= 6; colI++) {
        const cx = 8 + off + colI * rw;
        const dx = x - cx, dy = y - cy;
        if (dy > 0) continue;
        const d = Math.hypot(dx, dy);
        if (d <= 17.5) {
          return (Math.abs(d - 16.0) < 1.75 || Math.abs(d - 10.7) < 1.55 || Math.abs(d - 5.4) < 1.45);
        }
      }
    }
    return false;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function part(dest, draw, edgeFn, thick = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (!edgeFn) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStatic() {
    base.fill(0);
    cur = base;
    // Soft shadow beneath curved obi sash
    ell(82, 126, 58, 5.2, SHADOW);

    // Main curved maru-obi sash body (x: 15..148, y: 40..118)
    part(base, () => {
      // Soft pink obiage silk peeking above center top edge
      for (let x = 44; x <= 119; x++) {
        const u = (x - 81.5) / 37.5;
        const h = Math.round((1 - u * u) * 7.2);
        for (let j = 0; j <= h; j++) {
          const y = 39 - j;
          const lum = 0.25 + (j / Math.max(1, h)) * 0.72 - Math.abs(u) * 0.16;
          px(x, y, pick(OBIAGE, lum, x, y, 0.35));
        }
      }
      // Curved woven silk sash
      for (let x = 15; x <= 148; x++) {
        const u = (x - 81.5) / 66.5;
        const bend = (1 - u * u) * 5.8;
        const y0 = Math.round(45 - bend);
        const y1 = Math.round(118 - bend * 0.4);
        for (let y = y0; y <= y1; y++) {
          const v = (y - y0) / (y1 - y0);
          const cyl = 0.88 - Math.abs(u) * 0.42 - Math.abs(v - 0.35) * 0.28;
          const idx = y * N + x;
          // Gold brocade top/bottom piping borders
          if (y <= y0 + 3 || y >= y1 - 3) {
            goldMask[idx] = 2;
            goldShade[idx] = cyl + 0.12;
            goldX[idx] = x;
            goldV[idx] = v;
            px(x, y, pick(GOLD, cyl + 0.16, x, y, 0.35));
            continue;
          }
          // Seigaiha woven golden thread pattern
          if (isSeigaihaGold(x, y + Math.round(u * u * 3.8))) {
            goldMask[idx] = 1;
            goldShade[idx] = cyl + 0.08;
            goldX[idx] = x;
            goldV[idx] = v;
            px(x, y, pick(GOLD, cyl + 0.12, x, y, 0.35));
          } else {
            // Vivid vermilion silk damask weft texture
            const weft = (y & 1) === 0 ? 0.045 : -0.045;
            const warp = ((x + y) & 3) === 0 ? 0.03 : 0;
            px(x, y, pick(VERM, cyl + weft + warp, x, y, 0.42));
          }
        }
      }
      // Wrapped folded left/right sash edges
      for (let y = 47; y <= 116; y++) {
        px(16, y, GOLD[3]); px(17, y, GOLD[2]);
        px(146, y, GOLD[1]); px(147, y, GOLD[0]);
      }
    }, (x, y) => y > 110 ? OUT_D : OUT_R, 2);

    // Pre-build crimson braided obijime cord + ornate central knot overlay
    cordOverlay.fill(0);
    part(cordOverlay, () => {
      for (let x = 15; x <= 148; x++) {
        const u = (x - 81.5) / 66.5;
        const cy = 81 - (1 - u * u) * 3.2;
        for (let dy = -5; dy <= 5; dy++) {
          const y = Math.round(cy + dy);
          // Crisp chevron kumihimo braiding texture
          const diag = Math.abs(dy) < 4 ? (((x + Math.abs(dy) * 2) % 7 < 3) ? 0.15 : -0.1) : 0;
          const lum = 0.78 - Math.abs(dy) * 0.13 - Math.abs(u) * 0.24 + diag;
          px(x, y, pick(CORD, lum, x, y, 0.3));
        }
      }
      // Sculpted flat-braid center knot
      ell(82, 79, 15.5, 10.6, (x, y, u, v) => {
        const braid = ((x - y) % 5 === 0) ? 0.18 : 0;
        return pick(CORD, 0.82 - v * 0.28 - Math.abs(u) * 0.16 + braid, x, y, 0.3);
      });
      // Twin shimmering gold-thread accent wraps flanking the knot center
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const shade = 0.85 - Math.abs(dy) * 0.055;
          px(74 + dx, 79 + dy, pick(GOLD, shade, 74 + dx, 79 + dy, 0.25));
          px(90 + dx, 79 + dy, pick(GOLD, shade - 0.1, 90 + dx, 79 + dy, 0.25));
        }
      }
      // Central crimson ribbon band
      for (let x = 77; x <= 87; x++) {
        for (let y = 71; y <= 87; y++) {
          const lum = 0.88 - ((y - 71) / 16) * 0.56 - Math.abs(x - 82) * 0.03;
          px(x, y, pick(CORD, lum, x, y, 0.25));
        }
      }
    }, OUT_D, 2);
  }
  buildStatic();

  function drawTassel(bx, by, dir, sway) {
    part(work, () => {
      for (let j = 0; j < 38; j++) {
        const t = j / 37;
        const wx = bx + dir * t * 14 + sway * t;
        const wy = by + j;
        const hw = j < 5 ? 3.2 : j < 11 ? 2.6 : 4.2 + (t - 0.3) * 1.4;
        const iw = Math.ceil(hw);
        for (let k = -iw; k <= iw; k++) {
          if (j < 5) {
            px(wx + k, wy, pick(GOLD, 0.78 - Math.abs(k) * 0.15, Math.round(wx + k), wy, 0.2));
          } else {
            const strand = ((k + 10) & 1) === 0 ? 0.1 : -0.1;
            const lum = 0.62 - Math.abs(k) * 0.12 + strand - (j > 32 ? 0.15 : 0);
            px(wx + k, wy, pick(CORD, lum, Math.round(wx + k), wy, 0.25));
          }
        }
      }
      // Gold silk cap tip
      ell(bx + dir * 14 + sway, by + 36, 4.5, 2.2, GOLD[5]);
    }, OUT_D, 2);
  }

  function drawSparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    work[cy * N + cx] = rgb("#ffffff");
    for (let i = 1; i <= r; i++) {
      const c = i === r ? GOLD[6] : rgb("#ffffff");
      work[cy * N + (cx - i)] = c;
      work[cy * N + (cx + i)] = c;
      work[(cy - i) * N + cx] = c;
      work[(cy + i) * N + cx] = c;
    }
  }

  const sparkleSpots = [[36, 60], [64, 102], [104, 56], [128, 96], [52, 98], [118, 68]];

  // Pack dynamic gold thread & static cord overlay indices for fast rendering
  const gIdx = [], gX = [], gV = [], gSh = [], gB = [];
  for (let i = 0; i < goldMask.length; i++) {
    const m = goldMask[i];
    if (!m) continue;
    gIdx.push(i);
    gX.push(goldX[i]);
    gV.push(goldV[i]);
    gSh.push(goldShade[i] + (m === 2 ? 0.08 : 0));
    gB.push(bayer(i % N, (i / N) | 0) - 0.5);
  }
  const cIdx = [], cCol = [];
  for (let i = 0; i < cordOverlay.length; i++) {
    if (cordOverlay[i]) { cIdx.push(i); cCol.push(cordOverlay[i]); }
  }
  const gLen = gIdx.length, cLen = cIdx.length, gMax = GOLD.length - 1;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const waveX = (f / 48) * 164;

    work.set(base);

    // Traveling golden wave sheen across all woven seigaiha gold threads & brocade borders
    for (let k = 0; k < gLen; k++) {
      const dw = Math.sin(((gX[k] - waveX) / 82) * Math.PI * 2 - gV[k] * 1.4);
      const boost = dw > 0 ? dw * 0.56 : dw * 0.14;
      const gi = clamp(Math.floor((gSh[k] + boost) * gMax + gB[k] * 0.3 + 0.5), 0, gMax);
      work[gIdx[k]] = GOLD[gi];
    }

    // Composite central braided obijime cord & flat knot
    for (let k = 0; k < cLen; k++) work[cIdx[k]] = cCol[k];

    // Swaying crimson-and-gold tassels
    const sway = Math.sin(ph) * 2.5;
    drawTassel(57, 86, -1, sway);
    drawTassel(106, 86, 1, sway);

    // Twinkling golden stars sweeping left-to-right across embroidery
    for (let i = 0; i < sparkleSpots.length; i++) {
      const t = (f - i * 8 + 48) % 48;
      if (t < 10) {
        drawSparkle(sparkleSpots[i][0], sparkleSpots[i][1], [0, 1, 2, 4, 5, 4, 3, 2, 1, 0][t]);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return embroidered_obi_sash_hi;
},
function(){
const fortune_stick_shaker_play_hi = (() => {
  // シャカシャカ振る六角おみくじ遊び　12fps・48コマ（文字なし）
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.45) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT = rgb("#1f121e");
  const VERM = ramp("#4a0b15", "#70121e", "#9c1d28", "#c92f2e", "#e64f40", "#fa7a64", "#ffad99");
  const BLK = ramp("#0f0c17", "#1b1626", "#2b2438", "#3f3652", "#594e70", "#7a6d94");
  const GOLD = ramp("#5e3e0c", "#8f6116", "#c28c24", "#ebc03d", "#ffe06b", "#fff5b3");
  const BAMB = ramp("#704e1e", "#9c7330", "#c99b49", "#e8c06b", "#f7dc8e", "#fff2c2");
  const MOTION_A = rgb("#fff0b0");
  const MOTION_B = rgb("#f2c646");

  // Pre-bake lacquered hexagonal cylinder local template (no text, diamond geometric emblem only)
  const BW = 84, BH = 108;
  const OX = 42, OY = 56;
  const bodyCol = new Uint32Array(BW * BH);
  function buildBodyTemplate() {
    const topV = -39, botV = 41;
    for (let v = topV; v <= botV; v++) {
      for (let u = -29; u <= 29; u++) {
        let curve = 0;
        if (u < -12) curve = ((-12 - u) / 17) * 5.6;
        else if (u > 12) curve = ((u - 12) / 17) * 5.6;
        const sv = Math.round(v - curve);
        const sx = u + OX, sy = sv + OY;
        if (sx < 0 || sy < 0 || sx >= BW || sy >= BH) continue;

        const isCap = v < topV + 9 || v > botV - 9;
        const isGoldBand = Math.abs(v - (topV + 10.5)) < 1.9 || Math.abs(v - (botV - 10.5)) < 1.9;
        const isEdge = Math.abs(u + 12) < 1.3 || Math.abs(u - 12) < 1.3;
        const woodGrain = (noise(u + 40, v >> 2) - 0.5) * 0.06;

        let col;
        if (isCap) {
          const lum = u < -12 ? 0.58 : u < 12 ? 0.78 : 0.25;
          col = pick(BLK, lum + woodGrain, sx, sy, 0.35);
        } else if (isGoldBand) {
          const lum = u < 0 ? 0.88 - (Math.abs(u) / 40) : 0.48 - (u / 55);
          col = pick(GOLD, lum, sx, sy, 0.28);
        } else if (isEdge) {
          col = u < 0 ? GOLD[3] : GOLD[1];
        } else if (u < -12) {
          // Left facet: bright vermilion lacquer with vertical specular sheen
          let lum = 0.86 - ((v - topV) / 80) * 0.28 + woodGrain;
          if (Math.abs(u + 19.5) < 1.4 && v > topV + 14 && v < botV - 14) lum = 0.98;
          col = pick(VERM, lum, sx, sy, 0.35);
        } else if (u <= 12) {
          // Center facet: deep glossy black lacquer with geometric gold hanabishi motif
          const dDiam = Math.abs(u) + Math.abs(v) * 0.72;
          const inDiam = Math.abs(dDiam - 12.2) < 1.75 || (Math.abs(u) < 2.2 && Math.abs(v) < 2.2);
          const inBorder = Math.abs(u) > 7.4 && Math.abs(u) < 8.9 && Math.abs(v) < 21;
          if (inDiam || inBorder) {
            col = pick(GOLD, 0.82 - u * 0.015 - v * 0.008, sx, sy, 0.25);
          } else {
            let lum = 0.54 - u * 0.016 - ((v - topV) / 80) * 0.14 + woodGrain;
            if (Math.abs(u + 5) < 1.0 && v > topV + 14 && v < botV - 14) lum += 0.2;
            col = pick(BLK, lum, sx, sy, 0.35);
          }
        } else {
          // Right facet: shaded deep vermilion
          const lum = 0.42 - ((u - 12) / 17) * 0.24 - ((v - topV) / 80) * 0.1 + woodGrain;
          col = pick(VERM, lum, sx, sy, 0.35);
        }
        bodyCol[sy * BW + sx] = col;
      }
    }

    // Hexagonal top lid with gold-rimmed draw aperture
    for (let u = -29; u <= 29; u++) {
      const hwV = Math.max(0, 12.0 - Math.abs(u) * 0.22);
      for (let vv = -Math.ceil(hwV); vv <= Math.ceil(hwV); vv++) {
        const sx = u + OX, sy = Math.round(topV - 2.5 + vv) + OY;
        if (sx < 0 || sy < 0 || sx >= BW || sy >= BH) continue;
        const dh = Math.hypot(u, vv * 1.65);
        if (dh < 5.2) bodyCol[sy * BW + sx] = rgb("#09060e");
        else if (dh < 7.2) bodyCol[sy * BW + sx] = vv < 0 ? GOLD[2] : GOLD[4];
        else bodyCol[sy * BW + sx] = pick(BLK, 0.86 - vv * 0.03, sx, sy, 0.28);
      }
    }
  }
  buildBodyTemplate();

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const pxX = Math.round(x0 + (x1 - x0) * t);
      const pxY = Math.round(y0 + (y1 - y0) * t);
      for (let dy = -Math.floor(w / 2); dy <= Math.floor(w / 2); dy++) {
        for (let dx = -Math.floor(w / 2); dx <= Math.floor(w / 2); dx++) {
          const x = pxX + dx, y = pxY + dy;
          if (x > 4 && y > 4 && x < N - 5 && y < N - 5) work[y * N + x] = c;
        }
      }
    }
  }
  function drawStar(cx, cy, r, tint) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    work[cy * N + cx] = rgb("#ffffff");
    for (let i = 1; i <= r; i++) {
      const c = i === r ? tint : rgb("#ffffff");
      if (cx - i > 2) work[cy * N + (cx - i)] = c;
      if (cx + i < N - 3) work[cy * N + (cx + i)] = c;
      if (cy - i > 2) work[(cy - i) * N + cx] = c;
      if (cy + i < N - 3) work[(cy + i) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    let tilt = 0.28, shakeX = 0, shakeY = 0, stickOut = 26.0, showLines = false;
    if (f < 24) {
      const s = Math.sin((f / 4) * Math.PI);
      tilt = 0.28 + s * 0.14;
      shakeX = s * 3.4;
      shakeY = Math.sin((f / 4) * Math.PI * 2) * 5.8;
      stickOut = 26.0 + Math.max(0, Math.sin((f / 4) * Math.PI * 2)) * 3.5;
      showLines = Math.abs(Math.cos((f / 4) * Math.PI)) > 0.35;
    } else if (f < 31) {
      const p = (f - 24) / 7;
      const ease = 1 - (1 - p) * (1 - p);
      tilt = 0.28 + ease * 0.18;
      shakeY = -ease * 2.2;
      stickOut = 26.0 + ease * 18.0;
    } else if (f < 41) {
      tilt = 0.46;
      shakeY = -2.2;
      stickOut = 44.0;
    } else {
      const p = (f - 41) / 7;
      tilt = 0.46 - p * 0.18;
      shakeY = -2.2 * (1 - p);
      stickOut = 44.0 - p * 18.0;
    }

    const cx = 73 + shakeX, cy = 100 + shakeY;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function tr(u, v) { return [cx + u * ca - v * sa, cy + u * sa + v * ca]; }

    work.fill(0);

    // 1. Bamboo fortune stick emerging clearly from top draw aperture
    tmp.fill(0);
    let sx0 = N, sy0 = N, sx1 = 0, sy1 = 0;
    const vTop = -39 - stickOut;
    const vBot = -36;
    for (let y = 8; y < 120; y++) {
      const dy = y - cy;
      for (let x = 20; x < N - 20; x++) {
        const dx = x - cx;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 5.0 || v < vTop || v > vBot) continue;
        let col;
        if (v < vTop + 8.5) col = u < 0 ? VERM[5] : VERM[3];
        else if (Math.abs(v - (vTop + 10.2)) < 1.5) col = u < 0 ? GOLD[4] : GOLD[2];
        else col = pick(BAMB, 0.8 - (u / 5.0) * 0.34, x, y, 0.25);
        tmp[y * N + x] = col;
        if (x < sx0) sx0 = x;
        if (x > sx1) sx1 = x;
        if (y < sy0) sy0 = y;
        if (y > sy1) sy1 = y;
      }
    }
    if (sx1 >= sx0) {
      for (let y = Math.max(4, sy0 - 2); y <= Math.min(N - 5, sy1 + 2); y++) {
        for (let x = Math.max(4, sx0 - 2); x <= Math.min(N - 5, sx1 + 2); x++) {
          const i = y * N + x;
          if (tmp[i]) { work[i] = tmp[i]; continue; }
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
              tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) work[i] = OUT;
        }
      }
    }

    // 2. Inverse-mapped hexagonal lacquered wooden shaker body
    tmp.fill(0);
    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (let y = 26; y < N - 10; y++) {
      const dy = y - cy;
      for (let x = 20; x < N - 20; x++) {
        const dx = x - cx;
        const u = Math.round(dx * ca + dy * sa) + OX;
        const v = Math.round(-dx * sa + dy * ca) + OY;
        if (u < 0 || v < 0 || u >= BW || v >= BH) continue;
        const c = bodyCol[v * BW + u];
        if (!c) continue;
        tmp[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
    if (bx1 >= bx0) {
      for (let y = Math.max(4, by0 - 2); y <= Math.min(N - 5, by1 + 2); y++) {
        for (let x = Math.max(4, bx0 - 2); x <= Math.min(N - 5, bx1 + 2); x++) {
          const i = y * N + x;
          if (tmp[i]) { work[i] = tmp[i]; continue; }
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
              tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) work[i] = OUT;
        }
      }
    }

    // 3. Crisp motion arc lines while shaking rhythmically
    if (showLines) {
      const m1 = tr(-40, -10), m2 = tr(-37, 12);
      const m3 = tr(40, -6), m4 = tr(37, 16);
      const m5 = tr(-47, -2), m6 = tr(-45, 8);
      seg(m1[0], m1[1], m2[0], m2[1], MOTION_A, 2);
      seg(m3[0], m3[1], m4[0], m4[1], MOTION_A, 2);
      seg(m5[0], m5[1], m6[0], m6[1], MOTION_B, 2);
    }

    // 4. Golden sparkles bursting around the drawn fortune stick tip
    if (f >= 29 && f < 41) {
      const tip = tr(0, -42 - stickOut);
      const t = f - 29;
      drawStar(tip[0] + 12, tip[1] + 2, [0, 1, 2, 4, 5, 4, 3, 4, 3, 2, 1, 0][t], GOLD[5]);
      if (t >= 3 && t < 10) drawStar(tip[0] - 12, tip[1] + 10, [0, 1, 2, 4, 3, 2, 1][t - 3], VERM[6]);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fortune_stick_shaker_play_hi;
},
function(){
const beetle_rhinoceros_horn_hi = (() => {
  // 光沢のあるカブトの頭角　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.45) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }

  const OUT = rgb("#120914");
  const SHADOW = rgb("#473d52");
  const SHELL = ramp("#0e070c", "#1a0d11", "#2b1514", "#421f1a", "#5c2b21", "#7a3b29", "#9e5437", "#c77850", "#eab088");
  const RIM = ramp("#24172e", "#402b52", "#674980", "#9c7eb8");
  const SPEC_HI = rgb("#fff0c9");
  const WHITE = rgb("#ffffff");

  // Smooth organic SDF-blended horn template for seamless glossy junctions
  const LW = 128, LH = 140;
  const OX = 64, OY = 84;
  const segs = [
    [-12, 33, 13.0, 0, 31, 17.0, 2],
    [0, 31, 17.0, 12, 33, 13.0, 2],
    [-1, 30, 14.5, 0, 11, 11.2, 1],
    [0, 11, 11.2, 1, -7, 9.6, 1],
    [1, -7, 9.6, 1, -24, 9.0, 1],
    [0, -22, 8.6, -18, -38, 6.8, 1],
    [-18, -38, 6.8, -34, -55, 4.6, 1],
    [-34, -55, 4.6, -42, -65, 2.5, 1],
    [-25, -45, 4.0, -17, -62, 2.4, 1],
    [3, -22, 8.6, 20, -38, 6.8, 1],
    [20, -38, 6.8, 35, -55, 4.6, 1],
    [35, -55, 4.6, 43, -65, 2.5, 1],
    [27, -45, 4.0, 19, -62, 2.4, 1],
    [5, 0, 5.2, 16, -7, 2.8, 1]
  ];
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function hornSDF(x, y) {
    let d = 999, m = 1;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const vx = s[3] - s[0], vy = s[4] - s[1];
      const l2 = vx * vx + vy * vy || 1;
      const t = clamp(((x - s[0]) * vx + (y - s[1]) * vy) / l2, 0, 1);
      const px = s[0] + vx * t, py = s[1] + vy * t;
      const r = s[2] + (s[5] - s[2]) * t;
      const sd = Math.hypot(x - px, y - py) - r;
      if (sd < d && i < 2) m = 2;
      else if (sd < d - 1.5 && i >= 2) m = 1;
      d = smin(d, sd, 3.2);
    }
    return [d, m];
  }
  const matZ = new Float32Array(LW * LH);
  const matNx = new Float32Array(LW * LH);
  const matNy = new Float32Array(LW * LH);
  const matU = new Float32Array(LW * LH);
  const matV = new Float32Array(LW * LH);
  const matMask = new Uint8Array(LW * LH);

  function buildHornTemplate() {
    for (let sy = 1; sy < LH - 1; sy++) {
      const y = sy - OY;
      for (let sx = 1; sx < LW - 1; sx++) {
        const x = sx - OX;
        const [d, m] = hornSDF(x, y);
        if (d > 0) continue;
        const idx = sy * LW + sx;
        const gx = hornSDF(x + 0.8, y)[0] - hornSDF(x - 0.8, y)[0];
        const gy = hornSDF(x, y + 0.8)[0] - hornSDF(x, y - 0.8)[0];
        const depth = clamp(-d / 11.0, 0, 1);
        const nz = Math.sqrt(Math.max(0.08, 1 - (1 - depth) * (1 - depth)));
        const nLen = Math.hypot(gx, gy) || 1;
        const xyScale = Math.sqrt(Math.max(0, 1 - nz * nz));
        matNx[idx] = (gx / nLen) * xyScale;
        matNy[idx] = (gy / nLen) * xyScale;
        matZ[idx] = nz;
        matU[idx] = x;
        matV[idx] = y;
        matMask[idx] = y > 24 && m === 2 ? 2 : 1;
      }
    }
  }
  buildHornTemplate();

  function drawStar(cx, cy, r, tint) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    work[cy * N + cx] = WHITE;
    for (let i = 1; i <= r; i++) {
      const c = i === r ? tint : WHITE;
      if (cx - i > 2) work[cy * N + (cx - i)] = c;
      if (cx + i < N - 3) work[cy * N + (cx + i)] = c;
      if (cy - i > 2) work[(cy - i) * N + cx] = c;
      if (cy + i < N - 3) work[(cy + i) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.095;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 82, pivY = 90;
    // Gliding sharp white specular pulse traveling up & down the horn ridge
    const sweepV = ((Math.sin(ph - 0.4) * 0.5 + 0.5) * 98) - 62;

    work.fill(0);
    tmp.fill(0);

    // Subtle grounded shadow below collar base
    const shX = 82 + Math.sin(ph) * 3.0;
    for (let y = 138; y <= 148; y++) {
      for (let x = Math.round(shX - 28); x <= Math.round(shX + 28); x++) {
        const u = (x - shX) / 28, v = (y - 143) / 4.8;
        if (u * u + v * v <= 1.0) work[y * N + x] = SHADOW;
      }
    }

    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (let y = 10; y < N - 10; y++) {
      const dy = y - pivY;
      for (let x = 22; x < N - 22; x++) {
        const dx = x - pivX;
        const lx = Math.round(dx * ca + dy * sa) + OX;
        const ly = Math.round(-dx * sa + dy * ca) + OY;
        if (lx < 0 || ly < 0 || lx >= LW || ly >= LH) continue;
        const tidx = ly * LW + lx;
        const m = matMask[tidx];
        if (!m) continue;
        const nx = matNx[tidx], ny = matNy[tidx], nz = matZ[tidx];
        const vCoord = matV[tidx];

        let col;
        // Cool violet ambient bounce light along lower-right chitinous rim
        if (nx > 0.56 && ny > 0.08) {
          col = pick(RIM, 0.32 + nx * 0.48, x, y, 0.3);
        } else {
          // Sharp gliding specular ridge highlight
          const ridgeD = Math.abs(nx + 0.36);
          const sweepD = Math.abs(vCoord - sweepV);
          if (ridgeD < 0.24 && sweepD < 13.0 && vCoord < 34) {
            col = sweepD < 5.8 ? WHITE : SPEC_HI;
          } else if (ridgeD < 0.14 && vCoord < 28 && vCoord > -62) {
            col = SHELL[8];
          } else if (m === 2 && vCoord > 38) {
            col = SHELL[0];
          } else if (m === 2 && vCoord > 29 && vCoord < 32 && Math.abs(matU[tidx]) < 18) {
            col = SHELL[6];
          } else {
            const spec = Math.pow(clamp(-0.48 * nx - 0.42 * ny + 0.76 * nz, 0, 1), 2.4);
            const baseL = clamp(-0.5 * nx - 0.42 * ny + 0.68 * nz, 0, 1);
            const lum = clamp(Math.pow(baseL, 1.35) * 0.78 + spec * 0.42, 0, 1);
            col = pick(SHELL, lum, x, y, 0.32);
          }
        }
        tmp[y * N + x] = col;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }

    // Crisp 2px deep plum-obsidian selective outline
    if (bx1 >= bx0) {
      const xS = Math.max(4, bx0 - 2), xE = Math.min(N - 5, bx1 + 2);
      const yS = Math.max(4, by0 - 2), yE = Math.min(N - 5, by1 + 2);
      for (let y = yS; y <= yE; y++) {
        for (let x = xS; x <= xE; x++) {
          const i = y * N + x;
          if (tmp[i]) { work[i] = tmp[i]; continue; }
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
              tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) work[i] = OUT;
        }
      }
    }

    // Crisp specular sparkles at twin prong tips & mid-shaft ridge
    function tr(u, v) { return [pivX + u * ca - v * sa, pivY + u * sa + v * ca]; }
    const pL = tr(-38, -65), pR = tr(40, -65), pM = tr(-4, -9);
    const t1 = f % 48;
    if (t1 >= 6 && t1 < 18) drawStar(pL[0], pL[1], [0, 1, 2, 4, 5, 4, 3, 2, 2, 1, 0, 0][t1 - 6], SPEC_HI);
    const t2 = (f + 22) % 48;
    if (t2 >= 4 && t2 < 16) drawStar(pR[0], pR[1], [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][t2 - 4], RIM[3]);
    const t3 = (f + 36) % 48;
    if (t3 < 12) drawStar(pM[0], pM[1], [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][t3], WHITE);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beetle_rhinoceros_horn_hi;
},
function(){
const sleigh_bells_leather_strap_hi = (() => {
  // 革帯に並ぶ冬のそり鈴打楽器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.4) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT = rgb("#21121f");
  const LTH = ramp("#3b0914", "#5c111d", "#851b2a", "#b02b36", "#d44644", "#ed6b5e", "#ff9e8c");
  const STITCH = rgb("#ffe3b5");
  const GOLD = ramp("#522f08", "#7d4a0e", "#ad6d17", "#d99826", "#f2c244", "#ffe170", "#fff5b3", "#fffde0");
  const MET = ramp("#3e4657", "#657087", "#94a0b8", "#ccd6e8", "#f0f5fc");
  const SLIT = rgb("#331b06");
  const CHIME = rgb("#fff0ad");

  // Pre-build unrotated crimson leather strap + top loop handle + keeper belt + rivets
  const LW = 132, LH = 82;
  const OX = 66, OY = 8;
  const strapBuf = new Uint32Array(LW * LH);
  function buildStrap() {
    // 1. Wide top curved crimson leather handle loop
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      const cu = Math.cos(a) * 34;
      const cv = 18 + Math.sin(a) * 15.5;
      const R = 5.6;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (dx * dx + dy * dy > R * R) continue;
          const sx = Math.round(cu + dx) + OX;
          const sy = Math.round(cv + dy) + OY;
          if (sx < 1 || sy < 1 || sx >= LW - 1 || sy >= LH - 1) continue;
          const pebble = (noise(sx, sy) - 0.5) * 0.08;
          const lum = 0.72 - Math.sin(a) * 0.24 - Math.cos(a) * 0.12 - (dx * 0.04 + dy * 0.06) + pebble;
          strapBuf[sy * LW + sx] = pick(LTH, lum, sx, sy, 0.35);
        }
      }
    }
    // Warm cream saddle stitching along handle loop
    for (let a = 0.15; a < Math.PI * 2; a += 0.22) {
      const sx = Math.round(Math.cos(a) * 34) + OX;
      const sy = Math.round(18 + Math.sin(a) * 15.5) + OY;
      if (sx > 1 && sy > 1 && sx < LW - 2 && sy < LH - 2) {
        strapBuf[sy * LW + sx] = STITCH;
        strapBuf[sy * LW + sx + 1] = STITCH;
      }
    }

    // 2. Arched horizontal leather bell strap
    for (let u = -49; u <= 49; u++) {
      const norm = u / 49;
      const vCenter = 49 + (1 - norm * norm) * 10.5;
      for (let dv = -9; dv <= 9; dv++) {
        const sx = u + OX;
        const sy = Math.round(vCenter + dv) + OY;
        if (sx < 1 || sy < 1 || sx >= LW - 1 || sy >= LH - 1) continue;
        const isStitch = Math.abs(dv) >= 5.5 && Math.abs(dv) <= 6.8 && ((u + 60) % 9 < 4);
        if (isStitch) {
          strapBuf[sy * LW + sx] = STITCH;
        } else {
          const pebble = (noise(sx, sy) - 0.5) * 0.09;
          let lum = 0.78 - (dv / 9) * 0.36 - Math.abs(norm) * 0.2 + pebble;
          if (dv < -7) lum = 0.9;
          else if (dv > 7) lum = 0.18;
          strapBuf[sy * LW + sx] = pick(LTH, lum, sx, sy, 0.38);
        }
      }
    }

    // 3. Central vertical leather cinch keeper & twin gleaming brass rivets
    for (let v = 32; v <= 64; v++) {
      for (let u = -8; u <= 8; u++) {
        const sx = u + OX, sy = v + OY;
        if (sx < 1 || sy < 1 || sx >= LW - 1 || sy >= LH - 1) continue;
        const edge = Math.abs(u) >= 7;
        const lum = edge ? 0.22 : 0.76 - (u / 8) * 0.24 - ((v - 32) / 32) * 0.18;
        strapBuf[sy * LW + sx] = pick(LTH, lum, sx, sy, 0.3);
      }
    }
    for (const rv of [39, 56]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 14) continue;
          const sx = dx + OX, sy = rv + dy + OY;
          const z = Math.sqrt(Math.max(0, 1 - d2 / 14));
          strapBuf[sy * LW + sx] = pick(GOLD, clamp(-0.4 * (dx / 4) - 0.5 * (dy / 4) + 0.72 * z + 0.15, 0, 1), sx, sy, 0.25);
        }
      }
      strapBuf[(rv - 1 + OY) * LW + (OX - 1)] = GOLD[7];
    }
  }
  buildStrap();

  let cur = work, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function drawBell(cx, cy, r, glint) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    // Steel eyelet mounting loop
    ell(cx, cy - r + 1.0, 3.2, 2.8, (x, y, u, v) => pick(MET, 0.72 - u * 0.25 - v * 0.3, x, y, 0.25));
    // Gleaming spherical golden jingle bell
    ell(cx, cy, r, r, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const spec = Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
      const lum = clamp(0.14 + spec * 0.86 + glint * 0.32, 0, 1);
      return pick(GOLD, lum, x, y, 0.35);
    });
    // Equatorial crimped seam ridge
    for (let dx = -Math.round(r) + 1; dx <= Math.round(r) - 1; dx++) {
      const ry = cy + Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * 1.4;
      px(cx + dx, ry, GOLD[0]);
      if (Math.abs(dx) < r * 0.75) px(cx + dx, ry - 1, GOLD[5]);
    }
    // Acoustic bottom cross-slit opening
    seg(cx - r * 0.42, cy + r * 0.42, cx + r * 0.42, cy + r * 0.42, SLIT, 2.0);
    ell(cx - r * 0.42, cy + r * 0.42, 1.8, 1.8, SLIT);
    ell(cx + r * 0.42, cy + r * 0.42, 1.8, 1.8, SLIT);
    // Bright crisp specular highlight
    ell(cx - r * 0.35, cy - r * 0.35, r * 0.22, r * 0.16, GOLD[7]);
    px(cx - r * 0.38, cy - r * 0.38, rgb("#ffffff"));

    cur = work;
    if (bx1 >= bx0) {
      for (let y = Math.max(4, by0 - 2); y <= Math.min(N - 5, by1 + 2); y++) {
        for (let x = Math.max(4, bx0 - 2); x <= Math.min(N - 5, bx1 + 2); x++) {
          const i = y * N + x;
          if (tmp[i]) { work[i] = tmp[i]; continue; }
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
              tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) work[i] = OUT;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    work[cy * N + cx] = rgb("#ffffff");
    for (let i = 1; i <= r; i++) {
      const c = i === r ? GOLD[6] : rgb("#ffffff");
      work[cy * N + (cx - i)] = c;
      work[cy * N + (cx + i)] = c;
      work[(cy - i) * N + cx] = c;
      work[(cy + i) * N + cx] = c;
    }
  }

  const bellUs = [-40, -20, 0, 20, 40];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const swing = Math.sin(ph * 2) * 0.11;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const pivX = 82, pivY = 34;
    function tr(u, v) { return [pivX + u * ca - v * sa, pivY + u * sa + v * ca]; }

    work.fill(0);
    tmp.fill(0);

    // Inverse-map crimson leather handle & arched strap
    let bx0s = N, by0s = N, bx1s = 0, by1s = 0;
    for (let y = 18; y < 126; y++) {
      const dy = y - pivY;
      for (let x = 16; x < N - 16; x++) {
        const dx = x - pivX;
        const u = Math.round(dx * ca + dy * sa) + OX;
        const v = Math.round(-dx * sa + dy * ca) + OY;
        if (u < 0 || v < 0 || u >= LW || v >= LH) continue;
        const c = strapBuf[v * LW + u];
        if (!c) continue;
        tmp[y * N + x] = c;
        if (x < bx0s) bx0s = x;
        if (x > bx1s) bx1s = x;
        if (y < by0s) by0s = y;
        if (y > by1s) by1s = y;
      }
    }
    if (bx1s >= bx0s) {
      for (let y = Math.max(4, by0s - 2); y <= Math.min(N - 5, by1s + 2); y++) {
        for (let x = Math.max(4, bx0s - 2); x <= Math.min(N - 5, bx1s + 2); x++) {
          const i = y * N + x;
          if (tmp[i]) { work[i] = tmp[i]; continue; }
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
              tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) work[i] = OUT;
        }
      }
      for (let y = by0s; y <= by1s; y++) tmp.fill(0, y * N + bx0s, y * N + bx1s + 1);
    }

    // Five golden spherical sleigh bells gleaming in sequence left-to-right
    const wavePos = ((f / 48) * 10) % 5;
    for (let i = 0; i < 5; i++) {
      const bu = bellUs[i];
      const norm = bu / 52;
      const bv = 74 + (1 - norm * norm) * 12.5;
      const lag = Math.sin(ph * 2 - i * 0.3) * 2.2;
      const bp = tr(bu + lag, bv);
      const dist = Math.min(Math.abs(wavePos - i), 5 - Math.abs(wavePos - i));
      const glint = Math.max(0, 1 - dist * 0.9);
      const r = i === 2 ? 12.4 : (i === 1 || i === 3 ? 11.6 : 10.8);
      drawBell(bp[0], bp[1], r, glint);
    }

    // Sequential sparkle bursts on the five bells
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 9 + 48) % 48;
      if (t < 10) {
        const bu = bellUs[i];
        const norm = bu / 52;
        const bv = 74 + (1 - norm * norm) * 12.5;
        const sp = tr(bu - 3, bv - 4);
        drawStar(sp[0], sp[1], [0, 1, 2, 4, 5, 4, 3, 2, 1, 0][t]);
      }
    }

    // Festive jingling chime arc lines on brisk swing
    const spd = Math.cos(ph * 2);
    if (Math.abs(spd) > 0.55) {
      const dir = spd > 0 ? 1 : -1;
      const w1 = tr(dir * 54, 67), w2 = tr(dir * 56, 83);
      const w3 = tr(dir * 58, 71), w4 = tr(dir * 60, 79);
      cur = work;
      seg(w1[0], w1[1], w2[0], w2[1], CHIME, 2);
      seg(w3[0], w3[1], w4[0], w4[1], GOLD[5], 2);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleigh_bells_leather_strap_hi;
},
function(){
const peat_bog_hummock_isle_hi = (() => {
  // 水苔が盛り上がる湿原の小島　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const islandSprite = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_W = rgb("#211214");
  const OUT_M = rgb("#1c2b1a");
  const OUT_G = rgb("#3f5948");
  const BOG = ramp("#1d110f", "#331e16", "#4f2f20", "#6e432b", "#8f5b38", "#b57e50", "#d9a878");
  const PEAT = ramp("#1e110c", "#362016", "#523222", "#70462e");
  const MOSS_G = ramp("#1e361c", "#315426", "#4a782f", "#6a9e39", "#8fbf4a", "#b4d966", "#d8f090");
  const MOSS_R = ramp("#3b1614", "#5c241b", "#823824", "#ab5231", "#cf7246", "#e8986b");
  const BERRY = ramp("#611022", "#a31e36", "#e0384c", "#ff7885", "#ffc4cb");
  const PLUME = ramp("#cdd8c5", "#e8f0e2", "#ffffff");
  const DEW_A = rgb("#c9eef2");
  const DEW_B = rgb("#e8fff0");
  const WHITE = rgb("#ffffff");

  let cur = islandSprite, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(dest, draw, edgeFn, thick = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (!edgeFn) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function mossLump(cx, cy, rx, ry, russetBias) {
    ell(cx, cy, rx, ry, (x, y, u, v, d2) => {
      const clump = Math.sin(x * 0.42 + y * 0.28) * 0.14 + Math.cos(x * 0.25 - y * 0.52) * 0.11;
      const tuft = (noise(x >> 1, y >> 1) - 0.5) * 0.22;
      const lum = 0.72 - u * 0.22 - v * 0.44 + (1 - d2) * 0.14 + clump + tuft;
      const useRed = russetBias && (u > 0.18 || v > 0.28 || noise(x >> 2, y >> 2) > 0.62);
      return pick(useRed ? MOSS_R : MOSS_G, lum, x, y, 0.55);
    });
  }

  // Bake static mossy hummock islet & peat base collar (moves smoothly up/down by integer bob)
  function buildIsland() {
    islandSprite.fill(0);
    // Dark damp peat shoreline shelf
    part(islandSprite, () => {
      ell(82, 100, 48, 17.5, (x, y, u, v) => {
        const g = (noise(x, y) - 0.5) * 0.2;
        return pick(PEAT, 0.68 - v * 0.45 - Math.abs(u) * 0.22 + g, x, y, 0.5);
      });
    }, OUT_W, 2);

    // Plush overlapping sphagnum moss cushions (chartreuse green + russet copper patches)
    part(islandSprite, () => {
      mossLump(57, 86, 23, 17.5, true);
      mossLump(107, 86, 22, 17.0, true);
      mossLump(52, 92, 20, 15.0, false);
      mossLump(111, 93, 19, 14.5, false);
      mossLump(82, 75, 31, 23.0, false);
      mossLump(72, 95, 18.5, 12.6, true);
      mossLump(97, 95, 17.5, 12.2, false);

      // Fuzzy sphagnum crown highlights
      for (const [mx, my] of [[68, 63], [80, 58], [93, 63], [55, 81], [108, 83], [84, 75], [74, 72]]) {
        ell(mx, my, 2.8, 1.8, MOSS_G[6]);
        px(mx + 2, my + 1, MOSS_G[5]);
      }
      // Glossy crimson bog cranberries nestled on moss
      for (const [bx, by] of [[63, 88], [89, 90], [104, 86], [76, 78]]) {
        ell(bx, by, 3.3, 3.1, (x, y, u, v, d2) => {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          return pick(BERRY, clamp(-0.4 * u - 0.5 * v + 0.72 * z, 0, 1), x, y, 0.3);
        });
        px(bx - 1, by - 1, BERRY[4]);
      }
    }, OUT_M, 2);
  }
  buildIsland();

  // Pre-build bog water slab base
  const waterBase = new Uint32Array(N * N);
  part(waterBase, () => {
    ell(82, 117, 67, 27.5, (x, y, u, v) => pick(BOG, 0.25 - v * 0.16 - Math.abs(u) * 0.12, x, y, 0.5));
    ell(82, 110, 67, 25.5, (x, y, u, v) => pick(BOG, 0.52 - v * 0.28 - Math.abs(u) * 0.16, x, y, 0.55));
  }, OUT_W, 2);

  // Pack static island & water indices for blazing-fast rendering
  const islandX = [], islandY = [], islandCol = [];
  for (let y = 38; y < 126; y++) {
    for (let x = 24; x < 140; x++) {
      const c = islandSprite[y * N + x];
      if (c) { islandX.push(x); islandY.push(y); islandCol.push(c); }
    }
  }
  const islLen = islandX.length;

  const waterIdx = [];
  const waterR = [];
  const waterC = [];
  for (let y = 84; y <= 136; y++) {
    for (let x = 15; x <= 149; x++) {
      const u = (x - 82) / 67, v = (y - 110) / 25.5;
      if (u * u + v * v <= 0.96) {
        const i = y * N + x;
        waterIdx.push(i);
        waterR.push(Math.hypot(u, v) * 16);
        waterC.push(pick(BOG, 0.72 - v * 0.25 - Math.abs(u) * 0.15, x, y, 0.45));
      }
    }
  }
  const watLen = waterIdx.length;

  const dews = [[71, 66], [88, 70], [51, 86], [107, 90], [78, 90], [95, 76]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.1);
    const sw = Math.sin(ph) * 4.8;

    work.set(waterBase);

    // Subtle concentric rippling peat water sheen
    const p2 = ph * 2;
    for (let k = 0; k < watLen; k++) {
      if (Math.sin(waterR[k] - p2) > 0.7) work[waterIdx[k]] = waterC[k];
    }

    // Drifting warm amber surface light streaks
    cur = work;
    const wx = 30 + Math.sin(ph) * 4.5;
    seg(wx, 117, wx + 20, 117, BOG[5], 1.6);
    seg(112 - Math.sin(ph) * 4.5, 123, 128 - Math.sin(ph) * 4.5, 123, BOG[5], 1.6);
    seg(56 + Math.cos(ph) * 3.5, 129, 76 + Math.cos(ph) * 3.5, 129, BOG[4], 1.4);

    // Composite floating sphagnum moss hummock island shifted vertically by bob
    for (let k = 0; k < islLen; k++) {
      const ty = islandY[k] + bob;
      work[ty * N + islandX[k]] = islandCol[k];
    }

    // Gently swaying bog cottongrass plumes & slender sedge blades on summit
    part(work, () => {
      seg(75, 58 + bob, 68 + sw, 41 + bob, MOSS_G[2], 2.0);
      ell(68 + sw, 39 + bob, 6.8, 4.4, (x, y, u, v) => pick(PLUME, 0.72 - v * 0.3, x, y, 0.35));
      px(66 + sw, 37 + bob, WHITE);
      seg(90, 60 + bob, 102 + sw * 0.85, 45 + bob, MOSS_G[2], 2.0);
      ell(102 + sw * 0.85, 43 + bob, 5.8, 3.8, (x, y, u, v) => pick(PLUME, 0.72 - v * 0.3, x, y, 0.35));
      px(100 + sw * 0.85, 41 + bob, WHITE);
      seg(65, 65 + bob, 53 + sw * 0.7, 50 + bob, MOSS_G[3], 2.0);
      seg(99, 68 + bob, 114 + sw * 0.7, 55 + bob, MOSS_G[3], 2.0);
    }, OUT_G, 1);

    // Twinkling morning dew droplets nestled across the plush moss mounds
    cur = work;
    for (let i = 0; i < dews.length; i++) {
      const dx = dews[i][0], dy = dews[i][1] + bob;
      const t = (f + i * 8) % 48;
      ell(dx, dy, 1.3, 1.3, DEW_A);
      if (t < 10) {
        px(dx, dy, WHITE);
        if (t >= 2 && t <= 6) {
          const r = t === 4 ? 3 : 2;
          for (let k = 1; k <= r; k++) {
            const c = k === r ? DEW_B : WHITE;
            px(dx - k, dy, c); px(dx + k, dy, c);
            px(dx, dy - k, c); px(dx, dy + k, c);
          }
        }
      }
    }

    // Soft shoreline water ripple highlights expanding outward
    const rp = (f % 24) / 24;
    if (rp < 0.85) {
      const rw = 46 + rp * 16;
      ell(82 - rw, 105, 2.2, 1.1, BOG[6]);
      ell(82 + rw, 105, 2.2, 1.1, BOG[6]);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peat_bog_hummock_isle_hi;
},
function(){
const foam_glider_shark_hi = (() => {
  // 手投げで飛ぶサメ型の軽飛行機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.45) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT = rgb("#1f172b");
  const BLU = ramp("#133666", "#1d5194", "#2a70c2", "#4394e3", "#6bb6f5", "#9ed5ff", "#d4edff");
  const WHT = ramp("#7d90ad", "#a3b5cc", "#c7d4e6", "#e1eaf5", "#f2f7fc", "#ffffff");
  const MOUTH = rgb("#261c36");
  const TONGUE = rgb("#e05e78");
  const TRAIL_A = rgb("#ffffff");
  const TRAIL_B = rgb("#cce8ff");

  let cur = work, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edgeCol = OUT, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = work;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { work[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) work[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Molded EPP foam bead micro-texture
  function foamBead(x, y) {
    const n = noise(x >> 1, y >> 1);
    return n > 0.78 ? 0.08 : n < 0.2 ? -0.07 : 0;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.sin(ph) * 10.0;
    const pitch = -Math.cos(ph) * 0.14;
    const roll = Math.sin(ph) * 2.0;
    const ca = Math.cos(pitch), sa = Math.sin(pitch);
    const pivX = 80, pivY = 82 + dy;
    function tr(u, v) { return [pivX + u * ca - v * sa, pivY + u * sa + v * ca]; }

    work.fill(0);
    cur = work;

    // 1. Crisp airy gliding slipstream wind trails
    for (let i = 0; i < 20; i++) {
      const k = (i + f * 0.85) % 20;
      const rx = 100 + k * 2.4;
      const wy = 82 + Math.sin(ph - i * 0.22) * 9.5;
      if (i % 3 !== 2 && rx < 151) {
        seg(rx, wy - 7, rx + 3, wy - 7, i < 10 ? TRAIL_A : TRAIL_B, 1.6);
      }
      if (i % 4 === 1 && rx < 149) {
        seg(rx + 2, wy + 12, rx + 5, wy + 12, TRAIL_B, 1.4);
      }
    }

    // 2. Far swept blue foam wing
    part(() => {
      poly([tr(-2, -10), tr(21, -31 - roll * 1.4), tr(38, -28 - roll * 1.4), tr(24, -5)], (x, y) => {
        const lum = 0.45 - (y - pivY) * 0.012 + foamBead(x, y);
        return pick(BLU, lum, x, y, 0.38);
      });
      poly([tr(13, -19), tr(23, -27 - roll), tr(29, -25 - roll), tr(19, -16)], (x, y) => pick(WHT, 0.85 + foamBead(x, y), x, y, 0.3));
    }, OUT, 2);

    // 3. Crescent shark foam tail fin
    part(() => {
      poly([tr(38, -5), tr(60, -29), tr(55, -7), tr(62, 16), tr(41, 2)], (x, y) => {
        const lum = 0.72 - (y - pivY) * 0.016 + foamBead(x, y);
        return pick(BLU, lum, x, y, 0.4);
      });
      const t0 = tr(45, -10), t1 = tr(57, -23);
      seg(t0[0], t0[1], t1[0], t1[1], WHT[5], 2.0);
    }, OUT, 2);

    // 4. Swept dorsal shark fin (forward to separate cleanly from far wing)
    part(() => {
      poly([tr(-21, -14), tr(-5, -43), tr(10, -38), tr(5, -12)], (x, y) => {
        const lum = 0.88 - (y - (pivY - 43)) * 0.015 + foamBead(x, y);
        return pick(BLU, lum, x, y, 0.4);
      });
      const s0 = tr(-16, -18), s1 = tr(-4, -39);
      seg(s0[0], s0[1], s1[0], s1[1], BLU[6], 2.0);
      const b0 = tr(-15, -14), b1 = tr(2, -14);
      seg(b0[0], b0[1], b1[0], b1[1], WHT[4], 1.6);
    }, OUT, 2);

    // 5. Rounded two-tone blue & white EPP foam shark fuselage
    part(() => {
      for (let u = -60; u <= 48; u++) {
        const norm = (u + 5) / 55;
        let topV, botV;
        if (u < -34) {
          const t = (u + 60) / 26;
          topV = -Math.sin(t * Math.PI * 0.5) * 19.6;
          botV = Math.sin(t * Math.PI * 0.5) * 16.4;
        } else {
          const t = (u + 34) / 82;
          topV = -19.6 + t * 14.0;
          botV = 16.4 - t * 13.4;
        }
        const iT = Math.ceil(topV), iB = Math.floor(botV);
        const splitV = u < -19 ? 6.2 : 2.4 - (u + 19) * 0.08;
        for (let v = iT; v <= iB; v++) {
          const p = tr(u, v);
          const rx = Math.round(p[0]), ry = Math.round(p[1]);
          const fb = foamBead(rx, ry);
          if (v < splitV) {
            const prof = (v - topV) / Math.max(1, botV - topV);
            const lum = 0.88 - prof * 0.58 - norm * 0.1 + fb;
            px(rx, ry, pick(BLU, lum, rx, ry, 0.42));
          } else {
            const lum = 0.94 - (v - splitV) * 0.042 + fb;
            px(rx, ry, pick(WHT, lum, rx, ry, 0.36));
          }
        }
      }
      // Glossy cute cartoon shark eye & catchlight
      const eye = tr(-38, -6);
      ell(eye[0], eye[1], 4.8, 4.8, MOUTH);
      ell(eye[0] - 1.4, eye[1] - 1.6, 1.8, 1.8, rgb("#ffffff"));
      px(eye[0] + 1.5, eye[1] + 1.8, BLU[5]);

      // Playful grinning shark mouth with tiny crisp triangular teeth & rosy tongue
      for (let u = -50; u <= -29; u++) {
        const mv = 7.6 - (u + 39.5) ** 2 * 0.013;
        const p = tr(u, mv);
        px(p[0], p[1], MOUTH);
        px(p[0], p[1] + 1, MOUTH);
        px(p[0], p[1] + 2, TONGUE);
        px(p[0], p[1] + 3, TONGUE);
      }
      for (const tu of [-46, -40, -34]) {
        const tp = tr(tu, 7.0);
        ell(tp[0], tp[1], 1.5, 1.5, rgb("#ffffff"));
      }

      // Three crisp molded gill slits behind eye
      for (let g = 0; g < 3; g++) {
        const gu = -19 + g * 6.8;
        const g0 = tr(gu, -5), g1 = tr(gu, 5);
        seg(g0[0], g0[1], g1[0], g1[1], BLU[0], 1.8);
      }

      // Soft white molded nose bumper cushion
      const nose = tr(-58.5, 0);
      ell(nose[0], nose[1], 4.8, 6.8, (x, y, u, v) => pick(WHT, 0.88 - v * 0.28 + foamBead(x, y), x, y, 0.3));
      ell(nose[0] - 1.2, nose[1] - 2.4, 1.6, 2.2, rgb("#ffffff"));
    }, OUT, 2);

    // 6. Near wide swept blue-and-white foam wing
    part(() => {
      poly([tr(-17, 0), tr(19, 34 + roll * 2.4), tr(39, 29 + roll * 2.4), tr(19, -2)], (x, y) => {
        const lum = 0.88 - (y - pivY) * 0.011 + foamBead(x, y);
        return pick(BLU, lum, x, y, 0.4);
      });
      // Crisp white foam racing stripe
      poly([tr(0, 7), tr(17, 24 + roll * 1.5), tr(29, 20 + roll * 1.5), tr(12, 5)], (x, y) => pick(WHT, 0.92 + foamBead(x, y), x, y, 0.3));
      const e0 = tr(-15, 2), e1 = tr(18, 32 + roll * 2.3);
      seg(e0[0], e0[1], e1[0], e1[1], BLU[6], 1.8);
    }, OUT, 2);

    // 7. Crisp sparkle twinkle off nose bumper
    const k = f % 24;
    if (k < 8) {
      const sp = tr(-52, -10);
      const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
      work[sy * N + sx] = rgb("#ffffff");
      if (k >= 2 && k <= 5) {
        const r = k === 3 || k === 4 ? 4 : 2;
        for (let i = 1; i <= r; i++) {
          const c = i === r ? TRAIL_B : rgb("#ffffff");
          work[sy * N + (sx - i)] = c;
          work[sy * N + (sx + i)] = c;
          work[(sy - i) * N + sx] = c;
          work[(sy + i) * N + sx] = c;
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foam_glider_shark_hi;
},
function(){
const calligraphy_dip_nib_set_hi = (() => {
  // 交換用の真鍮ペン先丸缶　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tinBack = new Uint32Array(N * N);
  const tinFront = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.4) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT = rgb("#1c1524");
  const SHADOW = rgb("#424759");
  const TIN = ramp("#10101c", "#1d1f2e", "#2e3147", "#454963", "#646a8a", "#8e96b5", "#c0c8e0", "#f0f4fc");
  const VEL = ramp("#0c0b14", "#151221", "#221d33", "#322a47");
  const BRASS = ramp("#4a2d08", "#734810", "#a16b18", "#cc9224", "#ebc03d", "#ffdf6b", "#fff3ab", "#fffce0");
  const SLIT_DARK = rgb("#2b1705");
  const HOLE_DARK = rgb("#150f1c");
  const WHITE = rgb("#ffffff");

  const CX = 82, CY = 98;
  let cur = tinBack, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function part(dest, draw, edgeCol = OUT, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildTin() {
    tinBack.fill(0);
    cur = tinBack;
    // Contact shadow beneath round tin
    ell(CX, 140, 60, 9.8, SHADOW);

    part(tinBack, () => {
      // Brushed metal cylindrical side wall
      for (let j = 18; j >= 0; j--) {
        ell(CX, CY + j, 61.5, 33.0, (x, y, u) => {
          const band = Math.sin((u + 0.35) * Math.PI * 1.4) * 0.22;
          const lum = clamp(0.36 - u * 0.34 - j * 0.015 + band, 0, 1);
          return pick(TIN, lum, x, y, 0.4);
        });
      }
      // Rolled outer metallic tin rim
      ell(CX, CY, 61.5, 33.0, (x, y, u, v) => pick(TIN, 0.78 - u * 0.24 - v * 0.34, x, y, 0.35));
      // Plush dark velvet liner cushion inside tin
      ell(CX, CY + 1.2, 55.0, 27.6, (x, y, u, v) => {
        const fuzz = (noise(x, y) - 0.5) * 0.14;
        return pick(VEL, 0.58 - v * 0.32 - u * 0.15 + fuzz, x, y, 0.5);
      });
    }, OUT, 2);

    // Front rim arc overlaid in front of nib shanks so they sit inside the tin
    tinFront.fill(0);
    cur = tinFront;
    for (let a = 0.18; a <= Math.PI - 0.18; a += 0.012) {
      const rx = CX + Math.cos(a) * 58.6;
      const ry = CY + Math.sin(a) * 30.2;
      const lum = 0.86 - Math.cos(a) * 0.26;
      const c = pick(TIN, lum, Math.round(rx), Math.round(ry), 0.25);
      for (let k = -2; k <= 2; k++) {
        px(CX + Math.cos(a) * (58.6 + k * 0.8), CY + Math.sin(a) * (30.2 + k * 0.8), k === 0 ? c : k > 0 ? TIN[3] : TIN[6]);
      }
    }
  }
  buildTin();

  const angles = [-0.62, -0.31, 0.0, 0.31, 0.62];
  const basePts = [[60, 108], [70, 111], [82, 111], [94, 111], [104, 108]];
  const nibCenterXs = basePts.map((bp, i) => bp[0] + Math.sin(angles[i]) * 44);
  const nIdx = [], nNib = [], nKind = [], nLum = [], nB = []; // kind: 0 brass, 1 hole, 2 slit, 3 tip

  // Pre-bake 5 fanned nib outlines into tinBack & record dynamic sheen pixel lists!
  function buildNibs() {
    for (let i = 0; i < 5; i++) {
      const ox = basePts[i][0], oy = basePts[i][1];
      const ang = angles[i];
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const len = 63;
      const meta = new Uint8Array(N * N); // 1 brass, 2 hole, 3 slit, 4 tip
      const lumMap = new Float32Array(N * N);
      tmp.fill(0);
      bx0 = by0 = N; bx1 = by1 = 0;
      for (let t = 0; t <= len * 2; t++) {
        const u = t * 0.5;
        const s = u / len;
        let hw;
        if (s < 0.35) hw = 6.3 - s * 3.4;
        else if (s < 0.56) hw = 5.1 + Math.sin(((s - 0.35) / 0.21) * Math.PI * 0.5) * 5.4;
        else hw = 10.5 * Math.pow(1 - (s - 0.56) / 0.44, 0.85);
        const ihw = Math.ceil(hw + 0.5);
        for (let v = -ihw; v <= ihw; v += 0.65) {
          if (Math.abs(v) > hw + 0.1) continue;
          const rx = Math.round(ox + v * ca + u * sa);
          const ry = Math.round(oy + v * sa - u * ca);
          if (rx < 4 || ry < 4 || rx > N - 5 || ry > N - 5) continue;
          const idx = ry * N + rx;
          tmp[idx] = 1;
          if (rx < bx0) bx0 = rx;
          if (rx > bx1) bx1 = rx;
          if (ry < by0) by0 = ry;
          if (ry > by1) by1 = ry;
          if ((u - 39.0) ** 2 + v * v < 9.0) {
            meta[idx] = 2;
          } else if (u >= 42.0 && u <= len - 2 && Math.abs(v) < 0.9) {
            meta[idx] = 3;
          } else {
            let lum = 0.74 - (v / (hw + 1.0)) * 0.46 + (s > 0.6 ? 0.14 : 0);
            if (Math.abs(u - 25) < 1.2 && Math.abs(v) < 4.2) lum -= 0.22;
            meta[idx] = 1;
            lumMap[idx] = lum;
          }
        }
      }
      const tx = Math.round(ox + len * sa), ty = Math.round(oy - len * ca);
      meta[ty * N + tx] = 4; tmp[ty * N + tx] = 1;

      if (bx1 >= bx0) {
        const xS = Math.max(2, bx0 - 2), xE = Math.min(N - 3, bx1 + 2);
        const yS = Math.max(2, by0 - 2), yE = Math.min(N - 3, by1 + 2);
        for (let y = yS; y <= yE; y++) {
          for (let x = xS; x <= xE; x++) {
            const idx = y * N + x;
            if (tmp[idx]) {
              if (!tinFront[idx]) {
                nIdx.push(idx);
                nNib.push(i);
                nKind.push(meta[idx] - 1);
                nLum.push(lumMap[idx]);
                nB.push((bayer(x, y) - 0.5) * 0.3);
              }
            } else if (!tinFront[idx] && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - N] || tmp[idx + N] ||
                       tmp[idx - 2] || tmp[idx + 2] || tmp[idx - 2 * N] || tmp[idx + 2 * N])) {
              tinBack[idx] = OUT;
            }
          }
        }
      }
    }
    // Re-bake front tin rim over everything static
    for (let i = 0; i < tinFront.length; i++) {
      if (tinFront[i]) tinBack[i] = tinFront[i];
    }
  }
  buildNibs();
  const nLen = nIdx.length, bMax = BRASS.length - 1;

  function drawStar(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    work[cy * N + cx] = WHITE;
    for (let i = 1; i <= r; i++) {
      const c = i === r ? BRASS[6] : WHITE;
      work[cy * N + (cx - i)] = c;
      work[cy * N + (cx + i)] = c;
      work[(cy - i) * N + cx] = c;
      work[(cy + i) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const shineX = ((f % 36) / 36) * 140 + 14;
    const dSweep = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) dSweep[i] = Math.abs(nibCenterXs[i] - shineX);

    work.set(tinBack);

    // Blazing-fast real-time specular sheen sweep across all 5 brass nibs
    for (let k = 0; k < nLen; k++) {
      const kind = nKind[k];
      if (kind === 1) { work[nIdx[k]] = HOLE_DARK; continue; }
      const d = dSweep[nNib[k]];
      if (kind === 2) { work[nIdx[k]] = d < 6.5 ? WHITE : SLIT_DARK; continue; }
      if (kind === 3) { work[nIdx[k]] = BRASS[7]; continue; }
      const boost = d < 14.0 ? (1 - d / 14.0) * 0.68 : 0;
      const bi = clamp(Math.floor((nLum[k] + boost) * bMax + nB[k] + 0.5), 0, bMax);
      work[nIdx[k]] = BRASS[bi];
    }

    // Traveling metal rim catchlight gliding along curved front tin wall
    const gx = 38 + ((f * 1.45) % 88);
    if (Math.abs(gx - CX) < 44) {
      const u = (gx - CX) / 61.5;
      const gy = Math.round(CY + Math.sqrt(Math.max(0, 1 - u * u)) * 33.0 + 7);
      for (let k = -1; k <= 1; k++) {
        work[(gy + k) * N + Math.round(gx)] = TIN[7];
        work[(gy + k) * N + Math.round(gx) + 1] = WHITE;
      }
    }

    // Sharp sequential star sparkles racing left-to-right along nib slits
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 7 + 48) % 48;
      if (t < 10) {
        const bp = basePts[i];
        const ang = angles[i];
        drawStar(bp[0] + Math.sin(ang) * 53, bp[1] - Math.cos(ang) * 53, [0, 1, 2, 4, 5, 4, 3, 2, 1, 0][t]);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_dip_nib_set_hi;
},
function(){
const swim_pull_buoy_foam_hi = (() => {
  // 泳ぎを鍛える青白プルブイ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buoySprite = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.42) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT = rgb("#1f172b");
  const OUT_W = rgb("#124266");
  const BLU = ramp("#0a2457", "#113e8a", "#1a5cb8", "#2b80e3", "#52a8ff", "#8ccbff", "#c4e6ff");
  const WHT = ramp("#768aa6", "#9cb0c7", "#c1d0e0", "#dde7f2", "#f0f5fa", "#ffffff");
  const WAT = ramp("#144c7a", "#1f73ad", "#3b9ed6", "#74ccf2", "#b8ebfc", "#e6faff", "#ffffff");
  const SEAM = rgb("#1b3563");
  const EDGE_W = rgb("#4c5e78");

  // Crisp figure-8 / peanut EVA foam cross-section distance
  function peanutDist(dx, dy) {
    const topD = (dx / 25.5) ** 2 + ((dy + 22.0) / 21.2) ** 2;
    const botD = (dx / 23.6) ** 2 + ((dy - 22.6) / 19.6) ** 2;
    const neck = (dx / 12.6) ** 2 + (dy / 14.0) ** 2;
    return Math.min(topD, botD, neck);
  }

  let cur = buoySprite, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(dest, draw, edgeCol = OUT, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-build 3D extruded two-layer blue & white EVA foam figure-8 pull buoy
  const FX = 60, FY = 80;
  function buildBuoy() {
    buoySprite.fill(0);
    part(buoySprite, () => {
      const slices = 38;
      for (let s = slices; s >= 0; s--) {
        const t = s / slices;
        const scX = FX + t * 48;
        const scY = FY - t * 20;
        const isFront = s === 0;
        const isBack = s === slices;

        for (let dy = -45; dy <= 45; dy++) {
          for (let dx = -28; dx <= 28; dx++) {
            const pd = peanutDist(dx, dy);
            if (pd > 1.0) continue;
            const pxX = Math.round(scX + dx);
            const pxY = Math.round(scY + dy);
            const isTopBlue = dy < 0;
            const rmp = isTopBlue ? BLU : WHT;
            const eva = (noise(pxX >> 1, pxY >> 1) - 0.5) * 0.1;

            if (isFront) {
              if (pd > 0.85) {
                px(pxX, pxY, isTopBlue ? BLU[0] : EDGE_W);
              } else if (Math.abs(dy) < 1.8) {
                px(pxX, pxY, SEAM);
              } else {
                const lum = (isTopBlue ? 0.8 : 0.88) - (dy * 0.008) - (dx * 0.008) + eva;
                px(pxX, pxY, pick(rmp, lum, pxX, pxY, 0.35));
              }
            } else if (isBack) {
              px(pxX, pxY, isTopBlue ? BLU[0] : WHT[0]);
            } else {
              if (Math.abs(dy) < 1.9) {
                px(pxX, pxY, SEAM);
              } else {
                const lum = 0.72 - (dy / 45) * 0.38 - t * 0.16 + eva;
                px(pxX, pxY, pick(rmp, lum, pxX, pxY, 0.35));
              }
            }
          }
        }
      }
      // Crisp bevel sheen along front blue top curve & extruded upper ridge
      for (let a = Math.PI * 1.02; a < Math.PI * 1.86; a += 0.04) {
        px(FX + Math.cos(a) * 20.5, FY - 22.0 + Math.sin(a) * 16.5, BLU[6]);
      }
      seg(FX + 5, FY - 41, FX + 44, FY - 58, BLU[6], 2.2);
      // Molded white bottom curve sheen
      for (let a = Math.PI * 0.15; a < Math.PI * 0.78; a += 0.05) {
        px(FX + Math.cos(a) * 18.0, FY + 22.6 + Math.sin(a) * 14.5, WHT[5]);
      }
    }, OUT, 2);
  }
  buildBuoy();

  // Pack static buoy pixels & pre-bake base water oval for super fast animation
  const bX = [], bY = [], bCol = [];
  for (let y = 12; y < 134; y++) {
    for (let x = 22; x < 144; x++) {
      const c = buoySprite[y * N + x];
      if (c) { bX.push(x); bY.push(y); bCol.push(c); }
    }
  }
  const bLen = bX.length;

  const waterBase = new Uint32Array(N * N);
  part(waterBase, () => {
    ell(82, 117, 54, 14.0, (x, y, u, v) => pick(WAT, 0.44 - v * 0.28, x, y, 0.45));
  }, OUT_W, 2);
  const wIdx = [], wU = [], wC = [];
  for (let y = 103; y <= 131; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - 82) / 54, v = (y - 117) / 14.0;
      if (u * u + v * v <= 0.94) {
        wIdx.push(y * N + x);
        wU.push(u * 5.2);
        wC.push(pick(WAT, 0.62 - v * 0.26, x, y, 0.45));
      }
    }
  }
  const wLen = wIdx.length;

  const drops = [
    { bx: 29, by: 102, vx: -11, vy: -23, off: 0 },
    { bx: 36, by: 97, vx: -5, vy: -26, off: 12 },
    { bx: 126, by: 99, vx: 11, vy: -21, off: 20 },
    { bx: 131, by: 104, vx: 7, vy: -17, off: 34 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 4.6);
    const rip = (f % 24) / 24;
    const rLen = 46 + rip * 16;

    work.set(waterBase);

    // Subtle animated pool water shimmer
    const p2 = ph * 2;
    for (let k = 0; k < wLen; k++) {
      if (Math.sin(p2 + wU[k]) > 0.35) work[wIdx[k]] = wC[k];
    }
    cur = work;
    const rCol = rip < 0.5 ? WAT[3] : WAT[2];
    const rY = 10 + rip * 3;
    for (let a = Math.PI; a < Math.PI * 2; a += 0.04) {
      px(82 + Math.cos(a) * rLen, 118 + Math.sin(a) * rY, rCol);
    }

    // Bobbing 3D two-layer blue & white foam figure-8 pull buoy
    for (let k = 0; k < bLen; k++) {
      work[(bY[k] + bob) * N + bX[k]] = bCol[k];
    }

    // Frothy pool wave crests lapping against left & right flanks
    const wOff = Math.sin(p2) * 3.4;
    part(work, () => {
      ell(41 + wOff * 0.4, 116, 15, 5.8, (x, y, u, v) => pick(WAT, 0.78 - v * 0.35, x, y, 0.35));
      ell(114 - wOff * 0.4, 111, 16.5, 5.5, (x, y, u, v) => pick(WAT, 0.74 - v * 0.35, x, y, 0.35));
      seg(31, 113, 51, 116, WAT[6], 2.0);
      seg(104, 108, 124, 111, WAT[6], 2.0);
    }, OUT_W, 2);

    // 4. Playful arcing white splash droplets
    cur = work;
    for (const d of drops) {
      const t = ((f + d.off) % 24) / 24;
      if (t < 0.74) {
        const p = t / 0.74;
        const dx = d.bx + d.vx * p;
        const dy = d.by + d.vy * p + 28 * p * p;
        ell(dx, dy, 1.8, 1.8, WAT[6]);
        if (p < 0.52) ell(dx, dy + 2, 1.2, 1.2, WAT[3]);
      }
    }

    // 5. Crisp sparkle twinkle on blue foam lobe
    const sp = f % 36;
    if (sp < 10) {
      const sx = FX + 14, sy = FY - 29 + bob;
      work[sy * N + sx] = rgb("#ffffff");
      if (sp >= 2 && sp <= 7) {
        const r = sp === 4 || sp === 5 ? 4 : 2;
        for (let i = 1; i <= r; i++) {
          const c = i === r ? WAT[4] : rgb("#ffffff");
          work[sy * N + (sx - i)] = c;
          work[sy * N + (sx + i)] = c;
          work[(sy - i) * N + sx] = c;
          work[(sy + i) * N + sx] = c;
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swim_pull_buoy_foam_hi;
}
]);
