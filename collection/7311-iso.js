window.pixelBatch("7311-iso",[
function(){
const portable_leather_amp_iso = (() => {
  // 革張りのレトロな小型箱型アンプ (12fps / 24 frames, true 2:1 isometric 3D)
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [42, 18, 34], lc = L || [255, 240, 206];
    return [mix(b, dc, d), mix(b, dc, d * 0.46), b, mix(b, lc, 0.26), mix(b, lc, 0.56)].map(pack);
  }
  const OUT = hx("#23151e"), GOLD_NOTE = hx("#ffe268"), NOTE_DK = hx("#8f5518"), WHITE = hx("#ffffff");

  let prims = [], notes = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    note(x, y, type) { notes.push([x, y, type]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
  function render(t) {
    prims = []; notes = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
    // Crisp floating musical notes / beat particles
    for (const [nx, ny, tp] of notes) {
      const shape = tp === 0
        ? ["..11", "..1.", "..1.", "111.", "111."]
        : [".11.", "1..1", ".11."];
      for (let j = 0; j < shape.length; j++) for (let k = 0; k < shape[0].length; k++) {
        if (shape[j][k] !== "1") continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ox = nx + k + dx, oy = ny + j + dy;
          if (ox >= 1 && oy >= 1 && ox < size - 1 && oy < size - 1 && !buf[oy * size + ox]) put(ox, oy, NOTE_DK);
        }
      }
      for (let j = 0; j < shape.length; j++) for (let k = 0; k < shape[0].length; k++) {
        if (shape[j][k] === "1") put(nx + k, ny + j, tp === 0 ? GOLD_NOTE : WHITE);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const leather = ramp("#8f4c2e", 0.54, [38, 16, 26], [238, 186, 134]);
  const leatherDk = ramp("#5b2f20", 0.56, [26, 12, 22], [174, 120, 88]);
  const stitch = ramp("#d9a25e", 0.44, [72, 34, 22], [255, 240, 198]);
  const brass = ramp("#dfb040", 0.46, [82, 42, 18], [255, 250, 200]);
  const grilleDark = ramp("#2e201b", 0.52, [18, 10, 18], [94, 72, 58]);
  const grilleGold = ramp("#c99842", 0.48, [64, 34, 20], [255, 232, 162]);
  const coneMat = ramp("#4a3a35", 0.46, [20, 14, 24], [148, 122, 108]);
  const ledOn = [hx("#ff4848"), hx("#ff5858"), hx("#ff6666"), hx("#ffaaaa"), hx("#ffffff")];
  const ledDim = ramp("#9a242c", 0.52);
  const footMat = ramp("#2a2633", 0.56);

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    // Snappy double-beat speaker thump over 24 frames!
    const beat = Math.pow(Math.max(0, Math.sin(phase * 2)), 3);
    const bounce = beat * 0.85;

    // 4 stout rubber feet underneath the leather amp cabinet
    S.grp(() => {
      for (const fx of [-15, 15]) for (const fy of [-8, 8]) {
        S.cyl(fx, fy, -1.5, 2.2, 3.0, 2.6, footMat);
      }
    });

    // Main leather cabinet (front face is +y facing down-left, side face is +x facing down-right)
    const cabPat = (x, y, z, nx, ny, nz) => {
      // Corner stitch piping
      if (nz > 0.7 && (Math.abs(x) > 16.5 || Math.abs(y) > 9.5) && ((Math.round(x + y) & 3) === 0)) return stitch;
      // Front face upper brass control panel & lower speaker grille mesh
      if (ny > 0.7) {
        if (z > 20.5 && z < 26.8 && Math.abs(x) < 16.8) return brass;
        if (z > 4.6 && z < 19.2 && Math.abs(x) < 16.2) {
          const d = Math.hypot(x, z - 11.9);
          const diag = Math.abs((x + z + 60) % 4.0 - 2.0) < 0.72 || Math.abs((x - z + 60) % 4.0 - 2.0) < 0.72;
          if (diag) return grilleGold;
          return d < 6.4 ? coneMat : grilleDark;
        }
        if ((Math.abs(x) > 16.8 || z < 3.6) && Math.abs(Math.round(x + z) % 4) === 0) return leatherDk;
      }
      // Side panel faint pebble seam
      if (nx > 0.7 && z > 20.2 && z < 21.4) return leatherDk;
      return leather;
    };

    S.line_(() => {
      S.grp(() => {
        S.box(0, 0, 14.8 + bounce * 0.4, 19.0, 11.8, 13.0, leather, cabPat);
        // Subtle brass corner protectors on top/bottom front edges
        for (const cx of [-18.2, 18.2]) {
          for (const cz of [2.8, 26.8 + bounce * 0.4]) {
            S.box(cx, 11.0, cz, 1.4, 1.4, 1.5, brass);
          }
          S.box(cx, -11.0, 26.8 + bounce * 0.4, 1.4, 1.4, 1.5, brass);
        }
      });
    });

    // Pulsing central speaker cone bulge poking gently behind the front grille mesh
    S.ell(0, 10.6 + beat * 1.9, 11.9 + bounce * 0.4, 6.2 + beat * 0.5, 1.9 + beat * 0.8, 5.6 + beat * 0.5, grilleGold, (x, y, z) => {
      const diag = Math.abs((x + z + 60) % 3.8 - 1.9) < 0.78 || Math.abs((x - z + 60) % 3.8 - 1.9) < 0.78;
      if (diag) return grilleGold;
      return Math.hypot(x, z - (11.9 + bounce * 0.4)) < 2.9 ? coneMat : grilleDark;
    });

    // Three chunky brass rotary knobs + tiny red power LED on the top/front brass strip
    S.line_(() => {
      for (const [kx, idx] of [[-11.2, 0], [-4.8, 1], [1.6, 2]]) {
        S.grp(() => {
          S.ell(kx, 12.6, 23.6 + bounce * 0.4, 2.2, 1.7, 2.2, brass);
          S.ell(kx, 13.5, 23.6 + bounce * 0.4, 1.1, 0.9, 1.1, leatherDk);
        });
      }
      // Small toggle/LED glowing red on beat
      S.ball([11.8, 12.2, 23.6 + bounce * 0.4], 1.25, beat > 0.25 ? ledOn : ledDim);
      // Small gold input jack ring
      S.ball([7.6, 12.2, 23.6 + bounce * 0.4], 1.1, brass);
    });

    // Arched leather carrying strap + brass end brackets on top of amp
    S.line_(() => {
      S.grp(() => {
        S.box(-10.0, 0, 28.6 + bounce * 0.4, 2.2, 2.4, 1.4, brass);
        S.box(10.0, 0, 28.6 + bounce * 0.4, 2.2, 2.4, 1.4, brass);
        S.chain([
          [-9.5, 0, 29.4 + bounce * 0.4],
          [-5.5, 0, 32.8 + bounce * 0.4],
          [0, 0, 33.4 + bounce * 0.4],
          [5.5, 0, 32.8 + bounce * 0.4],
          [9.5, 0, 29.4 + bounce * 0.4]
        ], 2.1, 2.1, leather, (x, y, z) => (z > 32.6 ? stitch : leather));
      });
    });

    // Rhythmic golden musical note & bouncy sound dot leaping upward
    const n1 = ((t + 3) % N) / N;
    const n2 = ((t + 14) % N) / N;
    S.note(13 + Math.sin(n1 * Math.PI * 2) * 3, Math.round(28 - n1 * 18), 0);
    if (n2 < 0.85) {
      S.note(62 - Math.round(n2 * 4), Math.round(30 - n2 * 14), 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return portable_leather_amp_iso;
},
function(){
const ink_swatch_brush_card_iso = (() => {
  // インクの色見本を描く塗り札 (12fps / 36 frames, true 2:1 isometric 3D)
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [42, 34, 62], lc = L || [255, 253, 245];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231c2e"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([ey, -ex, 0, ey * p[0] - ex * p[1]]);
    }
    return out;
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
    vpr(z0, z1, pts, mat, pat) {
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      const pl = polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat();
      add(0, { pl, c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const cotton = ramp("#f0eee9", 0.34, [82, 80, 108], [255, 255, 255]);
  const cottonEdge = ramp("#c6cbd9", 0.44, [62, 64, 96], [242, 246, 255]);
  const inkLine = ramp("#a5afc2", 0.36);
  const brassRing = ramp("#d9a43c", 0.46, [78, 42, 16], [255, 248, 198]);
  const eyeletDark = ramp("#3a3346", 0.52);
  const teal = ramp("#1ca4ad", 0.46, [12, 42, 68], [168, 252, 250]);
  const tealDeep = ramp("#136b7d", 0.48, [10, 26, 52], [116, 224, 232]);
  const goldPaint = ramp("#df9f24", 0.42, [88, 42, 12], [255, 245, 178]);
  const goldBright = ramp("#f7cf54", 0.34, [118, 64, 18], [255, 255, 224]);
  const sheenWhite = flat("#ffffff");
  const sheenGold = flat("#fff4b8");
  const sheenAqua = flat("#d4fffa");

  // Rounded-corner thick cotton swatch card lying angled gracefully on the isometric plane
  const CARD_ROT = mul(Rz(0.32), Rx(0.06));
  const cardPts = [
    [-16, -24], [16, -24], [20, -20], [20, 20],
    [16, 24], [-16, 24], [-20, 20], [-20, -20]
  ];

  function build(t, S) {
    const sh = ((t / N) * 44) - 22; // Diagonal sweeping glossy sheen!

    S.rot(CARD_ROT, [0, 0, 0], [0, 0, -2]);

    // Thick 3D cotton watercolor paper card with subtle deckled grain & printed swatch lines
    const cardPat = (x, y, z, nz) => {
      if (nz < 0.5) return cottonEdge;
      // Brass hanging hole cutout on top-back edge
      const hd = Math.hypot(x, y + 17.5);
      if (hd < 2.2) return eyeletDark;
      if (hd < 3.6) return brassRing;
      // Crisp printed label rule lines in lower corner
      if (y > 14.2 && y < 15.6 && x > -13 && x < 13) return inkLine;
      if (y > 17.5 && y < 18.8 && x > -13 && x < 2) return inkLine;
      if (y > 17.5 && y < 18.8 && x > 6 && x < 13) return teal;
      // Delicate watercolor paper dimples
      if ((((Math.round(x * 2) * 7 + Math.round(y * 2) * 13) & 31) === 0)) return cottonEdge;
      return cotton;
    };

    S.line_(() => {
      S.vpr(0, 4.6, cardPts, cotton, cardPat);
    });

    // Glossy sweeping teal + gold wet paint puddle raised gently on top of the card
    const paintPat = (x, y) => {
      // Sweeping diagonal sheen band traveling smoothly across the wet ink surface
      const diag = (x * 0.72 + y * 0.68) - sh;
      if (diag > -1.3 && diag < 0.8) return sheenWhite;
      // Organic curved swirl boundary between vibrant turquoise-teal wave and metallic gold paint
      const swirl = Math.sin(x * 0.28 + 0.5) * 4.2 + Math.cos(y * 0.24) * 2.0;
      const split = y * 0.92 + x * 0.22 + swirl;
      if (diag >= 0.8 && diag < 2.2) return split < 0.6 ? sheenAqua : sheenGold;
      if (split < -4.8) return tealDeep;
      if (split < 0.8) return teal;
      if (split < 2.9) return goldBright;
      return goldPaint;
    };

    S.line_(() => {
      S.grp(() => {
        // Primary teal sweeping brushstroke mound
        S.ell(-3.0, -4.5, 4.9, 13.0, 6.8, 1.85, teal, paintPat);
        S.ell(5.2, -7.2, 4.8, 8.2, 4.8, 1.5, teal, paintPat);
        S.ell(-11.2, -1.2, 4.7, 5.4, 4.2, 1.4, tealDeep, paintPat);
        // Overlapping golden metallic paint puddle bleeding right & forward
        S.ell(2.6, 2.8, 5.0, 11.4, 6.4, 1.75, goldPaint, paintPat);
        S.ell(-6.8, 5.4, 4.8, 6.8, 4.6, 1.4, goldBright, paintPat);
        S.ell(10.5, -0.5, 4.7, 5.2, 4.2, 1.35, goldPaint, paintPat);
        // Tiny playful splatter droplets near the swatch edges
        S.ell(12.2, 8.2, 4.7, 2.0, 1.8, 0.9, goldBright);
        S.ell(-13.8, -7.4, 4.7, 1.7, 1.5, 0.85, teal);
      });
    });

    // Crisp traveling wet-ink sparkle glints
    if (t >= 8 && t <= 16) {
      const sp = S.scr(-4.5, -5.0, 7.2);
      S.spark(sp[0], sp[1], t === 12 ? 2 : 1, hx("#d6fffb"));
    }
    if (t >= 20 && t <= 28) {
      const sp = S.scr(5.0, 3.2, 7.2);
      S.spark(sp[0], sp[1], t === 24 ? 2 : 1, hx("#fff29c"));
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ink_swatch_brush_card_iso;
},
function(){
const beach_flag_warning_pole_iso = (() => {
  // 海辺の遊泳注意を知らせる旗柱 (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 32, OY = 58, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [48, 28, 46], lc = L || [255, 252, 232];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  const OUT = hx("#241b29"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const sand = ramp("#e0be86", 0.44, [82, 46, 36], [255, 245, 208]);
  const sandSpeck = ramp("#bc925c", 0.46);
  const shellPink = ramp("#f4b6c4", 0.34);
  const poleWhite = ramp("#e8eef7", 0.38, [72, 82, 114], [255, 255, 255]);
  const gold = ramp("#edb73e", 0.46, [88, 46, 18], [255, 248, 198]);
  const red = ramp("#e03438", 0.50, [68, 14, 30], [255, 192, 182]);
  const yellow = ramp("#f6c92c", 0.44, [96, 54, 18], [255, 250, 196]);
  const flagDark = ramp("#b42428", 0.46);

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;

    // Sunny sculpted mound of beach sand with tiny shell & pebbles
    S.grp(() => {
      S.ell(0, 0, 0.5, 16.5, 13.5, 5.2, sand, (x, y, z) => {
        if (z < 1.2) return sandSpeck;
        if (((Math.round(x * 1.4) * 11 + Math.round(y * 1.4) * 7) & 15) === 0) return sandSpeck;
        return sand;
      });
      // Cute pink shell & pebble
      S.ell(7.2, 6.2, 3.0, 2.2, 1.8, 1.3, shellPink);
      S.ell(-6.4, 5.8, 2.8, 1.6, 1.5, 1.1, poleWhite);
    });

    // Tall white flagpole planted cleanly into the sand mound + golden collars + round finial ball
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 4.0, 42.5, 2.35, 2.15, poleWhite);
        // Brass mounting rings holding flag + base ferrule
        S.cyl(0, 0, 4.6, 6.8, 3.0, 2.8, gold);
        S.cyl(0, 0, 22.8, 24.4, 2.9, 2.9, gold);
        S.cyl(0, 0, 39.2, 41.0, 2.9, 2.9, gold);
        S.ball([0, 0, 44.2], 3.35, gold);
      });
    });

    // Briskly fluttering red & yellow two-tone triangular beach warning pennant!
    // Built as 12 thin waving 3D vertical cloth slices along +x/-y screen right direction
    S.grp(() => {
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const u = i / (segs - 1);
        const reach = 2.6 + i * 2.55;
        const w1 = Math.sin(phase * 3 - u * 5.2) * (0.6 + u * 4.4);
        const w2 = Math.cos(phase * 3 - u * 4.8) * (0.2 + u * 1.8);
        // Triangular taper from full height (16 units) at pole to sharp tip (2 units)
        const halfH = 8.4 * (1 - u * 0.86);
        const cx = reach;
        const cy = -reach * 0.35 + w1;
        const cz = 31.6 + w2 * 0.5 - u * 1.2;
        const clothPat = (x, y, z) => (z > cz ? red : yellow);
        S.box(cx, cy, cz, 1.55, 1.15, Math.max(1.2, halfH), i === 0 ? flagDark : yellow, clothPat);
      }
    });

    // Tiny golden sea-breeze glints near the flag finial & waving tip
    if (t % 24 >= 2 && t % 24 <= 8) {
      const sp = S.scr(-1.8, 2.2, 46.2);
      S.spark(sp[0], sp[1], t % 24 === 5 ? 2 : 1, hx("#fff299"));
    }
    if ((t + 12) % 24 >= 4 && (t + 12) % 24 <= 9) {
      const sp = S.scr(32.0, -10.5, 34.0);
      S.spark(sp[0], sp[1], 1, hx("#e8fbff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return beach_flag_warning_pole_iso;
},
function(){
const calzone_folded_pizza_iso = (() => {
  // こんがり半月型のカルツォーネ (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [66, 24, 34], lc = L || [255, 244, 198];
    return [mix(b, dc, d), mix(b, dc, d * 0.45), b, mix(b, lc, 0.28), mix(b, lc, 0.58)].map(pack);
  }
  const OUT = hx("#281620"), MIST = hx("#f7f6ff"), MISTL = hx("#a59ab8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    // Half-ellipsoid clipped cleanly by y >= cutY so folded edge is crisp & plump
    halfEll(cx, cy, cz, rx, ry, rz, cutY, mat, pat) {
      add(5, { c: [cx, cy, cz], e: [rx, ry, rz], cutY, r: Math.max(rx, ry, rz), mat, pat });
    },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    steam(p, h, f, seed) {
      const s = S.scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 7 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8);
        mist.push([x, s[1] - k]);
        if (k < h - 5) mist.push([x + 1, s[1] - k]);
      }
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    if (p.k === 5) {
      // Clip against plane y >= p.cutY and z >= -2.0 (flat toasted bottom!)
      let lo = sa, hi = sb, hitFace = 0;
      const sy = (p.cutY - oy) / dy; // dy > 0 usually
      if (dy > 0) { if (sy > lo) { lo = sy; } } else if (dy < 0) { if (sy < hi) { hi = sy; hitFace = 1; } }
      const sz = (-2.0 - oz) / dz;
      if (dz > 0) { if (sz > lo) { lo = sz; } } else if (dz < 0) { if (sz < hi) { hi = sz; hitFace = 2; } }
      if (hi < lo) return false;
      s = hi;
      if (hitFace === 1) { hnx = 0; hny = -1; hnz = 0; }
      else if (hitFace === 2) { hnx = 0; hny = 0; hnz = -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
      // Reject points strictly outside y >= cutY
      if (oy + s * dy < p.cutY - 0.05) return false;
    } else {
      s = sb;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const crust = ramp("#e09934", 0.50, [72, 24, 28], [255, 242, 182]);
  const crustToast = ramp("#b4651c", 0.52, [58, 18, 28], [234, 174, 108]);
  const rope = ramp("#d98b2c", 0.48, [68, 24, 26], [255, 236, 170]);
  const tomato = ramp("#d92f2f", 0.46, [68, 12, 24], [255, 178, 162]);
  const cheese = ramp("#ffe99a", 0.34, [118, 72, 30], [255, 255, 236]);
  const basil = ramp("#3a9c48", 0.48, [18, 42, 28], [168, 242, 164]);
  const ventDark = ramp("#5c201a", 0.55);

  function build(t, S) {
    S.rot(Rz(-0.32), [0, 0, 0], [-2, 4, 0]);

    // Puffy half-moon calzone dome clipped cleanly flat along y >= -12 (back fold edge)
    const doughPat = (x, y, z) => {
      // Three charming little steam vents along top dome showing ruby tomato & melted cheese
      for (const [vx, vy] of [[-8.5, -2.5], [0, -0.2], [8.5, -2.5]]) {
        const d = Math.hypot((x - vx) * 0.9, (y - vy) * 1.15);
        if (z > 9.5 && d < 2.2) return tomato;
        if (z > 9.0 && d < 3.0) return ventDark;
      }
      // Subtle melted cheese & basil herb flecks peeking through vents + toasted golden blisters
      const h = ((Math.round(x * 1.3) * 17 + Math.round(y * 1.3) * 23) & 31);
      if (z > 8.5 && h === 0) return crustToast;
      if (z < 2.2) return crustToast;
      return crust;
    };

    S.line_(() => {
      S.grp(() => {
        S.halfEll(0, -8.5, 0.5, 23.0, 21.5, 14.5, -10.0, crust, doughPat);
      });
    });

    // Three gooey filling accents peeking up inside the steam vents
    S.grp(() => {
      for (const [vx, vy, vz] of [[-8.5, -2.5, 11.4], [0, -0.2, 12.6], [8.5, -2.5, 11.4]]) {
        S.ell(vx, vy, vz, 2.2, 1.8, 1.3, tomato);
        S.ell(vx + 0.8, vy + 0.4, vz + 0.5, 1.0, 0.9, 0.7, cheese);
        S.ell(vx - 0.9, vy - 0.3, vz + 0.6, 0.8, 0.7, 0.6, basil);
      }
    });

    // Iconic thick rope-crimped braided crust arcing smoothly all around the outer semicircle rim!
    S.line_(() => {
      const count = 13;
      for (let i = 0; i < count; i++) {
        const a = -0.05 + (i / (count - 1)) * (Math.PI + 0.1);
        const px = Math.cos(a) * 22.8;
        const py = -8.5 + Math.sin(a) * 20.6;
        const pz = 2.0 + Math.sin(i * 0.5) * 0.3;
        const crimp = Rz(a + 0.65);
        S.rot(mul(Rz(-0.32), crimp), [0, 0, 0], [-2, 4, 0]);
        // Simpler: draw directly in parent rot space using tangent-offset rounded lobes
        S.rot(Rz(-0.32), [0, 0, 0], [-2, 4, 0]);
        S.ell(px, py, pz, 3.6, 3.1, 3.3, i % 2 === 0 ? rope : crustToast, (x, y, z) => (z < 0.8 ? crustToast : rope));
      }
    });

    // Soft billowing warm white steam plumes curling upward from all 3 vents
    S.steam([-8.5, -2.5, 14.5], 16, t, 0);
    S.steam([0, -0.2, 15.8], 20, t, 2);
    S.steam([8.5, -2.5, 14.5], 15, t, 4);
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return calzone_folded_pizza_iso;
},
function(){
const rooftop_pigeon_loft_wood_iso = (() => {
  // 格子窓が並ぶ木造の屋上鳩舎 (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [32, 30, 56], lc = L || [252, 253, 255];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  const OUT = hx("#201c2c"), FEATH = hx("#ffffff"), FEATH_L = hx("#9eb2cc");

  let prims = [], feathers = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function polyPlanesXZ(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      out.push([ez, 0, -ex, ez * p[0] - ex * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) {
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      const pl = polyPlanesXZ(pts).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat();
      add(0, { pl, c: [(a + d) / 2, (y0 + y1) / 2, (b + e) / 2], r: Math.hypot(d - a, y1 - y0, e - b) / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; },
    feather(x, y, tilt) { feathers.push([x, y, tilt]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const bBuf = new Uint32Array(len);
  let baseReady = false;

  function bakeBase() {
    prims = []; feathers = []; nid = 0; gid = 0; strong = false;
    build(0, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); bBuf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
        }
        bBuf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) bBuf[i] = OUT;
      }
    }
    baseReady = true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!baseReady) bakeBase();
    buf.set(bBuf);
    // Delicate drifting white pigeon feather over the baked 3D dovecote
    const u = (t % N) / N;
    const base = S.scr(0, 16.0, 27.0);
    const fx = Math.round(base[0] + Math.sin(u * Math.PI * 4) * 6.5);
    const fy = Math.round(base[1] + u * 22.0);
    if (fy < 68) {
      const tilt = Math.cos(u * Math.PI * 4);
      const fPts = tilt > 0
        ? [[-2, 0], [-1, -1], [0, -1], [1, 0], [2, 1], [0, 1], [-1, 0]]
        : [[-2, 1], [-1, 0], [0, -1], [1, -1], [2, 0], [1, 0], [0, 1]];
      for (const [dx, dy] of fPts) {
        for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ox = fx + dx + nx, oy = fy + dy + ny;
          if (ox >= 1 && oy >= 1 && ox < size - 1 && oy < size - 1 && !buf[oy * size + ox]) put(ox, oy, FEATH_L);
        }
      }
      for (const [dx, dy] of fPts) put(fx + dx, fy + dy, FEATH);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const slate = ramp("#4e5a6f", 0.54, [24, 24, 42], [174, 190, 222]);
  const sky = ramp("#56a2da", 0.50, [24, 34, 72], [202, 242, 255]);
  const skyRoof = ramp("#4284c0", 0.52, [20, 28, 62], [174, 226, 255]);
  const white = ramp("#f0f3fa", 0.36, [78, 86, 120], [255, 255, 255]);
  const inside = ramp("#232736", 0.50, [14, 14, 26], [68, 76, 100]);

  function build(t, S) {
    // Dark rooftop slate base plinth + 4 stout wooden corner legs
    S.grp(() => {
      S.box(0, 0, 0.5, 16.5, 14.5, 1.8, slate);
      for (const lx of [-13, 13]) for (const ly of [-11, 11]) {
        S.box(lx, ly, 4.4, 2.0, 2.0, 2.6, slate);
      }
    });

    // Two-tier sky-blue & crisp white wooden dovecote body
    const wallPat = (x, y, z, nx, ny) => {
      // Horizontal white trim belt separating lower and upper pigeon loft tiers
      if (z > 16.6 && z < 18.8) return white;
      if (z > 29.0 && z < 30.8) return white;
      // Front gable wall (+y facing down-left): two tiers of dual white-framed lattice openings!
      if (ny > 0.7) {
        for (const wx of [-6.8, 6.8]) {
          for (const wz of [12.0, 23.6]) {
            const dx = Math.abs(x - wx), dz = Math.abs(z - wz);
            if (dx < 5.0 && dz < 4.5) {
              // Crisp white lattice frame & cross-grid over dark cubby holes
              if (dx > 3.7 || dz > 3.4) return white;
              if (Math.abs(x - wx) < 0.75 || Math.abs(z - wz) < 0.7) return white;
              if (Math.abs(Math.abs(x - wx) - 2.0) < 0.55) return white;
              return inside;
            }
          }
        }
        // Subtle blue corner posts
        if (Math.abs(x) > 13.0) return white;
        return Math.round(z) % 4 === 0 ? skyRoof : sky;
      }
      // Side wall (+x facing down-right): clean clapboard siding + cute tiny air vents
      if (nx > 0.7) {
        if (Math.abs(y) > 10.6) return white;
        if (Math.abs(y) < 3.6 && ((z > 10.5 && z < 15.2) || (z > 22.0 && z < 26.8))) {
          if (Math.abs(y) > 2.6 || Math.abs(z - 12.8) > 1.8 && Math.abs(z - 24.4) > 1.8) return white;
          return inside;
        }
        return Math.round(z) % 3 === 0 ? skyRoof : sky;
      }
      return sky;
    };

    S.line_(() => {
      S.grp(() => {
        S.box(0, 0, 18.2, 14.5, 12.2, 11.4, sky, wallPat);
      });
    });

    // Cute protruding white wooden perched landing slats below BOTH tiers on front wall!
    S.line_(() => {
      S.box(0, 13.6, 7.6, 13.2, 2.0, 0.9, white);
      S.box(0, 13.6, 19.0, 13.2, 2.0, 0.9, white);
      // Small side perch peg
      S.box(15.6, 0, 19.0, 1.4, 5.2, 0.8, white);
    });

    // Gable wall triangle infill under pitched roof (with round upper attic pigeon hole!)
    S.line_(() => {
      S.grp(() => {
        S.ypr(-12.2, 12.2, [[-14.5, 29.2], [14.5, 29.2], [0, 42.4]], sky, (x, y, z, nx, ny) => {
          if (ny > 0.7) {
            const hd = Math.hypot(x, z - 34.4);
            if (hd < 2.6) return inside;
            if (hd < 3.8) return white;
          }
          return Math.round(z) % 3 === 0 ? skyRoof : sky;
        });
        // Little round perch dowel peg under attic entry hole
        S.box(0, 13.8, 31.0, 1.4, 2.0, 0.8, white);
      });
    });

    // Pitched overhanging shingle roof (two sloped thick slabs meeting at crisp ridge!)
    S.line_(() => {
      S.grp(() => {
        const roofPat = (x, y, z) => (Math.round(y * 0.8 + z * 0.5) % 3 === 0 ? sky : skyRoof);
        S.ypr(-14.4, 14.4, [[-17.4, 28.4], [-14.2, 28.4], [0, 41.2], [0, 44.4]], skyRoof, roofPat);
        S.ypr(-14.4, 14.4, [[14.2, 28.4], [17.4, 28.4], [0, 44.4], [0, 41.2]], skyRoof, roofPat);
        // White bargeboard fascia along front edge of pitched roof
        S.ypr(13.6, 14.8, [[-17.4, 28.4], [-15.2, 28.4], [0, 42.4], [0, 44.4]], white);
        S.ypr(13.6, 14.8, [[15.2, 28.4], [17.4, 28.4], [0, 44.4], [0, 42.4]], white);
        // Ridge beam cap
        S.box(0, 0, 44.5, 1.9, 14.8, 1.2, white);
      });
    });

    // Graceful floating white pigeon feather drifting down over the perched slats
    const u = (t % N) / N;
    const base = S.scr(0, 16.0, 27.0);
    const fx = Math.round(base[0] + Math.sin(u * Math.PI * 4) * 6.5);
    const fy = Math.round(base[1] + u * 22.0);
    if (fy < 68) {
      S.feather(fx, fy, Math.cos(u * Math.PI * 4));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rooftop_pigeon_loft_wood_iso;
},
function(){
const museum_fossil_preparator_iso = (() => {
  // 小さな筆で化石を払う古生物学者 (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [42, 24, 46], lc = L || [255, 248, 224];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.60)].map(pack);
  }
  const OUT = hx("#241826"), DUST = hx("#f6e4ad"), DUST_L = hx("#b89c68"), WHITE = hx("#ffffff");

  let prims = [], stamps = [], dusts = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = S.scr(p[0], p[1], p[2]);
      stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (tol === undefined ? 10 : tol), rows, pal]);
    },
    dust(x, y, r) { dusts.push([x, y, r]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
  function render(t) {
    prims = []; stamps = []; dusts = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
    // Chibi face glasses & dot eyes stamp
    for (const st of stamps) {
      const rows = st[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = st[0] - (w >> 1) + k, y = st[1] - (h >> 1) + j;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && col[y * size + x] && dep[y * size + x] <= st[2]) put(x, y, st[4][ch]);
      }
    }
    for (const [dx, dy, r] of dusts) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const ox = dx + i, oy = dy + j;
          if (ox >= 1 && oy >= 1 && ox < size - 1 && oy < size - 1 && !buf[oy * size + ox]) put(ox, oy, Math.abs(i) + Math.abs(j) === r ? DUST_L : DUST);
        }
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const rock = ramp("#767e90", 0.54, [30, 26, 46], [202, 212, 232]);
  const rockDk = ramp("#4e5568", 0.56, [20, 18, 34], [150, 160, 184]);
  const matrix = ramp("#b49a74", 0.46, [54, 34, 30], [244, 224, 186]);
  const ammoGold = ramp("#d99c38", 0.48, [74, 38, 18], [255, 240, 174]);
  const ammoDark = ramp("#9c621e", 0.54, [48, 22, 14], [220, 168, 92]);

  const skin = ramp("#f7c8a2", 0.36, [120, 58, 56], [255, 246, 232]);
  const hair = ramp("#663d28", 0.54, [30, 16, 24], [164, 112, 82]);
  const hat = ramp("#9d7952", 0.50, [48, 28, 24], [234, 204, 158]);
  const hatBand = ramp("#5c3a24", 0.54);
  const vest = ramp("#c6ad7a", 0.46, [64, 42, 30], [252, 238, 202]);
  const shirt = ramp("#f0ede4", 0.34, [86, 82, 108], [255, 255, 255]);
  const pants = ramp("#4c5c4a", 0.54, [24, 26, 32], [148, 168, 144]);
  const boot = ramp("#543422", 0.56);
  const wood = ramp("#9c6838", 0.50);
  const bristle = ramp("#f2e4bd", 0.30);

  const facePal = {
    G: hx("#d49c32"), E: hx("#2b1c24"), B: hx("#e88c8c")
  };

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const brushSweep = Math.sin(phase * 3) * 3.0;
    const nod = Math.sin(phase * 3) * 0.4;

    // 1. Rugged faceted 3D limestone boulder on the right (+x) housing golden coiled ammonite!
    S.line_(() => {
      S.grp(() => {
        S.box(11.0, -3.5, 7.5, 11.5, 9.2, 8.8, rock, (x, y, z) => (z < 2.2 ? rockDk : rock));
        S.ell(10.5, -2.5, 14.5, 10.6, 8.6, 6.2, rock);
        S.ell(14.5, 1.8, 7.0, 6.8, 6.0, 6.8, rockDk);
        // Sandy limestone matrix slab facing down-left (+y) holding the ammonite
        S.ell(9.0, 5.2, 9.8, 8.6, 3.0, 7.8, matrix);
      });
    });

    // True 3D ribbed golden coiled ammonite spiral embedded on front limestone face!
    S.line_(() => {
      S.grp(() => {
        const steps = 20;
        for (let i = 0; i < steps; i++) {
          const u = i / (steps - 1);
          const ang = u * Math.PI * 4.2 + 0.4;
          const rad = 0.8 + u * 6.0;
          const bx = 9.0 + Math.cos(ang) * rad;
          const bz = 9.6 + Math.sin(ang) * rad;
          const by = 6.9 + (1 - u) * 0.6;
          const r = 1.05 + u * 1.45;
          S.ball([bx, by, bz], r, i % 2 === 0 ? ammoGold : ammoDark);
        }
      });
    });

    // 2. Cute kneeling isometric chibi paleontologist on the left (-x)
    const px = -12.5, py = 2.0;
    // Boots & kneeling olive trousers
    S.line_(() => {
      S.grp(() => {
        S.ell(px - 3.5, py + 1.5, 2.2, 3.4, 2.8, 2.2, boot);
        S.ell(px + 2.2, py + 3.0, 2.4, 4.2, 3.0, 2.6, pants);
        S.ell(px - 1.5, py + 0.5, 5.2, 5.2, 4.5, 3.6, pants);
      });
    });

    // Cream shirt torso + khaki explorer vest with front pocket
    S.line_(() => {
      S.grp(() => {
        S.cyl(px, py, 7.2, 16.5, 5.6, 5.0, vest, (x, y, z) => {
          if (y > py + 3.2 && z > 9.5 && z < 13.0 && Math.abs(x - px) < 1.8) return shirt;
          if (z > 14.5 && Math.abs(x - px) < 2.2) return shirt;
          return vest;
        });
      });
    });

    // Cute chibi head, chestnut bob hair, round explorer glasses & wide-brim pith hat!
    S.line_(() => {
      S.grp(() => {
        S.ball([px + 0.6, py + 0.6, 21.8 + nod], 6.4, skin);
        // Chestnut hair cap & cute side bangs
        S.ell(px - 1.4, py - 1.4, 23.0 + nod, 6.2, 6.0, 5.6, hair);
        S.ell(px - 3.8, py + 2.6, 21.0 + nod, 2.8, 2.4, 3.4, hair);
      });
    });
    S.stamp([px + 3.8, py + 5.6, 21.3 + nod], [
      "GG.GG",
      "GE.EG",
      "B...B"
    ], facePal, 22, 1, -1);

    // Wide-brim khaki explorer hat with dark brown ribbon band
    S.line_(() => {
      S.grp(() => {
        S.ell(px + 0.2, py + 0.2, 26.8 + nod, 9.6, 9.0, 2.0, hat);
        S.ell(px + 0.2, py + 0.2, 28.4 + nod, 5.8, 5.5, 2.4, hatBand);
        S.ell(px + 0.2, py + 0.2, 30.2 + nod, 5.3, 5.0, 3.0, hat);
      });
    });

    // Animated right arm holding wooden fine-tip preparation brush sweeping the ammonite!
    S.line_(() => {
      const hand = [px + 9.2, py + 3.2, 13.0 + brushSweep * 0.45];
      S.chain([[px + 4.0, py + 2.8, 14.8], hand], 2.2, 1.9, shirt);
      S.ball(hand, 1.8, skin);
      // Slender brush handle & pale bristle tip brushing across ammonite ribs
      const tip = [6.4, 6.8, 10.6 + brushSweep];
      S.chain([hand, tip], 0.95, 0.8, wood);
      S.ball(tip, 1.35, bristle);
    });

    // Floating golden dust motes brushed up from the fossil face
    const d1 = ((t + 4) % N) / N;
    const d2 = ((t + 22) % N) / N;
    const baseTip = S.scr(6.4, 6.8, 11.2);
    if (d1 < 0.72) {
      S.dust(Math.round(baseTip[0] + Math.sin(d1 * 8) * 3.0), Math.round(baseTip[1] - d1 * 14.0), d1 < 0.35 ? 1 : 0);
    }
    if (d2 < 0.65) {
      S.dust(Math.round(baseTip[0] + 4 + Math.cos(d2 * 7) * 2.5), Math.round(baseTip[1] - 2 - d2 * 11.0), d2 < 0.3 ? 1 : 0);
    }
    // Twinkling highlight on golden ammonite
    if (t % 24 >= 4 && t % 24 <= 10) {
      const sp = S.scr(9.5, 8.2, 13.2);
      S.spark(sp[0], sp[1], t % 24 === 7 ? 2 : 1, hx("#fff299"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return museum_fossil_preparator_iso;
},
function(){
const deer_cloven_hoof_iso = (() => {
  // 力強く踏み締めるシカの蹄 (12fps / 36 frames, true 2:1 isometric 3D)
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 60, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [40, 20, 34], lc = L || [255, 244, 218];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  const OUT = hx("#231722"), WHITE = hx("#ffffff"), GOLD = hx("#ffe875");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#5aa346", 0.50, [22, 42, 28], [190, 240, 154]);
  const earth = ramp("#6d4630", 0.54, [34, 18, 26], [176, 130, 96]);
  const fur = ramp("#c99464", 0.48, [58, 28, 28], [255, 228, 192]);
  const furCream = ramp("#eed2b0", 0.36, [92, 58, 48], [255, 252, 240]);
  const hoof = ramp("#3b2824", 0.56, [18, 10, 18], [156, 122, 114]);
  const hoofGloss = ramp("#684840", 0.42, [30, 16, 22], [238, 214, 200]);

  function build(t, S) {
    // Double-tap "clop-clop!" animation over 36 frames
    let lift = 0, tapGlow = 0;
    if (t >= 3 && t < 9) { lift = Math.sin(((t - 3) / 6) * Math.PI) * 5.2; }
    else if (t >= 9 && t < 13) { tapGlow = 1 - (t - 9) / 4; }
    else if (t >= 16 && t < 22) { lift = Math.sin(((t - 16) / 6) * Math.PI) * 4.4; }
    else if (t >= 22 && t < 27) { tapGlow = 1 - (t - 22) / 5; }

    // Sculpted mossy turf & earth patch under the hoof
    S.grp(() => {
      S.ell(0, 0, -0.8, 17.5, 13.5, 3.6, earth, (x, y, z) => (z > 0.6 ? grass : earth));
      // Playful little tufts of grass sticking up around the hoof patch
      S.chain([[-12, 5, 1.5], [-14, 6, 5.2]], 1.4, 0.7, grass);
      S.chain([[-10, 8, 1.8], [-9, 10, 4.8]], 1.2, 0.6, grass);
      S.chain([[12, 4, 1.6], [14, 5, 5.5]], 1.4, 0.7, grass);
      S.chain([[9, -7, 1.6], [11, -8, 4.8]], 1.2, 0.6, grass);
    });

    // Pivot graceful deer leg & cloven hoof at upper cannon joint
    S.rot(mul(Rz(-0.22), Ry(lift * 0.032)), [11, -2, 34], [0, 0, lift * 0.65]);

    // Slender fawn deer cannon bone angling gracefully from upper-right to lower-left center
    S.line_(() => {
      S.chain([
        [13.5, -2.5, 42.5],
        [9.0, -1.5, 31.5],
        [4.2, 0.0, 21.0],
        [1.0, 0.5, 13.0]
      ], 4.8, 4.2, fur, (x, y, z) => (y > 2.2 ? furCream : fur));
      // Small subtle cut end cap at top of leg
      S.cyl(13.5, -2.5, 41.0, 43.2, 4.6, 4.4, furCream);
    });

    // Fetlock joint & cute pointed rear dewclaw
    S.line_(() => {
      S.grp(() => {
        S.ball([1.5, 0.2, 13.0], 4.6, fur);
        S.chain([[4.8, -1.4, 13.6], [8.5, -2.8, 10.6]], 2.1, 1.2, hoof);
      });
    });

    // Glossy two-toed cloven hoof (two distinct wedge toes with crisp center V-cleft!)
    S.line_(() => {
      // Left front toe wedge
      S.grp(() => {
        S.chain([[-2.6, 4.4, 4.2], [-1.2, 2.4, 9.2]], 2.8, 2.7, hoof, (x, y, z) => (z > 4.2 && y > 3.5 ? hoofGloss : hoof));
        S.ell(-3.0, 5.1, 3.4, 2.8, 3.6, 2.5, hoofGloss);
      });
      // Right front toe wedge (separated by crisp dark cleft!)
      S.grp(() => {
        S.chain([[2.9, 1.0, 4.2], [2.1, 0.2, 9.2]], 2.8, 2.7, hoof, (x, y, z) => (z > 4.2 && y > 0.6 ? hoofGloss : hoof));
        S.ell(3.2, 1.5, 3.4, 2.8, 3.6, 2.5, hoof);
      });
    });

    S.end();

    // Crisp golden tap impact sparks popping outward on each clop!
    if (tapGlow > 0.05) {
      const spL = S.scr(-9.0, 7.0, 4.5 + (1 - tapGlow) * 5.0);
      const spR = S.scr(9.5, 4.0, 4.5 + (1 - tapGlow) * 4.5);
      const rad = tapGlow > 0.55 ? 2 : 1;
      S.spark(spL[0], spL[1], rad, GOLD);
      S.spark(spR[0], spR[1], rad, GOLD);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return deer_cloven_hoof_iso;
},
function(){
const smart_plant_grow_lamp_iso = (() => {
  // 輪っか灯の卓上植物育成ライト (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [42, 24, 46], lc = L || [255, 250, 244];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  const OUT = hx("#251a2a"), WHITE = hx("#ffffff"), PINK_GLOW = hx("#ffbee4");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    torus(cx, cy, cz, R, r, mat, pat) { add(4, { c: [cx, cy, cz], q: [cx, cy, cz, R, r], r: R + r, mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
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
              hnx = -wx / l; hny = -wy / l; hnz = 0.2;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, cx = q[0], cy = q[1], cz = q[2], R = q[3], r = q[4];
      const bx = ox - cx, by = oy - cy, bz = oz - cz;
      const A = dx * dx + dy * dy + dz * dz;
      const B = bx * dx + by * dy + bz * dz;
      const rad = R + r + 0.3;
      const C = bx * bx + by * by + bz * bz - rad * rad;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const sMax = (-B + sq) / A, sMin = (-B - sq) / A;
      let cur = sMax, hitOk = false;
      for (let it = 0; it < 16; it++) {
        const px = bx + cur * dx, py = by + cur * dy, pz = bz + cur * dz;
        const xy = Math.hypot(px, py);
        const d = Math.hypot(xy - R, pz) - r;
        if (d < 0.05) { hitOk = true; break; }
        cur -= d * 0.577;
        if (cur < sMin) break;
      }
      if (!hitOk) return false;
      s = cur;
      const px = bx + s * dx, py = by + s * dy, pz = bz + s * dz;
      const xy = Math.hypot(px, py) || 1, qd = xy - R;
      const nx = px * qd / xy, ny = py * qd / xy, nz = pz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const clay = ramp("#c86b42", 0.52, [58, 22, 26], [255, 206, 174]);
  const clayRim = ramp("#dc8258", 0.44, [68, 26, 30], [255, 228, 200]);
  const soil = ramp("#4a3328", 0.54, [24, 14, 22], [116, 86, 68]);
  const leaf = ramp("#52b84a", 0.46, [18, 44, 30], [202, 255, 184]);
  const leafLit = ramp("#82df66", 0.36, [28, 66, 36], [238, 255, 220]);
  const pole = ramp("#d2dae8", 0.42, [58, 64, 92], [255, 255, 255]);
  const collar = ramp("#8a95aa", 0.48);
  const ringTop = ramp("#f4f6fc", 0.28, [118, 112, 146], [255, 255, 255]);
  const ringGlow = [hx("#ffd0ea"), hx("#ffdef0"), hx("#ffebf6"), hx("#fff7fc"), hx("#ffffff")];

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.14;

    // 1. Hollow terracotta clay pot filled with rich dark soil
    S.grp(() => {
      S.cyl(0, 0, -2.5, 11.5, 8.8, 12.2, clay);
      S.tube(0, 0, 11.2, 15.6, 13.0, 13.5, 2.2, 13.8, clayRim, (x, y, z, inn) => (inn && z < 14.5 ? soil : clayRim));
    });

    // 2. Cheerful gently swaying green sprout rising from the soil center
    S.rot(mul(Rz(-0.2), Ry(sway)), [0, 0, 13.8]);
    S.line_(() => {
      S.grp(() => {
        S.chain([[0, 0, 13.2], [0.4, 0, 19.2], [0, 0, 23.8]], 1.45, 1.1, leaf);
        // Two plump rounded heart-like sprout leaves
        S.ell(-5.8, 1.2, 24.4, 6.2, 3.6, 2.1, leafLit);
        S.ell(5.8, -1.2, 24.8, 6.2, 3.6, 2.1, leaf);
      });
    });
    S.end();

    // 3. Telescoping metallic pole planted at the back-right edge of the soil
    S.line_(() => {
      S.grp(() => {
        S.cyl(7.8, -6.2, 13.2, 26.5, 1.7, 1.65, pole);
        S.cyl(7.8, -6.2, 26.0, 28.0, 2.25, 2.25, collar);
        S.cyl(7.8, -6.2, 28.0, 41.2, 1.25, 1.25, pole);
        // Small white bracket collar connecting pole to LED ring
        S.chain([[7.8, -6.2, 41.0], [11.2, -9.2, 42.2]], 1.6, 1.6, ringTop);
      });
    });

    // 4. Overhead white circular LED grow-light halo (true raymarched 3D torus!)
    S.line_(() => {
      S.torus(0, 0, 42.2, 13.6, 2.65, ringTop, (x, y, z) => (z < 41.6 ? ringGlow : ringTop));
    });

    // 5. Soft falling pink-white grow light sparkles descending onto the leaves
    const drops = [
      [-6.5, 3.0, 0.0], [1.5, 5.5, 0.25], [6.5, 0.0, 0.5],
      [-2.0, -4.0, 0.72], [3.5, -2.5, 0.15], [-4.5, -1.0, 0.4]
    ];
    for (const [dx, dy, off] of drops) {
      const u = ((t / N) + off) % 1;
      const pz = 39.2 - u * 16.5;
      const sp = S.scr(dx, dy, pz);
      const rad = (u > 0.18 && u < 0.78) ? (u > 0.4 && u < 0.6 ? 1 : 0) : 0;
      if (rad > 0) S.spark(sp[0], sp[1], 1, PINK_GLOW);
      else S.spark(sp[0], sp[1], 0, u < 0.5 ? WHITE : PINK_GLOW);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return smart_plant_grow_lamp_iso;
},
function(){
const hot_chestnut_latte_cup_iso = (() => {
  // 栗クリーム絞りのマロンラテ (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 56, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [52, 22, 32], lc = L || [255, 246, 222];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  const OUT = hx("#25161e"), MIST = hx("#f8f5ff"), MISTL = hx("#a594ad"), WHITE = hx("#ffffff");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.95, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; },
    steam(p, h, f, seed) {
      const s = S.scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8);
        mist.push([x, s[1] - k]);
        if (k < h - 5) mist.push([x + 1, s[1] - k]);
      }
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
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
              hnx = -wx / l; hny = -wy / l; hnz = 0.2;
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
  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const mug = ramp("#8b5234", 0.52, [40, 18, 28], [234, 186, 138]);
  const mugBand = ramp("#e8cfb2", 0.36, [92, 54, 42], [255, 250, 236]);
  const latte = ramp("#c69062", 0.42, [70, 34, 24], [252, 224, 186]);
  const cream = ramp("#d5a672", 0.44, [76, 40, 26], [255, 242, 206]);
  const creamDark = ramp("#ad7949", 0.48, [58, 28, 20], [236, 194, 146]);
  const chestnut = ramp("#d98b2b", 0.46, [72, 28, 18], [255, 234, 166]);

  function build(t, S) {
    // 1. Sturdy cylindrical ceramic mug with cream belly stripe + hollow top lip
    S.grp(() => {
      S.cyl(0, 0, -2.5, 2.0, 13.0, 14.2, mugBand);
      S.cyl(0, 0, 2.0, 15.2, 14.2, 15.6, mug, (x, y, z) => (z > 8.6 && z < 11.2 ? mugBand : mug));
      S.tube(0, 0, 15.0, 20.6, 15.6, 16.0, 2.1, 18.8, mug, (x, y, z, inn) => (inn ? latte : mug));
    });

    // Chunky curved mug ear handle on right (+x, -y -> screen right)
    S.line_(() => {
      S.chain([
        [13.4, -4.8, 17.5],
        [21.6, -7.8, 16.4],
        [23.0, -8.2, 10.6],
        [20.2, -7.2, 5.2],
        [12.8, -4.5, 4.4]
      ], 2.7, 2.5, mug);
    });

    // 2. True 3D helical Mont Blanc chestnut cream spire!
    // Built as a tight ascending 3.5-turn spiral helix narrowing gracefully from rim to peak
    S.line_(() => {
      S.grp(() => {
        const turns = 3.4, samples = 38;
        for (let i = 0; i <= samples; i++) {
          const u = i / samples;
          const ang = u * Math.PI * 2 * turns + 0.6;
          const rad = 11.2 * Math.pow(1 - u, 0.92);
          const pz = 20.0 + u * 16.2;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          const r = 3.55 - u * 1.6;
          S.ball([px, py, pz], r, (i & 1) ? cream : creamDark);
        }
        // Cute peaked swirl tip
        S.ell(0.2, 0.1, 37.5, 2.1, 2.1, 3.0, cream);
      });
    });

    // 3. Glossy candied golden-amber chestnut bits (marron chunks) nestled on the cream tiers
    S.line_(() => {
      const bits = [
        [-6.8, 6.2, 23.4, 2.4], [5.8, 5.4, 24.0, 2.2], [0.5, 8.2, 26.8, 2.3],
        [-4.2, 2.5, 29.8, 2.0], [4.0, -0.5, 31.2, 2.1], [-1.5, 3.5, 34.4, 1.8]
      ];
      for (const [bx, by, bz, br] of bits) {
        S.ell(bx, by, bz, br, br * 0.85, br * 0.85, chestnut);
      }
    });

    // 4. Slender warm steam ribbon curling delicately off the Mont Blanc cream peak
    S.steam([0, 0, 40.2], 14, t, 1);

    // Subtle sparkle glint on candied chestnut glaze
    if (t % 24 >= 3 && t % 24 <= 9) {
      const sp = S.scr(0.2, 8.8, 28.0);
      S.spark(sp[0], sp[1], t % 24 === 6 ? 2 : 1, hx("#fff2a6"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hot_chestnut_latte_cup_iso;
},
function(){
const purple_allium_sphere_iso = (() => {
  // 紫のまんまる花火花アリウム (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 0.93;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [38, 16, 54], lc = L || [255, 240, 255];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  const OUT = hx("#22142b"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const stem = ramp("#4d9e48", 0.50, [20, 42, 28], [186, 238, 152]);
  const leaf = ramp("#66c252", 0.46, [24, 52, 30], [212, 255, 184]);
  const core = ramp("#592a8c", 0.54, [28, 12, 48], [176, 128, 232]);
  const violet = ramp("#8b48c8", 0.48, [42, 16, 68], [224, 182, 255]);
  const lilac = ramp("#c284f2", 0.36, [66, 30, 96], [252, 232, 255]);
  const magenta = ramp("#b44ec9", 0.44, [58, 18, 72], [248, 198, 255]);

  // Precompute Fibonacci-sphere floret bud offsets for crisp firework silhouette
  const florets = [];
  const FC = 44;
  const GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < FC; i++) {
    const z = 1 - (i / (FC - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - z * z));
    const th = GA * i;
    florets.push([Math.cos(th) * rad * 15.2, Math.sin(th) * rad * 15.2, z * 15.2, i % 3]);
  }

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.14;
    const bob = Math.sin(phase * 2) * 0.65;

    // Basal curved lance-shaped green leaves fanning left & right (grounded cleanly)
    S.line_(() => {
      S.grp(() => {
        S.chain([[-1.5, 0.5, 1.5], [-8.5, 4.0, 5.2], [-16.0, 6.5, 1.8]], 2.7, 1.1, leaf);
        S.chain([[1.5, -0.5, 1.5], [8.5, -3.5, 5.0], [16.0, -5.8, 1.6]], 2.7, 1.1, stem);
        S.chain([[0.5, 2.0, 1.2], [2.2, 8.2, 4.0], [4.0, 12.2, 1.2]], 2.2, 0.9, leaf);
      });
    });

    // Straight slender stalk gently swaying with the firework flower puffball!
    S.rot(mul(Rz(-0.22), Ry(sway)), [0, 0, 1.5]);
    S.line_(() => {
      S.chain([[0, 0, 0.5], [0, 0, 17.5], [0, 0, 34.0 + bob]], 2.35, 1.9, stem);
    });

    // Lush spherical purple allium firework flower head with 44 starburst floret buds!
    const cz = 41.2 + bob;
    S.grp(() => {
      S.ball([0, 0, cz], 14.0, core, (x, y, z) => {
        const h = Math.abs(Math.sin(x * 1.1) * Math.cos(y * 1.1) * Math.sin(z * 1.1));
        if (h > 0.42) return lilac;
        if (h > 0.22) return violet;
        return core;
      });
      for (const [fx, fy, fz, k] of florets) {
        S.ball([fx, fy, cz + fz], 2.55, k === 0 ? lilac : k === 1 ? violet : magenta);
      }
    });

    // Tiny playful pollen sparkles twinkling around the spherical bloom
    if (t % 24 >= 2 && t % 24 <= 8) {
      const sp = S.scr(-12.5, 8.5, cz + 12.0);
      S.spark(sp[0], sp[1], t % 24 === 5 ? 2 : 1, hx("#f4c4ff"));
    }
    if ((t + 12) % 24 >= 2 && (t + 12) % 24 <= 8) {
      const sp = S.scr(14.5, -5.0, cz + 6.0);
      S.spark(sp[0], sp[1], 1, hx("#ffffff"));
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return purple_allium_sphere_iso;
}
]);
