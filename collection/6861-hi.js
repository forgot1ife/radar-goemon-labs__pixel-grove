window.pixelBatch("6861-hi",[
function(){
const blue_morning_glory_vine_hi = (() => {
  // 朝日に開く青い朝顔のつる花　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const OUT_D = hex("#161a2b");
  const OUT_L = hex("#2f3e59");

  // 9-stop velvety royal-to-azure morning glory petal ramp
  const BLUE = [
    hex("#0c1d59"), hex("#122d85"), hex("#1a42b3"),
    hex("#255bd9"), hex("#3c79f0"), hex("#5e9cff"),
    hex("#8ac0ff"), hex("#b8dcff"), hex("#e3f2ff")
  ];
  const STAR = [hex("#c9e6ff"), hex("#e3f3ff"), hex("#f5fbff"), hex("#ffffff")];
  const THROAT = [hex("#7a5214"), hex("#b8821f"), hex("#e8b835"), hex("#ffe26e"), hex("#fff7ba")];
  const LEAF = [
    hex("#0f3321"), hex("#174a2f"), hex("#22663b"),
    hex("#328748"), hex("#4aa854"), hex("#72c961"),
    hex("#a6e67a"), hex("#d4f7a6")
  ];
  const STEM = [hex("#164226"), hex("#246334"), hex("#3a8743"), hex("#63b555"), hex("#96d973")];
  const DEW = [hex("#3aa3e8"), hex("#7cd2ff"), hex("#c7f2ff"), hex("#ffffff")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  // Helper to pre-bake crisp textured heart-shaped leaf stamp
  function makeHeartLeafStamp(scale, ang) {
    const dim = Math.ceil(32 * scale) * 2;
    const half = dim >> 1;
    const buf = new Uint32Array(dim * dim);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 0; y < dim; y++) {
      for (let x = 0; x < dim; x++) {
        const ox = x - half, oy = y - half;
        const u = (ox * ca + oy * sa) / scale;
        const v = (-ox * sa + oy * ca) / scale;
        const vn = (v + 8.5) / 31.0;
        if (vn < -0.25 || vn > 1.05) continue;
        const halfW = vn < 0.15
          ? 18.2 * Math.sqrt(Math.max(0, 1 - Math.pow((vn - 0.15) / 0.42, 2)))
          : 20.2 * Math.pow(Math.max(0, 1 - (vn - 0.15) / 0.9), 0.72);
        const notch = vn < 0.09 ? Math.max(0, (0.09 - vn) * 48) : 0;
        if (Math.abs(u) <= halfW && Math.abs(u) >= notch * 0.45) {
          const midRib = Math.abs(u) < 1.25;
          const veinCurve = Math.abs(u) * 0.55 - (vn - 0.12) * 14.0;
          const subVein = vn > 0.16 && vn < 0.78 && Math.abs(u) < halfW * 0.80 && (
            Math.abs(veinCurve + 2.6) < 0.62 ||
            Math.abs(veinCurve + 6.4) < 0.58 ||
            Math.abs(veinCurve + 9.6) < 0.52
          );
          const tex = (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.14;
          const lit = clamp(0.46 - 0.28 * (ox / half) - 0.44 * (oy / half) + (1 - Math.abs(u) / (halfW + 1)) * 0.20 + tex, 0, 1);
          const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.018;
          let ci;
          if (midRib) ci = vn < 0.65 ? 7 : 6;
          else if (subVein) ci = clamp(Math.floor(lit * 6.5) + 2, 3, 7);
          else ci = clamp(Math.floor((lit + dth) * 6.8), 0, 6);
          if (Math.abs(u) > halfW - 1.5 && lit < 0.5) ci = clamp(ci - 1, 0, 7);
          buf[y * dim + x] = LEAF[ci];
        }
      }
    }
    return { buf, dim, half };
  }

  // Helper to pre-bake lush 5-lobed morning glory trumpet corolla stamp
  function makeBlossomStamp(outerR, rot) {
    const dim = Math.ceil(outerR + 8) * 2;
    const half = dim >> 1;
    const buf = new Uint32Array(dim * dim);
    for (let y = 0; y < dim; y++) {
      for (let x = 0; x < dim; x++) {
        const dx = x + 0.5 - half;
        const dy = y + 0.5 - half;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) - rot;
        const lobe = Math.cos(a * 5);
        const ripple = Math.sin(a * 15) * 0.014;
        const maxR = outerR * (0.90 + 0.095 * lobe + ripple);
        if (r > maxR) continue;
        const rn = r / maxR;

        // Velvety radial pleats & delicate silky sheen texture
        const pleat = Math.sin(a * 5 * 2) * 0.06;
        const veinNoise = (smoothNoise(dx * 0.28 + 3.1, dy * 0.28 - 1.4) - 0.5) * 0.08;
        const starRay = Math.pow(Math.max(0, lobe * 0.5 + 0.5), 5.0);
        const inStar = rn < 0.28 || (starRay > 0.34 && rn < 0.80 + starRay * 0.12);
        const ribLine = Math.abs(Math.sin(a * 2.5)) < 0.085 && rn < 0.76;
        const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.016;

        let col;
        if (rn < 0.145) {
          col = rn < 0.065 ? THROAT[4] : rn < 0.11 ? THROAT[3] : THROAT[2];
        } else if (rn < 0.205) {
          col = rn < 0.175 ? THROAT[1] : THROAT[0];
        } else if (inStar || ribLine) {
          const sIdx = rn < 0.38 ? 3 : rn < 0.62 ? 2 : rn < 0.80 ? 1 : 0;
          col = STAR[clamp(sIdx, 0, 3)];
        } else {
          const light = -0.32 * (dx / outerR) - 0.42 * (dy / outerR);
          const radial = Math.pow(rn, 0.75) * 0.66;
          let val = clamp(0.16 + radial + light * 0.32 + pleat + veinNoise + dth, 0, 1);
          // Crisp ruffled pale-blue sunlit edge along outer petal rim
          if (rn > 0.90 && light > -0.15) val = Math.max(val, 0.92);
          col = BLUE[clamp(Math.floor(val * 8.4), 0, 8)];
        }
        buf[y * dim + x] = col;
      }
    }
    // Delicate center stamen dots
    const drawDot = (ox, oy, c) => {
      const px = Math.round(half + ox), py = Math.round(half + oy);
      buf[py * dim + px] = c;
      buf[py * dim + px + 1] = c;
    };
    drawDot(0, 0, THROAT[4]);
    drawDot(-2, 2, STAR[3]);
    drawDot(2, -2, STAR[3]);
    drawDot(-2, -1, STAR[2]);
    return { buf, dim, half };
  }

  const leafLeft = makeHeartLeafStamp(1.06, 2.35);
  const leafRight = makeHeartLeafStamp(1.00, -2.02);
  const leafTop = makeHeartLeafStamp(0.86, 1.32);
  const sideBlossom = makeBlossomStamp(23.5, -0.35);
  const heroBlossom = makeBlossomStamp(39.0, -Math.PI * 0.5);

  const work = new Uint32Array(sz * sz);
  const occ = new Uint8Array(sz * sz);

  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    work[i] = c;
    occ[i] = 1;
  }
  function disc(cx0, cy0, r, c) {
    const x0 = Math.floor(cx0 - r), x1 = Math.ceil(cx0 + r);
    const y0 = Math.floor(cy0 - r), y1 = Math.ceil(cy0 + r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx0, dy = y - cy0;
        if (dx * dx + dy * dy <= r2) pset(x, y, c);
      }
    }
  }
  function stemLine(x0, y0, x1, y1, r, cDark, cMid, cLit) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      disc(px, py, r, cDark);
      disc(px - 0.5, py - 0.5, Math.max(0.7, r * 0.65), cMid);
      if (s % 5 === 0) pset(px - 0.8, py - 0.8, cLit);
    }
  }
  function blit(stamp, cx0, cy0) {
    const ox = Math.round(cx0 - stamp.half);
    const oy = Math.round(cy0 - stamp.half);
    const d = stamp.dim;
    const sb = stamp.buf;
    for (let y = 0; y < d; y++) {
      const dy = oy + y;
      if (dy < 8 || dy >= sz - 8) continue;
      const dstRow = dy * sz;
      const srcRow = y * d;
      for (let x = 0; x < d; x++) {
        const c = sb[srcRow + x];
        if (c) {
          const dx = ox + x;
          if (dx >= 8 && dx < sz - 8) {
            work[dstRow + dx] = c;
            occ[dstRow + dx] = 1;
          }
        }
      }
    }
  }
  function drawDewdrop(dx, dy, r) {
    const x0 = Math.floor(dx - r), x1 = Math.ceil(dx + r);
    const y0 = Math.floor(dy - r), y1 = Math.ceil(dy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ux = (x - dx) / r, uy = (y - dy) / r;
        const d = Math.hypot(ux, uy);
        if (d <= 1) {
          let c = DEW[0];
          if (uy > 0.32 && d < 0.85) c = DEW[1];
          else if (ux < -0.1 && uy < -0.1 && d < 0.6) c = DEW[3];
          else if (d < 0.72) c = DEW[2];
          pset(x, y, c);
        }
      }
    }
  }
  function drawSparkle(cx0, cy0, r) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) <= 1 ? DEW[3] : DEW[2];
      pset(xi + d, yi, c);
      pset(xi, yi + d, c);
    }
  }

  return function(frame = 0) {
    work.fill(0);
    occ.fill(0);

    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.4;
    const sway2 = Math.sin(ph - 0.8) * 4.2;

    // Graceful sweeping green vine curving lower-left to upper-right
    for (let s = 0; s <= 72; s++) {
      const t = s / 72;
      const nx = 26 + t * 112 + Math.sin(t * Math.PI * 2.1) * 12.2 + sway * t * 0.8;
      const ny = 136 - t * 110 + Math.cos(t * Math.PI * 1.8) * 9.0 + sway2 * t * 0.3;
      const rad = t < 0.3 ? 3.8 : t < 0.75 ? 3.1 : 2.3;
      disc(nx, ny, rad, STEM[1]);
      disc(nx - 0.7, ny - 0.7, rad * 0.68, STEM[2]);
      if (s % 4 === 0) pset(nx - 1.1, ny - 1.1, STEM[4]);
    }

    // Spiraling vine tendril curling delicately near upper-right
    for (let s = 0; s <= 44; s++) {
      const t = s / 44;
      const a = t * Math.PI * 2.85;
      const rad = 12.8 * (1 - t * 0.68);
      const tx = 126 + sway * 1.1 + Math.cos(a) * rad;
      const ty = 34 + sway2 * 0.5 + Math.sin(a) * rad;
      disc(tx, ty, 1.85, t < 0.45 ? STEM[2] : STEM[3]);
      if ((s & 3) === 0) pset(tx - 0.6, ty - 0.6, STEM[4]);
    }

    // Three cordate veined morning glory leaves
    blit(leafLeft, 45 + sway * 0.3, 108 + sway2 * 0.2);
    blit(leafRight, 114 + sway * 0.4, 113 + sway2 * 0.25);
    blit(leafTop, 52 + sway * 0.7, 50 + sway2 * 0.3);

    // Spiraled unopened purple-blue bud tucked near left stem
    const bx = 33 + sway * 0.5, by = 77 + sway2 * 0.38;
    stemLine(43, 88, bx, by, 2.3, STEM[0], STEM[2], STEM[3]);
    for (let s = 0; s <= 22; s++) {
      const t = s / 22;
      const rx = bx - t * 10.2, ry = by - t * 15.2;
      const w = (1 - Math.abs(t - 0.45) * 1.55) * 6.8;
      if (w > 0.7) {
        const c = t > 0.72 ? BLUE[7] : t > 0.5 ? BLUE[5] : t > 0.32 ? BLUE[3] : LEAF[4];
        disc(rx, ry, w, c);
        if (t > 0.38 && s % 2 === 0) pset(rx - w * 0.35, ry - w * 0.3, BLUE[8]);
      }
    }

    // Companion upper-right blossom behind hero corolla
    const sFx = 117 + sway * 0.85, sFy = 57 + sway2 * 0.42;
    stemLine(106, 70, sFx, sFy, 2.2, STEM[0], STEM[1], STEM[3]);
    blit(sideBlossom, sFx, sFy);

    // Hero radiant cerulean trumpet blossom
    const hFx = 84 + sway * 0.95, hFy = 72 + sway2 * 0.45;
    blit(heroBlossom, hFx, hFy);

    // Glistening crystal dewdrops perched on lower-right leaf & hero petal
    const d1x = 118 + sway * 0.4, d1y = 110 + sway2 * 0.25;
    const d2x = hFx - 22, d2y = hFy + 19;
    drawDewdrop(d1x, d1y, 4.1);
    drawDewdrop(d2x, d2y, 3.6);

    const gl1 = Math.sin(ph);
    const gl2 = Math.sin(ph + 2.7);
    if (gl1 > 0.5) drawSparkle(d1x - 1.5, d1y - 1.5, gl1 > 0.82 ? 5 : 3);
    if (gl2 > 0.5) drawSparkle(d2x - 1.2, d2y - 1.2, gl2 > 0.82 ? 5 : 3);

    // Selective dark-indigo tinted outline
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - sz] || occ[i + sz]) {
          data[i] = y < 58 ? OUT_L : OUT_D;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_morning_glory_vine_hi;
},
function(){
const wooden_carpenter_mallet_hi = (() => {
  // 堅木で作られた大工の木槌道具　12fps・24コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = hex("#211216");
  const OUT_M = hex("#3d211c");
  const OUT_L = hex("#613928");

  // 10-stop rich walnut-beech hardwood mallet head ramp
  const HEAD = [
    hex("#2b150d"), hex("#472314"), hex("#66341c"),
    hex("#874824"), hex("#a85e2e"), hex("#c7783e"),
    hex("#df9553"), hex("#f0b572"), hex("#fad49b"), hex("#fff0cf")
  ];
  // 8-stop pale ash handle ramp for crisp value separation against darker head
  const HANDLE = [
    hex("#422818"), hex("#613c22"), hex("#875731"),
    hex("#ad7643"), hex("#cf965b"), hex("#e6b67c"),
    hex("#f5d4a2"), hex("#ffedc4")
  ];
  const WEDGE = [hex("#1f0f09"), hex("#381d12"), hex("#542d1a")];
  const SPARK = [hex("#f0b030"), hex("#ffe070"), hex("#fff7cc"), hex("#ffffff")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const work = new Uint32Array(sz * sz);
  const occ = new Uint8Array(sz * sz);

  function drawSpark(cx0, cy0, r, colRim, colCore) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    if (xi < 8 || xi >= sz - 8 || yi < 8 || yi >= sz - 8) return;
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) <= 1 ? colCore : colRim;
      const i1 = yi * sz + (xi + d);
      const i2 = (yi + d) * sz + xi;
      work[i1] = c; occ[i1] = 1;
      work[i2] = c; occ[i2] = 1;
    }
    work[yi * sz + xi] = SPARK[3];
    occ[yi * sz + xi] = 1;
  }

  function renderMallet(pivX, pivY, ang, sheenPos, impact) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Tight rotated bounding box keeps per-frame rendering fast
    const x0 = 10, x1 = sz - 10;
    const y0 = 10, y1 = sz - 10;

    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - pivY;
      const row = y * sz;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - pivX;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        let col = 0;

        // Tapered ash wooden handle running from top mortise wedge down to rounded grip butt
        if (v >= -64.0 && v <= 59.0) {
          const vt = (v + 64.0) / 123.0;
          const hw = v < -54.0 ? 10.6 : 7.6 + Math.sin(vt * Math.PI * 0.72) * 2.8;
          const buttTrim = v > 53.0 ? (v - 53.0) * 1.45 : 0;
          if (Math.abs(u) <= hw - buttTrim) {
            const un = u / hw;
            if (v < -55.0) {
              // Dark mortise end-grain & locking walnut wedge visible atop head
              col = Math.abs(u) < 2.6 ? WEDGE[0] : Math.abs(u) < 5.4 ? WEDGE[1] : HANDLE[2];
              if (Math.abs(u) > 7.8) col = WEDGE[2];
            } else {
              const fiber = Math.sin(u * 1.4 + Math.sin(v * 0.11) * 1.8) * 0.085;
              const neckSh = (v > -15.5 && v < -4.5) ? -0.26 * (1 - (v + 15.5) / 11.0) : 0;
              const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.015;
              const lit = clamp(0.56 - 0.44 * un + fiber + neckSh + dth, 0, 1);
              let hi = clamp(Math.floor(lit * 7.4), 0, 7);
              if (v > -10.5 && v < -4.2) hi = Math.max(0, hi - 3);
              if (Math.abs(un + 0.48) < 0.14 && v > -4.0 && v < 48.0) hi = Math.min(7, hi + 1);
              col = HANDLE[hi];
            }
          }
        }

        // Massive chamfered hardwood carpenter's mallet head
        if (v >= -57.5 && v <= -11.5) {
          const vc = v + 34.5; // -23.0 .. +23.0
          const halfLen = 45.2 - (vc + 23.0) * 0.16;
          const cham = Math.abs(u) - (halfLen - 6.5) + Math.abs(vc) - 16.5;
          if (Math.abs(u) <= halfLen && Math.abs(vc) <= 23.0 && cham <= 3.0) {
            const topBevel = vc < -15.8;
            const botBevel = vc > 15.4;
            const leftFace = u < -halfLen + 12.2;
            const rightFace = u > halfLen - 12.6;
            const distSheen = Math.abs(u + vc * 0.65 - sheenPos);
            const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.014;

            let val;
            if (leftFace) {
              // Warm sunlit annular end-grain rings on left striking face
              const er = Math.hypot((u + halfLen - 5.4) * 0.85, vc * 0.82);
              const ring = Math.sin(er * 0.72) * 0.12;
              val = 0.66 + ring - (vc > 7 ? (vc - 7) * 0.025 : 0);
              if (impact > 0.35 && Math.abs(vc) < 5) val += 0.22;
            } else if (rightFace) {
              // Cool-shadowed opposite striking end-grain face on right
              const er = Math.hypot((u - halfLen + 5.4) * 0.85, vc * 0.82);
              const ring = Math.sin(er * 0.72) * 0.10;
              val = 0.26 + ring - (vc > 7 ? (vc - 7) * 0.015 : 0);
            } else if (topBevel) {
              val = u < 10 ? 0.88 : 0.72;
            } else if (botBevel) {
              val = u < -12 ? 0.22 : 0.08;
            } else {
              // Cathedral hardwood grain waves flowing smoothly along head body
              const wave = Math.sin(vc * 0.36 + Math.sin(u * 0.085) * 1.65);
              const fine = Math.sin(vc * 1.25 + u * 0.04) * 0.05;
              val = 0.46 + wave * 0.16 + fine + (u < -8 && vc < 0 ? 0.14 : 0) - (u > 14 && vc > 3 ? 0.14 : 0);
            }

            // Crisp warm sliding gloss band sweeping along face during swing
            if (distSheen < 5.2 && !botBevel && !rightFace) {
              val += distSheen < 2.2 && topBevel ? 0.28 : 0.16;
            }
            // Recessed bevel groove separating angled striking cheeks
            if (Math.abs(Math.abs(u) - (halfLen - 12.4)) < 1.35) val -= 0.32;
            // Subtle crisp highlight crease along upper bevel seam
            if (Math.abs(vc + 15.8) < 1.0 && !leftFace && !rightFace) val += 0.18;

            const ci = clamp(Math.floor((val + dth) * 9.5), 0, 9);
            col = HEAD[ci];
          }
        }

        if (col) {
          const i = row + x;
          work[i] = col;
          occ[i] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    work.fill(0);
    occ.fill(0);

    const f = ((frame % 24) + 24) % 24;
    let angDeg;
    let impact = 0;
    if (f < 6) {
      angDeg = 28 + Math.sin((f / 6) * Math.PI * 0.5) * 14;
    } else if (f < 11) {
      const t = (f - 6) / 5;
      angDeg = 42 - t * t * 50;
    } else if (f < 14) {
      const t = (f - 11) / 3;
      angDeg = -8 + Math.sin(t * Math.PI) * 5;
      impact = 1 - t;
    } else {
      const t = (f - 14) / 10;
      const ease = 1 - Math.pow(1 - t, 2);
      angDeg = -8 + ease * 36;
    }

    const ang = (angDeg * Math.PI) / 180;
    const sheen = -44 + (f / 24) * 90;

    renderMallet(81, 86, ang, sheen, impact);

    // Crisp tap impact sparkles beside left striking face on contact frames
    if (f >= 11 && f <= 15) {
      const k = f - 11;
      const ix = 28 - k * 2.8;
      const iy = 66 + k * 1.8;
      drawSpark(ix, iy - 10, k <= 2 ? 5 : 3, SPARK[0], SPARK[2]);
      drawSpark(ix - 6, iy + 8, k <= 2 ? 3 : 2, SPARK[1], SPARK[3]);
      if (k <= 2) {
        drawSpark(ix + 2, iy - 22, 2, SPARK[1], SPARK[2]);
      }
    }

    // Selective dark-walnut tinted outline
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - sz] || occ[i + sz]) {
          data[i] = y > 98 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_carpenter_mallet_hi;
},
function(){
const acorn_lantern_wisp_hi = (() => {
  // どんぐり灯籠を提げる森火魔物　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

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

  const OUT_D = hex("#181024");
  const OUT_L = hex("#2f3257");

  // 9-stop spectral forest wisp ramp
  const WISP = [
    hex("#113173"), hex("#194d9e"), hex("#246ec7"),
    hex("#3895e8"), hex("#57bcff"), hex("#85d6ff"),
    hex("#b8ebff"), hex("#e0f7ff"), hex("#ffffff")
  ];
  // 9-stop polished chestnut acorn shell ramp
  const SHELL = [
    hex("#26120c"), hex("#3f1f13"), hex("#5e2e1b"),
    hex("#804124"), hex("#a35b30"), hex("#c47843"),
    hex("#de9a60"), hex("#f0bd88"), hex("#ffdfb8")
  ];
  // 7-stop cross-hatched oak acorn cap lid ramp
  const CAP = [
    hex("#1f110d"), hex("#331d15"), hex("#4d2d20"),
    hex("#6b402c"), hex("#8c573c"), hex("#b07452"), hex("#d49872")
  ];
  const FIRE = [
    hex("#124eb0"), hex("#1d7be3"), hex("#3ebdff"),
    hex("#7de4ff"), hex("#c9f8ff"), hex("#ffffff")
  ];
  const EYE = hex("#121a36");
  const CHEEK = [hex("#52c7ff"), hex("#9ce4ff")];

  // Pre-bake static acorn lantern shell + cap + lattice frame in local coordinates
  const lDim = 76;
  const lHalf = 38;
  const lanternBuf = new Uint32Array(lDim * lDim);
  const fireMask = new Uint8Array(lDim * lDim);

  // Curved arched handle above acorn cap
  for (let a = 0; a <= 42; a++) {
    const ang = Math.PI + (a / 42) * Math.PI;
    const hx = lHalf + Math.cos(ang) * 12.2;
    const hy = lHalf - 25.0 + Math.sin(ang) * 9.0;
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 4.5) {
          const px = Math.round(hx + ox), py = Math.round(hy + oy);
          lanternBuf[py * lDim + px] = oy < 0 ? CAP[3] : CAP[1];
        }
      }
    }
  }

  // Sculpted tapered chestnut acorn body
  for (let oy = -14; oy <= 29; oy++) {
    const t = (oy + 14) / 43;
    const hw = t < 0.78
      ? 26.8 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.25) / 0.78, 2) * 0.62))
      : 21.8 * Math.max(0.06, (1 - t) / 0.22);
    for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
      const nx = ox / Math.max(1, hw);
      const grain = Math.sin(nx * 22) * 0.045 + (hash2(ox + 40, oy + 40) - 0.5) * 0.04;
      let val = 0.56 - nx * 0.44 - Math.pow(t, 1.8) * 0.36 + grain;
      if (oy > 23) val -= 0.28;
      // Subtle glossy wet chestnut rim along upper-left shoulder
      if (nx > -0.78 && nx < -0.35 && oy > -10 && oy < 6) val += 0.16;
      // Bright cyan-kissed warm inner rim right around glowing opening cutout
      const nearCut = Math.abs(ox) < 13.5 && oy > -8 && oy < 12;
      if (nearCut && (Math.abs(ox) >= 10.5 || oy <= -5.5 || oy >= 9.5)) val = 0.94;
      lanternBuf[(lHalf + oy) * lDim + (lHalf + ox)] = SHELL[clamp(Math.floor(val * 8.5), 0, 8)];
    }
  }

  // Mark carved arched fire chamber opening inside lantern
  for (let oy = -5; oy <= 9; oy++) {
    const hw = oy <= -4 || oy >= 8 ? 8.2 : 10.8;
    for (let ox = -Math.floor(hw); ox <= Math.floor(hw); ox++) {
      // Leave central carved wooden lattice bar across middle
      if (Math.abs(ox) <= 1 && oy > -5 && oy < 9) {
        lanternBuf[(lHalf + oy) * lDim + (lHalf + ox)] = SHELL[2];
        continue;
      }
      fireMask[(lHalf + oy) * lDim + (lHalf + ox)] = 1;
    }
  }
  // Curved glowing cyan side lantern slits
  for (const side of [-1, 1]) {
    for (let oy = 1; oy <= 7; oy++) {
      for (let w = 0; w <= 1; w++) {
        fireMask[(lHalf + oy) * lDim + (lHalf + side * (16 + w))] = 2;
      }
    }
  }

  // Cross-hatched imbricated oak acorn cap lid
  for (let oy = -26; oy <= -10; oy++) {
    const t = (oy + 26) / 16;
    const hw = 30.8 * Math.sqrt(Math.max(0.08, 1 - Math.pow(1 - t, 2) * 0.85));
    for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
      const nx = ox / Math.max(1, hw);
      const uScale = Math.abs(((ox + oy) % 6 + 6) % 6 - 3) / 3;
      const vScale = Math.abs(((ox - oy) % 6 + 6) % 6 - 3) / 3;
      const scaleBump = Math.min(uScale, vScale);
      let val = 0.56 - nx * 0.42 + (scaleBump - 0.5) * 0.46;
      if (oy >= -12) val -= 0.42; // crisp overhanging lip shadow
      if (t < 0.25 && nx < 0.2) val += 0.14;
      lanternBuf[(lHalf + oy) * lDim + (lHalf + ox)] = CAP[clamp(Math.floor(val * 6.5), 0, 6)];
    }
  }

  const work = new Uint32Array(sz * sz);
  const occ = new Uint8Array(sz * sz);

  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    work[i] = c;
    occ[i] = 1;
  }
  function disc(cx0, cy0, r, fn) {
    const x0 = Math.floor(cx0 - r - 1), x1 = Math.ceil(cx0 + r + 1);
    const y0 = Math.floor(cy0 - r - 1), y1 = Math.ceil(cy0 + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx0, dy = y + 0.5 - cy0;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r) : fn);
      }
    }
  }

  const motes = [
    { x: 38, off: 0.0, amp: 5.5 },
    { x: 124, off: 0.31, amp: -4.8 },
    { x: 52, off: 0.65, amp: 3.8 },
    { x: 116, off: 0.82, amp: -4.0 },
    { x: 43, off: 0.45, amp: 3.2 }
  ];

  return function(frame = 0) {
    work.fill(0);
    occ.fill(0);

    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 5.2;
    const flicker = Math.sin(ph * 3) * 1.4 + Math.cos(ph * 2) * 0.7;

    const cx = 81.5;
    const wy = 66.5 + bob * 0.82;

    // Curling spectral blue flame tail rising smoothly from crown
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const fx = cx - t * 13.5 + Math.sin(t * 5.2 - ph * 2) * (4.0 + t * 5.2);
      const fy = wy - 12.0 - t * 28.0;
      const fr = (1 - t) * 17.0 + 1.8;
      disc(fx, fy, fr, (u, v, d) => {
        if (d < 0.38 && t < 0.52) return WISP[8];
        if (d < 0.62 && t < 0.72) return WISP[6];
        const l = 0.58 - 0.3 * u - 0.25 * v - d * 0.28;
        return WISP[clamp(Math.floor(l * 8.2), 1, 7)];
      });
    }

    // Chubby rounded blue forest spirit head/body
    disc(cx, wy, 28.8, (u, v, d) => {
      // Warm luminous bounce light across lower face reflected up from lantern fire!
      if (v > 0.52 && Math.abs(u) < 0.72) return v > 0.75 ? WISP[8] : WISP[7];
      if (d < 0.42 && v < 0.22) return WISP[7];
      const l = 0.52 - 0.34 * u - 0.32 * v + (1 - d) * 0.42;
      return WISP[clamp(Math.floor(l * 8.4), 0, 8)];
    });

    // Cute side wispy flame tufts
    disc(cx - 26.2, wy - 3.5, 7.6, (_u, v) => v < -0.2 ? WISP[6] : v < 0.3 ? WISP[4] : WISP[2]);
    disc(cx + 26.2, wy - 3.5, 7.6, (_u, v) => v < -0.2 ? WISP[6] : v < 0.3 ? WISP[4] : WISP[2]);

    // Expressive happy blink-animated eyes, glowing cheeks & tiny smile
    const blink = f >= 32 && f <= 34;
    for (const side of [-1, 1]) {
      const ex = cx + side * 10.6;
      const ey = wy + 1.2;
      if (blink) {
        for (let ox = -3; ox <= 3; ox++) {
          pset(ex + ox, ey, EYE);
          pset(ex + ox, ey + 1, EYE);
        }
      } else {
        disc(ex, ey, 4.1, EYE);
        disc(ex - 1.3, ey - 1.5, 1.35, WISP[8]);
        pset(ex + 1.2, ey + 1.4, WISP[6]);
      }
      disc(ex + side * 4.5, ey + 5.8, 2.8, (_u, v) => v < 0 ? CHEEK[1] : CHEEK[0]);
    }
    pset(cx - 3, wy + 8.5, EYE);
    pset(cx - 2, wy + 9.5, EYE);
    pset(cx - 1, wy + 10.2, EYE);
    pset(cx, wy + 10.4, EYE);
    pset(cx + 1, wy + 10.2, EYE);
    pset(cx + 2, wy + 9.5, EYE);
    pset(cx + 3, wy + 8.5, EYE);

    // Pre-baked acorn lantern hovering gently below spirit hands
    const lx = Math.round(cx - lHalf);
    const ly = Math.round(115.0 + bob * 0.9 - lHalf);
    for (let y = 0; y < lDim; y++) {
      const dy = ly + y;
      if (dy < 8 || dy >= sz - 8) continue;
      const dstRow = dy * sz;
      const srcRow = y * lDim;
      for (let x = 0; x < lDim; x++) {
        const idx = srcRow + x;
        const fm = fireMask[idx];
        const dx = lx + x;
        if (dx < 8 || dx >= sz - 8) continue;
        if (fm === 1) {
          const ox = x - lHalf + flicker * 0.8;
          const oy = y - lHalf - 2.0;
          const dist = Math.hypot(ox * 0.85, oy * 1.1);
          const ci = dist < 3.0 + flicker * 0.4 ? 5 : dist < 5.6 ? 4 : dist < 8.4 ? 3 : dist < 11.2 ? 2 : 1;
          work[dstRow + dx] = FIRE[ci];
          occ[dstRow + dx] = 1;
        } else if (fm === 2) {
          work[dstRow + dx] = y < lHalf + 4 ? FIRE[3] : FIRE[1];
          occ[dstRow + dx] = 1;
        } else {
          const c = lanternBuf[idx];
          if (c) {
            work[dstRow + dx] = c;
            occ[dstRow + dx] = 1;
          }
        }
      }
    }

    // Little glowing spirit hands hugging both sides of the acorn cap
    const hy = 115.0 + bob * 0.9 - 12.2;
    disc(cx - 24.5, hy, 7.1, (u, v) => v < -0.2 ? WISP[7] : u < 0 ? WISP[5] : WISP[3]);
    disc(cx + 24.5, hy, 7.1, (u, v) => v < -0.2 ? WISP[7] : u > 0 ? WISP[4] : WISP[3]);

    // Floating luminous blue forest ember motes drifting upward
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const p = ((f / 36) + m.off) % 1;
      if (p < 0.08 || p > 0.90) continue;
      const mx = m.x + Math.sin(p * Math.PI * 2) * m.amp;
      const my = 132 - p * 98;
      disc(mx, my, p < 0.5 ? 2.1 : 1.4, p < 0.4 ? FIRE[4] : p < 0.72 ? FIRE[2] : FIRE[0]);
      if (p > 0.2 && p < 0.55) pset(mx, my - 1, FIRE[5]);
    }

    // Selective dark-violet tinted outline
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - sz] || occ[i + sz]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acorn_lantern_wisp_hi;
},
function(){
const barista_latte_pourer_hi = (() => {
  // ラテアートを描く笑顔のバリスタ　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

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

  const OUT_SOLID = hex("#21131b");
  const OUT_STEAM = hex("#8490a6");

  const SKIN = [hex("#a35e46"), hex("#c77e60"), hex("#e6a685"), hex("#fac4a2"), hex("#ffe2cc"), hex("#fff2e6")];
  const CHEEK = [hex("#e0726b"), hex("#f59990")];
  const HAIR = [hex("#1f110f"), hex("#361f19"), hex("#523126"), hex("#734634"), hex("#966048")];
  const SHIRT = [hex("#9e9284"), hex("#bfb4a6"), hex("#dfd7cb"), hex("#f2ece2"), hex("#fffdf9")];
  const APRON = [hex("#2e1812"), hex("#47261c"), hex("#663928"), hex("#874f35"), hex("#a86a48"), hex("#c98960")];
  const PANTS = [hex("#1d2333"), hex("#2e384f"), hex("#445270"), hex("#5e7094")];
  const STEEL = [hex("#384052"), hex("#5c6882"), hex("#8795b0"), hex("#b5c2d9"), hex("#dde6f5"), hex("#ffffff")];
  const MUG = [hex("#828ea3"), hex("#a8b4c9"), hex("#cbd5e6"), hex("#e8eef7"), hex("#f7faff"), hex("#ffffff")];
  const COFFEE = [hex("#2b160d"), hex("#472616"), hex("#6b3c22"), hex("#915734")];
  const MILK = [hex("#ccd8e8"), hex("#e6eef7"), hex("#f7faff"), hex("#ffffff")];
  const STEAM = [hex("#c4cee0"), hex("#dee6f2"), hex("#f0f5fc"), hex("#ffffff")];

  const legsBuf = new Uint32Array(sz * sz);
  const bodyBuf = new Uint32Array(sz * sz);
  const work = new Uint32Array(sz * sz);
  const grp = new Uint8Array(sz * sz); // 1=solid, 2=steam

  let target = bodyBuf;
  function pset(x, y, c, g = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    if (target) target[i] = c;
    else { work[i] = c; grp[i] = g; }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pset(x + i, y + j, c);
  }
  function disc(cx0, cy0, r, fn, g = 1) {
    const x0 = Math.floor(cx0 - r - 1), x1 = Math.ceil(cx0 + r + 1);
    const y0 = Math.floor(cy0 - r - 1), y1 = Math.ceil(cy0 + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx0, dy = y + 0.5 - cy0;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r) : fn, g);
      }
    }
  }
  function ellipse(cx0, cy0, rx, ry, fn, g = 1) {
    const x0 = Math.floor(cx0 - rx - 1), x1 = Math.ceil(cx0 + rx + 1);
    const y0 = Math.floor(cy0 - ry - 1), y1 = Math.ceil(cy0 + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx0) / rx, v = (y + 0.5 - cy0) / ry;
        const d = u * u + v * v;
        if (d <= 1) pset(x, y, typeof fn === "function" ? fn(u, v, Math.sqrt(d)) : fn, g);
      }
    }
  }

  // Pre-bake static standing trousers & shoes
  const bx = 54;
  target = legsBuf;
  for (let y = 123; y <= 146; y++) {
    for (let x = bx - 16; x <= bx - 2; x++) {
      const nx = (x - (bx - 9)) / 7;
      pset(x, y, PANTS[nx < -0.45 ? 3 : nx < 0.25 ? 2 : 1]);
    }
    for (let x = bx + 2; x <= bx + 16; x++) {
      const nx = (x - (bx + 9)) / 7;
      pset(x, y, PANTS[nx < -0.3 ? 2 : nx < 0.4 ? 1 : 0]);
    }
  }
  // Leather cafe shoes
  ellipse(bx - 9, 146.5, 9.5, 3.8, (_u, v) => v < -0.2 ? HAIR[2] : HAIR[0]);
  ellipse(bx + 10, 146.5, 9.5, 3.8, (_u, v) => v < -0.2 ? HAIR[2] : HAIR[0]);

  // Pre-bake bobbing smiling barista torso, brown canvas apron, face, hair, cap & cafe towel
  target = bodyBuf;
  // Cream rolled-sleeve shirt
  for (let y = 69; y <= 125; y++) {
    const hw = 23 + (y > 96 ? 2 : 0);
    for (let x = bx - hw; x <= bx + hw; x++) {
      const nx = (x - bx) / hw;
      const fold = ((Math.sin(y * 0.35 + nx * 2) > 0.65) ? -1 : 0);
      const ci = clamp((nx < -0.4 ? 4 : nx < 0.1 ? 3 : nx < 0.6 ? 2 : 0) + fold, 0, 4);
      pset(x, y, SHIRT[ci]);
    }
  }
  // V-neck collar skin
  rect(bx - 9, 67, 18, 7, SKIN[2]);
  rect(bx - 7, 69, 14, 4, SKIN[3]);

  // Brown canvas barista apron with subtle weave texture, front pocket & brass rivets
  rect(bx - 14, 68, 5, 14, APRON[2]);
  rect(bx + 9, 68, 5, 14, APRON[1]);
  for (let y = 78; y <= 132; y++) {
    const hw = y < 96 ? 14 + (y - 78) * 0.3 : 21;
    for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
      const nx = (x - bx) / hw;
      const weave = ((x ^ y) & 1) === 0 ? 0.04 : -0.04;
      const lit = clamp(0.56 - nx * 0.42 + weave + (hash2(x, y) - 0.5) * 0.05, 0, 1);
      let ci = clamp(Math.floor(lit * 5.4), 0, 5);
      if (y === 96 || y === 97) ci = 0; // waist strap crease
      if (y >= 106 && y <= 122 && x >= bx - 12 && x <= bx + 11) {
        if (y === 106 || y === 107) ci = 0;
        else if (y === 109 && ((x & 3) === 0)) ci = 5; // stitched pocket top
        else if (x === bx - 12 || x === bx + 11) ci = 1;
        else ci = clamp(ci - (x > bx ? 1 : 0), 1, 4);
      }
      pset(x, y, APRON[ci]);
    }
  }
  disc(bx - 11.5, 81, 2.0, STEEL[4]);
  disc(bx + 10.5, 81, 2.0, STEEL[3]);
  // Crisp folded white cafe towel tucked into apron waist strap
  for (let y = 96; y <= 116; y++) {
    for (let x = bx - 23; x <= bx - 16; x++) {
      pset(x, y, x < bx - 20 ? SHIRT[4] : x < bx - 18 ? SHIRT[3] : SHIRT[1]);
    }
  }

  // Head & expressive smiling face
  const hx = bx;
  const hy = 46;
  // Back espresso hair volume
  ellipse(hx - 2, hy - 2, 25.5, 24.5, (u, v) => {
    const strand = Math.sin(u * 14 + v * 4) * 0.1;
    const l = clamp(0.45 - 0.35 * v - 0.3 * u + strand, 0, 1);
    return HAIR[clamp(Math.floor(l * 4.4), 0, 4)];
  });
  // Warm smooth smiling face
  ellipse(hx + 3.5, hy + 2.5, 20.2, 18.8, (u, v) => {
    const l = clamp(0.58 - 0.34 * u - 0.32 * v, 0, 1);
    return SKIN[clamp(Math.floor(l * 5.2), 0, 5)];
  });
  // Swept dark bangs
  ellipse(hx, hy - 12.2, 22.0, 12.0, (u, v) => {
    const strand = Math.sin(u * 18) * 0.12;
    const l = clamp(0.48 - 0.3 * v - 0.25 * u + strand, 0, 1);
    return HAIR[clamp(Math.floor(l * 4.4), 0, 4)];
  });
  // Cute brown canvas barista cap & visor pointing right
  ellipse(hx + 1, hy - 22.5, 16.2, 7.2, (u, v) => {
    const l = clamp(0.56 - 0.3 * u - 0.4 * v, 0, 1);
    return APRON[clamp(Math.floor(l * 5.2), 0, 5)];
  });
  for (let y = hy - 19; y <= hy - 14; y++) {
    for (let x = hx + 11; x <= hx + 30; x++) {
      if (y === hy - 19 && x > hx + 24) continue;
      pset(x, y, y < hy - 17 ? APRON[4] : y < hy - 15 ? APRON[2] : APRON[0]);
    }
  }
  // Happy crescent eyes
  for (const ex of [hx - 3, hx + 15]) {
    const ey = hy + 2.5;
    for (let ox = -3; ox <= 3; ox++) {
      const arch = Math.round(Math.abs(ox) * 0.55);
      pset(ex + ox, ey + arch, HAIR[0]);
      pset(ex + ox, ey + arch + 1, HAIR[0]);
    }
  }
  // Warm rosy blush cheeks
  ellipse(hx - 6, hy + 10, 4.0, 2.2, CHEEK[1]);
  ellipse(hx + 17, hy + 10, 4.0, 2.2, CHEEK[1]);
  // Bright open happy smile
  for (let ox = -4; ox <= 4; ox++) {
    const sy = hy + 13.5 - Math.abs(ox) * 0.35;
    pset(hx + 6 + ox, sy, HAIR[1]);
    pset(hx + 6 + ox, sy + 1, ox > -3 && ox < 3 ? SKIN[5] : HAIR[1]);
  }

  target = null;

  return function(frame = 0) {
    work.fill(0);
    grp.fill(0);

    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.8);
    const tilt = Math.sin(ph) * 0.08;

    // Blit static trousers/shoes
    for (let i = 0; i < sz * sz; i++) {
      if (legsBuf[i]) { work[i] = legsBuf[i]; grp[i] = 1; }
    }
    // Blit gently breathing torso/head/apron
    for (let y = 12; y < 140; y++) {
      const sy = y - bob;
      if (sy < 12 || sy >= 140) continue;
      const srcRow = sy * sz;
      const dstRow = y * sz;
      for (let x = 20; x < 98; x++) {
        const c = bodyBuf[srcRow + x];
        if (c) { work[dstRow + x] = c; grp[dstRow + x] = 1; }
      }
    }

    // Left arm extended forward cradling ceramic mug
    rect(bx + 19, 82 + bob, 22, 11, SHIRT[2]);
    rect(bx + 19, 82 + bob, 18, 4, SHIRT[3]);
    rect(bx + 35, 84 + bob, 16, 9, SKIN[2]);
    rect(bx + 35, 84 + bob, 14, 3, SKIN[3]);

    const mx = 110, my = 108;
    disc(mx - 19, my + 4.5, 6.4, (_u, v) => v < 0 ? SKIN[3] : SKIN[1]);

    // White porcelain saucer base
    ellipse(mx, my + 22, 24.5, 6.2, (u, v) => v < -0.1 ? MUG[4] : u < 0 ? MUG[2] : MUG[0]);

    // Ceramic mug loop handle on right
    for (let a = -68; a <= 68; a += 5) {
      const ar = (a * Math.PI) / 180;
      disc(mx + 15.2 + Math.cos(ar) * 10.6, my + 2.5 + Math.sin(ar) * 10.6, 3.1, (_u, v) => v < 0 ? MUG[5] : MUG[1]);
    }
    // Glossy cylindrical ceramic mug body
    for (let y = my - 12; y <= my + 19; y++) {
      for (let x = mx - 16; x <= mx + 16; x++) {
        const nx = (x - mx) / 16;
        let ci = nx < -0.58 ? 3 : nx < -0.22 ? 5 : nx < 0.25 ? 4 : nx < 0.65 ? 2 : 0;
        if (y === my + 19) ci = 0;
        if (y === my - 11 && nx < 0.5) ci = 5;
        pset(x, y, MUG[ci]);
      }
    }
    // Rich velvety espresso crema surface
    ellipse(mx, my - 12.2, 14.5, 6.2, (u, v) => {
      const l = 0.52 - 0.32 * u - 0.42 * v;
      return COFFEE[clamp(Math.floor(l * 3.5), 0, 3)];
    });
    // Blooming white steamed-milk latte art heart!
    const pulse = 0.72 + 0.28 * Math.sin(ph);
    ellipse(mx, my - 11.4, 8.8 * pulse, 3.6 * pulse, MILK[1]);
    disc(mx - 2.6 * pulse, my - 12.8, 2.7 * pulse, MILK[3]);
    disc(mx + 2.6 * pulse, my - 12.8, 2.7 * pulse, MILK[3]);
    ellipse(mx, my - 10.0, 2.5 * pulse, 1.8 * pulse, MILK[2]);

    // Right arm raised holding shiny stainless milk pitcher
    rect(bx + 14, 70 + bob, 22, 11, SHIRT[3]);
    rect(bx + 16, 70 + bob, 18, 4, SHIRT[4]);
    rect(bx + 32, 62 + bob, 24, 11, SHIRT[3]);
    rect(bx + 49, 60 + bob, 14, 9, SKIN[3]);

    // Tilted brushed stainless steel frothing pitcher
    const px = 123, py = 64 + bob * 0.6;
    const pAng = -0.62 + tilt;
    const ca = Math.cos(pAng), sa = Math.sin(pAng);
    // Loop handle
    for (let s = 0; s <= 24; s++) {
      const a = -1.25 + (s / 24) * 2.5;
      const lx = 13.5 + Math.cos(a) * 8.8;
      const ly = Math.sin(a) * 9.8;
      disc(px + lx * ca - ly * sa, py + lx * sa + ly * ca, 2.6, (_u, v) => v < 0 ? STEEL[4] : STEEL[1]);
    }
    for (let oy = -22; oy <= 22; oy++) {
      for (let ox = -26; ox <= 20; ox++) {
        const lx = ox * ca + oy * sa;
        const ly = -ox * sa + oy * ca;
        const inBody = Math.abs(lx) <= 13.5 && Math.abs(ly) <= 14.5;
        const inSpout = lx >= -22.5 && lx < -12.0 && ly >= -14.5 && ly <= -4.5 + (lx + 22.5) * 0.35;
        if (inBody || inSpout) {
          let ci = ly < -7 ? 5 : ly < -1 ? 4 : ly < 5 ? 3 : ly < 10 ? 1 : 0;
          if (!inSpout && Math.abs(lx + 3.5) < 2.2) ci = 5;
          pset(px + ox, py + oy, STEEL[ci]);
        }
      }
    }
    // Small hand gripping pitcher handle
    disc(px + 15.0, py - 4.5, 5.8, (_u, v) => v < 0 ? SKIN[4] : SKIN[2]);

    // Glossy milk ribbon pouring from pitcher spout into espresso heart
    const spX = 104.5, spY = 64 + bob * 0.5;
    for (let y = Math.floor(spY); y <= my - 12; y++) {
      const u = (y - spY) / Math.max(1, my - 12 - spY);
      const sx = spX + Math.sin(u * 1.65) * 2.8 + u * 5.2;
      const sh = ((Math.round(y * 0.65 - f * 2.0) & 7) < 2);
      pset(sx - 1, y, sh ? MILK[3] : MILK[2]);
      pset(sx, y, MILK[3]);
      pset(sx + 1, y, MILK[1]);
      pset(sx + 2, y, MILK[0]);
      if (u > 0.72) pset(sx - 2, y, MILK[1]);
    }
    if ((f & 3) < 2) disc(mx - 4.5, my - 15.5, 1.5, MILK[3]);
    else disc(mx + 4.5, my - 15.5, 1.5, MILK[3]);

    // Aromatic curling white steam wisps drifting gracefully upward from mug
    for (let i = 0; i < 3; i++) {
      const st = (t + i / 3) % 1;
      const sx = mx + 12 + Math.sin(st * Math.PI * 2 + i) * 6.2;
      const sy = my - 22 - st * 40;
      if (sy < 22) continue;
      const r = st < 0.35 ? 3.5 : st < 0.72 ? 2.8 : 1.9;
      disc(sx, sy, r, st < 0.42 ? STEAM[3] : st < 0.7 ? STEAM[2] : STEAM[0], 2);
    }

    // Selective tinted outlines: espresso-plum for solid, slate-blue for steam
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (grp[i]) continue;
        const g1 = grp[i - 1], g2 = grp[i + 1], g3 = grp[i - sz], g4 = grp[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        data[i] = (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) ? OUT_SOLID : OUT_STEAM;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barista_latte_pourer_hi;
},
function(){
const chat_bubble_typing_ui_hi = (() => {
  // 三点が弾む入力中チャット吹き出し　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = hex("#141e38");
  const OUT_M = hex("#20345c");
  const OUT_L = hex("#365d8f");

  // 10-stop glossy sky-blue molded pill speech bubble ramp
  const SKY = [
    hex("#113770"), hex("#184e94"), hex("#2268bf"),
    hex("#3185de"), hex("#4aa4f5"), hex("#6ec2ff"),
    hex("#9ad8ff"), hex("#c2ebff"), hex("#e0f6ff"), hex("#f5fcff")
  ];
  const DOT = [hex("#9ed1f5"), hex("#c7e7ff"), hex("#e6f5ff"), hex("#f5fbff"), hex("#ffffff")];
  const SHADOW_DOT = [hex("#1c5899"), hex("#266fb8")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  // Pre-bake static rounded pill bubble + curved bottom-left speech tail + outline
  const bx = 16, by = 28, bw = 132, bh = 86, rad = 30.5;
  const cx = bx + bw * 0.5, cy = by + bh * 0.5;
  const hw = bw * 0.5 - rad, hh = bh * 0.5 - rad;

  const bubbleBase = new Uint32Array(sz * sz);
  const bubbleOcc = new Uint8Array(sz * sz);

  for (let y = by - 2; y <= by + bh + 2; y++) {
    for (let x = bx - 2; x <= bx + bw + 2; x++) {
      const dx = Math.max(Math.abs(x + 0.5 - cx) - hw, 0);
      const dy = Math.max(Math.abs(y + 0.5 - cy) - hh, 0);
      const d = Math.hypot(dx, dy);
      if (d <= rad) {
        const vn = (y - by) / bh;
        const un = (x - bx) / bw;
        const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.015;
        let val = clamp(0.76 - vn * 0.62 - un * 0.08 + dth, 0, 1);
        // Molded crisp top bevel & deep lower cushion lip
        if (vn < 0.09 && un > 0.12 && un < 0.88) val = Math.max(val, 0.88);
        if (vn > 0.87) val = Math.min(val, 0.08);
        else if (vn > 0.77) val = Math.min(val, 0.25);
        // Sweeping glossy glass reflection pill across upper-left curve
        if (vn >= 0.11 && vn <= 0.24 && un >= 0.11 && un <= 0.58 && d < rad - 4.2) {
          val = vn <= 0.17 ? 0.98 : 0.86;
        }
        // Subtle inner curved edge highlights & cool lower-right bevel
        if (d > rad - 4.5 && vn < 0.62 && un < 0.28) val = Math.max(val, 0.72);
        if (d > rad - 4.5 && vn > 0.35 && un > 0.72) val = Math.min(val, 0.24);
        const i = y * sz + x;
        bubbleBase[i] = SKY[clamp(Math.floor(val * 9.5), 0, 9)];
        bubbleOcc[i] = 1;
      }
    }
  }

  // Smooth curved bottom-left speech tail blending seamlessly into bubble interior
  for (let y = by + bh - 14; y <= by + bh + 24; y++) {
    const ty = (y - (by + bh - 14)) / 38;
    const xLeft = 41 - ty * 17.0 + ty * ty * 4.8;
    const xRight = 76.0 - ty * 45.2 + ty * ty * 6.2;
    for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
      const u = (x - xLeft) / Math.max(1, xRight - xLeft);
      let ci = 2;
      if (ty < 0.28) ci = u < 0.5 ? 4 : 3;
      else if (ty < 0.52 && u < 0.42) ci = 3;
      else if (ty > 0.78 || u > 0.78) ci = 0;
      else if (ty > 0.58 || u > 0.60) ci = 1;
      const i = y * sz + x;
      bubbleBase[i] = SKY[ci];
      bubbleOcc[i] = 1;
    }
  }

  // Pre-bake selective tinted outline around static bubble
  for (let y = 1; y < sz - 1; y++) {
    const row = y * sz;
    for (let x = 1; x < sz - 1; x++) {
      const i = row + x;
      if (bubbleOcc[i]) continue;
      if (bubbleOcc[i - 1] || bubbleOcc[i + 1] || bubbleOcc[i - sz] || bubbleOcc[i + sz]) {
        bubbleBase[i] = y < 44 ? OUT_L : y > 106 ? OUT_D : OUT_M;
      }
    }
  }
  // Firm 2px lower underside rim
  for (let y = 2; y < sz - 2; y++) {
    const row = y * sz;
    for (let x = 2; x < sz - 2; x++) {
      const i = row + x;
      if (!bubbleBase[i] && y > 106 && bubbleOcc[i - sz] && !bubbleOcc[i + sz]) {
        bubbleBase[i] = OUT_D;
      }
    }
  }

  function drawEllipse(cx0, cy0, rx, ry, fn) {
    const x0 = Math.floor(cx0 - rx - 1), x1 = Math.ceil(cx0 + rx + 1);
    const y0 = Math.floor(cy0 - ry - 1), y1 = Math.ceil(cy0 + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * sz;
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx0) / rx, v = (y + 0.5 - cy0) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) data[row + x] = typeof fn === "function" ? fn(u, v, Math.sqrt(d2)) : fn;
      }
    }
  }

  const dotXs = [50.0, 82.0, 114.0];

  return function(frame = 0) {
    data.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const breathe = Math.round(Math.sin(t * Math.PI * 2) * 1.8);

    // Blit pre-baked glossy bubble shifted gently vertically
    for (let y = 18; y < sz - 18; y++) {
      const sy = y - breathe;
      if (sy < 18 || sy >= sz - 18) continue;
      const srcRow = sy * sz;
      const dstRow = y * sz;
      for (let x = 10; x < sz - 10; x++) {
        const c = bubbleBase[srcRow + x];
        if (c) data[dstRow + x] = c;
      }
    }

    // Sweeping soft specular glint gliding across top bevel rim
    const glX = Math.round(36 + ((t * 1.4) % 1) * 92);
    if (glX >= 32 && glX <= 128) {
      const gy = by + 4 + breathe;
      for (let ox = -3; ox <= 3; ox++) {
        const c = Math.abs(ox) <= 1 ? SKY[9] : SKY[8];
        data[gy * sz + glX + ox] = c;
        data[(gy + 1) * sz + glX + ox] = Math.abs(ox) <= 1 ? SKY[9] : SKY[7];
      }
    }

    // Three joyful bouncing pearl-white typing dots (left -> middle -> right)
    const baseY = cy + 4.5 + breathe;
    for (let i = 0; i < 3; i++) {
      const local = ((f - i * 11 + 36) % 36) / 14;
      let jump = 0;
      let sq = 0;
      if (local >= 0 && local <= 1) {
        jump = Math.sin(local * Math.PI) * 18.2;
        if (local < 0.14 || local > 0.86) sq = 1.6;
        else sq = -1.2 * Math.sin(local * Math.PI);
      }
      const dx = dotXs[i];
      const dy = baseY - jump;
      const rx = 10.6 + sq;
      const ry = 10.6 - sq;

      // Grounded shadow ellipse fading narrower as dot jumps high
      drawEllipse(dx, baseY + 10.8, Math.max(4.5, 9.6 - jump * 0.25), 3.1, (_u, v) => v < 0 ? SHADOW_DOT[0] : SHADOW_DOT[1]);

      // Plump glossy 3D white sphere with subtle sky-blue lower bevel
      drawEllipse(dx, dy, rx, ry, (u, v) => {
        const l = clamp(0.68 - 0.36 * u - 0.44 * v, 0, 1);
        return DOT[clamp(Math.floor(l * 4.6), 0, 4)];
      });
      // Crisp bright upper-left catchlight dot
      drawEllipse(dx - 3.2, dy - 3.8, 2.3, 1.8, DOT[4]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chat_bubble_typing_ui_hi;
},
function(){
const chinchilla_dust_roll_hi = (() => {
  // もふもふ灰色の丸いチンチラ　12fps・24コマ
  const sz = 164;
  const N = sz * sz;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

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

  const OUT_D = hex("#211a2b");
  const OUT_L = hex("#453d57");

  const FUR = [
    hex("#3a374d"), hex("#524e69"), hex("#6d6a85"),
    hex("#8b88a3"), hex("#a9a7bf"), hex("#c4c2d4"),
    hex("#dcdbe8"), hex("#eeeef5"), hex("#faf9fc")
  ];
  const BELLY = [hex("#b3afb5"), hex("#ccc8cc"), hex("#e0dde0"), hex("#f2f0f2"), hex("#ffffff")];
  const PINK = [hex("#8f4f61"), hex("#b56c80"), hex("#d68e9f"), hex("#edaeb9"), hex("#ffc7d4"), hex("#ffe0e8")];
  const EYE = hex("#14111f");
  const WHITE = hex("#ffffff");
  const SPARK = [hex("#f0b848"), hex("#ffe285"), hex("#fff8d6")];
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  const furNoise = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) furNoise[(y << 7) | x] = (hash2(x, y) - 0.5) * 0.06;
  }
  const fnAt = (x, y) => furNoise[((y & 127) << 7) | (x & 127)];

  const work = new Uint32Array(N);
  const occ = new Uint8Array(N);
  let bx0 = sz, by0 = sz, bx1 = 0, by1 = 0;

  function clearWork() {
    work.fill(0); occ.fill(0);
    bx0 = sz; by0 = sz; bx1 = 0; by1 = 0;
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    work[i] = c; occ[i] = 1;
    if (xi < bx0) bx0 = xi; if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi; if (yi > by1) by1 = yi;
  }
  function disc(cx0, cy0, r, fn) {
    const x0 = Math.floor(cx0 - r - 1), x1 = Math.ceil(cx0 + r + 1);
    const y0 = Math.floor(cy0 - r - 1), y1 = Math.ceil(cy0 + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx0, dy = y + 0.5 - cy0;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r, x, y) : fn);
      }
    }
  }
  function ellipse(cx0, cy0, rx, ry, fn) {
    const x0 = Math.floor(cx0 - rx - 1), x1 = Math.ceil(cx0 + rx + 1);
    const y0 = Math.floor(cy0 - ry - 1), y1 = Math.ceil(cy0 + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx0) / rx, v = (y + 0.5 - cy0) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) pset(x, y, typeof fn === "function" ? fn(u, v, Math.sqrt(d2), x, y) : fn);
      }
    }
  }
  function packCurrent() {
    const idx = [], col = [];
    for (let y = by0; y <= by1; y++) {
      const row = y * sz;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (occ[i]) { idx.push(i); col.push(work[i]); }
      }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
  }
  function stamp(layer, dx, dy) {
    const shift = dy * sz + dx;
    const idx = layer.idx, col = layer.col;
    for (let k = 0; k < idx.length; k++) {
      const ti = idx[k] + shift;
      if (ti >= 0 && ti < N) { work[ti] = col[k]; occ[ti] = 1; }
    }
    const x0 = layer.x0 + dx, x1 = layer.x1 + dx, y0 = layer.y0 + dy, y1 = layer.y1 + dy;
    if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1;
    if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1;
  }

  // Bake static plush fur layers once (instant per-frame assembly!)
  const cx0 = 74.0, cy0 = 94.0;
  const tailLayer = (() => {
    clearWork();
    for (let s = 0; s <= 32; s++) {
      const t = s / 32;
      const tx = 96 + t * 33 + Math.sin(t * 2.2) * 5.8;
      const ty = 123 - t * 54 - Math.sin(t * 1.5) * 9.2;
      const tr = 11.0 + Math.sin(t * Math.PI) * 8.8 + (t > 0.72 ? -3.4 * (t - 0.72) / 0.28 : 0);
      disc(tx, ty, tr, (u, v, d, px, py) => {
        const tuft = Math.sin((u + v) * 8 + s * 0.7) * 0.08 + fnAt(px, py);
        const dth = (bayer[((py & 3) << 2) | (px & 3)] - 7.5) * 0.015;
        const l = clamp(0.54 - 0.36 * u - 0.42 * v + (1 - d) * 0.18 + tuft + dth, 0, 1);
        return FUR[clamp(Math.floor(l * 8.4), 0, 8)];
      });
    }
    return packCurrent();
  })();

  const earLayer = (side) => {
    clearWork();
    const ex = cx0 + side * 28.5, ey = cy0 - 41.0;
    ellipse(ex, ey, 20.2, 23.0, (u, v, d, px, py) => {
      const tex = fnAt(px, py);
      if (d > 0.85) return u * side > 0 ? FUR[1] : FUR[4];
      const l = clamp(0.46 - 0.25 * u - 0.4 * v + tex, 0, 1);
      return FUR[clamp(Math.floor(l * 7.5), 0, 7)];
    });
    ellipse(ex + side * 1.4, ey + 2.0, 12.2, 14.5, (u, v) => {
      const l = clamp(0.45 + 0.3 * v + 0.25 * u * side, 0, 1);
      return PINK[clamp(Math.floor(l * 5.2), 0, 5)];
    });
    ellipse(ex - side * 5.0, ey + 15.0, 5.5, 3.0, FUR[5]);
    return packCurrent();
  };
  const leftEar = earLayer(-1);
  const rightEar = earLayer(1);

  const feetLayer = (() => {
    clearWork();
    ellipse(cx0 - 20.0, 140.0, 11.8, 6.4, (_u, v) => v < -0.2 ? PINK[4] : v < 0.3 ? PINK[2] : PINK[0]);
    ellipse(cx0 + 20.0, 140.0, 11.8, 6.4, (_u, v) => v < -0.2 ? PINK[4] : v < 0.3 ? PINK[2] : PINK[0]);
    return packCurrent();
  })();

  const bodyHeadLayer = (() => {
    clearWork();
    ellipse(cx0, cy0 + 17.5, 40.5, 32.5, (u, v, d, px, py) => {
      const tuft = (d > 0.78 ? Math.sin(Math.atan2(v, u) * 18) * 0.08 : 0) + fnAt(px, py);
      const dth = (bayer[((py & 3) << 2) | (px & 3)] - 7.5) * 0.015;
      const l = clamp(0.55 - 0.34 * u - 0.42 * v + (1 - d) * 0.20 + tuft + dth, 0, 1);
      return FUR[clamp(Math.floor(l * 8.4), 0, 8)];
    });
    ellipse(cx0, cy0 + 24.5, 25.4, 20.8, (u, v, d, px, py) => {
      const tex = fnAt(px, py) * 0.85;
      const l = clamp(0.62 - 0.26 * u - 0.38 * v + (1 - d) * 0.14 + tex, 0, 1);
      return BELLY[clamp(Math.floor(l * 4.4), 0, 4)];
    });
    ellipse(cx0, cy0 - 14.0, 37.2, 30.0, (u, v, d, px, py) => {
      const fluff = fnAt(px, py);
      const dth = (bayer[((py & 3) << 2) | (px & 3)] - 7.5) * 0.015;
      const l = clamp(0.56 - 0.32 * u - 0.44 * v + (1 - d) * 0.22 + fluff + dth, 0, 1);
      return FUR[clamp(Math.floor(l * 8.4), 0, 8)];
    });
    ellipse(cx0 - 2.0, cy0 - 41.5, 9.6, 5.2, (_u, v) => v < -0.1 ? FUR[8] : FUR[6]);
    ellipse(cx0 - 9.4, cy0 - 4.8, 12.2, 8.8, (_u, v) => v < 0 ? BELLY[3] : BELLY[1]);
    ellipse(cx0 + 9.4, cy0 - 4.8, 12.2, 8.8, (_u, v) => v < 0 ? BELLY[3] : BELLY[1]);
    for (const side of [-1, 1]) {
      const ex = cx0 + side * 16.8, ey = cy0 - 15.8;
      disc(ex, ey, 7.2, EYE);
      disc(ex - 2.3, ey - 2.5, 2.3, WHITE);
      disc(ex + 2.2, ey + 2.4, 1.1, BELLY[3]);
      ellipse(ex + side * 7.5, ey + 6.8, 4.6, 2.4, PINK[4]);
    }
    ellipse(cx0, cy0 - 5.5, 3.8, 2.8, (_u, v) => v < -0.15 ? PINK[5] : v < 0.35 ? PINK[3] : PINK[0]);
    for (let s = -4; s <= 4; s++) {
      const my = cy0 - 0.8 + (Math.abs(s) === 2 ? 1.2 : Math.abs(s) === 4 ? -0.4 : 0);
      pset(cx0 + s, my, FUR[0]);
      pset(cx0 + s, my + 1, FUR[1]);
    }
    return packCurrent();
  })();

  const pawsLayer = (() => {
    clearWork();
    ellipse(cx0 - 14.5, cy0 + 11.2, 10.8, 7.5, (_u, v) => v < -0.2 ? FUR[7] : v < 0.3 ? FUR[4] : FUR[2]);
    ellipse(cx0 + 14.5, cy0 + 11.2, 10.8, 7.5, (_u, v) => v < -0.2 ? FUR[7] : v < 0.3 ? FUR[4] : FUR[2]);
    disc(cx0 - 5.0, cy0 + 12.2, 5.4, (_u, v) => v < -0.2 ? PINK[4] : v < 0.4 ? PINK[3] : PINK[1]);
    disc(cx0 + 5.0, cy0 + 12.2, 5.4, (_u, v) => v < -0.2 ? PINK[4] : v < 0.4 ? PINK[3] : PINK[1]);
    for (let oy = -3; oy <= 3; oy++) pset(cx0, cy0 + 12.2 + oy, PINK[0]);
    return packCurrent();
  })();

  return function(frame = 0) {
    clearWork();
    const f = ((frame % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const dx = Math.round(Math.sin(ph * 4) * 2.1 + Math.sin(ph) * 1.8);
    const dy = -Math.round(Math.abs(Math.sin(ph * 2)) * 3.2);
    const tailDx = Math.round(Math.sin(ph * 2) * 3.6);
    const earDy = Math.round(Math.sin(ph * 2 + 0.6) * 2.5);
    const pawDy = Math.round(Math.sin(ph * 4) * 2.5);
    const cx = cx0 + dx, cy = cy0 + dy;

    stamp(tailLayer, tailDx, Math.round(Math.abs(tailDx) * 0.25));
    stamp(leftEar, dx, dy + earDy);
    stamp(rightEar, dx, dy - Math.round(earDy * 0.6));
    stamp(feetLayer, dx, 0);
    stamp(bodyHeadLayer, dx, dy);

    const wk = Math.sin(ph * 4) * 1.4;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        pset(cx + side * (25 + i), cy - 6.0 + i * 0.25 + wk * 0.6, FUR[0]);
        pset(cx + side * (25 + i), cy - 1.2 + i * 0.32 - wk * 0.5, FUR[1]);
      }
    }

    stamp(pawsLayer, dx, dy + pawDy);

    if ((f % 6) < 3) {
      disc(cx - 44, cy - 26, 2.2, SPARK[1]);
      pset(cx - 47, cy - 23, SPARK[2]);
      disc(cx + 42, cy - 52, 2.2, SPARK[0]);
      pset(cx + 45, cy - 49, SPARK[2]);
    } else {
      disc(cx - 42, cy - 35, 2.0, SPARK[2]);
      disc(cx + 45, cy - 40, 2.0, SPARK[1]);
    }

    data.set(work);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(sz - 2, by1 + 1);
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(sz - 2, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * sz;
      const oc = y < 56 ? OUT_L : OUT_D;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - sz] || occ[i + sz]) data[i] = oc;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinchilla_dust_roll_hi;
},
function(){
const glazed_mitarashi_bowl_hi = (() => {
  // とろり餡かけの焼きみたらし団子　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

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

  const OUT_SOLID = hex("#21121a");
  const OUT_STEAM = hex("#8490a6");

  // 9-stop wheel-thrown indigo stoneware ceramic ramp
  const BOWL = [
    hex("#0e1326"), hex("#18213d"), hex("#243157"),
    hex("#324473"), hex("#455d94"), hex("#5e7ab5"),
    hex("#829fd1"), hex("#afc6e8"), hex("#dde8fa")
  ];
  // 7-stop toasted chewy mochi dango ramp
  const DANGO = [
    hex("#8a5832"), hex("#ad7a48"), hex("#cca16c"),
    hex("#e3c596"), hex("#f2e1c4"), hex("#faf3e3"), hex("#fffdf7")
  ];
  const CHAR = [hex("#3d1c0e"), hex("#632f15"), hex("#87441f")];
  // 9-stop glossy translucent amber mitarashi soy glaze ramp
  const GLAZE = [
    hex("#3d1404"), hex("#612307"), hex("#8c360b"),
    hex("#b54f0f"), hex("#db7318"), hex("#f59c2e"),
    hex("#ffca5c"), hex("#fff0b5"), hex("#ffffff")
  ];
  const STICK = [hex("#593b1f"), hex("#8a6133"), hex("#bd8d52"), hex("#e8be80")];
  const STEAM = [hex("#c4cee0"), hex("#dee6f2"), hex("#f0f5fc"), hex("#ffffff")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  // Pre-bake static ceramic stoneware bowl body & front rim arc
  const cx = 82.0;
  const bowlBack = new Uint32Array(sz * sz);
  const frontLip = new Uint32Array(sz * sz);

  // Foot ring
  for (let y = 128; y <= 146; y++) {
    for (let x = 50; x <= 114; x++) {
      const u = (x - cx) / 31.8, v = (y - 137.0) / 9.2;
      if (u * u + v * v <= 1) {
        bowlBack[y * sz + x] = v < 0 ? BOWL[2] : u < 0 ? BOWL[1] : BOWL[0];
      }
    }
  }
  // Outer curved speckled stoneware body
  for (let y = 84; y <= 138; y++) {
    const vt = (y - 84) / 54;
    const hw = 64.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow(vt, 1.85) * 0.72));
    const groove = Math.sin(vt * 28) * 0.06;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x + 0.5 - cx) / hw;
      const spec = hash2(x, y) > 0.965 ? 0.22 : (hash2(x + 9, y + 3) - 0.5) * 0.05;
      let val = clamp(0.42 - nx * 0.44 + groove + spec - vt * 0.14, 0, 1);
      if (y >= 96 && y <= 100 && nx < 0.25) val += 0.22;
      if (Math.abs(nx) > 0.92 && nx > 0) val -= 0.18;
      bowlBack[y * sz + x] = BOWL[clamp(Math.floor(val * 8.4), 0, 8)];
    }
  }
  // Thick cream-rimmed interior lip ellipse
  for (let y = 60; y <= 108; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x + 0.5 - cx) / 64.5;
      const v = (y + 0.5 - 84.5) / 23.8;
      const d = Math.hypot(u, v);
      if (d <= 1) {
        if (d > 0.88) {
          const lit = clamp(0.75 - 0.28 * u - 0.32 * v, 0, 1);
          bowlBack[y * sz + x] = BOWL[clamp(Math.floor(lit * 8.4), 2, 8)];
        } else {
          bowlBack[y * sz + x] = v < -0.2 ? BOWL[2] : BOWL[0];
        }
      }
    }
  }
  // Overlapping front bowl lip so sauce sits nestled inside ceramic wall
  for (let x = 31; x <= 133; x++) {
    const dx = (x - cx) / 64.5;
    if (Math.abs(dx) >= 0.92) continue;
    const arcY = Math.round(84.5 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 23.8);
    for (let oy = -1; oy <= 3; oy++) {
      const c = oy <= 0 ? (dx < 0 ? BOWL[8] : BOWL[6]) : oy === 1 ? (dx < -0.1 ? BOWL[7] : BOWL[5]) : (dx < -0.2 ? BOWL[4] : BOWL[2]);
      frontLip[(arcY + oy) * sz + x] = c;
    }
  }

  const work = new Uint32Array(sz * sz);
  const grp = new Uint8Array(sz * sz); // 1=solid, 2=steam

  function pset(x, y, c, g = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    work[i] = c;
    grp[i] = g;
  }
  function disc(cx0, cy0, r, c, g = 1) {
    const x0 = Math.floor(cx0 - r), x1 = Math.ceil(cx0 + r);
    const y0 = Math.floor(cy0 - r), y1 = Math.ceil(cy0 + r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx0, dy = y - cy0;
        if (dx * dx + dy * dy <= r2) pset(x, y, c, g);
      }
    }
  }

  function drawDangoBall(dx, dy, r, sheenShift, charBias) {
    const x0 = Math.floor(dx - r - 1), x1 = Math.ceil(dx + r + 1);
    const y0 = Math.floor(dy - r - 1), y1 = Math.ceil(dy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - dx) / r;
        const v = (y + 0.5 - dy) / r;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.016;
        // Soft toasted mochi ball base
        const l = clamp(0.62 - 0.30 * u - 0.44 * v + (1 - d) * 0.28 + dth, 0, 1);
        let c = DANGO[clamp(Math.floor(l * 6.4), 0, 6)];

        // Savory grill char kiss-marks
        const cd1 = Math.hypot(u - charBias, v - 0.14);
        if (cd1 < 0.36) c = cd1 < 0.16 ? CHAR[0] : cd1 < 0.27 ? CHAR[1] : CHAR[2];
        const cd2 = Math.hypot(u + charBias * 0.7, v + 0.36);
        if (cd2 < 0.21) c = CHAR[1];

        // Thick glossy amber mitarashi sauce cap flowing & dripping down sides
        const drip = Math.sin(u * 6.4 + charBias * 4.0) * 0.16 + Math.cos(u * 3.1) * 0.09;
        if (v < 0.08 + drip) {
          const gl = clamp(0.64 - 0.28 * u - 0.42 * v + (1 - d) * 0.24 + dth, 0, 1);
          c = GLAZE[clamp(Math.floor(gl * 7.2), 1, 7)];
          if (Math.abs(v - (0.08 + drip)) < 0.09) c = GLAZE[0];
        }

        // Crisp curved wet syrup highlight arc gliding subtly
        const su = u + 0.32 - sheenShift * 0.20;
        const sv = v + 0.42;
        const sd = Math.hypot(su * 0.85, sv * 1.4);
        if (sd < 0.29) {
          c = sd < 0.14 ? GLAZE[8] : GLAZE[7];
        }
        pset(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    work.fill(0);
    grp.fill(0);

    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const sh = Math.sin(ph);

    // Blit pre-baked stoneware ceramic bowl
    for (let i = 0; i < sz * sz; i++) {
      if (bowlBack[i]) { work[i] = bowlBack[i]; grp[i] = 1; }
    }

    // Pooled rich glossy amber mitarashi glaze inside bowl
    for (let y = 67; y <= 107; y++) {
      for (let x = 25; x <= 139; x++) {
        const u = (x + 0.5 - cx) / 56.2;
        const v = (y + 0.5 - 86.8) / 19.2;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        const wave = Math.sin(u * 5.2 + ph) * 0.14 + Math.cos(v * 6.0 - ph) * 0.10;
        const gl = clamp(0.46 - 0.28 * u - 0.38 * v + wave, 0, 1);
        work[y * sz + x] = d > 0.88 ? GLAZE[0] : GLAZE[clamp(Math.floor(gl * 6.4), 1, 6)];
        grp[y * sz + x] = 1;
      }
    }
    // Animated wet glaze pool reflection band
    const glintX = Math.round(cx - 24 + sh * 11);
    for (let ox = -5; ox <= 5; ox++) {
      pset(glintX + ox, 95, Math.abs(ox) <= 2 ? GLAZE[8] : GLAZE[7]);
      pset(glintX + ox, 96, GLAZE[6]);
    }

    // Mound of plump glazed dango nestled in the sauce pool
    drawDangoBall(58, 79, 19.2, sh, -0.35);
    drawDangoBall(107, 77, 18.8, -sh * 0.8, 0.32);
    drawDangoBall(82.5, 85, 20.2, sh * 0.6, 0.12);

    // Lower diagonal bamboo skewer handle protruding bottom-left
    for (let s = 0; s <= 112; s++) {
      const u = s / 112;
      const sx = 19 + u * 118;
      const sy = 93 - u * 44;
      pset(sx, sy - 1, u < 0.22 ? STICK[3] : STICK[2]);
      pset(sx, sy, STICK[2]);
      pset(sx, sy + 1, STICK[1]);
      pset(sx, sy + 2, STICK[0]);
    }

    // Hero diagonal bamboo skewer of 3 grilled mitarashi dango
    drawDangoBall(66, 68.5, 19.8, sh, 0.25);
    drawDangoBall(94, 58.0, 19.2, sh * 0.85, -0.3);
    drawDangoBall(121, 48.5, 18.2, sh * 0.7, 0.18);

    // Pointed bamboo tip peeking upper-right
    for (let s = 0; s <= 10; s++) {
      const sx = 135 + s;
      const sy = 42.5 - s * 0.4;
      pset(sx, sy, s < 6 ? STICK[3] : STICK[2]);
      pset(sx, sy + 1, STICK[1]);
      if (s < 7) pset(sx, sy + 2, STICK[0]);
    }

    // Slow glossy stretching amber syrup drip from front dango
    const dripLen = 5.0 + Math.sin(ph) * 3.4;
    for (let oy = 0; oy <= Math.ceil(dripLen); oy++) {
      const w = oy === Math.ceil(dripLen) ? 2.1 : 1.25;
      disc(84, 98 + oy, w, oy === Math.ceil(dripLen) ? GLAZE[6] : GLAZE[3]);
    }
    pset(83.5, 98 + Math.ceil(dripLen), GLAZE[8]);

    // Front ceramic bowl rim overlapping cleanly in front of sauce pool
    for (let i = 0; i < sz * sz; i++) {
      if (frontLip[i]) { work[i] = frontLip[i]; grp[i] = 1; }
    }

    // Soft curling aromatic white steam wisps rising lazily above hot dango
    for (let i = 0; i < 3; i++) {
      const st = (t + i / 3) % 1;
      const baseX = i === 0 ? 52 : i === 1 ? 82 : 114;
      const sx = baseX + Math.sin(st * Math.PI * 2 + i * 1.3) * 7.0;
      const sy = 46 - st * 26;
      if (sy < 18) continue;
      const r = st < 0.35 ? 4.2 : st < 0.7 ? 3.2 : 2.2;
      disc(sx, sy, r, st < 0.4 ? STEAM[3] : st < 0.75 ? STEAM[2] : STEAM[0], 2);
    }

    // Selective tinted outlines
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (grp[i]) continue;
        const g1 = grp[i - 1], g2 = grp[i + 1], g3 = grp[i - sz], g4 = grp[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        data[i] = (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) ? OUT_SOLID : OUT_STEAM;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glazed_mitarashi_bowl_hi;
},
function(){
const peace_sign_v_hand_hi = (() => {
  // 元気いっぱいのピースサイン手元　12fps・24コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = hex("#21121d");
  const OUT_L = hex("#4d2c36");

  // 9-stop warm peach skin ramp
  const SKIN = [
    hex("#8f4d3d"), hex("#b06851"), hex("#cf8667"),
    hex("#e6a481"), hex("#f5bf9b"), hex("#ffd6b5"),
    hex("#ffe5cf"), hex("#fff2e6"), hex("#fffaf5")
  ];
  const NAIL = [hex("#db8a81"), hex("#f2afa7"), hex("#ffe0dc")];
  const CUFF = [
    hex("#133e59"), hex("#1b587d"), hex("#2675a1"),
    hex("#3896c7"), hex("#5ebae6"), hex("#a3e0fa"), hex("#e3f7ff")
  ];
  const STAR_Y = [hex("#f0a828"), hex("#ffe26e"), hex("#ffffff")];
  const STAR_P = [hex("#e05596"), hex("#ffa6cf"), hex("#ffffff")];
  const STAR_C = [hex("#299ee0"), hex("#8ce4ff"), hex("#ffffff")];

  const work = new Uint32Array(sz * sz);
  const grp = new Uint8Array(sz * sz);

  function pset(x, y, c, g = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    work[i] = c;
    grp[i] = g;
  }
  function rotPt(x, y, cx, cy, ca, sa) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function capsule(x0, y0, x1, y1, r, g = 1, nailTip = false) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        t = clamp(t, 0, 1);
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * 0.72 + (py - qy) * 0.48) / Math.max(0.5, r);
          const lit = clamp(0.56 - side * 0.52, 0, 1);
          let col = SKIN[clamp(Math.floor(lit * 8.4), 0, 8)];
          // Glossy rounded fingernail tip on raised V fingers
          if (nailTip && t > 0.85 && d < r * 0.72) {
            col = side < -0.25 ? NAIL[2] : side < 0.25 ? NAIL[1] : NAIL[0];
          } else if (Math.abs(t - 0.50) < 0.032 && Math.abs(side) < 0.5) {
            // Subtle warm joint knuckle crease
            col = SKIN[clamp(Math.floor(lit * 8.4) - 2, 0, 8)];
          }
          pset(x, y, col, g);
        }
      }
    }
  }
  function ellipse(cx0, cy0, rx, ry, fn, g = 1) {
    const x0 = Math.floor(cx0 - rx - 1), x1 = Math.ceil(cx0 + rx + 1);
    const y0 = Math.floor(cy0 - ry - 1), y1 = Math.ceil(cy0 + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx0) / rx, v = (y + 0.5 - cy0) / ry;
        if (u * u + v * v <= 1) pset(x, y, fn(u, v), g);
      }
    }
  }
  function drawStar(cx0, cy0, r, pal) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    if (xi < 10 || xi >= sz - 10 || yi < 10 || yi >= sz - 10) return;
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) <= 1 ? pal[2] : Math.abs(d) <= Math.round(r * 0.55) ? pal[1] : pal[0];
      pset(xi + d, yi, c, 9);
      pset(xi, yi + d, c, 9);
    }
    pset(xi, yi, pal[2], 9);
  }

  return function(frame = 0) {
    work.fill(0);
    grp.fill(0);

    const f = ((frame % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.165;
    const bounce = Math.abs(Math.sin(ph)) * 3.4;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 81.5, pivY = 136.0 - bounce;
    const P = (x, y) => rotPt(x, y + 6.5 - bounce, pivX, pivY, ca, sa);

    // Ribbed sporty cerulean wrist cuff anchoring the cheerful V hand
    for (let y = 119; y <= 143; y++) {
      for (let x = 58; x <= 105; x++) {
        // Subtle rounded bottom corners
        if (y >= 141 && (x < 60 || x > 103)) continue;
        if (y === 143 && (x < 62 || x > 101)) continue;
        const [rx, ry] = P(x, y);
        const nx = (x - 81.5) / 23.5;
        const rib = ((x % 4) === 0) ? -1 : 0;
        const stripe = y >= 126 && y <= 132;
        let ci;
        if (stripe) ci = nx < 0.25 ? 6 : 5;
        else ci = clamp((nx < -0.45 ? 4 : nx < 0.1 ? 3 : nx < 0.55 ? 2 : 0) + rib, 0, 6);
        if (y === 119) ci = 6;
        if (y === 143) ci = 0;
        pset(rx, ry, CUFF[ci], 2);
      }
    }

    // Wrist cylinder entering cuff
    const w0 = P(81.5, 98.0), w1 = P(81.5, 120.5);
    capsule(w0[0], w0[1], w1[0], w1[1], 19.2, 1, false);

    // Tall raised Index & Middle fingers forming a crisp cheerful V!
    const idxBase = P(68.2, 76.0), idxTip = P(51.5, 29.0);
    const midBase = P(88.5, 74.5), midTip = P(101.8, 27.5);
    capsule(idxBase[0], idxBase[1], idxTip[0], idxTip[1], 10.3, 2, true);
    capsule(midBase[0], midBase[1], midTip[0], midTip[1], 10.3, 2, true);

    // Warm separation crease between base of V fingers
    for (let oy = -2; oy <= 3; oy++) {
      const vc = P(78.2, 72.0 + oy);
      pset(vc[0], vc[1], SKIN[1], 2);
      pset(vc[0] + 1, vc[1], SKIN[0], 2);
    }

    // Plump warm palm cushion
    const pc = P(81.5, 92.5);
    ellipse(pc[0], pc[1], 27.2, 24.0, (u, v) => {
      const l = clamp(0.56 - 0.34 * u - 0.42 * v, 0, 1);
      return SKIN[clamp(Math.floor(l * 8.4), 0, 8)];
    }, 3);

    // Curled Ring & Pinky fingers tucked across right palm
    const r0 = P(101.5, 83.2), r1 = P(94.5, 99.0);
    const k0 = P(111.5, 90.2), k1 = P(106.8, 104.5);
    capsule(r0[0], r0[1], r1[0], r1[1], 8.9, 4, false);
    capsule(k0[0], k0[1], k1[0], k1[1], 7.7, 4, false);

    // Thumb tucked diagonally across curled ring finger
    const th0 = P(57.8, 98.5), th1 = P(85.2, 88.8);
    capsule(th0[0], th0[1], th1[0], th1[1], 9.8, 5, false);

    // Cheerful popping pastel star bursts dancing around the V hand
    const bursts = [
      { x: 25, y: 42, off: 0, pal: STAR_Y },
      { x: 132, y: 40, off: 8, pal: STAR_P },
      { x: 76, y: 26, off: 16, pal: STAR_C },
      { x: 137, y: 80, off: 4, pal: STAR_Y },
      { x: 23, y: 80, off: 12, pal: STAR_C }
    ];
    for (const sp of bursts) {
      const age = (f - sp.off + 24) % 24;
      if (age < 10) {
        const lift = age * 1.1;
        const r = age < 3 ? 3 : age < 6 ? 5 : 2;
        drawStar(sp.x, sp.y - lift, r, sp.pal);
      }
    }

    // Selective outer tinted outline + crisp warm inner finger-overlap crease lines
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (grp[i]) {
          if (grp[i] === 4 && (grp[i - 1] === 3 || grp[i + sz] === 3)) {
            data[i] = SKIN[0];
          } else if (grp[i] === 5 && (grp[i + sz] === 3 || grp[i + sz] === 4 || grp[i + 1] === 4)) {
            data[i] = SKIN[1];
          }
          continue;
        }
        if (grp[i - 1] || grp[i + 1] || grp[i - sz] || grp[i + sz]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peace_sign_v_hand_hi;
},
function(){
const glass_eye_wash_cup_hi = (() => {
  // 澄んだ水色のガラス洗眼カップ　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = hex("#11172b");
  const OUT_L = hex("#283c6b");

  // 10-stop luminous cobalt apothecary glass ramp
  const COB = [
    hex("#071847"), hex("#0d2970"), hex("#144099"),
    hex("#1f5cc4"), hex("#347ee0"), hex("#57a4f5"),
    hex("#85c7ff"), hex("#b5e0ff"), hex("#e0f4ff"), hex("#ffffff")
  ];
  // 6-stop sparkling crystal-cyan rinse water ramp
  const WAT = [
    hex("#2fa1d9"), hex("#5ac4ed"), hex("#8ce0fa"),
    hex("#bcf0ff"), hex("#e0f9ff"), hex("#ffffff")
  ];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const cx = 81.5;
  const baseGlass = new Uint32Array(sz * sz);
  const occ = new Uint8Array(sz * sz);
  const mouthMask = new Uint8Array(sz * sz);
  const bowlWindowMask = new Uint8Array(sz * sz);
  const nxArr = new Float32Array(sz * sz);

  // Scalloped fluted pedestal base foot (y=120..145)
  for (let y = 120; y <= 145; y++) {
    const vt = (y - 120) / 25;
    const hw = vt < 0.72 ? 16.0 + vt * 39.2 : 44.2 - (vt - 0.72) * 11.8;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x + 0.5 - cx) / hw;
      const flute = Math.sin(nx * 14) * 0.10;
      let val = clamp(0.56 - nx * 0.36 + flute, 0, 1);
      if (vt > 0.78) val = clamp(0.18 - nx * 0.14, 0, 1);
      if (y === 127 && nx > -0.7 && nx < -0.1) val = 0.88;
      if (nx < -0.58 && nx > -0.78 && vt < 0.76) val = 0.86;
      const i = y * sz + x;
      baseGlass[i] = COB[clamp(Math.floor(val * 9.4), 0, 9)];
      occ[i] = 1;
    }
  }

  // Slender fluted waisted stem connecting cup to base (y=92..122)
  for (let y = 92; y <= 122; y++) {
    const vt = (y - 92) / 30;
    const hw = 10.6 + Math.pow(Math.abs(vt - 0.48) * 2, 1.6) * 6.2;
    const collar = y >= 105 && y <= 109;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x + 0.5 - cx) / hw;
      let val = clamp(0.52 - nx * 0.42 + Math.sin(nx * 10) * 0.06, 0, 1);
      if (collar) val += nx < 0.15 ? 0.18 : -0.18;
      if (nx > -0.68 && nx < -0.46) val = 0.96;
      const i = y * sz + x;
      baseGlass[i] = COB[clamp(Math.floor(val * 9.4), 0, 9)];
      occ[i] = 1;
    }
  }

  // Ergonomic flared eye-wash cup bowl with graceful curved saddle rim (y=21..96)
  for (let y = 21; y <= 96; y++) {
    const vt = (y - 21) / 75;
    const hw = vt < 0.35
      ? 53.8 - (0.35 - vt) * 9.0
      : 53.8 * Math.pow(Math.max(0.18, Math.cos(((vt - 0.35) / 0.65) * Math.PI * 0.44)), 1.35);

    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x + 0.5 - cx) / hw;
      const absN = Math.abs(nx);

      const rimTopY = 41.2 - Math.pow(absN, 1.85) * 18.4;
      const rimBotY = 46.0 + Math.sqrt(Math.max(0, 1 - absN * absN * 0.96)) * 15.2;
      if (y < rimTopY) continue;

      const i = y * sz + x;
      occ[i] = 1;
      nxArr[i] = nx;

      // Open top mouth revealing sloshing crystal rinse water
      if (y < rimBotY - 3.4 && absN < 0.89) {
        mouthMask[i] = 1;
        continue;
      }

      // Translucent cobalt front bowl wall
      if (y > 56 && y < 76 && absN < 0.66) {
        bowlWindowMask[i] = 1;
      }

      const flute = Math.sin(nx * 16) * 0.045;
      const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.015;
      let val = clamp(0.48 - nx * 0.34 + flute + dth, 0, 1);

      if (absN > 0.86) {
        val = nx < 0 ? 0.68 : 0.24;
      } else if (nx < -0.52 && nx > -0.74) {
        val = y > 52 && y < 84 ? 0.98 : 0.86;
      } else if (nx > 0.52 && nx < 0.68) {
        val = 0.66;
      }
      // Thick crisp frosted glass highlight rounding along saddle rim
      if (Math.abs(y - rimTopY) < 3.1 || Math.abs(y - rimBotY) < 2.3) {
        val = nx < 0.45 ? 0.88 : 0.68;
      }
      // Dark cobalt refractive meniscus along lower bowl curve
      if (y > 86 && absN > 0.25) val -= 0.16;

      baseGlass[i] = COB[clamp(Math.floor(val * 9.4), 0, 9)];
    }
  }

  // Pre-bake selective tinted outline around glass vessel
  for (let y = 1; y < sz - 1; y++) {
    const row = y * sz;
    for (let x = 1; x < sz - 1; x++) {
      const i = row + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - sz] || occ[i + sz]) {
        baseGlass[i] = y < 56 ? OUT_L : OUT_D;
      }
    }
  }

  function drawStar(cx0, cy0, r, colRim, colCore) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) <= 1 ? colCore : colRim;
      data[yi * sz + xi + d] = c;
      data[(yi + d) * sz + xi] = c;
    }
    data[yi * sz + xi] = colCore;
  }

  return function(frame = 0) {
    data.set(baseGlass);

    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const slosh = Math.sin(ph);
    const ripple = Math.cos(ph * 2);

    // Animate sloshing crystal rinse water in open mouth & visible through translucent cobalt glass
    for (let y = 26; y <= 76; y++) {
      const row = y * sz;
      for (let x = 30; x <= 134; x++) {
        const i = row + x;
        if (mouthMask[i]) {
          const nx = nxArr[i];
          const absN = Math.abs(nx);
          const waterLine = 41.2 + nx * slosh * 5.6 + Math.sin(nx * 5.0 + ph) * 1.3 + ripple * 0.7;
          if (y < waterLine) {
            const backVal = absN > 0.68 ? 0.34 : nx < -0.1 ? 0.56 : 0.24;
            data[i] = COB[clamp(Math.floor(backVal * 9.0), 1, 7)];
          } else {
            const depth = y - waterLine;
            if (depth < 2.8) data[i] = WAT[5];
            else if (depth < 6.4) data[i] = WAT[4];
            else if (depth < 11.0) data[i] = nx < 0.2 ? WAT[3] : WAT[2];
            else data[i] = nx < 0.15 ? WAT[1] : WAT[0];
          }
        } else if (bowlWindowMask[i]) {
          const nx = nxArr[i];
          const wWave = 54.0 + nx * slosh * 4.9 + Math.sin(nx * 4.5 + ph) * 1.1;
          const thr = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.025;
          if (y > wWave && y < wWave + 3.2) {
            data[i] = COB[8];
          } else if (y >= wWave + 3.2 && (nx < 0.2 || thr < 0)) {
            data[i] = nx < -0.15 ? COB[6] : COB[5];
          }
        }
      }
    }

    // Crisp twinkling sparkle glints across rim & water surface
    const s1 = Math.sin(ph);
    const s2 = Math.sin(ph + 2.3);
    if (s1 > 0.4) drawStar(38, 28, s1 > 0.8 ? 6 : 4, COB[7], COB[9]);
    if (s2 > 0.4) drawStar(110, 49, s2 > 0.8 ? 5 : 3, WAT[3], WAT[5]);
    if (Math.sin(ph + 4.4) > 0.65) drawStar(66, 70, 3, COB[6], COB[9]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_eye_wash_cup_hi;
},
function(){
const mini_air_purifier_cyl_hi = (() => {
  // きれいな風を送る小型空気清浄機　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_SOLID = hex("#1b2133");
  const OUT_AIR = hex("#2d79a8");

  // 9-stop satin pearl-white cylindrical appliance ramp
  const WHT = [
    hex("#6f7e99"), hex("#8c9bb5"), hex("#a8b6cc"),
    hex("#c2cee0"), hex("#d7e1f0"), hex("#e6eef7"),
    hex("#f2f6fc"), hex("#fafcff"), hex("#ffffff")
  ];
  const VENT = [hex("#1c2436"), hex("#2e3a52"), hex("#475673"), hex("#657696")];
  // 7-stop fresh pale-cyan clean air stream & LED ring ramp
  const AIR = [
    hex("#165ea3"), hex("#2682cc"), hex("#42a9eb"),
    hex("#6ecbff"), hex("#a3e4ff"), hex("#d4f5ff"), hex("#f5fdff")
  ];
  const RUBBER = [hex("#2d3445"), hex("#454f66")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const cx = 81.5;
  const topY = 66.0;
  const botY = 136.0;
  const rx = 39.0;
  const ry = 12.6;

  const base = new Uint32Array(sz * sz);
  const baseGrp = new Uint8Array(sz * sz); // 1=solid, 2=air
  const work = new Uint32Array(sz * sz);
  const grp = new Uint8Array(sz * sz);

  // Subtle dark rubber feet under cylindrical base
  for (const fx of [cx - 24, cx + 22]) {
    for (let y = 144; y <= 148; y++) {
      for (let x = Math.round(fx - 3); x <= Math.round(fx + 3); x++) {
        base[y * sz + x] = y === 148 ? RUBBER[0] : RUBBER[1];
        baseGrp[y * sz + x] = 1;
      }
    }
  }

  // Smooth satin-white cylindrical body with recessed seam & 360° circular dot intake grille
  for (let y = Math.floor(topY); y <= Math.ceil(botY + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx;
      if (Math.abs(nx) > 1.0) continue;
      const maxBot = botY + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
      if (y > maxBot) continue;

      const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.015;
      // Bright glossy cylindrical satin highlight band near nx = -0.34
      const spec = Math.exp(-Math.pow((nx + 0.34) * 3.1, 2)) * 0.42;
      let val = clamp(0.56 - nx * 0.38 + spec + dth, 0, 1);
      if (nx > 0.72) val -= 0.14;
      let col = WHT[clamp(Math.floor(val * 8.4), 0, 8)];

      const seamY = 96.0 + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry * 0.85;
      if (Math.abs(y - seamY) < 1.3) {
        col = WHT[0];
      } else if (Math.abs(y - (seamY + 1.8)) < 0.7 && nx < 0.45) {
        col = WHT[8];
      } else if (y > seamY + 4.0 && y < maxBot - 5.2) {
        // Precision circular-dot 360° intake perforation grille wrapped around cylinder!
        const theta = Math.asin(clamp(nx, -0.99, 0.99));
        const colPhase = (theta / (Math.PI * 0.5)) * 8.5;
        const rowY = (y - seamY) / 6.2;
        const rowIdx = Math.floor(rowY);
        const shift = (rowIdx & 1) * 0.5;
        const fu = colPhase + shift - Math.floor(colPhase + shift) - 0.5;
        const fv = rowY - rowIdx - 0.5;
        if (Math.hypot(fu * Math.cos(theta) * 1.15, fv) < 0.25 && Math.abs(nx) < 0.90) {
          col = Math.abs(nx) < 0.42 ? VENT[0] : Math.abs(nx) < 0.72 ? VENT[1] : VENT[2];
        }
      }

      const i = y * sz + x;
      base[i] = col;
      baseGrp[i] = 1;
    }
  }

  // Angled top circular surface & recessed concentric louver exhaust grille
  for (let y = Math.floor(topY - ry - 1); y <= Math.ceil(topY + ry + 1); y++) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const u = (x + 0.5 - cx) / rx;
      const v = (y + 0.5 - topY) / ry;
      const d = Math.hypot(u, v);
      if (d > 1) continue;
      const i = y * sz + x;
      baseGrp[i] = 1;
      if (d > 0.89) {
        base[i] = v < 0 ? WHT[8] : WHT[4];
      } else if (d <= 0.65) {
        const ring = Math.abs(d - 0.36) < 0.065 || Math.abs(d - 0.56) < 0.055 || Math.abs(u) < 0.05 || Math.abs(v) < 0.08;
        base[i] = ring ? VENT[3] : d < 0.25 ? VENT[0] : VENT[1];
      }
    }
  }

  function pset(x, y, c, g = 2) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    work[i] = c;
    grp[i] = g;
  }
  function disc(cx0, cy0, r, c, g = 2) {
    const x0 = Math.floor(cx0 - r), x1 = Math.ceil(cx0 + r);
    const y0 = Math.floor(cy0 - r), y1 = Math.ceil(cy0 + r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx0, dy = y - cy0;
        if (dx * dx + dy * dy <= r2) pset(x, y, c, g);
      }
    }
  }

  const streams = [
    { ox: -17.5, off: 0.0, amp: 6.4 },
    { ox: 0.0, off: 0.33, amp: -7.0 },
    { ox: 17.5, off: 0.66, amp: 5.8 }
  ];
  const motes = [
    { x: 52, off: 0.1 },
    { x: 82, off: 0.45 },
    { x: 112, off: 0.78 }
  ];

  return function(frame = 0) {
    work.set(base);
    grp.set(baseGrp);

    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // Breathing pale-cyan LED ring on top bevel
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry); y++) {
      const row = y * sz;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x + 0.5 - cx) / rx;
        const v = (y + 0.5 - topY) / ry;
        const d = Math.hypot(u, v);
        if (d > 0.65 && d <= 0.89) {
          work[row + x] = glow > 0.65 ? AIR[6] : glow > 0.3 ? AIR[4] : AIR[3];
        }
      }
    }
    // Breathing subtle power indicator button on upper front panel
    disc(cx, 87.5, 3.6, glow > 0.5 ? AIR[3] : AIR[1], 1);
    disc(cx, 87.5, 1.8, glow > 0.5 ? AIR[6] : AIR[4], 1);

    // Inward cool breeze intake ticks entering lower circular grille
    for (const side of [-1, 1]) {
      const p = (t * 2 + (side === 1 ? 0.5 : 0)) % 1;
      if (p > 0.1 && p < 0.9) {
        const bx = cx + side * (55 - p * 15);
        const by = 114 + Math.sin(ph + side) * 4.5;
        for (let k = 0; k < 5; k++) {
          pset(bx + side * k, by, k < 2 ? AIR[5] : AIR[3], 2);
          pset(bx + side * k, by + 1, AIR[2], 2);
        }
      }
    }

    // Three curling purified pale-cyan air streams flowing gracefully upward from vent
    for (let i = 0; i < streams.length; i++) {
      const st = streams[i];
      for (let s = 0; s < 28; s++) {
        const seg = s / 27;
        const p = (t + st.off + seg * 0.55) % 1;
        const ay = topY - 4.0 - seg * 44.5;
        const ax = cx + st.ox * (0.7 + seg * 0.65) + Math.sin(seg * Math.PI * 2.2 - ph + i * 1.6) * st.amp;
        if (ay < 16) continue;
        const w = Math.sin(seg * Math.PI) * 3.8 + 1.1;
        const c = p > 0.66 || seg < 0.22 ? AIR[6] : seg < 0.5 ? AIR[4] : seg < 0.78 ? AIR[3] : AIR[1];
        disc(ax, ay, w, c, 2);
      }
    }

    // Fresh clean-air sparkle motes drifting above air ribbons
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const p = (t + m.off) % 1;
      if (p < 0.12 || p > 0.88) continue;
      const mx = Math.round(m.x + Math.sin(p * Math.PI * 2 + i) * 5.2);
      const my = Math.round(52 - p * 34);
      if (my < 16) continue;
      pset(mx, my, p < 0.5 ? AIR[6] : AIR[3], 2);
      if (p > 0.28 && p < 0.64) {
        for (let d = 1; d <= 3; d++) {
          const col = d === 1 ? AIR[5] : AIR[3];
          pset(mx - d, my, col, 2);
          pset(mx + d, my, col, 2);
          pset(mx, my - d, col, 2);
          pset(mx, my + d, col, 2);
        }
      }
    }

    // Selective tinted outlines: slate-navy for appliance, sky-blue for fresh air
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (grp[i]) continue;
        const g1 = grp[i - 1], g2 = grp[i + 1], g3 = grp[i - sz], g4 = grp[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        data[i] = (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) ? OUT_SOLID : OUT_AIR;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_air_purifier_cyl_hi;
}
]);
