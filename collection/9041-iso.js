window.pixelBatch("9041-iso",[
function(){
const deco_potted_succulent_iso = (() => {
  // 多肉植物の鉢　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const buf = new Uint32Array(len);
  const col = new Uint32Array(len);
  const dep = new Float32Array(len);
  const pid = new Int16Array(len);
  const ink = new Uint32Array(len);
  const baseCol = new Uint32Array(len);
  const baseDep = new Float32Array(len);
  const basePid = new Int16Array(len);
  const baseInk = new Uint32Array(len);

  function abgr(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = abgr("#251728");
  const G_OUT = abgr("#1b3b34");
  const W = abgr("#fffef7");
  const SPARK = abgr("#fff2a8");
  const DEW = abgr("#f0fff7");
  const CLAY = [abgr("#592324"), abgr("#8c3926"), abgr("#bd5834"), abgr("#e07c49"), abgr("#f7ac74")];
  const BAND = [abgr("#b5856a"), abgr("#e0b992"), abgr("#f7dec0")];
  const SOIL = [abgr("#2b191d"), abgr("#422826"), abgr("#5c3a32")];
  const PEB = [abgr("#695854"), abgr("#968075"), abgr("#bfa99b")];
  const LEAF_A = [abgr("#1d453f"), abgr("#2e6b54"), abgr("#489167"), abgr("#73be80"), abgr("#a8e39a")];
  const LEAF_B = [abgr("#265949"), abgr("#3d8560"), abgr("#64b572"), abgr("#98df8c"), abgr("#d2f7ad")];
  const LEAF_C = [abgr("#357353"), abgr("#5ca868"), abgr("#8fd682"), abgr("#c6f29e"), abgr("#f0ffd1")];
  const TIP = [abgr("#c9536e"), abgr("#f08da1"), abgr("#ffc4cf")];

  const OX = 40, OY = 61;
  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z];
  }

  function plot(x, y, d, c, id, lc) {
    const xi = (x + 0.5) | 0;
    const yi = (y + 0.5) | 0;
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) {
      dep[i] = d;
      col[i] = c;
      pid[i] = id;
      ink[i] = lc;
    }
  }

  function shadeIdx(nx, ny, nz, n) {
    const l = (-0.42 * nx + 0.48 * ny + 0.77 * nz + 0.65) / 1.55;
    return Math.max(0, Math.min(n - 1, (l * n) | 0));
  }

  function drawLathe(z0, z1, rFn, colorFn, id, lc) {
    const zSteps = Math.ceil((z1 - z0) * 1.6);
    for (let zi = 0; zi <= zSteps; zi++) {
      const z = z0 + (z1 - z0) * (zi / zSteps);
      const r = rFn(z);
      const dr = rFn(Math.min(z1, z + 0.4)) - rFn(Math.max(z0, z - 0.4));
      const nzRaw = -dr * 1.25;
      const aSteps = Math.max(24, Math.ceil(r * 8.5));
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        if (x + y < -r * 0.1 && z < z1 - 1.2) continue;
        const [sx, sy] = proj(x, y, z);
        const nl = Math.hypot(ca, sa, nzRaw) || 1;
        plot(sx, sy, x + y + z, colorFn(a, z, r, ca / nl, sa / nl, nzRaw / nl), id, lc);
      }
    }
  }

  function drawDisk(z, rMax, colorFn, id, lc) {
    const steps = Math.ceil(rMax * 1.2);
    for (let iy = -steps; iy <= steps; iy++) {
      for (let ix = -steps; ix <= steps; ix++) {
        const d = Math.hypot(ix, iy);
        if (d > rMax) continue;
        const [sx, sy] = proj(ix, iy, z);
        plot(sx, sy, ix + iy + z, colorFn(ix, iy, d), id, lc);
      }
    }
  }

  // Pre-render static terracotta pot & pebbled soil once at init for super fast frames!
  col.fill(0); dep.fill(-1e9); pid.fill(0); ink.fill(0);
  drawLathe(0, 6.0, (z) => 16.0 + z * 0.5, (a, z, r, nx, ny, nz) => {
    let idx = shadeIdx(nx, ny, nz, 5);
    if (z > 4.8) idx = Math.min(4, idx + 1);
    if (z < 1.3) idx = Math.max(0, idx - 1);
    return CLAY[idx];
  }, 1, OUT);
  drawDisk(5.8, 19.0, (x, y, d) => d > 17.0 ? (x - y < 0 ? CLAY[4] : CLAY[3]) : CLAY[0], 1, OUT);
  drawLathe(5.3, 21.0, (z) => 13.6 + (z - 5.3) * 0.27, (a, z, r, nx, ny, nz) => {
    let idx = shadeIdx(nx, ny, nz, 5);
    if (z > 18.8) idx = Math.max(0, idx - 2);
    if (Math.abs(z - 12.6) < 1.4) {
      const b = Math.sin(a * 6) > 0.35 ? 2 : 1;
      return BAND[nx - ny < 0 ? b : Math.max(0, b - 1)];
    }
    return CLAY[idx];
  }, 2, OUT);
  drawLathe(20.0, 26.8, (z) => 19.2 + Math.sin(((z - 20.0) / 6.8) * Math.PI) * 0.9, (a, z, r, nx, ny, nz) => {
    let idx = shadeIdx(nx, ny, nz, 5);
    if (z > 24.4) idx = Math.min(4, idx + 1);
    if (z < 21.1) idx = Math.max(0, idx - 1);
    return CLAY[idx];
  }, 3, OUT);
  drawDisk(26.7, 19.5, (x, y, d) => {
    if (d > 16.0) {
      const l = (-0.4 * x + 0.5 * y) / 19.5 + 0.6;
      return CLAY[Math.max(1, Math.min(4, (l * 4.5) | 0))];
    }
    const p = (((x + 20) * 7 + (y + 20) * 13) % 13);
    if (p === 0) return PEB[2];
    if (p === 4) return PEB[1];
    if (p === 8) return PEB[0];
    return SOIL[((x + y) & 1) ? 1 : 0];
  }, 3, OUT);
  baseCol.set(col); baseDep.set(dep); basePid.set(pid); baseInk.set(ink);

  // Precompute rosette petal base shapes (3D points) once so each frame only rotates/projects quickly
  function drawPetal(az, tilt, len, wid, thk, zBase, ramp, id, blush) {
    const ca = Math.cos(az), sa = Math.sin(az);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const tx = -sa, ty = ca;
    const nu = Math.ceil(len * 1.45);
    const nv = Math.ceil(wid * 1.25);
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const profW = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.68)), 0.78) * (0.7 + 0.5 * u);
      const profT = thk * Math.sin(Math.PI * Math.pow(u, 0.65)) * (1.0 - 0.15 * u);
      const arch = Math.sin(u * Math.PI * 0.85) * 2.6 - u * u * 1.3;
      for (let iv = -nv; iv <= nv; iv++) {
        const v = nv ? iv / nv : 0;
        const w = v * profW;
        const bulge = Math.sqrt(Math.max(0, 1 - v * v));
        const rTop = 1.6 + u * len * ct - bulge * profT * st * 0.5;
        const zTop = zBase + u * len * st + arch + bulge * profT * ct * 0.45 - (1 - bulge) * 0.7;
        const x = ca * rTop + tx * w;
        const y = sa * rTop + ty * w;
        const sx = OX + (x - y), sy = OY + (x + y) * 0.5 - zTop;
        const nx = -ca * st + tx * v * 0.55 + ca * (u - 0.5) * 0.35;
        const ny = -sa * st + ty * v * 0.55 + sa * (u - 0.5) * 0.35;
        const nz = ct * 0.92 + 0.18;
        let c;
        if (blush && u > 0.82 && Math.abs(v) < 0.72) {
          c = u > 0.93 ? TIP[2] : (nx < 0 ? TIP[1] : TIP[0]);
        } else {
          let si = shadeIdx(nx, ny, nz, ramp.length);
          if (u > 0.3 && u < 0.82 && Math.abs(v) > 0.62 && nz > 0.2) si = ramp.length - 1;
          c = ramp[si];
        }
        plot(sx, sy, x + y + zTop, c, id, G_OUT);
        // Underside rim thickness for plump succulent silhouette
        if (u > 0.45 && Math.abs(v) > 0.65) {
          const zBot = zTop - bulge * profT * ct * 1.15;
          plot(sx, sy + (zTop - zBot), x + y + zBot, blush && u > 0.86 ? TIP[0] : ramp[0], id, G_OUT);
        }
      }
    }
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    const px = x | 0, py = y | 0;
    buf[py * S + px] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? SPARK : W;
      buf[py * S + px - k] = c; buf[py * S + px + k] = c;
      buf[(py - k) * S + px] = c; buf[(py + k) * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0);
    col.set(baseCol); dep.set(baseDep); pid.set(basePid); ink.set(baseInk);
    const t = (f / N) * Math.PI * 2;
    const sway = Math.sin(t) * 0.055;
    const bob = Math.sin(t * 2) * 0.5;

    let lid = 10;
    for (let i = 0; i < 9; i++) {
      drawPetal((i / 9) * Math.PI * 2 + 0.18 + sway * 0.6, 0.24 + Math.sin(i * 1.9) * 0.05, 18.4, 5.9, 2.8, 26.4 + bob * 0.4, LEAF_A, lid++, true);
    }
    for (let i = 0; i < 8; i++) {
      drawPetal((i / 8) * Math.PI * 2 + 0.55 + sway, 0.54 + Math.cos(i * 2.1) * 0.06, 14.6, 5.2, 2.6, 28.4 + bob * 0.7, LEAF_B, lid++, true);
    }
    for (let i = 0; i < 6; i++) {
      drawPetal((i / 6) * Math.PI * 2 + 0.12 + sway * 1.2, 0.94, 10.2, 3.9, 2.1, 30.5 + bob, LEAF_C, lid++, false);
    }
    for (let dz = -2; dz <= 2; dz++) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy + dz * dz > 7) continue;
      const [sx, sy] = proj(dx, dy, 33.2 + bob + dz);
      plot(sx, sy, dx + dy + 33.2 + dz, LEAF_C[shadeIdx(dx / 2.6, dy / 2.6, dz / 2.6, 5)], 99, G_OUT);
    }

    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        const ci = col[i];
        if (!ci) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        const di = dep[i] + 3.2, pi = pid[i];
        let c = ci;
        if ((col[i - 1] && pid[i - 1] !== pi && dep[i - 1] > di) ||
            (col[i + 1] && pid[i + 1] !== pi && dep[i + 1] > di) ||
            (col[i - S] && pid[i - S] !== pi && dep[i - S] > di) ||
            (col[i + S] && pid[i + S] !== pi && dep[i + S] > di)) {
          c = ink[i - 1] || ink[i + 1] || ink[i];
        }
        buf[i] = c;
      }
    }

    const dewPhase = f % 24;
    if (dewPhase < 18) {
      const [dx1, dy1] = proj(-8, 8, 33 + bob);
      buf[Math.round(dy1) * S + Math.round(dx1)] = DEW;
    }
    if (dewPhase > 6) {
      const [dx2, dy2] = proj(9, -4, 33 + bob);
      buf[Math.round(dy2) * S + Math.round(dx2)] = DEW;
    }
    const [dx3, dy3] = proj(-2, -1, 36 + bob);
    buf[Math.round(dy3) * S + Math.round(dx3)] = DEW;

    const s1 = (f + 4) % N;
    if (s1 < 10) sparkle(22, 16, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 28) % N;
    if (s2 < 10) sparkle(58, 17, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 16) % N;
    if (s3 < 8) sparkle(41, 12, [0, 1, 2, 2, 1, 1, 0, 0][s3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return deco_potted_succulent_iso;
},
function(){
const deco_glass_vase_rose_iso = (() => {
  // 一輪挿しのバラ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);
  const ink = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const OUT = c32("#201c33");
  const R_OUT = c32("#3b0c1e");
  const L_OUT = c32("#163329");
  const W = c32("#ffffff");
  const GLINT = c32("#fff2b2");
  const STEM = [c32("#1a4734"), c32("#2f7549"), c32("#54ad63"), c32("#97db88")];
  const STEM_WET = [c32("#1f5a5c"), c32("#32807a")];
  const RED = [c32("#570a22"), c32("#8f1231"), c32("#c9203c"), c32("#f04d56"), c32("#ff8d85"), c32("#ffd9d1")];
  const WATER = [c32("#347099"), c32("#529dc4"), c32("#8bd2eb"), c32("#d6f5ff")];
  const GLASS = [c32("#496487"), c32("#789fc2"), c32("#b0d4eb"), c32("#e0f4ff"), c32("#ffffff")];

  const OX = 40, OY = 64;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id, lc) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; ink[i] = lc; }
  }

  function vaseR(z) {
    if (z <= 2.5) return 10.2 + z * 0.55;
    if (z <= 11) return 11.6 + Math.sin(((z - 2.5) / 8.5) * Math.PI * 0.78) * 2.8;
    if (z <= 21) return 13.0 - Math.pow((z - 11) / 10, 1.15) * 7.6;
    if (z <= 29) return 5.4 - Math.sin(((z - 21) / 8) * Math.PI * 0.8) * 0.4;
    return 5.3 + (z - 29) * 0.75;
  }

  function drawRoseLeaf(ax, ay, az, yaw, pitch, len, wid, id) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const tx = -sy, ty = cy;
    const nu = Math.ceil(len * 1.8);
    const nv = Math.ceil(wid * 1.8);
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const serr = 1 + 0.12 * Math.sin(u * Math.PI * 7);
      const hw = wid * Math.sin(Math.PI * Math.pow(u, 0.75)) * serr;
      const droop = -u * u * 2.8;
      for (let iv = -nv; iv <= nv; iv++) {
        const v = nv ? iv / nv : 0;
        const w = v * hw;
        const x = ax + cy * u * len * cp + tx * w;
        const y = ay + sy * u * len * cp + ty * w;
        const z = az + u * len * sp + droop + Math.abs(v) * 1.2;
        const [sx, sy0] = iso(x, y, z);
        let li = v < -0.1 ? 2 : 1;
        if (Math.abs(v) < 0.12 && u < 0.88) li = 0;
        else if (v < -0.45 && u > 0.2 && u < 0.78) li = 3;
        else if (u > 0.82 && v < 0.2) li = 3;
        put(sx, sy0, x + y + z, STEM[li], id, L_OUT);
      }
    }
  }

  function drawCupPetal(cx, cy, cz, yaw, tilt, rDist, wid, hgt, shiftCol, id) {
    const cy0 = Math.cos(yaw), sy0 = Math.sin(yaw);
    const tx = -sy0, ty = cy0;
    for (let iv = -10; iv <= 10; iv++) {
      const v = iv / 10;
      for (let ih = 0; ih <= 10; ih++) {
        const u = ih / 10;
        const hw = wid * Math.sin(Math.PI * Math.pow(u, 0.65));
        const curl = u > 0.7 ? (u - 0.7) * 4.5 * tilt : 0;
        const r = rDist + Math.sin(u * Math.PI * 0.65) * 3.6 * tilt + curl + (1 - v * v) * 1.0;
        const x = cx + cy0 * r + tx * (v * hw);
        const y = cy + sy0 * r + ty * (v * hw);
        const z = cz + u * hgt - Math.abs(v) * 1.2;
        const [sx, sy] = iso(x, y, z);
        const lit = 2.6 + shiftCol - cy0 * 0.55 + sy0 * 0.65 + u * 1.15 - (1 - Math.abs(v)) * 0.35;
        let ri = Math.floor(lit);
        if (u > 0.86) ri += 1;
        put(sx, sy, x + y + z, RED[Math.max(0, Math.min(5, ri))], id, R_OUT);
      }
    }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    const px = Math.round(x), py = Math.round(y);
    buf[py * S + px] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GLINT : W;
      buf[py * S + px - k] = c; buf[py * S + px + k] = c;
      buf[(py - k) * S + px] = c; buf[(py + k) * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0); ink.fill(0);
    const t = (f / N) * Math.PI * 2;
    const sway = Math.sin(t) * 1.9;

    // 1. Thick clear glass base puck
    for (let z = 0; z <= 2.6; z += 0.6) {
      const r = vaseR(z);
      for (let ai = 0; ai < 64; ai++) {
        const a = (ai / 64) * Math.PI * 2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        const [sx, sy] = iso(x, y, z);
        const l = -0.45 * Math.cos(a) + 0.55 * Math.sin(a);
        put(sx, sy, x + y + z, z < 1.1 ? GLASS[0] : (l > 0.15 ? GLASS[3] : GLASS[1]), 1, OUT);
      }
    }

    // 2. Smooth translucent aqua water fill + refracted stem baked directly inside water (zero speck outlines!)
    const wLevel = 16.8;
    for (let z = 2.6; z <= wLevel; z += 0.55) {
      const r = vaseR(z) - 1.3;
      const aSteps = Math.max(36, Math.ceil(r * 8));
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        if (x + y < -r * 0.1) continue;
        const [sx, sy] = iso(x, y, z);
        const refrX = 1.2 + (wLevel - z) * 0.12;
        const [stx] = iso(refrX, -refrX * 0.3, z);
        let c;
        if (Math.abs(sx - stx) <= 1.2 && z > 3.4) {
          c = sx < stx ? STEM_WET[1] : STEM_WET[0];
        } else {
          const l = -0.4 * ca + 0.55 * sa;
          let wi = z < 6.0 ? 0 : (l > 0.25 ? 2 : 1);
          if (((Math.round(a * 12) + Math.round(z) + (f >> 2)) % 13) === 0 && l > 0.05) wi = 3;
          c = WATER[wi];
        }
        put(sx, sy, x + y + z + 0.2, c, 2, OUT);
      }
    }
    // Rippling water surface ellipse
    for (let ir = 0; ir <= 10; ir++) {
      const rr = (vaseR(wLevel) - 1.4) * (ir / 10);
      const aSteps = Math.max(12, Math.ceil(rr * 8));
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
        const rip = Math.sin(rr * 0.65 - t * 2) * 0.4;
        const [sx, sy] = iso(x, y, wLevel + rip);
        const c = ir > 8 ? ((ai + (f >> 2)) % 5 === 0 ? W : WATER[3]) : (rr < 2.6 ? STEM_WET[1] : WATER[2]);
        put(sx, sy, x + y + wLevel + 0.6, c, 2, OUT);
      }
    }

    // 3. Stem rising cleanly above water through hollow glass neck
    for (let z = wLevel; z <= 44.5; z += 0.5) {
      const above = Math.max(0, (z - 30) / 14.5);
      const sx0 = sway * above, sy0 = -sway * 0.25 * above;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if (ox * ox + oy * oy > 1.8) continue;
        const x = sx0 + ox * 0.85, y = sy0 + oy * 0.85;
        const [px, py] = iso(x, y, z);
        put(px, py, x + y + z, ox < 0 ? STEM[2] : STEM[1], 3, L_OUT);
      }
    }
    {
      const [tx, ty] = iso(sway * 0.45 - 1.8, 1.0, 36.5);
      put(tx, ty, 36.5, STEM[0], 3, L_OUT);
      put(tx - 1, ty, 36.5, STEM[1], 3, L_OUT);
    }

    // 4. Crisp outer glass envelope, flared lip collar & clean white specular streak
    for (let z = 2.6; z <= 31.8; z += 0.5) {
      const r = vaseR(z);
      const aSteps = Math.max(48, Math.ceil(r * 9));
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        const sideView = x - y, front = x + y;
        const onEdge = Math.abs(front) < r * 0.30;
        const onLeftSpec = sideView < -r * 0.54 && sideView > -r * 0.74 && front > 0.2;
        const onRightSpec = sideView > r * 0.60 && sideView < r * 0.72 && front > 0.2;
        const onLip = z >= 29.6;
        if (!onEdge && !onLeftSpec && !onRightSpec && !onLip && z > 3.3) continue;
        if (front < -r * 0.14 && !onLip) continue;
        const [sx, sy] = iso(x, y, z);
        let gc = GLASS[1];
        if (onLip) gc = front < 0 ? GLASS[2] : (sideView < 1.5 ? W : GLASS[2]);
        else if (onLeftSpec) gc = (z > 5.5 && z < 26.5 && Math.round(z) % 8 !== 4) ? W : GLASS[3];
        else if (onRightSpec && z > 8 && z < 17) gc = GLASS[3];
        else if (onEdge) gc = sideView < 0 ? GLASS[2] : GLASS[0];
        put(sx, sy, x + y + z + 3.2, gc, 4, OUT);
      }
    }

    // 5. Two angled serrated rose leaves extending left & right
    const leafSway = Math.sin(t - 0.5) * 0.08;
    drawRoseLeaf(sway * 0.38, -sway * 0.1, 35, Math.PI * 0.96 + leafSway, 0.35, 14.8, 4.7, 5);
    drawRoseLeaf(sway * 0.42, -sway * 0.1, 37, -Math.PI * 0.18 + leafSway, 0.28, 13.5, 4.4, 6);

    // 6. Lush 3D crimson rose head
    const rx = sway, ry = -sway * 0.25, rz = 44.0;
    for (let i = 0; i < 4; i++) {
      drawRoseLeaf(rx, ry, rz - 0.8, i * (Math.PI / 2) + 0.4, -0.35, 7.6, 2.5, 7 + i);
    }
    const outer = [0.2, 1.45, 2.7, 3.95, 5.2];
    for (let i = 0; i < outer.length; i++) {
      drawCupPetal(rx, ry, rz - 1.2, outer[i], 1.15, 4.1, 5.6, 10.2, i % 2 === 0 ? 0.3 : -0.4, 20 + i);
    }
    const mid = [0.85, 2.4, 4.0, 5.55];
    for (let i = 0; i < mid.length; i++) {
      drawCupPetal(rx, ry, rz + 0.6, mid[i], 0.65, 2.4, 4.5, 9.0, 0.6, 30 + i);
    }
    for (let a = 0; a < Math.PI * 5; a += 0.28) {
      const rr = 0.6 + a * 0.22;
      for (let dz = 0; dz <= 5.5; dz += 1.0) {
        const x = rx + Math.cos(a) * rr * 1.12;
        const y = ry + Math.sin(a) * rr * 1.12;
        const z = rz + 4.2 + dz * 0.72 + Math.sin(a) * 0.35;
        const [sx, sy] = iso(x, y, z);
        const ci = rr < 1.2 ? 0 : (Math.cos(a) < 0.2 && dz > 1.8 ? 5 : dz > 2.8 ? 4 : 2);
        put(sx, sy, x + y + z, RED[ci], 40, R_OUT);
      }
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        // Skip internal harsh dark crease lines between glass wall and water
        if (pid[i] !== 2) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && pid[j] !== pid[i] && pid[j] !== 4 && dep[j] > dep[i] + 3.8) {
              c = ink[j];
              break;
            }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    const p1 = (f + 6) % N;
    if (p1 < 10) star(55, 16, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][p1]);
    const p2 = (f + 30) % N;
    if (p2 < 10) star(24, 52, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][p2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return deco_glass_vase_rose_iso;
},
function(){
const deco_candle_jar_iso = (() => {
  // アロマキャンドル　12fps・36コマ（2:1アイソメ立体）
  const S = 80, N = 36;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function hx(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = hx("#261829");
  const WAX = [hx("#b89572"), hx("#d9ba93"), hx("#f0dab6"), hx("#faf0d7"), hx("#fffaf0")];
  const POOL = [hx("#ed9545"), hx("#ffc15e"), hx("#ffe699"), hx("#fffad9")];
  const GLASS = [hx("#516382"), hx("#859cb8"), hx("#bdd1e6"), hx("#e6f1fc"), hx("#ffffff")];
  const WARM_G = [hx("#9e7560"), hx("#d6a47a"), hx("#f7d49c")];
  const LBL = [hx("#c7ad8b"), hx("#e8d6b8"), hx("#f7ebd4")];
  const SAGE = [hx("#487859"), hx("#77b079")];
  const FLAME = [hx("#cc3914"), hx("#f2791b"), hx("#ffb829"), hx("#ffe85c"), hx("#fffde0")];
  const HALO = [hx("#ffcb54"), hx("#ffe999")];

  const OX = 40, OY = 61;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, c, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = c; pid[i] = id; }
  }
  function dotBuf(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && yi >= 3 && xi < S - 3 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const t = (f / N) * Math.PI * 2;
    const flick = Math.sin(t) * 0.7 + Math.sin(t * 3 + 0.7) * 0.45;
    const glow = 0.5 + 0.5 * Math.sin(t * 2 + 0.4);

    // 1. Thick isometric clear glass base + cream wax cylinder + curved front label
    const R = 18.6;
    for (let z = 0; z <= 30.0; z += 0.55) {
      const r = z < 2 ? R - (2 - z) * 0.7 : (z > 26.0 ? R - (z - 26.0) * 0.4 : R);
      const aSteps = Math.ceil(r * 9.5);
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        if (x + y < -r * 0.12 && z < 27.5) continue;
        const [sx, sy] = iso(x, y, z);
        const lit = (-0.45 * ca + 0.52 * sa + 0.7) / 1.45;
        let c;
        if (z < 4.5) {
          c = z > 3.4 ? (lit > 0.45 ? GLASS[3] : GLASS[2]) : GLASS[Math.max(0, Math.min(2, Math.floor(lit * 2.8)))];
        } else if (z > 25.6) {
          c = lit > 0.5 ? WARM_G[2] : (lit > 0.25 ? WARM_G[1] : WARM_G[0]);
        } else {
          const edgeU = (x - y) / r;
          if (Math.abs(edgeU) > 0.88) {
            c = edgeU < 0 ? (z > 19 && glow > 0.3 ? WARM_G[2] : GLASS[2]) : (z > 19 && glow > 0.3 ? WARM_G[0] : GLASS[0]);
          } else {
            // Cylindrical botanical paper label on front-facing arc (angle centered around PI/4)
            let dA = a - Math.PI * 0.25;
            while (dA > Math.PI) dA -= Math.PI * 2;
            while (dA < -Math.PI) dA += Math.PI * 2;
            if (Math.abs(dA) < 0.72 && z >= 8.5 && z <= 19.8) {
              if (Math.abs(dA) > 0.65 || z < 9.3 || z > 19.0) {
                c = LBL[0];
              } else {
                const lx = dA * 10;
                const lz = z - 14.1;
                const isStem = Math.abs(lx) < 0.6 && lz > -3.3 && lz < 3.3;
                const isLeafL = Math.hypot(lx + 1.8, (lz - 0.9) * 1.15) < 1.35;
                const isLeafR = Math.hypot(lx - 1.8, (lz + 0.5) * 1.15) < 1.35;
                const isDash = Math.abs(lz) < 0.45 && Math.abs(lx) > 3.6 && Math.abs(lx) < 5.5;
                if (isStem) c = SAGE[0];
                else if (isLeafL || isLeafR) c = lz > 0 ? SAGE[1] : SAGE[0];
                else if (isDash) c = LBL[0];
                else c = lit > 0.48 ? LBL[2] : LBL[1];
              }
            } else {
              let lv = lit * 3.8 + (z / 26) * 1.3 + glow * (z / 26) * 0.55 - 0.4;
              if (((Math.round(a * 12) + Math.round(z)) % 9) === 0 && z < 15) lv -= 0.45;
              c = WAX[Math.max(0, Math.min(4, Math.floor(lv)))];
            }
          }
        }
        put(sx, sy, x + y + z, c, 1);
      }
    }

    // 2. Melted glowing wax pool ellipse recessed inside glass mouth
    for (let iy = -18; iy <= 18; iy++) {
      for (let ix = -18; ix <= 18; ix++) {
        const d = Math.hypot(ix, iy);
        if (d > 16.5) continue;
        const [sx, sy] = iso(ix, iy, 26.6);
        const nd = d / 16.5;
        let c;
        if (nd < 0.62) {
          const p = (1 - nd / 0.62) * 3.0 + glow * 0.9;
          c = POOL[Math.max(0, Math.min(3, Math.floor(p)))];
        } else {
          c = ix - iy < 2 ? WAX[4] : WAX[3];
        }
        put(sx, sy, ix + iy + 26.6, c, 2);
      }
    }

    // 3. Thick rolled glass upper rim lip + vertical specular shine ribbons
    for (let ai = 0; ai < 140; ai++) {
      const a = (ai / 140) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const r = 17.8;
      const x = ca * r, y = sa * r;
      const [sx, sy] = iso(x, y, 29.8);
      const front = x + y >= 0;
      const lc = front ? (x - y < 3 ? GLASS[4] : GLASS[2]) : (x - y < 0 ? GLASS[3] : GLASS[1]);
      put(sx, sy, x + y + 30.5, lc, 3);
      put(sx, sy - 1, x + y + 30.5, front ? GLASS[3] : GLASS[1], 3);
      if (front) put(sx, sy + 1, x + y + 30.4, GLASS[1], 3);
    }
    for (let z = 5.5; z <= 27.0; z += 0.6) {
      if (z > 12.5 && z < 15.5) continue;
      const [lx, ly] = iso(-14.7, 10.8, z);
      put(lx, ly, 25 + z, GLASS[4], 4);
      if (z > 19 || z < 9.5) put(lx + 1, ly, 25 + z, GLASS[3], 4);
      const [rx, ry] = iso(13.8, -9.9, z);
      if (z > 9.5 && z < 23) put(rx, ry, 24 + z, GLASS[3], 4);
    }

    // Silhouette outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 4. Warm stippled aura glow halo behind flame (opaque dots only!)
    const [fx0, fy0] = iso(0, 0, 29.4);
    const fcy = fy0 - 8;
    const haloR = 14 + glow * 3.0;
    for (let y = 4; y <= fy0 + 2; y++) {
      for (let x = 18; x <= 62; x++) {
        const d = Math.hypot((x - fx0) * 0.92, y - fcy);
        if (d > 7 && d < haloR) {
          const i = y * S + x;
          if (buf[i]) continue;
          if (d < 11 && ((x + y) & 1) === 0 && ((x - y) % 3 === 0)) buf[i] = HALO[1];
          else if (Math.abs(d - (haloR - 1.5)) < 1.2 && ((x + y * 2) % 4 === 0)) buf[i] = HALO[0];
        }
      }
    }

    // 5. Braided dark wick & animated golden teardrop flame
    dotBuf(fx0, fy0 + 2, OUT);
    dotBuf(fx0, fy0 + 1, OUT);
    dotBuf(fx0, fy0, hx("#4a2d1f"));

    const fH = 19 + Math.round(Math.sin(t * 2) * 1.5);
    for (let j = 0; j < fH; j++) {
      const v = j / fH;
      const bend = flick * 2.6 * v * v;
      const hw = 5.4 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.55)), 0.85) * (1 - 0.14 * v);
      const cx = fx0 + bend;
      const y = fy0 - j;
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const d = Math.abs(x - cx) / (hw || 1);
        if (d > 1) continue;
        let fi;
        if (v < 0.18 && d < 0.5) fi = 0;
        else if (d < 0.42 && v < 0.62 && v > 0.14) fi = 4;
        else if (d < 0.66 && v < 0.78) fi = 3;
        else if (d < 0.86) fi = 2;
        else fi = 1;
        dotBuf(x, y, FLAME[fi]);
      }
    }
    dotBuf(fx0 + flick * 2.6, fy0 - fH, FLAME[1]);

    // Floating warm twinkle motes flanking flame
    const m1 = (f + 4) % N;
    if (m1 < 22) {
      const mx = fx0 - 18 + Math.round(Math.sin(t) * 2.5);
      const my = fy0 - 6 - Math.floor(m1 * 0.5);
      dotBuf(mx, my, m1 < 12 ? HALO[1] : HALO[0]);
      if (m1 > 5 && m1 < 14) { dotBuf(mx - 1, my, HALO[0]); dotBuf(mx + 1, my, HALO[0]); }
    }
    const m2 = (f + 22) % N;
    if (m2 < 20) {
      const mx = fx0 + 18 + Math.round(Math.cos(t) * 2.5);
      const my = fy0 - 5 - Math.floor(m2 * 0.5);
      dotBuf(mx, my, m2 < 10 ? HALO[1] : HALO[0]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return deco_candle_jar_iso;
},
function(){
const mat_wood_log_bundle_iso = (() => {
  // 丸太の束　12fps・36コマ（2:1アイソメ立体）
  const S = 80, N = 36;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const OUT = c32("#261614");
  const BARK = [c32("#3d2218"), c32("#5e3622"), c32("#824d2c"), c32("#a6683b"), c32("#c98954")];
  const WOOD = [c32("#8c552b"), c32("#b8793e"), c32("#d9a25e"), c32("#f0ca86"), c32("#fff0c4")];
  const RING = c32("#7d4822");
  const ROPE = [c32("#664420"), c32("#946830"), c32("#c4944d"), c32("#e8c378"), c32("#fff0b5")];
  const W = c32("#ffffff");
  const YL = c32("#ffe885");

  const OX = 40, OY = 56;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  // Logs run along the Y axis so bright circular cut end-faces point toward viewer-left-front (+y)
  function drawLog(cx, cz, y0, y1, r, glint, stub, id) {
    const aSteps = Math.ceil(r * 7.5);
    for (let y = y0; y <= y1; y += 0.7) {
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const nx = Math.cos(a), nz = Math.sin(a);
        if (nx < -0.35 && nz < -0.25) continue;
        const x = cx + nx * r, z = cz + nz * r;
        const [sx, sy] = iso(x, y, z);
        const groove = Math.sin(a * 7 + y * 0.14) > 0.65 ? -0.9 : 0;
        const notch = ((Math.round(y * 1.4) + Math.round(a * 4)) % 11 === 0) ? -0.35 : 0;
        const lit = 2.5 - nx * 0.9 + nz * 1.7 + groove + notch;
        put(sx, sy, x + y + z, BARK[Math.max(0, Math.min(4, Math.floor(lit)))], id);
      }
    }
    // Cute branch knot stub rising off the top log
    if (stub) {
      const sy0 = (y0 + y1) * 0.42;
      for (let h = 0; h <= 6.2; h += 0.55) {
        const rr = 2.4;
        for (let ai = 0; ai < 20; ai++) {
          const a = (ai / 20) * Math.PI * 2;
          const x = cx + Math.cos(a) * rr, y = sy0 + Math.sin(a) * rr, z = cz + r - 0.6 + h;
          const [sx, sy] = iso(x, y, z);
          put(sx, sy, x + y + z, Math.cos(a) < 0 ? BARK[3] : BARK[1], id);
        }
      }
      for (let ix = -2; ix <= 2; ix++) for (let iy = -2; iy <= 2; iy++) {
        if (ix * ix + iy * iy > 5) continue;
        const [sx, sy] = iso(cx + ix, sy0 + iy, cz + r + 5.7);
        put(sx, sy, cx + ix + sy0 + iy + cz + r + 5.7, WOOD[ix < 0 ? 3 : 2], id);
      }
    }
    // Cut end face with concentric tree rings at +y1 facing lower-left viewer
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 0.62) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 0.62) {
        const d = Math.hypot(dx, dz) / r;
        if (d > 1.02) continue;
        const x = cx + dx, z = cz + dz;
        const [sx, sy] = iso(x, y1, z);
        let c;
        if (d > 0.89) c = BARK[0];
        else if (Math.abs(d - 0.42) < 0.085 || Math.abs(d - 0.70) < 0.075 || d < 0.14) c = RING;
        else if (dx > 1 && Math.abs(dz + dx * 0.4) < 0.55 && d > 0.18 && d < 0.78) c = BARK[0];
        else {
          let idx = d < 0.25 ? 2 : (d < 0.62 ? 3 : 2);
          if (dz - dx > 2.5) idx = Math.min(4, idx + 1);
          if (dz < -r * 0.45) idx = Math.max(0, idx - 1);
          c = WOOD[idx];
        }
        const gp = dx - dz * 0.7;
        if (Math.abs(gp - glint) < 1.7) c = WOOD[4];
        if (Math.abs(gp - glint) < 0.65) c = W;
        put(sx, sy, x + y1 + z + 0.5, c, id);
      }
    }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    const pts = [[0, 0, W]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? YL : W;
      pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
    }
    for (const [dx, dy, c] of pts) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const t = (f / N) * Math.PI * 2;
    const sway = Math.sin(t) * 2.1;
    const gp = (f % N) * 1.4 - 22;

    // Triangular 3-log cradle stack
    drawLog(-8.2, 7.6, -18, 15, 8.0, gp + 7, false, 1);
    drawLog(8.2, 7.6, -18, 15, 8.0, gp, false, 2);
    drawLog(0.0, 21.0, -17.5, 16, 8.0, gp - 7, true, 3);

    // Double twisted hemp rope loop hugging waist of the 3-log bundle
    const rCenterZ = 12.1;
    for (const yOff of [-2.2, 2.0]) {
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const tri = 1.0 + 0.13 * Math.sin(a * 3 - Math.PI * 0.5);
        const rx = Math.cos(a) * 16.8 * tri;
        const rz = rCenterZ + Math.sin(a) * 17.5 * tri;
        if (Math.cos(a) < -0.55 && Math.sin(a) < -0.2) continue;
        const twist = Math.floor(i * 0.45) & 1;
        for (let wy = -1; wy <= 1; wy++) {
          const [sx, sy] = iso(rx, yOff + wy * 0.7, rz);
          const ci = wy === -1 ? (twist ? 3 : 2) : (wy === 0 ? (twist ? 2 : 1) : 0);
          put(sx, sy, rx + yOff + rz + 2.2, ROPE[ci], 4);
        }
      }
    }
    // Knot perched on top log ridge
    for (let dz = -2.4; dz <= 2.4; dz += 0.6) {
      for (let dy = -2.4; dy <= 2.4; dy += 0.6) {
        for (let dx = -2.4; dx <= 2.4; dx += 0.6) {
          if (dx * dx + dy * dy + dz * dz > 6.5) continue;
          const [sx, sy] = iso(dx, dy, 29.8 + dz);
          const ci = dx + dy < -1 ? 1 : (dz > 0.5 ? 4 : 2);
          put(sx, sy, dx + dy + 31 + dz, ROPE[ci], 5);
        }
      }
    }
    // Two loose animated swaying twine tails
    for (let k = 0; k < 11; k++) {
      const u = k / 11;
      const [x1, y1] = iso(-1.8 - u * 9 + sway * u, 1 + u * 5.2, 30.0 - u * 2.5 + Math.sin(u * 4) * 1.2);
      put(x1, y1, 45, k < 7 ? ROPE[3] : ROPE[2], 5);
      put(x1, y1 + 1, 44.5, ROPE[1], 5);
      const [x2, y2] = iso(1.8 + u * 9 + sway * u * 0.8, 1 - u * 4.5, 29.5 - u * 2.2 + Math.cos(u * 3) * 1.1);
      put(x2, y2, 44, k < 6 ? ROPE[2] : ROPE[1], 5);
      put(x2, y2 + 1, 43.5, ROPE[0], 5);
    }

    // Internal crease lines & dark silhouette outline
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 2.6) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Crisp sparkle gleam on freshly sawn heartwood
    const s1 = (f + 4) % N;
    if (s1 < 9) star(22, 34, [0, 1, 2, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 20) % N;
    if (s2 < 8) star(32, 56, [0, 1, 2, 2, 1, 1, 0, 0][s2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_wood_log_bundle_iso;
},
function(){
const mat_stone_brick_stack_iso = (() => {
  // 石材ブロック　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#211f30");
  const TOP = [c32("#9aa6bd"), c32("#b8c4d9"), c32("#d6e0f0"), c32("#eef4ff")];
  const LEFT = [c32("#5a637a"), c32("#737f99"), c32("#8f9cb5"), c32("#aab8cf")];
  const RIGHT = [c32("#32374a"), c32("#444b63"), c32("#57607a")];
  const MOSS = [c32("#386644"), c32("#589658"), c32("#8bc96b")];
  const W = c32("#ffffff");
  const CY = c32("#d9f2ff");

  const OX = 40, OY = 56;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }
  function grain(a, b, s) { return ((Math.round(a * 37) + Math.round(b * 91) + s * 19) & 31); }

  function drawBlock(x0, y0, z0, w, d, h, seed, sweep, moss, id) {
    const x1 = x0 + w, y1 = y0 + d, z1 = z0 + h;
    // Left-front face (+y = y1)
    for (let z = z0; z <= z1; z += 0.5) {
      for (let x = x0; x <= x1; x += 0.5) {
        const [sx, sy] = iso(x, y1, z);
        const sp = grain(x, z, seed + 5);
        let idx = z > z1 - 1.3 ? 3 : (z < z0 + 1.5 ? 0 : 2);
        if (sp === 4) idx = Math.max(0, idx - 1);
        if (sp === 15) idx = Math.min(3, idx + 1);
        if (x < x0 + 1.1 && z > z0 + 1 && z < z1 - 1) idx = 3;
        if (x > x1 - 1.0) idx = Math.max(0, idx - 1);
        let c = LEFT[idx];
        // Subtle chiseled crack
        if (seed === 1 && Math.abs(x - (x0 + 6)) < 0.7 && z > z0 + 7 && z < z1 - 2) c = RIGHT[0];
        if (seed === 3 && Math.abs((x - (x0 + 10)) + (z - (z1 - 4)) * 0.6) < 0.6 && z > z0 + 8) c = RIGHT[0];
        if (seed === 1 && x > x0 + 11 && z > z1 - 3.0) c = LEFT[0];
        if (z > z1 - 0.8) c = Math.abs(sx - sweep) < 5 ? W : TOP[3];
        if (moss && x < x0 + 6.5 && z < z0 + 5.8 && (x - x0) * 0.8 + (z - z0) < 6.4) {
          c = MOSS[z > z0 + 3.2 ? 2 : (z > z0 + 1.4 ? 1 : 0)];
        }
        put(sx, sy, x + y1 + z, c, id);
      }
    }
    // Right-front face (+x = x1)
    for (let z = z0; z <= z1; z += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        const [sx, sy] = iso(x1, y, z);
        const sp = grain(y, z, seed + 11);
        let idx = z > z1 - 1.4 ? 2 : (z < z0 + 1.6 ? 0 : 1);
        if (sp === 7) idx = 0;
        if (sp === 21) idx = 2;
        let c = RIGHT[idx];
        if (seed === 2 && Math.abs(y - (y0 + 7)) < 0.6 && z > z0 + 4 && z < z0 + 10) c = OUT;
        if (z > z1 - 0.8) c = Math.abs(sx - sweep) < 5 ? TOP[3] : TOP[1];
        if (y > y1 - 0.8 && z > z1 - 4) c = TOP[2];
        put(sx, sy, x1 + y + z, c, id);
      }
    }
    // Top face (+z = z1)
    for (let y = y0; y <= y1; y += 0.5) {
      for (let x = x0; x <= x1; x += 0.5) {
        const [sx, sy] = iso(x, y, z1);
        const sp = grain(x, y, seed);
        let idx = 2 - (x > x1 - 4 ? 1 : 0) + (sp === 3 ? 1 : 0) - (sp === 9 ? 1 : 0);
        if (x < x0 + 1.3 || y < y0 + 1.3 || y > y1 - 1.3) idx = Math.max(idx, 3);
        let c = TOP[Math.max(0, Math.min(3, idx))];
        if (Math.abs((sx + sy * 0.4) - (sweep + 16)) < 3.2) c = W;
        if ((seed === 1 && y < y0 + 12 && x > x0 + 8) || (seed === 2 && y > y0 + 2 && x < x0 + 10)) {
          c = LEFT[1]; // Ambient occlusion cast from centered top stone
        }
        put(sx, sy, x + y + z1 + 0.1, c, id);
      }
    }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    const pts = [[0, 0, W]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? CY : W;
      pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
    }
    for (const [dx, dy, c] of pts) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const sweep = (f % N) * 2.1 - 12;

    // Two heavy base blocks arranged along the isometric X axis
    drawBlock(-23, -8, 0, 22, 16, 15, 1, sweep + 4, true, 1);
    drawBlock(1, -8, 0, 22, 16, 15, 2, sweep - 12, false, 2);
    // Centered top pyramid block bridging both lower blocks
    drawBlock(-11, -7.5, 15.2, 22, 15.5, 15, 3, sweep - 4, false, 3);

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 2.5) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    const [ax, ay] = iso(-11, 8, 30.2);
    const [bx, by] = iso(11, -7.5, 30.2);
    const [cx, cy] = iso(-23, 8, 15);
    const s1 = (f + 4) % N;
    if (s1 < 10) star(ax, ay, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 26) % N;
    if (s2 < 10) star(bx, by, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 36) % N;
    if (s3 < 9) star(cx, cy, [0, 1, 2, 2, 1, 1, 0, 0, 0][s3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_stone_brick_stack_iso;
},
function(){
const mat_iron_ingot_bar_iso = (() => {
  // 鉄のインゴット　12fps・36コマ（2:1アイソメ立体）
  const S = 80, N = 36;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#1f1e30");
  const TOP = [c32("#727e99"), c32("#93a1bc"), c32("#b6c5de"), c32("#dbe6f7"), c32("#ffffff")];
  const FRONT = [c32("#3d455c"), c32("#55607a"), c32("#717e9b"), c32("#94a3bf"), c32("#c6d4e8")];
  const END = [c32("#262b3d"), c32("#384057"), c32("#4e5975"), c32("#6a7794")];
  const W = c32("#ffffff");
  const ICE = c32("#d9eeff");

  const OX = 40, OY = 50;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    const pts = [[0, 0, W]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? ICE : W;
      pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
    }
    for (const [dx, dy, c] of pts) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px >= 4 && py >= 4 && px < S - 4 && py < S - 4) buf[py * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9);
    const sweep = (f % N) * 1.9 + 14;

    // Classic trapezoidal cast ingot bar oriented along the Y axis
    const bx = 12.0, by = 21.0;
    const tx = 8.0, ty = 16.5;
    const H = 14.2;

    // Top flat trapezoid plateau with recessed foundry stamp cavity
    for (let v = -1; v <= 1; v += 0.025) {
      for (let u = -1; u <= 1; u += 0.04) {
        const x = u * tx, y = v * ty;
        const [sx, sy] = iso(x, y, H);
        const band = (sx + sy * 0.45) - sweep;
        let c;
        if (Math.abs(band) < 2.6) c = W;
        else if (Math.abs(band) < 5.8) c = TOP[3];
        else {
          const lv = 2.7 - u * 0.8 + v * 0.6 + (((Math.round(x) + Math.round(y)) % 11 === 0) ? 0.3 : 0);
          c = TOP[Math.max(0, Math.min(3, Math.floor(lv)))];
        }
        // Recessed foundry stamp rectangle + crisp anvil cross mark
        if (Math.abs(u) < 0.46 && Math.abs(v) < 0.34) {
          if (Math.abs(u) > 0.36 || Math.abs(v) > 0.25) c = (u < 0 || v < 0) ? OUT : TOP[3];
          else if (Math.abs(band) < 2.6) c = TOP[4];
          else if (Math.abs(u) < 0.12 || Math.abs(v) < 0.09) c = TOP[2];
          else c = END[1];
        }
        if (Math.abs(u) > 0.92 || Math.abs(v) > 0.93) {
          c = (Math.abs(band) < 4.5) ? W : (u < 0 || v < 0 ? W : TOP[3]);
        }
        put(sx, sy, x + y + H + 0.15, c);
      }
    }

    // Long right sloped side (+x)
    for (let k = 0; k <= 1; k += 0.03) {
      const z = H * (1 - k);
      const x = tx + (bx - tx) * k;
      const hy = ty + (by - ty) * k;
      for (let v = -1; v <= 1; v += 0.022) {
        const y = v * hy;
        const [sx, sy] = iso(x, y, z);
        const band = (sx + sy * 0.45) - sweep;
        let c;
        if (k < 0.06) c = Math.abs(band) < 5 ? W : TOP[2];
        else if (k > 0.93) c = END[0];
        else if (Math.abs(band) < 2.1) c = FRONT[4];
        else if (Math.abs(band) < 4.8) c = END[3];
        else {
          const lv = 2.5 - k * 1.6 - v * 0.4;
          c = END[Math.max(0, Math.min(2, Math.floor(lv)))];
        }
        if (k > 0.4 && k < 0.55 && Math.abs(v + 0.55) < 0.06) c = END[0]; // subtle forge ding
        put(sx, sy, x + y + z, c);
      }
    }

    // Short front-left sloped end (+y)
    for (let k = 0; k <= 1; k += 0.03) {
      const z = H * (1 - k);
      const y = ty + (by - ty) * k;
      const hx = tx + (bx - tx) * k;
      for (let u = -1; u <= 1; u += 0.035) {
        const x = u * hx;
        const [sx, sy] = iso(x, y, z);
        const band = (sx + sy * 0.45) - sweep;
        let c;
        if (k < 0.06) c = Math.abs(band) < 5 ? W : TOP[3];
        else if (k > 0.93) c = END[0];
        else if (u > 0.91) c = FRONT[4];
        else if (Math.abs(band) < 2.3) c = W;
        else if (Math.abs(band) < 5.0) c = FRONT[4];
        else {
          const lv = 3.1 - k * 2.0 - u * 0.5;
          c = FRONT[Math.max(0, Math.min(3, Math.floor(lv)))];
        }
        put(sx, sy, x + y + z + 0.05, c);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    const [p1x, p1y] = iso(-tx, ty, H);
    const [p2x, p2y] = iso(tx, -ty, H);
    const g1 = (f + 2) % N;
    if (g1 < 9) star(p1x, p1y, [0, 1, 2, 3, 2, 2, 1, 1, 0][g1]);
    const g2 = (f + 18) % N;
    if (g2 < 9) star(p2x, p2y, [0, 1, 2, 3, 2, 2, 1, 1, 0][g2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_iron_ingot_bar_iso;
},
function(){
const mat_copper_ingot_bar_iso = (() => {
  // 銅のインゴット　12fps・36コマ（2:1アイソメ立体）
  const S = 80, N = 36;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#2b1414");
  const TOP = [c32("#bd592c"), c32("#e07c43"), c32("#f5a86a"), c32("#ffd8a3"), c32("#fff6d9")];
  const FRONT = [c32("#7a2d1b"), c32("#a84323"), c32("#cf6234"), c32("#ed8e53"), c32("#ffc98c")];
  const END = [c32("#4a1a18"), c32("#6e291e"), c32("#963d24"), c32("#bd592c")];
  const PATINA = [c32("#3b7366"), c32("#62ad94")];
  const W = c32("#fffcf2");
  const GL = c32("#ffe89c");

  const OX = 40, OY = 50;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; }
  }

  function glint(x, y, r) {
    if (r <= 0) return;
    const pts = [[0, 0, W]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GL : W;
      pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
    }
    for (const [dx, dy, c] of pts) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px >= 4 && py >= 4 && px < S - 4 && py < S - 4) buf[py * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9);
    // Warm copper sheen glides opposite direction from iron bar
    const sweep = 78 - (f % N) * 1.9;

    // Oriented along the X axis (opposite angle from iron ingot!)
    const bx = 21.0, by = 12.0;
    const tx = 16.5, ty = 8.0;
    const H = 14.2;

    // Luminous top copper plateau with dual embossed foundry ridges
    for (let v = -1; v <= 1; v += 0.04) {
      for (let u = -1; u <= 1; u += 0.025) {
        const x = u * tx, y = v * ty;
        const [sx, sy] = iso(x, y, H);
        const band = (sx - sy * 0.45) - sweep + 26;
        let c;
        if (Math.abs(band) < 2.8) c = W;
        else if (Math.abs(band) < 6.4) c = TOP[4];
        else {
          const lv = 3.1 - u * 0.9 + v * 0.5;
          c = TOP[Math.max(0, Math.min(3, Math.floor(lv)))];
        }
        // Signature twin embossed foundry bars across top plateau
        for (const rx of [-0.26, 0.24]) {
          if (Math.abs(u - rx) < 0.11 && Math.abs(v) < 0.62) {
            c = u < rx ? END[0] : (Math.abs(band) < 4.5 ? W : TOP[4]);
          }
        }
        if (Math.abs(u) > 0.93 || Math.abs(v) > 0.92) {
          c = (u < 0 || v < 0) ? W : TOP[3];
        }
        put(sx, sy, x + y + H + 0.15, c);
      }
    }

    // Broad warm left-front copper slope (+y)
    for (let k = 0; k <= 1; k += 0.03) {
      const z = H * (1 - k);
      const y = ty + (by - ty) * k;
      const hx = tx + (bx - tx) * k;
      for (let u = -1; u <= 1; u += 0.022) {
        const x = u * hx;
        const [sx, sy] = iso(x, y, z);
        const band = (sx - sy * 0.45) - sweep + 26;
        let c;
        if (k < 0.06) c = Math.abs(band) < 5 ? W : TOP[4];
        else if (k > 0.93) c = END[0];
        else if (u > 0.93) c = FRONT[4];
        else if (Math.abs(band) < 2.4) c = W;
        else if (Math.abs(band) < 5.2) c = FRONT[4];
        else {
          const lv = 3.2 - k * 2.0 - u * 0.45 + (((Math.round(x * 3) + Math.round(z * 11)) % 23 === 0) ? -0.4 : 0);
          c = FRONT[Math.max(0, Math.min(3, Math.floor(lv)))];
        }
        // Subtle tiny turquoise patina fleck near lower-left foot
        if (k > 0.80 && u < -0.78 && u > -0.88) c = k > 0.88 ? PATINA[0] : PATINA[1];
        put(sx, sy, x + y + z, c);
      }
    }

    // Darker shaded right end slope (+x)
    for (let k = 0; k <= 1; k += 0.03) {
      const z = H * (1 - k);
      const x = tx + (bx - tx) * k;
      const hy = ty + (by - ty) * k;
      for (let v = -1; v <= 1; v += 0.035) {
        const y = v * hy;
        const [sx, sy] = iso(x, y, z);
        const band = (sx - sy * 0.45) - sweep + 26;
        let c;
        if (k < 0.06) c = TOP[2];
        else if (k > 0.93) c = END[0];
        else if (Math.abs(band) < 2.0) c = FRONT[3];
        else c = END[Math.max(0, Math.min(2, Math.floor(2.3 - k * 1.5)))];
        if (k > 0.78 && v < -0.58) c = PATINA[0];
        put(sx, sy, x + y + z + 0.05, c);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    const [g1x, g1y] = iso(tx, ty, H);
    const [g2x, g2y] = iso(-tx, -ty, H);
    const p1 = (f + 8) % N;
    if (p1 < 10) glint(g1x, g1y, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][p1]);
    const p2 = (f + 26) % N;
    if (p2 < 9) glint(g2x, g2y, [0, 1, 2, 3, 2, 1, 1, 0, 0][p2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_copper_ingot_bar_iso;
},
function(){
const mat_cotton_boll_iso = (() => {
  // ふわふわ綿花　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);
  const ink = new Uint32Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#2b2130");
  const FLUFF_OUT = c32("#5b617d");
  const STEM = [c32("#3b2218"), c32("#613924"), c32("#8c5736"), c32("#b87c50")];
  const POD = [c32("#3d2219"), c32("#6b3f29"), c32("#99603c"), c32("#c78b5c"), c32("#e3b384")];
  const FLUFF = [c32("#9aa6c2"), c32("#c2cde0"), c32("#e0e7f5"), c32("#f3f6fc"), c32("#ffffff")];
  const W = c32("#ffffff");

  const OX = 40, OY = 63;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id, lc) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; ink[i] = lc; }
  }

  // Fast analytic ray-sphere intersection in 2:1 iso coordinates (ray dir = 1,1,1)
  function rayBall(cx, cy, cz, r, id) {
    const [bx, by] = iso(cx, cy, cz);
    const rr = r * 1.415 + 1;
    const ry = r * 1.225 + 1;
    const xa = Math.max(4, Math.floor(bx - rr)), xb = Math.min(S - 5, Math.ceil(bx + rr));
    const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(S - 5, Math.ceil(by + ry));
    const invR2 = 1 / (r * r);
    const A = 3 * invR2;
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.5 - OY;
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX;
        const ox = sy + sx * 0.5 - cx;
        const oy = sy - sx * 0.5 - cy;
        const oz = -cz;
        const B = (ox + oy + oz) * invR2;
        const C = (ox * ox + oy * oy + oz * oz) * invR2 - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = ox + cx + oy + cy + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = (ox + s) / r, ny = (oy + s) / r, nz = (oz + s) / r;
        let lit = 0.42 - 0.36 * nx + 0.38 * ny + 0.54 * nz;
        if (((x + y) % 5) === 0 && lit < 0.72) lit -= 0.08;
        dep[i] = dv;
        col[i] = FLUFF[Math.max(0, Math.min(4, Math.floor(lit * 4.5)))];
        pid[i] = id;
        ink[i] = FLUFF_OUT;
      }
    }
  }

  function drawBract(az, len, wid, id) {
    const ca = Math.cos(az), sa = Math.sin(az);
    const tx = -sa, ty = ca;
    const nu = Math.ceil(len * 1.9);
    const nv = Math.ceil(wid * 1.9);
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const hw = wid * Math.pow(1 - u, 0.72) * Math.sin(Math.pow(u, 0.42) * Math.PI * 0.88);
      const rDist = 3.2 + Math.sin(u * Math.PI * 0.72) * 19.6;
      const z = 14.2 + u * len * 1.06 - u * u * 2.2;
      for (let iv = -nv; iv <= nv; iv++) {
        const v = nv ? iv / nv : 0;
        const w = v * hw;
        const x = ca * rDist + tx * w;
        const y = sa * rDist + ty * w;
        const [sx, sy] = iso(x, y, z);
        let idx = 2.3 - Math.abs(v) * 0.8 + (ca < 0 ? 0.5 : -0.4) + u * 0.4;
        if (Math.abs(v) < 0.16 && u > 0.2) idx -= 1.0;
        if (ca + sa < -0.2) idx -= 0.6;
        put(sx, sy, x + y + z, POD[Math.max(0, Math.min(4, Math.floor(idx)))], id, OUT);
      }
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0); ink.fill(0);
    const t = (f / N) * Math.PI * 2;
    const swayX = Math.sin(t) * 1.7;
    const swayY = Math.cos(t) * 0.65;
    const bob = Math.sin(t * 2) * 0.7;

    // 1. Curved dried cotton stem
    for (let z = 0; z <= 16; z += 0.55) {
      const k = z / 16;
      const cx = Math.sin(k * 1.4) * 2.0;
      const r = 2.8 - k * 0.4;
      for (let ai = 0; ai < 20; ai++) {
        const a = (ai / 20) * Math.PI * 2;
        const x = cx + Math.cos(a) * r, y = Math.sin(a) * r;
        const [sx, sy] = iso(x, y, z);
        const si = Math.cos(a) < -0.35 ? 3 : (Math.cos(a) < 0.2 ? 2 : (Math.cos(a) < 0.65 ? 1 : 0));
        put(sx, sy, x + y + z, STEM[si], 1, OUT);
      }
    }

    // 2. Plump cloud cluster of 6 analytic 3D cotton lobes (super fast!)
    rayBall(-8.8 + swayX * 0.7, 6.8 + swayY, 30.5 + bob * 0.6, 11.2, 2);
    rayBall(8.8 + swayX * 0.7, -6.8 + swayY, 30.5 + bob * 0.6, 11.2, 3);
    rayBall(-4.8 + swayX * 0.8, -7.8 + swayY, 33.5 + bob * 0.7, 10.4, 4);
    rayBall(5.8 + swayX * 0.8, 7.6 + swayY, 29.5 + bob * 0.5, 10.6, 5);
    rayBall(swayX, swayY, 39.8 + bob, 11.5, 6);
    rayBall(swayX * 0.5, swayY * 0.5, 26.8 + bob * 0.4, 11.2, 7);

    // 3. Woody cracked calyx bracts cupping the cotton cloud in 3D
    const bracts = [-2.25, -0.75, 0.35, 1.55, 2.75];
    for (let i = 0; i < bracts.length; i++) {
      drawBract(bracts[i] + swayX * 0.015, 23.0, 5.8, 20 + i);
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 3.2) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Floating tiny cotton fuzz wisps drifting gently upward
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 24) % N;
      if (p < 26) {
        const wy = Math.round(18 - p * 0.42);
        const wx = Math.round((i === 0 ? 18 : 61) + Math.sin(p * 0.35 + i) * 3.5);
        if (wx >= 4 && wy >= 4 && wx < S - 4 && wy < S - 4) {
          buf[wy * S + wx] = p < 18 ? W : FLUFF[2];
          if (p > 4 && p < 16) buf[wy * S + wx + 1] = FLUFF[3];
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_cotton_boll_iso;
},
function(){
const mat_leather_roll_iso = (() => {
  // 革のロール　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#261518");
  const HIDE = [c32("#4d2519"), c32("#783a22"), c32("#a6572f"), c32("#cf7b44"), c32("#eba66b"), c32("#ffd49e")];
  const SUEDE = [c32("#59311e"), c32("#8c5230"), c32("#bf7b49"), c32("#e0a66e"), c32("#f5ce98")];
  const STITCH = c32("#f7dc9c");
  const CORD = [c32("#38231c"), c32("#5e3c2c"), c32("#8c5e42"), c32("#ba8862")];
  const BRASS = [c32("#7a4a16"), c32("#bd7c24"), c32("#ebba42"), c32("#fff29e")];
  const W = c32("#ffffff");

  const OX = 40, OY = 52;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const t = (f / N) * Math.PI * 2;
    const sway = Math.sin(t) * 2.0;
    const gleam = (f % N) * 1.15 - 24;

    // Horizontal rolled leather cylinder aligned along X axis so spiral coil faces viewer-right (+x)
    const x0 = -20.5, x1 = 20.5, R = 13.4, CZ = 13.5;
    const aSteps = 96;
    for (let x = x0; x <= x1; x += 0.55) {
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ny = Math.cos(a), nz = Math.sin(a);
        const y = ny * R, z = CZ + nz * R;
        if (y < -R * 0.15 && nz < -0.25) continue;
        const [sx, sy] = iso(x, y, z);
        let lit = 0.44 + 0.34 * ny + 0.54 * nz;
        if (((Math.round(x * 3) + Math.round(a * 11)) & 15) === 0 && lit > 0.38) lit -= 0.04;
        const onSheen = Math.abs(x - gleam) < 3.6 && nz > 0.25 && ny > -0.25;
        if (onSheen) lit += 0.26;
        let idx = Math.max(1, Math.min(5, Math.floor(lit * 5.2)));
        if (nz < -0.35 || (ny < -0.4 && nz < 0.1)) idx = 0;
        if (onSheen && nz > 0.55 && nz < 0.85) idx = 5;
        let c = HIDE[idx];
        // Curled overlapping hide flap seam + dashed cream saddle-stitching running along front
        if (Math.abs(a - 0.18) < 0.08 && x < x1 - 4) c = HIDE[0];
        if (Math.abs(a - 0.36) < 0.06 && x < x1 - 4 && (Math.floor((x + 25) * 0.7) % 2 === 0)) c = STITCH;
        put(sx, sy, x + y + z, c, 1);
      }
    }

    // Archimedean spiral rolled leather coil face on +x end!
    for (let dz = -Math.ceil(R); dz <= Math.ceil(R); dz += 0.45) {
      for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy += 0.45) {
        const r = Math.hypot(dy, dz) / R;
        if (r > 1.02) continue;
        const [sx, sy] = iso(x1, dy, CZ + dz);
        let c;
        if (r > 0.91) c = HIDE[0];
        else if (r < 0.14) c = OUT;
        else {
          const a = Math.atan2(dz, dy);
          let sp = (r * 3.8 + a / (Math.PI * 2)) % 1;
          if (sp < 0) sp += 1;
          if (sp < 0.24) c = HIDE[0];
          else if (sp < 0.42) c = SUEDE[1];
          else if (sp < 0.78) c = SUEDE[dz > 0 ? 3 : 2];
          else c = SUEDE[4];
        }
        put(sx, sy, x1 + dy + CZ + dz + 0.35, c, 1);
      }
    }

    // Wrapped leather tie strap around left-middle of cylinder
    const sx0 = -4.2;
    for (let dx = -2.2; dx <= 2.2; dx += 0.55) {
      for (let ai = 0; ai < 110; ai++) {
        const a = (ai / 110) * Math.PI * 2;
        const ny = Math.cos(a), nz = Math.sin(a);
        const rr = R + 0.8;
        const y = ny * rr, z = CZ + nz * rr;
        if (y < -rr * 0.2 && nz < -0.2) continue;
        const [sx, sy] = iso(sx0 + dx, y, z);
        const ci = dx < -0.8 ? 3 : (dx < 0.6 ? 2 : (nz > 0 ? 1 : 0));
        put(sx, sy, sx0 + dx + y + z + 1.0, CORD[ci], 2);
      }
    }

    // Brass square buckle clasp on front-upper curve of strap
    const bx = sx0, by = R + 1.3, bz = CZ + 3.2;
    for (let dz = -3.0; dz <= 3.0; dz += 0.6) {
      for (let dx = -3.0; dx <= 3.0; dx += 0.6) {
        const rim = Math.abs(dx) > 1.8 || Math.abs(dz) > 1.8;
        const pin = Math.abs(dx) < 0.6 && dz > -0.2 && dz < 2.2;
        if (!rim && !pin) continue;
        const [sx, sy] = iso(bx + dx, by, bz + dz);
        const ci = dz - dx > 0 ? 3 : (dz > 0 ? 2 : 0);
        put(sx, sy, bx + dx + by + bz + dz + 2.0, BRASS[ci], 3);
      }
    }
    // Loose swaying leather strap tail hanging downward from buckle
    for (let k = 0; k < 12; k++) {
      const u = k / 12;
      for (let w = -1.1; w <= 1.1; w += 0.55) {
        const [sx, sy] = iso(bx + w + sway * u * 1.15, by + 0.4 + u * 2.2, bz - 3.6 - u * 10.5);
        put(sx, sy, 40, w < 0 ? CORD[2] : CORD[0], 4);
      }
    }

    // Internal creases & dark silhouette outline
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 1.8) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Crisp buckle sparkle star
    const sp = (f + 10) % N;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      const [gx, gy] = iso(bx - 1.5, by, bz + 1.5);
      const px0 = Math.round(gx), py0 = Math.round(gy);
      buf[py0 * S + px0] = W;
      for (let k = 1; k <= r; k++) {
        buf[py0 * S + (px0 - k)] = BRASS[3];
        buf[py0 * S + (px0 + k)] = BRASS[3];
        buf[(py0 - k) * S + px0] = BRASS[3];
        buf[(py0 + k) * S + px0] = BRASS[3];
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_leather_roll_iso;
},
function(){
const mat_glass_bottle_empty_iso = (() => {
  // 空のガラス瓶　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#1f2238");
  const CORK = [c32("#5c331b"), c32("#8c5228"), c32("#ba783d"), c32("#de9e5c"), c32("#f5c787")];
  const GLASS = [c32("#486d94"), c32("#6e9ec2"), c32("#9ecae3"), c32("#cbe9f7"), c32("#e9f8ff"), c32("#ffffff")];
  const CORK_IN = [c32("#6d626e"), c32("#9c8575")];
  const W = c32("#ffffff");
  const CY = c32("#d4f5ff");

  const OX = 40, OY = 64;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    const pts = [[0, 0, W]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? CY : W;
      pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
    }
    for (const [dx, dy, c] of pts) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const shimmer = Math.sin((f / N) * Math.PI * 2) * 0.22;

    // 1. Hollow inner glass floor ellipse showing empty transparency inside the round flask
    for (let iy = -14; iy <= 14; iy++) {
      for (let ix = -14; ix <= 14; ix++) {
        const d = Math.hypot(ix, iy);
        if (d > 13.5) continue;
        const [sx, sy] = iso(ix, iy, 2.2);
        const c = d > 10.6 ? GLASS[1] : (d > 6.5 ? GLASS[2] : GLASS[3]);
        put(sx, sy, ix + iy + 2.2, c, 1);
      }
    }

    // 2. Round bulbous empty glass belly (lathed 3D profile)
    const bellyZ0 = 0, bellyZ1 = 35;
    for (let z = bellyZ0; z <= bellyZ1; z += 0.5) {
      const v = (z - 16.5) / 18.0;
      const r = v < 1.0 ? Math.max(7.2, 20.8 * Math.sqrt(Math.max(0, 1 - v * v * 0.90))) : 7.2;
      const aSteps = Math.max(48, Math.ceil(r * 10));
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        const [sx, sy] = iso(x, y, z);
        const side = (x - y) / (r * 1.414); // -1 left .. +1 right
        const front = (x + y) / (r * 1.414);
        if (front < -0.18 && z < 32) continue;

        let c;
        const edge = Math.abs(side) > 0.84;
        const botRim = z < 3.8;
        if (edge || botRim) {
          c = side < 0.1 ? GLASS[1] : GLASS[0];
        } else if (Math.abs(side) > 0.72) {
          c = side < 0 ? GLASS[3] : GLASS[1];
        } else {
          c = z > 24 ? GLASS[4] : (z > 13 ? GLASS[3] : GLASS[2]);
          if (Math.abs(z - 6.8) < 1.1 && Math.abs(side) < 0.58) c = GLASS[1];
        }

        // Animated bold curved upper-left specular reflection arc!
        const specA = 2.08 + shimmer;
        let dA = a - specA;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        if (z > 12 && z < 30 && Math.abs(dA) < 0.30) c = W;
        else if (z > 10 && z < 31 && Math.abs(dA) < 0.44 && c !== GLASS[0]) c = GLASS[4];

        // Small crisp dot glint below arc
        if (z > 6.5 && z < 9.5 && Math.abs(dA) < 0.16) c = W;

        // Secondary soft bounce gleam on lower-right curve
        let dB = a - (-0.28 + shimmer * 0.5);
        while (dB > Math.PI) dB -= Math.PI * 2;
        while (dB < -Math.PI) dB += Math.PI * 2;
        if (z > 8 && z < 19 && Math.abs(dB) < 0.28) c = GLASS[4];

        put(sx, sy, x + y + z, c, 2);
      }
    }

    // 3. Glass neck cylinder + lower cork visible faintly through glass
    for (let z = 34.0; z <= 45.0; z += 0.55) {
      const r = z > 42.2 ? 9.6 : 7.3;
      const aSteps = 56;
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        if (x + y < -r * 0.2 && z < 43) continue;
        const [sx, sy] = iso(x, y, z);
        const side = (x - y) / (r * 1.414);
        let c;
        if (z > 42.6) c = side < 0.2 ? W : GLASS[2];
        else if (Math.abs(side) > 0.78) c = side < 0 ? GLASS[1] : GLASS[0];
        else if (z > 39.2 && z < 42.2) c = side < 0 ? CORK_IN[1] : CORK_IN[0];
        else c = side < -0.35 ? GLASS[5] : (side < 0.25 ? GLASS[3] : GLASS[2]);
        put(sx, sy, x + y + z, c, 3);
      }
    }

    // 4. Tapered cork stopper seated inside flared neck lip
    for (let z = 43.2; z <= 52.8; z += 0.55) {
      const k = (z - 43.2) / 9.6;
      const r = 6.2 + k * 2.0;
      const aSteps = 56;
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        if (x + y < -r * 0.15 && z < 52) continue;
        const [sx, sy] = iso(x, y, z);
        const pore = ((Math.round(a * 13) + Math.round(z * 5)) % 13 === 0) ? -1.1 : 0;
        const lit = 2.6 - ca * 0.9 + sa * 1.2 + pore;
        put(sx, sy, x + y + z, CORK[Math.max(0, Math.min(4, Math.floor(lit)))], 4);
      }
    }
    for (let iy = -8; iy <= 8; iy++) {
      for (let ix = -8; ix <= 8; ix++) {
        if (Math.hypot(ix, iy) > 8.1) continue;
        const [sx, sy] = iso(ix, iy, 52.9);
        const pore = ((Math.round(ix * 7) + Math.round(iy * 11)) % 11 === 0) ? -1 : 0;
        const ci = Math.max(1, Math.min(4, (ix - iy < 0 ? 4 : 3) + pore));
        put(sx, sy, ix + iy + 53.0, CORK[ci], 4);
      }
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 3.2) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    const s1 = (f + 4) % N;
    if (s1 < 10) star(22, 34, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 26) % N;
    if (s2 < 10) star(56, 56, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 16) % N;
    if (s3 < 8) star(49, 20, [0, 1, 2, 2, 1, 1, 0, 0][s3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_glass_bottle_empty_iso;
}
]);
