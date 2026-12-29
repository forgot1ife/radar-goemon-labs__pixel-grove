window.pixelBatch("7231-iso",[
function(){
const microfilm_reader_box_iso = (() => {
  // 画面に映すレトロなマイクロ読取機　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [50, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.dp = o.bc[0] + o.bc[1] + o.bc[2];
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  const cream = ramp("#ded0b4", 0.45), creamDk = ramp("#bfaa8e", 0.48);
  const slot = ramp("#282130", 0.45), metal = ramp("#95a1b8", 0.45);
  const reelMat = ramp("#3b3752", 0.56), reelSpoke = ramp("#7d7899", 0.42);
  const film = ramp("#8f6138", 0.42), filmHi = flat("#c78e52");
  const brass = ramp("#d4a442", 0.40), brassHi = flat("#ffe38a");
  const btnO = ramp("#e86f38", 0.40), btnY = ramp("#f2c84b", 0.40), btnB = ramp("#468bd1", 0.40);
  const ledOn = flat("#5bf08a"), ledOff = flat("#1e5e38");
  const scrDark = flat("#1b3947"), scrMid = flat("#265261"), scrTeal = flat("#3a737f");
  const scrGlow = flat("#64a6a6"), scrLite = flat("#a8d9cc"), scrHi = flat("#e8fff5");
  const lineC = flat("#4f878e"), lineB = flat("#9fe8d4"), white = flat("#fffef7"), ventDk = flat("#251728");

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const scanZ = 16.5 + (t / N) * 16.5;
    const shift = Math.floor(t / 6) % 3;
    const pulse = (t % 18) < 9;
    const fs = t % 6;

    // Rubber feet under base console
    S.grp(() => {
      for (const fx of [-11, 11]) for (const fy of [-9, 13]) S.box(fx, fy, 1.0, 2.6, 2.4, 1.0, slot);
    });

    // Lower console base & sloped front reader deck (faces bottom-left +y)
    S.xpr(-14.5, 14.5, [[-12, 1.8], [16, 1.8], [16, 7.6], [11.5, 11.2], [-12, 11.2]], cream, (x, y, z, nx) => {
      if (nx > 0.7 && z > 3.2 && z < 8.0 && y > -6 && y < 4 && (Math.floor(z) % 2 === 0)) return ventDk;
      return nx > 0.7 ? creamDk : cream;
    });

    // Recessed metal film stage platen across console deck
    S.line_(() => {
      S.box(0, 10.8, 9.6, 10.6, 3.3, 1.0, metal, (x, y) => {
        if (y > 9.4 && y < 12.2) return (Math.floor(x + fs) % 4 === 0) ? filmHi : film;
        if (Math.abs(y - 8.6) < 0.7 || Math.abs(y - 13.0) < 0.7) return (Math.floor(x + fs) % 3 === 0) ? brassHi : metal;
        return metal;
      });
    });

    // Front console tactile buttons, LED, and focus dial knob
    S.line_(() => {
      S.box(-6.0, 16.4, 5.2, 1.8, 1.0, 1.2, btnO);
      S.box(-1.6, 16.4, 5.2, 1.8, 1.0, 1.2, btnY);
      S.box(2.8, 16.4, 5.2, 1.8, 1.0, 1.2, btnB);
      S.box(7.2, 16.4, 5.3, 1.1, 0.9, 1.1, pulse ? ledOn : ledOff);
      S.rot(Rx(Math.PI / 2), [11.0, 16.6, 5.2]);
      S.cyl(11.0, 16.6, 4.0, 6.2, 2.0, 1.8, reelMat);
      S.end();
    });

    // Tall slanted retro hood cabinet with vent louvers on right shadowed wall
    S.xpr(-14.2, 14.2, [[-12.5, 11.0], [5.8, 11.0], [5.8, 35.8], [-3.8, 36.6], [-12.5, 31.2]], cream, (x, y, z, nx, ny) => {
      if (nx > 0.7) return (y > -9 && y < 0 && z > 17 && z < 30 && ((z - 17) % 3.4) < 1.1) ? ventDk : creamDk;
      if (ny > 0.7 && z > 33.0 && z < 34.8 && Math.abs(x) < 5.5) return brass;
      return cream;
    });

    // Hood visor shade framing recessed glowing screen
    S.box(0, 6.8, 34.2, 14.2, 2.2, 1.8, cream);
    S.box(-12.9, 6.6, 23.8, 1.3, 1.8, 10.6, cream);
    S.box(12.9, 6.6, 23.8, 1.3, 1.8, 10.6, creamDk);

    // Recessed glowing microfilm screen with scrolling document columns & light bar
    S.box(0, 6.2, 23.2, 11.7, 0.9, 9.2, scrMid, (x, y, z) => {
      const dist = Math.abs(z - scanZ);
      let c = scrMid;
      if (z > 30.8 || x < -10.8 || x > 10.8 || z < 15.0) c = scrDark;
      else if (dist <= 0.9) c = scrHi;
      else if (dist <= 2.3) c = scrLite;
      else if (dist <= 4.0) c = scrGlow;
      else if (dist <= 5.8) c = scrTeal;
      if (Math.abs(x) < 0.65) return scrDark;
      const rowZ = z + (shift === 2 ? 0.9 : 0);
      if (z > 15.8 && z < 30.4 && Math.abs(((rowZ - 16) % 2.8) - 1.1) < 0.6) {
        const barLen = (Math.floor(rowZ / 2.8) % 2 === 0) ? 7.0 : 5.2;
        if ((x > -9.8 && x < -9.8 + barLen) || (x > 1.8 && x < 1.8 + barLen)) {
          return dist <= 2.6 ? white : (dist <= 5.2 ? lineB : lineC);
        }
      }
      if (x + z * 0.65 > 5.0 && x + z * 0.65 < 6.4 && z > 27.2 && x < -6.0) return scrHi;
      return c;
    });

    // Foreground metal guide arms & spinning black film reels mounted cleanly in front of fascia
    S.line_(() => {
      S.box(-10.8, 12.2, 12.0, 1.0, 1.5, 2.0, metal);
      S.box(10.6, 12.2, 12.0, 1.0, 1.5, 2.0, metal);
    });
    const reels = [[-11.2, 15.2, 11.2, ph], [10.4, 15.2, 11.2, ph + 0.7]];
    for (const [rx, ry, rz, ang] of reels) {
      S.line_(() => {
        S.grp(() => {
          S.rot(mul(Rx(Math.PI / 2), Ry(ang)), [rx, ry, rz]);
          S.cyl(rx, ry, rz - 1.5, rz + 1.5, 5.8, 5.8, reelMat, (x, y, z) => {
            const dx = x - rx, dy = y - ry, d = Math.hypot(dx, dy);
            if (d < 1.7) return brass;
            if (d > 4.9) return reelMat;
            const seg = ((Math.atan2(dy, dx) + Math.PI * 4) % (Math.PI * 2 / 3));
            if (seg > 0.45 && seg < 1.52 && d > 2.0 && d < 4.5) return film;
            return reelSpoke;
          });
          S.end();
        });
      });
    }
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => b.dp - a.dp);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.dp + p.r * 1.75;
      const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
      const P = p.pl, q = p.q, pat = p.pat, mat = p.mat, pid = p.id, ps = p.s ? 1 : 0;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0, oy = Y0, oz = 0;
          if (M) {
            const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
            ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
          }
          let hs, hnx, hny, hnz;
          if (p.k === 0) {
            let lo = -1e9, hi = 1e9, bi = -1;
            for (let k = 0; k < P.length; k += 4) {
              const den = P[k] * dx + P[k + 1] * dy + P[k + 2] * dz;
              const num = P[k + 3] - (P[k] * ox + P[k + 1] * oy + P[k + 2] * oz);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { bi = -1; break; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
          } else {
            const ux = ox - q[0], uy = oy - q[1], r0 = q[4];
            const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r0 * r0, D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
            if (za > zb) { const w = za; za = zb; zb = w; }
            const lo = sa > za ? sa : za;
            if (sb >= zb) {
              if (zb < lo) continue;
              hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
            } else {
              if (sb < lo) continue;
              hs = sb;
              const l = Math.hypot(ux + hs * dx, uy + hs * dy) || 1;
              hnx = (ux + hs * dx) / l; hny = (uy + hs * dy) / l; hnz = 0;
            }
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = pat ? pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz) : mat;
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return microfilm_reader_box_iso;
},
function(){
const azure_tide_crescent_fx_iso = (() => {
  // 白波を巻き上げる青い潮流の弧　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = rgb(h); return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  const OUT = hx("#251728");
  const SEA = ["#0f214d", "#153a7a", "#1d5da8", "#288ad1", "#49bce8", "#91e4f7", "#dcf9ff", "#ffffff"].map(hx);
  const deepMat = [SEA[0], SEA[0], SEA[1], SEA[2], SEA[4]];
  const seaMat = [SEA[0], SEA[1], SEA[2], SEA[4], SEA[5]];
  const aquaMat = [SEA[1], SEA[2], SEA[3], SEA[5], SEA[6]];
  const foamMat = [SEA[3], SEA[5], SEA[6], SEA[7], SEA[7]];
  const dropMat = [SEA[2], SEA[4], SEA[6], SEA[7], SEA[7]];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    const bc = world(cx, cy, cz);
    prims.push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), M: curM, t: curT, id: gid || ++nid, bc, dp: bc[0] + bc[1] + bc[2], mat, pat });
  }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  // Bold sweeping 3D crescent wave band curling dynamically across 80x80 iso space (~80% occ)
  function wavePt(u, ph) {
    const a = 3.92 - u * 3.85;
    const surge = Math.sin(ph + u * 4.5) * 1.1;
    const rx = 21.0 - Math.pow(Math.max(0, u - 0.65), 1.45) * 9.5 + surge * 0.5;
    const rz = 21.0 - Math.pow(Math.max(0, u - 0.72), 1.45) * 8.0 + surge * 0.4;
    return [
      Math.cos(a) * rx * 0.88,
      -Math.sin(a) * rx * 0.45 + Math.cos(u * Math.PI) * 3.5,
      Math.sin(a) * rz * 0.92 + Math.sin(u * Math.PI) * 2.0
    ];
  }

  const sprays = [
    { u: 0.25, r: 2.2, sp: 1.0, ph: 0.06, dx: -1.8, dy: -0.6, dz: 1.6 },
    { u: 0.40, r: 2.7, sp: 1.2, ph: 0.35, dx: -1.4, dy: -1.2, dz: 2.2 },
    { u: 0.52, r: 2.0, sp: 1.5, ph: 0.68, dx: -0.4, dy: -1.1, dz: 2.5 },
    { u: 0.63, r: 2.8, sp: 1.1, ph: 0.19, dx: 0.7, dy: -0.9, dz: 2.3 },
    { u: 0.74, r: 2.3, sp: 1.4, ph: 0.52, dx: 1.6, dy: -0.3, dz: 1.9 },
    { u: 0.83, r: 2.6, sp: 1.0, ph: 0.84, dx: 2.0, dy: 0.5, dz: 1.2 },
    { u: 0.91, r: 3.0, sp: 1.3, ph: 0.28, dx: 2.2, dy: 1.0, dz: 0.4 },
    { u: 0.97, r: 2.2, sp: 1.5, ph: 0.63, dx: 2.1, dy: 1.2, dz: -0.4 }
  ];

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const flow = t / N;

    gid = ++nid;
    const segs = 23;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const p = wavePt(u, ph), p2 = wavePt(Math.min(1, u + 0.04), ph);
      const tx = p2[0] - p[0], ty = p2[1] - p[1], tz = p2[2] - p[2];
      const env = Math.sin(Math.pow(u, 0.76) * Math.PI);
      const w = 1.9 + 7.2 * env * (1 + 0.08 * Math.sin(u * 9 - ph * 2));
      const h = 1.6 + 4.8 * env;
      rot(mul(Rz(Math.atan2(ty, tx)), Rx(-Math.atan2(tz, Math.hypot(tx, ty)) * 0.55)), p);
      const stripe = Math.sin(u * 16 - flow * Math.PI * 6);
      const pz = p[2], py = p[1];
      ell(p[0], py, pz, Math.max(2.9, w * 0.82), h, w * 0.95, seaMat, (lx, ly, lz) => {
        const v = (lz - pz) / w + (ly - py) / (h * 2.2);
        if (u > 0.80) return v > 0.18 ? foamMat : aquaMat;
        if (v > 0.58 + stripe * 0.14) return foamMat;
        if (v > 0.22 + stripe * 0.12) return aquaMat;
        if (v > -0.22) return seaMat;
        return deepMat;
      });
      curM = null; curT = null;
    }

    // Breaking white foam crest plumes curling off the upper outer wave ridge
    for (const uBase of [0.38, 0.52, 0.66, 0.78, 0.90]) {
      const u = Math.min(0.98, uBase + ((flow * 0.06) % 0.03));
      const p = wavePt(u, ph), env = Math.sin(Math.pow(u, 0.76) * Math.PI);
      const r = 2.6 + env * 2.3 + 0.5 * Math.sin(ph + u * 8);
      ell(p[0] + (u - 0.5) * 3.0, p[1] - 1.8, p[2] + 3.2 * env + 1.0, r * 1.15, r * 0.78, r * 0.92, foamMat);
    }

    // Crisp 3D white water splash droplets flinging off crest tangentially
    gid = 0;
    for (const s of sprays) {
      const life = (flow * s.sp + s.ph) % 1;
      const p = wavePt(s.u, ph);
      const cx = Math.max(-22, Math.min(22, p[0] + s.dx * (2.6 + life * 4.6)));
      const cy = Math.max(-18, Math.min(18, p[1] + s.dy * (2.6 + life * 4.6)));
      const cz = Math.max(-20, Math.min(23, p[2] + s.dz * (2.6 + life * 4.6) - life * life * 2.5));
      const r = s.r * (1 - life * 0.50);
      if (r >= 0.9) ell(cx, cy, cz, r * 1.1, r * 0.9, r * 0.95, dropMat);
    }

    prims.sort((a, b) => b.dp - a.dp);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.dp + p.r * 1.75;
      const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
      const c = p.c, e = p.e, erx = e[0], ery = e[1], erz = e[2];
      const ex = dx / erx, ey = dy / ery, ez = dz / erz, A = ex * ex + ey * ey + ez * ez;
      const pat = p.pat, mat = p.mat, pid = p.id;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0, oy = Y0, oz = 0;
          if (M) {
            const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
            ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
          }
          const lx0 = (ox - c[0]) / erx, ly0 = (oy - c[1]) / ery, lz0 = (oz - c[2]) / erz;
          const B = lx0 * ex + ly0 * ey + lz0 * ez, C = lx0 * lx0 + ly0 * ly0 + lz0 * lz0 - 1, D = B * B - A * C;
          if (D < 0) continue;
          const hs = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let hnx = (lx0 + hs * ex) / erx, hny = (ly0 + hs * ey) / ery, hnz = (lz0 + hs * ez) / erz;
          const l = Math.hypot(hnx, hny, hnz) || 1;
          hnx /= l; hny /= l; hnz /= l;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = pat ? pat(ox + hs * dx, oy + hs * dy, oz + hs * dz) : mat;
          dep[i] = dv; oid[i] = pid;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const sp = wavePt(0.30 + ((t / N) * 1.3) % 0.56, ph);
    const gx = Math.round(OX + sp[0] - sp[1]), gy = Math.round(OY + (sp[0] + sp[1]) * 0.5 - sp[2] - 2);
    if (gx > 6 && gx < size - 7 && gy > 6 && gy < size - 7) {
      const W = SEA[7];
      buf[gy * size + gx] = W; buf[gy * size + gx - 1] = W; buf[gy * size + gx + 1] = W;
      buf[(gy - 1) * size + gx] = W; buf[(gy + 1) * size + gx] = W;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return azure_tide_crescent_fx_iso;
},
function(){
const wooden_kubb_king_play_iso = (() => {
  // 木の王様を倒す北欧クッブ遊び　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [48, 22, 54], L = [255, 248, 222];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), DUST = hx("#f5ecd8"), DUSTL = hx("#b8a890"), SPARK = hx("#ffe785");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const grass = ramp("#489e40", 0.50);
  const grassDk = ramp("#2f7537", 0.50);
  const dirt = ramp("#704731", 0.52);
  const pale = ramp("#d4b487", 0.45);
  const paleGr = ramp("#b59268", 0.45);
  const oak = ramp("#c48d52", 0.48);
  const oakCap = ramp("#e0b475", 0.40);
  const red = ramp("#c43336", 0.48);
  const gold = ramp("#ebba3d", 0.42);
  const jewel = [hx("#ffe785"), hx("#ff7266")];

  function drawBlock(x, y, h, tilt) {
    S.line_(() => {
      S.grp(() => {
        S.rot(mul(Rx(tilt * 0.7), Ry(tilt)), [x, y, 0]);
        const grain = (lx, ly, lz, nx, ny, nz) => {
          if (nz > 0.6) return Math.hypot(lx - x, ly - y) < 1.2 ? paleGr : pale;
          return (Math.floor((lx + ly) * 1.4 + 40) % 4 === 0) ? paleGr : pale;
        };
        S.box(x, y, h * 0.5, 3.6, 3.6, h * 0.5, pale, grain);
        S.end();
      });
    });
  }

  function build(t, S) {
    const p = ((t + 5) % N) / N;
    let wK = 0, wL = 0, wR = 0;
    if (t >= 13 && t <= 31) {
      const dt = (t - 13) / 18;
      const dec = Math.pow(1 - dt, 1.45);
      wK = Math.sin(dt * Math.PI * 5.2) * 0.16 * dec;
      wL = Math.sin(dt * Math.PI * 4.0 - 0.5) * 0.10 * dec;
      wR = Math.sin(dt * Math.PI * 4.5 - 0.8) * 0.12 * dec;
    }

    // 1. Beveled floating Nordic lawn island with soil cliff and contact shadows
    S.grp(() => {
      S.cyl(0, 0, -5.8, -1.6, 17.8, 19.8, dirt);
      const turfPat = (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.6) {
          if (Math.hypot(lx - 0, ly - 0) < 6.8 || Math.hypot(lx + 11, ly + 3) < 5.0 || Math.hypot(lx - 11, ly - 3) < 5.0) return grassDk;
          return (((Math.floor(lx * 1.7 + 50) + Math.floor(ly * 1.9 + 50)) % 7) === 0) ? grassDk : grass;
        }
        return grass;
      };
      S.cyl(0, 0, -1.8, 0.2, 20.2, 19.8, grass, turfPat);
    });

    // 2. Back-left and front-right wooden kubb blocks + tall central crowned King
    drawBlock(-11.2, -3.5, 13.5, wL);
    S.line_(() => {
      S.grp(() => {
        S.rot(mul(Rx(wK * 0.6), Ry(wK)), [0, 0, 0]);
        const shaftPat = (lx, ly, lz, nx, ny, nz) => {
          if (lz > 20.6 && lz < 24.4) return red;
          return (Math.floor((lx - ly) * 1.2 + 40) % 4 === 0) ? paleGr : pale;
        };
        S.box(0, 0, 12.2, 4.6, 4.6, 12.2, pale, shaftPat);
        // Carved golden crown collar & 4 battlements prongs
        S.box(0, 0, 26.2, 5.2, 5.2, 2.2, gold);
        for (const cx of [-3.3, 3.3]) for (const cy of [-3.3, 3.3]) {
          S.box(cx, cy, 30.0, 1.8, 1.8, 2.0, gold);
        }
        // Central jewel finial dot
        S.ell(0, 0, 29.2, 1.8, 1.8, 1.8, ramp("#e34242", 0.35));
        S.end();
      });
    });
    drawBlock(11.0, 3.8, 13.5, wR);

    // 3. Cute grass tufts perched on turf rim
    for (const [tx, ty] of [[-13, 12], [-4, 16], [13, -10], [-14, -10]]) {
      S.ell(tx, ty, 0.9, 1.8, 1.5, 1.5, grass);
    }

    // 4. Spinning wooden baton arcing playfully across 3D space toward the King
    let bx, by, bz, ang;
    if (p < 0.39) {
      const k = p / 0.39;
      bx = -15 + k * 12;
      by = 14 - k * 10;
      bz = 10 + Math.sin(k * Math.PI) * 14 + k * 7;
      ang = k * Math.PI * 2.6;
    } else if (p < 0.72) {
      const k = (p - 0.39) / 0.33;
      bx = -3 + k * 18;
      by = 4 - k * 11;
      bz = 17 + Math.sin(k * Math.PI) * 10 - k * 5;
      ang = 2.6 * Math.PI + k * Math.PI * 2.2;
    } else {
      const k = (p - 0.72) / 0.28;
      bx = 15 - k * 30;
      by = -7 + k * 21;
      bz = 12 - Math.sin(k * Math.PI) * 4 - k * 2;
      ang = 4.8 * Math.PI - k * Math.PI * 1.4;
    }
    S.line_(() => {
      S.grp(() => {
        S.rot(mul(Rz(ang * 0.75), Ry(Math.PI / 2 + ang)), [bx, by, bz]);
        const batPat = (lx, ly, lz, nx, ny, nz) => Math.abs(nz) > 0.6 ? oakCap : oak;
        S.cyl(bx, by, bz - 6.8, bz + 6.8, 2.3, 2.3, oak, batPat);
        S.end();
      });
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nx, ny, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp dust puff & tiny sparkle on impact
    if (t >= 13 && t <= 19) {
      const k = t - 13;
      const pts = [scr(-3 - k * 0.7, 3, 21 + k * 0.5), scr(3 + k * 0.6, -2, 23 + k * 0.4)];
      for (const q of pts) {
        const rad = k < 3 ? 2 : 1;
        for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= rad) {
            const x = q[0] + dx, y = q[1] + dy;
            if (x > 4 && x < size - 5 && y > 4 && y < size - 5) buf[y * size + x] = DUST;
          }
        }
      }
      if (k <= 3) {
        const sp = scr(0, 0, 35 + k * 0.7);
        if (sp[0] > 5 && sp[0] < size - 6 && sp[1] > 5 && sp[1] < size - 6) {
          buf[sp[1] * size + sp[0]] = WHITE;
          buf[sp[1] * size + sp[0] - 2] = SPARK;
          buf[sp[1] * size + sp[0] + 2] = SPARK;
          buf[(sp[1] - 2) * size + sp[0]] = SPARK;
        }
      }
    }
    // Subtle motion spark dots trailing baton
    if (((t + 5) % N) / N < 0.7) {
      const j = jewel[0];
      const sp = scr(0, 0, 0);
      if (sp[0] > 0 && t % 2 === 0 && j) { /* subtle sheen via baton rotation */ }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_kubb_king_play_iso;
},
function(){
const hospital_wristband_iso = (() => {
  // バーコード柄の入院リストバンド　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [62, 58, 92], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#a8e4ff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.dp = o.bc[0] + o.bc[1] + o.bc[2];
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const band = ramp("#dce6f2", 0.42);
  const bandHi = [hx("#dce6f2"), hx("#eff5fc"), hx("#ffffff"), hx("#ffffff"), hx("#ffffff")];
  const blue = ramp("#318ad4", 0.46);
  const blueHi = ramp("#7ec9f2", 0.35);
  const mint = ramp("#5ec4d4", 0.35);
  const bar = [hx("#161624"), hx("#1a1b2b"), hx("#202236"), hx("#2c2f47"), hx("#40445e")];
  const bars = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1];

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const tiltX = -0.34 + Math.sin(ph) * 0.14;
    const tiltY = 0.24 + Math.cos(ph) * 0.08;
    const bob = Math.sin(ph) * 1.4;
    const sheenU = -0.9 + ((t / N) * 2.6);
    const M = mul(Rz(-0.22), mul(Rx(tiltX), Ry(tiltY)));

    const rx = 20.5, ry = 14.5, halfH = 8.4;
    const segs = 22;
    S.grp(() => {
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const px0 = Math.cos(a) * rx, py0 = Math.sin(a) * ry;
        const tx = -Math.sin(a) * rx, ty = Math.cos(a) * ry;
        const ang = Math.atan2(ty, tx);
        const segLen = Math.hypot(tx, ty) * (Math.PI / segs) * 1.15;
        S.rot(mul(M, Rz(ang)), [px0, py0, 0], [0, 0, bob]);
        const isFront = Math.sin(a) > -0.1 && Math.cos(a) > -0.58;
        const ca = Math.cos(a);
        const pat = (lx, ly, lz, nx, ny, nz, hitNY) => {
          const zNorm = lz / halfH;
          const sheen = Math.abs((ca - zNorm * 0.22) - sheenU) < 0.16;
          // Inside inner blue backing trim
          if (hitNY < -0.5) return (zNorm > 0.35 && zNorm < 0.65) ? blue : band;
          if (!isFront) return sheen ? bandHi : band;
          // Per-pixel angle along the tangent slat for razor-sharp barcode vertical stripes!
          const pixA = a + ((lx - px0) / (Math.hypot(tx, ty) || 1));
          if (zNorm > 0.44 && zNorm < 0.70 && pixA > 0.10 && pixA < 2.38) return sheen ? blueHi : mint;
          if (zNorm > -0.36 && zNorm < 0.30 && pixA > 0.30 && pixA < 2.08) {
            const bt = (pixA - 0.30) / 1.78;
            const bi = Math.max(0, Math.min(bars.length - 1, Math.floor(bt * bars.length)));
            if (bars[bi]) return sheen ? [bar[2], bar[3], bar[4], bar[4], bar[4]] : bar;
          }
          if (pixA >= 0.06 && pixA <= 0.26 && Math.abs(zNorm) < 0.28) return blue;
          return sheen ? bandHi : band;
        };
        S.box(px0, py0, 0, segLen, 1.35, halfH, band, pat);
        S.end();
      }
    });

    // Bright medical blue snap-clip clasp joining the loop on the left-front side
    const ca = Math.PI - 0.62;
    const cx = Math.cos(ca) * (rx + 0.5), cy = Math.sin(ca) * (ry + 0.5);
    const clipM = mul(M, Rz(Math.atan2(Math.cos(ca) * ry, -Math.sin(ca) * rx)));
    S.line_(() => {
      S.grp(() => {
        S.rot(clipM, [cx, cy, 0], [0, 0, bob]);
        S.box(cx, cy, 0, 5.2, 2.3, halfH + 1.0, blue);
        S.end();
        for (const rz of [-3.4, 3.4]) {
          S.rot(mul(clipM, Rx(Math.PI / 2)), [cx, cy + 1.8, rz], [0, 0, bob]);
          S.cyl(cx, cy + 1.8, rz - 1.5, rz + 1.5, 2.0, 1.8, blueHi);
          S.end();
        }
      });
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => b.dp - a.dp);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.dp + p.r * 1.75;
      const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
      const P = p.pl, q = p.q, pat = p.pat, mat = p.mat, pid = p.id, ps = p.s ? 1 : 0;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
          const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
          let hs, hnx, hny, hnz;
          if (p.k === 0) {
            let lo = -1e9, hi = 1e9, bi = -1;
            for (let k = 0; k < P.length; k += 4) {
              const den = P[k] * dx + P[k + 1] * dy + P[k + 2] * dz;
              const num = P[k + 3] - (P[k] * ox + P[k + 1] * oy + P[k + 2] * oz);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { bi = -1; break; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
          } else {
            const ux = ox - q[0], uy = oy - q[1], r0 = q[4];
            const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r0 * r0, D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
            if (za > zb) { const w = za; za = zb; zb = w; }
            const lo = sa > za ? sa : za;
            if (sb >= zb) {
              if (zb < lo) continue;
              hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
            } else {
              if (sb < lo) continue;
              hs = sb;
              const l = Math.hypot(ux + hs * dx, uy + hs * dy) || 1;
              hnx = (ux + hs * dx) / l; hny = (uy + hs * dy) / l; hnz = 0;
            }
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = pat ? pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, hny) : mat;
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const s1 = t >= 6 && t <= 16 ? Math.min(3, Math.floor((1 - Math.abs(t - 11) / 5) * 3.5)) : 0;
    const s2 = t >= 20 && t <= 28 ? Math.min(2, Math.floor((1 - Math.abs(t - 24) / 4) * 2.5)) : 0;
    const star = (sx, sy, r) => {
      if (r < 1) return;
      buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPARK : WHITE;
        buf[sy * size + sx - k] = c; buf[sy * size + sx + k] = c;
        buf[(sy - k) * size + sx] = c; buf[(sy + k) * size + sx] = c;
      }
    };
    star(63, 21, s1);
    star(18, 58, s2);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hospital_wristband_iso;
},
function(){
const street_shoe_scraper_iron_iso = (() => {
  // 玄関脇の古い鉄製泥落とし器　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 24, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.85)));
          for (let j = 0; j <= n; j++) {
            const k = j / n;
            S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
          }
        }
      });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  const stone = ramp("#828699", 0.50);
  const stoneDk = ramp("#5e6273", 0.52);
  const iron = ramp("#3b3f54", 0.56);
  const ironHi = [hx("#646b87"), hx("#929cb8"), hx("#cbd4ea"), hx("#ffffff"), hx("#ffffff")];
  const brass = ramp("#dbad44", 0.35);
  const moss = ramp("#4f873c", 0.45);
  const sand = [hx("#7d5a34"), hx("#b0864f"), hx("#d9b478"), hx("#f2daa2")];
  const sandMat = ramp("#c79d61", 0.38);

  const grit = [
    { x: -10, d: 0.0, sp: 1.0, vy: 0.25 },
    { x: -6, d: 0.16, sp: 1.2, vy: 0.45 },
    { x: -2, d: 0.33, sp: 1.1, vy: -0.2 },
    { x: 2, d: 0.50, sp: 1.3, vy: 0.35 },
    { x: 6, d: 0.66, sp: 1.05, vy: 0.15 },
    { x: 10, d: 0.82, sp: 1.25, vy: -0.3 },
    { x: -4, d: 0.72, sp: 1.15, vy: 0.55 },
    { x: 4, d: 0.24, sp: 1.35, vy: -0.1 },
    { x: 8, d: 0.41, sp: 1.1, vy: 0.4 },
    { x: -8, d: 0.58, sp: 1.2, vy: -0.25 }
  ];

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const sweepX = Math.sin(ph) * 11.0;

    // 1. Weathered carved granite stone plinth base with recessed sand tray
    const stonePat = (x, y, z, nx, ny, nz) => {
      if (nz > 0.6) {
        if (Math.abs(x) < 11.5 && Math.abs(y) < 5.5) return sandMat;
        return ((Math.floor(x * 1.4 + 40) * 7 + Math.floor(y * 1.4 + 40) * 11) % 13 === 0) ? stoneDk : stone;
      }
      if (z < 2.0) return stoneDk;
      if ((Math.abs(x + 5) < 0.7 || Math.abs(y - 2) < 0.7) && z > 2.8 && z < 7.8) return stoneDk;
      return stone;
    };
    S.grp(() => {
      S.box(0, 0, 4.4, 17.5, 11.5, 4.4, stone, stonePat);
      // Slight beveled plinth lip collar
      S.box(0, 0, 8.9, 16.5, 10.5, 0.9, stone, stonePat);
    });

    // Little green moss tufts hugging stone corners
    S.ell(-15.5, 9.5, 9.0, 2.5, 2.0, 1.8, moss);
    S.ell(15.2, -8.5, 9.0, 2.2, 1.8, 1.5, moss);
    // Settled little mound of swept sand crumbs resting in the tray
    S.ell(-1.5, 1.2, 9.8, 6.2, 3.0, 1.8, sandMat);
    S.ell(4.5, 0.2, 9.7, 4.2, 2.2, 1.4, sandMat);

    // 2. Bolted iron base crossbar & mounting flange feet with brass rivets
    S.line_(() => {
      S.box(0, 0, 11.2, 14.0, 1.5, 1.2, iron);
      for (const sx of [-13.5, 13.5]) {
        S.box(sx, 0, 10.4, 2.8, 4.2, 1.1, iron);
        S.ell(sx, -2.5, 11.6, 1.0, 1.0, 0.8, brass);
        S.ell(sx, 2.5, 11.6, 1.0, 1.0, 0.8, brass);
      }
    });

    // 3. Left & right ornate wrought-iron S-scroll side uprights (true 3D curves!)
    S.line_(() => {
      for (const side of [-1, 1]) {
        const sx = side * 13.5;
        const mainScroll = [
          [sx, 0, 11.2],
          [sx + side * 0.8, 0, 20.0],
          [sx + side * 1.4, 0, 29.0],
          [sx + side * 0.4, 0, 35.8],
          [sx - side * 2.2, 0, 39.2],
          [sx - side * 5.2, 0, 38.0],
          [sx - side * 5.4, 0, 34.8],
          [sx - side * 3.0, 0, 34.0]
        ];
        S.chain(mainScroll, 1.8, iron);
        // Outer graceful lower decorative volute flourish
        const volute = [
          [sx + side * 1.2, 0, 17.5],
          [sx + side * 4.4, 0, 21.8],
          [sx + side * 5.2, 0, 27.2],
          [sx + side * 3.2, 0, 29.4]
        ];
        S.chain(volute, 1.4, iron);
      }
    });

    // 4. Forged horizontal scraping blade bar across center with sweeping edge glint
    const bladePat = (x, y, z, nx, ny, nz) => {
      if (nz > 0.6) return Math.abs(x - sweepX) < 3.2 ? ironHi : iron;
      return iron;
    };
    S.line_(() => {
      S.box(0, 0, 23.2, 13.5, 1.2, 3.6, iron, bladePat);
      // Brass shoulder rivets clamping the forged blade
      S.ell(-11.0, 1.3, 23.2, 1.1, 0.8, 1.1, brass);
      S.ell(11.0, 1.3, 23.2, 1.1, 0.8, 1.1, brass);
    });
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Falling fine sand/grit particles briskly brushed off the sharpened iron blade
    for (const g of grit) {
      const life = ((t / N) * g.sp + g.d) % 1;
      const gx = g.x + Math.sin(life * 8 + g.d * 12) * 1.1;
      const gy = 1.4 + g.vy * life * 6.0;
      const gz = 25.4 - life * life * 15.2;
      if (gz < 9.5) continue;
      const sx = Math.round(OX + gx - gy);
      const sy = Math.round(OY + (gx + gy) * 0.5 - gz);
      if (sx > 5 && sx < size - 6 && sy > 5 && sy < size - 6) {
        const c = life < 0.25 ? sand[3] : (life < 0.6 ? sand[2] : sand[1]);
        buf[sy * size + sx] = c;
        if (life < 0.45) buf[(sy - 1) * size + sx] = sand[3];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_shoe_scraper_iron_iso;
},
function(){
const iced_coffee_jelly_cream_iso = (() => {
  // 珈琲ゼリーと生クリームの杯　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 63, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [46, 20, 48], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#fff0b5");
  const GLASS_HI = hx("#f5fbff"), GLASS_M = hx("#a6c9e3"), GLASS_B = hx("#6f92b0");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const glass = ramp("#a6c9e3", 0.50);
  const jelly = ramp("#612c22", 0.56);
  const jellyGlow = [hx("#381917"), hx("#5c281f"), hx("#8c462b"), hx("#c77844"), hx("#f0aa68")];
  const syrup = ramp("#2b1210", 0.45);
  const cream = ramp("#f2eeeb", 0.34);
  const bean = ramp("#3b1a16", 0.52);

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const jig = Math.sin(ph) * 0.14 + Math.sin(ph * 3) * 0.04;
    const bob = Math.sin(ph * 2) * 0.7;
    const sx = 1 + Math.sin(ph * 2) * 0.03;

    // 1. Footed glass pedestal base & tapered stem with decorative collar ring
    S.grp(() => {
      S.cyl(0, 0, 0, 2.8, 12.8, 11.4, glass);
      S.cyl(0, 0, 2.6, 12.2, 4.2, 3.0, glass);
      S.ell(0, 0, 11.5, 4.8, 4.8, 2.0, glass);
    });

    // 2. Translucent glass goblet lower cup cradling dark espresso syrup pool
    S.grp(() => {
      S.cyl(0, 0, 12.0, 21.5, 7.6, 14.5, glass);
      S.cyl(0, 0, 13.8, 23.0, 7.2, 13.6, syrup);
      // Outer glass rim lip halo framing top of goblet
      S.cyl(0, 0, 32.5, 34.4, 16.8, 17.6, glass);
    });

    // 3. Glossy 3D rotated obsidian-amber coffee jelly cubes jiggling inside the bowl
    const cubes = [
      [-6.4, 5.2, 23.0, 0.25, 0.1, jig * 0.7, false],
      [6.2, 4.8, 23.0, -0.2, 0.15, jig * 0.6, true],
      [-5.6, -5.0, 24.5, 0.4, -0.1, jig * 0.8, (t % 16) < 8],
      [5.4, -4.6, 25.2, -0.35, 0.12, jig * 0.9, false],
      [-1.0, 7.2, 29.5 + bob * 0.5, 0.18, 0.2, jig * 1.15, (t % 16) >= 6 && (t % 16) <= 13],
      [7.4, 1.0, 30.2 + bob * 0.5, -0.3, -0.15, jig * 1.05, true],
      [0.4, -0.8, 32.2 + bob, 0.12, 0.08, jig * 1.35, true]
    ];
    for (const [cx, cy, cz, yaw, tilt, j, glow] of cubes) {
      S.line_(() => {
        S.rot(mul(Rz(yaw + j * 0.6), mul(Rx(tilt + j), Ry(j * 0.8))), [cx, cy, cz]);
        const cPat = (lx, ly, lz, nx, ny, nz) => {
          if (glow && nz > 0.6 && lx < cx + 1.5) return jellyGlow;
          return jelly;
        };
        S.box(cx, cy, cz, 4.6 * sx, 4.6 * sx, 4.4, jelly, cPat);
        S.end();
      });
    }

    // 4. Rich velvety poured white heavy cream mound with scalloped front drips & swirled crown
    const sway = Math.sin(ph) * 0.9;
    S.grp(() => {
      S.ell(sway * 0.2, 0, 35.8 + bob * 0.5, 13.8 * sx, 13.8 * sx, 5.2, cream);
      // Glossy dripping cream tongues sliding down front-left and front-right jelly
      const drips = [
        [-6.5, 10.6, 31.4, 3.2, 5.8 + Math.sin(ph) * 0.9],
        [1.2, 12.2, 30.2, 3.6, 7.2 + Math.sin(ph + 1.1) * 1.1],
        [8.4, 8.8, 31.8, 3.0, 5.4 + Math.sin(ph + 2.1) * 0.9],
        [12.0, 1.5, 32.0, 2.8, 4.8 + Math.sin(ph + 2.9) * 0.7]
      ];
      for (const [dx, dy, dz, r, lenD] of drips) {
        S.ell(dx + sway * 0.35, dy, dz + bob * 0.6, r, r * 0.85, lenD * 0.6, cream);
      }
      // Swirled cream crown peak & curled tip
      S.ell(sway * 0.4, -0.5, 40.6 + bob * 0.5, 9.2, 9.2, 4.6, cream);
      S.ell(sway * 0.5, -0.2, 44.2 + bob * 0.5, 5.4, 5.4, 3.2, cream);
      S.ell(0.6 + sway * 0.7, 0.2, 46.8 + bob * 0.5, 2.6, 2.2, 2.2, cream);
    });

    // Roasted coffee bean garnish resting on cream swirl
    S.line_(() => {
      S.rot(mul(Rz(0.5), Rx(0.3)), [5.2 + sway * 0.4, 2.8, 42.6 + bob * 0.5]);
      S.ell(5.2 + sway * 0.4, 2.8, 42.6 + bob * 0.5, 2.6, 1.9, 1.6, bean);
      S.end();
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nx, ny, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp front glass curved rim lip & specular vertical streaks over goblet wall
    for (let a = 0.05; a <= Math.PI - 0.05; a += 0.03) {
      const wx = Math.cos(a) * 17.5, wy = Math.sin(a) * 17.5;
      const sx = Math.round(OX + wx - wy);
      const sy = Math.round(OY + (wx + wy) * 0.5 - 33.2);
      if (sx > 5 && sx < size - 6 && sy > 5 && sy < size - 6) {
        buf[sy * size + sx] = a < 1.9 ? GLASS_HI : GLASS_M;
        buf[(sy + 1) * size + sx] = GLASS_B;
      }
    }
    for (let k = 0; k < 10; k++) {
      const x = 25 + Math.floor(k * 0.2), y = 36 + k;
      if (col[y * size + x]) { buf[y * size + x] = GLASS_HI; buf[y * size + x + 1] = GLASS_M; }
      const x2 = 54 - Math.floor(k * 0.2), y2 = 36 + k;
      if (col[y2 * size + x2]) buf[y2 * size + x2] = GLASS_M;
    }
    // Pulsing cafe sparkles beside glossy jelly
    const star = (sx, sy, r) => {
      if (r < 1) return;
      buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPARK : WHITE;
        buf[sy * size + sx - k] = c; buf[sy * size + sx + k] = c;
        buf[(sy - k) * size + sx] = c; buf[(sy + k) * size + sx] = c;
      }
    };
    const r1 = t >= 4 && t <= 13 ? Math.min(3, Math.floor((1 - Math.abs(t - 8.5) / 4.5) * 3.5)) : 0;
    const r2 = t >= 18 && t <= 26 ? Math.min(2, Math.floor((1 - Math.abs(t - 22) / 4) * 2.5)) : 0;
    star(18, 25, r1);
    star(62, 42, r2);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return iced_coffee_jelly_cream_iso;
},
function(){
const floating_duck_coop_hut_iso = (() => {
  // 池に浮かぶ三角屋根のアヒル小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [46, 22, 54], L = [255, 248, 222];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.dp = o.bc[0] + o.bc[1] + o.bc[2];
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  const water = ramp("#2a7ab0", 0.50);
  const rippleHi = flat("#e0f7ff"), rippleMid = flat("#7ec9eb");
  const logMat = ramp("#8a542d", 0.50), logEnd = ramp("#c7884f", 0.42);
  const rope = ramp("#bfa060", 0.42);
  const wallBlue = ramp("#448bc2", 0.48), wallDk = ramp("#2c6191", 0.50);
  const roof = ramp("#c43331", 0.50), roofDk = ramp("#872026", 0.52);
  const trim = ramp("#e6dfd0", 0.35), door = flat("#1f1622");
  const winGlow = flat("#fff09c"), winWarm = flat("#f5bc42");
  const finial = ramp("#f5bc42", 0.35), finialHi = ramp("#ffe082", 0.3);

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const M = mul(Rx(Math.sin(ph * 0.5) * 0.025), Ry(Math.cos(ph) * 0.04));

    // 1. Pond water circular base with expanding concentric white-cyan foam ripples
    S.cyl(0, 0, -4.5, 0.2, 20.8, 21.8, water, (x, y, z, nx, ny, nz) => {
      if (nz < 0.6) return water;
      const d = Math.hypot(x, y);
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const life = ((t / N) + rIdx * 0.5) % 1;
        if (Math.abs(d - (13.5 + life * 7.8)) < 0.72) {
          if (life > 0.68 && Math.sin(Math.atan2(y, x) * 6) > 0.5) continue;
          return life < 0.45 ? rippleHi : rippleMid;
        }
      }
      return water;
    });

    // 2. Lashed timber log raft bobbing gently atop the pond (fast single slab + front log grain ends!)
    S.rot(M, [0, 0, 0], [0, 0, bob]);
    S.grp(() => {
      S.box(0, 0, 1.8, 13.8, 11.4, 1.4, logMat, (x, y, z, nx, ny, nz) => {
        if (nz > 0.6) return (Math.floor(x + 20) % 4 === 0) ? logMat : logEnd;
        if (ny > 0.7) {
          const lx = ((x + 14) % 4.0) - 2.0;
          return Math.hypot(lx, z - 1.8) < 1.55 ? logEnd : logMat;
        }
        return logMat;
      });
      for (const ry of [-8.8, 8.8]) S.box(0, ry, 2.3, 14.2, 0.9, 1.6, rope);
    });

    // Boarding wooden ramp dipping softly down from doorway into the front pond
    S.line_(() => {
      S.rot(mul(M, Rx(0.42)), [0, 13.2, 1.6], [0, 0, bob]);
      S.box(0, 13.2, 1.6, 4.0, 4.8, 0.6, logEnd);
      S.end();
    });
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    // 3. Cozy sky-blue wooden plank coop walls + gabled front face (+y)
    S.grp(() => {
      S.ypr(-9.0, 9.0, [[-9.6, 3.6], [9.6, 3.6], [9.6, 15.8], [0, 26.8], [-9.6, 15.8]], wallBlue, (x, y, z, nx, ny) => {
        if (ny > 0.7) {
          const inDoor = Math.abs(x) < 3.4 && z < 11.2 && (z < 8.4 || Math.hypot(x, z - 8.4) < 3.4);
          if (inDoor) return door;
          const onFrame = Math.abs(x) < 4.5 && z < 12.2 && (z < 8.4 || Math.hypot(x, z - 8.4) < 4.5);
          if (onFrame) return trim;
          if (Math.hypot(x, z - 19.6) < 2.2) return Math.hypot(x, z - 19.6) < 1.2 ? wallDk : trim;
          return (Math.floor(x + 20) % 3 === 0) ? wallDk : wallBlue;
        }
        if (nx > 0.7) {
          const d = Math.hypot(y, z - 10.6);
          if (d < 2.3) return (y < 0.2 && z > 10.4) ? winGlow : winWarm;
          if (d < 3.4) return trim;
          return (Math.floor(z) % 3 === 0) ? wallDk : wallBlue;
        }
        return wallBlue;
      });
      for (const sx of [-9.4, 9.4]) for (const sy of [-8.8, 8.8]) S.box(sx, sy, 9.7, 0.9, 0.9, 6.2, trim);
    });

    // 4. Steep red gabled shingle roof (BOTH slopes strictly CCW winding!)
    const roofPat = (x, y, z) => {
      const row = Math.floor(z / 2.8);
      return ((Math.floor(y + row * 2) % 3) === 0 || (z % 2.8) < 0.65) ? roofDk : roof;
    };
    S.line_(() => {
      S.grp(() => {
        // Left sloped roof panel (CCW in xz!)
        S.ypr(-11.4, 11.4, [[-13.4, 12.6], [-11.0, 12.6], [0, 26.8], [0, 29.8]], roof, roofPat);
        // Right sloped roof panel (CCW in xz!)
        S.ypr(-11.4, 11.4, [[11.0, 12.6], [13.4, 12.6], [0, 29.8], [0, 26.8]], roof, roofPat);
        // Cream gable peak fascia & red timber ridge cap beam
        S.box(0, 11.4, 28.6, 1.3, 0.7, 1.3, trim);
        S.box(0, 0, 29.0, 1.5, 11.8, 1.4, roof);
        // Tiny golden finial ornament atop front gable peak
        S.box(0, 9.8, 31.8, 1.0, 1.0, 1.8, finial);
        S.ell(0, 9.8, 34.0, 1.3, 1.3, 1.2, finialHi);
      });
    });
    S.end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => b.dp - a.dp);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.dp + p.r * 1.75;
      const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
      const P = p.pl, q = p.q, e = p.e, pat = p.pat, mat = p.mat, pid = p.id, ps = p.s ? 1 : 0;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0, oy = Y0, oz = 0;
          if (M) {
            const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
            ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
          }
          let hs, hnx, hny, hnz;
          if (p.k === 0) {
            let lo = -1e9, hi = 1e9, bi = -1;
            for (let k = 0; k < P.length; k += 4) {
              const den = P[k] * dx + P[k + 1] * dy + P[k + 2] * dz;
              const num = P[k + 3] - (P[k] * ox + P[k + 1] * oy + P[k + 2] * oz);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { bi = -1; break; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
          } else if (p.k === 1) {
            const ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
            const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
            const D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
            if (za > zb) { const w = za; za = zb; zb = w; }
            const lo = sa > za ? sa : za;
            if (sb >= zb) {
              if (zb < lo) continue;
              hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
            } else {
              if (sb < lo) continue;
              hs = sb;
              const vx = ux + hs * dx, vy = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(vx, vy, kk * r) || 1;
              hnx = vx / l; hny = vy / l; hnz = -kk * r / l;
            }
          } else {
            const c = p.c, lx0 = (ox - c[0]) / e[0], ly0 = (oy - c[1]) / e[1], lz0 = (oz - c[2]) / e[2];
            const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
            const A = ex * ex + ey * ey + ez * ez, B = lx0 * ex + ly0 * ey + lz0 * ez, C = lx0 * lx0 + ly0 * ly0 + lz0 * lz0 - 1, D = B * B - A * C;
            if (D < 0) continue;
            hs = (-B + Math.sqrt(D)) / A;
            hnx = (lx0 + hs * ex) / e[0]; hny = (ly0 + hs * ey) / e[1]; hnz = (lz0 + hs * ez) / e[2];
            const l = Math.hypot(hnx, hny, hnz) || 1;
            hnx /= l; hny /= l; hnz /= l;
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = pat ? pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz) : mat;
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return floating_duck_coop_hut_iso;
},
function(){
const chalk_pastel_grater_iso = (() => {
  // パステルを粉にする小さな削り網　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [54, 18, 46], L = [255, 246, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const red = ramp("#ba353b", 0.50);
  const redDk = ramp("#85222b", 0.50);
  const mesh = ramp("#8d98b0", 0.48);
  const meshDk = ramp("#525b70", 0.48);
  const meshHi = ramp("#dbe4f5", 0.25);
  const pink = ramp("#de6390", 0.44);
  const pinkDk = ramp("#b03c68", 0.48);
  const pinkSoft = ramp("#f7b5ce", 0.28);
  const wrap = ramp("#e8dfd2", 0.36);
  const dustCol = [hx("#eb82a8"), hx("#f7b5ce"), hx("#ffe0ec"), hx("#fff4f8")];

  const flakes = [
    { x: -9, y: -2, ph: 0.0, sp: 1.0, r: 1.3 },
    { x: -5, y: 4, ph: 0.25, sp: 1.25, r: 1.0 },
    { x: -2, y: -4, ph: 0.48, sp: 1.1, r: 1.4 },
    { x: 1, y: 2, ph: 0.12, sp: 1.35, r: 1.1 },
    { x: 4, y: -1, ph: 0.65, sp: 1.15, r: 1.4 },
    { x: 7, y: 3, ph: 0.38, sp: 1.0, r: 1.0 },
    { x: 10, y: -3, ph: 0.81, sp: 1.2, r: 1.2 },
    { x: -1, y: 5, ph: 0.72, sp: 1.4, r: 0.9 },
    { x: 2, y: -5, ph: 0.91, sp: 1.05, r: 1.2 },
    { x: -7, y: 1, ph: 0.56, sp: 1.3, r: 1.1 }
  ];

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const slide = Math.sin(ph) * 6.0;
    const puff = 1 + Math.sin(ph * 2) * 0.06;

    // 1. Soft settled pale-pink pastel powder mound directly beneath the grater screen
    S.grp(() => {
      S.ell(0, 0, 2.2, 13.5 * puff, 9.2 * puff, 2.8, pinkSoft);
      S.ell(-2.5, 1.5, 3.6, 8.2, 5.6, 2.2, pinkSoft);
      S.ell(3.5, -1.0, 3.2, 6.2, 4.4, 1.9, pinkSoft);
    });

    // 2. Red wooden hollow grater tray frame elevated cleanly above the powder mound
    const fw = 17.5, fd = 12.0, fh = 3.2, fz = 21.0, rail = 2.4;
    S.grp(() => {
      const joint = (x, y, z) => (Math.abs(Math.abs(x) - (fw - rail * 1.4)) < 0.7 || Math.abs(Math.abs(y) - (fd - rail * 1.4)) < 0.7) ? redDk : red;
      S.box(-fw + rail, 0, fz, rail, fd, fh, red, joint);
      S.box(fw - rail, 0, fz, rail, fd, fh, red, joint);
      S.box(0, -fd + rail, fz, fw - rail * 2, rail, fh, red, joint);
      S.box(0, fd - rail, fz, fw - rail * 2, rail, fh, red, joint);
    });

    // 3. Recessed woven silver wire grating mesh sheet with rubbed pink chalk streak
    const meshPat = (x, y, z) => {
      const wx = Math.floor(x + 30) % 2 === 0;
      const wy = Math.floor(y + 30) % 2 === 0;
      if (Math.abs(y) < 3.4 && x > -8 + Math.min(0, slide) && x < 6 + Math.max(0, slide) && (wx || wy)) {
        return Math.abs(y) < 1.6 ? pinkSoft : pink;
      }
      if (wx && wy) return meshHi;
      if (wx || wy) return mesh;
      return meshDk;
    };
    S.box(0, 0, fz - 1.4, fw - rail * 1.6, fd - rail * 1.6, 0.8, mesh, meshPat);

    // 4. Chunky rounded pink chalk pastel stick wrapped in paper sleeve rubbing across mesh
    S.line_(() => {
      const px0 = slide - 2.0, py0 = 0.0, pz0 = fz + 0.5;
      S.rot(mul(Rx(-0.35), Ry(0.72)), [px0, py0, pz0]);
      const pastPat = (x, y, z) => {
        const d = z - pz0;
        if (d > 6.5 && d < 14.2) return wrap;
        if (Math.abs(d - 6.5) < 0.8 || Math.abs(d - 14.2) < 0.8) return pinkDk;
        return pink;
      };
      S.cyl(px0, py0, pz0, pz0 + 19.5, 4.0, 4.1, pink, pastPat);
      S.end();
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nx, ny, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Falling soft pale-pink pastel dust puffs drifting down from beneath the silver mesh
    const slide = Math.sin(t / N * Math.PI * 2) * 6.0;
    for (const fl of flakes) {
      const life = ((t / N) * fl.sp + fl.ph) % 1;
      const fx = fl.x + slide * (1 - life) * 0.25 + Math.sin(life * 7 + fl.ph * 8) * 1.4;
      const fy = fl.y;
      const fz = 16.5 - life * 12.2;
      const sx = Math.round(OX + fx - fy);
      const sy = Math.round(OY + (fx + fy) * 0.5 - fz);
      if (sx > 6 && sx < size - 7 && sy > 6 && sy < size - 7) {
        const c = life < 0.3 ? dustCol[2] : (life < 0.7 ? dustCol[1] : dustCol[0]);
        if (!col[sy * size + sx] || dep[sy * size + sx] < fx + fy + fz + 2) {
          buf[sy * size + sx] = c;
          if (fl.r > 1.2) buf[sy * size + sx + 1] = dustCol[3];
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chalk_pastel_grater_iso;
},
function(){
const seaweed_harvester_fisher_iso = (() => {
  // 熊手で海藻を集める海辺の漁師　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [46, 22, 54], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), FOAM_HI = hx("#e0f7ff"), FOAM_M = hx("#6ec2e8");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(1.2, Math.min(r0, r1) * 0.78)));
          for (let j = 0; j <= n; j++) {
            const k = j / n, r = r0 + (r1 - r0) * k;
            S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
          }
        }
      });
    },
    stamp(p, rows, pal) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + 5, rows, pal]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const yel = ramp("#e8a91e", 0.45);
  const yelDk = ramp("#bd7415", 0.46);
  const skin = ramp("#f5b99c", 0.36);
  const hair = ramp("#5c3426", 0.45);
  const boot = ramp("#2864a8", 0.48);
  const wood = ramp("#9e6336", 0.48);
  const iron = ramp("#485169", 0.50);
  const kelp = ramp("#2d9150", 0.52);
  const kelpHi = ramp("#5bc46c", 0.40);
  const water = ramp("#3b8dc2", 0.44);
  const facePal = { K: OUT, W: WHITE, C: hx("#f58d82") };

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const pull = Math.sin(ph);
    const lean = pull * 0.08;
    const bob = Math.abs(pull) * 0.8;
    const rPull = pull * -3.4;
    const blink = t >= 27 && t <= 29;

    // 1. Shallow tide puddle base under fisher & kelp
    const wPat = (x, y) => (Math.hypot(x - 1, y - 0.5) < 16.5 && Math.abs(Math.hypot(x, y) - 13.5) < 1.2) ? ramp("#9fdaf2", 0.25) : water;
    S.cyl(0, 0, -2.5, 0.2, 20.5, 21.5, water, wPat);

    const fx = -9.5, fy = -2.5;
    // 2. Sturdy planted blue rubber sea boots
    S.grp(() => {
      for (const [bx, by] of [[fx - 2.6, fy + 3.2], [fx + 3.6, fy + 1.0]]) {
        S.cyl(bx, by, 0, 10.2, 3.0, 2.7, boot);
        S.ell(bx + 1.2, by + 1.6, 1.8, 3.2, 2.4, 2.0, boot);
      }
    });

    // Upper body leaning back gently while hauling the seaweed rake
    S.rot(mul(Rz(-0.2), Ry(-lean)), [fx, fy, 9.0], [pull * -1.4, 0, bob]);

    // 3. Sunny yellow waterproof slicker raincoat torso
    S.grp(() => {
      const coatPat = (x, y, z) => {
        if (Math.abs(x - (fx + 3.5)) < 0.7 && z > 10.5 && z < 23.0) return yelDk;
        if (Math.abs(y - (fy + 3.2)) < 1.0 && Math.abs(z - 14.5) < 1.5 && x < fx + 1) return yelDk;
        return yel;
      };
      S.cyl(fx, fy, 8.8, 25.0, 8.2, 6.2, yel, coatPat);
    });

    // 4. Cheerful chibi head & dark hair peeking beneath hat
    const hx0 = fx + 0.8, hy0 = fy + 1.0, hz0 = 31.8;
    S.ell(hx0 - 1.5, hy0 - 1.8, hz0 - 0.5, 7.6, 7.2, 7.2, hair);
    S.ell(hx0, hy0, hz0, 7.2, 7.0, 6.8, skin);
    if (blink) {
      S.stamp([hx0 + 4.8, hy0 + 5.6, hz0 - 0.4], [
        "KK..KK",
        "C.KK.C"
      ], facePal);
    } else {
      S.stamp([hx0 + 4.8, hy0 + 5.6, hz0 - 0.4], [
        "WK..WK",
        "KK..KK",
        "C.KK.C"
      ], facePal);
    }

    // Classic wide-brimmed flared yellow sou'wester rain hat
    S.line_(() => {
      S.grp(() => {
        S.rot(mul(Rz(-0.2), Ry(-lean - 0.08)), [hx0, hy0, hz0 + 5.0], [pull * -1.4, 0, bob]);
        S.cyl(hx0, hy0, hz0 + 4.6, hz0 + 6.8, 11.4, 9.2, yel);
        S.ell(hx0, hy0, hz0 + 8.0, 7.4, 7.2, 4.9, yel);
        S.end();
      });
    });

    // 5. Yellow raincoat arms reaching down to grip the rake shaft
    const handA = [fx + 3.2, fy + 6.4, 17.5];
    const handB = [fx + 8.5 + rPull * 0.25, fy + 3.0, 16.5];
    S.line_(() => {
      S.chain([[fx - 2.0, fy + 4.5, 22.8], handA], 2.5, 2.3, yel);
      S.chain([[fx + 4.2, fy + 1.5, 22.8], handB], 2.5, 2.3, yel);
      S.ell(handA[0], handA[1], handA[2], 2.2, 2.0, 2.0, skin);
      S.ell(handB[0], handB[1], handB[2], 2.2, 2.0, 2.0, skin);
    });
    S.end();

    // 6. Long diagonal wooden rake shaft + curved iron crosshead & tines
    const r0 = [fx + pull * -1.4 - 4.0, fy + 6.8, 20.5 + bob];
    const r1 = [11.5 + rPull, 7.2, 5.2];
    S.line_(() => {
      S.chain([r0, r1], 1.5, 1.4, wood);
      // Wide iron rake crossbar & 4 curved tines digging into kelp
      S.chain([[r1[0] - 1.5, r1[1] - 5.2, r1[2] + 0.6], [r1[0] + 1.5, r1[1] + 5.2, r1[2] + 0.6]], 1.4, 1.4, iron);
      for (let i = 0; i < 4; i++) {
        const k = i / 3 - 0.5;
        const tx = r1[0] + k * 3.0, ty = r1[1] + k * 9.6;
        S.chain([[tx, ty, r1[2] + 0.6], [tx + 1.6, ty, 1.2]], 0.9, 0.7, iron);
      }
    });

    // 7. Lush fresh waving emerald-green kelp / seaweed ribbons draped over rake!
    S.line_(() => {
      const strands = [
        [-2.8, -3.6, 10.5],
        [-0.4, -1.0, 12.2],
        [1.8, 2.0, 11.4],
        [3.6, 4.6, 9.2]
      ];
      for (let s = 0; s < strands.length; s++) {
        const [ox, oy, slen] = strands[s];
        const pts = [];
        for (let k = 0; k <= 4; k++) {
          const u = k / 4;
          const sw = Math.sin(ph - u * 2.4 + s * 1.1) * (1.8 * u);
          pts.push([r1[0] + ox + u * 5.2 + sw, r1[1] + oy + u * 1.6 - sw * 0.4, 5.8 - u * 4.4]);
        }
        S.chain(pts, 2.2, 1.3, s % 2 === 0 ? kelpHi : kelp);
      }
    });
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nx, ny, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x > 4 && x < size - 5 && y > 4 && y < size - 5 && col[y * size + x]) buf[y * size + x] = s[4][ch];
      }
    }
    // Crisp sea water droplets flicking off freshly hauled kelp
    const dLife = (t % 18) / 18;
    const dx = Math.round(OX + 11 + dLife * 5 - 7), dy = Math.round(OY + 9 - Math.sin(dLife * Math.PI) * 7 - 6);
    if (dx > 6 && dx < size - 7 && dy > 6 && dy < size - 7) {
      buf[dy * size + dx] = FOAM_HI;
      buf[(dy + 3) * size + dx - 2] = FOAM_M;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return seaweed_harvester_fisher_iso;
},
function(){
const old_bookbindery_loft_iso = (() => {
  // 高い書棚が連なる古い製本工房　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 22, 42], L = [255, 244, 210];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2] - oz, zb = q[3] - oz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (oz + s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  const wood = ramp("#6b3f2d", 0.52);
  const woodLt = ramp("#996441", 0.45);
  const floorMat = ramp("#8c573c", 0.48);
  const floorDk = ramp("#593424", 0.50);
  const wallPl = ramp("#b8916b", 0.42);
  const wallDk = ramp("#7d5c45", 0.48);
  const brass = ramp("#d4a442", 0.36);
  const paper = ramp("#e8dcc2", 0.25);
  const sky = [flat("#ffd980"), flat("#ffeda8"), flat("#fff9db")];
  const bookMats = [
    ramp("#9e3036", 0.48), ramp("#2f6e46", 0.48), ramp("#2c4f87", 0.48),
    ramp("#c28e34", 0.45), ramp("#7a3e6b", 0.48), ramp("#c7b69d", 0.38)
  ];
  const sunC = [hx("#ffe49e"), hx("#fff7cf")];
  const moteC = [hx("#ffe699"), hx("#fffce0")];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const motes = [
    { x: 46, y: 27, ph: 0.0 }, { x: 51, y: 31, ph: 0.2 }, { x: 42, y: 33, ph: 0.42 },
    { x: 47, y: 36, ph: 0.65 }, { x: 37, y: 39, ph: 0.14 }, { x: 32, y: 44, ph: 0.78 },
    { x: 40, y: 45, ph: 0.52 }, { x: 26, y: 48, ph: 0.88 }, { x: 35, y: 49, ph: 0.31 }
  ];

  function beamStr(x, y) {
    const k = (y - 20) / 36;
    if (k < 0 || k > 1) return 0;
    const lx = 44 - k * 24, rx = 59 - k * 22;
    if (x < lx || x > rx) return 0;
    return Math.min(1, Math.min(x - lx, rx - x) / ((rx - lx) * 0.45)) * (1 - k * 0.3);
  }

  function build(t, S) {
    // 1. Cutaway oak floor slab & thick walnut base
    const floorPat = (x, y, z, nx, ny, nz) => {
      if (nz < 0.6) return wood;
      const seam = (Math.floor(x + 20) % 4 === 0) || ((Math.floor(y + 20) + Math.floor((x + 20) / 4) * 5) % 9 === 0);
      return seam ? floorDk : floorMat;
    };
    S.box(0, 0, 1.8, 15.2, 15.2, 1.8, floorMat, floorPat);

    // 2. Tall back-left wall (x=-15.2..-12.8) supporting floor-to-ceiling antique bookcase
    S.box(-14.0, 0, 18.8, 1.2, 15.2, 15.6, wallDk);
    // Bookcase packed with colorful jewel-toned leather-bound books on 5 shelves!
    const casePat = (x, y, z, nx, ny, nz) => {
      if (nx < 0.7) return wood;
      if (z > 31.2 || Math.abs(y) > 12.6 || Math.abs(y - 4.0) < 0.9 || Math.abs(y + 4.0) < 0.9) return wood;
      const shelfPos = (z - 4.0) % 5.4;
      if (shelfPos < 1.1) return woodLt;
      const row = Math.floor((z - 4.0) / 5.4);
      const bi = Math.floor((y + 13) * 0.85);
      if (shelfPos > 4.2 + ((bi + row) % 2) * 0.8) return floorDk;
      if (Math.abs(shelfPos - 2.3) < 0.45 && (bi + row) % 3 === 0) return brass;
      return bookMats[(bi * 3 + row * 5) % bookMats.length];
    };
    S.box(-11.4, 0, 18.6, 1.7, 13.8, 15.0, wood, casePat);
    // Brass rolling ladder rail & leaning wooden ladder on left bookcase
    S.line_(() => {
      S.box(-9.4, 0, 29.8, 0.5, 13.5, 0.5, brass);
      S.box(-8.6, 4.2, 16.4, 0.6, 0.5, 13.4, woodLt);
      S.box(-8.6, 8.2, 16.4, 0.6, 0.5, 13.4, woodLt);
      for (let rz = 7.5; rz <= 27.5; rz += 5.0) S.box(-8.6, 6.2, rz, 0.5, 2.0, 0.45, woodLt);
    });

    // 3. Tall back-right wall (y=-15.2..-12.8) featuring sunlit arched mullioned loft casement
    const casementPat = (x, y, z, nx, ny, nz) => {
      if (ny < 0.7) return wallDk;
      if (z > 32.0) return wood;
      const inPane = Math.abs(x - 1.0) < 7.2 && z > 13.0 && (z < 23.0 || Math.hypot(x - 1.0, z - 23.0) < 7.2);
      if (!inPane) return wallPl;
      if (Math.abs(x - 1.0) < 0.8 || Math.abs(z - 19.2) < 0.7 || Math.abs(z - 25.0) < 0.7) return wood;
      return sky[z > 24.5 ? 2 : (z > 19.0 ? 1 : 0)];
    };
    S.box(1.2, -14.0, 18.8, 14.0, 1.2, 15.6, wallPl, casementPat);
    // Wooden casement sill ledge
    S.box(1.0, -12.0, 12.6, 8.2, 1.4, 0.9, woodLt);

    // 4. Oak bookbindery workbench beneath the sunlit casement
    S.line_(() => {
      for (const lx of [-2.8, 11.2]) for (const ly of [-10.0, -2.0]) {
        S.box(lx, ly, 6.4, 0.9, 0.9, 3.0, wood);
      }
      S.box(4.2, -6.0, 10.2, 8.4, 4.9, 1.1, woodLt);
      // Open cream folio book resting on left of desk
      S.box(0.0, -5.6, 11.9, 3.2, 2.3, 0.6, bookMats[0]);
      S.box(0.0, -5.6, 12.6, 2.8, 1.9, 0.35, paper);
      // Brass bookbinding screw press on right of desk
      S.box(8.8, -6.0, 12.2, 2.8, 2.4, 0.9, wood);
      S.box(8.8, -6.0, 14.8, 2.6, 2.2, 0.65, woodLt);
      S.cyl(8.8, -6.0, 12.8, 17.6, 0.5, 0.5, brass);
      S.box(8.8, -6.0, 17.7, 2.1, 0.5, 0.45, brass);
      // Small brass glue pot beside scroll
      S.cyl(4.4, -7.2, 11.3, 13.6, 0.9, 0.8, brass);
      // Small oak workshop stool in front of desk
      S.box(3.5, 2.4, 6.8, 2.6, 2.2, 0.7, woodLt);
      for (const sx of [1.6, 5.4]) for (const sy of [1.0, 3.8]) S.box(sx, sy, 5.0, 0.5, 0.5, 1.8, wood);
    });
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Opaque Bayer-dithered diagonal golden sunbeam washing warmly over the loft interior
    const breath = 0.88 + Math.sin(t / N * Math.PI * 2) * 0.12;
    for (let y = 18; y < 58; y++) {
      for (let x = 16; x < 62; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const b = beamStr(x, y) * breath;
        if (b <= 0.20) continue;
        const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (b > 0.72 && n < 0.18) buf[i] = sunC[1];
        else if (b > 0.44 && n < 0.20) buf[i] = sunC[0];
      }
    }
    // Drifting golden dust motes floating inside the sunlit beam
    for (const m of motes) {
      const u = (t / N + m.ph) % 1;
      const mx = Math.round(m.x + Math.sin(u * Math.PI * 2) * 2.0);
      const my = Math.round(m.y + Math.cos(u * Math.PI * 2) * 1.6 - Math.sin(u * Math.PI) * 2.0);
      if (mx > 8 && mx < size - 9 && my > 8 && my < size - 9 && col[my * size + mx] && beamStr(mx, my) > 0.08) {
        buf[my * size + mx] = Math.sin(u * Math.PI * 2 + 1) > 0.2 ? moteC[1] : moteC[0];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return old_bookbindery_loft_iso;
}
]);
