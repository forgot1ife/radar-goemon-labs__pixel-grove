window.pixelBatch("6841-16bit",[
function(){
const retro_milk_frother_cup_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function pgetG(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= sz || yi < 0 || yi >= sz) return 0;
    return gBuf[yi * sz + xi];
  }
  function rect(x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(i, j, col, grp);
  }
  function ellipse(cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(r2)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function disc(cx, cy, r, fn, grp = 1) { ellipse(cx, cy, r, r, fn, grp); }
  function capsule(x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (len * Math.max(0.1, r));
          const col = typeof fn === "function" ? fn(t, side, d / Math.max(0.1, r)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.1) pset(px, py, typeof col === "function" ? col(t) : col, grp);
      else disc(px, py, w * 0.5, typeof col === "function" ? col(t) : col, grp);
    }
  }
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.76) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          cBuf[i] = col;
        }
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#26172a");
  const GLASS_K = hex("#2a4259");
  const RED_K = hex("#40101d");
  const RED = [hex("#6e1424"), hex("#a81e30"), hex("#db3340"), hex("#f56464"), hex("#ffb0aa")];
  const CREAM = [hex("#bfb59f"), hex("#e6dec8"), hex("#f7f2e4"), hex("#ffffff")];
  const METAL = [hex("#525e6e"), hex("#7e8d9e"), hex("#b5c4d4"), hex("#ebf3fa")];
  const GLASS = [hex("#5a8aa8"), hex("#8ec2db"), hex("#c6e8f7"), hex("#f2fbff")];
  const MILK = [hex("#c9d4e0"), hex("#e3eaf2"), hex("#f5f8fc"), hex("#ffffff")];
  const FOAM = [hex("#bccad9"), hex("#dae5f0"), hex("#f2f7fc"), hex("#ffffff")];
  const DROP_K = hex("#7a99b8");

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const swirl = t / 12 * Math.PI * 2; // 3 rapid spins per loop

    const cx = 38;
    const cupTop = 34;
    const cupBot = 60;

    // Cup handle on the right (behind glass rim)
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.48; a += 0.08) {
      const hx = cx + 14.5 + Math.cos(a) * 6.5;
      const hy = 47 + Math.sin(a) * 7.8;
      disc(hx, hy, 2.2, (u, v) => Math.sin(a) < -0.15 ? GLASS[3] : GLASS[1], 2);
    }

    // Thick clear glass base pedestal
    ellipse(cx, 61.5, 13.5, 3.3, (u, v) => v > 0.35 ? GLASS[0] : u < -0.1 ? GLASS[3] : GLASS[1], 2);
    ellipse(cx, 60.2, 12.2, 2.6, (u, v) => u < -0.2 ? GLASS[3] : GLASS[2], 2);

    // Tapered glass cup walls with warm creamy milk visible inside
    for (let y = cupTop; y <= cupBot; y++) {
      const p = (y - cupTop) / (cupBot - cupTop);
      const hw = 16 - p * 3.8;
      const milkY = 41 + Math.sin(ph * 2) * 0.7;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const au = Math.abs(u);
        if (au > 0.85) {
          // Outer clear glass thickness
          pset(x, y, u < -0.85 ? GLASS[3] : GLASS[0], 2);
        } else if (y < milkY) {
          // Clear tinted upper wall above milk line
          if (u > -0.72 && u < -0.45) pset(x, y, GLASS[3], 2);
          else if (u > 0.48 && u < 0.72) pset(x, y, GLASS[2], 2);
          else pset(x, y, GLASS[1], 2);
        } else {
          // Creamy milk seen through clear glass with soft depth shading
          const sw = Math.sin((y - milkY) * 0.55 + swirl * 0.5 + u * 2.5);
          if (y > cupBot - 3) pset(x, y, GLASS[1], 2);
          else if (u < -0.58) pset(x, y, MILK[3], 3);
          else if (u > 0.55) pset(x, y, MILK[0], 3);
          else if (u < -0.18 || (sw > 0.45 && y < milkY + 6)) pset(x, y, MILK[2], 3);
          else pset(x, y, MILK[1], 3);
          // Crisp vertical glass specular reflection over milk
          if (u > -0.68 && u < -0.52 && y < cupBot - 4) pset(x, y, GLASS[3], 2);
          if (u > 0.58 && u < 0.68 && y > cupTop + 6 && y < cupBot - 6) pset(x, y, GLASS[2], 2);
        }
      }
    }

    // Subtle swirling whisk ring seen inside upper creamy milk
    const whiskY = 47.5 + Math.sin(ph * 2) * 0.5;
    const whiskX = cx - 2.0 + Math.cos(swirl) * 1.1;
    const spinRx = 5.4 + Math.cos(swirl) * 0.7;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + swirl;
      const wx = whiskX + Math.cos(a) * spinRx;
      const wy = whiskY + Math.sin(a) * 1.9;
      pset(wx, wy, Math.sin(a) > 0 ? METAL[0] : METAL[2], 4);
    }
    // Swirling milky vortex ribbon lines around whisk
    for (let k = 0; k < 3; k++) {
      const a0 = swirl + k * Math.PI * 2 / 3;
      const vx = whiskX + Math.cos(a0) * 8.2;
      const vy = whiskY + Math.sin(a0) * 2.1 + 1.2;
      pset(vx, vy, MILK[3], 3);
      pset(vx + (Math.cos(a0) > 0 ? -1 : 1), vy + 0.5, GLASS[2], 3);
    }

    // Frother stainless steel shaft descending down into foam & milk
    const sx0 = 26.5 + Math.cos(swirl) * 0.5;
    const sy0 = 25.5;
    const sx1 = whiskX;
    const sy1 = whiskY;
    line(sx0, sy0, sx1, sy1, (q) => q < 0.5 ? METAL[3] : METAL[1], 2.5, 4);
    line(sx0 - 0.7, sy0, sx1 - 0.7, sy1, METAL[3], 1, 4);

    // Clear rim ellipse behind foam
    ellipse(cx, cupTop, 16.4, 3.6, (u, v) => v < 0 ? GLASS[1] : GLASS[3], 2);

    // Towering fluffy milk foam billowing and pulsing above the rim
    const puff = Math.sin(ph) * 1.3;
    const puff2 = Math.cos(ph * 2) * 0.9;
    const lobes = [
      [cx - 10.5, 34.5 - puff2 * 0.5, 6.2, 5.2],
      [cx + 10.5, 34.8 + puff2 * 0.5, 6.0, 5.0],
      [cx - 5.2, 31.2 - puff * 0.7, 7.6, 6.4],
      [cx + 5.8, 31.5 + puff * 0.6, 7.4, 6.2],
      [cx + 0.5, 29.0 - puff, 8.2, 6.8],
      [cx - 12.8, 36.2, 3.8, 3.2],
      [cx + 12.8, 36.6, 3.8, 3.2],
      [cx, 35.5, 13.5, 4.2]
    ];
    for (const [lx, ly, rx, ry] of lobes) {
      ellipse(lx, ly, rx, ry, (u, v) => cel(u, v, FOAM), 5);
    }
    // Re-draw upper visible portion of shaft piercing into the foam mound
    line(sx0, sy0, 32.5 + Math.cos(swirl) * 0.4, 33.8, METAL[2], 2.6, 4);
    line(sx0 - 0.8, sy0, 31.7 + Math.cos(swirl) * 0.4, 33.5, METAL[3], 1, 4);
    // Tiny collar of foam around shaft entry
    ellipse(32.5, 33.6, 3.4, 1.5, FOAM[3], 5);

    // Soft foam dimples & top microbubble dots
    pset(cx - 4, 27.5 - puff, FOAM[1], 5);
    pset(cx + 6.5, 30.2 + puff * 0.5, FOAM[1], 5);
    pset(cx + 1.5, 24.5 - puff, FOAM[3], 5);
    pset(cx + 11.2, 33.2, FOAM[3], 5);

    // Small flying white foam puffs popping joyfully upward (clean separated dots)
    for (let k = 0; k < 2; k++) {
      const bp = (t / 36 + k * 0.5) % 1;
      if (bp < 0.72) {
        const bx = cx + 8.5 + k * 4.2 + Math.sin(bp * Math.PI * 2 + k) * 1.4;
        const by = 24 - bp * 9.5;
        if (bp < 0.42) disc(bx, by, 1.3, FOAM[3], 9);
        else pset(bx, by, FOAM[3], 9);
      }
    }

    // Retro red handheld electric milk frother body angled from upper-left
    const hdx = 25.5, hdy = 25.0; // shaft collar anchor
    const hux = 14.5, huy = 12.2; // rounded top cap anchor
    const vib = Math.sin(swirl * 2) * 0.25;
    // Cream lower ferrule collar joining shaft to red handle
    capsule(hdx + 0.5 + vib, hdy + 0.6, hdx - 2.3 + vib, hdy - 2.6, 3.6, (_t, s) => s < -0.25 ? CREAM[3] : s > 0.35 ? CREAM[0] : CREAM[1], 6);
    // Main cherry-red rounded enamel body
    capsule(hdx - 2.5 + vib, hdy - 2.8, hux + vib, huy, 5.6, (q, s) => {
      const sh = s + (q - 0.5) * 0.12;
      if (sh < -0.58) return RED[4];
      if (sh < -0.2) return RED[3];
      if (sh < 0.28) return RED[2];
      if (sh < 0.62) return RED[1];
      return RED[0];
    }, 7);
    // Glossy cream racing band across handle waist
    capsule(19.6 + vib, 18.2, 17.6 + vib, 15.8, 5.7, (_q, s) => s < -0.3 ? CREAM[3] : s > 0.35 ? CREAM[0] : CREAM[2], 6);
    // Small silver thumb power toggle button on upper side
    disc(21.2 + vib, 16.5, 1.8, (u, v) => cel(u, v, METAL), 4);
    // Crisp retro white specular slash on top curve of red handle
    line(13.2 + vib, 10.6, 16.0 + vib, 13.8, RED[4], 1.3, 7);
    pset(12.2 + vib, 9.7, hex("#ffffff"), 7);

    // Subtle glass front-rim shine dot on cup corner
    pset(cx - 14.5, 36.2, GLASS[3], 2);
    pset(cx - 13.5, 35.8, GLASS[3], 2);
    line(cx + 15.5, 36.8, cx + 13.5, 52, GLASS[2], 1, 2);

    // Selective dark creases separating major parts
    crease(RED_K, 7, 6);
    crease(GLASS_K, 5, 2);

    outline((_x, _y, _nc, ng) => {
      if (ng === 9) return DROP_K;
      if (ng === 7) return RED_K;
      if (ng === 2 || ng === 3) return GLASS_K;
      return K;
    });

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return retro_milk_frother_cup_16bit;
},
function(){
const brass_ruler_triangle_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function star(cx, cy, r, col, core, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(cx + d, cy, col, grp);
      pset(cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(cx - 1, cy - 1, col, grp);
      pset(cx + 1, cy - 1, col, grp);
      pset(cx - 1, cy + 1, col, grp);
      pset(cx + 1, cy + 1, col, grp);
    }
    if (core) pset(cx, cy, core, grp);
  }
  function edgeDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const apx = px - ax, apy = py - ay;
    const l2 = abx * abx + aby * aby;
    const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / l2));
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }
  function inTri(px, py, a, b, c) {
    const d1 = (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
    const d2 = (px - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (py - c[1]);
    const d3 = (px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1]);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }
  function outline(col) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        if (nc) {
          cBuf[i] = typeof col === "function" ? col(x, y, nc, sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz]) : col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#362010");
  const SPARK_K = hex("#a6711e");
  const BRASS = [
    hex("#6b4012"), // deep antique bronze
    hex("#9c6318"), // warm shadow brass
    hex("#c98d24"), // mid gold
    hex("#e8b642"), // bright honey brass
    hex("#fce078"), // luminous gold sheen
    hex("#fff8cc")  // crisp specular white-gold
  ];
  const ENGRAVE = hex("#47260b");
  const ENGRAVE_LITE = hex("#7a4a16");
  const BEVEL_DARK = hex("#59330c");

  // Outer triangle (classic slightly tilted drafting set square)
  const A = [11.5, 11.5]; // top peak
  const B = [11.5, 59.5]; // bottom-left right angle
  const C = [60.5, 59.5]; // bottom-right tip
  // Cutout inner triangle (hollow center)
  const ia = [21.5, 31.0];
  const ib = [21.5, 50.0];
  const ic = [41.5, 50.0];

  // Solid 3D brass thickness offset down-right
  const tx = 2.0, ty = 2.6;
  const A2 = [A[0] + tx, A[1] + ty];
  const B2 = [B[0] + tx, B[1] + ty];
  const C2 = [C[0] + tx, C[1] + ty];
  const ia2 = [ia[0] + tx * 0.7, ia[1] + ty * 0.7];
  const ib2 = [ib[0] + tx * 0.7, ib[1] + ty * 0.7];
  const ic2 = [ic[0] + tx * 0.7, ic[1] + ty * 0.7];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 36 + 36) % 36;
    const sheenPos = -10 + (t / 35) * 96; // diagonal gleam sweeping top-left to bottom-right

    // 1. Extruded brass side thickness (drawn first behind top plate)
    for (let y = 10; y <= 65; y++) {
      for (let x = 10; x <= 65; x++) {
        const px = x + 0.5, py = y + 0.5;
        if (inTri(px, py, A2, B2, C2) && !inTri(px, py, ia2, ib2, ic2)) {
          // Bottom bevel catches darker bronze, right bevel mid-dark brass
          const isBot = py > 59.5;
          pset(x, y, isBot ? BEVEL_DARK : BRASS[0], 1);
        }
      }
    }

    // Inner cutout wall bevel (visible along inner top-left slopes)
    for (let y = 29; y <= 54; y++) {
      for (let x = 19; x <= 46; x++) {
        const px = x + 0.5, py = y + 0.5;
        if (inTri(px, py, ia, ib, ic) && !inTri(px, py, ia2, ib2, ic2)) {
          const nearLeft = x < 24;
          pset(x, y, nearLeft ? BRASS[1] : BRASS[0], 1);
        }
      }
    }

    // 2. Main flat beveled brass front face
    for (let y = 10; y <= 62; y++) {
      for (let x = 10; x <= 63; x++) {
        const px = x + 0.5, py = y + 0.5;
        if (!inTri(px, py, A, B, C)) continue;
        if (inTri(px, py, ia, ib, ic)) continue;

        // Subtle brushed horizontal grain
        const brush = Math.sin(y * 1.3 + x * 0.12) * 0.08 + ((x * 7 + y * 13) % 5 === 0 ? 0.04 : 0);

        // Sweeping bright diagonal specular sheen band
        const dSheen = Math.abs((x + y * 0.92) - sheenPos);
        const dSheen2 = Math.abs((x + y * 0.92) - (sheenPos - 13));

        // Base warm metallic gradient from top-left bright gold to bottom-right antique brass
        let shade = 0.72 - (x - 10) / 95 - (y - 10) / 95 + brush;
        if (dSheen < 5.5) shade += 0.55;
        else if (dSheen < 9.5) shade += 0.28;
        if (dSheen2 < 2.2) shade += 0.32;

        // Outer & inner chamfer edge highlights
        const dOut = Math.min(
          edgeDist(px, py, A[0], A[1], B[0], B[1]),
          edgeDist(px, py, B[0], B[1], C[0], C[1]),
          edgeDist(px, py, C[0], C[1], A[0], A[1])
        );
        const dIn = Math.min(
          edgeDist(px, py, ia[0], ia[1], ib[0], ib[1]),
          edgeDist(px, py, ib[0], ib[1], ic[0], ic[1]),
          edgeDist(px, py, ic[0], ic[1], ia[0], ia[1])
        );

        let col;
        if (dOut < 1.35 && py < 58.2 && px < 57) col = dSheen < 9 ? BRASS[5] : BRASS[4];
        else if (dOut < 1.25) col = BRASS[1];
        else if (dIn < 1.35) col = (py > 48.5 || px > 25 && py < 45) ? BRASS[4] : BRASS[1];
        else if (shade > 0.95) col = BRASS[5];
        else if (shade > 0.68) col = BRASS[4];
        else if (shade > 0.45) col = BRASS[3];
        else if (shade > 0.24) col = BRASS[2];
        else col = BRASS[1];

        pset(x, y, col, 2);
      }
    }

    // 3. Engraved crisp millimeter ticks along bottom edge (C-B)
    for (let i = 0; i <= 20; i++) {
      const txPos = 15 + i * 2.0;
      if (txPos > 55) break;
      const major = i % 5 === 0;
      const mid = i % 5 === 2 || i % 5 === 3;
      const h = major ? 5 : mid ? 3 : 2;
      for (let k = 0; k < h; k++) {
        pset(txPos, 59 - k, k === 0 ? ENGRAVE : ENGRAVE_LITE, 2);
      }
    }

    // Engraved crisp vertical ticks along left edge (A-B)
    for (let i = 0; i <= 17; i++) {
      const tyPos = 18 + i * 2.2;
      if (tyPos > 55) break;
      const major = i % 5 === 0;
      const len = major ? 5 : 2;
      for (let k = 0; k < len; k++) {
        pset(12 + k, tyPos, k === 0 ? ENGRAVE : ENGRAVE_LITE, 2);
      }
    }

    // Subtle etched protractor ticks near bottom-right corner & decorative dot rivet
    for (let k = 0; k < 4; k++) {
      const rx = 50 + k * 2.1;
      const ry = 54.5 - Math.abs(k - 1.5) * 0.4;
      pset(rx, ry, ENGRAVE_LITE, 2);
    }
    // Small engraved corner emblem ring near top inner edge
    pset(16.5, 25, BRASS[5], 2);
    pset(17.5, 25, ENGRAVE, 2);
    pset(16.5, 26, ENGRAVE, 2);
    pset(15.5, 26, BRASS[4], 2);

    // 4. Tiny crisp brass glints flashing at peak & tip when sheen crosses!
    if (t >= 3 && t <= 11) {
      const r = t >= 6 && t <= 8 ? 3 : 2;
      star(12, 12, r, BRASS[4], BRASS[5], 9);
    }
    if (t >= 16 && t <= 24) {
      const r = t >= 19 && t <= 21 ? 3 : 2;
      star(36, 35, r, BRASS[4], BRASS[5], 9);
    }
    if (t >= 26 && t <= 33) {
      const r = t >= 29 && t <= 30 ? 3 : 2;
      star(59, 59, r, BRASS[4], BRASS[5], 9);
    }

    outline((_x, _y, _nc, ng) => ng === 9 ? SPARK_K : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_triangle_16bit;
},
function(){
const wooden_magazine_rack_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function disc(cx, cy, r, fn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, r);
        const v = (j + 0.5 - cy) / Math.max(0.1, r);
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (len * Math.max(0.1, r));
          const col = typeof fn === "function" ? fn(t, side, px, py) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + dx * t, y0 + dy * t, col, grp);
    }
  }
  function rotBox(cx, cy, hw, hh, ang, fn, grp = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.hypot(hw, hh) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) {
          const col = fn((lx + hw) / (hw * 2), (ly + hh) / (hh * 2), lx, ly);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(col) {
    const src = new Uint32Array(cBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#2e1b18");
  const WOOD = [hex("#5c331c"), hex("#87502d"), hex("#b57342"), hex("#dc9c66"), hex("#f0c492")];
  const CANVAS = [hex("#b3a184"), hex("#cfc0a4"), hex("#e8dec8"), hex("#f7f1e3")];
  const STITCH = hex("#8a775d");
  const BRASS = hex("#e8be54");
  const BOOK_Y = [hex("#a67118"), hex("#dea22a"), hex("#f5ce5b"), hex("#fff0b3")];
  const BOOK_T = [hex("#1e5b6e"), hex("#2e8599"), hex("#54b3c4"), hex("#b8ebf2")];
  const BOOK_R = [hex("#8f2432"), hex("#c73c48"), hex("#eb6767"), hex("#ffc2ba")];
  const PAGE = [hex("#d4cab4"), hex("#f5efe0")];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    const sway1 = Math.sin(ph) * 0.045;
    const sway2 = Math.sin(ph + 1.1) * 0.055;
    const sway3 = Math.sin(ph + 2.2) * 0.04;
    const breath = Math.sin(ph * 2) * 0.45;

    // 1. Back X-legs (behind canvas & books)
    capsule(11, 25, 41, 61, 2.4, (_t, s) => s < -0.35 ? WOOD[2] : s > 0.3 ? WOOD[0] : WOOD[1], 1);
    capsule(42, 25, 12, 61, 2.4, (_t, s) => s < -0.35 ? WOOD[2] : s > 0.3 ? WOOD[0] : WOOD[1], 1);
    // Back upper rail holding canvas rear edge
    capsule(11, 24, 52, 24, 2.2, (_t, s) => s < -0.25 ? WOOD[3] : WOOD[1], 1);
    // Lower stabilizer cross dowel
    capsule(18, 52, 57, 52, 2.0, (_t, s) => s < -0.3 ? WOOD[2] : WOOD[0], 1);

    // 2. Back canvas sling wall (seen behind books)
    for (let y = 25; y <= 46; y++) {
      const p = (y - 25) / 21;
      for (let x = 16; x <= 53; x++) {
        const fold = Math.sin((x - 16) * 0.42) * 0.15;
        pset(x, y, p < 0.25 ? CANVAS[0] : (fold > 0.05 ? CANVAS[1] : CANVAS[0]), 2);
      }
    }

    // 3. Colorful picture books tucked inside the sling (tall & clearly visible!)
    // Tall mustard-yellow storybook in back-right
    rotBox(44.5, 22.8 + breath * 0.4, 9.0, 14.5, -0.04 + sway1, (u, v) => {
      if (u > 0.88) return v % 0.14 < 0.06 ? PAGE[0] : PAGE[1];
      if (u < 0.1) return BOOK_Y[0];
      if (v > 0.14 && v < 0.24 && u > 0.2 && u < 0.78) return PAGE[1];
      if (Math.hypot(u - 0.5, v - 0.45) < 0.14) return BOOK_Y[3];
      return u < 0.45 ? BOOK_Y[2] : BOOK_Y[1];
    }, 3);

    // Teal-blue botanical picture book in middle-left
    rotBox(27.5, 24.5 - breath * 0.3, 9.4, 14.0, -0.10 + sway2, (u, v) => {
      if (u > 0.88) return v % 0.14 < 0.06 ? PAGE[0] : PAGE[1];
      if (u < 0.1) return BOOK_T[0];
      const dx = u - 0.48, dy = v - 0.32;
      if (Math.hypot(dx, dy) < 0.14) return PAGE[1];
      if (Math.hypot(dx + 0.06, dy - 0.04) < 0.12) return BOOK_T[2];
      if (v > 0.52 && v < 0.57 && u > 0.25 && u < 0.76) return BOOK_T[3];
      return u < 0.5 ? BOOK_T[2] : BOOK_T[1];
    }, 4);

    // Coral-red cozy storybook leaning in front
    rotBox(36.5, 29.0 + breath * 0.5, 9.8, 12.8, 0.06 + sway3, (u, v) => {
      if (u > 0.88) return v % 0.16 < 0.07 ? PAGE[0] : PAGE[1];
      if (u < 0.11) return BOOK_R[0];
      if (u > 0.20 && u < 0.78 && v > 0.16 && v < 0.34) return PAGE[1];
      if (u > 0.26 && u < 0.72 && v > 0.22 && v < 0.27) return BOOK_R[0];
      if (Math.hypot(u - 0.49, v - 0.48) < 0.10) return BOOK_Y[2];
      return u < 0.42 ? BOOK_R[2] : BOOK_R[1];
    }, 5);

    // 4. Front cream natural canvas pocket sling with curved droop & subtle folds
    for (let x = 19; x <= 57; x++) {
      const fx = (x - 19) / 38;
      const topY = 36 + Math.sin(fx * Math.PI) * 1.4;
      const botY = 52 + Math.sin(fx * Math.PI) * (5.2 + breath * 0.6);
      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        const fy = (y - topY) / Math.max(1, botY - topY);
        const weave = ((x + y) & 1) === 0 ? 0.04 : -0.04;
        const drape = Math.sin(fx * Math.PI * 3 + 0.5) * 0.18;
        const shade = (1 - fy) * 0.55 + 0.25 + drape + weave;
        let col;
        if (y === Math.round(topY) || y === Math.round(topY) + 1) col = CANVAS[3];
        else if (y === Math.round(topY) + 3 && x % 3 !== 0) col = STITCH;
        else if (y >= Math.round(botY) - 2) col = CANVAS[0];
        else if (shade > 0.72) col = CANVAS[3];
        else if (shade > 0.48) col = CANVAS[2];
        else if (shade > 0.24) col = CANVAS[1];
        else col = CANVAS[0];
        pset(x, y, col, 6);
      }
    }
    // Cute woven fabric tag on right edge of canvas pocket
    for (let y = 40; y <= 44; y++) {
      for (let x = 51; x <= 54; x++) pset(x, y, BOOK_T[1], 6);
    }
    pset(52, 42, CANVAS[3], 6);

    // 5. Front wooden X-frame legs in rich warm walnut/oak
    capsule(58, 62, 18, 35, 2.5, (_t, s, _px, py) => {
      const grain = Math.sin(py * 0.9) * 0.08;
      if (s < -0.45 + grain) return WOOD[4];
      if (s < -0.05 + grain) return WOOD[3];
      if (s < 0.45) return WOOD[2];
      return WOOD[1];
    }, 7);
    capsule(18, 62, 58, 35, 2.5, (_t, s, _px, py) => {
      const grain = Math.sin(py * 0.9) * 0.08;
      if (s < -0.45 + grain) return WOOD[4];
      if (s < -0.05 + grain) return WOOD[3];
      if (s < 0.45) return WOOD[2];
      return WOOD[1];
    }, 7);
    // Front wooden horizontal suspension rail across top of canvas pocket
    capsule(16, 35, 60, 35, 2.3, (_t, s) => {
      if (s < -0.4) return WOOD[4];
      if (s < 0.05) return WOOD[3];
      if (s < 0.45) return WOOD[2];
      return WOOD[0];
    }, 7);

    // Brass pivot rivet joining front X-legs neatly at center!
    disc(38.0, 48.5, 2.3, (u, v) => u < -0.1 && v < -0.1 ? BOOK_Y[3] : BRASS, 8);
    // Turned wooden knob finials at rail ends
    disc(15, 35, 2.8, (u, v) => u + v < -0.3 ? WOOD[4] : u + v > 0.5 ? WOOD[0] : WOOD[2], 7);
    disc(61, 35, 2.8, (u, v) => u + v < -0.3 ? WOOD[4] : u + v > 0.5 ? WOOD[0] : WOOD[2], 7);
    // Grounded flat leg feet caps
    line(16, 63, 20, 63, WOOD[0], 7);
    line(56, 63, 60, 63, WOOD[0], 7);

    // Crisp subtle inner creases separating books & canvas
    crease(K, 5, 4);
    crease(K, 4, 3);
    crease(WOOD[0], 6, 7);

    outline(K);

    // Tiny cozy sunlit dust mote floating peacefully near the books
    const mx = 53 + Math.sin(ph) * 2.5;
    const my = 16 + Math.cos(ph * 2) * 2.2;
    if (t % 20 < 14) pset(mx, my, BOOK_Y[3], 9);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_magazine_rack_16bit;
},
function(){
const glass_crookes_radiometer_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function ellipse(cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(r2)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + dx * t, y0 + dy * t, col, grp);
    }
  }
  function poly(pts, col, grp = 1) {
    let minY = sz, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) pset(x, y, col, grp);
      }
    }
  }
  function star(cx, cy, r, col, core, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(cx + d, cy, col, grp);
      pset(cx, cy + d, col, grp);
    }
    if (core) pset(cx, cy, core, grp);
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#1e2d3d");
  const SPARK_K = hex("#a6842c");
  const GLASS = [hex("#5589ab"), hex("#8ac0de"), hex("#bce4f7"), hex("#e6f7ff"), hex("#ffffff")];
  const METAL = [hex("#4d5666"), hex("#8795a8"), hex("#c8d5e3"), hex("#ffffff")];
  const BLACK_V = [hex("#181824"), hex("#282838"), hex("#3f3f52")];
  const WHITE_V = [hex("#b2c4d4"), hex("#e1ebf5"), hex("#ffffff")];
  const BASE = [hex("#2f4c66"), hex("#547d9e"), hex("#8ab8d6"), hex("#d4eefa")];
  const GOLD = hex("#ffeb99");

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 32 + 32) % 32;
    const spin = t / 32 * Math.PI * 2 + 0.52; // tilted start angle displays all 4 vanes clearly!
    const cx = 36, cy = 28.5, R = 19.5;

    // 1. Flared clear-blue molded glass pedestal foot
    ellipse(cx, 61.5, 14.2, 3.3, (u, v) => v > 0.35 ? BASE[0] : u < -0.1 ? BASE[3] : BASE[1], 1);
    for (let y = 47; y <= 60; y++) {
      const p = (y - 47) / 13;
      const hw = 6.2 + p * p * 7.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        let col = BASE[1];
        if (u < -0.6) col = BASE[3];
        else if (u < -0.25) col = BASE[2];
        else if (u > 0.55) col = BASE[0];
        if (y === 49 || y === 53) col = u < 0 ? BASE[3] : BASE[0];
        pset(x, y, col, 1);
      }
    }
    // Delicate glass neck ring collar
    ellipse(cx, 47, 7.6, 2.2, (u, v) => v < 0 ? GLASS[4] : BASE[0], 1);

    // 2. Round spherical glass bulb backdrop
    ellipse(cx, cy, R, R, (u, v, d) => {
      if (d > 0.9) return GLASS[0];
      if (d > 0.78) return (u < 0 && v < 0) ? GLASS[4] : GLASS[1];
      if (u < -0.3 && v < -0.2) return GLASS[3];
      if (u > 0.35 && v > 0.25) return GLASS[1];
      return GLASS[2];
    }, 2);

    // Inner tapered glass mounting tube rising from base into bulb center
    for (let y = 37; y <= 46; y++) {
      const p = (y - 37) / 9;
      const hw = 1.6 + p * 2.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        pset(x, y, x < cx ? GLASS[3] : GLASS[0], 2);
      }
    }

    // 3. Z-sorted 4 rotating diamond vanes (black face vs white face!)
    const items = [];
    for (let i = 0; i < 4; i++) {
      const ang = spin + i * Math.PI * 0.5;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      items.push({ ang, ca, sa, z: sa, i });
    }
    // Sort back-to-front by z (spindle sits at z = 0)
    const backVanes = items.filter(v => v.z < 0).sort((a, b) => a.z - b.z);
    const frontVanes = items.filter(v => v.z >= 0).sort((a, b) => a.z - b.z);

    function drawVane(v) {
      const armX = cx + v.ca * 12.2;
      const armY = 29.2 + v.sa * 3.0;
      // Thin metal cross-arm spoke from needle cap to vane
      line(cx, 28.0, armX, armY, v.z >= 0 ? METAL[2] : METAL[0], 3);
      const showWhite = v.ca >= 0;
      const wHalf = Math.max(1.2, Math.abs(v.sa) * 4.5);
      const tilt = v.ca * 1.4;
      const vy = armY;
      // Diamond/square plate rotated in perspective
      const pts = [
        [armX, vy - 5.4],
        [armX + wHalf, vy - tilt],
        [armX, vy + 5.4],
        [armX - wHalf, vy + tilt]
      ];
      const pal = showWhite ? WHITE_V : BLACK_V;
      const fillCol = Math.abs(v.sa) > 0.65 ? pal[2] : Math.abs(v.sa) > 0.3 ? pal[1] : pal[0];
      poly(pts, fillCol, 3);
      // Crisp metallic/edge border so vanes stay razor legible
      const rim = showWhite ? METAL[1] : BLACK_V[2];
      line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], rim, 3);
      line(pts[1][0], pts[1][1], pts[2][0], pts[2][1], rim, 3);
      line(pts[2][0], pts[2][1], pts[3][0], pts[3][1], showWhite ? WHITE_V[2] : rim, 3);
      line(pts[3][0], pts[3][1], pts[0][0], pts[0][1], showWhite ? WHITE_V[2] : rim, 3);
      // Tiny highlight pip when white vane faces sunlight!
      if (showWhite && Math.abs(v.sa) > 0.55) {
        pset(armX, vy - 1, hex("#ffffff"), 3);
      }
    }

    for (const v of backVanes) drawVane(v);

    // Central upright needle spindle & tiny dark cap bearing
    line(cx, 22.8, cx, 39, METAL[1], 3);
    line(cx - 1, 27, cx - 1, 36, METAL[3], 3);
    // Tiny rounded glass pivot cap crowning the needle
    ellipse(cx, 24.5, 1.9, 2.3, (u, v) => v < 0 ? METAL[3] : METAL[0], 3);

    for (const v of frontVanes) drawVane(v);

    // 4. Crisp sweeping glass bulb specular light arcs over front of bulb
    for (let a = Math.PI * 0.96; a <= Math.PI * 1.42; a += 0.06) {
      const gx = cx + Math.cos(a) * 14.5;
      const gy = cy + Math.sin(a) * 14.5;
      pset(gx, gy, GLASS[4], 2);
      pset(gx + 1, gy + 1, GLASS[4], 2);
      pset(gx + 2, gy + 1, GLASS[3], 2);
    }
    // Lower-right subtle sunlit refraction bounce crescent
    for (let a = Math.PI * 0.12; a <= Math.PI * 0.36; a += 0.08) {
      pset(cx + Math.cos(a) * 15.6, cy + Math.sin(a) * 15.6, GLASS[4], 2);
    }
    // Small curved top crown dot & bottom glint
    pset(cx - 11, cy - 12, GLASS[4], 2);
    pset(cx + 9, cy + 12, GOLD, 2);

    // 5. Cheerful sunlight sparkle twinkling outside upper-left dome!
    if (t % 16 < 10) {
      const sr = (t % 16 >= 3 && t % 16 <= 6) ? 3 : 2;
      star(14, 11, sr, GOLD, hex("#ffffff"), 9);
    } else {
      star(14, 11, 1, GOLD, hex("#ffffff"), 9);
    }
    if ((t + 8) % 16 < 8) {
      star(56, 17, 2, GLASS[4], GOLD, 9);
    }

    // Tiny glass tip knob at crown of bulb
    ellipse(cx, 8.8, 3.0, 2.2, (u, v) => v < 0 ? GLASS[4] : GLASS[1], 2);

    outline((_x, _y, _nc, ng) => ng === 9 ? SPARK_K : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_crookes_radiometer_16bit;
},
function(){
const compact_label_scanner_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function ellipse(cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(r2)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function rrect(x, y, w, h, r, fn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        if (Math.hypot(dx, dy) <= r) {
          const col = typeof fn === "function" ? fn((px - x) / w, (py - y) / h) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (len * Math.max(0.1, r));
          const col = typeof fn === "function" ? fn(t, side) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + dx * t, y0 + dy * t, col, grp);
    }
  }
  function star(cx, cy, r, col, core, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(cx + d, cy, col, grp);
      pset(cx, cy + d, col, grp);
    }
    if (core) pset(cx, cy, core, grp);
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#222536");
  const WHITE = [hex("#8d99ad"), hex("#c2cddb"), hex("#e4ebf2"), hex("#f7fafd"), hex("#ffffff")];
  const DARK = [hex("#1c222e"), hex("#2e3747"), hex("#475369"), hex("#6e7e99")];
  const METAL = [hex("#626d80"), hex("#98a6ba"), hex("#d4e0ed")];
  const RED = [hex("#9e112b"), hex("#e01f3d"), hex("#ff596c"), hex("#ffc2cc")];
  const GREEN = [hex("#0d7a47"), hex("#1ec76b"), hex("#6effa8"), hex("#e0ffed")];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 40 + 40) % 40;
    const isBeep = t >= 21 && t <= 30;
    const isScan = t >= 0 && t <= 20;
    const scanSweep = Math.sin(t / 20 * Math.PI * 2) * 3.8;

    // 1. Short tucked rear dark grey power cable curving neatly to lower-left
    for (let i = 0; i <= 14; i++) {
      const p = i / 14;
      const cx = 19 - p * 9.5;
      const cy = 53 + Math.sin(p * Math.PI * 1.1) * 4.2 + p * 3;
      ellipse(cx, cy, 1.8, 1.8, p < 0.5 ? DARK[1] : DARK[2], 1);
    }

    // 2. Wide sturdy rounded dark slate base plate
    ellipse(26.5, 56.8, 15.5, 5.2, (u, v) => v > 0.45 ? DARK[0] : DARK[1], 1);
    ellipse(26.5, 54.4, 15.2, 4.8, (u, v) => u < -0.25 && v < 0 ? DARK[3] : v < 0 ? DARK[2] : DARK[1], 1);
    // Silver mounting collar ring on base top
    ellipse(25.0, 52.5, 5.4, 2.2, (u, v) => v < 0 ? METAL[2] : METAL[0], 2);

    // 3. Angled sleek brushed metal hinge neck rising from base
    capsule(24.5, 51.5, 22.0, 35.5, 4.0, (_t, s) => s < -0.25 ? METAL[2] : s > 0.35 ? METAL[0] : METAL[1], 2);
    ellipse(22.2, 37.2, 3.6, 2.6, (u, v) => u < -0.1 ? DARK[3] : DARK[1], 2);

    // 4. Compact tilted ivory-white desktop barcode scanner body
    // Back rounded shell housing curving forward toward right-down
    rrect(13, 16, 24, 26, 7, (u, v) => {
      if (v < 0.18 && u < 0.72) return WHITE[4];
      if (u < 0.25) return WHITE[3];
      if (v > 0.75 || u > 0.8) return WHITE[0];
      if (u < 0.58 && v < 0.6) return WHITE[2];
      return WHITE[1];
    }, 3);
    // Top angled visor brow overhang
    rrect(18, 14.5, 22, 10, 4, (u, v) => v < 0.38 ? WHITE[4] : WHITE[2], 3);

    // Crisp recessed dark-slate angled front face bezel facing viewer-right
    for (let y = 19; y <= 40; y++) {
      const p = (y - 19) / 21;
      const xL = 29 - p * 3.5;
      const xR = 40.5 - p * 2.5;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const u = (x - xL) / (xR - xL);
        let col = DARK[0];
        if (y === 19 || y === 40 || u < 0.14) col = DARK[2];
        else if (u > 0.85) col = DARK[1];
        pset(x, y, col, 4);
      }
    }

    // Inner recessed scan optics lens strip inside front face
    for (let y = 26; y <= 37; y++) {
      const p = (y - 26) / 11;
      const xL = 30.8 - p * 1.4;
      const xR = 38.2 - p * 1.0;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let col = isScan ? RED[0] : DARK[0];
        if (isBeep) col = GREEN[0];
        else if (isScan && Math.abs(y - (31.5 + scanSweep * 0.4)) < 1.3) col = RED[3];
        pset(x, y, col, 4);
      }
    }
    // Crisp glowing diode bar inside scanner optics
    const barY = isScan ? 31.5 + scanSweep * 0.35 : 31.5;
    line(30.2, barY, 37.5, barY, isBeep ? GREEN[3] : isScan ? RED[3] : RED[1], 4);
    pset(33.5, barY - 1, isBeep ? GREEN[2] : RED[2], 4);

    // 5. Status LED bar perched on top brow — turns bright emerald GREEN on beep!
    const ledCol = isBeep ? GREEN[2] : isScan ? RED[1] : RED[0];
    const ledHi = isBeep ? GREEN[3] : RED[3];
    for (let x = 25; x <= 35; x++) {
      pset(x, 16.5, x >= 27 && x <= 33 ? ledHi : ledCol, 5);
      pset(x, 17.5, ledCol, 5);
    }

    // 6. Crisp straight red laser beam projecting out to the right OR emerald green beep chime!
    if (isScan) {
      const ext = Math.min(1, t / 4) * (t > 17 ? (21 - t) / 4 : 1);
      const len = 12 + ext * 14;
      const byMid = 32.0 + scanSweep * 0.45;
      // Clean thin straight red laser scan line (no dark outline so it reads unmistakably as light!)
      for (let dx = 1; dx <= len; dx++) {
        const px = 38 + dx;
        const p = dx / len;
        const ly = byMid + p * 2.4;
        pset(px, ly, p < 0.72 ? RED[3] : RED[2], 10);
      }
      // Subtle translucent-look red scan fan brackets at the beam end
      const tx = 38 + len;
      const ty = byMid + 2.4;
      for (let dy = -6; dy <= 6; dy++) {
        if (Math.abs(dy) <= 4 || (Math.abs(dy) === 6)) {
          pset(tx, ty + dy, Math.abs(dy) <= 1 ? RED[3] : RED[1], 10);
        }
      }
      // Crisp tiny diamond red glint at laser endpoint
      if (t % 6 < 4) star(tx, ty, 2, RED[2], RED[3], 10);
    } else if (isBeep) {
      // Bright emerald green beep flash radiating cleanly around LED brow & aperture!
      const bp = (t - 21) / 9;
      star(30, 12.0, bp < 0.45 ? 3 : 2, GREEN[2], GREEN[3], 11);
      if (bp < 0.85) {
        for (let a = -0.9; a <= 0.4; a += 0.16) {
          const r1 = 10 + bp * 12;
          pset(34 + Math.cos(a) * r1, 21 + Math.sin(a) * r1, GREEN[2], 11);
          if (bp > 0.25) {
            const r2 = 6 + bp * 9;
            pset(34 + Math.cos(a) * r2, 21 + Math.sin(a) * r2, GREEN[3], 11);
          }
        }
      }
      const gxEnd = 42 + (1 - bp) * 16;
      for (let px = 39; px <= gxEnd; px++) {
        if ((px & 1) === 0 || px < 44) pset(px, 32.5, GREEN[2], 11);
      }
      star(gxEnd, 32.5, 2, GREEN[1], GREEN[3], 11);
    } else {
      const p = (t - 31) / 8;
      for (let dx = 1; dx <= 8 + p * 8; dx += 2) {
        pset(38 + dx, 32.5, RED[1], 10);
      }
    }

    // Crisp side vent lines on white scanner housing
    line(16, 29, 21, 29, WHITE[0], 3);
    line(16, 32, 21, 32, WHITE[0], 3);
    line(16, 35, 21, 35, WHITE[0], 3);

    crease(K, 4, 3);
    crease(DARK[0], 2, 1);

    outline((_x, _y, _nc, ng) => {
      if (ng === 10) return RED[1];
      if (ng === 11) return GREEN[1];
      return K;
    });

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return compact_label_scanner_16bit;
},
function(){
const vintage_park_lamp_green_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function disc(cx, cy, r, fn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, r);
        const v = (j + 0.5 - cy) / Math.max(0.1, r);
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (len * Math.max(0.1, r));
          const col = typeof fn === "function" ? fn(t, side) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + dx * t, y0 + dy * t, col, grp);
    }
  }
  function poly(pts, fn, grp = 1) {
    let minY = sz, maxY = 0, minX = sz, maxX = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          const col = typeof fn === "function" ? fn((x - minX) / w, (y - minY) / h) : fn;
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#14211c");
  const HALO_K = hex("#a66d26");
  const IRON = [hex("#163028"), hex("#224a3c"), hex("#346954"), hex("#549477"), hex("#8ac4a3")];
  const BRASS = [hex("#94621d"), hex("#db9e34"), hex("#ffe082")];
  const AMBER = [hex("#b34d14"), hex("#e6821c"), hex("#ffb938"), hex("#ffe47a"), hex("#fffbd4")];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const flicker = Math.sin(ph * 3) * 0.5 + Math.cos(ph * 5) * 0.5;
    const sway = Math.sin(ph) * 0.85;

    const px = 22.5; // cast-iron post X

    // 1. Ornate fluted Victorian cast-iron pedestal base (left-centered for graceful crook balance!)
    for (let y = 51; y <= 63; y++) {
      const p = (y - 51) / 12;
      let hw = 3.2 + p * p * 5.2;
      if (y === 51 || y === 55 || y === 61 || y === 62) hw += 1.2;
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const u = (x - px) / hw;
        let col = IRON[1];
        if (u < -0.55) col = IRON[3];
        else if (u < -0.15) col = IRON[2];
        else if (u > 0.55) col = IRON[0];
        if (y === 51 || y === 55) col = u < 0 ? IRON[4] : IRON[0];
        pset(x, y, col, 1);
      }
    }
    // Decorative brass collar band on pedestal & mid post
    line(px - 4.2, 51, px + 4.2, 51, BRASS[1], 1);
    line(px - 3.2, 51, px - 1.0, 51, BRASS[2], 1);

    // 2. Slender deep forest-green wrought-iron vertical post
    for (let y = 24; y <= 50; y++) {
      const hw = y > 43 ? 2.1 : 1.7;
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const u = (x - px) / hw;
        pset(x, y, u < -0.35 ? IRON[3] : u < 0.2 ? IRON[2] : IRON[0], 1);
      }
    }
    // Ornate turned ring collars along the shaft
    for (const ry of [43, 30]) {
      line(px - 2.6, ry, px + 2.6, ry, IRON[3], 1);
      line(px - 2.6, ry + 1, px + 2.6, ry + 1, IRON[0], 1);
    }

    // 3. Graceful shepherd's crook arched S-curve arm sweeping right toward lantern
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      // Smooth Bezier arch rising high over top then dipping cleanly to lantern tip
      const p0x = px, p0y = 24.5;
      const c1x = px, c1y = 6.5;
      const c2x = 46.5, c2y = 5.5;
      const p3x = 46.0, p3y = 18.5;
      const m = 1 - u;
      const ax = m * m * m * p0x + 3 * m * m * u * c1x + 3 * m * u * u * c2x + u * u * u * p3x;
      const ay = m * m * m * p0y + 3 * m * m * u * c1y + 3 * m * u * u * c2y + u * u * u * p3y;
      disc(ax, ay, u < 0.85 ? 1.7 : 1.3, (uu, vv) => vv < -0.25 ? IRON[4] : vv > 0.35 ? IRON[0] : IRON[2], 1);
    }
    // Cute decorative wrought-iron scroll filigree bracket nestled under the crook arch
    for (let s = 0; s <= 20; s++) {
      const u = s / 20;
      const bx = px + 1.5 + Math.sin(u * Math.PI * 0.95) * 14.5;
      const by = 29.0 - u * 16.5 + Math.sin(u * Math.PI * 2) * 2.2;
      pset(bx, by, u < 0.4 ? IRON[3] : IRON[1], 1);
      pset(bx, by + 1, IRON[0], 1);
    }
    // Little finial ball crowning the top arch curve
    disc(33.5, 9.6, 1.9, (u, v) => u + v < -0.3 ? BRASS[2] : BRASS[0], 1);

    // 4. Short chain link + swinging hexagonal glass lantern!
    const lx = 46.0 + sway;
    const lyTop = 19.0;
    line(46.0, 18.2, lx, lyTop + 2.5, BRASS[1], 1);
    pset(lx, lyTop + 1.0, BRASS[2], 1);

    // Pulsing crisp pixel-art warm golden halo ring flecks around lantern!
    const haloR = 13.0 + flicker * 1.4;
    const lcx = lx, lcy = lyTop + 13.0;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2 + ph * 0.35;
      const rx = lcx + Math.cos(a) * haloR;
      const ry = lcy + Math.sin(a) * (haloR * 0.92);
      if (((k + Math.floor(t / 4)) & 1) === 0) {
        pset(rx, ry, k % 4 === 0 ? AMBER[4] : AMBER[3], 9);
      }
      // Second soft inner tick ray on cardinal diagonals
      if (k % 2 === 0 && flicker > -0.25) {
        const r2 = haloR - 3.2;
        pset(lcx + Math.cos(a) * r2, lcy + Math.sin(a) * (r2 * 0.92), AMBER[3], 9);
      }
    }

    // Lantern stepped pointed green hexagonal roof hood
    poly([
      [lx, lyTop + 2.0],
      [lx + 9.5, lyTop + 9.0],
      [lx - 9.5, lyTop + 9.0]
    ], (u, v) => u < 0.35 ? IRON[3] : u < 0.65 ? IRON[2] : IRON[0], 2);
    // Crisp brim overhang lip
    line(lx - 10.5, lyTop + 9.2, lx + 10.5, lyTop + 9.2, IRON[4], 2);
    line(lx - 10.5, lyTop + 10.2, lx + 10.5, lyTop + 10.2, IRON[0], 2);
    // Roof tip finial cap
    disc(lx, lyTop + 2.2, 1.5, BRASS[2], 2);

    // Hexagonal glowing glass lantern body (wider at top, tapered at bottom)
    poly([
      [lx - 8.2, lyTop + 10.6],
      [lx + 8.2, lyTop + 10.6],
      [lx + 5.6, lyTop + 23.0],
      [lx - 5.6, lyTop + 23.0]
    ], (u, v) => {
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.45) * 2;
      const d = Math.hypot(dx * 0.9, dy * 1.1) - flicker * 0.14;
      if (d < 0.28) return AMBER[4];
      if (d < 0.55) return AMBER[3];
      if (d < 0.85) return AMBER[2];
      return AMBER[1];
    }, 3);

    // Bright flickering amber mantle flame core inside
    const fy = lyTop + 16.0 - Math.max(0, flicker) * 0.8;
    disc(lx, fy, 2.3 + flicker * 0.35, (u, v) => v < 0.2 ? AMBER[4] : AMBER[3], 3);
    pset(lx, fy - 2.6, AMBER[4], 3);

    // Thin cast-iron hexagonal corner mullions framing the 3 visible faces!
    line(lx - 8.2, lyTop + 10.6, lx - 5.6, lyTop + 23.0, IRON[0], 2);
    line(lx + 8.2, lyTop + 10.6, lx + 5.6, lyTop + 23.0, IRON[0], 2);
    line(lx - 3.0, lyTop + 10.6, lx - 2.0, lyTop + 23.0, IRON[1], 2);
    line(lx + 3.0, lyTop + 10.6, lx + 2.0, lyTop + 23.0, IRON[1], 2);
    // Tiny specular vertical highlight on front left amber pane
    line(lx - 5.8, lyTop + 12.2, lx - 4.7, lyTop + 18.0, AMBER[4], 3);

    // Lantern tapered lower iron saucer & dangling drop finial
    line(lx - 6.6, lyTop + 23.2, lx + 6.6, lyTop + 23.2, IRON[2], 2);
    poly([
      [lx - 5.6, lyTop + 24.0],
      [lx + 5.6, lyTop + 24.0],
      [lx, lyTop + 28.0]
    ], (u) => u < 0.45 ? IRON[3] : IRON[0], 2);
    disc(lx, lyTop + 28.6, 1.3, BRASS[1], 2);

    // Subtle warm golden light reflection caught on the right edge of the dark green post!
    for (let y = 26; y <= 44; y++) {
      const dist = Math.abs(y - (lyTop + 16));
      if (dist < 10) pset(px + 2.0, y, dist < 5 ? AMBER[2] : IRON[4], 1);
    }

    outline((_x, _y, _nc, ng) => {
      if (ng === 9) return HALO_K;
      return K;
    });

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_park_lamp_green_16bit;
},
function(){
const cherry_blossom_canal_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function inCard(x, y) {
    const dx = Math.max(0, Math.abs(x - 35.5) - 21.5);
    const dy = Math.max(0, Math.abs(y - 35.5) - 21.5);
    return dx * dx + dy * dy <= 49;
  }
  function cardDot(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (inCard(xi, yi)) pset(xi, yi, col, grp);
  }
  function cardDisc(cx, cy, r, fn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        if (!inCard(i, j)) continue;
        const u = (i + 0.5 - cx) / Math.max(0.1, r);
        const v = (j + 0.5 - cy) / Math.max(0.1, r);
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function outline(col) {
    const src = new Uint32Array(cBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#301c2b");
  const SKY = [hex("#7dbce8"), hex("#a8d6f5"), hex("#d8ecf7"), hex("#fce8ef")];
  const HILL = [hex("#9ea8c9"), hex("#cfa6be")];
  const WATER = [hex("#99b6db"), hex("#d9a9c5"), hex("#edb8d1"), hex("#f7d6e4"), hex("#fff7fa")];
  const STONE = [hex("#524d5c"), hex("#787282"), hex("#9e97a8"), hex("#c7c1cf")];
  const MOSS = [hex("#4d7540"), hex("#78ab54"), hex("#a8d474")];
  const BARK = [hex("#382328"), hex("#543639"), hex("#78504e")];
  const SAK = [hex("#b34d7a"), hex("#d9739d"), hex("#f2a5c3"), hex("#ffd1e2"), hex("#fff2f7")];
  const RIM = [hex("#4d3342"), hex("#7a4d63")];

  // Precomputed blossom canopy puffs arching from left and right banks
  const leftPuffs = [
    [13, 18, 9.2], [22, 14, 8.8], [30, 12, 6.2], [11, 27, 8.0],
    [18, 25, 7.6], [26, 20, 6.8], [13, 34, 5.4], [22, 30, 4.8]
  ];
  const rightPuffs = [
    [59, 17, 9.5], [50, 13, 8.6], [42, 11, 6.0], [60, 26, 8.4],
    [53, 24, 7.5], [45, 20, 6.5], [58, 33, 5.2], [49, 29, 4.6]
  ];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;

    // 1. Soft sunlit spring sky horizon inside rounded vignette card
    for (let y = 7; y <= 35; y++) {
      for (let x = 7; x <= 64; x++) {
        if (!inCard(x, y)) continue;
        let col = SKY[0];
        if (y > 26) col = SKY[3];
        else if (y > 19) col = SKY[2];
        else if (y > 12) col = SKY[1];
        // Tiny gentle spring clouds near center horizon
        if ((Math.hypot((x - 34) / 7, (y - 23) / 2.6) < 1) || (Math.hypot((x - 39) / 5, (y - 24) / 2.2) < 1)) col = hex("#fff9fb");
        cardDot(x, y, col, 1);
      }
    }
    // Distant misty sakura horizon ridge
    for (let x = 20; x <= 52; x++) {
      const h = 30.5 - Math.sin((x - 20) * 0.22) * 2.4 - Math.cos(x * 0.4) * 1.0;
      for (let y = Math.round(h); y <= 34; y++) {
        cardDot(x, y, y < h + 2 ? HILL[1] : HILL[0], 1);
      }
    }

    // 2. Reflective pink-blush spring canal water in perspective
    for (let y = 32; y <= 64; y++) {
      const p = (y - 32) / 32;
      const xL = 32 - p * 22;
      const xR = 40 + p * 22;
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        if (!inCard(x, y)) continue;
        const u = (x - 36) / Math.max(1, (xR - xL) * 0.5);
        // Gentle shimmer ripples & rosy reflected sakura glow near both banks
        const rip = Math.sin(y * 0.9 - ph * 2 + Math.sin(x * 0.35) * 1.5);
        const glint = Math.sin(x * 0.6 + y * 0.7 - ph * 3) > 0.84;
        let col = WATER[2];
        if (glint) col = WATER[4];
        else if (Math.abs(u) > 0.7) col = rip > 0 ? WATER[2] : WATER[1];
        else if (Math.abs(u) < 0.28) col = rip > 0.3 ? WATER[3] : WATER[0];
        else col = rip > 0.1 ? WATER[3] : WATER[2];
        cardDot(x, y, col, 1);
      }
    }

    // 3. Flowing pink hanaikada (cherry petal flower rafts) gliding downstream!
    for (let i = 0; i < 16; i++) {
      const q = (t / 48 + i * 0.0625) % 1;
      const ry = 33 + q * 31;
      const spread = 4 + q * 16;
      const side = ((i * 7) % 11) / 5 - 1;
      const rx = 36 + side * spread * 0.72 + Math.sin(q * Math.PI * 2 + i) * 2.2;
      const rxSize = 1.4 + q * 2.8;
      if (inCard(rx, ry)) {
        // Swirling dense pink raft cluster
        cardDot(rx, ry, SAK[3], 1);
        cardDot(rx + 1, ry, SAK[4], 1);
        if (q > 0.25) {
          cardDot(rx - 1, ry, SAK[2], 1);
          cardDot(rx, ry + 1, SAK[3], 1);
        }
        if (q > 0.55 && (i & 1) === 0) {
          cardDot(rx + 2, ry + 0.5, SAK[4], 1);
          cardDot(rx - rxSize * 0.4, ry - 0.5, SAK[2], 1);
        }
      }
    }
    // Crisp white-gold sunlit water sparkles
    for (let k = 0; k < 5; k++) {
      const sp = (t + k * 9) % 48;
      if (sp < 12) {
        const sx = 28 + k * 4.2 + Math.sin(k * 3) * 3;
        const sy = 40 + (k % 3) * 7.5;
        cardDot(sx, sy, WATER[4], 1);
        if (sp >= 4 && sp <= 7) {
          cardDot(sx - 1, sy, WATER[3], 1);
          cardDot(sx + 1, sy, WATER[3], 1);
        }
      }
    }

    // 4. Perspective stone canal embankments left & right with moss tufts!
    for (let y = 32; y <= 64; y++) {
      const p = (y - 32) / 32;
      const edgeL = Math.round(32 - p * 22);
      const edgeR = Math.round(40 + p * 22);
      for (let x = 7; x <= edgeL; x++) {
        if (!inCard(x, y)) continue;
        const isTop = y <= 34 || x <= edgeL - 2 && y <= 36;
        const course = Math.floor((y - 32) / 5);
        const mortar = ((y - 32) % 5 === 0) || (((x + course * 4) % 7 === 0) && y > 34);
        let col = isTop ? (x % 3 === 0 ? MOSS[2] : MOSS[1]) : mortar ? STONE[0] : (x === edgeL ? STONE[3] : (course & 1) ? STONE[2] : STONE[1]);
        cardDot(x, y, col, 1);
      }
      for (let x = edgeR; x <= 64; x++) {
        if (!inCard(x, y)) continue;
        const isTop = y <= 34 || x >= edgeR + 2 && y <= 36;
        const course = Math.floor((y - 32) / 5);
        const mortar = ((y - 32) % 5 === 0) || (((x + course * 4) % 7 === 0) && y > 34);
        let col = isTop ? (x % 3 === 0 ? MOSS[2] : MOSS[1]) : mortar ? STONE[0] : (x === edgeR ? STONE[3] : (course & 1) ? STONE[1] : STONE[2]);
        cardDot(x, y, col, 1);
      }
    }
    // Scattered pink fallen petals resting on stone embankment edges
    for (let i = 0; i < 6; i++) {
      cardDot(10 + i * 2.1, 36 + (i % 3) * 6, SAK[4], 1);
      cardDot(62 - i * 2.0, 38 + (i % 3) * 5, SAK[3], 1);
    }

    // 5. Gnarled dark cherry tree trunks & arching limbs on left & right banks
    for (let s = 0; s <= 24; s++) {
      const p = s / 24;
      const lx = 9 + p * 6 + Math.sin(p * 4) * 1.2;
      const ly = 45 - p * 26;
      cardDisc(lx, ly, 2.6 - p * 1.2, (u) => u < -0.2 ? BARK[2] : BARK[0], 1);
      const rx = 63 - p * 6 - Math.sin(p * 4) * 1.2;
      cardDisc(rx, ly, 2.6 - p * 1.2, (u) => u > 0.2 ? BARK[0] : BARK[2], 1);
    }

    // 6. Lush layered full-bloom cherry blossom canopies framing BOTH banks!
    const drawCanopy = (list, dir) => {
      // Deep shade base puffs first
      for (const [px, py, r] of list) {
        cardDisc(px + sway * 0.4 * dir, py + 1.5, r, (u, v) => v > 0.3 ? SAK[0] : SAK[1], 1);
      }
      // Mid bright sakura blossom clusters
      for (const [px, py, r] of list) {
        cardDisc(px + sway * 0.6 * dir, py, r * 0.88, (u, v) => {
          const d = ((Math.round(u * 6) * 7 + Math.round(v * 6) * 13) & 3);
          if (v < -0.25 && u * dir < 0.25) return d === 0 ? SAK[4] : SAK[3];
          if (v > 0.45) return SAK[1];
          return d === 0 ? SAK[3] : SAK[2];
        }, 1);
      }
    };
    drawCanopy(leftPuffs, 1);
    drawCanopy(rightPuffs, -1);

    // Delicate weeping sakura trailing tendrils swaying gently over the water!
    for (let i = 0; i < 6; i++) {
      const bx = 13 + i * 3.1;
      const len = 10 + (i % 3) * 4;
      for (let s = 0; s <= len; s++) {
        const sw = Math.sin(ph - bx * 0.22) * (s / len) * 2.0;
        const c = s % 3 === 0 ? SAK[4] : s % 2 === 0 ? SAK[3] : SAK[2];
        cardDot(bx + sw, 26 + s, c, 1);
      }
      const rx = 59 - i * 3.1;
      const rlen = 9 + ((i + 1) % 3) * 4;
      for (let s = 0; s <= rlen; s++) {
        const sw = Math.sin(ph - rx * 0.22) * (s / rlen) * 2.0;
        const c = s % 3 === 0 ? SAK[4] : s % 2 === 0 ? SAK[3] : SAK[2];
        cardDot(rx + sw, 25 + s, c, 1);
      }
    }

    // 7. Diagonal falling cherry blossom petals drifting across open center sky!
    for (let i = 0; i < 9; i++) {
      const q = (t / 48 + i / 9) % 1;
      const fx = 24 + ((i * 11) % 24) + Math.sin(q * Math.PI * 2 + i) * 3.5 + q * 4;
      const fy = 10 + q * 42;
      if (fy > 12 && fy < 54) {
        cardDot(fx, fy, i % 2 === 0 ? SAK[4] : SAK[3], 1);
        if ((i % 3) === 0) cardDot(fx + 1, fy, SAK[2], 1);
      }
    }

    // 8. Crisp rounded-square vignette card rim border
    for (let y = 7; y <= 64; y++) {
      for (let x = 7; x <= 64; x++) {
        if (inCard(x, y) && (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1))) {
          pset(x, y, y < 34 ? RIM[1] : RIM[0], 2);
        }
      }
    }

    outline(K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cherry_blossom_canal_16bit;
},
function(){
const hex_basalt_spring_pad_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function ellipse(cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(r2)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function disc(cx, cy, r, fn, grp = 1) { ellipse(cx, cy, r, r, fn, grp); }
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.42 * u - 0.58 * v + 0.7 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.45) return ramp[2];
    if (l > 0.1) return ramp[1];
    return ramp[0];
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#1d262b");
  const STEAM_K = hex("#9ab6c7");
  const ROCK = [hex("#383d47"), hex("#545a66"), hex("#78808f"), hex("#a4adbd")];
  const ROCK_DK = hex("#2a2f38");
  const MOSS = [hex("#3e693b"), hex("#6ca354"), hex("#a8d97c")];
  const WATER = [hex("#166b6e"), hex("#249c96"), hex("#4cd1be"), hex("#9cf2e1"), hex("#e6fffb")];
  const STEAM = [hex("#c9e1ed"), hex("#eaf5fa"), hex("#ffffff")];

  // Organic boulder ring around the geothermal pool (back stones then front stones)
  const backRocks = [
    [22, 31, 6.2, 5.2, 10],
    [30, 27, 6.8, 5.4, 11],
    [40, 27, 7.2, 5.6, 12],
    [49, 31, 6.4, 5.2, 13],
    [15, 37, 6.4, 5.6, 14],
    [56, 37, 6.6, 5.8, 15]
  ];
  const frontRocks = [
    [14, 45, 7.0, 5.6, 16],
    [57, 45, 7.2, 5.6, 17],
    [21, 52, 7.5, 5.8, 18],
    [50, 52, 7.4, 5.6, 19],
    [31, 56, 7.2, 5.2, 20],
    [41, 56, 7.4, 5.2, 21]
  ];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    const cx = 36, cy = 42.5;

    // 1. Sturdy dark basalt ground rim base beneath rocks
    ellipse(cx, cy + 4.5, 25.5, 16.5, (u, v) => v > 0.35 ? ROCK_DK : ROCK[0], 1);

    // 2. Back natural grey boulders
    for (const [rx, ry, sx, sy, grp] of backRocks) {
      ellipse(rx, ry, sx, sy, (u, v) => {
        const rough = ((Math.round(rx + u * 5) * 3 + Math.round(ry + v * 5) * 7) & 3) === 0 ? -0.15 : 0;
        return cel(u + rough, v, ROCK);
      }, grp);
    }
    // Cozy moss tufts tucked in upper-left stone joints
    ellipse(26, 28, 3.2, 1.8, (u, v) => v < 0 ? MOSS[2] : MOSS[1], 2);
    ellipse(45, 29, 2.8, 1.6, (u, v) => v < 0 ? MOSS[1] : MOSS[0], 2);

    // 3. Crystalline teal-jade hot spring pool inside the stones!
    ellipse(cx, cy, 20.5, 13.8, (u, v, d) => {
      // Wet shimmering ripples radiating outward gently
      const wave = Math.sin(d * 14 - ph * 2);
      const shimmer = Math.sin(u * 9 + v * 7 + ph) > 0.72;
      if (d > 0.85) return WATER[0]; // wet dark stone shadow edge
      if (d > 0.68) return wave > 0.5 ? WATER[3] : WATER[1];
      if (shimmer && v < 0.25) return WATER[4];
      if (wave > 0.58) return WATER[3];
      if (d < 0.36) return WATER[3];
      return WATER[2];
    }, 3);

    // Expanding concentric translucent-look ripple rings
    for (let k = 0; k < 2; k++) {
      const rp = (t / 40 + k * 0.5) % 1;
      const rx = 4 + rp * 13;
      const ry = 2.6 + rp * 8.5;
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2;
        if (i % 3 !== 0) {
          const px = cx + Math.cos(a) * rx;
          const py = cy + Math.sin(a) * ry;
          pset(px, py, rp < 0.6 ? WATER[4] : WATER[3], 3);
        }
      }
    }
    // Crisp soft specular glints dancing on surface
    pset(cx - 7 + Math.sin(ph) * 1.5, cy - 3, WATER[4], 3);
    pset(cx - 6 + Math.sin(ph) * 1.5, cy - 3, WATER[4], 3);
    pset(cx + 8 - Math.cos(ph) * 1.2, cy + 2, WATER[4], 3);

    // 4. Front chunkier natural basalt boulders framing the pool rim
    for (const [rx, ry, sx, sy, grp] of frontRocks) {
      ellipse(rx, ry, sx, sy, (u, v) => {
        const fac = Math.sin((u + v) * 3.2) * 0.12;
        return cel(u + fac, v, ROCK);
      }, grp);
      // Darker wet waterline band along inner edge facing water
      if (ry < 55) {
        ellipse(rx + (rx < cx ? 2.5 : -2.5), ry - 2.6, 2.2, 1.0, ROCK[0], grp);
      }
    }
    // Cute mossy tuft nestled on lower-right stones & tiny smooth pebble on front left
    ellipse(54, 49, 2.6, 1.4, (u, v) => v < 0 ? MOSS[2] : MOSS[1], 2);
    disc(26, 54, 2.2, (u, v) => cel(u, v, ROCK), 2);

    // 5. Soft billowing white hot-spring steam puffs rising lazily upward!
    for (let k = 0; k < 4; k++) {
      const sp = (t / 40 + k * 0.25) % 1;
      const sx = cx + (k % 2 === 0 ? -9 : 7) + Math.sin(sp * Math.PI * 2 + k * 1.9) * 3.8 + (k - 1.5) * 1.5;
      const sy = 36 - sp * 22.0;
      const sr = sp < 0.25 ? 2.0 + sp * 8 : sp < 0.72 ? 4.0 + (sp - 0.25) * 2.2 : Math.max(1.2, 5.0 - (sp - 0.72) * 12);
      if (sr >= 1.2) {
        disc(sx, sy, sr, (u, v) => v < -0.15 ? STEAM[2] : v < 0.45 ? STEAM[1] : STEAM[0], 9);
        if (sr > 2.8) {
          disc(sx + sr * 0.48, sy + 0.7, sr * 0.62, (u, v) => v < 0.1 ? STEAM[2] : STEAM[1], 9);
          disc(sx - sr * 0.45, sy + 0.9, sr * 0.56, STEAM[1], 9);
        }
      }
    }

    // Crisp inner creases separating boulders nicely
    for (let g = 10; g <= 21; g++) {
      for (let h = g + 1; h <= 21; h++) crease(ROCK_DK, g, h);
    }

    outline((_x, _y, _nc, ng) => {
      if (ng === 9) return STEAM_K;
      return K;
    });

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hex_basalt_spring_pad_16bit;
},
function(){
const canvas_bucket_hat_sage_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function disc(cx, cy, r, col, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        if (Math.hypot(i + 0.5 - cx, j + 0.5 - cy) <= r) pset(i, j, col, grp);
      }
    }
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#223026");
  const BREEZE_K = hex("#7ba384");
  const SAGE = [
    hex("#38523d"), // deep interior shadow
    hex("#557858"), // fold shadow sage
    hex("#769c75"), // mid soft sage
    hex("#9bc295"), // sunlit canvas sage
    hex("#c4e3b8"), // bright warm highlight
    hex("#e8f7df")  // crisp top crest
  ];
  const STITCH = hex("#456348");
  const EYELET = hex("#314734");
  const TAG = [hex("#c9b998"), hex("#f0e6cc")];
  const BREEZE = hex("#e6f7e4");

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bounce = Math.sin(ph) * 1.4;
    const cx = 36;

    // 1. Slouched dark underside interior peeking below front brim curve
    for (let y = 39; y <= 55; y++) {
      for (let x = 10; x <= 62; x++) {
        const u = (x - cx) / 26;
        const v = (y - (45.5 + bounce)) / 8.8;
        const brimWave = Math.sin(ph + u * 2.5) * 1.6 * (0.4 + Math.abs(u) * 0.6);
        if (u * u + (v - brimWave * 0.08) * (v - brimWave * 0.08) <= 0.96 && y >= 45 + bounce + brimWave * 0.6) {
          pset(x, y, Math.abs(u) > 0.65 ? SAGE[1] : SAGE[0], 1);
        }
      }
    }

    // 2. Wide floppy downward-sloping quilted canvas brim waving softly in the breeze!
    for (let y = 30; y <= 54; y++) {
      for (let x = 8; x <= 64; x++) {
        const dx = x - cx;
        const u = dx / 27.5;
        // Rolling breezy edge ripple across brim!
        const wave = Math.sin(ph * 1 + u * 2.8) * 1.9 * Math.min(1, Math.abs(u) * 1.35 + 0.15);
        const yOff = y - (41.0 + bounce + wave);
        const ryOuter = 11.2 + Math.abs(u) * 1.4;
        const rNorm = Math.hypot(u, yOff / ryOuter);
        if (rNorm <= 1.0 && (rNorm > 0.48 || yOff > 2.2)) {
          const weave = ((x + y) & 1) === 0 ? 0.05 : -0.05;
          const fold = Math.sin(u * 6.5) * 0.16;
          // Sunlit top-left edge, shadowed right droop & stitched quilting rings!
          let sh = 0.65 - u * 0.35 - (yOff / ryOuter) * 0.32 + fold + weave;
          const stitchRing = Math.abs(rNorm - 0.66) < 0.032 || Math.abs(rNorm - 0.80) < 0.032 || Math.abs(rNorm - 0.93) < 0.032;
          let col;
          if (stitchRing && ((x + y) % 3 !== 0)) col = STITCH;
          else if (rNorm > 0.94 && yOff < 2) col = SAGE[4];
          else if (sh > 0.82) col = SAGE[4];
          else if (sh > 0.56) col = SAGE[3];
          else if (sh > 0.30) col = SAGE[2];
          else col = SAGE[1];
          pset(x, y, col, 2);
        }
      }
    }

    // 3. Soft sloped bucket-hat crown rising comfortably above the brim
    for (let y = 18; y <= 43; y++) {
      const p = (y - (19 + bounce)) / 24;
      if (p < 0 || p > 1.02) continue;
      // Slightly wider flared base tapering smoothly to soft rounded top crown
      const hw = 14.5 + p * 4.5 + Math.sin(p * Math.PI) * 0.9;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        // Soft curved bottom band where crown meets the brim
        const baseY = 39.2 + bounce + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
        if (y > baseY) continue;
        // Soft rounded top seam silhouette
        const crownDrop = (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.65))) * 3.0;
        if (y < 19.2 + bounce + crownDrop) continue;

        const weave = ((x + y) & 1) === 0 ? 0.04 : -0.04;
        const creaseFold = Math.sin(u * 4.5 + 0.6) * 0.14;
        let sh = 0.7 - u * 0.42 - p * 0.18 + creaseFold + weave;
        let col;
        if (y <= 21 + bounce + crownDrop) col = u < 0.25 ? SAGE[5] : SAGE[3];
        else if (Math.abs(y - (baseY - 1)) < 0.8 && x % 3 !== 0) col = STITCH;
        else if (sh > 0.86) col = SAGE[5];
        else if (sh > 0.60) col = SAGE[4];
        else if (sh > 0.34) col = SAGE[3];
        else if (sh > 0.12) col = SAGE[2];
        else col = SAGE[1];
        pset(x, y, col, 3);
      }
    }

    // 4. Gently dimpled flat-top oval crown cap with top double-stitch rim
    for (let y = 15; y <= 26; y++) {
      for (let x = 21; x <= 51; x++) {
        const u = (x - cx) / 14.5;
        const v = (y - (19.6 + bounce)) / 4.2;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let col;
          if (d > 0.84) col = ((x + y) % 3 === 0) ? STITCH : SAGE[4];
          else if (d < 0.45) col = u < 0 ? SAGE[3] : SAGE[2]; // subtle cozy crown dimple
          else if (u + v < -0.25) col = SAGE[5];
          else if (u + v > 0.45) col = SAGE[2];
          else col = SAGE[4];
          pset(x, y, col, 4);
        }
      }
    }

    // 5. Subtle side ventilation eyelets & cream woven brand tag (positioned asymmetrically so it reads clearly as hat details!)
    disc(23, 30.5 + bounce, 1.0, EYELET, 3);
    pset(23, 29.5 + bounce, SAGE[4], 3);
    disc(27.5, 31.8 + bounce, 1.0, EYELET, 3);
    pset(27.5, 30.8 + bounce, SAGE[4], 3);
    // Subtle vertical canvas panel seam running softly down front-left crown
    for (let y = 22; y <= 38; y++) {
      pset(34.5, y + bounce, y % 2 === 0 ? STITCH : SAGE[2], 3);
    }

    // Small cream linen brand tab sewn neatly on right side band
    for (let y = 34; y <= 39; y++) {
      for (let x = 44; x <= 49; x++) {
        pset(x, y + bounce, (y === 34 + 2 && x >= 45 && x <= 48) ? SAGE[2] : (x < 47 ? TAG[1] : TAG[0]), 3);
      }
    }

    // 6. Soft drifting breeze swish dashes floating beside the floppy brim
    for (let i = 0; i < 6; i++) {
      const bp = (t / 36 + i * 0.08) % 1;
      if (bp < 0.65) {
        const bx = 54 - bp * 6 + Math.sin(bp * 8) * 1.5;
        const by = 22 + i * 0.6 + bp * 4;
        if (i < 4) pset(bx + i * 1.3, by, BREEZE, 9);
      }
    }
    if (t < 22) {
      const bp = t / 22;
      pset(10 + bp * 4, 24 - Math.sin(bp * Math.PI) * 3, BREEZE, 9);
      pset(12 + bp * 4, 23 - Math.sin(bp * Math.PI) * 3, SAGE[4], 9);
    }

    crease(STITCH, 3, 2);
    crease(SAGE[0], 2, 1);

    outline((_x, _y, _nc, ng) => ng === 9 ? BREEZE_K : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canvas_bucket_hat_sage_16bit;
},
function(){
const hot_ginger_lemon_mug_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function ellipse(cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(r2)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function disc(cx, cy, r, fn, grp = 1) { ellipse(cx, cy, r, r, fn, grp); }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#362015");
  const STEAM_K = hex("#a69b8a");
  const MUG = [hex("#9e5c14"), hex("#cc851e"), hex("#ebb02f"), hex("#fad455"), hex("#fff0a8")];
  const CLAY = [hex("#9c8369"), hex("#cbb69c"), hex("#e8d9c4")];
  const TEA = [hex("#662908"), hex("#9e4810"), hex("#cf6e18"), hex("#f29d2c"), hex("#ffd466")];
  const LEMON = [hex("#d99c14"), hex("#ffe04a"), hex("#fff5c9"), hex("#ffd038")];
  const GINGER = [hex("#c99c5b"), hex("#edcc8f")];
  const STEAM = [hex("#e0d8cc"), hex("#f7f2ea"), hex("#ffffff")];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const cx = 33;

    // 1. Thick curved sunny-yellow ceramic mug handle on the right
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.50; a += 0.06) {
      const hx = cx + 15.8 + Math.cos(a) * 8.2;
      const hy = 45.5 + Math.sin(a) * 8.6;
      disc(hx, hy, 2.9, (u, v) => Math.sin(a) < -0.25 && v < 0 ? MUG[4] : Math.sin(a) > 0.35 ? MUG[0] : MUG[2], 1);
    }

    // 2. Unglazed cream stoneware foot ring at bottom of mug
    ellipse(cx, 60.5, 11.8, 3.0, (u, v) => v > 0.3 ? CLAY[0] : u < -0.2 ? CLAY[2] : CLAY[1], 1);

    // 3. Plump rounded sunny-yellow glazed ceramic mug belly!
    for (let y = 32; y <= 60; y++) {
      const p = (y - 32) / 28;
      // Round cozy barrel shape wider in middle, gently tapered toward base
      const hw = 16.0 + Math.sin(p * Math.PI * 0.85) * 3.8 - p * p * 3.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const glazeDot = ((x * 11 + y * 17) % 41 === 0) ? 1 : 0; // charming stoneware speckles
        let col = MUG[2];
        if (u < -0.58) col = MUG[4];
        else if (u < -0.22) col = MUG[3];
        else if (u > 0.62) col = MUG[0];
        else if (u > 0.25) col = MUG[1];
        if (p > 0.84) col = u < -0.2 ? MUG[1] : MUG[0];
        if (glazeDot && u > -0.5 && u < 0.5) col = MUG[1];
        pset(x, y, col, 2);
      }
    }
    // Crisp curved glossy light reflection arc on left mug cheek
    for (let y = 39; y <= 52; y++) {
      const p = (y - 39) / 13;
      const hx = cx - 12.2 + Math.sin(p * Math.PI) * -1.4;
      pset(hx, y, MUG[4], 2);
      pset(hx + 1, y, p > 0.15 && p < 0.85 ? hex("#ffffff") : MUG[4], 2);
    }

    // 4. Warm cream-yellow thick rim opening in high 3/4 view!
    ellipse(cx, 32.5, 16.4, 7.2, (u, v) => v < 0 ? CLAY[2] : (u < 0 ? MUG[4] : CLAY[1]), 3);
    // Warm amber-honey ginger tea liquid filling the cup
    ellipse(cx, 33.4, 14.2, 5.6, (u, v, d) => {
      if (v < -0.45) return TEA[0]; // shadowed inner back wall meniscus
      if (d > 0.82 && v > 0) return TEA[4]; // glowing honey rim bounce
      if (Math.hypot(u - 0.15, v - 0.15) < 0.45) return TEA[3];
      return u < -0.2 ? TEA[2] : TEA[1];
    }, 4);

    // 5. Floating translucent honey-glazed lemon wheel slice bobbing gently!
    const bob = Math.sin(ph) * 0.6;
    const lx = cx - 2.2, ly = 33.0 + bob;
    const rot = Math.sin(ph) * 0.08;
    // Outer golden yellow rind
    ellipse(lx, ly + 0.8, 7.2, 3.6, LEMON[0], 5);
    ellipse(lx, ly, 7.2, 3.4, LEMON[1], 5);
    // Pale cream pith ring
    ellipse(lx, ly, 5.9, 2.7, LEMON[2], 5);
    // 6 crisp juicy triangular lemon citrus segments
    for (let j = -3; j <= 3; j++) {
      for (let i = -6; i <= 6; i++) {
        const px = lx + i, py = ly + j;
        const u = i / 5.1, v = j / 2.2;
        if (u * u + v * v <= 0.92) {
          const ang = Math.atan2(v, u) + rot;
          const spoke = Math.abs(Math.sin(ang * 3));
          if (spoke > 0.22 && Math.hypot(u, v) > 0.2) {
            pset(px, py, (u < 0 && v < 0) ? LEMON[1] : LEMON[3], 5);
          } else {
            pset(px, py, LEMON[2], 5);
          }
        }
      }
    }

    // Small sliced pale ginger piece floating cozy beside the lemon
    ellipse(cx + 7.2, 34.0 - bob * 0.5, 3.1, 1.5, (u, v) => v < 0 ? GINGER[1] : GINGER[0], 5);
    pset(cx + 6.5, 33.5 - bob * 0.5, hex("#fff2d4"), 5);
    // Bright glistening honey surface specular dots
    pset(cx + 4.0 + Math.cos(ph) * 0.8, 35.8, hex("#fff3bd"), 4);
    pset(cx - 8.5, 35.0, TEA[4], 4);

    // 6. Curling cozy warm white steam ribbons spiraling gracefully above the mug!
    for (let k = 0; k < 2; k++) {
      const spBase = (t / 36 + k * 0.5) % 1;
      const sx0 = cx - 4.5 + k * 10.5;
      for (let s = 0; s < 16; s++) {
        const q = s / 15;
        const life = (spBase + q * 0.65) % 1;
        if (q > 0.08 && q < 0.92) {
          const px = sx0 + Math.sin(q * Math.PI * 2.4 - ph * 1 + k * 2) * (2.6 + q * 1.4);
          const py = 27.5 - q * 18.0;
          const w = life > 0.65 ? 0.7 : 1.5;
          if (w > 1.0) disc(px, py, w, q < 0.45 ? STEAM[2] : STEAM[1], 9);
          else pset(px, py, STEAM[1], 9);
        }
      }
    }

    crease(TEA[0], 3, 4);
    crease(MUG[0], 2, 1);

    outline((_x, _y, _nc, ng) => ng === 9 ? STEAM_K : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_ginger_lemon_mug_16bit;
}
]);
