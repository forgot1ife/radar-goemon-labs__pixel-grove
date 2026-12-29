window.pixelBatch("7971-16bit",[
function(){
const animal_orchid_bee_emerald_16bit = (() => {
  // エメラルドのシタバチ　12fps・24コマ
  const N = 24;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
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
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function spark(x, y, r, c = "#ffd94a", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) === r ? c : W;
        px(x + k, y, col); px(x, y + k, col);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }

  const EM = ["#05342c", "#0a604a", "#109458", "#24c868", "#70f088", "#d4ffd0"];
  function art(t, a) {
    const bob = Math.round(Math.sin(a) * 2);
    const Q = (x, y) => [x, y + bob];
    const flap = [0, 1, 2, 1][t % 4];
    const wing = (bx, by, ang, len, wid) => {
      const R = (u, v) => rot(bx + u, by + v + bob, bx, by + bob, ang);
      const p = [R(0, 0), R(len * 0.3, -wid * 0.8), R(len * 0.75, -wid), R(len, -wid * 0.3), R(len * 0.85, wid * 0.5), R(len * 0.4, wid * 0.55)];
      part(() => poly(p, (x, y) => ((x + y) & 1) ? "#c4ecff" : "#ecfbff"), "#3c5c8c");
      path([R(0, 0), R(len * 0.5, -wid * 0.45), R(len * 0.9, -wid * 0.5)], "#6c94c4");
      path([R(len * 0.3, -wid * 0.2), R(len * 0.8, wid * 0.2)], "#6c94c4");
      line(...R(len * 0.4, -wid * 0.65), ...R(len * 0.7, -wid * 0.8), "#ffffff");
    };
    // 奥の羽
    wing(37, 30, [-2.0, -2.35, -2.75][flap], 22, 8);
    // 脚
    const leg = p => part(() => path(p.map(q => Q(q[0], q[1])), "#14584c", 2), "#06201c");
    leg([[36, 42], [31, 50], [33, 56]]);
    leg([[45, 41], [48, 49], [53, 52]]);
    // 腹部
    part(() => {
      const c = ball(21, 40 + bob, 16, 15, EM);
      ell(22, 42 + bob, 14, 12, c);
      poly([Q(12, 45), Q(6, 55), Q(21, 53)], c);
    });
    for (const x of [16, 23, 29]) {
      arc(x + 10, 42 + bob, 13, 12, 2.25, 3.85, EM[0]);
      arc(x + 11, 42 + bob, 13, 12, 2.35, 3.5, EM[3]);
    }
    arc(22, 42 + bob, 11, 9, 0.6, 1.8, "#1cb4c8", 2);
    const g = (t % 24);
    rect(17 + Math.floor(g / 6), 34 + bob, 4, 2, "#e8fff0"); px(15 + Math.floor(g / 6), 37 + bob, "#e8fff0");
    // 胸部
    part(() => ell(39, 35 + bob, 10, 10, ball(39, 35 + bob, 11, 11, EM)));
    for (const [x, y] of [[36, 26], [40, 25], [44, 27], [33, 29], [32, 42], [37, 45], [42, 44]]) px(x, y + bob, "#d4ffd0");
    rect(35, 30 + bob, 3, 2, "#ffffff");
    // 後ろ脚（太い）
    leg([[34, 43], [25, 52], [27, 58]]);
    part(() => ell(27, 52 + bob, 4, 3, ball(27, 52 + bob, 5, 4, EM)));
    // 頭
    part(() => ell(52, 36 + bob, 8, 9, ball(52, 36 + bob, 9, 10, EM)));
    part(() => ell(55, 34 + bob, 4, 6, ball(55, 34 + bob, 5, 7, ["#140c20", "#2c2048", "#4c3c74", "#9484c4"])));
    rect(53, 31 + bob, 2, 2, "#ffffff"); px(56, 37 + bob, "#c4b4f4");
    // 触角と長い舌
    const w = Math.round(Math.sin(a * 2));
    part(() => path([Q(51, 28), Q(53, 19 + w), Q(61, 14 + w)], "#2c2048"), "#140c20");
    part(() => path([Q(48, 28), Q(47, 18 - w), Q(53, 11 - w)], "#2c2048"), "#140c20");
    part(() => path([Q(56, 43), Q(59, 49), Q(56, 56), Q(46, 59)], "#e48c34", 2), "#5c2c08");
    // 手前の羽
    wing(36, 30, [-1.75, -2.4, -3.1][flap], 24, 9);
    spark(9, 30, t < 8 ? [1, 2, 3, 3, 2, 2, 1, 1][t] : 0, "#70f088");
    spark(59, 57, t >= 12 && t < 20 ? [1, 2, 3, 3, 2, 2, 1, 1][t - 12] : 0, "#70f088");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_orchid_bee_emerald_16bit;
},
function(){
const food_florentine_almond_16bit = (() => {
  // フロランタン　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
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
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function spark(x, y, r, c = "#ffd94a", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) === r ? c : W;
        px(x + k, y, col); px(x, y + k, col);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }

  function art(t, a) {
    // 敷き紙
    part(() => poly([[9, 42], [58, 42], [62, 56], [55, 60], [46, 58], [34, 62], [22, 58], [13, 60], [6, 55]], (x, y) => y > 56 ? "#c4bcdc" : "#f0ecfc"), "#5c4c7c");
    // クッキー土台
    part(() => poly([[6, 39], [62, 39], [60, 53], [8, 53]], (x, y) => y < 45 ? "#e8a840" : y < 50 ? "#f4c460" : "#c8842c"), "#5c2c0c");
    for (let i = 0; i < 46; i++) {
      const x = 9 + (i * 19) % 50, y = 43 + (i * 7) % 9;
      px(x, y, i % 3 ? "#a86418" : "#ffe4a0"); if (i % 4 === 0) px(x + 1, y, "#a86418");
    }
    // 飴色の表面
    part(() => poly([[13, 12], [55, 12], [63, 40], [5, 40]], (x, y) => y < 18 ? "#e89420" : y < 32 ? "#cc7410" : "#b4600c"), "#5c2c0c");
    line(6, 40, 62, 40, "#7c3808", 1); line(7, 41, 61, 41, "#ffb434");
    for (const [x, len] of [[14, 3], [27, 2], [45, 4], [56, 2]]) { rect(x, 42, 3, len, "#d07c14"); px(x, 42, "#ffd064"); px(x + 1, 42 + len, "#a85408"); }
    // スライスアーモンド
    const nuts = [[20, 17, 0.3], [32, 16, -0.5], [45, 17, 0.6], [53, 22, -0.8], [15, 24, -0.6], [27, 23, 0.9], [39, 22, 0.1], [21, 30, -0.2], [34, 29, -0.9], [47, 28, 0.4], [13, 35, 0.5], [27, 36, -0.4], [41, 36, 0.8], [55, 34, -0.3]];
    nuts.forEach(([x, y, q]) => {
      const shape = (rx, ry, dy) => {
        const p = [];
        for (let i = 0; i < 16; i++) {
          const u = i / 16 * Math.PI * 2;
          const taper = 1 - 0.3 * Math.max(0, Math.cos(u));
          p.push(rot(x + Math.cos(u) * rx, y + dy + Math.sin(u) * ry * taper, x, y + dy, q));
        }
        return p;
      };
      poly(shape(7, 4, 2), "#8c440c");
      part(() => poly(shape(6, 3.4, 0), "#a85820"), "#7c3808");
      poly(shape(4.6, 2.2, 0), "#ffe8b0");
      line(...rot(x - 3, y - 1, x, y, q), ...rot(x + 2, y - 1, x, y, q), "#fffae4");
      line(...rot(x - 2, y + 1, x, y, q), ...rot(x + 3, y + 1, x, y, q), "#f0c474");
    });
    for (const [x, y] of [[26, 14], [40, 14], [10, 29], [45, 22], [49, 37], [20, 37], [34, 36]]) { rect(x, y, 2, 1, "#ffc448"); px(x, y - 1, "#fff0b0"); }
    // 斜めに走る光沢
    const s = t * 2.2 - 10;
    for (let y = 12; y <= 39; y++) {
      const half = 21 + (y - 12) * 0.28;
      const x = Math.round(s + 30 - y * 0.8);
      for (const [dx, c] of [[0, "#fff4c0"], [1, "#ffffff"], [2, "#fff4c0"], [6, "#ffe088"]]) {
        if (x + dx > 35 - half && x + dx < 33 + half) px(x + dx, y, c);
      }
    }
    // こぼれた欠片
    part(() => poly([[53, 59], [57, 57], [60, 60], [56, 62]], "#f4c460"), "#5c2c0c");
    part(() => ell(11, 60, 3, 2, "#ffe8b0"), "#7c3808");
    [[10, 12, 0], [59, 11, 16], [59, 33, 32]].forEach(([x, y, o]) => {
      const p = (t + o) % 48;
      spark(x, y, p < 10 ? [1, 2, 2, 3, 3, 3, 2, 2, 1, 1][p] : 0);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_florentine_almond_16bit;
},
function(){
const person_clock_chime_tuner_16bit = (() => {
  // オルゴール調律の職人　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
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
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function vcyl(y0, y1, ramp) {
    return (x, y) => tone(ramp, Math.cos(((y - y0) / (y1 - y0) - 0.3) * 2.4));
  }
  function spark(x, y, r, c = "#ffd94a", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) === r ? c : W;
        px(x + k, y, col); px(x, y + k, col);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }

  const SKIN = ["#b86848", "#e49870", "#f8bc94", "#ffdcbc"];
  const BRASS = ["#7c480c", "#b47818", "#e4ac2c", "#ffd85c", "#fff4b4"];
  function note(x, y, two) {
    part(() => {
      ell(x, y, 2, 1, BRASS[3]); line(x + 2, y - 7, x + 2, y, BRASS[3]);
      if (two) { ell(x + 7, y - 1, 2, 1, BRASS[3]); line(x + 9, y - 8, x + 9, y - 1, BRASS[3]); line(x + 2, y - 7, x + 9, y - 8, BRASS[2], 2); }
      else line(x + 3, y - 6, x + 5, y - 4, BRASS[2], 2);
    }, "#5c3004");
  }
  function art(t, a) {
    const breathe = t % 24 < 12 ? 0 : 1;
    const vib = t % 2 ? 1 : -1;
    const ringing = t < 32;
    // 胴（シャツとベスト）
    part(() => poly([[5, 56], [7, 39], [13, 33], [28, 33], [35, 39], [37, 56]], (x, y) => x < 12 ? "#f4f0fc" : "#d4cce4"));
    part(() => poly([[10, 35], [16, 34], [21, 43], [26, 34], [32, 36], [33, 56], [9, 56]], (x, y) => x < 14 ? "#4c8c70" : x < 27 ? "#2c6c58" : "#1c4c44"));
    path([[16, 34], [21, 43], [26, 34]], "#8cc4a0");
    for (const y of [46, 50, 54]) { rect(21, y, 2, 2, BRASS[3]); px(22, y + 1, BRASS[1]); }
    part(() => poly([[18, 34], [21, 37], [24, 34], [24, 38], [21, 37], [18, 38]], "#c43c48"));
    // 頭
    const h = breathe;
    part(() => { ell(9, 22 + h, 3, 4, SKIN[1]); });
    part(() => ell(21, 21 + h, 12, 12, ball(21, 21 + h, 14, 14, SKIN)));
    part(() => {
      const c = ball(18, 15 + h, 16, 14, ["#8c88a4", "#b8b4cc", "#dcd8ec", "#fbf9ff"]);
      ell(21, 11 + h, 12, 4, c); ell(10, 17 + h, 4, 6, c); ell(14, 11 + h, 6, 4, c);
    }, "#4c4468");
    line(15, 10 + h, 26, 9 + h, "#ffffff");
    // 丸眼鏡
    for (const x of [21, 30]) {
      ell(x, 21 + h, 3, 3, "#d8f4ff");
      arc(x, 21 + h, 4, 4, 0, Math.PI * 2, "#5c3818");
      rect(x, 21 + h, 2, 2, K); px(x - 2, 19 + h, "#ffffff");
      line(x - 2, 15 + h, x + 2, 15 + h, "#a8a4bc");
    }
    line(25, 21 + h, 26, 21 + h, "#5c3818"); line(12, 20 + h, 16, 20 + h, "#5c3818");
    ell(31, 26 + h, 2, 2, SKIN[1]); px(30, 25 + h, SKIN[3]);
    part(() => { ell(23, 29 + h, 4, 2, "#f4f0fc"); ell(31, 29 + h, 3, 2, "#dcd8ec"); }, "#6c6488");
    px(17, 26 + h, "#f07c70"); px(18, 26 + h, "#f07c70");
    // 作業台
    part(() => rect(5, 56, 58, 4, (x, y) => y < 58 ? "#c88c4c" : "#8c5428"), "#3c200c");
    for (const x of [7, 57]) part(() => rect(x, 60, 4, 3, "#6c3c18"), "#3c200c");
    // オルゴール
    part(() => rect(33, 44, 29, 12, (x, y) => y < 46 ? "#c46434" : x > 57 ? "#6c2c18" : "#9c4420"), "#3c140c");
    for (const x of [35, 58]) rect(x, 52, 2, 3, BRASS[3]);
    line(37, 50, 55, 50, "#c46434");
    part(() => rect(36, 37, 23, 6, vcyl(37, 43, BRASS)), "#5c3004");
    for (let i = 0; i < 18; i++) {
      const x = 37 + ((i * 5 + Math.floor(t / 2)) % 21);
      px(x, 38 + (i * 3) % 5, "#fff4b4"); px(x, 39 + (i * 3) % 5, "#7c480c");
    }
    for (let x = 36; x < 59; x += 2) {
      const up = ringing && Math.floor((x - 36) / 2) === Math.floor(t / 3) % 11 ? vib : 0;
      line(x, 41 + up, x, 45, "#e8ecfc");
    }
    rect(36, 45, 23, 2, BRASS[2]);
    // 腕と音叉
    part(() => path([[29, 39], [37, 40], [43, 33]], "#d4cce4", 7));
    line(29, 37, 36, 37, "#fbf9ff");
    part(() => ell(44, 32, 3, 3, ball(44, 32, 4, 4, SKIN)));
    const sh = ringing ? vib * 0.5 + 0.5 : 0;
    part(() => {
      line(45, 33, 48, 37, "#c4cce4", 2);
      line(44, 30, 44, 17, "#e8f0ff", 2); line(50 + sh, 30, 50 + sh, 17, "#98a4c8", 2);
      line(44, 30, 47, 32, "#c4cce4", 2); line(47, 32, 50, 30, "#c4cce4", 2);
      line(47, 32, 45, 35, "#c4cce4", 2);
    }, "#343c64");
    line(44, 18, 44, 27, "#ffffff");
    if (ringing && t % 4 < 2) { line(40, 18, 40, 24, "#ffd85c"); line(55, 18, 55, 24, "#ffd85c"); px(39, 21, "#ffd85c"); px(56, 21, "#ffd85c"); }
    spark(48, 37, t % 16 < 8 ? [1, 2, 3, 3, 2, 2, 1, 1][t % 16 % 8] : 0);
    // 浮かぶ音符
    [[52, 0, true], [37, 16, false], [55, 32, false]].forEach(([x, o, two]) => {
      const p = ((t + o) % 48) / 48;
      const y = 34 - p * 20;
      note(Math.round(x - (two ? 3 : 0) + Math.sin(p * 8) * 2), Math.round(y), two);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_clock_chime_tuner_16bit;
},
function(){
const ui_game_replay_rewind_icon_16bit = (() => {
  // リプレイ再生ボタン　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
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
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, r, c = "#ffd94a", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) === r ? c : W;
        px(x + k, y, col); px(x, y + k, col);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }

  const GOLD = ["#8c4c04", "#d48c0c", "#ffc41c", "#ffe458", "#fffac0"];
  function art(t, a) {
    // 台座
    part(() => ell(34, 35, 28, 27, "#0c1030"));
    part(() => ell(34, 33, 28, 28, ball(34, 33, 33, 33, ["#1c2454", "#34447c", "#5468ac", "#8ca4e0", "#c4d8ff"])));
    part(() => ell(34, 33, 25, 25, ball(30, 28, 36, 36, ["#0c1238", "#141c50", "#1c2a6c", "#2c3c88"])), "#0c1030");
    arc(34, 33, 27, 27, 3.4, 4.6, "#ffffff");
    arc(34, 33, 23, 23, 0.4, 1.8, "#3c50a4");
    // 逆回転する円弧矢印
    const u = t < 36 ? t / 36 : 1;
    const spin = -(u * u * (3 - 2 * u)) * Math.PI * 2;
    const head = spin - 1.9;
    const tail = head + Math.PI * 1.65;
    part(() => {
      for (let q = head; q <= tail; q += 0.04) {
        const x = 34 + Math.cos(q) * 19, y = 33 + Math.sin(q) * 19;
        line(x, y, x, y, q < head + 2 ? GOLD[2] : GOLD[1], 5);
      }
      const P = (r, q) => [34 + Math.cos(q) * r, 33 + Math.sin(q) * r];
      poly([P(12, head), P(26.5, head), P(19, head - 0.55)], GOLD[2]);
    }, "#4c2400");
    for (let q = head; q <= tail - 0.3; q += 0.04) {
      px(34 + Math.cos(q) * 20, 33 + Math.sin(q) * 20, q < head + 1.6 ? GOLD[4] : GOLD[3]);
    }
    if (t > 4 && t < 32) {
      for (let k = 1; k <= 8; k++) {
        const q = tail + k * 0.09;
        if (k % 2) rect(34 + Math.cos(q) * 19, 33 + Math.sin(q) * 19, 2, 2, "#ffc41c");
      }
    }
    // 二重三角
    const push = t >= 36 && t < 40 ? 1 : 0;
    for (const x of [22, 34]) {
      const l = x - push;
      part(() => poly([[l, 33], [l + 11, 24], [l + 11, 42]], (i, j) => j < 30 ? "#ffffff" : j < 36 ? "#dce8ff" : "#a4bcf0"), "#080c28");
      line(l + 3, 32, l + 9, 27, "#ffffff");
    }
    const g = t - 34;
    spark(37, 27, g >= 0 && g < 12 ? [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 1][g] : 0, "#ffe458", "#4c2400");
    spark(27, 30, g >= 6 && g < 14 ? [1, 2, 3, 3, 2, 2, 1, 1][g - 6] : 0, "#8cc8ff", "#080c28");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_replay_rewind_icon_16bit;
},
function(){
const mountain_cog_railway_16bit = (() => {
  // 歯車式の登山鉄道　12fps・24コマ
  const N = 24;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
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
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }

  const RD = ["#7c0c18", "#b41c24", "#e43430", "#ff6c54", "#ffb4a0"];
  const CR = ["#c4a47c", "#ecd4a4", "#fff0cc", "#fffbee"];
  function art(t, a) {
    const bob = (t % 6) < 3 ? 0 : -1;
    const R = (x, y) => rot(34 + (x - 34) * 0.93, 39 + (y - 40) * 0.93, 33, 39, -0.2);
    const B = (x, y) => R(x, y + bob);
    const quad = (x, y, w, h, c, edge, f = B) => part(() => poly([f(x, y), f(x + w, y), f(x + w, y + h), f(x, y + h)], c), edge);
    // 枕木とラック
    for (let k = 0; k < 8; k++) {
      const x = 8 + k * 8 - (t % 8);
      if (x < 6 || x > 58) continue;
      quad(x, 57, 4, 5, "#8c5c30", "#3c200c", R);
    }
    quad(6, 54, 56, 3, "#8890a8", "#2c3048", R);
    for (let k = 0; k < 15; k++) {
      const x = 7 + k * 4 - (t % 4);
      if (x < 6 || x > 60) continue;
      const p = R(x, 53);
      rect(p[0], p[1], 2, 2, "#d4dcf0");
    }
    // 車輪と歯車
    const wheel = (x, y, r, teeth) => {
      const c = R(x, y);
      const spin = t / 24 * Math.PI * 2 * (teeth ? 3 / teeth * 2 : 1);
      part(() => {
        if (teeth) for (let k = 0; k < teeth; k++) {
          const q = spin + k / teeth * Math.PI * 2;
          line(c[0], c[1], c[0] + Math.cos(q) * (r + 2), c[1] + Math.sin(q) * (r + 2), "#e4ac2c", 2);
        }
        ell(c[0], c[1], r, r, teeth ? ball(c[0], c[1], r + 1, r + 1, ["#7c480c", "#b47818", "#e4ac2c", "#ffd85c"]) : ball(c[0], c[1], r + 1, r + 1, ["#242838", "#444c68", "#6c7494", "#b4bcd8"]));
      });
      if (!teeth) { line(c[0], c[1], c[0] + Math.cos(spin * 6) * 3, c[1] + Math.sin(spin * 6) * 3, "#e8ecfc"); }
      rect(c[0] - 1, c[1] - 1, 2, 2, "#fff4b4");
    };
    // 台車
    quad(9, 43, 50, 6, "#343850", K);
    wheel(15, 49, 4, 0);
    wheel(53, 49, 4, 0);
    wheel(34, 48, 5, 10);
    // 車体
    part(() => poly([B(8, 22), B(13, 16), B(55, 16), B(61, 24), B(61, 44), B(8, 44)], RD[2]));
    poly([B(9, 22), B(13, 17), B(55, 17), B(60, 24), B(60, 33), B(9, 33)], CR[2]);
    path([B(10, 33), B(60, 33)], "#e4ac2c", 2);
    poly([B(9, 40), B(60, 40), B(60, 43), B(9, 43)], RD[1]);
    path([B(10, 36), B(59, 36)], RD[3]);
    // 屋根
    part(() => poly([B(9, 19), B(14, 12), B(54, 12), B(60, 20), B(55, 17), B(13, 17)], RD[1]));
    path([B(15, 13), B(53, 13)], RD[3]);
    quad(24, 9, 18, 3, CR[1], K);
    // 展望窓
    for (let i = 0; i < 4; i++) {
      const x = 12 + i * 11;
      quad(x, 20, 9, 11, "#4c9cd8", "#5c2c1c");
      poly([B(x, 20), B(x + 9, 20), B(x + 9, 23), B(x, 25)], "#a4e0fc");
      path([B(x + 1, 29), B(x + 6, 22)], "#e4f8ff");
    }
    // 乗客と運転士
    for (const [x, c] of [[17, "#5c3420"], [38, "#e4a43c"], [50, "#343c64"]]) {
      const p = B(x, 27);
      ell(p[0], p[1], 2, 2, "#ffcca0"); rect(p[0] - 2, p[1] - 3, 5, 2, c); px(p[0] + 1, p[1], K);
      rect(p[0] - 2, p[1] + 3, 5, 2, "#2c6c58");
    }
    // 前照灯と飾り
    const l = B(59, 38);
    part(() => ell(l[0], l[1], 2, 2, "#fff07c"), "#7c480c");
    px(l[0] - 1, l[1] - 1, "#ffffff");
    const e = B(31, 39);
    ell(e[0], e[1], 3, 2, "#e4ac2c"); px(e[0], e[1], "#fff4b4");
    quad(5, 41, 4, 4, "#444c68", K);
    // 蒸気と小石
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const c = R(8 - p * 1, 50 - p * 16);
      part(() => ell(c[0] + 1, c[1], 1 + p * 2, 1 + p * 2, "#f0f4ff"), "#8890b4");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mountain_cog_railway_16bit;
},
function(){
const arctic_aurora_glass_igloo_16bit = (() => {
  // ガラス穹窿の天井が星空を映す極夜の観測宿　12fps・48コマ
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

  const CX = 34, CY = 45, RX = 25, RY = 31;
  function hexEdge(u, v) {
    const s = 8.4, h = s * 0.866;
    let a = 99, b = 99;
    for (let r = Math.floor(v / h) - 1; r <= Math.floor(v / h) + 2; r++) {
      const shift = (r & 1) * s / 2, q = Math.round((u - shift) / s);
      for (let k = q - 1; k <= q + 1; k++) {
        const d = Math.hypot(u - k * s - shift, v - r * h);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
    }
    return b - a < 0.95;
  }
  function dome(f, t) {
    const night = ["#101a44", "#162657", "#1d3a68", "#25506e"];
    for (let y = CY - RY; y <= CY; y++) {
      const v = (y - CY) / RY, half = RX * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(CX - half); x <= CX + half; x++) {
        const nx = (x - CX) / RX;
        let c = tone(night, (y - (CY - RY)) / 7);
        const warm = Math.hypot((x - CX) / 1.35, y - CY + 1);
        if (warm < 17) c = warm < 6 ? "#ffe9a0" : warm < 10 ? "#f7b450" : warm < 13 ? "#c86e48" : "#6e4a62";
        // オーロラの反射
        const band = y - 24 - 5 * Math.sin(nx * 4 + t) - 2 * Math.sin(nx * 9 - t * 2);
        if (band > -5 && band < 4) c = band < -3 ? "#2c7a78" : band < -1 ? "#54d89a" : band < 1 ? "#a8f8b8" : "#3aa888";
        const band2 = y - 15 - 3 * Math.sin(nx * 5 - t + 2);
        if (band2 > -2 && band2 < 1) c = band2 < -0.5 ? "#8a7ad8" : "#4a62a8";
        const u = Math.asin(Math.max(-1, Math.min(1, (x - CX) / (half + 0.5)))) * RX * 0.8;
        if (hexEdge(u, y)) c = warm < 9 ? "#fff6cc" : nx < -0.3 ? "#d8f4ff" : nx < 0.4 ? "#94c4e0" : "#5c86b0";
        px(x, y, c);
      }
    }
  }
  function art(f, t) {
    // 雪原の台
    part(() => ell(34, 56, 29, 7, ["#8d9cc8", "#b4c6e6", "#dfebfa", "#ffffff"]), "#3a4470");
    part(() => {
      for (let x = 9; x <= 59; x++) {
        const v = (x - 34) / 25.5, d = Math.round(5 * Math.sqrt(Math.max(0, 1 - v * v)));
        const shade = v < -0.55 ? 3 : v < 0.15 ? 4 : v < 0.6 ? 2 : 1;
        for (let y = 45; y <= 50 + d; y++) px(x, y, (x + 1) % 7 === 0 ? WOOD[shade - 1] : tone(WOOD, shade - (y > 48 + d ? 2 : 0)));
      }
    });
    part(() => dome(f, t));
    arc(34, 45, 22, 28, 3.4, 4.1, W);
    arc(34, 45, 22, 28, 4.25, 4.38, W);
    // 雪の縁取り
    part(() => {
      for (let x = 9; x <= 59; x += 2) {
        const v = (x - 34) / 26;
        ell(x, 45 + 3.4 * Math.sqrt(Math.max(0, 1 - v * v)), 2, x % 6 === 1 ? 2.3 : 1.5, SNOW);
      }
    }, "#46508a");
    // 扉
    part(() => { ell(34, 47, 5, 5, WOOD); rect(29, 47, 11, 9, (x) => (x < 32 ? WOOD[3] : x < 37 ? WOOD[2] : WOOD[1])); });
    rect(31, 47, 7, 9, "#f7b450"); ell(34, 47, 3, 3, "#f7b450");
    rect(32, 46, 5, 3, "#ffe9a0"); rect(34, 45, 1, 11, WOOD[1]); rect(31, 51, 7, 1, WOOD[1]);
    px(36, 53, "#fff29a");
    part(() => ell(34, 40.5, 6, 2, SNOW), "#46508a");
    part(() => { ell(12, 56, 5, 3, SNOW); ell(17, 58, 4, 2, SNOW); ell(55, 57, 5, 3, SNOW); }, "#46508a");
    // てっぺんの風向き飾り
    part(() => { rect(33, 10, 3, 4, GOLD[2]); ell(34, 9, 2, 2, GOLD); });
    twinkle(f, 0, 22, 27, "#c8e8ff", null);
    twinkle(f, 16, 46, 22, "#c8e8ff", null);
    twinkle(f, 32, 31, 19, "#c8e8ff", null);
    twinkle(f, 8, 9, 14, "#8ae8c8");
    twinkle(f, 28, 58, 20, "#8ae8c8");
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
return arctic_aurora_glass_igloo_16bit;
},
function(){
const alchemist_bellows_pistol_16bit = (() => {
  // 真鍮のふいごと小瓶を備えた蒸気錬金噴霧銃　12fps・48コマ
  const N = 76;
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

  // size 76
  function art(f, t) {
    const k = f % 24;
    const squeeze = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 6, 7, 7, 7, 6, 5, 4, 3, 2, 1, 0][k];
    const kick = k >= 12 && k <= 15 ? -1 : 0;
    off(kick, 0, () => {
      // 木の握り
      part(() => {
        poly([[20, 39], [33, 39], [29, 49], [26, 60], [21, 63], [12, 60], [14, 53], [18, 46]], WOOD);
        path([[22, 45], [18, 56]], WOOD[1]); path([[26, 44], [22, 58]], WOOD[1]); path([[23, 45], [20, 54]], WOOD[3]);
      });
      part(() => { poly([[11, 59], [22, 62], [21, 65], [10, 62]], GOLD); });
      part(() => { ell(22, 50, 2, 2, GOLD); ell(19, 56, 1, 1, GOLD); });
      // 引き金と用心鉄
      part(() => arc(33, 43, 7, 7, 0.1, 2.7, GOLD[2], 2));
      part(() => path([[33, 40], [33, 44], [31, 47]], STEEL[2], 2));
      // ふいご
      const x0 = 5 + squeeze, x1 = 19;
      part(() => {
        const n = 4;
        for (let i = 0; i < n; i++) {
          const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, m = (a + b) / 2;
          poly([[a, 28], [m, 23], [b, 28], [b, 39], [m, 44], [a, 39]], ["#3c1420", "#6a2630", "#9a3c38"]);
          line(a, 29, m, 24, "#d86a50"); line(a, 29, a, 38, "#c05446"); line(b - 0.5, 29, b - 0.5, 38, "#4a1824");
        }
      });
      part(() => { rect(x0 - 2, 26, 3, 16, (x, y) => (y < 30 ? GOLD[4] : y < 36 ? GOLD[2] : GOLD[1])); });
      part(() => ell(x0 - 3, 33, 1, 3, WOOD));
      // 真鍮の銃身
      part(() => {
        rect(19, 27, 14, 14, (x, y) => tone(GOLD, [3, 4, 4, 3, 3, 2, 2, 2, 2, 1, 1, 1, 0, 0][y - 27]));
        rect(33, 29, 16, 10, (x, y) => tone(GOLD, [3, 4, 4, 3, 2, 2, 2, 1, 1, 0][y - 29]));
      });
      part(() => {
        rect(23, 26, 3, 16, (x, y) => tone(GOLD, y < 31 ? 3 : y < 37 ? 1 : 0));
        rect(40, 28, 3, 12, (x, y) => tone(GOLD, y < 32 ? 3 : y < 36 ? 1 : 0));
      });
      for (const [x, y] of [[20, 30], [20, 37], [30, 37], [46, 36]]) px(x, y, "#fff8c8");
      rect(28, 31, 8, 4, "#7a3d12"); rect(29, 32, 6, 2, "#4a2418");
      // ラッパ型の銃口
      part(() => poly([[48, 29], [54, 25], [54, 43], [48, 39]], GOLD));
      part(() => ell(54, 34, 2, 8, ["#b06a18", "#dc9c24", "#fff29a"]));
      ell(54, 34, 1, 5, "#3a1c10");
      // 薬液の小瓶
      part(() => { rect(31, 23, 8, 4, GOLD[2]); rect(31, 23, 8, 1, GOLD[4]); });
      part(() => {
        ell(35, 17, 7, 6, ["#4a7890", "#86bcc8", "#c4ecec", "#eaffff"]);
        const level = 16 + Math.round(squeeze / 3);
        for (let y = level; y <= 22; y++) for (let x = 28; x <= 42; x++) {
          if (Math.hypot((x - 35) / 6.2, (y - 17) / 5.4) <= 1) px(x, y, y === level ? "#d8ff9a" : x < 32 ? "#74e25a" : x < 39 ? "#3cc04a" : "#1f8040");
        }
        const b = f % 12;
        px(34, 21 - Math.floor(b / 3), "#eaffc8"); px(38, 20 - Math.floor(((b + 6) % 12) / 3), "#c4f48a");
      });
      part(() => { rect(32, 7, 6, 4, WOOD[3]); rect(32, 7, 6, 1, WOOD[4]); rect(36, 8, 2, 3, WOOD[2]); });
      part(() => rect(31, 10, 8, 2, GOLD[3]));
      rect(31, 14, 2, 4, W); px(33, 13, W);
    });
    // 緑の霧泡
    for (let i = 0; i < 7; i++) {
      const age = (f - 12 - i * 1.4 + 48) % 24;
      if (age > 11) continue;
      const x = 56 + Math.min(7, age * 0.9) - (i % 3), y = 34 + Math.sin(i * 2.4) * (2 + age * 1.3) - age * 0.35;
      const r = age < 2 ? 1 : age < 8 ? 2 + (i % 2) : 1;
      part(() => ell(x, y, r, r, ["#2f9a48", "#5ed058", "#9af06a", "#e4ffb8"]), "#14502c");
      if (r > 1) px(x - 1, y - 1, W);
    }
    twinkle(f, 2, 46, 26, "#fff29a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 4;
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alchemist_bellows_pistol_16bit;
},
function(){
const brinicle_ice_finger_16bit = (() => {
  // 海中へ冷たい氷のつららが伸びる死の氷柱ブライニクル　12fps・48コマ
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
  const ICE = ["#2c4c86", "#4a7cb8", "#78b0da", "#aedcf0", "#eefcff"];
  function art(f, t) {
    // 海氷の天井
    part(() => {
      poly([[5, 6], [18, 3], [31, 5], [46, 3], [63, 6], [64, 12], [58, 17], [53, 13], [48, 19], [43, 16], [39, 20], [30, 20], [24, 15], [19, 18], [13, 13], [8, 16], [4, 11]], ICE);
      for (let x = 6; x <= 62; x++) {
        rect(x, 4 + ((x * 5) % 11 > 6 ? 1 : 0), 1, 3, x % 9 < 5 ? "#ffffff" : "#dcecfa");
      }
      path([[14, 9], [20, 13], [24, 11]], ICE[1]); path([[46, 8], [49, 13], [56, 11]], ICE[1]); path([[30, 9], [33, 14]], ICE[2]);
    });
    for (const [x, y, l] of [[9, 15, 7], [17, 17, 11], [24, 15, 6], [46, 18, 8], [53, 14, 13], [59, 15, 6]]) {
      part(() => { cap(x, y - 1, x + 0.5, y + l, 2, 0.2, ICE); line(x - 1, y, x - 0.5, y + l * 0.6, ICE[4]); }, "#1c3058");
    }
    // 氷の管つらら
    const spine = [[34, 18, 8], [33, 24, 5.6], [35, 29, 6], [33, 35, 3.8], [34.5, 41, 4.2], [33, 47, 2.4], [34, 54, 1.2]];
    part(() => {
      for (let i = 1; i < spine.length; i++) {
        const a = spine[i - 1], b = spine[i];
        cap(a[0], a[1], b[0], b[1], a[2], b[2], ICE);
      }
      for (const s of spine.slice(1, 6)) { ell(s[0] - s[2] + 1, s[1], 1.6, 2, ICE); ell(s[0] + s[2] - 1, s[1] + 2, 1.4, 1.8, ICE); }
      cap(29, 27, 27, 32, 1.6, 0.3, ICE);
      cap(39, 33, 41, 37, 1.4, 0.3, ICE);
      cap(37, 42, 38, 46, 1.1, 0.3, ICE);
    }, "#1c3058");
    path([[31, 20], [30, 25], [32, 30], [31, 35], [32, 40], [32, 45]], "#f4fdff");
    path([[37, 22], [38, 27], [36, 33], [36, 39]], "#4a7cb8");
    for (const s of spine.slice(1, 6)) arc(s[0], s[1] - 1, s[2] - 1, 2, 0.4, 2.4, "#78b0da");
    // 先端から降る蒼白い塩水煙(細い筋と粒)
    for (let k = -1; k <= 1; k++) {
      for (let j = 0; j < 11; j++) {
        const x = 34 + Math.sin(j * 0.75 - t * 3 + k * 2) * (0.6 + j * 0.24) + k * j * 0.95, y = 55 + j * 0.85;
        if ((j + k * 3 - Math.floor(f / 2) + 48) % 8 < 6) {
          px(x, y, j < 5 ? "#5a94cc" : "#7cb4e0"); px(x + 1, y, j < 6 ? "#aad4f2" : "#9cc8ea");
        }
      }
    }
    // 流れ落ちる光
    const g = (f % 24) / 24;
    rect(33, 20 + Math.round(g * 28), 2, 2, W);
    ell(34, 55, 1, 1, "#eefcff");
    for (let i = 0; i < 3; i++) {
      const p = (f / 48 + i / 3) % 1;
      const x = [13, 52, 57][i] + Math.round(Math.sin(p * TAU * 2) * 2), y = 58 - p * 30;
      part(() => ell(x, y, 1.5, 1.5, "#c4ecff"), "#2c4c86");
      px(x - 1, y - 1, W);
    }
    twinkle(f, 4, 12, 7, "#aedcf0");
    twinkle(f, 26, 52, 8, "#aedcf0");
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
return brinicle_ice_finger_16bit;
},
function(){
const forestry_cant_hook_16bit = (() => {
  // 太い丸太を転がし動かす鉄鉤付きの鳶口棒　12fps・48コマ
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
  const PALE = ["#8a5a2c", "#b98542", "#dcae64", "#f2d08a", "#fff0bc"];
  const IRON = ["#5c0e1e", "#8e1a28", "#c62c2e", "#ee5440", "#ff9a72"];
  function art(f, t) {
    const k = f % 24;
    const open = [1, 1, 1, 0.96, 0.9, 0.82, 0.72, 0.6, 0.45, 0.2, 0, 0.12, 0, 0, 0, 0, 0.08, 0.2, 0.34, 0.5, 0.66, 0.8, 0.9, 0.97][k];
    // 柄
    part(() => {
      cap(10, 60, 49, 12, 3, 3.6, PALE);
      path([[13, 55], [25, 41]], PALE[1]); path([[28, 39], [36, 29]], PALE[2]); path([[18, 46], [30, 32]], PALE[4]);
      ell(31, 34, 1, 1, PALE[0]);
    });
    part(() => cap(9, 61, 19, 49, 4, 4, ["#24303c", "#35505a", "#4c7470", "#74a090"]));
    for (let i = 0; i < 4; i++) line(8 + i * 3, 55 - i * 3.6 + 2, 13 + i * 3, 60 - i * 3.6 + 1, "#1c2630");
    part(() => ell(8, 62, 3, 2, STEEL));
    // 先端の鉄金具
    part(() => cap(48, 13.5, 53, 7.5, 4, 3, STEEL));
    part(() => cap(52, 8, 56, 5, 1.5, 0.3, STEEL));
    line(47, 11, 51, 15, "#3a4158");
    // 可動フック
    const hx = 43, hy = 20, a = -0.55 * open;
    const hook = rot(hx, hy, a, [[0, 0], [9, 2], [15, 9], [16, 19], [11, 27], [2, 30]]);
    part(() => {
      const r = [3.2, 3.1, 2.9, 2.6, 2.1, 0.3];
      for (let i = 1; i < hook.length; i++) cap(hook[i - 1][0], hook[i - 1][1], hook[i][0], hook[i][1], r[i - 1], r[i], IRON);
    });
    path([[hook[1][0], hook[1][1] - 2], [hook[2][0] + 1, hook[2][1] - 1], [hook[3][0] + 1, hook[3][1]]], "#ffb894");
    // 蝶番
    part(() => cap(40, 23.5, 46, 16.5, 4.4, 4.4, STEEL));
    part(() => ell(43, 20, 2.5, 2.5, GOLD));
    px(43, 20, "#4a2418");
    // カチャンの火花
    if (k >= 10 && k <= 14) {
      const s = k - 10, x = hook[5][0], y = hook[5][1];
      for (const [dx, dy] of [[-1, 1], [0, 1.3], [1.2, 0.6], [-1.3, -0.1]]) {
        part(() => line(x + dx * (3 + s), y + dy * (3 + s), x + dx * (5 + s), y + dy * (5 + s), "#ffe066"), "#8a3a0e");
      }
    }
    twinkle(f, 2, 53, 10, "#bccbe0");
    twinkle(f, 30, 24, 40, "#fff0bc");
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
return forestry_cant_hook_16bit;
},
function(){
const mon_music_box_cat_doll_16bit = (() => {
  // 背中の金ねじが回ると踊り出す白磁のからくり猫　12fps・48コマ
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
  const CHINA = ["#8f8cb4", "#bcc0de", "#e2e8f6", "#f8faff", "#ffffff"];
  function art(f, t) {
    const s = Math.sin(t * 2), bob = Math.round(Math.abs(Math.cos(t * 2)) * 1.4);
    // ぜんまいねじ
    const w = Math.abs(Math.cos(t * 3)) * 6 + 1;
    off(0, -bob, () => {
      part(() => cap(43, 39, 52, 38, 2, 2, GOLD));
      part(() => {
        ell(56, 38 - w, Math.max(1.5, w * 0.6), w, GOLD);
        ell(56, 38 + w, Math.max(1.5, w * 0.6), w, GOLD);
      });
      if (w > 3.5) { ell(56, 38 - w, 1, w * 0.4, "#7a3d12"); ell(56, 38 + w, 1, w * 0.4, "#7a3d12"); }
      part(() => ell(54, 38, 2, 2.5, GOLD));
    });
    // 台座
    part(() => { ell(33, 58, 21, 5, RED); rect(12, 58, 43, 3, (x) => (x < 22 ? RED[2] : x < 42 ? RED[1] : RED[0])); });
    part(() => ell(33, 56, 20, 4, ["#b06a18", "#dc9c24", "#f7c83c", "#fff29a"]));
    for (let i = 0; i < 6; i++) { const x = 13 + ((i * 7 + Math.floor(f / 2)) % 42); px(x, 60, "#fff29a"); px(x + 1, 60, "#fff29a"); }
    // 尻尾
    part(() => path([[21, 50], [13, 49], [10, 43], [11 + s, 37], [14 + s * 2, 35]], "#e2e8f6", 4), "#4a3860");
    off(0, -bob, () => {
      // 体と後ろ足
      part(() => ell(32, 44, 13, 12, CHINA), "#4a3860");
      part(() => { ell(24, 54, 6, 4, CHINA); ell(41, 54, 6, 4, CHINA); }, "#4a3860");
      for (const x of [22, 24, 26, 39, 41, 43]) rect(x, 56, 1, 2, "#bcc0de");
      // 藍の絵付け
      for (const [x, y] of [[25, 48], [39, 47]]) {
        px(x, y, "#3a62c0"); px(x - 1, y - 1, "#6a92e0"); px(x + 1, y - 1, "#6a92e0"); px(x - 1, y + 1, "#6a92e0"); px(x + 1, y + 1, "#6a92e0");
      }
    });
    // 踊る前足
    off(0, -bob, () => {
      for (const side of [-1, 1]) {
        const up = Math.max(0, s * side);
        const hx = 32 + side * (7 + up * 11), hy = 49 - up * 19;
        part(() => { cap(32 + side * 7, 40, hx, hy, 3, 3.4, CHINA); ell(hx, hy, 3.6, 3.4, CHINA); }, "#4a3860");
        px(hx, hy + 1, "#ff9ab0"); px(hx - 2, hy - 1, "#ff9ab0"); px(hx + 2, hy - 1, "#ff9ab0"); px(hx, hy - 2, "#ff9ab0");
      }
    });
    // 頭
    off(Math.round(s * 1.2), -bob, () => {
      part(() => {
        poly([[17, 23], [18, 7], [29, 15]], CHINA); poly([[36, 15], [47, 7], [48, 23]], CHINA);
        ell(32.5, 24, 16, 13, CHINA);
      }, "#4a3860");
      poly([[20, 18], [20, 11], [26, 15]], "#ff9ab0"); poly([[39, 15], [45, 11], [45, 18]], "#ff9ab0");
      const shut = f % 24 > 20;
      for (const x of [25, 39]) {
        if (shut) { path([[x - 3, 25], [x, 23], [x + 3, 25]], "#3a2450"); }
        else { ell(x, 24, 2.6, 3.4, "#27184a"); ell(x, 25, 1.6, 2, "#3a62c0"); rect(x - 1, 22, 2, 2, W); px(x + 1, 26, "#a2dcfa"); }
      }
      ell(20, 29, 2.6, 1.4, "#ffb0c4"); ell(45, 29, 2.6, 1.4, "#ffb0c4");
      rect(31, 28, 3, 1, "#e8607a"); px(32, 29, "#e8607a");
      path([[29, 31], [30, 32], [32, 30], [34, 32], [35, 31]], "#6a3050");
      path([[11, 27], [17, 28]], "#6a6090"); path([[11, 31], [17, 30]], "#6a6090"); path([[48, 28], [54, 27]], "#6a6090"); path([[48, 30], [54, 31]], "#6a6090");
      path([[21, 16], [24, 13], [28, 13]], W, 2);
      px(32, 14, "#3a62c0"); px(32, 16, "#3a62c0"); px(30, 15, "#6a92e0"); px(34, 15, "#6a92e0");
    });
    // 赤いリボンと鈴
    off(Math.round(s), -bob, () => {
      part(() => { rect(23, 36, 20, 3, RED[2]); rect(23, 36, 20, 1, RED[3]); });
      part(() => { poly([[31, 38], [23, 35], [23, 44]], RED); poly([[34, 38], [42, 35], [42, 44]], RED); });
      part(() => ell(32.5, 40, 3, 3, GOLD));
      px(32, 42, "#4a2418"); px(31, 41, "#7a3d12"); px(33, 41, "#7a3d12"); px(31, 38, W);
    });
    // 音符
    for (let i = 0; i < 2; i++) {
      const p = (f / 24 + i * 0.5) % 1, x = i ? 57 - p * 3 : 8 + p * 3, y = 24 - p * 15 + i * 2;
      part(() => { ell(x, y, 2, 1.5, "#ff7aa8"); rect(x + 1, y - 7, 1, 7, "#ff7aa8"); path([[x + 2, y - 6], [x + 4, y - 4]], "#ff7aa8"); }, "#4a1844");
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
return mon_music_box_cat_doll_16bit;
}
]);
