window.pixelBatch("7981-16bit",[
function(){
const ceramic_match_striker_16bit = (() => {
  // 擦り面とマッチが一体化した小さな陶器壺　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  // size 72
  const GLAZE = ["#111a48", "#1b2c74", "#2746a4", "#3c6ad0", "#76a8f0"];
  function match(bx, by, tx, ty) {
    part(() => cap(bx, by, tx, ty, 1, 1, ["#a4713c", "#dcae64", "#fff0bc"]));
    part(() => ell(tx, ty - 1, 2.6, 3.4, RED));
    px(tx - 1, ty - 3, "#ffd8b0"); px(tx - 1, ty - 2, "#ffab7c");
  }
  function art(f, t) {
    part(() => ell(34, 61, 17, 2, ["#6a5a78", "#8a7a94", "#aa9cb0"]));
    // 口の奥
    part(() => ell(34, 27, 14, 4, GLAZE));
    ell(34, 27, 11, 2, "#0c1030");
    match(30, 30, 23, 13);
    match(36, 30, 43, 12);
    match(33, 30, 32, 8);
    match(38, 30, 49, 18);
    match(29, 30, 19, 20);
    // 壺の胴
    part(() => {
      for (let y = 28; y <= 61; y++) {
        const v = (y - 44) / 19;
        let half = 21 * Math.sqrt(Math.max(0, 1 - v * v * 0.92));
        if (y < 31) half = 15;
        for (let x = Math.ceil(34 - half); x <= 34 + half; x++) {
          if (y < 31 && Math.hypot((x - 34) / 13.5, (y - 27) / 3.4) < 1) continue;
          const u = (x - 34) / (half + 0.5);
          const l = -0.55 * u - 0.3 * v + 0.55 * Math.sqrt(Math.max(0, 1 - u * u));
          px(x, y, tone(GLAZE, (l + 0.35) * 3.9));
        }
      }
    });
    // 口の縁
    arc(34, 28, 14, 3.6, 0.15, Math.PI - 0.15, GLAZE[4]);
    arc(34, 29, 14, 3.6, 0.2, Math.PI - 0.2, GLAZE[1]);
    // 素焼きの擦り帯
    for (let y = 44; y <= 55; y++) {
      for (let x = 12; x <= 56; x++) {
        const v = (y - 44) / 19, half = 21 * Math.sqrt(Math.max(0, 1 - v * v * 0.92));
        const bow = 2.6 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 21) ** 2));
        if (Math.abs(x - 34) > half || y - bow < 43 || y - bow > 52) continue;
        const u = (x - 34) / 21;
        let k = u < -0.62 ? 2 : u < -0.1 ? 3 : u < 0.4 ? 2 : u < 0.75 ? 1 : 0;
        const g = (x * 7 + y * 13 + x * y) % 11;
        if (g < 3) k -= 1; else if (g === 5) k += 1;
        if (y - bow < 44 || y - bow > 51) k = -1;
        px(x, y, k < 0 ? "#4a2418" : tone(["#7a3a22", "#a85c34", "#cc8450", "#ecb47c"], k));
      }
    }
    // こすり跡
    path([[21, 49], [28, 53]], "#6c1226"); path([[24, 49], [28, 51]], "#ffd8a8"); path([[37, 52], [44, 50]], "#ffd8a8");
    // 釉薬の艶(ゆっくり移ろう)
    const s = Math.round(Math.sin(t) * 2);
    path([[20 + s, 34], [17 + s, 37], [16 + s, 41]], "#c8e4ff", 2);
    rect(22 + s, 32, 2, 2, W);
    path([[46, 57], [50, 54]], "#5a8ce0");
    // 白い小花の絵付け
    for (const [x, y] of [[34, 37], [43, 39], [27, 40]]) {
      for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) rect(x + dx, y + dy, 1, 1, "#e8f2ff");
      px(x - 1, y - 1, "#a2c4f8"); px(x + 1, y - 1, "#a2c4f8"); px(x - 1, y + 1, "#a2c4f8"); px(x + 1, y + 1, "#a2c4f8");
      px(x, y, GOLD[3]);
    }
    // 灯るマッチ先
    const p = (f % 48);
    if (p < 24) {
      star(31, 6, Math.round(1 + 3 * Math.sin(p / 24 * Math.PI)), "#ffd24a", "#8a3a0e");
    }
    part(() => ell(32, 7, 2.2, 2.6, p < 24 ? ["#da3834", "#f56648", "#ffab7c", "#fff29a"] : RED));
    twinkle(f, 30, 49, 16, "#ffd24a", "#8a3a0e");
    twinkle(f, 38, 55, 34, "#a2dcfa");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 2;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_match_striker_16bit;
},
function(){
const fx_dandelion_wish_drift_16bit = (() => {
  // 柔らかな光粒と白い綿毛がふわりと舞う癒やし風　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  // size 72
  function ribbon(y0, amp, phase, f) {
    const at = (u) => [7 + u * 52, y0 - u * 20 + Math.sin(u * 7 + phase * 9) * amp];
    const head = ((f / 48 + phase) % 1);
    for (let i = 0; i <= 70; i++) {
      if ((head - i / 70 + 1) % 1 > 0.34) { const [x, y] = at(i / 70); px(x, y, "#5cac8c"); }
    }
    part(() => {
      for (let i = 0; i <= 90; i++) {
        const u = i / 90, d = (head - u + 1) % 1;
        if (d >= 0.34) continue;
        const [x, y] = at(u);
        px(x, y, "#f4fff4");
        if (d < 0.24 && d > 0.03) px(x, y + 1, "#a4e4b0");
      }
    }, "#3c8c6c");
  }
  function seed(x, y, ang, sq, r) {
    const ux = Math.sin(ang), uy = -Math.cos(ang);
    const cx = x + ux * 2, cy = y + uy * 2;
    line(x - ux * 5, y - uy * 5, cx, cy, "#5a7a50");
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = ang + (i - 2) * 0.72, len = r * (i % 2 ? 0.86 : 1);
        const ex = cx + Math.sin(a) * len * sq, ey = cy - Math.cos(a) * len;
        line(cx, cy, ex, ey, i % 2 ? "#e4f6f4" : "#ffffff");
        px(ex - 1, ey, W); px(ex + 1, ey, W); px(ex, ey - 1, W);
      }
    }, "#4c8494");
    ell(cx, cy, 1.2, 1.2, "#ffe880");
    part(() => cap(x - ux * 4, y - uy * 4, x - ux * 7, y - uy * 7, 1.3, 0.5, ["#6a4418", "#a87830", "#e0b860"]), "#3a2410");
  }
  function art(f, t) {
    ribbon(52, 4, 0.0, f);
    ribbon(63, 3, 0.45, f);
    ribbon(33, 3.5, 0.72, f);
    const home = [[13, 46], [18, 20], [33, 52], [36, 25], [52, 42], [51, 15]];
    home.forEach(([hx, hy], i) => {
      const a = t + i * 1.7;
      const x = hx + Math.sin(a) * 2 + Math.cos(a), y = hy - Math.sin(a) * 2.5;
      seed(x, y, 0.35 + Math.sin(a) * 0.5, 0.7 + 0.3 * Math.abs(Math.cos(a + i)), i % 2 === 0 ? 8.6 : 7.8);
    });
    // 温かな光の粒
    for (let i = 0; i < 8; i++) {
      const p = (f / 48 + i * 0.379) % 1;
      const x = 8 + ((i * 17) % 40) + p * 12 + Math.sin(p * TAU + i) * 2, y = 61 - ((i * 23) % 34) - p * 16;
      const r = Math.sin(p * Math.PI) * 2.4;
      if (r < 0.5) continue;
      if (i % 3 === 0) star(x, y, r + 0.8, "#ffd24a", "#9a5a10");
      else part(() => ell(x, y, r * 0.6, r * 0.6, ["#f7c83c", "#ffe680", "#fffbe0"]), "#a06814");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 2;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_dandelion_wish_drift_16bit;
},
function(){
const toy_popcorn_popper_walker_16bit = (() => {
  // 押すと透明ドームで玉が跳ねる手押し玩具　12fps・48コマ
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  // size 74
  const PLASTIC = ["#8a8cb0", "#b8bcd8", "#e0e6f4", "#ffffff"];
  function wheel(x, y, f, dir) {
    part(() => ell(x, y, 8, 8, BLUE));
    part(() => ell(x, y, 5, 5, ["#2f6cc4", "#4ea2e6", "#a2dcfa"]), BLUE[0]);
    for (let i = 0; i < 4; i++) {
      const a = f / 48 * TAU * 2 * dir + i * Math.PI / 2;
      line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, BLUE[1]);
      px(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5, "#a2dcfa");
    }
    part(() => ell(x, y, 2, 2, GOLD));
  }
  function art(f, t) {
    // 押し棒
    part(() => cap(11, 10, 36, 39, 2.2, 2.2, PLASTIC));
    part(() => cap(5, 13, 16, 5, 2.6, 2.6, RED));
    part(() => { ell(5, 13, 3, 3, GOLD); ell(16, 5, 3, 3, GOLD); });
    // 車軸と受け皿
    part(() => { rect(24, 55, 34, 3, STEEL[2]); });
    // ドーム
    part(() => {
      for (let y = 23; y <= 49; y++) for (let x = 24; x <= 58; x++) {
        const u = (x - 41) / 17, v = (y - 43) / 20;
        const d = u * u + v * v;
        if (d > 1) continue;
        px(x, y, d > 0.82 ? (u + v < -0.3 ? "#e8fbff" : "#8ac4e0") : u + v > 0.25 ? "#b4ddf0" : "#d4f0fc");
      }
    }, "#2c4670");
    // 跳ねる玉
    const balls = [
      [32, 9, 0, 2, RED], [41, 17, 5, 1, BLUE], [50, 10, 9, 2, GOLD], [37, 8, 14, 3, ["#14603c", "#24a04c", "#5ed058", "#c4f48a"]],
      [46, 14, 19, 2, RED], [31, 5, 3, 3, GOLD], [51, 4, 11, 3, BLUE]
    ];
    for (const [x, h, ph, sp, ramp] of balls) {
      const y = 45 - Math.abs(Math.sin((f + ph) / 48 * Math.PI * sp * 2)) * h;
      part(() => ell(x, y, 3.4, 3.4, ramp), "#3a2448");
      px(x - 1, y - 1, W);
    }
    // ガラスの反射
    arc(41, 43, 14, 17, 3.45, 4.15, W, 2);
    arc(41, 43, 14, 17, 4.35, 4.5, W, 2);
    arc(41, 43, 14, 16, 5.9, 6.2, "#eefcff");
    part(() => { ell(41, 22, 3, 2, RED); });
    // 台
    part(() => { rect(24, 47, 35, 8, (x, y) => tone(RED, y < 49 ? 3 : y < 53 ? 2 : 1)); });
    part(() => rect(23, 47, 37, 2, (x) => (x < 46 ? GOLD[4] : GOLD[2])));
    for (let x = 29; x <= 53; x += 8) { ell(x, 52, 1.5, 1.5, "#fff29a"); }
    wheel(24, 55, f, 1);
    wheel(58, 55, f, 1);
    // ポン!
    if (f % 24 < 8) {
      const k = f % 24;
      for (const [x, y, dx, dy] of [[28, 24, -1, -1], [54, 24, 1, -1], [59, 34, 1, 0]]) {
        part(() => line(x + dx * k / 3, y + dy * k / 3, x + dx * (3 + k / 3), y + dy * (3 + k / 3), "#ffd24a"), "#8a3a0e");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 3;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_popcorn_popper_walker_16bit;
},
function(){
const orient_control_flag_16bit = (() => {
  // 紅白の三角旗が立つオリエンテーリング点　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  // size 72
  function face(x0, x1, top, bot, sway, shade) {
    const w = x1 - x0;
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / w;
      const t0 = top(u), b0 = bot(u);
      for (let y = Math.floor(t0); y <= b0; y++) {
        const v = (y - t0) / (b0 - t0 || 1);
        const dx = Math.round(sway * Math.max(0, Math.min(1, (y - 14) / 28)));
        const white = u + v < 1;
        const fold = Math.sin(u * 5 + v * 3 - sway * 0.8);
        const k = fold > 0.55 ? 1 : fold < -0.6 ? -1 : 0;
        const c = white ? tone(["#9a9cc4", "#c4c8e4", "#e8ecfa", "#ffffff"], 2 - shade + k) : tone(RED, 3 - shade + k);
        px(x + dx, y, c);
      }
    }
  }
  function art(f, t) {
    const sway = Math.sin(t * 2) * 3.2;
    // 草地
    part(() => ell(34, 61, 17, 3, ["#1f6e3c", "#35a44a", "#6ed45a"]));
    // 白い細柱
    part(() => cyl(32, 9, 5, 52, ["#7c80a8", "#aab0d0", "#dce2f2", "#ffffff"]));
    for (let y = 46; y < 60; y += 6) rect(32, y, 5, 2, RED[2]);
    part(() => ell(34, 7, 3, 3, GOLD));
    part(() => {
      for (const [x, h, d] of [[20, 7, -2], [24, 10, -1], [28, 6, 1], [40, 8, 1], [45, 10, 2], [49, 6, 2]]) {
        const s = Math.sin(t * 2 + x) * 1.2;
        poly([[x - 2, 61], [x + d + s, 61 - h], [x + 2, 61]], ["#1f6e3c", "#35a44a", "#6ed45a", "#c4f48a"]);
      }
    }, "#10341f");
    // 三角柱の布マーカー
    const tilt = Math.sin(t * 2 - 1) * 1.2;
    part(() => {
      face(11, 34, (u) => 14 + u * 4 + tilt * (1 - u), (u) => 38 + u * 6 + tilt * (1 - u), sway, 0);
      face(35, 56, (u) => 18 - u * 4 - tilt * u, (u) => 44 - u * 6 - tilt * u, sway, 1);
    });
    path([[11, 14 + tilt], [34, 18], [56, 14 - tilt]], "#ffffff");
    path([[34, 19], [34 + Math.round(sway), 43]], "#6a3050");
    part(() => { rect(30, 14, 9, 4, STEEL[3]); rect(30, 17, 9, 1, STEEL[1]); });
    px(32, 15, W);
    // 紐で下がるパンチ具
    const sw = Math.sin(t * 2 - 1.6) * 3;
    part(() => line(37, 45, 46 + sw, 49, "#e8b060"), "#4a2418");
    off(sw, 0, () => {
      part(() => { poly([[43, 49], [52, 49], [52, 53], [47, 53], [47, 56], [52, 56], [52, 59], [43, 59]], RED); });
      for (let x = 48; x <= 51; x += 2) { px(x, 54, STEEL[4]); px(x + 1, 55, STEEL[3]); }
      ell(45, 51, 1, 1, "#fff29a");
    });
    // 風と木の葉
    for (let i = 0; i < 3; i++) {
      const p = (f / 48 + i / 3) % 1;
      const x = 58 - p * 50, y = [8, 50, 30][i] + Math.sin(p * TAU * 2) * 3;
      if (i === 2 && x > 10 && x < 57) continue;
      const a = p * TAU * 3 + i;
      part(() => poly(rot(x, y, a, [[-3, 0], [0, -2], [3, 0], [0, 2]]), ["#35a44a", "#6ed45a", "#c4f48a"]), "#14402c");
    }
    const wx = Math.sin(t) * 3;
    path([[46 + wx, 7], [50 + wx, 6], [56 + wx, 7]], "#8ac4d8");
    path([[10 - wx, 48], [15 - wx, 47], [21 - wx, 48]], "#8ac4d8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 2;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return orient_control_flag_16bit;
},
function(){
const knitted_fingerless_mitts_16bit = (() => {
  // 指先が自由な編み込み柄のアームカバー　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  // size 72
  const WOOLR = ["#62102a", "#9a1c34", "#cc2c3a", "#ee504a"];
  const WOOLW = ["#b4a8c0", "#d8d0dc", "#f4eee8", "#ffffff"];
  const SNOWFLAKE = [
    "....X....",
    ".X.XXX.X.",
    "..X.X.X..",
    ".XX.X.XX.",
    "XX.XXX.XX",
    ".XX.X.XX.",
    "..X.X.X..",
    ".X.XXX.X.",
    "....X...."
  ];
  const SKIN = ["#c0684c", "#e8966c", "#ffc094", "#ffdfbe"];
  function mitt(mir, tilt, f) {
    // mir: 1=左手, -1=右手(親指が内側)
    const cx = mir > 0 ? 17 : 51;
    const lean = (y) => Math.round(tilt * (46 - y) / 30);
    const X = (x, y) => cx + mir * x + lean(y);
    const half = (y) => (y < 36 ? 10 : y < 40 ? 9 : y < 52 ? 8 : 9);
    // 指先
    [[-7.5, 15], [-2.5, 11], [2.5, 10], [7.5, 13]].forEach(([dx, top]) => {
      part(() => cap(X(dx, top), top + 1, X(dx, 24), 24, 2, 2, SKIN), "#5a2030");
      px(X(dx, top), top, "#ffe8d8"); px(X(dx, top), top + 1, "#ffb0a0");
      part(() => rect(X(dx, 19) - 2, 18, 5, 6, (x) => (x < X(dx, 19) ? WOOLR[3] : WOOLR[1])), "#3a0c1c");
      rect(X(dx, 19) - 2, 18, 5, 1, "#ffffff");
    });
    part(() => {
      for (let y = 22; y <= 61; y++) {
        const h = half(y);
        for (let dx = -h; dx <= h; dx++) {
          const lx = dx * mir;
          const light = lx < -5 ? 3 : lx < 2 ? 2 : lx < 6 ? 1 : 0;
          let white = false, k = light;
          if (y < 24) white = (dx + 40) % 3 !== 0;
          else if (y >= 26 && y < 35 && Math.abs(dx) <= 4) white = SNOWFLAKE[y - 26][dx + 4] === "X";
          else if (y >= 26 && y < 35) white = Math.abs(dx) === 8 && y % 2 === 0;
          else if (y === 37 || y === 46) white = true;
          else if (y >= 39 && y < 45) white = Math.abs(((dx + 42) % 6) - 3) === Math.abs(y - 41.5) - 0.5 || ((y === 41 || y === 42) && (dx + 42) % 6 === 0);
          else if (y >= 49) { k = light - ((dx + 40) % 3 === 0 ? 1 : 0); white = y >= 54 && y < 56; }
          px(X(dx, y), y, tone(white ? WOOLW : WOOLR, Math.max(0, k)));
        }
      }
    });
    // 親指
    part(() => cap(X(12, 30), 30, X(14, 24), 24, 2.3, 2.1, SKIN), "#5a2030");
    px(X(14, 23), 23, "#ffe8d8");
    part(() => cap(X(7.5, 40), 40, X(12, 30), 30, 3.8, 2.8, WOOLR), "#3a0c1c");
    line(X(10, 30), 29, X(14, 31), 31, "#ffffff");
    path([[X(-8, 48), 48], [X(8, 48), 48]], "#3a0c1c");
  }
  function art(f, t) {
    const s = Math.sin(t);
    off(0, Math.round(Math.cos(t * 2) * 0.8), () => mitt(1, s * 1.8, f));
    off(0, Math.round(-Math.cos(t * 2) * 0.8), () => mitt(-1, -s * 1.8, f));
    // ぬくもりのハート
    const hy = 9 - Math.round(Math.abs(Math.sin(t)) * 2);
    part(() => {
      const r = f % 24 < 12 ? 2.4 : 2;
      ell(31.5, hy, r, r, "#ff7a98"); ell(36, hy, r, r, "#ff7a98");
      poly([[29, hy + 1], [38.5, hy + 1], [34, hy + 6]], "#ff7a98");
    }, "#6c1226");
    px(31, hy - 1, W);
    twinkle(f, 6, 33, 55, "#ffd24a");
    twinkle(f, 22, 33, 42, "#ffd24a");
    twinkle(f, 36, 6, 9, "#ffd24a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 2;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return knitted_fingerless_mitts_16bit;
},
function(){
const chrysanthemum_flower_tea_16bit = (() => {
  // 黄色い菊花が開く透き通るガラス菊花茶　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  function mum(x, y, r, a, open) {
    part(() => {
      for (let i = 0; i < 10; i++) {
        const g = a + i * TAU / 10;
        cap(x, y, x + Math.cos(g) * r * open, y + Math.sin(g) * r * 0.7 * open, 0.7, 1, Math.sin(g) < 0 ? "#ffc21c" : "#ee8c10");
      }
    }, "#7a3a08");
    for (let i = 0; i < 8; i++) {
      const g = a + 0.3 + i * TAU / 8;
      line(x, y - 1, x + Math.cos(g) * r * 0.62 * open, y - 1 + Math.sin(g) * r * 0.36 * open, "#fff27a");
    }
    ell(x, y - 1, 2.2, 1.6, ["#c46a08", "#f09818", "#ffc830"]);
    px(x - 1, y - 2, "#fff8c0");
  }
  function art(f, t) {
    // 木の茶托
    part(() => ell(34, 56, 27, 7, WOOD));
    arc(34, 55, 22, 4.5, 0.2, 2.9, WOOD[1]);
    arc(34, 56, 25, 6, 3.4, 5.9, WOOD[4]);
    // ガラスの器
    part(() => {
      for (let y = 26; y <= 57; y++) {
        const v = Math.max(0, (y - 38) / 20), half = 23 * Math.sqrt(1 - v * v * 0.75);
        for (let x = Math.ceil(34 - half); x <= 34 + half; x++) {
          const u = (x - 34) / half;
          let c = Math.abs(u) > 0.86 ? "#a8dcec" : "#d8f2f8";
          const wave = 33 + Math.sin(x / 4 + t * 2) * 0.6;
          if (y >= wave && y <= 53 && Math.abs(u) < 0.9) {
            c = u < -0.55 ? "#fbfbe0" : u < 0.3 ? "#eef0bc" : u < 0.65 ? "#dce098" : "#c0c474";
            if (y > 49) c = u < 0.3 ? "#d4d884" : "#a8ac58";
          }
          px(x, y, c);
        }
      }
    }, "#35608a");
    part(() => ell(34, 27, 23, 6, ["#8ec4dc", "#c8ecf6", "#f0fcff"]), "#35608a");
    ell(34, 28, 20.5, 4.4, "#e2e69c");
    arc(34, 28, 19, 3.6, 3.3, 5.6, "#fbfbe0");
    // 開く菊の花三輪
    mum(21, 39 + Math.round(Math.sin(t) * 1.6), 8, Math.sin(t) * 0.25, 0.9 + 0.12 * Math.sin(t * 2));
    mum(47, 40 + Math.round(Math.sin(t + 2) * 1.6), 8, 0.4 - Math.sin(t + 1) * 0.25, 0.9 + 0.12 * Math.sin(t * 2 + 2));
    mum(34, 47 + Math.round(Math.sin(t + 4) * 1.4), 8.6, 0.2 + Math.sin(t + 3) * 0.2, 0.92 + 0.1 * Math.sin(t * 2 + 4));
    // 浮く花びら
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 11 + Math.round(Math.sin(t + i * 2) * 2), y = 29 + (i % 2) + Math.round(Math.cos(t + i));
      rect(x, y, 3, 1, "#f4a81c"); px(x + 1, y - 1, "#ffe048");
    }
    // ガラスの反射
    path([[15, 32], [16, 42], [20, 50]], W, 2);
    path([[52, 33], [51, 40]], "#fffbe0");
    arc(34, 26.5, 22, 5.5, 0.35, 2.8, W);
    path([[44, 54], [50, 48]], "#f4ffff");
    // 湯気
    for (let k = 0; k < 3; k++) {
      const bx = [24, 35, 45][k];
      part(() => {
        for (let j = 0; j < 15; j++) {
          const y = 22 - j, x = bx + Math.sin(j * 0.5 - t * 2 + k * 2) * 2.2;
          if ((j - Math.floor(f / 2) + k * 4 + 48) % 12 < 8 && y > (k === 1 ? 5 : 9)) rect(Math.round(x), y, j % 5 < 3 ? 2 : 1, 1, "#ffffff");
        }
      }, "#9aa6c8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chrysanthemum_flower_tea_16bit;
},
function(){
const brass_crescent_hairpin_16bit = (() => {
  // 揺れる小さな星鎖が付いた三日月の簪飾り　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  function chain(x, y, len, sw, r, f) {
    let lx = x, ly = y;
    for (let i = 1; i <= len; i++) {
      const nx = x + sw * (i / len) * (i / len), ny = y + i * 3.2;
      part(() => ell(nx, ny, 1.2, 1.6, i % 2 ? GOLD : ["#8a4a10", "#dc9c24", "#fff29a"]), "#4a2008");
      lx = nx; ly = ny;
    }
    part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5 + sw * 0.03, q = i % 2 ? r * 0.46 : r;
        p.push([lx + Math.cos(a) * q, ly + r + 1 + Math.sin(a) * q]);
      }
      poly(p, ["#dc9c24", "#f7c83c", "#ffe868", "#fff8b8"]);
    }, "#6a3008");
    rect(lx - 1, ly + r, 2, 2, "#fffbe0");
  }
  function art(f, t) {
    // 簪の脚
    part(() => cap(8, 61, 33, 33, 0.7, 2.4, GOLD));
    part(() => { ell(30, 36, 3.6, 3.6, GOLD); ell(26, 41, 2.4, 2.4, GOLD); });
    ell(30, 36, 1.5, 1.5, "#3cc0b0"); px(29, 35, W);
    // 三日月
    part(() => {
      for (let y = 4; y <= 46; y++) for (let x = 16; x <= 58; x++) {
        const a = Math.hypot(x - 37, y - 24), b = Math.hypot(x - 46.5, y - 18);
        if (a > 19 || b < 16.5) continue;
        const l = -((x - 37) * 0.5 + (y - 24) * 0.6) / 19;
        let k = 2 + (l > 0.45 ? 1 : 0) - (l < -0.2 ? 1 : 0) - (l < -0.55 ? 1 : 0);
        if (a > 17) k += l > 0 ? 1 : -1;
        if (b < 18) k += y > 28 ? 2 : -1;
        px(x, y, tone(GOLD, k));
      }
    }, "#4a2008");
    // 彫りの点
    for (let i = 0; i < 6; i++) {
      const a = 1.75 + i * 0.42, x = 37 + Math.cos(a) * 14.5, y = 24 + Math.sin(a) * 14.5;
      rect(x, y, 2, 2, "#8a4a10"); px(x, y, "#fff29a");
    }
    part(() => ell(25, 30, 3, 3, ["#7a1c5c", "#c43c78", "#f47aa8", "#ffc8e0"]), "#4a2008");
    px(24, 29, W);
    // 揺れる星鎖
    part(() => ell(51, 36, 2, 2, GOLD), "#4a2008");
    chain(51, 38, 4, Math.sin(t * 2) * 4, 6, f);
    part(() => ell(35, 42, 2, 2, GOLD), "#4a2008");
    chain(35, 44, 2, Math.sin(t * 2 - 1.2) * 3, 4.6, f);
    twinkle(f, 2, 52, 56, "#ffd24a");
    twinkle(f, 18, 22, 14, "#ffd24a", "#8a4a10");
    twinkle(f, 34, 41, 56, "#ffd24a");
    twinkle(f, 26, 55, 11, "#ffd24a", "#8a4a10");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_crescent_hairpin_16bit;
},
function(){
const dragonfly_wing_foil_16bit = (() => {
  // 虹色に透き通る精霊の薄い羽根膜素材　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  const FILM = ["#8a6ae0", "#7090f0", "#60bcf0", "#70e0d8", "#a0f4bc", "#70e0d8", "#60bcf0", "#9a8cf0"];
  function wing(rx, ry, ang, len, wid, f, seed) {
    const c = Math.cos(ang), s = Math.sin(ang), seeds = [];
    for (let i = 0; i < 26; i++) {
      const u = 5 + ((i * 29) % 97) / 97 * (len - 8);
      seeds.push([u, (((i * 53 + seed * 17) % 31) / 31 - 0.5) * wid * 1.7]);
    }
    const width = (u) => {
      const q = u / len;
      return wid * Math.pow(Math.sin(Math.PI * Math.min(0.97, 0.06 + q * 0.91)), 0.6) * (0.55 + 0.55 * Math.min(1, q * 1.5));
    };
    part(() => {
      for (let y = 2; y < 66; y++) for (let x = 2; x < 66; x++) {
        const dx = x - rx, dy = y - ry, u = dx * c + dy * s, v = -dx * s + dy * c;
        if (u < 0 || u > len) continue;
        const w = width(u);
        if (Math.abs(v) > w) continue;
        let a = 999, b = 999;
        for (const [p, q] of seeds) {
          const d = Math.hypot((u - p) * 0.75, v - q);
          if (d < a) { b = a; a = d; } else if (d < b) b = d;
        }
        let k = Math.floor((u * 0.11 + v * 0.16 - f / 6 + seed * 3) % 8);
        k = (k + 8) % 8;
        let col = FILM[k];
        const shine = ((u - f * 1.6 + seed * 20) % 77 + 77) % 77;
        if (shine < 4) col = "#f0fcff";
        else if (shine < 7) col = "#c8f4f4";
        if (b - a < 0.42) col = "#d8b858";
        if (Math.abs(v) < 0.5) col = "#c89428";
        if (Math.abs(v) > w - 1.1) col = v < 0 ? "#fff29a" : "#b06a18";
        px(x, y, col);
      }
    }, "#3a2460");
    if (len > 30) {
      const u = len - 9, v = -width(u) + 2.4;
      part(() => cap(rx + u * c - v * s, ry + u * s + v * c, rx + (u + 4) * c - v * s, ry + (u + 4) * s + v * c, 1.2, 1.2, GOLD), "#6a3008");
    }
  }
  function art(f, t) {
    const tremble = Math.sin(t * 4) * 0.035, sway = Math.sin(t) * 0.05;
    wing(12, 54, -1.22 + tremble + sway, 50, 9.2, f, 0);
    wing(14, 56, -0.42 - tremble + sway, 50, 8.6, f, 1);
    // 根元の留め金
    part(() => ell(12, 55, 5, 5, GOLD));
    part(() => ell(12, 55, 2.4, 2.4, ["#2c4c9a", "#4ea2e6", "#c4f4ff"]), "#6a3008");
    px(11, 54, W);
    twinkle(f, 4, 48, 14, "#a2f4e0", "#3a2460");
    twinkle(f, 20, 55, 46, "#c8a8ff", "#3a2460");
    twinkle(f, 34, 13, 17, "#a2dcfa", "#3a2460");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dragonfly_wing_foil_16bit;
},
function(){
const waterphone_metal_bowl_16bit = (() => {
  // 周囲に金属棒が並ぶ幻想的な水鳴楽器ウォーターフォン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  const SILVER = ["#343a54", "#596482", "#8592b0", "#b8c6dc", "#eef6ff"];
  function rod(i, f, t) {
    const a = i / 12 * TAU + 0.26;
    const x = 34 + Math.cos(a) * 23, y = 44 + Math.sin(a) * 7.5;
    const len = (Math.sin(a) > 0.3 ? 8 : 15) + ((i * 7) % 5) * 2.6;
    const wob = Math.sin(t * 3 + i * 1.9) * 1.4;
    const ex = x + Math.cos(a) * 4 + wob, ey = y - len;
    part(() => cap(x, y, ex, ey, 0.8, 0.6, SILVER), "#1c2038");
    part(() => ell(ex, ey, 1.4, 1.4, i % 3 ? SILVER : GOLD), "#1c2038");
    px(ex - 1, ey - 1, W);
  }
  function art(f, t) {
    // 音波紋
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1, r = 8 + p * 19;
      const col = p < 0.4 ? "#3a86e8" : p < 0.75 ? "#5cb4f4" : "#98d8fa";
      for (const [a0, a1] of [[3.35, 4.25], [5.17, 6.07]]) arc(34, 29, r * 1.05, r * 0.85, a0, a1, col, p < 0.5 ? 2 : 1);
    }
    for (const i of [6, 7, 8, 9, 10, 11]) rod(i, f, t);
    // 中央の首
    part(() => cyl(28, 15, 13, 32, SILVER));
    part(() => { ell(34, 15, 9, 3, SILVER); });
    ell(34, 15, 6, 1.8, "#1c2038");
    for (const y of [22, 36]) { rect(28, y, 13, 1, SILVER[4]); rect(28, y + 1, 13, 1, SILVER[0]); }
    // 円盤ボウル
    part(() => ell(34, 51, 27, 11, SILVER), "#1c2038");
    part(() => ell(34, 45, 27, 9, ["#596482", "#8592b0", "#a4b2cc", "#cfdcee", "#f4faff"]), "#1c2038");
    arc(34, 45, 22, 6.5, 0.2, 2.9, "#eef6ff");
    arc(34, 45, 22, 6.5, 3.3, 6.1, "#596482");
    arc(34, 45, 14, 4, 0, TAU, "#8592b0");
    part(() => cyl(28, 34, 13, 11, SILVER), "#343a54");
    ell(34, 45, 7, 2, "#596482");
    part(() => cyl(29, 40, 11, 5, SILVER), null);
    // 水面のきらめき
    for (let i = 0; i < 5; i++) {
      const x = 14 + i * 9 + Math.round(Math.sin(t * 2 + i) * 2);
      rect(x, 55 + (i === 0 || i === 4 ? -2 : i === 2 ? 3 : 1), 3, 1, "#a8e4ff");
    }
    path([[11, 49], [16, 55], [23, 58]], "#eef6ff");
    for (const i of [0, 1, 2, 3, 4, 5]) rod(i, f, t);
    twinkle(f, 8, 57, 49, "#a2dcfa");
    twinkle(f, 30, 30, 20, "#a2dcfa");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return waterphone_metal_bowl_16bit;
},
function(){
const train_departure_flap_board_16bit = (() => {
  // 羽根板がぱたぱた回る駅の反転フラップ表示　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const K = "#221426", W = "#ffffff", TAU = Math.PI * 2;
  const WOOD = ["#4a2418", "#74391f", "#a4582a", "#cf8038", "#ecaa55"];
  const GOLD = ["#7a3d12", "#b06a18", "#dc9c24", "#f7c83c", "#fff29a"];
  const STEEL = ["#3a4158", "#5d6a86", "#8b9ab8", "#bccbe0", "#eef6ff"];
  const RED = ["#6c1226", "#a61e30", "#da3834", "#f56648", "#ffab7c"];
  const BLUE = ["#1a2456", "#253f8c", "#2f6cc4", "#4ea2e6", "#a2dcfa"];
  const SNOW = ["#7f8cbc", "#a9bbdc", "#d0def2", "#eef5ff", "#ffffff"];
  const memo = {};
  let cur = main, ox = 0, oy = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    const lx = Math.round(x), ly = Math.round(y), sx = lx + ox, sy = ly + oy;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    if (typeof c === "function") c = c(lx, ly);
    if (c) cur[sy * N + sx] = rgb(c);
  }
  function tone(r, k) { return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)]; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 楕円。色の配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b, d = u * u + v * v;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
          px(x, y, tone(c, (l + 0.45) / 1.45 * c.length));
        } else px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (Array.isArray(c)) {
            const t = 0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (d - b || 1);
            px(x, y, tone(c, (1 - t) * c.length));
          } else px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 太さが変わる丸棒。配列色なら円柱の陰影
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey > w * w) continue;
        if (Array.isArray(c)) px(x, y, tone(c, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * c.length));
        else px(x, y, c);
      }
    }
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const l = Math.max(0, Math.cos(((i + 0.5) / w - 0.3) * 2.3));
      rect(x + i, y, 1, h, tone(r, l * r.length - 0.01));
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function star(x, y, r, c = "#ffe066", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c : W); px(x, y + i, Math.abs(i) > r / 2 ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][t], c, edge);
  }

  const TILE = [
    ["#f4f6ff", "#c4c8e0"], ["#ffd238", "#d8900c"], ["#f4544c", "#b4242c"],
    ["#4cc4f4", "#1c78c4"], ["#60d860", "#24944c"], ["#ff9c38", "#c85c10"]
  ];
  function tile(x, y, i, f) {
    const local = (f + i * 5) % 48;
    const step = Math.floor(local / 16), ph = local % 16;
    const idx = (n) => ([2, 1, 3, 0, 4, 5, 4, 2, 3, 1][i] + n * 2) % 6;
    const now = TILE[idx(step)], next = TILE[idx((step + 1) % 3)];
    const flipping = ph >= 8;
    const top = flipping ? next : now;
    rect(x, y, 8, 6, top[0]);
    rect(x, y + 7, 8, 6, now[1]);
    if (flipping) {
      const k = (ph - 8) / 8;
      if (k < 0.5) {
        const h = Math.max(1, Math.round(6 * (1 - k * 2)));
        rect(x, y + 6 - h, 8, h, now[0]);
        rect(x, y + 6 - h, 8, 1, "#ffffff");
      } else {
        const h = Math.max(1, Math.round(6 * (k * 2 - 1)));
        rect(x, y + 7, 8, h, next[1]);
        rect(x, y + 6 + h, 8, 1, "#141828");
      }
    }
    rect(x, y, 8, 1, "#ffffff");
    rect(x, y + 12, 8, 1, "#3a2448");
    rect(x, y + 6, 8, 1, "#141828");
    px(x - 1, y + 6, "#b8c6dc"); px(x + 8, y + 6, "#b8c6dc");
  }
  function art(f, t) {
    // 吊り金具
    part(() => { cyl(17, 6, 4, 12, STEEL); cyl(47, 6, 4, 12, STEEL); });
    part(() => { rect(13, 5, 12, 3, STEEL[2]); rect(43, 5, 12, 3, STEEL[2]); });
    // 黒い金属枠
    part(() => {
      poly([[9, 15], [59, 15], [63, 19], [63, 55], [59, 59], [9, 59], [5, 55], [5, 19]], "#343a54");
      rect(9, 16, 51, 1, "#8b9ab8"); rect(6, 20, 1, 35, "#596482");
      rect(61, 20, 2, 35, "#1c2038"); rect(9, 57, 51, 2, "#1c2038");
    });
    // 表示ランプの帯
    rect(10, 18, 49, 4, "#141828");
    for (let i = 0; i < 12; i++) {
      const on = (i + Math.floor(f / 4)) % 4 === 0;
      rect(12 + i * 4, 19, 2, 2, on ? "#fff29a" : "#8a6420");
    }
    rect(9, 23, 51, 33, "#141828");
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) tile(11 + c * 10, 25 + r * 16, r * 5 + c, f);
    for (const [x, y] of [[8, 19], [60, 19], [8, 55], [60, 55]]) { rect(x, y, 2, 2, "#b8c6dc"); px(x, y, W); }
    // 下の台座札
    part(() => { rect(24, 60, 21, 3, STEEL[1]); rect(24, 60, 21, 1, STEEL[3]); });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return train_departure_flap_board_16bit;
}
]);
