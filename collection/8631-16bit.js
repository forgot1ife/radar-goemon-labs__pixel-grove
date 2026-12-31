window.pixelBatch("8631-16bit",[
function(){
const bld_english_signal_box_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const WHITE = ["#b8b4c8", "#dcd8e6", "#f6f3fa", "#ffffff"];
  const ROOF = ["#14462e", "#1f6a3e", "#2e8c4c", "#4bb062", "#80d07c"];
  function bricks(x0, x1, y0, y1, base, light, mortar, slope) {
    area(x0, y0 - 8, x1, y1, (x, y) => {
      const yy = y + (x - x0) * slope;
      if (yy < y0 - 0.5 || yy > y1 + 0.5) return null;
      const row = Math.floor((yy - y0) / 3), r = Math.floor(yy - y0) % 3;
      const col = (x + (row % 2) * 3) % 6;
      if (r === 2 || col === 0) return mortar;
      return r === 0 && col < 4 ? light : base;
    });
  }
  function scene(f, w) {
    const lamp = 0.5 + 0.5 * Math.cos(w * 2);
    // 一階
    part(() => {
      bricks(17, 45, 43, 59, "#b4462e", "#d66a42", "#7a2c24", 0);
      bricks(46, 57, 43, 59, "#8a3028", "#a44030", "#5c1f20", 0.35);
    });
    // 土台
    part(() => {
      poly([[15, 59], [46, 59], [46, 62], [15, 62]], ["#6a6478", "#8c869a", "#aca6b8"]);
      poly([[46, 59], [58, 55], [58, 58], [46, 62]], "#57526a");
    });
    // 扉と小さな明かり取り
    part(() => poly([[21, 49], [28, 49], [28, 59], [21, 59]], ["#14462e", "#1f6a3e", "#2e8c4c"]));
    seg(22, 48, 27, 48, "#f0d8b0"); px(26, 54, "#ffe66d"); seg(24, 50, 24, 58, "#14462e");
    part(() => rect(33, 49, 8, 5, "#86c8f0"), "#f6f3fa");
    seg(37, 49, 37, 53, "#f6f3fa"); seg(33, 54, 41, 54, "#e8d4b0"); px(34, 50, "#ffffff");
    part(() => rect(50, 46, 3, 6, "#5a90c0"), "#c8c0d0");
    // 二階信号室
    part(() => {
      poly([[14, 26], [46, 26], [46, 43], [14, 43]], WHITE);
      poly([[46, 26], [59, 22], [59, 39], [46, 43]], ["#8e8aa8", "#a8a4c0", "#c2bed6"]);
    });
    for (let k = 0; k < 4; k++) {
      const x = 16 + k * 8;
      rect(x, 28, 6, 10, "#5aa8e4");
      rect(x, 28, 6, 4, "#8ecdf6");
      rect(x, 36, 6, 2, "#3a78b8");
      seg(x + 3, 28, x + 3, 37, "#f6f3fa");
      seg(x, 32, x + 5, 32, "#f6f3fa");
      px(x, 30, "#ffffff"); px(x + 1, 29, "#ffffff");
    }
    // てこの列
    for (const x of [18, 21, 34, 37, 42]) {
      seg(x, 37, x + 1, 33, "#2a3050"); px(x + 1, 33, "#e8b040");
    }
    for (let k = 0; k < 2; k++) {
      const x = 48 + k * 5, dy = -k * 1.5;
      poly([[x, 30 + dy], [x + 3, 29 + dy], [x + 3, 38 + dy], [x, 39 + dy]], "#3f86c4");
      seg(x, 34 + dy, x + 3, 33 + dy, "#dcd8e6");
      px(x + 1, 31 + dy, "#c4ecff");
    }
    // 赤い合図灯
    const glow = lamp > 0.55;
    ell(28.5, 33, 2.4, 2.4, glow ? ["#d82020", "#ff3c2c", "#ff8a58"] : ["#6e1420", "#98202a", "#b83a38"]);
    rect(27, 36, 4, 2, "#2a2038");
    if (glow) { px(28, 32, "#ffffff"); }
    seg(14, 39, 46, 39, "#1f6a3e"); seg(14, 40, 46, 40, "#14462e"); seg(46, 40, 59, 36, "#14462e");
    seg(15, 42, 45, 42, "#b8b4c8");
    // 屋根
    part(() => {
      poly([[10, 27], [22, 11], [40, 11], [49, 27]], ROOF);
      poly([[49, 27], [40, 11], [52, 9], [63, 22]], ["#0f3828", "#185034", "#226a40"]);
    });
    for (let y = 15; y < 26; y += 4) {
      const t = (27 - y) / 16;
      seg(10 + 12 * t + 1, y, 49 - 9 * t - 1, y, "#1a5a36");
      for (let x = 14 + Math.round(12 * t) + (y % 3); x < 47 - 9 * t; x += 5) px(x, y + 1, "#1a5a36");
      seg(49 - 9 * t + 1, y, 61 - 10 * t, y - 4, "#0c2c20");
    }
    seg(22, 11, 40, 11, "#b8f0a0"); seg(40, 11, 52, 9, "#5cb068");
    seg(11, 27, 49, 27, "#f6f3fa"); seg(49, 27, 62, 22, "#c2bed6");
    seg(10, 28, 49, 28, "#8e8aa8");
    // 煙突と棟飾り
    part(() => rect(43, 4, 5, 7, "#b4462e"));
    rect(42, 4, 7, 1, "#d66a42"); seg(44, 7, 46, 7, "#7a2c24");
    part(() => { rect(26, 8, 1, 3, "#e8b84a"); ell(26, 6, 1.5, 1.5, "#ffd860"); });
    // 外階段
    part(() => {
      for (let k = 0; k < 8; k++) {
        const x = 4 + k * 1.6, y = 60 - k * 2.4;
        rect(x, y, 5, 2, "#d8a468");
        rect(x, y + 2, 5, 1, "#8a5a38");
      }
      rect(14, 41, 5, 2, "#d8a468");
    });
    path([[4, 54], [14, 37], [19, 37]], "#f6f3fa");
    path([[4, 55], [14, 38], [19, 38]], "#8e8aa8");
    for (const [x, y] of [[5, 54], [9, 47], [13, 41]]) seg(x, y, x, y + 6, "#dcd8e6");
    if (glow) {
      for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [-3, -3], [3, -3]]) glint(28 + dx, 33 + dy, lamp > 0.85 ? "#ff6a4a" : "#ffb0a0");
    }
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = 45 + p * 8, y = 3 - p;
      if (p > 0.12 && p < 0.75) { glint(x, y, "#ffffff"); glint(x + 1, y, "#e0e4f4"); glint(x, y + 1, "#c4c8e0"); }
    }
    twinkle(f, 20, 17, 29, "#cfeaff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_english_signal_box_16bit;
},
function(){
const eq_bell_chime_halberd_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const VERM = ["#6e0e14", "#a81c1c", "#dc3a22", "#f86c3a"];
  const STEEL = ["#59648c", "#8a98bc", "#b8c6e0", "#e2ecfa", "#ffffff"];
  const GOLD = ["#7a4a08", "#b87c10", "#eab428", "#ffdc58", "#fff6b0"];
  function bell(x, y, a) {
    part(() => {
      ell(x, y, 4.6, 4.6, GOLD);
      rect(x - 1, y - 6, 3, 2, "#eab428");
    }, "#4a2a04");
    seg(x - 3, y + 1, x + 3, y + 1, "#8a5408");
    seg(x - 2, y + 2, x + 2, y + 2, "#4a2a04");
    px(x, y + 3, "#4a2a04"); px(x - 3, y + 2, "#4a2a04");
    px(x - 2, y - 2, "#ffffff"); px(x - 1, y - 2, "#fff6b0"); px(x - 2, y - 1, "#fff6b0");
  }
  function scene(f, w) {
    // 朱塗りの柄
    part(() => cap(8, 61, 39, 24, 2.2, 2.2, VERM));
    seg(10, 57, 33, 30, "#ff9a68");
    for (const t of [0.04, 0.3, 0.86]) {
      const x = 8 + 31 * t, y = 61 - 37 * t;
      part(() => cap(x, y, x + 3, y - 3.6, 2.8, 2.8, GOLD), "#4a2a04");
    }
    part(() => poly([[5, 60], [10, 61], [7, 64], [4, 64]], STEEL));
    // 三日月の刃と穂先
    part(() => {
      poly([[40, 20], [47, 14], [58, 5], [53, 14], [47, 23], [43, 25]], STEEL);
      area(24, 2, 56, 30, (x, y) => {
        const d1 = Math.hypot(x - 41, y - 17), d2 = Math.hypot(x - 46.5, y - 12);
        if (d1 > 13.6 || d2 < 12.4 || x - y > 30) return null;
        if (d1 > 12.2) return "#ffffff";
        if (d2 < 14) return "#8a98bc";
        return x + y < 46 ? "#e2ecfa" : "#b8c6e0";
      });
    }, "#2a2c52");
    seg(43, 21, 55, 8, "#8a98bc");
    seg(44, 19, 54, 9, "#ffffff");
    part(() => {
      cap(37, 26, 43, 20, 3.4, 3.4, GOLD);
      ell(40, 23, 2.4, 2.4, ["#8a1020", "#e83a48", "#ffb0b0"]);
    }, "#4a2a04");
    px(39, 22, "#ffffff");
    // 赤い組紐と三つの鈴
    const cords = [[37, 27, 31, 43, 0], [42, 25, 43, 49, 1.1], [45, 22, 56, 37, 2.2]];
    for (const [x0, y0, bx, by, ph] of cords) {
      const s = Math.sin(w * 2 - ph) * 2.6;
      const x1 = bx + s, y1 = by - Math.abs(s) * 0.3;
      const mx = (x0 + x1) / 2 + s * -0.3 + (bx - x0) * 0.2, my = (y0 + y1) / 2 - 2;
      let lx = x0, ly = y0;
      for (let i = 1; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
        const y = u * u * y0 + 2 * u * t * my + t * t * (y1 - 5);
        part(() => { seg(lx, ly, x, y, i % 3 ? "#e8323a" : "#ff8a70"); seg(lx + 1, ly, x + 1, y, "#a01424"); }, "#4a0a14");
        lx = x; ly = y;
      }
      bell(Math.round(x1), Math.round(y1), s);
      // 房
      const tx = x1 - s * 0.5;
      seg(tx, y1 + 6, tx - 1, y1 + 10, "#e8323a");
      seg(tx + 1, y1 + 6, tx + 1, y1 + 10, "#a01424");
    }
    // 澄んだ光の波紋
    for (let k = 0; k < 3; k++) {
      const [, , bx, by] = cords[k];
      const p = ((f + k * 8) % 24) / 24;
      if (p > 0.75) continue;
      const r = 6 + p * 7;
      const c = p < 0.25 ? "#ffffff" : p < 0.5 ? "#fff0a0" : "#f0bc40";
      for (let a = 0; a < 6.28; a += 0.16) {
        if (Math.sin(a * 4 + k) < -0.1) continue;
        glint(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.85, c);
      }
    }
    twinkle(f, 0, 50, 8, "#cfe4ff");
    twinkle(f, 24, 32, 9, "#cfe4ff");
    twinkle(f, 36, 57, 52, "#ffe66d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return eq_bell_chime_halberd_16bit;
},
function(){
const nat_blue_elf_cup_fungus_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const BARK = ["#1c2c30", "#28484a", "#366664", "#4c8a7e", "#74ac94"];
  const CUP = ["#08606e", "#0a8a94", "#14b4b4", "#38d8cc", "#8cf4e2"];
  function cup(x, y, r, tilt, squash) {
    const h = r * 0.95, ry = r * 0.46 + squash;
    part(() => {
      poly([[x - r, y], [x + r, y], [x + r * 0.55 - tilt, y + h * 0.72], [x + 1.4 - tilt, y + h], [x - 1.4 - tilt, y + h], [x - r * 0.55 - tilt, y + h * 0.72]], CUP);
      cap(x - tilt, y + h - 1, x - tilt * 1.6, y + h + 3, 1.4, 1.8, CUP);
      ell(x, y, r, ry, CUP);
    }, "#063440");
    ell(x, y, r - 1.3, ry - 1, ["#04505e", "#067080", "#0c94a0", "#18b4b8"]);
    ell(x + 0.6, y - 0.4, r - 3.5, Math.max(0.6, ry - 2.2), "#045464");
    arc(x, y, r, ry, 0.15, Math.PI - 0.15, "#b8fff0");
    arc(x, y, r, ry, 3.5, 5.9, "#4ce4d4");
    seg(x - r + 2, y + ry, x - r * 0.45 - tilt, y + h * 0.75, "#8cf4e2");
    px(x - r * 0.4, y + ry + 1, "#e8fffa");
  }
  function scene(f, w) {
    // 倒木
    part(() => {
      cap(12, 51, 57, 47, 9.5, 8, BARK);
      cap(50, 46, 60, 37, 3.4, 2.4, BARK);
      cap(24, 56, 18, 61, 2.6, 1.6, BARK);
    });
    for (const [x, y, n] of [[20, 52, 9], [31, 55, 12], [44, 52, 10], [25, 47, 8], [47, 46, 7], [38, 58, 7]]) {
      seg(x, y, x + n, y - 1, "#1c383c"); seg(x + 1, y - 1, x + n - 2, y - 2, "#62a08c");
    }
    for (const [x, y] of [[22, 57], [35, 50], [51, 50], [42, 55], [28, 50], [55, 45]]) {
      rect(x, y, 2, 1, "#2ec0b0"); px(x + 2, y + 1, "#1a8a84");
    }
    // 切り口の年輪
    part(() => ell(12, 51, 6, 9.5, ["#5a7a68", "#7ea488", "#a4c8a0", "#c8e0b4"]), "#14282a");
    arc(12, 51, 4, 6.6, 0, 6.3, "#4a7a68");
    arc(12, 51, 2, 3.4, 0, 6.3, "#4a7a68");
    px(12, 51, "#28484a");
    seg(13, 51, 17, 56, "#38605a"); seg(10, 45, 11, 48, "#38605a");
    // 苔
    for (const [x, y, r] of [[55, 52, 3], [59, 49, 2.4], [20, 43, 3], [52, 54, 2]]) {
      part(() => ell(x, y, r, r * 0.7, ["#2c5a28", "#4a8a34", "#86bc48"]), "#14321c");
    }
    // お椀型キノコ
    const q = k => Math.max(0, Math.sin(w * 2 - k)) * 0.8;
    cup(45, 34, 8, -1, q(2));
    cup(19, 34, 8, 1, q(0.6));
    cup(32, 27, 10.5, 0, q(4));
    cup(55, 36, 5, -1, q(1));
    cup(24, 45, 5.5, 1, q(3));
    cup(39, 43, 7, 0, q(5));
    cup(50, 46, 4, -0.5, q(2.4));
    cup(11, 41, 3.6, 0.5, q(1.7));
    // 胞子
    const src = [[32, 25], [19, 32], [45, 32], [39, 41], [55, 34], [24, 43]];
    for (let k = 0; k < 14; k++) {
      const [sx, sy] = src[k % 6];
      const t = (f * 1 + k * 17) % 48, p = t / 48;
      const x = sx + ((k * 7) % 9) - 4 + Math.sin(t * Math.PI / 12 + k) * 2.4;
      const y = sy - 2 - p * 20;
      if (y < 3) continue;
      glint(x, y, p < 0.6 ? "#ffffff" : "#a8e8e0");
      if (p < 0.35 && k % 3 === 0) { glint(x + 1, y, "#d8fff8"); glint(x, y + 1, "#8cd8d0"); }
    }
    twinkle(f, 6, 27, 27, "#a8fff0");
    twinkle(f, 28, 47, 34, "#a8fff0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_blue_elf_cup_fungus_16bit;
},
function(){
const mon_bookmark_ribbon_snake_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const COVER = ["#0c3a28", "#14553a", "#1e744c", "#349664", "#5cb884"];
  const SILK = ["#7a0c24", "#ac142c", "#da2436", "#f4504a", "#ff8e72"];
  const PAGE = ["#c8a878", "#e4cca0", "#f8ecc8"];
  function scene(f, w) {
    const nod = Math.round(Math.sin(w * 2) * 3), bob = Math.round(Math.sin(w * 4) * 0.8);
    // 垂れた栞の先(二股)
    const hang = Math.sin(w * 2) * 1.5;
    part(() => {
      poly([[14, 52], [20, 53], [18 + hang, 63], [15 + hang, 59], [11 + hang, 63]], SILK);
    });
    // 本
    part(() => poly([[9, 45], [45, 50], [45, 59], [9, 54]], COVER));
    part(() => poly([[45, 50], [59, 41], [59, 50], [45, 59]], PAGE), "#14341c");
    for (let k = 2; k < 8; k += 2) seg(46, 50 + k, 58, 42 + k, "#a8845c");
    part(() => poly([[9, 45], [24, 36], [59, 41], [45, 50]], COVER));
    seg(10, 45, 45, 50, "#7ad49c"); seg(45, 50, 59, 41, "#1e744c");
    seg(9, 55, 45, 60, "#14553a"); seg(45, 60, 59, 51, "#0c3a28");
    path([[16, 44], [26, 38], [52, 42], [43, 47], [16, 44]], "#e8b83c");
    seg(12, 47, 12, 53, "#e8b83c"); seg(15, 48, 15, 54, "#e8b83c");
    rect(22, 51, 14, 3, "#e8b83c"); seg(23, 52, 34, 53, "#8a6414");
    // 胴体(栞がうねって伸びる)
    const pts = [[33, 45], [42, 44], [45, 38], [39, 33], [31, 31], [31 + nod, 24]];
    const body = [];
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[Math.max(0, s - 1)], b = pts[s], c = pts[s + 1], d = pts[Math.min(pts.length - 1, s + 2)];
      for (let i = 0; i < 6; i++) {
        const t = i / 6, t2 = t * t, t3 = t2 * t;
        body.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    body.push(pts[pts.length - 1]);
    part(() => {
      for (let i = 0; i < body.length - 1; i++) cap(body[i][0], body[i][1], body[i + 1][0], body[i + 1][1], 4.4, 4.4, SILK);
    }, "#3c0614");
    for (let i = 3; i < body.length - 3; i += 4) {
      const [x, y] = body[i];
      seg(x - 1, y + 1, x + 1, y + 2, "#ffd060");
    }
    rect(29, 44, 8, 2, "#f8ecc8");
    // 頭
    const hx = 29 + nod, hy = 19 + bob;
    part(() => {
      poly([[hx - 8, hy - 6], [hx - 11, hy - 15], [hx - 3, hy - 9]], ["#b87c10", "#f4c63c", "#fff09a"]);
      poly([[hx + 8, hy - 6], [hx + 11, hy - 15], [hx + 3, hy - 9]], ["#b87c10", "#f4c63c", "#fff09a"]);
    });
    part(() => {
      poly([[hx - 10, hy - 2], [hx - 17, hy - 5], [hx - 14, hy + 1], [hx - 17, hy + 5], [hx - 9, hy + 5]], SILK);
      poly([[hx + 10, hy - 2], [hx + 17, hy - 5], [hx + 14, hy + 1], [hx + 17, hy + 5], [hx + 9, hy + 5]], SILK);
    });
    part(() => ell(hx, hy, 12, 10, SILK), "#3c0614");
    part(() => ell(hx, hy + 5, 8, 4.4, ["#f4785c", "#ffa484", "#ffc8a4"]), 0);
    const blink = f >= 40 && f < 43;
    for (const s of [-1, 1]) {
      const ex = hx + s * 5 - 1, ey = hy - 3;
      if (blink) { seg(ex - 1, ey + 2, ex + 2, ey + 2, K); continue; }
      part(() => ell(ex + 0.5, ey + 1.5, 2.6, 3, ["#c88a08", "#ffc820", "#ffe850"]), "#3c0614");
      rect(ex, ey + 1, 2, 3, K); px(ex, ey, "#ffffff"); px(ex, ey + 1, "#ffffff");
    }
    px(hx - 2, hy + 3, "#7a0c24"); px(hx + 2, hy + 3, "#7a0c24");
    seg(hx - 3, hy + 6, hx - 1, hy + 7, "#7a0c24"); seg(hx + 1, hy + 7, hx + 3, hy + 6, "#7a0c24"); px(hx, hy + 6, "#7a0c24");
    px(hx - 2, hy + 7, "#ffffff");
    rect(hx - 10, hy + 2, 3, 2, "#ff9ab0"); rect(hx + 8, hy + 2, 3, 2, "#ff9ab0");
    seg(hx - 5, hy - 7, hx - 2, hy - 8, "#ffb09a");
    twinkle(f, 4, 53, 20, "#ffe66d");
    twinkle(f, 20, 11, 33, "#ffe66d");
    twinkle(f, 34, 51, 33, "#ffe66d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_bookmark_ribbon_snake_16bit;
},
function(){
const char_stained_quill_illuminator_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const ROBE = ["#2e1810", "#4a281a", "#6a3c24", "#8c5432", "#ae7044"];
  const SKIN = ["#d08c6c", "#eaac86", "#ffcca4", "#ffe4c4"];
  const WOOD = ["#4a2414", "#733a1c", "#a05a28", "#cc8440", "#eeae60"];
  const HAIR = ["#3a1c10", "#6a3416", "#98521e"];
  function scene(f, w) {
    const dab = [0, 0, 1, 2, 2, 1, 0, 0][Math.floor(f / 2) % 8];
    const lean = Math.round(Math.sin(w) * 0.8);
    // 腰掛け
    part(() => {
      rect(9, 50, 22, 4, "#a05a28"); rect(11, 54, 3, 9, "#733a1c"); rect(26, 54, 3, 9, "#733a1c");
      seg(13, 59, 26, 59, "#4a2414");
    });
    seg(10, 50, 30, 50, "#eeae60");
    // 書見台
    part(() => {
      rect(46, 45, 5, 16, "#733a1c"); seg(46, 45, 46, 60, "#cc8440");
      poly([[40, 59], [57, 59], [60, 63], [37, 63]], WOOD);
    });
    part(() => poly([[33, 41], [57, 27], [62, 32], [39, 48]], WOOD));
    // 写本の頁
    part(() => poly([[35, 39], [46, 32], [50, 37], [39, 45]], ["#d8c498", "#f4e8c4", "#fffaE8"]), "#6a4a2a");
    part(() => poly([[46, 32], [56, 26], [60, 31], [50, 37]], ["#d8c498", "#f0e0b8", "#fff4d8"]), "#6a4a2a");
    part(() => rect(48, 30, 4, 4, "#2a58c0"), "#f4c63c");
    px(49, 31, "#ffe66d"); px(50, 32, "#ff5a4a");
    for (let k = 0; k < 3; k++) seg(52 + k, 30 + k * 2 - 2, 56 + k, 28 + k * 2 - 2, "#8a6a58");
    for (let k = 0; k < 3; k++) seg(40 + k * 1.6, 39 + k * 2, 45 + k * 1.6, 36 + k * 2, "#8a6a58");
    px(38, 40, "#c8282c"); px(39, 41, "#2a8a4a"); px(37, 41, "#f4c63c");
    // インク壺
    part(() => { ell(60, 24, 3, 2.6, ["#14204a", "#24408a", "#4a78d0"]); rect(59, 20, 3, 2, "#c8a460"); });
    // 体
    part(() => {
      poly([[14, 29], [27 + lean, 27], [33, 34], [32, 50], [37, 58], [36, 63], [27, 63], [25, 53], [11, 52], [10, 40]], ROBE);
    });
    path([[17, 36], [15, 50]], "#3a1e14"); path([[24, 41], [31, 56]], "#3a1e14"); path([[13, 33], [11, 42]], "#c48452");
    seg(14, 45, 31, 46, "#e8d0a0"); seg(14, 46, 31, 47, "#a88c60"); seg(25, 46, 25, 54, "#e8d0a0"); px(25, 55, "#a88c60");
    part(() => rect(29, 62, 9, 2, "#2a1410"));
    // フード
    part(() => ell(19 + lean, 29, 9, 5.5, ROBE, -0.2));
    // 頭
    const hx = 24 + lean, hy = 18 + (dab > 1 ? 1 : 0);
    part(() => ell(hx, hy, 10, 10, SKIN), "#3a160e");
    // 剃髪の輪
    part(() => {
      area(hx - 11, hy - 8, hx + 9, hy + 8, (x, y) => {
        const u = (x - hx) / 10.6, v = (y - hy) / 10.4;
        if (u * u + v * v > 1) return null;
        const top = y >= hy - 6 && y <= hy - 3 + (x - hx < -3 ? 3 : 0);
        const back = x < hx - 4 && y > hy - 6 && y < hy + 7 - (x - hx + 10) * 0.4;
        return top || back ? HAIR[(x + y * 2) % 5 === 0 ? 2 : (x + y) % 3 === 0 ? 0 : 1] : null;
      });
    }, 0);
    px(hx - 2, hy - 8, "#fff6e4"); px(hx - 1, hy - 9, "#fff6e4"); px(hx, hy - 8, "#fff6e4");
    ell(hx - 4, hy + 2, 2, 2.6, "#eaac86"); px(hx - 4, hy + 2, "#b86c50");
    // 丸眼鏡
    for (const ex of [hx + 1, hx + 8]) {
      ell(ex, hy + 1, 2.4, 2.4, "#e4f6ff");
      arc(ex, hy + 1, 3, 3, 0, 6.3, "#3a2c38");
      rect(ex, hy, 2, 2, K); px(ex, hy, "#ffffff");
    }
    seg(hx + 4, hy + 1, hx + 5, hy + 1, "#3a2c38"); seg(hx - 4, hy, hx - 2, hy + 1, "#3a2c38");
    seg(hx, hy - 3, hx + 3, hy - 3, "#6a3416"); seg(hx + 7, hy - 3, hx + 9, hy - 3, "#6a3416");
    px(hx + 6, hy + 4, "#d08c6c"); seg(hx + 4, hy + 7, hx + 7, hy + 7, "#a04a3c");
    rect(hx + 1, hy + 5, 2, 1, "#ff8a80");
    // 奥の手は台に添える
    part(() => ell(35, 45, 2.6, 2, SKIN), "#3a160e");
    // 筆を持つ右腕
    const tx = 44 + dab, ty = 35 + dab;
    part(() => {
      cap(24, 33, 30, 41, 4, 3.6, ROBE);
      cap(30, 41, 37 + dab, 36 + dab, 3.6, 3, ROBE);
    });
    seg(36 + dab, 33 + dab, 39 + dab, 37 + dab, "#c48452");
    part(() => ell(40 + dab, 34 + dab, 2.6, 2.4, SKIN), "#3a160e");
    part(() => seg(38 + dab, 29 + dab, tx, ty, "#d8a860"));
    px(tx, ty, "#2a2030"); px(tx + 1, ty + 1, "#f4c63c");
    px(38 + dab, 29 + dab, "#fff0c0");
    // 金粉
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 24, p = t / 24;
      const x = 46 + ((k * 11) % 9) - 4 + (k - 3) * p * 1.5, y = 34 - p * 13 + (k % 3) * 2;
      if (p < 0.8) glint(x, y, p < 0.3 ? "#fff6b0" : p < 0.55 ? "#ffcc30" : "#d09010");
      if (p < 0.25) { glint(x + 1, y, "#ffcc30"); glint(x, y + 1, "#ffcc30"); }
    }
    twinkle(f, 3, 46, 34, "#ffd848");
    twinkle(f, 27, 55, 28, "#ffd848");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_stained_quill_illuminator_16bit;
},
function(){
const ui_boolean_union_shapes_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }

  const BLUE = ["#1c3cae", "#2858d8", "#3878f4", "#5a9cff", "#94c4ff"];
  const CYAN = ["#0c7ab0", "#14a0d0", "#2cc4e8", "#66deF8", "#b4f4ff"];
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function scene(f) {
    // 寄り添う量と合体の度合い
    const near = f < 14 ? ease(f / 14) : f < 34 ? 1 : 1 - ease((f - 34) / 12);
    const merge = f < 13 ? 0 : f < 20 ? ease((f - 13) / 7) : f < 34 ? 1 : f < 40 ? 1 - ease((f - 34) / 6) : 0;
    const d = Math.round((1 - near) * 4);
    const cx = 26 - d + 1, cy = 27 - d + 1, r = 17;
    const x0 = 28 + d, y0 = 29 + d, x1 = 57 + d, y1 = 58 + d;
    const inC = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= (r + 0.3) * (r + 0.3);
    const inS = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && !((x < x0 + 2 || x > x1 - 2) && (y < y0 + 2 || y > y1 - 2) && (x === x0 || x === x1 || y === y0 || y === y1));
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const inU = (x, y) => inC(x, y) || inS(x, y);
    const edgeOf = (fn, x, y, n) => !fn(x - n, y) || !fn(x + n, y) || !fn(x, y - n) || !fn(x, y + n);

    part(() => {
      area(2, 2, 66, 66, (x, y) => {
        const a = inC(x, y), b = inS(x, y);
        if (!a && !b) return null;
        if (merge > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) {
          if (edgeOf(inU, x, y, 1)) return "#e8f8ff";
          const t = (x - 8 + y - 8) / 100;
          if (edgeOf(inU, x, y, 3)) return t < 0.4 ? "#8cd0ff" : t > 0.62 ? "#1c58c0" : "#3898ec";
          return t < 0.22 ? "#6cc0ff" : t < 0.45 ? "#48a8fa" : t < 0.68 ? "#3490ee" : "#287ada";
        }
        if (b) {
          if (edgeOf(inS, x, y, 1)) return "#075a8c";
          if (a) return (x + y) % 4 < 2 ? "#1c8ce0" : "#2aa4ec";
          if (x < x0 + 3 || y < y0 + 3) return "#b4f4ff";
          if (x > x1 - 3 || y > y1 - 3) return "#14a0d0";
          return x - x0 + y - y0 < 20 ? "#66def8" : "#2cc4e8";
        }
        if (edgeOf(inC, x, y, 1)) return "#14287c";
        const u = (x - cx) / r, v = (y - cy) / r;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return BLUE[Math.max(0, Math.min(4, Math.floor((l + 0.4) * 3.4)))];
      });
    });
    // 合体の瞬間に輪郭が光る
    if (f >= 18 && f < 34) {
      const k = (f - 18) % 16;
      area(2, 2, 66, 66, (x, y) => {
        if (inU(x, y) || !(inU(x - 2, y) || inU(x + 2, y) || inU(x, y - 2) || inU(x, y + 2))) return null;
        const s = ((Math.atan2(y - 34, x - 34) / 6.2832 + 0.5) * 32 + k * 2) % 16;
        if (k < 6) glint(x, y, "#ffffff");
        else if (s < 6) glint(x, y, "#9fe4ff");
        return null;
      });
    }
    // 艶
    arc(cx, cy, r - 3, r - 3, 3.45, 4.5, "#e4f2ff");
    px(cx - 11, cy + 2, "#e4f2ff");
    if (merge < 0.5) seg(x0 + 4, y1 - 5, x0 + 4, y1 - 9, "#e0fcff");
    // 選択ハンドル
    const L = cx - r - 3, T = cy - r - 3, R = x1 + 3, B = y1 + 3;
    for (let x = L + 3; x < R - 2; x++) if ((x + Math.floor(f / 2)) % 4 < 2) {
      if (!inU(x, T)) glint(x, T, "#5a6ab0");
      if (!inU(x, B)) glint(x, B, "#5a6ab0");
    }
    for (let y = T + 3; y < B - 2; y++) if ((y + Math.floor(f / 2)) % 4 < 2) {
      if (!inU(L, y)) glint(L, y, "#5a6ab0");
      if (!inU(R, y)) glint(R, y, "#5a6ab0");
    }
    for (const [x, y] of [[L, T], [R, T], [L, B], [R, B]]) {
      part(() => rect(x - 1, y - 1, 3, 3, "#ffffff"), "#2a3a8c");
    }
    if (f >= 19 && f < 30) star(46, 16, [1, 2, 3, 4, 4, 3, 3, 2, 2, 1, 1][f - 19], "#9fe4ff");
    if (f >= 23 && f < 33) star(15, 50, [1, 2, 3, 3, 3, 2, 2, 1, 1, 0][f - 23], "#9fe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_boolean_union_shapes_16bit;
},
function(){
const ani_harlequin_shrimp_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }

  const SHELL = ["#b4a8d0", "#d8d0ea", "#f2eefa", "#ffffff"];
  const EDGE = "#3c2a6c";
  function spot(x, y, rx, ry, a) {
    ell(x, y, rx + 1, ry + 1, "#e0583c", a);
    ell(x, y, rx, ry, "#4a2cb8", a);
    ell(x - 0.3, y - 0.3, rx * 0.55, ry * 0.55, "#7a54e8", a);
    px(x - rx * 0.4, y - ry * 0.4, "#c8b4ff");
  }
  // 平たい振袖ハサミ。s は左右
  function claw(s, lift) {
    const X = d => 34 + s * d, Y = y => y - lift;
    part(() => {
      cap(X(6), 43, X(14), Y(45), 2.4, 2.2, SHELL);
    }, EDGE);
    px(X(10), 44 - lift / 2, "#6a48d8"); px(X(11), 44 - lift / 2, "#6a48d8");
    part(() => {
      poly([[X(12), Y(44)], [X(13), Y(32)], [X(19), Y(24)], [X(23), Y(27)], [X(23), Y(31)], [X(28), Y(31)], [X(30), Y(38)], [X(28), Y(46)], [X(22), Y(52)], [X(15), Y(50)]], SHELL);
    }, EDGE);
    path([[X(23), Y(31)], [X(19), Y(36)]], "#8a74c4");
    spot(X(19), Y(29), 2.4, 2, 0);
    spot(X(23), Y(41), 3.6, 4.4, s * 0.4);
    spot(X(16), Y(46), 1.6, 1.4, 0);
    px(X(28), Y(34), "#e0583c"); px(X(27), Y(33), "#e0583c"); px(X(17), Y(36), "#4a2cb8"); px(X(16), Y(37), "#4a2cb8");
  }
  function scene(f, w) {
    const flap = Math.sin(w * 2), bob = Math.round(Math.sin(w * 2 - 1.2));
    // 尾扇
    part(() => {
      for (const a of [-0.75, 0, 0.75]) ell(34 + Math.sin(a) * 8, 18 + bob - Math.cos(a) * 5, 3.6, 7, SHELL, a);
    }, EDGE);
    for (const a of [-0.75, 0, 0.75]) spot(34 + Math.sin(a) * 9.5, 18 + bob - Math.cos(a) * 7, 1.4, 1.8, a);
    // 脚
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const step = Math.round(Math.sin(w * 4 + k * 2 + s) * 0.8);
        const x0 = 34 + s * 5, y0 = 44 + k * 3 + bob;
        const x1 = 34 + s * (11 + k), y1 = 50 + k * 3 + step;
        const x2 = 34 + s * (10 + k * 2), y2 = 57 + k * 2 + step;
        part(() => { cap(x0, y0, x1, y1, 1.3, 1.2, SHELL); cap(x1, y1, x2, y2, 1.2, 0.8, SHELL); }, EDGE);
        px(x1, y1, "#5a38c8"); px(x1 - s, y1 - 1, "#5a38c8"); px(x2, y2, "#e0583c");
      }
    }
    // 胴
    part(() => {
      ell(34, 27 + bob, 8, 9, SHELL);
      ell(34, 39 + bob, 11, 11, SHELL);
    }, EDGE);
    part(() => ell(34, 50 + bob, 6, 6, SHELL), EDGE);
    arc(34, 29 + bob, 8, 4, 0.3, 2.84, "#8a74c4");
    arc(34, 49 + bob, 6, 3, 0.4, 2.74, "#8a74c4");
    spot(34, 25 + bob, 3.6, 3, 0);
    spot(27, 38 + bob, 2, 3, 0.4); spot(41, 38 + bob, 2, 3, -0.4);
    spot(34, 53 + bob, 2.4, 1.6, 0);
    // 触角と葉形のひげ
    const wag = Math.round(flap * 2);
    for (const s of [-1, 1]) {
      path([[34 + s * 3, 33 + bob], [34 + s * 9, 20], [34 + s * (17 + wag * s * 0.5), 14 + wag]], "#8a5ae0");
      part(() => ell(34 + s * (18 + wag * s * 0.5), 14 + wag, 4.2, 2.6, ["#7a48d0", "#a87cf0", "#d8c0ff", "#ffffff"], s * -0.5), EDGE);
      px(34 + s * (19 + wag * s * 0.5), 14 + wag, "#e0583c");
    }
    // 目
    const blink = f >= 38 && f < 41;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 7, ey = 34 + bob;
      part(() => ell(ex, ey, 4, 4.4, SHELL), EDGE);
      if (blink) seg(ex - 2, ey + 1, ex + 2, ey + 1, K);
      else {
        ell(ex, ey + 0.5, 2.4, 3, K);
        rect(ex - 1, ey - 1, 2, 2, "#ffffff"); px(ex + 1, ey + 2, "#9a80ff");
      }
    }
    seg(32, 42 + bob, 33, 43 + bob, EDGE); seg(34, 43 + bob, 36, 42 + bob, EDGE);
    rect(26, 42 + bob, 3, 2, "#ffa8c0"); rect(40, 42 + bob, 3, 2, "#ffa8c0");
    claw(-1, Math.round(flap * 4));
    claw(1, Math.round(flap * 4));
    // 泡
    for (const [x, y0, at] of [[16, 18, 0], [52, 22, 22], [47, 10, 36]]) {
      const t = (f + at) % 48, y = y0 - Math.floor(t / 6), xx = x + Math.round(Math.sin(t / 4));
      if (t > 40) continue;
      for (const [i, j] of [[0, -2], [-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) glint(xx + i, y + j, "#62b8ec");
      glint(xx - 1, y, "#e8fbff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_harlequin_shrimp_16bit;
},
function(){
const food_french_religieuse_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const CHOUX = ["#8a4410", "#b46218", "#dc8c2c", "#f4b44c", "#ffd880"];
  const VIOLET = ["#401a68", "#5c289a", "#7e3cc4", "#a45ee4", "#c890fa", "#eccaff"];
  const CREAM = ["#d4b8c8", "#eeded8", "#fff6e8", "#ffffff"];
  // 垂れたフォンダン
  function glaze(cx, cy, rx, ry, base, phase, f) {
    const gx = ((f * 2) % 96) - 36;
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      const drip = base + Math.sin(x * 0.55 + phase) * 1.6 + Math.max(0, Math.sin(x * 0.27 + phase * 2)) * 2.6;
      if (y > drip || u * u + v * v > 1) return null;
      const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let k = Math.floor((l + 0.35) * 4);
      if (y > drip - 1.2) k = Math.max(0, k - 1);
      const g = x - cx + (y - cy) * 0.5 - gx;
      if (g >= 0 && g < 3) k += 1;
      return VIOLET[Math.max(0, Math.min(5, k))];
    });
  }
  function scene(f, w) {
    const jig = Math.round(Math.sin(w * 2) * 0.8);
    // レース紙
    part(() => {
      ell(34, 57, 25, 6, ["#b8b4d0", "#dcd8ec", "#f6f4ff", "#ffffff"]);
      for (let k = 0; k < 18; k++) {
        const a = k * Math.PI / 9;
        ell(34 + Math.cos(a) * 25, 57 + Math.sin(a) * 6, 2.4, 1.8, "#eceaf8");
      }
    }, "#6a5a8c");
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      px(34 + Math.cos(a) * 22, 57 + Math.sin(a) * 4.6, "#8c84b0");
    }
    // 大きいシュー
    part(() => {
      ell(34, 45, 20, 13.5, CHOUX);
      ell(20, 48, 7, 7, CHOUX); ell(48, 48, 7, 7, CHOUX);
    }, "#4a1c10");
    path([[19, 49], [23, 52], [22, 55]], "#8a4410"); path([[44, 55], [46, 51], [50, 49]], "#8a4410"); path([[31, 55], [34, 53], [38, 55]], "#b46218");
    part(() => glaze(34, 42, 18, 12, 44, 0.5, f), "#30104c");
    arc(34, 42, 14, 9, 3.5, 4.4, "#f4dcff");
    // クリームの襟
    for (let k = 0; k < 7; k++) {
      const x = 19 + k * 5, d = Math.abs(k - 3);
      part(() => {
        poly([[x - 3, 33 + d * 0.6], [x + (k - 3) * 1.1, 23 + d * 1.6], [x + 3, 33 + d * 0.6]], CREAM);
        ell(x, 33 + d * 0.6, 3, 2.6, CREAM);
      }, "#8a5a8c");
      seg(x, 33, x + (k - 3) * 0.8, 27 + d * 1.6, "#eed8dc");
    }
    // 小さいシュー
    part(() => ell(34, 21 + jig, 11.5, 9.5, CHOUX), "#4a1c10");
    part(() => glaze(34, 20 + jig, 11, 9, 23 + jig, 2.2, f), "#30104c");
    arc(34, 20 + jig, 8, 6, 3.45, 4.4, "#f4dcff");
    px(40, 23 + jig, "#f4dcff");
    // 頂のクリームと金箔
    part(() => {
      ell(34, 12 + jig, 4.6, 2.4, CREAM);
      ell(34, 9 + jig, 3, 2.2, CREAM);
      poly([[32, 9 + jig], [35, 3 + jig], [37, 9 + jig]], CREAM);
    }, "#8a5a8c");
    seg(31, 11 + jig, 36, 10 + jig, "#e4ccd4");
    part(() => poly([[37, 11 + jig], [41, 9 + jig], [42, 13 + jig], [39, 14 + jig]], ["#c88a10", "#ffcc30", "#fff4a0"]), "#6a4008");
    // 真珠飾り
    for (const [x, y] of [[26, 51 - 8], [41, 41], [33, 38]]) { px(x, y, "#ffffff"); px(x + 1, y, "#f4dcff"); px(x, y + 1, "#c890fa"); }
    twinkle(f, 2, 27, 15, "#e0b8ff");
    twinkle(f, 18, 47, 36, "#e0b8ff");
    twinkle(f, 33, 19, 38, "#e0b8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_french_religieuse_16bit;
},
function(){
const daily_japanese_suribachi_comb_16bit = (() => {
  const S = 78;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const CULM = ["#3c5c1c", "#5a8426", "#86b03a", "#b4d456", "#e4f294"];
  const TINE = ["#8a6a24", "#bc9a3c", "#e4c860", "#fcec98"];
  const CORD = ["#1c1418", "#34242c", "#5a4048"];
  function scene(f, w) {
    const swing = Math.sin(w * 2);
    const a = 0.5 + swing * 0.2, ca = Math.cos(a), sa = Math.sin(a);
    const ox = 36 + swing * 2, oy = 31;
    // 柄の向きに合わせた座標(u は横、v は穂先方向)
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    const bar = (u0, v0, u1, v1, r0, r1, ramp) => cap(...P(u0, v0), ...P(u1, v1), r0, r1, ramp);
    const line = (u0, v0, u1, v1, c) => seg(...P(u0, v0), ...P(u1, v1), c);
    // 穂先
    const drag = -Math.cos(w * 2) * 3;
    const tines = [-13, 13, -9, 9, -5, 5, -1.6, 1.8];
    for (const t of tines) {
      const len = 29 - Math.abs(t) * 0.32;
      part(() => {
        bar(t * 0.3, 0, t * 0.7, 13, 1.4, 1.3, TINE);
        bar(t * 0.7, 13, t + drag * 0.7, len, 1.3, 0.8, TINE);
      }, "#4a3410");
    }
    for (const t of tines) line(t * 0.34, 3, t * 0.66, 12, "#fff6b8");
    // 竹の柄
    part(() => bar(0, -27, 0, -3, 5.6, 5.6, CULM), "#1c3010");
    line(-3, -25, -3, -5, "#f4ffb0");
    line(-6, -16, 6, -16, "#3c5c1c"); line(-6, -17, 6, -17, "#e4f294"); line(-6, -15, 6, -15, "#5a8426");
    part(() => poly([P(-5, -28), P(0, -30.5), P(5, -28), P(0, -25.5)], ["#c8a458", "#eed898", "#fff4c8"]), "#1c3010");
    line(-2, -28, 2, -28, "#9a7a38");
    // 締め紐
    part(() => bar(-4.5, -1, 4.5, -1, 3.6, 3.6, CORD), "#0c080c");
    for (let v = -3; v <= 1; v += 2) line(-6, v, 6, v + 1, "#7a5a60");
    part(() => { bar(5, 0, 10, 4 + swing, 1, 1, CORD); bar(5, -1, 9, 8 - swing, 1, 1, CORD); }, "#0c080c");
    // 胡麻
    const push = swing * 5;
    for (const [x, y, k] of [[10, 57, 0], [16, 60, 1], [22, 55, 2], [27, 61, 0], [35, 59, 1], [6, 50, 2], [41, 61, 2]]) {
      const hop = Math.round(Math.max(0, Math.sin(w * 4 + k * 2)) * 2);
      const xx = x - push * (k === 1 ? 0.6 : 0.35);
      part(() => ell(xx, y - hop, 2, 1.3, k === 2 ? ["#14101a", "#3a3044", "#6a5a74"] : ["#b88a48", "#e8c884", "#fff0c4"], k * 0.8), "#3a2410");
    }
    // 掃く動きの線
    const dir = Math.cos(w * 2);
    if (Math.abs(dir) > 0.5) {
      const s = dir > 0 ? 1 : -1;
      for (const [r, off] of [[33, 0.1], [36, -0.05]]) {
        for (let k = 0; k < 8; k++) {
          const t = a + s * (0.42 + k * 0.025) + off * 0.3;
          glint(ox - Math.sin(t) * r, oy + Math.cos(t) * r, k < 4 ? "#8ab4e0" : "#c4dcf4");
        }
      }
    }
    twinkle(f, 5, 53, 14, "#e4ff9a");
    twinkle(f, 29, 16, 32, "#e4ff9a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_japanese_suribachi_comb_16bit;
},
function(){
const fx_celestial_astrolabe_ring_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const GOLD = ["#6a3c08", "#a86c10", "#e0a41c", "#ffd43c", "#fff29a"];
  function ring(r, tilt, spin, gem, roll) {
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const ct = Math.cos(tilt), st = Math.sin(tilt), cs = Math.cos(spin), ss = Math.sin(spin);
    const at = a => {
      const x = Math.cos(a) * r, y = Math.sin(a) * r * ct, z = Math.sin(a) * r * st;
      const x2 = x * cs + z * ss, z2 = z * cs - x * ss;
      return [34 + x2 * cr - y * sr, 34 + x2 * sr + y * cr, z2];
    };
    const pts = [];
    for (let i = 0; i <= 96; i++) pts.push(at(i / 96 * Math.PI * 2));
    const draw = front => () => {
      for (let i = 0; i < 96; i++) {
        const p = pts[i], q = pts[i + 1];
        if ((p[2] + q[2] >= 0) !== front) continue;
        const k = p[2] / r;
        const c = front ? (k > 0.55 ? "#fff29a" : k > 0.2 ? "#ffd43c" : "#e0a41c") : (k < -0.5 ? "#8a5410" : "#b8780f");
        for (const [dx, dy] of front ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0], [1, 0], [0, 1]]) {
          seg(p[0] + dx - 0.5, p[1] + dy - 0.5, q[0] + dx - 0.5, q[1] + dy - 0.5, dx + dy === 2 ? "#a86c10" : c);
        }
      }
      const g = at(gem);
      if ((g[2] >= 0) === front) {
        ell(g[0], g[1], 2.6, 2.6, GOLD);
        px(g[0] - 1, g[1] - 1, "#ffffff"); px(g[0], g[1], "#48d8ff");
      }
    };
    return { back: draw(false), front: draw(true) };
  }
  function scene(f, w) {
    const rings = [
      ring(27, 1.22, Math.sin(w) * 0.45, w * 2, 0.22),
      ring(24, 1.2, -w, -w * 2 + 2, 1.35),
      ring(21, 1.12, w + 1.2, w * 2 + 4, -0.95)
    ];
    for (const r of rings) part(r.back, "#3a1c28");
    // 星玉
    const beat = Math.sin(w * 4);
    part(() => {
      ell(34, 34, 9.5 + beat * 0.6, 9.5 + beat * 0.6, ["#7a70d8", "#a8b4f8", "#d4e4ff", "#f4faff", "#ffffff"]);
    }, "#3a2a80");
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      const len = 9 + (beat > 0 ? 2 : 0);
      part(() => poly([[34 + Math.cos(a) * len, 34 + Math.sin(a) * len], [34 + Math.cos(a + 1.57) * 2, 34 + Math.sin(a + 1.57) * 2], [34 + Math.cos(a - 1.57) * 2, 34 + Math.sin(a - 1.57) * 2]], "#ffffff"), 0);
    }
    ell(34, 34, 3.4, 3.4, "#ffffff");
    for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) px(34 + dx, 34 + dy, "#ffffff");
    for (const r of rings) part(r.front, "#3a1c28");
    // 星屑
    for (let k = 0; k < 10; k++) {
      const a = k * 0.628 + w, r = 12 + ((k * 7) % 17);
      const on = (f + k * 11) % 24;
      if (on > 13) continue;
      const x = 34 + Math.cos(a) * r, y = 34 + Math.sin(a) * r * 0.9;
      glint(x, y, on < 7 ? "#fff6b0" : "#d09818");
      if (on > 3 && on < 9) { glint(x + 1, y, "#e8b428"); glint(x, y + 1, "#e8b428"); }
    }
    twinkle(f, 0, 12, 13, "#ffd43c");
    twinkle(f, 16, 57, 20, "#9ab8ff");
    twinkle(f, 30, 16, 55, "#9ab8ff");
    twinkle(f, 40, 54, 54, "#ffd43c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_celestial_astrolabe_ring_16bit;
}
]);
