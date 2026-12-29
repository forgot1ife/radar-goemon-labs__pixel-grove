window.pixelBatch("7071-iso",[
function(){
const arctic_fishing_cabins_iso = (() => {
  // 雪山の麓に並ぶ赤い漁師小屋　12fps・48コマ（アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 20, 56], L = [245, 248, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c1728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    if (k === 0) {
      const P = o.pl, inv = new Float64Array(P.length);
      for (let i = 0; i < P.length; i += 4) {
        const l = Math.hypot(P[i], P[i + 1], P[i + 2]);
        inv[i] = P[i] / l; inv[i + 1] = P[i + 1] / l; inv[i + 2] = P[i + 2] / l; inv[i + 3] = P[i + 3] / l;
      }
      o.pl = inv;
    }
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(2, { x0: cx - a, x1: cx + a, y0: cy - b, y1: cy + b, z0: cz - c, z1: cz + c, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    spark(p, c) {
      const x = Math.round(OX + K * (p[0] - p[1])), y = Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
      sparks.push([x, y, c || WHITE]);
    }
  };

  const LX = -0.35, LY = 0.45, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 2) {
      const tx0 = p.x0 - X0, tx1 = p.x1 - X0;
      const ty0 = p.y0 - Y0, ty1 = p.y1 - Y0;
      const tz0 = p.z0, tz1 = p.z1;
      const lo = tx0 > ty0 ? (tx0 > tz0 ? tx0 : tz0) : (ty0 > tz0 ? ty0 : tz0);
      let hi = tx1, ax = 0;
      if (ty1 < hi) { hi = ty1; ax = 1; }
      if (tz1 < hi) { hi = tz1; ax = 2; }
      if (hi < lo) return false;
      s = hi;
      hnx = ax === 0 ? 1 : 0; hny = ax === 1 ? 1 : 0; hnz = ax === 2 ? 1 : 0;
    } else {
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      if (q[0] >= 2 && q[1] >= 2 && q[0] < size - 2 && q[1] < size - 2) buf[q[1] * size + q[0]] = q[2];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const deepRock = ramp("#2e3748", 0.55), seaCol = ramp("#1b4c7a", 0.52), seaLit = ramp("#2a6ca3", 0.35);
  const snow = ramp("#edf4ff", 0.22), rock = ramp("#566176", 0.52), redWall = ramp("#c83834", 0.5);
  const trimW = ramp("#f4efe6", 0.26), roof = ramp("#333a4e", 0.54), wood = ramp("#7a5539", 0.5);
  const winGlow = flat("#ffe27a"), refGold = flat("#ffbd4f"), refRed = flat("#a83b4a"), waveHi = flat("#73b4df");

  function cabin(S, cx, cy, sx, sy, h, zBase, axisY) {
    // 木製の高床杭（海面へ降りる脚）
    S.grp(() => {
      for (const ox of [-sx + 0.8, sx - 0.8]) {
        for (const oy of [-sy + 0.8, sy - 0.8]) {
          S.box(cx + ox, cy + oy, (3.0 + zBase + 0.2) * 0.5, 0.75, 0.75, (zBase - 2.8) * 0.5, wood);
        }
      }
    });
    // 赤い壁の小屋本体＋白い角柱・窓枠
    S.line_(() => {
      S.box(cx, cy, zBase + h / 2, sx, sy, h / 2, redWall, (x, y, z) => {
        const lx = x - cx, ly = y - cy, lz = z - zBase;
        if (Math.abs(Math.abs(lx) - sx) < 0.7 && Math.abs(Math.abs(ly) - sy) < 0.7) return trimW;
        if (lz < 0.6 || lz > h - 0.7) return trimW;
        // 暖かい窓の灯り
        if (axisY) {
          if (ly > sy - 0.3 && Math.abs(lx) < 1.9 && lz > 2.2 && lz < 5.0) return winGlow;
          if (lx > sx - 0.3 && Math.abs(ly) < 1.7 && lz > 2.2 && lz < 4.9) return winGlow;
        } else {
          if (lx > sx - 0.3 && Math.abs(ly) < 1.8 && lz > 2.2 && lz < 5.0) return winGlow;
          if (ly > sy - 0.3 && Math.abs(lx) < 1.7 && lz > 2.2 && lz < 4.9) return winGlow;
        }
        return (Math.floor(lz * 1.4) & 1) === 0 && lz > 1 && lz < h - 1 ? redWall : redWall;
      });
      // 三角切妻屋根（片方に雪が少し積もる）
      const roofZ = zBase + h, pk = 5.4;
      const rPat = (x, y, z, nz) => {
        if (nz > 0.35 && ((x + y * 0.5) < cx + cy + 1.8 || z > roofZ + pk - 1.6)) return snow;
        return roof;
      };
      if (axisY) {
        S.ypr(cy - sy - 1.0, cy + sy + 1.0, [[cx - sx - 1.1, roofZ - 0.2], [cx + sx + 1.1, roofZ - 0.2], [cx, roofZ + pk]], roof, rPat);
      } else {
        S.xpr(cx - sx - 1.1, cx + sx + 1.1, [[cy - sy - 1.0, roofZ - 0.2], [cy + sy + 1.0, roofZ - 0.2], [cy, roofZ + pk]], roof, rPat);
      }
      // 小さな煙突
      S.box(cx - 1.6, cy - 1.6, roofZ + 4.3, 0.9, 0.9, 1.9, trimW);
    });
  }

  function build(t, S) {
    const th = (t / N) * Math.PI * 2;
    const th2 = th * 2, sTh = Math.sin(th), cTh = Math.cos(th);
    const W = 20.5;
    // 下層の暗い岩盤＋青い極海ブロック
    S.box(0, 0, 1.8, W, W, 1.8, deepRock);
    S.box(0, 0, 5.1, W, W, 1.7, seaCol, (x, y, z, nz) => {
      if (nz < 0.6) return seaCol;
      // 水面に揺らぐ赤い小屋と窓灯りの映り込み
      if (x > 2.0 && x < 16.5 && y > -3.0 && y < 7.0) {
        const w1 = Math.sin(y * 1.1 + th2) * 1.1;
        if (Math.abs(x - 10.5 + w1) < 2.2 && ((Math.floor(y * 1.2 + sTh * 2) & 1) === 0)) return refGold;
        if (Math.abs(x - 10.5 + w1) < 4.5 && ((Math.floor(y * 0.9) & 1) === 0)) return refRed;
      }
      if (y > 2.0 && y < 16.5 && x > -5.5 && x < 5.5) {
        const w2 = Math.sin(x * 1.2 - th2) * 1.1;
        if (Math.abs(y - 9.0 + w2) < 2.0 && ((Math.floor(x * 1.2 + cTh * 2) & 1) === 0)) return refGold;
        if (Math.abs(y - 9.0 + w2) < 4.2 && ((Math.floor(x * 0.9) & 1) === 0)) return refRed;
      }
      if ((x > 6 || y > 6) && Math.sin((x + y) * 0.55 + th) > 0.78) return waveHi;
      return (x + y > 18) ? seaCol : seaLit;
    });

    // 背後の雪をまとった岸辺と雪峰
    S.box(-10.5, -10.5, 7.6, 10.0, 10.0, 1.2, snow);
    S.box(2.5, -12.8, 7.4, 7.6, 7.4, 1.1, snow);
    S.box(-12.8, 2.5, 7.4, 7.4, 7.6, 1.1, snow);

    // 主雪峰（鋭い角錐を3つの傾斜岩面プリズムで構成）
    const mPat = (x, y, z) => z > 20.5 + Math.sin(x * 0.6 + y * 0.4) * 2.2 ? snow : rock;
    S.line_(() => {
      S.grp(() => {
        S.ypr(-19.5, -6.5, [[-19.5, 8.0], [-4.5, 8.0], [-12.0, 31.0]], rock, mPat);
        S.xpr(-19.5, -6.5, [[-19.5, 8.0], [-4.5, 8.0], [-12.0, 31.0]], rock, mPat);
      });
      // 奥の低い雪山
      S.grp(() => {
        S.ypr(-19.5, -9.5, [[-7.0, 8.0], [9.5, 8.0], [1.5, 23.0]], rock, (x, y, z) => z > 15.2 ? snow : rock);
        S.xpr(-5.5, 7.5, [[-19.5, 8.0], [-8.0, 8.0], [-13.5, 23.0]], rock, (x, y, z) => z > 15.2 ? snow : rock);
      });
    });

    // 木造桟橋デッキ
    S.box(4.0, -3.5, 7.7, 9.8, 4.2, 0.5, wood);
    S.box(-3.5, 4.5, 7.7, 4.2, 9.5, 0.5, wood);

    // 赤い漁師小屋2棟（水際に建つロルブ）
    cabin(S, 5.5, -3.0, 4.8, 4.0, 7.0, 8.1, true);
    cabin(S, -3.5, 5.5, 4.0, 4.8, 6.4, 8.1, false);

    // 小さな灯台風の星キラメキ（水面）
    if (Math.sin(th) > 0.3) S.spark([12.0, 3.0, 7.2], refGold);
    if (Math.cos(th) > 0.3) S.spark([3.0, 12.5, 7.2], WHITE);
  }

  OX = 40;
  OY = 48;
  K = 0.78;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return arctic_fishing_cabins_iso;
},
function(){
const surgical_scrub_brush_iso = (() => {
  // 手洗い用の滅菌スクラブブラシ　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 26, 62], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#201c30"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    glint(p, c) {
      const w = world(p[0], p[1], p[2]);
      sparks.push([Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), c || WHITE]);
    }
  };

  const LX = -0.3, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0; }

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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      if (q[0] >= 2 && q[1] >= 2 && q[0] < size - 2 && q[1] < size - 2) buf[q[1] * size + q[0]] = q[2];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const sponge = ramp("#2b94e6", 0.48), pore = ramp("#1e62a8", 0.55), base = ramp("#c6dff2", 0.35);
  const bristle = ramp("#f4f8ff", 0.25), groove = ramp("#b4c9dd", 0.36), bub = ramp("#e8f7ff", 0.22);

  function build(t, S) {
    const th = (t / N) * Math.PI * 2;
    const tilt = Math.sin(th) * 0.05;
    S.rot(mul(Rz(-0.2), Ry(0.28 + tilt)), [0, 0, 6], [0, 0, Math.sin(th) * 0.6]);

    // 青いスポンジ（上に細かな気泡孔模様）＋中央の白ベース＋白い細かなブラシ面
    const porePat = (x, y, z) => {
      const h = Math.sin(x * 1.9 + z * 1.4) + Math.cos(y * 1.7 - z * 1.2);
      return h > 1.35 ? pore : sponge;
    };
    const bristPat = (x, y, z) => {
      const row = Math.abs(Math.sin(x * 1.4)) > 0.45 && Math.abs(Math.sin(y * 1.35)) > 0.42;
      if (z < -4.2) return row ? bristle : groove;
      return ((Math.floor((x + 20) * 0.85) + Math.floor((y + 20) * 0.85)) & 1) === 0 ? bristle : groove;
    };

    S.grp(() => {
      S.box(0, 0, 7.6, 15.8, 10.2, 4.6, sponge, porePat);
      S.ell(-14.6, 0, 7.6, 3.0, 9.8, 4.4, sponge, porePat);
      S.ell(14.6, 0, 7.6, 3.0, 9.8, 4.4, sponge, porePat);
    });
    S.line_(() => {
      S.box(0, 0, 1.8, 16.4, 10.6, 1.5, base);
      // 細かい白いブラシ毛のブロック
      S.box(0, 0, -2.9, 15.6, 9.8, 3.4, bristle, bristPat);
    });
    S.end();

    // 表面からぽこぽこと浮かんで弾ける清潔な白い泡粒
    const bubbles = [
      [-10, -4, 15.5, 4.1, 0],
      [-2, 3, 17.5, 3.4, 0.8],
      [7, -2, 16.0, 4.6, 1.6],
      [11, 5, 13.5, 3.2, 2.4],
      [-6, 6, 12.0, 3.0, 3.1],
      [2, -6, 14.5, 2.8, 4.0]
    ];
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t + i * 5) % N) / N;
      const lift = u * 10.5;
      const r = b[3] * (u < 0.8 ? 0.82 + 0.25 * Math.sin(u * Math.PI) : (1 - (u - 0.8) * 3.5));
      if (r < 1.1) continue;
      S.line_(() => {
        S.ell(b[0] + Math.sin(th + b[4]) * 1.4, b[1] + Math.cos(th + b[4]) * 1.1, b[2] + lift, r, r, r * 0.92, bub);
        if (r > 2.2) S.glint([b[0] + Math.sin(th + b[4]) * 1.4 - r * 0.35, b[1] + Math.cos(th + b[4]) * 1.1 - r * 0.2, b[2] + lift + r * 0.45], WHITE);
      });
    }
  }

  OX = 40;
  OY = 51;
  K = 1.06;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return surgical_scrub_brush_iso;
},
function(){
const crafting_anvil_blueprint_iso = (() => {
  // 設計図を解放する青写真巻物UI　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 18, 60], L = [252, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#20182b"), WHITE = hx("#ffffff"), STAR = hx("#fff4a3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    star(p, r, c) {
      const w = world(p[0], p[1], p[2]);
      sparks.push([Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, c || STAR]);
    }
  };

  const LX = -0.28, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const bp = ramp("#1d63c4", 0.52), bpEdge = ramp("#4ea5ff", 0.35), lineW = flat("#d9f1ff");
  const gold = ramp("#f0bf3d", 0.48), goldHi = ramp("#ffe885", 0.3), wood = ramp("#8d5834", 0.52);

  function build(t, S) {
    const th = (t / N) * Math.PI * 2;
    const open = 13.5 + Math.sin(th) * 2.2;
    // 青写真のシート（金床シルエット＆方眼罫線入り）
    const sheetPat = (x, y, z, nz) => {
      if (nz < 0.6) return bp;
      const ax = Math.abs(x), ay = Math.abs(y);
      if (ax > open - 1.5 || ay > 10.6) return bpEdge;
      // 金床の白線図面（簡易シルエット）
      const inAnvilTop = y > -3.5 && y < 0.0 && Math.abs(x) < 6.8;
      const inAnvilNeck = y >= 0.0 && y < 3.6 && Math.abs(x) < 3.6;
      const inAnvilBase = y >= 3.6 && y < 6.2 && Math.abs(x) < 5.6;
      if (inAnvilTop || inAnvilNeck || inAnvilBase) {
        if (Math.abs(y + 3.0) < 0.7 || Math.abs(y - 5.5) < 0.7 || Math.abs(x) > 5.8 || (inAnvilNeck && Math.abs(x) > 2.6)) return lineW;
      }
      if ((Math.abs(Math.round(x)) % 5 === 0) || (Math.abs(Math.round(y)) % 5 === 0)) return bpEdge;
      return bp;
    };

    S.box(0, 0, 1.8, open, 12.0, 1.1, bp, sheetPat);

    // 左右に丸まった青写真巻物ロール
    for (const s of [-1, 1]) {
      S.rot(Rx(Math.PI / 2), [s * open, 0, 3.8]);
      S.grp(() => {
        S.cyl(s * open, 0, -8.8, 16.4, 3.8, 3.8, bp, (x, y, z) => (z < -7.6 || z > 15.2) ? gold : bpEdge);
        S.cyl(s * open, 0, -10.8, 18.4, 1.7, 1.7, wood);
      });
      S.end();
    }

    // 上に載る黄金の小さな鍛冶ハンマー（金槌）
    const hLift = Math.sin(th) * 1.1;
    S.rot(mul(Rz(0.55), Rx(-0.18)), [0, -1, 7.5], [0, 0, hLift]);
    S.line_(() => {
      S.box(0, 4.2, 7.6, 1.4, 9.2, 1.2, wood);
      S.box(0, -4.5, 8.2, 6.2, 3.2, 3.0, gold, (x) => Math.abs(x) > 4.6 ? goldHi : gold);
    });
    S.end();

    // 中央に浮かび上がる白い閃光の星マーク
    const sp = Math.round(2.5 + 2.2 * Math.abs(Math.sin(th * 2)));
    S.star([0.5, 0.5, 16.0 + Math.sin(th) * 1.4], sp, STAR);
    if (Math.sin(th * 2) > 0.2) S.star([-9.0, -5.0, 12.0], 2, WHITE);
  }

  OX = 40;
  OY = 49;
  K = 1.06;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return crafting_anvil_blueprint_iso;
},
function(){
const mini_thermal_receipt_cam_iso = (() => {
  // レシート紙に印刷する小型カメラ　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 58], L = [250, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1e1b2c"), WHITE = hx("#ffffff"), FLASH = hx("#fff4a8");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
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
    star(p, r, c) {
      const w = world(p[0], p[1], p[2]);
      sparks.push([Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, c || WHITE]);
    }
  };

  const LX = -0.32, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const body = ramp("#6bc8f5", 0.45), trim = ramp("#eef7ff", 0.25), dark = ramp("#333c4f", 0.56);
  const lens = ramp("#2b5e8f", 0.52), shutter = ramp("#ff8266", 0.42), paper = ramp("#fcfbf4", 0.22);
  const printInk = flat("#6c7a8f"), flashOn = flat("#fff7b2");

  function build(t, S) {
    // 0〜8コマでフラッシュ閃光、続いて白いレシート紙が少しせり出して戻る
    const flashing = t >= 4 && t <= 11;
    const feed = t < 8 ? 0 : t < 24 ? (t - 8) / 16 : 1 - (t - 24) / 16;
    const paperLen = 9.0 + Math.sin(feed * Math.PI * 0.5) * 9.5;

    // 丸みのある水色ボディ
    S.grp(() => {
      S.box(0, 0, 9.5, 13.5, 8.2, 8.6, body, (x, y, z) => z > 15.8 && Math.abs(x) < 9.5 && Math.abs(y) < 1.6 ? dark : (z < 5.0 ? trim : body));
      S.ell(-12.5, 0, 9.5, 3.0, 8.0, 8.2, body);
      S.ell(12.5, 0, 9.5, 3.0, 8.0, 8.2, body);
    });

    // 上部シャッターボタン＆フラッシュ窓
    S.line_(() => {
      S.cyl(8.2, 0.0, 17.8, 20.6, 2.8, 2.6, shutter);
      S.box(-7.5, 8.2, 13.8, 2.8, 0.9, 1.8, flashing ? flashOn : trim);
      S.box(7.8, 8.2, 14.0, 2.0, 0.8, 1.4, dark);
    });

    // 前面突き出しレンズ鏡筒
    S.rot(Rx(Math.PI / 2), [0, 8.2, 8.8]);
    S.line_(() => {
      S.cyl(0, 8.2, 1.5, 9.2, 6.8, 6.8, trim);
      S.cyl(0, 8.2, 0.5, 10.6, 5.4, 5.4, dark);
      S.cyl(0, 8.2, 0.0, 11.4, 4.1, 4.1, lens, (x, y) => {
        if (flashing && Math.hypot(x, y - 8.2) < 2.2) return flashOn;
        return Math.hypot(x + 1.1, y - 7.1) < 1.4 ? trim : lens;
      });
    });
    S.end();

    // 上部スリットから伸びる白い感熱紙レシート（黒っぽい印字ライン）
    S.rot(Ry(-0.12), [0, 0, 17.5]);
    S.line_(() => {
      S.box(0, 0, 17.5 + paperLen / 2, 8.6, 0.8, paperLen / 2, paper, (x, y, z) => {
        const dz = z - 17.5;
        if (Math.abs(x) < 6.4 && ((Math.floor(dz * 0.9) % 3 === 1) && dz > 2.5 && dz < paperLen - 2.0)) return printInk;
        return paper;
      });
    });
    S.end();

    if (flashing) {
      const r = (t === 6 || t === 7) ? 3 : 2;
      S.star([0.5, 13.0, 9.5], r, FLASH);
    }
  }

  OX = 40;
  OY = 56;
  K = 1.24;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mini_thermal_receipt_cam_iso;
},
function(){
const copper_rain_chain_cups_iso = (() => {
  // 雨を伝わせる銅の鎖樋カップ　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 61, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 18, 42], L = [255, 232, 200];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#241522"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    glint(p, c) {
      sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), c || WHITE]);
    }
  };

  const LX = -0.3, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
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

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      if (q[0] >= 2 && q[1] >= 2 && q[0] < size - 2 && q[1] < size - 2) buf[q[1] * size + q[0]] = q[2];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const copper = ramp("#c66a42", 0.5), copperHi = ramp("#e89a64", 0.35), chainCol = ramp("#7d4834", 0.55);
  const water = ramp("#52b8f5", 0.34), waterHi = ramp("#b9eaff", 0.2);

  function cup(S, z0, t, idx) {
    // 縦に花びら模様が入った赤銅色カップ
    S.line_(() => {
      S.grp(() => {
        S.tube(0, 0, z0, z0 + 10.5, 4.6, 10.2, 1.5, z0 + 6.4, copper, (x, y, z, hin, nz) => {
          if (hin && nz > 0.5) return water;
          const a = Math.atan2(y, x);
          if (Math.abs(Math.sin(a * 4)) < 0.22 && z > z0 + 2.0) return copperHi;
          return copper;
        });
        // 花型のふちの広がり（8弁）
        for (let i = 0; i < 8; i++) {
          const a = i * (Math.PI / 4);
          S.ell(Math.cos(a) * 9.8, Math.sin(a) * 9.8, z0 + 10.2, 3.0, 3.0, 1.7, copperHi);
        }
      });
    });
    // 中の水面のさざなみ煌めき
    if (((t + idx * 12) % 36) < 10) S.glint([1.5, -1.5, z0 + 7.2], WHITE);
  }

  function build(t, S) {
    // 上部の吊り金具リングと縦の鎖
    S.cyl(0, 0, 48.0, 50.8, 1.3, 1.3, chainCol);
    S.cyl(0, 0, 43.2, 48.2, 0.9, 0.9, chainCol);

    // 縦三段の赤銅カップ
    const zs = [33.0, 18.0, 3.0];
    for (let i = 0; i < 3; i++) {
      cup(S, zs[i], t, i);
      if (i < 2) S.cyl(0, 0, zs[i + 1] + 9.5, zs[i] + 0.5, 0.9, 0.9, chainCol);
    }

    // 落ちていく澄んだ青い水滴（2粒が循環）
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 18) % N) / N;
      const dz = 46.5 - u * 49.0;
      if (dz > -1.5 && dz < 46.0) {
        const inside = (dz > 34 && dz < 41) || (dz > 19 && dz < 26) || (dz > 4 && dz < 11);
        if (!inside) {
          S.line_(() => {
            S.ell(0.5, 0.5, dz, 1.9, 1.9, 2.7, water);
            S.glint([-0.4, 1.2, dz + 0.8], waterHi[4]);
          });
        }
      }
    }
  }

  OX = 40;
  OY = 65;
  K = 1.05;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return copper_rain_chain_cups_iso;
},
function(){
const harbor_life_ring_cabinet_iso = (() => {
  // 赤い浮き輪が入った港の救命箱　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 56], L = [252, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#1e1a2c"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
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
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) {
      sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), r, c || WHITE]);
    }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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

  const cabW = ramp("#edf3f8", 0.34), cabRed = ramp("#d03330", 0.5), steel = ramp("#647082", 0.52);
  const inside = ramp("#2a3e54", 0.52), ringRed = ramp("#e03c32", 0.45), ringW = ramp("#f7f4ec", 0.25);
  // 非常灯の7段階の明るさ（ゆっくり滑らかに明滅）
  const lampLevels = [
    ramp("#631820", 0.58),
    ramp("#8c1f28", 0.52),
    ramp("#b5282f", 0.46),
    ramp("#da3733", 0.39),
    ramp("#f0533c", 0.32),
    ramp("#ff835e", 0.25),
    ramp("#ffc28f", 0.16)
  ];

  function build(t, S) {
    const th = (t / N) * Math.PI * 2;
    const glow = 0.5 - 0.5 * Math.cos(th);
    const lv = Math.min(6, Math.floor(glow * 7));
    const sweep = (t / N) * 28 - 14;

    // 台座＋縦長白い救命ボックス本体（奥に引っ込んだ窓の内部に赤い救命浮き輪）
    S.box(0, 0, 1.5, 11.2, 6.8, 1.5, steel);
    S.grp(() => {
      // 背面と左右壁・天板・底板（前側 y>0 に窓空間を残す）
      S.box(0, -1.8, 19.0, 10.6, 4.0, 16.0, cabW, (x, y, z) => (z > 31.8 || z < 6.0) ? cabRed : cabW);
      // 扉の前フレーム上下左右（窓くり抜き）
      S.box(-8.4, 3.8, 19.0, 2.2, 1.8, 16.0, cabW, (x, y, z) => z > 31.8 ? cabRed : cabW);
      S.box(8.4, 3.8, 19.0, 2.2, 1.8, 16.0, cabW, (x, y, z) => z > 31.8 ? cabRed : cabW);
      S.box(0, 3.8, 32.0, 10.6, 1.8, 3.0, cabRed);
      S.box(0, 3.8, 6.2, 10.6, 1.8, 3.2, cabW, (x, y, z) => (Math.abs(x) < 3.6 && z > 5.0 && z < 7.4) ? cabRed : cabW);
      // 窓内の暗い背景板＋うっすら斜めに横切る光沢帯
      S.box(0, 2.0, 19.0, 6.4, 0.5, 10.2, inside, (x, y, z) => Math.abs((x + (z - 19) * 0.45) - sweep) < 1.3 ? cabW : inside);
    });

    // 窓から見える3Dの赤白ストライプ救命浮き輪
    S.line_(() => {
      S.grp(() => {
        for (let i = 0; i < 16; i++) {
          const a = i * (Math.PI / 8);
          const isW = ((i >> 1) & 1) === 0;
          S.ell(Math.cos(a) * 4.8, 3.6, 19.2 + Math.sin(a) * 5.8, 2.3, 1.5, 2.3, isW ? ringW : ringRed);
        }
      });
    });

    // 扉の銀色ラッチハンドル
    S.box(8.5, 5.8, 18.8, 0.8, 0.8, 2.8, steel);

    // 上部のドーム型赤い非常灯（滑らかに段階明滅＋光輪）
    S.cyl(0, 0, 35.0, 37.2, 3.8, 3.4, steel);
    S.line_(() => {
      S.ell(0, 0, 39.2, 3.1, 3.1, 3.2, lampLevels[lv]);
    });

    if (lv >= 3) {
      const r = lv === 6 ? 4 : lv >= 5 ? 3 : lv === 4 ? 2 : 1;
      const c = lv >= 5 ? hx("#ffe8a8") : hx("#ff9982");
      S.star([0, 0, 44.5], r, c);
      if (lv >= 5) {
        S.star([-6, 0, 41], 1, hx("#ffb394"));
        S.star([6, 0, 41], 1, hx("#ffb394"));
      }
    }
  }

  OX = 40;
  OY = 59;
  K = 1.06;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return harbor_life_ring_cabinet_iso;
},
function(){
const cloche_felt_hat_ribbon_iso = (() => {
  // 丸い鐘形のレトロなクロッシェ帽　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 14, 40], L = [255, 224, 214];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.5)].map(pack);
  }
  const OUT = hx("#221222"), WHITE = hx("#ffe9e0");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r * 0.72, mat);
        }
      });
    }
  };

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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

  const felt = ramp("#9d1c34", 0.52), feltEdge = ramp("#bd2e46", 0.45), feltIn = ramp("#5b1224", 0.58);
  const rib = ramp("#292330", 0.55), ribHi = ramp("#4a4258", 0.44);

  function build(t, S) {
    const th = (t / N) * Math.PI * 2;
    const sway = Math.sin(th) * 0.08;
    S.rot(mul(Rx(0.08 + sway * 0.6), Ry(sway)), [0, 0, 12], [0, 0, Math.sin(th) * 0.8]);

    // 鐘形の深紅フェルト帽体（上部の丸いクラウン＋下向きに広がる非対称なつば）
    S.grp(() => {
      S.cyl(0, 0, 2.0, 9.5, 22.8, 17.5, felt, (x, y, z) => {
        if (z < 3.4) return feltEdge;
        if (z < 5.0 && Math.abs(Math.atan2(y, x) * 10) % 2 < 0.4) return feltIn;
        return felt;
      });
      // つばの下垂れウェーブ（丸みを強めるリング）
      for (let i = 0; i < 16; i++) {
        const a = i * (Math.PI / 8);
        const drop = Math.sin(a + 0.7) * 1.4;
        S.ell(Math.cos(a) * 21.0, Math.sin(a) * 21.0, 2.6 + drop, 4.4, 4.4, 2.3, feltEdge);
      }
      S.cyl(0, 0, 9.0, 19.2, 17.5, 16.2, felt, (x, y, z) => (z > 9.4 && z < 13.8) ? (Math.sin(Math.atan2(y, x) * 12) > 0.6 ? ribHi : rib) : felt);
      S.ell(0, 0, 19.0, 16.2, 16.2, 10.6, felt, (x, y, z) => (z < 13.8) ? rib : felt);
    });

    // 側面の黒い小さなリボン飾り＆そっと揺れる端
    const tailWag = Math.sin(th + 0.5) * 2.2;
    S.line_(() => {
      S.grp(() => {
        // 結び目と左右のリボン輪
        S.ell(10.5, 13.5, 11.4, 2.3, 2.3, 2.1, ribHi);
        S.ell(7.0, 15.6, 12.2, 4.2, 2.4, 2.8, rib);
        S.ell(14.0, 11.2, 11.8, 3.8, 2.2, 2.8, rib);
      });
      // 垂れて揺れる2本のリボン端
      S.chain([[10.2, 13.8, 10.2], [9.2 + tailWag * 0.4, 17.8, 6.2], [8.5 + tailWag, 20.4, 2.6]], 1.5, 1.3, rib, 0.9);
      S.chain([[11.6, 12.6, 10.0], [13.5 + tailWag * 0.3, 15.8, 6.0], [14.8 + tailWag * 0.9, 17.8, 2.8]], 1.4, 1.2, rib, 0.9);
    });
    S.end();
  }

  OX = 40;
  OY = 50;
  K = 0.83;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cloche_felt_hat_ribbon_iso;
},
function(){
const finger_cymbals_zills_iso = (() => {
  // 指に付ける真鍮フィンガーシンバル　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 42], L = [255, 250, 220];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  const OUT = hx("#251722"), WHITE = hx("#ffffff"), STAR = hx("#fff4a0");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    star(p, r, c) {
      sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), r, c || STAR]);
    }
  };

  const LX = -0.3, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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

  const brass = ramp("#e8b63a", 0.5), brassHi = ramp("#ffe885", 0.3), brassDk = ramp("#b47d1e", 0.54);
  const strap = ramp("#d13038", 0.48);

  function zill(S, cx, cy, cz, rot, flip) {
    S.rot(rot, [cx, cy, cz]);
    const dir = flip ? -1 : 1;
    S.line_(() => {
      S.grp(() => {
        // 黄金色の薄い円盤＋中央ドームの盛り上がり
        S.cyl(cx, cy, cz - 1.2, cz + 1.2, 12.6, 12.6, brass, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 10.6 || (d > 7.2 && d < 8.4)) return brassDk;
          return d < 5.2 ? brassHi : brass;
        });
        S.ell(cx, cy, cz + dir * 2.2, 5.8, 5.8, 4.0, brassHi);
      });
      // 赤いゴム紐ループ（指を通す輪）
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const a = -Math.PI * 0.2 + (i / 12) * Math.PI * 1.4;
        pts.push([cx + Math.cos(a) * 4.8, cy, cz + dir * (4.2 + Math.sin(a) * 6.8)]);
      }
      S.chain(pts, 1.5, 1.5, strap, 0.9);
    });
    S.end();
  }

  function build(t, S) {
    // 14〜18コマで二枚の円盤がチリンと軽く合わさり星形閃光が弾ける
    const clap = Math.pow(Math.max(0, Math.sin((t / N) * Math.PI * 2)), 4);
    const gap = 8.4 - clap * 5.2;
    const tilt = 0.48 - clap * 0.26;
    zill(S, -4.5, -gap * 0.65, 2.0 - gap * 0.4, Ry(-tilt), false);
    zill(S, 4.5, gap * 0.65, -2.0 + gap * 0.4, Rx(tilt), true);

    if (clap > 0.45) {
      const r = clap > 0.85 ? 5 : 3;
      S.star([0, 0, 1.5], r, STAR);
      S.star([-7.0, 7.0, 10.0], 2, WHITE);
    }
  }

  OX = 40;
  OY = 41;
  K = 1.40;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return finger_cymbals_zills_iso;
},
function(){
const stone_olive_press_house_iso = (() => {
  // 石臼が外に並ぶオリーブ搾油小屋　12fps・36コマ（アイソメトリック立体建築）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 24, 52], L = [255, 246, 220];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231826"), WHITE = hx("#fff4c4");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    glint(p, c) {
      sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), c || WHITE]);
    }
  };

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      if (q[0] >= 2 && q[1] >= 2 && q[0] < size - 2 && q[1] < size - 2) buf[q[1] * size + q[0]] = q[2];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const base = ramp("#a5937c", 0.5), stone = ramp("#d9c2a2", 0.44), mortar = ramp("#9c8369", 0.52);
  const tile = ramp("#c65038", 0.48), tileDk = ramp("#983327", 0.54), door = ramp("#6d4930", 0.54);
  const mill = ramp("#8b8d94", 0.5), oil = ramp("#c7b43b", 0.35), leaf = ramp("#72935c", 0.46);
  const olive = ramp("#3b3a4a", 0.52), lantern = flat("#ffdf7a");

  function build(t, S) {
    const th = (t / N) * Math.PI * 2;
    const warm = Math.sin(th) > 0;
    // 石畳の中庭ベース
    S.box(0, 0, 1.4, 20.0, 20.0, 1.4, base, (x, y, z, nz) => {
      if (nz < 0.6) return mortar;
      return ((Math.floor((x + 25) / 5) + Math.floor((y + 25) / 5)) & 1) === 0 ? stone : base;
    });

    // 温かな砂色石積みの平屋
    const wallPat = (x, y, z) => {
      const row = Math.floor(z / 3.2);
      const off = (row & 1) * 3.0;
      const joint = (Math.abs((z % 3.2)) < 0.42) || (Math.abs(((x + y + off + 40) % 6.0)) < 0.45);
      // 入り口の木製ドアと小さな窓
      if (y > 4.5 && x > -5.5 && x < 0.5 && z > 2.6 && z < 11.4) return door;
      if (x > 9.5 && Math.abs(y + 4.5) < 2.2 && z > 7.5 && z < 11.5) return lantern;
      return joint ? mortar : stone;
    };
    S.line_(() => {
      S.box(-2.0, -4.8, 9.2, 12.2, 9.8, 6.4, stone, wallPat);
      // 赤瓦の切妻屋根（段々の瓦筋模様）
      S.ypr(-16.0, 6.6, [[-16.2, 15.2], [12.2, 15.2], [-2.0, 24.4]], tile, (x, y) => {
        return Math.abs(Math.sin(y * 1.4)) > 0.72 ? tileDk : tile;
      });
      // 石造り煙突
      S.box(-9.0, -10.5, 22.8, 2.0, 2.0, 3.6, stone);
    });

    // 入り口横の温かなランタン
    S.box(2.5, 5.8, 10.6, 1.3, 1.3, 1.8, lantern);
    if (warm) S.glint([2.5, 7.2, 11.0], WHITE);

    // 軒先に並ぶ丸い搾油石臼（石の受け皿＋金色のオリーブオイル＋立てた臼車）
    S.line_(() => {
      S.cyl(-5.0, 11.8, 2.6, 6.2, 6.4, 6.6, mill, (x, y, z, nz) => nz > 0.6 && Math.hypot(x + 5.0, y - 11.8) < 4.5 ? oil : mill);
      S.rot(Ry(Math.PI / 2), [-5.0, 11.8, 9.6]);
      S.cyl(-5.0, 11.8, 7.8, 11.4, 5.2, 5.2, mill, (x, y, z) => (Math.hypot(x + 5.0, y - 11.8) < 1.5) ? door : mill);
      S.end();
      // 小さな予備石臼を横に並べる
      S.cyl(8.5, 11.5, 2.6, 6.4, 4.2, 4.2, mill);
    });

    // そっと揺れるオリーブの小枝
    const sway = Math.sin(th) * 0.9;
    S.line_(() => {
      S.ell(14.5 + sway, 1.8, 9.8, 3.8, 3.0, 3.2, leaf);
      S.ell(12.8 + sway * 0.6, 4.6, 8.6, 3.0, 2.5, 2.6, leaf);
      S.ell(15.2 + sway, 3.2, 7.8, 1.2, 1.2, 1.3, olive);
    });
  }

  OX = 40;
  OY = 49;
  K = 0.78;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stone_olive_press_house_iso;
},
function(){
const quartz_vein_cliff_wall_iso = (() => {
  // 石英の白い脈が走る岩壁タイル　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 22, 42], L = [240, 248, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#1b1724"), WHITE = hx("#ffffff"), ICE = hx("#c7f0ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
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
    star(p, r, c) {
      sparks.push([Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), r, c || WHITE]);
    }
  };

  const LX = -0.34, LY = 0.48, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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

  const rock = ramp("#505561", 0.54), rockLt = ramp("#6d7482", 0.48), rockDk = ramp("#383c48", 0.58);
  const quartz = ramp("#e8f4ff", 0.2), quartzMid = ramp("#b4d6ef", 0.34);

  function build(t, S) {
    // 濃い灰色の硬い岩盤を斜めに貫く白い石英鉱脈
    const vein = (x, y, z) => {
      const wave = Math.sin(z * 0.45 + x * 0.25) * 1.4;
      const d1 = Math.abs((z - 15.0) - (x * 0.85 - y * 0.65) + wave);
      const d2 = Math.abs((z - 22.0) - (x * 0.5 + y * 0.7) - wave * 0.6);
      if (d1 < 2.2 || (d2 < 1.3 && x > -8 && y > -8)) return d1 < 1.2 ? quartz : quartzMid;
      const strata = Math.sin(z * 0.85 + Math.sin(x * 0.35 + y * 0.35) * 1.8);
      if (strata > 0.65) return rockLt;
      if (strata < -0.65) return rockDk;
      return rock;
    };

    S.grp(() => {
      S.box(0, 0, 14.5, 16.5, 16.5, 14.5, rock, vein);
      // 段差のある岩の張り出し
      S.box(-6.0, -7.0, 29.8, 9.6, 8.6, 2.8, rockLt, vein);
      S.box(6.5, -9.0, 28.4, 7.6, 6.4, 1.8, rock, vein);
      S.box(-9.0, 8.0, 27.2, 6.2, 6.6, 1.4, rockDk, vein);
    });

    // 岩脈から飛び出す白い石英の小さな結晶芽
    const buds = [
      [16.5, 6.0, 23.0, 0.7, 0.5],
      [16.5, -3.5, 29.0, 0.65, -0.4],
      [-5.0, 16.5, 11.0, -0.5, 0.7],
      [4.0, 16.5, 16.0, -0.4, 0.6],
      [-1.0, 2.0, 29.2, 0.2, 0.2]
    ];
    S.line_(() => {
      for (const b of buds) {
        S.rot(mul(Rz(b[3]), Ry(b[4])), [b[0], b[1], b[2]]);
        S.cyl(b[0], b[1], b[2] - 1.5, b[2] + 5.2, 2.2, 0.5, quartz);
        S.end();
      }
    });

    // 結晶筋に沿って次々と瞬く白い煌めき
    for (let i = 0; i < 4; i++) {
      const ph = (t + i * 9) % N;
      if (ph < 9) {
        const p = buds[i];
        const r = ph < 3 || ph > 6 ? 1 : 3;
        S.star([p[0] + 1.5, p[1] + 1.5, p[2] + 4.0], r, i % 2 === 0 ? WHITE : ICE);
      }
    }
  }

  OX = 40;
  OY = 57;
  K = 0.96;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return quartz_vein_cliff_wall_iso;
}
]);
