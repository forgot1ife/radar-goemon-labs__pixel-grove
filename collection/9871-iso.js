window.pixelBatch("9871-iso",[
function(){
const bg_cyber_city_neon_iso = (() => {
  // ネオンの未来都市　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 54;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }

  // ---- 背景用の箱庭：床ブロックと奥の2枚の壁 ----
  const H = 16, WH = 30, TH = 5;
  function tone(h) {
    const c = rgb(h), D = [34, 16, 60], L = [255, 250, 230];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, 0.55), mix(D, 0.3), mix(D, 0.12), mix(D, 0), mix(L, 0.3)]);
    return RAMPS.length - 1;
  }
  // paint(s, z, sx, sy): s=壁に沿った横位置(0〜64), z=高さ, sx/sy=画面上の画素
  function stage(floor, side, paint, rim) {
    box(-H, H, -H, H, -TH, 0, (x, y, z, nx, ny, nz) => nz > 0.9 ? floor(x, y) : side(x, y, z, ny > 0.9), { e: -1 });
    const wall = (x, y, z, nx, ny, nz) => {
      const left = nx > 0.9 && x < 0.1 - H, right = ny > 0.9 && y < 0.1 - H;
      if ((left || right) && z > -0.01) {
        const m = paint(x - y + 2 * H, z, Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z));
        return m >= 1000 ? m : fix(m, left ? 2 : 3);
      }
      if (z < 0) return side(x, y, z, ny > 0.9);
      return nz > 0.9 ? fix(rim, 4) : rim;
    };
    group(() => {
      box(-H - 2, -H, -H - 2, H, -TH, WH, wall);
      box(-H, H, -H - 2, -H, -TH, WH, wall);
    });
  }
  function band(list, edges, z, sx, sy) {
    let i = 0;
    while (i < edges.length && z + ((sx + sy) & 1) * 0.8 > edges[i]) i++;
    return list[i];
  }

  const sky = ["#a8388e", "#7a2a86", "#561f76", "#3c1864", "#281250", "#1a0c40"].map(tone);
  const farA = tone("#241452"), farB = tone("#321b66"), farPink = tone("#ff6ac8"), farCyan = tone("#5adcf0");
  const rim = ramp("#5a4a96", 0.4), road = ramp("#2a2450", 0.35), walk = ramp("#453a72", 0.35), soil = ramp("#221a42", 0.35);
  const bA = ramp("#46408a", 0.42), bB = ramp("#5a3a80", 0.42), bC = ramp("#34548c", 0.42), dark = ramp("#231c48", 0.3), trim = ramp("#8a7ac4", 0.4);
  const cyan = flat("#3ff4ff"), pink = flat("#ff4fc4"), yellow = flat("#ffe866"), white = flat("#ffffff"), off = flat("#191440");
  const car = ramp("#e8e4f8", 0.36), glass = ramp("#38c8e8", 0.3);
  const STAR = hex("#d8c8ff"), CY = hex("#3ff4ff"), PK = hex("#ff4fc4"), PKD = hex("#a82a92"), CYD = hex("#1c8cb0"), WHT = hex("#ffffff"), RED = hex("#ff4a4a"), RED2 = hex("#7a1c3c");
  const SKYSET = [];
  sky.forEach(m => SKYSET[m] = true);
  const LIT = [cyan, yellow, pink];

  function tower(x0, x1, y0, y1, h, body, seed) {
    box(x0, x1, y0, y1, 0, h, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return Math.min(x - x0, x1 - x, y - y0, y1 - y) < 1.1 ? fix(trim, 3) : fix(body, 2);
      const left = ny > 0.9, u = left ? x - x0 : y - y0, wide = left ? x1 - x0 : y1 - y0;
      if (z > h - 1.4) return fix(trim, left ? 2 : 1);
      if (u > 1 && u < wide - 0.8 && u % 2.8 > 1 && z % 4 > 1.6 && z > 2) {
        const n = noise(Math.floor(u / 2.8) + seed * 7 + (left ? 0 : 31), Math.floor(z / 4));
        if (n < 0.46) return LIT[(seed + Math.floor(z / 4) + (n < 0.14 ? 1 : 0)) % 3];
        return off;
      }
      return fix(body, left ? 2 : 1);
    }, { e: 1.5 });
  }
  function build() {
    stage((x, y) => {
      const street = (x > -5 && x < 5) || (y > -5 && y < 5);
      if (!street) return fix(walk, (Math.floor((x + 40) / 4) + Math.floor((y + 40) / 4)) % 2 ? 2 : 3);
      return fix(road, noise(x, y) < 0.08 ? 4 : 3);
    }, (x, y, z, left) => fix(z > -1.2 ? walk : soil, left ? (z > -1.2 ? 2 : 1) : 1), (s, z, sx, sy) => {
      // 遠景のビル群
      const col = Math.floor(s / 6), hh = 9 + noise(col, 3) * 13;
      if (z < hh && s % 6 > 0.5) {
        if (s % 6 > 2 && s % 6 < 3.2 && Math.floor(z) % 3 === 0 && noise(col, Math.floor(z)) < 0.6) return noise(col, 9) < 0.5 ? farPink : farCyan;
        return col % 2 ? farA : farB;
      }
      return band(sky, [9, 14, 19, 23, 27], z, sx, sy);
    }, rim);
    alive(road);
    tower(-16, -8, -16, -7, 29, bA, 1);
    tower(-6, 3, -16, -9, 21, bC, 2);
    tower(-16, -9, -5, 4, 19, bB, 3);
    tower(6, 13, -16, -10, 13, bB, 4);
    tower(-16, -10, 7, 14, 10, bC, 5);
    // 屋上の段とアンテナ
    box(-14, -10, -14, -9, 29, 32, trim, { e: 1 });
    cyl(-12, -11.5, 32, 36, 0.6, 0.5, trim, { e: 1 });
    box(-4, -1, -14, -11, 21, 23, dark, { e: 1 });
    box(-15, -12, -3, 1, 19, 21, dark, { e: 1 });
    // 街灯
    for (const [x, y] of [[6.5, 6.5], [13.5, -6]]) {
      cyl(x, y, 0, 9, 0.6, 0.6, trim, { e: 1 });
      ell(x, y, 10, 1.6, 1.6, 1.9, x > 10 ? pink : cyan, { e: 1 });
    }
  }
  function dyn(t) {
    // 空飛ぶ車
    const a = t / 48 * Math.PI * 2, x = Math.cos(a) * 9 + 1.5, y = -Math.sin(a) * 9 + 1.5, z = 17 + wave(t, 24) * 1.4;
    group(() => {
      ell(x, y, z, 3.6, 2.8, 1.5, car);
      ell(x - 0.4, y, z + 1.2, 2, 1.8, 1.4, glass, { e: -1 });
    }, 1);
  }
  function fx(t, m, x, y, z) {
    if (z < -0.1) return 0;
    const row = Math.floor((x + y + 40) / 2), drift = Math.floor(wrap(t + row * 7, 48) / 8);
    // 濡れた路面の光の映り込み
    const across = x - y;
    for (const [c, w, col] of [[-13, 3, PKD], [4, 2.6, CYD], [14, 2.4, PKD]]) {
      if (row % 2 === 0 && Math.abs(across - c - (drift % 3) + 1) < w && noise(row, drift + c) < 0.7) return col;
    }
    return 0;
  }
  function neon(cells, on, lit, dim, depth) {
    for (const [x, y] of cells) if (seen(x, y, depth)) put(x, y, on ? lit : dim);
  }
  // 左面(+y)は右下がり、右面(+x)は右上がりに描く
  function face(x, y, z, cols, rows, left) {
    const cells = [], p = scr(x, y, z);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < cols; i++) {
        if (rows[j][i] !== "#") continue;
        cells.push([p[0] + i, p[1] + j + (left ? Math.floor(i / 2) : -Math.floor(i / 2))]);
      }
    }
    return cells;
  }
  function over(t) {
    for (const [x, y, ph] of [[20, 14, 0], [31, 9, 9], [55, 12, 21], [62, 22, 33], [48, 8, 40], [13, 24, 15]]) {
      if (!SKYSET[G.mt[y * S + x]]) continue;
      if (wrap(t + ph, 24) < 5) twinkle(x, y, 1, 0, STAR);
      else put(x, y, STAR);
    }
    const beat = Math.floor(t / 6) % 2 === 0, slow = Math.floor(t / 12) % 2 === 0;
    const pulse = wave(t, 12) > -0.5;
    // 縦長のネオン看板
    const sign = face(-14, 4.8, 17, 6, ["######", "#....#", "#.##.#", "#....#", "#.##.#", "#.#..#", "#....#", "#.##.#", "#..#.#", "#....#", "######"], true);
    for (const [x, y] of sign) { put(x - 1, y, RAMPS[dark][1]); }
    neon(sign, pulse, PK, PKD, 14);
    const board = face(-5, -8.8, 19, 9, ["#########", "#.......#", "#.##.##.#", "#.#..#..#", "#.##.##.#", "#.......#", "#########"], true);
    neon(board, slow, CY, CYD, 8);
    const ring = face(-7.8, -8.6, 24, 7, ["..###..", ".#...#.", "#..#..#", "#.###.#", "#..#..#", ".#...#.", "..###.."], false);
    neon(ring, beat, PK, CY, 8);
    neon(face(13.2, -11, 11, 5, ["#####", ".....", "###.#", ".....", "#.###"], false), !beat, CY, CYD, 14);
    for (let i = 0; i < 9; i++) {
      const p = scr(-9.8, 7.4 + i * 0.8, 10.6);
      put(p[0], p[1], (i + Math.floor(t / 4)) % 3 === 0 ? WHT : CY);
    }
    // アンテナの赤い点滅と車の尾灯
    const tip = scr(-12, -11.5, 37);
    twinkle(tip[0], tip[1], beat ? 1 : 0, 0, beat ? RED : RED2);
    const a = t / 48 * Math.PI * 2;
    for (let k = 1; k <= 6; k++) {
      const b = a - k * 0.16, x = Math.cos(b) * 9 + 1.5, y = -Math.sin(b) * 9 + 1.5, z = 17 + wave(t - k, 24) * 1.4;
      const p = scr(x, y, z);
      if (k > 2 && seen(p[0], p[1], x + y + z + 2)) put(p[0], p[1], k < 5 ? PK : PKD);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_cyber_city_neon_iso;
},
function(){
const bg_cozy_bedroom_iso = (() => {
  // 温かな夜の寝室　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 54;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }

  // ---- 背景用の箱庭：床ブロックと奥の2枚の壁 ----
  const H = 16, WH = 30, TH = 5;
  function tone(h) {
    const c = rgb(h), D = [34, 16, 60], L = [255, 250, 230];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, 0.55), mix(D, 0.3), mix(D, 0.12), mix(D, 0), mix(L, 0.3)]);
    return RAMPS.length - 1;
  }
  // paint(s, z, sx, sy): s=壁に沿った横位置(0〜64), z=高さ, sx/sy=画面上の画素
  function stage(floor, side, paint, rim) {
    box(-H, H, -H, H, -TH, 0, (x, y, z, nx, ny, nz) => nz > 0.9 ? floor(x, y) : side(x, y, z, ny > 0.9), { e: -1 });
    const wall = (x, y, z, nx, ny, nz) => {
      const left = nx > 0.9 && x < 0.1 - H, right = ny > 0.9 && y < 0.1 - H;
      if ((left || right) && z > -0.01) {
        const m = paint(x - y + 2 * H, z, Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z));
        return m >= 1000 ? m : fix(m, left ? 2 : 3);
      }
      if (z < 0) return side(x, y, z, ny > 0.9);
      return nz > 0.9 ? fix(rim, 4) : rim;
    };
    group(() => {
      box(-H - 2, -H, -H - 2, H, -TH, WH, wall);
      box(-H, H, -H - 2, -H, -TH, WH, wall);
    });
  }
  function band(list, edges, z, sx, sy) {
    let i = 0;
    while (i < edges.length && z + ((sx + sy) & 1) * 0.8 > edges[i]) i++;
    return list[i];
  }

  const paper = tone("#8a5478"), stripe = tone("#9c6488"), paperWarm = tone("#c4786c"), stripeWarm = tone("#d28a72"), paperHot = tone("#e8a470");
  const frame = tone("#d8a868"), frameD = tone("#9a6a44"), night = tone("#25306a"), night2 = tone("#344488"), moonT = tone("#ffe48a");
  const sea = tone("#6ab8d8"), hillT = tone("#6aa85a"), wainscot = tone("#6a3e58");
  const rim = ramp("#c89470", 0.36), plank = ramp("#b87c4e", 0.34), plankB = ramp("#a46a44", 0.34), soil = ramp("#5c3444", 0.35);
  const wood = ramp("#9a5c3a", 0.4), sheet = ramp("#f8f2ec", 0.24), quilt = ramp("#3f8ea6", 0.36), quiltL = ramp("#6ab8c4", 0.32), pillow = ramp("#fffaf0", 0.22);
  const rug = ramp("#d8606a", 0.34), rugL = ramp("#f2c49c", 0.28), curtain = ramp("#d05a68", 0.4);
  const catF = ramp("#f0a050", 0.36), catD = ramp("#c06c30", 0.36), brass = ramp("#d8a848", 0.4);
  const shadeT = tones(["#9a5a30", "#d89048", "#ffca6a", "#ffdf8c", "#fff3bc"]), shadeHot = tones(["#b06a34", "#f0a854", "#ffdc80", "#fff0a8", "#fffbe0"]);
  const STAR = hex("#fff4c0"), EDGE = hex("#4a2030"), Z = hex("#eaf0ff"), ZD = hex("#5a4a86"), GOLD = hex("#c88a2c"), GLOW = hex("#fff0a0");
  const LAMP = [-12, 7];

  function build() {
    stage((x, y) => {
      const d = Math.max(Math.abs(x - 5) / 9, Math.abs(y - 6) / 8);
      if (d < 1) return fix(d > 0.76 && d < 0.9 ? rugL : rug, 3);
      const row = Math.floor((x + 40) / 4);
      if ((x + 40) % 4 < 0.6 || wrap(y + row * 7, 13) < 0.7) return fix(plankB, 2);
      return fix(noise(row, Math.floor((y + row * 7) / 13)) < 0.45 ? plankB : plank, 3);
    }, (x, y, z, left) => fix(z > -1.6 ? plank : soil, left ? 2 : 1), (s, z, sx, sy) => {
      // 右の壁：夜空の見える窓
      const u = s - 32;
      if (u > 5 && u < 27 && z > 13 && z < 28) {
        if (u < 7 || u > 25 || z < 15 || z > 26 || Math.abs(u - 16) < 0.9 || Math.abs(z - 20.5) < 0.6) return fix(frame, 3);
        const mx = sx - 59, my = sy - 24;
        if (Math.hypot(mx, my) < 3.4 && Math.hypot(mx + 1.8, my + 1) > 2.9) return fix(moonT, 3);
        return fix(z > 21 ? night : night2, 3);
      }
      if (u > 5 && u < 27 && z > 11.6 && z <= 13) return fix(frameD, 3);
      // 左の壁：海と丘の小さな絵
      if (s > 4 && s < 15 && z > 17 && z < 27) {
        if (s < 5.4 || s > 13.6 || z < 18.4 || z > 25.6) return frame;
        return z < 21 + Math.sin(s * 0.7) ? hillT : sea;
      }
      if (z < 6) return wainscot;
      const lx = sx - 20, ly = sy - 39, d = Math.hypot(lx, ly * 1.1);
      const bar = Math.floor(s / 4) % 2;
      if (d < 8) return bar ? stripeWarm : paperWarm;
      if (d < 11 && (sx + sy) % 2) return bar ? stripeWarm : paperWarm;
      return bar ? stripe : paper;
    }, rim);
    alive(paperWarm, stripeWarm);
    // カーテン
    for (const [x0, x1] of [[-10.6, -7], [11.4, 15]]) {
      box(x0, x1, -16, -14.6, 9, 28, (x, y, z) => fix(curtain, Math.floor(x * 1.1) % 2 ? 2 : 3), { e: 1.2 });
      box(x0 - 0.2, x1 + 0.2, -16, -14.3, 16.5, 18, brass, { e: 1 });
    }
    box(-12, 16, -16, -14.8, 28, 29.4, brass, { e: 1 });
    // ベッド（頭は左奥）
    box(-9, -7, -14, -1, 0, 13, wood, { e: 1.5 });
    rod(1, -14, -1, -8, 13, 1.4, wood, { e: -1 });
    box(-7, 13, -14, -1, 1.5, 5, wood, { e: 1.5 });
    box(13, 14.8, -14, -1, 0, 8, wood, { e: 1.5 });
    box(-7, 13, -13.6, -1.4, 5, 7.6, sheet, { e: 1.5 });
    ell(-4, -7.5, 8.6, 3, 5, 2.2, pillow, { e: 1 });
    box(-0.5, 13.2, -14, -0.6, 5.4, 8.8, (x, y, z, nx, ny, nz) => {
      if (x < 1.4) return fix(sheet, nz > 0.9 ? 4 : 2);
      const check = (Math.floor(x / 3) + Math.floor((nz > 0.9 ? y : z) / 3)) % 2;
      return fix(check ? quiltL : quilt, nz > 0.9 ? 3 : ny > 0.9 ? 2 : 1);
    }, { e: 1.5 });
    // 小さな机とランプ台
    box(-15.5, -8.5, 3.5, 10.5, 0, 8, (x, y, z, nx) => nx > 0.9 && z > 4.6 && z < 5.4 ? fix(wood, 0) : wood, { e: 1.5 });
    box(-16, -8, 3, 11, 8, 9.4, rim, { e: 1 });
    ell(-8.4, 7, 3.4, 0.9, 0.9, 1, brass, { e: 1 });
    cyl(LAMP[0], LAMP[1], 9.4, 10.6, 2.4, 2, brass, { e: 1 });
    cyl(LAMP[0], LAMP[1], 10.6, 15, 0.8, 0.8, brass, { e: 1 });
    // 本
    box(3, 8, 10, 13, 0, 1.4, curtain, { e: 1 });
    rbox([5.6, 11.4, 2.1], [2.2, 1.5, 0.7], 0.35, 0, 0, quiltL, { e: 1 });
  }
  function dyn(t) {
    const hot = wave(t, 24) + wave(t, 8) * 0.35 > 0.2;
    cyl(LAMP[0], LAMP[1], 14, 21, 5, 3.2, (x, y, z, nx, ny, nz) => {
      const m = hot ? shadeHot : shadeT;
      if (nz > 0.9) return Math.hypot(x - LAMP[0], y - LAMP[1]) < 1.9 ? fix(shadeHot, 4) : fix(m, 1);
      if (z < 15 || z > 20) return fix(curtain, 3);
      return fix(m, ny > 0.6 ? 3 : nx > 0.6 ? 2 : 3);
    }, { e: 1 });
    // 掛け布団の上で丸くなって眠る猫
    const b = wave(t, 24) * 0.35;
    group(() => {
      ell(6, -7, 10.6 + b * 0.5, 4, 3.4, 2.5 + b, (x, y, z) => fix(Math.floor((x + z * 0.4) * 0.7) % 2 ? catF : catD, z > 11.6 ? 3 : 2));
      ell(2.8, -5.4, 11.2, 2.4, 2.4, 2.2, catF);
      for (const [dx, dy] of [[-1.6, 0.6], [0.6, -1.6]]) cyl(2.8 + dx, -5.4 + dy, 12.2, 15, 1.1, 0.15, catF, { e: -1 });
      rod(0, 4, 9, -3.8, 9.8, 1, catD, { e: -1 });
    }, 1.5);
  }
  function fx(t, m, x, y, z, level) {
    const d = Math.hypot(x - y + OX - 20, (x + y) / 2 - z + OY - 39);
    if (d < 5.6 + wave(t, 24) * 1.2 && (Math.floor(x * 2 + z) & 1)) return RAMPS[paperHot][level];
    return 0;
  }
  function over(t) {
    // 眠り目
    const p = scr(4.6, -4.4, 11.6);
    for (const [dx, dy] of [[-3, 0], [-2, 1], [0, 1], [1, 2]]) put(p[0] + dx, p[1] + dy, EDGE);
    for (const [x, y, ph] of [[54, 20, 0], [65, 30, 13], [52, 27, 29]]) {
      const k = wrap(t + ph, 48), m = G.mt[y * S + x];
      if (m !== night && m !== night2) continue;
      if (k < 8) twinkle(x, y, k > 1 && k < 6 ? 1 : 0, 0, STAR);
      else put(x, y, STAR);
    }
    for (let i = 0; i < 2; i++) {
      const a = wrap(t + i * 24, 48) / 48;
      if (a > 0.86) continue;
      const x = Math.floor(44 + a * 7 + wave(t, 24, i * 3) * 1.2), y = Math.floor(39 - a * 13);
      const glyph = a < 0.4 ? ["###", ".#.", "###"] : ["####", "..#.", ".#..", "####"];
      glyph.forEach((row, j) => { for (let k = 0; k < row.length; k++) if (row[k] === "#") put(x + k + 1, y + j + 1, ZD); });
      glyph.forEach((row, j) => { for (let k = 0; k < row.length; k++) if (row[k] === "#") put(x + k, y + j, Z); });
    }
    for (let i = 0; i < 3; i++) {
      const a = wrap(t + i * 16, 48) / 48;
      if (a < 0.15 || a > 0.8) continue;
      twinkle([12, 27, 20][i] + wave(t, 24, i) * 1.4, [34, 31, 27][i] - a * 6, a > 0.35 && a < 0.6 ? 1 : 0, GOLD, GLOW);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_cozy_bedroom_iso;
},
function(){
const furn_study_desk_set_iso = (() => {
  // 机と椅子のセット　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 60;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const wood = ramp("#d09a5c", 0.34), woodD = ramp("#b47a44", 0.36), top = ramp("#e4b474", 0.3), line = ramp("#8a5434", 0.36);
  const cushion = ramp("#d8584a", 0.38), paper = ramp("#fdf8ee", 0.2), ink = ramp("#8a90b0", 0.25), cover = ramp("#4a72c0", 0.38);
  const cup = ramp("#48b0a8", 0.38), metal = ramp("#c8c8d4", 0.34), apple = ramp("#e03c3c", 0.4), leaf = ramp("#5aa840", 0.38), green = ramp("#5c9a54", 0.38);
  const yellow = ramp("#ffcc38", 0.36), pink = ramp("#ff7a9c", 0.36), blue = ramp("#4aa0e8", 0.38);
  const GOLD = hex("#c8901c"), SHINE = hex("#ffe680"), EDGE = hex("#3a2030"), PAGE = hex("#fdf8ee"), PAGE2 = hex("#d8d0d8"), INK = hex("#8a90b0");

  // 木目
  function grain(m) {
    return (x, y, z, nx, ny, nz) => {
      let level = shade(nx, ny, nz);
      const v = nz > 0.9 ? y * 1.1 + Math.sin(x * 0.25) * 1.2 : z * 1.2 + Math.sin((x + y) * 0.22);
      const u = nz > 0.9 ? x : x + y;
      if (wrap(v, 4.2) < 0.9 && noise(u / 5, v / 4.2) < 0.55) level--;
      return fix(m, Math.max(1, level));
    };
  }
  function build() {
    // 机
    group(() => { box(-19, 17, -15, 3, 20, 23, grain(top)); }, 1.5);
    for (const [x, y] of [[-17, -13], [-17, 0]]) box(x - 1.3, x + 1.3, y - 1.3, y + 1.3, 0, 20, grain(woodD), { e: 1 });
    box(-16, -15, -13, -12, 12, 20, grain(woodD), { e: -1 });
    box(-16, 4, -14, -13, 13, 19, grain(woodD), { e: 1 });
    // 引き出し棚
    box(4, 15.5, -13.5, 1.5, 1.5, 20, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9 && x > 5 && x < 14.5) {
        if (Math.abs(z - 7.5) < 0.5 || Math.abs(z - 13.5) < 0.5 || z > 18.6 || z < 2.6 || x < 5.8 || x > 13.7) return fix(line, 2);
        return grain(wood)(x, y, z, nx, ny, nz);
      }
      return grain(woodD)(x, y, z, nx, ny, nz);
    }, { e: 1.5 });
    for (const z of [4.8, 10.6, 16.4]) box(8.2, 11.4, 1.5, 2.6, z - 0.6, z + 0.6, metal, { e: 0.6 });
    for (const [x, y] of [[5, -12.5], [14.5, -12.5], [5, 0.5], [14.5, 0.5]]) box(x - 0.9, x + 0.9, y - 0.9, y + 0.9, 0, 1.5, line, { e: 1 });
    // ノート（開いた2ページ）
    box(-11.4, 2.4, -8.4, 1.4, 23, 23.8, cover, { e: 1 });
    const page = (x, y, z, nx, ny, nz) => {
      if (nz < 0.8) return fix(paper, 2);
      if (Math.abs(x + 4.5) < 0.7) return fix(ink, 4);
      if (wrap(y + 7, 2.4) < 0.8 && Math.abs(x + 4.5) > 1.6 && x > -9.8 && x < 0.8) return fix(ink, 3);
      return fix(paper, 3);
    };
    box(-10.8, 1.8, -7.8, 0.8, 23.8, 24.7, page, { e: 1 });
    // ペン立てと文房具
    cyl(11, -9, 23, 29.5, 3, 3.2, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return Math.hypot(x - 11, y + 9) < 2.2 ? fix(line, 1) : fix(cup, 4);
      return fix(Math.abs(z - 25.6) < 0.8 ? paper : cup, shade(nx, ny, nz));
    }, { e: 1 });
    for (const [x, y, h, m, ax, ay] of [[10, -9.6, 38, yellow, 0.14, -0.1], [11.6, -10, 40, blue, -0.05, 0.12], [12, -8, 36, pink, -0.14, 0.18]]) {
      rbox([x + ay * 5, y - ax * 5, h - 5], [0.8, 0.8, 5.4], 0, ax, ay, m, { e: 1 });
      ell(x + ay * 10.6, y - ax * 10.6, h + 0.6, 0.9, 0.9, 1.2, m === yellow ? wood : paper, { e: -1 });
    }
    // りんごと本
    box(6.5, 13.5, -3.5, 1.5, 23, 25, (x, y, z, nx, ny) => ny > 0.9 && z < 24.4 && z > 23.6 ? fix(paper, 3) : green, { e: 1 });
    ell(10, -1, 28, 2.7, 2.7, 2.9, apple, { e: 1 });
    cyl(10, -1, 30.4, 32.2, 0.5, 0.5, line, { e: -1 });
    ell(11.2, -2, 31.8, 1.5, 0.8, 0.6, leaf, { e: -1 });
    // 椅子
    for (const [x, y] of [[-13.6, 7], [-4.4, 7]]) box(x - 1, x + 1, y - 1, y + 1, 0, 11, grain(woodD), { e: 1 });
    for (const [x, y] of [[-13.6, 16], [-4.4, 16]]) box(x - 1, x + 1, y - 1, y + 1, 0, 11, grain(wood), { e: 1 });
    box(-13.4, -4.6, 15.4, 16.4, 4, 5.4, woodD, { e: 1 });
    box(-15, -3, 5.6, 17.4, 11, 13, grain(wood), { e: 1.5 });
    box(-14, -4, 6.6, 15.4, 13, 14.6, speckle(cushion, 1.4, 0.1, 0.1), { e: 1 });
    for (const x of [-13.8, -4.2]) box(x - 1, x + 1, 15.4, 17.4, 13, 29, grain(wood), { e: 1 });
    box(-13, -5, 15.8, 17, 24.5, 28, grain(wood), { e: 1 });
    box(-13, -5, 15.8, 17, 18.5, 20.5, grain(wood), { e: 1 });
  }
  function dyn() {}
  function over(t) {
    // そよ風でめくれるページ
    const lift = (wave(t, 48, -Math.PI / 2) + 1) / 2 * 0.95 + wave(t, 12) * 0.04;
    for (let y = -7.6; y <= 0.6; y += 0.5) {
      for (let r = 0; r <= 6.2; r += 0.45) {
        const curl = lift * (0.25 + 0.75 * r / 6.2) * 1.7;
        const x = -4.5 + Math.cos(curl) * r, z = 25 + Math.sin(curl) * r;
        const p = scr(x, y, z);
        if (!seen(p[0], p[1], x + y + z + 1)) continue;
        const rim = r > 5.6 || y > 0.1;
        put(p[0], p[1], rim ? INK : wrap(y + 7, 2.4) < 0.7 && r > 1.5 && r < 5 ? PAGE2 : PAGE);
      }
    }
    for (const [x, y, at] of [[15, 22, 2], [65, 30, 18], [55, 12, 33]]) {
      const k = wrap(t - at, 48);
      if (k < 12) twinkle(x, y, [0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0][k], GOLD, SHINE);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_study_desk_set_iso;
},
function(){
const furn_sofa_blue_iso = (() => {
  // 青い二人掛けソファ　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 56;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const denim = ramp("#4c7cc0", 0.36), denimD = ramp("#3a64a4", 0.38), denimL = ramp("#6496d4", 0.32), stitch = ramp("#c4dcf4", 0.24);
  const cushion = ramp("#f4f2f8", 0.28), button = ramp("#8eaad8", 0.3), legs = ramp("#9a6438", 0.4);
  const GOLD = hex("#5a86c8"), SHINE = hex("#ffffff");

  // デニムの織り目
  function cloth(m) {
    return (x, y, z, nx, ny, nz) => {
      let level = shade(nx, ny, nz);
      const u = nz > 0.9 ? x + y : ny > 0.9 ? x + z : y + z, v = nz > 0.9 ? x - y : z;
      const n = noise(u * 1.1, v * 1.1);
      level += n < 0.09 ? 1 : n > 0.9 ? -1 : 0;
      return fix(m, Math.max(1, Math.min(4, level)));
    };
  }
  function build() {
    for (const [x, y] of [[-18, -9], [18, -9], [-18, 9.5], [18, 9.5]]) cyl(x, y, 0, 3.6, 1.2, 1.7, legs, { e: 1 });
    // 土台
    box(-17, 17, -10, 10, 3.4, 11, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9 && Math.abs(z - 9) < 0.55 && Math.floor(x + 40) % 3 !== 0) return fix(stitch, 2);
      return cloth(denimD)(x, y, z, nx, ny, nz);
    }, { e: 1.5 });
    // 背もたれ
    group(() => {
      box(-17, 17, -12.5, -6.5, 8, 26, cloth(denim));
      rod(0, -17, 17, -9.5, 26, 3, cloth(denim));
    }, 2);
    // 背クッションと座面
    for (const [a, b] of [[-14.6, -0.35], [0.35, 14.6]]) {
      group(() => {
        box(a, b, -7.5, -4, 14, 26, cloth(denimL));
        rod(0, a, b, -6, 25.4, 2.1, cloth(denimL));
      }, 1);
      group(() => {
        const seat = (x, y, z, nx, ny, nz) => {
          if (ny > 0.5 && nz > 0.3 && Math.floor(x + 40) % 3 !== 0 && y > 9.6) return fix(stitch, 3);
          return cloth(denimL)(x, y, z, nx, ny, nz);
        };
        box(a, b, -6, 9, 11, 15, seat);
        rod(0, a, b, 9, 13, 2, seat);
      }, 1);
    }
    // ひじ掛け
    for (const x of [-17.5, 17.5]) {
      group(() => {
        box(x - 3, x + 3, -12.5, 10, 3.4, 17, (px, py, z, nx, ny, nz) => {
          if (ny > 0.9 && (Math.abs(px - x) > 1.7 && Math.abs(px - x) < 2.6) && z < 16 && Math.floor(z) % 3 !== 0) return fix(stitch, 2);
          return cloth(denim)(px, py, z, nx, ny, nz);
        });
        rod(1, -12.5, 10, x, 17, 3.3, cloth(denim));
      }, 2);
    }
  }
  function dyn(t) {
    // ぽよんと弾む丸クッション
    for (const [x, ph] of [[-7.6, 0], [7.6, 12]]) {
      const a = wrap(t + ph, 24) / 24;
      const hop = a < 0.5 ? Math.sin(a * 2 * Math.PI) * 3.2 : 0;
      const squash = a >= 0.5 && a < 0.82 ? Math.sin((a - 0.5) / 0.32 * Math.PI) : 0;
      const stretch = a < 0.5 ? Math.cos(a * 2 * Math.PI) * Math.cos(a * 2 * Math.PI) * 0.5 : 0;
      const r = 6 + squash * 1 - stretch * 0.5, rz = 5.8 - squash * 1.5 + stretch * 0.9;
      group(() => {
        ell(x, 0.5, 15 + rz + hop, r, r * 0.72, rz, (px, py, z) => {
          const d = Math.hypot(px - x, z - (15 + rz + hop));
          if (py > 0.5 && d < 1.3) return fix(button, 2);
          const n = (px - x) * -0.35 + (py - 0.5) * 0.3 + (z - (15 + rz + hop)) * 0.75;
          return fix(cushion, n > 3 ? 4 : n > 0.4 ? 3 : n > -2.2 ? 2 : 1);
        });
      }, 1);
    }
  }
  function over(t) {
    for (const [x, y, at] of [[12, 30, 4], [69, 27, 22], [40, 10, 36]]) {
      const k = wrap(t - at, 48);
      if (k < 10) twinkle(x, y, [0, 1, 1, 2, 2, 2, 2, 1, 1, 0][k], GOLD, SHINE);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_sofa_blue_iso;
},
function(){
const furn_dining_set_iso = (() => {
  // 小さな食卓セット　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 57;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const wood = ramp("#c4844a", 0.36), woodD = ramp("#a4683a", 0.38), top = ramp("#d89a58", 0.32), ringT = ramp("#b87c44", 0.34);
  const cushion = ramp("#d8584a", 0.38), china = ramp("#f8f4ee", 0.26), blue = ramp("#4a8ad0", 0.38), teal = ramp("#48b0a8", 0.38);
  const stem = ramp("#5aa840", 0.4), pink = ramp("#ff7a9c", 0.34), yellow = ramp("#ffd040", 0.34), tea = ramp("#a85a2c", 0.3);
  const gloss = tones(["#8a5434", "#b47a44", "#d89a58", "#f4c884", "#ffecbc"]);
  const STEAM = hex("#ffffff"), STEAM2 = hex("#b8b0c8"), GOLD = hex("#c8901c"), SHINE = hex("#ffe680");

  function chair(y, dir) {
    // dir=1 なら左手前の椅子（背は+y側）、-1 なら右奥の椅子
    const back = y + dir * 5.2, front = y - dir * 5.2;
    for (const x of [-5, 5]) {
      box(x - 1, x + 1, front - 1, front + 1, 0, 11, woodD, { e: 1 });
      box(x - 1, x + 1, back - 1, back + 1, 0, 30, wood, { e: 1 });
    }
    box(-4, 4, back - 0.6, back + 0.6, 4, 5.6, woodD, { e: 1 });
    box(-6.2, 6.2, y - 6, y + 6, 11, 13, wood, { e: 1.5 });
    box(-5.2, 5.2, y - 5, y + 5, 13, 14.6, speckle(cushion, 1.4, 0.1, 0.1), { e: 1 });
    box(-4, 4, back - 0.6, back + 0.6, 25.5, 29.4, wood, { e: 1 });
    for (const x of [-2, 2]) box(x - 0.8, x + 0.8, back - 0.5, back + 0.5, 13, 25.5, woodD, { e: 1 });
  }
  function build() {
    chair(-18.5, -1);
    cyl(0, 0, 0, 2, 8.4, 7.6, woodD, { e: 1 });
    cyl(0, 0, 2, 5, 3.6, 2.4, wood, { e: 1 });
    cyl(0, 0, 5, 18, 2.4, 2.4, wood, { e: 1 });
    cyl(0, 0, 18, 21, 12.4, 13.4, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return fix(woodD, shade(nx, ny, nz));
      const d = Math.hypot(x, y);
      if (d > 11.8) return fix(top, 4);
      return fix(Math.floor(d / 2.6 + noise(x / 4, y / 4) * 0.6) % 2 ? ringT : top, 3);
    }, { e: 1.5 });
    alive(top, ringT);
    // 花びんと花
    cyl(-1.5, -1.5, 21, 27, 2.2, 1.4, (x, y, z, nx, ny, nz) => fix(Math.abs(z - 23.5) < 0.8 ? china : blue, shade(nx, ny, nz)), { e: 1 });
    // カップと受け皿
    for (const [x, y, m] of [[3.5, 7, teal], [-7.5, -0.5, cushion]]) {
      cyl(x, y, 21, 21.8, 3.3, 3.5, china, { e: 0.6 });
      cyl(x, y, 21.8, 25.4, 2, 2.4, (px, py, z, nx, ny, nz) => {
        if (nz > 0.9) return Math.hypot(px - x, py - y) < 1.6 ? fix(tea, 3) : fix(china, 4);
        return fix(m, shade(nx, ny, nz));
      }, { e: 0.6 });
    }
    // クッキー皿
    cyl(7, -3, 21, 22, 3.8, 4, china, { e: 0.6 });
    for (const [x, y, z] of [[6, -3.6, 22.6], [8.2, -2.2, 22.6], [7, -3, 23.6]]) cyl(x, y, z - 0.6, z + 0.5, 1.6, 1.5, speckle(yellow, 1, 0.1, 0.35), { e: 0.6 });
    chair(18.5, 1);
  }
  function dyn() {}
  // 天板のつやが斜めに流れる
  function fx(t, m, x, y, z, level) {
    if (z < 20.9 || level !== 3) return level === 4 && wrap((x - y) - t * 1.5 + 16, 72) < 6 ? WHITE : 0;
    const q = wrap((x - y) + (x + y) * 0.25 - t * 1.5 + 16, 72);
    if (q < 2.4 || (q > 4 && q < 5.4)) return RAMPS[gloss][4];
    return 0;
  }
  const BLOOM = [".aa.", "abba", "abba", ".aa."];
  function over(t) {
    const pals = [{ a: RAMPS[pink][3], b: RAMPS[yellow][3] }, { a: RAMPS[yellow][3], b: RAMPS[pink][2] }, { a: RAMPS[china][4], b: RAMPS[yellow][2] }];
    const edge = hex("#5a2440");
    [[-3.4, -0.6, 32.4, 0], [0.6, -3.4, 33.4, 1], [-1, -1, 35.6, 2]].forEach(([x, y, z, k]) => {
      const s = Math.round(wave(t, 48, k * 2) * 0.7);
      const base = scr(-1.5, -1.5, 27), tip = scr(x, y, z - 2);
      for (let i = 0; i <= 8; i++) {
        const px = Math.round(base[0] + (tip[0] + s - base[0]) * i / 8), py = Math.round(base[1] + (tip[1] - base[1]) * i / 8);
        put(px, py, RAMPS[stem][2]);
        if (i === 3) put(px + (k % 2 ? 1 : -1), py, RAMPS[stem][3]);
      }
      art(x + s / 2, y - s / 2, z - 2, BLOOM, pals[k], edge, 3);
    });
    for (const [x, y, ph] of [[3.5, 7, 0], [-7.5, -0.5, 12]]) {
      const p = scr(x, y, 27);
      for (let k = 0; k < 9; k++) {
        if (wrap(k - Math.floor(t / 2) + ph, 12) >= 7) continue;
        const sx = p[0] + Math.round(Math.sin(k * 0.65 - t * Math.PI / 12 + ph) * 1.4);
        put(sx, p[1] - k, STEAM);
        if (k < 6) put(sx + 1, p[1] - k, STEAM2);
      }
    }
    for (const [x, y, at] of [[23, 24, 6], [58, 47, 22], [62, 14, 36]]) {
      const k = wrap(t - at, 48);
      if (k < 10) twinkle(x, y, [0, 1, 1, 2, 2, 2, 2, 1, 1, 0][k], GOLD, SHINE);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_dining_set_iso;
},
function(){
const furn_bed_pink_iso = (() => {
  // ピンクのシングルベッド　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 41, OY = 55;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const white = ramp("#f6f2f6", 0.26), whiteD = ramp("#e0d8e6", 0.28), sheet = ramp("#fffaf4", 0.2), pillow = ramp("#fffdf8", 0.2);
  const pink = ramp("#ffa6c4", 0.28), pinkD = ramp("#f484ac", 0.32), pinkL = ramp("#ffd0e0", 0.22), rose = ramp("#e8588c", 0.36);
  const bear = ramp("#c8905c", 0.36), bearL = ramp("#f0d0a4", 0.26), legM = ramp("#c8bcd4", 0.3);
  const EDGE = hex("#5a2844"), HEART = { a: hex("#ff7aa8"), b: hex("#e8447c"), c: hex("#ffd0e0") }, NOSE = hex("#4a2430");
  const HEARTSHAPE = [".aa.aa.", "acaaaab", "aaaaaab", ".aaaab.", "..aab..", "...b..."];

  function build() {
    for (const [x, y] of [[-19, -12], [-19, 12], [17, -12], [17, 12]]) cyl(x, y, 0, 3.4, 1.2, 1.7, legM, { e: 1 });
    // ヘッドボード（丸い上端とハートの抜き飾り）
    const head = (x, y, z, nx, ny, nz) => {
      if (nx > 0.9) {
        const u = y / 3.6, v = (z - 22.5) / 3.6;
        const h = (u * u + v * v - 1) ** 3 - u * u * v * v * v;
        if (h < 0) return fix(pink, 2);
        if (Math.abs(Math.abs(y) - 8.5) < 0.6 && z > 12 && z < 24) return fix(whiteD, 1);
      }
      return fix(white, shade(nx, ny, nz));
    };
    group(() => {
      box(-21, -17.5, -13, 13, 2.5, 22, head);
      ell(-19.2, 0, 21, 1.75, 12.5, 10, head, { cut: [[0, 0, -1, -22]] });
    }, 1.5);
    for (const y of [-13, 13]) ell(-19.2, y, 24, 2, 2, 2.1, white, { e: 1 });
    // 枠とマットレス
    box(-17.5, 16, -12.5, 12.5, 3, 8.4, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9 && Math.abs(z - 5.6) < 0.55 && x < 15) return fix(whiteD, 1);
      return fix(white, shade(nx, ny, nz));
    }, { e: 1.5 });
    box(-17.5, 16, -11.5, 11.5, 8.4, 12.4, sheet, { e: 1 });
    // 枕
    for (const y of [-5.8, 5.8]) {
      ell(-11.8, y, 14.6, 4.8, 5.4, 3.8, (x, py, z, nx, ny, nz) => fix(pillow, nz > 0.75 ? 4 : nz > 0.25 ? 3 : ny > 0.5 ? 2 : 1), { e: 1 });
    }
    // 足元の板
    group(() => {
      box(16, 18.5, -13, 13, 2.5, 15, (x, y, z, nx, ny, nz) => {
        if (nx > 0.9 && Math.abs(y) < 10 && (Math.abs(z - 12) < 0.55 || Math.abs(z - 6) < 0.55)) return fix(whiteD, 1);
        return fix(white, shade(nx, ny, nz));
      });
      rod(1, -13, 13, 17.2, 15, 1.5, white);
    }, 1.5);
    for (const y of [-13, 13]) ell(17.2, y, 17, 1.7, 1.7, 1.8, white, { e: 1 });
    // くまのぬいぐるみ（枕の間で寝ている）
    group(() => {
      ell(-8, 0, 16.4, 3.2, 3.2, 3.4, bear);
      for (const y of [-2.8, 2.8]) ell(-9, y, 19.4, 1.4, 1.4, 1.4, bear);
      ell(-5.4, 0, 15.8, 1.6, 1.7, 1.4, bearL);
    }, 1);
  }
  // 掛け布団の模様（ドット柄と小さなハート）
  function pattern(x, y, z, nx, ny, nz) {
    const level = shade(nx, ny, nz);
    const u = nz > 0.5 ? x : nx > 0.7 ? y : x, v = nz > 0.5 ? y : z;
    const col = Math.floor((u + 40) / 5.6), row = Math.floor((v + 40 + (col % 2) * 2.8) / 5.6);
    const a = (u + 40) - col * 5.6 - 2.8, b = v + 40 + (col % 2) * 2.8 - row * 5.6 - 2.8;
    if (Math.abs(a) + Math.abs(b) < 1.7) return fix(pinkL, Math.max(2, level));
    return fix(pink, Math.max(1, level));
  }
  function dyn(t) {
    const puff = wave(t, 24), puff2 = wave(t, 24, -1.8);
    group(() => {
      box(-4, 15.8, -12.6, 12.6, 7, 12.6, pattern);
      for (const y of [-10.4, 10.4]) rod(0, -4, 15.8, y, 12, 2.4, pattern);
      ell(2.8, 0, 11.8, 8, 11.4, 3.4 + puff * 1.1, pattern, { cut: [[0, 0, -1, -11]] });
      ell(10, -1, 11.8, 5.6, 10.4, 2.9 + puff2 * 1, pattern, { cut: [[0, 0, -1, -11]] });
    }, 2.5);
    // 折り返し
    group(() => {
      box(-6.8, -2.8, -12.8, 12.8, 11.5, 14, fix(pinkD, 2));
      box(-6.8, -2.8, -12.4, 12.4, 14, 14.4, (x, y, z, nx, ny, nz) => fix(x < -5.6 ? rose : pinkL, 3));
      rod(1, -12.8, 12.8, -4.8, 13, 1.7, (x, y, z, nx, ny, nz) => fix(pinkL, Math.max(2, shade(nx, ny, nz))));
    }, 1.2);
  }
  function over(t) {
    // くまの顔
    const p = scr(-5.6, 1.2, 18), q = scr(-3.8, 0, 16.6);
    for (const [dx, dy] of [[-3, 0], [-2, 0], [2, -1], [3, -1]]) put(p[0] + dx, p[1] + dy, NOSE);
    put(q[0], q[1], NOSE); put(q[0] - 1, q[1], NOSE);
    for (let i = 0; i < 3; i++) {
      const a = wrap(t + i * 16, 48) / 48;
      if (a > 0.82) continue;
      const x = 22 + i * 5 + wave(t, 24, i * 2) * 1.6 + a * 5, y = 26 - a * 18 - i;
      const small = a < 0.2 || a > 0.66;
      const rows = small ? ["a.a", "aaa", ".a."] : HEARTSHAPE;
      rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            if ((rows[j + dy] || "")[k + dx] === "." || (rows[j + dy] || "")[k + dx] === undefined) put(x + k + dx, y + j + dy, EDGE);
          }
        }
      });
      rows.forEach((row, j) => { for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(x + k, y + j, HEART[row[k]]); });
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_bed_pink_iso;
},
function(){
const furn_tall_lamp_iso = (() => {
  // 白いスタンドライト　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 67;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const white = ramp("#f4f1f6", 0.3), metal = ramp("#dcd8e4", 0.36), brass = ramp("#e0b050", 0.4);
  const shadeA = tones(["#a8683c", "#dc9c58", "#f4c47c", "#ffdc9c", "#fff0c4"]);
  const shadeB = tones(["#b8743c", "#ecac5c", "#ffd488", "#ffeab0", "#fff8d8"]);
  const shadeC = tones(["#c88440", "#f8bc64", "#ffe298", "#fff4c4", "#fffdee"]);
  const trimR = tones(["#6a3c34", "#a86440", "#cc8c50", "#e4ac68", "#f8cc8c"]);
  const inner = flat("#fff6a8"), innerRim = flat("#ffc850"), under = flat("#ffb83c");
  const GOLD = hex("#d89428"), SHINE = hex("#fff2a0"), GLOW = hex("#ffd868"), GLOW2 = hex("#ffb840");
  const Z0 = 36, Z1 = 54, R0 = 13, R1 = 8.6;

  function build() {
    cyl(0, 0, 0, 1.8, 9.6, 9.4, white, { e: 1 });
    cyl(0, 0, 1.8, 3.4, 7.4, 5.6, white, { e: 1 });
    cyl(0, 0, 3.4, 5.6, 2.4, 1.6, metal, { e: 1 });
    cyl(0, 0, 5.6, Z0 + 2, 1.45, 1.45, (x, y, z, nx, ny, nz) => fix(white, nx > 0.55 ? 1 : ny > 0.9 ? 4 : ny > 0.4 ? 3 : 2), { e: 1 });
    cyl(0, 0, 19, 21, 2.1, 2.1, brass, { e: 1 });
    cyl(0, 0, Z0 - 2, Z0 + 0.4, 2.2, 3.4, brass, { e: 1 });
  }
  function dyn(t) {
    // 灯りの脈打ちに合わせてシェード全体の色味が変わる
    const p = wave(t, 24);
    cyl(0, 0, Z0, Z1, R0, R1, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        const d = Math.hypot(x, y);
        if (d > R1 - 1.1) return fix(trimR, 4);
        return d < 3.4 ? inner : d < 6 ? innerRim : fix(trimR, 2);
      }
      if (z < Z0 + 1.6 || z > Z1 - 1.6) return fix(trimR, ny > 0.6 ? 3 : nx > 0.6 ? 2 : 4);
      const a = Math.atan2(y, x) * 18 / (Math.PI * 2);
      const pleat = a - Math.floor(a) < 0.24 ? -1 : 0;
      const front = (nx + ny) * 0.7071, mid = 1 - Math.abs(z - (Z0 + 7)) / 11;
      const heat = front * 0.75 + mid * 0.5 + p * 0.22 + ((Math.floor(x * 2) + Math.floor(z)) & 1) * 0.04;
      const m = heat > 1.08 ? shadeC : heat > 0.74 ? shadeB : shadeA;
      return fix(m, Math.max(1, (nx > 0.75 ? 2 : 3) + pleat));
    }, { e: 1 });
  }
  function over(t) {
    // 下の開口からこぼれる光
    for (let a = -0.15; a < Math.PI / 2 + 0.2; a += 0.06) {
      const x = Math.cos(a) * (R0 - 0.9), y = Math.sin(a) * (R0 - 0.9), p = scr(x, y, Z0 - 0.9);
      if (seen(p[0], p[1], x + y + Z0)) put(p[0], p[1], RAMPS[under][2]);
    }
    // 引きひも
    const s = Math.round(wave(t, 24, 1) * 1.4);
    const top = scr(4, 8, Z0);
    for (let k = 0; k <= 9; k++) put(top[0] + Math.round(s * k / 9), top[1] + k, k % 2 ? RAMPS[brass][3] : RAMPS[brass][1]);
    twinkle(top[0] + s, top[1] + 11, 1, RAMPS[brass][0], RAMPS[brass][3]);
    // 周りへ広がる光の筋
    const beat = (wave(t, 24) + 1) / 2, cy = scr(0, 0, (Z0 + Z1) / 2)[1] + 1;
    for (const [dx, dy, len] of [[-1, -0.45, 3], [-1, 0.1, 4], [-1, 0.65, 3], [1, -0.45, 3], [1, 0.1, 4], [1, 0.65, 3]]) {
      const r0 = 21 + Math.round(beat * 2), n = Math.max(1, Math.round(len * (0.45 + beat * 0.55)));
      const l = Math.hypot(dx, dy);
      for (let k = 0; k < n; k++) {
        const x = 40 + dx / l * (r0 + k), y = cy + dy / l * (r0 + k);
        put(x, y, k < n - 1 ? GLOW : GLOW2);
      }
    }
    for (const [x, y, at] of [[19, 11, 0], [62, 16, 16], [58, 44, 30], [20, 40, 40]]) {
      const k = wrap(t - at, 48);
      if (k < 12) twinkle(x, y, [0, 1, 1, 2, 2, 3, 2, 2, 1, 1, 0, 0][k], GOLD, SHINE);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_tall_lamp_iso;
},
function(){
const furn_bookshelf_tall_iso = (() => {
  // 背の高い本棚　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 64;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const walnut = ramp("#7a4a34", 0.36), walnutL = ramp("#946044", 0.34), walnutD = ramp("#54302c", 0.34), back = ramp("#43262c", 0.3);
  const gold = ramp("#e8bc58", 0.36), cream = ramp("#f6ecd4", 0.24), brass = ramp("#d4a448", 0.4), pot = ramp("#d0704c", 0.38), leaf = ramp("#5aa848", 0.38);
  const BOOKS = ["#d8453c", "#3f78c8", "#48a058", "#e8a828", "#8a54b0", "#2f9ca0", "#e8708c", "#e8dcc0", "#b0582c", "#34508c"].map(c => ramp(c, 0.36));
  const ocean = ramp("#3a9ae0", 0.34), land = ramp("#6cc050", 0.34);
  const GOLD = hex("#c8901c"), SHINE = hex("#ffe680");
  const W = 16, D = 6.5;
  const FLOORS = [3, 10.4, 17.8, 30, 37.4];
  const GLOBE = [-3.5, 2.6, 24.2];

  function book(x, w, z, h, m, depth, style) {
    box(x, x + w, -D + 2, depth, z, z + h, (px, py, pz, nx, ny, nz) => {
      if (nz > 0.9) return fix(cream, 3);
      if (ny > 0.9) {
        const q = pz - z;
        if (style === 0 && (Math.abs(q - h + 1.4) < 0.55 || Math.abs(q - 1.3) < 0.55)) return fix(gold, 3);
        if (style === 1 && Math.abs(q - h * 0.6) < 1.1) return fix(cream, 2);
        if (style === 2 && q > h - 1.7) return fix(cream, 2);
        return fix(m, px - x < 0.9 ? 3 : 2);
      }
      return fix(m, 1);
    }, { e: 0.4 });
  }
  function shelfBooks(row, x0, x1) {
    const z = FLOORS[row], room = row === 2 ? 10.6 : 5.9;
    let x = x0, i = 0;
    while (x < x1 - 1.4) {
      const n = noise(row * 13 + i, 5), w = Math.min(x1 - x, 1.9 + Math.floor(noise(i, row * 7) * 3) * 0.5);
      const h = Math.min(room, room - 2.4 + noise(row, i * 3 + 1) * 2.4);
      book(x, w, z, h, BOOKS[(row * 3 + i * 7 + Math.floor(n * 3)) % BOOKS.length], 6 - noise(i, row) * 0.9, Math.floor(noise(i * 5, row * 5) * 3));
      x += w + 0.15;
      i++;
    }
  }
  function build() {
    box(-W + 1.5, W - 1.5, -D, -D + 1.6, 2, 44, (x) => fix(back, Math.floor(x / 2.6 + 20) % 2 ? 2 : 3), { e: -1 });
    for (const s of [-1, 1]) {
      box(s < 0 ? -W : W - 2, s < 0 ? -W + 2 : W, -D, D, 0, 44, (x, y, z, nx, ny, nz) => {
        if (nx > 0.9 && y > -D + 2 && y < D - 2 && z > 5 && z < 41) return fix(walnut, y < -D + 3 || z > 40 ? 0 : 1);
        return fix(ny > 0.9 ? walnutL : walnut, ny > 0.9 ? (x * s > W - 1 ? 2 : 3) : shade(nx, ny, nz));
      }, { e: 1 });
    }
    box(-W + 2, W - 2, -D, D - 0.3, 0, 3, (x, y, z, nx, ny) => ny > 0.9 && Math.abs(z - 1.5) < 0.5 && Math.abs(x) < W - 4 ? fix(walnutD, 2) : walnutL, { e: 1 });
    for (const z of [9.1, 16.5, 28.7, 36.1]) box(-W + 2, W - 2, -D, D - 0.3, z, z + 1.3, walnutL, { e: 1 });
    box(-W - 0.5, W + 0.5, -D - 0.3, D + 0.2, 44, 45.4, walnutD, { e: 1 });
    box(-W - 1.1, W + 1.1, -D - 0.6, D + 0.6, 45.4, 47, walnutL, { e: 1 });
    // 本（段ごとに並べ方を変える）
    shelfBooks(0, -13.8, 4.4);
    for (let k = 0; k < 3; k++) box(5.6, 13.4, -D + 2, 3.6 - k * 0.5, 3 + k * 1.8, 4.6 + k * 1.8, (x, y, z, nx) => nx > 0.9 ? fix(cream, 2) : fix(BOOKS[(k * 3 + 1) % 10], z % 1.8 < 0.9 ? 2 : 3), { e: 0.4 });
    shelfBooks(1, -13.8, 7.6);
    rbox([10.4, 0.8, 13.6], [0.9, 3.2, 3.5], 0, 0, -0.34, BOOKS[3], { e: 0.6 });
    shelfBooks(2, -13.8, -9.8);
    shelfBooks(2, 3.2, 13.8);
    shelfBooks(3, -7.8, 13.8);
    cyl(-11, 1, 30, 32.2, 1.6, 2.1, pot, { e: 0.8 });
    for (const [dx, dy, dz, r] of [[0, 0, 34, 2], [-1.4, 1, 33.2, 1.5], [1.4, -0.6, 33.4, 1.5], [0.4, 1.4, 32.6, 1.3]]) ell(-11 + dx, 1 + dy, dz, r, r, r, speckle(leaf, 1, 0.25, 0.2), { e: 0.6 });
    shelfBooks(4, -13.8, 13.8);
    // 地球儀の台
    cyl(GLOBE[0], GLOBE[1], 17.8, 19, 3, 2.4, brass, { e: 0.6 });
    cyl(GLOBE[0], GLOBE[1], 19, 20.2, 0.8, 0.8, brass, { e: 0.6 });
  }
  function dyn(t) {
    const [cx, cy, cz] = GLOBE, turn = t / 48 * Math.PI * 2;
    ell(cx, cy, cz, 4, 4, 4.8, (x, y, z, nx, ny, nz) => {
      const lon = wrap(Math.atan2(y - cy, x - cx) + turn, Math.PI * 2) / (Math.PI * 2);
      const col = Math.floor(lon * 10), row = Math.floor((z - cz + 4.8) / 2.4);
      const isLand = noise(col * 3 + 2, row * 5 + 1) < 0.46;
      const l = -0.4 * nx + 0.3 * ny + 0.75 * nz;
      return fix(isLand ? land : ocean, l > 0.72 ? 4 : l > 0.3 ? 3 : l > -0.15 ? 2 : 1);
    }, { e: 0.6 });
  }
  function over(t) {
    // 地球儀をまわる金の輪と光
    const [cx, cy, cz] = GLOBE;
    for (let a = -1.3; a <= 1.35; a += 0.12) {
      const x = cx - Math.cos(a) * 3.7, y = cy + Math.cos(a) * 3.7, z = cz + Math.sin(a) * 6;
      const p = scr(x, y, z);
      if (seen(p[0], p[1], x + y + z + 3)) put(p[0], p[1], RAMPS[brass][3]);
    }
    const g = scr(cx - 1, cy + 1, cz + 3.4);
    const k = wrap(t, 24);
    if (k < 10) twinkle(g[0], g[1], [0, 1, 1, 2, 2, 2, 2, 1, 1, 0][k], 0, WHITE);
    for (const [x, y, at] of [[11, 17, 6], [68, 32, 20], [13, 55, 34]]) {
      const j = wrap(t - at, 48);
      if (j < 10) twinkle(x, y, [0, 1, 1, 2, 2, 2, 2, 1, 1, 0][j], GOLD, SHINE);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_bookshelf_tall_iso;
},
function(){
const furn_drawer_white_iso = (() => {
  // 白い整理タンス　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 63;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const white = ramp("#f8f5fa", 0.24), whiteD = ramp("#e6e0ec", 0.26), line = ramp("#a89cbc", 0.3);
  const knob = ramp("#c88a4c", 0.4), wood = ramp("#b8804a", 0.38), pot = ramp("#d8744c", 0.38), leaf = ramp("#58ac4c", 0.38);
  const GOLD = hex("#c8901c"), SHINE = hex("#ffe680");
  const SKYC = hex("#9adcff"), SKYC2 = hex("#c8eeff"), SUN = hex("#ffe058"), HILL = hex("#6cc050"), HILL2 = hex("#48984a"), MAT = hex("#fffaf0"), GLINT = hex("#ffffff"), GLINT2 = hex("#e4f8ff");

  function build() {
    for (const [x, y] of [[-14, -6], [14, -6], [-14, 6], [14, 6]]) cyl(x, y, 0, 4, 1.1, 1.8, knob, { e: 1 });
    // 本体と引き出し4段
    box(-16, 16, -8, 8, 4, 34, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9) {
        const q = wrap(z - 5, 7);
        if (Math.abs(x) > 14.4 || z > 32.9) return fix(white, 3);
        if (q < 0.95 || Math.abs(x) > 13.4) return fix(line, 2);
        if (q > 5.4) return fix(white, 4);
        return fix(white, 3);
      }
      if (nx > 0.9) {
        if (Math.abs(y) < 5.6 && z > 7 && z < 31) return fix(whiteD, Math.abs(y) > 4.6 || z > 30 ? 0 : 1);
        return fix(whiteD, 2);
      }
      return fix(white, shade(nx, ny, nz));
    }, { e: 1.5 });
    box(-16.5, 16.5, -8.5, 8.8, 3, 5, white, { e: 1 });
    box(-17.4, 17.4, -9.4, 9.6, 34, 37, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return fix(white, 4);
      return fix(ny > 0.9 ? white : whiteD, ny > 0.9 ? 3 : 2);
    }, { e: 1.5 });
    // 丸い木の取っ手
    for (let row = 0; row < 4; row++) {
      for (const x of [-7, 7]) ell(x, 8.9, 8.4 + row * 7, 1.9, 1.5, 2, knob, { e: 0.6 });
    }
    // 植木鉢
    cyl(8.5, -1.5, 37, 42, 2.8, 3.6, pot, { e: 1 });
    cyl(8.5, -1.5, 42, 43.4, 4, 4, pot, { e: 1 });
    for (const [dx, dy, dz, r] of [[0, 0, 47.5, 3], [-2.4, 1.4, 45.4, 2.2], [2.4, -1, 45.8, 2.3], [0.8, 2.4, 44.6, 1.9], [-1, -1.4, 49.5, 1.8]]) {
      ell(8.5 + dx, -1.5 + dy, dz, r, r, r, speckle(leaf, 1.1, 0.22, 0.2), { e: 0.7 });
    }
    // 写真立ての支え
    rbox([-6.5, -3.4, 41], [0.8, 0.6, 4.4], 0, 0.36, 0, wood, { e: 1 });
    box(-14.6, -0.4, -2.2, 0, 37, 50.4, (x, y, z, nx, ny, nz) => ny > 0.9 && x > -13 && x < -2 && z > 38.6 && z < 48.8 ? fix(white, 3) : fix(wood, shade(nx, ny, nz)), { e: 1 });
  }
  function dyn() {}
  function over(t) {
    // 写真（左面の傾きに沿って1列ずつ描く）とガラスの反射
    const origin = scr(-12.4, 0, 47.8), sweep = wrap(t * 1.2, 57.6) - 12;
    for (let i = 0; i < 10; i++) {
      const px = origin[0] + i, top = origin[1] + Math.floor((i + 1) / 2);
      for (let j = 0; j < 9; j++) {
        let c = j < 3 ? SKYC : SKYC2;
        if (Math.hypot(i - 2.5, j - 2) < 1.6) c = SUN;
        if (j > 6 - Math.max(0, 2.6 - Math.abs(i - 6) * 0.7)) c = HILL;
        if (j > 7 - Math.max(0, 2.2 - Math.abs(i - 1) * 0.6)) c = HILL2;
        if (i === 0 || i === 9 || j === 0 || j === 8) c = MAT;
        const q = i + j - sweep;
        if (q > 0 && q < 2) c = GLINT;
        else if (q > 3 && q < 4.2) c = GLINT2;
        put(px, top + j, c);
      }
    }
    if (sweep > 8 && sweep < 22) twinkle(origin[0] + 10, origin[1] + 3, sweep > 12 && sweep < 18 ? 2 : 1, 0, GLINT);
    for (const [x, y, at] of [[14, 35, 20], [66, 44, 32], [56, 12, 42]]) {
      const k = wrap(t - at, 48);
      if (k < 10) twinkle(x, y, [0, 1, 1, 2, 2, 2, 2, 1, 1, 0][k], GOLD, SHINE);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_drawer_white_iso;
},
function(){
const furn_carpet_green_iso = (() => {
  // 緑の四角ラグ　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 42;
  // 投影: sx = OX + (x - y), sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面を塗り分ける。
  const S = 80, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  const K = hex("#251728"), WHITE = hex("#fffef6");
  const RAMPS = [null];
  // 5段階: 0=線, 1=右面, 2=左面, 3=上面, 4=ハイライト
  function ramp(base, dk = 0.34) {
    const c = rgb(base), D = [46, 18, 64], L = [255, 247, 220];
    const mix = (t, k) => pack(c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k);
    RAMPS.push([mix(D, Math.min(0.86, dk + 0.3)), mix(D, dk), mix(D, 0), mix(L, 0.2), mix(L, 0.5)]);
    return RAMPS.length - 1;
  }
  function tones(list) { RAMPS.push(list.map(hex)); return RAMPS.length - 1; }
  function flat(h) { return tones([h, h, h, h, h]); }
  function fix(m, level) { return m + 1000 * (level + 1); }

  function buffers() {
    return {
      dep: new Float32Array(AREA), mt: new Uint16Array(AREA), lv: new Uint8Array(AREA), fc: new Uint8Array(AREA),
      id: new Uint16Array(AREA), X: new Float32Array(AREA), Y: new Float32Array(AREA), Z: new Float32Array(AREA)
    };
  }
  const base = buffers(), G = buffers();
  const edgeGap = new Float32Array(2048);
  let list = [], nextId = 0, groupId = 0, baseIds = 0;

  // ---- 立体の登録 ----
  function add(hit, box, mat, opt) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const id = groupId || ++nextId;
    if (!groupId) edgeGap[id] = opt && opt.e !== undefined ? opt.e : 3.5;
    list.push({
      hit, mat, id, cut: opt && opt.cut,
      bx0: Math.max(1, Math.floor(OX + x0 - y1) - 1), bx1: Math.min(S - 2, Math.ceil(OX + x1 - y0) + 1),
      by0: Math.max(1, Math.floor(OY + (x0 + y0) / 2 - z1) - 1), by1: Math.min(S - 2, Math.ceil(OY + (x1 + y1) / 2 - z0) + 1)
    });
  }
  function group(fn, e = 3.5) {
    const prev = groupId;
    if (!prev) { groupId = ++nextId; edgeGap[groupId] = e; }
    fn();
    groupId = prev;
  }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function convex(planes, x0, y0) {
    let lo = -1e9, hi = 1e9, at = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; at = p; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!at) return false;
    const l = Math.hypot(at[0], at[1], at[2]);
    hs = hi; hnx = at[0] / l; hny = at[1] / l; hnz = at[2] / l;
    return true;
  }
  function poly3(planes, box, mat, opt) { add((x0, y0) => convex(planes, x0, y0), box, mat, opt); }
  function box(x0, x1, y0, y1, z0, z1, mat, opt) {
    poly3([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, x1, y0, y1, z0, z1], mat, opt);
  }
  // 回転した直方体。az=水平回転、tx=x軸まわり、ty=y軸まわりの傾き
  function rbox(c, h, az, tx, ty, mat, opt) {
    const ca = Math.cos(az), sa = Math.sin(az), cb = Math.cos(tx), sb = Math.sin(tx), cc = Math.cos(ty), sc = Math.sin(ty);
    const turn = v => {
      const a = [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
      const b = [a[0] * cc + a[2] * sc, a[1], -a[0] * sc + a[2] * cc];
      return [b[0] * ca - b[1] * sa, b[0] * sa + b[1] * ca, b[2]];
    };
    const axes = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])], planes = [], ext = [0, 0, 0];
    axes.forEach((n, i) => {
      const m = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      planes.push([n[0], n[1], n[2], m + h[i]], [-n[0], -n[1], -n[2], h[i] - m]);
      for (let k = 0; k < 3; k++) ext[k] += Math.abs(n[k]) * h[i];
    });
    poly3(planes, [c[0] - ext[0], c[0] + ext[0], c[1] - ext[1], c[1] + ext[1], c[2] - ext[2], c[2] + ext[2]], mat, opt);
  }
  function clipped(planes, lo, x0, y0) {
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * x0 - p[1] * y0;
      if (den > 1e-9) {
        const v = num / den;
        if (v < hs) { hs = v; const l = Math.hypot(p[0], p[1], p[2]); hnx = p[0] / l; hny = p[1] / l; hnz = p[2] / l; }
      } else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
    }
    return hs >= lo;
  }
  // 垂直な円柱・円すい台（r0=下の半径, r1=上の半径）
  function cyl(cx, cy, z0, z1, r0, r1, mat, opt) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, r = Math.max(r0, r1), cut = opt && opt.cut;
    add((x0, y0) => {
      const ox = x0 - cx, oy = y0 - cy, A = 2 - k * k, B = ox + oy - k * w, C = ox * ox + oy * oy - w * w, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sa = (-B - q) / A, sb = (-B + q) / A, lo = Math.max(sa, z0);
      if (sb > z1) { hs = z1; hnx = 0; hny = 0; hnz = 1; }
      else {
        hs = sb;
        const x = ox + hs, y = oy + hs, rr = w + k * hs, l = Math.hypot(x, y, k * rr) || 1;
        hnx = x / l; hny = y / l; hnz = -k * rr / l;
      }
      if (hs < lo) return false;
      return cut ? clipped(cut, lo, x0, y0) : true;
    }, [cx - r, cx + r, cy - r, cy + r, z0, z1], mat, opt);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, opt) {
    const cut = opt && opt.cut;
    add((x0, y0) => {
      const x = (x0 - cx) / rx, y = (y0 - cy) / ry, z = -cz / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const q = Math.sqrt(D);
      hs = (-B + q) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return cut ? clipped(cut, (-B - q) / A, x0, y0) : true;
    }, [cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz], mat, opt);
  }
  // 横倒しの円柱。axis 0 = x方向, 1 = y方向。c はもう一方の水平座標
  function rod(axis, a0, a1, c, cz, r, mat, opt) {
    add((x0, y0) => {
      const along = axis ? y0 : x0, side = (axis ? x0 : y0) - c, B = side - cz, C = side * side + cz * cz - r * r, D = B * B - 2 * C;
      if (D < 0) return false;
      const q = Math.sqrt(D), sb = (-B + q) / 2, lo = Math.max((-B - q) / 2, a0 - along), end = a1 - along;
      if (sb > end) { hs = end; hnx = axis ? 0 : 1; hny = axis ? 1 : 0; hnz = 0; }
      else {
        hs = sb;
        const a = (side + hs) / r, b = (hs - cz) / r;
        hnx = axis ? a : 0; hny = axis ? 0 : a; hnz = b;
      }
      return hs >= lo;
    }, axis ? [c - r, c + r, a0, a1, cz - r, cz + r] : [a0, a1, c - r, c + r, cz - r, cz + r], mat, opt);
  }

  function shade(nx, ny, nz) {
    const l = -0.22 * nx + 0.46 * ny + 0.86 * nz;
    return l > 0.93 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0;
  }
  function render(T) {
    for (const p of list) {
      for (let py = p.by0; py <= p.by1; py++) {
        for (let px = p.bx0; px <= p.bx1; px++) {
          const u = px + 0.5 - OX, v = py + 0.5 - OY, x0 = v + u / 2, y0 = v - u / 2;
          if (!p.hit(x0, y0)) continue;
          const i = py * S + px, d = 3 * hs + 2 * v;
          if (T.mt[i] && d <= T.dep[i]) continue;
          const x = x0 + hs, y = y0 + hs;
          let m = p.mat;
          if (typeof m === "function") m = m(x, y, hs, hnx, hny, hnz);
          if (!m) continue;
          let level;
          if (m >= 1000) { level = Math.floor(m / 1000) - 1; m %= 1000; }
          else level = shade(hnx, hny, hnz);
          T.dep[i] = d; T.mt[i] = m; T.lv[i] = level; T.id[i] = p.id;
          T.fc[i] = hnz > 0.9 ? 1 : hny > 0.9 ? 2 : hnx > 0.9 ? 3 : 0;
          T.X[i] = x; T.Y[i] = y; T.Z[i] = hs;
        }
      }
    }
  }
  const NEAR = [-1, 1, -S, S];
  function compose(t) {
    out.fill(0);
    for (let i = S; i < AREA - S; i++) {
      const m = G.mt[i];
      if (!m) continue;
      let level = G.lv[i];
      // 上面の手前の角に明るい稜線を入れる
      if (G.fc[i] === 1 && G.id[i + S] === G.id[i] && G.fc[i + S] > 1 && level < 4) level++;
      let c = RAMPS[m][level];
      if (LIVE[m]) c = fx(t, m, G.X[i], G.Y[i], G.Z[i], level, i) || c;
      for (let k = 0; k < 4; k++) {
        const j = i + NEAR[k];
        if (G.mt[j] && G.id[j] !== G.id[i] && G.dep[j] > G.dep[i] + edgeGap[G.id[j]] && edgeGap[G.id[j]] >= 0) { c = RAMPS[m][0]; break; }
      }
      out[i] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (G.mt[i]) continue;
        if ((x > 0 && G.mt[i - 1]) || (x < S - 1 && G.mt[i + 1]) || (y > 0 && G.mt[i - S]) || (y < S - 1 && G.mt[i + S])) out[i] = K;
      }
    }
  }

  // ---- 手描きの小物・光の粒（奥行き判定つき） ----
  function put(px, py, c) {
    px = Math.floor(px); py = Math.floor(py);
    if (px >= 1 && py >= 1 && px < S - 1 && py < S - 1) out[py * S + px] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  function seen(px, py, d) {
    if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) return false;
    const i = py * S + px;
    return !G.mt[i] || G.dep[i] <= d;
  }
  // rows の下端中央を3D座標に合わせて置く
  function art(x, y, z, rows, pal, edge, tol = 2) {
    const [sx, sy] = scr(x, y, z), w = rows[0].length, h = rows.length, d = x + y + z + tol;
    const cells = [];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch !== ".") cells.push([sx - (w >> 1) + i, sy - h + 1 + j, pal[ch]]);
      }
    }
    if (edge) {
      for (const [a, b] of cells) {
        for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (seen(p, q, d)) put(p, q, edge);
      }
    }
    for (const [a, b, c] of cells) if (seen(a, b, d)) put(a, b, c);
  }
  function twinkle(px, py, r, edge, c = WHITE) {
    px = Math.floor(px); py = Math.floor(py);
    const pts = [[px, py]];
    for (let k = 1; k <= r; k++) pts.push([px - k, py], [px + k, py], [px, py - k], [px, py + k]);
    if (edge) for (const [a, b] of pts) for (const [p, q] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) put(p, q, edge);
    for (const [a, b] of pts) put(a, b, c);
  }
  function noise(a, b) {
    let n = (Math.imul(Math.floor(a) + 97, 374761393) + Math.imul(Math.floor(b) + 53, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  // 面の明暗に細かな粒を混ぜる（葉・土・布などの質感）
  function speckle(r, cell = 1.6, up = 0.18, down = 0.18) {
    return (x, y, z, nx, ny, nz) => {
      const n = noise(x / cell + Math.floor(z / cell) * 17, y / cell - Math.floor(z / cell) * 11);
      return fix(r, Math.max(0, Math.min(4, shade(nx, ny, nz) + (n < up ? 1 : n > 1 - down ? -1 : 0))));
    };
  }
  const LIVE = [];
  function alive(...mats) { for (const m of mats) LIVE[m] = true; }


  const G1 = ramp("#5cba3a", 0.24), G2 = ramp("#68c43e", 0.22), G3 = ramp("#52ae36", 0.24), EDGEG = ramp("#2f8a3a", 0.3), INNER = ramp("#c4ec5c", 0.22), under = ramp("#2c6434", 0.3);
  const LIT = tones(["#3f8a34", "#6cc03c", "#9ce048", "#ccf46c", "#f2ffb0"]);
  const GOLD = hex("#4a9a34"), SHINE = hex("#f4ffb8"), TIP = hex("#e4ff8c"), TIP2 = hex("#a4e458");
  const H = 16.5;

  function build() {
    box(-H, H, -H, H, 0, 2.4, under, { e: -1 });
    const N2 = 17, step = H * 2 / N2;
    for (let i = 0; i < N2; i++) {
      for (let j = 0; j < N2; j++) {
        const ring = Math.min(i, j, N2 - 1 - i, N2 - 1 - j), n = noise(i * 3, j * 5);
        const m = ring < 2 ? EDGEG : ring === 3 ? INNER : n < 0.16 ? G3 : n < 0.8 ? G1 : G2;
        const edge = ring === 0, jx = edge ? (noise(i, j + 40) - 0.5) * 1.6 : 0, jy = edge ? (noise(i + 40, j) - 0.5) * 1.6 : 0;
        const x = -H + i * step + jx, y = -H + j * step + jy;
        const h = 4 + noise(i * 7 + 1, j * 11 + 3) * 1.1;
        box(x, x + step, y, y + step, 1.4, h, (px, py, z, nx, ny, nz) => {
          if (nz > 0.9) {
            const k = noise(px * 1.7, py * 1.7);
            return fix(m, k < 0.09 ? 4 : k > 0.91 ? 2 : 3);
          }
          return fix(m, z > h - 0.8 ? 3 : ny > 0.9 ? 2 : 1);
        }, { e: edge ? 1.6 : -1 });
      }
    }
    alive(G1, G2, G3, EDGEG, INNER);
  }
  function dyn() {}
  // 毛足を渡る光の波
  function fx(t, m, x, y, z, level) {
    const q = wrap(x + y * 0.55 + Math.sin((x - y) * 0.22) * 2.4 - t * 1.25 + 30, 60);
    if (q < 5) return RAMPS[LIT][Math.min(4, level)];
    if (q < 9 || (q > 58 && (Math.floor(x) + Math.floor(y)) & 1)) return RAMPS[m][Math.min(4, level + 1)];
    return 0;
  }
  function over(t) {
    // そよぐ毛先
    for (let i = 0; i < 70; i++) {
      const x = noise(i, 17) * 30 - 15, y = noise(i, 29) * 30 - 15, z = 5.2;
      const s = Math.round(wave(t, 24, (x + y) * 0.22) * 1);
      const p = scr(x, y, z);
      if (!seen(p[0], p[1], x + y + z + 2)) continue;
      put(p[0], p[1], TIP2);
      put(p[0] + s, p[1] - 1, i % 3 ? TIP2 : TIP);
    }
    for (const [x, y, at] of [[22, 26, 0], [55, 36, 13], [40, 51, 25], [49, 22, 37]]) {
      const k = wrap(t - at, 48);
      if (k < 10) twinkle(x, y, [0, 1, 1, 2, 2, 2, 2, 1, 1, 0][k], GOLD, SHINE);
    }
  }

  let ready = false;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!ready) {
      list = []; nextId = 0;
      build();
      render(base);
      baseIds = nextId;
      ready = true;
    }
    for (const k in base) G[k].set(base[k]);
    list = []; nextId = baseIds;
    dyn(t);
    render(G);
    compose(t);
    over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_carpet_green_iso;
}
]);
