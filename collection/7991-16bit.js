window.pixelBatch("7991-16bit",[
function(){
const wind_sculpted_sastrugi_16bit = (() => {
  // 極地の風が雪面に刻んだ波紋の雪丘床　12fps・48コマ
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
  function art(f, t) {
    // 氷の地層(左右の側面)
    part(() => {
      for (let x = 5; x <= 62; x++) {
        const left = x <= 30;
        const top = left ? 33 + (x - 5) * 0.56 : 47 - (x - 30) * 0.53;
        for (let y = Math.round(top); y <= top + 15; y++) {
          const d = y - top + Math.sin(x * 0.4) * 1.2;
          let c = left ? (d < 4 ? "#b4d4f0" : d < 8 ? "#7cacd8" : d < 12 ? "#94c0e6" : "#5484bc")
            : (d < 4 ? "#80a4d0" : d < 8 ? "#4c74ac" : d < 12 ? "#608cc0" : "#345488");
          if ((x * 11 + y * 7) % 29 === 0) c = "#e4f6ff";
          px(x, y, c);
        }
      }
    }, "#1c2a54");
    path([[9, 40], [13, 46], [12, 50]], "#e4f6ff"); path([[46, 48], [50, 53], [49, 57]], "#a8ccee");
    // 雪の上面: 斜めに連なる鋭い風紋
    const skyline = (x) => {
      const back = x <= 34 ? 33 - (x - 5) * 0.52 : 18 + (x - 34) * 0.43;
      const q = ((x * 0.085 + 0.25) % 1 + 1) % 1;
      return back - (q < 0.75 ? q / 0.75 : (1 - q) * 4) * 6 + 1;
    };
    part(() => {
      for (let x = 5; x <= 62; x++) {
        const front = x <= 30 ? 33 + (x - 5) * 0.56 : 47 - (x - 30) * 0.53;
        for (let y = Math.round(skyline(x)); y <= front; y++) {
          const w = ((x + (y - 30) * 1.55 + Math.sin(y * 0.33) * 3.2) / 12.5 % 1 + 1) % 1;
          const c = w < 0.1 ? "#ffffff" : w < 0.22 ? "#6c8cc8" : w < 0.36 ? "#8cacdc" : w < 0.52 ? "#b4ccee"
            : w < 0.68 ? "#d4e4f8" : w < 0.86 ? "#e8f2fd" : "#f8fcff";
          px(x, y, c);
        }
      }
    }, "#2c3c6c");
    for (let x = 6; x <= 61; x++) px(x, skyline(x), "#ffffff");
    // 雪の庇
    part(() => {
      for (let x = 6; x <= 61; x += 4) {
        const y = x <= 30 ? 33 + (x - 5) * 0.56 : 47 - (x - 30) * 0.53;
        ell(x, y, 2.4, 1.6 + (x % 3) * 0.4, ["#b4ccee", "#e0eefc", "#ffffff"]);
      }
    }, "#3c5490");
    // 地吹雪
    for (let i = 0; i < 16; i++) {
      const p = (f / 48 * (i % 3 === 0 ? 2 : 1) + i * 0.618) % 1;
      const x = 5 + p * 54, y = 12 + ((i * 13) % 27) + Math.sin(p * TAU * 2 + i) * 2.5 - p * 3;
      const len = 3 + (i % 3) * 2;
      rect(Math.round(x), Math.round(y), len, 1, "#ffffff");
      rect(Math.round(x) + 1, Math.round(y) + 1, len - 1, 1, "#7c9ccc");
      if (i % 4 === 0) px(x + len + 1, y, "#8cacd8");
    }
    twinkle(f, 3, 22, 29, "#a2dcfa", null);
    twinkle(f, 19, 45, 27, "#a2dcfa", null);
    twinkle(f, 35, 34, 37, "#a2dcfa", null);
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
return wind_sculpted_sastrugi_16bit;
},
function(){
const bg_subterranean_crystal_bridge_16bit = (() => {
  // 発光結晶が天井を彩る地底渓谷の石橋景　12fps・48コマ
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

  const CRY = ["#1c5cb0", "#2c9ce0", "#68dcf8", "#d8ffff"];
  function crystal(x, y, dx, dy, w, lit) {
    const L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w;
    const mx = x + dx * 0.7, my = y + dy * 0.7;
    part(() => {
      poly([[x - nx, y - ny], [mx - nx, my - ny], [x + dx, y + dy], [x, y]], lit ? CRY[2] : CRY[1]);
      poly([[x + nx, y + ny], [mx + nx, my + ny], [x + dx, y + dy], [x, y]], lit ? CRY[1] : CRY[0]);
      line(x, y, x + dx, y + dy, lit ? CRY[3] : CRY[2]);
    }, "#0c2c64");
    if (lit) px(x + dx * 0.55 - 1, y + dy * 0.55, W);
  }
  function inside(x, y) {
    const u = Math.abs((x - 33.5) / 29), v = Math.abs((y - 33.5) / 29);
    return u * u * u * u + v * v * v * v <= 1;
  }
  function art(f, t) {
    const glow = (k) => Math.sin(t * 2 + k * 1.7) > 0;
    part(() => {
      for (let y = 4; y <= 63; y++) for (let x = 4; x <= 63; x++) {
        if (!inside(x, y)) continue;
        const far = Math.hypot((x - 34) / 1.2, y - 36);
        let c = far < 9 ? "#3a6c9c" : far < 15 ? "#28507c" : far < 22 ? "#1c3460" : "#142044";
        // 遠景の岩柱
        if ((x % 17 < 3 && y > 30 + (x % 7)) || (y > 50 + Math.sin(x * 0.5) * 3)) c = far < 20 ? "#1c3862" : "#101838";
        px(x, y, c);
      }
    }, "#0a0a20");
    // 谷底の水
    for (let i = 0; i < 7; i++) {
      const x = 19 + i * 4 + Math.round(Math.sin(t + i) * 2), y = 54 + (i * 3) % 7;
      rect(x, y, 4, 1, glow(i) ? "#4cb4e0" : "#286890");
    }
    // 崖と天井の岩
    const rock = (p, hi) => {
      part(() => poly(p, ["#1a1430", "#2c2048", "#42325e", "#5c4874"]), "#0c0818");
      path(hi, "#7c6894");
    };
    rock([[5, 36], [13, 34], [18, 38], [16, 46], [20, 52], [15, 62], [8, 59], [5, 50]], [[6, 36], [13, 35], [17, 38]]);
    rock([[62, 36], [54, 34], [49, 38], [52, 47], [47, 54], [52, 62], [59, 59], [62, 50]], [[61, 36], [54, 35], [50, 38]]);
    rock([[6, 13], [10, 7], [20, 4], [47, 4], [58, 8], [62, 16], [56, 14], [52, 19], [46, 11], [41, 16], [37, 9], [28, 9], [24, 15], [19, 10], [12, 17]], [[11, 8], [20, 5], [46, 5]]);
    // 水晶群
    crystal(12, 14, -2, 11, 2.6, glow(0));
    crystal(19, 11, 1, 14, 3.2, glow(1));
    crystal(24, 9, 4, 9, 2.4, glow(2));
    crystal(46, 11, -2, 13, 3, glow(3));
    crystal(53, 14, 1, 12, 2.6, glow(4));
    crystal(41, 9, -1, 8, 2, glow(5));
    crystal(10, 36, -2, -9, 2.4, glow(2));
    crystal(13, 36, 4, -11, 3, glow(3));
    crystal(56, 36, 1, -12, 3, glow(0));
    crystal(52, 36, -4, -8, 2.4, glow(1));
    crystal(13, 57, 6, -9, 2.6, glow(4));
    crystal(55, 58, -6, -8, 2.6, glow(5));
    // 石橋
    part(() => {
      for (let x = 12; x <= 55; x++) {
        const v = (x - 33.5) / 22;
        const top = 39 - Math.round(3.5 * (1 - v * v)), under = top + 4 + Math.round(10 * v * v * v * v);
        for (let y = top; y <= under; y++) {
          let c = y === top ? "#d4d0e8" : y < top + 3 ? "#9c94bc" : "#645c8c";
          if (y > top + 1 && (x + (y > top + 3 ? 3 : 0)) % 7 === 0) c = "#3c3464";
          if (y === under) c = "#4cb4e0";
          px(x, y, c);
        }
      }
    }, "#140c28");
    // 欄干
    for (let x = 17; x <= 50; x += 11) {
      const v = (x - 33.5) / 22, y = 39 - Math.round(3.5 * (1 - v * v));
      part(() => rect(x, y - 4, 2, 4, "#b4acd0"), "#140c28");
      px(x, y - 5, glow(x) ? CRY[3] : CRY[2]); px(x + 1, y - 5, CRY[2]);
    }
    // 舞い落ちる光の粉
    for (let i = 0; i < 18; i++) {
      const p = (f / 48 + i * 0.618) % 1;
      const x = 9 + ((i * 19) % 49) + Math.sin(p * TAU + i) * 2, y = 14 + p * 46;
      if (!inside(x, y)) continue;
      px(x, y, i % 3 ? "#a8f0ff" : "#ffffff");
      if (i % 5 === 0) { px(x - 1, y, CRY[1]); px(x + 1, y, CRY[1]); px(x, y - 1, CRY[1]); px(x, y + 1, CRY[1]); }
    }
    twinkle(f, 4, 20, 24, "#68dcf8", null);
    twinkle(f, 20, 57, 25, "#68dcf8", null);
    twinkle(f, 36, 44, 23, "#68dcf8", null);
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
return bg_subterranean_crystal_bridge_16bit;
},
function(){
const card_shuffler_hand_16bit = (() => {
  // 二束のカードが交差するリフル切り　12fps・48コマ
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
  // 斜めのカード1枚(sq で奥行きをつぶす)
  function card(x, y, a, w, h, sq) {
    const q = (pts) => rot(0, 0, a, pts).map(([u, v]) => [x + u, y + v * sq]);
    const box = (p, r) => q([[-p, -r], [p, -r], [p, r], [-p, r]]);
    part(() => poly(box(w, h), "#fff8ec"), "#3a1430");
    poly(box(w - 1.7, h - 1.7), "#cc2c3c");
    poly(q([[0, -h + 3], [w - 3, 0], [0, h - 3], [-w + 3, 0]]), "#f4645c");
    poly(q([[0, -h + 5], [w - 5, 0], [0, h - 5], [-w + 5, 0]]), "#fff0d8");
    px(x, y, "#a61e30");
  }
  function hand(x, y, m) {
    const SKIN = ["#c87858", "#eca478", "#ffc89c", "#ffe2c4"];
    part(() => cap(x - m * 3, y + 8, x - m * 5, y + 19, 4, 4.4, ["#1c2454", "#2c3c84", "#4a62b4"]), "#14102c");
    part(() => ell(x - m * 1, y + 6, 5.6, 5, SKIN), "#5a2030");
    part(() => cap(x, y + 4, x + m * 6, y - 1, 2.7, 2.1, SKIN), "#5a2030");
    part(() => cap(x + m * 1, y + 9, x + m * 7, y + 7, 2.1, 1.7, SKIN), "#5a2030");
    px(x + m * 5, y - 2, "#fff0e0");
    part(() => cap(x - m * 7, y + 11, x + m * 1, y + 13, 1.5, 1.5, ["#b8bcd8", "#e8ecf8", "#ffffff"]), "#14102c");
  }
  function art(f, t) {
    const p = (f % 24) / 24;
    // 中央に積み上がる山
    for (let i = 5; i >= 0; i--) card(34, 52 + i * 1.4, 0, 12, 10, 0.55);
    card(34, 51, Math.sin(t * 2) * 0.05, 12, 10, 0.55);
    // 左右の束
    for (const m of [1, -1]) {
      const x = 34 - m * 16, y = 24 + Math.round(Math.sin(t * 2 + m) * 0.8);
      for (let i = 4; i >= 0; i--) card(x - m * i * 0.4, y + i * 1.5, -m * 0.55, 10.5, 8, 0.92);
    }
    // 両手
    const press = Math.round(Math.sin(t * 2));
    hand(12, 35 + press, 1);
    hand(56, 35 - press, -1);
    // パラパラと弧を描いて落ちるカード
    const fall = [];
    for (const m of [1, -1]) for (let k = 0; k < 2; k++) fall.push([m, (p + k / 2 + (m < 0 ? 0.25 : 0)) % 1]);
    fall.sort((a, b) => b[1] - a[1]);
    for (const [m, u] of fall) {
      const x = 34 - m * (17 - 17 * u), y = 25 + 26 * u * u - Math.sin(u * Math.PI) * 7;
      card(x, y, -m * 0.55 * (1 - u), 11, 8.5, 0.92 - 0.37 * u);
    }
    // 風切り
    if (f % 12 < 7) {
      const k = f % 12;
      path([[29 - k / 2, 14], [34, 11], [39 + k / 2, 14]], "#5a9ce0");
    }
    twinkle(f, 2, 26, 9, "#ffd24a");
    twinkle(f, 26, 46, 10, "#ffd24a");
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
return card_shuffler_hand_16bit;
},
function(){
const folding_mini_washer_16bit = (() => {
  // 渦巻く水が回る折りたたみ小型洗濯機　12fps・48コマ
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

  const AQUA = ["#1c6c94", "#2ca0c0", "#58cce0", "#a4ecf4"];
  const SHELL = ["#8c90b4", "#bcc4dc", "#e4eaf6", "#ffffff"];
  function band(y0, h, r0, r1, ramp) {
    part(() => {
      for (let x = Math.ceil(34 - Math.max(r0, r1)); x <= 34 + Math.max(r0, r1); x++) {
        for (let y = y0 - 1; y <= y0 + h + 9; y++) {
          const k = Math.max(0, Math.min(1, (y - y0 - 4) / h)), r = r0 + (r1 - r0) * k;
          const u = (x - 34) / r;
          if (Math.abs(u) > 1) continue;
          const c = 8 * Math.sqrt(1 - u * u);
          if (y < y0 || y > y0 + h + c) continue;
          const l = Math.max(0, Math.cos((u + 0.35) * 1.5));
          px(x, y, tone(ramp, l * ramp.length - 0.01));
        }
      }
    }, "#1c2c54");
  }
  function art(f, t) {
    const bounce = Math.round(Math.sin(t * 4) * 0.6);
    // 脚
    part(() => { rect(15, 56, 7, 5, STEEL[2]); rect(46, 56, 7, 5, STEEL[1]); });
    // 蛇腹の胴(下から重ねる)
    band(48, 3, 23, 22, SHELL);
    band(43, 3, 21, 24, AQUA);
    band(38, 3, 25, 22, SHELL);
    band(33, 3, 22, 26, AQUA);
    off(0, bounce, () => {
      band(27, 4, 27, 26, SHELL);
      part(() => ell(34, 27, 27, 11, SHELL), "#1c2c54");
      ell(34, 27, 23, 8.5, "#1c5c90");
      // 渦巻く水
      for (let y = 19; y <= 36; y++) for (let x = 11; x <= 57; x++) {
        const u = (x - 34) / 22, v = (y - 28) / 7.4;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const a = Math.atan2(v, u);
        const s = Math.sin(a * 3 + r * 10 - t * 6);
        let c = s > 0.75 ? "#e4fcff" : s > 0.25 ? "#74d4f4" : s > -0.5 ? "#34a0e4" : "#2470c0";
        if (r < 0.14) c = "#16488c";
        px(x, y, c);
      }
      arc(34, 27, 24.5, 9.5, 3.3, 5.0, W);
      // 渦に乗る泡
      for (let i = 0; i < 7; i++) {
        const a = t * 2 + i * TAU / 7, r = 0.45 + (i % 3) * 0.18;
        const x = 34 + Math.cos(a) * 21 * r, y = 28 + Math.sin(a) * 7 * r;
        part(() => ell(x, y, i % 2 ? 2 : 1.4, i % 2 ? 1.6 : 1.2, "#ffffff"), "#4a90c8");
      }
      // 衣類のかけら
      const a = t * 2 + 1;
      part(() => poly(rot(34 + Math.cos(a) * 11, 28 + Math.sin(a) * 3.5, a, [[-4, -1], [0, -2], [4, 0], [1, 2], [-3, 1]]), "#ff6c8c"), "#6c1c44");
    });
    // 操作つまみ
    part(() => ell(34, 52, 5.5, 4.5, ["#2c4c9a", "#4ea2e6", "#a2dcfa"]), "#14204c");
    const k = -1.2 + Math.sin(t) * 0.8;
    line(34, 52, 34 + Math.cos(k) * 3.5, 52 + Math.sin(k) * 3, W);
    px(43, 52, f % 16 < 8 ? "#7cff8c" : "#2c8c4c"); px(44, 52, f % 16 < 8 ? "#c8ffc8" : "#2c8c4c");
    // はじけるシャボン玉
    for (let i = 0; i < 4; i++) {
      const p = (f / 48 + i / 4) % 1;
      const x = [13, 26, 45, 56][i] + Math.sin(p * TAU * 2 + i) * 2, y = 23 - p * 15;
      const r = 1.5 + p * 1.8;
      if (p > 0.9) {
        for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) px(x + dx, y + dy, "#4ea2e6");
        continue;
      }
      part(() => ell(x, y, r, r, "#d8f6ff"), "#3c80c0");
      px(x - 1, y - 1, W);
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
return folding_mini_washer_16bit;
},
function(){
const envelope_moistener_roller_16bit = (() => {
  // 封筒の糊を濡らす青いスポンジローラー　12fps・48コマ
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

  const FOAM = ["#1c4490", "#2c6cc8", "#4c98ec", "#8cc8ff"];
  function art(f, t) {
    // 封筒
    part(() => poly([[33, 46], [62, 43], [64, 59], [35, 62]], ["#d8b878", "#f0d8a0", "#fff0c8"]), "#4a2c18");
    path([[34, 47], [50, 54], [61, 44]], "#b08848");
    path([[34, 46], [49, 52], [61, 43]], "#fffbe8");
    // 瓶
    part(() => {
      for (let y = 28; y <= 61; y++) {
        const half = y < 33 ? 6 + (y - 28) * 1.8 : y > 58 ? 15 - (y - 58) : 15;
        for (let x = Math.ceil(23 - half); x <= 23 + half; x++) {
          const u = (x - 23) / half;
          let c = Math.abs(u) > 0.8 ? "#a4d4e8" : "#dcf4fc";
          const wave = 38 + Math.sin(x / 3.5 + t * 2) * 1.2;
          if (y >= wave && y < 59 && Math.abs(u) < 0.86) c = y < wave + 1.2 ? "#e4fcff" : u < -0.45 ? "#a0e4fc" : u < 0.3 ? "#64c0f0" : "#3c94d4";
          px(x, y, c);
        }
      }
    }, "#24486c");
    for (let i = 0; i < 4; i++) {
      const p = (f / 48 + i / 4) % 1;
      const x = 15 + i * 5 + Math.sin(p * TAU * 2) * 1.5, y = 56 - p * 15;
      px(x, y, "#e4fcff"); px(x + 1, y, "#c4f0ff"); px(x, y - 1, "#c4f0ff");
    }
    rect(11, 35, 2, 20, W); rect(14, 34, 1, 4, W); rect(34, 40, 1, 14, "#c8ecfa");
    // ラベル
    part(() => rect(16, 45, 15, 9, "#fff8ec"), "#24486c");
    part(() => { ell(23.5, 50.5, 2.5, 2.5, FOAM); poly([[21, 50], [23.5, 46], [26, 50]], FOAM[2]); }, null);
    px(22, 50, W);
    // 首の金具
    part(() => { rect(16, 24, 15, 5, (x) => tone(STEEL, x < 20 ? 4 : x < 26 ? 2 : 1)); });
    part(() => { rect(8, 15, 3, 9, STEEL[3]); rect(37, 15, 3, 9, STEEL[1]); rect(8, 22, 32, 3, STEEL[2]); });
    // 青いスポンジローラー
    const turn = f / 3;
    part(() => {
      for (let x = 12; x <= 35; x++) for (let y = 7; y <= 21; y++) {
        const v = (y - 14) / 7.5;
        const l = -v * 0.7 + Math.sqrt(Math.max(0, 1 - v * v)) * 0.6;
        let k = Math.max(0, Math.min(3, Math.floor((l + 0.55) * 2.4)));
        // 回転で流れる気泡
        const a = Math.asin(Math.max(-1, Math.min(1, v))) * 7.5 + turn;
        const row = Math.floor(a / 3), ph = ((a % 3) + 3) % 3;
        const col = ((x + ((row % 4) + 4) % 4 * 2) % 6 + 6) % 6;
        if (col < 2 && ph < 1.2) k = Math.max(0, k - 1);
        else if (col === 2 && ph < 1.2) k = Math.min(3, k + 1);
        px(x, y, FOAM[k]);
      }
      ell(12, 14, 2.5, 7.4, FOAM[3]); ell(35, 14, 2.5, 7.4, FOAM[1]);
    }, "#10204c");
    part(() => ell(10, 14, 2, 3, GOLD));
    part(() => ell(38, 14, 2, 3, GOLD));
    // 雫
    const p = (f % 24) / 24;
    const dy = p < 0.45 ? 23 + p * 6 : 26 + (p - 0.45) * (p - 0.45) * 90, r = p < 0.45 ? 1 + p * 4 : 2.6;
    if (dy < 45) {
      part(() => { ell(46, dy + 4, r, r, ["#2c80d0", "#5cc0f4", "#b4ecff"]); poly([[46 - r, dy + 4], [46, dy + 2 - r], [46 + r, dy + 4]], "#5cc0f4"); }, "#14386c");
      px(45, dy + 3, W);
    } else {
      for (const [a, b] of [[-4, 0], [-2, -2], [3, -2], [5, 0]]) part(() => rect(46 + a, 46 + b, 2, 1, "#8cd8ff"), "#14386c");
    }
    path([[38, 19], [43, 21], [46, 24]], "#5cc0f4");
    twinkle(f, 6, 52, 30, "#8cd8ff", "#14386c");
    twinkle(f, 30, 47, 13, "#8cd8ff", "#14386c");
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
return envelope_moistener_roller_16bit;
},
function(){
const wall_mounted_drop_desk_16bit = (() => {
  // 壁からぱたんと開く折りたたみ書き机　12fps・48コマ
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

  const PINE = ["#6a3418", "#9a5626", "#c47c38", "#e4a456", "#ffcc80"];
  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function art(f, t) {
    const open = f < 8 ? 0 : f < 20 ? ease((f - 8) / 12) : f < 34 ? 1 : f < 46 ? 1 - ease((f - 34) / 12) : 0;
    // 壁掛けの箱
    part(() => poly([[11, 7], [57, 7], [59, 9], [59, 45], [9, 45], [9, 9]], PINE));
    part(() => rect(8, 5, 53, 4, (x, y) => (y < 7 ? PINE[4] : PINE[2])));
    // 中の仕切り棚
    part(() => rect(13, 12, 43, 30, (x, y) => (y < 14 || x < 15 ? "#2c140c" : (x + (y >> 3)) % 9 === 0 ? "#4a2414" : "#5c3018")), PINE[0]);
    part(() => { rect(13, 26, 43, 2, PINE[3]); rect(33, 12, 2, 14, PINE[2]); rect(42, 28, 2, 14, PINE[2]); });
    // 本
    part(() => { rect(16, 16, 4, 10, (x) => (x < 18 ? RED[3] : RED[1])); rect(20, 14, 4, 12, (x) => (x < 22 ? BLUE[3] : BLUE[1])); rect(24, 17, 3, 9, "#44b464"); });
    part(() => poly([[28, 25], [30, 16], [33, 17], [31, 26]], GOLD));
    for (const y of [18, 23]) { rect(16, y, 4, 1, GOLD[3]); rect(20, y - 1, 4, 1, W); }
    // 植木鉢
    part(() => { ell(45, 17, 3, 3, ["#1f6e3c", "#35a44a", "#6ed45a"]); ell(49, 19, 3, 2.5, ["#1f6e3c", "#35a44a", "#6ed45a"]); });
    part(() => poly([[43, 20], [51, 20], [49, 26], [45, 26]], ["#8a3a1c", "#c4602c", "#ec8c4c"]));
    // ペン立てと手紙と時計
    part(() => { rect(18, 34, 2, 6, BLUE[3]); rect(21, 32, 2, 8, RED[3]); rect(24, 35, 2, 5, GOLD[3]); });
    part(() => cyl(17, 37, 10, 5, STEEL));
    part(() => rect(29, 34, 10, 8, "#fff4e0"));
    path([[29, 34], [34, 38], [38, 34]], "#c4a478");
    part(() => ell(50, 35, 5, 5, ["#c4c8e0", "#e8ecfa", "#ffffff"]));
    line(50, 35, 50, 32, K); line(50, 35, 50 + Math.round(Math.cos(t) * 3), 35 + Math.round(Math.sin(t) * 3), RED[2]);
    // 前面の天板(下の蝶番で手前に倒れる)
    const th = open * Math.PI / 2;
    const top = 44 - 35 * Math.cos(th) + 11 * Math.sin(th), flare = 5 * Math.sin(th);
    // 箱の下枠と受け(天板より奥)
    part(() => rect(9, 45, 51, 3, (x, y) => (y === 45 ? PINE[3] : PINE[1])));
    part(() => { poly([[14, 48], [19, 48], [14, 55]], PINE); poly([[54, 48], [49, 48], [54, 55]], PINE); });
    // 支えの鎖
    if (open > 0.05) {
      for (const [x0, x1] of [[13, 12 - flare], [55, 56 + flare]]) {
        const ex = x1, ey = top - 1;
        for (let i = 0; i <= 8; i++) {
          const x = x0 + (ex - x0) * i / 8, y = 27 + (ey - 27) * i / 8;
          part(() => rect(Math.round(x), Math.round(y), 2, 2, i % 2 ? STEEL[3] : STEEL[2]));
        }
      }
    }
    const flat = th > 1.25;
    const face = [[10, 44], [58, 44], [58 + flare, top], [10 - flare, top]];
    part(() => poly(face, flat ? [PINE[2], PINE[3], PINE[4]] : [PINE[1], PINE[2], PINE[3], PINE[4]]));
    const at = (u, v) => [10 - flare * v + (48 + 2 * flare * v) * u, 44 + (top - 44) * v];
    // 木目と縁
    for (const v of [0.28, 0.52, 0.76]) line(...at(0.06, v), ...at(0.94, v), PINE[2]);
    path([at(0.03, 0.96), at(0.97, 0.96)], PINE[4]);
    if (!flat) {
      path([at(0.12, 0.14), at(0.88, 0.14), at(0.88, 0.86), at(0.12, 0.86), at(0.12, 0.14)], PINE[0]);
      const k = at(0.5, 0.8);
      part(() => ell(k[0], k[1], 2.4, 2.4, GOLD));
    } else {
      // 開いた天板の上の紙と鉛筆
      part(() => poly([at(0.28, 0.2), at(0.52, 0.2), at(0.54, 0.8), at(0.26, 0.8)], "#fff8ec"), "#6a3418");
      for (const v of [0.4, 0.55, 0.68]) line(...at(0.31, v), ...at(0.48, v), "#8ca4d8");
      part(() => line(...at(0.62, 0.3), ...at(0.82, 0.68), "#ffd238", 2), "#6a3418");
    }
    if (open > 0.6) part(() => rect(Math.round(10 - flare), Math.round(top) + 1, Math.round(49 + 2 * flare), 2, PINE[1]));
    for (const x of [14, 50]) part(() => rect(x, 43, 4, 3, GOLD[2]));
    twinkle(f, 20, 56, 13, "#ffe066");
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
return wall_mounted_drop_desk_16bit;
},
function(){
const broadcast_field_monitor_16bit = (() => {
  // 日除けフード付きの撮影現場モニター機　12fps・48コマ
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
  const BLACK = ["#141420", "#24263a", "#383c56", "#565c7c", "#8890b4"];
  const BARS = ["#f4f6fc", "#f8e020", "#20d8e8", "#30d048", "#e838c8", "#e83434", "#3450e8"];
  function art(f, t) {
    // 支柱と脚
    part(() => cyl(31, 49, 7, 9, STEEL));
    part(() => ell(34, 52, 5, 3, BLACK));
    part(() => poly([[25, 57], [43, 57], [52, 63], [46, 63], [34, 60], [22, 63], [16, 63]], [BLACK[1], BLACK[2], BLACK[3], BLACK[4]]));
    // 本体
    part(() => poly([[13, 18], [55, 18], [57, 20], [57, 50], [55, 52], [13, 52], [11, 50], [11, 20]], [BLACK[1], BLACK[2], BLACK[3]]));
    // 日除けフード(上と左右)
    part(() => poly([[13, 20], [55, 20], [61, 9], [7, 9]], [BLACK[0], BLACK[1], BLACK[2]]));
    part(() => poly([[13, 20], [13, 46], [5, 52], [5, 11]], [BLACK[1], BLACK[2], BLACK[3]]));
    part(() => poly([[55, 20], [55, 46], [63, 52], [63, 11]], [BLACK[0], BLACK[1], BLACK[2]]));
    path([[8, 9], [60, 9]], BLACK[4]); path([[6, 12], [6, 49]], BLACK[4]); path([[14, 19], [54, 19]], "#0a0a12");
    path([[25, 10], [27, 18]], BLACK[3]); path([[43, 10], [41, 18]], BLACK[3]);
    // 画面
    part(() => rect(15, 22, 39, 24, "#0c0c18"), BLACK[4]);
    const sweep = (f * 1) % 48;
    for (let x = 16; x <= 52; x++) {
      const i = Math.min(6, Math.floor((x - 16) / 5.3));
      for (let y = 23; y <= 37; y++) px(x, y, y === 23 ? W : BARS[i]);
      for (let y = 38; y <= 40; y++) px(x, y, (i % 2) ? "#141424" : BARS[6 - i]);
      for (let y = 41; y <= 44; y++) {
        const g = Math.floor((x - 16) / 37 * 8);
        const gray = ["#181820", "#34343e", "#50505c", "#6c6c7a", "#8c8c9a", "#acacb8", "#d0d0da", "#f8f8ff"][g > 7 ? 7 : g];
        px(x, y, gray);
      }
    }
    // 走査の光と映り込み
    const sy = 23 + (f % 24);
    if (sy < 37) for (let x = 16; x <= 52; x += 2) px(x, sy, W);
    path([[18, 30], [24, 24]], W); path([[18, 34], [27, 25]], "#ffffff");
    // 枠の角とボタン
    for (let i = 0; i < 4; i++) rect(18 + i * 5, 48, 3, 2, i === Math.floor(f / 12) ? "#7cff9c" : BLACK[4]);
    part(() => ell(47, 49, 2.4, 2.4, STEEL), "#0a0a12");
    part(() => ell(53, 49, 1.6, 1.6, STEEL), "#0a0a12");
    const k = sweep / 48 * TAU;
    px(47 + Math.cos(k) * 1.6, 49 + Math.sin(k) * 1.6, RED[3]);
    // 収録ランプ
    const on = f % 24 < 14;
    part(() => rect(29, 7, 11, 3, BLACK[3]));
    part(() => ell(34, 6, 3.4, 3, on ? ["#c41828", "#f43438", "#ff7c6c", "#ffd8c8"] : ["#3c0c18", "#6c1224", "#8c1c30"]), "#14040c");
    px(33, 5, on ? W : "#c87888");
    if (on) {
      for (const [a, b, c, d] of [[-6, 0, -9, 0], [6, 0, 9, 0], [-5, -3, -7, -4], [5, -3, 7, -4]]) {
        part(() => line(34 + a, 6 + b, 34 + c, 6 + d, "#ff6458"), "#6c1224");
      }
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
return broadcast_field_monitor_16bit;
},
function(){
const kepler_ellipse_orbit_16bit = (() => {
  // 焦点の太陽を回る楕円軌道の惑星模型　12fps・48コマ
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
  const A = 25, B = 18, C = Math.sqrt(A * A - B * B), OX = 34, OY = 29, E = C / A;
  function orbit(m) {
    let e = m;
    for (let i = 0; i < 9; i++) e -= (e - E * Math.sin(e) - m) / (1 - E * Math.cos(e));
    return [OX - A * Math.cos(e), OY - B * Math.sin(e)];
  }
  function art(f, t) {
    // 木の台座と支柱
    part(() => ell(34, 58, 18, 5, WOOD));
    part(() => ell(34, 56, 13, 3, GOLD));
    part(() => cyl(32, 45, 5, 11, GOLD));
    part(() => ell(34, 50, 4, 2, GOLD));
    // 楕円の軌道環
    part(() => {
      for (let i = 0; i < 260; i++) {
        const a = i / 260 * TAU, x = OX + Math.cos(a) * A, y = OY + Math.sin(a) * B;
        rect(Math.round(x), Math.round(y), 2, 2, y < OY - 6 ? GOLD[3] : y < OY + 8 ? GOLD[2] : GOLD[1]);
      }
    }, "#4a2008");
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; px(OX + Math.cos(a) * A, OY + Math.sin(a) * B, "#fff8c0"); }
    // 長軸と中心、もう一方の焦点
    for (let x = OX - A + 3; x <= OX + A - 3; x += 3) px(x, OY, "#5c6c9c");
    part(() => { rect(OX - 1, OY - 1, 3, 3, STEEL[3]); }, "#2c3458");
    part(() => ell(OX + C, OY, 1.6, 1.6, STEEL), "#2c3458");
    // 焦点の太陽
    const sx = OX - C, sy = OY;
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + t / 8 * 2, len = 10 + ((i + Math.floor(f / 6)) % 2) * 2;
        poly([[sx + Math.cos(a - 0.28) * 6, sy + Math.sin(a - 0.28) * 6], [sx + Math.cos(a) * len, sy + Math.sin(a) * len], [sx + Math.cos(a + 0.28) * 6, sy + Math.sin(a + 0.28) * 6]], "#ffa820");
      }
    }, "#8a3a0e");
    part(() => ell(sx, sy, 7, 7, ["#e86c10", "#ffa018", "#ffcc30", "#ffee70", "#fffcd0"]), "#8a3a0e");
    rect(sx - 3, sy - 1, 1, 2, "#8a3a0e"); rect(sx + 2, sy - 1, 1, 2, "#8a3a0e");
    path([[sx - 2, sy + 2], [sx - 1, sy + 3], [sx + 1, sy + 3], [sx + 2, sy + 2]], "#8a3a0e");
    px(sx - 4, sy + 2, "#ff7848"); px(sx + 4, sy + 2, "#ff7848");
    // 惑星(面積速度一定で近日点ほど速い)
    const m = f / 48 * TAU + Math.PI * 0.55;
    const [x, y] = orbit(m);
    line(sx, sy, x, y, (lx) => ((lx + f) % 4 < 2 ? "#ffe880" : null));
    for (let i = 5; i >= 1; i--) {
      const [qx, qy] = orbit(m - i * 0.16);
      part(() => ell(qx, qy, i < 3 ? 1.6 : 1, i < 3 ? 1.6 : 1, i < 3 ? "#8cdcff" : "#c4ecff"), "#2c5c9c");
    }
    part(() => ell(x, y, 5, 5, BLUE), "#0c1440");
    path([[x - 3, y], [x - 1, y - 1], [x + 1, y + 1], [x + 3, y]], "#6ed45a");
    rect(x - 1, y - 3, 3, 1, "#6ed45a"); px(x - 2, y - 2, W); px(x, y + 3, "#6ed45a");
    twinkle(f, 4, 56, 9, "#ffd24a");
    twinkle(f, 22, 12, 52, "#a2dcfa");
    twinkle(f, 36, 58, 49, "#ffd24a");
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
return kepler_ellipse_orbit_16bit;
},
function(){
const scapula_wing_bone_16bit = (() => {
  // 背中で滑る左右の肩甲骨　12fps・48コマ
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
  const BONE = ["#8a6a5c", "#bc9c80", "#e4ccaa", "#fcf0d4", "#ffffff"];
  function blade(m, a, spread) {
    // 右側の形を基準に、m=-1 で左右反転する
    const px0 = 34 + m * (6 + spread), py0 = 18;
    const tr = (pts) => pts.map(([u, v]) => {
      const c = Math.cos(a), s = Math.sin(a);
      return [px0 + m * (u * 0.88 * c + v * s), py0 - u * 0.88 * s + v * c];
    });
    part(() => {
      poly(tr([[0, 0], [8, -4], [17, -3], [22, 2], [20, 8], [15, 18], [9, 30], [5, 36], [2, 34], [0, 22], [-1, 10]]), BONE.slice(1, 4));
    }, "#3c2030");
    // くぼみと肩甲棘
    poly(tr([[3, 13], [15, 11], [8, 26], [4, 29], [2, 22]]), BONE[2]);
    part(() => {
      const p = tr([[0, 9], [8, 7], [15, 3], [22, -3]]);
      for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1 + i * 0.4, 1.4 + i * 0.4, BONE);
    }, "#6a4440");
    part(() => { const q = tr([[22, 3]])[0]; ell(q[0], q[1], 3.2, 3.8, BONE); }, "#3c2030");
    const d = tr([[1, 3], [1, 22], [4, 33]]);
    path(d, BONE[4]);
    const e = tr([[18, 9], [13, 19], [8, 29]]);
    path(e, BONE[1]);
  }
  function art(f, t) {
    const open = (1 - Math.cos(t)) / 2;
    // 後ろの肋骨
    part(() => {
      for (let i = 0; i < 6; i++) {
        const y = 18 + i * 7, w = 17 + Math.sin((i + 1) / 7 * Math.PI) * 9;
        for (const m of [1, -1]) {
          path([[34 + m * 3, y], [34 + m * w * 0.55, y - 1], [34 + m * w * 0.85, y + 2], [34 + m * w, y + 6]], i % 2 ? "#8c7c98" : "#a898b0", 2);
        }
      }
    }, "#4a3858");
    // 背骨
    for (let i = 0; i < 9; i++) {
      const y = 9 + i * 6, w = i < 2 ? 3 : 4;
      part(() => {
        ell(34, y + 1, w, 2.4, BONE);
        rect(34 - w - 2, y + 1, 2, 2, BONE[2]); rect(35 + w, y + 1, 2, 2, BONE[1]);
      }, "#3c2030");
      ell(34, y + 2, 1, 1.4, BONE[1]); px(33, y, W);
    }
    // 左右の肩甲骨
    blade(1, open * 0.34, open * 2);
    blade(-1, open * 0.34, open * 2);
    // 動きの弧
    const dir = Math.sin(t);
    if (Math.abs(dir) > 0.5) {
      for (const m of [1, -1]) {
        const x = 34 + m * 23;
        part(() => {
          path([[x - m * 3, 45], [x + m * 1, 41], [x + m * 3, 36]], "#8cdcff");
          const hy = dir > 0 ? 36 : 45, hx = dir > 0 ? x + m * 3 : x - m * 3;
          rect(hx - 1, hy - 1, 3, 2, "#8cdcff");
        }, "#2c5c9c");
      }
    }
    twinkle(f, 22, 12, 56, "#ffe8b0");
    twinkle(f, 30, 56, 56, "#ffe8b0");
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
return scapula_wing_bone_16bit;
},
function(){
const vaccine_vial_carrier_16bit = (() => {
  // 小瓶が整然と並ぶ保冷ワクチン運搬箱　12fps・48コマ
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
  const COOL = ["#16306c", "#2450a4", "#3478d0", "#54a4ec", "#98d4fc"];
  function vial(x, y, hue) {
    part(() => {
      rect(x + 1, y + 5, 5, 3, "#c4e4f0");
      rect(x, y + 8, 7, 15, (lx, ly) => {
        const u = lx - x;
        if (ly > y + 13) return u < 2 ? hue[2] : u < 5 ? hue[1] : hue[0];
        return u < 2 ? "#f4ffff" : u < 5 ? "#c8ecf6" : "#94c4dc";
      });
    }, "#24486c");
    rect(x + 1, y + 16, 5, 4, "#ffffff"); rect(x + 2, y + 17, 3, 1, hue[0]); rect(x + 2, y + 19, 2, 1, "#8c90b4");
    part(() => rect(x, y + 1, 7, 4, (lx) => tone(STEEL, lx - x < 2 ? 4 : lx - x < 5 ? 3 : 1)), "#24283c");
    rect(x + 1, y, 5, 1, STEEL[3]);
    rect(x + 1, y + 9, 1, 6, W);
  }
  function art(f, t) {
    // 開いた蓋
    part(() => poly([[13, 8], [55, 8], [59, 33], [9, 33]], [COOL[1], COOL[2], COOL[3], COOL[4]]));
    part(() => poly([[17, 12], [51, 12], [54, 30], [14, 30]], ["#a4bcdc", "#ccdcf0", "#ecf6ff"]), COOL[0]);
    path([[19, 15], [30, 15]], W);
    // 箱の口の奥
    part(() => poly([[9, 33], [59, 33], [62, 41], [6, 41]], "#10204c"));
    // 薬瓶6本(奥3本、手前3本)
    const liquid = [["#1c8c74", "#34c4a0", "#8cf4d4"], ["#8c3c9c", "#c464d4", "#f0b4f8"], ["#b06c10", "#eca424", "#ffd870"]];
    [13, 29, 45].forEach((x, i) => vial(x, 14 + Math.round(Math.sin(t * 2 + i * 2) * 0.6), liquid[i]));
    [20, 36, 50].forEach((x, i) => vial(x, 20, liquid[(i + 1) % 3]));
    // 手前の箱
    part(() => rect(6, 41, 57, 20, (x, y) => (x < 9 ? COOL[3] : x > 57 ? COOL[1] : y < 46 ? COOL[3] : y > 56 ? COOL[1] : COOL[2])));
    part(() => rect(5, 39, 59, 4, (x, y) => (y < 41 ? "#ffffff" : "#bcd4f0")));
    path([[8, 58], [60, 58]], COOL[0]); path([[11, 45], [11, 55]], COOL[4], 2);
    // 雪の結晶マーク
    part(() => ell(34, 51, 7.5, 7, ["#c4d8f4", "#eef6ff", "#ffffff"]), COOL[0]);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + Math.PI / 2;
      line(34, 51, 34 + Math.cos(a) * 5.4, 51 + Math.sin(a) * 5.4, COOL[2]);
      px(34 + Math.cos(a + 0.4) * 4, 51 + Math.sin(a + 0.4) * 4, COOL[2]);
      px(34 + Math.cos(a - 0.4) * 4, 51 + Math.sin(a - 0.4) * 4, COOL[2]);
    }
    for (const x of [17, 48]) part(() => rect(x, 39, 4, 7, STEEL[3]), "#24283c");
    // 溢れる冷気
    for (let i = 0; i < 10; i++) {
      const p = (f / 48 + i * 0.3) % 1, m = i % 2 ? 1 : -1;
      const x = 34 + m * (12 + (i % 5) * 2.4 + p * 5), y = 39 + p * p * 16 - Math.sin(p * Math.PI) * 4;
      const r = Math.sin(p * Math.PI) * 3;
      if (r < 0.8) continue;
      part(() => { ell(x, y, r, r * 0.65, "#ffffff"); ell(x + m * r * 0.8, y + 1, r * 0.6, r * 0.45, "#e4f4ff"); }, "#7cacd8");
    }
    twinkle(f, 2, 18, 27, "#a2dcfa", "#24486c");
    twinkle(f, 18, 55, 24, "#a2dcfa", "#24486c");
    twinkle(f, 34, 41, 34, "#a2dcfa", "#24486c");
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
return vaccine_vial_carrier_16bit;
}
]);
