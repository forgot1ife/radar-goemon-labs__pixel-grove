window.pixelBatch("8491-16bit",[
function(){
const electric_cordless_scrub_brush_16bit = (() => {
  // 浴室の角を磨く長柄の電動回転ブラシ　12fps・24コマ
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 3, sy = y + 3;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const WHITE = ["#8890b4", "#b8c0da", "#dce4f4", "#ffffff"];
  const AQUA = ["#0c5c94", "#1490c8", "#2cc4e8", "#80e8fc", "#d0fcff"];
  function bubble(x, y, r) {
    part(() => oval(x, y, r, r, (a, b) => (a < x && b < y ? "#ffffff" : "#e0f4ff")), "#5c90cc");
    if (r > 2) { px(x + 1, y + 1, "#b8e0fc"); px(x + 2, y, "#b8e0fc"); }
  }
  function art(t) {
    const j = t % 4 < 2 ? 0 : 1;
    // 伸縮柄
    part(() => cap(29, 38 + j, 42, 24, 2.4, 2.4, WHITE), "#2c3460");
    part(() => cap(42, 24, 56, 10, 3, 3, WHITE), "#2c3460");
    part(() => cap(40, 26, 44, 22, 3.8, 3.8, AQUA), "#083054");
    part(() => cap(49, 17, 59, 7, 4.4, 4.4, ["#3c4468", "#5c6890", "#8c98bc", "#c0cce8"]), "#1c2040");
    part(() => cap(52, 13, 54, 11, 1.6, 1.6, AQUA), "#083054");
    for (let k = 0; k < 3; k++) line(55 + k * 2 - 2, 7 + k * 0 + 1 - k, 58 + k - 1, 10 - k, "#5c6890");
    px(50, 14, t % 12 < 6 ? "#60ff9c" : "#20a860");
    // 首の関節
    part(() => oval(29, 39 + j, 4, 4, ball(29, 39 + j, 5, 5, WHITE)), "#2c3460");
    px(29, 39 + j, "#5c6890");
    // ブラシ毛
    const spin = t / 12 * TAU;
    part(() => {
      for (let k = 0; k < 22; k++) {
        const u = spin / 2 + k * TAU / 22;
        const x = 24 + Math.cos(u) * 15, y = 50 + j + Math.sin(u) * 6;
        line(x, y, x + Math.cos(u) * 4 - Math.sin(u) * 2, y + Math.sin(u) * 2 + 5, k % 2 ? "#80e8fc" : "#2cc4e8", 2);
      }
      oval(24, 53 + j, 14, 6, "#1490c8");
      for (let x = 12; x <= 37; x += 3) line(x, 54 + j, x - 1 + ((x + t) % 3), 60 + j, "#80e8fc");
    }, "#083054");
    // ヘッド本体
    part(() => { oval(24, 48 + j, 16, 7, tube(8, 40, AQUA)); }, "#083054");
    part(() => oval(24, 46 + j, 13, 5, ball(22, 45 + j, 17, 8, AQUA)), "#0c5c94");
    for (let k = 0; k < 3; k++) {
      const u = spin + k * TAU / 3;
      path([[24, 46 + j], [24 + Math.cos(u + 0.3) * 6, 46 + j + Math.sin(u + 0.3) * 2.4], [24 + Math.cos(u) * 11, 46 + j + Math.sin(u) * 4]], "#ffffff", 2);
    }
    part(() => oval(24, 45 + j, 4, 2, ball(24, 45 + j, 5, 3, WHITE)), "#0c5c94");
    // 回転の風切り線
    for (let k = 0; k < 2; k++) arc(24, 49, 21, 11, spin + k * Math.PI, spin + k * Math.PI + 0.7, "#60c8f4");
    // 泡
    for (const [x, y, ph, r] of [[8, 58, 0, 4], [42, 58, 9, 4], [6, 44, 16, 3], [48, 49, 3, 3], [33, 61, 13, 3], [17, 61, 20, 3], [44, 39, 11, 2]]) {
      const q = (t + ph) % 24;
      if (q < 17) bubble(x + (x < 24 ? -q * 0.12 : q * 0.18), y - q * 0.3, Math.min(r, 1 + q * 0.3));
      else if (q < 21) {
        const bx = x + (x < 24 ? -2 : 3), by = y - 5, d = q - 15;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { px(bx + a * d, by + b * d, "#ffffff"); px(bx + a * (d + 1), by + b * (d + 1), "#80c8f4"); }
      }
    }
    sparkle(9, 33, t < 9 ? [1, 2, 3, 4, 4, 3, 2, 1, 0][t] : 0, "#80e8fc", "#083054");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_cordless_scrub_brush_16bit;
},
function(){
const japanese_fude_hanger_stand_16bit = (() => {
  // 毛筆を逆さに吊るす木製筆掛け台　12fps・48コマ
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 3, sy = y + 3;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }

  const WOOD = ["#2c100c", "#4c1e14", "#6c301c", "#8c4828", "#b46c3c"];
  function brush(x, t, ph, ramp, len, fat, tip) {
    const a = 0.17 * Math.sin(t / 48 * TAU * 2 - ph);
    const at = (u, v) => [x + Math.sin(a) * u + Math.cos(a) * v, 17 + Math.cos(a) * u - Math.sin(a) * v];
    const h0 = at(5, 0), h1 = at(5 + len, 0);
    line(x, 17, h0[0] - 1, h0[1], "#e83c40"); line(x, 17, h0[0] + 1, h0[1], "#e83c40");
    part(() => cap(h0[0], h0[1], h1[0], h1[1], 2, 2, ramp), K);
    const c0 = at(6, 0), c1 = at(7, 0);
    line(c0[0] - 2, c0[1], c0[0] + 2, c0[1], "#f4ecd8"); line(c1[0] - 2, c1[1], c1[0] + 2, c1[1], "#c8b898");
    part(() => cap(h1[0], h1[1], at(8 + len, 0)[0], at(8 + len, 0)[1], fat, fat, ["#6c4c20", "#a87c30", "#e0b050", "#fce090"]), "#2c1804");
    const m = 9 + len;
    part(() => poly([at(m, -fat), at(m + 4, -fat - 1), at(m + 9, -1.4), at(m + 13, 0), at(m + 9, 1.4), at(m + 4, fat + 1), at(m, fat)], (px0, py0) => {
      const d = (px0 - x) * Math.sin(a) + (py0 - 17) * Math.cos(a) - m;
      if (d > 7) return tip;
      if (d > 5) return "#8c786c";
      return px0 - at(m + d, 0)[0] < -0.5 ? "#fffcf0" : "#dcccb4";
    }), "#2c1c20");
    const s = at(m + 2, -1), e = at(m + 8, 0);
    line(s[0], s[1], e[0], e[1], "#b4a08c");
  }
  function art(t) {
    // 台座
    for (const x of [8, 52]) part(() => poly([[x + 1, 57], [x + 7, 57], [x + 10, 63], [x - 2, 63]], grad(56, 63, ["#b46c3c", "#6c301c", "#4c1e14"])), "#1c0808");
    part(() => rect(12, 58, 45, 3, grad(58, 60, WOOD.slice(1, 4).reverse())), "#1c0808");
    // 柱
    for (const x of [9, 54]) {
      part(() => rect(x, 13, 6, 45, tube(x, x + 5, WOOD)), "#1c0808");
      for (let y = 20; y < 54; y += 9) line(x + 3, y, x + 3, y + 3, "#4c1e14");
      part(() => oval(x + 2.5, 56, 4, 2, "#d8a030"), "#3a2004");
      px(x + 1, 55, "#fff0a8");
    }
    // 弓形の笠木
    part(() => poly([[4, 12], [9, 8], [20, 5], [34, 4], [48, 5], [59, 8], [64, 12], [61, 16], [54, 13], [34, 11], [14, 13], [7, 16]], grad(3, 16, ["#b46c3c", "#8c4828", "#6c301c", "#4c1e14"])), "#1c0808");
    path([[10, 9], [20, 6], [34, 5], [48, 6], [58, 9]], "#d89058");
    for (const x of [6, 61]) part(() => oval(x, 14, 2, 2, ball(x, 14, 3, 3, ["#8c5c10", "#d8a028", "#ffe880"])), "#3a2004");
    part(() => oval(34, 8, 3, 2, "#e8b438"), "#3a2004"); px(33, 7, "#fff0a8");
    for (const x of [21, 34, 47]) {
      part(() => { rect(x - 1, 12, 2, 4, "#d8a028"); rect(x - 2, 16, 3, 1, "#d8a028"); }, "#3a2004");
      px(x - 1, 12, "#ffe880");
    }
    brush(20, t, 0, ["#4c6420", "#88a434", "#bcd058", "#e8f090"], 17, 2, "#3c2c34");
    brush(34, t, 0.9, ["#200810", "#5c1020", "#9c1c30", "#e04c50"], 21, 3, "#1c141c");
    brush(48, t, 1.8, ["#3c200c", "#8c5424", "#cc8c44", "#f4c878"], 14, 2, "#a84c24");
    // そよ風
    for (const [y, ph] of [[30, 0], [44, 24]]) {
      const q = (t + ph) % 48;
      if (q < 24) {
        const x = 3 + q * 2;
        path([[x, y], [x + 4, y - 1], [x + 7, y]], "#a8d8f4"); px(x - 3, y + 1, "#a8d8f4");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_fude_hanger_stand_16bit;
},
function(){
const iron_firewood_ring_rack_16bit = (() => {
  // 薪を丸く積む黒い鉄輪の薪置き棚　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x, sy = y;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const IRON = ["#14101c", "#2c2838", "#48445c", "#787490", "#b8b4cc"];
  const BARK = ["#2c140c", "#4c2814", "#70401c"];
  const WARM = [
    ["#b87434", "#dca058", "#f4c880"],
    ["#e09448", "#fcc478", "#ffe4a8"]
  ];
  const LOGS = [
    [34, 14, 6, 0], [23, 18, 6, 1], [45, 18, 6, 2], [34, 25, 6, 3], [15, 27, 6, 2], [53, 27, 6, 1],
    [24, 30, 6, 4], [44, 30, 6, 5], [14, 39, 6, 3], [54, 39, 6, 0], [34, 36, 6, 1], [23, 41, 6, 2],
    [45, 41, 6, 4], [34, 47, 6, 5], [20, 50, 5, 0], [48, 50, 5, 3], [27, 53, 4, 1], [41, 53, 4, 2]
  ];
  function log(x, y, r, kind, warm) {
    const pts = [];
    const n = kind % 3 === 0 ? 8 : kind % 3 === 1 ? 5 : 6;
    for (let k = 0; k < n; k++) {
      const a = k * TAU / n + kind * 0.7;
      pts.push([x + Math.cos(a) * (r + 0.8), y + Math.sin(a) * (r + 0.8)]);
    }
    part(() => poly(pts, ball(x, y, r + 2, r + 2, BARK)), "#160804");
    const w = WARM[warm];
    const inner = pts.map(([a, b]) => [x + (a - x) * 0.74, y + (b - y) * 0.74]);
    poly(inner, (a, b) => (a - x + b - y < -r * 0.4 ? w[2] : a - x + b - y > r * 0.6 ? w[0] : w[1]));
    arc(x + (kind % 2), y, r * 0.5, r * 0.48, 0, TAU, w[0]);
    if (r > 4) arc(x + (kind % 2), y, r * 0.22, r * 0.22, 0, TAU, w[0]);
    px(x + (kind % 2), y, "#8c4c1c");
    line(x, y, x + Math.cos(kind * 1.9) * r * 0.7, y + Math.sin(kind * 1.9) * r * 0.7, "#a86028");
  }
  function art(t) {
    // 脚
    part(() => { cap(20, 55, 11, 61, 2, 2, IRON); cap(48, 55, 57, 61, 2, 2, IRON); }, "#08040c");
    part(() => { rect(5, 61, 13, 3, "#2c2838"); rect(50, 61, 13, 3, "#2c2838"); }, "#08040c");
    rect(6, 61, 11, 1, "#787490"); rect(51, 61, 11, 1, "#787490");
    part(() => oval(34, 33, 29, 28, (x, y) => (Math.hypot(x - 34, (y - 33) * 1.035) > 25 ? null : "#1c1014")), null);
    const sweep = t / 48 * 100 - 10;
    for (const [x, y, r, kind] of LOGS) log(x, y, r, kind, Math.abs(x + y * 0.6 - sweep) < 10 ? 1 : 0);
    // 鉄の円輪
    part(() => {
      for (let y = 3; y <= 62; y++) {
        for (let x = 3; x <= 65; x++) {
          const d = Math.hypot(x - 34, (y - 33) * 1.035);
          if (d >= 25.2 && d <= 29.6) {
            const lit = (-(x - 34) - (y - 33)) / 42;
            px(x, y, pick(IRON.slice(0, 4), 0.42 + lit * 0.45 + (d < 26.6 ? 0.25 : 0), x, y, 0.6));
          }
        }
      }
    }, "#08040c");
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16;
      const x = 34 + Math.cos(a) * 27.4, y = 33 + Math.sin(a) * 26.4;
      px(x, y, "#b8b4cc"); px(x + 1, y + 1, "#14101c");
    }
    const a = t / 48 * TAU - 2.4;
    arc(34, 33, 27.6, 26.6, a, a + 0.45, "#b8b4cc");
    arc(34, 33, 27.6, 26.6, a + 0.12, a + 0.3, "#ffffff");
    const g = t % 24;
    const i = t < 24 ? 0 : 1;
    sparkle(i ? 49 : 20, i ? 36 : 25, g < 8 ? [1, 1, 2, 2, 2, 1, 1, 0][g] : 0, "#ffc860", "#8c4c1c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return iron_firewood_ring_rack_16bit;
},
function(){
const digital_decibel_meter_16bit = (() => {
  // 黒い風防球が付いた携帯騒音測定器　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 2, sy = y + 2;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }

  const BODY = ["#3c4054", "#5c6278", "#848ca4", "#acb4c8", "#d4dcec"];
  const HEIGHTS = [
    [3, 6, 8, 5, 4], [5, 8, 10, 8, 5], [7, 11, 9, 11, 7], [9, 12, 12, 9, 8],
    [6, 9, 11, 12, 10], [4, 7, 8, 9, 6], [3, 5, 6, 7, 4], [5, 4, 9, 6, 3]
  ];
  function art(t) {
    // 本体
    part(() => poly([[21, 27], [25, 24], [43, 24], [47, 27], [46, 58], [42, 63], [26, 63], [22, 58]], tube(20, 48, BODY)), "#141828");
    line(24, 28, 24, 56, "#eef4ff");
    // 首
    part(() => rect(30, 18, 8, 6, tube(30, 37, BODY)), "#141828");
    rect(30, 21, 8, 1, "#3c4054");
    part(() => rect(32, 15, 4, 4, tube(32, 35, ["#5c6278", "#acb4c8", "#ffffff"])), "#141828");
    // 風防球
    part(() => oval(34, 11, 9, 8.4, ball(34, 11, 10, 10, ["#100c18", "#1c1828", "#302c40", "#4c4860"], 1.2)), "#000000");
    for (let k = 0; k < 34; k++) {
      const x = 27 + (k * 11) % 15, y = 5 + (k * 7) % 13;
      if (Math.hypot(x - 34, y - 11) < 7.6) px(x, y, x + y < 43 ? "#706c88" : "#08060c");
    }
    px(30, 6, "#a8a4c0"); px(31, 6, "#a8a4c0"); px(29, 7, "#a8a4c0");
    // 画面
    part(() => rect(25, 29, 18, 19, "#10281c"), "#080c10");
    const h = HEIGHTS[Math.floor(t / 3) % 8], next = HEIGHTS[(Math.floor(t / 3) + 1) % 8];
    for (let k = 0; k < 5; k++) {
      const v = Math.round(h[k] + (next[k] - h[k]) * (t % 3) / 3);
      for (let y = 0; y < 15; y += 2) px(26 + k * 3.5, 45 - y, "#1c4830");
      for (let y = 0; y < v; y++) rect(26 + Math.round(k * 3.4), 45 - y, 2, 1, y > 9 ? "#ffd840" : y > 5 ? "#c8f830" : "#48e858");
      rect(26 + Math.round(k * 3.4), 44 - Math.min(13, v + 1), 2, 1, "#f0ffb0");
    }
    line(26, 30, 29, 30, "#80c8a0"); px(26, 31, "#80c8a0");
    // ボタン
    for (const [x, c] of [[29, "#ff6c4c"], [39, "#4cc8fc"]]) {
      part(() => oval(x, 54, 2.6, 2.6, c), "#141828");
      px(x - 1, 53, W);
    }
    part(() => rect(32, 53, 5, 3, "#d4dcec"), "#141828");
    for (let x = 29; x <= 39; x += 2) px(x, 60, "#3c4054");
    // 音の波紋
    for (let k = 0; k < 3; k++) {
      const q = (t + k * 8) % 24;
      const r = 13 + q * 0.7;
      const c = q < 8 ? "#38c8f8" : q < 16 ? "#70d8fc" : "#b0ecff";
      const span = 0.55 - q * 0.008;
      for (const base of [0, Math.PI]) {
        part(() => arc(34, 16, r, r * 0.9, base - span + 0.12, base + span + 0.12 * 0, c, q < 16 ? 2 : 1), "#1c5c94");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return digital_decibel_meter_16bit;
},
function(){
const plaza_kinetic_wind_pillar_16bit = (() => {
  // 風で二重の銀輪が回る広場の風彫刻柱　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 2, sy = y + 2;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const SILVER = ["#4c5474", "#7884a4", "#acb8d0", "#dce4f4", "#ffffff"];
  const STONE = ["#5c5468", "#84788c", "#b0a4ac", "#d8ccc8", "#f4ece0"];
  function ringShape(cx, cy, r0, r1) {
    for (let y = Math.floor(cy - r1); y <= cy + r1; y++) {
      for (let x = Math.floor(cx - r1); x <= cx + r1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d >= r0 && d <= r1) px(x, y, pick(SILVER, 0.55 - ((x - cx) + (y - cy)) / (r1 * 3.2) + (d < r0 + 1 ? 0.2 : 0), x, y, 0.5));
      }
    }
  }
  function art(t) {
    const cx = 34, cy = 26;
    // 石台座と柱
    part(() => rect(32, 40, 5, 17, tube(32, 36, SILVER)), "#1c2040");
    part(() => poly([[25, 53], [43, 53], [46, 60], [22, 60]], tube(22, 46, STONE)), "#2c2030");
    part(() => rect(17, 60, 35, 4, tube(17, 51, STONE)), "#2c2030");
    part(() => rect(23, 51, 23, 3, tube(23, 45, STONE.slice(1))), "#2c2030");
    px(29, 57, "#84788c"); px(38, 58, "#84788c"); px(40, 55, "#f4ece0"); px(26, 62, "#84788c");
    // 外側の輪と帆(右回り)
    const a = t / 48 * TAU;
    for (let k = 0; k < 6; k++) {
      const u = a + k * TAU / 6;
      const p = (du, r) => [cx + Math.cos(u + du) * r, cy + Math.sin(u + du) * r];
      part(() => poly([p(0, 21), p(0.04, 24), p(-0.4, 23.6), p(-0.22, 21)], k % 2 ? "#70d0f4" : "#f4f8ff"), "#1c2040");
    }
    part(() => ringShape(cx, cy, 17.6, 21), "#1c2040");
    for (let k = 0; k < 12; k++) { const u = a + k * TAU / 12; px(cx + Math.cos(u) * 19.4, cy + Math.sin(u) * 19.4, "#2c3454"); }
    // 内側の輪(左回り)
    const b = -t / 48 * TAU * 2;
    for (let k = 0; k < 4; k++) {
      const u = b + k * TAU / 4;
      part(() => line(cx, cy, cx + Math.cos(u) * 10, cy + Math.sin(u) * 10, "#acb8d0", 2), "#1c2040");
    }
    part(() => ringShape(cx, cy, 9, 12.4), "#1c2040");
    for (let k = 0; k < 4; k++) {
      const u = b + k * TAU / 4 + 0.78;
      const x = cx + Math.cos(u) * 13.6, y = cy + Math.sin(u) * 13.6;
      part(() => oval(x, y, 2, 2, ball(x, y, 2.6, 2.6, ["#a86810", "#e8a428", "#ffe070"])), "#3a2004");
    }
    part(() => oval(cx, cy, 4, 4, ball(cx, cy, 5, 5, SILVER)), "#1c2040");
    px(cx - 1, cy - 1, W); px(cx, cy, "#4c5474");
    // 風
    for (const [x0, y, ph] of [[3, 7, 0], [46, 46, 16], [4, 46, 32]]) {
      const q = (t + ph) % 48;
      if (q < 22) {
        const x = x0 + q * 0.5;
        path([[x, y], [x + 6, y], [x + 8, y - 2], [x + 6, y - 3]], "#90d4f8");
        line(x + 1, y + 3, x + 5, y + 3, "#c0ecff");
      }
    }
    // 太陽の反射
    const g = t % 24;
    const spots = [[20, 12], [48, 39]];
    const s = spots[t < 24 ? 0 : 1];
    sparkle(s[0], s[1], g < 10 ? [1, 2, 3, 4, 4, 3, 2, 2, 1, 0][g] : 0, "#ffe66d", "#8c5c10");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plaza_kinetic_wind_pillar_16bit;
},
function(){
const snell_laser_water_tank_16bit = (() => {
  // 水面で赤光線が折れ曲がる屈折水槽　12fps・24コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 2, sy = y + 2;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  function art(t) {
    // 水槽の奥側
    part(() => poly([[13, 15], [61, 15], [61, 54], [13, 54]], "#d8f0fc"), "#38588c");
    part(() => poly([[8, 21], [13, 15], [13, 54], [8, 60]], "#c0e4f8"), "#38588c");
    part(() => poly([[56, 21], [61, 15], [61, 54], [56, 60]], "#a8d4f0"), "#38588c");
    // 水
    part(() => {
      poly([[8, 37], [56, 37], [56, 60], [8, 60]], grad(37, 60, ["#60ccf4", "#44b0e8", "#2c90d8", "#2074c0"]));
      poly([[56, 37], [61, 31], [61, 54], [56, 60]], "#1c68b0");
      poly([[8, 37], [13, 31], [61, 31], [56, 37]], "#a0e8fc");
    }, "#14447c");
    for (let x = 9; x < 56; x++) px(x, 37 + (((x + t / 2) | 0) % 8 < 2 ? 1 : 0), "#f0ffff");
    part(() => rect(8, 60, 49, 3, "#8c9cc0"), "#2c3460");
    // ガラスの縁
    line(8, 21, 56, 21, "#ffffff"); line(8, 21, 8, 59, "#f0fcff"); line(56, 21, 56, 59, "#90c4ec"); line(8, 60, 56, 60, "#f0fcff");
    line(11, 25, 11, 33, W, 2); line(52, 41, 52, 52, "#a0e8fc");
    // 底の分度目盛り
    for (let x = 14; x < 54; x += 4) px(x, 57, "#b8ecfc");
    for (let y = 24; y < 58; y += 3) px(33, y, "#f4fcff");
    // レーザー(空気中→水中)
    const A = [13, 10], B = [33, 35], C = [43, 59];
    part(() => line(A[0], A[1], B[0], B[1], "#ff2438", 2), "#ffb4b8");
    line(B[0], B[1], C[0], C[1], "#ff2c48", 2);
    line(A[0] + 1, A[1] + 1, B[0], B[1], "#ff8c80");
    line(B[0] + 1, B[1] + 1, C[0], C[1], "#ff7890");
    line(B[0], B[1], 45, 24, "#ff94a0");
    // 走る光点
    const l0 = 32, l1 = 26;
    for (let k = 0; k < 4; k++) {
      const s = (t / 24 * 14.5 + k * 14.5) % (l0 + l1);
      let x, y;
      if (s < l0) { x = A[0] + (B[0] - A[0]) * s / l0; y = A[1] + (B[1] - A[1]) * s / l0; }
      else { x = B[0] + (C[0] - B[0]) * (s - l0) / l1; y = B[1] + (C[1] - B[1]) * (s - l0) / l1; }
      part(() => oval(x, y, 1.6, 1.6, "#ffe4a0"), "#d81430");
      px(x, y, W);
    }
    // 入射点と到達点
    const p = t % 8;
    sparkle(B[0], B[1], p < 4 ? 3 : 2, "#ff8c80", "#b80c28");
    part(() => oval(C[0], 59, 4 + (p < 4 ? 1 : 0), 1.4, "#ff5c68"), "#8c0c28");
    px(C[0], 59, W);
    // 光源
    part(() => cap(5, 4, 12, 10, 3.6, 3.6, ["#24283c", "#444c68", "#6c789c", "#a8b4d4"]), "#10101c");
    part(() => cap(12, 10, 13, 11, 2.4, 2.4, ["#8c6c10", "#d8b028", "#fff08c"]), "#3a2c04");
    px(6, 4, "#ff4050");
    // 気泡
    for (const [x, ph] of [[17, 0], [23, 13], [49, 7]]) {
      const q = (t + ph) % 24, y = 56 - q * 0.7;
      px(x, y - 1, W); px(x - 1, y, W); px(x + 1, y, "#b8ecfc"); px(x, y + 1, "#b8ecfc");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return snell_laser_water_tank_16bit;
},
function(){
const glacier_moulin_shaft_16bit = (() => {
  // 雪解け水が渦巻き落ちる氷河の竪穴　12fps・24コマ
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 3, sy = y + 3;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const ICE = ["#2c6cb0", "#4c98d4", "#74c0ec", "#a4dcf8", "#d4f4ff", "#ffffff"];
  const DEEP = ["#08143c", "#102464", "#18408c", "#2464b4", "#388cd0"];
  function art(t) {
    // 氷塊の前面
    const front = [[3, 33], [10, 40], [24, 45], [44, 46], [58, 41], [65, 33], [63, 52], [57, 60], [47, 58], [39, 63], [28, 59], [17, 62], [6, 54]];
    part(() => poly(front, (x, y) => {
      const face = ((x + (y >> 1)) % 17) / 17;
      return pick(ICE.slice(0, 5), 0.85 - (y - 36) / 40 - face * 0.28, x, y, 0.6);
    }), "#10285c");
    for (const q of [[[12, 43], [15, 50], [13, 57]], [[28, 47], [25, 52], [30, 58]], [[46, 48], [50, 53], [47, 57]], [[57, 44], [56, 50]]]) path(q, "#1c54a0");
    line(8, 43, 9, 51, "#d4f4ff"); line(34, 49, 35, 56, "#a4dcf8"); line(53, 46, 54, 50, "#d4f4ff");
    // 上面
    const top = [[3, 33], [8, 24], [17, 19], [23, 14], [34, 18], [44, 13], [52, 20], [61, 23], [65, 33], [58, 41], [44, 46], [24, 45], [10, 40]];
    part(() => poly(top, (x, y) => pick(ICE.slice(2), 1.05 - (x + y * 1.4 - 30) / 90, x, y, 1)), "#10285c");
    path([[10, 40], [24, 45], [44, 46], [58, 41]], "#ffffff");
    for (const [x, y] of [[14, 26], [49, 22], [55, 36], [17, 39], [28, 19]]) { line(x, y, x + 4, y + 1, "#74c0ec"); px(x + 1, y - 1, W); px(x + 2, y - 1, W); }
    // 竪穴
    const cx = 35, cy = 32;
    part(() => oval(cx, cy, 15, 9, (x, y) => {
      const d = Math.hypot((x - cx) / 15, (y - cy - 2) / 9);
      return pick(DEEP, d * 1.05 - 0.12 + (y < cy ? 0.12 : 0), x, y, 1);
    }), "#1c54a0");
    arc(cx, cy, 16, 10, 3.3, 6.1, "#ffffff");
    // 渦巻く水
    const spin = t / 24 * TAU;
    for (let k = 0; k < 3; k++) {
      let prev = null;
      for (let i = 0; i <= 14; i++) {
        const u = spin + k * TAU / 3 + i * 0.24, r = 1 - i / 17;
        const x = cx + Math.cos(u) * 14 * r, y = cy + Math.sin(u) * 8 * r + i * 0.28;
        if (prev) line(prev[0], prev[1], x, y, i < 4 ? "#f0ffff" : i < 9 ? "#70d4fc" : "#2c80d0", i < 7 ? 2 : 1);
        prev = [x, y];
      }
    }
    oval(cx, cy + 3, 4, 2, "#040c28");
    // 流れ込む小川
    const river = [[11, 23], [16, 25], [19, 29], [23, 30]];
    part(() => { path(river, "#38a8ec", 4); cap(22, 31, 25, 35, 2.4, 1.6, "#70d4fc"); }, "#1c64b0");
    for (let k = 0; k < 4; k++) {
      const s = ((t / 2 + k * 3) % 12) / 4;
      const i = Math.min(2, Math.floor(s)), f = s - i;
      const x = river[i][0] + (river[i + 1][0] - river[i][0]) * f, y = river[i][1] + (river[i + 1][1] - river[i][1]) * f;
      px(x, y, W); px(x + 1, y + 1, "#d4f4ff");
    }
    // 落ち口の白しぶきと冷たい霧
    for (let k = 0; k < 3; k++) px(24 + ((t + k * 3) % 6), 34 + ((t * 2 + k * 5) % 6), W);
    for (let k = 0; k < 5; k++) {
      const q = (t + k * 5) % 24;
      const x = cx - 10 + k * 5 + Math.sin(q / 4 + k) * 2, y = cy + 2 - q * 1.1;
      const r = q < 4 ? 1.4 : q < 17 ? 2.6 : 1.2;
      part(() => { oval(x, y, r, r * 0.7, "#ffffff"); if (r > 2) oval(x + 2, y + 1, 1.6, 1.2, "#e4f8ff"); }, "#74b0e0");
    }
    // 周囲の氷の尖り
    part(() => poly([[8, 25], [11, 9], [16, 22]], tube(8, 16, ICE)), "#10285c");
    part(() => poly([[13, 22], [18, 14], [21, 21]], tube(13, 21, ICE)), "#10285c");
    part(() => poly([[49, 21], [55, 7], [60, 23]], tube(49, 60, ICE)), "#10285c");
    part(() => poly([[45, 17], [47, 10], [52, 19]], tube(45, 52, ICE)), "#10285c");
    const g = t % 12;
    sparkle(t < 12 ? 55 : 11, t < 12 ? 9 : 11, g < 7 ? [1, 2, 3, 3, 2, 1, 0][g] : 0, "#80d8ff", "#10285c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glacier_moulin_shaft_16bit;
},
function(){
const bg_wind_chime_corridor_16bit = (() => {
  // 軒先に無数の硝子風鈴が揺れる夏回廊　12fps・48コマ
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 4, sy = y + 4;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }

  const RED = ["#8c1420", "#c8242c", "#f04438", "#ff8c68"];
  const WOOD = ["#3c1c14", "#5c2c1c", "#844428", "#ac6438", "#d4905c"];
  const GLASS = [["#a81c34", "#f0444c", "#ffb4a8"], ["#1c50a8", "#38a0ec", "#b8ecff"], ["#8c9cc0", "#e4f0ff", "#ffffff"]];
  function chime(x, y, r, kind, t, ph, strip, drop) {
    const wind = Math.sin(t / 24 * TAU - ph);
    const dx = Math.round(wind * 1.4);
    const g = GLASS[kind];
    line(x, y, x + dx, y + drop, "#f4ecd8");
    const bx = x + dx, by = y + drop + r;
    const sx = Math.round(wind * 3.2 + Math.sin(t / 12 * TAU - ph * 2) * 0.8);
    line(bx, by, bx + Math.round(sx / 2), by + r + 3, "#f4ecd8");
    part(() => poly([[bx - r, by], [bx - r * 0.7, by - r * 0.8], [bx, by - r - 0.4], [bx + r * 0.7, by - r * 0.8], [bx + r, by], [bx + r, by + r * 0.5], [bx - r, by + r * 0.5]], ball(bx, by, r + 1, r + 1, g)), "#1c1430");
    px(bx - r + 2, by - 2, W); px(bx - r + 2, by - 1, W);
    for (let i = -r + 1; i < r; i += 2) px(bx + i, by + Math.round(r * 0.5), "#fff4a0");
    if (kind === 2) { px(bx + 1, by - 1, "#f0444c"); px(bx + 2, by, "#38a0ec"); }
    const tx = bx + Math.round(sx / 2), ty = by + r + 3, ex = tx + sx;
    part(() => {
      poly([[tx - 2, ty], [tx + 2, ty], [ex + 2, ty + strip], [ex - 2, ty + strip]], (a, b) => (b - ty < strip / 3 ? "#fffaf0" : (a - tx - sx * (b - ty) / strip) > 0.6 ? g[0] : g[1]));
    }, "#2c1c30");
    line(tx + Math.round(sx * 0.45), ty + Math.round(strip * 0.45), tx + Math.round(sx * 0.75), ty + Math.round(strip * 0.75), "#ffffff");
  }
  function art(t) {
    // 床板と欄干
    part(() => poly([[4, 53], [63, 53], [65, 63], [2, 63]], grad(53, 63, ["#844428", "#ac6438", "#d4905c"])), "#2a100c");
    for (const x of [10, 20, 30, 40, 50, 59]) line(34 + (x - 34) * 0.8, 54, x + (x - 34) * 0.16, 62, "#5c2c1c");
    line(3, 58, 64, 58, "#844428");
    part(() => { rect(6, 45, 56, 3, tube(0, 70, RED.slice(1))); rect(9, 50, 50, 2, "#c8242c"); }, "#3c0810");
    for (const x of [15, 25, 35, 45, 53]) { part(() => rect(x, 46, 2, 8, "#c8242c"), "#3c0810"); px(x, 46, "#ff8c68"); }
    // 朱の柱
    for (const [x, w] of [[5, 5], [58, 5], [15, 3], [50, 3]]) {
      part(() => rect(x, 13, w, w > 3 ? 45 : 36, tube(x, x + w - 1, RED)), "#3c0810");
      part(() => rect(x - 1, w > 3 ? 56 : 47, w + 2, 3, "#d8a838"), "#3a2004");
    }
    // 軒
    part(() => poly([[11, 3], [57, 3], [65, 11], [3, 11]], grad(3, 11, ["#54707c", "#3c545c", "#2c3c48"])), "#14181c");
    for (let x = 8; x < 62; x += 4) line(34 + (x - 34) * 0.85, 4, x + (x - 34) * 0.05, 10, "#88a4a8");
    for (let x = 6; x < 64; x += 4) { rect(x, 11, 2, 2, "#d4905c"); rect(x, 13, 2, 1, "#5c2c1c"); }
    part(() => rect(3, 14, 62, 4, grad(14, 17, ["#d4905c", "#ac6438", "#844428", "#5c2c1c"])), "#2a100c");
    for (const x of [7, 60]) { rect(x - 1, 14, 3, 4, "#e8b848"); px(x - 1, 14, "#fff0a0"); }
    // 奥の風鈴
    chime(21, 18, 2, 1, t, 0.9, 5, 2);
    chime(34, 18, 2, 0, t, 2.1, 5, 2);
    chime(47, 18, 2, 1, t, 3.3, 5, 2);
    // 手前の風鈴
    chime(14, 18, 4, 0, t, 0, 12, 3);
    chime(27, 18, 4, 2, t, 1.5, 11, 11);
    chime(41, 18, 4, 1, t, 2.7, 12, 6);
    chime(54, 18, 4, 0, t, 3.9, 11, 10);
    // 夏風
    for (const [y, ph] of [[36, 0], [42, 16], [30, 32]]) {
      const q = (t + ph) % 48;
      if (q < 28) {
        const x = 2 + q * 2;
        path([[x, y], [x + 4, y - 1], [x + 8, y]], "#c0f0ff");
      }
    }
    for (const [ph, y] of [[0, 34], [24, 25]]) {
      const q = (t + ph) % 48, x = 4 + q * 1.25, ly = y + q * 0.35 + Math.sin(q / 4) * 3;
      part(() => poly([[x - 2, ly], [x, ly - 1], [x + 2, ly], [x, ly + 2]], "#5cc450"), "#14482c");
      px(x, ly, "#b0f080");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_wind_chime_corridor_16bit;
},
function(){
const medical_eye_shield_perforated_16bit = (() => {
  // 術後の目を守る穴あき透明眼帯　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x, sy = y;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const CLEAR = ["#80b4dc", "#a8d4f0", "#c8e8fc", "#e4f6ff", "#ffffff"];
  const TAPE = ["#9c9cbc", "#c8c8dc", "#ecebf4", "#ffffff"];
  const CO = Math.cos(-0.22), SI = Math.sin(-0.22);
  function at(u, v) { return [34 + u * CO - v * SI, 33 + u * SI + v * CO]; }
  function shell(sc) {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      const c = Math.cos(a), s = Math.sin(a);
      pts.push(at(c * 24 * sc, s * (s < 0 ? 18 : 21) * sc * (1 - 0.08 * c)));
    }
    return pts;
  }
  function art(t) {
    const sw = Math.sin(t / 48 * TAU);
    // 固定紐(奥)
    const l = at(-22, -2), r = at(22, 0);
    part(() => {
      path([l, [8, 32], [5, 24 + sw * 2], [7, 15 + sw * 2], [12 + sw, 9]], "#ffffff", 2);
      path([r, [60, 34], [62, 43 - sw * 2], [58, 52 - sw * 2], [52 - sw, 57]], "#ffffff", 2);
    }, "#54547c");
    part(() => {
      path([l, [6, 42], [5, 50 + sw], [10 + sw * 2, 58]], "#ecebf4", 2);
      path([r, [62, 25], [61, 16 - sw], [56 - sw * 2, 9]], "#ecebf4", 2);
    }, "#54547c");
    // クッション縁と透明な殻
    part(() => poly(shell(1.07), (x, y) => pick(TAPE, 1 - (x + y - 24) / 80, x, y, 0.6)), "#34345c");
    part(() => poly(shell(0.92), (x, y) => {
      const u = (x - 34) * CO + (y - 33) * SI, v = -(x - 34) * SI + (y - 33) * CO;
      const d = Math.hypot(u / 22, v / 18);
      let k = d > 0.82 ? (u + v > 0 ? 0.05 : 0.95) : 0.62 - u / 90 - v / 50;
      return pick(CLEAR, k, x, y, 0.8);
    }), "#4874ac");
    const inner = shell(0.72);
    path(inner.concat([inner[0]]), "#f4fcff");
    // 通気穴
    for (let row = -2; row <= 2; row++) {
      for (let col = -3; col <= 3; col++) {
        const u = col * 6 + (row % 2 ? 3 : 0), v = row * 5.6;
        if (Math.hypot(u / 18, v / 13.5) > 1) continue;
        const p = at(u, v);
        const x = Math.round(p[0]), y = Math.round(p[1]);
        rect(x - 1, y, 4, 2, "#2c5488"); rect(x, y - 1, 2, 4, "#2c5488");
        rect(x, y, 2, 2, "#183058");
        px(x, y + 2, "#ffffff"); px(x + 1, y + 2, "#ffffff"); px(x + 2, y + 1, "#e4f6ff");
      }
    }
    // 曲面を流れる光沢
    const band = t / 48 * 100 - 16;
    const glossy = { "#80b4dc": "#c8e8fc", "#a8d4f0": "#e4f6ff", "#c8e8fc": "#ffffff", "#e4f6ff": "#ffffff", "#2c5488": "#5c94c8" };
    const map = Object.keys(glossy).map((k) => [rgb(k), rgb(glossy[k])]);
    for (let y = 8; y < 60; y++) {
      for (let x = 8; x < 62; x++) {
        const d = x + y * 0.55 - band;
        if (!((d > 0 && d < 6) || (d > 9 && d < 11))) continue;
        for (const [a, b] of map) if (cur[y * N + x] === a) { cur[y * N + x] = b; break; }
      }
    }
    path([at(-18, -5), at(-14, -11), at(-7, -14)], W, 2);
    px(at(-19, 0)[0], at(-19, 0)[1], W); px(at(16, 12)[0], at(16, 12)[1], W); px(at(13, 14)[0], at(13, 14)[1], W);
    // 紐の留め具
    for (const p of [l, r]) { part(() => oval(p[0], p[1], 2.4, 2.4, ball(p[0], p[1], 3, 3, TAPE)), "#34345c"); px(p[0], p[1], "#80b4dc"); }
    const g = t % 24;
    sparkle(t < 24 ? 15 : 51, t < 24 ? 18 : 49, g < 10 ? [1, 2, 3, 3, 3, 3, 2, 1, 1, 0][g] : 0, "#80d8ff", "#34345c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_eye_shield_perforated_16bit;
},
function(){
const human_intestinal_villi_16bit = (() => {
  // 栄養を吸う小腸の柔らかな絨毛　12fps・24コマ
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 4, sy = y + 4;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }

  const PINK = ["#a82c5c", "#d04c70", "#f07488", "#ff9ca0", "#ffc8c0"];
  const BACK = ["#701c4c", "#942c5c", "#b84470", "#d46484"];
  function villus(x, base, h, r, t, ph, ramp, vessel) {
    const w = Math.sin(t / 24 * TAU - ph);
    const mx = x + w * 1.4, my = base - h * 0.55;
    const tx = x + w * 3.6, ty = base - h + Math.abs(w);
    part(() => {
      cap(x, base, mx, my, r + 0.8, r, ramp);
      cap(mx, my, tx, ty, r, r - 0.4, ramp);
    }, "#4c0c30");
    if (vessel) {
      path([[x - 1, base - 1], [mx - 1, my], [tx - 1, ty + 1], [tx + 1, ty + 1], [mx + 1, my + 1], [x + 1, base - 1]], "#e83c58");
      line(mx + 1, my + 2, x + 1, base - 1, "#8c4cb0");
      px(tx - 2, ty - 2, "#fff0e8"); px(tx - 3, ty - 1, "#fff0e8"); px(tx - 3, ty, "#fff0e8");
      for (let k = 4; k < h - 4; k += 5) {
        const f = k / h;
        px(x + (tx - x) * f * f - r + 1, base - k, "#ffe0d8");
        px(x + (tx - x) * f * f + r - 2, base - k - 2, "#b83464");
      }
    } else {
      px(tx - 1, ty - 1, "#ee94a8"); px(tx - 2, ty, "#ee94a8");
    }
  }
  function art(t) {
    // 奥の列
    for (let i = 0; i < 7; i++) villus(8 + i * 8.7, 46, 24 + (i * 7) % 9, 3, t, i * 0.7 + 0.8, BACK, false);
    // 中の列
    for (let i = 0; i < 5; i++) villus(10 + i * 12, 49, [30, 36, 27, 38, 29][i], 4.4, t, i * 0.9, PINK, true);
    // 手前の短い列
    for (let i = 0; i < 4; i++) villus(16 + i * 12, 53, [18, 14, 19, 15][i], 3.8, t, i * 0.9 + 0.5, PINK, true);
    // 粘膜と断面の層
    part(() => {
      for (let x = 3; x <= 64; x++) {
        const top = Math.round(49 + Math.sin(x / 2.1) * 1.3);
        for (let y = top; y <= 63; y++) {
          if (y > 61 && (x < 5 || x > 62)) continue;
          const c = y < top + 2 ? "#ffc8c0" : y < 54 ? "#ff9ca0" : y < 56 ? "#f07488" : y < 60 ? "#ffd4a8" : y < 61 ? "#c83c60" : "#a82c5c";
          px(x, y, c);
        }
      }
    }, "#4c0c30");
    for (let x = 7; x < 62; x += 6) { arc(x, 54, 1.8, 2.4, 0.3, 2.8, "#c83c60"); px(x, 52, "#ffe4dc"); }
    for (let x = 6; x < 62; x += 5) px(x, 58, "#e89c80");
    path([[4, 57], [14, 59], [24, 57], [34, 59], [44, 57], [54, 59], [63, 57]], "#e83c58");
    path([[4, 59], [14, 57], [24, 59], [34, 57], [44, 59], [54, 57], [63, 59]], "#6c60c8");
    // 吸収される栄養の粒
    for (const [x, y0, ph, c] of [[5, 14, 0, "#ffe04c"], [22, 5, 9, "#80ec5c"], [33, 9, 17, "#ffe04c"], [46, 4, 4, "#70d8ff"], [61, 17, 13, "#80ec5c"], [15, 4, 20, "#70d8ff"]]) {
      const q = (t + ph) % 24;
      const y = y0 + q * 0.8 + 1, gx = x + Math.sin(q / 4 + ph) * 2;
      const r = q < 20 ? 1.6 : 0.8;
      part(() => oval(gx, y, r, r, c), "#5c2c38");
      px(gx - 1, y - 1, W);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return human_intestinal_villi_16bit;
}
]);
