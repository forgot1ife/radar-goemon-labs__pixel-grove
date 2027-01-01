window.pixelBatch("9651-iso",[
function(){
const mat_wheat_sheaf_iso = (() => {
  // 黄金の麦束　12fps・アイソメトリック立体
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
  // 立体の後ろ側（何もない所）にだけ置く点
  function behind(x, y, c) { x = Math.round(x); y = Math.round(y); if (!col[y * size + x]) put(x, y, c); }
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

  const OX = 40, OY = 65, PERIOD = 48;
  const STRAW = R("6a360c a4621a d8981f f6c638 ffea86");
  const RED = R("56081c 941226 d02a30 f85a4c ffaa94");
  const GLINT = hx("fff0a0");
  // [画面の左右位置, 手前(+)/奥(-), 穂先の高さ]
  const HEADS = [[-17, -5, 46], [-6, -5, 53], [7, -5, 53], [18, -5, 46], [-23, 4, 40], [-12, 4, 47], [0, 4, 51], [12, 4, 47], [23, 4, 40]];
  // 左右 h・奥行き d（画面基準）を立体の座標へ直す
  const spot = (h, d, z) => [h / 2 + d, -h / 2 + d, z];

  function layout(t) {
    const a = t / PERIOD * Math.PI * 2;
    return HEADS.map(([h, d, z], i) => {
      const sway = 2.2 * Math.sin(a + i * 0.7 + (d < 0 ? 1.6 : 0));
      const tipH = h + sway, baseH = h * 0.5 + sway * 0.35, baseZ = z - 15;
      const dh = tipH - baseH, dz = z - baseZ, n = Math.hypot(dh, dz);
      return { d, i, tipH, z, baseH, baseZ, ux: dh / n, uz: dz / n };
    });
  }
  function grain(h, d, z, light) {
    const p = spot(h, d, z);
    const f = (x, y, w, l) => {
      const k = lvl(l + light) - (w - p[2] < -0.9 ? 1 : 0);
      return STRAW[Math.max(1, Math.min(4, k))];
    };
    f.line = STRAW[0];
    ell(p[0], p[1], p[2], 1.9, 1.9, 2.5, f);
  }

  function still() {
    lathe(0, 0, [[15, 6], [16.5, 7], [20, 7], [21.5, 6]], RED);
    ball([5.6, 5.6, 18.5], 2.7, gloss(RED, 0.95));
    ell(2.5, 9.5, 20.5, 3.2, 3.2, 2.4, RED);
    ell(9.5, 2.5, 20.5, 3.2, 3.2, 2.4, RED);
    seg([6, 6.5, 16], [4.5, 11, 7], RED[3], 2);
    seg([7, 5.5, 16], [12.5, 6.5, 8], RED[2], 2);
  }
  function move(t) {
    for (const e of layout(t)) {
      const foot = spot(HEADS[e.i][0] * 0.62, e.d, 0), tie = spot(HEADS[e.i][0] * 0.09, e.d * 0.4, 18);
      const tone = STRAW[[2, 3, 1][e.i % 3]];
      seg(foot, tie, tone, 2);
      seg(tie, spot(e.baseH, e.d, e.baseZ + 1), tone, 2);
      seg(foot, [foot[0], foot[1], foot[2] + 0.8], STRAW[4], 2);
      grp(() => {
        for (let j = 0; j < 8; j++) {
          const along = 1 + j * 1.65, side = j % 2 ? 1.5 : -1.5;
          grain(e.baseH + e.ux * along + e.uz * side, e.d, e.baseZ + e.uz * along - e.ux * side, j % 2 ? 0.05 : 0.45);
        }
        grain(e.baseH + e.ux * 15, e.d, e.baseZ + e.uz * 15, 0.3);
      });
    }
  }
  function fx(t) {
    // 穂先から伸びる細いのぎ
    for (const e of layout(t)) {
      const s = scr(spot(e.tipH, e.d, e.z));
      for (let i = 2; i < 8; i++) {
        behind(s[0] + e.ux * i, s[1] - e.uz * i, STRAW[1]);
        if (i < 6) {
          behind(s[0] + e.ux * i + e.uz * (i * 0.5 + 1), s[1] - e.uz * i + 2 + e.ux * i * 0.5, STRAW[2]);
          behind(s[0] + e.ux * i - e.uz * (i * 0.5 + 1), s[1] - e.uz * i + 2 - e.ux * i * 0.5, STRAW[2]);
        }
      }
    }
    spark(20, 24, t - 6, GLINT);
    spark(61, 27, t - 28, GLINT);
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
return mat_wheat_sheaf_iso;
},
function(){
const mat_glass_pane_blue_iso = (() => {
  // 透明ガラス板　12fps・アイソメトリック立体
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

  const OX = 40, OY = 62, PERIOD = 48;
  const GLASS = R("1d4e74 3580a8 74bede aee2f2 e6fbff");
  const GLINT = hx("bdf0ff");
  let T0 = 0;

  // 正面の4辺を面取りした厚板
  const S = Math.SQRT1_2;
  const P = [1, 0, 0, 20, -1, 0, 0, 20, 0, 1, 0, 4, 0, -1, 0, 4, 0, 0, 1, 44, 0, 0, -1, 0,
    S, S, 0, 20.5 * S, -S, S, 0, 20.5 * S, 0, S, S, 44.5 * S, 0, S, -S, 0.5 * S];

  const pane = (x, y, z, l, h, sx, sy, fi) => {
    const s = x + z - (((T0 * 2.4 + 58) % 115.2) - 30);
    const shine = (s >= 0 && s < 6) || (s >= 9 && s < 11);
    if (fi === 2) {
      if (shine) return GLASS[4];
      // 厚みの向こうに透けて見える奥の辺
      const bx = x - 8, bz = z - 8;
      if (Math.abs(bx + 18) < 0.8 && bz > 2) return GLASS[1];
      if (Math.abs(bz - 2) < 0.8 && bx > -18.8) return GLASS[1];
      if (Math.abs(bx + 16.8) < 0.7 && bz > 3.4) return GLASS[4];
      if (Math.abs(bz - 3.4) < 0.7 && bx > -17) return GLASS[4];
      if (bx < -18 || bz < 2) return GLASS[3];
      const g = (z - 24) / 40 - x / 52 + bay(sx, sy) * 0.3;
      return GLASS[g > 0.2 ? 3 : 2];
    }
    if (fi === 7 || fi === 8) return GLASS[4];
    if (fi === 6) return GLASS[shine ? 4 : 2];
    if (fi === 9) return GLASS[shine ? 3 : 1];
    if (fi === 4) return GLASS[Math.abs(y + 0.5) < 0.9 ? 4 : 3];
    const g = z - (((T0 * 1.3 + 20) % 62.4) - 8);
    if (Math.abs(y + 0.8) < 0.8) return GLASS[2];
    return GLASS[Math.abs(g) < 3 ? 3 : 1];
  };
  pane.line = GLASS[0];

  function still() {}
  function move(t) {
    T0 = t;
    add(0, P, [-20, 20, -4, 4, 0, 44], pane);
  }
  function fx(t) {
    spark(19, 13, t - 2, GLINT);
    spark(55, 68, t - 20, GLINT);
    spark(58, 34, t - 34, GLINT);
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
return mat_glass_pane_blue_iso;
},
function(){
const inst_acoustic_banjo_iso = (() => {
  // 丸胴のバンジョー　12fps・アイソメトリック立体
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

  const OX = 41, OY = 64, PERIOD = 48;
  const WOOD = R("3c1808 6c3010 a04e1c cc742e f0a458");
  const DARK = R("1e0e0c 3a1c14 58301e 7a462a a86c40");
  const STEEL = R("45446a 74769a aab0cc dce2f2 ffffff");
  const SKIN = R("9a8c98 c8bcc0 e8e0da f8f4ec ffffff");
  const BRASS = hx("e8c060"), WIRE = hx("6e5e80"), LIGHT = hx("d8d4e8");
  const CYAN = hx("58d4ff"), PINK = hx("ff7ea8"), GOLD = hx("ffd23a");

  // 胴の中心 (CX, CZ) と、ネックの向きに沿った座標
  const CX = -8.5, CZ = 17, DX = Math.cos(0.84), DZ = Math.sin(0.84);
  const along = (a, b) => [CX + DX * a - DZ * b, CZ + DZ * a + DX * b];
  const quad = (a0, a1, w0, w1) => [along(a0, -w0), along(a1, -w1), along(a1, w1), along(a0, w0)];
  const circle = r => Array.from({ length: 28 }, (_, i) => [CX + Math.cos(i / 28 * Math.PI * 2) * r, CZ + Math.sin(i / 28 * Math.PI * 2) * r]);

  const drum = (x, y, z, l, h, sx, sy, fi) => {
    if (fi !== 28) return h > 0.96 ? STEEL[4] : STEEL[lvl(l + bay(sx, sy) * 0.25)];
    const u = x - CX, w = z - CZ, r = Math.hypot(u, w), q = (w - u) / (r || 1);
    if (r > 13.7) return STEEL[q > 0.5 ? 4 : q > -0.6 ? 3 : 2];
    if (r > 12.4) return STEEL[q > 0.5 ? 1 : 2];
    const d = (w - u) / 26 + bay(sx, sy) * 0.3;
    return SKIN[d > 0.25 ? 4 : d > -0.22 ? 3 : 2];
  };
  drum.line = STEEL[0];
  const neck = (x, y, z, l, h, sx, sy, fi) => {
    if (fi !== 4) return WOOD[lvl(l)];
    const a = (x - CX) * DX + (z - CZ) * DZ, b = (z - CZ) * DX - (x - CX) * DZ;
    if (Math.abs(b) > 4.2) return WOOD[3];
    if ((a - 13) % 4.6 < 1) return DARK[4];
    return DARK[2];
  };
  neck.line = DARK[0];
  const headstock = (x, y, z, l, h, sx, sy, fi) => {
    if (fi !== 4) return WOOD[lvl(l)];
    const a = (x - CX) * DX + (z - CZ) * DZ, b = (z - CZ) * DX - (x - CX) * DZ;
    if (Math.abs(b) > 4 || a > 44.5) return WOOD[3];
    return Math.hypot(a - 41.8, b) < 1.6 ? STEEL[3] : DARK[2];
  };
  headstock.line = DARK[0];
  const view = fn => at(rot([0, 0, 1], -0.35), [0, 0, 0], [0, 0, 0], fn);

  function still() {
    view(() => {
      prism(1, -6, 1, circle(15), gloss(WOOD, 0.95));
      prism(1, 1, 4, circle(16), drum);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        ball([CX + Math.cos(a) * 16.2, 0, CZ + Math.sin(a) * 16.2], 1.3, STEEL);
      }
      prism(1, 0, 5.5, quad(12.5, 37, 5, 4.6), neck);
      prism(1, 0, 5, quad(37, 46.5, 4.8, 5.8), headstock);
      for (const [a, b] of [[40, 7.2], [44, 7.8], [40, -7.2], [44, -7.8], [25, 6.4]]) {
        const p = along(a, b);
        ball([p[0], 3, p[1]], 2, gloss(STEEL, 0.9));
      }
      prism(1, 4, 6, quad(-15.5, -10.5, 2.6, 4), STEEL);
      prism(1, 4, 6.5, quad(-7.5, -5, 5.6, 5.6), WOOD);
    });
  }
  // 弦は縁取りなしの1px線。皮の上では濃く、指板の上では明るくする
  function strings(t) {
    const vib = [1.3, -1.1, 0.8, -0.5][t % 12] || 0;
    view(() => {
      for (let i = -2; i <= 2; i++) {
        const v = vib * (i % 2 ? -1 : 1);
        const pts = [along(-11, i * 2), along(-6, i * 2.15), along(12.5, i * 2 + v), along(38, i * 1.85)];
        for (let k = 0; k < 3; k++) {
          const a = scr([pts[k][0], 7, pts[k][1]]), b = scr([pts[k + 1][0], 7, pts[k + 1][1]]);
          const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
          const c = k < 2 ? WIRE : Math.abs(i) === 1 ? BRASS : LIGHT;
          for (let j = 0; j <= n; j++) put(Math.floor(a[0] + (b[0] - a[0]) * j / n), Math.floor(a[1] + (b[1] - a[1]) * j / n), c);
        }
      }
    });
  }
  function note(x, y, c) { icon(x, y, ["..##.", "..#.#", "..#..", "###..", "##o..", "....."], c); }
  function fx(t) {
    strings(t);
    [[14, 26, 0, CYAN], [25, 18, 16, GOLD], [62, 52, 32, PINK]].forEach(([x, y, at0, c]) => {
      const age = (t - at0 + PERIOD) % PERIOD;
      if (age < 22) note(x + Math.round(Math.sin(age * 0.5) * 1.5), y - Math.round(age * 0.5), c);
    });
    spark(21, 50, t % 24, GOLD);
  }
  function move() {}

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
return inst_acoustic_banjo_iso;
},
function(){
const inst_wood_castanets_iso = (() => {
  // 赤青カスタネット　12fps・アイソメトリック立体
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

  const OX = 40, OY = 58, PERIOD = 24;
  const RED = R("56061a 941024 d2242e f8544a ffb09c");
  const BLUE = R("0c1456 142a94 2150d4 4c86f4 b0d4ff");
  const CORD = R("8886aa bcbad6 e8e8f4 fbfbff ffffff");
  const HOLE = hx("2a0610"), GOLD = hx("ffd23a"), CYAN = hx("58d4ff");
  // 開いた状態から勢いよく閉じて、はね返るように開く
  const ANG = [.52, .55, .55, .55, .54, .52, .44, .3, .14, 0, 0, 0, .07, .16, .26, .35, .42, .47, .51, .53, .54, .55, .54, .53];
  const hinge = [-14.85, 14.85, 9.5];

  const bottom = (x, y, z, l, h, sx, sy) => {
    if (l > 0.8) { // 内側のくぼみ
      const r = Math.hypot(x, y);
      if (r < 13) return BLUE[(x + y) * 0.5 + r * 0.4 > 1 + bay(sx, sy) * 5 ? 2 : 1];
      if (r < 15) return BLUE[x + y > 0 ? 1 : 4];
      return BLUE[3];
    }
    return h > 0.95 ? BLUE[4] : BLUE[lvl(l + bay(sx, sy) * 0.25)];
  };
  bottom.line = BLUE[0];
  const lid = (x, y, z, l, h, sx, sy) => {
    if (z > 15) { // ゴムひもを通す2つの穴
      const a = Math.hypot(x + 11, y - 6), b = Math.hypot(x + 6, y - 11);
      if (a < 1.5 || b < 1.5) return HOLE;
      const q = Math.max(0, Math.min(1, ((x + 11) * 5 + (y - 6) * 5) / 50));
      if (Math.hypot(x + 11 - q * 5, y - 6 - q * 5) < 1.3) return CORD[3];
      const w = Math.hypot(x, y);
      if (w > 10.5 && w < 11.8 && x + y > -6) return RED[x + y > 6 ? 1 : 4];
    }
    if (h > 0.972) return RED[4];
    return RED[Math.min(3, lvl(l + bay(sx, sy) * 0.22))];
  };
  lid.line = RED[0];

  function still() {
    lathe(0, 0, [[0, 16.5], [2, 19.8], [4, 21], [7, 21], [9, 19.5]], bottom);
    ball([-16, 16, 9.5], 3, gloss(CORD, 0.9));
    seg([-16.5, 17, 9], [-16, 20, -1], CORD[3], 2);
    seg([-18, 16, 9], [-21, 15, 1], CORD[2], 2);
  }
  function move(t) {
    at(rot([-1, -1, 0], ANG[t]), hinge, [0, 0, 0], () => {
      lathe(0, 0, [[10, 19.5], [12, 21], [14.5, 21], [17, 19.2], [18.8, 14.5], [19.8, 8], [20.2, 2]], lid);
      seg([-11, 6, 20], [-16, 14, 14], CORD[3], 2);
      seg([-16, 14, 14], hinge, CORD[2], 2);
    });
  }
  function note(x, y, c) { icon(x, y, ["..##.", "..#.#", "..#..", "###..", "##o..", "....."], c); }
  function fx(t) {
    spark(69, 47, t - 9, GOLD);
    spark(56, 68, t - 10, GOLD);
    const age = (t - 9 + PERIOD) % PERIOD;
    if (age < 13) {
      note(9, 27 - age, CYAN);
      note(64, 22 - Math.round(age * 0.8), GOLD);
    }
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
return inst_wood_castanets_iso;
},
function(){
const inst_silver_bell_hand_iso = (() => {
  // 金のハンドベル　12fps・アイソメトリック立体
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
  // 立体の後ろ側（何もない所）にだけ置く点
  function behind(x, y, c) { x = Math.round(x); y = Math.round(y); if (!col[y * size + x]) put(x, y, c); }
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

  const OX = 40, OY = 58, PERIOD = 32;
  const GOLD = R("5e2e06 9c580c dc9418 ffc630 fff2a0");
  const BLACK = R("0c0a18 1c1a30 2e2c48 4c4a6c b4b2dc");
  const WAVE = hx("e8a41c"), WAVE2 = hx("b8700e"), GLINT = hx("ffe66d");

  // 縦の映り込み帯と飾り筋のある金属
  const metal = (x, y, z, l, h, sx, sy) => {
    if (h > 0.975) return WHITE;
    const a = Math.atan2(y, x);
    if (Math.abs(z - 8) < 0.7 || Math.abs(z - 23) < 0.6) return GOLD[1];
    if (Math.abs(z - 9.4) < 0.7) return GOLD[4];
    if (Math.abs(a - 1.85) < 0.16) return GOLD[4];
    if (Math.abs(a - 0.1) < 0.14) return GOLD[1];
    if (Math.abs(a + 0.35) < 0.14) return GOLD[3];
    return GOLD[Math.min(3, lvl(l + 0.06 + bay(sx, sy) * 0.3))];
  };
  metal.line = GOLD[0];

  function still() {}
  function move(t) {
    const a = t / PERIOD * Math.PI * 2, q = 0.19 * Math.sin(a), c = 3.5 * Math.sin(a - 1.1);
    at(rot([1, 1, 0], q), [0, 0, 36], [0, 0, 0], () => {
      ball([6 + c / 2, 6 - c / 2, -7], 3.6, gloss(GOLD, 0.93));
      lathe(0, 0, [[0, 16.8], [1.5, 18.4], [3, 18.4], [4.5, 16.2]], gloss(GOLD, 0.95));
      lathe(0, 0, [[4, 15.6], [7, 14], [12, 12.8], [19, 12], [24, 10.8], [27, 9], [29, 6.6], [30, 3.5]], metal);
      lathe(0, 0, [[29.5, 5.4], [31, 6], [33, 5]], gloss(GOLD, 0.94));
      lathe(0, 0, [[33, 3.6], [35, 4.6], [39, 4.2], [44, 5.2], [46, 4.4]], gloss(BLACK, 0.95));
      ball([0, 0, 47], 4.6, gloss(BLACK, 0.95));
    });
  }
  // 広がる音の輪
  function fx(t) {
    for (const [side, at0] of [[-1, 4], [1, 20]]) {
      const age = (t - at0 + PERIOD) % PERIOD;
      if (age > 11) continue;
      for (const [r, c] of [[23 + age, WAVE], [18 + age, WAVE2]]) {
        if (r > 34) continue;
        for (let a = -0.5; a <= 0.5; a += 0.03) {
          const x = 40 + side * r * Math.cos(a), y = 27 + r * Math.sin(a);
          behind(x, y, c);
          behind(x + side, y, c);
        }
      }
    }
    spark(29, 46, t - 8, GLINT);
    spark(50, 62, t - 24, GLINT);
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
return inst_silver_bell_hand_iso;
},
function(){
const inst_melodica_blue_iso = (() => {
  // 青い鍵盤ハーモニカ　12fps・アイソメトリック立体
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
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }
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
  // 3次ベジェ曲線上の点
  function bez(p, s) {
    const t = 1 - s;
    return [0, 1, 2].map(i => t * t * t * p[0][i] + 3 * t * t * s * p[1][i] + 3 * t * s * s * p[2][i] + s * s * s * p[3][i]);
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

  const OX = 40, OY = 53, PERIOD = 48;
  const BODY = R("0e3e74 176aa8 2a9cd8 62c8f2 c4f0ff");
  const IVORY = R("6c6c98 a8a8c8 d8d8ea f8f8ff ffffff");
  const EBONY = R("0c0a18 1c1a2c 2c2a44 46446a 8886b0");
  const LIT = R("a8600a e8a818 ffd438 fff08a ffffff");
  const CYAN = hx("58d4ff"), PINK = hx("ff7ea8"), GOLD = hx("ffd23a");

  const shell = (x, y, z, l) => {
    const cap = Math.abs(x) > 21.5, r = cap ? IVORY : BODY;
    if (l > 0.7) { // 上面と鍵盤の受け
      if (x > -19 && x < 19 && y > -4 && y < 8.3) return BODY[1];
      return r[y < -7 || x < -23.5 ? 4 : 3];
    }
    if (l > 0.2) {
      if (z < 2.2) return r[1];
      if (z > 7.2) return r[cap ? 3 : 4];
      if (x < -6 && x > -19 && z > 3.2 && z < 6.2) return (x + 40) % 3 < 1.3 ? BODY[0] : BODY[2];
      if (Math.hypot(x - 8, z - 4.6) < 1.8 || Math.hypot(x - 14, z - 4.6) < 1.8) return IVORY[3];
      return r[2];
    }
    return r[z < 2.2 ? 0 : z > 7.2 ? 2 : 1];
  };
  shell.line = BODY[0];
  const ROUND = [[-25, -5], [-23.8, -7.8], [-21, -9], [21, -9], [23.8, -7.8], [25, -5], [25, 5], [23.8, 7.8], [21, 9], [-21, 9], [-23.8, 7.8], [-25, 5]];

  function still() {
    prism(2, 0, 9, ROUND, shell);
    ball([-25, 0, 5], 3.6, gloss(EBONY, 0.92));
  }
  function move(t) {
    const on = Math.floor(t / 3) % 16;
    for (let k = 0; k < 12; k++) {
      const x0 = -18 + 3 * k, down = k === on;
      const ramp = down ? LIT : IVORY;
      const key = (x, y, z, l) => {
        if (l > 0.7) return x - x0 < 0.95 ? ramp[1] : down ? ramp[2] : k === on - 1 ? LIT[3] : ramp[3];
        return ramp[l > 0.2 ? 2 : 1];
      };
      key.line = ramp[0];
      box(x0, x0 + 3, -2.6, 7.6, 9, down ? 9.8 : 11.2, key);
    }
    for (const g of [1, 2, 4, 5, 6, 8, 9, 11]) {
      const x = -18 + 3 * g;
      box(x - 1, x + 1, -3.2, 2, 10, 13.4, gloss(EBONY, 0.99, 0));
    }
    // じゃばらの吹き口ホース
    const a = t / PERIOD * Math.PI * 2, s = Math.sin(a);
    const path = [[-25, 0, 6], [-34, 0, 12], [-31, -3, 34 + s], [-11 + s, -2, 30 + 1.5 * s]];
    grp(() => {
      for (let i = 0; i <= 44; i++) ball(bez(path, i / 44), 2.7, i % 5 < 2 ? IVORY.slice(0, 4).concat(IVORY[3]) : IVORY);
    });
    const e = path[3];
    grp(() => {
      for (let i = 0; i <= 4; i++) ball([e[0] + i * 1.2, e[1] + i * 0.2, e[2] - i * 0.45], 3.6 - i * 0.3, gloss(BODY, 0.94));
    });
    ball([e[0] + 7.4, e[1] + 1.2, e[2] - 2.6], 2, EBONY);
  }
  function note(x, y, c) { icon(x, y, ["..##.", "..#.#", "..#..", "###..", "##o..", "....."], c); }
  function fx(t) {
    // 押された鍵から上がる小さな光
    const on = Math.floor(t / 3) % 16;
    if (on < 12) {
      const s = scr([-16.5 + 3 * on, 6, 16]);
      icon(s[0] - 1, s[1] - 2 - t % 3, [".#.", "#o#", ".#."], GOLD);
    }
    [[47, 22, 0, PINK], [60, 30, 16, GOLD], [52, 14, 32, CYAN]].forEach(([x, y, at0, c]) => {
      const age = (t - at0 + PERIOD) % PERIOD;
      if (age < 24) note(x + Math.round(Math.sin(age * 0.45) * 1.5), y - Math.round(age * 0.4), c);
    });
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
return inst_melodica_blue_iso;
},
function(){
const inst_cajon_wood_iso = (() => {
  // 木箱カホン　12fps・アイソメトリック立体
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
  function box(x0, x1, y0, y1, z0, z1, mat) {
    add(0, [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, x1, y0, y1, z0, z1], mat);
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
  // 立体の後ろ側（何もない所）にだけ置く点
  function behind(x, y, c) { x = Math.round(x); y = Math.round(y); if (!col[y * size + x]) put(x, y, c); }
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

  const OX = 40, OY = 61, PERIOD = 24;
  const BIRCH = R("4e2a12 8a5222 c48a44 e6b86a fadc9c");
  const WALNUT = R("2c1208 562812 86461e ac6a30 d49a58");
  const BLACK = R("0c0a14 1c1824 2c2838 48425a 6c6680");
  const HOLE = hx("1c0c08"), WAVE = hx("d8922c"), WAVE2 = hx("a0601a"), GLINT = hx("ffe66d");
  let TOP = 38, AGE = 9;

  const body = (x, y, z, l) => {
    if (l > 0.7) { // 天板
      if (x > 13.6 || y > 11.6) return BIRCH[4];
      return Math.sin(y * 1.1 + 1.5 * Math.sin(x * 0.2)) > 0.75 ? WALNUT[3] : WALNUT[4];
    }
    if (l > 0.2) { // 打面
      if (Math.abs(x) > 13 || z < 4.5 || z > TOP - 2.2) {
        if (Math.abs(x) > 13) return Math.floor(z / 4.5) % 2 ? BIRCH[2] : WALNUT[2];
        return WALNUT[z > TOP - 2.2 ? 3 : 2];
      }
      if (Math.abs(x) > 11.8 || z < 5.7 || z > TOP - 3.4) return WALNUT[1];
      const r = Math.hypot(x, z - 15);
      if (r < 7.4) return Math.hypot(x - 2.2, z - 17) > 7.4 ? WALNUT[1] : HOLE;
      if (r < 9.3) return z - x > 15 ? BIRCH[4] : WALNUT[2];
      if (Math.hypot(Math.abs(x) - 9.5, z - 9) < 1.4 || Math.hypot(Math.abs(x) - 9.5, z - TOP + 7) < 1.4) return WALNUT[1];
      const q = Math.hypot(x, (z - TOP + 9) * 1.3);
      if (AGE < 5 && Math.abs(q - 2.5 - AGE * 2.2) < 0.9) return BIRCH[4];
      return Math.sin(x * 1.15 + 2.2 * Math.sin(z * 0.16)) > 0.8 ? BIRCH[2] : BIRCH[3];
    }
    if (y > 10.6) return Math.floor(z / 4.5) % 2 ? BIRCH[1] : WALNUT[1];
    if (z > TOP - 1.6) return WALNUT[3];
    return Math.sin(y * 1.0 + 2 * Math.sin(z * 0.17)) > 0.72 ? WALNUT[0] : WALNUT[1];
  };
  body.line = WALNUT[0];

  function still() {
    for (const x of [-11, 11]) for (const y of [-9, 9]) cyl(x, y, 0, 2.6, 3.2, 3.2, BLACK);
  }
  function move(t) {
    AGE = t >= 7 ? t - 7 : t;
    TOP = 38 - ([1.8, 1, 0.4][AGE] || 0);
    box(-15, 15, -13, 13, 2.4, TOP, body);
  }
  function fx(t) {
    if (AGE < 8) {
      for (const [r, c] of [[31 + AGE * 0.8, WAVE], [27 + AGE, WAVE2]]) {
        if (r > 35) continue;
        for (let a = -0.42; a <= 0.42; a += 0.025) {
          for (const side of [-1, 1]) {
            const x = 40 + side * r * Math.cos(a), y = 40 + r * Math.sin(a);
            behind(x, y, c);
          }
        }
      }
    }
    spark(22, 20, t - 1, GLINT);
    spark(58, 14, t - 8, GLINT);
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
return inst_cajon_wood_iso;
},
function(){
const inst_ocarina_blue_iso = (() => {
  // 青いオカリナ　12fps・アイソメトリック立体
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

  const OX = 37, OY = 40, PERIOD = 48;
  const CER = R("12486e 1f78a8 34acd8 74d8f2 d2faff");
  const BRASS = R("6a3c08 a8700e e0a820 ffd444 fff2a8");
  const HOLE = hx("0c2a48"), CORD = hx("e2485a"), CORD2 = hx("a52a46");
  const AIR = hx("7ce4ff"), CYAN = hx("58d4ff");
  const HOLES = [[-13, 4], [-6, 8], [1.5, 8], [9, 5], [-7, -1], [3, -1.5]];

  const clay = (x, y, z, l, h, sx, sy) => {
    if (z > 2) {
      for (const [a, b] of HOLES) {
        const d = Math.hypot(x - a, y - b);
        if (d < 2.2) return HOLE;
        if (d < 3.1 && x + y > a + b) return CER[3];
      }
    }
    if (h > 0.988) return WHITE;
    if (Math.abs(x - 14.5) < 1) return CER[4];
    if (Math.abs(x - 16.8) < 0.8) return CER[1];
    return CER[Math.min(3, lvl(l + bay(sx, sy) * 0.26))];
  };
  clay.line = CER[0];
  const view = (bob, fn) => at(rot([0, 0, 1], -0.5), [0, 0, 0], [0, 0, bob], fn);
  const bobAt = t => 1.6 * Math.sin(t / PERIOD * Math.PI * 2);

  function still() {}
  function move(t) {
    const a = t / PERIOD * Math.PI * 2, s = Math.sin(a - 0.9);
    view(bobAt(t), () => {
      grp(() => {
        ell(-4, 0, 0, 18, 13, 12.5, clay);
        ell(7, 0, 0, 15, 11, 10.5, clay);
        ell(16, 0, -0.5, 10, 7.5, 7.5, clay);
        ell(23, 0, -1, 5, 4.4, 4.4, clay);
      });
      grp(() => { // 吹き口
        for (let i = 0; i <= 8; i++) ball([-11 - i * 0.75, -3 - i * 0.45, 8 + i * 1.35], 5.2 - i * 0.2, clay);
      });
      ball([-17.4, -6.9, 19.6], 3.9, gloss(BRASS, 0.95));
      ell(-17.8, -7.2, 23, 2.4, 2.4, 1, [HOLE, HOLE, HOLE, HOLE, HOLE]);
      // 首掛けひもと飾り玉
      const path = [[-15, -2, 14], [-27 + s, 14, -2], [-4 + 2 * s, 27, -28], [20, 3, -2]];
      for (let i = 0; i < 28; i++) seg(bez(path, i / 28), bez(path, (i + 1) / 28), i % 4 < 2 ? CORD : CORD2, 2);
      const b = bez(path, 0.56);
      ball(b, 3, gloss(BRASS, 0.93));
      seg([b[0], b[1], b[2] - 3], [b[0] - 1.5 - s, b[1] + 1.5 + s, b[2] - 8], CORD, 2);
      seg([b[0], b[1], b[2] - 3], [b[0] + 2 - s, b[1] - 2 + s, b[2] - 7], CORD2);
    });
  }
  // 吹き口から昇る音の光
  function fx(t) {
    let m;
    view(bobAt(t), () => { m = scr([-18, -7.4, 24]); });
    for (let k = 0; k < 3; k++) {
      const age = (t + k * 16) % PERIOD;
      if (age >= 26) continue;
      const x = m[0] + Math.sin(age * 0.35 + k) * 3 + age * (k - 1) * 0.16, y = m[1] - 3 - age * 0.55;
      if (y < 4) continue;
      icon(x - 1, y - 1, age < 18 ? [".#.", "#o#", ".#."] : ["#"], AIR);
    }
    const n = (t + 8) % PERIOD;
    if (n < 24) icon(48 + Math.round(Math.sin(n * 0.4)), 23 - Math.round(n * 0.45), ["..##.", "..#.#", "..#..", "###..", "##o.."], CYAN);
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
return inst_ocarina_blue_iso;
},
function(){
const inst_conga_drum_iso = (() => {
  // 赤いコンガ太鼓　12fps・アイソメトリック立体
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
  // 立体の後ろ側（何もない所）にだけ置く点
  function behind(x, y, c) { x = Math.round(x); y = Math.round(y); if (!col[y * size + x]) put(x, y, c); }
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

  const OX = 40, OY = 65, PERIOD = 24;
  const RED = R("400510 740e1c b01a28 de323a ff8a7c");
  const STEEL = R("45446a 74769a aab0cc dce2f2 ffffff");
  const HIDE = R("8c7a86 c4b4b0 e8dcce faf3e6 ffffff");
  const WAVE = hx("f0a020"), WAVE2 = hx("c0561c"), GLINT = hx("ffe66d");

  // 縦板の継ぎ目と、縦長のつやがある胴
  const shell = (x, y, z, l, h, sx, sy) => {
    if (h > 0.968) return RED[4];
    const a = Math.atan2(y, x);
    if (Math.abs(a - 1.5) < 0.09 && z > 7 && z < 37) return RED[4];
    if (Math.abs(a - 1.28) < 0.05 && z > 10 && z < 32) return RED[4];
    const k = Math.min(3, lvl(l + bay(sx, sy) * 0.25));
    return RED[(a / 0.3927 + 16) % 1 < 0.1 ? Math.max(0, k - 1) : k];
  };
  shell.line = RED[0];
  const skin = (x, y, z, l, h, sx, sy) => {
    if (l < 0.7) return HIDE[lvl(l)];
    const r = Math.hypot(x, y), d = bay(sx, sy);
    if (r > 12.8) return HIDE[x + y > 0 ? 4 : 2];
    if (r < 6.5 + d * 4) return HIDE[2];
    return HIDE[3];
  };
  skin.line = HIDE[0];
  const chrome = gloss(STEEL, 0.93);

  function still() {
    lathe(0, 0, [[0, 12.2], [1, 13.2], [3, 13.2], [4, 12.4]], chrome);
    lathe(0, 0, [[3.5, 12.2], [10, 14.8], [19, 17.2], [28, 18.2], [36, 17.2], [43, 15.4]], shell);
    lathe(0, 0, [[40.5, 16], [41.5, 17], [44, 17], [45, 16.2]], chrome);
    // 皮を張る金具
    for (const a of [-0.32, 0.38, 1.08, 1.78, 2.48]) {
      const c = Math.cos(a), s = Math.sin(a);
      seg([c * 17.6, s * 17.6, 44], [c * 19.2, s * 19.2, 30], STEEL[3], 2);
      ball([c * 18.6, s * 18.6, 28.5], 2.3, chrome);
    }
  }
  const hitAge = t => t % 12;
  function move(t) {
    cyl(0, 0, 43, 48 - ([2, 1.2, 0.5][hitAge(t)] || 0), 14.8, 14.8, skin);
  }
  function fx(t) {
    const age = hitAge(t);
    if (age < 8) {
      for (const [r, c] of [[27 + age, WAVE], [23 + age * 1.2, WAVE2]]) {
        for (let a = -0.6; a <= 0.6; a += 0.025) {
          for (const side of [-1, 1]) {
            const x = 40 + side * r * Math.cos(a), y = 17 + r * 0.55 * Math.sin(a);
            behind(x, y, c);
            behind(x, y + 1, c);
          }
        }
      }
    }
    spark(33, 14, age - 1, GLINT);
    spark(23, 52, t - 16, GLINT);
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
return inst_conga_drum_iso;
},
function(){
const inst_metronome_wood_iso = (() => {
  // 木製メトロノーム　12fps・アイソメトリック立体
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

  const OX = 40, OY = 59, PERIOD = 24;
  const WOOD = R("381408 602610 8e4018 b86428 e29650");
  const BRASS = R("6a3c08 a8700e e0a820 ffd444 fff2a8");
  const STEEL = R("45446a 74769a aab0cc dce2f2 ffffff");
  const IVORY = R("8c7660 c4ac88 ecdcb8 fbf2d8 ffffff");
  const INK = hx("5a3a24"), GLINT = hx("ffe66d"), CYAN = hx("58d4ff");

  // 上に向かって細くなる角すいのケース
  const P = [0, 0, 1, 40, 0, 0, -1, -4];
  for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const a = nx ? 15 : 13, b = nx ? 5.5 : 4.6, n = Math.hypot(36, a - b);
    const v = [nx * 36 / n, ny * 36 / n, (a - b) / n];
    P.push(v[0], v[1], v[2], v[0] * nx * a + v[1] * ny * a + v[2] * 4);
  }
  const wide = z => 15 - 9.5 * (z - 4) / 36;
  const face = z => 13 - 8.4 * (z - 4) / 36;

  const cabinet = (x, y, z, l, h, sx, sy, fi) => {
    if (fi === 4) { // 正面：目盛り板
      const w = wide(z), ax = Math.abs(x);
      if (z > 8 && z < 36 && ax < w - 2.6) {
        if (z < 9.4 || z > 34.6 || ax > w - 3.8) return BRASS[z - x > 20 ? 3 : 2];
        if ((z - 9) % 3.2 < 1 && ax < (Math.floor((z - 9) / 3.2) % 3 ? 2 : 3.6)) return INK;
        return IVORY[x < -w + 6.5 ? 3 : 2];
      }
      if (ax > w - 1.1) return WOOD[x < 0 ? 4 : 2];
      return Math.sin(x * 1.3 + Math.sin(z * 0.2) * 1.6) > 0.78 ? WOOD[2] : WOOD[3];
    }
    if (fi === 0) return WOOD[z > 39 ? 4 : 3];
    if (y > face(z) - 1.3) return WOOD[2];
    return Math.sin(y * 1.2 + Math.sin(z * 0.19) * 2) > 0.7 ? WOOD[0] : WOOD[1];
  };
  cabinet.line = WOOD[0];
  const plinth = (x, y, z, l) => {
    if (l > 0.7) return WOOD[x > 15.5 || y > 13.5 ? 4 : 3];
    return l > 0.2 ? WOOD[z > 2.6 ? 3 : 2] : WOOD[z > 2.6 ? 1 : 0];
  };
  plinth.line = WOOD[0];

  function still() {
    box(-17, 17, -15, 15, 0, 4, plinth);
    add(0, P, [-15, 15, -13, 13, 4, 40], cabinet);
    box(-6.4, 6.4, -5.4, 5.4, 39.5, 41.5, gloss(WOOD, 0.95));
    ball([0, 0, 43.5], 2.8, gloss(BRASS, 0.93));
    // 右側面のぜんまいねじ
    seg([11, 0, 17], [16.5, 0, 17], STEEL[2], 2);
    ell(17.5, 0, 20.4, 1.6, 2.6, 3.2, gloss(BRASS, 0.93));
    ell(17.5, 0, 13.6, 1.6, 2.6, 3.2, gloss(BRASS, 0.93));
  }
  const swing = t => 0.36 * Math.cos(t / PERIOD * Math.PI * 2);
  function move(t) {
    const q = swing(t), s = Math.sin(q), c = Math.cos(q);
    const pivot = [0, face(11) + 1.8, 11], tip = [38 * s, face(11 + 38 * c) + 2.4, 11 + 38 * c];
    seg([pivot[0] - 0.8, pivot[1], pivot[2]], [tip[0] - 0.8, tip[1], tip[2]], STEEL[3], 2);
    ball([tip[0], tip[1], tip[2]], 1.7, STEEL);
    at(rot([0, 1, 0], q), pivot, [0, 0, 0], () => {
      prism(1, face(32) + 2.2, face(32) + 5, [[-4.6, 29], [4.6, 29], [2.8, 35.5], [-2.8, 35.5]], (x, y, z, l) => {
        if (l < 0.2) return BRASS[1];
        return Math.abs(z - 32) < 0.8 && Math.abs(x) < 2 ? BRASS[1] : BRASS[x < -1 || z > 34 ? 4 : 3];
      });
    });
    ball([pivot[0], pivot[1] + 1, pivot[2]], 2.8, gloss(BRASS, 0.93));
  }
  function fx(t) {
    const k = t % 12, side = Math.floor(t / 12) % 2 ? -1 : 1;
    spark(40 + side * 16 - 5, 17, k, GLINT);
    const age = (t + 4) % PERIOD;
    if (age < 18) icon(12 + Math.round(Math.sin(age * 0.5)), 30 - Math.round(age * 0.7), ["..##.", "..#.#", "..#..", "###..", "##o.."], CYAN);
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
return inst_metronome_wood_iso;
}
]);
