window.pixelBatch("9551-16bit",[
function(){
const nat_morning_glory_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  // 根元(x,y)から ang 方向へ伸びる葉・花びら。fn は (根元0〜先端1, 横位置-1〜1, x, y)
  function blade(x, y, ang, len, wid, prof, fn, bend = 0, sq = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = wid + Math.abs(bend) + 1;
    const ex = x + ca * len, ey = y + sa * len * sq;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.ceil(Math.max(y, ey) + m); j++) {
      for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.ceil(Math.max(x, ex) + m); i++) {
        const dx = i - x, dy = (j - y) / sq, u = (dx * ca + dy * sa) / len;
        if (u < 0 || u > 1) continue;
        const b = dy * ca - dx * sa - bend * u * u, w = wid * prof(u);
        if (w <= 0 || Math.abs(b) > w + 0.2) continue;
        px(i, j, fn(u, b / w, i, j));
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 青い朝顔　12fps・48コマ
  const SKY = ["#1a3aa8", "#2054d6", "#2b76f4", "#4f9cff", "#94ccff"];
  const GREEN = ["#104030", "#1a5e38", "#2b843e", "#4aab47", "#8ed25a", "#c4ec78"];
  const EDGE = "#101850", DARK = "#0c2a22";
  const lobe = u => Math.pow(Math.sin(Math.PI * (u * 0.82 + 0.14)), 0.8);

  // 三つに分かれた朝顔の葉
  function ivy(x, y, a, len) {
    const lit = 0.6 * Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
    const paint = (u, v, i, j) => tone(GREEN.slice(0, 5), 0.5 + v * lit * 0.24 + (u - 0.5) * 0.2, i, j);
    part(() => {
      blade(x, y, a - 1.35, len * 0.68, len * 0.3, lobe, paint);
      blade(x, y, a + 1.35, len * 0.68, len * 0.3, lobe, paint);
      blade(x, y, a, len, len * 0.4, lobe, paint);
      for (const [turn, k] of [[0, 0.8], [-1.35, 0.5], [1.35, 0.5]]) {
        line(x, y, x + Math.cos(a + turn) * len * k, y + Math.sin(a + turn) * len * k, GREEN[5]);
      }
    }, DARK);
  }

  function tendril(x, y, r, dir, t) {
    part(() => {
      let px0 = x, py0 = y;
      for (let k = 1; k <= 22; k++) {
        const a = dir * (k * 0.42 + Math.sin(t) * 0.2) - Math.PI / 2, rr = r * (1 - k / 26);
        const qx = x + dir * r + Math.cos(a) * rr * dir, qy = y + Math.sin(a) * rr;
        if (k > 1) line(px0, py0, qx, qy, "#8ed25a");
        px0 = qx; py0 = qy;
      }
    }, "#1a5e38");
  }

  function scene(f, t) {
    const s = Math.sin(t), dx = Math.round(1.6 * s), dy = Math.round(0.8 * Math.sin(t + 1.6));
    const cx = 30 + dx, cy = 29 + dy, R = 21.5;
    part(() => {
      curve([8, 61], [30, 66], [36, 48], "#2b843e", 2);
      curve([36, 48], [42, 34], [55, 31], "#2b843e", 2);
      curve([34, 52], [52, 56], [58, 40], "#3c9a44", 2);
      curve([cx + 2, cy + 8], [34, 46], [36, 49], "#3c9a44", 3);
    }, DARK);
    ivy(19, 49, 2.5 + Math.sin(t) * 0.07, 14);
    ivy(45, 50, 0.55 + Math.sin(t - 1.2) * 0.07, 16);
    ivy(52, 29, -0.35 + Math.sin(t - 2.4) * 0.09, 10);
    tendril(56, 41, 4, 1, t);
    tendril(12, 61, 3, -1, t + 2);

    // ねじれたつぼみ
    const ba = -1.18 + Math.sin(t - 2) * 0.07;
    part(() => blade(45, 27, ba, 19, 4.6, u => Math.pow(Math.sin(Math.PI * (u * 0.9 + 0.08)), 0.9), (u, v, i, j) => {
      const k = u * 4 + v * 0.9;
      if (u < 0.22) return v < 0 ? "#8ed25a" : "#2b843e";
      if (k - Math.floor(k) < 0.28) return v < 0 ? "#f0f6ff" : "#a8c8ff";
      return tone(SKY, 0.55 - v * 0.25, i, j);
    }), EDGE);

    // ラッパ形の花
    part(() => {
      for (let y = cy - 23; y <= cy + 23; y++) {
        for (let x = cx - 24; x <= cx + 24; x++) {
          const ax = x - cx, ay = (y - cy) / 0.92, r = Math.hypot(ax, ay), a = Math.atan2(ay, ax);
          const turn = a + Math.PI / 2 + Math.sin(t) * 0.05;
          const rim = R * (0.91 + 0.1 * Math.pow(Math.abs(Math.cos(2.5 * turn)), 4));
          if (r > rim) continue;
          const q = r / rim, sector = Math.PI * 0.4;
          const off = Math.abs(turn - Math.round(turn / sector) * sector) * r;
          const wall = (Math.cos(a) * 0.5 + Math.sin(a) * 0.75) * 0.22;
          let c;
          if (q < 0.1) c = "#ffe66a";
          else if (q < 0.3) c = wall < -0.08 ? "#dcebff" : "#ffffff";
          else if (q < 0.43) c = tone(["#8ec0ff", "#c4e0ff", "#f2f8ff"], (0.43 - q) / 0.13 + wall * 0.4, x, y);
          else if (off < 1.1 && q < 0.9) c = q < 0.62 ? "#e6dcff" : "#a98cf6";
          else if (off < 2.1 && q < 0.82) c = "#6a62ee";
          else if (q > 0.89) c = wall < 0 ? "#b4deff" : "#2054d6";
          else c = tone(SKY, 0.5 + wall + (q - 0.6) * 0.35, x, y);
          px(x, y, c);
        }
      }
    }, EDGE);
    part(() => {
      for (const [a, b] of [[-2, -3], [2, -2], [0, -4]]) {
        line(cx, cy, cx + a, cy + b, "#d8c46a");
        px(cx + a, cy + b, "#e89410"); px(cx + a + 1, cy + b, "#ffc420");
      }
    });

    // 朝露と光
    part(() => ball(cx - 9, cy + 11, 1.8, 1.8, ["#8ac8f4", "#d4f0ff", "#ffffff"], 0.15), "#2054d6");
    twinkle(f, 3, cx - 9, cy + 10, "#bfe6ff");
    twinkle(f, 19, cx + 11, cy - 12, "#bfe6ff");
    twinkle(f, 35, 10, 14, "#94ccff", "#2054d6");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_morning_glory_16bit;
},
function(){
const nat_green_fern_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  // 根元(x,y)から ang 方向へ伸びる葉・花びら。fn は (根元0〜先端1, 横位置-1〜1, x, y)
  function blade(x, y, ang, len, wid, prof, fn, bend = 0, sq = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = wid + Math.abs(bend) + 1;
    const ex = x + ca * len, ey = y + sa * len * sq;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.ceil(Math.max(y, ey) + m); j++) {
      for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.ceil(Math.max(x, ex) + m); i++) {
        const dx = i - x, dy = (j - y) / sq, u = (dx * ca + dy * sa) / len;
        if (u < 0 || u > 1) continue;
        const b = dy * ca - dx * sa - bend * u * u, w = wid * prof(u);
        if (w <= 0 || Math.abs(b) > w + 0.2) continue;
        px(i, j, fn(u, b / w, i, j));
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 緑のシダ葉　12fps・48コマ
  const FERN = ["#0e3727", "#165430", "#25783a", "#40a040", "#70c448", "#b2e45e", "#e2f794"];
  const DARK = "#092119";

  function frond(end, ctrl, phase, size, pairs, level, t) {
    const sway = Math.sin(t + phase), ripple = Math.sin(t + phase + 1.4);
    const root = [34, 56];
    const c = [ctrl[0] + sway, ctrl[1]];
    const e = [end[0] + sway * 2.2, end[1] + ripple * 1.4];
    part(() => {
      for (let k = 0; k < pairs; k++) {
        const s = 0.14 + 0.76 * k / (pairs - 1);
        const p = bez(root, c, e, s), q = bez(root, c, e, s + 0.04);
        const dir = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const len = size * (1 - s * 0.62) * (s < 0.25 ? 0.75 : 1);
        for (const side of [-1, 1]) {
          const a = dir + side * (1.18 - s * 0.3) + Math.sin(t + phase - k * 0.7) * 0.09;
          const lit = 0.6 * Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
          blade(p[0], p[1], a, len, 2.5 - s * 0.7, u => (u < 0.2 ? 0.75 + u : 1 - Math.pow(u, 2.6) * 0.82) * (1 - 0.22 * ((u * 3.6) % 1)), (u, v, i, j) => {
            if (Math.abs(v) < 0.25 && u < 0.7) return FERN[Math.min(6, Math.round(level * 6) + 2)];
            return tone(FERN, level + v * lit * 0.2 + (u - 0.5) * 0.24, i, j);
          });
        }
      }
      blade(e[0] - (e[0] - c[0]) * 0.12, e[1] - (e[1] - c[1]) * 0.12, Math.atan2(e[1] - c[1], e[0] - c[0]), 6, 2, u => 1 - u * 0.8, () => FERN[4]);
      curve(root, c, e, "#a6d458");
    }, DARK);
  }

  // 巻いた新芽
  function fiddle(x, y, r, dir, t) {
    const bob = Math.round(Math.sin(t) * 0.9);
    part(() => {
      curve([34, 57], [34 + (x - 34) * 0.3, y + 8], [x - dir * r, y + bob], "#8cc646", 2);
      ball(x, y + bob, r, r, [FERN[0], FERN[1]]);
      let p = [x - dir * r, y + bob];
      for (let k = 1; k <= 30; k++) {
        const a = Math.PI + k * 0.38, rr = r * (1 - k / 33);
        const q = [x + dir * Math.cos(a) * rr, y + bob + Math.sin(a) * rr];
        line(p[0], p[1], q[0], q[1], k < 12 ? "#b2e45e" : "#e2f794");
        p = q;
      }
    }, DARK);
  }

  function scene(f, t) {
    frond([20, 12], [31, 27], 0.8, 12, 8, 0.38, t);
    frond([47, 13], [37, 29], 2.0, 11, 8, 0.36, t);
    frond([12, 31], [20, 26], 0, 12.5, 8, 0.52, t);
    frond([56, 33], [48, 25], 3.3, 12.5, 8, 0.48, t);
    frond([34, 10], [30, 33], 1.3, 12, 8, 0.58, t);
    frond([12, 52], [19, 39], 2.6, 10, 6, 0.64, t);
    frond([56, 53], [49, 40], 4.4, 10, 6, 0.6, t);
    fiddle(26, 42, 5.5, -1, t);
    fiddle(43, 47, 4.5, 1, t + 2);

    // 苔むした根元
    part(() => {
      ball(34, 58, 13, 4.5, ["#2a1710", "#452617", "#694022", "#8e5c30"], 0.06);
      ball(28, 56, 6, 2.6, ["#1d5a30", "#38883a", "#69b446", "#a6dc5a"], 0.1);
      ball(40, 57, 5, 2.2, ["#1d5a30", "#38883a", "#69b446", "#a6dc5a"], 0.04);
      for (const [x, y] of [[24, 59], [33, 60], [38, 61], [45, 58]]) { px(x, y, "#b98a50"); px(x + 1, y, "#8e5c30"); }
    }, "#180c0a");

    twinkle(f, 5, 17, 17, "#d6f284", "#25783a", 2);
    twinkle(f, 21, 48, 21, "#e2f794", "#25783a", 2);
    twinkle(f, 37, 27, 55, "#e2f794", null, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_green_fern_16bit;
},
function(){
const nat_acorn_leaf_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 根元(x,y)から ang 方向へ伸びる葉・花びら。fn は (根元0〜先端1, 横位置-1〜1, x, y)
  function blade(x, y, ang, len, wid, prof, fn, bend = 0, sq = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = wid + Math.abs(bend) + 1;
    const ex = x + ca * len, ey = y + sa * len * sq;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.ceil(Math.max(y, ey) + m); j++) {
      for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.ceil(Math.max(x, ex) + m); i++) {
        const dx = i - x, dy = (j - y) / sq, u = (dx * ca + dy * sa) / len;
        if (u < 0 || u > 1) continue;
        const b = dy * ca - dx * sa - bend * u * u, w = wid * prof(u);
        if (w <= 0 || Math.abs(b) > w + 0.2) continue;
        px(i, j, fn(u, b / w, i, j));
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // どんぐりと樫葉　12fps・48コマ
  const OAK = ["#173a22", "#245529", "#397a30", "#589f38", "#88c246", "#c2e266"];
  const NUT = ["#451c0d", "#74310f", "#a34f18", "#cc7624", "#eba13c", "#ffd078"];
  const CAP = ["#362012", "#58371b", "#825527", "#aa7936", "#d0a052", "#efca7c"];
  const lobed = u => Math.pow(Math.sin(Math.PI * (u * 0.92 + 0.05)), 0.65) * (0.46 + 0.54 * Math.pow(Math.abs(Math.sin(u * Math.PI * 3.5 + 0.5)), 0.6));

  function oak(x, y, a, len, wid, shine) {
    const lit = 0.6 * Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
    part(() => blade(x, y, a, len, wid, lobed, (u, v, i, j) => {
      const glint = ((i + j - shine) % 144 + 144) % 144;
      if (Math.abs(v) * wid < 0.8 && u < 0.88) return OAK[5];
      const k = u * 3.5 - Math.abs(v) * 0.85 + 0.2;
      if (k - Math.floor(k) < 0.14 && Math.abs(v) < 0.75) return glint < 6 ? "#e8fa9a" : OAK[4];
      let l = 0.45 + v * lit * 0.22 + (u - 0.5) * 0.24;
      if (glint < 7) l += glint < 3 ? 0.4 : 0.2;
      return tone(OAK, l, i, j);
    }), "#0c2416");
  }

  function acorn(cx, cy, ang, rx, ry) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const scan = fn => {
      for (let y = Math.floor(cy - ry - 8); y <= cy + ry + 6; y++) {
        for (let x = Math.floor(cx - rx - 8); x <= cx + rx + 8; x++) {
          const dx = x - cx, dy = y - cy;
          const c = fn(dx * ca + dy * sa, dy * ca - dx * sa, x, y);
          if (c) px(x, y, c);
        }
      }
    };
    // 実
    part(() => scan((u, v, x, y) => {
      const nx = u / rx, ny = v / ry, d = nx * nx + ny * ny;
      if (v > ry - 1 && v < ry + 2.6 && Math.abs(u) <= (ry + 2.6 - v) * 0.5) return u < 0 ? NUT[3] : NUT[1];
      if (d > 1) return null;
      const gx = (nx + 0.46) / 0.17, gy = (ny - 0.12) / 0.34;
      if (gx * gx + gy * gy < 1) return gx < 0.3 && gy < 0.2 ? "#fff6d2" : NUT[5];
      const l = -0.55 * nx - 0.35 * ny + 0.6 * Math.sqrt(1 - d);
      if (Math.abs(u - 3 - v * v * 0.012) < 0.6 && ny < 0.8) return tone(NUT, 0.12 + l * 0.6, x, y);
      return tone(NUT, 0.16 + 0.82 * Math.max(0, l), x, y);
    }), "#230c05");
    // 帽子（うろこ模様）
    const hat = -ry * 0.56;
    part(() => scan((u, v, x, y) => {
      const nx = u / (rx + 1.6), ny = (v - hat) / (ry * 0.6);
      if (nx * nx + ny * ny > 1 || v > hat + ry * 0.36 - nx * nx * 2.4) return null;
      let l = 0.55 - nx * 0.34 - ny * 0.22;
      const a = ((Math.round(u + v) % 4) + 4) % 4, b = ((Math.round(u - v) % 4) + 4) % 4;
      if (a === 0 || b === 0) l -= 0.3;
      else if (a === 2 && b === 2) l += 0.25;
      if (v > hat + ry * 0.36 - nx * nx * 2.4 - 1.3) l = 0.82 - nx * 0.3;
      return tone(CAP, l, x, y);
    }), "#1d0f07");
    const top = hat - ry * 0.56;
    const at = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    part(() => {
      const a = at(0, top), b = at(2, top - 5);
      line(a[0], a[1], b[0], b[1], "#86592a", 2);
      px(b[0], b[1], "#d0a052");
    }, "#1d0f07");
  }

  function scene(f, t) {
    const s = Math.sin(t), r = Math.sin(t - 1.5), shine = f * 3;
    part(() => curve([40, 48], [44, 36], [38, 30], "#6b4a26", 2), "#1d0f07");
    oak(39, 40, -2.3 + s * 0.035, 39, 15, shine);
    oak(37, 38, -0.62 + r * 0.045, 29, 12, shine);
    acorn(23 + Math.round(s), 43, 0.3 + s * 0.11, 9.8, 12.5);
    acorn(44 + Math.round(r), 46, -0.3 + r * 0.11, 9.8, 12);

    twinkle(f, 6, 13, 16, "#e8fa9a", "#245529");
    twinkle(f, 22, 41 + Math.round(r), 46, "#ffd078");
    twinkle(f, 38, 54, 20, "#e8fa9a", "#245529");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_acorn_leaf_16bit;
},
function(){
const nat_pine_cone_brown_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 茶色の松ぼっくり　12fps・48コマ
  const WOOD = ["#2d120b", "#4f2113", "#77371b", "#a05627", "#c87d3c", "#e9ab5e", "#ffd68e"];
  const EDGE = "#220b07";

  function needles(x, y, angles, t, phase) {
    part(() => {
      angles.forEach(([a, len], k) => {
        const w = a + Math.sin(t + phase + k * 0.6) * 0.075;
        const mx = x + Math.cos(w) * len * 0.55, my = y + Math.sin(w) * len * 0.55 - 1.5;
        const e = [x + Math.cos(w) * len, y + Math.sin(w) * len + 1];
        curve([x, y], [mx, my], e, ["#2c8044", "#4cab4c", "#1d6239"][k % 3], k % 3 === 2 ? 1 : 2);
        px(e[0], e[1], "#b6e468");
      });
    }, "#092820");
  }

  function scale(x, y, row, glow) {
    part(() => poly([[x - 6, y - 4], [x - 2, y - 6], [x + 2, y - 6], [x + 6, y - 4], [x + 6, y], [x + 3, y + 3.5], [x, y + 5.5], [x - 3, y + 3.5], [x - 6, y]], (i, j) => {
      const u = i - x, v = j - y, edge = v - (4.6 - Math.abs(u) * 0.7);
      const sun = -(i - 34) * 0.011 - (j - 38) * 0.004;
      const warm = glow < 8 ? (glow > 1 && glow < 6 ? 0.2 : 0.1) : 0;
      if (Math.abs(u) <= 1 && v >= 1 && v <= 2) return tone(WOOD, 0.88 + sun + warm, i, j);
      if (edge > -2.2) return tone(WOOD, 0.66 + sun + warm - (u > 2 ? 0.1 : 0), i, j);
      if (v < -2) return tone(WOOD, 0.16 + sun * 0.5, i, j);
      if (u === 0) return tone(WOOD, 0.55 + sun, i, j);
      return tone(WOOD, 0.4 + sun - (u > 0 ? 0.06 : -0.04), i, j);
    }), EDGE);
  }

  function scene(f, t) {
    const left = [[-2.95, 20], [-2.68, 21], [-2.38, 18.5], [-2.05, 14], [3.02, 16], [-3.25, 13]];
    const right = [[-0.18, 20], [-0.46, 21], [-0.76, 18.5], [-1.1, 14], [0.12, 16], [0.3, 12]];
    needles(32, 17, left, t, 0);
    needles(36, 17, right, t, 2.2);
    part(() => curve([31, 8], [35, 10], [34, 20], "#8a5a2c", 3), EDGE);
    part(() => curve([31, 8], [34, 10], [34, 18], "#c8914a"));

    // 下の段から順にうろこを重ねる
    const rows = [[55.5, [0]], [51, [-5, 5]], [46, [-9.5, 0, 9.5]], [41, [-13.5, -4.5, 4.5, 13.5]], [35.5, [-10, 0, 10]], [30, [-12.5, -4.2, 4.2, 12.5]], [25, [-8, 0, 8]], [21, [-4.5, 4.5]]];
    rows.forEach(([y, xs], row) => {
      const glow = (f - (7 - row) * 4 + 96) % 48;
      for (const off of xs) scale(34 + Math.round(off), Math.round(y), row, glow);
    });
    part(() => ball(34, 17, 4, 2.5, WOOD, 0.05), EDGE);

    twinkle(f, 8, 21, 29, "#ffd68e", "#77371b", 2);
    twinkle(f, 24, 43, 45, "#ffd68e", null, 2);
    twinkle(f, 40, 30, 39, "#ffd68e", null, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_pine_cone_brown_16bit;
},
function(){
const nat_seashell_pink_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 桃色のホタテ貝　12fps・48コマ
  const PINK = ["#96306c", "#bf4c87", "#e06e9d", "#f692b0", "#ffb9ca", "#ffdbe0", "#fff5f1"];
  const EDGE = "#3f1538";
  const HX = 34, HY = 54, HALF = 0.94;

  function bubble(x, y, r) {
    part(() => {
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j);
          if (d <= r + 0.3) px(x + i, y + j, d > r - 0.8 ? "#78c8f0" : "#d6f4ff");
        }
      }
      px(x - 1, y - 1, "#ffffff");
    }, "#2a6a9c");
  }

  function scene(f, t) {
    const bob = Math.round(Math.sin(t) * 1.2), hy = HY + bob;
    // 蝶番の耳
    part(() => poly([[19, hy - 5], [49, hy - 5], [47, hy + 3], [40, hy + 4], [34, hy + 6], [28, hy + 4], [21, hy + 3]], (x, y) => {
      if (y < hy) return x < 34 ? PINK[3] : PINK[2];
      if ((x + 200) % 4 === 0) return PINK[1];
      return tone(PINK, 0.6 - (x - 34) * 0.016 - (y - hy) * 0.04, x, y);
    }), EDGE);

    const pos = 24 + f * 2.6;
    part(() => {
      for (let y = hy - 51; y <= hy + 1; y++) {
        for (let x = 2; x <= 65; x++) {
          const ax = x - HX, ay = hy - y, r = Math.hypot(ax, ay), a = Math.atan2(ax, ay);
          const k = a / HALF;
          if (Math.abs(k) > 1) continue;
          const rib = (k + 1) * 4.5, frac = rib - Math.floor(rib);
          const R = 43.5 * (1 - 0.1 * k * k - 0.13 * Math.pow(k, 6));
          const rim = R - 1 + 2.6 * Math.sin(Math.PI * frac);
          if (r > rim) continue;
          let l = 0.5 + 0.22 * Math.cos((frac - 0.3) * Math.PI * 1.5) + (r / R - 0.55) * 0.36 - k * 0.1;
          const groove = r > 9 && (frac < 0.13 || frac > 0.91);
          if (groove) l -= 0.3;
          const ring = (r + Math.sin(Math.PI * frac) * 1.6) % 10;
          if (ring < 1.1 && r > 14) l -= 0.14;
          else if (ring < 2.2 && r > 14) l += 0.1;
          if (r > rim - 2) l += 0.2;
          if (r < 9) l = 0.3 + (9 - r) * 0.012 - k * 0.1;
          const glint = x + y - pos;
          let c = tone(PINK, l, x, y);
          // 潮のきらめきが斜めに走る
          if (r > R * 0.5 && Math.abs(glint) < 1.5) c = "#ffffff";
          else if (r > R * 0.4 && Math.abs(glint) < 4) c = tone(PINK, l + 0.3, x, y);
          px(x, y, c);
        }
      }
    }, EDGE);
    part(() => {
      curve([23, hy - 2], [34, hy - 9], [45, hy - 2], PINK[1]);
      curve([26, hy - 1], [34, hy - 6], [42, hy - 1], PINK[4]);
    });

    const rise = p => (f + p) % 48;
    bubble(9 + Math.round(Math.sin(t * 2)), 54 - Math.round(rise(0) * 0.9), rise(0) < 40 ? 2 : 1);
    bubble(59 - Math.round(Math.sin(t * 2 + 1)), 54 - Math.round(rise(22) * 0.9), rise(22) < 40 ? 2 : 1);
    bubble(56 + Math.round(Math.sin(t)), 60 - Math.round(rise(36) * 0.3), 1);

    twinkle(f, 4, 19, hy - 34, "#a6e4ff", "#96306c");
    twinkle(f, 18, 34, hy - 42, "#a6e4ff", "#96306c", 2);
    twinkle(f, 32, 51, hy - 32, "#a6e4ff", "#96306c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_seashell_pink_16bit;
},
function(){
const nat_snow_crystal_blue_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 青い雪の結晶　12fps・48コマ（60度回転で1周）
  const ICE = ["#2d6ccc", "#4596e4", "#6fc2f8", "#a9e2ff", "#dbf5ff", "#ffffff"];
  const EDGE = "#1d4590";
  const STEP = Math.PI / 3;

  function near(a, b, x0, x1, y1) {
    const dx = x1 - x0, k = Math.max(0, Math.min(1, ((a - x0) * dx + b * y1) / (dx * dx + y1 * y1)));
    return Math.hypot(a - x0 - dx * k, b - y1 * k);
  }

  function flake(x, y, big) {
    part(() => {
      px(x, y, "#ffffff");
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, "#8fd4ff");
      if (big) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) px(x + a, y + b, "#55a8ee");
    }, "#2d5cb0");
  }

  function scene(f, t) {
    const spin = f * STEP / 48, pulse = (f % 24) * 1.5 - 4;
    part(() => {
      for (let y = 3; y <= 65; y++) {
        for (let x = 3; x <= 65; x++) {
          const dx = x - 34, dy = y - 34, r = Math.hypot(dx, dy);
          if (r > 29) continue;
          let p = Math.atan2(dy, dx) + Math.PI / 2 - spin;
          p -= Math.round(p / STEP) * STEP;
          const a = r * Math.cos(p), b = r * Math.abs(Math.sin(p));
          const arm = a <= 28 && b <= (a < 24 ? 1.7 : (28 - a) * 0.42);
          const tip = Math.abs(a - 22.5) / 4.2 + b / 4.6 <= 1;
          const br1 = near(a, b, 11, 15.5, 6.6);
          const br2 = near(a, b, 18, 22, 4.8);
          const core = a <= 6.8;
          if (!(arm || tip || core || br1 < 1.3 || br2 < 1.15)) continue;
          let l = 0.56 - (dx + dy) * 0.008;
          if (b < 0.8 && a > 3) l = 1;
          else if (br1 < 0.6 || br2 < 0.55) l += 0.22;
          if (core) {
            l = a > 6 ? 0.82 : a > 3.8 ? 0.3 - dy * 0.02 : 0.74 - (dx + dy) * 0.03;
            if (b < 0.7 && a > 2) l = 1;
          }
          if (tip && !arm) l += b < 2 ? 0.12 : -0.06;
          if (Math.abs(a - pulse) < 1.6) l += 0.24;
          px(x, y, tone(ICE, l, x, y));
        }
      }
      px(34, 34, "#ffffff"); px(33, 34, "#ffffff"); px(34, 33, "#ffffff"); px(35, 34, "#a9e2ff"); px(34, 35, "#a9e2ff");
    }, EDGE);

    // 粉雪
    flake(9, 9 + Math.round(2 * Math.sin(t)), true);
    flake(59, 13 + Math.round(2 * Math.sin(t + 2)), false);
    flake(10, 56 + Math.round(2 * Math.sin(t + 4)), false);
    flake(58, 57 + Math.round(2 * Math.sin(t + 1)), true);

    for (let k = 0; k < 6; k++) {
      const a = k * STEP - Math.PI / 2 + spin;
      twinkle(f, k * 8, Math.round(34 + Math.cos(a) * 25), Math.round(34 + Math.sin(a) * 25), "#8fd4ff", EDGE);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_snow_crystal_blue_16bit;
},
function(){
const terr_green_hill_path_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 緑の丘の小道　12fps・48コマ
  const GRASS = ["#1f5a34", "#2c7738", "#449a3d", "#66bb45", "#93d650", "#c6ec6a", "#e8f894"];
  const FAR = ["#24605a", "#347c66", "#4c9a70", "#6fb87c", "#9ad48c"];
  const DIRT = ["#7c4d2a", "#a8713e", "#d29d5c", "#edc984", "#fbe5ae"];
  const EDGE = "#12301f";
  // 道の中心と幅（手前→奥）
  const WAY = [[59, 35, 8.5], [52, 23, 7], [45, 26, 5.5], [38, 41, 4.5], [32, 40, 3.4], [27, 31, 2.4], [23, 33, 1.6]];
  const hump = (x, c, half, h) => h * Math.pow(Math.max(0, 1 - Math.pow((x - c) / half, 2)), 0.62);
  const crest = x => Math.round(56 - Math.max(hump(x, 30, 26, 34), hump(x, 49, 15.5, 21)));

  function road(y) {
    for (let i = 0; i < WAY.length - 1; i++) {
      const a = WAY[i], b = WAY[i + 1];
      if (y <= a[0] && y >= b[0]) {
        const k = (a[0] - y) / (a[0] - b[0]), s = k * k * (3 - 2 * k), m = (k + s) / 2;
        return [a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * k];
      }
    }
    return null;
  }

  function tree(x, y, r, sway) {
    part(() => poly([[x - 1, y + r - 2], [x + 2, y + r - 2], [x + 2, y + r + 4], [x - 1, y + r + 4]], (i) => i < x + 1 ? "#a8713e" : "#6b4224"), EDGE);
    part(() => {
      ball(x + sway, y, r, r * 0.92, ["#174a34", "#22693a", "#368c40", "#58ac48", "#8ccc56"]);
      ball(x + sway - 2, y - 2, r * 0.5, r * 0.45, ["#368c40", "#58ac48", "#8ccc56", "#c0e870"], 0.05);
    }, EDGE);
  }

  function bloom(x, y, t) {
    const d = Math.round(Math.sin(t + x * 0.21 + y * 0.13));
    part(() => {
      px(x, y + 2, "#2c7738"); px(x, y + 3, "#2c7738");
      px(x + d, y - 1, "#ffffff"); px(x + d - 1, y, "#ffffff"); px(x + d + 1, y, "#e4e8fa"); px(x + d, y + 1, "#c8cce8");
      px(x + d, y, "#ffc422");
    }, "#1f5a34");
  }

  function scene(f, t) {
    const sweep = f * 2;
    const shine = (x, y) => (((x + y * 0.6 - sweep) % 96) + 96) % 96;
    part(() => {
      for (let x = 27; x <= 62; x++) {
        const top = Math.round(48 - hump(x, 44, 18, 33));
        for (let y = top; y <= 48; y++) {
          let l = 0.62 - (x - 45) * 0.016 - (y - top) * 0.012;
          if (y - top < 2) l += 0.24;
          if (shine(x, y) < 6) l += 0.14;
          px(x, y, tone(FAR, l, x, y));
        }
      }
    }, "#173c3c");
    tree(46, 13, 6, Math.round(Math.sin(t) * 0.8));

    // 土の断面
    part(() => poly([[5, 53], [62, 53], [59, 58], [52, 62], [38, 60], [25, 63], [12, 61], [8, 58]], (x, y) => {
      if ((x * 5 + y * 9) % 31 === 0) return "#e2b878";
      return tone(["#43241a", "#66391f", "#8c5229", "#b0713a"], 0.8 - (y - 54) * 0.08 - (x - 34) * 0.006, x, y);
    }), "#20100c");

    // 手前の丘と小道
    part(() => {
      for (let x = 5; x <= 62; x++) {
        const top = crest(x), bottom = 56 + ((x % 7 < 3) ? 1 : 0) - (x < 8 || x > 59 ? 2 : 0);
        for (let y = top; y <= Math.max(bottom, x > 20 && x < 50 ? 59 : bottom); y++) {
          const depth = y - top;
          let l = 0.68 - (x - 30) * 0.008 - depth * 0.011;
          if (depth < 1) l = 0.96 - Math.max(0, x - 30) * 0.008;
          else if (depth < 3) l += 0.14;
          if (shine(x, y) < 8) l += shine(x, y) < 4 ? 0.2 : 0.1;
          const tuft = (x * 7 + y * 13) % 29;
          if (tuft === 0 || ((x - 1) * 7 + (y + 1) * 13) % 29 === 0) l -= 0.24;
          let c = tone(GRASS, l, x, y);
          const way = road(y);
          if (way && depth > 0) {
            const u = (x - way[0]) / way[1], au = Math.abs(u);
            if (au <= 1) {
              let d = 0.66 - u * 0.2 - (au > 0.7 ? 0.2 : 0);
              if ((x * 11 + y * 7) % 23 === 0) d -= 0.25;
              if (shine(x, y) < 6) d += 0.15;
              c = tone(DIRT, d, x, y);
            } else if (au <= 1 + 1.3 / way[1]) c = u < 0 ? "#2c7738" : "#c6ec6a";
          } else if (y > 56) continue;
          px(x, y, c);
        }
      }
    }, EDGE);

    tree(52, 30, 6.5, Math.round(Math.sin(t - 1.4) * 0.8));
    // 道しるべ
    part(() => {
      line(19, 38, 19, 45, "#8c5229", 2);
      poly([[13, 34], [23, 34], [26, 37], [23, 39], [13, 39]], (x, y) => y < 36 ? "#e2b878" : "#b0713a");
      line(15, 36, 21, 36, "#66391f");
    }, "#2a150c");

    for (const [x, y] of [[9, 49], [15, 52], [12, 45], [45, 48], [52, 51], [57, 45], [49, 42], [24, 30], [46, 55], [21, 54]]) bloom(x, y, t);
    twinkle(f, 6, 20, 30, "#e8f894", "#2c7738");
    twinkle(f, 30, 10, 27, "#e8f894", "#2c7738", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_green_hill_path_16bit;
},
function(){
const terr_river_bend_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 曲がりくねる小川　12fps・48コマ
  const GRASS = ["#22643a", "#317f3a", "#4aa240", "#6dc248", "#97da53", "#c5ed6e"];
  const WATER = ["#1a549c", "#2374bc", "#319ad8", "#55bdea", "#8fdcf6"];
  const SOIL = ["#3f2119", "#63361f", "#8a5029", "#ae703a", "#ce9452"];
  const STONE = ["#4f4c68", "#77748e", "#a5a3b8", "#d2d1e0", "#f4f3fa"];
  const LAND = [[11, 11], [22, 7], [45, 8], [57, 11], [63, 23], [62, 42], [58, 51], [47, 55], [20, 55], [8, 51], [4, 40], [5, 21]];
  const course = y => 33 + 13 * Math.sin((y - 9) / 46 * Math.PI * 2);
  const span = y => {
    const slope = 1.78 * Math.cos((y - 9) / 46 * Math.PI * 2);
    return (4.4 + (y - 7) * 0.065) * Math.sqrt(1 + slope * slope * 0.7);
  };

  function shrub(x, y, r, sway) {
    part(() => {
      ball(x + sway, y, r, r * 0.9, ["#154632", "#1f6238", "#30833d", "#4fa446", "#85c854"]);
      ball(x + sway - 2, y - 2, r * 0.5, r * 0.45, ["#30833d", "#4fa446", "#85c854", "#bde470"], 0.06);
      for (const [a, b] of [[2, -1], [-1, 2], [3, 2], [-3, 1], [1, 3]]) {
        if (Math.hypot(a, b) > r - 1) continue;
        px(x + sway + a, y + b, "#85c854"); px(x + sway + a + 1, y + b + 1, "#1f6238");
      }
    }, "#0e2a1e");
  }

  function scene(f, t) {
    part(() => poly([[4, 40], [8, 51], [20, 55], [47, 55], [58, 51], [62, 42], [62, 50], [58, 58], [47, 62], [20, 62], [8, 58], [4, 47]], (x, y) => {
      if ((x * 7 + y * 11) % 37 === 0) return "#e8c480";
      let l = 0.72 - (x - 34) * 0.007 - (y - 52) * 0.045;
      if ((x + (y >> 2) * 3) % 9 === 0) l -= 0.2;
      return tone(SOIL, l, x, y);
    }), "#1f0e0a");

    part(() => poly(LAND, (x, y) => {
      const mid = course(y), w = span(y), off = x - mid, d = Math.abs(off) / w;
      if (d <= 1) {
        if (d > 0.8) return off < 0 ? WATER[0] : WATER[1];
        const u = off / w;
        // 流れる白い光の筋（16pxごと・48コマで3周期）
        for (const [lane, shift] of [[-0.42, 0], [0.08, 6], [0.5, 11]]) {
          if (Math.abs(u - lane) * w < 0.75) {
            const k = (((y + shift - f) % 16) + 16) % 16;
            if (k < 6) return k > 3 ? "#ffffff" : "#bdeeff";
          }
        }
        return tone(WATER, 0.62 - d * 0.3 + Math.sin(y * 0.8 - f * Math.PI / 4 + x * 0.3) * 0.07, x, y);
      }
      if (d <= 1 + 1.7 / w) return off < 0 ? "#8f6c3c" : "#f0d896";
      if (d <= 1 + 2.7 / w) return off < 0 ? "#317f3a" : "#c5ed6e";
      let l = 0.66 - (x + y - 62) / 190;
      const tuft = (x * 7 + y * 13) % 31;
      if (tuft === 0 || ((x - 1) * 7 + (y + 1) * 13) % 31 === 0) l -= 0.25;
      if (tuft === 9) l += 0.22;
      return tone(GRASS, l, x, y);
    }), "#123222");

    // 手前の崖を落ちる水
    const fall = course(55), fw = span(55) * 0.82;
    part(() => {
      for (let y = 55; y <= 62; y++) {
        for (let x = Math.ceil(fall - fw); x <= fall + fw; x++) {
          const k = (((y - f + (x * 5) % 8) % 8) + 8) % 8;
          px(x, y, k < 2 ? "#ffffff" : k < 4 ? WATER[4] : x > fall + fw * 0.5 ? WATER[1] : WATER[2]);
        }
      }
      for (let i = 0; i < 5; i++) {
        const x = fall - fw + i * fw / 2, up = Math.round(Math.abs(Math.sin(t * 3 + i * 1.7)));
        ball(x, 62 - up, 2.6, 2, ["#8fdcf6", "#d4f4ff", "#ffffff"], 0.2);
      }
    }, "#14406e");

    // 岸辺の丸い小石
    for (const [y, side, rx] of [[14, -1, 2.6], [17, -1, 1.8], [24, 1, 2.8], [31, -1, 2.4], [35, 1, 2], [43, -1, 3.2], [46, 1, 2.2], [50, 1, 3], [20, -1, 1.6]]) {
      const x = course(y) + side * (span(y) + 1.6);
      part(() => ball(x, y, rx, rx * 0.78, STONE), "#2a2842");
    }

    shrub(13, 19, 6.5, Math.round(Math.sin(t) * 0.8));
    shrub(19, 24, 4, Math.round(Math.sin(t - 1) * 0.8));
    shrub(53, 39, 5.5, Math.round(Math.sin(t - 2.4) * 0.8));

    for (const [x, y, c] of [[10, 34, "#ffffff"], [15, 49, "#ffd23a"], [54, 18, "#ffa0bc"], [50, 49, "#ffffff"], [23, 13, "#ffd23a"]]) {
      const d = Math.round(Math.sin(t + x));
      part(() => {
        px(x + d, y - 1, c); px(x + d - 1, y, c); px(x + d + 1, y, c); px(x + d, y + 1, c); px(x + d, y, "#f08a18");
      }, "#22643a");
    }
    // 草むら
    for (const [x, y] of [[9, 44], [56, 28]]) {
      const d = Math.sin(t + y) * 1.2;
      part(() => {
        line(x, y, x - 3 + d, y - 4, "#97da53"); line(x, y, x + d, y - 6, "#c5ed6e"); line(x + 1, y, x + 4 + d, y - 4, "#6dc248");
      }, "#1c4c2c");
    }

    twinkle(f, 8, Math.round(course(20)), 20, "#bdeeff", "#2374bc", 2);
    twinkle(f, 24, Math.round(course(34)), 34, "#bdeeff", "#2374bc", 2);
    twinkle(f, 40, Math.round(course(47)), 47, "#bdeeff", "#2374bc", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_river_bend_16bit;
},
function(){
const terr_rocky_mountain_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // ゴツゴツ岩山　12fps・48コマ
  const BROWN = ["#351d20", "#58342c", "#80503a", "#a9744e", "#d09c68", "#efc88c", "#ffe6b4"];
  const GREY = ["#29232f", "#463e4c", "#69606c", "#908790", "#b7aeb0", "#ddd5cf", "#f8f2e8"];
  const EDGE = "#1f1018";
  const RIDGE = [[8, 55], [13, 44], [17, 34], [21, 33], [25, 17], [30, 7], [34, 14], [38, 13], [43, 25], [47, 26], [52, 41], [57, 54]];

  // 地層の縞とひび
  function rock(x, y, light) {
    const warp = y + Math.sin(x * 0.33) * 1.8 + x * 0.16 + ((x * 3) % 5 === 0 ? 1 : 0);
    const k = warp / 6.5, band = Math.floor(k), frac = k - band;
    const ramp = band % 3 === 1 ? GREY : BROWN;
    let l = light + (frac < 0.3 ? 0.13 : frac > 0.8 ? -0.2 : 0);
    if ((x * 5 + y * 11) % 23 === 0 || ((x - 1) * 5 + (y - 1) * 11) % 23 === 0) l -= 0.17;
    if ((x * 13 + y * 7) % 29 === 0) l += 0.2;
    return tone(ramp, l, x, y);
  }

  function face(points, light) {
    poly(points, (x, y) => rock(x, y, light - (y - 30) * 0.0025));
  }

  function tuft(x, y, t) {
    const d = Math.sin(t + x * 0.4) * 1.3;
    part(() => {
      line(x, y, x - 4 + d, y - 3, "#c59a45");
      line(x, y, x - 1 + d, y - 6, "#f2d478");
      line(x + 1, y, x + 3 + d, y - 5, "#dcb85a");
      line(x + 1, y, x + 5 + d, y - 2, "#a67c34");
      line(x - 1, y + 1, x + 2, y + 1, "#8a6228");
    }, "#4a3014");
  }

  function scene(f, t) {
    // 奥の峰
    part(() => {
      face([[36, 56], [46, 16], [50, 22], [53, 21], [57, 34], [59, 40], [61, 56]], 0.56);
      face([[46, 16], [50, 22], [53, 21], [57, 34], [59, 40], [61, 56], [52, 56], [50, 36]], 0.25);
    }, EDGE);
    part(() => {
      face([[6, 57], [10, 38], [13, 28], [17, 32], [20, 31], [27, 46], [30, 57]], 0.6);
      face([[13, 28], [17, 32], [20, 31], [27, 46], [30, 57], [19, 57], [17, 43]], 0.3);
    }, EDGE);
    // 主峰
    part(() => {
      face(RIDGE.concat([[57, 57], [8, 57]]), 0.66);
      face([[30, 7], [34, 14], [38, 13], [43, 25], [47, 26], [52, 41], [57, 57], [35, 57], [39, 45], [32, 37], [36, 28], [29, 18]], 0.28);
      face([[43, 30], [48, 36], [52, 50], [46, 57], [44, 44]], 0.16);
      face([[18, 40], [23, 37], [24, 47], [20, 57], [14, 57]], 0.5);
    }, EDGE);
    part(() => {
      const spine = [[30, 8], [29, 18], [36, 28], [32, 37], [39, 45], [35, 56]];
      for (let i = 1; i < spine.length; i++) line(spine[i - 1][0], spine[i - 1][1], spine[i][0], spine[i][1], i < 4 ? "#ffe6b4" : "#d09c68");
      line(25, 18, 29, 9, "#ffe6b4"); line(24, 21, 21, 31, "#efc88c"); line(17, 36, 14, 44, "#efc88c");
      line(23, 27, 27, 31, "#58342c"); line(27, 31, 26, 36, "#58342c"); line(21, 46, 27, 50, "#58342c"); line(42, 22, 40, 28, "#351d20");
    });

    // 稜線を掠める光沢
    let total = 0;
    const seg = [];
    for (let i = 1; i < RIDGE.length; i++) {
      const d = Math.hypot(RIDGE[i][0] - RIDGE[i - 1][0], RIDGE[i][1] - RIDGE[i - 1][1]);
      seg.push(d); total += d;
    }
    const head = f / 48 * (total + 14);
    part(() => {
      for (let n = 0; n < 12; n++) {
        let s = head - n;
        if (s < 0 || s > total) continue;
        let i = 0;
        while (s > seg[i]) s -= seg[i++];
        const a = RIDGE[i], b = RIDGE[i + 1], k = s / seg[i];
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        px(x, y, n < 6 ? "#ffffff" : "#fff0c4");
        px(x, y + 1, n < 6 ? "#fff6d8" : "#efc88c");
      }
    });

    // 麓の岩と乾いた草
    for (const [x, y, rx, ry, ramp] of [[12, 57, 6, 4.2, BROWN], [20, 59, 4, 3, GREY], [44, 58, 7, 4.5, GREY], [54, 59, 5, 3.6, BROWN], [33, 60, 3.4, 2.4, BROWN]]) {
      part(() => {
        ball(x, y, rx, ry, ramp.slice(1, 6));
        line(x, y - 1, x + 1, y + 2, ramp[1]);
      }, EDGE);
    }
    tuft(27, 58, t);
    tuft(50, 60, t + 2);
    tuft(10, 59, t + 4);

    // 砂ぼこり
    for (const [phase, x0, y0] of [[0, 30, 55], [16, 38, 51], [32, 10, 48], [24, 46, 33]]) {
      const k = (f + phase) % 48;
      if (k >= 34) continue;
      const x = x0 + Math.round(k * 0.45), y = y0 - Math.round(k * 0.12 + Math.sin(k * 0.3));
      part(() => {
        const r = k < 8 ? 1.2 : k < 24 ? 2.2 : 1;
        ball(x, y, r + 0.6, r, ["#c29a68", "#dcb884", "#f2d8a8"], 0.15);
        if (k > 4) ball(x - 3, y + 1, r * 0.6, r * 0.6, ["#c29a68", "#e8c890"], 0.1);
        if (k > 6) px(x - 6, y + 2, "#c29a68");
      });
    }
    twinkle(f, 14, 30, 9, "#ffe6b4", "#80503a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_rocky_mountain_16bit;
},
function(){
const terr_autumn_hill_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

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
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 紅葉の丘　12fps・48コマ
  const HILL = ["#66301a", "#8e441c", "#b76320", "#da8828", "#f3b03a", "#ffd660"];
  const RUST = ["#5c1c18", "#86261c", "#b23a20", "#d65826", "#ee7c30", "#ffa446"];
  const CRIMSON = ["#5a0d1c", "#881524", "#b92428", "#e2402c", "#fb6c34", "#ffa04c"];
  const GOLD = ["#8a4a0e", "#b86c10", "#de9416", "#f8bc22", "#ffdc48", "#fff28c"];
  const EDGE = "#2c1014";
  const crest = x => Math.round(57 - 21 * Math.pow(Math.max(0, 1 - Math.pow((x - 33) / 28, 2)), 0.6));

  // 葉の粒を混ぜた樹冠のかたまり
  function clump(cx, cy, r, ramp) {
    part(() => {
      for (let y = Math.floor(cy - r); y <= cy + r; y++) {
        for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
          const u = x - cx, v = y - cy, a = Math.atan2(v, u);
          const R = r * (1 + 0.09 * Math.sin(a * 9 + cx));
          const d = Math.hypot(u, v * 1.08) / R;
          if (d > 1) continue;
          const gx = ((Math.round(u) % 4) + 4) % 4, gy = ((Math.round(v + (Math.round(u) >> 2) * 2) % 4) + 4) % 4;
          let l = 0.5 - 0.3 * u / r - 0.38 * v / r;
          if (gy === 0 && gx < 3) l += 0.2;
          else if (gy === 2 && gx > 0) l -= 0.18;
          px(x, y, tone(ramp, l, x, y));
        }
      }
    }, ramp[0]);
  }

  function tree(x, base, cx, cy, r, ramp, sway, flutter) {
    part(() => {
      poly([[x - 4, base + 1], [x - 2, base - 5], [x - 2, cy + 2], [x + 2, cy + 2], [x + 3, base - 5], [x + 5, base + 1]], (i, j) => (i * 3 + (j >> 1)) % 7 === 0 ? "#4a2414" : i < x ? "#b0703a" : i < x + 2 ? "#8a502a" : "#613218");
      line(x, cy + r * 0.8, cx - r * 0.7 + sway, cy + 1, "#8a502a", 2);
      line(x, cy + r, cx + r * 0.6 + sway, cy + 2, "#613218", 2);
    }, EDGE);
    const s = cx + sway;
    clump(s + flutter, cy - r * 0.58, r * 0.66, ramp);
    clump(s - r * 0.72, cy + r * 0.18 + flutter, r * 0.64, ramp);
    clump(s + r * 0.72, cy + r * 0.16 - flutter, r * 0.64, ramp);
    clump(s - flutter * 0.5, cy + r * 0.04, r * 0.74, ramp);
  }

  function fallen(x, y, c, hi) {
    part(() => {
      px(x, y, c); px(x + 1, y, hi); px(x - 1, y, c); px(x, y - 1, hi); px(x + 1, y + 1, c);
    }, EDGE);
  }

  function scene(f, t) {
    part(() => poly([[6, 54], [61, 54], [58, 59], [50, 62], [18, 62], [9, 59]], (x, y) => {
      if ((x * 5 + y * 9) % 29 === 0) return "#dca468";
      return tone(["#3c1d16", "#5e301c", "#834622", "#a86330"], 0.82 - (y - 54) * 0.09 - (x - 34) * 0.006, x, y);
    }), "#1e0c0a");

    part(() => {
      for (let x = 5; x <= 62; x++) {
        const top = crest(x), bottom = 56 + (x % 6 < 3 ? 1 : 0);
        for (let y = Math.min(top, 55); y <= bottom; y++) {
          const depth = y - top;
          let l = 0.64 - (x - 33) * 0.008 - depth * 0.012;
          if (depth < 2) l += 0.26;
          const patch = Math.sin(x * 0.27 + y * 0.11) + Math.sin(y * 0.52 - x * 0.16);
          const tuft = (x * 7 + y * 13) % 19;
          if (tuft === 0 || ((x - 1) * 7 + (y + 1) * 13) % 19 === 0) l -= 0.22;
          px(x, y, tone(patch > 0.75 ? RUST : HILL, l, x, y));
        }
      }
    }, EDGE);

    // 木かげ
    part(() => {
      for (const [cx, cy, rx] of [[23, 45, 12], [46, 49, 9]]) {
        for (let y = cy - 3; y <= cy + 3; y++) {
          for (let x = cx - rx; x <= cx + rx; x++) {
            if (Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / 3, 2) <= 1 && y > crest(x) + 1) px(x, y, (x + y) % 2 ? "#8e441c" : "#66301a");
          }
        }
      }
    });

    tree(22, 44, 22, 22, 12.5, CRIMSON, Math.round(Math.sin(t)), Math.round(Math.sin(t * 2) * 0.7));
    tree(45, 48, 46, 29, 11, GOLD, Math.round(Math.sin(t - 1.4)), Math.round(Math.sin(t * 2 + 2) * 0.7));

    // 落ち葉
    for (const [x, y, red] of [[10, 52, 1], [17, 49, 0], [31, 46, 1], [34, 53, 0], [28, 55, 1], [39, 51, 1], [54, 52, 1], [58, 49, 0], [15, 55, 0], [49, 54, 1], [22, 52, 1]]) {
      fallen(x, y, red ? "#d8262a" : "#f0a018", red ? "#ff7040" : "#ffe04c");
    }

    // ひらひら舞う葉
    for (const [phase, x0, y0, y1, gold] of [[0, 14, 30, 54, 0], [13, 31, 24, 50, 0], [26, 38, 34, 55, 1], [37, 55, 32, 52, 1], [20, 10, 24, 50, 0], [44, 27, 32, 56, 0]]) {
      const k = (f + phase) % 48, p = k / 48;
      const x = Math.round(x0 + Math.sin(p * Math.PI * 4 + phase) * 4), y = Math.round(y0 + (y1 - y0) * p);
      const flip = Math.floor(k / 3) % 4;
      const c = gold ? "#ffc41e" : "#ee2e2a", hi = gold ? "#fff28c" : "#ff8a4c";
      part(() => {
        px(x, y, hi);
        if (flip === 0) { px(x - 1, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y - 1, hi); }
        else if (flip === 1) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x, y + 1, c); }
        else if (flip === 2) { px(x, y - 1, c); px(x, y + 1, c); px(x + 1, y, hi); px(x - 1, y + 1, c); }
        else { px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x - 1, y, c); }
      }, EDGE);
    }

    twinkle(f, 10, 17, 13, "#ffdc48", "#881524", 2);
    twinkle(f, 34, 50, 22, "#fff28c", null, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_autumn_hill_16bit;
}
]);
