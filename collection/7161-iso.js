window.pixelBatch("7161-iso",[
function(){
const brass_soprano_sax_iso = (() => {
  // 真っ直ぐ伸びる金のソプラノサックス　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41, K = 0.87;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 22, 42], L = [255, 250, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffef4"), NOTE_C = hx("#ffdc3c"), NOTE_H = hx("#fff7b2");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], notes = [], sparks = [], curM = null, curT = null;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    note(p, kind, sz) { const s = scr(p[0], p[1], p[2]); notes.push([s[0], s[1], kind, sz]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
              hnx = -wx / l; hny = -wy / l; hnz = 0.2;
            }
          }
        }
      } else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
    prims = []; notes = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    // 音粒（丸と小さな八分音符）を輪郭付きで描く
    for (const [nx, ny, kind, sz] of notes) {
      const paint = (x, y, c) => {
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) return;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const j = (y + dy) * size + (x + dx);
          if (!buf[j]) buf[j] = OUT;
        }
        buf[y * size + x] = c;
      };
      if (kind === 0) {
        for (let dy = -sz; dy <= sz; dy++) for (let dx = -sz; dx <= sz; dx++) {
          if (dx * dx + dy * dy <= sz * sz + 0.5) paint(nx + dx, ny + dy, (dx < 0 && dy < 0) ? NOTE_H : NOTE_C);
        }
      } else {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) {
          if (dx * dx + dy * dy * 2 <= 4) paint(nx + dx, ny + dy + 2, dy < 0 ? NOTE_H : NOTE_C);
        }
        for (let k = -4; k <= 2; k++) paint(nx + 1, ny + k, NOTE_C);
        paint(nx + 2, ny - 3, NOTE_H); paint(nx + 3, ny - 2, NOTE_C); paint(nx + 3, ny - 1, NOTE_C);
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

  const BRASS = ramp("#dfb03b", 0.52);
  const BRASS_HI = ramp("#f7d662", 0.35);
  const BORE = ramp("#3b1d14", 0.65);
  const EBON = ramp("#2c2940", 0.55);
  const CORK = ramp("#ad6f3c", 0.52);
  const PEARL = ramp("#e8f0fc", 0.25);

  function build(t) {
    const a = t * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) * 1.4;
    const sheenZ = -20 + ((t % 24) / 24) * 44;

    // 管体の向き：左下マウスピース -> 右上フレアベル
    const M = mul(Rz(-0.78), Ry(0.92));
    S.grp(() => {
      S.rot(M, [0, 0, 0], [0, 0, bob]);

      // マウスピース＋リガチャー＋コルク
      S.cyl(0, 0, -28.0, -21.0, 1.5, 2.35, EBON);
      S.cyl(0, 0, -22.2, -20.2, 2.65, 2.75, BRASS_HI);
      S.cyl(0, 0, -20.2, -16.8, 2.3, 2.45, CORK);

      // 直管メインボディ（ゆっくり広がるテーパー＋光沢バンド）
      const bodyPat = (x, y, z) => Math.abs(z - sheenZ) < 2.2 ? BRASS_HI : BRASS;
      S.cyl(0, 0, -16.8, 12.0, 2.4, 4.4, BRASS, bodyPat);

      // 朝顔状に大きく開くベル＋暗い内腔
      S.cyl(0, 0, 11.8, 19.5, 4.4, 7.6, BRASS, bodyPat);
      S.tube(0, 0, 19.0, 24.5, 7.5, 10.6, 1.6, 19.2, BRASS, (x, y, z, hin) => hin ? BORE : (z > 22.8 ? BRASS_HI : BRASS));

      // サイド連動キーロッド
      S.cyl(4.2, -1.6, -12.0, 12.0, 0.75, 0.75, BRASS_HI);
      S.cyl(-4.2, 1.2, -8.0, 9.0, 0.7, 0.7, BRASS);

      // 6個のキーボタン＋白い真珠母インレイ（順に軽く押される！）
      const keysZ = [-11.5, -7.2, -2.9, 1.8, 6.2, 10.4];
      keysZ.forEach((kz, i) => {
        const press = ((Math.floor(t / 6) + i) % 6 === 0) ? 0.75 : 0;
        const kr = 2.4 + (kz + 17) * 0.068;
        S.ell(0, kr + 1.0 - press, kz, 2.15, 1.3, 2.15, BRASS_HI);
        S.ell(0, kr + 1.55 - press, kz, 1.15, 0.75, 1.15, PEARL);
      });
      // 親指フック
      S.ell(0, -4.4, 2.0, 1.5, 1.8, 2.0, BRASS_HI);

      S.end();
    }, true);

    // ベルから軽やかに飛び出す明るい黄色の音粒たち
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % N) / 34;
      if (u >= 1.0) continue;
      const np = [16 + u * 10, -14 - u * 8 + Math.sin(u * Math.PI * 2 + i) * 2.0, 16 + u * 12];
      S.note(np, i % 2, u < 0.25 ? 1 : (u < 0.7 ? 2 : 1));
    }
    const tw1 = (t - 10 + N) % N;
    if (tw1 < 8) S.star([12, -10, 16 + bob], [0, 1, 2, 3, 2, 1, 0, 0][tw1], NOTE_C);
    const tw2 = (t - 30 + N) % N;
    if (tw2 < 8) S.star([-2, 2, 0 + bob], [0, 1, 2, 2, 1, 0, 0, 0][tw2], NOTE_C);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_soprano_sax_iso;
},
function(){
const bushbaby_galago_leap_iso = (() => {
  // まんまる瞳のショウガラゴ　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 28, 52], L = [255, 252, 244];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SHD = hx("#8f94b0"), DUST = hx("#ece8f2"), DUSTL = hx("#a19cb5");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], shadows = [], puffs = [], curM = null, curT = null;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.2, Math.min(r0, r1) * 0.72)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      }, true);
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 10), rows, pal]); },
    shadow(rx, ry) { shadows.push([OX, OY + 5, rx, ry]); },
    puff(p) { const s = scr(p[0], p[1], p[2]); puffs.push([s[0], s[1]]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; stamps = []; shadows = []; puffs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 接地影（背景なし・本体より後ろの床面のみ）
    for (const [scx, scy, rx, ry] of shadows) {
      for (let y = Math.floor(scy - ry); y <= Math.ceil(scy + ry); y++) {
        for (let x = Math.floor(scx - rx); x <= Math.ceil(scx + rx); x++) {
          if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
          const u = (x - scx) / rx, v = (y - scy) / ry;
          if (u * u + v * v <= 1 && !col[y * size + x]) buf[y * size + x] = SHD;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    for (const [px0, py0] of puffs) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!buf[(py0 + dy) * size + (px0 + dx)]) put(px0 + dx, py0 + dy, DUSTL);
      }
      put(px0, py0, DUST);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const FUR = ramp("#9592ad", 0.48);
  const FUR_D = ramp("#74718a", 0.50);
  const CREAM = ramp("#e8e2df", 0.28);
  const EAR_IN = ramp("#e2a5b0", 0.32);
  const PAW = ramp("#b48f97", 0.42);
  const EYE_PAL = {
    D: hx("#6e320c"), A: hx("#c8741a"), G: hx("#f2aa30"), Y: hx("#ffe070"),
    K: OUT, W: WHITE, N: hx("#d47886"), P: hx("#96505e")
  };

  function build(t) {
    const a = t * Math.PI * 2 / N;
    let jump = 0, sq = 0;
    if (t < 8) { const u = t / 8; sq = Math.sin(u * Math.PI) * 0.14; jump = -sq * 7; }
    else if (t < 32) { const u = (t - 8) / 24; jump = Math.sin(u * Math.PI) * 11; sq = -Math.sin(u * Math.PI) * 0.08; }
    else if (t < 40) { const u = (t - 32) / 8; sq = Math.sin(u * Math.PI) * 0.11; jump = -sq * 5; }

    S.shadow(Math.max(6, 15 - jump * 0.5), Math.max(3, 6 - jump * 0.2));
    if (t >= 31 && t < 40) {
      const dt = (t - 31) / 9;
      S.puff([-10 - dt * 6, 4 + dt * 4, 2 + Math.sin(dt * Math.PI) * 2.5]);
      S.puff([10 + dt * 6, -4 - dt * 4, 2 + Math.sin(dt * Math.PI) * 2.5]);
    }

    const zBase = 10 + jump;
    const earL = Math.sin(a * 2 + 0.3) * 0.28;
    const earR = Math.sin(a * 2 + 1.8) * 0.28;
    const wag = Math.sin(a * 2 - 0.5) * 4.5;

    // 1. 長くふわふわのS字カーブしっぽ
    const tPts = [];
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      tPts.push([
        6 + Math.sin(u * 2.4) * 20,
        -4 - u * 10 + Math.sin(u * 4.5 + a) * 2.6 + wag * u * 0.45,
        zBase - 2 + Math.pow(u, 0.85) * 25 + Math.sin(u * 3.1) * 3.2
      ]);
    }
    S.chain(tPts, 2.9, 4.0, u => u > 0.86 ? FUR_D : FUR);
    S.ball(tPts[9], 3.7, CREAM);

    // 2. 後ろ足＋前足
    const str = Math.max(0, jump) * 0.35;
    S.ell(6 + str, -2, zBase - 4 - str * 0.6, 4.4, 4.2, 5.8, FUR);
    S.ell(4 + str, -4, zBase - 8.5 - str * 0.6, 3.2, 2.4, 1.8, PAW);
    S.ell(-5, 4, zBase - 3.5, 4.6, 4.5, 5.2, FUR);
    S.ell(-7, 7, zBase - 8.0, 3.4, 2.4, 1.9, PAW);

    // 3. 胴体＋クリーム色のお腹
    S.ell(0, 0, zBase, 9.2 + sq * 8, 8.8 + sq * 6, 9.8 - sq * 8, FUR, (x, y, z) => {
      if (y > 2.2 && Math.abs(x) < 6.0 && z < zBase + 6) return CREAM;
      return FUR;
    });
    // 可愛い前手
    S.ell(-6.5, 6.2, zBase + 2.5, 2.5, 2.5, 2.3, PAW);
    S.ell(1.5, 7.6, zBase + 2.5, 2.5, 2.5, 2.3, PAW);

    // 4. 大きな頭＋眉間の白筋
    const hx0 = -3.0, hy0 = 3.0, hz0 = zBase + 13.5;
    S.ell(hx0, hy0, hz0, 10.6 + sq * 5, 9.8 + sq * 5, 9.2 - sq * 4, FUR, (x, y, z) => {
      const u = x - hx0, v = z - hz0;
      if (y > hy0 + 2 && Math.abs(u) < 2.2 && v > -3 && v < 6.5) return CREAM;
      if (y > hy0 + 2 && v < -2 && Math.abs(u) < 6.5) return CREAM;
      return FUR;
    });

    // 5. くるりと動く大きな耳（左右両方とも愛らしく見える配置！）
    S.grp(() => {
      S.rot(mul(Rz(-0.28), Rx(0.28 + earL)), [hx0 - 6.8, hy0, hz0 + 6.0]);
      S.ell(hx0 - 8.2, hy0 + 0.5, hz0 + 12.2, 4.5, 2.8, 7.6, FUR, (x, y) => y > hy0 - 0.1 ? EAR_IN : FUR);
      S.end();
    }, true);
    S.grp(() => {
      S.rot(mul(Rz(0.25), Ry(0.22 + earR)), [hx0 + 5.8, hy0 + 1.5, hz0 + 6.0]);
      S.ell(hx0 + 7.2, hy0 + 2.2, hz0 + 12.2, 4.5, 2.8, 7.4, FUR, (x, y) => y > hy0 + 1.4 ? EAR_IN : FUR);
      S.end();
    }, true);

    // 6. まんまる大きな琥珀色の瞳＋ピンクの鼻＆微笑み口！
    S.stamp([hx0 - 3.8, hy0 + 8.6, hz0 + 0.5], [
      ".DAGD.....DAGD.",
      "DWKKGD...DWKKGD",
      "AKKKAG...AKKKAG",
      "AKKKYG...AKKKYG",
      ".GYWY.....GYWY.",
      "......NNN......",
      ".....P...P....."
    ], EYE_PAL, 14);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bushbaby_galago_leap_iso;
},
function(){
const wooden_stamp_carousel_iso = (() => {
  // 回転する木製ハンコ立てツリー　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 44], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  const WOOD = ramp("#965c32", 0.52);
  const WOOD_D = ramp("#6e3f22", 0.55);
  const BRASS = ramp("#dfa934", 0.48);
  const RUB = ramp("#cf6c6e", 0.42);
  const CAPS = [
    ramp("#d63a48", 0.48), ramp("#2e9eb2", 0.46), ramp("#d69828", 0.46), ramp("#4864c8", 0.48),
    ramp("#42a65a", 0.46), ramp("#d8567e", 0.46), ramp("#8654ba", 0.48), ramp("#df722e", 0.48)
  ];

  function build(t) {
    const a = t * Math.PI * 2 / N;

    // 1. 円形の木製台座（段付き年輪テクスチャ＋真鍮リング座）
    S.cyl(0, 0, -2.5, 2.2, 20.5, 19.6, WOOD, (x, y, z, nz) => {
      if (nz > 0.5) return Math.sin(Math.hypot(x, y) * 1.1) > 0.4 ? WOOD_D : WOOD;
      return WOOD_D;
    });
    S.cyl(0, 0, 2.2, 4.4, 7.2, 6.2, BRASS);

    // 2. 中央のろくろ挽き木製支柱＋真鍮カラー＋どんぐりノブ
    S.cyl(0, 0, 4.4, 41.0, 3.0, 2.7, WOOD, (x, y, z) => {
      if ((z > 10 && z < 12.2) || (z > 28 && z < 30.2) || (z > 36 && z < 38.2)) return BRASS;
      return WOOD;
    });
    S.ell(0, 0, 21.0, 4.2, 4.2, 3.4, WOOD);
    S.cyl(0, 0, 40.5, 43.0, 3.8, 2.2, BRASS);
    S.ball([0, 0, 45.2], 3.8, BRASS);

    // 3. 回転する上部木製ホイール＆8本のスポーク＆8個のカラフルな四角スタンプ！
    S.cyl(0, 0, 32.0, 35.0, 19.8, 19.8, WOOD, (x, y) => {
      const r = Math.hypot(x, y);
      if (r < 16.0) return null; // 中空リング！
      return Math.abs(r - 18.0) < 0.65 ? WOOD_D : WOOD;
    });
    // 真鍮ハブキャップ
    S.cyl(0, 0, 32.4, 35.4, 5.4, 5.4, BRASS);

    for (let i = 0; i < 8; i++) {
      const ang = a + i * Math.PI / 4;
      const sx = Math.cos(ang) * 18.0, sy = Math.sin(ang) * 18.0;
      S.grp(() => {
        // スポーク棒（回転なしワールド座標の高速球並び）
        S.ball([Math.cos(ang) * 8.5, Math.sin(ang) * 8.5, 33.4], 1.1, WOOD);
        S.ball([Math.cos(ang) * 12.0, Math.sin(ang) * 12.0, 33.4], 1.1, WOOD);
        S.ball([Math.cos(ang) * 15.2, Math.sin(ang) * 15.2, 33.4], 1.1, WOOD);
        // 真鍮の掛けフック棒＋カラフルな四角木製ハンコ（ワールド座標で超高速！）
        S.cyl(sx, sy, 26.2, 32.0, 0.85, 0.85, BRASS);
        S.ell(sx, sy, 25.0, 2.6, 2.6, 2.2, CAPS[i]);
        S.box(sx, sy, 19.6, 3.2, 3.2, 3.2, WOOD, (x, y, z) => (z > 21.8 && z < 22.6) ? WOOD_D : WOOD);
        S.box(sx, sy, 15.5, 3.2, 3.2, 1.0, RUB);
      }, true);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_stamp_carousel_iso;
},
function(){
const frost_heave_soil_step_iso = (() => {
  // 霜柱が土を持ち上げる冬の小段　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 28, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#211b2a"), WHITE = hx("#ffffff"), DAWN_C = hx("#ffe2b8");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  const SOIL = ramp("#4a362c", 0.55);
  const SOIL_D = ramp("#33241f", 0.55);
  const PEB = ramp("#8b889c", 0.45);
  const MOSS = ramp("#827544", 0.45);
  const ICE = ramp("#d2ecfc", 0.34);
  const ICE_D = ramp("#91c5eb", 0.40);
  const DAWN = ramp("#fff1cf", 0.16);
  const SNOW = ramp("#f2fbff", 0.20);

  function soilPat(x, y, z, nz) {
    const h = (((x * 7 + y * 13 + z * 19) | 0) & 15);
    if (nz < 0.4 && h === 3) return PEB;
    if (h < 4) return SOIL_D;
    return SOIL;
  }

  const M_LEFT = Rx(0.06), M_RIGHT = Ry(-0.08);
  function build(t) {
    const a = t * Math.PI * 2 / N;
    const heave = (0.5 - 0.5 * Math.cos(a)) * 3.8;
    const sweep = -18 + (t % 32) * 1.3;
    const hTop = 14.0 + heave;
    const topZ = 7.5 + hTop + 3.2;

    // 1. 押し上げられて割れた上の黒土塊（手前から先に描画して奥の計算を省く！）
    const capPat = (x, y, z, nz) => {
      if (nz > 0.55) {
        const edge = x < -13 || x > 13 || y < -13 || y > 13;
        const p = (((x * 0.35 + y * 0.25) | 0) ^ ((y * 0.4 - x * 0.2) | 0)) & 7;
        return (p >= 6 || (edge && p >= 3)) ? SNOW : soilPat(x, y, z, nz);
      }
      return soilPat(x, y, z, nz);
    };
    S.grp(() => {
      S.rot(M_LEFT, [-8, 1, topZ]);
      S.box(-8.8, 1.0, topZ, 10.6, 17.8, 3.6, SOIL, capPat);
      S.ell(-13, 6, topZ + 4.2, 3.2, 2.2, 1.5, MOSS);
      S.end();
    }, true);
    S.grp(() => {
      S.rot(M_RIGHT, [10, -1, topZ + 1.4]);
      S.box(9.8, -1.5, topZ + 1.4, 9.6, 17.4, 3.4, SOIL, capPat);
      S.ell(13, -7, topZ + 5.2, 2.6, 2.8, 1.5, MOSS);
      S.end();
    }, true);
    // 割れ目から落ちかけの小さな土粒
    S.ell(0.5, 13.5, topZ - 3.0, 2.0, 1.8, 1.6, SOIL);

    // 2. ぎっしり押し上げる真っ白な氷の針束（霜柱 — 垂直クリスタル陰影で高速・鮮明！）
    S.box(0, 0, 7.5 + hTop * 0.5, 17.8, 17.8, hTop * 0.5, ICE, (x, y) => {
      const sd = x - y - sweep;
      if (sd > -2.4 && sd < 2.4) return DAWN;
      const u = ((x > y ? y : x) + 40) % 3.0;
      return u < 0.9 ? ICE_D : (u > 2.2 ? SNOW : ICE);
    });

    // 3. 下層の濃い黒土ベースブロック
    S.box(0, 0, 3.0, 19.5, 19.5, 4.5, SOIL, (x, y, z, nz) => {
      if (nz > 0.5) return SOIL_D;
      return soilPat(x, y, z, nz);
    });
    // 断面の小石アクセント
    S.ell(-11, 19.2, 3.0, 2.2, 1.0, 1.6, PEB);
    S.ell(19.2, 6.0, 2.4, 1.0, 2.4, 1.6, PEB);

    // 4. 朝日を受けてきらきら光る氷針の星きらめき
    const s1 = (t - 2 + N) % N;
    if (s1 < 10) S.star([-10, 19, 14 + heave * 0.5], [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][s1], DAWN_C);
    const s2 = (t - 18 + N) % N;
    if (s2 < 10) S.star([4, 19, 16 + heave * 0.5], [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][s2], DAWN_C);
    const s3 = (t - 34 + N) % N;
    if (s3 < 10) S.star([19, 2, 15 + heave * 0.5], [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][s3], DAWN_C);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return frost_heave_soil_step_iso;
},
function(){
const frost_icicle_ring_fx_iso = (() => {
  // 地面から突き立つ氷牙の輪陣　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 48, 128], L = [245, 253, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.42), mix(b, L, 0.85)].map(pack);
  }
  const OUT = hx("#1c1c3d"), WHITE = hx("#ffffff"), RUNE_C = hx("#5cc0f5"), RUNE_HI = hx("#c2f0ff"), RUNE_D = hx("#266eb5");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], shards = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    shard(p, r) { const s = scr(p[0], p[1], p[2]); shards.push([s[0], s[1], r]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.82 ? 4 : l > 0.45 ? 3 : l > 0.08 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let s;
    if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
    else {
      if (sb < lo) return false; s = sb;
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; shards = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [sx, sy, r] of shards) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) {
          for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const j = (sy + dy + ey) * size + (sx + dx + ex);
            if (j >= 0 && j < len && !buf[j]) put(sx + dx + ex, sy + dy + ey, RUNE_D);
          }
          put(sx + dx, sy + dy, dy < 0 ? WHITE : RUNE_HI);
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const ICE = ramp("#5ab9f2", 0.48);
  const ICE_HI = ramp("#a6e4ff", 0.25);

  function build(t) {
    const a = t * Math.PI * 2 / N;

    // 1. 地面の冷気ルーン輪陣（円盤ではなく中空リング＋放射霜星！）
    S.cyl(0, 0, -1.6, 0.3, 21.8, 21.2, ICE, (x, y) => {
      const r = Math.hypot(x, y);
      const ang = Math.atan2(y, x);
      const onOuter = r > 17.6 && r < 21.0;
      const onInner = r > 10.2 && r < 12.6;
      const onStar = r < 9.8 && Math.abs(Math.sin(ang * 4 - a)) < 0.28;
      if (!onOuter && !onInner && !onStar) return null;
      return Math.sin(ang * 4 - a * 2) > 0.25 ? ICE_HI : ICE;
    });

    // 2. 円形に並んだ8本の鋭い水色氷牙（順に下からシュッと突き上がる！）
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 4;
      const bx = Math.cos(ang) * 16.5, by = Math.sin(ang) * 16.5;
      const ph = ((t + (7 - i) * 6) % N) / N;
      let g = 0.28;
      if (ph < 0.14) { const u = ph / 0.14; g = 0.22 + 0.78 * (1 - Math.pow(1 - u, 3)); }
      else if (ph < 0.62) g = 1.0 - (ph - 0.14) * 0.08;
      else if (ph < 0.86) { const u = (ph - 0.62) / 0.24; g = 0.96 * (1 - u * u * 0.78); }
      const h = 7.0 + g * 24.0;
      const r0 = 2.6 + g * 2.2;
      const glint = ph >= 0.12 && ph < 0.34;
      S.grp(() => {
        S.rot(mul(Rz(ang), Ry(0.20)), [bx, by, 0]);
        S.cyl(bx, by, 0, h, r0, 0.35, glint ? ICE_HI : ICE);
        if (h > 16) S.cyl(bx + 2.5, by - 1.5, 0, h * 0.38, 1.8, 0.2, ICE);
        S.end();
      }, true);

      // 突き上がり瞬間に弾け散る白い冷気粒・氷片
      if (ph >= 0.04 && ph < 0.30) {
        const bt = (ph - 0.04) / 0.26;
        S.shard([bx + Math.cos(ang) * bt * 5.0, by + Math.sin(ang) * bt * 5.0, 10 + bt * 14 - bt * bt * 8], bt < 0.5 ? 2 : 1);
        S.shard([bx - Math.sin(ang) * (2.5 + bt * 3), by + Math.cos(ang) * (2.5 + bt * 3), h * 0.75 + bt * 6], 1);
      }
    }

    // 3. 外周をふわふわ舞う冷気細粒
    for (let i = 0; i < 6; i++) {
      const ang = a + i * Math.PI / 3;
      S.shard([Math.cos(ang) * 20.5, Math.sin(ang) * 20.5, 16 + (i % 2) * 8 + Math.sin(a * 2 + i) * 2], 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return frost_icicle_ring_fx_iso;
},
function(){
const scarlet_chanterelle_duo_iso = (() => {
  // ひだ模様が美しいアンズタケ　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 61, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 22, 32], L = [255, 248, 200];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#2b1718"), WHITE = hx("#ffffff"), DEW_HI = hx("#7ee0ff"), SPORE = hx("#ffe878");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], dots = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
    prims = []; sparks = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [dx, dy, c] of dots) {
      put(dx, dy, c);
      if (!buf[dy * size + dx - 1]) put(dx - 1, dy, OUT);
      if (!buf[dy * size + dx + 1]) put(dx + 1, dy, OUT);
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

  const CAP = ramp("#f59a1e", 0.50);
  const CAP_D = ramp("#b84b14", 0.52);
  const CAP_HI = ramp("#ffd04a", 0.35);
  const STEM = ramp("#ef9828", 0.48);
  const GILL = ramp("#8f3412", 0.55);
  const MOSS = ramp("#56963a", 0.50);
  const MOSS_D = ramp("#3b6b28", 0.52);
  const DEW = ramp("#72d4fc", 0.32);

  function chanterelle(cx, cy, h, rStem, rCap, lean, sway, phase, hasDew, t) {
    S.grp(() => {
      S.rot(Rx(sway), [cx, cy, 2.5]);
      // 1. 太い柄（下部）
      S.cyl(cx, cy, 2.0, h * 0.52, rStem, rStem * 1.15, STEM);
      // 2. 漏斗形へ広がる垂生ひだのトランペット部分（二叉ひだの縦縞！）
      S.cyl(cx, cy, h * 0.48, h * 0.86, rStem * 1.15, rCap * 0.88, STEM, (x, y, z) => {
        const ang = Math.atan2(y - cy, x - cx);
        const freq = z > h * 0.68 ? 14 : 9;
        return Math.sin(ang * freq + phase) < -0.45 ? GILL : STEM;
      });
      // 3. 波打つスカラップ縁と窪んだ漏斗センターの山吹色傘！
      S.tube(cx, cy, h * 0.80, h, rCap * 0.84, rCap * 1.12, rCap * 0.36, h * 0.84, CAP, (x, y, z, hin) => {
        const ang = Math.atan2(y - cy, x - cx);
        const rim = h - 0.6 + Math.sin(ang * 5 + phase) * 1.2 + Math.cos(ang * 3 - phase) * 0.7;
        if (z > rim) return null;
        if (hin) return Math.hypot(x - cx, y - cy) < rCap * 0.34 ? CAP_D : (Math.abs(Math.sin(ang * 9 + phase)) > 0.8 ? CAP_D : CAP);
        if (z > rim - 1.5) return CAP_HI;
        return Math.sin(ang * 14 + phase) < -0.45 ? GILL : CAP;
      });
      if (hasDew) {
        const dx = cx - rCap * 0.65, dy = cy + rCap * 0.88, dz = h - 2.2;
        S.ell(dx, dy, dz, 2.1, 2.1, 2.5, DEW);
        const tw = (t - 6 + N) % N;
        if (tw < 12) S.star([dx - 0.5, dy + 2.0, dz + 0.5], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][tw], DEW_HI);
      }
      S.end();
    }, true);
  }

  function build(t) {
    const a = t * Math.PI * 2 / N;

    // 1. 主役と相棒のアンズタケを先に描画（奥の苔台座の計算を省いて高速化！）
    chanterelle(-5.5, 3.5, 36.5, 4.8, 14.5, -0.05, Math.sin(a) * 0.05, 0.2, true, t);
    chanterelle(10.5, -2.0, 23.0, 3.4, 9.8, 0.14, Math.sin(a + 1.2) * 0.06, 1.3, false, t);

    // 2. 地面の森の苔ベッド台座
    S.cyl(0, 0, -2.5, 2.5, 21.5, 20.5, MOSS, (x, y, z) => {
      if (z < 0.2) return MOSS_D;
      return (((x + y) | 0) % 5 === 0) ? MOSS_D : MOSS;
    });
    S.ell(-13, 6, 3.0, 4.2, 3.4, 2.0, MOSS);
    S.ell(12, -8, 3.0, 3.6, 3.0, 1.8, MOSS_D);

    // 4. 漂う黄金色の胞子粒2つ
    for (let i = 0; i < 2; i++) {
      const st = (t + i * 24) % N;
      const u = st / N;
      S.dot([-16 + i * 32 + Math.sin(a * 2 + i) * 3, 2, 12 + u * 26], SPORE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return scarlet_chanterelle_duo_iso;
},
function(){
const plush_penguin_egg_zip_iso = (() => {
  // 卵から顔出すペンギンぬいぐるみ　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 30, 56], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_G = hx("#ffe06e");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 12), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
    } else if (p.k === 3) {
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
      } else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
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

  const EGG = ramp("#e8ecf6", 0.36);
  const EGG_IN = ramp("#9ea6be", 0.45);
  const ZIP = ramp("#e6b234", 0.46);
  const ZIP_D = ramp("#a1701e", 0.50);
  const PENG = ramp("#3b80c9", 0.48);
  const BELLY = ramp("#f0f4fa", 0.25);
  const BEAK = ramp("#f29d2c", 0.45);
  const F_PAL = { K: OUT, W: WHITE, C: hx("#ff9cb2"), O: hx("#f09428"), Y: hx("#ffd45c"), B: hx("#6ec4ff") };

  function build(t) {
    const a = t * Math.PI * 2 / N;
    const popRaw = 0.5 - 0.5 * Math.cos(a);
    const pop = Math.pow(popRaw, 0.72) * 8.0 - 1.5;
    const flap = Math.sin(a * 4) * 0.45;
    const nod = Math.sin(a) * 0.08;
    const blink = t >= 20 && t <= 23;

    // 1. 後ろにパカッと開いた白い卵殻の上フタ（蝶番で奥へ開く）
    S.grp(() => {
      S.rot(Rx(-0.82 + nod), [0, -14.0, 16.0]);
      S.ell(0, -10.5, 30.2, 16.0, 11.4, 9.2, EGG, (x, y, z) => z < 29.0 && y > -12.0 ? EGG_IN : EGG);
      S.end();
    }, true);

    // 2. 下半分の白い卵殻ポーチ（丸み＋縦ステッチ＋黄金ファスナー帯！）
    S.tube(0, 0, 0.0, 16.5, 14.5, 17.8, 2.2, 3.0, EGG, (x, y, z, hin) => {
      if (hin) return EGG_IN;
      if (z > 13.8) return (Math.floor(Math.atan2(y, x) * 14 + 40) & 1) ? ZIP : ZIP_D;
      if (Math.abs(x - y) < 1.1 && z < 12.0 && (Math.floor(z) % 3 === 0)) return EGG_IN;
      return EGG;
    });
    // 丸い底
    S.ell(0, 0, 2.0, 14.4, 14.4, 4.6, EGG);
    // 右手前で揺れる金ファスナー引き手タグ
    const tabSw = Math.sin(a * 2 + 0.5) * 0.25;
    S.grp(() => {
      S.rot(Ry(tabSw), [14.5, 10.5, 15.0]);
      S.box(14.5, 10.8, 14.2, 1.8, 1.2, 1.8, ZIP);
      S.box(14.8, 11.2, 9.8, 1.5, 0.9, 3.2, ZIP, (x, y, z) => (Math.abs(z - 9.8) < 1.0 && Math.abs(x - 14.8) < 0.7) ? ZIP_D : ZIP);
      S.end();
    }, true);

    // 3. ひょっこり顔出す青い子ペンギンぬいぐるみ！
    const pz = 22.0 + pop;
    S.grp(() => {
      // 小さな羽（両脇でぱたぱた！）
      S.grp(() => {
        S.rot(Ry(-0.35 - flap), [-10.0, 2.0, pz - 1.5]);
        S.ell(-14.2, 3.2, pz - 2.0, 5.2, 3.2, 2.6, PENG);
        S.end();
      }, true);
      S.grp(() => {
        S.rot(Ry(0.35 + flap), [10.0, -2.0, pz - 1.5]);
        S.ell(14.2, -2.0, pz - 2.0, 5.2, 3.2, 2.6, PENG);
        S.end();
      }, true);
      // ぽてっとした頭と胴＋白いお腹ハートマスク
      S.ell(0, 0, pz + 1.0, 11.4, 11.0, 11.6, PENG, (x, y, z) => {
        if (y > 4.2 && z < pz + 5.5 && Math.abs(x) < 7.8) return BELLY;
        return PENG;
      });
      // てっぺんの可愛いちょび毛2本
      S.ell(-2.0, 1.0, pz + 13.0, 1.8, 1.8, 2.6, PENG);
      S.ell(2.0, -1.0, pz + 12.6, 1.7, 1.7, 2.2, PENG);
      // オレンジのくちばし
      S.ell(-2.5, 9.6, pz + 0.5, 2.8, 2.4, 2.0, BEAK);
    }, true);

    // 目・チーク・くちばしツヤ
    if (blink) {
      S.stamp([-3.0, 9.4, pz + 2.8], [
        "KKK.....KKK",
        "CC..YOY..CC"
      ], F_PAL, 16);
    } else {
      S.stamp([-3.0, 9.4, pz + 3.0], [
        ".KW.....KW.",
        ".KK.....KK.",
        ".KB.....KB.",
        "CC..YOY..CC"
      ], F_PAL, 16);
    }

    const tw = (t - 18 + N) % N;
    if (tw < 8) S.star([-15, 6, 32 + pop * 0.4], [0, 1, 2, 2, 1, 0, 0, 0][tw], GOLD_G);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return plush_penguin_egg_zip_iso;
},
function(){
const heel_cushion_pad_iso = (() => {
  // かかとを保護する青いジェルパッド　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [20, 48, 108], L = [240, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.42), mix(b, L, 0.85)].map(pack);
  }
  const OUT = hx("#162847"), WHITE = hx("#ffffff"), SHD = hx("#8fa5c7"), GLINT = hx("#b2efff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.82 ? 4 : l > 0.45 ? 3 : l > 0.08 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let s;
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
      if (sb < lo) return false; s = sb;
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 薄い水色反射影
    for (let y = 42; y <= 67; y++) {
      for (let x = 14; x <= 66; x++) {
        const u = (x - OX) / 25, v = (y - 54) / 11;
        if (u * u + v * v <= 1 && !col[y * size + x]) buf[y * size + x] = SHD;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  const GEL = ramp("#38a8eb", 0.45);
  const GEL_HI = ramp("#82dcfa", 0.25);
  const CUP = ramp("#2886cf", 0.48);
  const CUP_RING = ramp("#66cbf5", 0.30);

  function build(t) {
    const a = t * Math.PI * 2 / N;
    let press = 0;
    if (t < 16) press = Math.sin((t / 16) * Math.PI * 0.5);
    else if (t < 30) press = Math.cos(((t - 16) / 14) * Math.PI * 0.5);
    else if (t < 40) press = -Math.sin(((t - 30) / 10) * Math.PI) * 0.28;

    const rScale = 1.0 + press * 0.08;
    const hTop = Math.max(7.2, 13.5 - press * 5.2);
    const sheen = Math.sin(a) * 6.0;

    // 1. 立体馬蹄形クッションインソール（側壁ハニカム＋窪んだかかと衝撃吸収カップ！）
    S.tube(0, 0, 0.0, hTop, 22.8 * rScale, 21.8 * rScale, 8.8, Math.max(3.6, hTop - 5.2), GEL, (x, y, z, hin) => {
      // 前方（-x, -y 方向）にU字型の開口カットを入れ、馬蹄形シルエットを際立たせる
      const diag = x + y;
      const cross = x - y;
      if (diag < -14.0 && Math.abs(cross) < 11.5 && z > 2.5) return null;
      if (hin) {
        const d = Math.hypot(x, y);
        const ripple = Math.sin(d * 1.4 - press * 4.5) > 0.35;
        if (d < 4.5) return GEL_HI;
        return ripple ? CUP_RING : CUP;
      }
      // 側面ハニカム格子＋上面の白いツヤ帯
      if (z > hTop - 1.4 && Math.abs((x * 0.65 + y * 0.75) - sheen) < 2.6) return GEL_HI;
      if (z < hTop - 2.0 && ((Math.floor(x + y + z * 0.5) + 80) % 5 === 0 || (Math.floor(z) % 4 === 0))) return GEL_HI;
      return GEL;
    });
    // 中央のぷにっと柔らかい青ジェルドーム
    S.cyl(0, 0, 1.0, Math.max(4.4, hTop - 4.0), 10.6, 8.4, CUP, (x, y) => {
      const d = Math.hypot(x, y);
      return (Math.sin(d * 1.35 + press * 3.0) > 0.3) ? CUP_RING : CUP;
    });

    // 2. 押し込み／反発時の爽やかなぷにっ光ライン
    if (press > 0.25) {
      S.star([-8, 8, hTop + 7], 1, GLINT);
      S.star([6, -6, hTop + 7], 1, GLINT);
    } else if (press < -0.08) {
      S.star([-10, -4, hTop + 6], 2, WHITE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return heel_cushion_pad_iso;
},
function(){
const track_hurdle_relay_cone_iso = (() => {
  // 俊敏さを鍛えるミニハードル　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 46], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.60)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPD_C = hx("#2e92f0"), SPD_D = hx("#1a58b8"), SHD = hx("#9ba4bc");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], shadows = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    shadow(x0, y0, x1, y1) { shadows.push([scr(x0, y0, 0), scr(x1, y1, 0)]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
    prims = []; sparks = []; shadows = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b] of shadows) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3 && !col[y * size + x]) {
          buf[y * size + x] = SHD;
          buf[(y + 1) * size + x] = SHD;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  const ORG = ramp("#ff6d1c", 0.48);
  const STRIPE = ramp("#e8eef8", 0.30);
  const FOOT = ramp("#3a384f", 0.55);
  const SPD = ramp("#4ab8fa", 0.38);
  const SPD_HI = ramp("#c6f2ff", 0.18);

  function hurdle(cx, wobble) {
    S.shadow(cx - 5, -13, cx + 5, -13);
    S.shadow(cx - 5, 13, cx + 5, 13);
    S.grp(() => {
      S.rot(Ry(wobble), [cx, 0, 1.5]);
      // 安定用の接地足（黒ゴムキャップ付き）
      for (const sy of [-13, 13]) {
        S.box(cx, sy, 1.4, 5.8, 1.4, 1.3, ORG, x => Math.abs(x - cx) > 3.9 ? FOOT : ORG);
        // 垂直支柱
        S.cyl(cx, sy, 1.4, 16.5, 1.8, 1.8, ORG);
        S.ball([cx, sy, 16.5], 1.85, ORG);
      }
      // 上部横バー（視認用の白い反射バンド2本！）
      S.box(cx, 0, 16.5, 1.8, 13.0, 1.9, ORG, (x, y) => {
        if ((y > -8.0 && y < -4.0) || (y > 4.0 && y < 8.0)) return STRIPE;
        return ORG;
      });
      S.end();
    }, true);
  }

  function speedPt(u) {
    const x = -22 + u * 44;
    let z;
    if (u < 0.48) z = 4 + Math.sin((u / 0.48) * Math.PI) * 28;
    else z = 4 + Math.sin(((u - 0.48) / 0.52) * Math.PI) * 29;
    return [x, Math.sin(u * Math.PI * 2) * 1.5, z];
  }

  function build(t) {
    const tHead = ((t / N) + 0.28) % 1;
    const wobBack = Math.abs(tHead - 0.74) < 0.08 ? Math.sin(t * 2.5) * 0.08 : 0;
    const wobFront = Math.abs(tHead - 0.25) < 0.08 ? Math.sin(t * 2.5) * 0.08 : 0;

    // 1. 平行に並ぶ蛍光オレンジのミニハードル2台（奥・手前）
    hurdle(11.0, wobBack);
    hurdle(-11.0, wobFront);

    // 2. 上を軽快にぴょんぴょん飛び越える青いスピードライン！
    S.grp(() => {
      const tailLen = 0.30;
      const tStart = Math.max(0, tHead - tailLen);
      for (let i = 0; i <= 16; i++) {
        const s = i / 16;
        const tp = tStart + s * (tHead - tStart);
        const p = speedPt(tp);
        S.ball(p, 1.05 + s * 1.6, s > 0.65 ? SPD_HI : SPD);
      }
    }, true);

    // 頂点越えのきらっアクセント
    if (Math.abs(tHead - 0.24) < 0.09 || Math.abs(tHead - 0.74) < 0.09) {
      const hp = speedPt(tHead);
      S.star([hp[0], hp[1], hp[2] + 5], 2, SPD_C);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return track_hurdle_relay_cone_iso;
},
function(){
const wooden_coracle_boat_iso = (() => {
  // 丸いお椀型の伝統的な革張り小舟　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 22, 36], L = [255, 246, 220];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), WATER_D = hx("#1c60ad"), WATER_M = hx("#3494e0"), WATER_H = hx("#86dcff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], drops = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    drop(p, c) { const s = scr(p[0], p[1], p[2]); drops.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
              hnx = -wx / l; hny = -wy / l; hnz = 0.2;
            }
          }
        }
      } else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
    prims = []; drops = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [dx, dy, c] of drops) {
      put(dx, dy, c);
      if (!buf[dy * size + dx - 1]) put(dx - 1, dy, WATER_D);
      if (!buf[dy * size + dx + 1]) put(dx + 1, dy, WATER_D);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const HIDE = ramp("#6e3d24", 0.54);
  const IN_HULL = ramp("#452718", 0.55);
  const RIM = ramp("#b57636", 0.48);
  const WOOD = ramp("#a16532", 0.50);
  const ROPE = ramp("#e6c486", 0.30);
  const WATER = ramp("#3494e0", 0.42);
  const WATER_HI = ramp("#8ae0ff", 0.25);

  function build(t) {
    const a = t * Math.PI * 2 / N;
    const bob = Math.sin(a) * 1.4;
    const rock = Math.sin(a - 0.4) * 0.06;

    // 1. 舟底を囲んで広がる青い小さな波紋リング（背景なし）
    const r1 = 21.0 + ((t % 24) / 24) * 4.5;
    const r2 = 21.0 + (((t + 12) % 24) / 24) * 4.5;
    S.cyl(0, 0, -2.0, -0.5, r2 + 1.2, r2 + 1.2, WATER, (x, y) => {
      const d = Math.hypot(x, y);
      const ang = Math.atan2(y, x);
      const on1 = Math.abs(d - r1) < 1.3 && (Math.floor(ang * 8 + 40) % 4 !== 0);
      const on2 = Math.abs(d - r2) < 1.2 && (Math.floor(ang * 6 + 40) % 3 !== 0);
      if (!on1 && !on2) return null;
      return on1 ? WATER_HI : WATER;
    });

    // 2. お椀型の深い茶色革張り小舟（柳の骨組み内腔＋編み縁＋横掛けベンチ）
    S.grp(() => {
      S.rot(mul(Rx(rock), Ry(rock * 0.8)), [0, 0, 8 + bob], [0, 0, bob]);
      S.tube(0, 0, 0.0, 14.5, 14.5, 18.8, 2.2, 2.2, HIDE, (x, y, z, hin) => {
        if (hin) {
          const lat = Math.abs((x + 40) % 5.5 - 2.75) < 0.6 || Math.abs((y + 40) % 5.5 - 2.75) < 0.6;
          return lat ? RIM : IN_HULL;
        }
        if (z > 12.2) return (Math.floor(Math.atan2(y, x) * 16 + 40) & 1) ? RIM : WOOD;
        const seam = Math.abs(Math.sin(Math.atan2(y, x) * 4.0)) > 0.94;
        if (seam && (Math.floor(z) % 3 === 0)) return ROPE;
        return HIDE;
      });
      // 横に渡された一本の木の腰掛け板＋両端ロープ
      S.box(0, 0, 10.6, 17.0, 3.2, 1.3, WOOD, x => Math.abs(x) > 14.2 ? ROPE : WOOD);
      S.end();
    }, true);

    // 3. 手漕ぎの木製オール（右舷から外の水面へ張り出して水をかく幅広パドル！）
    const st = t / N;
    const inWater = st < 0.56;
    const sweep = inWater ? (st / 0.56) * 2 - 1 : 1 - ((st - 0.56) / 0.44) * 2;
    const lift = inWater ? 0 : Math.sin(((st - 0.56) / 0.44) * Math.PI) * 5.0;
    S.grp(() => {
      S.rot(mul(Rx(0.28 + sweep * 0.22), Ry(-0.68 + lift * 0.06)), [17.0, 2.0, 13.5 + bob]);
      S.cyl(17.0, 2.0, -7.5, 22.0, 1.45, 1.35, WOOD, (x, y, z) => z > 17.5 ? HIDE : WOOD);
      S.ell(17.0, 2.0, -5.5, 1.4, 4.4, 6.2, WOOD);
      S.end();
    }, true);

    // 4. 水しぶき粒（水中ストローク中のみ）
    if (inWater) {
      const p = st / 0.56;
      if (p > 0.1 && p < 0.85) {
        S.drop([28, 2 - sweep * 4, 2 + Math.sin(p * Math.PI) * 5], WHITE);
        S.drop([30, -2 - sweep * 4, 2 + Math.sin(p * Math.PI) * 4], WATER_H);
        S.drop([26, 6 - sweep * 4, 2 + Math.sin(p * Math.PI) * 5], WHITE);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_coracle_boat_iso;
}
]);
