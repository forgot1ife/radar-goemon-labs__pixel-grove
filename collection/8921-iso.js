window.pixelBatch("8921-iso",[
function(){
const fx_fire_ring_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#361220"),
    dk: abgr("#7d1a26"),
    red: abgr("#c92a2a"),
    org: abgr("#f26419"),
    amb: abgr("#ffa324"),
    yel: abgr("#ffe156"),
    wht: abgr("#fffbe0"),
    emb: abgr("#ffd452")
  };

  const OX = 40;
  const OY = 46;
  const R = 17.2;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function ball(x, y, z, r, shade, tId) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    const x0 = Math.max(3, Math.floor(sx - r));
    const x1 = Math.min(N - 4, Math.ceil(sx + r));
    const y0 = Math.max(3, Math.floor(sy - r));
    const y1 = Math.min(N - 4, Math.ceil(sy + r));
    for (let py = y0; py <= y1; py++) {
      const dy = py - sy;
      for (let px_ = x0; px_ <= x1; px_++) {
        const dx = px_ - sx;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / rr));
        const dv = d + nz * r * 0.65;
        const i = py * N + px_;
        if (dv <= zbuf[i]) continue;
        zbuf[i] = dv;
        tag[i] = tId;
        const l = shade + nz * 0.28 - (dx * 0.22 + dy * 0.28) / Math.max(1, r);
        col[i] = l > 0.94 ? C.wht : l > 0.72 ? C.yel : l > 0.50 ? C.amb : l > 0.28 ? C.org : l > 0.12 ? C.red : C.dk;
      }
    }
  }

  function spark(x, y, z, big) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx);
    const iy = Math.round(sy);
    if (ix < 3 || ix > N - 4 || iy < 3 || iy > N - 4) return;
    const pts = big ? [[0, 0, C.wht], [-1, 0, C.yel], [1, 0, C.yel], [0, -1, C.yel], [0, 1, C.amb]] : [[0, 0, C.emb]];
    for (const [ox, oy, c] of pts) {
      const i = (iy + oy) * N + (ix + ox);
      if (d + 4 > zbuf[i]) {
        zbuf[i] = d + 4;
        col[i] = c;
        tag[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.fill(-1e9);
    col.fill(0);
    tag.fill(0);

    // Base glowing torus vortex ring in 2:1 isometric plane
    const steps = 48;
    for (let s = 0; s < steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const sway = Math.sin(a * 4 - ph * 2) * 1.1;
      const rad = R + sway;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      const wave = 0.5 + 0.5 * Math.sin(a * 3 - ph * 2);
      const baseZ = Math.sin(a * 2 + ph) * 1.4;
      ball(x, y, baseZ, 4.8 + wave * 1.1, 0.20 + wave * 0.18, 1);
      ball(x * 0.94, y * 0.94, baseZ + 1.4, 3.3 + wave * 0.8, 0.58 + wave * 0.12, 1);
    }

    // Swirling flame tongues spiraling upward around the 3D ring
    const tongues = 12;
    for (let k = 0; k < tongues; k++) {
      const baseA = (k / tongues) * Math.PI * 2 + ph;
      const hScale = 12 + 5.5 * Math.sin(k * 2.1 + ph * 2);
      const lean = 0.52;
      for (let j = 0; j < 10; j++) {
        const u = j / 9;
        const ang = baseA - u * lean;
        const rad = R + Math.sin(u * Math.PI * 1.4 + k) * 1.8 - u * 1.6;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        const z = 1.5 + u * hScale;
        const r = (4.8 * (1 - u * 0.65)) + (j === 0 ? 1.0 : 0);
        const shade = (1 - u) * 0.66 + (u < 0.3 ? 0.14 : 0);
        ball(x, y, z, r, shade, 1);
      }
      // Small bright inner flame core swirling opposite side
      const inA = baseA + 0.25;
      ball(Math.cos(inA) * (R - 2.1), Math.sin(inA) * (R - 2.1), 2.2 + 1.8 * Math.sin(k + ph), 2.6, 0.78, 1);
    }

    // Low outer lick wisps around bottom perimeter
    for (let m = 0; m < 8; m++) {
      const a = (m / 8) * Math.PI * 2 + ph * 0.5;
      const u = ((f + m * 3) % F) / F;
      const r = R + 3.2 + Math.sin(u * Math.PI) * 2.0;
      ball(Math.cos(a) * r, Math.sin(a) * r, 1 + u * 6, 2.0 * (1 - u * 0.45), 0.30 - u * 0.18, 1);
    }

    // Flying embers & sparks bursting upward around the ring
    for (let e = 0; e < 12; e++) {
      const u = ((f + e * 2.0) % F) / F;
      const a = e * 2.39 + ph + u * 1.0;
      const rad = R + 0.5 + u * 4.5 + Math.sin(e * 3.2) * 2;
      const z = 2 + u * 19;
      spark(Math.cos(a) * rad, Math.sin(a) * rad, z, e % 3 === 0 && u < 0.65);
    }

    // Crisp dark maroon silhouette outline
    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          px[i] = col[i];
        } else {
          const hit = (x > 0 && tag[i - 1] === 1) || (x < N - 1 && tag[i + 1] === 1) ||
                      (y > 0 && tag[i - N] === 1) || (y < N - 1 && tag[i + N] === 1);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_fire_ring_iso;
},
function(){
const fx_ice_shards_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#1b3158"),
    c0: abgr("#2660a4"),
    c1: abgr("#3d92db"),
    c2: abgr("#70c4f8"),
    c3: abgr("#b6ecff"),
    c4: abgr("#ffffff"),
    gl: abgr("#e6fbff")
  };

  const OX = 40;
  const OY = 42;
  const LX = -0.38, LY = 0.52, LZ = 0.76;

  function proj(v) {
    return [OX + (v[0] - v[1]), OY + (v[0] + v[1]) * 0.5 - v[2], v[0] + v[1] + v[2]];
  }

  function rotZ(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  }

  function rotY(v, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  }

  function tri(a, b, c, id, boost) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    if (nx + ny + nz < 0) {
      nx = -nx; ny = -ny; nz = -nz;
    }
    const len = Math.hypot(nx, ny, nz) || 1;
    const ndl = (nx * LX + ny * LY + nz * LZ) / len + (boost || 0);
    const tone = ndl > 0.78 ? C.c4 : ndl > 0.48 ? C.c3 : ndl > 0.16 ? C.c2 : ndl > -0.18 ? C.c1 : C.c0;

    const p0 = proj(a), p1 = proj(b), p2 = proj(c);
    const x0 = Math.max(2, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const x1 = Math.min(N - 3, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const y0 = Math.max(2, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const y1 = Math.min(N - 3, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    const den = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
    if (Math.abs(den) < 1e-4) return;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const w0 = ((p1[1] - p2[1]) * (x - p2[0]) + (p2[0] - p1[0]) * (y - p2[1])) / den;
        const w1 = ((p2[1] - p0[1]) * (x - p2[0]) + (p0[0] - p2[0]) * (y - p2[1])) / den;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        const d = w0 * p0[2] + w1 * p1[2] + w2 * p2[2];
        const i = y * N + x;
        if (d > zbuf[i]) {
          zbuf[i] = d;
          col[i] = tone;
          oid[i] = id;
        }
      }
    }
  }

  function crystal(pos, yaw, pitch, r, h, sides, id, boost) {
    const ring = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      const v = rotZ(rotY([Math.cos(a) * r, Math.sin(a) * r, 0], pitch), yaw);
      ring.push([v[0] + pos[0], v[1] + pos[1], v[2] + pos[2]]);
    }
    const tv = rotZ(rotY([0, 0, h], pitch), yaw);
    const bv = rotZ(rotY([0, 0, -h], pitch), yaw);
    const top = [tv[0] + pos[0], tv[1] + pos[1], tv[2] + pos[2]];
    const bot = [bv[0] + pos[0], bv[1] + pos[1], bv[2] + pos[2]];
    for (let k = 0; k < sides; k++) {
      const n = (k + 1) % sides;
      tri(ring[k], ring[n], top, id, boost);
      tri(ring[n], ring[k], bot, id, boost - 0.08);
    }
  }

  function sparkle(x, y, z, size) {
    const p = proj([x, y, z]);
    const ix = Math.round(p[0]), iy = Math.round(p[1]);
    for (let k = -size; k <= size; k++) {
      const c = Math.abs(k) === size ? C.c3 : C.c4;
      if (ix + k >= 2 && ix + k < N - 2 && iy >= 2 && iy < N - 2) {
        const i = iy * N + ix + k;
        if (p[2] + 3 > zbuf[i]) { zbuf[i] = p[2] + 3; col[i] = c; }
      }
      if (iy + k >= 2 && iy + k < N - 2 && ix >= 2 && ix < N - 2) {
        const i = (iy + k) * N + ix;
        if (p[2] + 3 > zbuf[i]) { zbuf[i] = p[2] + 3; col[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.fill(-1e9);
    col.fill(0);
    oid.fill(0);

    // Central faceted hexagonal double-pyramid ice core
    const bob = Math.sin(ph) * 1.8;
    crystal([0, 0, bob], ph, Math.sin(ph) * 0.14, 9.5, 16.5, 6, 1, 0.14);

    // Diagonal collar crystal belt reinforcing hex sparkle silhouette
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + ph * 0.5;
      const dist = 14.5 + Math.sin(ph * 2 + k * 1.3) * 1.8;
      const cz = Math.sin(a * 2 + ph) * 4.5 + bob * 0.4;
      crystal([Math.cos(a) * dist, Math.sin(a) * dist, cz], a, Math.PI * 0.48, 3.2, 7.6, 4, 2 + k, 0.16);
    }

    // Secondary floating diamond ice chips between main shards
    for (let m = 0; m < 6; m++) {
      const a = (m / 6) * Math.PI * 2 + Math.PI / 6 - ph * 0.5;
      const dist = 11.2 + Math.cos(ph + m) * 1.4;
      const cz = (m % 2 === 0 ? 1 : -1) * (8.5 + Math.sin(ph + m) * 2.0);
      crystal([Math.cos(a) * dist, Math.sin(a) * dist, cz], a + ph, 0.65, 2.0, 4.0, 4, 10 + m, 0.25);
    }

    // Crisp glinting frost star bursts
    const sIdx = Math.floor(f / 4);
    for (let s = 0; s < 3; s++) {
      const k = (sIdx + s * 2) % 6;
      const a = (k / 6) * Math.PI * 2 + ph * 0.5;
      const r = (f % 4 === 1 || f % 4 === 2) ? 2 : 1;
      sparkle(Math.cos(a) * 18.5, Math.sin(a) * 18.5, Math.sin(a + ph) * 5, r);
    }

    // 1px crisp outline & subtle seam separation between overlapping crystals
    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let outC = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            const dirs = [i - 1, i + 1, i - N, i + N];
            for (let k = 0; k < 4; k++) {
              const j = dirs[k];
              if (oid[j] && oid[j] !== oid[i] && zbuf[j] > zbuf[i] + 5) {
                outC = C.c0;
                break;
              }
            }
          }
          px[i] = outC;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_ice_shards_iso;
},
function(){
const fx_thunder_bolt_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#201c34"),
    cl0: abgr("#3b4166"),
    cl1: abgr("#58618c"),
    cl2: abgr("#7e8cb5"),
    cl3: abgr("#a8b6d9"),
    clGlow: abgr("#c9a959"),
    bOut: abgr("#a8580e"),
    bAmb: abgr("#ff9f1c"),
    bYel: abgr("#ffe94a"),
    bWht: abgr("#ffffff"),
    gDk: abgr("#d97814")
  };

  const OX = 40;
  const OY = 56;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function cloudBall(x, y, z, r) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    const x0 = Math.max(3, Math.floor(sx - r));
    const x1 = Math.min(N - 4, Math.ceil(sx + r));
    const y0 = Math.max(3, Math.floor(sy - r));
    const y1 = Math.min(N - 4, Math.ceil(sy + r));
    for (let py = y0; py <= y1; py++) {
      const dy = py - sy;
      for (let px_ = x0; px_ <= x1; px_++) {
        const dx = px_ - sx;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / rr));
        const dv = d + nz * r * 0.7;
        const i = py * N + px_;
        if (dv <= zbuf[i]) continue;
        zbuf[i] = dv;
        tag[i] = 1;
        const l = (-dx * 0.42 - dy * 0.58 + nz * r * 0.65) / Math.max(1, r);
        if (dy > r * 0.42 && Math.abs(dx) < r * 0.72) {
          col[i] = C.clGlow;
        } else {
          col[i] = l > 0.68 ? C.cl3 : l > 0.34 ? C.cl2 : l > -0.05 ? C.cl1 : C.cl0;
        }
      }
    }
  }

  function seg3D(a, b, rad, cCore, cMid, cEdge, zBias) {
    const steps = Math.max(4, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6));
    const zb = zBias === undefined ? 14 : zBias;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const x = a[0] + (b[0] - a[0]) * u;
      const y = a[1] + (b[1] - a[1]) * u;
      const z = a[2] + (b[2] - a[2]) * u;
      const r = rad * (1 - 0.12 * u);
      const [sx, sy, d] = proj(x, y, z);
      const rr = r * r;
      const x0 = Math.max(2, Math.floor(sx - r));
      const x1 = Math.min(N - 3, Math.ceil(sx + r));
      const y0 = Math.max(2, Math.floor(sy - r));
      const y1 = Math.min(N - 3, Math.ceil(sy + r));
      for (let py = y0; py <= y1; py++) {
        for (let px_ = x0; px_ <= x1; px_++) {
          const dist2 = (px_ - sx) * (px_ - sx) + (py - sy) * (py - sy);
          if (dist2 > rr) continue;
          const q = Math.sqrt(dist2) / Math.max(0.5, r);
          const dv = d + zb - q * 2;
          const i = py * N + px_;
          if (dv <= zbuf[i]) continue;
          zbuf[i] = dv;
          tag[i] = 2;
          col[i] = q < 0.42 ? cCore : q < 0.78 ? cMid : cEdge;
        }
      }
    }
  }

  function groundPoly(cx, cy, rOut, rIn, spikes, spin, c1, c2) {
    for (let y = OY - 16; y <= OY + 18; y++) {
      if (y < 2 || y > N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const sx = x - OX;
        const sy = (y - OY) * 2;
        const wx = (sx + sy) * 0.5;
        const wy = (sy - sx) * 0.5;
        const dist = Math.hypot(wx - cx, wy - cy);
        const a = Math.atan2(wy - cy, wx - cx) + spin;
        const wave = Math.abs(Math.cos(a * spikes * 0.5));
        const lim = rIn + (rOut - rIn) * Math.pow(wave, 2.2);
        if (dist > lim) continue;
        const i = y * N + x;
        const dv = wx + wy + 1;
        if (dv <= zbuf[i]) continue;
        zbuf[i] = dv;
        tag[i] = 2;
        col[i] = dist < rIn * 0.72 ? C.bWht : dist < lim * 0.65 ? c1 : c2;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    zbuf.fill(-1e9);
    col.fill(0);
    tag.fill(0);

    // Impact starburst on the 2:1 isometric ground plane
    const rOut = 15.8 + pulse * 3.8;
    const rIn = 5.8 + pulse * 1.6;
    groundPoly(0, 0, rOut, rIn, 8, ph * 0.25, C.bYel, C.bAmb);

    // Secondary jagged shock arcs along isometric floor
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2) + 0.4 + Math.sin(ph + k) * 0.15;
      const u = ((f + k * 6) % F) / F;
      const d0 = 9 + u * 8;
      const d1 = d0 + 6.5;
      seg3D([Math.cos(a) * d0, Math.sin(a) * d0, 0.5], [Math.cos(a) * d1, Math.sin(a) * d1, 1.5], 1.25 * (1 - u * 0.4), C.bWht, C.bYel, C.gDk);
    }

    // Thick 3D zigzag lightning bolt plunging from storm cloud to floor
    const jx = Math.sin(ph * 4) * 2.2;
    const jy = Math.cos(ph * 3) * 1.8;
    const pts = [
      [-1.0, -2.0, 29],
      [-5.5 + jx * 0.5, 4.5, 22],
      [4.5 - jx * 0.4, -3.2 + jy * 0.5, 16],
      [-4.2 + jx * 0.6, 2.5 - jy * 0.4, 8.5],
      [0, 0, 0]
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      seg3D(pts[i], pts[i + 1], 4.0 - i * 0.45 + pulse * 0.6, C.bWht, C.bYel, C.bAmb, i === 0 ? -4 : 10);
    }

    // Branching crackling side forks
    const fork1 = [pts[1], [-12, 9 + jy, 18], [-15 + jx, 12, 11]];
    const fork2 = [pts[2], [11, -8, 13], [14 - jx, -11 + jy, 6]];
    seg3D(fork1[0], fork1[1], 1.9, C.bWht, C.bYel, C.bAmb);
    seg3D(fork1[1], fork1[2], 1.1, C.bWht, C.bYel, C.gDk);
    seg3D(fork2[0], fork2[1], 1.8, C.bWht, C.bYel, C.bAmb);
    seg3D(fork2[1], fork2[2], 1.0, C.bWht, C.bYel, C.gDk);

    // 3D volumetric storm cloud hovering above
    const cb = Math.sin(ph) * 1.0;
    cloudBall(-7.5, -2.5, 33 + cb, 8.2);
    cloudBall(7.5, -3.5, 32 + cb, 7.8);
    cloudBall(-2, -8, 36.5 + cb, 8.6);
    cloudBall(2, 4.5, 32 + cb, 8.0);
    cloudBall(-9.5, 4.5, 30 + cb, 6.4);
    cloudBall(10, 3, 30 + cb, 6.0);
    cloudBall(0, -1, 36.5 + cb, 9.2);

    // Bouncing golden discharge sparks shooting up from impact point
    for (let e = 0; e < 8; e++) {
      const u = ((f + e * 3) % F) / F;
      const a = e * 0.785 + 0.3;
      const rad = 4 + u * 21;
      const z = 14 * u * (1 - u) * 2.4 + 1;
      const p = proj(Math.cos(a) * rad, Math.sin(a) * rad, z);
      const ix = Math.round(p[0]), iy = Math.round(p[1]);
      if (ix >= 3 && ix < N - 3 && iy >= 3 && iy < N - 3) {
        const i = iy * N + ix;
        if (p[2] + 20 > zbuf[i]) {
          zbuf[i] = p[2] + 20;
          col[i] = u < 0.5 ? C.bWht : C.bYel;
          tag[i] = 2;
        }
      }
    }

    // Crisp dual-tone silhouette outline (indigo for cloud, dark amber for lightning)
    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          px[i] = col[i];
        } else {
          let t = 0;
          if (x > 0 && tag[i - 1]) t = Math.max(t, tag[i - 1]);
          if (x < N - 1 && tag[i + 1]) t = Math.max(t, tag[i + 1]);
          if (y > 0 && tag[i - N]) t = Math.max(t, tag[i - N]);
          if (y < N - 1 && tag[i + N]) t = Math.max(t, tag[i + N]);
          if (t === 1) px[i] = C.out;
          else if (t === 2) px[i] = C.bOut;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_thunder_bolt_iso;
},
function(){
const fx_wind_spiral_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#123c37"),
    w0: abgr("#1c7b63"),
    w1: abgr("#2eb58a"),
    w2: abgr("#6ee6b8"),
    w3: abgr("#c9ffeb"),
    w4: abgr("#ffffff"),
    l0: abgr("#3b8a2c"),
    l1: abgr("#76cf45"),
    l2: abgr("#c7f76c")
  };

  const OX = 40;
  const OY = 59;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function ribbonDot(x, y, z, r, nx, ny, bright, tId) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    const x0 = Math.max(3, Math.floor(sx - r));
    const x1 = Math.min(N - 4, Math.ceil(sx + r));
    const y0 = Math.max(3, Math.floor(sy - r));
    const y1 = Math.min(N - 4, Math.ceil(sy + r));
    for (let py = y0; py <= y1; py++) {
      const dy = py - sy;
      for (let px_ = x0; px_ <= x1; px_++) {
        const dx = px_ - sx;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / rr));
        const dv = d + nz * r * 0.7;
        const i = py * N + px_;
        if (dv <= zbuf[i]) continue;
        zbuf[i] = dv;
        tag[i] = tId;
        const l = bright + (-nx * 0.25 + ny * 0.3) + (nz * 0.32 - dy / Math.max(1, r) * 0.22);
        col[i] = l > 0.88 ? C.w4 : l > 0.65 ? C.w3 : l > 0.42 ? C.w2 : l > 0.18 ? C.w1 : C.w0;
      }
    }
  }

  function leaf(x, y, z, ang, tilt) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -3.8; u <= 3.8; u += 0.55) {
      const hw = (1 - Math.abs(u) / 4.1) * 1.9;
      for (let v = -hw; v <= hw; v += 0.55) {
        const wx = x + u * ca - v * sa;
        const wy = y + u * sa + v * ca;
        const wz = z + u * tilt;
        const [sx, sy, d] = proj(wx, wy, wz);
        const ix = Math.round(sx), iy = Math.round(sy);
        if (ix < 3 || ix > N - 4 || iy < 3 || iy > N - 4) continue;
        const i = iy * N + ix;
        if (d + 2 > zbuf[i]) {
          zbuf[i] = d + 2;
          tag[i] = 2;
          col[i] = Math.abs(v) < 0.35 ? C.l2 : u < 0 ? C.l1 : C.l0;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.fill(-1e9);
    col.fill(0);
    tag.fill(0);

    // Three intertwined upward-tapering 3D helical wind ribbons
    for (let s = 0; s < 3; s++) {
      const sOff = (s / 3) * Math.PI * 2;
      const steps = 112;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const ang = u * Math.PI * 4.4 - ph + sOff;
        const rad = 3.4 + Math.pow(u, 0.85) * 13.8;
        const swayX = Math.sin(u * 4 + ph) * 1.1;
        const swayY = Math.cos(u * 3 - ph) * 1.0;
        const x = Math.cos(ang) * rad + swayX;
        const y = Math.sin(ang) * rad + swayY;
        const z = u * 39;
        const fade = Math.sin(u * Math.PI);
        const thick = (1.5 + fade * 2.1) * (s === 0 ? 1.15 : 0.92);
        const bright = (s === 0 ? 0.38 : 0.16) + u * 0.18 + Math.sin(u * Math.PI * 3 + ph) * 0.08;
        ribbonDot(x, y, z, thick, Math.cos(ang), Math.sin(ang), bright, 1);
      }
    }

    // Floating crisp swirling ground wind ring at base
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2 - ph * 1.5;
      if (Math.sin(a * 2 + ph) < -0.2) continue;
      ribbonDot(Math.cos(a) * 9.5, Math.sin(a) * 9.5, 0.5, 1.35, Math.cos(a), Math.sin(a), 0.55, 1);
    }

    // Cute bright-green leaves spiraling upward around the vortex
    for (let l = 0; l < 5; l++) {
      const u = ((f / F) + l / 5) % 1;
      const ang = u * Math.PI * 4.0 - ph + l * 1.25;
      const rad = 6.5 + u * 12.8;
      const z = 4 + u * 35;
      leaf(Math.cos(ang) * rad, Math.sin(ang) * rad, z, ang + Math.PI * 0.5, 0.25 * Math.sin(ang * 2));
    }

    // Crisp deep teal silhouette outline
    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          px[i] = col[i];
        } else {
          const hit = (x > 0 && tag[i - 1]) || (x < N - 1 && tag[i + 1]) ||
                      (y > 0 && tag[i - N]) || (y < N - 1 && tag[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_wind_spiral_iso;
},
function(){
const fx_dust_puff_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#3d4261"),
    s0: abgr("#8d96b3"),
    s1: abgr("#b9c2db"),
    s2: abgr("#e1e7f5"),
    s3: abgr("#fffefe")
  };

  const OX = 40;
  const OY = 48;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function puff(x, y, z, r, id) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    const x0 = Math.max(3, Math.floor(sx - r));
    const x1 = Math.min(N - 4, Math.ceil(sx + r));
    const y0 = Math.max(3, Math.floor(sy - r));
    const y1 = Math.min(N - 4, Math.ceil(sy + r));
    for (let py = y0; py <= y1; py++) {
      const dy = py - sy;
      for (let px_ = x0; px_ <= x1; px_++) {
        const dx = px_ - sx;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / rr));
        const dv = d + nz * r * 0.85;
        const i = py * N + px_;
        if (dv <= zbuf[i]) continue;
        zbuf[i] = dv;
        oid[i] = id;
        const l = (-dx * 0.36 - dy * 0.56 + nz * r * 0.72) / Math.max(1, r);
        col[i] = l > 0.62 ? C.s3 : l > 0.25 ? C.s2 : l > -0.15 ? C.s1 : C.s0;
      }
    }
  }

  const ring = [
    [10.2, 0, 1.2, 8.6, 0.0],
    [-10.2, 0, 1.6, 8.4, 1.1],
    [0, 10.2, 1.4, 9.0, 2.2],
    [0, -10.2, 1.8, 8.6, 3.3],
    [8.0, 8.0, 3.8, 7.8, 0.6],
    [-8.0, 8.0, 4.4, 8.0, 1.8],
    [8.0, -8.0, 4.8, 7.6, 2.9],
    [-8.0, -8.0, 5.2, 7.9, 4.1]
  ];

  const crown = [
    [0, 0, 10.0, 11.8, 0.3],
    [-5.0, -1.8, 15.0, 9.4, 1.7],
    [5.0, -2.5, 13.8, 9.0, 2.8],
    [1, 5.0, 12.2, 8.6, 4.0],
    [-4.2, 5.8, 8.8, 7.6, 5.1]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const breath = 1 + 0.08 * Math.sin(ph);
    zbuf.fill(-1e9);
    col.fill(0);
    oid.fill(0);

    // Billowing outer ring expanding softly in 2:1 isometric plane
    for (let k = 0; k < ring.length; k++) {
      const [x, y, z, r, p] = ring[k];
      const sw = Math.sin(ph + p);
      const ex = breath + sw * 0.09;
      puff(x * ex, y * ex, z + sw * 1.4, r * (0.94 + 0.1 * Math.cos(ph + p)), 1 + k);
    }

    // Upper plump smoke dome swirling slowly
    for (let k = 0; k < crown.length; k++) {
      const [x, y, z, r, p] = crown[k];
      const sw = Math.sin(ph + p);
      puff(x + Math.cos(ph + p) * 1.6, y + Math.sin(ph + p) * 1.3, z + sw * 1.6, r * (0.96 + 0.08 * sw), 10 + k);
    }

    // Animated drifting satellite mini-puffs looping cleanly
    for (let m = 0; m < 4; m++) {
      const u = ((f / F) + m * 0.25) % 1;
      const a = m * (Math.PI / 2) + 0.6 + ph * 0.25;
      const rad = 12.5 + u * 6.0;
      const pz = 5 + u * 13;
      const pr = 4.6 * Math.sin(u * Math.PI) + 1.6;
      puff(Math.cos(a) * rad, Math.sin(a) * rad, pz, pr, 20 + m);
    }

    // Soft internal fold line + crisp outer outline
    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            const j1 = i - 1, j2 = i - N;
            if ((oid[j1] && oid[j1] !== oid[i] && zbuf[j1] > zbuf[i] + 6) ||
                (oid[j2] && oid[j2] !== oid[i] && zbuf[j2] > zbuf[i] + 6)) {
              c = C.s0;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_dust_puff_iso;
},
function(){
const fx_hit_star_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#4c181d"),
    r0: abgr("#a62626"),
    r1: abgr("#e6531c"),
    r2: abgr("#ff9224"),
    r3: abgr("#ffdc4a"),
    r4: abgr("#fffbe0"),
    wht: abgr("#ffffff")
  };

  const OX = 40;
  const OY = 41;
  const LX = -0.35, LY = 0.45, LZ = 0.82;

  function proj(v) {
    return [OX + (v[0] - v[1]), OY + (v[0] + v[1]) * 0.5 - v[2], v[0] + v[1] + v[2]];
  }

  function tri(a, b, c, boost) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const l = Math.hypot(nx, ny, nz) || 1;
    const ndl = (nx * LX + ny * LY + nz * LZ) / l + (boost || 0);
    const tone = ndl > 0.85 ? C.r4 : ndl > 0.55 ? C.r3 : ndl > 0.25 ? C.r2 : ndl > -0.05 ? C.r1 : C.r0;

    const p0 = proj(a), p1 = proj(b), p2 = proj(c);
    const x0 = Math.max(2, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const x1 = Math.min(N - 3, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const y0 = Math.max(2, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const y1 = Math.min(N - 3, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    const den = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
    if (Math.abs(den) < 1e-4) return;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const w0 = ((p1[1] - p2[1]) * (x - p2[0]) + (p2[0] - p1[0]) * (y - p2[1])) / den;
        const w1 = ((p2[1] - p0[1]) * (x - p2[0]) + (p0[0] - p2[0]) * (y - p2[1])) / den;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        const d = w0 * p0[2] + w1 * p1[2] + w2 * p2[2];
        const i = y * N + x;
        if (d > zbuf[i]) {
          zbuf[i] = d;
          col[i] = tone;
          tag[i] = 1;
        }
      }
    }
  }

  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  function spike(dir, len, rad, boost) {
    const d = norm(dir);
    const up = Math.abs(d[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
    const u = norm(cross(d, up));
    const v = cross(d, u);
    const tip = [d[0] * len, d[1] * len, d[2] * len];
    const ring = [];
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2);
      const ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
      ring.push([d[0] * 3 + u[0] * ca + v[0] * sa, d[1] * 3 + u[1] * ca + v[1] * sa, d[2] * 3 + u[2] * ca + v[2] * sa]);
    }
    for (let k = 0; k < 4; k++) {
      tri(ring[k], ring[(k + 1) % 4], tip, boost);
    }
  }

  function coreBall(r) {
    const rr = r * r;
    const x0 = Math.max(2, Math.floor(OX - r));
    const x1 = Math.min(N - 3, Math.ceil(OX + r));
    const y0 = Math.max(2, Math.floor(OY - r));
    const y1 = Math.min(N - 3, Math.ceil(OY + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - OX, dy = y - OY;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr) continue;
        const i = y * N + x;
        const dv = 12 + Math.sqrt(Math.max(0, 1 - d2 / rr)) * 6;
        if (dv > zbuf[i]) {
          zbuf[i] = dv;
          col[i] = d2 < rr * 0.45 ? C.wht : C.r4;
          tag[i] = 1;
        }
      }
    }
  }

  const dirs = [
    [1, 0, 0.25], [-1, 0, 0.25], [0, 1, 0.2], [0, -1, 0.2],
    [0.7, -0.7, 0.85], [-0.7, 0.7, 0.78], [0.7, 0.7, -0.68], [-0.7, -0.7, -0.58],
    [0, 0, 1.0], [0, 0, -1.0]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const pulse = Math.sin(ph);
    zbuf.fill(-1e9);
    col.fill(0);
    tag.fill(0);

    // Expanding 2:1 isometric tilted shockwave ring
    const ringR = 15.5 + (pulse * 0.5 + 0.5) * 5.0;
    for (let s = 0; s < 64; s++) {
      const a = (s / 64) * Math.PI * 2 + ph * 0.4;
      const p = proj([Math.cos(a) * ringR, Math.sin(a) * ringR, -3]);
      const ix = Math.round(p[0]), iy = Math.round(p[1]);
      if (ix >= 3 && ix < N - 3 && iy >= 3 && iy < N - 3) {
        for (const [ox, oy] of [[0, 0], [1, 0], [0, 1]]) {
          const i = (iy + oy) * N + ix + ox;
          if (p[2] - 2 > zbuf[i]) {
            zbuf[i] = p[2] - 2;
            col[i] = (ox === 0 && oy === 0) ? C.r3 : C.r2;
            tag[i] = 1;
          }
        }
      }
    }

    // 10 crisp 3D pyramidal impact spikes radiating in 3D space
    for (let k = 0; k < dirs.length; k++) {
      const baseLen = k % 2 === 0 ? 23.2 : 19.5;
      const len = baseLen + Math.sin(ph * 2 + k * 1.4) * 3.0;
      const rad = k % 2 === 0 ? 5.2 : 4.2;
      spike(dirs[k], len, rad, k % 2 === 0 ? 0.14 : -0.05);
    }

    // Blazing white-yellow central sphere
    coreBall(8.4 + pulse * 1.3);

    // Tiny flying diamond sparks radiating outward
    for (let e = 0; e < 8; e++) {
      const u = ((f / F) + e * 0.125) % 1;
      const d = dirs[e];
      const n = norm(d);
      const dist = 17 + u * 8.5;
      const p = proj([n[0] * dist, n[1] * dist, n[2] * dist]);
      const ix = Math.round(p[0]), iy = Math.round(p[1]);
      if (ix >= 3 && ix < N - 3 && iy >= 3 && iy < N - 3) {
        const i = iy * N + ix;
        if (p[2] + 15 > zbuf[i]) {
          zbuf[i] = p[2] + 15;
          col[i] = u < 0.5 ? C.wht : C.r3;
          tag[i] = 1;
        }
      }
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          px[i] = col[i];
        } else {
          const hit = (x > 0 && tag[i - 1]) || (x < N - 1 && tag[i + 1]) ||
                      (y > 0 && tag[i - N]) || (y < N - 1 && tag[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_hit_star_iso;
},
function(){
const bld_cottage_straw_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#2b1c26"),
    plL: abgr("#f7ead0"), plM: abgr("#ead5b1"), plR: abgr("#c9aa85"), plS: abgr("#a38166"),
    tmL: abgr("#965b36"), tmD: abgr("#5e3621"), tmR: abgr("#422519"),
    th0: abgr("#704218"), th1: abgr("#a66722"), th2: abgr("#d4932f"), th3: abgr("#f2c24b"), th4: abgr("#ffe182"),
    st0: abgr("#64687a"), st1: abgr("#8e92a3"), st2: abgr("#b7bcc9"),
    dr0: abgr("#4d2a19"), dr1: abgr("#784528"), dr2: abgr("#9e5e36"), gld: abgr("#f5cc58"),
    gl0: abgr("#40729e"), gl1: abgr("#75b7e0"), gl2: abgr("#d6f5ff"), wrm: abgr("#ffd466"),
    lf0: abgr("#2b5e2e"), lf1: abgr("#4e943a"), lf2: abgr("#88cc56"),
    sm0: abgr("#aeb6cc"), sm1: abgr("#dde3f2"), sm2: abgr("#ffffff"),
    gr0: abgr("#4e8735"), gr1: abgr("#6eb045"), gr2: abgr("#3d662d")
  };

  const OX = 40;
  const OY = 54;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bufZ, bufC, bufO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bufZ[i]) {
      bufZ[i] = dv;
      bufC[i] = c;
      bufO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.5) {
      for (let y = y0; y <= y1; y += 0.5) {
        put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO, 0);
      }
    }
    for (let x = x0; x <= x1; x += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO, 0);
      }
    }
    for (let y = y0; y <= y1; y += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO, 0);
      }
    }
  }

  function bush(cx, cy, cz, r, id) {
    const [sx, sy, d] = proj(cx, cy, cz);
    const rr = r * r;
    for (let py = Math.floor(sy - r); py <= Math.ceil(sy + r); py++) {
      for (let px_ = Math.floor(sx - r); px_ <= Math.ceil(sx + r); px_++) {
        if (px_ < 2 || px_ > N - 3 || py < 2 || py > N - 3) continue;
        const dx = px_ - sx, dy = py - sy;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / rr));
        const dv = d + nz * r * 0.7;
        const i = py * N + px_;
        if (dv > baseZ[i]) {
          baseZ[i] = dv;
          baseO[i] = id;
          const l = (-dx * 0.35 - dy * 0.55 + nz * r * 0.7) / Math.max(1, r);
          baseC[i] = l > 0.52 ? C.lf2 : l > 0.08 ? C.lf1 : C.lf0;
        }
      }
    }
  }

  // Bake static isometric straw cottage
  baseZ.fill(-1e9);
  baseC.fill(0);
  baseO.fill(0);

  // Subtle grassy isometric ground plinth
  fillBox(-15.5, 15.5, -14.5, 14.5, -1.6, 0,
    (x, y) => ((Math.floor(x) + Math.floor(y)) % 5 === 0 ? C.gr1 : C.gr0),
    () => C.gr2,
    () => C.st0, 1);

  // Stone foundation slab
  fillBox(-13.5, 13.5, -11.5, 11.5, 0, 3,
    () => C.st2,
    (x, y, z) => (Math.floor((x + 20) / 4 + Math.floor(z / 1.5)) % 2 === 0 ? C.st1 : C.st2),
    (x, y, z) => (Math.floor((y + 20) / 4 + Math.floor(z / 1.5)) % 2 === 0 ? C.st0 : C.st1), 2);

  // Cream plaster cottage walls with dark timber beams (ridge along X)
  fillBox(-12.5, 12.5, -10.5, 10.5, 3, 18,
    () => C.plM,
    (x, y, z) => {
      if (Math.abs(x) > 10.9 || z < 4.5 || z > 16.5) return C.tmL;
      const d = Math.hypot(x + 2, z - 9.8);
      if (d < 4.3) {
        if (d > 3.2) return C.tmD;
        if (Math.abs(x + 2) < 0.6 || Math.abs(z - 9.8) < 0.6) return C.tmL;
        return (x + 2) < 0 && (z - 9.8) > 0 ? C.gl2 : ((x + 2) + (z - 9.8) < 0 ? C.gl0 : C.gl1);
      }
      return (Math.floor(x + 20) * 3 + Math.floor(z * 2)) % 13 === 0 ? C.plM : C.plL;
    },
    (x, y, z) => {
      if (Math.abs(y) > 8.9 || z < 4.5 || z > 16.5) return C.tmR;
      // Arched wooden doorway on right wall
      const dy = Math.abs(y + 0.5);
      if (dy < 4.2 && (z < 11.0 || Math.hypot(y + 0.5, z - 11.0) < 4.2)) {
        if (dy > 3.2 || (z >= 11.0 && Math.hypot(y + 0.5, z - 11.0) > 3.2)) return C.tmR;
        if (Math.abs(y + 2.5) < 0.65 && Math.abs(z - 8.2) < 0.65) return C.gld;
        return Math.floor(y * 1.4) % 2 === 0 ? C.dr1 : C.dr0;
      }
      return (Math.floor(y + 20) * 5 + Math.floor(z)) % 11 === 0 ? C.plS : C.plR;
    }, 3);

  // Triangular gable wall on right (+X) face above z=18
  for (let z = 18; z <= 31; z += 0.5) {
    const hw = 10.5 * (1 - (z - 18) / 13.5);
    for (let y = -hw; y <= hw; y += 0.5) {
      let c = (Math.floor(y + 20) + Math.floor(z)) % 9 === 0 ? C.plS : C.plR;
      if (Math.abs(y) > hw - 1.3 || Math.abs(y) < 0.7) c = C.tmR;
      const wd = Math.hypot(y, z - 22.8);
      if (wd < 2.6) c = wd > 1.9 ? C.tmD : C.wrm;
      put3(12.5, y, z, c, 3, baseZ, baseC, baseO, 0);
    }
  }

  // Stone door step on right side
  fillBox(13.5, 16.5, -4.5, 3.5, 0, 1.8, () => C.st2, () => C.st1, () => C.st0, 4);

  // Thick rounded golden thatched roof (overhanging eaves, ridge along X)
  for (let x = -15.5; x <= 15.5; x += 0.45) {
    for (let t = -1; t <= 1; t += 0.032) {
      const y = t * 14.2;
      const curve = Math.pow(Math.abs(t), 1.35);
      const zBase = 32.0 - curve * 14.8;
      const thick = 3.2 + (1 - Math.abs(t)) * 1.4;
      for (let dz = 0; dz <= thick; dz += 0.7) {
        const z = zBase - dz;
        const hash = Math.sin(x * 1.9 + t * 12) * 0.5 + 0.5;
        const tier = Math.floor((1 - Math.abs(t)) * 4.5 + hash * 0.35);
        const side = t >= 0 ? 1 : 0;
        let c;
        if (dz > 1.2) {
          c = C.th0;
        } else if (Math.abs(t) < 0.09) {
          c = Math.floor(x * 0.9 + 20) % 2 === 0 ? C.th4 : C.th3;
        } else if (side) {
          c = tier % 2 === 0 ? (hash > 0.6 ? C.th4 : C.th3) : C.th2;
        } else {
          c = tier % 2 === 0 ? C.th2 : C.th1;
        }
        // Dark eave fringe shadows
        if (Math.abs(t) > 0.88 && (Math.floor(x * 1.6 + 40) % 2 === 0)) c = side ? C.th1 : C.th0;
        if (Math.abs(x) > 14.4 && dz > 0.4) c = C.th1;
        put3(x, y, z, c, 5, baseZ, baseC, baseO, 0.2);
      }
    }
  }

  // Stone chimney tucked into back slope
  fillBox(-10.5, -5.0, -10.0, -4.5, 24, 31.8,
    (x, y) => (Math.hypot(x + 7.75, y + 7.25) < 1.5 ? C.out : C.st2),
    (x, y, z) => (z > 30 ? C.st2 : (Math.floor((x + 12) / 2 + z) % 2 === 0 ? C.st1 : C.st2)),
    (x, y, z) => (z > 30 ? C.st1 : (Math.floor((y + 12) / 2 + z) % 2 === 0 ? C.st0 : C.st1)), 6);

  // Cute round cottage bushes flanking corners
  bush(-12.5, 12.2, 2.2, 4.1, 7);
  bush(-9.0, 13.5, 1.5, 2.9, 7);
  bush(13.8, 10.6, 2.0, 3.8, 8);
  bush(13.5, -10.0, 1.8, 3.4, 8);

  function smokeBall(x, y, z, r) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    for (let py = Math.floor(sy - r); py <= Math.ceil(sy + r); py++) {
      for (let px_ = Math.floor(sx - r); px_ <= Math.ceil(sx + r); px_++) {
        if (px_ < 2 || px_ > N - 3 || py < 2 || py > N - 3) continue;
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > rr) continue;
        const i = py * N + px_;
        if (d + 2 > zbuf[i]) {
          zbuf[i] = d + 2;
          oid[i] = 9;
          col[i] = (-dx - dy) > r * 0.25 ? C.sm2 : dy > r * 0.35 ? C.sm0 : C.sm1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    zbuf.set(baseZ);
    col.set(baseC);
    oid.set(baseO);

    // Gently puffing white chimney smoke rising diagonally
    for (let k = 0; k < 4; k++) {
      const u = ((f / F) + k * 0.25) % 1;
      const sx = -7.8 - u * 2.6 + Math.sin(u * Math.PI * 2 + k) * 0.6;
      const sy = -7.2 - u * 1.2;
      const sz = 32.4 + u * 5.2;
      const sr = 1.6 + Math.sin(u * Math.PI) * 1.7;
      if (sr > 0.9) smokeBall(sx, sy, sz, sr);
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_cottage_straw_iso;
},
function(){
const bld_brick_house_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#251728"),
    bk0: abgr("#6e2c26"), bk1: abgr("#9c4034"), bk2: abgr("#c75a42"), bk3: abgr("#e07c5c"),
    mrt: abgr("#d9c2b0"), mrtD: abgr("#997a6e"),
    rf0: abgr("#1d3257"), rf1: abgr("#2e4f82"), rf2: abgr("#4672ad"), rf3: abgr("#6e9dd4"),
    st0: abgr("#5d6375"), st1: abgr("#8c93a6"), st2: abgr("#bfc6d6"),
    wd0: abgr("#4a291a"), wd1: abgr("#734229"), wd2: abgr("#9c5d38"), gld: abgr("#ffd45c"),
    wn0: abgr("#cc7c24"), wn1: abgr("#ffbd42"), wn2: abgr("#fff2a6"),
    flR: abgr("#eb4d60"), flY: abgr("#ffe04f"), flG: abgr("#46913d"),
    sm0: abgr("#b2b9cf"), sm1: abgr("#e0e6f4"), sm2: abgr("#ffffff"),
    gr0: abgr("#498237"), gr1: abgr("#6ab04a"), gr2: abgr("#39612d")
  };

  const OX = 40;
  const OY = 54;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= baseZ[i]) {
      baseZ[i] = dv;
      baseC[i] = c;
      baseO[i] = id;
    }
  }

  function brick(u, z, shaded) {
    const row = Math.floor(z / 2.2);
    const localZ = z - row * 2.2;
    const off = (row % 2) * 2.4;
    const localU = ((u + off + 40) % 4.8);
    if (localZ < 0.42 || localU < 0.42) return shaded ? C.mrtD : C.mrt;
    const v = (Math.floor((u + off + 40) / 4.8) * 3 + row * 7) % 4;
    if (shaded) return v === 0 ? C.bk0 : C.bk1;
    return v === 0 ? C.bk1 : v === 3 ? C.bk3 : C.bk2;
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) put3(x, y, z1, topFn(x, y, z1), id);
    for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x, y1, z, leftFn(x, y1, z), id);
    for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x1, y, z, rightFn(x1, y, z), id);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Small grassy yard plinth
  fillBox(-15.8, 15.8, -14.8, 14.8, -2.2, 0,
    (x, y) => ((Math.floor(x) + Math.floor(y)) % 4 === 0 ? C.gr1 : C.gr0),
    () => C.gr2, () => C.st0, 1);

  // Stone foundation base
  fillBox(-13.5, 13.5, -11.5, 11.5, 0, 2.8, () => C.st2,
    (x, y, z) => ((Math.floor(x / 4 + z) & 1) ? C.st2 : C.st1),
    (x, y, z) => ((Math.floor(y / 4 + z) & 1) ? C.st1 : C.st0), 2);

  // Main brick walls (left face has glowing glass pane + flower box; right face has door + side pane)
  fillBox(-12.5, 12.5, -10.5, 10.5, 2.8, 19.5,
    () => C.bk2,
    (x, y, z) => {
      // Corner quoins
      if (Math.abs(x) > 10.8) return (Math.floor(z / 2.2) & 1) ? C.st2 : C.st1;
      // Left glowing glass pane with frame
      if (Math.abs(x + 2.5) < 4.2 && z > 8.2 && z < 16.2) {
        if (Math.abs(x + 2.5) > 3.2 || z < 9.1 || z > 15.3) return C.wd1;
        if (Math.abs(x + 2.5) < 0.5 || Math.abs(z - 12.2) < 0.5) return C.wd0;
        return z > 12.5 ? C.wn2 : C.wn1;
      }
      // Small attic trim shadow
      return brick(x, z, false);
    },
    (x, y, z) => {
      if (Math.abs(y) > 8.8) return (Math.floor(z / 2.2) & 1) ? C.st1 : C.st0;
      // Wooden front door
      if (Math.abs(y - 2.0) < 3.6 && z < 13.5) {
        if (Math.abs(y - 2.0) > 2.8 || z > 12.6) return C.wd0;
        if (Math.abs(y - 0.5) < 0.6 && Math.abs(z - 8.0) < 0.6) return C.gld;
        return Math.floor(y * 1.5) % 2 === 0 ? C.wd1 : C.wd2;
      }
      // Right small side glass pane
      if (Math.abs(y + 5.0) < 2.6 && z > 9.5 && z < 15.2) {
        if (Math.abs(y + 5.0) > 1.9 || z < 10.2 || z > 14.5) return C.wd0;
        return C.wn0;
      }
      return brick(y, z, true);
    }, 3);

  // Flower box beneath left-front pane
  fillBox(-7.4, 2.4, 10.5, 13.0, 6.2, 8.2,
    (x, y) => {
      if (y > 11.2 && Math.sin(x * 1.8) > 0.25) return Math.floor(x + 10) % 2 === 0 ? C.flR : C.flY;
      return C.flG;
    },
    () => C.wd2, () => C.wd1, 4);

  // Stone front step
  fillBox(12.5, 15.8, -1.5, 5.5, 0, 1.8, () => C.st2, () => C.st1, () => C.st0, 4);

  // Right gable triangle brick wall
  for (let z = 19.5; z <= 35; z += 0.5) {
    const hw = 10.5 * (1 - (z - 19.5) / 16.0);
    for (let y = -hw; y <= hw; y += 0.5) {
      let c = brick(y, z, true);
      if (Math.hypot(y, z - 24.5) < 2.8) {
        c = Math.hypot(y, z - 24.5) > 2.0 ? C.wd1 : C.wn1;
      }
      put3(12.5, y, z, c, 3);
    }
  }

  // Dark slate-blue pitched tiled roof
  for (let x = -14.8; x <= 14.8; x += 0.45) {
    for (let t = -1; t <= 1; t += 0.032) {
      const y = t * 13.2;
      const z = 36.2 - Math.abs(t) * 18.2;
      const side = t >= 0 ? 1 : 0;
      const row = Math.floor(Math.abs(t) * 7.5);
      const colIdx = Math.floor((x + 20 + (row % 2) * 1.4) / 2.8);
      const seam = ((Math.abs(t) * 7.5) % 1) < 0.14 || (((x + 20 + (row % 2) * 1.4) % 2.8) < 0.25);
      let c;
      if (Math.abs(t) < 0.07) c = C.rf3;
      else if (seam) c = side ? C.rf1 : C.rf0;
      else if (side) c = (colIdx + row) % 3 === 0 ? C.rf3 : C.rf2;
      else c = (colIdx + row) % 3 === 0 ? C.rf2 : C.rf1;
      put3(x, y, z, c, 5, 0.25);
      put3(x, y, z - 0.9, side ? C.rf0 : C.out, 5, 0.1);
    }
  }

  // Tall brick chimney on back roof slope
  fillBox(-10.5, -5.2, -9.8, -4.5, 27, 36.0,
    (x, y) => (Math.hypot(x + 7.85, y + 7.15) < 1.6 ? C.out : C.st2),
    (x, y, z) => (z > 34.2 ? C.st2 : brick(x, z, false)),
    (x, y, z) => (z > 34.2 ? C.st1 : brick(y, z, true)), 6);

  function smoke(x, y, z, r) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    for (let py = Math.floor(sy - r); py <= Math.ceil(sy + r); py++) {
      for (let px_ = Math.floor(sx - r); px_ <= Math.ceil(sx + r); px_++) {
        if (px_ < 2 || px_ > N - 3 || py < 2 || py > N - 3) continue;
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > rr) continue;
        const i = py * N + px_;
        if (d + 2 > zbuf[i]) {
          zbuf[i] = d + 2;
          oid[i] = 9;
          col[i] = (-dx - dy) > r * 0.2 ? C.sm2 : dy > r * 0.35 ? C.sm0 : C.sm1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Subtle warm glass flicker glow
    const glow = Math.sin(ph * 2) > 0.25 ? C.wn2 : C.wn1;
    for (let x = -5.4; x <= 0.4; x += 0.6) {
      for (let z = 12.8; z <= 14.9; z += 0.6) {
        if (Math.abs(x + 2.5) < 0.5) continue;
        const [sx, sy, d] = proj(x, 10.6, z);
        const ix = Math.round(sx), iy = Math.round(sy);
        if (ix >= 2 && ix < N - 2 && iy >= 2 && iy < N - 2) {
          const i = iy * N + ix;
          if (d + 0.5 >= zbuf[i]) col[i] = glow;
        }
      }
    }

    // Drifting chimney smoke puffs
    for (let k = 0; k < 4; k++) {
      const u = ((f / F) + k * 0.25) % 1;
      const sx = -7.8 - u * 2.8 + Math.sin(u * Math.PI * 2 + ph) * 0.7;
      const sy = -7.2 - u * 1.4;
      const sz = 36.8 + u * 6.8;
      smoke(sx, sy, sz, 1.7 + Math.sin(u * Math.PI) * 1.8);
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_brick_house_iso;
},
function(){
const bld_bakery_shop_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#2b1922"),
    wlL: abgr("#fff0d4"), wlM: abgr("#edd2aa"), wlR: abgr("#c9a57d"),
    rf0: abgr("#4a251c"), rf1: abgr("#6e392a"), rf2: abgr("#96523a"), rf3: abgr("#ba6e4e"),
    awR: abgr("#d9363e"), awRD: abgr("#a3212c"), awW: abgr("#fff8ed"), awWD: abgr("#dfd2c0"),
    wd0: abgr("#4d2a1b"), wd1: abgr("#784529"), wd2: abgr("#a6673d"),
    gl0: abgr("#4b3526"), gl1: abgr("#ffe49e"), gl2: abgr("#fff9d6"),
    br0: abgr("#965018"), br1: abgr("#d9842b"), br2: abgr("#f7c259"),
    st0: abgr("#5f6170"), st1: abgr("#8c8f9e"), st2: abgr("#bcc0cc"),
    irn: abgr("#363345"),
    sm0: abgr("#b5bccf"), sm1: abgr("#e1e6f5"), sm2: abgr("#ffffff")
  };

  const OX = 40;
  const OY = 54;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv;
      bC[i] = c;
      bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Sidewalk tile slab
  fillBox(-15.5, 15.5, -14.5, 14.8, -2.2, 0,
    (x, y) => ((Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0 ? C.st2 : C.st1),
    () => C.st1, () => C.st0, 1);

  // Main cream bakery storefront body
  fillBox(-13, 13, -11, 11, 0, 21,
    () => C.wlM,
    (x, y, z) => {
      if (z < 2.2) return C.st1;
      // Wide sunlit display glass pane with bread loaves inside
      if (x > -9.2 && x < 4.5 && z > 3.8 && z < 13.8) {
        if (x < -8.2 || x > 3.5 || z < 4.7 || z > 12.9) return C.wd1;
        // Bread loaves on two shelves
        if (z < 7.8) {
          if (Math.hypot(x + 5.0, z - 6.0) < 2.0) return z > 6.2 ? C.br2 : C.br1;
          if (Math.hypot(x + 0.2, z - 6.0) < 2.0) return z > 6.2 ? C.br2 : C.br1;
          return z < 5.1 ? C.wd2 : C.gl0;
        }
        return (x + z * 0.8) > -0.5 && (x + z * 0.8) < 1.3 ? C.gl2 : C.gl1;
      }
      // Corner bakery door
      if (x >= 5.5 && x < 11.2 && z < 13.2) {
        if (x < 6.3 || x > 10.4 || z > 12.4) return C.wd0;
        if (z > 6.8 && z < 11.2 && x > 7.1 && x < 9.6) return C.gl1;
        return C.wd2;
      }
      if (Math.abs(x) > 11.5) return C.wd1;
      return (Math.floor(x + 15) + Math.floor(z * 1.5)) % 9 === 0 ? C.wlM : C.wlL;
    },
    (x, y, z) => {
      if (z < 2.2) return C.st0;
      if (Math.abs(y) < 3.6 && z > 6.5 && z < 13.0) {
        if (Math.abs(y) > 2.8 || z < 7.3 || z > 12.2) return C.wd0;
        return C.gl1;
      }
      if (Math.abs(y) > 9.5) return C.wd0;
      return (Math.floor(y + 15) + Math.floor(z * 1.5)) % 9 === 0 ? C.wlM : C.wlR;
    }, 2);

  // Red-and-cream striped angled awning over front storefront
  for (let x = -12.6; x <= 12.6; x += 0.45) {
    const stripe = Math.floor((x + 13.2) / 2.8) % 2 === 0;
    for (let t = 0; t <= 1; t += 0.08) {
      const y = 11.0 + t * 5.6;
      const z = 16.5 - t * 3.4;
      put3(x, y, z, stripe ? C.awR : C.awW, 3, baseZ, baseC, baseO, 0.3);
      if (t > 0.88) {
        for (let d = 0; d <= 1.8; d += 0.5) {
          put3(x, y, z - d, stripe ? C.awRD : C.awWD, 3, baseZ, baseC, baseO, 0.3);
        }
      }
    }
  }

  // Right gable wall above z=21
  for (let z = 21; z <= 33; z += 0.5) {
    const hw = 11.0 * (1 - (z - 21) / 12.5);
    for (let y = -hw; y <= hw; y += 0.5) {
      let c = Math.abs(y) > hw - 1.2 ? C.wd0 : C.wlR;
      if (Math.hypot(y, z - 25) < 2.2) c = C.gl1;
      put3(13, y, z, c, 2, baseZ, baseC, baseO);
    }
  }

  // Dark brown shingle pitched roof
  for (let x = -15.2; x <= 15.2; x += 0.45) {
    for (let t = -1; t <= 1; t += 0.032) {
      const y = t * 13.5;
      const z = 34.5 - Math.abs(t) * 14.5;
      const side = t >= 0 ? 1 : 0;
      const row = Math.floor(Math.abs(t) * 6);
      const seam = ((Math.abs(t) * 6) % 1) < 0.15 || (((x + 20 + (row % 2) * 1.4) % 2.8) < 0.28);
      let c = Math.abs(t) < 0.08 ? C.rf3 : seam ? (side ? C.rf1 : C.rf0) : (side ? (row % 2 === 0 ? C.rf3 : C.rf2) : C.rf1);
      put3(x, y, z, c, 4, baseZ, baseC, baseO, 0.2);
      put3(x, y, z - 0.8, C.rf0, 4, baseZ, baseC, baseO, 0.05);
    }
  }

  // Bakery brick oven chimney on back left
  fillBox(-11.0, -5.8, -9.8, -4.6, 26, 34.5,
    (x, y) => (Math.hypot(x + 8.4, y + 7.2) < 1.6 ? C.out : C.st2),
    () => C.rf2, () => C.rf1, 5);

  // Iron hanging sign bracket on front-right corner
  fillBox(13.0, 18.2, 8.8, 9.8, 16.5, 17.5, () => C.irn, () => C.irn, () => C.irn, 6);

  function smoke(x, y, z, r) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    for (let py = Math.floor(sy - r); py <= Math.ceil(sy + r); py++) {
      for (let px_ = Math.floor(sx - r); px_ <= Math.ceil(sx + r); px_++) {
        if (px_ < 2 || px_ > N - 3 || py < 2 || py > N - 3) continue;
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > rr) continue;
        const i = py * N + px_;
        if (d + 2 > zbuf[i]) {
          zbuf[i] = d + 2;
          oid[i] = 9;
          col[i] = (-dx - dy) > r * 0.2 ? C.sm2 : dy > r * 0.35 ? C.sm0 : C.sm1;
        }
      }
    }
  }

  function croissantSign(swing) {
    const cx = 16.5 + swing * 0.5;
    const cy = 9.3 + swing * 0.7;
    // Wooden hanging plaque facing viewer
    for (let u = -3.4; u <= 3.4; u += 0.45) {
      for (let v = -2.8; v <= 2.8; v += 0.45) {
        let c = (Math.abs(u) > 2.6 || Math.abs(v) > 2.0) ? C.wd0 : C.wd2;
        const d = Math.hypot(u * 0.9, (v - 0.3) * 1.2);
        if (d < 1.9 && v < 1.1) c = d < 1.0 ? C.br2 : C.br1;
        put3(cx + u, cy, 12.6 + v, c, 7, zbuf, col, oid, 3.0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Gently swinging croissant shop sign
    croissantSign(Math.sin(ph) * 1.2);

    // Sweet curling steam puffs from bakery oven chimney
    for (let k = 0; k < 4; k++) {
      const u = ((f / F) + k * 0.25) % 1;
      const sx = -8.4 - u * 2.8 + Math.sin(u * Math.PI * 2 + ph) * 0.7;
      const sy = -7.2 - u * 1.4;
      const sz = 35.2 + u * 6.8;
      smoke(sx, sy, sz, 1.7 + Math.sin(u * Math.PI) * 1.8);
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_bakery_shop_iso;
},
function(){
const bld_stone_arch_bridge_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#201c2d"),
    st0: abgr("#4d5266"), st1: abgr("#73798f"), st2: abgr("#9da3b8"), st3: abgr("#c9cfe0"),
    ar0: abgr("#2f3245"),
    cb1: abgr("#8c8d9e"), cb2: abgr("#b6b7c7"),
    wt0: abgr("#1b4f8c"), wt1: abgr("#2b7ec9"), wt2: abgr("#5cb6f0"), wt3: abgr("#d9f6ff"),
    gr0: abgr("#3d7534"), gr1: abgr("#64a647"), gr2: abgr("#9ad468")
  };

  const OX = 40;
  const OY = 47;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    if (d >= bZ[i]) {
      bZ[i] = d;
      bC[i] = c;
      bO[i] = id;
    }
  }

  function stonePat(u, z, shaded) {
    const row = Math.floor(z / 2.6);
    const off = (row % 2) * 2.2;
    const lz = z - row * 2.6;
    const lu = ((u + off + 40) % 4.4);
    if (lz < 0.4 || lu < 0.4) return shaded ? C.st0 : C.st1;
    const k = (Math.floor((u + off + 40) / 4.4) + row * 3) % 3;
    if (shaded) return k === 0 ? C.st0 : k === 1 ? C.st1 : C.st2;
    return k === 0 ? C.st1 : k === 1 ? C.st2 : C.st3;
  }

  function deckZ(x) {
    const t = Math.min(1, Math.abs(x) / 18);
    return 13.5 - t * t * 7.2;
  }

  function archZ(x) {
    if (Math.abs(x) >= 10.2) return -1;
    return Math.sqrt(Math.max(0, 10.2 * 10.2 - x * x)) * 0.9;
  }

  function bush(cx, cy, cz, r, id) {
    const [sx, sy, d] = proj(cx, cy, cz);
    const rr = r * r;
    for (let py = Math.floor(sy - r); py <= Math.ceil(sy + r); py++) {
      for (let px_ = Math.floor(sx - r); px_ <= Math.ceil(sx + r); px_++) {
        if (px_ < 2 || px_ > N - 3 || py < 2 || py > N - 3) continue;
        const dx = px_ - sx, dy = py - sy;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / rr));
        const dv = d + nz * r * 0.7;
        const i = py * N + px_;
        if (dv > baseZ[i]) {
          baseZ[i] = dv;
          baseO[i] = id;
          const l = (-dx * 0.35 - dy * 0.55 + nz * r * 0.7) / Math.max(1, r);
          baseC[i] = l > 0.52 ? C.gr2 : l > 0.08 ? C.gr1 : C.gr0;
        }
      }
    }
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Side river bank walls & green moss strips
  for (let x = -18; x <= 18; x += 0.45) {
    if (Math.abs(x) < 10.8) continue;
    for (let y = -13.5; y <= 13.5; y += 0.45) {
      const zBank = 3.0;
      put3(x, y, zBank, (Math.floor(x) + Math.floor(y)) % 4 === 0 ? C.gr2 : C.gr1, 1, baseZ, baseC, baseO);
      if (Math.abs(y) > 12.8) {
        for (let z = 0; z <= zBank; z += 0.45) put3(x, y, z, C.gr0, 1, baseZ, baseC, baseO);
      }
      if (Math.abs(x) > 17.3) {
        for (let z = 0; z <= zBank; z += 0.45) put3(x, y, z, C.gr0, 1, baseZ, baseC, baseO);
      }
    }
  }

  // Deep isometric river slab edge cut
  for (let x = -11.0; x <= 11.0; x += 0.45) {
    for (let z = -2.6; z <= 0.2; z += 0.45) {
      put3(x, 13.5, z, z < -1.0 ? C.wt0 : C.wt1, 1, baseZ, baseC, baseO);
    }
  }

  // Main curved stone arch bridge body spanning X, opening over Y river channel
  for (let x = -18; x <= 18; x += 0.4) {
    const top = deckZ(x);
    const bot = Math.max(0, archZ(x));
    const onVoussoir = Math.abs(x) < 10.8;
    // Front face (y = +8.5) with crisp stone arch ring
    for (let z = bot; z <= top; z += 0.4) {
      let c;
      if (onVoussoir && z - archZ(x) < 2.0) {
        const ang = Math.atan2(z, x);
        const key = Math.abs(x) < 1.2;
        c = key ? C.st3 : (Math.floor(ang * 4.5) % 2 === 0 ? C.st2 : C.st3);
      } else {
        c = stonePat(x, z, false);
      }
      put3(x, 8.5, z, c, 2, baseZ, baseC, baseO);
    }
    // Arch barrel vault underside receding cleanly into shadow
    if (bot > 0) {
      for (let y = -8.5; y <= 8.5; y += 0.45) {
        put3(x, y, bot, y > 2 ? C.st0 : C.ar0, 2, baseZ, baseC, baseO);
      }
    }
    // Curved cobblestone bridge deck
    for (let y = -8.5; y <= 8.5; y += 0.42) {
      const cb = (Math.floor(x / 2.2) + Math.floor(y / 2.2)) % 2 === 0 ? C.cb2 : C.cb1;
      put3(x, y, top, Math.abs(y) > 7.4 ? C.st3 : cb, 2, baseZ, baseC, baseO);
    }
    // Front & back curved stone parapet walls
    for (const py of [-8.5, -7.4, 7.4, 8.5]) {
      const wallTop = top + 3.2;
      for (let z = top; z <= wallTop; z += 0.45) {
        let c = z > wallTop - 0.85 ? C.st3 : (py < 0 ? C.st1 : stonePat(x, z, py < 0));
        put3(x, py, z, c, 3, baseZ, baseC, baseO);
      }
    }
    // End abutment side face (+X)
    if (x > 17.5) {
      for (let y = -8.5; y <= 8.5; y += 0.45) {
        for (let z = 0; z <= top + 3.2; z += 0.45) {
          put3(x, y, z, stonePat(y, z, true), 2, baseZ, baseC, baseO);
        }
      }
    }
  }

  // Four chunky parapet end cap pillars
  for (const px_ of [-17.4, 17.4]) {
    for (const py_ of [-8.2, 8.2]) {
      const pzTop = deckZ(px_) + 4.8;
      for (let dx = -1.4; dx <= 1.4; dx += 0.45) {
        for (let dy = -1.4; dy <= 1.4; dy += 0.45) {
          for (let z = deckZ(px_); z <= pzTop; z += 0.45) {
            put3(px_ + dx, py_ + dy, z, z > pzTop - 0.9 ? C.st3 : (dy > 0.7 ? C.st2 : C.st1), 4, baseZ, baseC, baseO);
          }
        }
      }
    }
  }

  // Mossy riverside shrubs on both ends
  bush(-14.2, 10.0, 4.8, 3.2, 5);
  bush(14.0, 10.2, 4.6, 3.1, 5);
  bush(-14.2, -10.2, 4.5, 2.9, 6);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const shift = (f / F) * 16;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Animated sparkling blue river water flowing right under the stone arch
    for (let x = -11.2; x <= 11.2; x += 0.42) {
      for (let y = -13.2; y <= 13.5; y += 0.42) {
        const wave = Math.sin((y - shift) * 0.78 + x * 0.35);
        const crest = Math.sin((y - shift * 1.5) * 1.15 - x * 0.65);
        let c = wave > 0.25 ? C.wt2 : wave < -0.55 ? C.wt0 : C.wt1;
        if (crest > 0.86 && Math.abs(x) < 9.5) c = C.wt3;
        put3(x, y, 0.2, c, 1, zbuf, col, oid);
      }
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_arch_bridge_iso;
}
]);
