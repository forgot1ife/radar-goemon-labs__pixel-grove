window.pixelBatch("9891-iso",[
function(){
const daily_toothpaste_brush_iso = (() => {
  // 歯磨きセット　12fps・48コマ（アイソメ立体）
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

  const MINT = tones("#14605a #22907c #3cc0a0 #7ee0c4 #cbf8e8");
  const WH = tones("#8e93bb #b9c0de #e0e6f6 #f6f8ff #ffffff");
  const TEAL = tones("#0f4a4c #17696a #249292 #4cbcb4 #9ce4da");
  const BLUE = tones("#1c3c86 #2a5ab8 #4484e0 #7cb4f4 #c4e0ff");
  const YEL = flat("#ffe066"), PINKF = flat("#ff8fb0");
  const FOAM = tones("#9cb0dc #c4d6f4 #e4eefc #ffffff #ffffff");
  const CX = -10, CY = 5;
  const WIDE = unit([1, -0.6, 0]), THIN = unit([0.6, 1, 0]);
  function still() {
    piece(() => lathe(CX, CY, [[8, 0], [8.8, 1.4], [8.8, 9], [7.4, 10.4], [0, 10.6]], TEAL, (x, y) => Math.floor((Math.atan2(y - CY, x - CX) + TAU) / (Math.PI / 12)) % 2 ? TEAL : MINT));
    piece(() => surf(36, 16, (u, v) => {
      const a = u * TAU, wide = 8 + 3.6 * v, thin = 8 * (1 - 0.9 * Math.pow(v, 1.5)) + 0.5;
      const ca = Math.cos(a) * wide, sa = Math.sin(a) * thin;
      return [CX + WIDE[0] * ca + THIN[0] * sa, CY + WIDE[1] * ca + THIN[1] * sa, 10.5 + v * 36];
    }, MINT, (x, y, z) => {
      const s = (x - CX) * WIDE[0] + (y - CY) * WIDE[1];
      const wave = z - 24 - Math.sin(s * 0.38) * 2.6;
      if (wave > 0 && wave < 9) return WH;
      if (wave > 10 && wave < 12) return YEL;
      if (wave < -2 && wave > -4) return WH;
      return MINT;
    }));
    // 口を閉じた圧着部
    const end = (k, z) => [CX + WIDE[0] * k, CY + WIDE[1] * k, z];
    piece(() => quad(end(-11.8, 50.5), end(11.8, 50.5), end(11.8, 46), end(-11.8, 46), TEAL, (x, y, z) => Math.floor(((x - CX) * WIDE[0] + (y - CY) * WIDE[1] + 20) / 2.4) % 2 ? MINT : TEAL));
    stamp([CX + THIN[0] * 6, CY + THIN[1] * 6, 29], [".MMM.MMM.", "MMMMMMMMM", "MMMMMMMMM", "MKMMMMMKM", "PPMKKKMPP", "MMMMMMMMM", ".MMM.MMM.", "..M...M.."], { M: hx("#3cc0a0"), K: INK, P: hx("#ff9ab8") }, 8);
  }
  function live(t) {
    const sw = Math.sin(t / 48 * TAU) * 1.6;
    const foot = [10, 3, 2], neck = [12.5 + sw * 0.6, -3, 31], tip = [13.5 + sw, -5, 42];
    const head = [14.6 + sw * 1.4, -7, 52];
    piece(() => tube([foot, [10.6 + sw * 0.15, 1.5, 10], [11.4 + sw * 0.35, -0.6, 20], neck], s => 3.4 - s * 1.2, BLUE));
    piece(() => tube([neck, tip], 1.5, BLUE));
    for (let i = 0; i < 4; i++) {
      const p = [10.25 + sw * 0.07 * i, 2.4 - i * 0.6, 5 + i * 3.2];
      seam([p[0] - 2, p[1] + 2.4, p[2]], [p[0] + 2, p[1] + 2.4, p[2] - 1], BLUE[4], 6);
    }
    piece(() => tube([tip, head], 3.2, BLUE));
    // 毛束（左手前向き）
    for (let i = 0; i <= 5; i++) {
      const s = i / 5, p = [tip[0] + (head[0] - tip[0]) * s, tip[1] + (head[1] - tip[1]) * s, tip[2] + (head[2] - tip[2]) * s];
      piece(() => tube([[p[0] - 1, p[1] + 2.6, p[2]], [p[0] - 2.4, p[1] + 8, p[2] - 0.4]], 1, i % 2 ? WH : BLUE, null, true));
    }
    // 泡
    const b = Math.sin(t / 24 * TAU) * 0.5;
    piece(() => {
      ball(head[0] - 3, head[1] + 8, head[2] - 1, 3.4 + b, 3.4 + b, 3.2, FOAM);
      ball(head[0] - 2.4, head[1] + 7.6, head[2] - 5, 2.8, 2.8, 2.6, FOAM);
      ball(head[0] - 2.6, head[1] + 8, head[2] + 2.4, 2.4 - b, 2.4 - b, 2.4, FOAM);
    });
  }
  function after(t) {
    const k = t % 16;
    if (k < 12) bubble(pt([8, 4, 50])[0] - 3, pt([8, 4, 50])[1] - k, k < 3 ? 1 : 2, hx("#e8f4ff"), hx("#3a66a8"));
    twinkle(t, 8, [14, -7, 55], BLUE[3]);
    twinkle(t, 30, [16, -2, 26], BLUE[3]);
    twinkle(t, 40, [-18, 12, 44], MINT[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_toothpaste_brush_iso;
},
function(){
const daily_shampoo_pump_iso = (() => {
  // 青いシャンプー瓶　12fps・48コマ（アイソメ立体）
  const OX = 39, OY = 67;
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

  const AQ = tones("#12588c #1c84bc #34b2e0 #74d8f2 #c6f4ff");
  const WH = tones("#8e93bb #b9c0de #e0e6f6 #f6f8ff #ffffff");
  const LABEL = tones("#b4c8ec #d2e2fa #f2f8ff #ffffff #ffffff");
  const DROP = tones("#154a80 #1c6ab8 #2f9fe8 #6cc4f8 #ffffff");
  function still() {
    piece(() => rbox(0, 0, 18, 12.5, 11, 18, 7, 6, AQ, (x, y, z) => {
      if (y > 8) {
        const e = (x / 8.4) * (x / 8.4) + ((z - 17) / 10) * ((z - 17) / 10);
        if (e < 1) return LABEL;
        if (e < 1.32) return DROP;
      }
      if (x > -9.5 && x < -7.4 && y > 6 && z > 8 && z < 29) return flat("#c6f4ff");
      return AQ;
    }));
    stamp([0, 12, 17], ["....D....", "...DDD...", "...DDD...", "..DDDDD..", ".DWDDDDD.", "DWDDDDDDD", "DWDDDDDSD", "DDDDDDSSD", ".DDSSSSD.", "..DDDDD.."], { D: DROP[2], S: DROP[1], W: WHITE }, 5);
    piece(() => lathe(0, 0, [[6.8, 35.4], [6.8, 39.6], [5.4, 40.2], [0, 40.4]], WH, (x, y) => Math.floor((Math.atan2(y, x) + TAU) / (Math.PI / 10)) % 2 ? WH : LABEL));
  }
  function push(t) {
    const k = t % 24;
    return Math.round(3 * Math.max(0, Math.min(1, (k - 6) / 4, (18 - k) / 4)));
  }
  function live(t) {
    const p = push(t);
    piece(() => lathe(0, 0, [[2.4, 40], [2.4, 47 - p]], WH));
    piece(() => rbox(0, 0, 49.6 - p, 5.6, 5.6, 3, 3.5, 2, WH));
    piece(() => tube([[0, 3, 50.4 - p], [0, 13, 50.4 - p], [0, 15.6, 49.4 - p], [0, 16, 46.6 - p]], 2, WH));
  }
  function after(t) {
    const k = t % 24, edge = hx("#1f6a9c");
    if (k >= 11 && k < 20) {
      const q = pt([0, 16.4, 42 - (k - 11) * 3]);
      glow(edge, () => { mark(q[0], q[1] - 2, WHITE); dab(q[0], q[1], 1.2, hx("#dff6ff")); });
    }
    const fill = hx("#b4e6ff");
    [[[-7, 17, 5], 0, 3], [[17, -9, 12], 14, 3], [[-14, 10, 24], 26, 2], [[16, -8, 34], 37, 2.4]].forEach(([p, off, r], i) => {
      const a = (t + off) % 48, q = pt(p);
      if (a < 44) bubble(q[0] + Math.round(Math.sin(a * Math.PI / 12 + i) * 1.6), q[1] - Math.round(a * 0.7), a < 3 || a > 40 ? 1 : r, fill, edge);
    });
    twinkle(t, 2, [14, -2, 48], AQ[3]);
    twinkle(t, 26, [-8, 14, 50], WH[1]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_shampoo_pump_iso;
},
function(){
const daily_paper_rolls_pair_iso = (() => {
  // 予備の紙ロール二巻　12fps・48コマ（アイソメ立体）
  const OX = 41, OY = 58;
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

  const PA = tones("#9490b4 #c0bcd8 #e4e2f0 #f8f7fd #ffffff");
  const EMB = tones("#8a86ac #b2aece #d6d3e8 #edecf8 #fbfbff");
  const CARD = tones("#5e3a20 #85582e #b0804a #d2a46c #eccb9a");
  const HOLE = tones("#241626 #35222e #4c3236 #624438 #7c5a46");
  const TAIL = tones("#7f7aa8 #d6d0ea #ffffff #ffffff #ffffff");
  function roll(cx, cy, z0, z1, r) {
    piece(() => {
      lathe(cx, cy, [[r - 1.6, z0], [r, z0 + 1.8], [r, z1 - 1.8], [r - 1.6, z1]], PA, (x, y, z) => (z - z0) % 5.2 < 0.9 && z > z0 + 3 && z < z1 - 3 ? EMB : PA);
      lathe(cx, cy, [[r - 1.6, z1], [7.4, z1]], PA, (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - (r + 6) / 2) < 0.6 ? EMB : PA);
      lathe(cx, cy, [[7.4, z1], [7.2, z1 + 0.4], [5.6, z1 + 0.4]], CARD);
      lathe(cx, cy, [[5.6, z1 + 0.4], [0, z1 + 0.4]], HOLE, (x, y) => (x - cx) + (y - cy) < -2.4 ? CARD : HOLE);
    });
  }
  function still() {
    roll(0, 0, 0, 19, 20);
    roll(2.4, -2.4, 19.6, 38, 17.6);
  }
  function live(t) {
    const ph = t / 24 * TAU;
    // 垂れ下がる紙端
    const sheet = (u, v) => {
      const a = 1.72 + u * 0.72 + Math.sin(ph - v * 2.6) * v * v * 0.1;
      const r = 18.1 + 5.4 * Math.min(1, v * 2.2) + (Math.sin(ph - v * 3.4) + 1) * v * v * 2.4;
      const z = 35 - v * 27 - (v > 0.97 ? Math.abs(Math.sin(u * Math.PI * 4)) * 1.4 : 0);
      return [2.4 + Math.cos(a) * r, -2.4 + Math.sin(a) * r, z];
    };
    piece(() => surf(16, 14, sheet, TAIL, (x, y, z) => {
      const a = Math.atan2(y + 2.4, x - 2.4);
      if (Math.abs(z - 17) < 0.8 && Math.floor(a * 16) % 2 === 0) return EMB;
      if (z < 10.5 && z > 9) return EMB;
      return TAIL;
    }));
    for (const [u, v] of [[0.3, 0.22], [0.68, 0.4], [0.34, 0.68], [0.72, 0.8]]) {
      const p = sheet(u, v);
      stamp(p, [".E.", "E.E", ".E."], { E: EMB[1] }, 4);
    }
  }
  function after(t) {
    twinkle(t, 6, [10, -20, 40], PA[1]);
    twinkle(t, 22, [-18, 10, 38], PA[1]);
    twinkle(t, 38, [20, -6, 12], PA[1]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_paper_rolls_pair_iso;
},
function(){
const daily_tissue_box_blue_iso = (() => {
  // 青いティッシュ箱　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 58;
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

  const BOX = tones("#2c6a9c #4690c4 #6cbae4 #a2dcf4 #d8f4ff");
  const TS = tones("#9a98c0 #c6c6e2 #e8eaf8 #f8f9ff #ffffff");
  const SLOT = tones("#14324e #1f4a74 #2c608c #447ca4 #6a9ec0");
  const PINK = flat("#ff9cc0"), WHITEF = flat("#ffffff"), PALE = flat("#d5f2ff"), SUN = flat("#ffd23c");
  function flower(u, z, cu, cz, petal) {
    const dx = u - cu, dz = z - cz;
    if (dx * dx + dz * dz < 1.6) return SUN;
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU + Math.PI / 2;
      const px = dx - Math.cos(a) * 2.5, pz = dz - Math.sin(a) * 2.5;
      if (px * px + pz * pz < 2.7) return petal;
    }
    return null;
  }
  function still() {
    const front = [[-12.5, 12.5, WHITEF], [-3, 7.5, PINK], [6.5, 12.5, WHITEF], [14, 7, PINK]];
    const right = [[-6, 12, PALE], [5, 8, PINK]];
    piece(() => rbox(0, 0, 10.5, 19, 13, 10.5, 2.5, 2, BOX, (x, y, z) => {
      if (z > 20) {
        const e = (x / 12) * (x / 12) + (y / 4.6) * (y / 4.6);
        return e < 1 ? SLOT : e < 1.55 ? TS : BOX;
      }
      const onFront = y > 12.2, onRight = x > 18.2;
      if (!onFront && !onRight) return BOX;
      const u = onFront ? x : y;
      if (z < 2.6 + Math.abs(Math.sin(u * 0.46)) * 2.2) return WHITEF;
      for (const [cu, cz, c] of onFront ? front : right) {
        const f = flower(u, z, cu, cz, c);
        if (f) return f;
      }
      return Math.floor(u / 4.5 + 9) % 2 && Math.abs(z - 17.5) < 0.6 ? PALE : BOX;
    }));
  }
  function live(t) {
    const ph = t / 24 * TAU;
    piece(() => surf(30, 14, (u, v) => {
      const sway = Math.sin(ph - v * 2) * v * v * 2.6;
      const spread = 0.62 + 0.55 * Math.sin(v * 2.4);
      const x = (-9.5 + 19 * u) * spread + sway;
      const y = Math.sin(u * 13 + v * 1.6) * (0.8 + v * 2.4) - v * 1.5;
      const top = 14 + 6.5 * Math.abs(Math.sin(u * 7.4 + 0.5)) + Math.sin(u * 19) * 1.2;
      return [x, y, 20.5 + v * top];
    }, TS));
    piece(() => surf(14, 6, (u, v) => {
      const x = (-6 + 12 * u) * (0.9 + v * 0.4);
      return [x - v * 2, 2.6 - v * 0.6 + Math.sin(u * 9) * 1.2, 20.5 + v * (6 + 3 * Math.sin(u * 5)) + Math.sin(ph) * v * 0.6];
    }, TS));
  }
  function after(t) {
    twinkle(t, 10, [-14, 2, 36], BOX[3]);
    twinkle(t, 28, [12, -10, 36], BOX[3]);
    twinkle(t, 42, [4, -4, 47], TS[1]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_tissue_box_blue_iso;
},
function(){
const daily_pillow_white_iso = (() => {
  // ふわふわ白枕　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 60;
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

  const PL = tones("#8a8fb8 #b2b9da #dae0f4 #f2f5ff #ffffff");
  const STRIPE = tones("#5878b4 #769cd4 #9cc4ee #c2e0fa #e6f4ff");
  const PIPE = tones("#6c709c #8e94bc #b4bada #d4d9ee #eef1fc");
  const MOON = tones("#b88418 #e4ac28 #ffd048 #ffe680 #fff8c8");
  function still() {}
  function live(t) {
    const b = Math.sin(t / 24 * TAU);
    const hw = 17.6 + b * 1, hd = 12.6 + b * 0.7, high = 11 - b * 2.2;
    const map = (u, v) => [hw * u * (0.88 + 0.12 * v * v * v * v), hd * v * (0.86 + 0.14 * u * u * u * u)];
    const puff = (u, v) => Math.pow(Math.max(0, (1 - u * u * u * u) * (1 - v * v * v * v)), 0.62);
    const dent = (u, v) => 2.6 * Math.exp(-(u * u * 5 + v * v * 7));
    const band = (x, y) => {
      const s = x / hw;
      if (s > 0.46 && s < 0.6) return STRIPE;
      if (s > 0.66 && s < 0.71) return STRIPE;
      return PL;
    };
    piece(() => {
      surf(28, 22, (a, c) => {
        const u = a * 2 - 1, v = c * 2 - 1, p = map(u, v);
        return [p[0], p[1], 4 + high * puff(u, v) - dent(u, v)];
      }, PL, band);
      surf(24, 18, (a, c) => {
        const u = a * 2 - 1, v = c * 2 - 1, p = map(u, v);
        return [p[0], p[1], 4 - 4 * puff(u, v)];
      }, PL, band);
    });
    // 縁の縫い目（手前の二辺）
    const edge = (u, v) => { const p = map(u, v); return [p[0], p[1], 4]; };
    piece(() => {
      tube(curve(20, s => edge(s * 2 - 1, 1)), 0.9, PIPE);
      tube(curve(16, s => edge(1, s * 2 - 1)), 0.9, PIPE);
    });
    const at = (u, v) => { const p = map(u, v); return [p[0], p[1], 4 + high * puff(u, v) - dent(u, v)]; };
    for (const [su, sv] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      seam(at(su * 0.9, sv * 0.9), at(su * 0.66, sv * 0.62), PL[1], 4);
    }
    seam(at(-0.62, -0.42), at(-0.2, -0.52), WHITE, 5);
    seam(at(-0.66, -0.3), at(-0.6, -0.08), WHITE, 5);
  }
  function after(t) {
    const bob = Math.sin(t / 48 * TAU) * 2;
    const q = pt([-13, -15, 30 + bob]);
    glow(INK, () => {
      for (let y = -7; y <= 7; y++) {
        for (let x = -7; x <= 7; x++) {
          if (x * x + y * y > 49 || (x - 4) * (x - 4) + (y + 2) * (y + 2) <= 30) continue;
          mark(q[0] + x, q[1] + y, x + y < -4 ? MOON[3] : x + y > 5 ? MOON[1] : MOON[2]);
        }
      }
    });
    // 寝息の z
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 24) % 48;
      if (k > 38) continue;
      const p = pt([4, -12, 15 + k * 0.5]), s = k < 14 ? 4 : 5, ink = hx("#3c4a94");
      glow(0, () => {
        for (let j = 0; j < s; j++) { mark(p[0] + j, p[1], ink); mark(p[0] + j, p[1] + s - 1, ink); mark(p[0] + s - 1 - j, p[1] + j, ink); }
      });
    }
    twinkle(t, 0, [-16, 8, 18], MOON[2]);
    twinkle(t, 14, [10, -15, 26], MOON[2]);
    twinkle(t, 32, [14, 8, 17], STRIPE[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_pillow_white_iso;
},
function(){
const daily_blanket_folded_iso = (() => {
  // たたんだ毛布　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 57;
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

  const OR = tones("#8c3410 #b84e14 #e8741e #ff9c3c #ffc46c");
  const OR_D = tones("#7a2a0e #9e3f12 #cc5f18 #e98430 #ffac54");
  const CR = tones("#b88a62 #dcb488 #fae0b4 #fff0d4 #ffffff");
  const WH = tones("#a8949c #d2c2c4 #f4ece8 #ffffff #ffffff");
  function noise(x, y, z) {
    const n = Math.sin(Math.floor(x * 0.9) * 12.9 + Math.floor(y * 0.9) * 78.2 + Math.floor(z * 0.9) * 37.7) * 437.5;
    return n - Math.floor(n);
  }
  function fleece(x, y, z) {
    if ((x > 4 && x < 8.4) || (x > 10.4 && x < 12) ) return CR;
    return noise(x, y, z) < 0.16 ? OR_D : OR;
  }
  function slab(cy, z0, z1, hw, hd) {
    const mid = (z0 + z1) / 2, half = (z1 - z0) / 2;
    piece(() => rbox(0, cy, mid, hw, hd, half, 5, half - 0.3, OR, fleece));
    // 右側面の折り返し線
    seam([hw + 0.2, cy + hd - 5, mid], [hw + 0.2, cy - hd + 5, mid], OR_D[0], 3);
  }
  function still() {
    slab(0, 0, 10.4, 20, 14.5);
    slab(-0.5, 10, 19, 19.4, 14);
  }
  function live(t) {
    const br = Math.sin(t / 24 * TAU) * 1.1;
    slab(-1, 18.6, 27.4 + br, 18.8, 13.5);
    const top = 27.6 + br;
    piece(() => quad([-9, 13, 25.4 + br], [-1, 13, 25.4 + br], [-1, 13.2, 19.6 + br * 0.5], [-9, 13.2, 19.6 + br * 0.5], WH));
    stamp([-5, 13.4, 22.4 + br * 0.7], [".H.H.", "HHHHH", "HHHHH", ".HHH.", "..H.."], { H: hx("#ff5a74") }, 4);
    seam([-14, -6, top], [2, -6, top], OR[4], 3);
    seam([-14, 5, top], [2, 5, top], OR[1], 3);
  }
  function after(t) {
    const soft = hx("#c4561e");
    [[-9, -6], [2, -9], [10, -1]].forEach(([x, y], i) => {
      glow(soft, () => {
        const q = pt([x, y, 31]);
        for (let j = 0; j < 10; j++) {
          if ((j - Math.floor(t / 4) + 48 + i * 4) % 12 >= 8) continue;
          mark(q[0] + Math.round(1.6 * Math.sin(j * 0.78 - t * Math.PI / 6 + i * 2)), q[1] - j + i, j > 5 ? hx("#ffe88a") : hx("#ffb340"));
        }
      });
    });
    twinkle(t, 8, [10, -14, 32], OR[3]);
    twinkle(t, 30, [-14, 8, 34], OR[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_blanket_folded_iso;
},
function(){
const daily_mirror_hand_iso = (() => {
  // ピンクの手鏡　12fps・48コマ（アイソメ立体）
  const OX = 44, OY = 35;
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

  const PK = tones("#8c2a58 #c04a82 #f078aa #ffa8ca #ffdcec");
  const RB = tones("#6e0e30 #a81c44 #e0365c #ff6a84 #ffb0bc");
  const GOLD = tones("#8a5012 #c3821e #f0b534 #ffd960 #fff2ae");
  const SKY = flat("#a4cdea"), SKY_L = flat("#c4e4f6"), SKY_D = flat("#82acd4"), GLEAM = flat("#eefaff"), SHINE = flat("#ffffff");
  const R = 18;
  // 鏡面を左手前へ向けて、少し右に傾けて後ろへ倒す
  const TILT = chain(turn(0, 0.14), turn(1, 0.74));
  function tilted(fn) { posed(TILT, [0, 0, -8], [0, 0, 0], fn); }
  function still() {
    tilted(() => {
      piece(() => surf(48, 2, (u, v) => [Math.cos(u * TAU) * R * v, -2.6, Math.sin(u * TAU) * R * v], PK));
      piece(() => surf(72, 12, (u, v) => {
        const a = u * TAU, b = v * TAU, edge = R + 0.9 * Math.abs(Math.sin(a * 6));
        const r = edge - 1.6 + 2.8 * Math.cos(b);
        return [Math.cos(a) * r, 2.8 * Math.sin(b), Math.sin(a) * r];
      }, PK));
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + TAU / 24;
        piece(() => ball(Math.cos(a) * (R - 1.4), 3, Math.sin(a) * (R - 1.4), 1.2, 1.2, 1.2, flat("#fff4f8")));
      }
      piece(() => tube(curve(16, u => [0, 0, -R - 1 - u * 25]), s => 2.9 + s * s * 1.7, PK));
      piece(() => ball(0, 0, -R - 28, 4.4, 3.6, 3.6, PK));
      piece(() => tube(curve(12, u => [Math.cos(u * TAU) * 3.4, Math.sin(u * TAU) * 3.4, -R - 2.5]), 1.3, GOLD, null, true));
    });
  }
  function live(t) {
    const pos = -30 + t * 1.4, f = Math.sin(t / 24 * TAU) * 1.4;
    tilted(() => {
      piece(() => surf(48, 3, (u, v) => [Math.cos(u * TAU) * (R - 4) * v, 1.4, Math.sin(u * TAU) * (R - 4) * v], SKY, (x, y, z) => {
        const s = x - z, r = Math.hypot(x, z);
        if (Math.abs(s - pos) < 2.8 || Math.abs(s - pos - 8) < 1.1) return SHINE;
        if (Math.abs(s - pos) < 4.4) return GLEAM;
        if (r > R - 5.8 && x + z < 2) return SKY_D;
        if (s < -10 && s > -14 && r < R - 7) return GLEAM;
        return x + z > 3 ? SKY : x - z < -4 ? SKY_L : SKY;
      }));
      // リボン
      const y = 4.6, z = -R - 4;
      for (const s of [-1, 1]) {
        piece(() => {
          quad([s, y, z], [s * 6.4, y, z + 3.2], [s * 7.4, y, z - 0.4], [s * 6.4, y, z - 3], RB);
        });
        piece(() => quad([s * 0.5, y - 0.4, z - 1], [s * 3, y - 0.4, z - 1], [s * (5.4 + s * f), y, z - 9], [s * (2.8 + s * f), y, z - 7], RB));
      }
      piece(() => ball(0, y, z, 2.6, 2, 2.6, RB));
    });
  }
  function after(t) {
    twinkle(t, 4, [-8, 4, 14], PK[3]);
    twinkle(t, 20, [16, 0, -10], PK[3]);
    twinkle(t, 34, [17, -4, 12], GOLD[3]);
    twinkle(t, 42, [-2, 8, -20], PK[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_mirror_hand_iso;
},
function(){
const daily_comb_hair_iso = (() => {
  // 青いヘアくし　12fps・48コマ（アイソメ立体）
  const OX = 41, OY = 52;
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

  const AQ = tones("#145a8c #2382ba #3cb0e0 #7cd6f4 #ccf4ff");
  const AQ_D = tones("#0f456e #1a6494 #2a88ba #52aed6 #94d6ee");
  const GL = flat("#ffffff"), GL2 = flat("#c4f2ff");
  // 正面から見た輪郭。x は横、z は高さ
  function top(x) {
    if (x < -30 || x > 27) return -99;
    if (x < -11) {
      const k = (x + 30) / 5;
      return 18 + (k < 1 ? Math.sqrt(Math.max(0, 1 - (1 - k) * (1 - k))) * 3.5 - 1.5 : 1.5);
    }
    const s = (x - 8) / 19;
    return 19 + 3.5 * Math.sqrt(Math.max(0, 1 - s * s));
  }
  function low(x) {
    if (x < -11) {
      const k = (x + 30) / 5;
      return 19 - (k < 1 ? Math.sqrt(Math.max(0, 1 - (1 - k) * (1 - k))) * 4 : 4);
    }
    if (x < -7) return 13 - (x + 11) * 3.6;
    return -2;
  }
  function inside(x, z) {
    if (z > top(x) || z < low(x)) return false;
    if (x < -20 && x > -26 && Math.abs(z - 18) < 1.7 && Math.abs(x + 23) < 3 - Math.abs(z - 18) * 0.6) return false;
    if (x >= -7 && z < 14) {
      const guard = x > 22.6;
      const k = (x + 7) % 4.25;
      if (!guard && k > 1.8) return false;
      if (z < -0.6 && (guard ? x > 25.6 : k < 0.4 || k > 1.4)) return false;
    }
    return true;
  }
  function still() {}
  function live(t) {
    const bob = Math.round(Math.sin(t / 48 * TAU) * 1.6);
    const pos = -46 + t * 2.4;
    posed(turn(1, 0.12), [0, 0, 12], [0, 0, bob], () => {
      // 厚み（奥から手前へ重ねる）
      for (const y of [-2.4, -1.2, 0, 1.2]) {
        piece(() => quad([-30, y, 27], [27, y, 27], [27, y, -3], [-30, y, -3], AQ_D, (x, py, z) => (z >= 13 || x < -7 || y > 1) && inside(x, z) ? AQ_D : null));
      }
      piece(() => quad([-30, 2.4, 27], [27, 2.4, 27], [27, 2.4, -3], [-30, 2.4, -3], AQ, (x, y, z) => {
        if (!inside(x, z)) return null;
        const s = x + z * 0.6 - pos;
        if (s > 0 && s < 3.2) return z > 13 ? GL : GL2;
        if (z > 13 && ((s > -2.2 && s <= 0) || (s > 5.6 && s < 7))) return GL2;
        if (z > top(x) - 1.4) return flat("#a8e8fc");
        if (x > -9 && x < 22 && z > 14.6 && z < 16) return AQ_D;
        if (x > -20 && x < -11 && z > 17 && z < 19) return AQ_D;
        return AQ;
      }));
      // 背の上面
      piece(() => surf(50, 2, (u, v) => {
        const x = -30 + 57 * u;
        return [x, -2.4 + 4.8 * v, Math.max(top(x), 17)];
      }, AQ));
    });
  }
  function after(t) {
    twinkle(t, 6, [-18, 0, 32], AQ[3]);
    twinkle(t, 20, [20, 6, 6], AQ[3]);
    twinkle(t, 32, [6, -6, 33], AQ[3]);
    twinkle(t, 40, [-16, 6, 4], AQ[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_comb_hair_iso;
},
function(){
const daily_bucket_blue_iso = (() => {
  // 青い掃除バケツ　12fps・48コマ（アイソメ立体）
  const OX = 40, OY = 65;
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

  const BU = tones("#123c8c #1c58bc #2c7ee4 #5ca8fc #a8d4ff");
  const BU_D = tones("#0e2c68 #143f8c #1c58b4 #2f76d0 #5c9ce8");
  const SV = tones("#555a7c #868fb2 #bcc5e0 #eef3ff #ffffff");
  const YL = tones("#93600c #c89018 #f6c232 #ffe06c #fff4b8");
  const FOAM = tones("#86b4e0 #bcdcf4 #e4f4ff #ffffff #ffffff");
  const WAT = flat("#9adcfa"), WAT_L = flat("#e4f8ff"), WAT_D = flat("#62b4e8");
  const R = 20;
  const handle = curve(30, u => {
    const a = u * Math.PI, side = -Math.cos(a) * (R + 0.8) * 0.707, lift = Math.sin(a);
    return [side - lift * 11, -side - lift * 11, 29 + lift * 15];
  });
  function still() {
    piece(() => tube(handle, 1.2, SV));
    piece(() => tube(handle.slice(11, 20), 2.6, FOAM));
    piece(() => lathe(0, 0, [[13.4, 0], [14.6, 1.4], [19, 28.5]], BU, (x, y, z) => (z > 7 && z < 9) || (z > 20 && z < 22) ? flat("#7cc0ff") : z >= 9 && z < 10.4 ? BU_D : BU));
    piece(() => lathe(0, 0, [[19, 28.5], [20.4, 29], [20.4, 31], [19.4, 32], [17.8, 31]], BU));
    piece(() => lathe(0, 0, [[17.8, 31], [16.4, 25]], BU_D));
    for (const s of [-1, 1]) piece(() => ball(s * R * 0.72, -s * R * 0.72, 28, 2.6, 2.6, 2.6, SV));
  }
  function live(t) {
    const ph = t / 24 * TAU;
    piece(() => surf(40, 4, (u, v) => [Math.cos(u * TAU) * 17.2 * v, Math.sin(u * TAU) * 17.2 * v, 27.5], WAT, (x, y) => {
      const s = Math.sin(x * 0.5 + y * 0.28 + ph) + Math.sin(y * 0.55 - x * 0.2 - ph);
      return s > 0.9 ? WAT_L : s < -1.1 ? WAT_D : WAT;
    }));
    [[-9, -6, 4.2], [-1, -10, 3.6], [-11, 3, 3.4], [6, -5, 3], [-3, -2, 2.8], [4, 7, 2.2]].forEach(([x, y, r], i) => {
      const z = 28.6 + Math.sin(ph + i * 1.9) * 0.9;
      piece(() => ball(x, y, z, r, r, r * 0.86, FOAM));
    });
    // ふちに掛けた雑巾
    const cloth = (u, v) => {
      const a = 0.62 + u * 0.86;
      const wav = Math.sin(ph - v * 3 + u * 4) * v * v;
      let r, z;
      if (v < 0.22) { const k = v / 0.22; r = 11 + 10 * k; z = 28 + Math.sin(k * 1.57) * 5.2; }
      else { const k = (v - 0.22) / 0.78; r = 21 + Math.sin(k * 3) * 0.8 + wav * 2; z = 33.2 - k * (17 + Math.sin(u * 7) * 3); }
      return [Math.cos(a) * r, Math.sin(a) * r, z];
    };
    piece(() => surf(18, 16, cloth, YL, (x, y, z) => {
      const a = Math.atan2(y, x);
      return Math.abs((a * 8.4) % 3 - 1.5) < 0.3 || Math.abs(z % 6 - 3) < 0.55 ? tones("#7c4e0a #a87412 #dca420 #f6cc48 #ffea8c") : YL;
    }));
  }
  function after(t) {
    const fill = hx("#c4e8ff"), edge = hx("#3a66b0");
    [[[-12, 8, 36], 0], [[8, -14, 40], 20], [[-2, -2, 38], 34]].forEach(([p, off], i) => {
      const k = (t + off) % 48, q = pt(p);
      if (k < 22) bubble(q[0] + Math.round(Math.sin(k * 0.4 + i) * 1.5), q[1] - Math.floor(k * 0.55), k < 4 || k > 18 ? 1 : 2, fill, edge);
    });
    twinkle(t, 10, [12, 10, 16], BU[3]);
    twinkle(t, 30, [-14, 12, 12], BU[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_bucket_blue_iso;
},
function(){
const daily_spray_bottle_iso = (() => {
  // 霧吹きスプレー瓶　12fps・48コマ（アイソメ立体）
  const OX = 44, OY = 69;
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

  const CLEAR = tones("#6ea8cc #96c8e4 #bce2f6 #dcf2fe #ffffff");
  const WAT = tones("#1c6ca8 #2c90cc #48b8ec #84d8fa #c8f2ff");
  const TE = tones("#0c504e #147470 #209c94 #48c4b8 #9ceade");
  const WH = tones("#8e93bb #b9c0de #e0e6f6 #f6f8ff #ffffff");
  const LEAF = { G: hx("#54c864"), L: hx("#b4ee8c"), S: hx("#2f8a48") };
  const BX = 3, BY = -8;
  function still() {
    // 引き金の奥側の肩
    piece(() => lathe(BX, BY, [[6.4, 36.4], [6.4, 42], [5, 42.6]], TE, (x, y) => Math.floor((Math.atan2(y - BY, x - BX) + TAU) / (Math.PI / 9)) % 2 ? TE : tones("#147470 #209c94 #48c4b8 #9ceade #d4fff6")));
    piece(() => rbox(BX, BY + 2.4, 47.4, 5.2, 10.6, 5, 4, 3, TE));
    piece(() => ball(BX, BY - 7.4, 46, 5, 5, 5.4, TE));
    piece(() => rbox(BX, BY + 15, 48, 3.2, 2.8, 3, 1.6, 1, WH));
    piece(() => ball(BX, BY + 18, 48, 1.7, 1.4, 1.7, flat("#ff9a3c")));
    seam([BX + 5.4, BY - 2, 49], [BX + 5.4, BY + 8, 49], TE[4], 3);
  }
  function pull(t) {
    const k = t % 16;
    return 3.6 * Math.max(0, Math.min(1, k / 2, (9 - k) / 4));
  }
  function live(t) {
    const p = pull(t), ph = t / 16 * TAU;
    piece(() => tube([[BX, BY + 9, 43], [BX, BY + 13 - p * 0.7, 39], [BX, BY + 12 - p, 33], [BX, BY + 14 - p, 30]], 1.7, TE));
    const level = (x, y) => 20 + Math.sin(ph + (x - y) * 0.22) * (p > 0.5 ? 1.4 : 0.8);
    piece(() => lathe(BX, BY, [[10.6, 0], [12.4, 2], [12.4, 27], [10.6, 30.4], [6, 34], [5.2, 36.6]], CLEAR, (x, y, z) => {
      const a = Math.atan2(y - BY, x - BX), w = level(x, y);
      if (a > 2.05 && a < 2.3 && z > 5 && z < 28) return z < w ? tones("#48b8ec #84d8fa #b4eaff #dcf6ff #ffffff") : flat("#ffffff");
      if (a > 0.5 && a < 1.75 && z > 6 && z < 21) return z > 19 || z < 8 ? TE : WH;
      if (z < w) return WAT;
      if (z < w + 1.2) return flat("#e4faff");
      return CLEAR;
    }, true));
    // 中の吸い上げ管
    seam([BX + 10, BY + 2, 34], [BX + 12, BY + 5, 6], WAT[4], 14);
    stamp([BX + 5.6, BY + 11.4, 13.5], ["...G...", "..GGG..", ".GGGGG.", "GGGLGGG", "GGLGGGG", ".GGGGG.", "..LLL..", "...S..."], LEAF, 5);
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 24, q = pt([BX - 2 + i * 3.4, BY + 12.6 - i * 2, 3 + k * 0.6]);
      glow(0, () => { mark(q[0], q[1], WAT[4]); });
    }
  }
  function after(t) {
    const k = t % 16;
    if (k >= 2 && k < 14) {
      const a = k - 2, reach = 3 + a * 1.5;
      glow(hx("#62a8dc"), () => {
        const drop = (side, up, d, r) => {
          const q = pt([BX + side * d * 0.5, BY + 19 + d, 48 + up * d * 0.45 - a * a * 0.04]);
          dab(q[0], q[1], r, r > 1.2 ? WHITE : hx("#e4f6ff"));
        };
        if (a < 5) { drop(0, 0, reach * 0.5, a < 2 ? 1.6 : 2.4); drop(0.2, 0.3, reach * 0.8, 1.6); drop(-0.1, -0.2, reach * 0.22, 1.4); }
        const fan = [[0, 0], [-0.8, 0.5], [0.8, -0.5], [0.4, 0.9], [-0.4, -0.9]];
        fan.forEach(([s, u], i) => drop(s, u, reach * (i % 2 ? 1.06 : 0.92), a > 1 && a < 9 ? (i % 2 ? 1.5 : 1) : 0.5));
        if (a > 2) fan.forEach(([s, u], i) => drop(s * 0.6, -u * 0.8, reach * (0.5 + i * 0.05), i % 2 ? 0.5 : 1));
      });
    }
    twinkle(t, 13, [16, -2, 14], CLEAR[2]);
    twinkle(t, 29, [10, -16, 56], TE[3]);
    twinkle(t, 45, [-8, 2, 24], CLEAR[2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return daily_spray_bottle_iso;
}
]);
