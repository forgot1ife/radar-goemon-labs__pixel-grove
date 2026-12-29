window.pixelBatch("7211-iso",[
function(){
const throat_lozenge_blister_iso = (() => {
  // のどを潤すハーブトローチシート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 43, K = 0.87;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [42, 20, 52], L = [252, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff6cc")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const foil = ramp("#a4b2c8", 0.44);
  const foilEmb = ramp("#7d8ca6", 0.46);
  const foilHi = flat("#f2f7ff");
  const perf = flat("#424c62");
  const herb = ramp("#44965a", 0.36);
  const rimGlass = ramp("#b4cce2", 0.35);
  const honey = ramp("#e89a1c", 0.42);
  const honeyHi = flat("#ffe67c");
  const honeyGlint = flat("#fffbe0");

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const tiltM = mul(Rz(0.12 + Math.sin(a) * 0.05), mul(Rx(0.28 + Math.sin(a) * 0.08), Ry(-0.18 + Math.cos(a) * 0.06)));
    const sh = ((t % 32) / 32) * 52 - 26;
    const glintPos = ((t % 24) / 24) * 14 - 7;

    S.rot(tiltM, [0, 0, 0]);

    // 1. 銀色のアルミ台紙シート（厚みのエッジ・エンボス枠・中央ミシン目・斜め光沢帯）
    S.box(0, 0, 0, 21.5, 14.5, 1.5, foil, (x, y, z) => {
      if (z < 1.0) return foilEmb;
      // 切り取りミシン目（中央横ライン）
      if (Math.abs(x) < 0.8 && (Math.round(y + 30) % 3) === 0) return perf;
      // ハーブ葉ロゴ印刷（右手前端）
      if (x > 14.8 && x < 20.4 && y > 7.8 && y < 13.0 && Math.abs((x - 17.6) - (y - 10.4) * 0.75) < 1.8) return herb;
      // 縁の細かな凹凸プレス模様
      if ((Math.abs(x) > 19.2 || Math.abs(y) > 12.2) && ((Math.round(x + 40) + Math.round(y + 40)) % 2 === 0)) return foilEmb;
      // 斜めに走る金属光沢
      if (Math.abs((x + y * 0.9) - sh) < 2.2) return foilHi;
      return foil;
    });

    // 2. 透明ブリスター縁＋丸い黄金色のど飴ドーム6粒（2行×3列）
    const xs = [-12.0, 0.0, 12.0];
    const ys = [-6.2, 6.2];
    S.line_(() => {
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const lx = xs[c], ly = ys[r];
          const hero = (r === 1 && c === 1);
          S.grp(() => {
            // 透明ブリスターの縁リング台座
            S.cyl(lx, ly, 1.4, 2.8, 5.2, 4.9, rimGlass);
            // 黄金色のぷっくり丸ドーム飴
            S.ell(lx, ly, 2.8, 4.3, 4.3, 3.6, honey, (x, y, z) => {
              if (hero) {
                const dg = (x - lx) + (y - ly) * 0.7 - glintPos * 0.45;
                if (Math.abs(dg) < 1.0 && z > 4.2) return honeyGlint;
              }
              if (Math.hypot(x - lx + 1.3, y - ly - 1.3) < 1.45 && z > 4.8) return honeyHi;
              return honey;
            });
          });
        }
      }
    });

    // ヒーロー粒の上できらりと光る温かな星
    S.tw(t, 10, [1.5, 7.5, 7.5], hx("#fffbe0"));
    S.tw(t, 34, [-12.0, 6.2, 7.0], hx("#ffe67c"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return throat_lozenge_blister_iso;
},
function(){
const brass_page_anchor_iso = (() => {
  // 開いた頁を押さえる錨型文鎮　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.07;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [54, 26, 20], L = [255, 250, 212];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    seg(a, b, r0, r1, mat, pat, baseM) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      const yaw = Math.atan2(dy / l, dx / l), pitch = Math.atan2(Math.hypot(dx / l, dy / l), dz / l);
      S.rot(mul(baseM, mul(Rz(yaw), Ry(pitch))), a);
      S.cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat, pat);
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fffbe0")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const brass = ramp("#d4982c", 0.5);
  const brassHi = ramp("#f2c852", 0.36);
  const glint = flat("#fffbe0");

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const rock = Math.sin(a) * 0.08;
    const sh = Math.sin(a) * 20;
    const rootM = mul(Rz(-0.24), mul(Rx(0.28), Ry(rock)));

    S.rot(rootM, [0, 0, -4]);

    // 1. 頂上の重厚な真鍮リング（10個の立体玉で美しい環）
    S.grp(() => {
      for (let i = 0; i < 10; i++) {
        const ang = i * (Math.PI / 5);
        S.ball([Math.cos(ang) * 5.2, 0, 21.8 + Math.sin(ang) * 5.2], 1.75, brassHi);
      }
    });

    // 2. 太い中央シャンク（面取り棒＋飾りリング）
    S.line_(() => {
      S.box(0, 0, 0.5, 3.1, 3.2, 16.5, brass, (x, y, z) => {
        if (Math.abs(x) < 0.8 && y > 2.6) return brassHi;
        return brass;
      });
      // 中央の飾りバンド
      S.box(0, 0, 3.5, 4.4, 4.4, 1.8, brassHi);
    });

    // 3. 左右に伸びる横棒ストック＋丸玉エンド
    S.line_(() => {
      S.box(0, 0, 11.2, 14.2, 2.5, 2.5, brass);
      S.ball([-14.8, 0, 11.2], 3.3, brassHi);
      S.ball([14.8, 0, 11.2], 3.3, brassHi);
    });

    // 4. 重厚なクラウン底部＋左右に大きく反り上がる錨のアーム
    S.grp(() => {
      S.ell(0, 0, -15.5, 6.2, 4.4, 4.8, brass);
      for (const side of [-1, 1]) {
        const pts = [
          [side * 3.0, 0, -16.0],
          [side * 10.5, 0, -14.2],
          [side * 16.2, 0, -9.2],
          [side * 18.2, 0, -2.2],
        ];
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i], p1 = pts[i + 1];
          const dx = p1[0] - p0[0], dz = p1[2] - p0[2];
          const lenS = Math.hypot(dx, dz);
          const pitch = Math.atan2(dx, dz);
          S.rot(mul(rootM, Ry(pitch)), p0);
          S.cyl(p0[0], p0[1], p0[2], p0[2] + lenS, 3.4 - i * 0.25, 3.2 - i * 0.25, brass, (x, y, z) => {
            if (Math.abs((x + z * 0.5) - sh) < 2.2) return glint;
            return brass;
          });
        }
        // 先端の矢じり型の爪（フルーク）
        S.rot(rootM, [0, 0, -4]);
        S.ypr(-2.6, 2.6, [
          [side * 18.2, 4.8],
          [side * 14.0, -3.5],
          [side * 22.8, -1.8]
        ], brassHi);
      }
      S.end();
    });

    // 金属光沢が滑るきらめき
    S.tw(t, 8, [-18, 2, 1], hx("#fffbe0"));
    S.tw(t, 32, [17, 2, 1], hx("#ffea8c"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_page_anchor_iso;
},
function(){
const cloisonne_floral_egg_iso = (() => {
  // 七宝焼きの花模様エッグ飾り　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 50, K = 1.07;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    seg(a, b, r0, r1, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      const yaw = Math.atan2(dy / l, dx / l), pitch = Math.atan2(Math.hypot(dx / l, dy / l), dz / l);
      const pm = curM, pt = curT;
      S.rot(mul(Rz(yaw), Ry(pitch)), a);
      S.cyl(a[0], a[1], a[2], a[2] + l, r0, r1, mat);
      curM = pm; curT = pt;
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff8c8")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const lapis = ramp("#223886", 0.5);
  const lapisHi = flat("#b4d6ff");
  const gold = ramp("#e8b83c", 0.44);
  const goldSh = flat("#fff8c8");
  const flowerR = ramp("#e03c48", 0.4);
  const flowerW = ramp("#e6e4f2", 0.25);
  const leafG = ramp("#308854", 0.44);

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const sheenAng = a - 0.6;

    // 1. 真鍮の三本脚台座（猫脚3本＋丸脚球＋受けリング）
    S.grp(() => {
      for (let i = 0; i < 3; i++) {
        const ang = i * (Math.PI * 2 / 3) + 0.55;
        const cx = Math.cos(ang), cy = Math.sin(ang);
        S.seg([cx * 8.2, cy * 8.2, 4.0], [cx * 12.2, cy * 12.2, -3.5], 2.0, 1.5, gold);
        S.ball([cx * 12.8, cy * 12.8, -5.0], 2.1, gold);
      }
      // 受けカップ輪と下部ストレッチャー
      S.cyl(0, 0, 2.8, 5.2, 9.6, 11.4, gold);
      S.cyl(0, 0, -1.8, -0.4, 8.6, 8.6, gold);
    });

    // 2. 深い瑠璃色の卵型七宝焼き本体（繊細な金線＋赤白の花＋翡翠の葉）
    S.line_(() => {
      S.ell(0, 0, 18.8, 13.8, 13.8, 17.5, lapis, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const dz = z - 18.8;
        // 滑る光の艶帯
        const da = Math.abs(Math.atan2(Math.sin(ang - sheenAng), Math.cos(ang - sheenAng)));
        if (da < 0.14 && dz > -4 && dz < 14) return goldSh;
        // 上下の金線装飾帯
        if (Math.abs(dz - 9.2) < 1.1 || Math.abs(dz + 8.6) < 1.1) return gold;
        // 波打つ金線唐草スカラップ
        const wave = Math.sin(ang * 6) * 2.2;
        if (Math.abs(dz - (3.5 + wave)) < 0.6 || Math.abs(dz + (3.2 - wave)) < 0.6) return gold;
        // 赤・白の5弁七宝花
        const u = (ang * 3 / Math.PI + 6) % 2 - 1;
        const f1 = Math.hypot(u * 2.2, (dz - 1.2) / 3.0);
        if (f1 < 0.36) return gold;
        if (f1 < 1.05 && Math.sin(Math.atan2(dz - 1.2, u * 2.2) * 5) > -0.2) {
          return (Math.floor((ang * 3 / Math.PI + 6) / 2) % 2 === 0) ? flowerR : flowerW;
        }
        // 翡翠グリーンの小さな葉
        if (Math.abs(dz + 3.0) < 2.2 && Math.abs(Math.abs(u) - 0.72) < 0.25) return leafG;
        // 左上のガラス質瑠璃ツヤ
        if (Math.hypot(ang - 2.1, (dz - 7.5) / 7.5) < 0.35) return lapisHi;
        return lapis;
      });
      // 頂上の真鍮ミニ装飾キャップ
      S.cyl(0, 0, 35.0, 37.2, 4.2, 1.8, gold);
      S.ball([0, 0, 38.2], 2.0, gold);
    });

    // 金線の繊細なきらめき
    S.tw(t, 6, [-5, 11, 25], hx("#fff8c8"));
    S.tw(t, 28, [8, 9, 17], hx("#b4d6ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cloisonne_floral_egg_iso;
},
function(){
const waxed_canvas_field_coat_iso = (() => {
  // 太畝襟の深緑フィールドコート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 43, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 22, 42], L = [242, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff2a8")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  const olive = ramp("#4f6f42", 0.52);
  const oliveDark = ramp("#344b2f", 0.54);
  const cord = ramp("#8b5638", 0.5);
  const cordRib = ramp("#56321e", 0.5);
  const snap = ramp("#e4b846", 0.35);
  const snapHi = flat("#fff2a8");

  function pocket(x, y, z, w, h, snapOn) {
    S.grp(() => {
      S.box(x, y, z, w, 1.35, h, olive);
      S.box(x, y + 0.55, z + h - 0.8, w + 0.35, 1.0, 1.35, oliveDark);
      S.ball([x, y + 1.75, z + h - 1.1], 1.1, snapOn ? snapHi : snap);
    });
  }

  function build(t, S) {
    const a = (t / N) * Math.PI * 2;
    const sway = Math.sin(a) * 0.06;
    const activeSnap = Math.floor(((t % 36) / 36) * 4);

    // 1. 立体的な深緑オイルドコットンの胴体（少し裾が広がる）
    S.grp(() => {
      S.rot(Rx(sway * 0.3), [0, 0, 16]);
      S.box(0, 0, -2.5, 13.8, 7.6, 17.6, olive, (x, y, z) => {
        if (Math.abs(x) < 1.6 && y > 7.2) return oliveDark; // 前立ての重なり
        return olive;
      });
      // 裾フレア
      S.box(0, 0, -19.5, 14.8, 8.2, 3.0, oliveDark);
      S.end();
    });

    // 2. 両袖（肩から少し前斜めに丸みよく垂れ、茶色の太畝折り返し袖口）
    S.line_(() => {
      for (const side of [-1, 1]) {
        const armTilt = mul(Ry(side * (0.28 + sway * 0.45)), Rx(0.08));
        S.rot(armTilt, [side * 13.5, 0, 13.5]);
        S.cyl(side * 14.8, 0.5, -13.0, 14.2, 4.4, 5.2, olive);
        // 折り返しコーデュロイ袖口
        S.cyl(side * 14.8, 0.5, -16.2, -12.8, 4.8, 4.6, cord, (x, y) => {
          return Math.sin(Math.atan2(y - 0.5, x - side * 14.8) * 14) > 0.3 ? cordRib : cord;
        });
      }
      S.end();
    });

    // 3. 太畝（コーデュロイ）の茶襟（首元の内側がちゃんと窪んだ立体！）
    S.line_(() => {
      S.tube(0, 0, 15.0, 20.6, 8.8, 9.6, 2.3, 14.6, cord, (x, y, z) => {
        return Math.sin(Math.atan2(y, x) * 18) > 0.4 && z > 15.2 ? cordRib : cord;
      });
    });

    // 4. 大きなフラップ付き4つポケット（胸2・腰2）＋前立て金属スナップボタン
    S.line_(() => {
      // 前立てスナップボタン
      for (let i = 0; i < 4; i++) {
        S.ball([0, 8.3, 10.5 - i * 7.6], 1.15, i === activeSnap ? snapHi : snap);
      }
      // 胸ポケット×2
      pocket(-7.6, 8.0, 5.8, 3.6, 3.8, activeSnap === 0);
      pocket(7.6, 8.0, 5.8, 3.6, 3.8, activeSnap === 1);
      // 腰Cargoマチポケット×2
      pocket(-7.8, 8.2, -7.8, 4.4, 4.8, activeSnap === 2);
      pocket(7.8, 8.2, -7.8, 4.4, 4.8, activeSnap === 3);
    });

    // スナップボタンのきらめき
    S.tw(t, 8, [0, 9.5, 10.5], hx("#fff2a8"));
    S.tw(t, 28, [-8.0, 10.0, -5.0], hx("#ffffff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return waxed_canvas_field_coat_iso;
},
function(){
const cobbler_stitching_awl_iso = (() => {
  // 太糸を巻いた靴職人の縫い千枚通し　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 43, OY = 38, K = 1.32;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], lines = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    line(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ccddf0")]); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c); } },
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 4 && y >= 4 && x < size - 4 && y < size - 4) buf[y * size + x] = c; }
  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (!buf[(y + 1) * size + x]) put(x, y + 1, threadEdge);
        put(x, y, s[2]);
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

  const wood = ramp("#9a562e", 0.54);
  const woodGrain = ramp("#6a361e", 0.5);
  const brass = ramp("#e0b23c", 0.45);
  const steel = ramp("#90a4be", 0.48);
  const steelHi = flat("#ffffff");
  const thread = ramp("#e2dfe8", 0.34);
  const threadGroove = ramp("#aba5ba", 0.36);
  const threadLine = hx("#f8f6f0");
  const threadEdge = hx("#6e6678");
  const eyeDark = flat("#251728");

  function build(t, S) {
    const u = t / N;
    // ひと突きモーション：鋭く斜め下へ突き刺す→引き抜き→太い白糸がぴんと張る
    const thrust = Math.sin(u * Math.PI * 2) * 3.8;
    const taut = u > 0.55 ? 0 : Math.sin(((u - 0.1) / 0.45) * Math.PI) * 1.4;

    // 道具全体を斜め左下へ傾けて配置（針先が左下、木製グリップが右上）
    const rootM = mul(Rz(-0.22), Ry(0.58));
    S.rot(rootM, [0, 0, 0], [-thrust * 0.55, 0, -thrust * 0.85]);

    // 1. 鋼の太めシャープな針先（下方向-zへ伸び、先端近くに針穴）
    S.line_(() => {
      S.cyl(0, 0, -28.0, -7.2, 0.5, 2.25, steel, (x, y, z) => {
        if (Math.abs(z + 23.0) < 1.4 && Math.abs(y) < 0.8 && x > 0) return eyeDark;
        if (y > 0.5 && x < 0.3) return steelHi;
        return steel;
      });
    });

    // 2. 真鍮のチャック口金
    S.line_(() => {
      S.cyl(0, 0, -8.5, -2.5, 2.5, 4.3, brass);
      S.cyl(0, 0, -5.8, -4.0, 4.8, 4.8, brass);
    });

    // 3. 洋梨型の木製グリップ本体＋真鍮の尻キャップ
    S.grp(() => {
      S.ell(0, 0, 7.5, 7.4, 7.4, 11.8, wood, (x, y) => {
        return Math.sin(Math.atan2(y, x) * 6) > 0.68 ? woodGrain : wood;
      });
      S.cyl(0, 0, -2.5, 2.5, 4.6, 6.2, wood);
    });
    S.ell(0, 0, 18.2, 4.0, 4.0, 2.6, brass);

    // 4. 側面にはっきり独立して付いた木製糸巻きボビン（太い白糸がぎっしり）
    S.line_(() => {
      // 真鍮のL字サイドステー
      S.box(8.8, 0, 4.8, 3.6, 1.4, 1.3, brass);
      S.box(12.2, 0, 1.6, 1.3, 1.4, 4.2, brass);
      // 上下木製ボビン円盤
      S.cyl(12.2, 0, 3.8, 5.2, 5.2, 5.2, wood);
      S.cyl(12.2, 0, -3.8, -2.4, 5.2, 5.2, wood);
      // ぎっしり巻いた太い白麻糸ドラム
      S.cyl(12.2, 0, -2.4, 3.8, 4.3, 4.3, thread, (x, y, z) => {
        return Math.sin(z * 3.8) > 0.55 ? threadGroove : thread;
      });
    });

    // 5. ボビンから針穴へ走る太い白麻糸（突き抜き後にぴんと直線に張る）
    const midX = 11.5 + taut * 2.2;
    S.line([14.5, 2.0, -2.2], [midX, 3.2, -13.0], threadLine);
    S.line([midX, 3.2, -13.0], [1.2, 0.8, -23.0], threadLine);

    // 鋼の針先きらめき
    S.tw(t, 14, [0, 1.5, -24.0], hx("#ffffff"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cobbler_stitching_awl_iso;
},
function(){
const chinese_yueqin_lute_iso = (() => {
  // 満月のように丸い中国の月琴　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    note(x, y, c, ch, type) { stamps.push([2, Math.round(x), Math.round(y), c, ch, type]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else {
        const x = s[1], y = s[2], c = s[3], ch = s[4], type = s[5];
        const edge = hx("#691426");
        const pts = type === 0
          ? [[0, 0], [1, 0], [0, 1], [1, 1], [2, -1], [2, -2], [2, -3], [2, -4], [3, -3]]
          : [[0, 0], [1, 0], [2, 0], [3, -1], [4, -1], [2, -1], [2, -2], [2, -3], [4, -2], [4, -3], [2, -4], [3, -4], [4, -4]];
        for (const d of pts) {
          for (const e of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const ox = x + d[0] + e[0], oy = y + d[1] + e[1];
            if (ox >= 3 && oy >= 3 && ox < size - 3 && oy < size - 3 && !buf[oy * size + ox]) put(ox, oy, edge);
          }
        }
        for (const d of pts) put(x + d[0], y + d[1], d[1] < -2 ? ch : c);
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

  const wood = ramp("#e8cca0", 0.42), rim = ramp("#9c6a43", 0.55), red = ramp("#d9364a", 0.52);
  const gold = ramp("#f0bf42", 0.48), ebony = ramp("#4a3338", 0.55), grain = ramp("#d4b488", 0.35);
  const strA = hx("#fff4d9"), strB = hx("#e6caa2"), strHi = hx("#ffffff"), noteC = hx("#ff5768"), noteH = hx("#ffc7cc"), noteDot = hx("#ff6b7a");

  function build(t, S) {
    // 満月の白木胴を斜め上へ傾け、丸い表板と厚い木枠側面をアイソメで見せる
    const vib = (t % 12 === 1 || t % 12 === 2) ? 0.35 : 0;
    const pulse = Math.sin(t * Math.PI / 24);
    const rotM = mul(Rz(-0.22), Rx(-0.98 + pulse * 0.03));
    S.rot(rotM, [0, 0, 0], [0, 0, 0]);

    // 満月の胴（厚みのある円筒）。Rx(-0.98)では -y 側が画面上向き・+y 側が画面下向き
    const bodyPat = (x, y, z, i, nz) => {
      if (nz < 0.5) return z > 1.0 ? rim : (z < -1.0 ? rim : wood);
      const r = Math.hypot(x, y - 4.0);
      if (r > 15.6) return rim;
      if (r > 14.3) return red;
      if (r > 13.5) return wood;
      // 中央の赤い梅花ロゼット飾り
      if (r < 2.2) return gold;
      if (r < 7.2) {
        const ang = Math.atan2(y - 4.0, x);
        const petal = Math.cos(ang * 8);
        if (r > 5.8) return gold;
        if (r > 2.8 && r < 5.3 && petal > 0.35) return gold;
        return red;
      }
      if (r < 8.4) return gold;
      const g = Math.sin(x * 0.8 + Math.sin(y * 0.16) * 0.6);
      return g > 0.72 ? grain : wood;
    };

    // 満月の胴（厚みのある円筒）
    S.cyl(0, 4.0, -2.8, 3.0, 17.6, 17.4, rim, bodyPat);
    // 下端の小さな金色の飾り受け
    S.box(0, 22.0, 0.0, 2.2, 1.3, 1.5, gold);

    // 短い棹と糸倉（上側 -y 方向へ伸びる）
    S.line_(() => {
      S.box(0, -18.8, 1.3, 3.2, 8.8, 1.7, ebony, (x, y, z, i, nz) => {
        if (y < -20.5) return red;
        if (nz > 0.5 && (Math.abs(y + 13.5) < 0.5 || Math.abs(y + 16.5) < 0.5 || Math.abs(y + 19.2) < 0.5)) return gold;
        return ebony;
      });
      // 胴の上へ少し乗る指板と金フレット
      S.box(0, -8.6, 3.2, 2.9, 3.5, 0.6, ebony, (x, y, z, i, nz) => {
        if (nz > 0.5 && (Math.abs(y + 7.4) < 0.45 || Math.abs(y + 10.0) < 0.45)) return gold;
        return ebony;
      });
      // 棹の頭飾り
      S.ell(0, -27.8, 1.6, 3.6, 1.7, 1.9, gold);

      // 左右2本ずつの糸巻きペグ（赤い丸つまみ）
      for (const [py, sx, len] of [[-22.2, -1, 5.2], [-25.4, -1, 6.0], [-22.4, 1, 6.0], [-25.6, 1, 5.2]]) {
        S.grp(() => {
          S.box(sx * (2.6 + len * 0.5), py, 1.3, len * 0.5, 0.75, 0.75, rim);
          S.ell(sx * (2.8 + len + 0.8), py, 1.3, 1.7, 1.9, 1.7, red);
        });
      }

      // 朱塗りの駒（ブリッジ）
      S.box(0, 14.8, 3.8, 6.6, 1.5, 1.1, red, (x, y, z, i, nz) => nz > 0.5 && Math.abs(y - 14.6) < 0.55 ? gold : red);
    });

    // 4本の弦（1本ずつきらりと弾かれる）
    const active = Math.floor(t / 12) % 4;
    const sub = t % 12;
    const sxs = [-2.7, -0.9, 0.9, 2.7];
    for (let i = 0; i < 4; i++) {
      const hit = i === active && sub < 8;
      const sway = hit ? Math.sin(sub * 2.5) * (1.0 - sub * 0.1) : 0;
      const colS = hit && sub < 5 ? strHi : (i % 2 === 0 ? strA : strB);
      S.line([sxs[i], 14.2, 4.9], [sxs[i] + sway, 1.5, 4.2], colS, 6);
      S.line([sxs[i] + sway, 1.5, 4.2], [sxs[i] * 0.85, -21.0, 3.6], colS, 6);
      if (hit && sub < 6) {
        const r = [0, 2, 2, 1, 1, 0][sub];
        if (r > 0) S.star([sxs[i], 5.5, 4.8], r, hx("#ff757c"));
      }
    }

    S.end();

    // 周囲へ舞う柔らかな赤い音符と音粒
    const notes = [
      [18, 42, 0, 0, -1],
      [60, 40, 12, 1, 1],
      [20, 28, 24, 1, -1],
      [58, 27, 36, 0, 1]
    ];
    for (const [nx, ny, ph, type, dir] of notes) {
      const u = (t + ph) % 48;
      if (u >= 32) continue;
      const p = u / 32;
      const x = nx + Math.sin(p * Math.PI * 2 + ph) * 1.4 + dir * p * 1.0;
      const y = ny - p * 11;
      S.note(x, y, noteC, noteH, type);
    }
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 48;
      if (u >= 36) continue;
      const p = u / 36;
      const sx = (i % 2 === 0 ? 18 : 61) + Math.sin(p * 6.28 + i) * 1.8;
      const sy = 48 - p * 26;
      S.spark(Math.round(sx), Math.round(sy), 0, noteDot);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chinese_yueqin_lute_iso;
},
function(){
const rockhopper_penguin_iso = (() => {
  // 黄色い冠羽のイワトビペンギン　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), DUST = hx("#dce7f5");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.0, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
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

  const dark = ramp("#3b4e75", 0.56), belly = ramp("#eef4fc", 0.34), crest = ramp("#ffd22e", 0.42);
  const beak = ramp("#f07229", 0.48), foot = ramp("#e87b54", 0.46);
  const eyePal = { K: OUT, R: hx("#d92136"), D: hx("#750d1e"), H: hx("#ff7880"), W: WHITE };

  function build(t, S) {
    // 32コマ：しゃがみ→ジャンプ＆羽ばたき→着地バウンド
    let jumpZ = 0, sqXY = 1, sqZ = 1, flap = 0, footDrop = 0, crestLift = 0;
    if (t < 6) {
      const k = Math.sin(t / 6 * Math.PI);
      sqXY = 1 + 0.08 * k; sqZ = 1 - 0.1 * k; jumpZ = -1.2 * k;
      flap = -0.35 + k * 0.2; crestLift = -1.5 * k;
    } else if (t < 26) {
      const u = (t - 6) / 20, arc = Math.sin(u * Math.PI);
      jumpZ = 7.8 * arc; sqXY = 1 - 0.04 * arc; sqZ = 1 + 0.07 * arc;
      flap = Math.sin(u * Math.PI * 4 - 0.35) * 0.9 + 0.3;
      footDrop = arc * 2.8;
      crestLift = Math.sin(u * Math.PI * 2 + 0.4) * 1.8 + 1.2 * arc;
    } else {
      const k = Math.sin((t - 26) / 6 * Math.PI);
      sqXY = 1 + 0.07 * k; sqZ = 1 - 0.08 * k; jumpZ = -0.9 * k;
      flap = -0.35; crestLift = -1.2 * k;
    }

    const bodyZ = 16.5 * sqZ + jumpZ;
    const headZ = bodyZ + 12.2 * sqZ;

    // 左右の水かき足（正面右寄り+x方向へ開く）
    S.line_(() => {
      for (const side of [-1, 1]) {
        const fx = 2.6, fy = side * 6.8, fz = Math.max(0, 1.5 + jumpZ - footDrop);
        S.rot(mul(Rz(side * 0.28), Ry(footDrop * 0.16)), [0, fy, fz]);
        S.ell(fx, fy, fz, 5.4, 3.3, 1.9, foot);
        S.end();
      }
    });

    // ぽってりした胴体（正面は+x・左から見た白いお腹と紺の背中）
    S.grp(() => {
      S.ell(0, 0, bodyZ, 11.4 * sqXY, 11.8 * sqXY, 14.0 * sqZ, dark, (x, y, z) => {
        if (x > 2.2 && Math.hypot(y * 0.92, (z - (bodyZ - 0.8)) * 0.82) < 9.8 * sqXY) return belly;
        return dark;
      });
      // しっぽのちょこんとした跳ね
      S.ell(-11.0 * sqXY, 0, bodyZ - 8.2 * sqZ, 3.8, 3.2, 2.6, dark);
    });

    // ぱたぱた広がる左右のフリッパー
    for (const side of [-1, 1]) {
      S.line_(() => {
        const sy = side * 10.6 * sqXY, sz = bodyZ + 5.8 * sqZ;
        S.rot(Rx(side * (-0.55 + flap * 0.95)), [0, sy, sz]);
        S.chain([[0, sy, sz], [-0.5, sy + side * 6.8, sz - 5.2], [-1.2, sy + side * 12.8, sz - 8.8]], 3.6, 1.6, dark, null, 1.6);
        S.end();
      });
    }

    // 頭（丸く凛々しい紺色＋白い顎）
    S.grp(() => {
      S.ell(1.4, 0, headZ, 9.8 * sqXY, 9.8 * sqXY, 8.8 * sqZ, dark, (x, y, z) => {
        if (x > 3.8 && z < headZ - 1.5 && Math.abs(y) < 7.5) return belly;
        return dark;
      });
      // 頭頂の逆立つ小羽根
      S.ell(0.2, 0, headZ + 8.6 * sqZ, 3.2, 2.4, 2.6, dark);
      S.ell(3.0, 0.8, headZ + 7.9 * sqZ, 2.3, 1.8, 2.0, dark);
    });

    // 鮮やかな赤い瞳（両側）
    S.stamp([8.8, 5.2, headZ + 0.8], [
      ".KKK.",
      "KWRHK",
      "KRKRK",
      "KDRDK",
      ".KKK."
    ], eyePal, 8);
    S.stamp([8.8, -5.2, headZ + 0.8], [
      ".KKK.",
      "KWRK.",
      "KRKRK",
      "KDRK.",
      ".KKK."
    ], eyePal, 8);

    // 鮮やかな黄色の冠羽（目の上から後ろへ3本跳ねる）
    S.line_(() => {
      for (const side of [-1, 1]) {
        const ey = side * 6.2;
        S.chain([[5.0, ey * 0.72, headZ + 3.6], [0.5, ey * 1.2, headZ + 5.2 + crestLift * 0.25], [-5.5, ey * 1.65, headZ + 7.4 + crestLift * 0.8]], 1.85, 0.9, crest, null, 1.5);
        S.chain([[2.8, ey * 0.95, headZ + 3.6], [-2.8, ey * 1.65, headZ + 4.0 + crestLift * 0.5], [-8.2, ey * 2.05, headZ + 3.6 + crestLift * 0.5]], 1.75, 0.85, crest, null, 1.5);
        S.chain([[1.5, ey * 1.05, headZ + 2.6], [-4.2, ey * 1.55, headZ + 0.8 + crestLift * 0.2]], 1.5, 0.8, crest, null, 1.5);
      }
    });

    // 頼もしい橙色のくちばし
    S.line_(() => {
      S.chain([[9.2, 0, headZ - 0.8], [13.8, 0, headZ - 1.8], [16.5, 0, headZ - 3.6]], 3.6, 1.2, beak, null, 1.3);
    });

    // 跳ね上がりの小さな風粒・キラキラ
    if (t >= 7 && t <= 16) {
      const p = t - 7;
      S.spark(24, 62 - Math.round(p * 0.4), 0, DUST);
      S.spark(56, 60 - Math.round(p * 0.4), 0, DUST);
    }
    if (t >= 12 && t <= 20) {
      const k = Math.abs(t - 16);
      if (k < 3) {
        S.star([-10, 14, headZ + 11], k < 2 ? 2 : 1, hx("#fff06e"));
        S.star([6, -15, headZ + 10], k < 2 ? 1 : 0, hx("#fff06e"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rockhopper_penguin_iso;
},
function(){
const coral_limestone_arch_iso = (() => {
  // 珊瑚石が固まった海辺の穴岩　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), FOAM = hx("#f2fffa");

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
    o.bc = [o.c[0], o.c[1], o.c[2]];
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
    const v3 = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v3);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const v of v3) {
      const sx = OX + K * (v[0] - v[1]), sy = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
      if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, bb: [x0 - 1, x1 + 1, y0 - 1, y1 + 1] });
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const ex of [-a, a]) for (const ey of [-b, b]) for (const ez of [-c, c]) {
        const vx = cx + ex, vy = cy + ey, vz = cz + ez;
        const sx = OX + K * (vx - vy), sy = OY + K * ((vx + vy) * 0.5 - vz);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
        if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: [x0 - 1, x1 + 1, y0 - 1, y1 + 1] });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || FOAM]); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(2, Math.floor(p.bb[0])); xb = Math.min(size - 3, Math.ceil(p.bb[1]));
        ya = Math.max(2, Math.floor(p.bb[2])); yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
      if (q[2] > 0) { put(q[0] + 1, q[1], q[3]); }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const rock = ramp("#dfc299", 0.52), rockDark = ramp("#b8916a", 0.58), rockPore = ramp("#7a583f", 0.55);
  const moss = ramp("#56965e", 0.45), coral = ramp("#f07878", 0.42);
  const water = ramp("#21bfa9", 0.55), foam = [FOAM, FOAM, FOAM, FOAM, FOAM];

  const rockPat = (x, y, z, i, nz) => {
    if (z < 6.4 && nz < 0.85 && (((Math.floor(x * 0.7) + Math.floor(y * 0.7)) & 3) === 0 || z < 4.5)) return moss;
    const strata = Math.sin(z * 0.85 + Math.sin(x * 0.25) * 0.6);
    const pore = (Math.floor(x * 1.1 + 40) * 19 + Math.floor(y * 1.3 + 40) * 31 + Math.floor(z * 1.1) * 43) % 29;
    if (pore === 0 || pore === 1) return rockPore;
    if (strata < -0.58) return rockDark;
    return rock;
  };

  function build(t, S) {
    const ph = t * Math.PI / 24;

    // 珊瑚石灰岩の台座岩礁（中央に穴が貫通・底にエメラルドの潮水）
    S.grp(() => {
      // 前後の低い縁レッジ（潮だまりを抱える）
      S.box(0, 0, 1.8, 22.0, 11.2, 1.8, rockDark, rockPat);
      S.box(-1.5, 9.6, 3.0, 15.0, 2.2, 2.2, rock, rockPat);
      S.box(1.0, -9.8, 2.8, 16.0, 2.0, 2.0, rock, rockPat);
    });

    // エメラルド色の潮水（波穴の底でさらさら揺れる）
    S.line_(() => {
      S.box(0, 0, 3.6 + Math.sin(ph) * 0.35, 19.2, 8.8, 1.5, water, (x, y, z, i, nz) => {
        if (nz > 0.5) {
          const w = Math.sin(x * 0.5 + ph * 2) + Math.cos(y * 0.6 - ph * 2);
          if (Math.abs(y) > 6.8 || Math.abs(x) > 16.8 || w > 1.45) return foam;
          if (w > 0.7) return ramp("#68ebd6", 0.3);
        }
        return water;
      });
    });

    // 左右のごつごつした珊瑚石アーチ柱と上部架橋（中央に丸い波穴が貫通！yprは反時計回りで外向き法線）
    S.grp(() => {
      // 左柱（-x 側・凸多角形 CCW in xz）
      S.ypr(-9.0, 9.0, [
        [-22, 3], [-10, 3], [-11, 8], [-9, 18], [-12, 24], [-19, 17]
      ], rock, rockPat);
      S.ypr(-8.0, 8.0, [
        [-24, 3], [-16, 4], [-18, 18], [-21, 12]
      ], rock, rockPat);
      // 右柱（+x 側・凸多角形 CCW in xz）
      S.ypr(-9.0, 9.0, [
        [10, 3], [22, 3], [19, 18], [12, 24], [8.5, 19], [11, 10]
      ], rock, rockPat);
      S.ypr(-7.8, 7.8, [
        [17, 4], [23, 3], [24, 9], [20, 15]
      ], rock, rockPat);
      // アーチ頂上の橋岩（3つの凸ブロックで丸い天井を作り、中央の穴をくっきり開ける！）
      S.ypr(-8.4, 8.4, [
        [-15, 20], [-8.5, 22], [-5, 24.5], [-6, 31], [-12, 28]
      ], rock, rockPat);
      S.ypr(-8.4, 8.4, [
        [-6.5, 24.2], [6.5, 24.2], [8.0, 30.2], [0, 32.5], [-8.0, 30.2]
      ], rock, rockPat);
      S.ypr(-8.4, 8.4, [
        [8.5, 22], [15, 20], [12, 28], [6, 31], [5, 24.5]
      ], rock, rockPat);
      // 頂上のごつごつとした珊瑚岩のこぶ
      S.ell(-5.5, 0.5, 31.0, 6.0, 5.8, 3.4, rock, rockPat);
      S.ell(5.5, -1.0, 30.0, 5.6, 5.0, 3.0, rock, rockPat);
      S.ell(-16.5, 2.0, 19.0, 4.5, 5.2, 3.5, rock, rockPat);
    });

    // 岩の肩にちょこんと育つ小さなピンク珊瑚の小枝
    S.line_(() => {
      S.ell(-14, 1.5, 27.5, 2.0, 1.8, 2.8, coral);
      S.ell(-16, 2.6, 26.5, 1.5, 1.3, 2.1, coral);
      S.ell(14.5, -1.8, 26.5, 2.1, 1.8, 2.7, coral);
      S.ell(16.6, -2.5, 25.4, 1.4, 1.3, 2.0, coral);
    });

    // 水面のキラキラ光粒と小さな跳ね水滴
    const s1 = S.scr(-4 + Math.sin(ph) * 4, Math.cos(ph) * 2.5, 5.5);
    S.spark(s1[0], s1[1], (t % 24 < 12) ? 1 : 0, FOAM);
    if (t % 16 < 9) {
      const s2 = S.scr(5 + Math.cos(ph) * 3, -1, 6.8 + Math.abs(Math.sin(ph * 2)) * 2.0);
      S.spark(s2[0], s2[1], 0, WHITE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return coral_limestone_arch_iso;
},
function(){
const electric_boot_hose_dryer_iso = (() => {
  // 二股ノズルの長靴用温風乾燥機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.6, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          const rib = (j % 2 === 0) ? r + 0.65 : r - 0.35;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, rib, rib, rib * 0.92, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    wind(x, y, c) { sparks.push([Math.round(x), Math.round(y), c]); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const cream = ramp("#ebe0cd", 0.42), creamD = ramp("#cec0aa", 0.48), blue = ramp("#3b7ecc", 0.52);
  const dark = ramp("#4a3f47", 0.52), warm = ramp("#f78d2a", 0.42), warmHi = flat("#fff2a3");
  const wA = hx("#ffbe5c"), wB = hx("#ffa047"), wC = hx("#fff2c2");

  function drawHose(bx, by, ox, oy, t, side) {
    const sway = Math.sin(t * Math.PI / 12 + side) * 0.9;
    // 本体の差し込みリング
    S.cyl(bx, by, 19.2, 21.8, 4.8, 4.4, blue);
    // 蛇腹の青い伸縮ホース
    const pts = [
      [bx, by, 21.5],
      [bx + ox * 0.85 + sway * 0.5, by + oy * 0.85, 27.5],
      [bx + ox * 1.15 + sway, by + oy * 1.15, 34.5]
    ];
    S.chain(pts, 3.6, 3.4, (u, j) => j % 2 === 0 ? blue : ramp("#285fa3", 0.55), null, 2.0);
    // 先端の二股ノズル（内側から温かな橙色が覗く）
    const nx = pts[2][0], ny = pts[2][1];
    S.tube(nx, ny, 33.8, 37.8, 4.0, 5.2, 1.3, 35.2, blue, (x, y, z, hin) => hin ? warm : blue);

    // ふわりと吹き出す温かな橙色の風線（炎っぽくない軽やかな曲線リボン）
    const ns = S.scr(nx, ny, 39.2);
    for (let strand = -1; strand <= 1; strand++) {
      const off = (t + (side > 0 ? 8 : 0) + (strand + 1) * 8) % 24;
      const p = off / 24;
      const len = strand === 0 ? 8 : 6;
      const y0 = ns[1] - 2 - p * 8;
      for (let k = 0; k < len; k++) {
        const u = k / len;
        if (u > 0.85 && p > 0.78) continue;
        const wx = ns[0] + strand * (4.0 + p * 1.5) + Math.sin(u * 2.6 - t * Math.PI / 12 + strand * 1.5) * (1.4 + u * 0.9);
        const wy = y0 - k * 1.15;
        S.wind(wx, wy, u < 0.25 ? wC : u < 0.65 ? wA : wB);
      }
    }
  }

  function build(t, S) {
    const ledOn = Math.sin(t * Math.PI / 12) > -0.25;

    // ゴム脚4つ
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      S.box(sx * 10.5, sy * 7.2, 1.2, 2.4, 2.0, 1.2, dark);
    }

    // クリーム色のコンパクトな乾燥機本体
    S.box(0, 0, 10.8, 14.5, 10.5, 8.8, cream, (x, y, z, i, nz) => {
      // 前左面(+y)の操作パネル・吸気スリット
      if (y > 10.3 && Math.abs(x) < 11.8 && z > 4.6 && z < 16.2) {
        if (x < -1.5 && z > 6.8 && z < 14.2 && (Math.floor(z * 1.1) % 2 === 0)) return dark;
        if (x > 6.5 && x < 9.5 && z > 12.2 && z < 14.8) return ledOn ? warmHi : warm;
        return creamD;
      }
      // 右側面(+x)の控えめなライン
      if (x > 14.3 && z > 7.5 && z < 12.5 && Math.abs(y) < 6.0 && (Math.floor(z) % 2 === 0)) return creamD;
      return cream;
    });

    // 正面の丸いタイマーダイヤル（前左面 +y に立体的に飛び出す）
    S.line_(() => {
      S.ell(3.5, 10.8, 9.8, 3.6, 1.4, 3.6, creamD);
      S.ell(3.5, 11.4, 9.8, 2.1, 1.0, 2.1, blue);
      // 上部キャリーハンドル
      S.grp(() => {
        S.box(-1.5, -2.5, 22.8, 1.0, 4.5, 1.2, cream);
        S.box(-1.5, -6.5, 20.6, 1.0, 1.1, 2.6, cream);
        S.box(-1.5, 1.5, 20.6, 1.0, 1.1, 2.6, cream);
      });
    });

    // 二股の青い伸縮ホース＆温風ノズル
    drawHose(-6.5, 4.5, -6.8, 5.2, t, 0);
    drawHose(6.8, -4.0, 7.2, -5.0, t, 2.2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_boot_hose_dryer_iso;
},
function(){
const tin_windup_penguin_ski_iso = (() => {
  // スキーを滑るブリキのペンギン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 56, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SNOW = hx("#edf6ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.5, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0], s[1], s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 4 : tol]); },
    spark(x, y, c) { sparks.push([Math.round(x), Math.round(y), c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const tin = ramp("#2e73cc", 0.52), tinHi = ramp("#5b9ff0", 0.3), belly = ramp("#eff5fc", 0.3);
  const scarf = ramp("#e03e44", 0.48), scarfS = ramp("#ff857d", 0.35);
  const ski = ramp("#f0c224", 0.45), gold = ramp("#e8b435", 0.48), beak = ramp("#f58833", 0.46);
  const eyePal = { K: OUT, W: WHITE, B: hx("#8dc4ff") };

  function build(t, S) {
    const ph = t * Math.PI / 12;
    const stride = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * 1.1;
    const keyAng = t * Math.PI / 8;

    // 黄色いスキー板2本（左右交互にスライド）
    for (const [side, dir] of [[-1, -1], [1, 1]]) {
      const sy = side * 6.8;
      const sx = stride * 3.8 * dir;
      S.grp(() => {
        S.box(sx, sy, 1.5, 16.5, 2.3, 1.0, ski);
        // 反り上がるスキー先端
        S.chain([[sx + 15.5, sy, 1.8], [sx + 20.5, sy, 5.2]], 2.1, 1.5, ski, null, 1.8);
        // ビンディング金具
        S.box(sx + 0.5, sy, 2.8, 3.8, 2.5, 0.9, tin);
      });
      // ブリキ脚
      S.box(sx, sy, 5.0 + bob * 0.4, 2.2, 2.0, 2.5, beak);
    }

    // ブリキ胴体（光沢ある青＋白いお腹＋継ぎ目）
    const bodyZ = 16.5 + bob;
    S.grp(() => {
      S.ell(0, 0, bodyZ, 10.6, 10.2, 11.2, tin, (x, y, z) => {
        if (x > 2.0 && Math.hypot(y, (z - bodyZ) * 0.9) < 8.4) return belly;
        if (Math.abs(x + 1.5) < 0.65) return ramp("#153063", 0.5);
        if (x < -4.2 && y > 3.5 && z > bodyZ + 2.0 && z < bodyZ + 6.5) return tinHi;
        return tin;
      });
    });

    // 背中の真鍮ぜんまいねじ（くるくる回転。大きくはっきり見せる）
    S.line_(() => {
      S.rot(Rx(keyAng), [-10, 0, bodyZ - 2.5]);
      S.box(-14.0, 0, bodyZ - 2.5, 4.2, 1.3, 1.3, gold);
      S.ell(-19.5, 0, bodyZ + 1.8, 1.3, 3.0, 3.8, gold);
      S.ell(-19.5, 0, bodyZ - 6.8, 1.3, 3.0, 3.8, gold);
      S.end();
    });

    // 首に巻いた赤いマフラーとなびく端
    S.line_(() => {
      S.ell(0.5, 0, bodyZ + 10.2, 10.2, 9.6, 2.8, scarf, (x) => (Math.floor(x + 20) % 5 < 2) ? scarfS : scarf);
      const w = Math.sin(ph * 1.5) * 2.2;
      S.chain([[-7.8, 4.2, bodyZ + 9.2], [-15.0, 7.2 + w * 0.5, bodyZ + 7.2 + w], [-20.5, 9.0 + w, bodyZ + 4.5 + w]], 2.6, 1.9, scarf, (x) => (Math.floor(x + 30) % 5 < 2) ? scarfS : scarf, 1.8);
    });

    // 頭と白い頬・丸いブリキ瞳・くちばし
    const headZ = bodyZ + 17.5;
    S.grp(() => {
      S.ell(1.4, 0, headZ, 8.6, 8.4, 7.8, tin, (x, y, z) => {
        if (x > 3.2 && z < headZ + 0.5 && Math.hypot(y, z - (headZ - 2.2)) < 6.4) return belly;
        if (x < -1.8 && y > 3.0 && z > headZ + 2.8) return tinHi;
        return tin;
      });
    });
    S.stamp([8.0, 4.6, headZ + 0.6], [".KK.", "KWKK", "KBKK", ".KK."], eyePal, 8);
    S.stamp([8.0, -4.6, headZ + 0.6], [".KK.", "KWKK", "KBKK", ".KK."], eyePal, 8);
    S.line_(() => {
      S.chain([[8.8, 0, headZ - 0.8], [14.8, 0, headZ - 2.4]], 3.0, 1.0, beak, null, 1.4);
    });

    // 左右のブリキ翼と細いスキーストック
    for (const side of [-1, 1]) {
      const sw = stride * 2.8 * side;
      S.line_(() => {
        S.chain([[0, side * 9.8, bodyZ + 4.0], [-1.5 + sw, side * 12.2, bodyZ - 3.5]], 3.2, 2.0, tin, null, 1.8);
      });
      S.line([-1.5 + sw, side * 12.6, bodyZ - 2.5], [-10.0 + sw * 1.4, side * 13.8, 3.0], hx("#dce7f5"), 5);
    }

    // 滑走後の小さな雪しぶき粒
    const s = t % 12;
    if (s < 8) {
      const p1 = S.scr(-18 - s * 0.6, 5, 3 + s * 0.8);
      const p2 = S.scr(-16 - s * 0.4, -6, 2 + s * 0.6);
      S.spark(p1[0], p1[1], SNOW);
      S.spark(p2[0], p2[1], hx("#d8e6f2"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tin_windup_penguin_ski_iso;
}
]);
