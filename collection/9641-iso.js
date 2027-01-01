window.pixelBatch("9641-iso",[
function(){
const deco_heart_balloon_iso = (() => {
  // ハート型風船　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  // 縦の円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const r = Math.max(r0, r1);
    add(1, [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], [cx - r, cx + r, cy - r, cy + r, z0, z1], mat);
  }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function scr(p) { const w = world(p, M, T); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  // 前後関係に従う線（ひも・弦・茎など）。w は太さ
  function seg(p, q, c, w = 1) {
    const a = scr(p), b = scr(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const f = k / n, x = Math.floor(a[0] + (b[0] - a[0]) * f), y = Math.floor(a[1] + (b[1] - a[1]) * f), d = a[2] + (b[2] - a[2]) * f + 1.5;
      for (let j = 0; j < w * w; j++) {
        const X = x + j % w, Y = y + (j / w | 0), i = Y * size + X;
        if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || d <= dep[i]) continue;
        col[i] = c; dep[i] = d; oid[i] = 999; lin[i] = OUT;
      }
    }
  }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 40, OY = 28, PERIOD = 48;
  const RED = R("5e0a24 8c0f2c bc1530 e02636 f6484a ff8a7e ffe2da");
  const PINK = hx("ff9ab0"), GOLD = hx("ffd85a"), RIB = hx("fffefd"), RIB2 = hx("b9b4dc");
  const TH = 26 * Math.PI / 180, cs = Math.cos(TH), sn = Math.sin(TH);

  // ハートの輪郭からの距離で「ふくらみ（厚み）」の表を作る
  const EDGE = [];
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * Math.PI * 2, s = Math.sin(a);
    EDGE.push([19 * s * s * s, 1.55 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]);
  }
  const GW = 81, GH = 95, grid = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) {
    for (let i = 0; i < GW; i++) {
      const u = i / 2 - 20, w = j / 2 - 27;
      let d = 1e9, inside = false;
      for (let k = 0; k < 64; k++) {
        const a = EDGE[k], b = EDGE[(k + 1) % 64], ex = b[0] - a[0], ey = b[1] - a[1];
        const q = Math.max(0, Math.min(1, ((u - a[0]) * ex + (w - a[1]) * ey) / (ex * ex + ey * ey || 1)));
        d = Math.min(d, Math.hypot(u - a[0] - ex * q, w - a[1] - ey * q));
        if ((a[1] > w) !== (b[1] > w) && u < a[0] + (w - a[1]) * ex / ey) inside = !inside;
      }
      const k = 1 - Math.min(1, d / 12);
      grid[j * GW + i] = inside ? 9 * Math.sqrt(1 - k * k) : -1;
    }
  }
  function thick(u, w) {
    const x = (u + 20) * 2, y = (w + 27) * 2, i = Math.floor(x), j = Math.floor(y);
    if (i < 0 || j < 0 || i >= GW - 1 || j >= GH - 1) return -1;
    const fx0 = x - i, fy0 = y - j, k = j * GW + i;
    return (grid[k] * (1 - fx0) + grid[k + 1] * fx0) * (1 - fy0) + (grid[k + GW] * (1 - fx0) + grid[k + GW + 1] * fx0) * fy0;
  }

  // 風船本体は形が変わらないので、最初に一度だけ立体を計算しておく
  const heart = new Int8Array(LEN).fill(-1), hdep = new Float32Array(LEN);
  for (let py = 2; py < size - 2; py++) {
    for (let px = 2; px < size - 2; px++) {
      const su = px + 0.5 - OX, sv = py + 0.5 - OY, x0 = sv + su / 2, y0 = sv - su / 2;
      const u0 = cs * x0 - sn * y0, v0 = sn * x0 + cs * y0, du = cs - sn, dv = sn + cs;
      for (let s = (9.2 - v0) / dv; s >= (-9.2 - v0) / dv; s -= 0.2) {
        const u = u0 + du * s, v = v0 + dv * s, h = thick(u, s);
        if (h <= 0 || Math.abs(v) > h) continue;
        const gu = (Math.max(0, thick(u + 0.8, s)) - Math.max(0, thick(u - 0.8, s))) / 1.6;
        const gw = (Math.max(0, thick(u, s + 0.8)) - Math.max(0, thick(u, s - 0.8))) / 1.6;
        const nv = v >= 0 ? 1 : -1, n = Math.hypot(gu, gw, 1);
        const nx = (-gu * cs + nv * sn) / n, ny = (gu * sn + nv * cs) / n, nz = -gw / n;
        const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, spec = 0.18 * nx + 0.6 * ny + 0.78 * nz;
        const bx = ((px & 1) * 2 + (py & 1) * 3) % 4 / 4 - 0.4;
        let k = Math.max(0, Math.min(4, Math.floor((l + 0.5) / 1.45 * 4.4 + bx * 0.6 + 0.4)));
        if (nx * 0.85 - nz * 0.5 > 0.83) k = 4;
        if (spec > 0.985) k = 5;
        const a = u + 8.5, b = s - 6, r = Math.hypot(a, b * 0.82);
        if (r > 4 && r < 6.6 && a < 1 && b > -1) k = r > 4.6 && r < 6 ? 6 : 5;
        if (Math.hypot(u + 13.6, s + 0.5) < 1.3) k = 6;
        const i = py * size + px;
        heart[i] = k; hdep[i] = 2 * sv + 3 * s;
        break;
      }
    }
  }

  function still() {}
  function move(t) {
    const a = t / PERIOD * Math.PI * 2, dy = Math.round(-2.4 * Math.sin(a)), sheen = t * 3 - 64;
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const k = (y - dy) * size + x;
        let v = k >= 0 && k < LEN ? heart[k] : -1;
        if (v < 0) continue;
        const band = (x - OX) + (y - dy - OY) - sheen, i = y * size + x;
        if (band >= 0 && band < 4) v = Math.min(5, v + (band < 2 ? 2 : 1));
        col[i] = RED[v]; lin[i] = RED[0]; dep[i] = hdep[k] - dy; oid[i] = 998;
      }
    }
    // 結び目と、らせん状にカールする白いリボン
    cyl(0, 0, -30 - dy, -25 - dy, 3.8, 0.8, RED.slice(1, 6));
    for (const side of [-1, 1]) {
      let prev = null;
      for (let i = 0; i <= 18; i++) {
        const s = i / 18, ang = s * 9 + side * 1.6 - a * 2, r = 0.8 + 2.6 * s, m = side * (1 + 10 * s);
        const c = Math.cos(ang) * r * 0.8;
        const p = [m / 2 + c, -m / 2 - c, -28.5 - dy - s * 11 + Math.sin(ang) * r * 0.7];
        if (prev) seg(prev, p, Math.sin(ang) > -0.25 ? RIB : RIB2, 2);
        prev = p;
      }
    }
  }
  function fx(t) {
    spark(61, 10, t - 6, GOLD);
    spark(15, 40, t - 22, PINK);
    spark(64, 44, t - 36, GOLD);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_heart_balloon_iso;
},
function(){
const deco_wooden_sign_welcome_iso = (() => {
  // 木の小さな看板　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  // つやのある色面。反射の強さ h が th を超えた所を最明色にする
  function gloss(r, th = 0.97, d = 0.22) {
    const f = (x, y, z, l, h, sx, sy) => h > th ? r[4] : r[Math.min(3, lvl(l + bay(sx, sy) * d))];
    f.line = r[0];
    return f;
  }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  // 軸 a のまわりに角 q だけ回す行列
  function rot(a, q) {
    const n = Math.hypot(a[0], a[1], a[2]), x = a[0] / n, y = a[1] / n, z = a[2] / n, c = Math.cos(q), s = Math.sin(q), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pv を中心に回し、mv だけ動かした位置に部品を置く
  function at(m, pv, mv, fn) {
    M = m;
    T = [0, 1, 2].map(i => pv[i] + mv[i] - (m[i * 3] * pv[0] + m[i * 3 + 1] * pv[1] + m[i * 3 + 2] * pv[2]));
    fn();
    M = T = null;
  }
  function box(x0, x1, y0, y1, z0, z1, mat) {
    add(0, [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, x1, y0, y1, z0, z1], mat);
  }
  // 凸多角形の押し出し。ax=2 は z 方向（pts は xy）、1 は y 方向（xz）、0 は x 方向（yz）
  function prism(ax, u0, u1, pts, mat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2, P = [], b = [];
    let area = 0;
    pts.forEach((p, k) => { const q = pts[(k + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const sg = area > 0 ? 1 : -1;
    pts.forEach((p, k) => {
      const q = pts[(k + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], n = Math.hypot(ex, ey) || 1, v = [0, 0, 0];
      v[i] = sg * ey / n; v[j] = -sg * ex / n;
      P.push(v[0], v[1], v[2], sg * (ey * p[0] - ex * p[1]) / n);
    });
    const c = [0, 0, 0]; c[ax] = 1;
    P.push(c[0], c[1], c[2], u1, -c[0], -c[1], -c[2], -u0);
    b[2 * ax] = u0; b[2 * ax + 1] = u1;
    b[2 * i] = Math.min(...pts.map(p => p[0])); b[2 * i + 1] = Math.max(...pts.map(p => p[0]));
    b[2 * j] = Math.min(...pts.map(p => p[1])); b[2 * j + 1] = Math.max(...pts.map(p => p[1]));
    add(0, P, b, mat);
  }
  function ell(cx, cy, cz, a, b, c, mat) { add(2, [cx, cy, cz, a, b, c], [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat); }
  function ball(p, r, mat) { ell(p[0], p[1], p[2], r, r, r, mat); }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function scr(p) { const w = world(p, M, T); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  // 前後関係に従う線（ひも・弦・茎など）。w は太さ
  function seg(p, q, c, w = 1) {
    const a = scr(p), b = scr(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const f = k / n, x = Math.floor(a[0] + (b[0] - a[0]) * f), y = Math.floor(a[1] + (b[1] - a[1]) * f), d = a[2] + (b[2] - a[2]) * f + 1.5;
      for (let j = 0; j < w * w; j++) {
        const X = x + j % w, Y = y + (j / w | 0), i = Y * size + X;
        if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || d <= dep[i]) continue;
        col[i] = c; dep[i] = d; oid[i] = 999; lin[i] = OUT;
      }
    }
  }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 40, OY = 57, PERIOD = 48;
  const WOOD = R("3f1e10 6e3a1c a8682f d2974f f2c47e");
  const LEAF = R("0f3a22 1c6030 2f8c3a 55b848 a6e472");
  const IRON = R("3a3a52 6a6c88 a2a6c0 d4d8ea ffffff");
  const BERRY = R("5e0a1c 9c1426 d82c32 ff6454 ffb4a4");
  const CREAM = hx("fff4de"), CREAM2 = hx("e4c9a4"), CORE = hx("ffbe2a"), GOLD = hx("ffe66d");

  // 板：正面は彫りの花と木目、上面は明るく、右の木口は暗く
  const board = (x, y, z, l) => {
    if (l > 0.7) return Math.sin(x * 0.7 + y * 2) > 0.8 ? WOOD[3] : WOOD[4];
    if (l < 0.2) return Math.hypot(y, z - 13) % 4.5 < 1.3 ? WOOD[0] : WOOD[1];
    if (x < -24.4 || z > 24.4) return WOOD[4];
    if (x > 24.4 || z < 1.8) return WOOD[1];
    const ax = Math.abs(x);
    if (ax > 21.6 || z < 4.6 || z > 21.4) return (ax > 21.6 && ax < 22.8 && z > 3.6 && z < 22.4) || (ax < 22.8 && (Math.abs(z - 4) < 0.6 || Math.abs(z - 22) < 0.6)) ? WOOD[1] : WOOD[2];
    for (let k = 0; k < 5; k++) {
      const a = 1.5708 + k * 1.2566, d = Math.hypot(x - Math.cos(a) * 4.6, z - 13 - Math.sin(a) * 4.6);
      if (Math.hypot(x, z - 13) < 2.5) return CORE;
      if (d < 3.1) return d > 2.1 && z < 13 ? CREAM2 : CREAM;
      if (d < 4) return WOOD[1];
    }
    const q = Math.abs(ax - 14.5) + Math.abs(z - 13);
    if (q < 3.8) return q < 1.8 ? CORE : WOOD[1];
    if (Math.hypot(ax - 18.6, Math.abs(z - 13) - 6) < 1.4) return x < 0 ? IRON[2] : IRON[1];
    return Math.sin(z * 1.35 + 1.7 * Math.sin(x * 0.14)) > 0.8 ? WOOD[2] : WOOD[3];
  };
  board.line = WOOD[0];

  // とがった葉（葉脈つき）
  function leaf(cx, cz, len, wid, ang, y0) {
    const c = Math.cos(ang), s = Math.sin(ang), pts = [];
    const P = (a, b) => [cx + a * c - b * s, cz + a * s + b * c];
    for (let i = 0; i <= 6; i++) pts.push(P(i / 6 * len, Math.sin(i / 6 * Math.PI) * wid));
    for (let i = 5; i >= 1; i--) pts.push(P(i / 6 * len, -Math.sin(i / 6 * Math.PI) * wid));
    prism(1, y0, y0 + 1.5, pts, (x, y, z) => {
      const a = (x - cx) * c + (z - cz) * s, b = (z - cz) * c - (x - cx) * s;
      if (Math.abs(b) > Math.sin(Math.max(0, Math.min(1, a / len)) * Math.PI) * wid - 0.9) return LEAF[1];
      if (Math.abs(b) < 0.55 && a < len - 2.5) return LEAF[4];
      return b > 0 ? LEAF[3] : LEAF[2];
    });
  }

  function still() {
    ball([0, 0, 46], 2.8, gloss(IRON));
  }
  function move(t) {
    const q = 0.075 * Math.sin(t / PERIOD * Math.PI * 2);
    at(rot([0, 1, 0], q), [0, 0, 46], [0, 0, 0], () => {
      box(-26, 26, -2.5, 2.5, 0, 26, board);
      for (const s of [-1, 1]) {
        ball([s * 19, 0, 27], 2.1, IRON);
        for (let k = 0; k < 8; k++) {
          const a = k / 8, b = (k + 0.7) / 8;
          seg([s * 19 * a, 0, 46 - 18 * a], [s * 19 * b, 0, 46 - 18 * b], k % 2 ? IRON[3] : IRON[1], 2);
        }
      }
      leaf(-21, 22.5, 11.5, 4, 2.75, 2.6);
      leaf(-20, 23, 12, 3.8, 1.8, 3.4);
      leaf(-21, 22, 10, 3.4, -2.3, 4.2);
      leaf(-19, 23, 10, 3, 0.45, 2.8);
      leaf(20, 3.5, 11, 3.8, -0.5, 2.8);
      leaf(20, 3, 10, 3.4, -2.2, 3.6);
      leaf(21, 4, 9, 3, 0.9, 2.6);
      ball([-20, 6, 22.5], 2.5, gloss(BERRY, 0.93));
      ball([-16.5, 5.5, 20.5], 2.1, gloss(BERRY, 0.93));
      ball([20.5, 5.5, 3.5], 2.4, gloss(BERRY, 0.93));
    });
  }
  function fx(t) {
    spark(63, 40, t - 8, GOLD);
    spark(19, 52, t - 30, GOLD);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_wooden_sign_welcome_iso;
},
function(){
const deco_ceramic_vase_blue_iso = (() => {
  // 青い一輪挿し　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }
  // 縦の円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const r = Math.max(r0, r1);
    add(1, [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], [cx - r, cx + r, cy - r, cy + r, z0, z1], mat);
  }
  // [高さ, 半径] を積んだ回転体
  function lathe(cx, cy, prof, mat) {
    grp(() => { for (let i = 1; i < prof.length; i++) cyl(cx, cy, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat); });
  }
  function ell(cx, cy, cz, a, b, c, mat) { add(2, [cx, cy, cz, a, b, c], [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat); }
  function ball(p, r, mat) { ell(p[0], p[1], p[2], r, r, r, mat); }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function scr(p) { const w = world(p, M, T); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  // 前後関係に従う線（ひも・弦・茎など）。w は太さ
  function seg(p, q, c, w = 1) {
    const a = scr(p), b = scr(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const f = k / n, x = Math.floor(a[0] + (b[0] - a[0]) * f), y = Math.floor(a[1] + (b[1] - a[1]) * f), d = a[2] + (b[2] - a[2]) * f + 1.5;
      for (let j = 0; j < w * w; j++) {
        const X = x + j % w, Y = y + (j / w | 0), i = Y * size + X;
        if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || d <= dep[i]) continue;
        col[i] = c; dep[i] = d; oid[i] = 999; lin[i] = OUT;
      }
    }
  }
  // 3次ベジェ曲線上の点
  function bez(p, s) {
    const t = 1 - s;
    return [0, 1, 2].map(i => t * t * t * p[0][i] + 3 * t * t * s * p[1][i] + 3 * t * s * s * p[2][i] + s * s * s * p[3][i]);
  }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 40, OY = 60, PERIOD = 48;
  const INDIGO = R("0e1242 1a2470 26389e 3a58c8 8aa8f4");
  const BLUE = R("1b2d7c 2c48ac 4a70d6 7c9eee c4d6ff");
  const PALE = R("6c709c a4accf d4dcf2 f2f5ff ffffff");
  const WOOD = R("3a1c10 663418 96562a be7c40 e4aa68");
  const LEAF = R("143c26 24683a 3c9648 68c458 b4ec84");
  const PETAL = R("8a84b4 b8b4dc e2e0f6 fbfbff ffffff");
  const CORE = R("8a4408 c87a10 f2ac1c ffd644 fff4a8");
  const STEM = hx("3f8c46"), DEEP = hx("120f34"), SHINE = hx("cfe0ff");

  // 藍から白へ移る釉薬
  const glaze = (x, y, z, l, h, sx, sy) => {
    if (h > 0.978) return PALE[4];
    const w = z - 15 - 2.4 * Math.sin(Math.atan2(y, x) * 7), d = bay(sx, sy);
    const r = w + d * 6 > 4 ? INDIGO : w + d * 5 > -2 ? BLUE : PALE;
    return r[lvl(l + d * 0.25)];
  };
  glaze.line = INDIGO[0];
  const neck = (x, y, z, l, h, sx, sy) => {
    if (l > 0.8) return Math.hypot(x, y) < 4.6 ? DEEP : INDIGO[4];
    return h > 0.95 ? INDIGO[4] : INDIGO[lvl(l + bay(sx, sy) * 0.25)];
  };
  neck.line = INDIGO[0];
  const coaster = (x, y, z, l) => {
    if (l > 0.8) return Math.hypot(x, y) % 4 < 1.1 ? WOOD[2] : WOOD[3];
    return WOOD[lvl(l)];
  };
  coaster.line = WOOD[0];

  function flower(c, spin, sc) {
    const U = [0.707, -0.707, 0], V = [-0.4, -0.4, 0.82];
    const petal = (x, y, z, l) => {
      const dx = x - c[0], dy = y - c[1], dz = z - c[2];
      const u = dx * U[0] + dy * U[1], v = dx * V[0] + dy * V[1] + dz * V[2], r = Math.hypot(u, v);
      const f = ((Math.atan2(v, u) - spin) / 1.2566 + 10) % 1;
      if (r > 2.2 && f > 0.4 && f < 0.6) return PETAL[1];
      if (r < 3 * sc) return PETAL[2];
      return PETAL[l > 0.35 ? 4 : l > -0.1 ? 3 : 2];
    };
    petal.line = PETAL[0];
    grp(() => {
      for (let k = 0; k < 5; k++) {
        const a = spin + k * 1.2566, u = Math.cos(a) * 3.7 * sc, v = Math.sin(a) * 3.7 * sc;
        ball([c[0] + U[0] * u + V[0] * v, c[1] + U[1] * u + V[1] * v, c[2] + V[2] * v], 2.7 * sc, petal);
      }
    });
    ball([c[0] + 2.2, c[1] + 2.2, c[2] + 2.2], 2.1 * sc, CORE);
  }

  function still() {
    lathe(0, 0, [[-4, 13.5], [-3, 15.5], [-1, 15.5], [0, 14]], coaster);
    ell(0, 0, 14, 15.5, 15.5, 16, glaze);
    lathe(0, 0, [[27.5, 8], [30, 5.2], [32.5, 5.2], [35, 7.4], [36, 6.8]], neck);
  }
  function move(t) {
    const a = t / PERIOD * Math.PI * 2, s1 = 2.4 * Math.sin(a), s2 = 2 * Math.sin(a - 1.4);
    const f1 = [-8 + s1 / 2, 6 - s1 / 2, 47], f2 = [8 + s2 / 2, -7 - s2 / 2, 42];
    for (const [f, mid] of [[f1, [0, 0, 45]], [f2, [1, -1, 40]]]) {
      const path = [[0, 0, 33], [0, 0, 40], mid, f];
      for (let i = 0; i < 12; i++) seg(bez(path, i / 12), bez(path, (i + 1) / 12), STEM, 2);
    }
    ell(-4 + s1 / 5, -3 - s1 / 5, 42, 4.6, 2.2, 2, LEAF);
    ell(5 + s2 / 4, 1 - s2 / 4, 39, 2.4, 4.4, 1.9, LEAF);
    flower(f1, 1.57, 1.05);
    flower(f2, 0.9, 0.92);
  }
  function fx(t) {
    spark(30, 46, t - 6, SHINE);
    spark(56, 55, t - 28, SHINE);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_vase_blue_iso;
},
function(){
const deco_dream_star_mobile_iso = (() => {
  // 星と雲のモビール　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }
  // 軸 a のまわりに角 q だけ回す行列
  function rot(a, q) {
    const n = Math.hypot(a[0], a[1], a[2]), x = a[0] / n, y = a[1] / n, z = a[2] / n, c = Math.cos(q), s = Math.sin(q), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pv を中心に回し、mv だけ動かした位置に部品を置く
  function at(m, pv, mv, fn) {
    M = m;
    T = [0, 1, 2].map(i => pv[i] + mv[i] - (m[i * 3] * pv[0] + m[i * 3 + 1] * pv[1] + m[i * 3 + 2] * pv[2]));
    fn();
    M = T = null;
  }
  // 凸多角形の押し出し。ax=2 は z 方向（pts は xy）、1 は y 方向（xz）、0 は x 方向（yz）
  function prism(ax, u0, u1, pts, mat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2, P = [], b = [];
    let area = 0;
    pts.forEach((p, k) => { const q = pts[(k + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const sg = area > 0 ? 1 : -1;
    pts.forEach((p, k) => {
      const q = pts[(k + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], n = Math.hypot(ex, ey) || 1, v = [0, 0, 0];
      v[i] = sg * ey / n; v[j] = -sg * ex / n;
      P.push(v[0], v[1], v[2], sg * (ey * p[0] - ex * p[1]) / n);
    });
    const c = [0, 0, 0]; c[ax] = 1;
    P.push(c[0], c[1], c[2], u1, -c[0], -c[1], -c[2], -u0);
    b[2 * ax] = u0; b[2 * ax + 1] = u1;
    b[2 * i] = Math.min(...pts.map(p => p[0])); b[2 * i + 1] = Math.max(...pts.map(p => p[0]));
    b[2 * j] = Math.min(...pts.map(p => p[1])); b[2 * j + 1] = Math.max(...pts.map(p => p[1]));
    add(0, P, b, mat);
  }
  function ell(cx, cy, cz, a, b, c, mat) { add(2, [cx, cy, cz, a, b, c], [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat); }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 立体の後ろ側（何もない所）にだけ置く点
  function behind(x, y, c) { x = Math.round(x); y = Math.round(y); if (!col[y * size + x]) put(x, y, c); }
  function scr(p) { const w = world(p, M, T); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }
  // 小さな図柄（# は指定色、o は白）を1pxの縁取り付きで置く
  function icon(x, y, rows, c) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 2; pass++) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const X = x + i, Y = y + j;
          if (pass) put(X, Y, row[i] === "o" ? WHITE : c);
          else { put(X - 1, Y, OUT); put(X + 1, Y, OUT); put(X, Y - 1, OUT); put(X, Y + 1, OUT); }
        }
      });
    }
  }

  const OX = 40, OY = 66, PERIOD = 48;
  const CLOUD = R("7c80b4 a6aede c8d2f4 ebf0ff ffffff");
  const GOLD = R("7a3c0a b8700e f0a818 ffd438 fff4a4");
  const THREAD = hx("9a94c8"), EYE = hx("3c2c58"), BLUSH = hx("ff9ab4"), GLOW = hx("ffe66d");

  const puff = (x, y, z, l, h, sx, sy) => CLOUD[lvl(l + 0.16 + bay(sx, sy) * 0.36)];
  puff.line = CLOUD[0];

  // 厚みのある星（中央の五角形＋5つの三角）
  function star(c, ang, r0) {
    const pt = k => {
      const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? r0 * 0.5 : r0;
      return [c[0] + Math.cos(a) * r, c[2] + Math.sin(a) * r * 1.12];
    };
    const face = (x, y, z, l) => {
      if (l > 0.66) return GOLD[4];
      if (l < 0.05) return GOLD[1];
      const d = (z - c[2]) - (x - c[0]) * 0.5;
      return d > 3 ? GOLD[4] : d > -2.5 ? GOLD[3] : GOLD[2];
    };
    face.line = GOLD[0];
    at(rot([0, 0, 1], ang), c, [0, 0, 0], () => grp(() => {
      prism(1, c[1] - 2.4, c[1] + 2.4, [1, 3, 5, 7, 9].map(pt), face);
      for (let k = 0; k < 10; k += 2) prism(1, c[1] - 2.4, c[1] + 2.4, [pt(k), pt(k + 1), pt((k + 9) % 10)], face);
    }));
  }
  function stars(t) {
    const a = t / PERIOD * Math.PI * 2;
    return [[-10, 10, 14, 0], [3, 3, 4, 2.1], [10, -10, 10, 4.2]].map(([x, y, z, ph]) => {
      const d = 2.6 * Math.sin(a + ph);
      return { c: [x + d / 2, y - d / 2, z], top: [x, y, 34], ang: -0.5 + 0.28 * Math.sin(a + ph + 1.2) };
    });
  }

  function still() {
    grp(() => {
      ell(0, 0, 40, 11.5, 11.5, 10, puff);
      ell(-9, 9, 37, 8.5, 8.5, 8, puff);
      ell(9, -9, 37, 8.5, 8.5, 8, puff);
      ell(-4.5, 5, 45, 8, 8, 8.5, puff);
      ell(5.5, -4, 44, 7.5, 7.5, 7, puff);
      ell(3, 3, 36, 9, 9, 7, puff);
      ell(-13, 13, 35, 5, 5, 5, puff);
      ell(13, -13, 35, 5, 5, 5, puff);
    });
  }
  function move(t) {
    for (const s of stars(t)) star(s.c, s.ang, 8.8);
  }
  function thread(a, b) {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
    for (let i = 0; i <= n; i++) behind(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, THREAD);
  }
  function fx(t) {
    for (const s of stars(t)) thread(scr(s.top), scr([s.c[0], s.c[1], s.c[2] + 9]));
    for (let y = 11; y <= 17; y++) behind(40, y, THREAD);
    icon(38, 7, [".###.", "#...#", "#...#", ".###."], GOLD[3]);
    // すやすや顔
    for (const x of [34, 46]) {
      put(x - 2, 31, EYE); put(x + 2, 31, EYE);
      for (let i = -1; i <= 1; i++) put(x + i, 32, EYE);
    }
    for (const x of [28, 50]) for (let i = 0; i < 3; i++) { put(x + i, 34, BLUSH); put(x + i, 35, BLUSH); }
    put(39, 34, EYE); put(40, 35, EYE); put(41, 34, EYE);
    spark(12, 45, t - 4, GLOW);
    spark(47, 59, t - 20, GLOW);
    spark(69, 49, t - 36, GLOW);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_dream_star_mobile_iso;
},
function(){
const mat_gold_ingot_stack_iso = (() => {
  // 金の延べ棒束　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  // 軸 a のまわりに角 q だけ回す行列
  function rot(a, q) {
    const n = Math.hypot(a[0], a[1], a[2]), x = a[0] / n, y = a[1] / n, z = a[2] / n, c = Math.cos(q), s = Math.sin(q), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pv を中心に回し、mv だけ動かした位置に部品を置く
  function at(m, pv, mv, fn) {
    M = m;
    T = [0, 1, 2].map(i => pv[i] + mv[i] - (m[i * 3] * pv[0] + m[i * 3 + 1] * pv[1] + m[i * 3 + 2] * pv[2]));
    fn();
    M = T = null;
  }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function scr(p) { const w = world(p, M, T); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 40, OY = 49, PERIOD = 48;
  const GOLD = R("5e2c04 ae620c e4981a ffc62c ffe96e fffbd4");
  const GLINT = hx("ffd23a");
  let T0 = 0;

  // 台形の延べ棒。長い軸を手前左へ向け、下段の2本が左右に並んで見える向きに置く
  function ingot(cx, cy, z0) {
    const h = 10, ax = 17, ay = 8.2, bx = 13.5, by = 5.6;
    const P = [0, 0, 1, z0 + h, 0, 0, -1, -z0];
    for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = nx ? ax : ay, b = nx ? bx : by, n = Math.hypot(h, a - b);
      const v = [nx * h / n, ny * h / n, (a - b) / n];
      P.push(v[0], v[1], v[2], v[0] * (cx + nx * a) + v[1] * (cy + ny * a) + v[2] * z0);
    }
    const mat = (x, y, z, l, sp, sx, sy, fi) => {
      const u = x - cx, v = y - cy, w = z - z0;
      let k;
      if (fi === 0) { // 上面：縁のきらめきと刻印
        const au = Math.abs(u), av = Math.abs(v);
        if (au > bx - 1.3 || av > by - 1.2) k = 4;
        else if (au < 7.5 && av < 3.2) k = au > 6.2 || av > 2.1 ? 2 : au / 3.4 + av / 2 < 1 ? 4 : 3;
        else k = 3;
      } else if (fi === 2) k = w > 8.6 ? 4 : w < 1.5 ? 1 : v < -3 + w * 0.3 ? 3 : 2; // 手前の木口
      else k = w > 8.6 ? 3 : w < 1.5 ? 0 : u > 7 - w * 0.5 ? 2 : 1; // 右の長い側面
      const d = x - y * 0.6 + z * 0.6 - (((T0 * 2.6 + 20) % 124.8) - 50);
      if ((d >= 0 && d < 3.5) || (d >= 5 && d < 6.2)) k = Math.min(5, k + (k >= 3 ? 2 : 1));
      return GOLD[k];
    };
    mat.line = GOLD[0];
    add(0, P, [cx - ax, cx + ax, cy - ay, cy + ay, z0, z0 + h], mat);
  }
  const view = fn => at(rot([0, 0, 1], 1.22), [0, 0, 0], [0, 0, 0], fn);

  function still() {}
  function move(t) {
    T0 = t;
    view(() => {
      ingot(0, -8.6, 0);
      ingot(0, 8.6, 0);
      ingot(0, 0, 10);
    });
  }
  function fx(t) {
    view(() => {
      [[[-13.5, 5.6, 20], 0], [[17, -16.8, 0], 12], [[13.5, -5.6, 20], 24], [[17, 16.8, 0], 36]].forEach(([p, at0]) => {
        const s = scr(p);
        spark(s[0], s[1], t - at0, GLINT);
      });
    });
    spark(60, 23, t - 6, GLINT);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_gold_ingot_stack_iso;
},
function(){
const mat_gem_emerald_cut_iso = (() => {
  // カットエメラルド　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  // 軸 a のまわりに角 q だけ回す行列
  function rot(a, q) {
    const n = Math.hypot(a[0], a[1], a[2]), x = a[0] / n, y = a[1] / n, z = a[2] / n, c = Math.cos(q), s = Math.sin(q), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pv を中心に回し、mv だけ動かした位置に部品を置く
  function at(m, pv, mv, fn) {
    M = m;
    T = [0, 1, 2].map(i => pv[i] + mv[i] - (m[i * 3] * pv[0] + m[i * 3 + 1] * pv[1] + m[i * 3 + 2] * pv[2]));
    fn();
    M = T = null;
  }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 40, OY = 40, PERIOD = 48;
  const EM = R("04352a 07593e 0c8050 17aa68 38d084 86f0b4 e8fff2");
  const GLINT = hx("9dffc8");
  let T0 = 0;

  // 八角形のステップカット：外周・2段の斜面・テーブル面を平面の組で作る
  const A = 20, B = 27, C = 9, G = 2, S = Math.SQRT1_2, E = (A + B - C) * S;
  const EDGES = [[1, 0, A], [S, S, E], [0, 1, B], [-S, S, E], [-1, 0, A], [-S, -S, E], [0, -1, B], [S, -S, E]];
  const P = [];
  for (const [a, b, e] of EDGES) {
    const n1 = Math.hypot(4, 3.5), n2 = Math.hypot(3, 5.5), n3 = Math.hypot(6, 7);
    P.push(a, 0, b, e);
    P.push(a * 4 / n1, 3.5 / n1, b * 4 / n1, (4 * e + 3.5 * G) / n1);
    P.push(a * 3 / n2, 5.5 / n2, b * 3 / n2, (3 * (e - 3.5) + 5.5 * (G + 4)) / n2);
    P.push(a * 6 / n3, -7 / n3, b * 6 / n3, (6 * e + 7 * G) / n3);
  }
  P.push(0, 1, 0, 9, 0, -1, 0, 8);

  const facet = (x, y, z, l, h, sx, sy, fi) => {
    if (fi === 32) { // テーブル面：入れ子の八角形の映り込み
      const m = Math.max(Math.abs(x) / 11, Math.abs(z) / 18, (Math.abs(x) + Math.abs(z)) / 25.3);
      const up = z - x * 1.3 > 0;
      let k = m > 0.9 ? (up ? 6 : 2) : m > 0.68 ? (up ? 2 : 3) : m > 0.46 ? (up ? 4 : 3) : x + z * 0.55 > 0 ? 2 : 3;
      const d = x + z * 0.7 - (((T0 * 1.6 + 30) % 76.8) - 40);
      if (m <= 0.9 && ((d >= 0 && d < 3.5) || (d >= 5.5 && d < 7))) k = Math.min(6, k + 2);
      return EM[k];
    }
    const edge = fi >> 2, type = fi & 3;
    let k = Math.round(2 + l * 2.6) + (type === 2 ? 1 : type === 0 ? -1 : 0);
    k = Math.max(1, Math.min(5, k));
    if (type === 2 && y < 6.9) k = Math.min(6, k + 1);
    if (edge === (Math.floor(T0 / 6) + 2) % 8 && type !== 3) k = Math.min(6, k + 2);
    return EM[k];
  };
  facet.line = EM[0];

  function still() {}
  function move(t) {
    T0 = t;
    const bob = 1.6 * Math.sin(t / PERIOD * Math.PI * 2);
    at(rot([0, 0, 1], -0.38), [0, 0, 0], [0, 0, bob], () => add(0, P, [-A, A, -8, 9, -B, B], facet));
  }
  function fx(t) {
    spark(24, 17, t - 4, GLINT);
    spark(55, 55, t - 22, GLINT);
    spark(53, 14, t - 36, GLINT);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_gem_emerald_cut_iso;
},
function(){
const mat_gem_ruby_cut_iso = (() => {
  // カットルビー　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  // 軸 a のまわりに角 q だけ回す行列
  function rot(a, q) {
    const n = Math.hypot(a[0], a[1], a[2]), x = a[0] / n, y = a[1] / n, z = a[2] / n, c = Math.cos(q), s = Math.sin(q), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pv を中心に回し、mv だけ動かした位置に部品を置く
  function at(m, pv, mv, fn) {
    M = m;
    T = [0, 1, 2].map(i => pv[i] + mv[i] - (m[i * 3] * pv[0] + m[i * 3 + 1] * pv[1] + m[i * 3 + 2] * pv[2]));
    fn();
    M = T = null;
  }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 40, OY = 33, PERIOD = 48;
  const RUBY = R("3a0418 680620 9a0b2a cc1436 ef3448 ff7c78 ffe2de");
  const GLINT = hx("ff9aa8");
  let SPIN = 0, SWEEP = 0;

  // ブリリアントカット：ガードル16面、上側16面、下側16面、テーブル面
  const RG = 23, P = [];
  const plane = (a, r, nr, nz, z) => {
    const n = Math.hypot(nr, nz);
    P.push(Math.cos(a) * nr / n, Math.sin(a) * nr / n, nz / n, (nr * r + nz * z) / n);
  };
  for (let k = 0; k < 16; k++) plane(k * Math.PI / 8, RG, 1, 0, 0);
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, b = a + Math.PI / 8;
    plane(a, RG, 7, 9, 1);
    plane(b, RG * 0.985, 6, 6, 1);
    plane(a, RG, 30, -23, -1);
    plane(b, RG * 0.985, 31.5, -22.6, -1);
  }
  P.push(0, 0, 1, 10);

  const facet = (x, y, z, l, h, sx, sy, fi) => {
    const az = Math.atan2(y, x), flash = Math.cos(az + SPIN - SWEEP) > 0.9;
    let k;
    if (fi === 48) { // テーブル面
      const r = Math.hypot(x, y), f = (az / (Math.PI / 4) + 8.5) % 1;
      k = r > 9.6 ? 5 : r < 4.5 ? (f < 0.5 ? 2 : 4) : f < 0.5 ? 3 : 4;
    } else if (fi < 16) k = l > 0.25 ? 5 : l > -0.1 ? 4 : 2;
    else {
      const type = (fi - 16) & 3;
      k = Math.round((type < 2 ? 1.8 : 2.5) + l * 2.4) + (type === 1 || type === 3 ? 1 : 0);
      k = Math.max(1, Math.min(5, k));
      if (type >= 2 && z < -18 && ((az / (Math.PI / 8) + 16) % 1) < 0.5) k = Math.min(5, k + 1);
    }
    if (flash && fi !== 48) k = Math.min(6, k + 2);
    return RUBY[k];
  };
  facet.line = RUBY[0];

  function still() {}
  function move(t) {
    const a = t / PERIOD * Math.PI * 2;
    SPIN = t / PERIOD * Math.PI / 4;
    SWEEP = a * 2 + 2;
    at(rot([0, 0, 1], SPIN), [0, 0, 0], [0, 0, 1.6 * Math.sin(a)], () => add(0, P, [-RG, RG, -RG, RG, -33, 10], facet));
  }
  function fx(t) {
    spark(15, 24, t - 4, GLINT);
    spark(53, 17, t - 20, GLINT);
    spark(63, 39, t - 36, GLINT);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_gem_ruby_cut_iso;
},
function(){
const mat_gem_sapphire_cut_iso = (() => {
  // カットサファイア　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  // 軸 a のまわりに角 q だけ回す行列
  function rot(a, q) {
    const n = Math.hypot(a[0], a[1], a[2]), x = a[0] / n, y = a[1] / n, z = a[2] / n, c = Math.cos(q), s = Math.sin(q), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pv を中心に回し、mv だけ動かした位置に部品を置く
  function at(m, pv, mv, fn) {
    M = m;
    T = [0, 1, 2].map(i => pv[i] + mv[i] - (m[i * 3] * pv[0] + m[i * 3 + 1] * pv[1] + m[i * 3 + 2] * pv[2]));
    fn();
    M = T = null;
  }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 40, OY = 40, PERIOD = 48;
  const SAP = R("060a38 0e1c6c 1832a0 2452d4 3880f4 86c0ff e6f6ff");
  const GLINT = hx("8fdcff");
  let T0 = 0;

  // だ円カット：12方向の外周・大小の斜面・テーブル面
  const A = 20, B = 26, P = [];
  const face = (t, scale, h, d, back) => {
    const x = Math.cos(t) / A, y = Math.sin(t) / B, m = Math.hypot(x, y);
    const a = x / m, b = y / m, e = scale / m, n = Math.hypot(h, d);
    P.push(a * h / n, (back ? -d : d) / n, b * h / n, (h * e + d * 1.5) / n);
  };
  for (let k = 0; k < 12; k++) {
    const t = k * Math.PI / 6;
    face(t, 1, 1, 0);
    face(t, 1, 7, 8);
    face(t + Math.PI / 12, 0.955, 8, 7.4);
    face(t, 1, 8, 7, true);
  }
  P.push(0, 1, 0, 8.5, 0, -1, 0, 9);

  const facet = (x, y, z, l, h, sx, sy, fi) => {
    let k;
    if (fi === 48) { // テーブル面：放射状の映り込み
      const u = x / 12, w = z / 17.5, q = Math.hypot(u, w), a = Math.atan2(w, u) + Math.PI;
      if (q < 0.34 + 0.2 * Math.abs(Math.cos(a * 3))) k = w > u * 0.4 ? 5 : 4;
      else k = Math.floor(a / (Math.PI / 6)) % 2 ? 2 : 3;
      if (q > 0.86) k = w - u > 0.2 ? 5 : 3;
      const d = x + z * 0.8 - (((T0 * 1.6 + 30) % 76.8) - 40);
      if (d >= 0 && d < 3) k = Math.min(6, k + 2);
      return SAP[k];
    }
    const n = fi >> 2, type = fi & 3, now = Math.floor(T0 / 4) % 12;
    if (type === 0) k = l > 0.3 ? 5 : l > -0.1 ? 3 : 2;
    else {
      k = Math.round(1.9 + l * 2.6) + (type === 1 ? (n % 2 ? 1 : 0) : (n % 2 ? -1 : 1));
      k = Math.max(1, Math.min(5, k));
    }
    if (type !== 3 && n === now) k = Math.min(6, k + 2);
    else if (type !== 3 && n === (now + 11) % 12) k = Math.min(6, k + 1);
    return SAP[k];
  };
  facet.line = SAP[0];

  function still() {}
  function move(t) {
    T0 = t;
    const bob = 1.6 * Math.sin(t / PERIOD * Math.PI * 2);
    at(rot([0, 0, 1], -0.35), [0, 0, 0], [0, 0, bob], () => add(0, P, [-A - 1, A + 1, -9, 9, -B - 1, B + 1], facet));
  }
  function fx(t) {
    spark(27, 16, t - 8, GLINT);
    spark(57, 48, t - 26, GLINT);
    spark(19, 55, t - 38, GLINT);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_gem_sapphire_cut_iso;
},
function(){
const mat_clay_lump_iso = (() => {
  // 茶色の粘土塊　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }
  function ell(cx, cy, cz, a, b, c, mat) { add(2, [cx, cy, cz, a, b, c], [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat); }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 38, OY = 55, PERIOD = 32;
  const CLAY = R("561e16 84321e b64e2a da723e f4a266");
  const SHINE = hx("ffd2a4"), GLINT = hx("ffc890");

  // 粘土の表面：ざらつき・親指のくぼみ・指でならした筋。座標は塊ごとに正規化するので揺れても模様がずれない
  function clay(c, r, mark) {
    const f = (x, y, z, l, h, sx, sy) => {
      const u = (x - c[0]) / r[0], v = (y - c[1]) / r[1], w = (z - c[2]) / r[2];
      let k = l + 0.06 + bay(sx, sy) * 0.3;
      if (mark) {
        const col = mark(u, v, w);
        if (col >= 0) return CLAY[col];
      }
      if (h > 0.994) return SHINE;
      const n = Math.sin(u * 23 + v * 7) * Math.sin(v * 19 - w * 11) * Math.sin(w * 17 + u * 5);
      if (n > 0.5) k -= 0.4; else if (n < -0.62) k += 0.3;
      return CLAY[lvl(k)];
    };
    f.line = CLAY[0];
    ell(c[0], c[1], c[2], r[0], r[1], r[2], f);
  }
  // 斜めに長い親指のくぼみ（上の内壁は影、下の縁は光る）
  const thumb = (u, v, w) => {
    const a = (u - v) * 0.71, b = w - 0.3;
    if (u + v < 0.4) return -1;
    const p = a * 0.8 + b * 0.6, q = b * 0.8 - a * 0.6;
    const d = Math.hypot((p - 0.08) / 0.36, q / 0.2);
    if (d < 1) return q > -0.02 ? 1 : 3;
    return d < 1.35 && q < 0 ? 4 : -1;
  };
  const crease = (u, v, w) => {
    const d = w - 0.28 + (u + v) * 0.18 + Math.sin((u - v) * 4) * 0.05;
    if (v < 0.2 || u - v > 0.1 || u - v < -1.1) return -1;
    return Math.abs(d) < 0.055 ? 1 : d < -0.055 && d > -0.15 ? 4 : -1;
  };

  function still() {}
  function move(t) {
    const a = t / PERIOD * Math.PI * 2, q = 0.1 * Math.sin(a * 2) * (0.65 + 0.35 * Math.cos(a));
    const w = 1 - q * 0.5, h = 1 + q;
    grp(() => {
      clay([0, 0, 13 * h], [23 * w, 21 * w, 15 * h], thumb);
      clay([-6, 3, 21 * h], [15 * w, 14 * w, 13 * h], crease);
      clay([7, -8, 14 * h], [15 * w, 13 * w, 11 * h]);
    });
    clay([21, 12, 4.5], [6.4, 6.4, 6.6]);
  }
  function fx(t) {
    spark(27, 22, t - 4, GLINT);
    spark(63, 41, t - 18, GLINT);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_clay_lump_iso;
},
function(){
const mat_silk_thread_spool_iso = (() => {
  // 白い絹糸巻き　12fps・アイソメトリック立体
  // 座標は x＝右手前、y＝左手前、z＝上（画面 sx = OX + x - y、sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN).fill(-1e9), oid = new Int16Array(LEN);

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; }
  function R(s) { return s.split(" ").map(hx); }
  const OUT = hx("251728"), WHITE = hx("fffefd");
  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function lvl(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let list = [], nid = 1, gid = 0, M = null, T = null;
  function add(k, p, b, mat) { list.push({ k, p, b, mat, M, T, id: gid || nid++ }); }
  function world(p, m, t) {
    return m ? [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]] : p;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }
  // 縦の円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const r = Math.max(r0, r1);
    add(1, [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], [cx - r, cx + r, cy - r, cy + r, z0, z1], mat);
  }
  // [高さ, 半径] を積んだ回転体
  function lathe(cx, cy, prof, mat) {
    grp(() => { for (let i = 1; i < prof.length; i++) cyl(cx, cy, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat); });
  }

  let HS = 0, NX = 0, NY = 0, NZ = 0, FI = 0;
  function hit(k, p, ox, oy, oz, dx, dy, dz) {
    if (k === 0) { // 平面で囲んだ凸立体
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ox - p[i + 1] * oy - p[i + 2] * oz;
        if (den > 1e-9) { if (num < hi * den) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num < lo * den) lo = num / den; }
        else if (num < 0) return false;
      }
      if (hi < lo || bi < 0) return false;
      HS = hi; NX = p[bi]; NY = p[bi + 1]; NZ = p[bi + 2]; FI = bi >> 2;
    } else if (k === 1) { // 円すい台
      const ux = ox - p[0], uy = oy - p[1], kk = p[5], w = p[4] + kk * (oz - p[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, C = ux * ux + uy * uy - w * w;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (p[2] - oz) / dz; zb = (p[3] - oz) / dz; if (za > zb) { const q = za; za = zb; zb = q; } }
      else if (oz < p[2] || oz > p[3]) return false;
      let s = zb, side = false;
      const D = B * B - A * C;
      if (D < 0) { if (A > 0) return false; }
      else if (Math.abs(A) > 1e-6) {
        const q = Math.sqrt(D);
        let a = (-B - q) / A, b = (-B + q) / A;
        if (a > b) { const v = a; a = b; b = v; }
        if (A > 0) { if (b < zb) { s = b; side = true; } if (s < a) return false; }
        else if (zb > a && zb < b) { s = a; side = true; }
      }
      if (s < za) return false;
      HS = s; FI = side ? 0 : 1;
      if (side) {
        const x = ux + s * dx, y = uy + s * dy, nz = -kk * (p[4] + kk * (oz + s * dz - p[2])), n = Math.hypot(x, y, nz) || 1;
        NX = x / n; NY = y / n; NZ = nz / n;
      } else { NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1; }
    } else { // だ円体
      const x = (ox - p[0]) / p[3], y = (oy - p[1]) / p[4], z = (oz - p[2]) / p[5], ex = dx / p[3], ey = dy / p[4], ez = dz / p[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, a = (x + s * ex) / p[3], b = (y + s * ey) / p[4], c = (z + s * ez) / p[5], n = Math.hypot(a, b, c) || 1;
      HS = s; NX = a / n; NY = b / n; NZ = c / n; FI = 0;
    }
    return true;
  }

  function raster() {
    for (const o of list) {
      const b = o.b, m = o.M, t = o.T;
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let c = 0; c < 8; c++) {
        const p = world([b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]], m, t);
        const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) / 2 - p[2];
        xa = Math.min(xa, sx); xb = Math.max(xb, sx); ya = Math.min(ya, sy); yb = Math.max(yb, sy);
      }
      xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
      ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let py = ya; py <= yb; py++) {
        let seen = false;
        for (let px = xa; px <= xb; px++) {
          const u = px + 0.513 - OX, v = py + 0.507 - OY;
          let ox = v + u / 2, oy = v - u / 2, oz = 0;
          if (m) {
            const p = ox - t[0], q = oy - t[1], r = -t[2];
            ox = m[0] * p + m[3] * q + m[6] * r; oy = m[1] * p + m[4] * q + m[7] * r; oz = m[2] * p + m[5] * q + m[8] * r;
          }
          if (!hit(o.k, o.p, ox, oy, oz, dx, dy, dz)) { if (seen) break; continue; }
          seen = true;
          const i = py * size + px, d = 2 * v + 3 * HS;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (m) {
            nx = m[0] * NX + m[1] * NY + m[2] * NZ; ny = m[3] * NX + m[4] * NY + m[5] * NZ; nz = m[6] * NX + m[7] * NY + m[8] * NZ;
          }
          const l = -0.25 * nx + 0.5 * ny + 0.83 * nz, mat = o.mat;
          let c;
          if (typeof mat === "function") {
            c = mat(ox + HS * dx, oy + HS * dy, oz + HS * dz, l, 0.18 * nx + 0.6 * ny + 0.78 * nz, px, py, FI);
            if (!c) continue;
            lin[i] = mat.line || OUT;
          } else { c = mat[lvl(l)]; lin[i] = mat[0]; }
          col[i] = c; dep[i] = d; oid[i] = o.id;
        }
      }
    }
    list = [];
  }

  // 部品の境目の線と、外周の輪郭
  function finish() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function scr(p) { const w = world(p, M, T); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  // 前後関係に従う線（ひも・弦・茎など）。w は太さ
  function seg(p, q, c, w = 1) {
    const a = scr(p), b = scr(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const f = k / n, x = Math.floor(a[0] + (b[0] - a[0]) * f), y = Math.floor(a[1] + (b[1] - a[1]) * f), d = a[2] + (b[2] - a[2]) * f + 1.5;
      for (let j = 0; j < w * w; j++) {
        const X = x + j % w, Y = y + (j / w | 0), i = Y * size + X;
        if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || d <= dep[i]) continue;
        col[i] = c; dep[i] = d; oid[i] = 999; lin[i] = OUT;
      }
    }
  }
  // 3次ベジェ曲線上の点
  function bez(p, s) {
    const t = 1 - s;
    return [0, 1, 2].map(i => t * t * t * p[0][i] + 3 * t * t * s * p[1][i] + 3 * t * s * s * p[2][i] + s * s * s * p[3][i]);
  }
  // 十字のきらめき。age が 0〜7 の間だけ描く
  function spark(x, y, age, c) {
    if (age < 0 || age > 7) return;
    x = Math.round(x); y = Math.round(y);
    const r = [1, 2, 3, 4, 3, 2, 2, 1][age];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = -r; i <= r; i++) {
        for (const [X, Y] of [[x + i, y], [x, y + i]]) {
          if (pass) put(X, Y, Math.abs(i) === r && r > 1 ? c : WHITE);
          else for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!col[(Y + b) * size + X + a]) put(X + a, Y + b, OUT);
        }
      }
    }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, c);
  }

  const OX = 38, OY = 60, PERIOD = 48;
  const WOOD = R("4a2410 7c441e b4763a d8a05a f4cc8c");
  const SILK = R("7e78a8 aca8cc d8d6ec f2f1fc ffffff");
  const HOLE = hx("2a1208"), STEEL = hx("cfd8ee"), DARK = hx("5a5a7c"), GLINT = hx("cfe4ff");
  let SHEEN = 1.5;

  const wood = (x, y, z, l, h, sx, sy) => {
    const r = Math.hypot(x, y);
    if (l > 0.8) {
      if (r < 4.2) return HOLE;
      if (r < 5.8) return WOOD[x + y > 0 ? 4 : 1];
      if (r > 15.8) return WOOD[4];
      return (r + 0.6 * Math.sin(Math.atan2(y, x) * 3)) % 4 < 1.2 ? WOOD[2] : WOOD[3];
    }
    if (h > 0.97) return WOOD[4];
    return WOOD[lvl(l + bay(sx, sy) * 0.25)];
  };
  wood.line = WOOD[0];
  // 横に巻いた絹糸の筋と、動くつや
  const silk = (x, y, z, l) => {
    const a = Math.atan2(y, x), d = Math.abs(a - SHEEN);
    let k = Math.min(3, lvl(l + 0.3));
    if ((z - a * 1.2 + 40) % 2.9 < 0.9) k = Math.max(0, k - 1);
    if (d < 0.11) return SILK[4];
    if (d < 0.25) k = Math.min(4, k + 1);
    return SILK[k];
  };
  silk.line = SILK[0];

  function flange(z) {
    lathe(0, 0, [[z, 17], [z + 1.5, 18.4], [z + 4.5, 18.4], [z + 6, 17.1]], wood);
  }
  function still() {
    flange(0);
    flange(33);
  }
  function move(t) {
    const a = t / PERIOD * Math.PI * 2, s = Math.sin(a);
    SHEEN = 1.35 + 0.75 * s;
    lathe(0, 0, [[6, 13], [9, 14.8], [19.5, 15.6], [30, 14.8], [33, 13]], silk);
    // ふわりと伸びた糸先
    const path = [[14, 6, 19], [25, 7, 25 + 2 * s], [19, -8, 6 - 2 * s], [25 + s, -8 - s, 12 + 3.5 * Math.sin(a * 2)]];
    for (let i = 0; i < 20; i++) seg(bez(path, i / 20), bez(path, (i + 1) / 20), SILK[3], i < 14 ? 2 : 1);
    // 糸に刺した針
    seg([-2, 12, 16], [-9, 23, 36], STEEL);
    seg([-2.6, 13, 18], [-7, 20, 30.5], STEEL, 2);
    seg([-8.3, 22, 34], [-8.6, 22.4, 34.8], DARK);
  }
  function fx(t) {
    spark(27, 30, t - 2, GLINT);
    spark(56, 13, t - 24, GLINT);
  }

  still(); raster();
  const base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), id: nid };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.id;
    move(t); raster(); finish(); fx(t);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_silk_thread_spool_iso;
}
]);
