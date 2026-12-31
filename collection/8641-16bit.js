window.pixelBatch("8641-16bit",[
function(){
const gui_dungeon_key_ring_16bit = (() => {
  const S = 70;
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

  const IRON = ["#282838", "#46485c", "#6c708a", "#a0a6c0", "#e0e6f8"];
  const FRAME = ["#4a2a14", "#7a4820", "#a86c2c", "#d89c44", "#ffd078"];
  const KEYS = [
    ["#6a0c1c", "#a8182c", "#e03440", "#ff706c", "#ffc0b4"],
    ["#10287a", "#1c48b4", "#3074e8", "#68a8ff", "#c4e4ff"],
    ["#7a4a04", "#b87c0c", "#eab420", "#ffdc50", "#fff6b4"]
  ];
  // 鍵。角度 a で輪から下がる
  function key(x, y, a, ramp, len) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * ca + v * sa, y - u * sa + v * ca];
    part(() => {
      const [bx, by] = P(0, 7);
      area(bx - 8, by - 8, bx + 8, by + 8, (i, j) => {
        const d = Math.hypot(i - bx, j - by);
        if (d > 6.2 || d < 2.2) return null;
        const l = (-(i - bx) - (j - by)) / 9;
        return ramp[Math.max(0, Math.min(4, Math.floor(2.3 + l * 3)))];
      });
      cap(...P(0, 13), ...P(0, len), 2, 2, ramp);
      poly([P(1, len - 7), P(6, len - 7), P(6, len - 4), P(3.5, len - 4), P(3.5, len - 2), P(6, len - 2), P(6, len + 1), P(1, len + 1)], ramp);
      cap(...P(-2.6, 14), ...P(2.6, 14), 1.2, 1.2, ramp);
    }, "#1c0e1c");
    seg(...P(-1, 16), ...P(-1, len - 2), ramp[4]);
    px(...P(-3, 4), "#ffffff"); px(...P(-4, 5), ramp[4]);
  }
  function scene(f, w) {
    // UI の枠
    part(() => {
      poly([[10, 4], [58, 4], [64, 10], [64, 58], [58, 64], [10, 64], [4, 58], [4, 10]], FRAME);
    });
    part(() => {
      area(8, 8, 60, 60, (x, y) => {
        if (Math.abs(x - 34) + Math.abs(y - 34) > 47) return null;
        const d = Math.hypot(x - 34, y - 32) + ((x + y) % 2) * 2;
        return d < 17 ? "#3c4874" : d < 27 ? "#2e3860" : "#222a4a";
      });
    }, "#3a1c0c");
    seg(12, 5, 56, 5, "#ffe0a0"); seg(5, 12, 5, 56, "#ffd078");
    for (const [x, y] of [[9, 9], [59, 9], [9, 59], [59, 59]]) {
      part(() => ell(x, y, 2.4, 2.4, IRON), "#2a140a");
      px(x - 1, y - 1, "#ffffff");
    }
    // 釘
    part(() => { rect(31, 7, 7, 4, "#6c708a"); ell(34, 9, 2, 2, IRON); });
    // 鉄の輪
    const ringSway = Math.round(Math.sin(w * 2) * 0.6);
    const RX = 34 + ringSway, RY = 20;
    const ringDraw = (from, to) => part(() => {
      area(RX - 14, RY - 12, RX + 14, RY + 12, (x, y) => {
        const d = Math.hypot(x - RX, (y - RY) * 1.12);
        if (d > 12.4 || d < 8.6 || y < from || y > to) return null;
        if (d > 11.2) return x + y < RX + RY ? "#a0a6c0" : "#46485c";
        if (d < 9.8) return x + y < RX + RY ? "#46485c" : "#a0a6c0";
        return x + y < RX + RY - 8 ? "#e0e6f8" : "#6c708a";
      });
    });
    ringDraw(0, 68);
    // 三本の鍵
    const s = k => Math.sin(w * 2 - k) * 0.11;
    key(RX - 8, RY + 6, -0.36 + s(0), KEYS[0], 27);
    key(RX + 8, RY + 6, 0.36 + s(1.8), KEYS[1], 27);
    key(RX, RY + 8, s(0.9), KEYS[2], 28);
    // 鍵の手前に輪を通す
    for (const dx of [-8, 0, 8]) {
      const y = RY + Math.sqrt(Math.max(0, 110 - dx * dx)) / 1.12;
      part(() => cap(RX + dx - 2, y + (dx < 0 ? -1.2 : dx > 0 ? 1.2 : 0), RX + dx + 2, y + (dx < 0 ? 1.2 : dx > 0 ? -1.2 : 0), 1.5, 1.5, IRON), "#141020");
    }
    // 所持数の印
    for (let k = 0; k < 3; k++) {
      const x = 24 + k * 10, ramp = KEYS[[0, 2, 1][k]], on = Math.floor(f / 8) % 3 === k;
      part(() => poly([[x, 52], [x + 4, 56], [x, 60], [x - 4, 56]], ramp), "#0c1024");
      px(x - 1, 55, "#ffffff");
      if (on) { glint(x, 50, ramp[4]); glint(x - 5, 53, ramp[4]); glint(x + 5, 53, ramp[4]); }
    }
    // 金の鍵のきらめき
    twinkle(f, 6, 30 + Math.round(Math.sin(w * 2) * 2), 35);
    twinkle(f, 28, 39, 48);
    twinkle(f, 40, RX - 9, 13, "#cfe0ff");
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
return gui_dungeon_key_ring_16bit;
},
function(){
const veh_amphibious_duck_car_16bit = (() => {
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

  const SKY = ["#1c6498", "#2c8cc0", "#48b4de", "#7cd4f0", "#c4f2ff"];
  const CHROME = ["#6c7494", "#a4aecc", "#dce4f4", "#ffffff"];
  const SEAT = ["#7a1c24", "#b4303a", "#e0504c", "#ff8c78"];
  function tire(x, y, f) {
    part(() => ell(x, y, 8, 8, ["#14101c", "#241e30", "#3a344a", "#5a546c"]));
    ell(x, y, 5.4, 5.4, ["#a8aac0", "#d8dae8", "#f4f6ff", "#ffffff"]);
    ell(x, y, 2.6, 2.6, ["#6c7494", "#a4aecc", "#e4ecfa"]);
    for (let k = 0; k < 4; k++) {
      const a = f * Math.PI / 12 + k * Math.PI / 2;
      px(x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8, "#3a344a");
    }
    px(x, y, "#e0504c"); px(x - 3, y - 3, "#ffffff");
  }
  function scene(f, w) {
    const bob = Math.round(Math.sin(w * 2));
    const Y = y => y + bob;
    // 座席とハンドル
    part(() => {
      cap(24, Y(28), 23, Y(36), 3.6, 4, SEAT);
      cap(34, Y(28), 33, Y(36), 3.6, 4, SEAT);
    });
    px(22, Y(26), "#ffc0b0"); px(32, Y(26), "#ffc0b0");
    part(() => {
      seg(43, Y(35), 40, Y(30), "#3a344a");
      seg(37, Y(28), 42, Y(32), "#8c5a34"); seg(38, Y(28), 43, Y(32), "#c88c54");
    });
    // 風防
    part(() => poly([[43, Y(35)], [47, Y(22)], [50, Y(22)], [49, Y(35)]], CHROME));
    seg(47, Y(25), 46, Y(32), "#9fe4ff"); seg(48, Y(25), 47, Y(30), "#d8f6ff");
    // 船型の車体
    part(() => {
      poly([[13, Y(35)], [18, Y(32)], [23, Y(35)], [42, Y(35)], [52, Y(33)], [66, Y(34)], [64, Y(41)], [58, Y(50)], [52, Y(53)], [18, Y(53)], [14, Y(47)]], SKY);
    });
    path([[14, Y(36)], [19, Y(33)], [23, Y(36)], [42, Y(36)], [52, Y(34)], [64, Y(35)]], "#c4f2ff");
    seg(15, Y(42), 61, Y(42), "#fff6e0"); seg(15, Y(43), 60, Y(43), "#e8d0a0"); seg(16, Y(44), 59, Y(44), "#1c6498");
    seg(19, Y(52), 52, Y(52), "#1c6498");
    // 扉の線と取っ手
    path([[24, Y(37)], [24, Y(41)]], "#1c6498"); path([[39, Y(37)], [39, Y(41)]], "#1c6498");
    rect(34, Y(38), 3, 1, "#ffffff"); rect(34, Y(39), 3, 1, "#6c7494");
    // 丸目のライト
    part(() => ell(59, Y(38), 4, 4, CHROME));
    ell(59, Y(38), 2.6, 2.6, ["#e8a818", "#ffd848", "#fff6a8"]);
    rect(58, Y(36), 2, 3, K); px(58, Y(36), "#ffffff");
    part(() => cap(60, Y(46), 65, Y(44), 1.4, 1.4, CHROME));
    // 尾灯
    part(() => rect(14, Y(37), 3, 4, "#ff6050"));
    px(14, Y(37), "#ffd0c0");
    // 船尾のスクリュー
    part(() => cap(15, Y(49), 8, Y(50), 1.6, 1.6, CHROME));
    part(() => {
      for (let k = 0; k < 3; k++) {
        const t = f * Math.PI / 12 + k * Math.PI * 2 / 3;
        ell(7 + Math.cos(t) * 1.6, Y(50) + Math.sin(t) * 3.8, 2, 2.2, ["#9a6408", "#d89c18", "#ffd040", "#fff4a0"]);
      }
    }, "#4a2c04");
    part(() => ell(7, Y(50), 1.8, 1.8, CHROME));
    // 泥よけとタイヤ
    for (const x of [23, 47]) {
      part(() => area(x - 11, Y(40), x + 11, Y(52), (i, j) => {
        const d = Math.hypot(i - x, j - Y(52));
        return d <= 11 && d > 8 ? (j < Y(43) ? "#c4f2ff" : i < x ? "#7cd4f0" : "#2c8cc0") : null;
      }), "#103c64");
      tire(x, Y(53), f);
    }
    // 水面の波
    part(() => {
      for (let x = 4; x <= 66; x++) {
        const h = Math.round(Math.sin(x * 0.45 - w * 4) * 1.4);
        for (let y = 61 - h; y <= 64; y++) {
          if ((x < 7 || x > 63) && y < 61) continue;
          px(x, y, y === 61 - h ? "#e4faff" : y < 63 - h / 2 ? "#5cc4f4" : "#2c84d8");
        }
      }
    }, "#14508c");
    // 水しぶき
    for (let k = 0; k < 8; k++) {
      const p = ((f + k * 3) % 24) / 24;
      const x = 10 - p * (4 + (k % 3) * 2) + (k % 2) * p * 8, y = 59 - Math.sin(p * Math.PI) * (6 + (k % 4) * 3);
      if (p > 0.85) continue;
      glint(x, y, "#3c9ce0"); glint(x, y - 1, "#c4f2ff");
      if (k % 3 === 0) { glint(x + 1, y, "#3c9ce0"); glint(x + 1, y - 1, "#ffffff"); }
    }
    twinkle(f, 4, 28, Y(39), "#c4f2ff");
    twinkle(f, 26, 62, Y(36), "#c4f2ff");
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
return veh_amphibious_duck_car_16bit;
},
function(){
const tool_brass_level_bubble_16bit = (() => {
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

  const MAHOG = ["#3c0e10", "#5e1a16", "#862c1e", "#ac442a", "#d06c40"];
  const BRASS = ["#6a4408", "#a47010", "#d8a426", "#f8d050", "#fff4ac"];
  function screw(x, y) {
    ell(x, y, 2, 2, ["#6a4408", "#a47010", "#d8a426"]);
    seg(x - 1, y + 1, x + 1, y - 1, "#4a2c04");
    px(x - 1, y - 1, "#fff4ac");
  }
  function scene(f, w) {
    // 中央へ収まる気泡の揺れ
    const t = f < 36 ? Math.sin(f * Math.PI / 9) * (1 - f / 36) : 0;
    const bx = 34 + Math.round(t * 10);
    const settled = f >= 34 || f < 1;
    // 木枠(上面・前面・側面)
    part(() => poly([[4, 25], [10, 16], [64, 16], [58, 25]], ["#862c1e", "#ac442a", "#d06c40"]));
    part(() => poly([[58, 25], [64, 16], [64, 43], [58, 53]], ["#2c080c", "#3c0e10", "#5e1a16"]));
    part(() => poly([[4, 25], [58, 25], [58, 53], [4, 53]], MAHOG));
    seg(4, 25, 58, 25, "#f09860");
    for (const [x, y, n] of [[8, 31, 8], [48, 33, 7], [6, 46, 14], [38, 49, 16], [18, 49, 9], [44, 30, 6]]) {
      seg(x, y, x + n, y, "#5e1a16"); seg(x + 2, y + 1, x + n + 2, y + 1, "#c05a34");
    }
    // 上面の丸のぞき窓
    part(() => ell(34, 20.5, 10, 3.2, BRASS), "#2c080c");
    ell(34, 20.5, 6, 1.8, "#9ccc28");
    rect(33 + Math.round(t * 3), 20, 3, 2, "#f0ffc0");
    // 真鍮の端金具
    for (const x of [4, 52]) {
      part(() => poly([[x, 25], [x + 6, 25], [x + 6, 53], [x, 53]], BRASS), "#2c1404");
      seg(x + 1, 27, x + 1, 50, "#fff4ac");
      screw(x + 3, 30); screw(x + 3, 48);
    }
    // 中央の真鍮板
    part(() => poly([[14, 29], [48, 29], [50, 32], [50, 46], [48, 49], [14, 49], [12, 46], [12, 32]], BRASS), "#2c1404");
    seg(14, 30, 47, 30, "#fff4ac");
    screw(15, 33); screw(47, 33); screw(15, 45); screw(47, 45);
    // ガラス管
    part(() => {
      cap(20, 39, 42, 39, 6, 6, ["#507808", "#78a814", "#a8d824", "#d4f45c", "#f0ffa8"]);
    }, "#241404");
    part(() => ell(bx, 37, 5, 2.8, ["#b8e860", "#e8ffb8", "#f8ffe8", "#ffffff"]), "#4a7408");
    px(bx - 2, 36, "#ffffff");
    // 中央の標線
    for (const x of [27, 41]) { seg(x, 33, x, 45, "#141008"); seg(x + 1, 34, x + 1, 44, "#44380c"); }
    seg(19, 34, 25, 34, "#ffffff"); seg(16, 37, 17, 36, "#f0ffa8"); seg(31, 43, 45, 43, "#e8ff88");
    // 目盛り
    for (let k = 0; k <= 8; k++) seg(18 + k * 4, 47, 18 + k * 4, k % 4 === 0 ? 45 : 46, "#4a2c04");
    // 収まった合図
    if (settled || f >= 36) {
      const c = f % 6 < 3 ? "#d8ff50" : "#ffffff";
      for (const [dx, dy] of [[0, 0], [0, 1], [0, 2], [-4, 2], [-5, 3], [4, 2], [5, 3]]) glint(34 + dx, 9 + dy, c);
    }
    twinkle(f, 8, 8, 27);
    twinkle(f, 24, 56, 50);
    twinkle(f, 38, 46, 31);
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
return tool_brass_level_bubble_16bit;
},
function(){
const med_finger_splint_frog_16bit = (() => {
  const S = 80;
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

  const ALU = ["#5c6484", "#8c96b4", "#bcc6dc", "#e4ecfa", "#ffffff"];
  const FOAM = ["#1c4cac", "#2c6cd4", "#4894f0", "#7cbcff", "#b8e0ff"];
  const SKIN = ["#c4745c", "#e4987c", "#f8bc98", "#ffd8bc", "#ffecdc"];
  function scene(f, w) {
    const p = 0.5 + 0.5 * Math.cos(w);
    const open = 1 - p;
    // 背の板とスポンジ
    part(() => cap(34, 13, 34, 52, 12, 11, ALU));
    part(() => cap(34, 14, 34, 51, 9.5, 8.5, FOAM), "#14306c");
    for (let y = 11; y < 58; y += 3) for (let x = 27 + (y % 2) * 2; x < 43; x += 4) px(x, y, "#7cbcff");
    // 指
    part(() => {
      cap(34, 25, 34, 62, 7.6, 8.6, SKIN);
      rect(26, 58, 17, 7, "#f8bc98");
      rect(26, 58, 4, 7, "#ffd8bc"); rect(39, 58, 4, 7, "#e4987c");
    }, "#6a2c28");
    part(() => ell(34, 25, 4.4, 5, ["#f08c94", "#ffacb0", "#ffd0d0", "#fff0f0"]), "#a84c50");
    arc(34, 27, 3.2, 2, 0.3, 2.84, "#fff6f0");
    px(32, 23, "#ffffff"); px(32, 24, "#ffffff");
    for (const y of [39, 52]) { arc(34, y - 4, 5, 4, 0.6, 2.54, "#c4745c"); arc(34, y - 2, 4, 3, 0.8, 2.34, "#e4987c"); }
    // 四枚の翼
    for (const [y, k] of [[36, 0], [49, 1]]) {
      for (const s of [-1, 1]) {
        const base = 34 + s * 10;
        const tipX = 34 + s * (1.5 + open * 24), lift = open * (k ? -1 : 7);
        const tipY = y - lift + (s < 0 ? -1.5 : 2.5);
        const far = Math.abs(tipX - 34) > 10;
        part(() => {
          cap(base, y + (s < 0 ? -0.5 : 1), tipX, tipY, 4.8, 3.8, ALU);
        }, "#24284c");
        if (far) {
          cap(base + s, y + 1, tipX - s, tipY, 2.8, 2.2, FOAM);
          px((base + tipX) / 2, (y + tipY) / 2, "#b8e0ff");
        } else {
          seg(base, y - 3, tipX + s, tipY - 2, "#ffffff");
          seg(base, y + 2, tipX + s, tipY + 2, "#4894f0");
          seg(base - s, y, tipX + s * 4, tipY, "#8c96b4");
          ell(tipX + s * 1.5, tipY, 1.4, 1.4, "#8c96b4");
          px(tipX + s, tipY - 1, "#ffffff");
        }
      }
    }
    // 蛙の顔
    part(() => {
      ell(34, 14, 12.5, 6.5, ALU);
      ell(27, 8.5, 5, 5, ALU); ell(41, 8.5, 5, 5, ALU);
    }, "#24284c");
    const blink = f >= 40 && f < 43;
    for (const x of [27, 41]) {
      if (blink) { seg(x - 3, 9, x + 3, 9, "#24284c"); continue; }
      ell(x, 8.5, 3.2, 3.2, "#ffffff");
      rect(x - 1, 8, 3, 3, "#14182c"); px(x - 1, 8, "#ffffff");
    }
    path([[29, 15], [31, 17], [37, 17], [39, 15]], "#24284c");
    px(33, 13, "#5c6484"); px(35, 13, "#5c6484");
    rect(24, 14, 3, 2, "#ff9ab4"); rect(42, 14, 3, 2, "#ff9ab4");
    // 支える合図のハート
    const beat = Math.floor(f / 6) % 2;
    const hx = 53, hy = 13 - beat;
    part(() => {
      ell(hx - 2, hy, 2.6, 2.4, "#ff5c80"); ell(hx + 2, hy, 2.6, 2.4, "#ff5c80");
      poly([[hx - 4, hy + 1], [hx + 4, hy + 1], [hx, hy + 6]], "#ff5c80");
    }, "#7a1434");
    px(hx - 3, hy - 1, "#ffd8e0");
    twinkle(f, 3, 15, 17, "#bfe0ff");
    twinkle(f, 20, 55, 56, "#bfe0ff");
    twinkle(f, 33, 14, 56, "#bfe0ff");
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
return med_finger_splint_frog_16bit;
},
function(){
const body_peacock_tail_eye_16bit = (() => {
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

  const BARB = ["#0c4434", "#14704a", "#28a058", "#5ccc60", "#b4ee70"];
  const BRONZE = ["#5a3008", "#8c5410", "#c08418", "#ecb830", "#ffe470"];
  function scene(f, w) {
    const sway = Math.sin(w);
    const bend = y => { const t = Math.max(0, (60 - y) / 46); return sway * 3.4 * t * t; };
    const shine = (f % 48) * 1.8 - 14;
    const shaft = y => 34 - Math.sin((62 - y) / 56 * Math.PI) * 4.5 + bend(y);
    const EX = shaft(23), EY = 23;
    // 根元側の長い羽枝
    part(() => {
      for (let k = 0; k < 13; k++) {
        const y = 57 - k * 2.6;
        for (const s of [-1, 1]) {
          const len = 8 + Math.sin(k / 13 * 2.4) * 15 - (s < 0 ? 1 : 0);
          let lx = shaft(y), ly = y;
          for (let i = 1; i <= 8; i++) {
            const t = i / 8;
            const x = shaft(y) + s * len * t + bend(y) * 0.3 * t;
            const yy = y - len * 0.72 * t * t - len * 0.18 * t;
            const g = (x + yy - shine * 1.4);
            const c = g > 26 && g < 34 ? (k % 2 ? "#70f0d0" : "#d4ff8c") : BARB[Math.max(0, Math.min(3, (k % 2) + (i > 5 ? 2 : i > 2 ? 1 : 0)))];
            seg(lx, ly, x, yy, c);
            lx = x; ly = yy;
          }
        }
      }
    }, "#08241c");
    // 目玉まわりの羽
    part(() => {
      for (let k = 0; k < 44; k++) {
        const a = k / 44 * Math.PI * 2;
        if (Math.sin(a) > 0.82) continue;
        const r = 17 + (k % 2) * 3 + (Math.sin(a) < -0.5 ? 1 : 0);
        const x = EX + Math.cos(a) * r + bend(EY + Math.sin(a) * r) * 0.3, y = EY + Math.sin(a) * r * 1.02;
        const g = x - EX + y - EY;
        const lit = Math.abs(g - (shine - 26)) < 4;
        seg(EX + Math.cos(a) * 9, EY + Math.sin(a) * 10, x, y, lit ? "#c8ff90" : k % 3 === 0 ? "#c08418" : k % 3 === 1 ? "#28a058" : "#14704a");
      }
    }, "#08241c");
    const lit = (x, y) => Math.abs((x - EX) + (y - EY) - (shine - 26)) < 2.5;
    const disc = (dy, rx, ry, ramp, hi) => {
      area(EX - rx - 1, EY + dy - ry - 1, EX + rx + 1, EY + dy + ry + 1, (x, y) => {
        const u = (x - EX) / (rx + 0.3), v = (y - EY - dy) / (ry + 0.3);
        if (u * u + v * v > 1) return null;
        if (lit(x, y)) return hi;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - u * u - v * v);
        return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.35) * ramp.length / 1.3)))];
      });
    };
    // 同心の目玉模様
    part(() => disc(0, 13, 15, BRONZE, "#fff8b0"), "#2a1804");
    disc(0.5, 10.5, 12.5, ["#0a6444", "#109c60", "#28c878", "#84f0a0"], "#d8ffd0");
    disc(2, 8.5, 9.5, BRONZE, "#fff8b0");
    disc(2, 7, 8, ["#046474", "#0898a8", "#18c8c8", "#70f0e4"], "#d4fff8");
    part(() => disc(3.5, 5, 5.6, ["#140c58", "#201c8c", "#3034c4", "#5468f0"], "#94b0ff"), "#0c0830");
    // 下の切れ込み
    poly([[EX - 2.5, EY + 10], [EX, EY + 6], [EX + 2.5, EY + 10]], "#18c8c8");
    px(EX - 3, EY + 1, "#ffffff"); px(EX - 2, EY + 1, "#c4d4ff"); px(EX - 3, EY + 2, "#c4d4ff");
    // 羽軸
    for (let y = 37; y <= 63; y++) {
      const x = Math.round(shaft(y)), wide = y > 50 ? 2 : 1;
      px(x - 1, y, "#08241c");
      px(x, y, "#e4ffb0");
      if (wide > 1) px(x + 1, y, "#84b848");
      px(x + wide, y, "#08241c");
    }
    twinkle(f, 2, EX - 9, 12, "#a8ffd8");
    twinkle(f, 18, EX + 8, 26, "#ffe66d");
    twinkle(f, 32, EX - 5, 34, "#a8c0ff");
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
return body_peacock_tail_eye_16bit;
},
function(){
const play_fair_duck_pond_16bit = (() => {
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

  const TUB = ["#14367c", "#1c50a8", "#2c74d4", "#48a0f0", "#8cd0ff"];
  const DUCK = ["#c47808", "#eca40c", "#ffcc18", "#ffe650", "#fff8b0"];
  function duck(x, y, dir, bob) {
    const X = d => x + d * dir, Y = y + bob;
    part(() => {
      ell(x, Y - 2.5, 5.6, 3.8, DUCK);
      poly([[X(-4), Y - 4], [X(-8), Y - 7], [X(-6), Y - 1]], DUCK);
      ell(X(2.5), Y - 8, 3.8, 3.8, DUCK);
    }, "#6a3404");
    part(() => poly([[X(5), Y - 9], [X(9), Y - 7.5], [X(5), Y - 6]], "#ff7a18"), "#7a2c04");
    px(X(3), Y - 9, K); px(X(3), Y - 10, K); px(X(2), Y - 10, "#ffffff");
    px(X(2), Y - 7, "#ff9a70");
    arc(X(-1), Y - 3, 3, 2, 0.2, 2.9, "#c47808");
    px(X(1), Y - 1, "#e0282c"); px(X(2), Y - 1, "#e0282c");
  }
  function scene(f, w) {
    const CX = 34, CY = 34;
    // 水槽
    part(() => {
      ell(CX, CY + 12, 30, 18, TUB);
      rect(4, CY, 61, 12, "#2c74d4");
      for (let x = 4; x <= 64; x++) for (let y = CY; y < CY + 12; y++) {
        const u = (x - CX) / 30;
        px(x, y, TUB[u < -0.8 ? 3 : u < -0.3 ? 4 - (x % 9 < 3 ? 0 : 1) : u < 0.45 ? 2 : u < 0.8 ? 1 : 0]);
      }
    });
    arc(CX, CY + 10, 30, 18, 0.12, 3.02, "#fff6e0"); arc(CX, CY + 11, 30, 18, 0.14, 3.0, "#e0383c");
    part(() => ell(CX, CY, 30, 19, ["#8cc8f4", "#bce4ff", "#e8f8ff"]), "#0c2458");
    part(() => ell(CX, CY + 0.5, 26.5, 16, ["#1c84cc", "#24a0e0", "#38bcf0", "#64d8fc"]), "#14508c");
    // 流れる水の筋
    const flow = w * 2 / 5;
    for (let k = 0; k < 20; k++) {
      const a = k * Math.PI / 10 + flow * 2;
      const r = k % 2 ? 1 : 0.62;
      arc(CX, CY + 1, 23 * r, 13.5 * r, a, a + 0.18, k % 2 ? "#a4ecff" : "#80dcfc");
    }
    // 中央の島と旗
    const wave = Math.round(Math.sin(w * 4));
    const island = () => {
      part(() => ell(CX, CY + 1, 7, 4, ["#b8b4c8", "#e4e0ee", "#ffffff"]), "#1c4a80");
      part(() => rect(CX - 1, CY - 17, 2, 18, "#d8a460"));
      part(() => ell(CX, CY - 18, 1.6, 1.6, "#ffd840"));
      part(() => poly([[CX + 1, CY - 16], [CX + 13, CY - 13 + wave], [CX + 1, CY - 8]], ["#b41c2c", "#e83c3c", "#ff7860"]));
      ell(CX + 4.5, CY - 12 + wave * 0.5, 2, 2, "#fff6e0");
    };
    const items = [[CY + 1, island]];
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 + f / 24 * Math.PI * 2 / 5 + 0.35;
      const x = Math.round(CX + Math.cos(a) * 20), y = Math.round(CY + 3 + Math.sin(a) * 11.5);
      const dir = Math.sin(a) > 0 ? -1 : 1;
      items.push([y, () => {
        arc(x, y, 8, 2.6, -0.3, 3.44, "#c8f4ff");
        arc(x - dir * 5, y + 1, 5, 2, 0.6, 2.5, "#8ce4fc");
        duck(x, y, dir, Math.round(Math.sin(a * 5) * 0.8));
        seg(x - 5, y + 1, x + 5, y + 1, "#c8f4ff");
      }]);
    }
    items.sort((p, q) => p[0] - q[0]).forEach(i => i[1]());
    // 縁の手前側
    arc(CX, CY, 28, 17.5, 0.35, 2.8, "#ffffff");
    for (const [x, y] of [[11, 56], [21, 60], [34, 62], [47, 60], [57, 56]]) {
      ell(x, y - 3, 1.6, 1.6, "#ffe040"); px(x - 1, y - 4, "#ffffff");
    }
    twinkle(f, 6, 14, 28, "#c8f4ff");
    twinkle(f, 30, 52, 40, "#c8f4ff");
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
return play_fair_duck_pond_16bit;
},
function(){
const appl_electric_garlic_fermenter_16bit = (() => {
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

  const BLACK = ["#161020", "#241c32", "#3a304c", "#5c5074", "#9488b0"];
  const RED = ["#5c0814", "#8c101c", "#c01c28", "#e8383c", "#ff7a68"];
  function garlic(x, y) {
    part(() => {
      ell(x, y, 3.6, 3, ["#241018", "#3c1c22", "#5c2c2c", "#8c4c3c"]);
      poly([[x - 1, y - 2], [x + 1, y - 5], [x + 2, y - 2]], "#5c2c2c");
    }, "#10060c");
    px(x - 2, y - 1, "#d8a080"); px(x - 1, y - 2, "#c08064");
    seg(x + 1, y - 1, x + 1, y + 2, "#241018");
  }
  function scene(f, w) {
    // 脚
    part(() => { cap(18, 58, 17, 62, 3, 2.6, BLACK); cap(50, 58, 51, 62, 3, 2.6, BLACK); });
    // 胴
    part(() => {
      poly([[10, 25], [58, 25], [58, 52], [54, 59], [14, 59], [10, 52]], "#3a304c");
      for (let x = 10; x <= 58; x++) {
        const u = (x - 34) / 24;
        const k = u < -0.85 ? 1 : u < -0.66 ? 3 : u < -0.52 ? 4 : u < -0.3 ? 2 : u < 0.55 ? 1 : u < 0.82 ? 0 : 1;
        for (let y = 25; y <= (Math.abs(u) > 0.84 ? 54 : 59); y++) px(x, y, BLACK[k]);
      }
    });
    // 赤い帯
    for (let x = 11; x <= 57; x++) {
      const u = (x - 34) / 24, k = u < -0.8 ? 2 : u < -0.66 ? 3 : u < -0.52 ? 4 : u < 0.3 ? 2 : u < 0.72 ? 1 : 0;
      const dip = Math.round((1 - u * u) * 3);
      for (let y = 47 + dip; y <= 52 + dip; y++) px(x, y, RED[k]);
      px(x, 46 + dip, "#f4d070"); px(x, 53 + dip, "#a47820");
    }
    // 蓋
    part(() => {
      area(9, 10, 59, 26, (x, y) => {
        const u = (x - 34) / 24.8, v = (y - 26) / 14.6;
        if (u * u + v * v > 1) return null;
        const l = -0.5 * u - 0.6 * v + 0.55 * Math.sqrt(1 - u * u - v * v);
        return RED[Math.max(0, Math.min(4, Math.floor((l + 0.15) * 3.6)))];
      });
    });
    seg(10, 26, 58, 26, "#f4d070"); seg(11, 27, 57, 27, "#a47820");
    arc(34, 26, 20, 11.5, 3.5, 4.15, "#ffc4b4");
    // 通気口
    part(() => ell(34, 13, 9, 3.4, BLACK));
    for (let k = -2; k <= 2; k++) seg(34 + k * 3, 12, 34 + k * 3 - 1, 14, "#08040c");
    seg(28, 11, 39, 11, "#9488b0");
    // のぞき窓
    part(() => poly([[19, 29], [49, 29], [51, 31], [51, 43], [49, 45], [19, 45], [17, 43], [17, 31]], ["#8c92ac", "#c4cce0", "#f4f8ff"]));
    const warm = Math.sin(w * 2) > 0;
    part(() => area(20, 31, 48, 43, (x, y) => {
      const d = Math.hypot((x - 34) * 0.55, y - 38);
      return d < 5 ? (warm ? "#f49c34" : "#dc8028") : d < 9 ? "#b0541c" : "#6c2c18";
    }), "#241018");
    garlic(25, 35); garlic(34, 34); garlic(43, 35);
    garlic(29, 42); garlic(39, 42);
    for (const y of [37, 43]) {
      seg(20, y + 1, 48, y + 1, "#dce4f4");
      for (let x = 21; x < 48; x += 3) px(x, y + 2, "#8c92ac");
    }
    seg(21, 33, 24, 31, "#fff0d0"); seg(22, 35, 26, 31, "#ffd8a0"); seg(45, 42, 47, 40, "#fff0d0");
    // 操作部
    const on = Math.floor(f / 8) % 2 === 0;
    part(() => ell(34, 55, 3, 2.4, on ? ["#14a040", "#34e064", "#c4ffc8"] : ["#0c4424", "#146434", "#2c8c48"]), "#08040c");
    if (on) { px(33, 54, "#ffffff"); for (const [dx, dy] of [[-5, 0], [5, 0], [-4, -2], [4, -2]]) glint(34 + dx, 55 + dy, "#80ff98"); }
    for (const x of [23, 45]) { ell(x, 56, 2, 1.6, ["#6c7494", "#a4aecc", "#ffffff"]); }
    // 持ち手
    part(() => { cap(7, 33, 9, 40, 2.6, 2.6, BLACK); cap(61, 33, 59, 40, 2.6, 2.6, BLACK); });
    // 湯気
    for (let j = 0; j < 3; j++) {
      const p = ((f + j * 16) % 48) / 48;
      const x = 30 + j * 4 + Math.sin(p * 7 + j * 2) * 2.4, y = 10 - p * 7;
      const r = p < 0.25 ? 1 : p < 0.7 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= r) glint(x + dx, y + dy, d === r && dy >= 0 ? "#a8a0c8" : "#f4f2ff");
      }
    }
    twinkle(f, 12, 19, 19, "#ffc4b4");
    twinkle(f, 34, 55, 46, "#ffe66d");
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
return appl_electric_garlic_fermenter_16bit;
},
function(){
const stat_quill_sand_shaker_16bit = (() => {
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

  const BRASS = ["#5c3808", "#8c5c10", "#c08c20", "#ecbc3c", "#ffe880"];
  function scene(f, w) {
    const tip = Math.sin(w * 2);
    const a = -0.82 - tip * 0.16, ca = Math.cos(a), sa = Math.sin(a);
    const ox = 40, oy = 25;
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    // 紙と書いた文字
    part(() => poly([[5, 55], [45, 49], [63, 56], [23, 63]], ["#d4bc8c", "#ecdcb0", "#fcf0d0", "#fffae8"]), "#6a4a2a");
    for (let k = 0; k < 3; k++) {
      for (let x = 0; x < 22; x++) {
        if ((x + k * 3) % 7 === 0) continue;
        px(26 + x + k * 3, 54 + k * 3 - x * 0.12 + Math.round(Math.sin(x * 1.9 + k)) * 0.6, "#342860");
      }
    }
    // 壺の本体(くびれた真鍮)
    const half = v => v < -15 ? 0 : v < -11 ? 11.5 : v < -3 ? 10.5 - (v + 11) * 0.74 : v < 1 ? 4.6 : v < 12 ? 4.6 + (v - 1) * 0.72 : v < 17 ? 13 : 0;
    part(() => {
      area(ox - 24, oy - 24, ox + 24, oy + 24, (x, y) => {
        const dx = x - ox, dy = y - oy;
        const u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const h = half(v);
        if (Math.abs(u) > h) return null;
        const s = u / h;
        let k = s < -0.8 ? 2 : s < -0.55 ? 3 : s < -0.38 ? 4 : s < -0.1 ? 3 : s < 0.45 ? 2 : s < 0.8 ? 1 : 2;
        if (Math.abs(v + 11) < 0.7 || Math.abs(v - 12) < 0.7) k = 0;
        else if (Math.abs(v + 9.8) < 0.7 || Math.abs(v - 13.2) < 0.7) k = 4;
        if (v > -1.6 && v < 0.6) k = s < -0.2 ? 4 : s < 0.4 ? 2 : 1;
        return BRASS[k];
      });
    }, "#2c1804");
    // 胴の彫り模様
    for (let u = -8; u <= 8; u += 4) {
      const [x, y] = P(u, 8);
      px(x, y, "#5c3808"); px(x + 1, y + 1, "#ffe880");
    }
    // 穴のある皿ぶた
    const tilt = a + Math.PI;
    const [lx, ly] = P(0, -15);
    part(() => ell(lx, ly, 12.5, 5, BRASS, a), "#2c1804");
    ell(lx, ly, 9.5, 3.4, ["#8c5c10", "#c08c20", "#ecbc3c"], a);
    for (const [u, v] of [[0, 0], [-6, 0], [6, 0], [-3, -1.8], [3, -1.8], [-3, 1.8], [3, 1.8]]) {
      px(lx + u * ca - v * sa, ly + u * sa + v * ca, "#241404");
    }
    const [t0x, t0y] = P(0, 17);
    part(() => ell(t0x, t0y, 4, 2.6, BRASS, a), "#2c1804");
    // 降る金砂
    for (let k = 0; k < 46; k++) {
      const p = ((f * 2 + k * 29) % 48) / 48;
      const sx = lx - 4 + ((k * 5) % 9) - 3, sy = ly + 1 + ((k * 3) % 4);
      const x = sx - p * 5 + Math.sin(k) * p * 3, y = sy + p * p * 14 + p * (53 - sy - 14);
      if (y > 56) continue;
      glint(x, y, k % 3 === 0 ? "#fff6a0" : k % 3 === 1 ? "#f0b418" : "#c07c08");
      if (k % 4 === 0) glint(x, y - 1, "#f0b418");
    }
    // 積もった砂
    const px0 = Math.round(lx - 10);
    part(() => {
      area(px0 - 10, 50, px0 + 10, 60, (x, y) => {
        const u = (x - px0) / 9, top = 58 - 7 * (1 - u * u);
        if (Math.abs(u) > 1 || y < top || y > 58) return null;
        return (x * 5 + y * 3 + Math.floor(f / 4)) % 7 === 0 ? "#fff6a0" : x < px0 ? "#f4c030" : "#c88c10";
      });
    }, "#6a3c04");
    for (let k = 0; k < 12; k++) px(px0 - 14 + (k * 17) % 34, 57 + (k * 5) % 4, k % 2 ? "#e0a018" : "#ffe060");
    twinkle(f, 4, px0 - 1, 53);
    twinkle(f, 20, Math.round(P(-6, -5)[0]), Math.round(P(-6, -5)[1]));
    twinkle(f, 34, 17, 59);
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
return stat_quill_sand_shaker_16bit;
},
function(){
const furn_wicker_bassinet_wheels_16bit = (() => {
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

  const WICKER = ["#8a4c10", "#b46c1c", "#d89430", "#f4bc50", "#ffdc88"];
  const LACE = ["#c4bcd8", "#e4deee", "#f8f4ff", "#ffffff"];
  const WOOD = ["#4a2410", "#74401a", "#a46028", "#d08c44"];
  function weave(x, y, shade) {
    const col = Math.floor(x / 4), row = Math.floor((y + (col % 2) * 2) / 4);
    const rx = ((x % 4) + 4) % 4, ry = (((y + (col % 2) * 2) % 4) + 4) % 4;
    let k = 2 + shade;
    if (ry === 3 || rx === 3) k -= 2;
    else if (ry === 0) k += 1;
    if ((row + col) % 2) k += 0;
    return WICKER[Math.max(0, Math.min(4, k))];
  }
  function wheel(x, y, r, a) {
    part(() => ell(x, y, r, r, WOOD), "#24100a");
    ell(x, y, r - 1.8, r - 1.8, "#3a1c10");
    for (let k = 0; k < 4; k++) {
      const t = a + k * Math.PI / 2;
      seg(x, y, x + Math.cos(t) * (r - 1.6), y + Math.sin(t) * (r - 1.6), "#e4a458");
    }
    ell(x, y, 1.6, 1.6, "#ffd078"); px(x, y, "#4a2410");
  }
  function scene(f, w) {
    const dx = Math.round(Math.sin(w * 2) * 2.4), rot = Math.sin(w * 2) * 2.4 / 5.5;
    const tip = Math.round(Math.sin(w * 2 - 0.7));
    const X = x => x + dx;
    // 奥の車輪
    wheel(X(24), 55, 5, rot); wheel(X(55), 55, 5, rot);
    // 台の脚
    part(() => {
      cap(X(20), 49, X(17), 57, 2, 2, WOOD);
      cap(X(48), 49, X(51), 57, 2, 2, WOOD);
      cap(X(17), 56, X(51), 56, 1.6, 1.6, WOOD);
    }, "#24100a");
    // ほろ
    part(() => {
      area(X(4), 8, X(36), 36, (x, y) => {
        const u = (x - X(21)) / 17, v = (y - 34 - tip) / 25;
        if (u * u + v * v > 1 || v > 0) return null;
        const d = Math.sqrt(u * u + v * v);
        let shade = u + v < -0.9 ? 1 : u > 0.2 ? -1 : 0;
        if (Math.abs(d - 0.72) < 0.05) shade -= 2;
        return weave(x - dx, y - tip, shade);
      });
    }, "#4a2408");
    // ほろの開口と縁レース
    part(() => area(X(21), 10, X(36), 34, (x, y) => {
      const u = (x - X(21)) / 13, v = (y - 34 - tip) / 20;
      return u >= 0 && v <= 0 && u * u + v * v <= 1 ? (u * u + v * v > 0.55 ? "#a85c18" : "#6a340c") : null;
    }), "#4a2408");
    for (let k = 0; k <= 9; k++) {
      const t = -Math.PI / 2 + k / 9 * Math.PI / 2;
      part(() => ell(X(21) + Math.cos(t) * 14, 34 + tip + Math.sin(t) * 21.5, 1.6, 1.6, LACE), "#8a6a90");
    }
    // かごの内側
    part(() => ell(X(34), 34, 27, 8, ["#8a4c10", "#b46c1c", "#d89430"]), "#4a2408");
    part(() => ell(X(34), 34, 24, 6, LACE), "#8a6a90");
    // まくらと赤ちゃんの毛布
    part(() => ell(X(20), 31 + tip, 9, 5, LACE, -0.15), "#8a6a90");
    px(X(17), 29 + tip, "#ffffff");
    part(() => {
      ell(X(42), 33, 17, 5.5, ["#d0688c", "#f490ac", "#ffb8c8", "#ffdce4"]);
      ell(X(36), 30, 8, 4, ["#d0688c", "#f490ac", "#ffb8c8", "#ffdce4"]);
    }, "#7a2c54");
    seg(X(31), 29, X(33), 35, "#ffffff"); seg(X(32), 29, X(34), 35, "#ffffff");
    for (const [x, y] of [[40, 32], [47, 34], [53, 32]]) { px(X(x), y, "#ffffff"); px(X(x) - 1, y + 1, "#ffffff"); px(X(x) + 1, y + 1, "#ffffff"); }
    // かごの前面
    part(() => {
      area(X(6), 34, X(62), 52, (x, y) => {
        const u = (x - X(34)) / 27.3;
        const top = 34 + Math.sqrt(Math.max(0, 1 - u * u)) * 8;
        const bottom = 34 + Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3)), 0.5) * 18;
        if (Math.abs(u) > 1 || y < top || y > bottom) return null;
        const shade = u < -0.75 ? 0 : u < -0.3 ? 1 : u < 0.45 ? 0 : -1;
        if (y > bottom - 2) return WICKER[y > bottom - 1 ? 1 : 3];
        return weave(x - dx, y - Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 6), shade);
      });
    }, "#4a2408");
    // 編んだ縁と白いレース
    for (let i = 0; i <= 54; i++) {
      const u = i / 27 - 1, x = X(7 + i), y = 34 + Math.sqrt(Math.max(0, 1 - u * u)) * 8;
      px(x, y - 1, LACE[3]); px(x, y, LACE[2]); px(x, y + 1, LACE[1]);
      const s = i % 6;
      if (s > 0 && s < 5) px(x, y + 2, LACE[2]);
      if (s === 2 || s === 3) px(x, y + 3, LACE[1]);
      if (s === 2) px(x, y + 1, "#9c8cb8");
      px(x, y - 2, i % 3 ? "#ffdc88" : "#b46c1c");
    }
    // 手前の車輪
    wheel(X(16), 58, 6.4, rot + 0.4); wheel(X(50), 58, 6.4, rot + 0.4);
    // 眠りの飾り
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      if (p > 0.8) continue;
      const x = 49 + p * 9 + k * 2, y = 21 - p * 14;
      const s = p < 0.3 ? 3 : 4;
      for (let i = 0; i < s; i++) {
        glint(x + i, y, "#5a6ac0"); glint(x + i, y + s - 1, "#5a6ac0"); glint(x + s - 1 - i, y + i, "#5a6ac0");
      }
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
return furn_wicker_bassinet_wheels_16bit;
},
function(){
const dev_radio_direction_finder_16bit = (() => {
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

  const CASE = ["#20242e", "#343a48", "#4c5466", "#6a7488", "#98a4b8"];
  const SILVER = ["#585e80", "#8a92b4", "#bcc4dc", "#e8eefc", "#ffffff"];
  function scene(f, w) {
    const yaw = Math.sin(w) * 1.25;
    const rx = Math.max(3, 17 * Math.cos(yaw));
    const side = Math.sin(yaw);
    // 支柱
    part(() => { cap(34, 35, 34, 41, 2.6, 2.6, SILVER); rect(30, 39, 9, 3, "#8a92b4"); });
    // ループアンテナ
    const loop = (cx, c0, c1, c2) => {
      for (let i = 0; i < 110; i++) {
        const a = i / 110 * Math.PI * 2;
        const x = cx + Math.cos(a) * rx, y = 20 + Math.sin(a) * 15;
        const lit = Math.cos(a) + Math.sin(a) < -0.5;
        rect(Math.round(x - 1), Math.round(y - 1), 3, 3, lit ? c2 : Math.sin(a) + Math.cos(a) > 0.6 ? c0 : c1);
      }
    };
    const depth = side * 3;
    part(() => loop(34 - depth, "#585e80", "#585e80", "#8a92b4"));
    part(() => loop(34, "#8a92b4", "#bcc4dc", "#ffffff"));
    part(() => cap(34 - rx + 1, 20, 34 + rx - 1, 20, 0.8, 0.8, SILVER), "#2a2c4c");
    part(() => ell(34, 20, 2.4, 2.4, SILVER), "#2a2c4c");
    part(() => ell(34, 4, 2, 2, ["#a01420", "#ff4838", "#ffb0a0"]));
    // 箱(上面・側面・前面)
    part(() => poly([[9, 45], [15, 39], [61, 39], [55, 45]], ["#6a7488", "#98a4b8"]));
    part(() => poly([[55, 45], [61, 39], [61, 58], [55, 64]], ["#20242e", "#343a48"]));
    part(() => poly([[9, 45], [55, 45], [55, 64], [9, 64]], CASE));
    seg(9, 45, 55, 45, "#c4d0e4");
    for (const [x, y] of [[11, 47], [53, 47], [11, 62], [53, 62]]) { px(x, y, "#e8eefc"); px(x + 1, y + 1, "#20242e"); }
    for (let k = 0; k < 4; k++) seg(57, 48 + k * 3, 59, 46 + k * 3, "#0c0e14");
    // 方位の目盛り盤
    part(() => ell(25, 54.5, 9, 9, SILVER), "#10121a");
    ell(25, 54.5, 7, 7, ["#d8c89c", "#f0e4bc", "#fff8dc"]);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      seg(25 + Math.cos(a) * 5, 54.5 + Math.sin(a) * 5, 25 + Math.cos(a) * 6.4, 54.5 + Math.sin(a) * 6.4, k === 6 ? "#e02828" : "#4a3c30");
    }
    const point = Math.max(-1, Math.min(1, Math.sin(w) * 1.7)) * 1.05;
    const na = -Math.PI / 2 + point;
    seg(25, 54, 25 + Math.cos(na) * 5.4, 54 + Math.sin(na) * 5.4, "#e02828");
    seg(26, 54, 26 + Math.cos(na) * 4, 54 + Math.sin(na) * 4, "#8c1018");
    seg(25, 55, 25 - Math.cos(na) * 3, 55 - Math.sin(na) * 3, "#343a48");
    ell(25, 54.5, 1.2, 1.2, "#343a48"); px(25, 54, "#ffffff");
    arc(25, 54.5, 6, 6, 3.5, 4.2, "#ffffff");
    // 受信計とつまみ
    part(() => rect(38, 48, 14, 6, "#0c2418"), "#10121a");
    const level = 1 + Math.round(Math.abs(Math.cos(yaw)) * 4 - 0.6);
    for (let k = 0; k < 5; k++) {
      rect(39 + k * 3 - (k > 3 ? 1 : 0), 52 - k, 2, k + 2 > 5 ? 5 : k + 2, k < level ? (k > 2 ? "#ffd838" : "#40f070") : "#1c4830");
    }
    for (const [x, a] of [[40, yaw * 2], [49, -0.6]]) {
      part(() => ell(x, 59, 3, 3, CASE), "#0c0e14");
      seg(x, 59, x + Math.sin(a) * 2.4, 59 - Math.cos(a) * 2.4, "#ffffff");
    }
    // 電波
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      const r = 19 + p * 9;
      const c = p < 0.4 ? "#38c8ff" : p < 0.7 ? "#3894e0" : "#5c74c0";
      for (let a = -0.45; a <= 0.45; a += 0.06) {
        glint(34 + Math.cos(a) * r, 20 + Math.sin(a) * r * 0.85, c);
        glint(34 - Math.cos(a) * r, 20 + Math.sin(a) * r * 0.85, c);
      }
    }
    if (Math.abs(Math.sin(w) * 1.7) >= 1 && f % 4 < 2) {
      for (const [dx, dy] of [[0, -11], [-1, -12], [1, -12]]) glint(25 + Math.sign(Math.sin(w)) * 8 + dx, 54 + dy, "#ffe040");
    }
    twinkle(f, 10, 14, 48, "#cfe4ff");
    twinkle(f, 32, 46, 41, "#cfe4ff");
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
return dev_radio_direction_finder_16bit;
}
]);
