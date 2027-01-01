window.pixelBatch("9881-iso",[
function(){
const furn_curtain_blue_iso = (() => {
  // 水色の窓カーテン　12fps・48コマ（アイソメ立体）
  const OX = 42, OY = 62;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const CLOTH = tones("#35598e #4b7fba #72abdb #9dd0ef #caecff");
  const CLOTH_D = tones("#2c4a7c #3d6aa4 #5f97cb #86bde6 #b4defa");
  const ROD = tones("#8d8fb4 #b4b9d6 #dfe3f3 #f6f8ff #ffffff");
  const GOLD = tones("#8a5012 #c3821e #f0b534 #ffd960 #fff2ae");
  const TOP = 40;
  function drape(t, side) {
    const wind = Math.sin(t / 48 * TAU + (side < 0 ? 0 : 1.9));
    const shape = (u, v) => {
      const z = TOP - 2 - v * (TOP - 3);
      const k = v < 0.56 ? v / 0.56 : (v - 0.56) / 0.44;
      const inner = v < 0.56 ? 0.5 + 10 * Math.pow(k, 1.9) : 10.5 - 6 * Math.sin(k * 1.5);
      const outer = 22.5 + (v > 0.56 ? 1.5 * k : -0.8 * Math.sin(k * 3.1));
      const low = Math.max(0, v - 0.56) / 0.44;
      const x = side * (inner + (outer - inner) * u) + wind * low * 1.8;
      const y = 2.6 * Math.sin(u * 17.5 + 0.6) * (v < 0.56 ? 1 - 0.45 * k : 0.55 + 0.45 * k) + Math.sin(t / 48 * TAU - v * 5 + side) * low * 2.6;
      return [x, y, z + (v > 0.98 ? Math.sin(u * 17.5 + t / 48 * TAU * 2) * 0.9 : 0)];
    };
    piece(() => surf(24, 15, shape, CLOTH, (x, y, z) => (z < 5.4 && z > 3.6) || y < -1.3 ? CLOTH_D : CLOTH));
  }
  function still() {
    for (const side of [-1, 1]) {
      // タッセル付きの留めひも
      const z = TOP - 2 - 0.56 * (TOP - 3);
      piece(() => tube([[side * 23, 2.5, z + 2], [side * 17, 4.4, z - 0.5], [side * 10, 2.5, z + 0.5]], 1, GOLD));
      piece(() => {
        ball(side * 20, 5, z - 1.5, 1.3, 1.3, 1.3, GOLD);
        lathe(side * 20, 5, [[1.6, z - 6], [0.9, z - 2.4], [0, z - 2]], GOLD);
      });
    }
    // 上飾り（波形のバランス）
    piece(() => surf(40, 4, (u, v) => {
      const x = -22 + 44 * u, drop = 5.5 + 3.5 * Math.abs(Math.sin(u * Math.PI * 4));
      return [x, 3.4 + 1.3 * Math.sin(u * TAU * 8), TOP - 1 - v * drop];
    }, CLOTH, (x, y, z) => z < TOP - 4.5 - 3.5 * Math.abs(Math.sin((x + 22) / 44 * Math.PI * 4)) ? ROD : CLOTH));
    piece(() => tube(curve(22, u => [-23.5 + 47 * u, 2.5, TOP + 1.2]), 1.6, ROD));
    for (const x of [-17, -6, 6, 17]) piece(() => tube([[x - 0.6, 2.5, TOP + 1.2], [x + 0.6, 2.5, TOP + 1.2]], 2.4, GOLD));
    for (const s of [-1, 1]) piece(() => ball(s * 25, 2.5, TOP + 1.2, 2.9, 2.9, 2.9, GOLD));
  }
  function live(t) {
    drape(t, -1);
    drape(t, 1);
  }
  function after(t) {
    twinkle(t, 6, [6, 2, 20], GOLD[3]);
    twinkle(t, 20, [-3, 4, 12], CLOTH[3]);
    twinkle(t, 36, [2, 3, 28], CLOTH[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return furn_curtain_blue_iso;
},
function(){
const furn_wall_mirror_round_iso = (() => {
  // 丸い壁掛け鏡　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 43;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const GOLD = tones("#6e3c10 #a8691a #dc9e28 #ffd04e #fff1ac");
  const SILVER = tones("#555a7c #868fb2 #bcc5e0 #e4ebfc #ffffff");
  const SKY = flat("#a4cdea"), SKY_L = flat("#c4e4f6"), SKY_D = flat("#82acd4"), GLEAM = flat("#eefaff"), SHINE = flat("#ffffff");
  const R = 23;
  function ring(radius, thick, y, mat) {
    surf(48, 12, (u, v) => {
      const a = u * TAU, b = v * TAU, r = radius + thick * Math.cos(b);
      return [Math.cos(a) * r, y + thick * Math.sin(b) * 1.15, Math.sin(a) * r];
    }, mat);
  }
  function still() {
    // 吊りひもと壁の留め具
    piece(() => {
      tube([[-13, -1, R - 2], [0, -1, R + 11]], 0.9, GOLD);
      tube([[13, -1, R - 2], [0, -1, R + 11]], 0.9, GOLD);
    });
    piece(() => ball(0, 0, R + 11, 2.4, 2.4, 2.4, SILVER));
    piece(() => surf(48, 2, (u, v) => [Math.cos(u * TAU) * R * v, -3, Math.sin(u * TAU) * R * v], GOLD));
    piece(() => ring(R - 0.4, 2.7, -0.5, GOLD));
    piece(() => ring(R - 3.8, 1.1, 1.2, GOLD));
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + 0.26;
      piece(() => ball(Math.cos(a) * (R - 0.5), 3.4, Math.sin(a) * (R - 0.5), 1.4, 1.4, 1.4, GOLD));
    }
    piece(() => {
      ball(0, 1, -R - 3, 3, 2.4, 2.6, GOLD);
      ball(0, 1, -R - 6.4, 1.4, 1.4, 1.6, GOLD);
    });
  }
  function live(t) {
    const pos = -36 + t * 1.6;
    piece(() => surf(48, 3, (u, v) => [Math.cos(u * TAU) * (R - 4.2) * v, 0.6, Math.sin(u * TAU) * (R - 4.2) * v], SKY, (x, y, z) => {
      const s = x - z, r = Math.hypot(x, z);
      if (Math.abs(s - pos) < 3.2 || Math.abs(s - pos - 9) < 1.2) return SHINE;
      if (Math.abs(s - pos) < 5) return GLEAM;
      if (r > R - 6 && x + z < 2) return SKY_D;
      if (s < -13 && s > -17 && r < R - 8) return GLEAM;
      return x + z > 4 ? SKY : x - z < -5 ? SKY_L : SKY;
    }));
  }
  function after(t) {
    twinkle(t, 8, [15, 4, 18], GOLD[3]);
    twinkle(t, 24, [-19, 4, -10], GOLD[3]);
    twinkle(t, 38, [5, 1, 4], SKY_L[0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return furn_wall_mirror_round_iso;
},
function(){
const app_fridge_white_iso = (() => {
  // 白い大型冷蔵庫　12fps・48コマ（アイソメ立体）
  const OX = 43, OY = 64;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const BODY = tones("#8f95bb #b6bedd #dde3f4 #f3f6ff #ffffff");
  const GLOSS = tones("#c8d6f0 #e2ecfc #ffffff #ffffff #ffffff");
  const LINE = tones("#5c608a #737aa3 #969dc0 #aeb5d4 #c8cee6");
  const SILVER = tones("#4c5174 #757d9f #a9b2cd #dfe6f8 #ffffff");
  const PAPER = tones("#b88a1c #e0b432 #ffe063 #fff097 #fffbd6");
  const RED = tones("#8e1330 #c4243c #ee4656 #ff8a90 #ffc4c4");
  const DARK = tones("#30293f #443b56 #5c5272 #777092 #948ead");
  const SHADE = tones("#a9bee6 #b9d0f2 #c4e2fa #d8f0ff #ffffff");
  function still() {
    piece(() => {
      for (const p of [[-8, 7], [8, 7], [8, -7]]) rbox(p[0], p[1], 1.5, 2.4, 2.4, 1.5, 1, 0.5, DARK);
    });
  }
  function live(t) {
    const pos = -18 + t * 2.4;
    piece(() => rbox(0, 0, 25, 13, 11, 22.5, 3, 2.5, BODY, (x, y, z) => {
      const front = y > 10.2, side = x > 12.2;
      if ((front || side) && (Math.abs(z - 25.5) < 0.7 || Math.abs(z - 13.5) < 0.7)) return LINE;
      if (front) {
        const s = x + z * 0.6 - pos;
        if ((s > 0 && s < 4) || (s > 7 && s < 8.6)) return GLOSS;
        if (s > -2.4 && s <= 0) return SHADE;
      }
      return BODY;
    }));
    // 取っ手
    piece(() => {
      tube([[8, 11, 44], [8, 13.2, 42], [8, 13.2, 31], [8, 11, 29]], 1.1, SILVER);
    });
    piece(() => tube([[-7, 11, 21.5], [-6, 12.8, 21.5], [6, 12.8, 21.5], [7, 11, 21.5]], 1, SILVER));
    piece(() => tube([[-7, 11, 10], [-6, 12.8, 10], [6, 12.8, 10], [7, 11, 10]], 1, SILVER));
    // メモとマグネット
    const f = Math.sin(t / 24 * TAU) * 0.9;
    piece(() => quad([-10, 11.6, 42], [1, 11.6, 42], [1 + f * 0.5, 11.8 + f, 31], [-10 + f * 0.5, 11.8 + f, 30], PAPER));
    seam([-8, 12.5, 38.5], [-1, 12.5, 38.5], PAPER[0], 4);
    seam([-8, 12.5, 35.5], [-2, 12.5, 35.5], PAPER[0], 4);
    seam([-8, 12.5, 32.8], [-4, 12.5, 32.8], PAPER[0], 4);
    piece(() => ball(-4.5, 12.6, 42, 2, 1.4, 2, RED));
    piece(() => stamp([-7, 11.5, 29], [".AA.AA.", "AWAAAAA", "AAAAAAA", ".AAAAA.", "..AAA..", "...A..."], { A: RED[2], W: WHITE }));
  }
  function after(t) {
    twinkle(t, 22, [12, -6, 49], BODY[2]);
    twinkle(t, 36, [-12, 12, 20], SHADE[2]);
    twinkle(t, 4, [14, -4, 16], PAPER[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_fridge_white_iso;
},
function(){
const app_washer_top_iso = (() => {
  // 縦型洗濯機　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 62;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const BODY = tones("#8c92b8 #b4bcdc #dae1f3 #f1f4fe #ffffff");
  const PANEL = tones("#7b81a8 #9fa7c9 #c3cbe4 #dee4f5 #f6f8ff");
  const BLUE = tones("#1d4d8c #2c70b8 #479fe0 #84c8f4 #cbeaff");
  const DARK = tones("#232a48 #303a5e #445078 #5d6b94 #8292b4");
  const SEA0 = flat("#1c4a96"), SEA1 = flat("#2873c8"), SEA2 = flat("#43a3e8"), SEA3 = flat("#8ad6fb"), FOAM = flat("#ffffff");
  const RED = tones("#8e2450 #c43c6c #f26090 #ff9cbc #ffd4e2");
  const YEL = tones("#93600c #c89018 #f6c232 #ffe06c #fff4b8");
  const HOSE = tones("#3e4266 #595f86 #7c83a8 #a4abc9 #cdd2e6");
  const CX = -0.5, CY = 3;
  function still() {
    piece(() => tube([[14, -8, 24], [18, -8, 22], [19.5, -6, 12], [19.5, -2, 3]], 2, HOSE));
    piece(() => {
      for (const p of [[-11, 11], [11, 11], [11, -11]]) rbox(p[0], p[1], 1.5, 2.6, 2.6, 1.5, 1, 0.5, DARK);
    });
    piece(() => rbox(0, 0, 17, 15, 15, 14.5, 4, 2.5, BODY, (x, y, z) => {
      if (z > 8 && z < 10.6 && (y > 14 || x > 14)) return BLUE;
      return BODY;
    }));
    piece(() => quad([-9, 15.3, 24], [5, 15.3, 24], [5, 15.3, 20], [-9, 15.3, 20], PANEL, (x, y, z) => z > 21.4 && z < 22.6 && x > -7 && x < 3 ? BLUE : PANEL));
    for (const x of [-10, -7, -4]) seam([x, 15.2, 3.5], [x, 15.2, 7], PANEL[0], 3);
    // 奥の操作パネル
    piece(() => rbox(0, -10.5, 34.6, 15, 4.5, 3.6, 2.5, 2, PANEL));
    piece(() => quad([-11, -12.5, 38.4], [-2, -12.5, 38.4], [-2, -8, 38.4], [-11, -8, 38.4], DARK));
  }
  function live(t) {
    const turnBy = t / 16 * TAU;
    for (let i = 0; i < 3; i++) seam([-9 + i * 2.6, -10, 38.6], [-9 + i * 2.6, -10, 38.6], i <= Math.floor(t / 16) ? hx("#62f0d0") : hx("#3a5a78"), 3);
    piece(() => ball(2.5, -10, 38.6, 1.6, 1.6, 1, RED));
    piece(() => ball(7, -10, 38.6, 1.6, 1.6, 1, BLUE));
    piece(() => ball(11.5, -10, 38.6, 1.6, 1.6, 1, YEL));
    // 蓋ごしに見える渦
    piece(() => surf(40, 5, (u, v) => [CX + Math.cos(u * TAU) * 11 * v, CY + Math.sin(u * TAU) * 11 * v, 32.4], SEA2, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), s = Math.sin(2 * Math.atan2(dy, dx) + r * 0.62 - turnBy);
      if (r < 2) return SEA0;
      if (s > 0.74) return FOAM;
      if (s > 0.3) return SEA3;
      if (r > 9.4 && dx + dy < 0) return SEA0;
      return s > -0.4 ? SEA2 : SEA1;
    }));
    piece(() => surf(40, 8, (u, v) => {
      const a = u * TAU, b = v * TAU, r = 11.8 + 1.7 * Math.cos(b);
      return [CX + Math.cos(a) * r, CY + Math.sin(a) * r, 32.6 + 1.5 * Math.sin(b)];
    }, BLUE));
    seam([CX - 7, CY + 1, 35], [CX - 2, CY - 6, 35], hx("#e8f8ff"), 6);
    seam([CX - 5, CY + 2, 35], [CX - 3, CY - 1, 35], hx("#e8f8ff"), 6);
    for (let i = 0; i < 3; i++) {
      const a = -t / 48 * TAU * 2 + i * TAU / 3;
      piece(() => ball(CX + Math.cos(a) * 6.4, CY + Math.sin(a) * 6.4, 33, 1.7, 1.7, 1.3, BODY));
    }
    piece(() => rbox(CX + 8, CY + 11.4, 33, 5, 1.4, 1.2, 1, 0.8, BLUE));
  }
  function after(t) {
    const edge = hx("#2c5b93"), fill = hx("#d5f3ff");
    for (const [off, p] of [[0, [-10, 12, 38]], [6, [14, -2, 38]], [11, [-14, -2, 40]], [3, [6, -15, 44]]]) {
      const k = (t + off) % 16, q = pt(p);
      if (k < 12) bubble(q[0], q[1] - Math.floor(k / 3), k < 3 ? 1 : k < 7 ? 2 : 3, fill, edge);
      else if (k < 14) {
        const d = k - 9, y = q[1] - 4;
        glow(edge, () => { mark(q[0] - d, y, WHITE); mark(q[0] + d, y, WHITE); mark(q[0], y - d, WHITE); mark(q[0], y + d, WHITE); });
      }
    }
    twinkle(t, 20, [15, 12, 22], BLUE[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_washer_top_iso;
},
function(){
const app_microwave_black_iso = (() => {
  // 黒い電子レンジ　12fps・48コマ（アイソメ立体）
  const OX = 41, OY = 57;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const BK = tones("#1c1a27 #2d2a3b #433f55 #625d79 #918ba9");
  const SILVER = tones("#4e5374 #7d86a8 #b0b9d4 #e2e9fa #ffffff");
  const HOT = [flat("#a8420a"), flat("#d4660e"), flat("#f79020"), flat("#ffb848"), flat("#ffdc80"), flat("#fff2bc")];
  const PLATE = tones("#a98c66 #cfb28a #f0dab4 #fff2d6 #ffffff");
  const MEAT = tones("#4a1c0c #74300f #9c4a18 #c86e28 #eb9a4c");
  const LEAF = tones("#16502a #23743a #3da146 #6cc654 #a8e682");
  const CARROT = tones("#8a2f08 #c44e10 #f7751c #ffa640 #ffd27a");
  const EGG = tones("#c8a058 #ecd49c #fff4d2 #ffffff #ffffff");
  function still() {
    piece(() => {
      for (const p of [[-14, 8], [14, 8], [14, -8]]) rbox(p[0], p[1], 1.6, 2.4, 2.4, 1.6, 1, 0.5, BK);
    });
  }
  function live(t) {
    const beat = Math.sin(t / 24 * TAU) * 0.6;
    const heat = d => HOT[Math.max(0, Math.min(5, Math.floor(5.4 - d + beat)))];
    // 庫内（奥・左・床）
    piece(() => quad([-17, -5, 7], [7, -5, 7], [7, -5, 27], [-17, -5, 27], HOT[2], (x, y, z) => heat(Math.hypot((x + 3) / 5, (z - 21) / 5) + 0.6)));
    piece(() => quad([-17, -5, 7], [-17, 12, 7], [-17, 12, 27], [-17, -5, 27], HOT[1], (x, y, z) => heat(Math.hypot((y - 2) / 7, (z - 18) / 7) + 2)));
    piece(() => quad([-17, -5, 7.5], [7, -5, 7.5], [7, 12, 7.5], [-17, 12, 7.5], HOT[3], (x, y) => heat(Math.hypot((x + 5) / 8, (y - 4) / 8) + 0.4)));
    const a = t / 48 * TAU, cx = -5, cy = 4;
    piece(() => lathe(cx, cy, [[8, 8], [9.6, 10], [0, 10.2]], PLATE));
    for (let i = 0; i < 8; i++) {
      const q = a + i * TAU / 8;
      seam([cx + Math.cos(q) * 7.8, cy + Math.sin(q) * 7.8, 10.3], [cx + Math.cos(q + 0.16) * 7.8, cy + Math.sin(q + 0.16) * 7.8, 10.3], CARROT[3], 2);
    }
    piece(() => ball(cx + Math.cos(a) * 1.4, cy + Math.sin(a) * 1.4, 12.4, 4.6, 4.6, 3, MEAT));
    piece(() => {
      ball(cx + Math.cos(a) * 1.4, cy + Math.sin(a) * 1.4, 15.2, 2.8, 2.8, 1.1, EGG);
      ball(cx + Math.cos(a) * 1.4, cy + Math.sin(a) * 1.4, 16.4, 1.3, 1.3, 1, CARROT);
    });
    const bx = cx + Math.cos(a + 2.4) * 6, by = cy + Math.sin(a + 2.4) * 6;
    piece(() => {
      ball(bx, by, 13.4, 2.4, 2.4, 2.4, LEAF);
      ball(bx + 1.4, by + 1, 12.2, 1.8, 1.8, 1.8, LEAF);
      ball(bx - 1.2, by + 1.2, 12, 1.7, 1.7, 1.7, LEAF);
    });
    piece(() => ball(cx + Math.cos(a - 2.1) * 6, cy + Math.sin(a - 2.1) * 6, 11.6, 2.4, 2.4, 1.6, CARROT));
    // 本体（のぞき窓の部分は抜く）
    piece(() => rbox(0, 0, 17, 21, 12, 14, 2.5, 2, BK, (x, y, z) => {
      if (y > 11.3) {
        if (x > -16 && x < 7 && z > 8 && z < 26) return null;
        if (x > -18 && x < 9 && z > 6 && z < 28) return SILVER;
        if (x > 11 && x < 19 && z > 21 && z < 27) return flat("#10292c");
      }
      return BK;
    }));
    seam([-15, 12.6, 20], [-10, 12.6, 25], HOT[5][0], 3);
    seam([-15, 12.6, 16], [-13, 12.6, 18], HOT[5][0], 3);
    for (let x = -12; x <= 4; x += 4) seam([x, -7, 31.2], [x, 2, 31.2], BK[0], 2);
    piece(() => tube([[10, 12, 25], [10, 14, 23], [10, 14, 11], [10, 12, 9]], 1.1, SILVER));
    const lit = hx("#6dffc0");
    stamp([15, 12.2, 24], t % 12 < 7 ? ["L.L.LL", "L.L..L", "......"] : ["LL.LL.", "L..L.L", "......"], { L: lit }, 3);
    piece(() => ball(15, 12.4, 15, 3.4, 1.8, 3.4, SILVER));
    const h = -1.9 + Math.sin(t / 48 * TAU) * 0.9;
    seam([15, 14.6, 15], [15 + Math.cos(h) * 2.6, 14.6, 15 - Math.sin(h) * 2.6], INK, 3);
    piece(() => rbox(15, 12.2, 8, 4, 0.9, 1.5, 0.8, 0.6, SILVER));
  }
  function after(t) {
    twinkle(t, 4, [21, -8, 32], SILVER[2]);
    twinkle(t, 30, [-21, 10, 24], HOT[4][0]);
    twinkle(t, 18, [-4, -8, 34], HOT[4][0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_microwave_black_iso;
},
function(){
const app_coffee_drip_iso = (() => {
  // ドリップコーヒー機　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 63;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const RED = tones("#650c20 #9a1629 #cf2a36 #f0524f #ff9c8a");
  const SILVER = tones("#4e5374 #7d86a8 #b0b9d4 #e2e9fa #ffffff");
  const DARK = tones("#211b2c #332c42 #4a4260 #6a6284 #928aac");
  const GLS = tones("#7fb0cc #9fcade #c2e4f2 #e2f6fd #ffffff");
  const CF = tones("#2b1008 #43190c #63290f #8a4318 #b4682a");
  const CREMA = flat("#d59a58"), WHITEFLAT = flat("#ffffff"), WATER = flat("#5fb4e8"), WATER_L = flat("#c4ecff");
  const PY = 4;
  function still() {
    piece(() => rbox(0, 0, 3.5, 13, 14, 3.5, 4, 2, RED, (x, y, z) => z > 2.2 && z < 3.6 ? SILVER : RED));
    piece(() => lathe(0, PY, [[9.6, 7], [9.6, 8], [0, 8.2]], SILVER));
    piece(() => rbox(0, -9.5, 22, 13, 4.5, 16, 3, 1.5, RED));
    piece(() => rbox(0, -1, 40.5, 13, 13, 6, 5, 3, RED, (x, y, z) => z > 36.2 && z < 38 ? SILVER : RED));
    piece(() => lathe(0, -1, [[7.5, 46.4], [6.5, 48.4], [0, 48.6]], DARK));
    piece(() => lathe(0, PY, [[3, 29], [7.2, 34.6]], DARK));
    // 正面の圧力計
    piece(() => ball(6.5, 12.4, 41.5, 3.4, 1.6, 3.4, SILVER));
    stamp([6.5, 14, 41.5], [".WWW.", "WWWRW", "WWRWW", "WWWWW", ".WWW."], { W: hx("#fff3d6"), R: RED[1] }, 4);
    seam([-9, 12.2, 43], [-9, 12.2, 40], RED[4], 4);
  }
  function live(t) {
    const level = 16.5 + Math.sin(t / 48 * TAU) * 0.6;
    // 側面の水量窓
    piece(() => quad([13.3, -8, 31], [13.3, -11.5, 31], [13.3, -11.5, 13], [13.3, -8, 13], WATER, (x, y, z) => z > 24 + Math.sin(t / 48 * TAU) ? WATER_L : z > 23 + Math.sin(t / 48 * TAU) ? WHITEFLAT : WATER));
    const on = t % 24 < 14;
    piece(() => ball(8, 14.2, 4, 1.8, 1.2, 1.8, on ? flat("#ffe866") : flat("#ff8a1e")));
    // ガラスポット
    piece(() => lathe(0, PY, [[7, 8.2], [9.4, 11], [9.6, 16], [7, 20.5], [6.2, 22.5]], GLS, (x, y, z) => {
      const a = Math.atan2(y - PY, x);
      if (a > 1.65 && a < 2 && z > 11 && z < 19) return WHITEFLAT;
      if (z < level) return CF;
      if (z < level + 1.4) return CREMA;
      return GLS;
    }, true));
    piece(() => lathe(0, PY, [[6.4, 22], [7, 23], [5.2, 23.2]], DARK));
    piece(() => lathe(0, PY, [[5.2, 23], [0, 22.8]], CF));
    piece(() => tube([[7, PY + 1, 21], [12, PY + 4, 20.5], [13.6, PY + 5, 16], [12, PY + 4, 12], [8.6, PY + 2, 11.5]], 1.5, DARK));
    // 落ちるしずく
    const k = t % 12;
    if (k < 7) {
      const q = pt([0, PY, 28 - k * 0.8]);
      glow(hx("#fff0d0"), () => { mark(q[0], q[1] - 1, CF[3]); mark(q[0], q[1], CF[4]); mark(q[0] + 1, q[1], CF[3]); mark(q[0], q[1] + 1, CF[3]); mark(q[0] + 1, q[1] + 1, CF[2]); });
    } else {
      const d = k - 5, q = pt([0, PY, 23]);
      glow(0, () => { mark(q[0] - d, q[1], CREMA[0]); mark(q[0] + d, q[1], CREMA[0]); });
    }
  }
  function after(t) {
    glow(hx("#8f7fae"), () => {
      for (let i = 0; i < 3; i++) {
        const k = (t + i * 8) % 24, q = pt([-14, 10, 12]);
        const x = q[0] + Math.round(Math.sin(k * 0.4 + i * 2) * 1.6), y = q[1] - Math.round(k * 0.9);
        dab(x, y, k < 4 ? 1 : k < 17 ? 2 : 0.6, WHITE);
        if (k > 2 && k < 15) dab(x + Math.round(Math.sin(k * 0.6 + i) * 1.5), y - 3, 1.4, WHITE);
      }
    });
    twinkle(t, 14, [12, -12, 46], RED[3]);
    twinkle(t, 34, [15, 2, 30], SILVER[2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_coffee_drip_iso;
},
function(){
const app_rice_cooker_red_iso = (() => {
  // 赤い炊飯器　12fps・48コマ（アイソメ立体）
  const OX = 38, OY = 63;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const RED = tones("#5c071c #93122a #cf2236 #f25058 #ffa098");
  const SILVER = tones("#4e5374 #7d86a8 #b0b9d4 #e2e9fa #ffffff");
  const DARK = tones("#211b2c #332c42 #4a4260 #6a6284 #928aac");
  const CREAM = tones("#b89878 #d8bc9a #f2dfc0 #fff4de #ffffff");
  const LCD = tones("#3f8a66 #6cc494 #a4ecc0 #c8fcd8 #ffffff");
  const BTN = tones("#54587c #8088ac #b6bed8 #e2e9fa #ffffff");
  const LID = tones("#6e0a1e #a5172d #dd2e3e #ff6862 #ffc0b4");
  const around = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
  function panel(a0, a1, z0, z1, r, mat, pat) {
    surf(18, 6, (u, v) => around(a0 + (a1 - a0) * u, r, z0 + (z1 - z0) * v), mat, pat);
  }
  function still() {
    piece(() => {
      for (const a of [0.2, 1.8, -1.2]) rbox(Math.cos(a) * 14, Math.sin(a) * 14, 1.6, 3.4, 3.4, 1.8, 2, 0.8, DARK);
    });
    piece(() => lathe(0, 0, [[16, 2], [19.5, 5], [20.6, 11], [20.6, 21]], RED, null, true));
    piece(() => lathe(0, 0, [[21.4, 21], [21.4, 24], [20, 24.4]], SILVER));
    piece(() => lathe(0, 0, [[20.4, 24.2], [19.6, 28], [16, 31.8], [9, 34.4], [0, 35]], LID, (x, y) => {
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      return a > 1.75 && a < 2.7 && r > 13.5 && r < 16.5 ? flat("#ffd0c4") : LID;
    }, true));
    // 蒸気口
    piece(() => rbox(-4, -7, 35.4, 5.5, 5, 2.6, 3, 1.4, DARK));
    piece(() => quad([-6.5, -8, 38.2], [-1.5, -8, 38.2], [-1.5, -6, 38.2], [-6.5, -6, 38.2], flat("#120c1c")));
    // ふたの開閉ボタン
    piece(() => rbox(6, 13.6, 29.6, 4.6, 3.4, 2.2, 2, 1.2, SILVER));
    // 正面の操作盤
    piece(() => panel(0.66, 1.92, 5.5, 19.5, 21.3, CREAM, (x, y, z) => {
      const a = Math.atan2(y, x);
      return z > 18.4 || z < 6.6 || a < 0.72 || a > 1.86 ? SILVER : CREAM;
    }));
    for (const a of [1.04, 1.32, 1.6]) piece(() => ball(Math.cos(a) * 21.5, Math.sin(a) * 21.5, 8.6, 1.5, 1.5, 1.4, a === 1.32 ? RED : BTN));
  }
  function live(t) {
    const n = Math.floor(t / 12);
    piece(() => panel(1.02, 1.66, 11, 17, 21.7, LCD, (x, y, z) => {
      const a = Math.atan2(y, x), k = Math.floor((1.62 - a) / 0.14);
      return z > 12.6 && z < 15.2 && k >= 0 && k <= n && (1.62 - a) % 0.14 < 0.085 ? flat("#1f6a4c") : LCD;
    }));
    const on = t % 12 < 7, a = 0.84;
    piece(() => ball(Math.cos(a) * 21.8, Math.sin(a) * 21.8, 15, 1.7, 1.7, 1.7, on ? flat("#ff3030") : flat("#842034")));
    if (on) {
      const q = pt(around(a, 23.6, 15));
      glow(0, () => { mark(q[0], q[1], WHITE); mark(q[0] - 2, q[1], hx("#ffb4a0")); mark(q[0] + 2, q[1], hx("#ffb4a0")); mark(q[0], q[1] - 2, hx("#ffb4a0")); mark(q[0], q[1] + 2, hx("#ffb4a0")); });
    }
  }
  function after(t) {
    const soft = hx("#8f86b4"), q = pt([-4, -7, 39]);
    glow(soft, () => {
      for (let i = 0; i < 4; i++) {
        const k = (t + i * 6) % 24;
        dab(Math.round(q[0] + Math.sin(k * 0.35 + i * 1.7) * 2.4 + k * 0.25), Math.round(q[1] - 1 - k * 0.5), k < 4 ? 1 : k < 10 ? 2 : k < 19 ? 2.8 : 1.4, WHITE);
      }
    });
    twinkle(t, 10, [-14, 14, 36], RED[3]);
    twinkle(t, 32, [18, -14, 30], SILVER[2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_rice_cooker_red_iso;
},
function(){
const app_curling_iron_iso = (() => {
  // カールアイロン　12fps・48コマ（アイソメ立体）
  const OX = 41, OY = 55;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const PINK = tones("#8c2a58 #c04a82 #ea78a9 #ffaccc #ffe0ee");
  const SILVER = tones("#4f5374 #828aac #b6bfda #e6ecfc #ffffff");
  const HOTSILVER = tones("#8a5a50 #c08e7c #eec0a4 #ffe2c8 #ffffff");
  const DARK = tones("#2e2844 #463e62 #625a84 #857ea6 #aaa4c8");
  const CORD = tones("#332b4a #4a4068 #6b608c #9188b0 #b8b0d2");
  const A = [6, 17, 12], B = [-3, -12, 36];
  const D = sub(B, A), U = unit(D);
  function along(s) { return [A[0] + D[0] * s, A[1] + D[1] * s, A[2] + D[2] * s]; }
  function side(v) {
    const k = v[0] * U[0] + v[1] * U[1] + v[2] * U[2];
    return unit([v[0] - U[0] * k, v[1] - U[1] * k, v[2] - U[2] * k]);
  }
  const UP = side([-1, -0.1, 0.3]), FRONT = side([0.7, 0.75, 0.25]);
  function off(s, dir, d) { const p = along(s); return [p[0] + dir[0] * d, p[1] + dir[1] * d, p[2] + dir[2] * d]; }
  function seg(s0, s1, r, mat, pat) { tube(curve(10, u => along(s0 + (s1 - s0) * u)), r, mat, pat); }
  function still() {
    piece(() => ball(A[0] + 0.4, A[1] + 1.5, A[2] - 1.2, 3.2, 3.2, 3.2, DARK));
    // 持ち手
    piece(() => seg(0.03, 0.42, s => 4.4 + Math.sin(s * Math.PI) * 1.2, PINK));
    piece(() => seg(0.42, 0.5, 5.4, SILVER));
    piece(() => seg(0.9, 0.98, s => 4.4 - s * 1.2, PINK));
    piece(() => {
      const p = off(0.28, FRONT, 5.2);
      ball(p[0], p[1], p[2], 2, 2, 2, flat("#ffffff"));
    });
    for (let s = 0.08; s < 0.38; s += 0.03) { const p = off(s, UP, 3.4), q = off(s + 0.03, UP, 3.4); seam(p, q, PINK[4], 5); }
  }
  function live(t) {
    const wig = Math.sin(t / 24 * TAU);
    piece(() => tube([A, [9, 22, 7], [15, 22, 3 + wig], [20, 15, 2 - wig], [19, 6, 2 + wig], [22, -2, 2]], 1.3, CORD));
    const pulse = 0.5 + 0.5 * Math.sin(t / 24 * TAU);
    piece(() => seg(0.52, 0.89, 3.8, SILVER, (x, y, z) => {
      const s = ((x - A[0]) * U[0] + (y - A[1]) * U[1] + (z - A[2]) * U[2]) / Math.hypot(D[0], D[1], D[2]);
      return Math.abs(s - 0.52 - (t % 24) / 24 * 0.45) < 0.055 + pulse * 0.02 ? HOTSILVER : SILVER;
    }));
    // 開閉するクリップ
    const open = Math.max(0, Math.sin(t / 24 * TAU - 0.6)) * 5;
    piece(() => tube(curve(12, u => off(0.5 + u * 0.38, UP, 5.4 + open * u + Math.sin(u * Math.PI) * 0.8)), s => 1.9 - s * 0.5, DARK));
    piece(() => tube([off(0.5, UP, 5.2), off(0.42, UP, 7.4 - open * 0.35), off(0.34, UP, 7.8 - open * 0.5)], 1.6, PINK));
    // 点滅するランプ
    piece(() => {
      const p = off(0.15, FRONT, 5);
      ball(p[0], p[1], p[2], 1.6, 1.6, 1.6, t % 16 < 9 ? flat("#6dffd0") : flat("#1f8a7c"));
    });
  }
  function after(t) {
    const spots = [[0.86, UP, 13], [0.66, UP, 14], [0.8, FRONT, 10], [0.58, FRONT, 11]];
    spots.forEach(([s, dir, d], i) => {
      const p = pt(off(s, dir, d)), rise = Math.floor(((t + i * 4) % 12) / 3);
      glow(hx("#c4551c"), () => {
        for (let j = 0; j < 6; j++) mark(p[0] + Math.round(Math.sin(j * 0.95 - t * Math.PI / 6 + i)), p[1] - j - rise + 3, j < 3 ? hx("#ffa32e") : hx("#ffe35a"));
      });
    });
    twinkle(t, 2, [12, -6, 30], PINK[3]);
    twinkle(t, 26, [-14, 10, 30], SILVER[2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_curling_iron_iso;
},
function(){
const app_electric_blanket_iso = (() => {
  // あったか電気毛布　12fps・48コマ（アイソメ立体）
  const OX = 42, OY = 51;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const CREAM = tones("#b89070 #d5b285 #eed5a6 #ffedc8 #fffae8");
  const TAN = tones("#7e4c2e #9c633c #c28a58 #e0ac78 #f6cc9c");
  const BRN = tones("#42200f #5f2e1a #7e3f26 #9c5838 #bc7a52");
  const LIT = tones("#c8884c #eab876 #ffdc9c #ffeeba #fffadc");
  const WHT = tones("#8c8098 #b8adba #dcd4da #f6f2ee #ffffff");
  const CORD = tones("#4c2a18 #6e3e24 #8a5636 #ac7650 #cc9a72");
  const FOLD = 1.66;
  function still() {}
  function live(t) {
    const ph = t / 48 * TAU;
    const height = (u, v) => 4.2 + 1.5 * Math.sin(u * 6.5 - ph * 2) * Math.sin(v * 4 + 0.8) + 0.5 * Math.sin((u + v) * 9 - ph);
    const at = (u, v) => [-16 + 31 * u, -17 + 31 * v, height(u, v)];
    const band = (t % 24) / 24 * 82 - 40;
    const check = (x, y) => {
      const cu = (x + 18) / 5.9, cv = (y + 18) / 5.6;
      const su = Math.floor(cu) % 2 === 1, sv = Math.floor(cv) % 2 === 1;
      const thin = (!su && Math.abs(cu % 1 - 0.5) < 0.09) || (!sv && Math.abs(cv % 1 - 0.5) < 0.1);
      if (Math.abs(x + y - band) < 2.6) return su && sv ? TAN : su || sv ? LIT : CREAM;
      return su && sv ? BRN : su || sv || thin ? TAN : CREAM;
    };
    const side = mat => (x, y, z) => z < 1.6 ? BRN : mat;
    piece(() => {
      surf(30, 30, at, CREAM, (x, y) => (x + 16) / 31 + (y + 17) / 31 > FOLD ? null : check(x, y));
      // 手前と右の厚み
      surf(30, 1, (u, k) => { const a = Math.min(u, FOLD - 1), p = at(a, 1); return [p[0], p[1], p[2] * (1 - k)]; }, TAN, side(TAN));
      surf(30, 1, (u, k) => { const a = Math.min(u, FOLD - 1), p = at(1, a); return [p[0], p[1], p[2] * (1 - k)]; }, TAN, side(TAN));
    });
    // 折り返した角
    piece(() => surf(10, 10, (a, b) => {
      const s = (2 - FOLD) * a, u = 1 - s, v = 1 - (2 - FOLD - s) * b;
      const p = at(FOLD - v, FOLD - u);
      return [p[0], p[1], p[2] + 1.4 + (1 - a) * 0.2];
    }, CREAM, (x, y) => Math.abs((x + 16) / 31 - (y + 17) / 31) % 0.18 < 0.035 ? TAN : LIT));
    // 折り目の厚み
    piece(() => surf(10, 2, (a, k) => { const u = FOLD - 1 + (2 - FOLD) * a, p = at(u, FOLD - u); return [p[0] + k * 0.6, p[1] + k * 0.6, p[2] * (1 - k)]; }, TAN, side(LIT)));
    // コントローラー
    piece(() => tube([[2, 13, 3], [3, 18, 1.4], [1, 21.5, 1.4], [-2, 21.5, 2], [-4, 20, 3]], 1.2, CORD));
    piece(() => rbox(-7, 19.5, 3.4, 5.4, 4.4, 3.2, 2.5, 1.6, WHT));
    piece(() => lathe(-8.6, 19.5, [[2.8, 6.4], [2.6, 8.4], [0, 8.6]], TAN));
    const a = -0.8 + Math.sin(ph) * 1.1;
    seam([-8.6, 19.5, 9], [-8.6 + Math.cos(a) * 2.4, 19.5 + Math.sin(a) * 2.4, 9], WHITE, 4);
    const on = t % 16 < 10;
    piece(() => ball(-3.8, 19.5, 6.8, 1.4, 1.4, 1.2, on ? flat("#ff8a1e") : flat("#a8481c")));
    if (on) stamp([-3.8, 19.5, 8], ["Y"], { Y: hx("#fff0a0") }, 5);
  }
  function after(t) {
    const soft = hx("#c4561e");
    const cols = [[-10, -8], [2, -12], [10, -2], [-6, 6]];
    cols.forEach(([x, y], i) => {
      const k = (t + i * 7) % 24;
      glow(soft, () => {
        const q = pt([x, y, 9 + k * 0.7]), sway = Math.round(Math.sin(k * 0.5 + i) * 1.6);
        if (k < 18) {
          mark(q[0] + sway, q[1], hx("#ffb340")); mark(q[0] + sway, q[1] - 1, hx("#ffe88a"));
          if (k > 3 && k < 13) { mark(q[0] + sway + 1, q[1], hx("#ffb340")); mark(q[0] + sway + 1, q[1] - 1, hx("#ffe88a")); mark(q[0] + sway, q[1] - 2, hx("#ffe88a")); }
        }
      });
    });
    twinkle(t, 4, [-13, 9, 18], TAN[3]);
    twinkle(t, 22, [10, -13, 17], TAN[3]);
    twinkle(t, 36, [-11, -11, 19], CREAM[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_electric_blanket_iso;
},
function(){
const app_robot_mop_iso = (() => {
  // 白いお掃除ロボット　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 48;
  // 2:1アイソメ投影：sx = OX + x - y / sy = OY + (x + y) / 2 - z。面の法線で上面・左面・右面の明暗を決める
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), rim = new Uint32Array(AREA), dep = new Float32Array(AREA), tag = new Uint16Array(AREA);
  const col0 = new Uint32Array(AREA), rim0 = new Uint32Array(AREA), dep0 = new Float32Array(AREA), tag0 = new Uint16Array(AREA);
  const over = new Uint32Array(AREA);
  const TAU = Math.PI * 2;
  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  let part = 0, seq = 0, pose = null;
  // 部品ごとに番号を振り、前後の境目に濃い線を入れる
  function piece(fn) { const keep = part; part = ++seq; fn(); part = keep; }
  function turn(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  function chain(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o.push(a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]);
    return o;
  }
  function posed(m, pivot, move, fn) { const keep = pose; pose = [m, pivot, move]; fn(); pose = keep; }
  function vert(x, y, z, nx, ny, nz) {
    let wx = x, wy = y, wz = z, ax = nx, ay = ny, az = nz;
    if (pose) {
      const m = pose[0], p = pose[1], v = pose[2], a = x - p[0], b = y - p[1], c = z - p[2];
      wx = m[0] * a + m[1] * b + m[2] * c + p[0] + v[0];
      wy = m[3] * a + m[4] * b + m[5] * c + p[1] + v[1];
      wz = m[6] * a + m[7] * b + m[8] * c + p[2] + v[2];
      ax = m[0] * nx + m[1] * ny + m[2] * nz;
      ay = m[3] * nx + m[4] * ny + m[5] * nz;
      az = m[6] * nx + m[7] * ny + m[8] * nz;
    }
    return [OX + wx - wy, OY + (wx + wy) * 0.5 - wz, wx + wy + wz, ax, ay, az, x, y, z];
  }
  function tri(a, b, c, mat, pat) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (area < 1e-6 && area > -1e-6) return;
    const xa = Math.max(2, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0], b[0], c[0])));
    const ya = Math.max(2, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
        const v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
        const w = 1 - u - v;
        if (u < -0.0001 || v < -0.0001 || w < -0.0001) continue;
        const i = y * SIZE + x, d = u * a[2] + v * b[2] + w * c[2];
        if (d <= dep[i]) continue;
        let m = mat;
        if (pat) {
          m = pat(u * a[6] + v * b[6] + w * c[6], u * a[7] + v * b[7] + w * c[7], u * a[8] + v * b[8] + w * c[8]);
          if (!m) continue;
        }
        let nx = u * a[3] + v * b[3] + w * c[3], ny = u * a[4] + v * b[4] + w * c[4], nz = u * a[5] + v * b[5] + w * c[5];
        if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
        rim[i] = m[0]; dep[i] = d; tag[i] = part;
      }
    }
  }
  function mesh(rows, mat, pat) {
    for (let j = 0; j < rows.length - 1; j++) {
      const p = rows[j], q = rows[j + 1];
      for (let i = 0; i < p.length - 1; i++) { tri(p[i], p[i + 1], q[i + 1], mat, pat); tri(p[i], q[i + 1], q[i], mat, pat); }
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function unit(a) { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function quad(p0, p1, p2, p3, mat, pat) {
    const n = unit(cross(sub(p1, p0), sub(p3, p0)));
    const q = [p0, p1, p2, p3].map(p => vert(p[0], p[1], p[2], n[0], n[1], n[2]));
    tri(q[0], q[1], q[2], mat, pat); tri(q[0], q[2], q[3], mat, pat);
  }
  // 自由曲面：fn(u, v) が立体上の点を返す
  function surf(nu, nv, fn, mat, pat) {
    const g = [], rows = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv));
      g.push(row);
    }
    const normal = (i, j) => cross(sub(g[j][Math.min(nu, i + 1)], g[j][Math.max(0, i - 1)]), sub(g[Math.min(nv, j + 1)][i], g[Math.max(0, j - 1)][i]));
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        let n = normal(i, j);
        // 一点に集まる端は内側の行の向きを使う
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) n = normal(i, j ? j - 1 : j + 1);
        n = unit(n);
        row.push(vert(g[j][i][0], g[j][i][1], g[j][i][2], n[0], n[1], n[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 角の丸い直方体。a, b, c は半径方向の大きさ、r は平面の角丸、rz は上下の面取り
  function rbox(cx, cy, cz, a, b, c, r, rz, mat, pat) {
    r = Math.min(r, a, b); rz = Math.min(rz, c, r);
    const rows = [];
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k <= 3; k++) {
        const lat = (h ? 0 : -Math.PI / 2) + k * Math.PI / 6, cl = Math.cos(lat), sl = Math.sin(lat);
        const rr = r - rz + rz * cl, z = cz + (h ? c - rz : rz - c) + rz * sl, row = [];
        for (let q = 0; q < 4; q++) {
          const qx = q === 1 || q === 2 ? -1 : 1, qy = q >= 2 ? -1 : 1;
          for (let i = 0; i <= 5; i++) {
            const o = (q + i / 5) * Math.PI / 2, co = Math.cos(o), si = Math.sin(o);
            row.push(vert(cx + qx * (a - r) + rr * co, cy + qy * (b - r) + rr * si, z, cl * co, cl * si, sl));
          }
        }
        row.push(row[0]);
        rows.push(row);
      }
    }
    mesh(rows, mat, pat);
    const top = rows[rows.length - 1], mid = vert(cx, cy, cz + c, 0, 0, 1);
    for (let i = 0; i < top.length - 1; i++) tri(mid, top[i], top[i + 1], mat, pat);
  }
  // 回転体。prof は [半径, 高さ] を下から順に並べる
  function lathe(cx, cy, prof, mat, pat, smooth) {
    const n = [];
    for (let s = 0; s < prof.length - 1; s++) {
      const dr = prof[s + 1][0] - prof[s][0], dz = prof[s + 1][1] - prof[s][1], l = Math.hypot(dr, dz) || 1;
      n.push([dz / l, -dr / l]);
    }
    for (let s = 0; s < prof.length - 1; s++) {
      const rows = [];
      for (let e = 0; e < 2; e++) {
        const o = smooth && n[e ? s + 1 : s - 1] ? n[e ? s + 1 : s - 1] : n[s];
        const nr = (n[s][0] + o[0]) / 2, nz = (n[s][1] + o[1]) / 2, row = [];
        for (let i = 0; i <= 36; i++) {
          const a = i / 36 * TAU, co = Math.cos(a), si = Math.sin(a), r = prof[s + e][0];
          row.push(vert(cx + co * r, cy + si * r, prof[s + e][1], nr * co, nr * si, nz));
        }
        rows.push(row);
      }
      mesh(rows, mat, pat);
    }
  }
  function ball(cx, cy, cz, rx, ry, rz, mat, pat) {
    const rows = [], big = Math.max(rx, ry, rz), step = big < 3 ? 10 : big < 7 ? 16 : 24;
    for (let j = 0; j <= step / 2; j++) {
      const lat = -Math.PI / 2 + j / (step / 2) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat), row = [];
      for (let i = 0; i <= step; i++) {
        const o = i / step * TAU, x = cl * Math.cos(o), y = cl * Math.sin(o);
        const k = unit([x / rx, y / ry, sl / rz]);
        row.push(vert(cx + rx * x, cy + ry * y, cz + rz * sl, k[0], k[1], k[2]));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
  }
  // 点列に沿った管。r は太さ（数値、または 0〜1 を受ける関数）
  function tube(pts, r, mat, pat, open) {
    const rows = [], last = pts.length - 1;
    const rad = k => typeof r === "function" ? r(k / last) : r;
    for (let k = 0; k <= last; k++) {
      const t = unit(sub(pts[Math.min(last, k + 1)], pts[Math.max(0, k - 1)]));
      const s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cross(s, t), row = [], w = rad(k), p = pts[k];
      for (let i = 0; i <= 12; i++) {
        const a = i / 12 * TAU, co = Math.cos(a), si = Math.sin(a);
        const nx = s[0] * co + q[0] * si, ny = s[1] * co + q[1] * si, nz = s[2] * co + q[2] * si;
        row.push(vert(p[0] + nx * w, p[1] + ny * w, p[2] + nz * w, nx, ny, nz));
      }
      rows.push(row);
    }
    mesh(rows, mat, pat);
    if (!open) for (const k of [0, last]) ball(pts[k][0], pts[k][1], pts[k][2], rad(k), rad(k), rad(k), mat, pat);
  }
  function curve(n, fn) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  function plot(x, y, d, c, bias) {
    if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) return;
    const i = y * SIZE + x;
    if (d + bias < dep[i]) return;
    col[i] = c;
    if (!tag[i]) { tag[i] = part; rim[i] = INK; dep[i] = d; }
  }
  // 面の上に引く線と点（手前の立体に隠れる）
  function seam(p, q, c, bias = 2) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), b = vert(q[0], q[1], q[2], 0, 0, 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      plot(Math.floor(a[0] + (b[0] - a[0]) * s), Math.floor(a[1] + (b[1] - a[1]) * s), a[2] + (b[2] - a[2]) * s, c, bias);
    }
  }
  function stamp(p, rows, map, bias = 3) {
    const a = vert(p[0], p[1], p[2], 0, 0, 1), x0 = Math.round(a[0] - rows[0].length / 2), y0 = Math.round(a[1] - rows.length / 2);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) if (map[rows[j][i]]) plot(x0 + i, y0 + j, a[2], map[rows[j][i]], bias);
    }
  }
  function pt(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function mark(x, y, c) { if (x >= 2 && y >= 2 && x <= SIZE - 3 && y <= SIZE - 3) over[y * SIZE + x] = c; }
  function dab(x, y, r, c) {
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.4) mark(x + i, y + j, c);
  }
  // 湯気・泡・光などの効果。edge を指定すると縁取りする
  function glow(edge, fn, behind) {
    over.fill(0);
    fn();
    for (let i = SIZE; i < AREA - SIZE; i++) {
      if (behind && screen[i]) continue;
      if (over[i]) screen[i] = over[i];
      else if (edge && (over[i - 1] || over[i + 1] || over[i - SIZE] || over[i + SIZE])) screen[i] = edge;
    }
  }
  function twinkle(t, at, p, c) {
    const k = (t - at + 48) % 48;
    if (k >= 10) return;
    const r = [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], q = pt(p);
    glow(INK, () => {
      for (let i = -r; i <= r; i++) { mark(q[0] + i, q[1], Math.abs(i) < r ? WHITE : c); mark(q[0], q[1] + i, Math.abs(i) < r ? WHITE : c); }
    });
  }
  function bubble(x, y, r, fill, edge) {
    glow(edge, () => {
      dab(x, y, r, fill);
      mark(x - Math.round(r * 0.5), y - Math.round(r * 0.5), WHITE);
      if (r >= 3) { mark(x - 1, y - 2, WHITE); mark(x - 2, y - 1, WHITE); }
    });
  }
  function finish() {
    for (let i = 0; i < AREA; i++) {
      let c = col[i];
      if (c) {
        const d = dep[i] + 3.2, m = tag[i];
        let j = i - 1;
        if (col[j] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + 1] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i - SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
        else if (col[j = i + SIZE] && tag[j] !== m && dep[j] > d) c = rim[j];
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) c = INK;
      screen[i] = c;
    }
  }
  let ready = false, base = 0;
  function render(t) {
    if (!ready) {
      col.fill(0); rim.fill(0); dep.fill(-1e9); tag.fill(0);
      seq = 0; part = 0; pose = null;
      still();
      col0.set(col); rim0.set(rim); dep0.set(dep); tag0.set(tag);
      base = seq; ready = true;
    }
    col.set(col0); rim.set(rim0); dep.set(dep0); tag.set(tag0);
    seq = base; part = 0; pose = null;
    live(t);
    finish();
    after(t);
    ctx.putImageData(image, 0, 0);
  }

  const WH = tones("#8a90b8 #b6bfdc #dae2f3 #f2f6ff #ffffff");
  const GRAY = tones("#4e5478 #6e769c #969ec0 #bfc6de #e2e7f6");
  const DARK = tones("#1e1a34 #2e2a48 #46426a #66628a #908cb4");
  const PAD = tones("#2c5c9c #3f7cc0 #5f9cd8 #8fc4ee #c8e8ff");
  const CY = 6, R = 16.5;
  function still() {}
  function live(t) {
    const dx = Math.round(2 * Math.sin(t / 24 * TAU));
    // 回るモップ布
    for (const [x, y, s] of [[-4, 16, 1], [9, 14, -1]]) {
      piece(() => lathe(x + dx, CY + y - 4, [[6.2, 0.4], [6.2, 2.4], [0, 2.8]], PAD, (px, py) => Math.floor((Math.atan2(py - CY - y + 4, px - x - dx) + TAU + s * t / 48 * TAU * 2) / (Math.PI / 6)) % 2 ? PAD : WH));
    }
    piece(() => lathe(dx, CY, [[R - 2.5, 2], [R, 4.4], [R, 10], [R - 2.4, 12.8], [R - 6, 13.4], [0, 13.6]], WH, (x, y, z) => {
      if (z > 6.4 && z < 7.6) return GRAY;
      const r = Math.hypot(x - dx, y - CY);
      return z > 13 && r > R - 7.4 && r < R - 6 ? GRAY : WH;
    }));
    // 正面のセンサー窓
    piece(() => surf(20, 2, (u, v) => {
      const a = 0.5 + 1.3 * u;
      return [dx + Math.cos(a) * (R + 0.4), CY + Math.sin(a) * (R + 0.4), 4.6 + v * 5];
    }, DARK));
    const blink = t > 38 && t < 43;
    for (const a of [0.9, 1.4]) {
      const p = [dx + Math.cos(a) * (R + 0.8), CY + Math.sin(a) * (R + 0.8), 7.2];
      stamp(p, blink ? ["CCC"] : ["WC.", "CCC"], { C: hx("#6ff0ff"), W: WHITE }, 5);
    }
    // 上の青いランプ
    const beat = (Math.sin(t / 16 * TAU) + 1) / 2;
    const lamp = beat > 0.66 ? "#3fc8f4 #6ad8fa #aef2ff #d6fcff #ffffff" : beat > 0.33 ? "#2aa0d4 #3fc0ea #6fe2ff #b0f0ff #ffffff" : "#1c709c #2890c0 #3cb8e4 #7cd8f4 #d6f6ff";
    const LAMP = tones(lamp);
    piece(() => lathe(dx, CY - 3, [[8.2, 13.4], [8.2, 15], [6.6, 15.4]], GRAY));
    piece(() => lathe(dx, CY - 3, [[6.8, 15.2], [5.2, 18], [2.6, 19.1], [0, 19.3]], LAMP, null, true));
    seam([dx - 5, CY - 2, 19], [dx - 2, CY - 6, 19], WHITE, 5);
    if (beat > 0.6) for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, p = [dx + Math.cos(a) * 10.4, CY - 3 + Math.sin(a) * 10.4, 14];
      seam(p, p, hx("#a8ecff"), 2);
    }
    piece(() => ball(dx - 6, CY + 8, 13.6, 2, 2, 1, GRAY));
    piece(() => ball(dx + 8, CY + 4, 13.6, 2, 2, 1, flat("#ffd45a")));
  }
  function after(t) {
    const dx = Math.round(2 * Math.sin(t / 24 * TAU)), edge = hx("#2f78b4");
    glow(edge, () => {
      [[-9, 17], [0, 20], [9, 16]].forEach(([x, len], i) => {
        for (let k = 0; k < len; k++) {
          const q = pt([x + dx, CY - R + 4 - k, 0.5]), s = (k - t + 96 + i * 5) % 12;
          if (s >= 9) continue;
          mark(q[0], q[1], s < 3 ? WHITE : hx("#d6f6ff"));
          mark(q[0], q[1] + 1, s < 5 ? hx("#a8e6ff") : hx("#6fc8f4"));
        }
      });
    }, true);
    twinkle(t, 0, [-14, 12, 22], PAD[3]);
    twinkle(t, 14, [6, -18, 18], PAD[3]);
    twinkle(t, 27, [-14, -12, 16], PAD[3]);
    twinkle(t, 38, [14, -6, 26], PAD[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return app_robot_mop_iso;
}
]);
