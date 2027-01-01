window.pixelBatch("9931-hi",[
function(){
const street_coin_locker_hi = (() => {
  // 駅のコインロッカー　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const BLUE = R("#235a86", "#3079aa", "#4a9bc8", "#72bde0", "#a2daf2", "#d4f2fd");
  const STEEL = R("#55587a", "#8588a6", "#b4b7cd", "#dcdeea", "#ffffff");
  const BRASS = R("#7a4a08", "#b8780c", "#e8aa1c", "#ffd640", "#fff3a0");
  const COLS = [22, 59, 96], ROWS = [36, 85];
  const USE = 1, UROW = 0;
  function door(x, y, used, k) {
    part(() => rect(x, y, 35, 46, lin(x + 4, y - 4, x + 28, y + 52, [BLUE[10], BLUE[8], BLUE[7], BLUE[5], BLUE[4]], grain)), "#17405f");
    rect(x + 1, y + 1, 33, 1, "#e9faff"); rect(x + 1, y + 1, 1, 43, "#c4ecfc");
    rect(x + 1, y + 44, 33, 1, "#2a6894"); rect(x + 33, y + 2, 1, 43, "#2a6894");
    // 通気スリット
    for (let j = 0; j < 3; j++) { rect(x + 8, y + 5 + j * 4, 19, 2, "#235a86"); rect(x + 8, y + 7 + j * 4, 19, 1, "#d4f2fd"); }
    // 番号札（点の数で区別）
    part(() => rrect(x + 4, y + 19, 13, 8, 1, lin(x + 4, y + 18, x + 17, y + 28, STEEL.slice(3).reverse())), "#235a86");
    for (let d = 0; d <= k % 3; d++) rect(x + 6 + d * 3, y + 22, 2, 2, "#33456a");
    // 取っ手
    part(() => rrect(x + 27, y + 20, 5, 17, 2, cylx(x + 26, x + 33, STEEL)), "#17405f", 1);
    // 硬貨投入口と鍵穴の座
    part(() => rrect(x + 7, y + 30, 16, 13, 3, lin(x + 7, y + 28, x + 23, y + 45, STEEL.slice().reverse(), brush)), "#235a86");
    rect(x + 10, y + 32, 2, 6, "#1c2038");
    part(() => ell(x + 17.5, y + 36, 3.6, 3.6, ball(x + 16, y + 35, 5, 5, STEEL)), "#3d4a72");
    rect(x + 17, y + 34, 1, 5, "#1c2038");
    // 使用中ランプの台
    part(() => ell(x + 26.5, y + 40.5, 3, 3, used ? C("#ff3048") : C("#3ac878")), "#17405f");
    put(x + 25, y + 39, used ? "#ffd0d6" : "#d0ffe4");
  }
  let base = null;
  function buildBase() {
    return layer(() => {
      // 脚
      for (const x of [22, 69, 122]) {
        part(() => rect(x, 134, 11, 11, cylx(x - 1, x + 12, R("#1c2038", "#33395a", "#5a6288", "#8c94b8"))));
        part(() => rrect(x - 1, 143, 13, 4, 1, C("#33395a")));
      }
      // 天面と側面
      part(() => poly([[18, 33], [31, 19], [148, 19], [134, 33]], lin(50, 15, 90, 38, [BLUE[10], BLUE[9], BLUE[8], BLUE[7]], grain)), "#17405f");
      part(() => poly([[134, 33], [148, 19], [148, 122], [134, 136]], lin(132, 40, 152, 120, [BLUE[5], BLUE[4], BLUE[2], BLUE[1]], grain)), "#17405f");
      for (let y = 52; y < 100; y += 8) { path([[138, y + 2], [144, y - 4]], "#174466", 2); path([[138, y + 4], [144, y - 2]], "#6fb6dc", 1); }
      path([[32, 20], [146, 20]], "#f2fdff", 1);
      // 本体の枠
      part(() => rrect(18, 32, 117, 104, 3, lin(30, 26, 120, 146, [BLUE[8], BLUE[6], BLUE[5], BLUE[3]], grain)), "#17405f");
      rect(20, 33, 113, 2, "#d4f2fd");
      rect(20, 132, 113, 3, "#235a86"); rect(20, 132, 113, 1, "#72bde0");
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) door(COLS[c], ROWS[r], r === UROW && c === USE, c + r * 3);
      // 扉の奥の仕切り影
      for (const x of [57, 94]) rect(x, 36, 2, 95, "#17405f");
      rect(22, 82, 109, 3, "#17405f"); rect(22, 83, 109, 1, "#4a9bc8");
    });
  }
  function scene(t, a) {
    base || (base = buildBase());
    blit(base);
    const dx = COLS[USE], dy = ROWS[UROW];
    // 使用中ランプ：赤く明滅して周りを照らす
    const glow = (1 - Math.cos(a * 2)) / 2;
    part(() => ell(dx + 17.5, dy - 1, 7.5, 7, ball(dx + 15, dy - 4, 10, 10, glow > 0.45 ? R("#a80c24", "#ee1f36", "#ff5a64", "#ffc0bc") : R("#6a0818", "#a81428", "#d83044", "#f8848c"))), "#2a1020", 2);
    rect(dx + 13, dy - 5, 3, 3, "#ffffff");
    part(() => rect(dx + 11, dy + 5, 14, 3, cylx(dx + 10, dx + 26, STEEL)), "#2a1020");
    if (glow > 0.3) {
      const rad = 9 + glow * 8;
      for (let y = dy - 19; y <= dy + 18; y++) {
        for (let x = dx; x <= dx + 36; x++) {
          const d = Math.hypot(x + 0.5 - dx - 17.5, y + 0.5 - dy + 1), i = y * N + x;
          if (d < 9 || d > rad || !cur[i] || cur[i] === INK || ((x + y) & 1)) continue;
          cur[i] = mix(cur[i], C("#ff5868"), 0.75 * glow);
        }
      }
      for (let k = 0; k < 5; k++) {
        const q = -Math.PI + k * Math.PI / 4;
        path([[dx + 17 + Math.cos(q) * 10, dy - 1 + Math.sin(q) * 10], [dx + 17 + Math.cos(q) * (11 + glow * 4), dy - 1 + Math.sin(q) * (11 + glow * 4)]], "#ff4a5c", 2);
      }
    }
    // 鍵と札（鍵穴を支点に揺れる）
    const kx = dx + 17.5, ky = dy + 36, q = 0.34 * Math.sin(a * 2);
    const at = (u, v) => [kx + u * Math.cos(q) - v * Math.sin(q), ky + u * Math.sin(q) + v * Math.cos(q)];
    part(() => {
      for (let an = 0; an < TAU; an += 0.16) { const p = at(Math.cos(an) * 4.4, 9 + Math.sin(an) * 4.4); cap(p[0], p[1], p[0], p[1], 1.3, 1.3, C("#c3c6da")); }
    }, "#2a2c46", 2);
    part(() => poly([at(-7.5, 13), at(7.5, 13), at(9, 17), at(9, 33), at(6, 36), at(-6, 36), at(-9, 33), at(-9, 17)], lin(kx - 8, ky + 10, kx + 8, ky + 38, [BRASS[8], BRASS[7], BRASS[5], BRASS[3], BRASS[2]])), "#5a3406", 3);
    const hole = at(0, 16.5), mid = at(0, 26);
    ell(hole[0], hole[1], 1.8, 1.8, C("#5a3406"));
    ell(mid[0], mid[1], 5, 5, C("#fff6d8"));
    part(() => ell(mid[0], mid[1], 2.4, 2.4, C("#e8384c")), 0);
    path([at(-7, 18), at(-7, 31)], "#fff7c0", 1);
    // 鍵の頭
    part(() => ell(kx, ky + 1, 5.4, 5.4, ball(kx - 2, ky - 1, 7, 7, BRASS)), "#5a3406", 2);
    ell(kx, ky + 1, 1.8, 1.8, C("#6a3c08"));
    // 扉を渡る光
    shine(18, 20, 148, 136, -30 + t * 7, 12, 0.5);
    outline();
    twinkle(t, 18, 133, 25, 7, "#8fdcff");
    twinkle(t, 2, 27, 40, 5, "#8fdcff");
    twinkle(t, 34, dx + 26, dy + 52, 5, "#ffd84a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_coin_locker_hi;
},
function(){
const street_park_fountain_hi = (() => {
  // 公園の丸い噴水　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const ROCK = R("#6c6c8c", "#8e8eac", "#b0b0c8", "#d0d0e0", "#ebebf4", "#ffffff");
  const WATER = R("#16508e", "#1e6cb4", "#2c8cd4", "#48aeea", "#78cef6", "#b4e8fd");
  const FOAM = ["#ffffff", "#d6f4ff", "#9ce0ff", "#5cc0f6"];
  const CX = 82, CY = 110;
  let base = null;
  function buildBase() {
    return layer(() => {
      // 外周の石壁（石を積んだ目地つき）
      part(() => {
        for (let x = CX - 68; x < CX + 68; x++) {
          const u = (x + 0.5 - CX) / 68, s = Math.sqrt(Math.max(0, 1 - u * u));
          const top = Math.round(CY + 22 * s), ang = Math.asin(Math.max(-1, Math.min(1, u))) * 68;
          for (let y = CY; y < top + 17; y++) {
            const row = y - top < 9 ? 0 : 1;
            const joint = ((Math.floor(ang + 200 + row * 11) % 22) === 0 && y > top) || y === top + 9;
            const v = 0.7 - u * 0.42 - (u < -0.8 ? (-0.8 - u) * 1.6 : 0) - row * 0.08 + stone(x, y);
            put(x, y, joint ? C("#77779a") : y >= top + 15 ? C("#6c6c8c") : tone(ROCK.slice(0, 9), v, x, y));
          }
        }
      }, "#3c3a5a");
      // 縁石
      part(() => ell(CX, CY, 69, 23, lin(40, 86, 124, 136, ROCK.slice(3).reverse(), stone)), "#4a486a");
      for (let k = 0; k < 16; k++) {
        const q = k * TAU / 16 + 0.18;
        path([[CX + Math.cos(q) * 59, CY + Math.sin(q) * 18], [CX + Math.cos(q) * 68, CY + Math.sin(q) * 22]], "#8e8eac", 1);
      }
      // 水盤
      part(() => ell(CX, CY, 58, 17, lin(CX, CY - 20, CX, CY + 17, WATER.slice(0, 10), grain)), "#54547a");
      for (let y = CY - 17; y < CY - 9; y++) for (let x = CX - 55; x < CX + 55; x++) {
        const i = y * N + x, d = ((x + 0.5 - CX) / 58) ** 2 + ((y + 0.5 - CY) / 17) ** 2;
        if (d <= 1 && ((x + 0.5 - CX) / 58) ** 2 + ((y - 4.5 - CY) / 17) ** 2 > 1) cur[i] = C("#124074");
      }
    });
  }
  let pillar = null;
  function buildPillar() {
    return layer(() => {
      // 中央の台座と柱
      part(() => ell(CX, CY + 5, 20, 7, ball(CX - 5, CY + 2, 24, 10, ROCK)), "#3c3a5a");
      part(() => poly([[CX - 11, 78], [CX + 11, 78], [CX + 8, 88], [CX + 10, 106], [CX + 14, 112], [CX - 14, 112], [CX - 10, 106], [CX - 8, 88]], cylx(CX - 14, CX + 14, ROCK, stone)), "#3c3a5a", 2);
      rect(CX - 9, 88, 18, 2, "#8e8eac"); rect(CX - 10, 104, 20, 2, "#8e8eac"); rect(CX - 8, 90, 16, 1, "#ffffff");
      // 上の水盤
      part(() => {
        for (let x = CX - 27; x < CX + 27; x++) {
          const u = (x + 0.5 - CX) / 27, s = Math.sqrt(Math.max(0, 1 - u * u));
          for (let y = 70; y < Math.round(72 + 11 * s); y++) put(x, y, tone(ROCK.slice(0, 9), 0.74 - u * 0.5 - (y - 70) / 40 + stone(x, y), x, y));
        }
      }, "#3c3a5a", 2);
      part(() => ell(CX, 70, 27, 7, lin(CX - 22, 62, CX + 20, 80, ROCK.slice(3).reverse())), "#4a486a");
      part(() => ell(CX, 70, 22, 4.6, lin(CX, 64, CX, 76, WATER.slice(3))), "#54547a");
    });
  }
  // 弧を描く水の柱
  function jet(p0, p1, p2, t, wide) {
    const pts = bez(p0, p1, p2, 40);
    part(() => {
      for (let i = 0; i < pts.length; i++) {
        const u = i / 40, ph = (((i - t * 2) % 8) + 8) % 8;
        const r = (wide * (1 - u * 0.45)) / 2;
        if (u > 0.82 && ph > 4) continue;
        cap(pts[i][0], pts[i][1], pts[i][0], pts[i][1], r, r, C(ph < 2 ? FOAM[0] : ph < 4 ? FOAM[1] : ph < 6 ? FOAM[2] : FOAM[3]));
      }
    }, "#1c66a8");
    // 弾け飛ぶ粒
    for (let k = 0; k < 4; k++) {
      const u = ((t * 2 + k * 12) % 48) / 48, i = Math.round((0.28 + u * 0.66) * 40);
      const x = Math.round(pts[i][0] + Math.sin(k * 4 + u * 5) * 4), y = Math.round(pts[i][1] - 5 + k % 2 * 10);
      part(() => rect(x, y, 2, 2, "#e4f8ff"), "#2a7cc0");
    }
  }
  function splash(x, y, t, off) {
    const q = (t + off) % 12;
    const h = Math.sin((q + 0.5) / 12 * Math.PI);
    part(() => {
      ell(x, y + 1, 4 + q * 0.35, 1.8, C("#e4f8ff"));
      for (const s of [-1, 0, 1]) {
        const px = x + s * (2 + q * 0.75), py = y - h * (s ? 8 : 11);
        cap(px, py, px, py, 1.4, 1.4, C(s ? "#c4eeff" : "#ffffff"));
      }
    }, "#2a7cc0");
  }
  function scene(t, a) {
    base || (base = buildBase());
    pillar || (pillar = buildPillar());
    blit(base);
    // 水面の波紋ときらめき
    const inPool = (x, y) => ((x - CX) / 56) ** 2 + ((y - CY) / 15.5) ** 2 <= 1;
    const spots = [[34, 108], [130, 108], [56, 120], [108, 120], [60, 100], [104, 100]];
    spots.forEach((s, k) => {
      for (let n = 0; n < 2; n++) {
        const p = ((t + k * 7 + n * 12) % 24) / 24, r = 4 + p * 13;
        for (let q = 0; q < TAU; q += 0.09) {
          const x = Math.round(s[0] + Math.cos(q) * r), y = Math.round(s[1] + Math.sin(q) * r * 0.32);
          if (inPool(x, y)) put(x, y, p < 0.35 ? "#d6f4ff" : p < 0.7 ? "#8cd4f8" : "#5cb4ec");
        }
      }
    });
    for (let k = 0; k < 14; k++) {
      const x = CX - 48 + Math.floor(hash(k, 3) * 96), y = CY - 8 + Math.floor(hash(k, 9) * 20);
      if (inPool(x, y) && (t + k * 5) % 24 < 9) rect(x + Math.round(Math.sin(a * 2 + k) * 2), y, 4, 1, "#b4e8fd");
    }
    // 奥の水柱
    jet([CX - 3, 44], [50, 20], [45, 100], t + 3, 4);
    jet([CX + 3, 44], [114, 20], [119, 100], t + 3, 4);
    blit(pillar);
    // 上の水盤からこぼれる水
    for (const [x, len] of [[CX - 24, 26], [CX + 22, 28], [CX - 12, 22]]) {
      part(() => {
        for (let j = 0; j < len; j++) {
          const ph = (((j - t * 2) % 8) + 8) % 8;
          rect(x + (j < 3 ? (x < CX ? 2 : 0) : 0), 75 + j, 2, 1, FOAM[ph >> 1]);
        }
      }, "#2a7cc0");
    }
    // 中央の噴き上げ
    const bob = Math.round(2 * Math.sin(a * 4));
    part(() => {
      for (let y = 30 + bob; y < 70; y++) {
        const w = 3 + Math.round((y - 30) / 16), ph = (((y + t * 3) % 9) + 9) % 9;
        for (let x = CX - w; x < CX + w; x++) {
          const edge = Math.abs(x + 0.5 - CX) / w;
          put(x, y, FOAM[edge > 0.65 ? 3 : ph < 3 ? 0 : ph < 6 ? 1 : 2]);
        }
      }
      ell(CX, 29 + bob, 7, 6, ball(CX - 2, 27 + bob, 10, 9, R("#5cc0f6", "#9ce0ff", "#d6f4ff", "#ffffff")));
      ell(CX - 6, 33 + bob, 3.4, 3, C("#d6f4ff"));
      ell(CX + 7, 34 + bob, 3, 2.8, C("#9ce0ff"));
    }, "#1c66a8");
    for (let k = 0; k < 8; k++) {
      const p = ((t + k * 6) % 24) / 24, s = k % 2 ? 1 : -1;
      const x = Math.round(CX + s * (6 + p * (10 + (k % 4) * 4))), y = Math.round(28 - 20 * p + 40 * p * p);
      part(() => rect(x - 1, y - 1, 2, 3, "#e4f8ff"), "#2a7cc0");
    }
    // 手前の水柱
    jet([CX - 7, 66], [36, 30], [29, 108], t, 6);
    jet([CX + 7, 66], [128, 30], [135, 108], t, 6);
    splash(29, 108, t, 0); splash(135, 108, t, 6); splash(46, 101, t, 3); splash(118, 101, t, 9);
    splash(CX - 24, 101, t, 4); splash(CX + 23, 103, t, 10);
    outline();
    twinkle(t, 8, 131, 34, 7, "#8fdcff");
    twinkle(t, 26, 35, 42, 6, "#8fdcff");
    twinkle(t, 40, CX + 10, 18, 5, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_park_fountain_hi;
},
function(){
const street_road_sign_stop_hi = (() => {
  // 赤い八角標識　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const RED = R("#6c0a1c", "#981024", "#c4182a", "#e62c34", "#fa5246", "#ff8a6c");
  const WHITES = R("#a8a8c4", "#d0d0e0", "#eeeef6", "#ffffff");
  const STEEL = R("#4a4c6a", "#73769a", "#a2a5bf", "#d0d2e0", "#f4f5fa", "#ffffff");
  const CX = 82, CY = 60;
  function octa(r, dx = 0, dy = 0) {
    const p = [];
    for (let k = 0; k < 8; k++) {
      const q = Math.PI / 8 + k * Math.PI / 4;
      p.push([CX + dx + Math.cos(q) * r, CY + dy + Math.sin(q) * r]);
    }
    return p;
  }
  let base = null;
  function buildBase() {
    return layer(() => {
      // 植え込みの地面とコンクリート基礎
      part(() => ell(CX, 145, 40, 6.5, lin(44, 138, 110, 152, R("#8a5a32", "#6e4224", "#4e2c18"), stone)), "#2a160c");
      part(() => { rect(CX - 14, 136, 28, 9, cylx(CX - 16, CX + 16, STEEL.slice(0, 8), stone)); ell(CX, 145, 14, 3, cylx(CX - 16, CX + 16, STEEL.slice(0, 7), stone)); }, "#35364f");
      part(() => ell(CX, 136, 14, 3.4, lin(CX - 14, 132, CX + 12, 140, STEEL.slice(4).reverse())), "#55577a");
      // 支柱
      part(() => rect(CX - 5, 96, 11, 40, cylx(CX - 6, CX + 7, STEEL)), "#35364f");
      for (const y of [112, 118]) { part(() => rect(CX - 7, y, 15, 4, cylx(CX - 8, CX + 9, STEEL)), "#35364f"); }
      // 板の厚み
      part(() => poly(octa(51, 4, 3), lin(40, 20, 130, 110, R("#b4b6cc", "#8a8ca8", "#5c5e7c"))), "#2a2038", 3);
      // 銀の縁 → 白い帯 → 赤い面
      part(() => poly(octa(51), lin(44, 24, 122, 100, STEEL.slice(3).reverse())), "#2a2038");
      part(() => poly(octa(47.5), lin(50, 22, 112, 102, WHITES.slice(0).reverse(), grain)), "#8a8ca8");
      part(() => poly(octa(39.5), (x, y) => {
        const u = (x + 0.5 - CX) / 39, v = (y + 0.5 - CY) / 39;
        const hx = Math.floor(x / 4 + ((Math.floor(y / 4) & 1) ? 0.5 : 0));
        const cell = (x + ((y >> 2) & 1) * 2) % 4 === 0 || y % 4 === 0 ? -0.045 : hash(hx, y >> 2) > 0.86 ? 0.07 : 0;
        return tone(RED, 0.6 - u * 0.22 - v * 0.34 + cell, x, y);
      }), "#7a1020");
      path([octa(38)[4], octa(38)[5], octa(38)[6]], "#ff9a84", 1);
      // 上下の固定ボルト
      for (const y of [CY - 31, CY + 31]) {
        part(() => ell(CX, y, 4.2, 4.2, ball(CX - 2, y - 2, 6, 6, STEEL)), "#5c0a18", 1);
        path([[CX - 2, y], [CX + 2, y]], "#55577a", 1);
      }
      // 草と小花
      const tuft = (x, y, s) => part(() => {
        for (let k = -3; k <= 3; k++) cap(x + k * 1.8, y, x + k * 3.6, y - s + Math.abs(k) * 2.2, 1.7, 0.4, C(["#2c7c3c", "#43a24a", "#6ccc56"][(k + 3) % 3]));
      }, "#18442a");
      tuft(52, 146, 15); tuft(66, 148, 9); tuft(111, 146, 14); tuft(98, 148, 8);
      for (const [x, y, c] of [[49, 136, "#ffffff"], [115, 135, "#ffe04a"], [104, 142, "#ff8ab4"], [62, 142, "#ffe04a"]]) {
        part(() => { ell(x - 2, y, 2, 1.8, C(c)); ell(x + 2, y, 2, 1.8, C(c)); ell(x, y - 2, 1.8, 2, C(c)); ell(x, y + 2, 1.8, 2, C(c)); }, "#5a3a52");
        rect(x - 1, y - 1, 2, 2, "#f08a1c");
      }
    });
  }
  function scene(t, a) {
    base || (base = buildBase());
    blit(base);
    // 斜めに滑る光沢
    const face = octa(50.5);
    const on = (x, y) => inside(face, x, y);
    const pos = -6 + t * 5;
    shine(30, 10, 134, 110, pos, 17, 0.5, on);
    shine(30, 10, 134, 110, pos + 23, 6, 0.38, on);
    // 縁を回る小さな光
    const edge = octa(49.5);
    const q = t / 48 * 8, k = Math.floor(q), f = q - k;
    const p = edge[(k + 4) % 8], n = edge[(k + 5) % 8];
    outline();
    spark(p[0] + (n[0] - p[0]) * f, p[1] + (n[1] - p[1]) * f, 4 + Math.round(1.6 * Math.sin(a * 4)), "#ffd84a");
    twinkle(t, 10, 128, 22, 7, "#8fdcff");
    twinkle(t, 30, 38, 112, 5, "#ffd84a");
    // 飛んでくる蝶
    const bx = Math.round(122 + 12 * Math.sin(a)), by = Math.round(122 + 8 * Math.sin(a * 2));
    const open = Math.floor(t / 3) % 2 === 0;
    const w = open ? 5 : 2;
    part(() => {
      ell(bx - w * 0.8, by - 2, w, 4, C("#ffb02e")); ell(bx + w * 0.8, by - 2, w, 4, C("#ffb02e"));
      ell(bx - w * 0.6, by + 3, w * 0.7, 2.6, C("#ff7a2a")); ell(bx + w * 0.6, by + 3, w * 0.7, 2.6, C("#ff7a2a"));
      rect(bx - 1, by - 4, 2, 10, "#3a2240");
    }, "#3a2240");
    if (open) { put(bx - 5, by - 3, "#fff4b0"); put(bx + 4, by - 3, "#fff4b0"); }
    put(bx - 2, by - 6, "#3a2240"); put(bx + 1, by - 6, "#3a2240");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_road_sign_stop_hi;
},
function(){
const street_mailbox_home_hi = (() => {
  // 家の赤い郵便受け　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const RED = R("#5c0818", "#860e22", "#b4162a", "#da2a32", "#f44c42", "#ff8a6e");
  const PAINT = R("#8c86a8", "#b4b0cc", "#d6d4e6", "#eeedf6", "#ffffff");
  const TIN = R("#5a5c7a", "#8a8ca8", "#c0c2d4", "#eceef6", "#ffffff");
  // 正面（アーチ形）の外形
  function arch(dx, dy, inset) {
    const p = [[26 + dx + inset, 96 + dy - inset]];
    for (let i = 0; i <= 20; i++) {
      const q = Math.PI + i / 20 * Math.PI;
      p.push([51 + dx + Math.cos(q) * (25 - inset), 68 + dy + Math.sin(q) * (24 - inset)]);
    }
    p.push([76 + dx - inset, 96 + dy - inset]);
    return p;
  }
  let base = null;
  function buildBase() {
    return layer(() => {
      // 地面
      part(() => ell(84, 145, 56, 7, lin(30, 138, 130, 154, R("#8ed05a", "#5cb048", "#34843a", "#205c30"), stone)), "#16402a");
      // 白い木の柱と支え
      const wd = (x, y) => wood(y, x) * 0.5;
      part(() => poly([[70, 100], [86, 100], [86, 146], [70, 146]], cylx(68, 90, PAINT, wd)), "#4a4668");
      part(() => poly([[86, 100], [93, 95], [93, 140], [86, 146]], lin(86, 96, 95, 140, PAINT.slice(0, 5).reverse(), wd)), "#4a4668");
      part(() => poly([[86, 125], [86, 134], [112, 108], [104, 106]], lin(90, 108, 106, 130, PAINT.slice().reverse(), wd)), "#4a4668", 2);
      part(() => poly([[46, 96], [102, 96], [112, 89], [112, 96], [102, 104], [46, 104]], lin(50, 94, 56, 108, PAINT.slice().reverse(), wd)), "#4a4668", 2);
      for (const [x, y] of [[74, 110], [74, 138], [96, 99]]) { rect(x, y, 2, 2, "#6c688c"); put(x, y, "#ffffff"); }
      // 郵便受け：胴（かまぼこ形）
      part(() => {
        for (let k = 62; k >= 0; k--) {
          const dx = k, dy = -Math.round(k * 0.22);
          poly(arch(dx, dy, 0), (x, y) => {
            const ny = (y - (68 - k * 0.22)) / 24, nx = (x - (51 + k)) / 25;
            let v = ny < 0 ? 0.62 - ny * 0.18 - Math.max(0, nx) * 0.34 + Math.max(0, -nx) * 0.1 : 0.62 - ny * 0.34 - Math.max(0, nx) * 0.22;
            if (ny < -0.62 && nx > -0.5 && nx < 0.25) v += 0.16;
            return tone(RED, v + grain(x, y), x, y);
          });
        }
      }, "#3c0612");
      // 胴の帯金と艶
      for (const k of [22, 48]) {
        const band = arch(k, -Math.round(k * 0.22), 0).slice(6, 20);
        path(band, "#a81426", 2);
        path(band.map(p => [p[0] + 2, p[1] + 1]), "#ff7a62", 1);
      }
      path([[54, 45], [110, 33]], "#ffb49c", 2);
      path([[62, 49], [86, 44]], "#ff9a80", 1);
      path([[77, 95], [136, 82]], "#8a0e22", 2);
      // 正面の扉
      part(() => poly(arch(0, 0, 0), lin(30, 44, 70, 104, RED.slice(3).reverse(), grain)), "#3c0612");
      part(() => poly(arch(0, 0, 4), ball(44, 64, 40, 44, RED.slice(1, 11), grain)), "#7a0c1e");
      // 投函口
      part(() => rrect(34, 64, 34, 8, 3, C("#2a0610")), "#ff7a62");
      // つまみ
      part(() => ell(51, 86, 5, 5, ball(49, 84, 7, 7, R("#8a5208", "#d89414", "#ffd640", "#fff4b0"))), "#5a2a06", 2);
      // 花
      const flower = (x, y, c) => {
        part(() => { for (let k = -1; k <= 1; k++) cap(x + k * 3, 147, x + k * 5, y + 5, 1.5, 0.5, C("#2c7c3c")); }, "#16402a");
        part(() => { for (let k = 0; k < 5; k++) ell(x + Math.cos(k * TAU / 5 - 1.57) * 3, y + Math.sin(k * TAU / 5 - 1.57) * 3, 2.6, 2.6, C(c)); }, "#5a2a4a");
        rect(x - 1, y - 1, 3, 3, "#ffd21e");
      };
      flower(42, 133, "#ff7ab0"); flower(57, 141, "#ffffff"); flower(108, 139, "#9a8cff"); flower(124, 136, "#ffffff");
      for (const [x, s] of [[32, 11], [99, 10], [134, 12]]) part(() => { for (let k = -2; k <= 2; k++) cap(x + k * 2, 148, x + k * 4, 148 - s + Math.abs(k) * 2, 1.6, 0.4, C(k & 1 ? "#34903c" : "#6ccc56")); }, "#16402a");
    });
  }
  function scene(t, a) {
    base || (base = buildBase());
    blit(base);
    // 封筒（投函口からのぞいて揺れる）
    const q = -0.2 + 0.09 * Math.sin(a * 2), ox = 50, oy = 68;
    const at = (u, v) => [ox + u * Math.cos(q) - v * Math.sin(q), oy + u * Math.sin(q) + v * Math.cos(q)];
    const env = [at(-36, -2), at(8, -2), at(8, 24), at(-36, 24)];
    part(() => poly(env, lin(16, 60, 56, 96, R("#ffffff", "#fbfbff", "#e6e6f4", "#c4c4de"), grain)), "#4a3a5c", 3);
    path([at(-36, -2), at(-14, 13), at(8, -2)], "#a4a2c4", 1);
    path([at(-36, 24), at(-20, 9)], "#c4c2dc", 1);
    // 切手と消印
    part(() => poly([at(-33, 15), at(-24, 15), at(-24, 22), at(-33, 22)], C("#3f86ee")), "#ffffff");
    const st = at(-28.5, 18.5);
    ell(st[0], st[1], 2, 2, C("#ffe04a"));
    for (let k = 0; k < 3; k++) path([at(-18, 16 + k * 3), at(-4, 16 + k * 3)], "#b4b2d0", 1);
    const seal = at(-14, 12.5);
    part(() => ell(seal[0], seal[1], 3.6, 3.6, ball(seal[0] - 1, seal[1] - 1, 5, 5, R("#8a0c24", "#e0283c", "#ff8a80"))), "#5c0818");
    // 投函口の上側の縁（封筒の付け根を隠す）
    part(() => rrect(36, 62, 31, 5, 2, lin(36, 60, 40, 69, [RED[9], RED[7], RED[5]])), "#3c0612");
    // 旗：上がって、また下がる
    const ease = v => v * v * (3 - 2 * v);
    const up = t < 8 ? 0 : t < 18 ? ease((t - 8) / 10) : t < 38 ? 1 : t < 46 ? 1 - ease((t - 38) / 8) : 0;
    const bounce = t >= 18 && t < 24 ? Math.sin((t - 18) * 1.6) * 0.09 * (24 - t) / 6 : 0;
    const ang = -0.22 + (-Math.PI / 2 + 0.22) * up + bounce;
    const fx = 104, fy = 76;
    const pt = (u, v) => [fx + u * Math.cos(ang) - v * Math.sin(ang), fy + u * Math.sin(ang) + v * Math.cos(ang)];
    part(() => poly([pt(0, -2.6), pt(42, -2.6), pt(42, 2.6), pt(0, 2.6)], lin(fx, fy - 20, fx + 30, fy + 10, TIN.slice().reverse())), "#33344e", 2);
    part(() => poly([pt(26, 2), pt(46, 2), pt(46, 17), pt(26, 17)], lin(fx, fy - 46, fx + 20, fy, [RED[10], RED[8], RED[6]])), "#3c0612", 2);
    path([pt(28, 4), pt(44, 4)], "#ffb49c", 1);
    part(() => ell(fx, fy, 5, 5, ball(fx - 2, fy - 2, 7, 7, TIN)), "#33344e");
    ell(fx, fy, 1.6, 1.6, C("#4a4c6a"));
    shine(26, 24, 142, 97, -20 + t * 6.5, 11, 0.42, (x, y) => y < 60 || x > 78);
    outline();
    twinkle(t, 20, 92, 36, 7, "#ffd84a");
    twinkle(t, 2, 36, 46, 5, "#ffd84a");
    twinkle(t, 34, 141, 64, 5, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_mailbox_home_hi;
},
function(){
const street_trash_park_hi = (() => {
  // 公園のくずかご　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const GREEN = R("#07291f", "#0d3d2c", "#14563a", "#1f7249", "#30915a", "#52b070", "#86d092");
  const LEAF = R("#1f6a2c", "#36903a", "#5cbc48", "#96e060", "#d2f88a");
  const CX = 82;
  let base = null;
  function buildBase() {
    return layer(() => {
      part(() => ell(CX, 143, 56, 8, lin(CX - 50, 134, CX + 40, 154, R("#c0c2d0", "#a4a6b8", "#84869c"), stone)), "#44445e");
      // 足元の台輪
      part(() => { rect(CX - 43, 132, 86, 9, cylx(CX - 46, CX + 46, GREEN.slice(0, 9))); ell(CX, 141, 43, 5, cylx(CX - 46, CX + 46, GREEN.slice(0, 7))); }, "#041a14");
      // 胴：縦の板が丸く並ぶ
      part(() => {
        for (let x = CX - 40; x < CX + 40; x++) {
          const u = (x + 0.5 - CX) / 40, ang = Math.asin(u);
          const s = ((ang / (Math.PI / 13) + 100.5) % 1);
          const low = Math.round(132 + 5 * Math.sqrt(1 - u * u));
          for (let y = 62; y < low; y++) {
            let v = Math.max(0, Math.cos((u + 0.34) * 1.25)) * 0.86;
            v += s < 0.14 ? -0.34 : s < 0.28 ? 0.18 : s > 0.88 ? -0.12 : 0.03;
            put(x, y, tone(GREEN, v + grain(x, y), x, y));
          }
        }
      }, "#041a14");
      // 締め金の帯
      for (const y of [66, 123]) {
        part(() => {
          for (let x = CX - 42; x < CX + 42; x++) {
            const u = (x + 0.5 - CX) / 42, drop = Math.round(5 * Math.sqrt(1 - u * u));
            for (let j = 0; j < 7; j++) put(x, y + drop + j - 2, j === 0 ? C("#a8e4b0") : tone(GREEN, Math.max(0, Math.cos((u + 0.34) * 1.25)) - j * 0.05 + 0.1, x, y + j));
          }
        }, "#041a14", 2);
        for (const x of [-28, 0, 28]) { const u = x / 42, yy = y + Math.round(5 * Math.sqrt(1 - u * u)); rect(CX + x - 1, yy, 2, 2, "#d8f4d8"); put(CX + x, yy + 1, "#14563a"); }
      }
      // 丸い屋根
      part(() => {
        for (let y = 24; y < 63; y++) {
          const v = (y + 0.5 - 63) / 39, w = 45 * Math.sqrt(Math.max(0, 1 - v * v * 0.96));
          for (let x = Math.ceil(CX - w); x < CX + w - 0.5; x++) {
            const u = (x + 0.5 - CX) / 45, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            put(x, y, tone(GREEN, (0.24 - 0.5 * u - 0.55 * v + 0.6 * z) / 1.25 + grain(x, y), x, y));
          }
        }
      }, "#041a14");
      // 屋根のつば
      part(() => { ell(CX, 63, 47, 6, lin(CX - 46, 56, CX + 40, 72, GREEN.slice(2).reverse())); }, "#041a14", 3);
      part(() => ell(CX, 24, 7, 4, ball(CX - 2, 22, 9, 6, GREEN.slice(4))), "#041a14", 2);
      // 投入口
      part(() => ell(CX, 44, 23, 14.5, lin(CX - 20, 28, CX + 18, 60, GREEN.slice(3).reverse())), "#041a14", 2);
      part(() => ell(CX, 45, 18, 10.5, lin(CX, 34, CX, 56, R("#010806", "#03140f", "#0a2a1e"))), "#a8e4b0");
      path(bez([CX - 14, 49], [CX, 60], [CX + 15, 48]), "#52b070", 1);
      // 屋根の艶
      path(bez([CX - 36, 50], [CX - 32, 33], [CX - 16, 29]), "#c4f0c8", 3);
      // 葉のマーク
      part(() => ell(CX, 97, 18, 18, ball(CX - 5, 91, 26, 26, R("#c4d8c8", "#e4f0e4", "#fbfff8", "#ffffff"))), "#041a14", 3);
      for (let q = 0; q < TAU; q += 0.06) put(Math.round(CX - 0.5 + Math.cos(q) * 15), Math.round(96.5 + Math.sin(q) * 15), "#5cbc48");
      part(() => poly([[72, 107], [71, 97], [76, 90], [85, 86], [94, 85], [93, 95], [89, 103], [81, 108]], lin(74, 88, 92, 108, LEAF.slice().reverse())), "#0d4a24");
      path(bez([69, 110], [80, 100], [90, 89]), "#1f6a2c", 2);
      for (const [x0, y0, x1, y1] of [[76, 103, 76, 95], [80, 99, 80, 92], [76, 103, 85, 104], [81, 98, 89, 98]]) path([[x0, y0], [x1, y1]], "#2f8434", 1);
      // 草
      for (const [x, s] of [[30, 16], [42, 9], [128, 15], [140, 10]]) part(() => { for (let k = -3; k <= 3; k++) cap(x + k * 1.6, 145, x + k * 3.4, 145 - s + Math.abs(k) * 2.4, 1.6, 0.4, C(["#2c7c3c", "#48a84c", "#7cd05c"][(k + 3) % 3])); }, "#0f3822");
    });
  }
  // くるりと回る葉
  function leaf(x, y, ang, size, col, vein) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const at = (u, v) => [x + (u * c - v * s) * size, y + (u * s + v * c) * size];
    part(() => poly([at(-7, 0), at(-3, -4), at(3, -3.4), at(8, 0), at(3, 3.4), at(-3, 4)], lin(x - 6, y - 6, x + 6, y + 6, col)), "#3a3010");
    path([at(-9, 0), at(5, 0)], vein, 1);
  }
  function scene(t, a) {
    base || (base = buildBase());
    blit(base);
    // 木漏れ日がゆっくり流れる
    const spots = [[46, 36, 8], [96, 78, 10], [58, 92, 6], [112, 50, 6], [62, 122, 9], [104, 116, 7], [78, 52, 5], [128, 100, 6]];
    for (let k = 0; k < spots.length; k++) {
      const [sx, sy, r] = spots[k];
      const ox = sx + Math.sin(a + k * 1.7) * 7, oy = sy + Math.cos(a + k * 2.3) * 4;
      const rr = r * (0.82 + 0.18 * Math.sin(a * 2 + k));
      for (let y = Math.floor(oy - rr); y <= oy + rr; y++) {
        for (let x = Math.floor(ox - rr * 1.3); x <= ox + rr * 1.3; x++) {
          const i = y * N + x, d = Math.hypot((x - ox) / 1.3, y - oy) / rr, c = cur[i];
          if (d > 1 || !c || c === INK) continue;
          const red = c & 255, green = (c >> 8) & 255;
          if (green <= red + 22 || green > 215 || green < 52) continue;
          if (d > 0.7 && ((x + y) & 1)) continue;
          cur[i] = mix(c, C("#eaff8c"), 0.34);
        }
      }
    }
    outline();
    // ひらひら落ちる葉
    const p = t / 48;
    leaf(139 - p * 4 + Math.sin(a * 2) * 6, 20 + p * 118, Math.sin(a * 2) * 0.9 + 0.5, 1, LEAF, "#1f6a2c");
    const q = ((t + 24) % 48) / 48;
    leaf(27 + Math.sin(q * TAU * 2) * 7, 34 + q * 90, Math.cos(q * TAU * 2) * 1.1 - 0.4, 0.85, R("#a8580c", "#e08c14", "#ffc030", "#ffe680"), "#8a4408");
    twinkle(t, 6, 55, 30, 6, "#d8ff8c");
    twinkle(t, 30, 115, 74, 5, "#d8ff8c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_trash_park_hi;
},
function(){
const street_solar_lamp_hi = (() => {
  // ソーラー街路灯　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const STEEL = R("#454766", "#6c6f90", "#9a9db8", "#c9ccdb", "#eff0f7", "#ffffff");
  const CELL = R("#0c1c4e", "#143074", "#1c489c", "#2868c4", "#4492e4", "#84c4f8");
  const CX = 82;
  // 斜めに傾けたパネル（奥の辺が高く狭い）
  const TL = [44, 16], TR = [134, 16], BR = [120, 46], BL = [26, 46];
  const on = (u, v) => {
    const a = TL[0] + (TR[0] - TL[0]) * u, b = BL[0] + (BR[0] - BL[0]) * u;
    return [a + (b - a) * v, TL[1] + (BL[1] - TL[1]) * v];
  };
  let base = null;
  function buildBase() {
    return layer(() => {
      part(() => ell(CX, 144, 38, 7, lin(46, 136, 110, 152, R("#c4c6d2", "#a6a8ba", "#86889e"), stone)), "#44445e");
      // 支柱と根元
      part(() => rect(CX - 5, 84, 10, 56, cylx(CX - 6, CX + 6, STEEL)), "#2e3050");
      part(() => poly([[CX - 8, 128], [CX + 8, 128], [CX + 12, 141], [CX - 12, 141]], cylx(CX - 13, CX + 13, STEEL)), "#2e3050", 2);
      part(() => ell(CX, 141, 14, 3.6, cylx(CX - 15, CX + 15, STEEL.slice(0, 8))), "#2e3050");
      for (const y of [104, 126]) part(() => rect(CX - 7, y, 14, 4, cylx(CX - 8, CX + 8, STEEL)), "#2e3050", 1);
      for (const x of [-8, 7]) rect(CX + x, 142, 2, 2, "#454766");
      // パネルを支える腕
      part(() => tube(CX, 58, CX - 22, 45, 3, 2.6, STEEL), "#2e3050");
      part(() => tube(CX, 58, CX + 22, 45, 3, 2.6, STEEL), "#2e3050");
      part(() => rect(CX - 3, 40, 6, 24, cylx(CX - 4, CX + 4, STEEL)), "#2e3050");
      // 花と草
      for (const [x, s] of [[54, 13], [64, 8], [100, 9], [111, 14]]) part(() => { for (let k = -3; k <= 3; k++) cap(x + k * 1.5, 145, x + k * 3.2, 145 - s + Math.abs(k) * 2.2, 1.5, 0.4, C(["#2c7c3c", "#48a84c", "#7cd05c"][(k + 3) % 3])); }, "#0f3822");
      for (const [x, y, c] of [[50, 134, "#ffe04a"], [66, 141, "#ffffff"], [113, 133, "#ff8ab4"], [97, 140, "#ffe04a"]]) {
        part(() => { for (let k = 0; k < 5; k++) ell(x + Math.cos(k * TAU / 5 - 1.57) * 2.8, y + Math.sin(k * TAU / 5 - 1.57) * 2.8, 2.3, 2.3, C(c)); }, "#5a3a52");
        rect(x - 1, y - 1, 3, 3, "#f08a1c");
      }
    });
  }
  let panel = null;
  function buildPanel() {
    return layer(() => {
      // 厚み
      part(() => poly([BL, BR, [BR[0], BR[1] + 5], [BL[0], BL[1] + 5]], lin(BL[0], 44, BR[0], 54, STEEL.slice(1, 9).reverse())), "#22233e");
      part(() => poly([TR, [TR[0] + 2, TR[1] + 4], [BR[0], BR[1] + 5], BR], C("#6c6f90")), "#22233e");
      part(() => poly([TL, TR, BR, BL], lin(36, 12, 130, 52, STEEL.slice().reverse())), "#22233e");
      // 青い発電セル
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const u0 = 0.035 + c * 0.159, u1 = u0 + 0.135, v0 = 0.08 + r * 0.3, v1 = v0 + 0.24;
          const q = [on(u0, v0), on(u1, v0), on(u1, v1), on(u0, v1)];
          poly(q, lin(q[0][0], q[0][1], q[2][0], q[2][1] + 3, [CELL[8], CELL[6], CELL[5], CELL[3], CELL[2]], grain));
          path([q[0], q[1]], "#9ad4ff", 1);
          path([on(u0 + 0.045, v0 + 0.02), on(u0 + 0.045, v1 - 0.02)], "#5c9ce0", 1);
          path([on(u0 + 0.09, v0 + 0.02), on(u0 + 0.09, v1 - 0.02)], "#3a74c0", 1);
        }
      }
    });
  }
  function scene(t, a) {
    base || (base = buildBase());
    panel || (panel = buildPanel());
    const glow = (1 - Math.cos(a * 2)) / 2;
    const LY = 78;
    blit(base);
    // 灯りの暈（点描で広がる温かい光）
    const halo = 25 + glow * 13;
    for (let y = 48; y < 120; y++) {
      for (let x = 38; x < 127; x++) {
        const d = Math.hypot(x + 0.5 - CX, y + 0.5 - LY), i = y * N + x;
        if (d >= halo || d < 17) continue;
        const k = 1 - (d - 17) / (halo - 17);
        if (cur[i] && cur[i] !== INK) cur[i] = mix(cur[i], C("#fff0a8"), k * (0.35 + glow * 0.4));
      }
    }
    blit(panel);
    // パネルを走る光
    shine(27, 17, 133, 45, -10 + t * 5.5, 13, 0.55);
    // 灯具：かさと丸いガラス
    part(() => ell(CX, LY + 1, 17, 16, (x, y) => {
      const d = Math.hypot(x + 0.5 - CX + 4, y + 0.5 - LY + 3) / 22;
      return tone(R("#ffb428", "#ffd454", "#ffea8c", "#fff8c8", "#fffef6", "#ffffff"), 1.06 - d + glow * 0.2, x, y);
    }), "#8a5410");
    part(() => poly([[CX - 11, 57], [CX + 11, 57], [CX + 21, 68], [CX - 21, 68]], cylx(CX - 22, CX + 22, STEEL, brush)), "#22233e", 2);
    rect(CX - 20, 67, 40, 2, "#c9ccdb");
    part(() => rect(CX - 10, 93, 20, 6, cylx(CX - 11, CX + 11, STEEL)), "#2e3050");
    // ガラスの格子と艶
    path([[CX - 8, 69], [CX - 11, 82], [CX - 7, 92]], "#f0a830", 1);
    path([[CX + 8, 69], [CX + 11, 82], [CX + 7, 92]], "#e89a24", 1);
    path([[CX, 69], [CX, 93]], "#ffd454", 1);
    part(() => ell(CX - 8, 76, 2.6, 4.4, C("#ffffff")), 0);
    rect(CX - 5, 84, 2, 3, "#ffffff");
    outline();
    // 灯りの外側の光の粒（縁取りの後に置く）
    for (let y = 56; y < 110; y++) {
      for (let x = 48; x < 117; x++) {
        const d = Math.hypot(x + 0.5 - CX, y + 0.5 - LY), i = y * N + x;
        if (cur[i] || d >= halo) continue;
        const k = 1 - (d - 17) / (halo - 17);
        if (dth(x, y) + 0.5 < k * k * (0.35 + glow * 0.55)) cur[i] = C(k > 0.55 ? "#ffd448" : "#f8b428");
      }
    }
    // 放射する光の線
    for (let k = 0; k < 6; k++) {
      const q = [0.12, 0.52, 0.93, Math.PI - 0.93, Math.PI - 0.52, Math.PI - 0.12][k];
      const r0 = 27 + glow * 4, r1 = r0 + 4 + glow * 10;
      part(() => path([[CX + Math.cos(q) * r0, LY + Math.sin(q) * r0], [CX + Math.cos(q) * r1, LY + Math.sin(q) * r1]], C(k % 2 ? "#fff6c0" : "#ffd448"), 2.4), "#c8801a");
    }
    // 灯りに集まる蛍
    for (let k = 0; k < 3; k++) {
      const q = a + k * TAU / 3;
      const x = Math.round(CX + Math.cos(q) * (52 - k * 6)), y = Math.round(94 + Math.sin(q * 2) * 12 + k * 7);
      part(() => rect(x - 1, y - 1, 3, 3, (t + k * 5) % 12 < 7 ? "#f4ff7a" : "#a8d848"), "#4a6a14");
    }
    twinkle(t, 4, 31, 22, 6, "#8fdcff");
    twinkle(t, 27, 139, 40, 5, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_solar_lamp_hi;
},
function(){
const deco_christmas_wreath_hi = (() => {
  // 赤い実のリース　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const NEEDLE = R("#06281c", "#0c3c28", "#145436", "#1e7044", "#2f8e52", "#52ac64", "#8cd084");
  const SATIN = R("#5c0618", "#8c0c22", "#c0142c", "#e8283c", "#ff5a5a", "#ffa090");
  const GOLD = R("#6c3c04", "#a4640a", "#d89414", "#ffc428", "#ffe468", "#fff8c4");
  const CX = 82, CY = 89;
  let base = null;
  function needle(x, y, ang, len, shade) {
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
    const c = NEEDLE[Math.max(0, Math.min(NEEDLE.length - 1, Math.round(shade * (NEEDLE.length - 1))))];
    cap(x, y, ex, ey, 1.5, 0.5, c);
  }
  function buildBase() {
    return layer(() => {
      // 下地の枝の輪
      part(() => {
        for (let y = CY - 62; y <= CY + 62; y++) for (let x = CX - 62; x <= CX + 62; x++) {
          const d = Math.hypot(x + 0.5 - CX, y + 0.5 - CY);
          if (d > 34 && d < 55) put(x, y, tone(NEEDLE, 0.18 + (noise(x * 0.18, y * 0.18) - 0.5) * 0.3, x, y));
        }
      }, "#03160f");
      // 重なるモミの葉：房ごとに描く
      for (let pass = 0; pass < 3; pass++) {
        const count = 34 + pass * 2;
        for (let k = 0; k < count; k++) {
          const q = (k + pass * 0.37) / count * TAU;
          const rr = [52, 38, 46][pass] + (hash(k, pass) - 0.5) * 6;
          const x = CX + Math.cos(q) * rr, y = CY + Math.sin(q) * rr;
          const dir = q + Math.PI / 2 + (pass === 0 ? -0.35 : pass === 1 ? 0.35 : 0);
          const lit = 0.52 - (Math.cos(q) * 0.5 + Math.sin(q) * 0.8) * 0.24 + pass * 0.05;
          part(() => {
            for (let n = -3; n <= 3; n++) {
              const s = dir + n * 0.42;
              needle(x - Math.cos(dir) * 3, y - Math.sin(dir) * 3, s, 11 - Math.abs(n) * 0.8, lit + (n < 0 ? 0.16 : -0.08) + (hash(k * 7 + n, pass) - 0.5) * 0.24);
            }
            path([[x - Math.cos(dir) * 4, y - Math.sin(dir) * 4], [x + Math.cos(dir) * 5, y + Math.sin(dir) * 5]], NEEDLE[pass === 2 ? 10 : 8], 1);
          }, pass === 2 ? "#0a3322" : "#05241a");
        }
      }
      // 雪の粒
      for (let k = 0; k < 34; k++) {
        const q = hash(k, 41) * TAU, rr = 36 + hash(k, 77) * 18;
        const x = Math.round(CX + Math.cos(q) * rr), y = Math.round(CY + Math.sin(q) * rr);
        rect(x, y, 2, 1, "#eaf8ff"); put(x, y + 1, "#a8d4e0");
      }
      // 松ぼっくり
      for (const [x, y, tilt] of [[39, 112, -0.5], [126, 68, 0.5]]) {
        part(() => ell(x, y, 8, 10, ball(x - 2, y - 3, 11, 13, R("#3c1c0c", "#6c3814", "#9c5c24", "#d09048"))), "#241008", 3);
        for (let r = -2; r <= 2; r++) {
          for (let c = -1; c <= 1; c++) {
            const px = x + c * 4.6 + (r & 1) * 2 + r * tilt, py = y + r * 3.6;
            if (Math.hypot((px - x) / 7, (py - y) / 9) > 1) continue;
            path(bez([px - 2.4, py - 0.5], [px, py + 2.6], [px + 2.4, py - 0.5], 6), "#3c1c0c", 1);
            put(Math.round(px), Math.round(py - 1), "#f0b868");
          }
        }
      }
      // 赤い実の房
      for (const [x, y] of [[50, 54], [36, 82], [118, 110], [130, 90], [64, 136], [99, 135], [113, 49]]) {
        for (const [dx, dy, r] of [[-5, -1, 4.8], [4, -3, 4.4], [0, 5, 5]]) {
          part(() => ell(x + dx, y + dy, r, r, ball(x + dx - 1.4, y + dy - 1.8, r + 2, r + 2, SATIN)), "#3c0410", 2);
          rect(x + dx - 2, y + dy - 3, 2, 2, "#ffffff");
          put(x + dx + 1, y + dy + 2, "#5c0618");
        }
      }
    });
  }
  let bow = null;
  function buildBow() {
    return layer(() => {
      // 垂れるリボン
      for (const s of [-1, 1]) {
        part(() => poly([[CX + s * 3, 40], [CX + s * 14, 44], [CX + s * 29, 66], [CX + s * 22, 63], [CX + s * 18, 70], [CX + s * 4, 49]], lin(CX + s * 2, 38, CX + s * 26, 70, s < 0 ? SATIN.slice(3).reverse() : SATIN.slice(1, 9).reverse())), "#3c0410", 3);
        path([[CX + s * 8, 45], [CX + s * 20, 64]], s < 0 ? "#ff9a8c" : "#f04450", 1);
      }
      // 左右の輪
      for (const s of [-1, 1]) {
        const p = [[CX + s * 2, 34], [CX + s * 13, 22], [CX + s * 27, 19], [CX + s * 34, 26], [CX + s * 33, 39], [CX + s * 24, 46], [CX + s * 11, 42]];
        part(() => poly(p, ball(CX + s * 20 - 5, 28, 24, 20, SATIN)), "#3c0410", 3);
        part(() => poly([[CX + s * 7, 34], [CX + s * 17, 28], [CX + s * 27, 27], [CX + s * 27, 34], [CX + s * 18, 37]], lin(CX + s * 7, 34, CX + s * 28, 30, [SATIN[0], SATIN[2], SATIN[4]])), 0);
        path(bez([CX + s * 8, 28], [CX + s * 18, 20], [CX + s * 29, 23]), "#ffb4a4", 2);
      }
      part(() => rrect(CX - 8, 27, 16, 17, 6, ball(CX - 3, 31, 13, 14, SATIN)), "#3c0410", 2);
      path([[CX - 3, 30], [CX - 4, 40]], "#ff8a80", 2);
    });
  }
  // 吊り下げの金の鈴
  function bell(px, py, len, q, clap) {
    const at = (u, v) => [px + u * Math.cos(q) - v * Math.sin(q), py + u * Math.sin(q) + v * Math.cos(q)];
    path([at(0, 0), at(0, len)], "#c0142c", 2);
    const shape = [at(-3, len), at(3, len), at(8, len + 4), at(9, len + 12), at(13, len + 18), at(-13, len + 18), at(-9, len + 12), at(-8, len + 4)];
    const m = at(0, len + 11);
    part(() => poly(shape, ball(m[0] - 4, m[1] - 3, 15, 15, GOLD)), "#4a2602", 3);
    const c = at(clap, len + 22);
    part(() => ell(c[0], c[1], 3.4, 3.4, ball(c[0] - 1, c[1] - 1, 5, 5, GOLD.slice(2))), "#4a2602");
    part(() => poly([at(-13.5, len + 16), at(13.5, len + 16), at(13.5, len + 20), at(-13.5, len + 20)], lin(m[0] - 14, m[1], m[0] + 14, m[1] + 6, GOLD.slice().reverse())), "#4a2602");
    path([at(-7, len + 13), at(-6, len + 6), at(-2, len + 3)], "#fffbe0", 2);
    path([at(-8, len + 14), at(8, len + 14)], "#a4640a", 1);
    const top = at(0, len);
    part(() => ell(top[0], top[1], 3, 2.6, C("#ffc428")), "#4a2602");
  }
  function scene(t, a) {
    base || (base = buildBase());
    bow || (bow = buildBow());
    blit(base);
    const q1 = 0.24 * Math.sin(a * 2), q2 = 0.24 * Math.sin(a * 2 - 0.9);
    bell(CX - 7, 42, 23, 0.19 + q1 * 0.8, q1 * 14);
    bell(CX + 7, 42, 33, -0.16 + q2 * 0.8, q2 * 14);
    blit(bow);
    // 鈴の音を示す線
    if (Math.abs(Math.sin(a * 2)) > 0.72) {
      const s = Math.sin(a * 2) > 0 ? -1 : 1;
      part(() => {
        for (let k = 0; k < 3; k++) {
          const x = CX + s * 27, y = 78 + k * 10;
          cap(x, y, x + s * (6 - Math.abs(k - 1) * 2), y + (k - 1) * 3, 1.2, 1.2, C("#ffe468"));
        }
      }, "#6c3c04");
    }
    shine(CX - 36, 18, CX + 36, 102, -10 + t * 6, 9, 0.45, (x, y) => { const c = cur[Math.floor(y) * N + Math.floor(x)]; return (c & 255) > 130; });
    outline();
    // 舞い落ちる雪と星の光
    for (let k = 0; k < 6; k++) {
      const p = ((t + k * 8) % 48) / 48;
      const x = Math.round([20, 142, 82, 144, 22, 80][k] + Math.sin(p * TAU + k) * 5), y = Math.round([30, 26, 80, 100, 110, 66][k] + p * 30);
      part(() => { rect(x - 1, y, 3, 1, "#ffffff"); rect(x, y - 1, 1, 3, "#ffffff"); }, "#6a90b8");
    }
    twinkle(t, 2, 124, 38, 9, "#ffd84a");
    twinkle(t, 16, 32, 52, 7, "#ffd84a");
    twinkle(t, 27, 134, 124, 7, "#ffd84a");
    twinkle(t, 38, 40, 136, 6, "#ffd84a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_christmas_wreath_hi;
},
function(){
const deco_paper_star_gold_hi = (() => {
  // 立体金の星飾り　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const GOLD = R("#6a3606", "#945208", "#bc740a", "#e09c10", "#f8c01c", "#ffda3c", "#ffec7a", "#fff9c8");
  const CORD = R("#5c0618", "#a80c28", "#e4243c", "#ff7a70");
  const PX = 82, PY = 28, SY = 93;
  // 紙の繊維と細かな折りじわ
  const fiber = (x, y) => (noise(x * 0.5 + y * 0.18, y * 0.16) - 0.5) * 0.13 + grain(x, y) * 0.8;
  function scene(t, a) {
    const tilt = 0.17 * Math.sin(a), squash = 1 - 0.09 * (1 - Math.cos(a * 2)) / 2;
    const turn = Math.sin(a);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    // 吊り点を支点に回して、横幅をわずかに縮める
    const at = (x, y) => {
      const u = (x - PX) * squash, v = y - PY;
      return [PX + u * c - v * s, PY + u * s + v * c];
    };
    const ctr = at(PX, SY);
    const ridge = at(PX - turn * 4, SY - 4);
    const tips = [], valleys = [];
    for (let k = 0; k < 5; k++) {
      const q = -Math.PI / 2 + k * TAU / 5;
      tips.push(at(PX + Math.cos(q) * 60, SY + Math.sin(q) * 60));
      valleys.push(at(PX + Math.cos(q + Math.PI / 5) * 27, SY + Math.sin(q + Math.PI / 5) * 27));
    }
    // 吊り紐の輪
    const loop = bez([PX - 1, PY + 5], [PX - 17, 13], [PX - 2, 10], 10).concat(bez([PX - 2, 10], [PX + 15, 9], [PX + 2, PY + 5], 10));
    part(() => path(loop, CORD[2], 4), "#3c0410");
    path(loop.map(p => [p[0] - 1, p[1] - 1]), CORD[4], 1);
    // 厚み（右下にずらした影の面）
    const depth = 3 + Math.round(2 * Math.cos(a));
    const outer = [];
    for (let k = 0; k < 5; k++) outer.push(tips[k], valleys[k]);
    part(() => poly(outer.map(p => [p[0] + depth - turn * 2, p[1] + depth]), lin(30, 40, 140, 150, [GOLD[4], GOLD[3], GOLD[2], GOLD[0]], grain)), "#3c1c04");
    // 10枚の折り面
    part(() => {
      for (let k = 0; k < 5; k++) {
        const prev = valleys[(k + 4) % 5], next = valleys[k], tip = tips[k];
        for (const [v, side] of [[prev, -1], [next, 1]]) {
          const mx = (v[0] + tip[0] + ridge[0]) / 3 - ctr[0], my = (v[1] + tip[1] + ridge[1]) / 3 - ctr[1];
          // 面の向き（稜線から外へ）と左上の光との角度
          const dx = tip[0] - ridge[0], dy = tip[1] - ridge[1], len = Math.hypot(dx, dy) || 1;
          let nx = -dy / len, ny = dx / len;
          if (nx * (v[0] - ridge[0]) + ny * (v[1] - ridge[1]) < 0) { nx = -nx; ny = -ny; }
          const lit = 0.54 - (nx * (0.62 + turn * 0.22) + ny * 0.72) * 0.34 - (mx + my) * 0.0016;
          poly([ridge, v, tip], (x, y) => {
            const along = ((x - ridge[0]) * dx + (y - ridge[1]) * dy) / (len * len);
            return tone(GOLD, lit + (along - 0.5) * (side < 0 ? 0.26 : -0.2) + fiber(x, y), x, y);
          });
        }
      }
    }, "#4a2404");
    // 折り目
    for (let k = 0; k < 5; k++) {
      path([ridge, tips[k]], "#fff6b8", 1);
      path([ridge, valleys[k]], "#9a5808", 1);
      const m = [ridge[0] + (tips[k][0] - ridge[0]) * 0.55 + 1, ridge[1] + (tips[k][1] - ridge[1]) * 0.55 + 1];
      path([m, [tips[k][0] * 0.94 + ridge[0] * 0.06 + 1, tips[k][1] * 0.94 + ridge[1] * 0.06 + 1]], "#c88410", 1);
    }
    // 縁の明るい折り返し
    for (let k = 0; k < 5; k++) {
      if (tips[k][0] + tips[k][1] < ctr[0] + ctr[1] + 30) {
        path([valleys[(k + 4) % 5], tips[k]], "#fff2a0", 1);
        path([tips[k], valleys[k]], "#ffe868", 1);
      }
    }
    // 中心の小さな留め飾り
    part(() => ell(ridge[0], ridge[1], 5, 5, ball(ridge[0] - 2, ridge[1] - 2, 7, 7, GOLD)), "#6a3606", 2);
    rect(ridge[0] - 2, ridge[1] - 2, 2, 2, "#ffffff");
    // 紐の結び目
    const knot = tips[0];
    part(() => ell(knot[0], knot[1] + 3, 5, 4, ball(knot[0] - 2, knot[1] + 1, 7, 6, CORD)), "#3c0410", 2);
    // 面を流れる強い光
    const pos = 2 + t * 6.4;
    shine(14, 24, 150, 156, pos, 16, 0.6, (x, y) => y > knot[1] + 7);
    shine(14, 24, 150, 156, pos + 21, 5, 0.5, (x, y) => y > knot[1] + 7);
    outline();
    // 周りのきらめき
    const glints = [[25, 40, 2, 9], [138, 46, 14, 8], [20, 116, 26, 7], [144, 120, 36, 8], [116, 24, 8, 5], [50, 28, 30, 5]];
    for (const [x, y, at0, r] of glints) twinkle(t, at0, x, y, r, "#ffd030", "#8a5408");
    const p = tips[(Math.floor(t / 10) + 1) % 5];
    if (t % 10 < 8) spark(p[0], p[1], 2 + Math.round(5 * Math.sin((t % 10 + 0.5) / 8 * Math.PI)), "#fff2a0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_paper_star_gold_hi;
},
function(){
const deco_mini_cactus_pot_hi = (() => {
  // 三連ミニサボテン　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const CACT = R("#0c4430", "#146038", "#238442", "#3ca850", "#68c860", "#a4e47c", "#d8f8a0");
  const CACT2 = R("#0a4048", "#105c58", "#1c7e68", "#32a078", "#5cc090", "#96dcac", "#cef4cc");
  const PINK = R("#a04868", "#d06c8c", "#f294ac", "#ffb8c8", "#ffdce4", "#fff4f6");
  const MINT = R("#34807c", "#50a89c", "#78ccbc", "#a8e6d6", "#d6f8ec", "#f6fffb");
  const LILAC = R("#5c4c94", "#7e6cb8", "#a694da", "#c8baf0", "#e6defc", "#fbf9ff");
  const TIMBER = R("#5a2c14", "#84481e", "#ac6a2e", "#d09048", "#ecb86c", "#fcd898");
  // とげの房
  function thorn(x, y) {
    x = Math.round(x); y = Math.round(y);
    put(x, y, "#fffdf0"); put(x - 1, y - 1, "#fff2b0"); put(x + 1, y - 1, "#fff2b0"); put(x, y - 2, "#ffe890");
    put(x, y + 1, "#0c4430");
  }
  // 縦の稜がある丸い胴
  function ribbed(cx, cy, rx, ry, ramp, ribs) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const w = Math.sqrt(Math.max(0.06, 1 - v * v));
      const ang = Math.asin(Math.max(-1, Math.min(1, u / w)));
      const s = ((ang * ribs / Math.PI + 20) % 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = (0.34 - 0.46 * u - 0.5 * v + 0.62 * z) / 1.25;
      l += s < 0.18 ? -0.24 : s < 0.5 ? 0.14 : s > 0.82 ? -0.1 : 0;
      return tone(ramp, l + grain(x, y) * 0.6, x, y);
    };
  }
  function ribDots(cx, cy, rx, ry, ribs, rows) {
    for (let k = -ribs; k <= ribs; k++) {
      const ang = (k - 0.15) * Math.PI / ribs;
      if (Math.abs(ang) > 1.35) continue;
      for (let r = 0; r < rows; r++) {
        const v = -0.72 + r * 1.44 / (rows - 1) + (k & 1) * 0.1, w = Math.sqrt(Math.max(0, 1 - v * v));
        thorn(cx + Math.sin(ang) * w * rx, cy + v * ry);
      }
    }
  }
  function flower(x, y, petal, core, n, r) {
    part(() => { for (let k = 0; k < n; k++) { const q = k * TAU / n - Math.PI / 2; ell(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.8, r * 0.75, r * 0.7, ball(x - 2, y - 3, r * 2.4, r * 2.4, petal)); } }, "#5a1c3c", 2);
    part(() => ell(x, y, r * 0.65, r * 0.55, C(core)), "#8a4a10");
    put(x - 1, y - 1, "#fffbe0");
  }
  function pot(cx, ramp, mark) {
    part(() => {
      poly([[cx - 19, 113], [cx + 19, 113], [cx + 14, 138], [cx - 14, 138]], cylx(cx - 21, cx + 21, ramp, grain));
      ell(cx, 137, 14, 3.4, cylx(cx - 21, cx + 21, ramp));
    }, "#33213c");
    part(() => rrect(cx - 21, 106, 42, 10, 3, cylx(cx - 23, cx + 23, ramp)), "#33213c", 3);
    rect(cx - 18, 107, 33, 1, ramp[10]);
    part(() => ell(cx, 106.5, 18, 3.4, (x, y) => C(["#5a3018", "#7c4a24", "#9c6a38", "#402010"][Math.floor(hash(x, y) * 4)])), "#33213c");
    mark(cx);
  }
  let pots = null, plants = null;
  function buildPots() {
    return layer(() => {
      // 木のトレー
      part(() => poly([[15, 134], [149, 134], [153, 141], [11, 141]], lin(20, 130, 60, 150, TIMBER.slice(5).reverse(), (x, y) => wood(x, y * 2))), "#3a1c0c");
      part(() => rrect(11, 141, 142, 8, 3, lin(11, 138, 40, 152, TIMBER.slice(1, 8).reverse(), (x, y) => wood(x, y * 2))), "#3a1c0c");
      rect(14, 142, 136, 1, "#fcd898");
      pot(38, PINK, cx => { for (let k = -2; k <= 2; k++) { const x = cx + k * 7, y = 125 + (k & 1) * 3; ell(x, y, 2, 2, C("#fff4f6")); put(x - 1, y - 1, "#ffffff"); } });
      pot(82, MINT, cx => { const p = []; for (let x = cx - 16; x <= cx + 16; x += 4) p.push([x, 124 + (((x - cx) / 4) & 1) * 4]); path(p, "#f6fffb", 2); path([[cx - 15, 132], [cx + 15, 132]], "#34807c", 1); });
      pot(126, LILAC, cx => { for (let x = cx - 14; x <= cx + 10; x += 8) { rect(x, 119, 3, 16, "#e6defc"); rect(x + 3, 119, 1, 16, "#7e6cb8"); } });
    });
  }
  function buildPlants() {
    return [
      // 丸サボテン
      layer(() => {
        part(() => ell(38, 86, 22, 22, ribbed(38, 86, 22, 22, CACT, 5)), "#06281c");
        ribDots(38, 86, 22, 22, 5, 5);
        flower(38, 63, PINK.slice(0, 9), "#ffd428", 7, 7);
      }),
      // 柱サボテン
      layer(() => {
        part(() => { tube(74, 84, 62, 82, 7, 7, CACT2); tube(63, 82, 63, 66, 7, 7, CACT2); }, "#052a28", 2);
        for (const [x, y] of [[59, 68], [59, 76], [64, 84], [70, 86], [66, 63], [67, 73]]) thorn(x, y);
        part(() => { tube(93, 96, 101, 94, 6, 6, CACT2); tube(100, 94, 100, 81, 6, 6, CACT2); }, "#052a28", 2);
        for (const [x, y] of [[103, 83], [103, 90], [96, 98], [97, 80]]) thorn(x, y);
        part(() => {
          rect(70, 54, 24, 53, (x, y) => {
            const u = (x + 0.5 - 82) / 12, s = ((Math.asin(u) * 3 / Math.PI * 2 + 20.5) % 1);
            return tone(CACT2, Math.max(0, Math.cos((u + 0.4) * 1.2)) * 0.82 + (s < 0.18 ? -0.24 : s < 0.45 ? 0.18 : 0) + grain(x, y) * 0.6, x, y);
          });
          ell(82, 54, 12, 13, ribbed(82, 56, 13, 16, CACT2, 5));
        }, "#052a28", 3);
        for (const [x, k] of [[73, 0], [79, 1], [86, 0], [91, 1]]) for (let y = 52 + k * 5; y < 104; y += 11) thorn(x, y);
        flower(83, 40, R("#b86a08", "#f0a818", "#ffd830", "#fff27a", "#fffbd0"), "#ff8a2a", 8, 6);
      }),
      // うさぎ耳サボテン
      layer(() => {
        for (const [x, y, dx] of [[117, 63, -0.28], [136, 66, 0.34]]) {
          part(() => {
            for (let k = 0; k <= 10; k++) {
              const v = k / 10, w = 5 + 3.6 * Math.sin((1 - v) * 2.4 + 0.25);
              const px = x + dx * (1 - v) * 24 - dx * 8, py = y - 13 + v * 22;
              ell(px, py, w, 5, ball(x - 3, y - 7, 15, 22, CACT, grain));
            }
          }, "#06281c", 2);
          for (const [ox, oy] of [[-2, -11], [3, -4], [-3, 2]]) thorn(x + ox + dx * 5, y + oy);
        }
        part(() => ell(126, 91, 17, 19, ball(120, 83, 24, 27, CACT, grain)), "#06281c", 3);
        for (let r = 0; r < 4; r++) {
          for (let k = 0; k < 4; k++) {
            const x = 114 + k * 8 + (r & 1) * 4, y = 79 + r * 8;
            if (Math.hypot((x - 126) / 15, (y - 91) / 17) < 1) thorn(x, y);
          }
        }
        flower(137, 51, R("#a82848", "#e0486c", "#ff80a0", "#ffc0d0"), "#ffd428", 6, 4);
      })
    ];
  }
  // 根元を固定して伸び縮み・傾き（ぷるん）
  function jelly(img, cx, base, sy, lean) {
    const sx = 1 / Math.sqrt(sy);
    for (let y = 22; y < 112; y++) {
      const srcY = Math.floor(base - (base - (y + 0.5)) / sy);
      if (srcY < 0 || srcY >= base + 2) continue;
      const h = Math.max(0, (base - y) / 60);
      const shift = lean * h * h;
      for (let x = cx - 32; x <= cx + 32; x++) {
        if (x < 3 || x > 160) continue;
        const srcX = Math.floor(cx + (x + 0.5 - cx - shift) / sx);
        const c = img[srcY * N + srcX];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  function scene(t, a) {
    pots || (pots = buildPots());
    plants || (plants = buildPlants());
    blit(pots);
    [38, 82, 126].forEach((cx, k) => {
      const u = (t - k * 16 + 48) % 48;
      const live = u < 24 ? Math.sin(u / 24 * TAU * 2) * (1 - u / 24) : 0;
      jelly(plants[k], cx, 108, 1 + live * 0.13, live * 7);
    });
    // 鉢の縁を土の手前に戻す
    for (const cx of [38, 82, 126]) {
      for (let y = 106; y < 111; y++) for (let x = cx - 22; x < cx + 22; x++) {
        const i = y * N + x;
        if (y >= 108 && pots[i]) cur[i] = pots[i];
      }
    }
    shine(15, 108, 150, 138, -30 + t * 6.5, 7, 0.55);
    outline();
    // 揺れた鉢の上のきらめき
    twinkle(t, 2, 16, 66, 6, "#ffd84a");
    twinkle(t, 18, 102, 36, 6, "#ffd84a");
    twinkle(t, 34, 148, 46, 6, "#ffd84a");
    twinkle(t, 10, 55, 55, 4, "#ff9ac0");
    twinkle(t, 42, 112, 40, 4, "#c8a8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_mini_cactus_pot_hi;
},
function(){
const deco_aroma_diffuser_hi = (() => {
  // リードディフューザー　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), scratch = new Uint32Array(NN), rim = new Uint16Array(NN);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const INK = C("#241729"), WHITE = C("#ffffff");
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return B4[(y & 3) << 2 | (x & 3)] / 16 - 0.47; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 | ((l + (((b >> 16) & 255) - l) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c !== "number") c = typeof c === "function" ? c(x, y) : C(c);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 明暗の色帯（中間色を足して多段階にする）
  function R(...h) {
    const a = h.map(C), o = [];
    for (let i = 0; i < a.length - 1; i++) o.push(a[i], mix(a[i], a[i + 1], 0.5));
    o.push(a[a.length - 1]);
    return o;
  }
  function tone(r, t, x, y, d = 0.8) {
    const k = Math.floor(t * (r.length - 1) + 0.5 + dth(x, y) * d);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lin(x0, y0, x1, y1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, d);
  }
  function ball(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, (0.3 - 0.45 * u - 0.55 * v + 0.7 * z) / 1.3 + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  function cylx(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = (x + 0.5 - x0) / (x1 - x0) * 2 - 1;
      return tone(r, Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y, d);
    };
  }
  // 質感
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.12;
  const brush = (x, y) => (noise(x * 0.07, y * 1.3) - 0.5) * 0.22;
  const wood = (x, y) => {
    const w = y * 0.42 + noise(x * 0.045, y * 0.14) * 5;
    return (w % 2 < 0.38 ? -0.22 : 0.03) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
  };
  const stone = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.06 ? -0.16 : 0);
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1;

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const s = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s - 0.5); x <= Math.floor(cx + s - 0.5); x++) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j + 0.5 - (h - r));
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) put(x + i, y + j, c);
    }
  }
  // 丸い端を持つ太い線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) put(x, y, c);
      }
    }
  }
  // 左上から光が当たる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    let nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        let s = (px * dx + py * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const q = (ex * nx + ey * ny) / w;
        put(x, y, tone(ramp, Math.max(0, Math.cos((q - 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) {
      if (w <= 1) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
      else cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, c);
    }
  }
  function bez(a, b, c, n = 14) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return o;
  }
  // 部品を別の層に描き、影と輪郭を付けて重ねる
  function part(draw, edge = INK, shadow = 0) {
    const dst = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = dst;
    if (bx1 < 0) return;
    if (shadow) {
      for (let y = by0; y <= by1 + shadow; y++) {
        for (let x = bx0; x <= bx1 + shadow; x++) {
          const i = y * N + x;
          if (!scratch[i] && dst[i] && scratch[i - shadow * N - shadow]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    if (edge) {
      const e = typeof edge === "string" ? C(edge) : edge;
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (!scratch[i] && (scratch[i - 1] || scratch[i + 1] || scratch[i - N] || scratch[i + N])) dst[i] = e;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (scratch[i]) { dst[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  function layer(draw) {
    const a = new Uint32Array(NN), keep = cur;
    cur = a; draw(); cur = keep;
    return a;
  }
  function blit(a, dx = 0, dy = 0) {
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = a[sy * N + x - dx];
        if (c) cur[y * N + x] = c;
      }
    }
  }
  // 全体の外周を締める（下側は2px）
  function outline() {
    let n = 0;
    for (let i = N * 2; i < NN - N * 2; i++) if (!cur[i] && (cur[i - 1] || cur[i + 1] || cur[i - N] || cur[i + N])) rim[n++] = i;
    for (let k = 0; k < n; k++) cur[rim[k]] = INK;
    for (let k = 0; k < n; k++) { const i = rim[k]; if (cur[i - N] && !cur[i + N] && i < NN - N * 4) cur[i + N] = INK; }
  }
  function spark(x, y, r, tip = "#ffd84a", edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i > r * 0.55 ? tip : "#fffdf0";
        put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c);
      }
      rect(x - 1, y - 1, 3, 3, r > 2 ? "#fffdf0" : tip);
      put(x, y, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 5, tip, edge) {
    const u = (t - at + 48) % 48;
    if (u < 12) spark(x, y, r * Math.sin((u + 0.6) / 12 * Math.PI), tip, edge);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 斜めに走る光沢（範囲内の描画済み画素だけを明るくする）
  function shine(x0, y0, x1, y1, pos, w, k, mask) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = x + y * 0.55 - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x, c = cur[i];
        if (!c || c === INK || (mask && !mask(x + 0.5, y + 0.5))) continue;
        cur[i] = mix(c, WHITE, d < w * 0.22 || d > w * 0.78 ? k * 0.45 : k);
      }
    }
  }

  const OIL = R("#9c5a0c", "#c47c14", "#e4a428", "#f8c850", "#ffe284", "#fff2bc");
  const GLASS = R("#8cb4cc", "#aed0e0", "#cce6ee", "#e6f6f8", "#ffffff");
  const REED = R("#5c3414", "#8a5424", "#b87c3c", "#dca860", "#f6d290");
  const TIMBER = R("#4a2410", "#74401a", "#9c602a", "#c48844", "#e4b068");
  const ROSE = R("#902850", "#c43c6c", "#ee608c", "#ff94b0", "#ffd0da");
  const CX = 82, BY = 111, RX = 42, RY = 33;
  // 丸い瓶の内側
  const inBody = (x, y, m = 0) => {
    const u = Math.abs(x - CX) / (RX - m), v = (y - BY) / (RY - m);
    return Math.pow(u, 2.3) + Math.pow(Math.abs(v), 2.3) <= 1;
  };
  const STICKS = [[-7, 31, 42], [-3.5, 56, 34], [0, 82, 30], [3.5, 109, 35], [7, 132, 46]];
  let coaster = null;
  function buildCoaster() {
    return layer(() => {
      part(() => { ell(CX, 144, 47, 7, lin(30, 140, 120, 158, TIMBER.slice(0, 7).reverse(), (x, y) => wood(x, y * 2))); }, "#2a1208");
      part(() => ell(CX, 141, 47, 7, lin(36, 134, 126, 152, TIMBER.slice(2).reverse(), (x, y) => wood(x * 0.7, y * 2.4))), "#4a2410");
      path(bez([CX - 38, 144], [CX, 152], [CX + 38, 143]), "#e4b068", 1);
    });
  }
  function scene(t, a) {
    coaster || (coaster = buildCoaster());
    blit(coaster);
    const level = x => 100 + Math.sin(x * 0.11 + a * 2) * 1.5 + Math.sin(x * 0.047 - a) * 0.8;
    // 瓶の中身
    part(() => {
      for (let y = BY - RY; y < BY + RY + 1; y++) {
        for (let x = CX - RX; x <= CX + RX; x++) {
          if (!inBody(x + 0.5, y + 0.5)) continue;
          const u = (x + 0.5 - CX) / RX, v = (y + 0.5 - BY) / RY, lv = level(x);
          if (y >= lv && inBody(x + 0.5, y + 0.5, 4)) {
            const deep = (y - lv) / (BY + RY - lv);
            const caustic = Math.sin(x * 0.19 + y * 0.13 + a * 2) * Math.sin(y * 0.24 - x * 0.07 - a);
            let l = 0.44 + deep * 0.34 - Math.abs(u) * 0.28 + (caustic > 0.55 ? 0.14 : 0);
            if (y < lv + 2) l = 0.95;
            put(x, y, tone(OIL, l, x, y));
          } else {
            put(x, y, tone(GLASS, 0.86 - u * 0.34 - v * 0.1 - (Math.abs(u) > 0.82 ? 0.22 : 0), x, y));
          }
        }
      }
      // 首
      rect(CX - 12, 67, 24, 16, cylx(CX - 14, CX + 14, GLASS));
    }, "#33405e");
    // 瓶の中の棒（液体越しに色が変わる）
    for (const [bx, tx, ty] of STICKS) {
      const sway = Math.round(1.6 * Math.sin(a + tx * 0.05));
      const x0 = CX - bx * 3, y0 = 136, x1 = CX + bx, y1 = 68;
      for (let y = y1; y <= y0; y++) {
        const k = (y - y1) / (y0 - y1), x = Math.round(x1 + (x0 - x1) * k);
        const wet = y >= level(x);
        rect(x - 1, y, 3, 1, wet ? "#b87418" : "#b89468");
        put(x - 1, y, wet ? "#e4a83c" : "#dcc498");
        put(x + 2, y, wet ? "#84500c" : "#7c6c64");
      }
      // 口から上の棒
      part(() => tube(CX + bx, 69, tx + sway, ty, 2.4, 2.4, REED), "#3a1e0a");
      for (let k = 0.18; k < 0.9; k += 0.23) {
        const x = CX + bx + (tx + sway - CX - bx) * k, y = 69 + (ty - 69) * k;
        put(Math.round(x), Math.round(y), "#8a5424"); put(Math.round(x), Math.round(y) + 1, "#8a5424");
      }
      part(() => ell(tx + sway, ty, 2.4, 2, C("#f6d290")), "#3a1e0a");
    }
    // ガラスの縁と映り込み
    part(() => rrect(CX - 16, 62, 32, 8, 3, cylx(CX - 18, CX + 18, GLASS, (x, y) => (y % 4 === 2 ? -0.2 : 0))), "#33405e", 2);
    rect(CX - 13, 63, 24, 1, "#ffffff");
    path(bez([CX - 35, 100], [CX - 41, 117], [CX - 24, 134]), "#ffffff", 4);
    path([[CX - 31, 92], [CX - 28, 89]], "#ffffff", 4);
    path(bez([CX + 35, 104], [CX + 38, 122], [CX + 22, 136]), "#fff4c8", 2);
    path(bez([CX - 20, 142], [CX, 146], [CX + 20, 142]), "#ffe284", 2);
    path([[CX - 8, 70], [CX - 8, 80]], "#ffffff", 2);
    // 液の中の気泡
    for (let k = 0; k < 7; k++) {
      const p = ((t + k * 7) % 48) / 48;
      const x = Math.round(CX - 24 + k * 8 + Math.sin(p * 10 + k) * 2), y = Math.round(138 - p * 34);
      if (y > level(x) + 3 && inBody(x, y, 6)) { rect(x - 1, y - 1, 2, 2, "#fff2bc"); put(x, y, "#c47c14"); }
    }
    // 首のリボン
    for (const s of [-1, 1]) {
      part(() => poly([[CX + s * 2, 78], [CX + s * 8, 78], [CX + s * 15, 93], [CX + s * 10, 91], [CX + s * 7, 96]], lin(CX, 76, CX + s * 14, 96, ROSE.slice().reverse())), "#4a0c28", 2);
      part(() => poly([[CX + s * 2, 76], [CX + s * 12, 70], [CX + s * 18, 73], [CX + s * 18, 81], [CX + s * 12, 84]], ball(CX + s * 10 - 3, 74, 13, 11, ROSE)), "#4a0c28", 2);
      path([[CX + s * 5, 76], [CX + s * 13, 76]], "#902850", 1);
    }
    part(() => rrect(CX - 5, 72, 10, 10, 3, ball(CX - 2, 75, 8, 8, ROSE)), "#4a0c28");
    put(CX - 3, 74, "#ffffff");
    shine(CX - RX, BY - RY, CX + RX, BY + RY, -10 + t * 6, 8, 0.4, (x, y) => inBody(x, y, 3) && y > 84);
    outline();
    // 棒の先から立ちのぼる香りの光
    STICKS.forEach(([bx, tx, ty], k) => {
      for (let n = 0; n < 2; n++) {
        const p = ((t + k * 11 + n * 24) % 48) / 48;
        const x = Math.round(tx + Math.sin(p * 7 + k * 2) * 5 + (tx - CX) * p * 0.22);
        const y = Math.round(ty - 5 - p * 15);
        const r = p < 0.15 ? 1 : p < 0.55 ? 2 : p < 0.82 ? 1 : 0;
        if (y < 6 || p > 0.97) continue;
        const col = (k + n) % 2 ? "#ff9ac0" : "#ffd448";
        if (r === 2) part(() => { rect(x - 1, y - 2, 2, 5, col); rect(x - 2, y - 1, 4, 3, col); put(x - 1, y - 1, "#ffffff"); }, (k + n) % 2 ? "#a83c6c" : "#a87408");
        else if (r === 1) part(() => { rect(x - 1, y - 1, 3, 3, col); put(x, y, "#ffffff"); }, (k + n) % 2 ? "#a83c6c" : "#a87408");
        else part(() => rect(x, y, 2, 2, col), (k + n) % 2 ? "#a83c6c" : "#a87408");
      }
    });
    twinkle(t, 6, 124, 72, 7, "#ffd84a");
    twinkle(t, 24, 40, 70, 6, "#ff9ac0");
    twinkle(t, 38, 128, 128, 5, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_aroma_diffuser_hi;
}
]);
