window.pixelBatch("9861-iso",[
function(){
const terr_stone_ruins_iso = (() => {
  // 古代の石柱遺跡　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 51;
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


  const stone = ramp("#d8d4cc"), slab = ramp("#9d98a8"), seam = ramp("#6d6782"), grass = ramp("#6aa83c"), grass2 = ramp("#8cc646");
  const dirt = ramp("#8a5a3c"), pebble = ramp("#b39a7e"), moss = ramp("#5f9a38"), vine = tones(["#16301c", "#24552a", "#367a30", "#54a038", "#86c648"]);
  const GOLD = hex("#c98f1e"), GLOW = hex("#ffe680");
  const LEAF = { a: hex("#d4f276"), b: hex("#8ccc48"), c: hex("#4f9a38"), d: hex("#2c682c") };
  const EDGE = hex("#17321c");
  const H = 17;

  function column(cx, cy, top, cuts) {
    box(cx - 5.2, cx + 5.2, cy - 5.2, cy + 5.2, 0, 2.6, speckle(stone, 1.7, 0.08, 0.16));
    cyl(cx, cy, 2.6, 4.8, 4.9, 4.5, stone, { e: 1.2 });
    const shaft = (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 || z > top - 0.6 + cuts[0] * (x - cx) + cuts[1] * (y - cy)) return fix(noise(x * 1.3, y * 1.3) < 0.4 ? slab : stone, 3);
      let level = shade(nx, ny, nz);
      const a = Math.atan2(y - cy, x - cx) * 14 / (Math.PI * 2);
      if (a - Math.floor(a) < 0.34) level -= 1;
      if (Math.abs(z - 14) < 0.55 || Math.abs(z - 24) < 0.55) return fix(slab, 1);
      if (noise(x / 1.4 + Math.floor(z / 1.4) * 5, y / 1.4) < 0.05 && z < 12) return fix(moss, level);
      return fix(stone, Math.max(1, level));
    };
    const plane = [-cuts[0], -cuts[1], 1, top - cuts[0] * cx - cuts[1] * cy];
    const plane2 = [cuts[1] * 1.3, -cuts[0] * 0.6, 1, top + 3.4 + cuts[1] * 1.3 * cx - cuts[0] * 0.6 * cy];
    cyl(cx, cy, 4.8, top + 8, 3.9, 3.6, shaft, { cut: [plane, plane2], e: 1.2 });
  }

  function build() {
    const floor = (x, y) => {
      const a = (x + H + (Math.floor((y + H) / 7) % 2) * 3.5) / 8.5, b = (y + H) / 7;
      const edge = Math.max(Math.abs(x), Math.abs(y)) + noise(x / 2, y / 2) * 4;
      if (edge > H - 1.2) return fix(noise(x, y) < 0.3 ? grass2 : grass, noise(y, x) < 0.25 ? 2 : 3);
      if (a - Math.floor(a) < 0.13 || b - Math.floor(b) < 0.15) return fix(seam, 2);
      if (noise(Math.floor(x / 2.4) + 9, Math.floor(y / 2.4)) < 0.17) return fix(moss, noise(x, y) < 0.4 ? 4 : 3);
      const pale = noise(Math.floor(a), Math.floor(b));
      return fix(slab, pale < 0.3 ? 2 : noise(x * 1.7, y * 1.7) < 0.08 ? 4 : 3);
    };
    box(-H, H, -H, H, -7, 0, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return floor(x, y);
      const u = ny > 0.9 ? x : y;
      if (z > -1.8 - noise(u / 1.6, 3) * 1.8) return grass;
      if (noise(u / 2.6, z / 2) < 0.14) return pebble;
      return speckle(dirt, 1.6, 0.12, 0.18)(x, y, z, nx, ny, nz);
    }, { e: -1 });
    column(-9.5, 4, 31, [0.75, -0.35]);
    column(5, -9.5, 20, [-0.45, 0.65]);
    // 倒れた柱の胴と柱頭
    rod(0, 2, 11, 10.5, 2.4, 2.5, (x, y, z, nx, ny, nz) => {
      if (nx > 0.9) { const r = Math.hypot(y - 10.5, z - 2.4); return fix(r < 1.2 ? slab : stone, r > 1.7 ? 2 : 3); }
      const a = Math.atan2(z - 2.4, y - 10.5) * 12 / (Math.PI * 2);
      let level = shade(nx, ny, nz);
      if (a - Math.floor(a) < 0.34) level--;
      return fix(noise(x / 2, z / 2) < 0.14 && nz > 0.3 ? moss : stone, Math.max(1, level));
    }, { e: 1.5 });
    rbox([12, 1, 1.7], [2.6, 2.6, 1.6], 0.6, 0.12, -0.2, speckle(stone, 1.6, 0.1, 0.16), { e: 1.5 });
    rbox([12.5, -3, 1.1], [1.8, 1.4, 1.2], 0.3, 0.2, 0, stone, { e: 1.5 });
    ell(-12, 12, 0.6, 3.4, 2.6, 2.2, speckle(moss, 1.3, 0.25, 0.25));
    ell(13, 10, 0.4, 2.4, 2.8, 1.8, speckle(moss, 1.3, 0.25, 0.25));
    ell(-4, -13, 0.4, 2.8, 2.2, 2, speckle(grass, 1.3, 0.25, 0.25));
  }
  function dyn() {}

  const LEAVES = [["ab.", "bbc", ".cd"], [".ba", "cbb", "dc."], ["a.", "bc", "cd"]];
  function ivy(cx, cy, r, z0, z1, a0, turn, t, ph) {
    let last = null;
    for (let k = 0; k <= 30; k++) {
      const q = k / 30, z = z0 + (z1 - z0) * q, a = a0 + turn * q;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const p = scr(x, y, z), d = x + y + z + 1.5;
      if (seen(p[0], p[1], d)) { put(p[0], p[1], RAMPS[vine][2]); }
      if (last && seen(p[0], (p[1] + last[1]) >> 1, d)) put(p[0], (p[1] + last[1]) >> 1, RAMPS[vine][1]);
      last = p;
      if (k % 4 === 2) {
        const s = Math.round(wave(t, 24, ph + k * 0.5));
        const side = (k >> 2) % 2 ? 1 : -1;
        art(x + s * 0.5 + side * 0.9, y - s * 0.5 - side * 0.9, z - 1, LEAVES[side > 0 ? 0 : 1], LEAF, EDGE, 2.6);
      }
    }
  }
  function over(t) {
    ivy(-9.5, 4, 4.4, 3, 30, 2.6, -4.4, t, 0);
    ivy(5, -9.5, 4.4, 2, 19, -0.2, 3.6, t, 2.4);
    // 柱の欠けた頭から垂れる蔦
    for (const [x, y, z, len, ph] of [[-7, 7.4, 29, 9, 1], [7.6, -6.2, 18, 7, 3.5]]) {
      for (let k = 0; k < len; k++) {
        const s = Math.round(wave(t, 24, ph) * k / len * 1.8);
        const p = scr(x, y, z - k);
        if (seen(p[0] + s, p[1], x + y + z + 2)) put(p[0] + s, p[1], RAMPS[vine][2]);
        if (k % 3 === 1 || k === len - 1) {
          if (seen(p[0] + s + (k % 2 ? 1 : -1), p[1], x + y + z + 2)) put(p[0] + s + (k % 2 ? 1 : -1), p[1], LEAF.b);
        }
      }
    }
    art(-13, 9, 2, LEAVES[2], LEAF, EDGE, 4);
    art(11 + Math.round(wave(t, 24, 2) * 0.6), 13, 0.5, LEAVES[0], LEAF, EDGE, 4);
    for (let i = 0; i < 7; i++) {
      const a = wrap(t + i * 13, 48) / 48;
      const px = [12, 33, 44, 66, 58, 21, 50][i] + Math.round(wave(t, 24, i) * 1.5);
      const py = [30, 24, 40, 33, 16, 12, 10][i] + 8 - a * 14;
      if (a < 0.1 || a > 0.9) continue;
      twinkle(px, py, a > 0.35 && a < 0.65 ? 1 : 0, GOLD, GLOW);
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
return terr_stone_ruins_iso;
},
function(){
const terr_bamboo_path_iso = (() => {
  // 竹林の小道　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 52;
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


  const H = 17;
  const grass = ramp("#5c9a3a"), grassL = ramp("#86c04a"), path = ramp("#d2b47c"), stone = ramp("#b7b4ac"), dirt = ramp("#7c5236");
  const bam = ramp("#5fae3c", 0.42), bamY = ramp("#93c648", 0.4), node = ramp("#d8ec8a"), nodeD = ramp("#2f6a2c"), moss = ramp("#4f8a34");
  const LEAF = { a: hex("#c8ee6a"), b: hex("#7cbc40"), c: hex("#43882f"), d: hex("#2a6128") };
  const EDGE = hex("#173520"), GOLD = hex("#c9a21e"), GLOW = hex("#fff3a0");

  // 竹: [x, y, 高さ, 太さ, 黄緑か]
  const STALKS = [
    [-14, -8, 33, 1.9, 0], [-15, 0, 30, 1.7, 1], [-10, 5, 34, 2.1, 0], [-13, 11, 25, 1.6, 1],
    [-8, -14, 32, 1.9, 0], [0, -15, 29, 1.7, 1], [5, -10, 33, 2.1, 0], [11, -13, 24, 1.6, 1]
  ];

  function build() {
    const ground = (x, y) => {
      const d = Math.abs(x - y) + (noise(x / 2, y / 2) - 0.5) * 2.4;
      if (d < 9) {
        const n = noise(x * 1.4, y * 1.4);
        return fix(path, d > 7.4 ? 2 : n < 0.07 ? 4 : n > 0.9 ? 2 : 3);
      }
      const n = noise(x, y);
      return fix(n < 0.2 ? grassL : grass, n > 0.86 ? 2 : 3);
    };
    box(-H, H, -H, H, -6, 0, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return ground(x, y);
      const u = ny > 0.9 ? x : y;
      if (z > -1.4 - noise(u / 1.5, 7) * 1.5) return Math.abs(x - y) < 9 ? path : grass;
      return speckle(dirt, 1.7, 0.1, 0.18)(x, y, z, nx, ny, nz);
    }, { e: -1 });
    // 飛び石（手前から奥へ）
    for (const [x, y, r] of [[12, 12, 4.4], [5.4, 3.8, 4], [-1.6, -2.6, 3.8], [-7.4, -8.8, 3.4], [-13.2, -13.4, 2.8]]) {
      cyl(x, y, 0, 1.4, r, r - 0.5, speckle(stone, 1.5, 0.1, 0.1), { e: 1 });
    }
    for (const [x, y, h, r, yellow] of STALKS) {
      const body = yellow ? bamY : bam, ph = Math.floor(noise(x, y) * 7);
      cyl(x, y, 0, h, r, r * 0.86, (px, py, z, nx, ny, nz) => {
        const q = (z + ph) % 8;
        if (nz > 0.9) return fix(node, 3);
        if (q < 1) return fix(nodeD, 2);
        if (q < 2) return fix(node, shade(nx, ny, nz));
        let level = shade(nx, ny, nz);
        if (ny > 0.75 && nx < 0.2) level = 3;
        return fix(body, level);
      }, { e: 1 });
    }
    // 下草と小岩
    for (const [x, y, r] of [[-15, 14, 2.6], [-6, 12, 2], [14, -15, 2.4], [13, -4, 2], [-15, -14, 2.4]]) ell(x, y, 0.4, r, r, r * 0.8, speckle(moss, 1.2, 0.25, 0.25));
    for (const [x, y, r] of [[-4, 14.5, 1.7], [14.5, -8, 1.5]]) ell(x, y, 0.4, r, r * 1.2, r, stone);
  }
  function dyn() {}

  // 笹の葉（左向き・右向き）
  const SASA = [
    ["aa.......", ".abbb....", "..abbbbc.", "...cbbbcd", ".....ccd."],
    [".......aa", "....bbba.", ".cbbbba..", "dcbbbc...", ".dcc....."],
    ["..aa.....", ".abbbbc..", "..ccbbbcd", "......dd."],
    [".....aa..", "..cbbbba.", "dcbbbcc..", ".dd......"]
  ];
  function over(t) {
    // 踏み石に落ちる木漏れ日
    for (let i = 0; i < 9; i++) {
      const k = -13 + i * 3.4, off = (noise(i, 5) - 0.5) * 9;
      const glow = wave(t, 24, i * 2.1);
      if (glow < -0.15) continue;
      const x = k + off + wave(t, 48, i), y = k - off;
      const p = scr(x, y, 1.5);
      const w = glow > 0.6 ? 2 : 1;
      for (let dx = -w; dx <= w; dx++) {
        if (seen(p[0] + dx, p[1], x + y + 3) && G.mt[p[1] * S + p[0] + dx]) put(p[0] + dx, p[1], Math.abs(dx) < w ? GLOW : RAMPS[path][4]);
      }
    }
    STALKS.forEach(([x, y, h], i) => {
      const s = Math.round(wave(t, 24, i * 1.3));
      const spots = [[h, 0], [h - 2, 1], [h - 8, i % 2], [h - 12, (i + 1) % 2]];
      if (h > 31) spots.push([h - 19, (i + 1) % 2]);
      spots.forEach(([z, dir], k) => {
        const side = (dir + i) % 2 ? 1 : -1, sway = k % 2 ? s : Math.round(wave(t, 24, i * 1.3 + 1.2));
        const dx = side * 2.6 + sway * 0.6;
        art(x + dx / 2, y - dx / 2, z - 1, SASA[(k > 1 ? 2 : 0) + (side > 0 ? 1 : 0)], LEAF, EDGE, 3);
      });
    });
    for (let i = 0; i < 6; i++) {
      const a = wrap(t + i * 11, 48) / 48;
      if (a < 0.12 || a > 0.7) continue;
      twinkle([27, 49, 36, 55, 31, 44][i], [22, 16, 38, 34, 48, 28][i] + a * 8, a > 0.28 && a < 0.52 ? 1 : 0, GOLD, GLOW);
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
return terr_bamboo_path_iso;
},
function(){
const terr_cherry_riverbank_iso = (() => {
  // 桜の木の川岸　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 51;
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


  const H = 17;
  const grass = ramp("#72b444"), grassL = ramp("#9ad052"), sand = ramp("#d9c08a"), dirt = ramp("#875638"), rock = ramp("#a9a3ac");
  const deep = ramp("#2a70c4", 0.3), water = ramp("#3f9fe6", 0.3), foam = flat("#e8fbff"), glint = flat("#a6e4ff");
  const trunk = ramp("#7d4a3a", 0.4), p1 = ramp("#ff9ec2", 0.22), p2 = ramp("#ffbfd6", 0.22), p3 = ramp("#f27aa8", 0.26);
  const PETAL = { a: hex("#fff0f6"), b: hex("#ff9ec2"), c: hex("#e35f93") };
  const PINK = hex("#ffb3d1"), PALE = hex("#fff0f6"), ROSE = hex("#c9487e");
  const R = 6.5; // 川の半幅（x - y 方向）

  const bankMat = side => (x, y, z, nx, ny, nz) => {
    const d = side * (x - y);
    if (nz > 0.9) {
      if (d < R + 1.8 + noise(x / 1.5, y / 1.5) * 1.6) return fix(sand, noise(x, y) < 0.15 ? 4 : 3);
      const n = noise(x, y);
      return fix(n < 0.18 ? grassL : grass, n > 0.87 ? 2 : 3);
    }
    if (Math.abs(d - R) < 0.05) return fix(sand, z > -1.5 ? 2 : 1);
    const u = ny > 0.9 ? x : y;
    if (z > -1.3 - noise(u / 1.5, 2) * 1.6) return grass;
    return speckle(dirt, 1.7, 0.1, 0.18)(x, y, z, nx, ny, nz);
  };

  function build() {
    const side = (x, y, z, lo, hi, mat) => poly3([
      [1, 0, 0, H], [-1, 0, 0, H], [0, 1, 0, H], [0, -1, 0, H], [0, 0, 1, z], [0, 0, -1, 7], [1, -1, 0, hi], [-1, 1, 0, -lo]
    ], [-H, H, -H, H, -7, z], mat, { e: -1 });
    side(0, 0, 0, -2 * H, -R, bankMat(-1));
    side(0, 0, 0, R, 2 * H, bankMat(1));
    side(0, 0, -2, -R, R, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return fix(Math.abs(x - y) > R - 1.4 ? water : deep, 3);
      return fix(z > -3.2 ? water : deep, z > -2.8 ? 4 : z > -5 ? 2 : 1);
    });
    alive(water, deep);
    for (const [x, y, r] of [[3.2, 7, 1.9], [-4.2, -6, 1.6], [2.5, -13, 1.4]]) ell(x, y, -2, r, r, r, speckle(rock, 1.2, 0.2, 0.2), { e: 1 });
    for (const [x, y] of [[-3, 15], [13, -2], [-14.5, -6], [2, -15.5], [15.5, 5.5]]) ell(x, y, 0.2, 2, 2.3, 1.6, speckle(grass, 1.2, 0.3, 0.2));
    tree(-9.5, 7.5, 23);
    tree(7, -10.5, 24);
  }
  function tree(x, y, h) {
    cyl(x, y, 0, h - 5, 2.4, 1.5, speckle(trunk, 1.4, 0.15, 0.2), { e: 1.5 });
    ell(x + 1.6, y + 1.6, 0.4, 2.4, 2.4, 1.4, trunk, { e: 1 });
    rbox([x - 2.6, y + 1, h - 8], [3.4, 0.8, 0.8], -0.35, 0, 0.75, trunk, { e: 1 });
    rbox([x + 2.4, y - 1, h - 7], [3.2, 0.8, 0.8], -0.35, 0, -0.75, trunk, { e: 1 });
  }
  function canopy(x, y, h, s) {
    const puff = (dx, dy, dz, r, m) => ell(x + dx + s, y + dy - s * 0.5, h + dz, r, r, r * 0.9, speckle(m, 1.5, 0.22, 0.16), { e: 2.2 });
    puff(-3.5, 3.5, -2, 5.2, p3);
    puff(3.5, -3.5, -1.5, 5.4, p1);
    puff(-1, -1, 2.5, 6.4, p1);
    puff(3, 3, -1, 5, p2);
    puff(0, 0.5, 6, 4.4, p2);
  }
  function dyn(t) {
    const s = wave(t, 48) * 0.55;
    canopy(-9.5, 7.5, 23, s);
    canopy(7, -10.5, 24, -s);
  }
  function fx(t, m, x, y, z) {
    if (z < -2.5) return 0;
    const flow = Math.floor((x + y - t) / 2), lane = Math.floor((x - y + 14) / 2.2);
    const n = noise(wrap(flow, 24), lane);
    if (n < 0.075) return RAMPS[foam][0];
    if (n < 0.2) return RAMPS[glint][0];
    return 0;
  }
  function over(t) {
    // 川面を流れる花びら（奥から手前へ）
    for (let i = 0; i < 9; i++) {
      const a = wrap(t + i * 16 / 3, 48) / 48, k = -15 + a * 31, off = (noise(i, 3) - 0.5) * 8 + wave(t, 24, i) * 0.8;
      const p = scr(k + off / 2, k - off / 2, -1.6), d = 2 * k + 1;
      const cells = i % 2 ? [[0, 0, PINK], [1, 0, PALE]] : [[0, 0, PALE], [1, 0, PINK], [0, 1, ROSE]];
      for (const [dx, dy, c] of cells) if (seen(p[0] + dx, p[1] + dy, d)) put(p[0] + dx, p[1] + dy, c);
    }
    // 枝から舞い落ちる花びら
    for (let i = 0; i < 12; i++) {
      const a = wrap(t * (i % 3 === 0 ? 2 : 1) + i * 17, 48) / 48;
      const sx = [17, 27, 34, 22, 52, 62, 46, 57, 12, 40, 68, 31][i] + wave(t, 24, i * 2) * 2.4 + a * 4;
      const sy = [24, 30, 20, 40, 26, 32, 18, 42, 36, 30, 40, 12][i] + a * 22;
      if (a > 0.92) continue;
      const flip = (t + i * 3) % 12 < 6;
      for (const [dx, dy, c] of flip ? [[0, 0, PALE], [1, 0, PINK], [1, 1, ROSE]] : [[0, 0, PINK], [0, 1, ROSE], [1, 0, PALE]]) put(sx + dx, sy + dy, c);
    }
    // 花のきらめき
    for (const [px, py, at] of [[18, 16, 4], [29, 11, 28], [51, 17, 16], [63, 13, 40], [40, 55, 10], [36, 66, 34]]) {
      const k = wrap(t - at, 48);
      if (k < 9) twinkle(px, py, [0, 1, 1, 2, 2, 2, 1, 1, 0][k], k > 1 && k < 7 ? ROSE : 0);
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
return terr_cherry_riverbank_iso;
},
function(){
const terr_camp_clearing_iso = (() => {
  // 焚き火の野営地　12fps・48コマ（2:1アイソメ立体）
  const N = 48, OX = 40, OY = 51;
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


  const H = 17;
  const grass = ramp("#5e9c3c"), grassL = ramp("#86bc48"), soil = ramp("#a87a4e"), dirt = ramp("#7a4c32"), stone = ramp("#a6a2ae");
  const wood = ramp("#9a5c34", 0.4), bark = ramp("#6e3f2a", 0.4), ring = ramp("#e0b274"), ringD = ramp("#b47c48");
  const pine = ramp("#2f7a4a", 0.42), pineL = ramp("#46984e", 0.42), char = ramp("#3a2630");
  const warm = tones(["#5a2e28", "#8a4630", "#c0743c", "#e29c4c", "#f8c468"]);
  const F = { r: hex("#d8342c"), o: hex("#ff7a1e"), y: hex("#ffc62e"), l: hex("#fff3a8"), e: hex("#7a1c30") };
  const FX = 1.5, FY = 1.5;

  function log(axis, a0, a1, c, cz, r) {
    const along = axis ? 1 : 0;
    rod(axis, a0, a1, c, cz, r, (x, y, z, nx, ny, nz) => {
      if ((axis ? ny : nx) > 0.9) {
        const d = Math.hypot((along ? x : y) - c, z - cz);
        return fix(d > r - 0.75 ? bark : Math.floor(d / 0.9) % 2 ? ringD : ring, 3);
      }
      const u = along ? y : x, v = along ? x : y;
      return fix(noise(u / 3, (v + z) * 1.3) < 0.24 ? bark : wood, shade(nx, ny, nz));
    }, { e: 1.2 });
  }
  function pineTree(x, y, k) {
    cyl(x, y, 0, 6 * k, 1.6, 1.4, bark, { e: 1 });
    const tiers = [[4, 14, 6.4], [11, 21, 5.2], [17, 28, 3.9]];
    tiers.forEach(([z0, z1, r], i) => cyl(x, y, z0 * k, z1 * k, r * k, 0.35, speckle(i === 2 ? pineL : pine, 1.3, 0.2, 0.18), { e: 2 }));
  }
  function build() {
    const ground = (x, y) => {
      const d = Math.hypot(x - FX, y - FY) + (noise(x / 2, y / 2) - 0.5) * 3;
      if (d < 10) return fix(soil, noise(x * 1.3, y * 1.3) < 0.14 ? 2 : 3);
      const n = noise(x, y);
      return fix(n < 0.2 ? grassL : grass, n > 0.86 ? 2 : 3);
    };
    box(-H, H, -H, H, -7, 0, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return ground(x, y);
      const u = ny > 0.9 ? x : y;
      if (z > -1.4 - noise(u / 1.5, 9) * 1.7) return grass;
      if (noise(u / 2.4, z / 2) < 0.1) return stone;
      return speckle(dirt, 1.7, 0.1, 0.18)(x, y, z, nx, ny, nz);
    }, { e: -1 });
    alive(soil);
    pineTree(-13, -12.5, 1.15);
    pineTree(1, -15, 0.92);
    pineTree(-15, 0.5, 0.85);
    // 丸太の椅子
    log(0, -7, 7, -9.5, 2.9, 2.9);
    log(1, -4.5, 9, -10, 2.9, 2.9);
    // 焚き木
    log(0, FX - 4.5, FX + 4.5, FY, 1.5, 1.35);
    log(1, FY - 4.5, FY + 4.5, FX, 2.4, 1.35);
    cyl(FX, FY, 0, 0.8, 4.6, 4.2, char);
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * Math.PI * 2 + 0.2;
      ell(FX + Math.cos(a) * 6.4, FY + Math.sin(a) * 6.4, 1, 2, 2, 1.7 + noise(i, 1) * 0.6, speckle(stone, 1.1, 0.16, 0.16), { e: 0.8 });
    }
    for (const [x, y] of [[-3, 14], [14, -8], [13, 13], [-13, 14], [15, 2]]) ell(x, y, 0.2, 1.8, 2, 1.5, speckle(grassL, 1.1, 0.3, 0.25));
  }
  function dyn() {}
  function fx(t, m, x, y, z, level) {
    const d = Math.hypot(x - FX, y - FY), r = 8.6 + wave(t, 12) * 0.8 + wave(t, 16, 2) * 0.6;
    if (d < r) return RAMPS[warm][d < r - 2.6 ? 4 : 3];
    return 0;
  }
  // 炎は画面上の形を毎コマ作り、手前の石には隠れる
  function flame(cx, base, h, w, sway, t, ph, d) {
    for (let j = 0; j < h; j++) {
      const q = j / h;
      const lean = (wave(t, 16, ph + q * 4) * 1.6 + wave(t, 12, ph * 2 + q * 7) * 0.9) * q * sway;
      const half = w * Math.pow(1 - q, 0.72) * (0.82 + 0.28 * Math.sin(Math.min(1, q * 3) * Math.PI / 2)) + wave(t, 8, ph + j * 0.9) * 0.5 * (1 - q);
      for (let dx = -Math.ceil(half + 2); dx <= Math.ceil(half + 2); dx++) {
        const px = Math.floor(cx + dx), py = base - j, k = Math.abs(dx - lean) / Math.max(0.6, half);
        if (k > 1 || !seen(px, py, d)) continue;
        const heat = (1 - k) * (1 - q * 0.75);
        put(px, py, heat > 0.56 ? F.l : heat > 0.34 ? F.y : heat > 0.12 ? F.o : F.r);
      }
    }
  }
  function over(t) {
    const p = scr(FX, FY, 2.5), d = FX + FY + 5;
    const h = 17 + Math.round(wave(t, 12) * 1.6 + wave(t, 16, 1) * 1.2);
    flame(p[0] - 3.5, p[1] + 1, h - 7, 3.2, 1.3, t, 2, d);
    flame(p[0] + 4, p[1] + 1, h - 6, 3, 1.3, t, 4.5, d);
    flame(p[0], p[1] + 2, h, 5.2, 1.2, t, 0, d);
    // 火の粉
    for (let i = 0; i < 9; i++) {
      const a = wrap(t + i * 16 / 3, 48) / 48;
      const sx = p[0] + wave(t, 24, i * 2.3) * (1 + a * 4) + (noise(i, 7) - 0.5) * 8, sy = p[1] - 10 - a * 34;
      if (a > 0.85) continue;
      put(sx, sy, a < 0.4 ? F.y : a < 0.65 ? F.o : F.r);
      if (a < 0.5 && i % 2) { put(sx, sy - 1, F.l); put(sx + 1, sy, F.o); }
      else put(sx, sy + 1, F.e);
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
return terr_camp_clearing_iso;
},
function(){
const bg_blue_ocean_day_iso = (() => {
  // 晴れた青い海　12fps・72コマ（2:1アイソメ立体）
  const N = 72, OX = 40, OY = 54;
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

  const sky = ["#d4f6ff", "#a9e4ff", "#7fcbfb", "#58aef2", "#3d92e6", "#2c78d2"].map(tone);
  const farSea = tone("#2a8fc8"), farSea2 = tone("#43b0d6");
  const sunCore = tone("#fff6a0"), sunRim = tone("#ffd84a"), sunGlow = tone("#d8f0ff");
  const sea = ramp("#22a6cc", 0.3), seaDeep = ramp("#1678b4", 0.3), seaFoam = flat("#f2ffff"), seaLight = flat("#8ff0ee");
  const rim = ramp("#f0e6cc", 0.3), sand = ramp("#f4d890"), leaf = ramp("#3fa84a", 0.4), wood = ramp("#a8683c", 0.4);
  const hull = ramp("#d8453c", 0.4), deck = ramp("#fff2d8", 0.3), sail = ramp("#fdfbf2", 0.22), flag = ramp("#ff5a4a", 0.3);
  const CLOUD = hex("#ffffff"), CLOUDS = hex("#c4e2fb"), GULL = hex("#fffef6"), GULLD = hex("#33405c"), EDGE = hex("#2a6aa8");
  const SKYSET = [];
  sky.forEach(m => SKYSET[m] = true);

  function build() {
    const floor = (x, y) => fix(Math.floor((x + y + 40) / 5) % 2 ? sea : sea, 3);
    const side = (x, y, z, left) => {
      const u = left ? x : y;
      if (z > -1.1 - Math.sin(u * 0.9) * 0.5) return fix(seaLight, 3);
      return fix(z > -3 ? sea : seaDeep, left ? (z > -3 ? 3 : 2) : (z > -3 ? 2 : 1));
    };
    stage(floor, side, (s, z, sx, sy) => {
      if (z < 2.2) return noise(Math.floor(s / 4), Math.floor(z)) < 0.25 ? farSea2 : farSea;
      const dx = sx - 57, dy = sy - 18, d = Math.hypot(dx, dy * 1.02);
      if (d < 4.4) return fix(sunCore, 3);
      if (d < 6.2) return fix(sunRim, 3);
      if (d < 8.4 && (sx + sy) % 2) return fix(sunGlow, 3);
      return band(sky, [6, 11, 16, 21, 26], z, sx, sy);
    }, rim);
    alive(sea, seaDeep);
    // 小島とヤシ
    ell(-10, 7, -0.4, 6.4, 6.4, 3.4, speckle(sand, 1.3, 0.16, 0.14), { cut: [[0, 0, -1, 0]] });
    for (let i = 0; i < 9; i++) cyl(-10 - i * 0.16, 7 + i * 0.1, 2 + i * 1.5, 3.8 + i * 1.5, 1.25 - i * 0.03, 1.1 - i * 0.03, fix(wood, i % 2 ? 2 : 3), { e: -1 });
    const cx = -11.4, cy = 7.9, cz = 16;
    for (const [a, len] of [[-0.5, 6.4], [0.9, 5.6], [2.2, 6], [3.6, 5.8], [4.8, 5.4]]) {
      group(() => {
        for (let k = 1; k <= len; k++) ell(cx + Math.cos(a) * k, cy + Math.sin(a) * k, cz + 1.4 - (k * k) * 0.1, 1.7, 1.7, 1.1, fix(leaf, k < 3 ? 2 : Math.sin(a) > 0 ? 3 : 2), { e: 1 });
      }, 1.2);
    }
    for (const [dx, dy] of [[0.8, 0.9], [-0.2, 1.4], [1.4, -0.2]]) ell(cx + dx, cy + dy, cz - 0.4, 1.1, 1.1, 1.3, wood, { e: 1 });
    ell(-6.4, 10, 0.6, 1.5, 1.5, 1.1, flag);
  }
  function dyn(t) {
    // 帆船（波に上下する）
    const b = Math.round(wave(t, 36) * 1.1), x = 5, y = -0.5;
    const hl = (z0, z1, hx, hy, mat) => poly3([
      [0, 0, 1, z1 + b], [0, 0, -1, -(z0 + b)], [0, 1, 0, y + hy], [0, -1, 0, -(y - hy)],
      [1, 0.9, 0, x + hx + 0.9 * y], [1, -0.9, 0, x + hx - 0.9 * y], [-1, 0, 0, -(x - hx)]
    ], [x - hx, x + hx + 2, y - hy, y + hy, z0 + b, z1 + b], mat, { e: 1 });
    hl(0.2, 2, 5.6, 2.6, hull);
    hl(2, 3.4, 6.2, 3.2, (px, py, z, nx, ny, nz) => nz > 0.9 ? fix(wood, 3) : deck);
    cyl(x - 0.5, y, 3 + b, 21 + b, 0.7, 0.6, wood, { e: 1 });
    const tri = (xa, xb, za, zb, mat) => {
      const k = (xb - xa) / (zb - za);
      poly3([[0, 1, 0, y + 0.5], [0, -1, 0, -(y - 0.5)], [0, 0, -1, -(za + b)], [-1, 0, 0, -xa], [1, 0, k, xb + k * (za + b)]],
        [xa, xb, y - 0.5, y + 0.5, za + b, zb + b], mat, { e: 1 });
    };
    tri(x + 0.4, x + 8.2, 5, 20, (px, py, z) => fix(sail, Math.floor((z - b) / 4) % 2 ? 3 : 4));
    tri(x - 6, x - 1.4, 6, 17, fix(sail, 2));
    const f = Math.round(wave(t, 12));
    box(x - 4 - f * 0.4, x - 1, y - 0.4, y + 0.4, 20.5 + b + f * 0.3, 22.5 + b + f * 0.3, fix(flag, 3), { e: -1 });
  }
  function fx(t, m, x, y, z) {
    if (z < -0.1) return 0;
    const row = Math.floor((x + y + 40) / 3), dir = row % 2 ? 1 : -1;
    const col = wrap(Math.floor((x - y + 40 + dir * t * 0.5) / 4), 9);
    const front = (x + y + 40) / 3 - row < 0.42;
    const n = noise(col, row);
    if (front && n < 0.17) return RAMPS[seaFoam][0];
    if (front && n < 0.36) return RAMPS[seaLight][0];
    if (x + y < -16) return RAMPS[m][2];
    return 0;
  }
  function cloud(cx, cy, blobs) {
    for (let y = -6; y <= 3; y++) {
      for (let x = -12; x <= 12; x++) {
        const inside = blobs.some(([bx, by, r]) => Math.hypot(x - bx, (y - by) * 1.15) < r);
        if (!inside || y > 2) continue;
        const px = cx + x, py = cy + y, i = py * S + px;
        if (px < 1 || px > S - 2 || !SKYSET[G.mt[i]]) continue;
        put(px, py, y > 0 ? CLOUDS : CLOUD);
      }
    }
  }
  function over(t) {
    for (const dx of [-72, 0, 72]) {
      cloud(wrap(t + 18, 72) + dx, 26, [[-5, 0, 3.4], [0, -2, 4.6], [5, 0, 3.6], [9, 1, 2]]);
      cloud(wrap(t + 54, 72) + dx, 33, [[-3, 0, 2.4], [1, -1, 3.2], [5, 0, 2.2]]);
    }
    // かもめ
    for (const [gx, gy, ph] of [[23, 19, 0], [31, 14, 2.1]]) {
      const x = gx + Math.round(wave(t, 72, ph) * 4), y = gy + Math.round(wave(t, 36, ph)), up = wave(t, 12, ph) > 0;
      const cells = up ? [[-3, -2], [-2, -1], [-1, 0], [0, 0], [1, -1], [2, -2]] : [[-3, 0], [-2, -1], [-1, -1], [0, 0], [1, -1], [2, -1], [3, 0]];
      for (const [dx, dy] of cells) put(x + dx, y + dy + 1, GULLD);
      for (const [dx, dy] of cells) put(x + dx, y + dy, GULL);
    }
    for (let i = 0; i < 9; i++) {
      const k = wrap(t + i * 11, 36);
      if (k > 8) continue;
      const x = noise(i, 11) * 26 - 8, y = noise(i, 23) * 26 - 12;
      const p = scr(x, y, 0.5);
      if (seen(p[0], p[1], x + y + 2)) twinkle(p[0], p[1], k > 2 && k < 6 ? 2 : 1, 0);
    }
    twinkle(57, 18, Math.floor(wrap(t, 36) / 12) % 2 ? 8 : 7, 0, RAMPS[sunRim][3]);
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y < 19) put(57 + x, 18 + y, RAMPS[sunCore][x + y < -2 ? 4 : 3]);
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
return bg_blue_ocean_day_iso;
},
function(){
const bg_sunset_hill_iso = (() => {
  // 夕焼けの丘と木　12fps・72コマ（2:1アイソメ立体）
  const N = 72, OX = 40, OY = 54;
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

  const sky = ["#ffe27a", "#ffb547", "#fb8438", "#e25a4a", "#a8416a", "#67306e", "#432a66"].map(tone);
  const mount = tone("#6a2a58"), mount2 = tone("#8a3458");
  const sunC = tone("#fff6b8"), sunR = tone("#ffd85a"), glow = tone("#ffa83c");
  const rim = ramp("#5a2a48", 0.4), soil = ramp("#4a2638", 0.4), grass = ramp("#4c2246", 0.4), hillM = ramp("#7c3650", 0.4), hillL = ramp("#9a4652", 0.4);
  const lit = ramp("#b4524a", 0.4), trunk = ramp("#46203a", 0.4), leaf = ramp("#43203e", 0.45), leafL = ramp("#5a2848", 0.45), leafRim = ramp("#ee7a38", 0.35);
  const SKYSET = [];
  sky.forEach(m => SKYSET[m] = true);
  const CL = hex("#ff9a6a"), CLS = hex("#b44a78"), CLT = hex("#ffd080"), BIRD = hex("#3a1c40"), FALL = hex("#ffb04a"), FALL2 = hex("#c8486a");
  const BLADE = hex("#4a2240"), BLADE2 = hex("#ffa850");

  const height = (x, y) => {
    const q = 1 - ((x + 3) * (x + 3) + (y + 3) * (y + 3)) / 196;
    return q > 0 ? 9 * Math.sqrt(q) - 0.5 : 0;
  };
  function build() {
    const floor = (x, y) => {
      const n = noise(x * 1.2, y * 1.2);
      return fix(n < 0.16 ? hillM : grass, n > 0.86 ? 2 : 3);
    };
    const side = (x, y, z, left) => fix(z > -1.4 - noise((left ? x : y) / 1.5, 4) * 1.6 ? grass : soil, left ? 2 : 1);
    stage(floor, side, (s, z, sx, sy) => {
      const ridge = 4.5 + Math.sin(s * 0.13) * 2.4 + Math.sin(s * 0.37 + 1) * 1.1;
      if (z < ridge - 2.4) return mount;
      if (z < ridge) return mount2;
      const d = Math.hypot(sx - 58, sy - 29);
      if (d < 5.6) return fix(sunC, 3);
      if (d < 7.4) return fix(sunR, 3);
      if (d < 10 && (sx + sy) % 2) return fix(glow, 3);
      return band(sky, [9, 13, 17, 21, 25, 28], z, sx, sy);
    }, rim);
    // 丘
    ell(-3, -3, -0.5, 14, 14, 10, (x, y, z, nx, ny, nz) => {
      const n = noise(x * 1.2 + z, y * 1.2), sun = nx * 0.7 - ny * 0.5 + nz * 0.45;
      if (sun > 0.86) return fix(lit, n < 0.2 ? 3 : 2);
      if (sun > 0.72 && n < 0.45) return fix(lit, 2);
      if (sun > 0.62 && n < 0.14) return fix(lit, 2);
      return fix(nz > 0.8 && n < 0.3 ? hillL : hillM, sun > 0.15 ? (n > 0.9 ? 2 : 3) : 2);
    }, { cut: [[0, 0, -1, 0]], e: 1.5 });
    // 丘の上の大きな木
    const bark = (x, y, z, nx, ny) => nx - ny > 0.65 ? fix(lit, 3) : fix(trunk, ny > 0.5 ? 2 : 1);
    cyl(-5, -3, 7, 25, 2.4, 1.6, bark, { e: 2 });
    for (const [x, y] of [[-2.4, -3], [-6.8, -1.2], [-5, -5.4]]) ell(x, y, 9.2, 2.6, 2, 1.4, bark, { e: -1 });
    rbox([-2.4, -4.6, 21], [4, 0.9, 0.9], -0.4, 0, -0.65, bark, { e: 1 });
    rbox([-7.6, -1.2, 20], [3.6, 0.9, 0.9], -0.6, 0, 0.6, bark, { e: 1 });
  }
  function dyn(t) {
    const s = wave(t, 24) * 0.5;
    const leaves = base => (x, y, z, nx, ny, nz) => {
      const n = noise(x / 1.4 + Math.floor(z / 1.4) * 13, y / 1.4);
      const facing = nx * 0.75 - ny * 0.55 + nz * 0.35;
      if (facing > 0.86) return fix(leafRim, n < 0.35 ? 3 : 2);
      if (facing > 0.66 && n < 0.3) return fix(leafRim, 1);
      return fix(n < 0.16 ? leafL : base, n > 0.86 || ny > 0.8 ? 2 : nz > 0.75 ? 3 : 2);
    };
    group(() => {
      for (const [x, y, z, r, k] of [[-9, 1, 27, 5, 1], [0, -7.5, 27.5, 5, -1], [-8, -7, 29, 5.4, 0.5], [-1.5, -0.5, 28, 4.8, -0.6], [-5, -3.5, 33, 6.2, 0.8]]) {
        ell(x + s * k, y - s * k, z, r, r, r * 0.82, leaves(leaf));
      }
      for (const [x, y, z, k] of [[-10.5, 4, 29, 1], [1.5, -9.5, 30, -1], [-2, 2, 31, 1], [-8.5, -1.5, 35, -1], [-0.5, -5.5, 34, 1], [-11, -4, 29, -1]]) {
        ell(x + s * k * 1.6, y - s * k * 1.6, z, 2.4, 2.4, 2, leaves(leaf));
      }
    });
  }
  function streak(cx, cy, w) {
    for (let y = -2; y <= 1; y++) {
      const half = y === -2 ? w * 0.4 : y === -1 ? w * 0.8 : y === 0 ? w : w * 0.55;
      for (let x = -Math.round(half); x <= Math.round(half); x++) {
        const px = cx + x + (y === 1 ? 3 : 0), py = cy + y;
        if (px < 1 || px > S - 2 || !SKYSET[G.mt[py * S + px]]) continue;
        put(px, py, y === 1 ? CLT : y === -2 ? CLS : CL);
      }
    }
  }
  function over(t) {
    for (const dx of [-72, 0, 72]) {
      streak(wrap(t + 14, 72) + dx, 17, 8);
      streak(wrap(t + 46, 72) + dx, 27, 6);
      streak(wrap(t + 70, 72) + dx, 11, 5);
    }
    for (const [bx, by, ph] of [[54, 16, 0], [61, 20, 2.4], [48, 22, 4]]) {
      const x = bx + Math.round(wave(t, 72, ph) * 3), up = wave(t, 12, ph) > 0;
      for (const [dx, dy] of up ? [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]] : [[-2, 0], [-1, -1], [0, 0], [1, -1], [2, 0]]) put(x + dx, by + dy, BIRD);
    }
    // 草の穂と舞う葉
    for (let i = 0; i < 22; i++) {
      const x = noise(i, 31) * 29 - 13, y = noise(i, 47) * 29 - 13;
      const z = height(x, y), p = scr(x, y, z), s = Math.round(wave(t, 24, i));
      if (!seen(p[0], p[1] - 1, x + y + z + 3)) continue;
      put(p[0], p[1], BLADE); put(p[0] + s, p[1] - 1, BLADE);
      put(p[0] + s, p[1] - 2, i % 3 ? BLADE : BLADE2);
    }
    for (let i = 0; i < 6; i++) {
      const a = wrap(t + i * 12, 72) / 72;
      const x = 20 + i * 5 + a * 16 + wave(t, 24, i * 2) * 2.6, y = 24 + (i % 3) * 5 + a * 30;
      if (a > 0.92) continue;
      const flip = (t + i * 5) % 12 < 6;
      put(x, y, FALL); put(x + 1, flip ? y : y + 1, FALL2);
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
return bg_sunset_hill_iso;
},
function(){
const bg_bright_full_moon_iso = (() => {
  // 輝く満月の夜　12fps・72コマ（2:1アイソメ立体）
  const N = 72, OX = 40, OY = 54;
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

  const sky = ["#33509a", "#28427e", "#213468", "#1a2856", "#151f46", "#10173a"].map(tone);
  const far = tone("#15284a"), far2 = tone("#1e3860");
  const rim = ramp("#4a5a92", 0.35), ground = ramp("#1f4a58", 0.35), groundL = ramp("#2c6264", 0.35), soil = ramp("#2a2a50", 0.35);
  const pine = ramp("#1c4a50", 0.4), pineL = ramp("#2a6862", 0.4), trunk = ramp("#3a2a44", 0.35);
  const pond = ramp("#1e3a72", 0.3), stone = ramp("#5c6a90", 0.35), hut = ramp("#7a5a72", 0.4), roof = ramp("#3a3466", 0.35);
  const lamp = flat("#ffd45a"), lampHot = flat("#fff2b0");
  const moon = tones(["#8a6a28", "#c8962c", "#f0c244", "#ffde68", "#fff2a8"]), crater = flat("#eeba42"), craterD = flat("#dda236");
  const halo = tone("#5a72b0"), halo2 = tone("#3c5696");
  const SKYSET = [];
  sky.concat([halo, halo2]).forEach(m => SKYSET[m] = true);
  const MOON = [-10.6, -10.6, 21.5];
  const STAR = hex("#fff8d0"), DIM = hex("#9ab4ee"), C1 = hex("#8c9cd0"), C2 = hex("#61709f"), C3 = hex("#c9d4f4");
  const GLINT = hex("#ffe37a"), GLINT2 = hex("#c9a044"), FLY = hex("#d8ff7a");

  function pineTree(x, y, k) {
    cyl(x, y, 0, 4 * k, 1.2, 1.1, trunk, { e: 1 });
    for (const [z0, z1, r] of [[3, 12, 4.6], [8, 17, 3.7], [13, 22, 2.8]]) cyl(x, y, z0 * k, z1 * k, r * k, 0.3, speckle(x > y ? pineL : pine, 1.2, 0.16, 0.18), { e: 1.5 });
  }
  function build() {
    stage((x, y) => {
      const d = Math.hypot(x - 4, y - 4);
      if (d < 8.6) return fix(pond, d > 7.4 ? 4 : 3);
      if (d < 10 && noise(x, y) < 0.6) return fix(stone, noise(y, x) < 0.4 ? 4 : 3);
      const n = noise(x, y);
      return fix(n < 0.2 ? groundL : ground, n > 0.85 ? 2 : 3);
    }, (x, y, z, left) => fix(z > -1.4 - noise((left ? x : y) / 1.5, 4) * 1.5 ? ground : soil, left ? 2 : 1), (s, z, sx, sy) => {
      const ridge = 5 + Math.abs(((s + 5) % 17) - 8.5) * 0.7 + Math.sin(s * 0.21) * 1.6;
      if (z < ridge - 3) return far;
      if (z < ridge) return far2;
      const d = Math.hypot(sx - 40, sy - 22);
      if (d < 10) return fix(halo, 3);
      if (d < 13.5 && (sx + sy) % 2) return fix(halo2, 3);
      return band(sky, [10, 15, 19, 23, 27], z, sx, sy);
    }, rim);
    alive(pond);
    // 満月（立体の球）
    ell(MOON[0], MOON[1], MOON[2], 5.2, 5.2, 6.3, (x, y, z) => {
      const p = OX + x - y - 40, q = OY + (x + y) / 2 - z - 22;
      const holes = [[-2.5, -2, 2.4], [2.5, 2.5, 2.8], [3, -3.5, 1.4], [-3, 3.5, 1.3], [0.5, 0, 1]];
      for (const [a, b, r] of holes) {
        const d = Math.hypot(p - a, q - b);
        if (d < r) return d < r - 1 ? craterD : crater;
      }
      const edge = Math.hypot(p, q);
      return fix(moon, edge > 5.6 && p + q > 2 ? 2 : p + q < -5 ? 4 : 3);
    }, { e: -1 });
    pineTree(-13, 8, 0.95);
    pineTree(-8, 13, 0.68);
    pineTree(5, -12, 1);
    pineTree(12, -10.5, 0.72);
    // 灯りのともる小屋
    box(-12.5, -6.5, -4.5, 2.5, 0, 6, (x, y, z, nx, ny) => {
      if (nx > 0.9 && y > -2.6 && y < 0.8 && z > 1.8 && z < 4.6) return Math.abs(y + 0.9) < 0.5 ? fix(hut, 1) : z > 3.2 ? lampHot : lamp;
      return fix(hut, ny > 0.9 ? 2 : 1);
    }, { e: 1.5 });
    poly3([[1, 0, 1, 0.5], [-1, 0, 1, 19.5], [0, 1, 0, 3.5], [0, -1, 0, 5.5], [0, 0, -1, -5.6]], [-13.5, -5.5, -5.5, 3.5, 5.6, 10],
      (x, y, z, nx, ny) => ny > 0.9 ? fix(hut, 2) : fix(roof, nx > 0 ? (Math.floor(z * 1.4) % 2 ? 3 : 2) : 4), { e: 1.5 });
    for (const [x, y] of [[13, 10], [-3, 13.5], [14, -2]]) ell(x, y, 0.3, 1.8, 2, 1.5, speckle(pineL, 1.1, 0.25, 0.2));
  }
  function dyn() {}
  function fx(t, m, x, y, z, level) {
    // 水面に映る月
    const across = x - y, down = x + y;
    const row = Math.floor(down / 2), half = 3.6 - Math.abs(down - 5) * 0.13 + wave(t, 24, row * 1.7) * 1.4;
    const shift = wave(t, 36, row * 0.9) * 1.3;
    if (row % 2 === 0 && Math.abs(across - shift) < half) return Math.abs(across - shift) < half - 1.6 ? GLINT : GLINT2;
    if (row % 3 === 0 && noise(wrap(Math.floor((across + t / 6) / 3), 4), row) < 0.12) return RAMPS[pond][4];
    return 0;
  }
  function cloud(cx, cy, rows) {
    rows.forEach(([dx, len], j) => {
      for (let i = 0; i < len; i++) {
        const px = cx + dx + i, py = cy + j, k = py * S + px;
        if (px < 1 || px > S - 2) continue;
        const m = G.mt[k];
        if (!SKYSET[m] && m !== moon && m !== crater && m !== craterD) continue;
        put(px, py, j === 0 ? C3 : j === rows.length - 1 ? C2 : C1);
      }
    });
  }
  function over(t) {
    const STARS = [[11, 28], [16, 20], [21, 31], [19, 13], [26, 27], [31, 10], [23, 19], [54, 12], [60, 24], [66, 30], [57, 32], [69, 22], [49, 8], [13, 35], [63, 17], [52, 28]];
    STARS.forEach(([x, y], i) => {
      if (!SKYSET[G.mt[y * S + x]]) return;
      const k = wrap(t + i * 17, 36);
      if (k < 6) twinkle(x, y, k > 1 && k < 5 ? 1 : 0, 0, STAR);
      else put(x, y, i % 3 ? DIM : STAR);
    });
    for (const dx of [-72, 0, 72]) {
      cloud(wrap(t + 30, 72) - 4 + dx, 25, [[4, 7], [1, 14], [0, 18], [5, 9]]);
      cloud(wrap(t + 62, 72) - 4 + dx, 15, [[5, 5], [0, 12], [3, 11]]);
      cloud(wrap(t + 4, 72) - 4 + dx, 34, [[3, 6], [0, 11]]);
    }
    for (const [x, y, ph] of [[-2, 10, 0], [9, -5, 2], [-6, 5, 4]]) {
      const p = scr(x + wave(t, 72, ph) * 2, y, 5 + wave(t, 24, ph) * 2);
      if (wave(t, 18, ph) > -0.4) put(p[0], p[1], FLY);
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
return bg_bright_full_moon_iso;
},
function(){
const bg_rainy_forest_iso = (() => {
  // 雨の降る緑の森　12fps・48コマ（2:1アイソメ立体）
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

  const mist = ["#6fa89a", "#548c84", "#3f7270", "#2f5a60", "#244650", "#1c3642"].map(tone);
  const far = tone("#1f4a48"), far2 = tone("#2d5e56"), trunkF = tone("#24403e");
  const rim = ramp("#5a7a6a", 0.35), ground = ramp("#2f6a42", 0.35), groundL = ramp("#458650", 0.35), soil = ramp("#3a3836", 0.35);
  const leaf = ramp("#2a6e44", 0.4), leafM = ramp("#38864a", 0.38), leafL = ramp("#52a256", 0.35), trunk = ramp("#5a4438", 0.4);
  const puddle = ramp("#4a8c9c", 0.3), rock = ramp("#6e7c80", 0.38), capR = ramp("#d0483c", 0.4), stem = ramp("#eadfc8", 0.3);
  const RING = hex("#d8f6f8"), RING2 = hex("#94d0da"), RAIN = hex("#eefcff"), RAIN2 = hex("#a4d2da");
  const PUDDLES = [[5, 2, 7.5, 5.5], [-4, 11, 4.5, 3.6]];

  function leafy(base) { return speckle(base, 1.4, 0.2, 0.2); }
  function build() {
    stage((x, y) => {
      for (const [a, b, rx, ry] of PUDDLES) {
        const d = Math.hypot((x - a) / rx, (y - b) / ry) + (noise(x / 2, y / 2) - 0.5) * 0.18;
        if (d < 1) return fix(puddle, d > 0.82 ? 2 : (x - a) + (y - b) < -3 ? 4 : 3);
      }
      const n = noise(x * 1.1, y * 1.1);
      return fix(n < 0.18 ? groundL : ground, n > 0.84 ? 2 : 3);
    }, (x, y, z, left) => fix(z > -1.4 - noise((left ? x : y) / 1.5, 4) * 1.6 ? ground : soil, left ? 2 : 1), (s, z, sx, sy) => {
      // 奥にけむる木立
      const ridge = 7 + Math.abs(((s + 2) % 9) - 4.5) * 1.5 + Math.sin(s * 0.4) * 1.4;
      if (z < ridge - 5) return far;
      if (z < ridge) return far2;
      if ((s + 3) % 11 < 1.6 && z < 24) return trunkF;
      const canopy = 25 + Math.sin(s * 0.55) * 2.2 + Math.sin(s * 1.3) * 1.2;
      if (z > canopy) return far;
      return band(mist, [12, 16, 19, 22, 25], z, sx, sy);
    }, rim);
    alive(puddle);
    for (const [x, y, h, r] of [[-11.5, -3, 20, 1.7], [-12.5, -12, 24, 2], [-2, -12.5, 19, 1.6], [12, -12, 22, 1.8]]) {
      cyl(x, y, 0, h, r, r * 0.75, (px, py, z, nx, ny, nz) => fix(trunk, Math.max(1, shade(nx, ny, nz) - (noise((px - py) * 2, z / 3) < 0.25 ? 1 : 0))), { e: 1.5 });
      ell(x + 1.2, y + 1.2, 0.2, r + 0.8, r + 0.8, 1.2, trunk, { e: -1 });
    }
    for (const [x, y, r, m] of [[-13, 7, 3.4, leaf], [-10.5, 11, 2.8, leafM], [-4, -8, 3, leaf], [7, -13, 3, leafM], [13.5, -6, 2.4, leafL], [-14, 13.5, 2.2, leafL]]) {
      ell(x, y, 1, r, r, r * 0.85, leafy(m), { e: 2 });
    }
    ell(9, 11, 0.6, 3.2, 2.8, 2.6, speckle(rock, 1.5, 0.14, 0.18));
    ell(12.5, 7.5, 0.4, 2, 2, 1.7, speckle(rock, 1.3, 0.14, 0.18));
    ell(10, 10.6, 2.6, 1.8, 1.4, 0.8, leafy(groundL), { e: -1 });
    for (const [x, y, k] of [[-9, 5, 1], [-7, 7.4, 0.7]]) {
      cyl(x, y, 0, 2.4 * k, 0.9, 0.8, stem, { e: 1 });
      ell(x, y, 2.4 * k, 2.4 * k, 2.4 * k, 1.9 * k, (px, py, z, nx, ny, nz) => noise(px * 1.6, py * 1.6 + z) < 0.14 ? stem : capR, { cut: [[0, 0, -1, -2.2 * k]], e: 1 });
    }
  }
  function dyn(t) {
    for (const [x, y, z, ph] of [[-11.5, -3, 22, 0], [-12.5, -12, 26, 2], [-2, -12.5, 21, 4], [12, -12, 24, 1]]) {
      const b = wave(t, 24, ph) * 0.6;
      group(() => {
        ell(x + 1, y + 1 + b * 0.3, z - 1 + b, 4.6, 4.6, 3.4, leafy(leafM));
        ell(x - 1.4, y - 1.4, z + 2, 3.8, 3.8, 3.2, leafy(leaf));
        ell(x + 3.6, y - 1.4, z - 2.6 - b, 3, 3, 2.4, leafy(leaf));
        ell(x - 1.4, y + 3.6, z - 3 + b, 3, 3, 2.4, leafy(leafL));
      }, 2.4);
    }
  }
  function fx(t, m, x, y, z) {
    if (z < -0.1) return 0;
    for (const [a, b, rx, ry, ph] of [[3, 0, 3, 3, 0], [8, 5, 3, 3, 9], [5.5, 2.5, 3, 3, 17], [-4, 11, 3, 3, 5]]) {
      const age = wrap(t + ph, 24), r = age * 0.3, d = Math.hypot(x - a, y - b);
      if (age < 14 && Math.abs(d - r) < 0.5) return age < 8 ? RING : RING2;
    }
    return 0;
  }
  function over(t) {
    // 斜めに降る雨
    for (let i = 0; i < 44; i++) {
      const y0 = wrap(noise(i, 71) * 72 + t * 3, 72) + 3;
      const x0 = 8 + ((i * 29) % 68) - (y0 - 40) * 0.34;
      const len = 3 + (i % 3);
      for (let k = 0; k < len; k++) {
        const px = Math.floor(x0 - k * 0.34 + k * 0), py = Math.floor(y0 - k);
        const q = Math.floor(x0 + k * 0.34);
        if (q < 1 || q > S - 2 || py < 1 || py > S - 2 || !G.mt[py * S + q]) continue;
        put(q, py, k < 2 ? RAIN : RAIN2);
      }
    }
    // 地面ではねる雨粒
    for (let i = 0; i < 12; i++) {
      const age = wrap(t + i * 5, 12);
      if (age > 3) continue;
      const cycle = Math.floor(wrap(t + i * 5, 48) / 12);
      const x = noise(i, cycle) * 27 - 12, y = noise(cycle + 3, i) * 27 - 12;
      const p = scr(x, y, 0.4);
      if (!seen(p[0], p[1], x + y + 1.5)) continue;
      if (age < 1) put(p[0], p[1], RAIN);
      else { put(p[0] - 1, p[1] - age + 1, RAIN); put(p[0] + 1, p[1] - age + 1, RAIN); }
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
return bg_rainy_forest_iso;
},
function(){
const bg_spring_flowers_iso = (() => {
  // 春の花畑と青空　12fps・72コマ（2:1アイソメ立体）
  const N = 72, OX = 40, OY = 54;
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

  const sky = ["#e4f8ff", "#c2ecff", "#9edcff", "#7ac6fa", "#5db0f2", "#489ae6"].map(tone);
  const hill = tone("#7ecb6a"), hill2 = tone("#a6df7c"), hillFar = tone("#8fc8c8");
  const rim = ramp("#f2ead2", 0.3), grass = ramp("#66b03e", 0.35), grassL = ramp("#90cc4e", 0.35), soil = ramp("#9a6844", 0.35);
  const post = ramp("#f4efe4", 0.28), wall = ramp("#fff0d0", 0.3), roof = ramp("#d8503c", 0.4), door = ramp("#8a5234", 0.4), blade = ramp("#fdfaf0", 0.24), wood = ramp("#9a6440", 0.4);
  const SKYSET = [];
  sky.forEach(m => SKYSET[m] = true);
  const CLOUD = hex("#ffffff"), CLOUDS = hex("#cfe8fb");
  const EDGE = hex("#3a1c34"), STEM = hex("#3f8a34"), STEM2 = hex("#74ba44"), LEAFD = hex("#2c6a30");
  const HEADS = [
    { a: hex("#ff8a7a"), b: hex("#ee3a44"), c: hex("#a81e40") },
    { a: hex("#fff6a8"), b: hex("#ffd028"), c: hex("#d88a18") },
    { a: hex("#ffd8ec"), b: hex("#ff82b8"), c: hex("#d04a8c") }
  ];
  const ROWS = [-9.6, -3.4, 2.8, 9, 14.2];

  function build() {
    stage((x, y) => {
      for (const r of ROWS) if (Math.abs(x - r) < 1.5) return fix(soil, noise(x * 1.5, y * 1.5) < 0.2 ? 2 : 3);
      const n = noise(x * 1.2, y * 1.2);
      return fix(n < 0.2 ? grassL : grass, n > 0.85 ? 2 : 3);
    }, (x, y, z, left) => fix(z > -1.4 - noise((left ? x : y) / 1.5, 4) * 1.5 ? grass : soil, left ? 2 : 1), (s, z, sx, sy) => {
      const h1 = 5.5 + Math.sin(s * 0.13 + 2) * 2.2, h2 = 3.2 + Math.sin(s * 0.19) * 1.6;
      if (z < h2) return hill2;
      if (z < h1) return hill;
      if (z < h1 + 1.6 + Math.sin(s * 0.08 + 4)) return hillFar;
      return band(sky, [11, 15, 19, 23, 27], z, sx, sy);
    }, rim);
    // 奥の風車小屋
    cyl(-12.5, -12.5, 0, 13, 4, 2.9, (x, y, z, nx, ny) => ny > 0.55 && z < 4.6 && Math.abs(x + 12) < 1.2 ? door : wall, { e: 1.5 });
    cyl(-12.5, -12.5, 13, 18, 3.8, 0.4, roof, { e: 1.5 });
  }
  function dyn() {}
  function cloud(cx, cy, blobs) {
    for (let y = -6; y <= 2; y++) {
      for (let x = -11; x <= 11; x++) {
        if (!blobs.some(([bx, by, r]) => Math.hypot(x - bx, (y - by) * 1.15) < r)) continue;
        const px = cx + x, py = cy + y;
        if (px < 1 || px > S - 2 || !SKYSET[G.mt[py * S + px]]) continue;
        put(px, py, y > 0 ? CLOUDS : CLOUD);
      }
    }
  }
  const HEAD = [".a..b", "aa.bc", "aabbc", "abbcc", ".bcc."];
  function tulip(x, y, kind, h, s) {
    const p = scr(x, y, 0), d = x + y + h + 2, pal = HEADS[kind];
    for (let k = 0; k <= h; k++) {
      const px = p[0] + (k > h * 0.6 ? s : 0);
      if (seen(px, p[1] - k, d)) put(px, p[1] - k, STEM);
    }
    const leaf = [[-1, 0, LEAFD], [-2, -1, STEM2], [-2, -2, STEM2], [1, -1, STEM2], [2, -2, STEM2], [2, -3, STEM2], [1, 0, STEM]];
    for (const [dx, dy, c] of leaf) if (seen(p[0] + dx, p[1] + dy, d)) put(p[0] + dx, p[1] + dy, c);
    art(x + s / 2, y - s / 2, h - 0.5, HEAD, pal, EDGE, 2.6);
  }
  function over(t) {
    for (const dx of [-72, 0, 72]) {
      cloud(wrap(t + 10, 72) + dx, 20, [[-4, 0, 3.4], [1, -2, 4.4], [6, 0, 3]]);
      cloud(wrap(t + 46, 72) + dx, 29, [[-3, 0, 2.6], [1, -1, 3.4], [5, 0, 2.2]]);
    }
    // 風車の羽根
    const hub = scr(-10.6, -10.6, 14), turn = t / 72 * Math.PI * 2;
    for (let b = 0; b < 4; b++) {
      const a = turn + b * Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a);
      for (let r = 2; r <= 10; r++) {
        const px = hub[0] + cx * r + 0.5, py = hub[1] + cy * r + 0.5;
        put(px, py, RAMPS[wood][1]);
        if (r > 3) { put(px - cy, py + cx, RAMPS[blade][3]); put(px - cy * 2, py + cx * 2, RAMPS[blade][2]); }
      }
    }
    twinkle(hub[0], hub[1], 1, 0, RAMPS[roof][2]);
    const field = [];
    ROWS.forEach((x, i) => {
      for (let j = 0; j < 5; j++) field.push([x, -10 + j * 6 + (i % 2) * 2.4, i % 3, i, j]);
    });
    field.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    for (const [x, y, kind, i, j] of field) {
      const s = Math.round(wave(t, 36, -(x + y) * 0.2) * 1.05);
      tulip(x, y, kind, 6 + ((i * 3 + j) % 3), s);
    }
    // ちょうちょ
    const bx = 46 + Math.round(wave(t, 72) * 14), by = 33 + Math.round(wave(t, 36, 1) * 5), open = wave(t, 6) > 0;
    const wing = open ? ["aa.aa", "abkba", ".bkb.", "..k.."] : [".a.a.", ".bkb.", ".bkb.", "..k.."];
    const pal = { a: hex("#ffd860"), b: hex("#ff8a28"), k: EDGE };
    wing.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(bx + i - 2, by + j - 2, pal[row[i]]); });
    for (let i = 0; i < 4; i++) {
      const a = wrap(t + i * 18, 72) / 72;
      put(14 + i * 14 + a * 16, 30 + (i % 2) * 7 + wave(t, 18, i) * 3 + a * 8, HEADS[2][i % 2 ? "a" : "b"]);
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
return bg_spring_flowers_iso;
},
function(){
const bg_japanese_shrine_iso = (() => {
  // 夕暮れの神社参道　12fps・48コマ（2:1アイソメ立体）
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

  const sky = ["#ffc676", "#ff985c", "#e0685e", "#a84c6e", "#6e3c72", "#463066"].map(tone);
  const ridge1 = tone("#4a2a56"), ridge2 = tone("#33204a");
  const rim = ramp("#7a4a6a", 0.35), grass = ramp("#3e5444", 0.35), grassL = ramp("#56684a", 0.35), soil = ramp("#4a3040", 0.35);
  const stone = ramp("#a89aa8", 0.34), stoneD = ramp("#7a6a84", 0.34), seam = ramp("#55445e", 0.3);
  const red = ramp("#e0482e", 0.38), black = ramp("#3a2838", 0.3), plate = ramp("#e8b84a", 0.4);
  const leaf = ramp("#2e4a46", 0.4), leafL = ramp("#466250", 0.38), maple = ramp("#c85030", 0.4), trunk = ramp("#4a2e34", 0.4);
  const fire = flat("#ffd860"), fireHot = flat("#fff4b8"), fireDim = flat("#ffaa3c");
  const warm = tones(["#4a2a34", "#7a4448", "#a8684c", "#cc8c58", "#eeb870"]);
  const STAR = hex("#ffeec0"), LEAF = hex("#ff8a38"), LEAF2 = hex("#c83c30"), FLY = hex("#ffe880"), GOLD = hex("#d89028");
  const SKYSET = [];
  sky.forEach(m => SKYSET[m] = true);
  const LAMPS = [[11.5, 11], [-11.5, 11], [12, -4], [-12, -4]];

  function torii(yk, h, half) {
    for (const s of [-1, 1]) {
      cyl(s * half, yk, 0, 2.4, 2.2, 2, black, { e: 1 });
      cyl(s * half, yk, 2.4, h, 1.55, 1.35, red, { e: 1.2 });
    }
    box(-half - 2.5, half + 2.5, yk - 0.9, yk + 0.9, h - 5.6, h - 3.6, red, { e: 1.2 });
    box(-1.2, 1.2, yk - 0.6, yk + 1.1, h - 3.6, h, (x, y, z, nx, ny) => ny > 0.9 && Math.abs(x) < 0.8 && z > h - 3 && z < h - 0.6 ? plate : black, { e: 1 });
    group(() => {
      box(-half - 3, half + 3, yk - 1.3, yk + 1.3, h, h + 1.8, red);
      box(-half - 3.6, half + 3.6, yk - 1.6, yk + 1.6, h + 1.8, h + 3.2, black);
      for (const s of [-1, 1]) rbox([s * (half + 3.8), yk, h + 3], [1.8, 1.55, 0.75], 0, 0, -s * 0.42, black);
    }, 1.2);
  }
  function lantern(x, y) {
    box(x - 2.2, x + 2.2, y - 2.2, y + 2.2, 0, 1.4, stoneD, { e: 1 });
    box(x - 0.9, x + 0.9, y - 0.9, y + 0.9, 1.4, 4, stone, { e: 1 });
    box(x - 2.4, x + 2.4, y - 2.4, y + 2.4, 4, 5.2, stone, { e: 1 });
    // 火袋は参道側の左面にだけ灯り窓を開ける
    box(x - 2.1, x + 2.1, y - 2.1, y + 2.1, 5.2, 9.8, (px, py, z, nx, ny, nz) => {
      if (ny > 0.9 && Math.abs(px - x) < 1.55 && z > 5.9 && z < 9.2) return z < 7.4 ? fireHot : fire;
      return fix(nz > 0.9 || ny > 0.9 ? stone : stoneD, ny > 0.9 ? 2 : nx > 0.9 ? 2 : 3);
    }, { e: 1 });
    poly3([[1, 0, 1.15, x + 14.6], [-1, 0, 1.15, 14.6 - x], [0, 1, 1.15, y + 14.6], [0, -1, 1.15, 14.6 - y], [0, 0, -1, -9.8], [0, 0, 1, 12]],
      [x - 3.4, x + 3.4, y - 3.4, y + 3.4, 9.8, 12], (px, py, z, nx, ny, nz) => fix(z < 10.5 ? stoneD : stone, nz > 0.9 ? 4 : ny > 0.5 ? 3 : 1), { e: 1 });
    ell(x, y, 13, 1, 1, 1.2, stone, { e: 1 });
  }
  function build() {
    stage((x, y) => {
      if (Math.abs(x) < 6.2) {
        const row = Math.floor((y + 40) / 5.5), a = (y + 40) / 5.5 - row, mid = (row % 2) * 2.4 - 1.2;
        if (a < 0.17 || Math.abs(x - mid) < 0.5 || Math.abs(x) > 5.4) return fix(seam, 3);
        return fix(noise(row, x > mid ? 1 : 0) < 0.45 ? stoneD : stone, noise(x * 1.6, y * 1.6) < 0.08 ? 2 : 3);
      }
      const n = noise(x * 1.2, y * 1.2);
      return fix(n < 0.18 ? grassL : grass, n > 0.84 ? 2 : 3);
    }, (x, y, z, left) => fix(z > -1.4 - noise((left ? x : y) / 1.5, 4) * 1.5 ? (left && Math.abs(x) < 6.2 ? stoneD : grass) : soil, left ? 2 : 1), (s, z, sx, sy) => {
      // 杉木立の影絵と夕空
      const tip = (period, base, amp, off) => base + Math.max(0, 1 - Math.abs(((s + off) % period) / period - 0.5) * 2.2) * amp;
      if (z < tip(7, 7, 8, 2)) return ridge2;
      if (z < tip(11, 10, 9, 6)) return ridge1;
      return band(sky, [14, 18, 21, 24, 27], z, sx, sy);
    }, rim);
    alive(grass, grassL, stone, stoneD);
    torii(-12.5, 18, 7);
    torii(3, 23, 8.2);
    for (const [x, y] of LAMPS) lantern(x, y);
  }
  function dyn(t) {
    const s = wave(t, 24) * 0.6;
    for (const [x, y, z, m, k] of [[-13, -13, 18, leaf, 1], [-14, 1, 16, maple, -1], [2, -13.5, 17, maple, 1], [14, -12.5, 14, leafL, -1]]) {
      cyl(x, y, 0, z - 3, 1.5, 1.1, trunk, { e: 1 });
      group(() => {
        ell(x + s * k, y - s * k, z, 4.2, 4.2, 4, speckle(m, 1.4, 0.2, 0.2));
        ell(x + 2 + s * k * 1.5, y - 1 - s * k * 1.5, z - 3, 2.8, 2.8, 2.4, speckle(m, 1.4, 0.2, 0.2));
        ell(x - s * k, y + s * k, z + 3.6, 2.8, 2.8, 3, speckle(m, 1.4, 0.25, 0.15));
      }, 2.2);
    }
  }
  function fx(t, m, x, y, z, level) {
    if (z < -0.1 || z > 0.1) return 0;
    for (let i = 0; i < 4; i++) {
      const [lx, ly] = LAMPS[i], d = Math.hypot(x - lx, y - ly), r = 4.8 + wave(t, 12, i * 2) * 0.6 + wave(t, 16, i) * 0.4;
      if (d < r - 1.2) return RAMPS[warm][3];
      if (d < r && (Math.floor(x) + Math.floor(y)) % 2) return RAMPS[warm][2];
    }
    return 0;
  }
  function over(t) {
    LAMPS.forEach(([x, y], i) => {
      const flick = wave(t, 8, i * 1.9) + wave(t, 12, i);
      const p = scr(x + (flick > 0.5 ? 0.5 : -0.5), y + 2.2, 7.2);
      if (!seen(p[0], p[1], x + y + 14)) return;
      put(p[0], p[1], flick > -0.6 ? WHITE : RAMPS[fireDim][2]);
      if (flick > 0.5) put(p[0], p[1] - 1, WHITE);
    });
    for (const [x, y, at] of [[27, 12, 0], [52, 10, 20], [62, 17, 34], [16, 21, 12]]) {
      if (!SKYSET[G.mt[y * S + x]]) continue;
      const k = wrap(t - at, 48);
      if (k < 10) twinkle(x, y, k > 2 && k < 7 ? 1 : 0, 0, STAR);
      else put(x, y, STAR);
    }
    for (let i = 0; i < 7; i++) {
      const a = wrap(t + i * 48 / 7, 48) / 48;
      const px = 13 + i * 9 + wave(t, 24, i * 2.2) * 2.8, py = 24 + (i % 3) * 4 + a * 34;
      if (a > 0.92) continue;
      const flip = (t + i * 5) % 12 < 6;
      put(px, py, LEAF); put(px + 1, py, flip ? LEAF : LEAF2); put(px + (flip ? 0 : 1), py + 1, LEAF2);
    }
    for (let i = 0; i < 4; i++) {
      if (wave(t, 16, i * 2.4) < -0.2) continue;
      put([17, 61, 25, 56][i] + wave(t, 48, i) * 3, [52, 49, 63, 61][i] + wave(t, 24, i) * 2, FLY);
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
return bg_japanese_shrine_iso;
}
]);
