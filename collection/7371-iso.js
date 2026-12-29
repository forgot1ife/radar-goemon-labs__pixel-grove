window.pixelBatch("7371-iso",[
function(){
const sand_whirl_shield_fx_iso = (() => {
  // 砂粒が帯になって守る砂塵の環 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), rid = new Int16Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [74, 38, 22], L = [255, 250, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#362016");
  const ochre = ramp("#be8238", 0.52);
  const gold = ramp("#ebb44e", 0.46);
  const cream = ramp("#ffe49e", 0.36);
  const gritDk = hx("#75461b");
  const gritHi = hx("#fff4c4");

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.44 ? 1 : 0; }

  function plotSphere3D(wx, wy, wz, rad, mat, id, streak) {
    const sx0 = OX + (wx - wy);
    const sy0 = OY + (wx + wy) * 0.5 - wz;
    const depthBase = wx + wy + wz;
    const r = Math.ceil(rad);
    const xa = Math.max(2, Math.floor(sx0 - r)), xb = Math.min(size - 3, Math.ceil(sx0 + r));
    const ya = Math.max(2, Math.floor(sy0 - r)), yb = Math.min(size - 3, Math.ceil(sy0 + r));
    const r2 = rad * rad;
    for (let y = ya; y <= yb; y++) {
      const dy = y - sy0;
      for (let x = xa; x <= xb; x++) {
        const dx = x - sx0;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const dz = Math.sqrt(r2 - d2);
        const dv = depthBase + dz * 1.45;
        const i = y * size + x;
        if (dv <= dep[i]) continue;
        dep[i] = dv;
        rid[i] = id;
        // Convert screen normal offset into approximate 3D normal for crisp shading
        const nx = (dx * 0.5 - dy * 0.35) / rad;
        const ny = (-dx * 0.5 - dy * 0.35) / rad;
        const nz = (-dy * 0.72 + dz * 0.65) / rad;
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        const pal = streak ? (dz > rad * 0.55 ? cream : gold) : mat;
        col[i] = pal[shade(l)];
      }
    }
  }

  function renderRing(angleSpin, tiltX, tiltY, radiusX, radiusY, tubeBase, id, streakOffset) {
    const cx = Math.cos(tiltX), sx = Math.sin(tiltX);
    const cy = Math.cos(tiltY), sy = Math.sin(tiltY);
    const segs = 112;
    for (let k = 0; k < segs; k++) {
      const u = (k / segs) * Math.PI * 2;
      const ua = u + angleSpin;
      const lx = Math.cos(ua) * radiusX;
      const ly = Math.sin(ua) * radiusY;
      const lz = Math.sin(u * 3 + streakOffset) * 1.8;
      const y1 = ly * cx - lz * sx;
      const z1 = ly * sx + lz * cx;
      const wx = lx * cy + z1 * sy;
      const wy = y1;
      const wz = -lx * sy + z1 * cy;
      // Smooth flowing sand ribbon thickness without jagged beads
      const wave = 0.82 + 0.26 * Math.sin(u * 2 + streakOffset * 1.4);
      const rad = tubeBase * wave;
      const isStreak = ((k + Math.round(streakOffset * 10)) % 10 < 3);
      const mat = ((k + id) % 3 === 0) ? gold : ochre;
      plotSphere3D(wx, wy, wz, rad, mat, id, isStreak);
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); rid.fill(0); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;

    // Two crossing tilted 3D orbital sand vortex rings spinning smoothly in opposing directions!
    renderRing(ph, 0.62, 0.42, 20.6, 18.6, 2.75, 1, ph * 2);
    renderRing(-ph + 0.9, -0.58, 0.50, 19.0, 20.8, 2.55, 2, -ph * 2 + 1.5);

    // Clean outward-flying 3D sand grains spiraling smoothly off the rings
    for (let j = 0; j < 20; j++) {
      const life = ((t / N) * 2 + j * 0.217) % 1;
      const baseA = j * 1.618 * Math.PI * 2 + ph * (j % 2 === 0 ? 1 : -1);
      const expand = 17.5 + life * 8.2;
      const tilt = (j % 2 === 0) ? 0.58 : -0.54;
      const lx = Math.cos(baseA) * expand;
      const ly = Math.sin(baseA) * expand;
      const lz = Math.sin(baseA * 2 + j) * 3.0 + (life - 0.3) * 6.0;
      const wy = ly * Math.cos(tilt) - lz * Math.sin(tilt);
      const wz = ly * Math.sin(tilt) + lz * Math.cos(tilt);
      const wx = lx;
      const sx = Math.round(OX + (wx - wy));
      const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
      const dv = wx + wy + wz;
      if (sx < 6 || sy < 6 || sx > size - 7 || sy > size - 7) continue;
      const i = sy * size + sx;
      if (dv <= dep[i]) continue;
      dep[i] = dv;
      rid[i] = 3;
      col[i] = life < 0.38 ? gritHi : (j % 3 === 0 ? gold[3] : ochre[2]);
    }

    // Crisp subtle inner ridge where crossing rings weave in front of each other
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && rid[j] !== rid[i] && rid[i] !== 3 && rid[j] !== 3 && dep[j] > dep[i] + 6.5) {
            c = gritDk;
            break;
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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
return sand_whirl_shield_fx_iso;
},
function(){
const eye_chart_occluder_iso = (() => {
  // 片目を隠す黒い視力検査遮眼子 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [20, 22, 34], L = [228, 236, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#141520");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.25;
            }
          }
        }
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
    hs = s; hlz = oz + s * dz;
    return true;
  }

  const matte = ramp("#3a3d52", 0.56);
  const rimC = ramp("#58617d", 0.45);
  const bowlIn = ramp("#282a3a", 0.52);
  const handleW = ramp("#f0f5fb", 0.35);
  const collar = ramp("#9db0c8", 0.42);
  const grip = ramp("#c6d6ea", 0.40);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.28;
    const nod = Math.cos(ph) * 0.08;

    // Gentle side-to-side tilting medical check motion around the handle bottom!
    const M = mul(Rz(sway * 0.7), mul(Rx(0.18 + nod), Ry(-0.35 + sway * 0.4)));
    S.rot(M, [0, 0, -24]);

    // Slender white cylindrical handle with hygienic grip band and rounded end cap
    S.grp(() => {
      S.ell(0, 0, -22.5, 3.0, 3.0, 2.2, handleW);
      S.cyl(0, 0, -22.5, 0.5, 2.7, 2.9, handleW, (x, y, z) => {
        if (z > -13.0 && z < -9.0) return grip;
        return handleW;
      });
      // Tapered collar neck joining handle to black eye shield ladle
      S.cyl(0, 0, 0.0, 5.2, 3.0, 4.4, collar);
    });

    // Rotated cupped black circular eye occluder bowl facing front-left!
    const bowlM = mul(M, mul(Rx(1.18), Rz(0.25)));
    S.rot(bowlM, [0, 0, 14.5]);
    S.grp(() => {
      // Thick smooth rounded back shell of the ladle cup
      S.ell(0, 0, 12.2, 16.5, 16.5, 5.8, matte);
      // Hollow concave front face with rounded raised rim edge
      S.tube(0, 0, 11.2, 16.5, 16.0, 16.8, 2.3, 12.8, rimC, (x, y, z, inn) => inn ? bowlIn : rimC);
    });
    S.end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 2, ry = p.r * 1.2248 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX), sy = (y + 0.5 - OY);
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(0, 0, hlz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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
return eye_chart_occluder_iso;
},
function(){
const persimmon_smoothie_cup_iso = (() => {
  // 鮮やかな柿色スムージーグラス 12fps・48コマ（アイソメトリック立体）
  const canvas = document.createElement("canvas");
  const size = 82, N = 48;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2c1b24", D: "#4c394e", S: "#7c94b8", A: "#b4cce8", C: "#e2f2ff", W: "#fffdf8",
    O: "#a83d12", P: "#d45516", Q: "#f07618", R: "#ff9a2e", T: "#ffc45e", Y: "#ffe596",
    g: "#265222", G: "#3d7a2d", L: "#62a83c", l: "#99d45e", b: "#6b4328", B: "#8c5c38"
  };
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y);
    }
  }

  // Plump rounded tulip isometric glass profile
  const cx = 39.5, topY = 25, botY = 66, aspect = 0.39;
  function cupRxAt(y) {
    const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    // Soft bulbous middle curving in toward thick base foot
    return 19.2 + Math.sin(q * Math.PI * 0.96) * 6.8 - q * 3.8;
  }

  function hexToABGR(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) pal32[k] = hexToABGR(v);

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 1.65 * Math.sin(ph * 2);
    const surfBaseY = 30.5;

    // 1. Thick clear glass base foot (rounded isometric disc)
    for (let y = botY + 4; y >= botY - 1; y--) {
      const r = 16.0 - Math.max(0, y - botY) * 0.45;
      oval(y >= botY + 3 ? "D" : y >= botY + 1 ? "S" : "A", cx, y, r, r * aspect);
    }

    // 2. Back interior translucent glass lip & upper wall
    for (let y = topY; y <= surfBaseY + 2; y++) {
      const r = cupRxAt(y);
      oval(y < topY + 3 ? "C" : "A", cx, y, r, r * aspect);
    }

    // 3. Juicy rim-mounted persimmon wedge sitting snugly at upper-right rim
    const wx = cx + 16.5, wy = topY - 1.0;
    for (let dy = -10; dy <= 7; dy++) {
      for (let dx = -4; dx <= 11; dx++) {
        const d = Math.hypot(dx - 1.5, dy + 1.0);
        if (d > 10.0 || (dx * 0.72 - dy * 0.68) < -0.5) continue;
        const a = Math.atan2(dy + 1.0, dx - 1.5);
        const spoke = Math.abs(Math.sin(a * 3.0)) < 0.14 && d > 2.2 && d < 8.4;
        if (d > 8.3) dot(dx < 3 ? "Q" : "O", wx + dx, wy + dy);
        else if (spoke) dot("Y", wx + dx, wy + dy);
        else if (d > 5.8) dot(dy < -2 ? "T" : "R", wx + dx, wy + dy);
        else dot(dy < 0 ? "Y" : "T", wx + dx, wy + dy);
      }
    }

    // 4. Rich velvety persimmon smoothie body volume inside curved glass
    for (let y = surfBaseY - 2; y <= botY + 2; y++) {
      const r = cupRxAt(y);
      const rIn = r - 2.1;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const surfY = surfBaseY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.8;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rIn / r) {
          dot(u < -0.86 ? "C" : u > 0.86 ? "S" : "A", x, y);
        } else if (y > botCurve - 1.2) {
          dot(y > botCurve ? "S" : "A", x, y);
        } else {
          const depth = (y - surfY) / Math.max(1, botCurve - surfY);
          const swirl = Math.sin(u * 5.2 + depth * 6.0 - ph * 2) * 0.08;
          const v = depth + swirl;
          if (v > 0.82) dot("O", x, y);
          else if (u < -0.46) dot(v < 0.35 ? "T" : v < 0.68 ? "R" : "Q", x, y);
          else if (u < 0.18) dot(v < 0.42 ? "R" : v < 0.72 ? "Q" : "P", x, y);
          else if (u < 0.62) dot(v < 0.50 ? "Q" : "P", x, y);
          else dot("O", x, y);
        }
      }
    }

    // 5. Thick refractive glass base highlight curve
    for (let x = Math.ceil(cx - 15.8); x <= Math.floor(cx + 15.8); x++) {
      const u = (x - cx) / 15.8;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (15.8 * aspect) + 0.6;
      dot(u < 0.15 ? "C" : "A", x, Math.round(arcY));
      dot(u < -0.05 ? "W" : "S", x, Math.round(arcY + 1));
    }

    // 6. Swaying glossy isometric smoothie meniscus ellipse with cream ripple
    const surfR = cupRxAt(surfBaseY) - 2.0;
    const surfRy = surfR * aspect;
    for (let y = Math.floor(surfBaseY - surfRy - 3); y <= Math.ceil(surfBaseY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const localY = surfBaseY + u * tilt;
        const v = (y - localY) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.82) dot(v < 0 ? "Q" : "Y", x, y);
        else if (rr < 0.25 && Math.sin(ph * 2) > -0.2) dot("T", x, y);
        else if (u < -0.18 && v > -0.15) dot("Y", x, y);
        else if (u < 0.35) dot("T", x, y);
        else dot("R", x, y);
      }
    }

    // 7. Curved front & back clear glass rim lip
    const rimRx = cupRxAt(topY) + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? "C" : "A", x, y - 1);
      dot(front ? (Math.cos(a) < 0.2 ? "W" : "A") : "C", x, y);
      if (front) dot("S", x, y + 1);
    }

    // 8. Signature green 4-lobed persimmon calyx leaf + woody stem resting on center meniscus!
    const lcx = cx - 0.5, lcy = surfBaseY - 1.5 + tilt * 0.08;
    const leafAngles = [-0.45, 0.55, 2.35, -2.55];
    for (const ang of leafAngles) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let dist = 0; dist <= 13.5; dist += 0.5) {
        const w = Math.sin((dist / 13.5) * Math.PI) * 4.4;
        for (let s = -w; s <= w; s += 0.6) {
          const px = lcx + ca * dist - sa * s;
          const py = lcy + sa * dist * 0.56 + ca * s * 0.56 - Math.sin((dist / 13.5) * Math.PI) * 1.8;
          let ch = "G";
          if (Math.abs(s) > w * 0.68 || dist > 11.6) ch = "g";
          else if (Math.abs(s) < 0.65 && dist > 1.8 && dist < 10.5) ch = "l";
          else if (s < 0 && ang < 0.9) ch = "L";
          dot(ch, px, py);
        }
      }
    }
    // Small curled brown woody calyx stem rising at center
    for (let k = 0; k <= 7; k++) {
      const sx = lcx + Math.sin(k * 0.28) * 1.8;
      const sy = lcy - k;
      dot("b", sx - 1, sy); dot("B", sx, sy);
    }
    dot("l", lcx + 2, lcy - 7);

    // 9. Crisp curved glass specular streak on left belly + subtle right rim glint
    for (let y = 34; y <= 60; y++) {
      const r = cupRxAt(y);
      const lx = Math.round(cx - r * 0.69);
      const rx = Math.round(cx + r * 0.76);
      if (y < 52) { dot("W", lx, y); dot("C", lx + 1, y); }
      else if (y < 58) dot("C", lx, y);
      if (y > 38 && y < 52) dot("C", rx, y);
    }

    // 10. Gentle sparkle on juicy persimmon slice
    const sp = t % 24;
    if (sp < 6) {
      const sx = Math.round(wx + 6), sy = Math.round(wy - 4);
      dot("W", sx, sy);
      if (sp >= 1 && sp <= 4) {
        dot("Y", sx - 1, sy); dot("Y", sx + 1, sy); dot("Y", sx, sy - 1); dot("Y", sx, sy + 1);
      }
    }

    // Crisp 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return persimmon_smoothie_cup_iso;
},
function(){
const alpine_cowbell_pasture_iso = (() => {
  // 雪峰を望む緑の高原牧場風景 12fps・48コマ（アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [32, 34, 58], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#1e202c");
  const rock = ramp("#666c80", 0.52);
  const dirt = ramp("#9a6a42", 0.50);
  const clay = ramp("#7d5034", 0.54);
  const grass = ramp("#65bf42", 0.44);
  const grassDk = ramp("#419432", 0.48);
  const grassSh = ramp("#387d52", 0.50);
  const pine = ramp("#2e6f40", 0.50);
  const pineSh = ramp("#1f4d36", 0.54);
  const wood = ramp("#9e6238", 0.52);
  const peakRock = ramp("#6b82a2", 0.50);
  const snow = ramp("#f4f9ff", 0.28);
  const snowSh = ramp("#c0d8f2", 0.34);
  const flowerW = hx("#fffdf2");
  const flowerY = hx("#ffe259");

  // Compact cutaway diorama block sized to fit comfortably at ~83% occupancy in 80x80
  const H = 16.5;
  function groundZ(x, y) {
    const hill = Math.max(0, -(x + y) * 0.14) + Math.sin(x * 0.18) * 0.8 + Math.cos(y * 0.20) * 0.8;
    const mound = Math.exp(-((x + 4.5) * (x + 4.5) + (y + 4) * (y + 4)) / 120) * 2.2;
    return 1.2 + hill + mound;
  }
  function peakZ(x, y) {
    const p1 = Math.max(0, 21.8 - Math.hypot((x + 9.2) * 1.28, (y + 9.8) * 1.28) * 2.35);
    const p2 = Math.max(0, 16.5 - Math.hypot((x + 12.2) * 1.48, (y + 0.8) * 1.38) * 2.25);
    const p3 = Math.max(0, 18.2 - Math.hypot((x + 0.8) * 1.38, (y + 11.8) * 1.48) * 2.25);
    return Math.max(p1, p2, p3);
  }

  // Precompute static diorama raster buffer + per-pixel cloud-shadow variant once at init!
  const baseCol = new Uint32Array(len);
  const baseShCol = new Uint32Array(len);
  const baseDep = new Float32Array(len);
  const baseBand = new Float32Array(len); // (x - y*0.75) for smooth animated cloud shadow sweep
  const hasCloudable = new Uint8Array(len);
  baseDep.fill(-1e9);

  function setVox(wx, wy, wz, c, shC, cloudable) {
    const sx = Math.round(OX + (wx - wy));
    const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx;
    const dv = wx + wy + wz;
    if (dv >= baseDep[i]) {
      baseDep[i] = dv;
      baseCol[i] = c;
      baseShCol[i] = shC;
      baseBand[i] = wx - wy * 0.75;
      hasCloudable[i] = cloudable ? 1 : 0;
    }
  }
  function voxLine(a, b, c, shC, cloudable) {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 1.6));
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      setVox(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, c, shC, cloudable);
    }
  }
  function initPine(cx, cy, baseZ, h) {
    for (let z = 0; z <= 2.6; z += 0.6) setVox(cx, cy, baseZ + z, wood[0], wood[0], 0);
    for (let z = 1.8; z <= h; z += 0.55) {
      const r = (1 - (z - 1.8) / (h - 1.3)) * 2.8;
      for (let dy = -r; dy <= r; dy += 0.6) {
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy <= r * r) {
            const si = dx - dy < -0.5 ? 3 : dx - dy < 1.1 ? 2 : 1;
            setVox(cx + dx, cy + dy, baseZ + z, pine[si], pineSh[Math.max(0, si - 1)], 1);
          }
        }
      }
    }
  }

  // Build static cutaway earth/rock block, meadow, wildflowers, peaks, pines & wooden fence
  const zBot = -8.0;
  for (let y = -H; y <= H; y += 0.45) {
    for (let x = -H; x <= H; x += 0.45) {
      const gz = groundZ(x, y);
      const pz = peakZ(x, y);
      const topZ = Math.max(gz, gz + pz - 3.0);

      if (y >= H - 0.46 || x >= H - 0.46) {
        const lit = (y >= H - 0.46) ? 2 : 1;
        for (let z = zBot; z <= gz; z += 0.45) {
          let c, shC, cl = 0;
          if (z > gz - 2.0) { c = grass[lit]; shC = grassSh[lit]; cl = 1; }
          else if (z > gz - 4.8) { c = dirt[lit]; shC = dirt[lit]; }
          else if (z > zBot + 3.2) { c = clay[lit]; shC = clay[lit]; }
          else { c = rock[lit]; shC = rock[lit]; }
          if (z <= gz - 2.0 && ((Math.floor(x) * 3 + Math.floor(y) * 5 + Math.floor(z) * 7) & 15) === 0) {
            c = rock[Math.max(0, lit - 1)]; shC = c;
          }
          setVox(x, y, z, c, shC, cl);
        }
      }

      if (pz > 3.5) {
        const dx = peakZ(x + 0.5, y) - pz, dy = peakZ(x, y + 0.5) - pz;
        const nx = -dx, ny = -dy, nz = 0.55;
        const l = (nx * -0.35 + ny * 0.55 + nz * 0.75) / (Math.hypot(nx, ny, nz) || 1);
        const isSnow = (pz > 9.8 + Math.sin(x * 0.55 + y * 0.45) * 1.1);
        const mc = isSnow ? (l > 0.36 ? snow[4] : (l > 0.10 ? snow[2] : snowSh[2])) : (l > 0.35 ? peakRock[3] : (l > 0.08 ? peakRock[2] : peakRock[1]));
        setVox(x, y, topZ, mc, mc, 0);
        if (x < H && y < H) { setVox(x, y, topZ - 0.7, mc, mc, 0); setVox(x, y, topZ - 1.4, mc, mc, 0); }
      } else {
        const gnx = -(groundZ(x + 0.45, y) - gz), gny = -(groundZ(x, y + 0.45) - gz);
        const gl = (gnx * -0.3 + gny * 0.5 + 0.5) / (Math.hypot(gnx, gny, 0.5) || 1);
        const dither = ((Math.round(x * 2) * 3 + Math.round(y * 2) * 5) & 7) === 0;
        const pal = gl > 0.88 ? grass : grassDk;
        const idx = gl > 0.92 ? 3 : (dither ? 3 : 2);
        setVox(x, y, gz, pal[idx], grassSh[dither ? 2 : 1], 1);
        if (x > 1 && y > 1 && (Math.abs(Math.sin(x * 4.5 + y * 7.3)) > 0.985)) {
          const fc = (Math.round(x + y) % 2 === 0) ? flowerW : flowerY;
          setVox(x, y, gz + 0.7, fc, grassSh[2], 1);
        }
      }
    }
  }

  for (const [tx, ty, th] of [[-11, 5, 7.6], [-7.5, 8.5, 6.6], [5, -10, 7.8], [9.5, -6.5, 6.8], [-1.5, -1.5, 7.0]]) {
    initPine(tx, ty, groundZ(tx, ty), th);
  }
  const posts = [[-10, 13.5], [-2.5, 11.5], [5, 10], [11.5, 12.5]];
  for (let i = 0; i < posts.length; i++) {
    const [fx, fy] = posts[i], fz = groundZ(fx, fy);
    voxLine([fx, fy, fz], [fx, fy, fz + 5.2], wood[2], wood[0], 1);
    voxLine([fx - 0.45, fy, fz], [fx - 0.45, fy, fz + 5.2], wood[3], wood[1], 1);
    if (i < posts.length - 1) {
      const [nx, ny] = posts[i + 1], nz = groundZ(nx, ny);
      voxLine([fx, fy, fz + 1.8], [nx, ny, nz + 1.8], wood[3], wood[1], 1);
      voxLine([fx, fy, fz + 4.0], [nx, ny, nz + 4.0], wood[3], wood[1], 1);
    }
  }

  // Precompute static outline mask around the diorama block
  const outlineMask = new Uint8Array(len);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (baseCol[i]) continue;
      if ((x > 0 && baseCol[i - 1]) || (x < size - 1 && baseCol[i + 1]) || (y > 0 && baseCol[i - size]) || (y < size - 1 && baseCol[i + size])) {
        outlineMask[i] = 1;
      }
    }
  }

  function render(t) {
    const cloudBand = ((t / N) * 76) - 38;
    // Ultra-fast per-frame pass: apply sweeping cloud shadow tint over precomputed diorama!
    for (let i = 0; i < len; i++) {
      const bc = baseCol[i];
      if (!bc) { buf[i] = outlineMask[i] ? OUT : 0; continue; }
      if (hasCloudable[i] && Math.abs(baseBand[i] - cloudBand) < 9.5) buf[i] = baseShCol[i];
      else buf[i] = bc;
    }

    // Tiny fluffy white cloud drifting cleanly across the shoulder so center peak stays razor sharp on frame 0
    const ph = (t / N) * Math.PI * 2;
    const cx = -14 + (((t + 36) % N) / N) * 28;
    const cy = -11 + Math.sin(ph) * 1.4;
    const cz = 17.5;
    const cloudPx = [];
    for (let dz = -1.3; dz <= 1.4; dz += 0.65) {
      for (let dy = -1.8; dy <= 1.8; dy += 0.65) {
        for (let dx = -3.2; dx <= 3.2; dx += 0.65) {
          if ((dx * dx) / 10 + (dy * dy) / 3.4 + (dz * dz) / 2 <= 1) {
            const wx = cx + dx, wy = cy + dy, wz = cz + dz;
            const sx = Math.round(OX + (wx - wy));
            const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
            if (sx >= 5 && sy >= 5 && sx <= size - 6 && sy <= size - 6) {
              const i = sy * size + sx;
              if (wx + wy + wz > baseDep[i] - 2) {
                buf[i] = dz > 0 ? snow[4] : snowSh[3];
                cloudPx.push(i);
              }
            }
          }
        }
      }
    }
    // Crisp dark rim on floating cloud puff pixels
    for (const i of cloudPx) {
      for (const off of [-1, 1, -size, size]) {
        const j = i + off;
        if (!buf[j]) buf[j] = OUT;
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
return alpine_cowbell_pasture_iso;
},
function(){
const tin_shadow_candle_cone_iso = (() => {
  // 星穴から光が漏れるブリキの傘 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 57;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [14, 16, 36], L = [205, 220, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#121324");

  const navy = ramp("#2b386b", 0.58);
  const navyRim = ramp("#40518f", 0.45);
  const brass = ramp("#e0af4c", 0.52);
  const glowA = flat("#ffd554");
  const glowB = flat("#fff4a8");
  const glowDim = flat("#d68e28");

  // Pierced star/dot hole coordinates in cylindrical (angle, height) space
  const holes = [
    [-0.18, 12.0, 1.9], [0.45, 16.5, 2.2], [-0.85, 18.0, 1.8],
    [1.15, 13.5, 1.7], [0.15, 25.0, 2.0], [-0.55, 29.0, 1.6],
    [0.90, 27.5, 1.8], [-0.08, 36.0, 1.7], [0.68, 38.5, 1.5],
    [-1.20, 28.0, 1.5], [1.45, 21.0, 1.4], [-0.30, 8.2, 1.6],
    [0.72, 9.0, 1.7], [0.22, 19.5, 1.5]
  ];

  let prims = [], sparks = [], nid = 0, gid = 0;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Warm flickering candlelight base pool
    S.cyl(0, 0, 0.5, 2.0, 19.6, 19.0, brass);
    S.cyl(0, 0, 1.8, 3.8, 18.6, 16.8, navyRim);

    // Tall conical pierced deep-navy tin candle shade with twinkling star holes!
    S.cyl(0, 0, 3.6, 39.5, 16.8, 2.0, navy, (x, y, z) => {
      const ang = Math.atan2(y, x);
      const rNow = 16.8 + (2.0 - 16.8) * ((z - 3.6) / 35.9);
      for (let hIdx = 0; hIdx < holes.length; hIdx++) {
        const [ha, hz0, hr] = holes[hIdx];
        const hz = hz0 * 0.84;
        let da = ang - ha;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const arcD = da * rNow;
        const dz = z - hz;
        const isStar = (hIdx % 2 === 0);
        const d = isStar ? (Math.abs(arcD) + Math.abs(dz)) * 0.78 : Math.hypot(arcD, dz);
        if (d < hr * 0.92) {
          const flick = Math.sin(ph * 4 + hIdx * 1.9);
          if (d < hr * 0.48) return flick > -0.25 ? glowB : glowA;
          return flick > 0.35 ? glowA : glowDim;
        }
      }
      if (Math.abs(ang - 0.1) < 0.04) return navyRim;
      return navy;
    });

    // Top turned brass finial cap & compact hanging loop
    S.grp(() => {
      S.cyl(0, 0, 39.2, 41.2, 2.8, 1.8, brass);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        S.ell(Math.cos(a) * 2.6, -Math.cos(a) * 1.4, 43.4 + Math.sin(a) * 2.4, 0.95, 0.95, 0.95, brass);
      }
    });

    // Tiny warm candlelight sparkle flecks floating near star holes
    for (let j = 0; j < 4; j++) {
      const tp = (t + j * 12) % N;
      if (tp < 7) {
        const fx = OX + [-14, 15, -7, 10][j];
        const fy = OY - [12, 16, 26, 22][j];
        sparks.push([fx, fy, tp === 3 ? 1 : 0, glowB[0]]);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX), sy = (y + 0.5 - OY);
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      put(q[0], q[1], q[3]);
      if (q[2] === 1) {
        put(q[0] - 1, q[1], glowA[0]); put(q[0] + 1, q[1], glowA[0]);
        put(q[0], q[1] - 1, glowA[0]); put(q[0], q[1] + 1, glowA[0]);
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
return tin_shadow_candle_cone_iso;
},
function(){
const wooden_shoe_carousel_iso = (() => {
  // 回転する木製の丸い靴飾り台 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 26, 22], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#281614");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M) { curM = M; curT = [0, 0, 0]; },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      ox = M[0] * X0 + M[3] * Y0; oy = M[1] * X0 + M[4] * Y0; oz = M[2] * X0 + M[5] * Y0;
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

  const woodBase = ramp("#7d4d2c", 0.56);
  const woodTier = ramp("#ba7c45", 0.48);
  const woodRim = ramp("#8f5831", 0.52);
  const woodGrain = ramp("#a56b38", 0.48);
  const sole = ramp("#f4efe4", 0.36);

  const shoesBot = [
    ramp("#d94c4c", 0.46), // red
    ramp("#3b7de0", 0.46), // blue
    ramp("#8b52c9", 0.48), // purple
    ramp("#d98b34", 0.46)  // tan
  ];
  const shoesTop = [
    ramp("#4aa854", 0.46), // green
    ramp("#f0c038", 0.42), // yellow
    ramp("#e05c94", 0.46), // pink
    ramp("#42b0cc", 0.46)  // cyan
  ];

  function drawTier(ang, zBase, rad, shoeMats) {
    S.rot(Rz(ang));
    // Round wooden turntable platter with chamfered rim
    S.cyl(0, 0, zBase, zBase + 3.2, rad, rad, woodTier, (x, y, z) => {
      const rr = Math.hypot(x, y);
      if (z < zBase + 1.2 || rr > rad - 1.4) return woodRim;
      if (((Math.round(x * 1.4) + Math.round(y * 0.4)) & 3) === 0 && z > zBase + 2.5) return woodGrain;
      return woodTier;
    });
    // 4 radial vertical wooden compartment dividers
    for (let i = 0; i < 4; i++) {
      const da = ang + i * (Math.PI / 2);
      S.rot(Rz(da));
      S.box(rad * 0.52, 0, zBase + 6.4, rad * 0.40, 1.0, 3.2, woodRim);
    }
    // 4 cute tiny colorful 3D shoes nestled inside each compartment!
    for (let i = 0; i < 4; i++) {
      const sa = ang + i * (Math.PI / 2) + Math.PI / 4;
      S.rot(Rz(sa));
      const sx = rad * 0.60;
      const mat = shoeMats[i];
      S.grp(() => {
        // White rubber sole
        S.box(sx, 0, zBase + 3.9, 4.4, 2.3, 0.85, sole);
        // Shoe upper toe-box + heel cuff
        S.ell(sx + 1.5, 0, zBase + 5.5, 3.1, 2.2, 1.6, mat);
        S.box(sx - 1.8, 0, zBase + 6.3, 2.2, 2.1, 2.1, mat, (x, y, z) => (z > zBase + 7.6 ? sole : mat));
      });
    }
    S.end();
  }

  // Precompute static pedestal base + turned central column once at init to speed up rotating raycast!
  const baseCol = new Uint32Array(len), baseLin = new Uint32Array(len), baseDep = new Float32Array(len), baseOid = new Int16Array(len);
  let baseReady = false;

  function rasterPrims(list, dstCol, dstLin, dstDep, dstOid) {
    for (const p of list) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.38 + 1, ry = p.r * 1.20 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dstDep[i] >= far) continue;
          const sx = (x + 0.5 - OX), sy = (y + 0.5 - OY);
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dstDep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dstDep[i] = dv; dstOid[i] = p.id;
          dstCol[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          dstLin[i] = r[0];
        }
      }
    }
  }

  function buildStaticBase() {
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    S.grp(() => {
      S.cyl(0, 0, 0.0, 3.2, 17.5, 16.0, woodBase);
      S.cyl(0, 0, 3.0, 4.8, 12.0, 10.5, woodRim);
      S.cyl(0, 0, 4.6, 39.5, 3.8, 3.4, woodBase);
      S.cyl(0, 0, 39.2, 41.2, 4.6, 4.6, woodRim);
      S.ell(0, 0, 43.2, 3.6, 3.6, 2.8, woodTier);
    });
    baseCol.fill(0); baseDep.fill(-1e9); baseOid.fill(0);
    rasterPrims(prims, baseCol, baseLin, baseDep, baseOid);
    baseReady = true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Lower wider tier rotating COUNTER-CLOCKWISE (live true 3D raycast!)
    drawTier(-ph, 7.6, 21.6, shoesBot);
    // Upper slightly smaller tier rotating CLOCKWISE!
    drawTier(ph + 0.35, 24.4, 18.2, shoesTop);
  }

  function render(t) {
    if (!baseReady) buildStaticBase();
    prims = []; curM = null; curT = null; nid = 10; gid = 0;
    build(t);
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); buf.fill(0);
    rasterPrims(prims, col, lin, dep, oid);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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
return wooden_shoe_carousel_iso;
},
function(){
const sun_brim_gardening_hat_iso = (() => {
  // 首日除け布付きの園芸帽子 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 42, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [54, 38, 36], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#2e2024");
  const straw = ramp("#dfc08f", 0.48);
  const strawWeave = ramp("#cca56c", 0.50);
  const ribbon = ramp("#568f68", 0.52);
  const flap = ramp("#72b0d8", 0.48);
  const flapStitch = ramp("#b4ddf5", 0.34);

  // Precompute static 3D woven straw hat crown, wide brim & sage ribbon once at init!
  const hatCol = new Uint32Array(len);
  const hatDep = new Float32Array(len);
  hatDep.fill(-1e9);

  function setHatVox(wx, wy, wz, c) {
    const sx = Math.round(OX + (wx - wy));
    const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx;
    const dv = wx + wy + wz;
    if (dv >= hatDep[i]) { hatDep[i] = dv; hatCol[i] = c; }
  }
  for (let r = 0; r <= 23.0; r += 0.25) {
    const steps = Math.max(18, Math.round(r * 13));
    for (let k = 0; k < steps; k++) {
      const a = (k / steps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const wx = ca * r, wy = sa * r;
      let wz, pal;
      if (r <= 12.2) {
        const q = r / 12.2;
        wz = Math.sqrt(Math.max(0, 1 - q * q)) * 13.5 + 4.8;
        if (r > 10.6 && wz < 10.6) pal = ribbon;
        else pal = ((Math.floor(r * 1.4) % 2 === 0) || ((Math.floor(a * 6) % 2 === 0) && r > 3)) ? straw : strawWeave;
      } else {
        const br = (r - 12.2) / 10.8;
        wz = 4.8 - br * 4.4 + Math.sin(a * 2 - 0.5) * br * 1.5;
        pal = (br > 0.88 || Math.floor(r * 1.5) % 2 === 0) ? strawWeave : straw;
      }
      const nx = ca * (r < 12.2 ? 0.55 : 0.25), ny = sa * (r < 12.2 ? 0.55 : 0.25), nz = r < 12.2 ? 0.82 : 0.96;
      const l = nx * -0.25 + ny * 0.50 + nz * 0.82;
      setHatVox(wx, wy, wz, pal[l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.28 ? 2 : l > -0.15 ? 1 : 0]);
      if (r > 20.8) setHatVox(wx, wy, wz - 0.9, strawWeave[0]);
    }
  }
  for (let z = 4.9; z <= 8.2; z += 0.5) {
    for (let k = 0; k < 64; k++) {
      const a = (k / 64) * Math.PI * 2;
      const l = Math.cos(a) * -0.28 + Math.sin(a) * 0.52 + 0.35;
      setHatVox(Math.cos(a) * 12.3, Math.sin(a) * 12.3, z, ribbon[l > 0.65 ? 3 : l > 0.20 ? 2 : l > -0.25 ? 1 : 0]);
    }
  }
  // Seal tiny 1px interior gaps on static hat once
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (hatCol[i]) continue;
      if ((hatCol[i - 1] && hatCol[i + 1]) || (hatCol[i - size] && hatCol[i + size])) {
        hatCol[i] = hatCol[i - 1] || hatCol[i - size];
        hatDep[i] = Math.max(hatDep[i - 1], hatDep[i - size]);
      }
    }
  }

  function render(t) {
    col.set(hatCol);
    dep.set(hatDep);
    buf.fill(0);
    const ph = (t / N) * Math.PI * 2;

    // Live fluttering trailing sky-blue fabric neck-guard curtain in breeze!
    for (let v = 0; v <= 23.0; v += 0.35) {
      const q = v / 23.0;
      const flutter = Math.sin(ph * 2 - q * 3.8) * (q * 4.2 + 0.6);
      const lift = Math.cos(ph * 2 - q * 3.2) * (q * 1.4);
      for (let u = -0.95; u <= 0.95; u += 0.032) {
        const a = 2.08 + u * 1.05;
        const pleat = Math.sin(u * 10.5) * (0.8 + q * 1.1);
        const rad = 12.0 + q * 2.8 + pleat * 0.5 + Math.abs(flutter) * 0.55;
        const wx = Math.cos(a) * rad + flutter * 0.72;
        const wy = Math.sin(a) * rad + flutter * 0.35;
        const wz = 4.0 - v * 0.95 + lift;
        const sx = Math.round(OX + (wx - wy));
        const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
        if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) continue;
        const i = sy * size + sx;
        const dv = wx + wy + wz;
        if (dv >= dep[i]) {
          dep[i] = dv;
          const isStripe = (v > 18.8 && v < 20.6), isHem = (v > 22.0);
          const l = Math.cos(a) * -0.25 + Math.sin(a) * 0.50 + Math.cos(u * 10.5) * 0.32 + 0.35;
          col[i] = (isStripe ? flapStitch : flap)[isHem ? 0 : (l > 0.70 ? 4 : l > 0.40 ? 3 : l > 0.06 ? 2 : 1)];
        }
      }
    }

    // Seal tiny 1px gaps on animated neck cloth
    for (let y = 36; y < size - 2; y++) {
      for (let x = 14; x < 54; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1] && col[i + 1]) || (col[i - size] && col[i + size])) col[i] = col[i - 1] || col[i - size];
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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
return sun_brim_gardening_hat_iso;
},
function(){
const coral_seahorse_drake_iso = (() => {
  // 珊瑚の角を持つ小さな海竜の幼体 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 42, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [22, 22, 54], L = [240, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#18162c");
  const body = ramp("#2c7ee0", 0.52);
  const bodyDk = ramp("#1d54aa", 0.56);
  const belly = ramp("#9ce0f8", 0.36);
  const coral = ramp("#f05a42", 0.48);
  const coralHi = ramp("#ff8f6a", 0.38);
  const fin = ramp("#5ce6d8", 0.40);
  const bubbleC = hx("#e8fbff");
  const bubbleR = hx("#6ec8f2");
  const eyeK = hx("#16182a");
  const eyeW = hx("#ffffff");

  let prims = [], bubbles = [], nid = 0, gid = 0;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cap(a, b, r0, r1, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len3 = Math.hypot(dx, dy, dz) || 1;
      const steps = Math.max(2, Math.ceil(len3 / Math.max(1.1, Math.min(r0, r1) * 0.85)));
      S.grp(() => {
        for (let i = 0; i <= steps; i++) {
          const u = i / steps, r = r0 + (r1 - r0) * u;
          S.ell(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, r, r, r, mat);
        }
      });
    }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;
    const finWave = Math.sin(ph * 4) * 2.0;

    // 1. S-curved cobalt scaly body & segmented cream/ice belly plates
    S.grp(() => {
      // Plump torso chest facing front-left (-X, +Y)
      S.ell(0.5, 0.0, 2.0 + bob, 7.6, 6.8, 10.5, body, (x, y, z) => {
        // Pale segmented belly plates on front curve
        if (y > 2.2 && x < 2.2) return (Math.floor(z / 2.6) % 2 === 0) ? belly : bodyDk;
        if (((Math.round(x) + Math.round(z)) % 4 === 0) && y < 1.5) return bodyDk;
        return body;
      });
      // Arched neck connecting torso to head
      S.cap([1.5, -0.5, 10.5 + bob], [-1.0, 2.5, 16.5 + bob], 5.2, 4.8, body);
      // Cute rounded head + elongated seahorse snout pointing toward viewer-left!
      S.ell(-1.5, 3.0, 17.5 + bob, 6.2, 5.4, 5.6, body);
      S.cap([-5.0, 5.5, 16.8 + bob], [-10.8, 10.2, 16.0 + bob], 3.2, 2.0, body);
      // Snout tip ring
      S.ell(-11.4, 10.8, 15.8 + bob, 2.3, 2.1, 2.1, belly);
    });

    // 2. Gracefully curled spiral prehensile tail underneath!
    S.grp(() => {
      const tailPts = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const a = u * Math.PI * 1.95;
        const r = 8.4 * (1 - u * 0.58);
        const tx = 1.5 + Math.cos(a - 0.6) * r * 0.55;
        const ty = -1.5 - Math.cos(a - 0.6) * r * 0.45;
        const tz = -11.5 - Math.sin(a * 0.9) * 6.5 + u * 2.5 + bob;
        const rad = 5.4 * (1 - u * 0.66);
        tailPts.push([tx, ty, tz, rad]);
      }
      for (const [tx, ty, tz, rad] of tailPts) {
        S.ell(tx, ty, tz, rad, rad, rad, (tz < -14 + bob) ? bodyDk : body);
      }
    });

    // 3. Vibrant branching vermilion coral antlers fanning from the crown!
    S.grp(() => {
      // Left coral branch
      S.cap([-0.5, 1.5, 22.0 + bob], [-4.5, 2.8, 28.5 + bob], 2.2, 1.4, coral);
      S.cap([-2.5, 2.2, 25.5 + bob], [-6.8, 4.5, 27.2 + bob], 1.5, 1.1, coralHi);
      S.ell(-4.8, 3.0, 29.2 + bob, 1.7, 1.6, 1.8, coralHi);
      // Right coral branch
      S.cap([1.8, 0.2, 21.8 + bob], [5.8, -1.8, 29.2 + bob], 2.2, 1.4, coral);
      S.cap([3.8, -0.8, 25.8 + bob], [8.2, -2.5, 27.8 + bob], 1.5, 1.1, coralHi);
      S.ell(6.0, -2.0, 29.8 + bob, 1.7, 1.6, 1.8, coralHi);
      // Small center coral crown nub
      S.cap([0.6, 0.8, 22.2 + bob], [1.2, 0.4, 26.8 + bob], 1.6, 1.1, coralHi);
    });

    // 4. Translucent-style fluttering cyan fluted dorsal fin on its back + tiny side wing fin
    S.grp(() => {
      S.ell(6.8 + finWave * 0.3, -4.5, 5.2 + bob, 2.2, 4.8, 6.2, fin);
      S.ell(8.6 + finWave * 0.5, -5.8, 7.6 + bob, 1.5, 3.2, 3.2, fin);
      S.ell(8.2 + finWave * 0.5, -5.5, 2.5 + bob, 1.5, 3.0, 3.0, fin);
      // Tiny cheek pectoral wing fin near neck
      S.ell(2.0, 4.5 + finWave * 0.25, 11.2 + bob, 2.0, 2.6, 2.2, fin);
    });

    // 5. Blowing rising sky-blue bubbles from snout!
    for (let k = 0; k < 3; k++) {
      const life = ((t / N) * 1.5 + k * 0.333) % 1;
      const bx = -13.0 - life * 8.5 + Math.sin(life * 5 + k) * 1.8;
      const by = 11.5 + life * 4.0;
      const bz = 16.5 + bob + life * 16.0;
      const br = k === 0 ? 3 : 2;
      bubbles.push([scr(bx, by, bz), br, life]);
    }
  }

  function render(t) {
    prims = []; bubbles = []; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX), sy = (y + 0.5 - OY);
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Crisp glossy eye stamped on the head surface facing viewer-left
    const ph = (t / N) * Math.PI * 2;
    const eyeP = scr(-3.6, 5.2, 18.2 + Math.sin(ph) * 2.2);
    const ex = eyeP[0], ey = eyeP[1];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      put(ex + dx, ey + dy, eyeK);
    }
    put(ex - 1, ey - 1, eyeW);

    // Draw floating glossy sky-blue bubbles
    for (const [sc, r, life] of bubbles) {
      const x = sc[0], y = sc[1];
      if (x < 4 || y < 4 || x > size - 5 || y > size - 5) continue;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.1) continue;
        put(x + dx, y + dy, d > r - 0.85 ? (life < 0.7 ? bubbleR : OUT) : (dx < 0 && dy < 0 ? eyeW : bubbleC));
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
return coral_seahorse_drake_iso;
},
function(){
const double_reed_oboe_case_iso = (() => {
  // 赤い糸で巻かれたオーボエのリード 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 26, 28], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#28161a");
  const cork = ramp("#bd8a52", 0.52);
  const corkSpeck = ramp("#8f5d32", 0.56);
  const bore = ramp("#24181e", 0.45);
  const silk = ramp("#d93c4d", 0.50);
  const silkAlt = ramp("#b5283a", 0.54);
  const cane = ramp("#f0d89c", 0.40);
  const caneHeart = ramp("#d8b66c", 0.44);
  const slit = hx("#4e3422");
  const sparkC = hx("#fff4a8");
  const WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M) { curM = M; curT = [0, 0, 0]; },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      ox = M[0] * X0 + M[3] * Y0; oy = M[1] * X0 + M[4] * Y0; oz = M[2] * X0 + M[5] * Y0;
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
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.25;
            }
          }
        }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Smooth harmonic reed buzz + delicate bob/sway so every frame visibly breathes and sings!
    const buzz = Math.sin(ph * 8) * 1.1;
    const sway = Math.sin(ph * 2) * 0.08;

    // Angled diagonally in true 3D: cork base facing lower-left -> cane blade fanning upper-right (~82% occ!)
    const baseM = mul(Rz(-0.78 + sway), mul(Ry(0.86 + Math.cos(ph * 2) * 0.04), Rx(-0.18)));
    S.rot(baseM);

    // 1. Hollow cork-wrapped brass staple tube facing viewer-left!
    S.grp(() => {
      S.tube(0, 0, -24.0, -4.0, 4.8, 5.2, 1.4, -20.0, cork, (x, y, z, inn) => {
        if (inn) return bore;
        const n = (Math.round(x * 3) * 7 + Math.round(y * 3) * 11 + Math.round(z * 2) * 5) & 7;
        return n === 0 ? corkSpeck : cork;
      });
      S.cyl(0, 0, -24.0, -22.6, 4.6, 4.6, bore);
    });

    // 2. Tight crimson silk thread winding wrap with sweeping glint highlight!
    const glintZ = -4.0 + ((t % 24) / 24) * 14.0;
    S.cyl(0, 0, -4.2, 9.6, 5.4, 4.6, silk, (x, y, z) => {
      if (Math.abs(z - glintZ) < 1.2 && y > 1.5) return cane;
      const band = Math.floor((z + 5.0) * 1.2);
      return (band % 2 === 0) ? silk : silkAlt;
    });

    // 3. Flattened dual golden-ivory cane reed blades fanning outward and vibrating gracefully!
    S.grp(() => {
      S.ell(0, 0.8 + buzz * 0.65, 17.5, 6.4, 1.05, 9.2, cane, (x, y, z) => {
        return (Math.abs(x) < 2.2 && z < 21.0) ? caneHeart : cane;
      });
      S.ell(0, -0.8 - buzz * 0.65, 17.5, 6.4, 1.05, 9.2, cane, (x, y, z) => {
        return (Math.abs(x) < 2.2 && z < 21.0) ? caneHeart : cane;
      });
      S.box(0, 0, 24.4, 6.0 + Math.abs(buzz) * 0.25, 1.4, 1.1, cane);
    });

    // Store true rotated reed-tip slit points while transform is active!
    const sl0 = scr(0, 0, 24.4);
    const sl1 = scr(-2.2, 0, 24.4);
    const sl2 = scr(2.2, 0, 24.4);
    sparks.push([sl0, 9]); sparks.push([sl1, 9]); sparks.push([sl2, 9]);

    // Continuous shimmering sound-wave sparkles floating smoothly near vibrating cane tip
    for (let k = 0; k < 3; k++) {
      const life = ((t / N) * 2 + k * 0.333) % 1;
      const rad = 7.5 + life * 4.5;
      const ang = k * 2.1 - 1.2;
      sparks.push([scr(Math.cos(ang) * rad, Math.sin(ang) * 2.0, 23.0 + life * 5.0), life < 0.5 ? 1 : 0]);
    }
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 2, ry = p.r * 1.2248 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX), sy = (y + 0.5 - OY);
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 4.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    // Slit mark & sparkles drawn strictly using already-rotated screen coordinates
    for (const [sp, sz] of sparks) {
      if (sz === 9) { put(sp[0], sp[1], slit); continue; }
      put(sp[0], sp[1], WHITE);
      if (sz === 1) {
        put(sp[0] - 1, sp[1], sparkC); put(sp[0] + 1, sp[1], sparkC);
        put(sp[0], sp[1] - 1, sparkC); put(sp[0], sp[1] + 1, sparkC);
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
return double_reed_oboe_case_iso;
},
function(){
const regal_blue_tang_fish_iso = (() => {
  // 鮮やかな青と黄のナンヨウハギ 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [14, 18, 52], L = [228, 248, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#141524");
  const blue = ramp("#1d70e8", 0.48);
  const blackBand = ramp("#202438", 0.52);
  const yellow = ramp("#ffe033", 0.42);
  const yellowEdge = ramp("#f5b818", 0.46);
  const finEdge = ramp("#2c324a", 0.52);
  const eyeW = hx("#ffffff");
  const eyeK = hx("#141628");
  const bubbleC = hx("#e8fbff");
  const bubbleR = hx("#6ec8f2");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], bubbles = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [a, b, 0, d]);
    }
    return out;
  }
  function ypr(y0, y1, pts, mat, pat) {
    const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < c) c = p[1]; if (p[1] > f) f = p[1];
    }
    add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c: [(a + d) / 2, (y0 + y1) / 2, (c + f) / 2], r: Math.hypot(d - a, y1 - y0, f - c) / 2, mat, pat });
  }
  const S = {
    rot(M, pivot) {
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ypr
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;
    const wag = Math.sin(ph * 3) * 0.36;
    const bodyYaw = -0.35 + Math.sin(ph * 3 - 0.6) * 0.08;

    const M = mul(Rz(bodyYaw), Ry(Math.sin(ph) * 0.08));
    S.rot(M, [0, 0, bob]);

    // 1. Plump sleek laterally-compressed cobalt oval body with iconic jet-black palette marking (~82% occ!)
    S.grp(() => {
      S.ell(-1.5, 0.0, bob, 16.5, 6.2, 11.8, blue, (x, y, z) => {
        const dz = z - bob;
        const dOval = Math.hypot((x - 1.2) / 6.8, (dz + 0.5) / 3.6);
        const inUpperArc = dz > 4.2 - ((x + 10) * 0.1) && dz < 9.6 && x > -10.5 && x < 12.2;
        const nearEye = x < -3.5 && x > -11.5 && dz > 1.0 && dz < 7.2;
        const nearTail = x > 7.2 && dz > -4.0 && dz < 4.4;
        if ((inUpperArc || nearEye || nearTail) && dOval > 0.85) return blackBand;
        if (dz > 9.8 || dz < -9.8) return finEdge;
        return blue;
      });
      // Cute protruding rounded snout facing front-left (-X)
      S.ell(-16.2, 0.0, -1.3 + bob, 4.4, 3.2, 3.8, blue);
      // Narrow yellow tail base peduncle
      S.ell(13.8, 0.0, bob, 3.2, 2.8, 3.6, yellow);
    });

    // 2. Fluttering pectoral fin on viewer-facing side (+Y)
    S.rot(mul(M, Rz(-0.55 + Math.sin(ph * 4) * 0.25)), [-4.6, 4.6, -2.0 + bob]);
    S.ell(-2.4, 7.0, -2.0 + bob, 4.0, 1.1, 2.9, yellow, (x, y, z) => (x > -1.5 ? blue : yellow));

    // 3. Vivid canary-yellow triangular fan tail fin bordered in crisp black undulating smoothly in 3D!
    S.rot(mul(M, Rz(wag)), [13.2, 0, bob]);
    S.ypr(-1.0, 1.0, [[12.6, -3.0 + bob], [24.2, -9.4 + bob], [25.6, 0.0 + bob], [24.2, 9.4 + bob], [12.6, 3.0 + bob]], yellow, (x, y, z) => {
      const dz = z - bob;
      const maxZ = 3.0 + (x - 12.6) * 0.56;
      if (Math.abs(dz) > maxZ - 1.9) return finEdge;
      return Math.abs(dz) > maxZ - 3.4 ? yellowEdge : yellow;
    });
    S.end();

    // Small rising bubbles near fish snout
    for (let k = 0; k < 2; k++) {
      const life = ((t / N) * 2 + k * 0.5) % 1;
      const bx = -21.2 - life * 3.8 + Math.sin(life * 5 + k) * 1.2;
      const by = 1.8 + life * 2.0;
      const bz = -0.8 + bob + life * 14.5;
      bubbles.push([scr(bx, by, bz), k === 0 ? 2 : 1]);
    }
  }

  function render(t) {
    prims = []; bubbles = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 2, ry = p.r * 1.2248 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX), sy = (y + 0.5 - OY);
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Crisp expressive eye stamped on front flank
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;
    const bodyYaw = -0.35 + Math.sin(ph * 3 - 0.6) * 0.08;
    S.rot(mul(Rz(bodyYaw), Ry(Math.sin(ph) * 0.08)), [0, 0, bob]);
    const ep = scr(-9.8, 4.4, 1.8 + bob);
    S.end();
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.1) put(ep[0] + dx, ep[1] + dy, Math.hypot(dx, dy) <= 1.2 ? eyeK : eyeW);
    }
    put(ep[0] - 1, ep[1] - 1, eyeW);

    for (const [sc, r] of bubbles) {
      const x = sc[0], y = sc[1];
      if (x < 4 || y < 4 || x > size - 5 || y > size - 5) continue;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.1) continue;
        put(x + dx, y + dy, d > r - 0.85 ? bubbleR : (dx < 0 && dy < 0 ? eyeW : bubbleC));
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
return regal_blue_tang_fish_iso;
}
]);
