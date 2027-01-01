window.pixelBatch("9351-iso",[
function(){
const mat_coal_chunks_iso = (() => {
  // 黒い石炭の塊　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = pack(rgb("#181322")), WHITE = pack(rgb("#f4f8ff"));
  const base = rgb("#323648"), D = [18, 17, 30], L = [122, 136, 168];
  const coal = [mix(base, D, 0.56), mix(base, D, 0.25), base, mix(base, L, 0.36), mix(base, L, 0.72)].map(pack);
  const sheen = [coal[3], coal[4], pack(rgb("#c6d6ee")), WHITE, WHITE];

  function chunk(cx, cy, cz, rx, ry, rz, dirs, id) {
    const pl = [];
    for (const [nx, ny, nz, d] of dirs) {
      const l = Math.hypot(nx, ny, nz) || 1;
      const ux = nx / l, uy = ny / l, uz = nz / l;
      pl.push(ux, uy, uz, ux * cx + uy * cy + uz * cz + d * Math.hypot(ux * rx, uy * ry, uz * rz));
    }
    return { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz) * 1.18, id };
  }
  const dA = [[1, 0, 0.2, 0.9], [-1, 0.1, 0.3, 0.9], [0, 1, 0.2, 0.88], [0, -1, 0.2, 0.88], [0.2, 0.1, 1, 0.86], [0, 0, -1, 0.8], [0.8, 0.6, 0.6, 0.8], [-0.7, -0.6, 0.7, 0.78]];
  const dB = [[1, 0.2, 0.3, 0.88], [-1, -0.1, 0.2, 0.86], [0.2, 1, 0.3, 0.86], [-0.1, -1, 0.2, 0.9], [-0.2, 0.3, 1, 0.84], [0, 0, -1, 0.8], [-0.8, 0.5, 0.7, 0.82], [0.7, -0.6, 0.6, 0.8]];

  let prims = [], sparks = [];
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function tw(f, at, p) {
    const t = (f - at + N) % N;
    if (t < 7) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0][t]]); }
  }
  function shade(l) { return l > 0.84 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] + P[i + 1] + P[i + 2];
      const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    prims.push(chunk(-9.5, 4.0, 9.0, 10.5, 10.2, 9.8, dA, 1));
    prims.push(chunk(8.5, 5.5, 8.2, 11.0, 9.5, 8.8, dB, 2));
    prims.push(chunk(-1.0, -7.5, 13.5, 12.2, 11.0, 12.8, dB, 3));
    tw(t, 8, [-4, -9, 23]);
    tw(t, 28, [10, 8, 15]);
  }

  function render(t) {
    prims = []; sparks = [];
    build(t);
    const sweep = (t / N) * 68 - 34;
    const lx = -0.34, ly = 0.56, lz = 0.75, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const glint = Math.abs((hlx * 0.8 + hly * 0.4 + hlz * 0.6) - sweep) < 1.9 && hnz > 0.25;
          const r = glint ? sheen : coal;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = coal[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.2) { c = OUT; break; }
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
        const c = k === r ? coal[4] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return mat_coal_chunks_iso;
},
function(){
const mat_honeycomb_piece_iso = (() => {
  // 黄金の蜂の巣　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [82, 34, 18], L = [255, 248, 198];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fffef0")), SPARK = pack(rgb("#ffe868"));
  const wax = ramp("#f6c438", 0.56);
  const waxRim = ramp("#ffe06c", 0.44);
  const honey = ramp("#b4540a", 0.64);
  const honeyLt = ramp("#ff9e18", 0.44);
  const honeyHi = [honeyLt[3], honeyLt[4], WHITE, WHITE, WHITE];

  function hexDist(u, v) {
    const ax = Math.abs(u), ay = Math.abs(v);
    return Math.max(ax * 0.866025 + ay * 0.5, ay);
  }
  // 2D六角形セルの中心距離を返す
  function cellVal(u, v, rad) {
    const sx = rad * 1.73205, sy = rad * 1.5;
    const row = Math.round(v / sy);
    let best = 1e9;
    for (let r = row - 1; r <= row + 1; r++) {
      const off = (r & 1) ? sx * 0.5 : 0;
      const c = Math.round((u - off) / sx);
      for (let k = c - 1; k <= c + 1; k++) {
        const d = hexDist(u - (k * sx + off), v - r * sy);
        if (d < best) best = d;
      }
    }
    return best / rad;
  }

  let prims = [], sparks = [], nid = 0;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function add(k, o) { o.k = k; o.id = ++nid; o.bc = o.c; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function build(t) {
    // 蜂の巣のかたまり（六角形の巣穴が規則正しく並ぶ段差ブロック）
    const cellPat = (x, y, z, _i, nz) => {
      if (nz > 0.5) {
        const d = cellVal(x, y, 5.2);
        if (d > 0.72) return waxRim;
        if (d > 0.55) return wax;
        return d < 0.25 ? honeyLt : honey;
      }
      // 側面にはとろりと垂れた蜂蜜の艶ライン
      const drip = Math.sin(x * 0.45 + y * 0.45) * 2.2;
      if (z > 8.5 + drip) return honeyLt;
      return wax;
    };

    // 下段の厚い巣板
    box(0, 0, 5.5, 17.5, 14.5, 5.5, wax, cellPat);
    // 上段に少しずれた段差巣板（立体的な切り出し感を強調）
    box(-3, -3, 13.5, 13.5, 11.0, 3.0, wax, cellPat);

    // 端からとろり伸びてきらりと光る蜂蜜のしずく
    const ph = (t / N) * Math.PI * 2;
    const stretch = 0.5 + 0.5 * Math.sin(ph);
    ell(10.5, 14.8, 3.2 - stretch * 1.4, 3.6, 2.8, 3.6 + stretch * 1.8, honeyLt, (x, y, z) => (x < 9.5 && z > 2.2 ? honeyHi : honeyLt));
    ell(-2.5, 14.9, 6.2, 4.2, 2.2, 2.6, honeyLt);

    // 蜂蜜のしずく・巣角のきらめき
    const tw = (t + 6) % N;
    if (tw < 9) {
      const s = scr(10.5, 16.5, 2.5 - stretch * 1.5);
      sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw], SPARK]);
    }
    const tw2 = (t + 28) % N;
    if (tw2 < 8) {
      const s = scr(-8, -4, 17.2);
      sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][tw2], WHITE]);
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.2) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return mat_honeycomb_piece_iso;
},
function(){
const inst_acoustic_violin_iso = (() => {
  // ミニバイオリン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.58) {
    const b = rgb(h), D = [52, 18, 22], L = [255, 228, 188];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fffdf4")), GOLD = pack(rgb("#ffe682"));
  const spruce = ramp("#c04a22", 0.58);
  const spruceLt = ramp("#e87a34", 0.48);
  const ebony = ramp("#2e2636", 0.52);
  const maple = ramp("#f0d09e", 0.40);
  const bowWood = ramp("#8a4622", 0.56);
  const hair = ramp("#f8f3e6", 0.25);
  const fhole = [OUT, OUT, OUT, OUT, OUT];
  const strCol = [pack(rgb("#dbe4f0")), WHITE, WHITE, WHITE, WHITE];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLD]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    // 正面表面をしっかりカメラ(+x,+y,+z)側へ向けた立体アイソメ配置（左下＝胴、右上＝ネック）
    const bodyM = mul(Rz(-0.18), Ry(0.32));
    S.rot(bodyM, [0, 0, 0]);

    const bodyPat = (x, y, z) => {
      if (z > 1.8) {
        // くびれ両脇のf字孔
        if (Math.abs(Math.abs(y) - 4.4) < 0.95 && x > -9.2 && x < -1.8) return fhole;
        // 艶やかな木目の光沢スジ
        if (Math.sin(y * 0.85) > 0.72) return spruceLt;
      }
      return spruce;
    };

    // くびれのある立体8の字ボディ（x軸＝長さ方向、y軸＝幅方向、z軸＝厚み）
    S.grp(() => {
      S.ell(-11.0, 0, 0, 9.2, 11.4, 3.8, spruce, bodyPat);  // 下膨らみ
      S.ell(-2.5, 0, 0, 5.8, 7.0, 3.5, spruce, bodyPat);     // くびれウエスト
      S.ell(3.8, 0, 0, 7.2, 9.2, 3.6, spruce, bodyPat);      // 上膨らみ
    });

    // 黒いあご当て・テールピース・明るい駒・指板・弦
    S.ell(-15.0, 4.8, 3.5, 3.6, 4.4, 1.5, ebony);
    S.box(-11.8, 0, 3.4, 4.4, 2.0, 1.1, ebony);
    S.box(-5.2, 0, 4.3, 0.95, 3.8, 1.4, maple);
    S.box(8.8, 0, 3.2, 9.6, 1.8, 1.1, ebony, (_x, y) => (Math.abs(y) < 0.85 ? strCol : ebony));

    // ネック・ペグボックス・うずまき（右上）
    S.grp(() => {
      S.box(14.5, 0, 1.4, 8.2, 1.6, 1.7, spruceLt);
      S.box(21.2, 0, 1.7, 3.0, 1.5, 1.6, ebony);
      S.box(21.0, -3.0, 1.9, 0.65, 1.7, 0.65, ebony);
      S.box(22.6, 3.0, 1.9, 0.65, 1.7, 0.65, ebony);
      S.ell(25.2, 0, 2.3, 2.5, 2.2, 2.4, spruceLt);
    });

    // 弦の上を優雅に滑る弓（斜めに往復）
    const slide = Math.sin((t / N) * Math.PI * 2) * 7.5;
    S.grp(() => {
      S.box(-2.8, slide, 6.2, 0.8, 19.0, 0.8, bowWood);
      S.box(-2.6, slide, 5.2, 0.5, 17.5, 0.5, hair);
      S.box(-2.8, slide - 17.0, 5.6, 1.2, 2.2, 1.1, ebony);
    });

    // 弦の煌めき星粒
    S.tw(t, 6, [-2.8, slide * 0.4, 8.5], WHITE);
    S.tw(t, 28, [6.0, -5.0, 7.2], GOLD);
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.8) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return inst_acoustic_violin_iso;
},
function(){
const inst_silver_trumpet_iso = (() => {
  // 銀のトランペット　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [46, 56, 92], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.78)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff")), STAR_C = pack(rgb("#9ce2ff")), STAR_G = pack(rgb("#ffe680"));
  const sil = ramp("#b9c8de", 0.56);
  const silBr = ramp("#dbe6f4", 0.48);
  const bellIn = ramp("#4a5272", 0.65);
  const pearl = ramp("#fff9ec", 0.32);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    // x軸方向のテーパー管（トランペットのラッパ・管）
    xcone(x0, x1, cy, cz, r0, r1, mat, pat) {
      add(1, { c: [(x0 + x1) / 2, cy, cz], q: [x0, x1, cy, cz, r0, (r1 - r0) / (x1 - x0)], r: Math.hypot((x1 - x0) / 2, Math.max(r0, r1)), mat, pat });
    },
    vcyl(cx, cy, z0, z1, r, mat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r], r: Math.hypot((z1 - z0) / 2, r), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  };

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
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
      const q = p.q, x0 = q[0], x1 = q[1], uy = oy - q[2], uz = oz - q[3], kk = q[5], w0 = q[4] + kk * (ox - x0);
      const A = dy * dy + dz * dz - kk * kk * dx * dx;
      const B = uy * dy + uz * dz - kk * dx * w0;
      const C = uy * uy + uz * uz - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let xa = (x0 - ox) / dx, xb = (x1 - ox) / dx;
      if (xa > xb) { const w = xa; xa = xb; xb = w; }
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        s = xb; hnx = dx > 0 ? 1 : -1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const wy = uy + s * dy, wz = uz + s * dz, r = q[4] + kk * (ox + s * dx - x0);
        const l = Math.hypot(kk * r, wy, wz) || 1;
        hnx = -kk * r / l; hny = wy / l; hnz = wz / l;
      }
    } else if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
        const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
        hnx = wx / l; hny = wy / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    // 軽快に右上を向いてファンファーレを吹く角度
    const M = mul(Rz(-0.22), Ry(-0.32));
    S.rot(M, [0, 0, 0]);

    // マウスピース（左端）
    S.grp(() => {
      S.xcone(-24.5, -19.5, 0, 2.2, 3.3, 1.5, silBr);
      S.xcone(-19.5, 5.0, 0, 2.2, 1.8, 2.1, sil);
    });

    // 下側の折り曲げ管（チューニングスライド）
    S.grp(() => {
      S.xcone(-12.0, 12.0, 0, -5.2, 2.2, 2.2, sil);
      S.ell(-12.0, 0, -1.5, 3.2, 2.4, 5.8, sil);
      S.ell(12.0, 0, -1.5, 3.2, 2.4, 5.8, sil);
    });

    // 3本のピストンバルブ＋真珠色の押ボタン
    for (const vx of [-5.2, -0.4, 4.4]) {
      S.grp(() => {
        S.vcyl(vx, 0, -6.5, 6.2, 2.1, silBr);
        S.vcyl(vx, 0, 6.2, 8.6, 1.2, sil);
        S.ell(vx, 0, 9.2, 1.9, 1.9, 1.1, pearl);
      });
    }

    // 大きく広がるラッパ（ベル）＋内側の暗い喉
    S.grp(() => {
      S.xcone(3.5, 11.5, 0, 2.2, 2.3, 4.0, sil);
      S.xcone(11.5, 18.0, 0, 2.2, 4.0, 9.8, silBr, (x, y, z) => (x > 17.5 && Math.hypot(y, z - 2.2) < 8.4) ? bellIn : silBr);
      S.ell(17.9, 0, 2.2, 1.4, 9.9, 9.9, silBr);
      S.ell(18.6, 0, 2.2, 0.9, 7.6, 7.6, bellIn);
    });

    // ベルから弾け出る輝く音の星粒
    const bursts = [
      [0, 1.0, 0.6, STAR_C],
      [14, 0.9, -0.8, STAR_G],
      [28, 1.1, 0.0, WHITE],
      [38, 0.8, 1.1, STAR_C]
    ];
    for (const [ph, spd, dz, c] of bursts) {
      const u = ((t + ph) % N) / N;
      if (u > 0.72) continue;
      const dist = 20.5 + u * 16.5 * spd;
      const s = scr(dist, (dz * 3.5) * u, 2.2 + dz * 8.0 * u + Math.sin(u * 6) * 2.0);
      const r = u < 0.14 ? 1 : u < 0.42 ? 3 : 1;
      sparks.push([s[0], s[1], r, c]);
    }
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.4) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return inst_silver_trumpet_iso;
},
function(){
const inst_blue_harmonica_iso = (() => {
  // 青いハーモニカ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [22, 28, 72], L = [228, 246, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.78)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff"));
  const blue = ramp("#337be0", 0.56);
  const blueLt = ramp("#5ba4ff", 0.46);
  const silver = ramp("#c6d4e6", 0.48);
  const hole = [OUT, OUT, OUT, OUT, OUT];
  const sheen = [silver[3], silver[4], WHITE, WHITE, WHITE];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const M = Rz(-0.08);
    curM = M; curT = [0, 0, 0];
    const sweep = (t / N) * 56 - 28;

    // 銀色のコーム（手前に並ぶ10個の吹き口穴＋滑らかに走る光沢）
    box(0, 1.0, 0, 22.8, 9.8, 3.0, silver, (x, y, z) => {
      if (y > 9.9 && Math.abs(z) < 1.9 && Math.abs(x) < 20.6) {
        // ちょうど10個の角丸吹き口穴
        const cell = (x + 20.6) / 4.12;
        const frac = cell - Math.floor(cell);
        if (frac > 0.22 && frac < 0.78) return hole;
      }
      return Math.abs(x - sweep) < 2.2 ? sheen : silver;
    });

    // 青い上下のカバープレート（丸みのある刻印＆両端の銀リベット）
    const platePat = (x, y, z) => {
      if (Math.abs(x - sweep) < 2.2 && z > 2.5) return sheen;
      if (Math.abs(Math.abs(x) - 18.8) < 1.4 && Math.abs(y) < 1.6) return silver;
      if (Math.abs(y + 1.5) < 0.9 && Math.abs(x) < 13) return blueLt;
      if (Math.abs(y - 2.0) < 0.9 && Math.abs(x) < 10) return blueLt;
      return blue;
    };
    box(0, -1.0, 4.4, 21.8, 8.6, 2.2, blue, platePat);
    box(0, -1.0, -4.2, 21.8, 8.6, 1.8, blue);

    // 吹き口の光沢スパークル
    const sx = -18 + ((t * 1.1) % 36);
    if (t % 24 < 12) {
      const s = scr(sx, 11.2, 0.5);
      sparks.push([s[0], s[1], t % 12 < 6 ? 2 : 1]);
    }
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], WHITE); put(q[0] + k, q[1], WHITE);
        put(q[0], q[1] - k, WHITE); put(q[0], q[1] + k, WHITE);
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
return inst_blue_harmonica_iso;
},
function(){
const inst_red_maracas_iso = (() => {
  // 赤いマラカス一対　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 44;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [64, 18, 34], L = [255, 240, 210];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fffef0")), SPARK = pack(rgb("#ffe868"));
  const red = ramp("#e83842", 0.56);
  const yel = ramp("#ffd232", 0.48);
  const grn = ramp("#32b458", 0.54);
  const wood = ramp("#b46e38", 0.56);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    vcyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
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
      if (D < 0 || A < 1e-6) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function drawMaraca(cx, cy, tilt, shake) {
    S.grp(() => {
      const M = mul(Rz(-0.2), Ry(tilt + shake * 0.16));
      S.rot(M, [cx, cy, -10 + shake * 2.2]);
      // 木の持ち手と底の丸いノブ
      S.vcyl(cx, cy, -19.5, 2.0, 2.3, 2.8, wood);
      S.ell(cx, cy, -19.5, 3.0, 3.0, 2.2, wood);
      // 艶やかな赤い丸頭に黄色と緑のジグザグ帯模様
      const pat = (x, y, z) => {
        const ang = Math.atan2(y - cy, x - cx);
        const zig = Math.sin(ang * 7.0) * 1.4;
        const dz = z - 10.5 + zig;
        if (Math.abs(dz) < 1.8) return grn;
        if (Math.abs(dz - 2.6) < 1.1 || Math.abs(dz + 2.6) < 1.1) return yel;
        return red;
      };
      S.ell(cx, cy, 10.5, 9.6, 9.6, 11.4, red, pat);
      S.end();
    });
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 4; // 48コマ中に2回シャカシャカ振る
    const shL = Math.sin(ph);
    const shR = -Math.sin(ph);
    drawMaraca(-9.5, -1.0, -0.34, shL);
    drawMaraca(9.5, 1.5, 0.34, shR);

    // 交互に振られる瞬間のアクセントスパークル
    if (shL > 0.65) {
      const s = scr(-19, -2, 20);
      sparks.push([s[0], s[1], shL > 0.88 ? 2 : 1, SPARK]);
    }
    if (shR > 0.65) {
      const s = scr(19, 2, 20);
      sparks.push([s[0], s[1], shR > 0.88 ? 2 : 1, WHITE]);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.6) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return inst_red_maracas_iso;
},
function(){
const inst_silver_triangle_iso = (() => {
  // 銀のトライアングル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 37, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [44, 54, 92], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.80)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff")), RING = pack(rgb("#cde6ff"));
  const sil = ramp("#c2d0e6", 0.54);
  const blue = ramp("#3268d6", 0.54);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function bar(a, b, r, mat, steps) {
    const n = steps || Math.max(10, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
    }
  }

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tap = Math.pow(Math.max(0, Math.sin(ph)), 2); // 1周に1回チーンと叩く
    const swing = Math.sin(ph) * 0.04;
    curM = Rz(-0.22 + swing); curT = [0, 0, 0];

    // 頂点の青い吊り紐ループ
    gid = 1;
    bar([-1.2, 0, 14.5], [-2.5, 0, 22.8], 1.7, blue, 8);
    bar([-2.5, 0, 22.8], [2.5, 0, 22.8], 1.7, blue, 6);
    bar([2.5, 0, 22.8], [1.2, 0, 14.5], 1.7, blue, 8);

    // 銀色の正三角形バー（右下角に本物の開き隙間）
    gid = 2;
    bar([-17.5, 0, -14.5], [0, 0, 15.2], 2.5, sil, 18);
    bar([0, 0, 15.2], [14.2, 0, -8.8], 2.5, sil, 16);
    bar([-17.5, 0, -14.5], [16.8, 0, -14.5], 2.5, sil, 18);

    // 細い金属バチと青いグリップ
    gid = 3;
    const tipX = 18.8 - tap * 4.2, tipZ = -3.8 - tap * 2.5;
    bar([tipX, 1.5, tipZ], [tipX + 10.2, 1.5, tipZ + 11.2], 1.35, sil, 12);
    bar([tipX + 9.2, 1.5, tipZ + 10.2], [tipX + 15.8, 1.5, tipZ + 17.5], 2.3, blue, 8);
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.5) { c = lin[j]; break; }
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

    // 叩いた瞬間に広がる銀の波紋リングと閃光スター
    const rt = (t - 12 + N) % N;
    if (rt < 18) {
      const s = scr(13.5, 0.5, -8.5);
      const rad = 2 + rt * 0.72;
      const c = rt < 8 ? WHITE : RING;
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        put(Math.round(s[0] + Math.cos(ang) * rad), Math.round(s[1] + Math.sin(ang) * rad), c);
      }
      if (rt < 6) {
        const r = [1, 2, 3, 2, 1, 1][rt];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          put(s[0] - k, s[1], WHITE); put(s[0] + k, s[1], WHITE);
          put(s[0], s[1] - k, WHITE); put(s[0], s[1] + k, WHITE);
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
return inst_silver_triangle_iso;
},
function(){
const inst_wooden_recorder_iso = (() => {
  // ソプラノリコーダー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [62, 30, 26], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.32), mix(b, L, 0.70)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff")), GLOW = pack(rgb("#cfefff"));
  const cream = ramp("#f4ead4", 0.44);
  const wood = ramp("#b46e3b", 0.58);
  const hole = [OUT, OUT, OUT, OUT, OUT];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], motes = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function xcone(x0, x1, r0, r1, mat, pat) {
    add({ c: [(x0 + x1) / 2, 0, 0], q: [x0, x1, r0, (r1 - r0) / (x1 - x0)], r: Math.hypot((x1 - x0) / 2, Math.max(r0, r1)), mat, pat });
  }

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const q = p.q, x0 = q[0], x1 = q[1], kk = q[3], w0 = q[2] + kk * (ox - x0);
    const A = dy * dy + dz * dz - kk * kk * dx * dx;
    const B = oy * dy + oz * dz - kk * dx * w0;
    const C = oy * oy + oz * oz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || Math.abs(A) < 1e-6) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let xa = (x0 - ox) / dx, xb = (x1 - ox) / dx;
    if (xa > xb) { const w = xa; xa = xb; xb = w; }
    const lo = sa > xa ? sa : xa;
    if (sb >= xb) {
      if (xb < lo) return false;
      hs = xb; hnx = dx > 0 ? 1 : -1; hny = 0; hnz = 0;
    } else {
      if (sb < lo) return false;
      hs = sb;
      const wy = oy + hs * dy, wz = oz + hs * dz, r = q[2] + kk * (ox + hs * dx - x0);
      const l = Math.hypot(kk * r, wy, wz) || 1;
      hnx = -kk * r / l; hny = wy / l; hnz = wz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    // 斜め45度に近い見やすいソプラノリコーダー角度
    const M = mul(Rz(-0.24), Ry(-0.74));
    curM = M; curT = [0, 0, 0];

    // 足部管（クリーム色の広がるリングとベル穴）
    gid = 1;
    xcone(-27.5, -24.5, 4.9, 4.4, cream, (x, y, z) => (x < -27.1 && Math.hypot(y, z) < 2.2) ? hole : cream);
    xcone(-24.5, -20.0, 4.4, 3.8, cream);

    // 茶色の木製胴管＋手前上面にくっきり並ぶ7つの指穴
    gid = 2;
    xcone(-20.0, 9.5, 3.8, 4.0, wood, (x, y, z) => {
      if (z > 0.2 && y > 0.5) {
        const dFront = Math.abs(y - z * 0.72);
        if (dFront < 1.35) {
          for (const hx of [-16.0, -11.8, -7.6, -3.4, 0.8, 5.0, 7.8]) {
            if (Math.abs(x - hx) < 1.1) return hole;
          }
        }
      }
      return wood;
    });

    // クリーム色のリングカラー＆吹き口（ウインドウェイ窓付き）
    gid = 3;
    xcone(9.5, 13.0, 4.7, 4.7, cream);
    xcone(13.0, 22.0, 4.2, 4.3, cream, (x, y, z) => (z > 0.4 && y > 0.6 && x > 14.5 && x < 18.8 && Math.abs(y - z * 0.72) < 1.7) ? hole : cream);
    xcone(22.0, 28.0, 4.1, 2.3, cream);

    // 吹き口窓からふわりと浮かぶ白い音光粒
    const seeds = [[0, 0], [16, 1], [32, 2]];
    for (const [ph, idx] of seeds) {
      const u = ((t + ph) % N) / N;
      if (u > 0.85) continue;
      const s = scr(16.5 + Math.sin(u * 6 + idx) * 2.5, 1.5, 7.5 + u * 16);
      const r = u < 0.2 ? 0 : u < 0.55 ? 2 : 1;
      motes.push([s[0], s[1], r]);
    }
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; motes = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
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
    for (const q of motes) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? GLOW : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return inst_wooden_recorder_iso;
},
function(){
const inst_red_accordion_iso = (() => {
  // 赤いアコーディオン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [64, 16, 34], L = [255, 224, 214];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff"));
  const red = ramp("#d6323e", 0.56);
  const bellows = ramp("#e8ecf6", 0.48);
  const bGroove = ramp("#a4acc4", 0.56);
  const ivory = ramp("#fffbf0", 0.25);
  const black = [OUT, OUT, OUT, OUT, OUT];
  const strap = ramp("#4a2d36", 0.56);
  const metal = ramp("#cfd8e6", 0.45);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    // 蛇腹がふっくら伸び縮みして音楽を奏でる
    const breathe = Math.sin((t / N) * Math.PI * 2);
    const halfB = 7.0 + breathe * 2.2;
    curM = Rz(-0.24); curT = [0, 0, 0];

    // 中央の白い蛇腹（立体プリーツが伸び縮み）
    const folds = 7;
    const ribW = (halfB * 2) / folds;
    gid = 1;
    for (let i = 0; i < folds; i++) {
      const rx = -halfB + (i + 0.5) * ribW;
      const isPeak = (i & 1) === 0;
      box(rx, 0, 0, ribW * 0.54, isPeak ? 8.2 : 6.8, isPeak ? 12.2 : 11.2, isPeak ? bellows : bGroove);
    }

    // 左の赤いケース（鍵盤側の前に白い鍵盤＋黒い半音キーが並ぶ）
    gid = 2;
    const lx = -(halfB + 4.8);
    box(lx, 0, 0, 4.8, 9.0, 13.4, red, (x, y, z) => {
      if (Math.abs(z) > 12.4 && Math.abs(x - lx) > 3.8) return metal;
      return red;
    });
    // 白い鍵盤プレートと黒鍵
    gid = 3;
    box(lx - 1.2, 8.8, 0, 3.0, 1.5, 11.2, ivory, (x, _y, z) => {
      const cell = (z + 11.2) / 3.2;
      const f = cell - Math.floor(cell);
      const key = Math.floor(cell);
      if (f < 0.14) return bGroove;
      // 黒鍵パターン（右手側）
      if (x > lx - 1.2 && f > 0.62 && key !== 2 && key !== 6) return black;
      return ivory;
    });

    // 右の赤いケース（ベースボタン列＋革のバンド）
    gid = 4;
    const rx = halfB + 4.5;
    box(rx, 0, 0, 4.5, 8.8, 13.2, red, (x, y, z) => {
      if (y > 8.4 && Math.abs(z) < 9.5) {
        const bx = (x - (rx - 2.0)) / 2.2;
        const bz = (z + 8.5) / 3.4;
        if (Math.abs(bx - Math.round(bx)) < 0.25 && Math.abs(bz - Math.round(bz)) < 0.25 && bx >= -0.4 && bx <= 1.4) return ivory;
      }
      if (Math.abs(z) > 12.2 && Math.abs(x - rx) > 3.5) return metal;
      return red;
    });
    // 右端の革ベルト
    gid = 5;
    box(rx + 4.6, 1.2, 0, 1.0, 2.2, 11.5, strap);

    curM = null; curT = null;
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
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
return inst_red_accordion_iso;
},
function(){
const inst_brass_cymbals_iso = (() => {
  // 合わせシンバル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.58) {
    const b = rgb(h), D = [78, 36, 20], L = [255, 250, 208];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.80)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fffef0")), SPARK = pack(rgb("#ffe664"));
  const brass = ramp("#e8b028", 0.58);
  const brassLt = ramp("#ffd84e", 0.48);
  const strap = ramp("#7a4026", 0.56);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function cymbal(side, gap, tilt) {
    const cx = side * (11.2 + gap);
    const M = mul(Rz(-0.18), Ry(side * (0.14 + tilt)));
    curM = M; curT = [cx - (M[0] * cx), -(M[3] * cx), -(M[6] * cx)];
    gid = side < 0 ? 1 : 2;
    const pat = (_x, y, z) => {
      const rr = Math.hypot(y, z);
      // 旋盤で挽いた同心円状の光沢ライン
      if (rr > 6.5 && Math.sin(rr * 1.45) > 0.55) return brassLt;
      return brass;
    };
    ell(cx, 0, 0, 2.3, 17.6, 17.6, brass, pat);
    // 中央のぷっくり盛り上がったカップ（ベル）
    ell(cx + side * 2.1, 0, 0, 3.0, 5.8, 5.8, brassLt);
    // 背面に付いた茶色の革ストラップ
    ell(cx + side * 5.2, 0, 0, 2.6, 3.4, 3.4, strap);
    curM = null; curT = null;
  }

  function build(t) {
    // ゆっくり開いて、ジャンッと打ち合わさり閃光が走る（24コマで1回ペースではなく48コマ1回でゆったりメリハリ）
    const p = (t % 24) / 24;
    let gap, tilt;
    if (p < 0.35) { gap = 3.2 * (p / 0.35); tilt = 0.08 * (p / 0.35); }
    else if (p < 0.48) { const k = (p - 0.35) / 0.13; gap = 3.2 * (1 - k) - 3.6 * k; tilt = -0.10 * k; }
    else if (p < 0.65) { const k = (p - 0.48) / 0.17; gap = -3.6 * (1 - k) + 1.2 * k; tilt = -0.10 * (1 - k); }
    else { const k = (p - 0.65) / 0.35; gap = 1.2 * (1 - k); tilt = 0; }

    cymbal(-1, gap, tilt);
    cymbal(1, gap, tilt);

    // 打ち合わせた瞬間の閃光スパーク
    const f = t % 24;
    if (f >= 10 && f <= 16) {
      const r = [2, 5, 7, 5, 3, 2, 1][f - 10];
      sparks.push([OX, OY - 10, r, SPARK]);
      sparks.push([OX - 3, OY + 10, Math.max(1, r - 2), WHITE]);
      sparks.push([OX + 4, OY - 2, Math.max(1, r - 3), WHITE]);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.34, ly = 0.56, lz = 0.75, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.4) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return inst_brass_cymbals_iso;
}
]);
