window.pixelBatch("7091-iso",[
function(){
const pottery_wire_clay_cutter_iso = (() => {
  // 粘土を切り離す木柄の切り糸　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 42, K = 0.76;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 18, 42], L = [255, 246, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), WIRE = hx("#d4dce8"), WIRED = hx("#58657a"), SHEEN = hx("#f8fdff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], wireSegs = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const woodRed = ramp("#c83d32", 0.52);
  const woodHi = ramp("#e86f54", 0.42);
  const woodDark = ramp("#8f241f", 0.56);
  const brass = ramp("#dfb045", 0.42);
  const steel = ramp("#b4c0d0", 0.4);

  function drawHandle(cx, cy, cz, tiltM) {
    S.grp(() => {
      S.rot(tiltM, [cx, cy, cz], [0, 0, 0]);
      // 旋盤仕上げの赤い木製丸ハンドル（中央がややくびれて手に馴染む）
      S.cyl(cx, cy, cz - 8.5, cz + 8.5, 4.3, 4.3, woodRed, (x, y, z) => {
        const dz = Math.abs(z - cz);
        if (dz < 1.8) return brass;
        if (dz > 6.8) return woodDark;
        if (Math.abs(dz - 4.0) < 0.7) return woodHi;
        return woodRed;
      });
      S.ell(cx, cy, cz - 8.5, 4.4, 4.4, 3.0, woodRed);
      S.ell(cx, cy, cz + 8.5, 4.4, 4.4, 3.0, woodHi);
      // 金属の結び金具（中心にリング穴）
      S.ell(cx, cy, cz, 5.1, 5.1, 1.5, steel);
      S.end();
    });
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // 両手がすっと引いて糸がぴんと張り詰める（0〜1の張力カーブ）
    const rawPull = 0.5 - 0.5 * Math.cos(ph);
    const pull = Math.pow(rawPull, 0.7);
    const sag = (1 - pull) * 11.5; // たるみ量
    const span = 18.0 + pull * 5.2;

    const Lpos = [-span * 0.88, span * 0.55, 10.0 + pull * 1.8];
    const Rpos = [span * 0.88, -span * 0.55, -8.5 - pull * 1.2];

    // 左右それぞれの赤い木製丸ハンドル（少し斜めに向き合う）
    const tiltL = mul(Rz(-0.2), mul(Ry(-0.55 + pull * 0.12), Rx(0.55)));
    const tiltR = mul(Rz(0.25), mul(Ry(0.55 - pull * 0.12), Rx(-0.45)));
    drawHandle(Lpos[0], Lpos[1], Lpos[2], tiltL);
    drawHandle(Rpos[0], Rpos[1], Rpos[2], tiltR);

    // 細い銀のピアノ線（3Dの2次ベジェ曲線でたるみ→一直線に張る）
    const segs = 28;
    const gleamU = (t / N) * 1.5 - 0.25;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const mx = Lpos[0] + (Rpos[0] - Lpos[0]) * u;
      const my = Lpos[1] + (Rpos[1] - Lpos[1]) * u;
      const mz = Lpos[2] + (Rpos[2] - Lpos[2]) * u - Math.sin(u * Math.PI) * sag;
      const s = scr(mx, my, mz);
      const hitGleam = pull > 0.45 && Math.abs(u - gleamU) < 0.11;
      wireSegs.push([s[0], s[1], s[2], hitGleam]);
    }
    if (pull > 0.65 && gleamU > 0.05 && gleamU < 0.95) {
      const u = gleamU;
      const gx = Lpos[0] + (Rpos[0] - Lpos[0]) * u;
      const gy = Lpos[1] + (Rpos[1] - Lpos[1]) * u;
      const gz = Lpos[2] + (Rpos[2] - Lpos[2]) * u - Math.sin(u * Math.PI) * sag;
      S.star([gx, gy, gz], pull > 0.85 ? 3 : 2, SHEEN);
    }
    // 糸の付け根に小さなきらめき
    if (pull > 0.72) {
      S.star([Lpos[0] + 4.5, Lpos[1] - 2.5, Lpos[2] - 1], 1, hx("#ffe8a0"));
    }
  }

  function render(t) {
    prims = []; wireSegs = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
    // 銀のピアノ線を立体より前・奥判定付きで描画（縁取り＋明るい芯線）
    for (let s = 1; s < wireSegs.length; s++) {
      const a = wireSegs[s - 1], b = wireSegs[s];
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const z = a[2] + (b[2] - a[2]) * k / n;
        const i = y * size + x;
        if (!col[i] || dep[i] <= z + 6.5) {
          put(x, y, a[3] || b[3] ? WHITE : WIRE);
          if (!col[(y + 1) * size + x]) put(x, y + 1, WIRED);
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (buf[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pottery_wire_clay_cutter_iso;
},
function(){
const velvet_tufted_bench_iso = (() => {
  // ボタン留めの深緑ベルベット長椅子　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 44, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 16, 40], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#ffe98e");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) {
      sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), r, c]);
    }
  };

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const velvet = ramp("#1d6b52", 0.56);
  const velvetHi = ramp("#2f9674", 0.42);
  const velvetSheen = ramp("#56c49a", 0.25);
  const velvetFold = ramp("#0f3d2f", 0.58);
  const wood = ramp("#6b3822", 0.54);
  const woodTrim = ramp("#8f4f2f", 0.46);
  const brass = ramp("#e8bd4c", 0.42);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const wavePos = Math.sin(ph) * 18.0; // 光沢が左右へふわりと波打つ

    // 4本の彫刻木脚（上太・中くびれ・下端に真鍮キャップ）
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const lx = sx * 19.5, ly = sy * 8.2;
      S.grp(() => {
        S.cyl(lx, ly, -12.5, -9.2, 1.5, 1.8, brass);
        S.cyl(lx, ly, -9.2, -3.5, 1.6, 2.5, wood);
        S.ell(lx, ly, -2.5, 2.9, 2.9, 2.0, woodTrim);
        S.cyl(lx, ly, -1.5, 3.0, 2.7, 2.3, wood);
      });
    }

    // 彫刻された木製フレーム台枠＋真鍮細帯
    S.grp(() => {
      S.box(0, 0, 3.4, 22.8, 11.4, 2.4, wood, (x, y, z) => {
        if (Math.abs(z - 2.3) < 0.65) return brass;
        return wood;
      });
      S.box(0, 0, 5.2, 23.4, 12.0, 0.7, woodTrim);
    });

    // ふっくらとボタン絞りを施した深緑ベルベット座面
    const sheenPat = (x, y, z, _, nz) => {
      const u = (x - wavePos) * 0.45 + y * 0.35;
      const band = Math.exp(-(u * u) / 28);
      if (nz > 0.3) {
        // ひし形のボタン絞りライン
        const d1 = Math.abs((((x + y * 1.15) + 40) % 9.2) - 4.6);
        const d2 = Math.abs((((x - y * 1.15) + 40) % 9.2) - 4.6);
        if (d1 < 0.48 || d2 < 0.48) return velvetFold;
        return band > 0.58 ? velvetSheen : band > 0.28 ? velvetHi : velvet;
      }
      if (z > 6.5 && z < 7.8) return band > 0.5 ? velvetHi : velvet;
      return velvet;
    };

    S.grp(() => {
      S.box(0, 0, 8.8, 22.4, 11.2, 3.1, velvet, sheenPat);
      // 上面をふっくら丸める立体クッション
      S.ell(0, 0, 11.6, 22.4, 11.0, 2.4, velvet, sheenPat);
    });

    // ボタン留めの金ボタン＆へこみ影
    S.line_(() => {
      const bxList = [-11.5, -2.3, 6.9, 15.6];
      for (let i = 0; i < bxList.length; i++) {
        for (const by of [-4.4, 4.4]) {
          const bx = bxList[i] - (by > 0 ? 2.1 : -2.1);
          if (Math.abs(bx) > 16.5) continue;
          S.ell(bx, by, 13.7, 1.15, 1.15, 0.8, velvetFold);
          S.ell(bx, by, 14.05, 0.65, 0.65, 0.55, brass);
        }
      }
    });

    // 左右にくるんと巻いたボルスター側クッション（高級感）
    for (const sx of [-1, 1]) {
      S.grp(() => {
        S.box(sx * 20.6, 0, 14.2, 3.3, 10.6, 3.0, velvet, (x, y, z) => {
          const d = Math.hypot((x - sx * 20.6) * 0.8, z - 14.2);
          if (d < 1.2 && Math.abs(y) > 9.8) return brass;
          return (x - wavePos) * (x - wavePos) < 60 && z > 15 ? velvetHi : velvet;
        });
        S.ell(sx * 20.6, 0, 16.5, 3.3, 10.5, 2.2, velvetHi);
      }, true);
    }

    // ベルベットの光沢に合わせてきらめく金ボタンの星
    const spIdx = Math.floor(t / 12) % 4;
    if ((t % 12) < 6) {
      const spX = [-9, -1, 7, 13][spIdx];
      S.star([spX, -3.5, 15.2], [1, 2, 2, 1, 1, 0][t % 12], GOLD_SP);
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return velvet_tufted_bench_iso;
},
function(){
const electric_citrus_juicer_iso = (() => {
  // ドーム型の電動柑橘ジューサー　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 54, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], drops = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs, y = uy + hs, ri = q[4] + kk * (zb - za) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
          }
        }
      } else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const body = ramp("#f2f4f8", 0.34);
  const bodyShade = ramp("#cfd8e3", 0.42);
  const silver = ramp("#bcc6d4", 0.45);
  const yellow = ramp("#f5c936", 0.4);
  const yellowDk = ramp("#d19517", 0.48);
  const orangeSkin = ramp("#eb6e1e", 0.46);
  const orangePulp = ramp("#ff9933", 0.32);
  const juice = ramp("#ff8814", 0.38);
  const led = flat("#49e37d");
  const glass = ramp("#c6e5f5", 0.35);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const rotA = ph * 2; // 絞り部がくるりと2回転
    const pressZ = Math.sin(ph * 2) * 0.9; // 半分オレンジが軽く押し付けられる動き

    // 白い丸みのあるドーム土台＋銀の縁帯
    S.grp(() => {
      S.cyl(0, 0, -2.5, 1.5, 17.5, 17.2, silver);
      S.cyl(0, 0, 1.5, 15.0, 17.2, 13.8, body, (x, y, z) => {
        if (z < 3.0) return bodyShade;
        if (x > 9.5 && y > 9.5 && z > 6.5 && z < 9.5) return led;
        return body;
      });
      // 手前に突き出た注ぎ口スパウト（+X,+Y側）
      S.box(12.2, 12.2, 12.0, 5.2, 2.8, 1.8, silver, (x, y, z, _, nz) => nz > 0.5 && Math.abs(x - y) < 2.2 ? juice : silver);
    });

    // 果汁トレーの器（内側に橙色の果汁プールがたまる）
    S.grp(() => {
      S.tube(0, 0, 15.0, 21.8, 13.8, 15.0, 1.9, 19.6 + Math.sin(ph * 4) * 0.25, body, (x, y, z, i, nz) => {
        if (i && nz > 0.5) return juice;
        return body;
      });
    }, true);

    // くるりと回る黄色い円錐の絞り部（12本のリブ模様）
    S.grp(() => {
      S.cyl(0, 0, 19.4, 30.2, 9.2, 2.8, yellow, (x, y, z) => {
        const a = Math.atan2(y, x) - rotA;
        const rib = Math.sin(a * 8);
        return rib > 0.25 ? yellow : yellowDk;
      });
      S.ell(0, 0, 30.2, 3.0, 3.0, 2.0, yellow);
    });

    // 上に載る半分に切ったオレンジ（皮＋白い縁＋放射果肉房）
    S.grp(() => {
      const oz = 35.0 + pressZ;
      S.ell(0, 0, oz, 10.6, 10.6, 8.2, orangeSkin, (x, y, z) => {
        if (z < oz - 2.0) {
          const r = Math.hypot(x, y);
          if (r > 9.4) return orangeSkin;
          if (r > 8.1) return body;
          return (Math.abs(Math.sin(Math.atan2(y, x) * 4)) < 0.14) ? body : orangePulp;
        }
        // 皮のつぶつぶ凹凸
        return (((Math.floor(x * 2.1) + Math.floor(y * 2.1) + Math.floor(z * 2.1)) & 3) === 0) ? orangePulp : orangeSkin;
      });
      // 上頂の小さなヘタ点
      S.ell(0, 0, oz + 7.8, 1.6, 1.6, 0.9, orangeSkin);
    });

    // 注ぎ口の下に置いた小さなガラスミニカップ（橙色果汁が入る）
    S.grp(() => {
      S.tube(14.6, 14.6, -2.5, 6.2, 4.4, 5.2, 0.9, 2.6 + Math.sin(ph * 2) * 0.2, glass, (x, y, z, i, nz) => {
        if (i && nz > 0.5) return juice;
        if (z < 2.8) return juice;
        return glass;
      });
    });

    // 注ぎ口からミニカップへぽたぽた滴る橙色のしずく粒
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % N) / N;
      const dropZ = 11.4 - u * 9.0;
      const scx = 14.6, scy = 14.6;
      if (u < 0.85) {
        S.ell(scx, scy, dropZ, 1.25, 1.25, 1.85, juice);
      } else {
        const s = [Math.round(OX + K * (scx - scy)), Math.round(OY + K * ((scx + scy) * 0.5 - 3.0))];
        drops.push([s[0] - 2, s[1]], [s[0] + 2, s[1]]);
      }
    }
  }

  function render(t) {
    prims = []; drops = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const d of drops) {
      if (d[0] >= 3 && d[1] >= 3 && d[0] < size - 3 && d[1] < size - 3) buf[d[1] * size + d[0]] = WHITE;
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
return electric_citrus_juicer_iso;
},
function(){
const dna_ribosome_ribbon_iso = (() => {
  // 鎖を読み解くリボソーム模型　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 45, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK_C = hx("#a5f3fc");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) {
      sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), r, c]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const capDark = ramp("#1f59b5", 0.5);
  const capMid = ramp("#3b8ee8", 0.44);
  const capLight = ramp("#6bc6ff", 0.36);
  const groove = ramp("#143266", 0.55);
  const linkMat = ramp("#d9e4f2", 0.35);
  const beads = [
    ramp("#f05a5a", 0.45),
    ramp("#f5c13b", 0.42),
    ramp("#3cc47c", 0.45),
    ramp("#a068e8", 0.45),
    ramp("#f2823a", 0.44)
  ];
  const chainBeads = [
    ramp("#ff7597", 0.42),
    ramp("#ffbe4f", 0.4),
    ramp("#6de0a8", 0.42),
    ramp("#b98cff", 0.42),
    ramp("#7ee2ff", 0.38)
  ];

  function strandPos(u) {
    // 左奥から右手前へ斜めにS字カーブする一本のRNA鎖
    const s = u * 2 - 1;
    const x = s * 21.0;
    const y = -s * 11.5 + Math.sin(s * Math.PI) * 5.0;
    const z = Math.sin(s * Math.PI * 0.9) * 5.5 - 2.0;
    return [x, y, z];
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const uRibo = 0.5 + Math.sin(ph) * 0.22; // カプセルが鎖に沿って滑らかに往復
    const rp = strandPos(uRibo);

    // 色とりどりの丸珠が連なる一本の鎖（背景骨格＋丸珠13個）
    S.grp(() => {
      for (let i = 0; i <= 26; i++) {
        const p = strandPos(i / 26);
        S.ell(p[0], p[1], p[2], 1.25, 1.25, 1.25, linkMat);
      }
    });
    for (let i = 0; i < 13; i++) {
      const p = strandPos(i / 12);
      const bMat = beads[i % beads.length];
      S.ell(p[0], p[1], p[2], 2.9, 2.9, 2.9, bMat);
    }

    // 鎖を挟み込む青い二連カプセル（リボソーム大・小サブユニット）
    S.grp(() => {
      // 下側：少し大きめの濃青サブユニット
      S.ell(rp[0], rp[1], rp[2] - 4.2, 8.8, 7.2, 6.2, capMid, (x, y, z) => {
        if (z > rp[2] - 1.2) return groove;
        return z < rp[2] - 7.5 ? capDark : capMid;
      });
      // 上側：丸く光る水色のサブユニット
      S.ell(rp[0] + 0.5, rp[1] - 0.5, rp[2] + 5.2, 7.6, 6.2, 5.8, capLight, (x, y, z) => {
        if (z < rp[2] + 1.8) return groove;
        return capLight;
      });
      // 側面の読み取りスリット発光部
      S.ell(rp[0] + 5.2, rp[1] + 3.8, rp[2] + 0.5, 1.8, 1.8, 2.2, chainBeads[Math.floor(t / 10) % 5]);
    }, true);

    // 上部の出口から新しく伸びていく合成鎖（カプセルの動きに合わせて伸び縮み）
    const growth = 4.2 + (0.5 - 0.5 * Math.cos(ph)) * 3.0;
    const count = Math.round(growth);
    for (let i = 0; i < count; i++) {
      const q = i / 6;
      const gx = rp[0] + 1.5 + Math.sin(q * 3.2 + ph) * 3.6 + q * 4.5;
      const gy = rp[1] - 1.5 - Math.cos(q * 2.5 + ph * 0.5) * 2.8;
      const gz = rp[2] + 11.4 + i * 2.5;
      const rad = i === count - 1 ? 2.5 : 2.3;
      S.ell(gx, gy, gz, rad, rad, rad, chainBeads[i % chainBeads.length]);
      if (i === count - 1 && (t % 12) < 6) {
        S.star([gx, gy, gz + 3.2], [1, 2, 2, 2, 1, 0][t % 12], SPARK_C);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return dna_ribosome_ribbon_iso;
},
function(){
const hongkong_egg_waffle_iso = (() => {
  // 丸い玉が連なる香港エッグワッフル　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 54, K = 1.16;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [62, 24, 24], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#fff9ed"), MISTL = hx("#b0a4ba");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], mist = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.5);
        mist.push([x, s[1] - k]);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const gold = ramp("#ebb140", 0.48);
  const crisp = ramp("#bf7022", 0.52);
  const softTop = ramp("#f7cf6a", 0.36);
  const paper = ramp("#fff7ea", 0.3);
  const stripe = ramp("#d94c4c", 0.42);

  // 六角格子状に並ぶ香港エッグワッフルの丸玉座標（19個）
  const puffs = [];
  for (let r = -2; r <= 2; r++) {
    const cnt = 5 - Math.abs(r);
    for (let c = 0; c < cnt; c++) {
      const u = (c - (cnt - 1) / 2) * 7.4;
      const v = r * 6.4;
      puffs.push([u, v]);
    }
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph * 2)) * 2.2;
    const tilt = Math.sin(ph) * 0.05;
    const M = mul(Rz(-0.7), mul(Rx(0.85 + tilt), Ry(0.08)));

    S.grp(() => {
      S.rot(M, [0, 0, 8], [0, 0, bounce]);
      // 生地の薄い六角つなぎ土台
      S.cyl(0, 0, 6.2, 8.6, 17.5, 17.5, crisp);
      // こんがり丸いエッグ玉を蜂の巣状に配置
      S.grp(() => {
        for (let i = 0; i < puffs.length; i++) {
          const [u, v] = puffs[i];
          const curve = (u * u) * 0.008;
          const pz = 8.4 + curve;
          S.ell(u, v, pz, 4.15, 4.15, 4.35, gold, (x, y, z) => {
            const d = Math.hypot(x - u, y - v);
            if (z < pz + 0.5 && d > 3.1) return crisp;
            if (z > pz + 2.1 && d < 2.2) return softTop;
            return gold;
          });
        }
      });
      // 下側に添える紅白ストライプの紙ホルダーカップ
      S.cyl(0, 0, -5.0, 6.5, 10.5, 13.8, paper, (x, y, z) => {
        return (((Math.round(Math.atan2(y, x) * 4 + 20)) & 1) === 0) ? stripe : paper;
      });
      S.end();
    });

    // 香ばしい白い湯気がふわりと昇る
    S.steam([-7, 5, 22 + bounce], 11, t, 0);
    S.steam([3, -6, 24 + bounce], 12, t, 1);
    S.steam([9, 3, 21 + bounce], 9, t, 2);
  }

  function render(t) {
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      if (m[0] < 4 || m[1] < 4 || m[0] >= size - 4 || m[1] >= size - 4) continue;
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) {
      if (m[0] >= 4 && m[1] >= 4 && m[0] < size - 4 && m[1] < size - 4) put(m[0], m[1], MIST);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hongkong_egg_waffle_iso;
},
function(){
const golden_bell_ripple_fx_iso = (() => {
  // 澄んだ鐘音が広がる黄金の共鳴輪　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41, K = 0.78;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [62, 32, 22], L = [255, 253, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#ffe77a"), CREAM_SP = hx("#fff4c4");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const gold = ramp("#f5c238", 0.44);
  const cream = ramp("#fff1b8", 0.28);
  const amber = ramp("#df9424", 0.48);

  function addOctRing(radius, thick, zOff, tilt, rotZ, mat) {
    // 8個の立体セグメントを八角形に組んだ共鳴波紋リング
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const segLen = radius * Math.tan(Math.PI / 8) * 1.08;
      S.grp(() => {
        S.rot(mul(Rx(tilt), Rz(rotZ + a)), [0, 0, 0], [0, 0, zOff]);
        S.box(radius, 0, 0, thick, segLen, thick * 1.05, mat);
        S.end();
      });
    }
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 1 + Math.sin(ph * 2) * 0.14;

    // 中心の小さな星光コア（黄金とクリームの3D八芒星）
    S.grp(() => {
      S.rot(mul(Rz(ph), Rx(0.35)), [0, 0, 0]);
      S.ell(0, 0, 0, 5.0 * pulse, 5.0 * pulse, 5.0 * pulse, cream);
      S.box(0, 0, 0, 8.8 * pulse, 1.4, 1.4, gold);
      S.box(0, 0, 0, 1.4, 8.8 * pulse, 1.4, gold);
      S.box(0, 0, 0, 1.4, 1.4, 8.8 * pulse, cream);
      S.end();
    });

    // 波打つように外へ広がる2重〜3重の八角波紋リング
    const r0 = 12.0 + ((t % 24) / 24) * 14.5;
    const r1 = 12.0 + (((t + 12) % 24) / 24) * 14.5;
    const rings = [[r0, (t % 24) / 24], [r1, ((t + 12) % 24) / 24]].sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < rings.length; i++) {
      const [rad, u] = rings[i];
      const th = u < 0.7 ? 1.55 - u * 0.35 : Math.max(0.8, 1.3 - (u - 0.7) * 1.5);
      const zW = Math.sin(ph * 2 + i * Math.PI) * 2.2;
      addOctRing(rad, th, zW, 0.25 + Math.sin(ph + i) * 0.12, ph * 0.5 + i * 0.2, i === 0 ? gold : cream);
    }

    // 常に外枠を保つ静かな八角補助輪（輪郭の黄金感と占有率を安定）
    addOctRing(21.5 + Math.sin(ph * 2) * 1.2, 1.15, -2.5, -0.2, -ph * 0.5, amber);

    // 細かな音粒（丸玉と十字星が周囲にきらめく）
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % N) / N;
      const a = (i / 6) * Math.PI * 2 + ph * 0.5;
      const rad = 11.0 + u * 16.5;
      const gx = Math.cos(a) * rad;
      const gy = Math.sin(a) * rad;
      const gz = Math.sin(u * Math.PI) * 14.0 - 4.0 + (i % 2 === 0 ? 4 : -4);
      const sr = 1.6 - u * 0.55;
      S.ell(gx, gy, gz, sr, sr, sr, i % 2 === 0 ? cream : gold);
      if (i % 2 === 0 && (t + i * 5) % 16 < 7) {
        S.star([gx, gy, gz], [1, 2, 2, 1, 1, 1, 0][(t + i * 5) % 16], i % 4 === 0 ? GOLD_SP : CREAM_SP);
      }
    }
    S.star([0, 0, 12], (t % 12) < 6 ? 2 : 1, GOLD_SP);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          const r = p.mat;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return golden_bell_ripple_fx_iso;
},
function(){
const cotton_ball_jar_med_iso = (() => {
  // 脱脂綿のガラスキャニスター　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 0.97;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [38, 30, 62], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.68)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CROSS_R = flat("#e04a5a"), LABEL = ramp("#f5f9fc", 0.25);

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs, y = uy + hs, ri = q[4] + kk * (zb - za) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
          }
        }
      } else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glass = ramp("#bfe2f5", 0.36);
  const glassHi = ramp("#eefaff", 0.14);
  const glassBase = ramp("#8ebad6", 0.42);
  const cotton = ramp("#f9f9fc", 0.24);
  const silver = ramp("#c2ccd9", 0.44);
  const silverHi = ramp("#e8eff7", 0.25);

  const cottonBalls = [
    [-6, -4, 19, 5.2], [5, -6, 18.5, 5.0], [-1, 5, 19.5, 5.3], [7, 4, 18, 4.9],
    [-7, 6, 18, 4.8], [0, -2, 23.5, 5.5], [-5, 1, 22.8, 4.9], [5, 0, 23.2, 4.9],
    [1, 6, 22.5, 4.6], [0, -6, 22.5, 4.6], [0, 0, 26.8, 5.1]
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.9) * 7.2; // 銀の蓋が少し持ち上がる
    const sheenX = -16 + ((t * 1.4) % N) / N * 34;

    // 透明な円筒ガラス容器（中の綿球を透かして見せる窓状の構成＋医療十字ラベル）
    S.grp(() => {
      // 厚いガラス底
      S.cyl(0, 0, -2.5, 2.2, 16.5, 16.8, glassBase);
      // ガラス容器の側面（市松風の清潔ハイライトと中の真っ白な綿球層）
      S.cyl(0, 0, 2.2, 28.0, 16.8, 16.8, glass, (x, y, z, i, nz) => {
        if (nz > 0.5) return glassHi;
        const a = Math.atan2(y, x);
        // 手前正面に医療の赤十字ラベル
        if (a > 0.42 && a < 1.15 && z > 8.2 && z < 16.5) {
          const da = Math.abs(a - 0.785), dz = Math.abs(z - 12.3);
          if ((da < 0.08 && dz < 2.6) || (dz < 0.9 && da < 0.22)) return CROSS_R;
          return LABEL;
        }
        // 左寄りと移動する清潔なガラス光沢
        if (Math.abs(x - sheenX) < 1.9 && y > 0) return glassHi;
        if (a > 1.75 && a < 2.1) return glassHi;
        // 中に詰まった綿球が丸く透けて見えるパターン
        if (z < 24.5 && z > 3.2) {
          for (let k = 0; k < 7; k++) {
            const ba = 0.25 + k * 0.48 - 0.6;
            const bz = 6.5 + (k % 3) * 6.8 + (k % 2) * 1.5;
            if (Math.hypot((a - ba) * 14, z - bz) < 4.5) {
              return ((Math.floor(x) + Math.floor(z)) & 1) === 0 ? cotton : glass;
            }
          }
        }
        return glass;
      });
      // 上縁のリムリング（開口の縁）
      S.tube(0, 0, 26.8, 29.8, 16.8, 17.5, 1.5, 25.0, glassHi);
    });

    // 容器の上部から顔をのぞかせる真っ白な綿球の山
    S.grp(() => {
      for (const [cx, cy, cz, r] of cottonBalls) {
        S.ell(cx, cy, cz, r, r, r * 0.94, cotton);
      }
    }, true);

    // 持ち上がる銀のキャニスター蓋＋丸いツマミ
    S.grp(() => {
      const lz = 30.2 + lift;
      S.cyl(0, 0, lz - 1.5, lz + 2.2, 17.8, 17.6, silver, (x, y, z, i, nz) => nz > 0.5 ? silverHi : silver);
      S.cyl(0, 0, lz + 2.2, lz + 3.8, 15.5, 12.2, silverHi);
      S.cyl(0, 0, lz + 3.8, lz + 6.8, 2.2, 2.2, silver);
      S.ell(0, 0, lz + 8.6, 3.8, 3.8, 3.0, silverHi);
    }, true);

    // 清潔な光沢のきらめき
    if ((t % 16) < 7) {
      S.star([-10, 12, 22], [1, 2, 2, 1, 1, 1, 0][t % 16], hx("#e0f7ff"));
    }
    if (lift > 4.0) {
      S.star([8, -8, 38 + lift * 0.5], 2, WHITE);
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return cotton_ball_jar_med_iso;
},
function(){
const sparkling_blood_orange_iso = (() => {
  // 深紅のブラッドオレンジ炭酸杯　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 58, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [48, 16, 44], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), BUB = hx("#fff4ea"), BUBR = hx("#ffb09c");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], bubbles = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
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
    bub(p, r) { const s = scr(p[0], p[1], p[2]); bubbles.push([s[0], s[1], r]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
          }
        }
      } else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glass = ramp("#c6e5f5", 0.35);
  const glassHi = ramp("#f4fcff", 0.14);
  const deepRed = ramp("#9c1426", 0.52);
  const crimson = ramp("#d92a2a", 0.44);
  const bloodOrg = ramp("#f25a24", 0.36);
  const rind = ramp("#ef7d22", 0.44);
  const pith = ramp("#fff3dc", 0.2);
  const ice = ramp("#e8f8ff", 0.24);
  const fizz = ramp("#ffebd2", 0.2);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 0.08;
    const bob = Math.sin(ph * 2) * 0.7;

    // 透明な脚なしグラス＋情熱的な赤橙色のブラッドオレンジ炭酸果汁
    S.grp(() => {
      // 厚いクリアガラス底
      S.cyl(0, 0, -2.5, 1.8, 12.2, 12.6, glass);
      // 果汁を満たした本体＋ガラス側面ハイライト
      S.tube(0, 0, 1.8, 30.8, 12.6, 15.8, 1.5, 25.5, glass, (x, y, z, i, nz) => {
        if (i && nz > 0.5) {
          const r = Math.hypot(x, y);
          if (r > 12.5) return fizz;
          return (Math.sin(x * 0.8 + ph * 2) + Math.cos(y * 0.8 - ph * 2) > 1.35) ? fizz : bloodOrg;
        }
        if (z > 25.8) return Math.atan2(y, x) > 1.4 && Math.atan2(y, x) < 2.2 ? glassHi : glass;
        const a = Math.atan2(y, x);
        if (a > 1.65 && a < 1.98) return glassHi;
        if (a > -0.25 && a < -0.02) return glassHi;
        // 果汁の中で上昇する小さな炭酸泡点
        const b1 = ((z - t * 0.9 + 60) % 9.5);
        if (b1 < 1.3 && Math.abs(Math.sin(a * 9 + Math.floor((z - t * 0.9 + 60) / 9.5) * 2.1)) > 0.82) return fizz;
        if (z < 10.0) return deepRed;
        if (z < 19.0) return crimson;
        return bloodOrg;
      });
    });

    // グラス上面に浮かぶ氷キューブ2個
    S.grp(() => {
      S.rot(mul(Rz(0.5), Rx(sway * 0.4)), [-4.5, -2.0, 26.5], [0, 0, bob * 0.5]);
      S.box(-4.5, -2.0, 26.5, 3.6, 3.6, 3.0, ice);
      S.end();
      S.rot(mul(Rz(-0.4), Ry(sway * 0.4)), [4.2, 3.5, 25.8], [0, 0, -bob * 0.4]);
      S.box(4.2, 3.5, 25.8, 3.2, 3.2, 2.8, ice);
      S.end();
    });

    // 赤い輪切りのブラッドオレンジ果実（縁に斜めに差し込んでわずかに揺れる）
    S.grp(() => {
      S.rot(mul(Rz(-0.65), mul(Rx(0.88 + sway), Ry(0.28))), [6.5, -7.5, 29.0], [0, 0, bob]);
      S.cyl(6.5, -7.5, 27.6, 30.2, 10.8, 10.8, rind, (x, y, z, _, nz) => {
        if (Math.abs(nz) < 0.5) return rind;
        const dx = x - 6.5, dy = y + 7.5, r = Math.hypot(dx, dy);
        if (r > 9.4) return rind;
        if (r > 8.1) return pith;
        const seg = Math.abs(Math.sin(Math.atan2(dy, dx) * 4));
        if (seg < 0.14 || r < 1.5) return pith;
        return r < 5.2 ? deepRed : crimson;
      });
      S.end();
    }, true);

    // グラスから勢いよくぱちぱち昇る炭酸の泡粒
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % N) / N;
      const a = i * 1.15 + ph * 0.5;
      const rad = 3.5 + (i % 3) * 3.2;
      const bx = Math.cos(a) * rad + Math.sin(u * 8 + i) * 1.2;
      const by = Math.sin(a) * rad;
      const bz = 26.8 + u * 16.0;
      S.bub([bx, by, bz], u < 0.5 ? 1 : 0);
    }
  }

  function render(t) {
    prims = []; bubbles = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const b of bubbles) {
      if (b[0] < 3 || b[1] < 3 || b[0] >= size - 3 || b[1] >= size - 3) continue;
      if (b[2] > 0) {
        put(b[0] - 1, b[1], BUBR); put(b[0] + 1, b[1], BUBR);
        put(b[0], b[1] - 1, BUBR); put(b[0], b[1] + 1, BUBR);
        put(b[0], b[1], BUB);
      } else {
        put(b[0], b[1], WHITE);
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
return sparkling_blood_orange_iso;
},
function(){
const solar_weather_station_iso = (() => {
  // 風向羽根と太陽電池の気象計　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 57, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [36, 20, 50], L = [255, 250, 234];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GREEN_SP = hx("#6dff9a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const metal = ramp("#b8c4d4", 0.45);
  const darkBase = ramp("#5f6b7d", 0.5);
  const white = ramp("#eef4fa", 0.34);
  const louver = ramp("#b8cce0", 0.42);
  const solarBlue = ramp("#1d4e9e", 0.48);
  const solarGrid = ramp("#72b9ff", 0.25);
  const orange = ramp("#f0662e", 0.42);
  const ledOn = flat("#49f281"), ledOff = ramp("#235e3e", 0.45);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const vaneA = Math.sin(ph) * 1.15; // 風向羽根がくるりと向きを変える
    const cupA = ph * 3; // 風速カップが回転
    const blink = (t % 12) < 5;

    // 灰色の基礎台座ブロック＋メイン支柱
    S.grp(() => {
      S.box(0, 0, -2.5, 9.2, 9.2, 2.2, darkBase, (x, y, z, _, nz) => {
        if (nz > 0.5 && Math.abs(x) > 5.8 && Math.abs(y) > 5.8) return metal;
        return darkBase;
      });
      S.cyl(0, 0, -0.5, 34.0, 2.0, 1.5, metal);
    });

    // 白い制御ボックス（緑の送信灯LEDが点滅）
    S.grp(() => {
      S.box(-5.5, 5.2, 10.5, 4.4, 3.6, 5.0, white, (x, y, z) => {
        if (x > -2.5 && y > 7.8 && z > 12.0 && z < 14.2) return blink ? ledOn : ledOff;
        return white;
      });
      // 横マウントバー
      S.box(-2.5, 2.5, 11.2, 3.8, 1.2, 1.1, darkBase);
    });
    if (blink) S.star([-2.0, 9.5, 13.5], 2, GREEN_SP);

    // 太陽電池パネル（斜め傾き＋格子セル）
    S.grp(() => {
      S.rot(Ry(0.55), [9.8, -1.5, 19.5]);
      S.box(9.8, -1.5, 19.5, 8.2, 6.2, 1.0, metal, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          if (Math.abs(x - 9.8) > 7.0 || Math.abs(y + 1.5) > 5.0) return metal;
          if (Math.abs(((x - 9.8 + 20) % 4.0) - 2.0) < 0.3 || Math.abs(((y + 1.5 + 20) % 3.4) - 1.7) < 0.3) return solarGrid;
          return solarBlue;
        }
        return darkBase;
      });
      S.end();
      S.box(4.2, -0.8, 19.2, 4.6, 1.2, 1.1, darkBase);
    }, true);

    // 白い百葉箱風円筒センサー（ルーバー横縞）
    S.grp(() => {
      S.box(-5.5, -5.5, 23.0, 5.2, 1.2, 1.1, darkBase);
      S.cyl(-10.5, -10.5, 17.5, 27.5, 4.6, 4.6, white, (x, y, z) => {
        return (((Math.floor(z * 1.15)) & 1) === 0) ? white : louver;
      });
      S.cyl(-10.5, -10.5, 27.5, 29.2, 5.2, 3.6, white);
    }, true);

    // 横クロスバー（風速計）＋頂上風向羽根
    S.grp(() => {
      S.rot(Rz(cupA), [0, 0, 35.0]);
      S.box(0, 0, 35.0, 10.5, 0.9, 0.9, metal);
      S.box(0, 0, 35.0, 0.9, 10.5, 0.9, metal);
      S.ell(10.5, 0, 35.0, 2.2, 2.2, 2.2, orange);
      S.ell(-10.5, 0, 35.0, 2.2, 2.2, 2.2, orange);
      S.ell(0, 10.5, 35.0, 2.2, 2.2, 2.2, orange);
      S.end();
    });

    S.grp(() => {
      S.cyl(0, 0, 34.0, 41.5, 1.3, 1.0, metal);
      S.rot(Rz(vaneA), [0, 0, 41.5]);
      S.box(0, 0, 41.5, 11.0, 0.85, 0.85, metal);
      // 矢印先端
      S.ell(11.2, 0, 41.5, 3.2, 1.2, 2.2, orange);
      // 尾翼フィン
      S.box(-10.2, 0, 41.8, 3.6, 0.9, 3.6, orange);
      S.end();
    }, true);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return solar_weather_station_iso;
},
function(){
const desert_canyon_star_arch_iso = (() => {
  // 天然の石アーチから望む銀河　12fps・48コマ（3Dジオラマ・2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 0.77;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [24, 14, 42], L = [176, 186, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.2), mix(b, L, 0.45)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), STAR_C = hx("#b8e0ff"), METEOR_C = hx("#fff4c2");

  let prims = [], sparks = [], meteorSegs = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; },
    star(p, r, c) { const s = S.scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c, s[2]]); }
  };

  const LX = -0.3, LY = 0.45, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const rockDark = ramp("#4a242c", 0.54);
  const rockMid = ramp("#6e3638", 0.48);
  const rockRim = ramp("#96504b", 0.42);
  const sand = ramp("#7d4034", 0.5);
  const skyDeep = flat("#121536");
  const skyIndigo = flat("#1f265e");
  const skyBlue = flat("#2c418a");
  const mwViolet = flat("#664ea8");
  const mwPink = flat("#b86fc2");
  const mwCyan = flat("#6ec9f0");
  const starDot = flat("#f8fcff");

  // 星空ブロック壁に埋め込んだ星座標
  const skyStars = [
    [-12, -16, 26], [-6, -16, 30], [2, -16, 28], [10, -16, 32],
    [-10, -16, 17], [-2, -16, 21], [7, -16, 20], [14, -16, 24],
    [-15, -16, 12], [-5, -16, 11], [4, -16, 13], [12, -16, 15]
  ];

  function build(t) {
    // ジオラマ底の砂漠岩盤台座ブロック
    S.grp(() => {
      S.box(0, 0, -2.2, 20.5, 20.5, 2.2, rockDark, (x, y, z, _, nz) => {
        if (nz > 0.5) return (((Math.floor(x * 0.6) + Math.floor(y * 0.6)) & 3) === 0) ? rockRim : sand;
        return z > -1.4 ? rockMid : rockDark;
      });
    });

    // 奥にそびえる分厚い星空＆銀河のジオラマ壁2面（L字コーナー構造で立体感抜群）
    const galaxyPat = (x, y, z, isXWall) => {
      const u = isXWall ? x : y;
      // 斜めに流れる天の川バンド
      const band = Math.abs((z - 18) - u * 0.55);
      // 瞬く微細な星粒
      const h = ((Math.floor(u * 2.3) * 13 + Math.floor(z * 2.7) * 7 + 300) % 29);
      if (h === 0) return starDot;
      if (h === 1 && ((t + Math.floor(u)) % 16) < 8) return mwCyan;
      if (band < 2.3) return (Math.sin(u * 0.7 + z * 0.5) > 0.35) ? mwPink : mwCyan;
      if (band < 5.6) return mwViolet;
      if (band < 9.5) return skyBlue;
      return z > 24 ? skyDeep : skyIndigo;
    };

    S.grp(() => {
      // 奥左の壁（-Y面）
      S.box(0, -18.5, 16.5, 20.5, 2.0, 16.5, skyIndigo, (x, y, z, _, nz) => {
        if (nz > 0.5 || y < -17.0) return rockDark;
        return galaxyPat(x, y, z, true);
      });
      // 奥右の壁（-X面）
      S.box(-18.5, 0, 16.5, 2.0, 20.5, 16.5, skyIndigo, (x, y, z, _, nz) => {
        if (nz > 0.5 || x < -17.0) return rockDark;
        return galaxyPat(x, y, z, false);
      });
    });

    // 手前に堂々と架かる巨大な天然の砂岩アーチ（立体ブロックのアーチ連結）
    S.grp(() => {
      const archBlocks = [
        [-11.5, 11.5, 4.0, 4.2, 3.6, 4.0],
        [-10.2, 10.2, 11.2, 3.8, 3.4, 3.6],
        [-8.0, 8.0, 18.0, 3.8, 3.2, 3.3],
        [-4.2, 4.2, 23.0, 4.4, 3.2, 2.9],
        [1.4, -1.4, 24.4, 4.5, 3.2, 2.7],
        [6.8, -6.8, 21.5, 4.2, 3.2, 3.1],
        [10.2, -10.2, 15.8, 3.8, 3.3, 3.6],
        [11.8, -11.8, 9.0, 4.0, 3.5, 4.0],
        [12.5, -12.5, 3.2, 4.4, 3.8, 3.5]
      ];
      for (let i = 0; i < archBlocks.length; i++) {
        const [bx, by, bz, a, b, c] = archBlocks[i];
        S.box(bx, by, bz, a, b, c, rockDark, (x, y, z, _, nz) => {
          if (nz > 0.5) return rockRim;
          if (Math.abs((z + 10) % 4.0) < 0.75) return rockMid;
          return rockDark;
        });
      }
      // 麓の小さな砂岩岩塊
      S.ell(-11, 12, 1.5, 5.5, 4.2, 2.2, rockMid);
      S.ell(12, -12, 1.5, 5.0, 4.5, 2.2, rockMid);
    }, true);

    // 瞬く星々（壁面手前に光る星）
    for (let i = 0; i < skyStars.length; i++) {
      const tw = (t + i * 7) % 24;
      if (tw < 6) {
        const p = skyStars[i];
        S.star([p[0], -15.6, p[2]], [0, 1, 2, 1, 1, 0][tw], i % 2 === 0 ? STAR_C : WHITE);
      }
    }

    // 星空壁を横切る一筋の流れ星
    const mU = (t % 36) / 36;
    if (mU < 0.55) {
      const k = mU / 0.55;
      const sx = -13 + k * 25;
      const sz = 29 - k * 14;
      const p0 = S.scr(sx, -15.5, sz);
      const p1 = S.scr(sx - 5.2, -15.5, sz + 2.8);
      meteorSegs.push([p0[0], p0[1], p1[0], p1[1], p0[2]]);
    }
  }

  function render(t) {
    prims = []; sparks = []; meteorSegs = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 流れ星をアーチの奥判定付きで描く
    for (const m of meteorSegs) {
      const n = Math.max(Math.abs(m[2] - m[0]), Math.abs(m[3] - m[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(m[0] + (m[2] - m[0]) * k / n);
        const y = Math.round(m[1] + (m[3] - m[1]) * k / n);
        if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= m[4] + 2.5) put(x, y, k < 2 ? WHITE : METEOR_C);
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0 || q[0] < 4 || q[1] < 4 || q[0] >= size - 4 || q[1] >= size - 4) continue;
      const i = q[1] * size + q[0];
      if (col[i] && dep[i] > q[4] + 2.5) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return desert_canyon_star_arch_iso;
}
]);
