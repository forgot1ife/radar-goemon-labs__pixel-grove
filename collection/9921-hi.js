window.pixelBatch("9921-hi",[
function(){
const dev_ultrawide_monitor_hi = (() => {
  // ワイド液晶モニター　12fps・48コマ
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

  // 湾曲画面：中央が少し低く、両端が手前にせり出して見える
  const X0 = 11, X1 = 152;
  const bend = x => { const u = (x - (X0 + X1) / 2) / ((X1 - X0) / 2); return 1 - u * u; };
  const topAt = x => 29 + 6 * bend(x), botAt = x => 114 - 6 * bend(x);
  const DW = 132, DH = 70, desk = new Uint32Array(DW * DH);
  function dr(x, y, w, h, c) {
    const v = C(c);
    for (let j = Math.max(0, y); j < Math.min(DH, y + h); j++) for (let i = Math.max(0, x); i < Math.min(DW, x + w); i++) desk[j * DW + i] = v;
  }
  function pane(x, y, w, h, head) {
    dr(x + 1, y + 2, w, h, "#0d1130");
    dr(x, y, w, h, "#1d2450");
    dr(x, y, w, 5, head);
    dr(x, y + 5, w, 1, "#0f1438");
    dr(x + 2, y + 1, 2, 2, "#ff6a6a"); dr(x + 5, y + 1, 2, 2, "#ffd24a"); dr(x + 8, y + 1, 2, 2, "#5be37d");
  }
  function desktop(t, a) {
    const sky = R("#151a4a", "#22307a", "#3552ad", "#6a62c4");
    for (let y = 0; y < DH; y++) {
      for (let x = 0; x < DW; x++) {
        const hill = 48 + 7 * Math.sin(x * 0.055 + 1) + 3 * Math.sin(x * 0.17);
        desk[y * DW + x] = y > hill ? tone(sky, 0.2 + (y - hill) * 0.012, x, y) : tone(sky, y / 60 + 0.08, x, y);
      }
    }
    // 棒グラフの画面
    pane(4, 5, 45, 49, "#39447e");
    for (let y = 17; y < 48; y += 8) dr(8, y, 37, 1, "#2c3566");
    const bars = [["#ff5f8f", "#ffa3c0"], ["#ffb03a", "#ffd98a"], ["#49d6a0", "#a8f3d3"], ["#3fb4ff", "#a6dfff"], ["#a879ff", "#d5bdff"]];
    bars.forEach((c, k) => {
      const h = Math.round(16 + k * 2.4 + 9 * Math.sin(a + k * 1.3));
      dr(9 + k * 7, 49 - h, 5, h, c[0]);
      dr(9 + k * 7, 49 - h, 2, h, c[1]);
      dr(9 + k * 7, 49 - h, 5, 1, "#ffffff");
    });
    dr(8, 49, 37, 1, "#7d8ac8");
    dr(8, 12, 15, 2, "#c9d2ff"); dr(26, 12, 7, 2, "#6c78b8");
    // 折れ線グラフの画面
    pane(52, 3, 44, 34, "#2d5f7e");
    for (let y = 13; y < 34; y += 7) for (let x = 55; x < 93; x += 2) dr(x, y, 1, 1, "#3b4a86");
    let prev = null;
    for (let x = 0; x < 38; x++) {
      const y = Math.round(22 + 6 * Math.sin(x * 0.27 - a * 2) + 3 * Math.sin(x * 0.61 + a) - x * 0.08);
      dr(55 + x, y + 1, 1, 34 - y, x & 1 ? "#1f4f6e" : "#235a78");
      const from = prev === null ? y : prev;
      dr(55 + x, Math.min(from, y), 1, Math.abs(y - from) + 2, "#4dffd0");
      prev = y;
    }
    dr(91, prev - 1, 4, 4, "#ffffff");
    // コード欄
    pane(52, 40, 44, 24, "#33305e");
    const inks = ["#ff7ab2", "#7ee6ff", "#ffe27a", "#9af08a", "#c7b2ff"];
    const roll = Math.floor(t / 6);
    for (let r = 0; r < 4; r++) {
      const k = r + roll, indent = ((k % 8) % 3) * 4;
      dr(55, 47 + r * 4, 2, 2, "#5a6196");
      let x = 59 + indent;
      for (let s = 0; s < 3; s++) {
        const w = 4 + Math.floor(hash(k % 8, s) * 9);
        if (x + w > 93) break;
        dr(x, 47 + r * 4, w, 2, inks[((k % 8) + s * 2) % 5]);
        x += w + 2;
      }
    }
    if (t % 12 < 6) dr(88, 59, 2, 3, "#ffffff");
    // 円グラフと一覧の画面
    pane(99, 6, 30, 50, "#5a3f86");
    const cols = ["#ff8a3d", "#ffd83d", "#37d4c0", "#5a8dff"];
    for (let y = -11; y <= 11; y++) {
      for (let x = -11; x <= 11; x++) {
        const d = Math.hypot(x, y);
        if (d > 11.4 || d < 5.5) continue;
        let q = (Math.atan2(y, x) / TAU + 1 - t / 48) % 1;
        const c = q < 0.38 ? cols[0] : q < 0.62 ? cols[1] : q < 0.84 ? cols[2] : cols[3];
        dr(114 + x, 23 + y, 1, 1, c);
        if (y < -3 && d > 9) desk[(23 + y) * DW + 114 + x] = mix(C(c), WHITE, 0.45);
      }
    }
    dr(112, 22, 5, 2, "#ffffff");
    for (let r = 0; r < 4; r++) {
      dr(102, 38 + r * 4, 3, 3, cols[r]);
      dr(107, 39 + r * 4, 11 + ((r * 7) % 9), 1, "#aab4ee");
      dr(124, 39 + r * 4, 3, 1, "#6c78b8");
    }
    // 下のアプリ帯
    dr(0, DH - 5, DW, 5, "#10143a");
    dr(0, DH - 5, DW, 1, "#3c4a92");
    ["#ff5f8f", "#ffb03a", "#49d6a0", "#3fb4ff", "#a879ff", "#f2f4ff", "#ff7a59"].forEach((c, k) => { dr(43 + k * 7, DH - 4, 4, 3, c); dr(43 + k * 7, DH - 4, 2, 1, "#ffffff"); });
    dr(3, DH - 4, 3, 3, "#7ee6ff"); dr(119, DH - 3, 9, 1, "#c9d2ff");
    // 矢印カーソル
    const mx = Math.round(70 + 34 * Math.sin(a)), my = Math.round(34 + 12 * Math.sin(a * 2));
    const shape = ["1", "11", "121", "1221", "12221", "122221", "1222111", "12121", "11 121", "    121"];
    shape.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") dr(mx + i, my + j, 1, 1, row[i] === "1" ? "#141026" : "#ffffff"); });
  }
  let stand = null;
  function buildStand() {
    return layer(() => {
      const metal = R("#2a2a3d", "#46465f", "#6b6d8a", "#a3a7c2", "#e0e3f2");
      part(() => poly([[69, 104], [94, 104], [90, 131], [73, 131]], cylx(69, 94, metal, brush)));
      rect(76, 114, 11, 2, "#25253a"); rect(77, 116, 9, 1, "#8c90ad");
      part(() => { ell(81.5, 137, 37, 7.5, lin(45, 131, 118, 146, metal.slice().reverse(), grain)); }, INK, 2);
      ell(81.5, 133.5, 26, 3.2, lin(60, 130, 105, 137, R("#55566f", "#7e819d", "#b9bdd4")));
      path(bez([48, 135.5], [81, 127], [114, 135]), "#eef0fa", 1);
    });
  }
  function scene(t, a) {
    stand || (stand = buildStand());
    blit(stand);
    desktop(t, a);
    const shell = R("#15131f", "#211f30", "#302e44", "#474561", "#6a688a");
    part(() => {
      for (let x = X0; x < X1; x++) {
        const y0 = Math.round(topAt(x)), y1 = Math.round(botAt(x));
        for (let y = y0; y < y1; y++) put(x, y, tone(shell, 0.62 - (x - X0) / 260 - (y - y0) / 190 + grain(x, y), x, y));
      }
    }, INK);
    for (let x = X0 + 1; x < X1 - 1; x++) {
      put(x, Math.round(topAt(x)), x < 96 ? "#a7a5c6" : "#72708f");
      put(x, Math.round(botAt(x)) - 1, "#0e0c16");
    }
    // 画面（列ごとに縦の長さを合わせて写す）
    const L = X0 + 4, W = X1 - X0 - 8;
    for (let x = L; x < L + W; x++) {
      const y0 = Math.round(topAt(x)) + 4, y1 = Math.round(botAt(x)) - 6;
      const u = Math.floor((x - L) * DW / W);
      const edge = Math.min(x - L, L + W - 1 - x);
      for (let y = y0; y < y1; y++) {
        const v = Math.floor((y - y0) * DH / (y1 - y0));
        let c = desk[v * DW + u];
        if (edge < 9 && dth(x, y) + 0.5 > edge / 9) c = mix(c, C("#05051a"), 0.32);
        put(x, y, c);
      }
      put(x, y0 - 1, "#06050d"); put(x, y1, "#06050d");
    }
    // 画面を横切る光
    const pos = -30 + t * 5.4;
    shine(L, 34, L + W - 1, 106, pos, 13, 0.17);
    shine(L, 34, L + W - 1, 106, pos + 19, 4, 0.14);
    // 下枠のロゴ点と電源ランプ
    rect(77, 104, 9, 1, "#8b89ac");
    const glow = (1 - Math.cos(a * 2)) / 2;
    rect(136, 109, 4, 3, mix(C("#1c7a4a"), C("#8dffc0"), glow));
    if (glow > 0.6) { put(135, 110, "#3fd890"); put(140, 110, "#3fd890"); put(137, 112, "#3fd890"); put(138, 112, "#3fd890"); put(137, 110, "#eafff4"); }
    outline();
    twinkle(t, 6, 143, 24, 6, "#8fdcff");
    twinkle(t, 29, 19, 120, 4, "#ffd84a");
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
return dev_ultrawide_monitor_hi;
},
function(){
const dev_mouse_pad_set_hi = (() => {
  // マウスとマウスパッド　12fps・48コマ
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

  const CLOTH = R("#14307a", "#1c47a3", "#2662c8", "#3781e2", "#55a2f2", "#86c4fc");
  const SHELL = R("#6f6d99", "#9593bb", "#bbbad8", "#dcdcee", "#f1f2fa", "#ffffff");
  // 奥が狭い丸角の台形
  function padShape(inset, drop) {
    const p = [];
    const corners = [[37, 44, -1, -1, 13], [127, 44, 1, -1, 13], [150, 132, 1, 1, 16], [14, 132, -1, 1, 16]];
    for (let k = 0; k < 4; k++) {
      const [x, y, sx, sy, r0] = corners[k];
      const r = r0 - inset * 0.6;
      const cx = x - sx * (inset + r), cy = y - sy * (inset + r * 0.75) + drop;
      const from = [Math.PI, Math.PI * 1.5, 0, Math.PI * 0.5][k];
      for (let i = 0; i <= 8; i++) {
        const q = from + i / 8 * Math.PI / 2;
        p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r * 0.75]);
      }
    }
    return p;
  }
  let pad = null;
  function buildPad() {
    return layer(() => {
      part(() => {
        poly(padShape(0, 8), lin(14, 100, 150, 148, R("#16276a", "#1b3584", "#25489e"), grain));
        poly(padShape(0, 3), C("#1a2f78"));
      });
      part(() => poly(padShape(0, 0), lin(132, 140, 40, 40, CLOTH, weave)), "#152664");
      path(padShape(1, 0).slice(0, 20), "#a9d8ff", 1);
      // 縫い目
      const seam = padShape(7, 0);
      seam.push(seam[0]);
      let run = 0;
      for (let i = 1; i < seam.length; i++) {
        const p = seam[i - 1], q = seam[i], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        for (let d = 0; d < len; d++, run++) {
          if (run % 7 >= 4) continue;
          const x = Math.round(p[0] + (q[0] - p[0]) * d / len), y = Math.round(p[1] + (q[1] - p[1]) * d / len);
          put(x, y, "#c7e6ff"); put(x, y + 1, "#1a3f96");
        }
      }
      // 隅の波模様
      for (let k = 0; k < 3; k++) path(bez([22, 118 - k * 7], [36 + k * 3, 122 - k * 4], [46 + k * 6, 136 - k * 2]), k ? "#5aa6ee" : "#8ccdff", 1);
    });
  }
  // マウス本体の外形（上が前側）
  function body(dx, dy, grow) {
    const p = [];
    for (let i = 0; i < 48; i++) {
      const q = i / 48 * TAU, s = Math.sin(q), c = Math.cos(q);
      const w = 24 + 3.5 * s + grow, h = 37 + grow;
      p.push([88 + dx + Math.sign(c) * Math.pow(Math.abs(c), 0.86) * w + (s < 0 ? -s * 5 : 0), 82 + dy + Math.sign(s) * Math.pow(Math.abs(s), 0.92) * h]);
    }
    return p;
  }
  let mask = null;
  function buildMask() {
    const m = new Uint8Array(NN), sh = body(8, 7, 1), shell = body(0, 0, -1);
    for (let y = 30; y < 140; y++) for (let x = 40; x < 140; x++) m[y * N + x] = (inside(sh, x + 0.5, y + 0.5) ? 1 : 0) | (inside(shell, x + 0.5, y + 0.5) ? 2 : 0);
    return m;
  }
  function scene(t, a) {
    mask || (mask = buildMask());
    pad || (pad = buildPad());
    blit(pad);
    const dx = Math.round(6 * Math.sin(a)), dy = Math.round(3 * Math.sin(a * 2));
    // 落ち影
    for (let y = 40; y < 140; y++) for (let x = 40; x < 140; x++) if (mask[(y - dy) * N + x - dx] & 1) cur[y * N + x] = mix(cur[y * N + x] || INK, INK, 0.38);
    // 滑った跡
    const v = Math.cos(a);
    if (Math.abs(v) > 0.55) {
      const s = v > 0 ? -1 : 1, x = s < 0 ? 52 + dx : 126 + dx;
      for (let k = 0; k < 3; k++) rect(s < 0 ? x - (11 - k * 2) : x, 78 + k * 13 + dy, 11 - k * 2, 2, "#b8e2ff");
    }
    part(() => poly(body(dx, dy, 0), ball(84 + dx, 74 + dy, 38, 50, SHELL, grain)), "#2c2552", 2);
    const ox = 88 + dx, oy = 82 + dy;
    // 下側の段差（側面）
    path([[ox - 26, oy + 5], [ox - 24, oy + 20], [ox - 17, oy + 31], [ox - 5, oy + 35], [ox + 8, oy + 34]], "#8c8ab4", 2);
    path([[ox - 25, oy + 2], [ox - 22, oy + 17], [ox - 15, oy + 27], [ox - 3, oy + 31], [ox + 10, oy + 29]], "#ffffff", 1);
    // 左右ボタンの分かれ目
    path(bez([ox - 27, oy - 9], [ox - 4, oy + 3], [ox + 24, oy - 8]), "#6f6d99", 1);
    path(bez([ox - 27, oy - 8], [ox - 4, oy + 4], [ox + 24, oy - 7]), "#ffffff", 1);
    path([[ox - 3, oy - 36], [ox - 3, oy - 3]], "#6f6d99", 1);
    path([[ox - 2, oy - 36], [ox - 2, oy - 3]], "#ffffff", 1);
    // ホイール
    part(() => rrect(ox - 7, oy - 29, 9, 19, 4, cylx(ox - 7, ox + 2, R("#23213a", "#47456a", "#7c7aa0", "#c3c2dc"))), "#2c2552");
    for (let y = 0; y < 15; y++) if ((y + Math.floor(t / 2)) % 4 === 0) rect(ox - 6, oy - 27 + y, 7, 1, "#c9c8e2");
    rect(ox - 7, oy - 9, 9, 2, (t % 24) < 14 ? "#39c8ff" : "#1a78b8");
    // 側面のサイドボタン
    part(() => cap(ox - 22, oy - 16, ox - 23, oy - 5, 2.2, 2.2, C("#c3c2de")), "#5b588a");
    part(() => cap(ox - 23, oy + 1, ox - 23, oy + 9, 2.2, 2.2, C("#a9a7cc")), "#5b588a");
    // ロゴの丸
    part(() => ell(ox + 1, oy + 19, 5.5, 5, ball(ox, oy + 18, 7, 6, R("#1a5fc0", "#2f8ae8", "#6cc4ff", "#d4f0ff"))), "#8a88b4");
    // 表面の艶
    path(bez([ox - 20, oy - 12], [ox - 22, oy - 30], [ox - 9, oy - 33]), "#ffffff", 3);
    path(bez([ox + 20, oy + 6], [ox + 19, oy + 22], [ox + 8, oy + 30]), "#ffffff", 2);
    shine(50, 40, 130, 126, -10 + t * 5.6, 12, 0.75, (x, y) => mask[(Math.floor(y) - dy) * N + Math.floor(x) - dx] & 2);
    outline();
    twinkle(t, 4, ox + 24, oy - 32, 7, "#ffd84a");
    twinkle(t, 26, 30, 62, 5, "#bfe8ff");
    twinkle(t, 38, 132, 122, 4, "#bfe8ff");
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
return dev_mouse_pad_set_hi;
},
function(){
const dev_usb_hub_silver_hi = (() => {
  // 銀のUSBハブ　12fps・48コマ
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

  const ALU = R("#54577a", "#737794", "#969ab4", "#b9bdd2", "#dadce9", "#f4f5fb");
  const CORD = R("#1c1a2a", "#2e2c42", "#45435e", "#6b6988", "#a09ebc");
  let base = null;
  function jack(x, y) {
    part(() => rrect(x, y, 18, 12, 2, lin(x, y, x + 18, y + 12, R("#eef0f8", "#a7abc4", "#6a6d8a"))), "#3d3c58");
    rect(x + 2, y + 2, 14, 8, "#15121f");
    rect(x + 3, y + 3, 12, 3, "#2f86f0");
    rect(x + 3, y + 3, 12, 1, "#8fd0ff");
    for (let k = 0; k < 4; k++) rect(x + 4 + k * 3, y + 5, 2, 1, "#ffe08a");
    rect(x + 3, y + 8, 12, 1, "#4a4862");
  }
  function buildBase() {
    return layer(() => {
      // 右の端面
      part(() => poly([[134, 74], [151, 51], [152, 53], [152, 80], [134, 108]], lin(134, 60, 152, 108, R("#8a8eab", "#6c6f8f", "#4d4f6d"), brush)));
      // 天面
      part(() => poly([[34, 74], [54, 50], [58, 48], [150, 48], [152, 51], [134, 74]], lin(40, 40, 140, 88, ALU.slice().reverse(), brush)), "#45445f");
      // 前面
      part(() => rrect(34, 74, 101, 35, 5, lin(60, 70, 74, 112, ["#f7f8fd", "#e2e4ef", "#c5c8da", "#a4a8c0", "#7f839f"].map(C), brush)), "#45445f");
      rect(38, 75, 93, 2, "#ffffff");
      rect(38, 104, 93, 1, "#6d708e"); rect(38, 105, 93, 1, "#d3d5e4");
      for (let k = 0; k < 4; k++) jack(42 + k * 22, 85);
      for (let k = 0; k < 4; k++) { rect(49 + k * 22, 80, 4, 2, "#55587a"); }
      // 天面の分岐マーク（刻印）
      const mark = "#5b5e80";
      path([[66, 62], [112, 62]], mark, 2);
      poly([[112, 58], [122, 62], [112, 67]], C(mark));
      ell(66, 62, 4, 3.2, C(mark));
      path([[78, 62], [87, 55], [96, 55]], mark, 2); rect(96, 53, 6, 5, mark);
      path([[86, 62], [93, 69], [100, 69]], mark, 2); ell(103, 69, 3.5, 2.6, C(mark));
      path([[66, 64], [111, 64]], "#f4f5fb", 1);
      // ねじと縁
      path([[56, 49], [147, 49]], "#ffffff", 1);
      path([[36, 73], [54, 51]], "#ffffff", 1);
      for (const [x, y] of [[58, 55], [142, 53], [46, 70], [130, 70]]) { ell(x, y, 2.2, 1.6, C("#9598b2")); put(x - 1, y - 1, "#ffffff"); }
      // ケーブル根元
      part(() => rrect(26, 82, 10, 16, 3, cylx(26, 38, CORD)));
      rect(27, 86, 8, 1, "#15131f"); rect(27, 90, 8, 1, "#15131f"); rect(27, 94, 8, 1, "#15131f");
    });
  }
  const route = [].concat(bez([29, 90], [14, 90], [18, 112], 12), bez([18, 112], [22, 138], [46, 134], 14).slice(1));
  function scene(t, a) {
    base || (base = buildBase());
    // 短いケーブル
    part(() => path(route, CORD[2], 10));
    path(route.map(p => [p[0] - 1, p[1] - 1.5]), CORD[3], 4);
    path(route.map(p => [p[0] - 1.5, p[1] - 2.5]), CORD[4], 1);
    // ケーブル先の差し込み口
    part(() => rrect(44, 123, 29, 22, 5, cylx(30, 92, ALU.slice(0, 5), brush)), INK, 2);
    rect(47, 125, 22, 2, "#ffffff");
    for (let k = 0; k < 3; k++) rect(50 + k * 5, 129, 2, 12, "#6d708e");
    part(() => rect(73, 126, 21, 16, lin(73, 124, 82, 144, R("#ffffff", "#c9ccdd", "#8d91ab", "#d5d8e8"), brush)), INK);
    rect(78, 130, 5, 4, "#2a2740"); rect(85, 130, 5, 4, "#2a2740");
    rect(78, 136, 12, 1, "#5f627f"); rect(92, 127, 1, 14, "#ffffff");
    blit(base);
    // 口ごとの通信ランプ
    for (let k = 0; k < 4; k++) {
      const on = ((t + k * 7) % 16) < 8;
      rect(49 + k * 22, 80, 4, 2, on ? "#5dffb0" : "#2a7a5c");
      if (on) put(50 + k * 22, 80, "#eafff5");
    }
    // 通電ランプ（ゆっくり明滅）
    const glow = (1 - Math.cos(a * 2)) / 2;
    part(() => ell(134, 59, 5.5, 4, mix(C("#1a55b8"), C("#49c8ff"), glow)), "#33406e");
    ell(133, 58, 2.6, 1.8, mix(C("#4f8ee0"), C("#e8fbff"), glow));
    if (glow > 0.35) {
      const r = 6 + glow * 5;
      for (let y = 47; y <= 70; y++) {
        for (let x = 116; x <= 152; x++) {
          const d = Math.hypot((x + 0.5 - 134) / 1.4, y + 0.5 - 59);
          const i = y * N + x;
          if (d > 4.6 && d < r && x < 152 && cur[i] && ((x + y) & 1) === 0) cur[i] = mix(cur[i], C("#4fc8ff"), 0.7 * glow);
        }
      }
    }
    shine(36, 50, 151, 106, -10 + t * 5.6, 10, 0.6);
    outline();
    // 接続を示す小さな光の粒
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 12) % 48) / 48;
      const x = 51 + k * 22, y = Math.round(134 - p * 30);
      if (k > 1 && p < 0.72) { part(() => rect(x - 1, y - 1, 3, 3, "#6fd4ff"), "#1f5a9c"); put(x, y, WHITE); }
    }
    twinkle(t, 10, 141, 40, 6, "#8fdcff");
    twinkle(t, 32, 44, 54, 5, "#ffffff");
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
return dev_usb_hub_silver_hi;
},
function(){
const dev_wifi_extender_hi = (() => {
  // コンセントWi-Fi中継機　12fps・48コマ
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

  const BODY = R("#8a88b0", "#adacce", "#cbcbe2", "#e4e5f2", "#f6f7fc", "#ffffff");
  const ROD = R("#4a4868", "#74729a", "#a6a5c6", "#d6d6ea", "#ffffff");
  let base = null;
  function buildBase() {
    return layer(() => {
      // 背面のプラグ
      for (const y of [86, 112]) {
        part(() => rect(118, y, 22, 9, lin(124, y - 2, 128, y + 11, R("#fbfcff", "#c4c8da", "#868aa6", "#5c5f7c"), brush)));
        part(() => rect(134, y + 3, 3, 3, C("#3a3854")), 0);
      }
      // アンテナ
      for (const [x0, x1, s] of [[54, 40, -1], [104, 116, 1]]) {
        part(() => tube(x0, 58, x1, 27, 5, 3.6, ROD));
        part(() => ell(x1 + s * 0.6, 26, 5.2, 5.2, ball(x1, 25, 6, 6, ROD)));
        part(() => ell(x0, 59, 7, 6, ball(x0 - 1, 57, 9, 8, ROD)));
        put(x0 - 2, 58, "#3f3d5c"); put(x0 - 1, 58, "#3f3d5c");
      }
      // 本体の側面
      part(() => poly([[108, 62], [120, 60], [126, 66], [126, 136], [118, 144], [108, 144]], lin(108, 62, 130, 144, R("#b8b8d6", "#9593ba", "#727098", "#55537a"))));
      for (let y = 98; y < 128; y += 6) { rect(114, y, 9, 2, "#4d4b70"); rect(114, y + 2, 9, 1, "#c4c3de"); }
      // 本体正面
      part(() => rrect(40, 58, 76, 88, 16, ball(70, 88, 74, 86, BODY, grain)), "#3d3760");
      path(bez([44, 78], [43, 63], [62, 61]), "#ffffff", 2);
      path([[52, 141], [102, 141]], "#a7a6c8", 1);
      // 電波マークの表示部
      part(() => rrect(53, 71, 50, 37, 8, lin(53, 70, 103, 110, R("#454468", "#343354", "#23223c"))), "#8c8ab2");
      path([[57, 74], [80, 74]], "#6e6c96", 1);
      for (let y = 75; y < 101; y++) {
        for (let x = 56; x < 100; x++) {
          const dx = x + 0.5 - 78, dy = y + 0.5 - 100, d = Math.hypot(dx, dy);
          if (dy >= 0 || Math.abs(dx) > -dy * 1.15) continue;
          if ((d > 18.5 && d < 23) || (d > 11 && d < 15.5)) put(x, y, "#5d5b86");
        }
      }
      ell(78, 98, 4, 4, C("#5d5b86"));
      // 下の通気口とボタン
      for (let k = 0; k < 6; k++) { cap(59 + k * 7, 131, 59 + k * 7, 137, 1.4, 1.4, C("#8c8ab0")); put(60 + k * 7, 133, "#ffffff"); }
      part(() => ell(108, 74, 3, 7, ball(106, 72, 5, 9, ROD)), "#6a6890");
    });
  }
  function waves(t, tx, ty, dir) {
    for (let k = 0; k < 3; k++) {
      const p = ((t * 2 + k * 16) % 48) / 48, r = 8 + p * 17;
      const half = 0.86 - p * 0.18;
      part(() => {
        for (let q = -half; q <= half; q += 0.03) {
          const ang = dir + q;
          const x = tx + Math.cos(ang) * r, y = ty + Math.sin(ang) * r;
          if (x < 5 || y < 5 || x > 158) continue;
          const w = p < 0.4 ? 1.9 : p < 0.72 ? 1.4 : 0.9;
          cap(x, y, x, y, w, w, C(p < 0.4 ? "#3fd0ff" : p < 0.72 ? "#78defc" : "#aaeaff"));
        }
      }, p < 0.72 ? "#1b6ea8" : "#4c9cc8");
    }
  }
  function scene(t, a) {
    base || (base = buildBase());
    blit(base);
    // 下から順に点る電波の弧
    const step = Math.floor(t / 6) % 4;
    const lit = [C("#37e08a"), C("#b6ffd2")];
    for (let y = 75; y < 103; y++) {
      for (let x = 56; x < 100; x++) {
        const dx = x + 0.5 - 78, dy = y + 0.5 - 100, d = Math.hypot(dx, dy);
        const ring = d < 4 ? 0 : d > 11 && d < 15.5 ? 1 : d > 18.5 && d < 23 ? 2 : -1;
        if (ring < 0 || (ring && (dy >= 0 || Math.abs(dx) > -dy * 1.15))) continue;
        if (ring <= step || step === 3) put(x, y, dx + dy < -ring * 7 - 3 ? lit[1] : lit[0]);
      }
    }
    // 状態ランプ4つ
    for (let k = 0; k < 4; k++) {
      const x = 59 + k * 11, on = k <= step;
      part(() => ell(x + 3, 119, 4, 4, on ? ball(x + 2, 118, 5, 5, R("#149455", "#2fd581", "#a8ffcc")) : C("#8f91b4")), "#4c4a72");
      if (on) put(x + 1, 117, "#ffffff");
    }
    shine(42, 60, 114, 144, -20 + t * 6, 12, 0.55, (x, y) => y < 70 || y > 110 || x > 104 || x < 52);
    outline();
    waves(t, 40, 26, -2.42);
    waves(t, 117, 26, -0.72);
    const blink = Math.floor(t / 4) % 2 === 0;
    ell(39.5, 24, 2.4, 2.4, C(blink ? "#7de8ff" : "#d6f7ff"));
    ell(116.5, 24, 2.4, 2.4, C(blink ? "#d6f7ff" : "#7de8ff"));
    twinkle(t, 18, 134, 62, 5, "#8fdcff");
    twinkle(t, 40, 30, 124, 5, "#8fdcff");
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
return dev_wifi_extender_hi;
},
function(){
const dev_printer_home_hi = (() => {
  // 家庭用プリンター　12fps・48コマ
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

  const WHITEISH = R("#8f8db4", "#b1b1d0", "#d0d2e6", "#e8eaf5", "#f8f9fd", "#ffffff");
  const DARK = R("#1d1b30", "#2d2b46", "#46446a", "#6a6890");
  // 出てくる写真（46×36）
  function photoAt(c, r) {
    if (c < 3 || c >= 43 || r < 3 || r >= 33) return C(r > 34 || c > 44 ? "#d7d9ea" : "#fdfdff");
    const ridge = 10 + Math.abs(c - 17) * 0.62, ridge2 = 15 + Math.abs(c - 34) * 0.55;
    const meadow = 23 + Math.round(2.2 * Math.sin(c * 0.19 + 2));
    if (r >= meadow) {
      const h = hash(c, r);
      if (h > 0.93) return C(h > 0.965 ? "#ff5f95" : "#ffe45c");
      return C(r === meadow ? "#8ee86a" : r > meadow + 4 ? "#25813f" : h > 0.5 ? "#49bf52" : "#3aa84a");
    }
    if (r >= ridge) {
      if (r < ridge + 4 && r < 16) return C(c < 17 ? "#ffffff" : "#d6dcf6");
      return C(c < 17 ? "#7c82dc" : "#565aaa");
    }
    if (r >= ridge2) return C(c < 34 ? "#5fb4a4" : "#3f8c88");
    if ((c - 34) ** 2 + (r - 9) ** 2 <= 14) return C((c - 34) ** 2 + (r - 9) ** 2 <= 5 ? "#fff6b0" : "#ffcc22");
    if (r >= 7 && r <= 9 && c > 5 + (r === 7 ? 3 : 0) && c < 16 - (r === 7 ? 3 : 0)) return C("#ffffff");
    return C(r < 9 ? "#3f9ef5" : r < 15 ? "#68bcfc" : "#a6dcff");
  }
  let back = null;
  function buildBack() {
    return layer(() => {
      // 後ろの給紙トレイと用紙
      part(() => poly([[44, 22], [112, 18], [118, 60], [38, 60]], lin(40, 20, 120, 64, R("#8c8eb0", "#6b6d90", "#4c4d6e"))));
      part(() => rect(50, 25, 60, 36, lin(50, 20, 112, 70, R("#ffffff", "#f1f3fb", "#d9ddef"))), "#4c4d6e", 2);
      for (let y = 31; y < 52; y += 5) rect(58, y, 44 - ((y * 7) % 19), 2, "#c2c9e4");
      // 天面（原稿台のふた）
      part(() => poly([[30, 55], [134, 55], [148, 76], [16, 76]], lin(50, 50, 100, 82, WHITEISH.slice().reverse(), grain)), "#45426a");
      path([[31, 56], [133, 56]], "#ffffff", 1);
      path([[26, 66], [138, 66]], "#b3b5d2", 1); path([[26, 67], [138, 67]], "#ffffff", 1);
      path([[66, 73], [98, 73]], "#8f8db4", 2);
    });
  }
  let front = null;
  function buildFront() {
    return layer(() => {
      part(() => rrect(14, 76, 137, 50, 9, lin(70, 72, 84, 128, ["#ffffff", "#f8f9fd", "#e9ebf6", "#d0d2e6", "#a9a9ca"].map(C), grain)), "#45426a");
      rect(20, 78, 125, 1, "#ffffff");
      rect(16, 84, 133, 1, "#aeb0ce"); rect(16, 85, 133, 1, "#ffffff");
      // 右の側面の暗がり
      part(() => rect(142, 86, 8, 33, lin(140, 86, 152, 100, R("#c6c7de", "#9c9cc0", "#77759c"))), 0);
      // 排紙口
      part(() => rrect(46, 94, 72, 12, 4, lin(46, 93, 46, 108, R("#131022", "#221f38", "#3a3759"))), "#8f8db4");
      // 操作パネル
      part(() => rrect(20, 89, 22, 18, 3, DARK[1]), "#77759c");
      rect(23, 109, 7, 5, "#c6c9de"); rect(23, 109, 7, 1, "#ffffff"); rect(33, 109, 7, 5, "#c6c9de"); rect(33, 109, 7, 1, "#ffffff");
      // 下の用紙カセット
      rect(20, 117, 124, 1, "#8f8db4"); rect(20, 118, 124, 1, "#ffffff");
      rect(68, 120, 28, 3, "#9c9cc0");
      // インク残量
      ["#1fc4f2", "#ff4a9c", "#ffd224", "#34304c"].forEach((c, k) => { rect(124 + k * 5, 90, 4, 12, "#55537a"); rect(124 + k * 5, 93 + ((k * 3) % 5), 4, 9 - ((k * 3) % 5), c); rect(124 + k * 5, 93 + ((k * 3) % 5), 1, 9 - ((k * 3) % 5), "#ffffff"); });
      // 脚
      for (const x of [24, 128]) part(() => rrect(x, 126, 14, 5, 2, DARK[2]));
    });
  }
  function scene(t, a) {
    back || (back = buildBack());
    front || (front = buildFront());
    blit(back);
    blit(front);
    // 受けトレイ
    part(() => poly([[46, 106], [118, 106], [128, 146], [36, 146]], lin(60, 104, 100, 150, R("#c3c5de", "#a8a9c8", "#8a89ae", "#6b6990"), grain)), "#3d3a60", 2);
    path([[47, 107], [38, 144]], "#e8e9f6", 1);
    rect(66, 141, 32, 3, "#5c5a82"); rect(66, 144, 32, 1, "#d6d7ea");
    // 写真の動き：前の1枚が下へ消え、次の1枚がすっと出る
    const ease = q => q * q * (3 - 2 * q);
    const H = 36, SLOT = 101, REST = 106;
    const draw = (head, len, drop, fade) => {
      part(() => {
        for (let r = 0; r < len; r++) {
          const v = H - len + r, y = head + r + drop;
          if (y > 142) break;
          const wid = 46 + Math.round((y - SLOT) * 0.22), x0 = 82 - Math.floor(wid / 2);
          for (let i = 0; i < wid; i++) {
            if (fade && dth(x0 + i, y) + 0.5 < fade) continue;
            put(x0 + i, y, photoAt(Math.floor(i * 46 / wid), v));
          }
        }
      }, fade ? 0 : "#3d3a60", fade ? 0 : 2);
    };
    if (t < 9) { const q = ease(t / 9); draw(REST, H, Math.round(q * 20), q * 0.95); }
    if (t >= 8) {
      const q = ease(Math.min(1, (t - 8) / 28));
      draw(SLOT + Math.round(q * (REST - SLOT)), Math.max(1, Math.round(q * H)), 0, 0);
    }
    // 排紙口の上唇
    rect(48, 95, 68, 5, "#181428"); rect(48, 99, 68, 1, "#4a4770");
    rect(46, 91, 72, 2, "#e4e6f4"); rect(46, 90, 72, 1, "#ffffff");
    // 液晶の進み具合
    const p = t < 8 ? 1 : Math.min(1, (t - 8) / 28);
    rect(23, 92, 16, 12, "#0f2446");
    rect(25, 94, 7, 2, "#7ee6ff"); rect(34, 94, 3, 2, "#4a6aa8");
    rect(25, 99, 12, 3, "#274070");
    rect(25, 99, Math.max(1, Math.round(12 * p)), 3, p < 1 ? "#3fd8ff" : "#63ff9c");
    // ランプ
    const busy = t >= 8 && t < 36;
    const on = busy ? (t % 6) < 3 : true;
    part(() => ell(137, 112, 3.4, 3.4, C(on ? (busy ? "#ffb02e" : "#3ff08a") : "#5c6a88")), "#55537a");
    if (on) { put(136, 110, "#ffffff"); put(132, 112, busy ? "#ffd27a" : "#9affc4"); put(141, 112, busy ? "#ffd27a" : "#9affc4"); }
    part(() => ell(127, 112, 3, 3, C("#3f86ee")), "#55537a");
    put(126, 110, "#d6ecff");
    shine(16, 56, 148, 90, -20 + t * 6.2, 13, 0.6);
    outline();
    twinkle(t, 34, 120, 132, 7, "#ffd84a");
    twinkle(t, 12, 137, 44, 5, "#8fdcff");
    twinkle(t, 2, 28, 42, 4, "#8fdcff");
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
return dev_printer_home_hi;
},
function(){
const dev_portable_charger_hi = (() => {
  // 携帯充電アダプター　12fps・48コマ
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

  const STEEL = R("#55587a", "#7f83a2", "#aaaec6", "#d3d6e4", "#f2f3f9", "#ffffff");
  const CASE = R("#7d7ba6", "#a2a1c6", "#c6c6df", "#e2e3f1", "#f5f6fb", "#ffffff");
  function prong(x, y, h) {
    // 側面の厚み
    part(() => poly([[x + 10, y + 5], [x + 14, y + 1], [x + 14, y + h - 5], [x + 10, y + h]], lin(x + 10, y, x + 15, y + h, STEEL.slice(0, 6))));
    part(() => {
      rrect(x, y + 3, 10, h - 3, 3, cylx(x - 2, x + 13, STEEL, brush));
      poly([[x + 1, y + 4], [x + 5, y], [x + 13, y], [x + 10, y + 4]], C("#ffffff"));
    }, "#3d3b5c");
    part(() => ell(x + 5, y + 13, 2.7, 3.2, C("#413f62")), "#a2a4c0");
    put(x + 4, y + 11, "#1f1d34"); put(x + 5, y + 11, "#1f1d34");
    rect(x + 1, y + 6, 1, h - 10, "#ffffff");
  }
  let base = null;
  function buildBase() {
    return layer(() => {
      // 天面と右側面
      part(() => poly([[36, 64], [62, 42], [128, 42], [134, 47], [106, 66]], lin(52, 38, 100, 72, CASE.slice(1).reverse(), grain)), "#4a4674");
      part(() => poly([[104, 66], [132, 44], [135, 49], [135, 118], [132, 122], [106, 142], [104, 140]], lin(106, 60, 138, 130, R("#b4b4d4", "#9492ba", "#76749e", "#595780"), grain)), "#4a4674");
      path([[108, 67], [133, 46]], "#e9eaf6", 1);
      // 側面の仕様ラベル（線だけ）
      for (let k = 0; k < 5; k++) path([[113, 98 + k * 5], [113 + 15 - (k % 3) * 3, 98 + k * 5 - 11 + (k % 3) * 2]], "#5e5c86", 1);
      // 差し込み口の座面
      for (const x of [58, 92]) part(() => poly([[x, 57], [x + 12, 47], [x + 30, 47], [x + 18, 57]], C("#c9cae1")), "#8c8ab2");
      // 正面
      part(() => rrect(30, 62, 77, 81, 11, lin(44, 60, 88, 148, ["#ffffff", "#fafbfe", "#eceef8", "#d5d6ea", "#b4b3d2"].map(C), grain)), "#4a4674");
      path(bez([34, 78], [33, 66], [47, 65]), "#ffffff", 2);
      path([[42, 140], [96, 140]], "#9f9dc2", 1);
      // 端子の周りのくぼみ
      part(() => rrect(40, 99, 57, 35, 7, lin(40, 97, 40, 136, R("#c3c4de", "#e4e5f3", "#f7f8fd"))), "#a3a2c6");
    });
  }
  const BOLT = [[73, 68], [60, 86], [68, 86], [63, 98], [79, 80], [71, 80], [78, 68]];
  function scene(t, a) {
    base || (base = buildBase());
    prong(94, 12, 41);
    blit(base);
    prong(62, 15, 40);
    const glow = (1 - Math.cos(a * 2)) / 2;
    // 稲妻マーク
    part(() => poly(BOLT, lin(66, 66, 76, 100, R("#a8ecff", "#3fc0ff", "#1f78e0", "#1851b0"))), "#17386e", 2);
    path([[72, 69], [63, 83]], "#ffffff", 1);
    // USB-A 口
    part(() => rrect(45, 103, 47, 15, 3, lin(45, 102, 60, 122, STEEL.slice(0, 7).reverse(), brush)), "#3d3b5c");
    rect(48, 106, 41, 9, "#141130");
    rect(50, 107, 37, 4, mix(C("#1f66d8"), C("#3fd0ff"), glow));
    rect(50, 107, 37, 1, mix(C("#6fb0ff"), C("#e6fbff"), glow));
    for (let k = 0; k < 4; k++) rect(54 + k * 8, 110, 4, 1, "#ffe08a");
    // USB-C 口
    part(() => rrect(55, 123, 27, 8, 4, C("#b9bcd2")), "#3d3b5c");
    rrect(58, 125, 21, 4, 2, "#141130");
    rect(61, 126, 15, 2, mix(C("#2a86e8"), C("#9feaff"), glow));
    // 端子から広がる青い光
    for (let y = 97; y < 136; y++) {
      for (let x = 40; x < 97; x++) {
        const i = y * N + x, d = Math.hypot((x + 0.5 - 68.5) / 30, (y + 0.5 - 114) / 19);
        const c = cur[i];
        if (d < 0.7 || d > 1 || (c & 255) < 190 || ((x + y) & 1)) continue;
        cur[i] = mix(c, C("#49bfff"), glow * 0.65);
      }
    }
    // 充電ランプ
    part(() => ell(96, 74, 3.6, 3.6, mix(C("#2a6ab8"), C("#6ee2ff"), glow)), "#5a5886");
    put(95, 72, "#ffffff");
    shine(31, 16, 134, 142, -12 + t * 6, 13, 0.55);
    outline();
    // 立ちのぼる電気の粒
    for (let k = 0; k < 5; k++) {
      const p = ((t * 2 + k * 19) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = side < 0 ? 24 - (k % 3) * 3 + Math.round(2 * Math.sin(p * 9 + k)) : 145 + (k % 3) * 3 + Math.round(2 * Math.sin(p * 9 + k));
      const y = Math.round(132 - p * 56);
      if (p > 0.92) continue;
      if (k < 2) part(() => poly([[x + 2, y - 7], [x - 4, y + 1], [x, y + 1], [x - 2, y + 7], [x + 5, y - 2], [x + 1, y - 2]], C("#5fd2ff")), "#1a5aa0");
      else part(() => rect(x - 1, y - 1, 3, 3, "#8fe4ff"), "#1a5aa0");
    }
    twinkle(t, 8, 104, 14, 6, "#8fdcff");
    twinkle(t, 30, 58, 20, 5, "#ffffff");
    twinkle(t, 20, 88, 119, 5, "#8fdcff");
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
return dev_portable_charger_hi;
},
function(){
const dev_digital_camera_hi = (() => {
  // コンパクトデジカメ　12fps・48コマ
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

  const SILVER = R("#4f5272", "#72769a", "#9a9eb8", "#bfc3d5", "#dde0ec", "#f6f7fc", "#ffffff");
  const BLACK = R("#100e1b", "#1e1c2e", "#302e46", "#4a4866", "#6e6c8e");
  const LX = 95, LY = 93;
  let base = null;
  function ring(cx, cy, r0, r1, color) {
    for (let y = Math.floor(cy - r1); y <= cy + r1; y++) {
      for (let x = Math.floor(cx - r1); x <= cx + r1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
        if (d > r1 || d < r0) continue;
        put(x, y, color(x, y, Math.atan2(dy, dx), d));
      }
    }
  }
  // 金属の輪：左上と右下が明るい
  const metal = (x, y, q) => tone(SILVER, 0.5 + 0.42 * Math.cos((q + 2.3) * 2) + 0.06 * Math.sin(q * 9), x, y);
  function buildBase() {
    return layer(() => {
      // 上面の操作部
      part(() => rrect(110, 42, 22, 12, 3, cylx(108, 134, SILVER, brush)), "#36344f");
      rect(112, 43, 18, 2, "#ffffff");
      part(() => rrect(30, 40, 26, 14, 2, cylx(28, 58, SILVER.slice(0, 9))), "#36344f");
      for (let x = 33; x < 55; x += 3) rect(x, 43, 1, 10, "#55587a");
      rect(32, 41, 22, 1, "#ffffff");
      part(() => ell(96, 51, 7, 4, ball(94, 49, 9, 6, SILVER)), "#36344f");
      // 本体
      part(() => rrect(16, 51, 132, 78, 12, lin(60, 44, 88, 140, ["#ffffff", "#eef0f7", "#d5d8e6", "#bcc0d3", "#a3a7bf", "#81849f"].map(C), brush)), "#36344f");
      rect(24, 53, 116, 2, "#ffffff");
      rect(17, 73, 130, 1, "#8b8eaa"); rect(17, 74, 130, 1, "#ffffff");
      rect(22, 124, 120, 1, "#6a6d8a");
      // 右手の握り（革の質感）
      part(() => rrect(131, 77, 14, 44, 6, (x, y) => tone(BLACK, 0.55 - (x - 131) / 34 + ((x + y * 2) % 4 === 0 ? 0.22 : 0) + (hash(x, y) - 0.5) * 0.2, x, y)), "#36344f", 2);
      // 左下の指かけ
      for (let k = 0; k < 4; k++) { cap(25, 108 + k * 5, 40, 108 + k * 5, 1.2, 1.2, C("#83869f")); rect(25, 110 + k * 5, 15, 1, "#ffffff"); }
      // フラッシュ窓・ファインダー
      part(() => rrect(23, 58, 27, 13, 2, lin(23, 58, 50, 72, R("#ffffff", "#e9ecf6", "#c9c6ae", "#a9a07a"))), "#3c3a58");
      for (let x = 27; x < 49; x += 4) { rect(x, 60, 1, 9, "#8f8866"); rect(x + 1, 60, 1, 9, "#fff7cc"); }
      part(() => rrect(53, 56, 15, 11, 3, lin(53, 56, 68, 69, R("#7fd0ff", "#2a5a9c", "#141b40", "#0b0d22"))), "#3c3a58");
      rect(56, 58, 4, 2, "#ffffff");
      // 小さな飾りボタン
      part(() => ell(30, 83, 5, 5, ball(29, 82, 6, 6, SILVER)), "#55587a");
      part(() => ell(30, 97, 3.4, 3.4, ball(29, 96, 4, 4, BLACK)), "#55587a");
      // レンズの筒（奥行き）
      part(() => { ell(LX - 5, LY - 3, 32, 32, ball(LX - 10, LY - 9, 35, 35, SILVER.slice(0, 8))); }, "#2b2942", 0);
      part(() => { ell(LX, LY, 32, 32, C("#6d7090")); ring(LX, LY, 0, 32, metal); }, "#2b2942", 3);
      ring(LX, LY, 26.5, 28, () => C("#55587a"));
      ring(LX, LY, 23, 26.5, (x, y, q) => tone(BLACK, 0.5 + 0.35 * Math.cos((q + 2.3)) + ((Math.floor((q + 4) * 18) & 1) ? 0.18 : -0.08), x, y));
      ring(LX, LY, 20, 23, (x, y, q) => tone(SILVER, 0.42 - 0.38 * Math.cos((q + 2.3) * 2), x, y));
      ring(LX, LY, 17, 20, () => C("#131022"));
    });
  }
  function scene(t, a) {
    base || (base = buildBase());
    // ストラップ
    const sw = Math.round(2.4 * Math.sin(a));
    const strap = bez([19, 66], [1 + sw, 100], [13 + sw, 137], 16).concat(bez([13 + sw, 137], [22 + sw, 152], [27 + sw, 133], 8), bez([27 + sw, 133], [28, 112], [22, 72], 12));
    part(() => path(strap, C("#c22c48"), 5), INK);
    path(strap.map(p => [p[0] - 1, p[1] - 1]), "#f3647a", 1);
    blit(base);
    part(() => rrect(16, 60, 8, 12, 3, cylx(15, 26, SILVER.slice(0, 9))), "#36344f");
    // ガラス面（コーティングの色が回る）
    const tilt = Math.sin(a) * 2.4;
    ring(LX, LY, 0, 17, (x, y, q, d) => {
      const u = (x + 0.5 - LX) / 17, v = (y + 0.5 - LY) / 17;
      const s = 0.5 - 0.5 * (u * Math.cos(a * 0.5) * 0.3 + v) - d / 60;
      if (d < 7) return tone(R("#05040f", "#0d0b24", "#1d1a48"), 1 - d / 7 + v * 0.4, x, y);
      if (d < 8.2) return C("#5a55c8");
      return tone(R("#0b0c26", "#1c2466", "#2b4bb0", "#4a7fe6", "#8a6ee0"), 0.62 - s * 0.62 + v * 0.46, x, y);
    });
    // 虹色の反射と映り込み
    for (let q = 2.9; q < 4.9; q += 0.04) put(Math.round(LX + Math.cos(q + tilt * 0.1) * 12.5), Math.round(LY + Math.sin(q + tilt * 0.1) * 12.5), q < 3.5 ? "#ff8ad0" : q < 4.2 ? "#d8f6ff" : "#7ee6ff");
    for (let q = 0.3; q < 1.7; q += 0.05) put(Math.round(LX + Math.cos(q + tilt * 0.1) * 13.5), Math.round(LY + Math.sin(q + tilt * 0.1) * 13.5), "#5fd8c8");
    part(() => ell(LX - 7 + tilt, LY - 7, 4.6, 3.6, C("#ffffff")), "#9fd8ff");
    rect(LX + 7 + Math.round(tilt), LY + 7, 3, 2, "#cfefff");
    // 青い電源ランプ
    const glow = (1 - Math.cos(a * 3)) / 2;
    part(() => ell(137, 63, 4.4, 4.4, mix(C("#1c58b0"), C("#4fd4ff"), glow)), "#3c3a58");
    ell(136, 62, 2, 2, mix(C("#5a92e0"), C("#f0fdff"), glow));
    if (glow > 0.5) for (const [dx, dy] of [[-7, 0], [-6, 0], [6, 0], [7, 0], [0, -7], [0, -6], [0, 6], [0, 7]]) put(137 + dx, 63 + dy, "#3fbcff");
    shine(17, 52, 146, 127, -20 + t * 7, 11, 0.6, (x, y) => Math.hypot(x - LX, y - LY) > 18);
    outline();
    // フラッシュ
    const f = t - 20;
    if (f >= 0 && f < 10) {
      const r = [9, 17, 20, 18, 15, 12, 9, 7, 5, 3][f];
      part(() => {
        if (f < 5) ell(36, 64, r * 0.62, r * 0.5, (x, y) => (f < 3 || ((x + y) & 1)) ? C("#fffdf0") : 0);
        for (let k = 0; k < 8; k++) {
          const q = k * TAU / 8 + 0.18, len = k % 2 ? r * 0.75 : r * 1.25;
          cap(36, 64, 36 + Math.cos(q) * len, 64 + Math.sin(q) * len * 0.9, 1.7, 0.4, C(k % 2 ? "#ffe680" : "#fffdf0"));
        }
      }, "#c88a1c");
    }
    twinkle(t, 40, 128, 38, 6, "#8fdcff");
    twinkle(t, 2, 112, 72, 6, "#ffd84a");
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
return dev_digital_camera_hi;
},
function(){
const dev_microphone_usb_hi = (() => {
  // 配信用コンデンサマイク　12fps・48コマ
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

  const CHROME = R("#3a3952", "#63627e", "#9190aa", "#c3c3d6", "#eeeef7", "#ffffff");
  const BODY = R("#0e0c18", "#1b1928", "#2c2a3f", "#46445e", "#6c6a88", "#9a98b4");
  const MX = 95;
  let base = null;
  // 網目の頭：球の丸みに沿って網が詰まる
  function grille(x, y) {
    const u = (x + 0.5 - MX) / 25, v = y < 42 ? (y + 0.5 - 42) / 26 : 0;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const lu = Math.asin(Math.max(-1, Math.min(1, u))) * 25, lv = y < 42 ? 42 + Math.asin(Math.max(-1, Math.min(1, v))) * 26 : y;
    const p = ((Math.floor(lu + lv) % 5) + 5) % 5, q = ((Math.floor(lu - lv) % 5) + 5) % 5;
    const lit = 0.18 + 0.6 * Math.max(0, -0.6 * u - 0.45 * v + 0.66 * z);
    const wire = p === 0 || q === 0;
    return tone(CHROME, wire ? lit + 0.3 : lit - 0.32 + ((p === 1 && q === 1) ? 0.3 : 0), x, y);
  }
  function buildBase() {
    return layer(() => {
      // 台座
      part(() => { ell(MX, 141, 38, 8.5, lin(MX - 38, 136, MX + 38, 150, BODY.slice().reverse())); }, INK);
      part(() => ell(MX, 136, 38, 8.5, lin(MX - 30, 126, MX + 30, 148, BODY.slice(1).reverse(), grain)), "#55536e", 0);
      path(bez([MX - 34, 134], [MX, 125], [MX + 34, 134]), "#a9a7c4", 1);
      // 支柱
      part(() => poly([[MX - 6, 112], [MX + 6, 112], [MX + 5, 135], [MX - 5, 135]], cylx(MX - 7, MX + 7, CHROME)));
      part(() => ell(MX, 135, 9, 3, cylx(MX - 10, MX + 10, CHROME)));
      // U字の腕
      const yoke = bez([MX - 31, 70], [MX - 34, 116], [MX, 116], 14).concat(bez([MX, 116], [MX + 34, 116], [MX + 31, 70], 14).slice(1));
      part(() => path(yoke, C("#55536e"), 7), INK);
      path(yoke.map(p => [p[0] - 1, p[1] - 1]), "#a4a2be", 2);
      path(yoke.map(p => [p[0] - 2, p[1] - 2]), "#e2e1ef", 1);
      // 頭の網
      part(() => { ell(MX, 42, 25, 26, grille); rect(MX - 25, 42, 50, 24, grille); }, INK);
      path(bez([MX - 19, 32], [MX - 13, 20], [MX - 1, 19]), "#ffffff", 2);
      // 銀の帯
      part(() => rrect(MX - 27, 64, 54, 9, 2, cylx(MX - 27, MX + 27, CHROME, brush)), INK);
      rect(MX - 24, 65, 48, 1, "#ffffff");
      // 黒い胴
      part(() => rrect(MX - 25, 73, 50, 33, 10, cylx(MX - 27, MX + 27, BODY, grain)), INK);
      part(() => rect(MX - 22, 98, 44, 2, cylx(MX - 25, MX + 25, CHROME)), 0);
      // 音量つまみ
      part(() => ell(MX + 4, 86, 8, 8, ball(MX + 2, 84, 10, 10, CHROME)), "#0e0c18", 2);
      ell(MX + 4, 86, 4, 4, ball(MX + 5, 87, 5, 5, CHROME.slice(1, 8).reverse()));
      // 腕の固定ねじ
      for (const s of [-1, 1]) {
        part(() => ell(MX + s * 30, 73, 6, 7.5, ball(MX + s * 30 - 2, 70, 8, 9, CHROME)), INK, 2);
        ell(MX + s * 30, 73, 2, 2.6, C("#55536e"));
      }
    });
  }
  function scene(t, a) {
    base || (base = buildBase());
    blit(base);
    // ミュートランプとつまみの印
    const live = (1 - Math.cos(a * 2)) / 2;
    part(() => ell(MX - 13, 86, 3.6, 3.6, mix(C("#b81e3c"), C("#ff6078"), live)), "#0e0c18");
    put(MX - 14, 84, "#ffd6dc");
    const q = -1.9 + 0.9 * Math.sin(a);
    path([[MX + 4, 86], [MX + 4 + Math.cos(q) * 6, 86 + Math.sin(q) * 6]], "#3fd0ff", 2);
    // ポップガードの腕（蛇腹）
    const neck = bez([50, 80], [40, 128], [MX - 8, 124], 22);
    part(() => path(neck, C("#33314a"), 6), INK);
    for (let i = 1; i < neck.length; i++) {
      const p = neck[i];
      rect(p[0] - 2, p[1] - 2, 2, 2, i % 2 ? "#a4a2be" : "#57556f");
    }
    part(() => rrect(MX - 13, 119, 9, 10, 2, cylx(MX - 14, MX - 3, CHROME)), INK);
    // ポップガード：輪と網（すき間から奥が透ける）
    const px0 = 47, py0 = 53 + Math.round(Math.sin(a) * 1.2);
    for (let y = py0 - 27; y <= py0 + 27; y++) {
      for (let x = px0 - 27; x <= px0 + 27; x++) {
        const dx = x + 0.5 - px0, dy = y + 0.5 - py0;
        if (dx * dx + dy * dy > 27 * 27) continue;
        const sheen = (dx + dy * 0.8 + 40 - t * 10 / 3 + 160) % 80 < 9;
        if (((x + y) & 3) === 0 || ((x - y) & 3) === 0) put(x, y, sheen ? "#a8a6c6" : dx + dy < -8 ? "#57557a" : "#353352");
        else if (!cur[y * N + x] && (x & 1) && (y & 1)) put(x, y, "#8482a4");
      }
    }
    part(() => {
      for (let y = py0 - 31; y <= py0 + 31; y++) {
        for (let x = px0 - 31; x <= px0 + 31; x++) {
          const dx = x + 0.5 - px0, dy = y + 0.5 - py0, d = Math.hypot(dx, dy);
          if (d > 31 || d < 26) continue;
          const ang = Math.atan2(dy, dx);
          put(x, y, tone(BODY, 0.4 + 0.42 * Math.cos(ang + 2.25) + (d > 28 && d < 29.4 ? 0.28 : 0), x, y));
        }
      }
    }, INK);
    part(() => ell(51, 82, 6, 5, ball(49, 80, 8, 7, CHROME)), INK);
    shine(MX - 27, 16, MX + 27, 106, -10 + t * 5.5, 9, 0.45, (x, y) => y < 78 || x > MX + 12);
    outline();
    // 青い音波
    for (let k = 0; k < 2; k++) {
      const p = ((t * 2 + k * 24) % 48) / 48;
      for (const [ox, dir, r0] of [[MX + 13, 0, 19], [MX - 13, Math.PI, 69]]) {
        const left = dir > 0;
        const r = left ? r0 + p * 6 : r0 + p * 19;
        const half = left ? 0.17 - p * 0.04 : 0.72 - p * 0.18;
        part(() => {
          for (let s = -half; s <= half; s += 0.018) {
            const ang = dir + s;
            const rr = r + Math.sin(s * 12 + a * 3 + k) * 0.9;
            const x = ox + Math.cos(ang) * rr, y = (left ? 56 : 44) + Math.sin(ang) * rr;
            if (x < 6 || x > 156) continue;
            cap(x, y, x, y, p < 0.5 ? 1.4 : 0.9, p < 0.5 ? 1.4 : 0.9, C(p < 0.35 ? "#36c4ff" : p < 0.7 ? "#72d8ff" : "#a6e8ff"));
          }
        }, p < 0.7 ? "#1a64b0" : "#4a94cc");
      }
    }
    twinkle(t, 14, MX - 10, 24, 6, "#8fdcff");
    twinkle(t, 36, 130, 118, 5, "#8fdcff");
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
return dev_microphone_usb_hi;
},
function(){
const street_bus_shelter_hi = (() => {
  // 屋根付きバス停　12fps・48コマ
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

  const FRAME = R("#5f6488", "#8b90b0", "#bcc0d6", "#e6e8f2", "#ffffff");
  const TIMBER = R("#5a2a14", "#86431c", "#b0642a", "#d28a3e", "#efb45e", "#ffd88a");
  const ROOF = R("#1a4f9e", "#2470c4", "#3a97de", "#63bcf0", "#a4defc", "#e0f6ff");
  const post = (x, y0, y1) => {
    part(() => rect(x, y0, 6, y1 - y0, cylx(x - 1, x + 7, FRAME)), "#33355a", 2);
    part(() => rrect(x - 2, y1 - 4, 10, 5, 2, cylx(x - 3, x + 9, FRAME.slice(0, 7))), "#33355a");
  };
  const roofTop = x => 38 - 17 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 10) / 132)) * 0.86 + 0.22);
  let base = null;
  function buildBase() {
    return layer(() => {
      // 歩道
      part(() => poly([[18, 136], [146, 136], [150, 148], [14, 148]], lin(20, 132, 60, 152, R("#d9dbe6", "#c2c4d4", "#a9abc0", "#8e90a8"), stone)), "#4a4a66");
      for (let x = 22; x < 146; x += 22) path([[x + 4, 137], [x - 1, 147]], "#7d7f9a", 1);
      rect(17, 142, 130, 1, "#8e90a8"); rect(17, 143, 130, 1, "#e6e7f0");
      // 奥の支柱
      post(30, 40, 137);
      post(110, 38, 137);
      // 背面のガラス
      part(() => rect(35, 47, 76, 74, (x, y) => {
        const d = (x + y * 0.7) % 62;
        let v = 0.9 - (y - 47) / 190;
        if (d > 14 && d < 23) v += 0.18;
        else if (d > 26 && d < 29) v += 0.14;
        return tone(R("#8ec6e4", "#aedcf0", "#cbecf8", "#e4f7fd", "#f8feff"), v, x, y);
      }), "#4a5580");
      for (const x of [72, 74]) rect(x, 47, 1, 74, x === 72 ? "#7f87ac" : "#ffffff");
      rect(35, 112, 76, 3, "#b7bdd6"); rect(35, 112, 76, 1, "#ffffff");
      // 路線図の掲示板
      part(() => rrect(41, 55, 27, 34, 2, C("#f7f6ee")), "#4a5580", 2);
      rect(43, 57, 23, 4, "#2f6fc4"); rect(45, 58, 8, 2, "#ffffff");
      path([[47, 65], [47, 74], [56, 80], [62, 85]], "#e5484d", 2);
      path([[62, 64], [56, 70], [56, 85]], "#2fa45c", 2);
      path([[44, 82], [52, 77], [64, 73]], "#f0a422", 2);
      for (const [x, y] of [[47, 65], [47, 74], [56, 80], [62, 85], [62, 64], [56, 70], [64, 73]]) { rect(x - 1, y - 1, 3, 3, "#33355a"); put(x, y, "#ffffff"); }
      // ベンチ：背もたれと座面
      for (const x of [47, 97]) part(() => rect(x, 92, 4, 30, cylx(x - 1, x + 5, FRAME.slice(0, 7))), "#33355a");
      for (const y of [93, 102]) {
        part(() => rrect(39, y, 69, 7, 2, lin(60, y - 2, 62, y + 9, TIMBER.slice().reverse(), wood)), "#3d1c10", 2);
        rect(41, y + 1, 65, 1, "#ffdc96");
        put(49, y + 3, "#3d1c10"); put(99, y + 3, "#3d1c10");
      }
      part(() => poly([[39, 114], [108, 114], [113, 121], [35, 121]], lin(40, 110, 44, 122, TIMBER.slice(3).reverse(), wood)), "#3d1c10");
      part(() => rect(35, 121, 78, 5, lin(35, 120, 35, 127, TIMBER.slice(1, 7).reverse(), wood)), "#3d1c10", 2);
      for (const x of [41, 103]) { part(() => rect(x, 126, 5, 14, cylx(x - 1, x + 6, FRAME.slice(0, 7))), "#33355a"); rect(x - 2, 139, 9, 2, "#5f6488"); }
      // 手前の支柱
      post(19, 42, 143);
      // 屋根：曲面の透明板
      part(() => {
        for (let x = 15; x < 143; x++) {
          const top = Math.round(roofTop(x)), low = Math.round(roofTop(x) * 0.35 + 34);
          for (let y = top; y < low; y++) {
            const v = (y - top) / (low - top);
            const d = (x - y * 1.4 + 400) % 46;
            put(x, y, tone(ROOF, 0.86 - v * 0.52 - (x - 10) / 520 + (d < 5 ? 0.16 : 0), x, y));
          }
        }
      }, "#153a6e", 3);
      for (let x = 15; x < 143; x++) {
        const top = Math.round(roofTop(x)), low = Math.round(roofTop(x) * 0.35 + 34);
        put(x, top, "#ffffff"); put(x, top + 1, "#cdeeff");
        for (let y = low; y < low + 5; y++) put(x, y, y === low ? "#ffffff" : y === low + 4 ? "#6a7098" : y === low + 3 ? "#a9aecb" : "#e4e6f2");
        put(x, low + 5, "#33355a");
        if ((x - 10) % 26 === 0) for (let y = top + 1; y < low; y++) { put(x, y, "#e4f6ff"); put(x + 1, y, "#2468b0"); }
      }
      rect(14, Math.round(roofTop(15)), 1, 12, "#33355a"); rect(143, Math.round(roofTop(142)), 1, 12, "#33355a");
      // バス停の標識
      part(() => rect(134, 62, 5, 79, cylx(133, 140, FRAME)), "#33355a", 2);
      part(() => rrect(131, 138, 11, 5, 2, C("#8b90b0")), "#33355a");
      part(() => rrect(124, 95, 26, 29, 3, lin(124, 95, 150, 126, R("#ffffff", "#f1f2f8", "#d4d7e8"))), "#33355a", 2);
      rect(127, 98, 20, 3, "#2f6fc4");
      for (let k = 0; k < 5; k++) { rect(127, 104 + k * 4, 5, 2, "#33355a"); rect(134, 104 + k * 4, 13 - (k * 5) % 7, 2, k === 2 ? "#e5484d" : "#9296b4"); }
      part(() => ell(136.5, 75, 15, 15, ball(132, 69, 20, 20, R("#0f3f8c", "#1c66c0", "#2f8ae0", "#64b4f6"))), "#16264e", 2);
      for (let q = 0; q < TAU; q += 0.05) put(Math.round(136 + Math.cos(q) * 13), Math.round(74.5 + Math.sin(q) * 13), "#ffffff");
      // バスの絵
      rrect(129, 67, 15, 13, 3, "#ffffff");
      rect(131, 69, 11, 5, "#2470c4"); rect(136, 69, 1, 5, "#ffffff");
      rect(131, 76, 2, 2, "#f5b422"); rect(140, 76, 2, 2, "#f5b422");
      rect(130, 80, 3, 3, "#ffffff"); rect(140, 80, 3, 3, "#ffffff");
      // 足元の草
      for (const [x, s] of [[22, 1], [117, 1], [143, 0]]) {
        part(() => {
          for (let k = -2; k <= 2; k++) cap(x + k * 2, 141, x + k * 3.4, 133 + Math.abs(k) * 2 - s, 1.5, 0.5, C(k & 1 ? "#2f8f45" : "#54bc58"));
        }, "#1c4a2c");
      }
    });
  }
  function scene(t, a) {
    base || (base = buildBase());
    blit(base);
    // 屋根を滑る光の帯
    const pos = -20 + t * 5.4;
    const onRoof = (x, y) => y < roofTop(x) * 0.35 + 34 && x < 143;
    shine(10, 20, 142, 47, pos, 15, 0.7, onRoof);
    shine(10, 20, 142, 47, pos + 22, 5, 0.5, onRoof);
    // 屋根越しの光がベンチを照らす
    const bx = 30 + t * 2.4;
    for (let y = 93; y < 126; y++) {
      for (let x = 35; x < 113; x++) {
        const d = x + (y - 93) * 0.6 - bx, i = y * N + x;
        if (d >= 0 && d < 15 && (cur[i] & 255) > 110 && cur[i] !== INK) cur[i] = mix(cur[i], C("#fff2bc"), d > 3 && d < 12 ? 0.5 : 0.25);
      }
    }
    outline();
    // 舞う葉
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      const x = Math.round(143 - p * 112 - k * 6), y = Math.round(104 + p * 30 + 7 * Math.sin(p * 11 + k * 2));
      if (p > 0.04 && p < 0.96) {
        const flat = Math.sin(p * 22) > 0;
        part(() => poly(flat ? [[x - 5, y], [x, y - 3], [x + 5, y - 1], [x, y + 2]] : [[x - 2, y - 4], [x + 2, y - 2], [x + 3, y + 4], [x - 2, y + 1]], C(k ? "#f0a030" : "#7ccc48")), "#5a3a14");
        put(x, y, "#fff0b0");
      }
    }
    twinkle(t, 6, 27, 30, 7, "#8fdcff");
    twinkle(t, 28, 104, 58, 5, "#8fdcff");
    twinkle(t, 38, 146, 62, 4, "#ffffff", "#2470c4");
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
return street_bus_shelter_hi;
},
function(){
const street_zebra_sign_hi = (() => {
  // 横断旗ボックス　12fps・48コマ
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

  const CONC = R("#5a586e", "#7a788e", "#9c9aac", "#bcbbca", "#dad9e2", "#f0eff4");
  const YELLOW = R("#a8620a", "#d08c0c", "#f0b414", "#ffd21e", "#ffe352", "#fff4a8");
  const CANE = R("#4a2c18", "#7a4a24", "#b07838", "#e0ac5c");
  let base = null;
  function buildBase() {
    return layer(() => {
      // 歩道と横断歩道の白線
      part(() => poly([[22, 140], [126, 140], [146, 151], [12, 151]], lin(30, 136, 60, 156, R("#b4b4c4", "#9a9aac", "#7e7e94"), stone)), "#44425a");
      for (const x of [66, 90, 114]) part(() => poly([[x, 142], [x + 13, 142], [x + 20, 149], [x + 5, 149]], lin(x, 141, x + 8, 152, R("#ffffff", "#eeeef4", "#d0d0de"), grain)), 0);
      // 電柱
      part(() => poly([[34, 12], [56, 12], [59, 146], [31, 146]], cylx(31, 60, CONC, stone)), "#35334a");
      part(() => ell(45, 12, 11, 3.5, lin(34, 9, 56, 16, CONC.slice(3).reverse())), "#35334a");
      // 足場ボルトと帯金
      for (const [y, s] of [[30, -1], [46, 1], [62, -1], [128, -1]]) {
        part(() => rect(s < 0 ? 25 : 55, y, 10, 4, lin(0, y, 0, y + 4, CONC.slice(5).reverse())), "#35334a");
        rect(s < 0 ? 24 : 64, y - 1, 2, 6, "#55536a");
      }
      for (const y of [76, 120]) {
        part(() => rect(32, y, 28, 6, cylx(30, 62, CONC.slice(0, 7))), "#35334a", 2);
        rect(54, y + 2, 2, 2, "#35334a");
      }
      // ケースの上面と開口
      part(() => poly([[52, 88], [66, 76], [120, 76], [108, 88]], lin(60, 72, 104, 92, YELLOW.slice(5).reverse())), "#6a3c0c");
      part(() => poly([[62, 85], [70, 79], [112, 79], [104, 85]], C("#5a3408")), "#a86a10");
      // ケース側面
      part(() => poly([[108, 88], [120, 76], [121, 124], [108, 137]], lin(108, 84, 122, 134, R("#d08c0c", "#a8660a", "#80490a"), grain)), "#5a300c");
    });
  }
  let front = null;
  function buildFront() {
    return layer(() => {
      part(() => rrect(50, 88, 59, 50, 5, lin(66, 84, 90, 144, ["#ffe75c", "#ffd21e", "#f4bc16", "#dc9c0e"].map(C), grain)), "#5a300c", 2);
      rect(54, 90, 50, 2, "#fff4a8");
      rect(52, 133, 55, 1, "#a8660a");
      // 白い表示板と歩く子どもの絵
      part(() => rrect(58, 95, 43, 37, 3, lin(58, 95, 101, 133, R("#ffffff", "#fbfbf6", "#e6e5e0"))), "#8a5a0e");
      const k = C("#25203a");
      ell(75, 103, 4.5, 4.5, k);
      rect(71, 99, 9, 3, k); rect(79, 101, 3, 1, k);
      cap(76, 109, 78, 117, 3.2, 2.8, k);
      cap(76, 110, 69, 115, 1.4, 1.2, k);
      cap(77, 110, 85, 109, 1.4, 1.2, k);
      cap(77, 118, 71, 127, 1.8, 1.4, k);
      cap(79, 118, 85, 122, 1.8, 1.5, k);
      cap(85, 122, 85, 128, 1.5, 1.4, k);
      path([[86, 112], [86, 99]], k, 2);
      poly([[87, 99], [97, 101], [95, 106], [87, 106]], C("#f4b80e"));
      path([[87, 99], [97, 101], [95, 106], [87, 106]], k, 1);
      for (const x of [61, 96]) rect(x, 128, 3, 2, "#8a88a0");
      for (const [x, y] of [[54, 93], [103, 93], [54, 132], [103, 132]]) { ell(x, y, 2, 2, C("#a8660a")); put(x - 1, y - 1, "#fff4a8"); }
    });
  }
  // 風にはためく旗
  function flag(px, py, t, phase, len, hgt) {
    const a = t / 48 * TAU;
    const wave = i => 4.6 * Math.sin(i * 0.17 - a * 3 + phase) * (i / len);
    part(() => {
      for (let i = 0; i < len; i++) {
        const dy = wave(i), slope = wave(i + 2) - wave(i - 2);
        const top = Math.round(py + dy + i * 0.08), h = Math.round(hgt - i * 0.06);
        for (let j = 0; j < h; j++) {
          const v = 0.66 - slope * 0.19 - (j / h) * 0.18 + (j < 2 ? 0.2 : 0);
          put(px + i, top + j, tone(YELLOW, v + (((px + i + j) & 3) === 0 ? -0.05 : 0), px + i, top + j));
        }
        put(px + i, top + h - 6, slope > 0.8 ? "#a8620a" : "#d08c0c");
      }
    }, "#5a300c", 2);
    // 旗の黒い丸印
    const cx = px + Math.round(len * 0.48), cy = py + wave(len * 0.48) + hgt * 0.46;
    part(() => ell(cx, cy, 6, 6, C("#2b2440")), "#a8620a");
    ell(cx, cy, 2.6, 2.6, C("#ffd21e"));
  }
  function scene(t, a) {
    base || (base = buildBase());
    front || (front = buildFront());
    blit(base);
    const s1 = Math.round(1.2 * Math.sin(a * 2)), s2 = Math.round(1.2 * Math.sin(a * 2 + 2));
    // 旗竿
    part(() => tube(68, 90, 68 + s1, 19, 2.6, 2.4, CANE), "#2c1a10");
    part(() => tube(97, 90, 101 + s2, 49, 2.6, 2.4, CANE), "#2c1a10");
    flag(70 + s1, 23, t, 0, 52, 29);
    flag(103 + s2, 55, t, 2.2, 45, 25);
    part(() => ell(68 + s1, 18, 4, 4, ball(66 + s1, 16, 5, 5, R("#8a1830", "#e0344a", "#ff8a8a"))), INK);
    part(() => ell(101 + s2, 48, 4, 4, ball(99 + s2, 46, 5, 5, R("#8a1830", "#e0344a", "#ff8a8a"))), INK);
    blit(front);
    // 反射の光
    shine(51, 77, 120, 137, -30 + t * 8, 10, 0.55, (x, y) => y > 88 ? (x < 58 || x > 101 || y < 95) : true);
    outline();
    // そよ風の線
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      const x = Math.round(104 + p * 40), y = 80 + k * 17 + (k === 2 ? 6 : 0);
      if (p < 0.75 && x + 9 < 156 && (k === 2 || x > 126)) {
        part(() => { for (let i = 0; i < 10; i++) rect(x + i, y + Math.round(Math.sin(i * 0.5 + p * 8) * 1.5), 1, 2, "#bfe6ff"); }, "#5a98c8");
      }
    }
    twinkle(t, 12, 112, 88, 6, "#ffd84a");
    twinkle(t, 34, 78, 14, 5, "#ffd84a");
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
return street_zebra_sign_hi;
}
]);
