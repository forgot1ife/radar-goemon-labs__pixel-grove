window.pixelBatch("8741-16bit",[
function(){
const sci_sea_urchin_cleavage_16bit = (() => {
  // 球体が二・四・八へ割れるウニ卵の初期発生　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const YOLK = ["#b4601c", "#d8862a", "#f0aa3c", "#ffcc5c", "#ffe690", "#fff8d0"];
  const BACK = ["#8a421a", "#aa5c20", "#cc7c2a", "#e49c3c", "#f4bc5c"];

  // 各段階の細胞 [x, y, 半径, 親番号, 奥かどうか]
  const STAGE = [
    [[34, 34, 17, 0, 0]],
    [[23, 34, 12.5, 0, 0], [45, 34, 12.5, 0, 0]],
    [[24.5, 24.5, 10.5, 0, 0], [43.5, 24.5, 10.5, 1, 0], [24.5, 43.5, 10.5, 0, 0], [43.5, 43.5, 10.5, 1, 0]],
    [[22, 21, 8, 0, 1], [39, 21, 8, 1, 1], [22, 38, 8, 2, 1], [39, 38, 8, 3, 1],
      [29, 29, 8.5, 0, 0], [46, 29, 8.5, 1, 0], [29, 46, 8.5, 2, 0], [46, 46, 8.5, 3, 0]]
  ];
  function cell(x, y, r, back, t, i) {
    const wob = Math.sin(t * Math.PI / 12 + i * 1.7) * 0.25;
    part(() => oval(x, y, r + wob, r - wob, ball(x, y, r + 1.5, r + 1.5, back ? BACK : YOLK, 0.9)), "#6a2c14");
    const nr = Math.max(1.4, r * 0.27);
    oval(x + 1, y + 1, nr, nr, back ? BACK[1] : YOLK[1]);
    oval(x + 1, y + 1, nr - 1, nr - 1, back ? BACK[0] : YOLK[0]);
    px(x, y, back ? BACK[3] : YOLK[4]);
    const hx = Math.round(x - r * 0.45), hy = Math.round(y - r * 0.5);
    if (!back) { rect(hx, hy, r > 9 ? 3 : 2, 2, YOLK[5]); px(hx, hy, "#ffffff"); }
    for (let k = 0; k < Math.floor(r / 2); k++) {
      const a = k * 2.4 + i;
      px(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, back ? BACK[1] : YOLK[2]);
    }
  }
  function art(tick) {
    const t = (tick + 30) % 48;
    const st = Math.floor(t / 12), a = t % 12;
    // 受精膜
    part(() => {
      for (let y = 4; y <= 64; y++) {
        for (let x = 4; x <= 64; x++) {
          const d = Math.hypot(x - 34, y - 34);
          if (d > 28.4 || d < 25.6) continue;
          const lit = x + y < 58;
          px(x, y, d > 27.2 ? (lit ? "#e8fbff" : "#86bcd8") : (lit ? "#b8e4f4" : "#5c94bc"));
        }
      }
    }, "#24486c");
    for (let i = 0; i < 26; i++) {
      const ang = i * 0.97, r = 23.2 + (i % 3) * 0.6;
      px(34 + Math.cos(ang) * r, 34 + Math.sin(ang) * r, i % 2 ? "#8cc4e0" : "#d8f2ff");
    }
    // 分裂（最後は一つに戻る）
    const cells = STAGE[st], prev = STAGE[(st + 3) % 4];
    if (a < 6) {
      const k = a / 6, e = k * k * (3 - 2 * k);
      if (st === 0) {
        prev.forEach(([x, y, r, , back], i) => cell(x + (34 - x) * e, y + (34 - y) * e, r + (17 - r) * e * e, back && e < 0.6, t, i));
      } else {
        cells.forEach(([x, y, r, p, back], i) => {
          const [qx, qy, qr] = prev[p];
          cell(qx + (x - qx) * e, qy + (y - qy) * e, qr + (r - qr) * e, back, t, i);
        });
      }
    } else {
      // 次の分裂の前にくびれる
      cells.forEach(([x, y, r, , back], i) => cell(x, y, r, back, t, i));
      if (st < 3 && a >= 9) {
        const d = a - 8;
        cells.forEach(([x, y, r]) => {
          for (let k = 0; k < d; k++) {
            if (st === 0 || st === 2) {
              rect(x - (d - k > 2 ? 1 : 0), y - r + 1 + k, 2, 1, "#8a421a");
              rect(x - (d - k > 2 ? 1 : 0), y + r - 1 - k, 2, 1, "#8a421a");
            } else {
              rect(x - r + 1 + k, y, 1, 2, "#8a421a");
              rect(x + r - 1 - k, y, 1, 2, "#8a421a");
            }
          }
        });
      }
    }
    const s = t * Math.PI / 24;
    px(34 + Math.cos(s) * 27, 34 + Math.sin(s) * 27, "#ffffff");
    star(34 + Math.cos(s) * 27, 34 + Math.sin(s) * 27, 2, "#e8fbff", "#24486c");
    star(12, 54, 4 * pulse(t, 6, 12, 16, 24));
    star(57, 13, 3.4 * pulse(t, 30, 35, 39, 46), "#bfe8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_sea_urchin_cleavage_16bit;
},
function(){
const terr_lava_hornito_chimney_16bit = (() => {
  // 溶岩原に立つ小さな煙突状の噴気岩丘　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BAS = ["#171220", "#2a2332", "#413847", "#5d5260", "#81737c"];
  const LAVA = ["#8a1414", "#d22c14", "#ff6a14", "#ffb020", "#ffec80"];
  const SMK = ["#8c87a4", "#b4b0c8", "#dcdaea", "#ffffff"];

  function lump(x, y, rx, ry) {
    part(() => oval(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, BAS, 1.1)), "#0c0810");
    px(x - rx * 0.45, y - ry * 0.55, BAS[4]); px(x - rx * 0.45 + 1, y - ry * 0.55, BAS[4]);
  }
  function art(t) {
    const glow = wave(t, 16);
    // 白い噴気
    for (let i = 0; i < 5; i++) {
      const a = (t + i * 48 / 5) % 48;
      const y = 25 - a * 0.42, x = 34 + Math.sin(a / 7 + 0.4) * 4 + a * 0.12;
      const r = a < 30 ? 2 + a * 0.11 : Math.max(1, 5.3 - (a - 30) * 0.24);
      part(() => oval(x, y, r, r * 0.85, ball(x, y, r + 1, r + 1, SMK, 0.8)), "#4a4568");
    }
    // 溶岩台地
    part(() => {
      poly([[5, 55], [9, 49], [15, 51], [20, 47], [28, 49], [40, 48], [48, 45], [53, 50], [59, 49], [63, 56], [61, 62], [7, 62]], vgrad(46, 62, [BAS[3], BAS[2], BAS[1], BAS[0]]));
      poly([[10, 50], [15, 52], [20, 48], [25, 50], [18, 54]], BAS[3]);
      poly([[43, 49], [48, 46], [52, 50], [47, 52]], BAS[3]);
    }, "#0c0810");
    for (const [x, y] of [[9, 55], [14, 58], [52, 55], [57, 58], [24, 60], [44, 60], [12, 52], [55, 52]]) {
      px(x, y, BAS[4]); px(x + 1, y, BAS[0]); px(x, y + 1, BAS[0]);
    }
    // 赤く光る割れ目
    const cracks = [[[8, 57], [13, 55], [17, 57], [22, 55], [24, 57]], [[44, 56], [49, 58], [53, 56], [60, 57]], [[28, 61], [31, 57], [38, 58], [41, 61]]];
    cracks.forEach((p, i) => {
      const hot = Math.round(glow + i) % 2 === 0;
      path(p.map(([x, y]) => [x, y + 1]), LAVA[0]);
      path(p, hot ? LAVA[2] : LAVA[1]);
      const q = p[1 + ((t >> 3) + i) % (p.length - 2)];
      px(q[0], q[1], LAVA[4]); px(q[0] + 1, q[1], LAVA[3]);
    });
    // 積み重なった岩丘
    lump(22, 51, 7, 5); lump(47, 51, 7, 5);
    lump(29, 50, 9, 6); lump(40, 50, 9, 6);
    lump(27, 44, 7, 5); lump(42, 45, 7, 5); lump(34, 46, 8, 6);
    lump(31, 39, 7, 5); lump(39, 40, 6.5, 5);
    lump(30, 34, 6, 4.5); lump(38, 34, 6, 4.5);
    lump(33, 31, 5, 4); lump(37, 29, 4.5, 3.5);
    // 垂れた溶岩
    const d = (t % 24) / 24;
    path([[37, 29], [39, 33], [38, 37], [41, 41], [40, 45]], LAVA[1]);
    path([[38, 29], [40, 33], [39, 36]], LAVA[2]);
    const dp = [[37, 29], [39, 33], [38, 37], [41, 41], [40, 45]];
    const seg = Math.min(3, Math.floor(d * 4)), f = d * 4 - seg;
    rect(Math.round(dp[seg][0] + (dp[seg + 1][0] - dp[seg][0]) * f), Math.round(dp[seg][1] + (dp[seg + 1][1] - dp[seg][1]) * f), 2, 2, LAVA[4]);
    // 火口
    part(() => oval(34, 27, 8, 3.5, ball(34, 27, 9, 4.5, BAS)), "#0c0810");
    oval(34, 27, 5.5, 2, LAVA[1]);
    oval(34, 27.5, 4, 1.2, glow > 0 ? LAVA[3] : LAVA[2]);
    rect(32 + (glow > 0.5 ? 1 : 0), 27, 3, 1, LAVA[4]);
    for (let x = 30; x <= 38; x += 2) px(x, 30, LAVA[glow > 0 ? 2 : 1]);
    // 飛び散る火の粒
    for (let i = 0; i < 4; i++) {
      const a = (t + i * 12) % 24;
      if (a > 16) continue;
      const dir = i % 2 ? 1 : -1;
      const x = 34 + dir * (3 + a * (0.6 + i * 0.12)), y = 25 - a * 2.1 + a * a * 0.14;
      part(() => { rect(x, y, 2, 2, a < 8 ? LAVA[3] : LAVA[2]); if (a < 8) px(x, y, LAVA[4]); }, "#5a0c10");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_lava_hornito_chimney_16bit;
},
function(){
const bg_venice_bookshop_gondola_16bit = (() => {
  // 古い本が山積みになった運河沿い書店の小景　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const BRICK = ["#6e2c28", "#964030", "#b8583c", "#d47a50"];
  const WOOD = ["#1c0e14", "#331a1c", "#542c22", "#80482c", "#b07040"];
  const BOOKS = [["#8a1c34", "#d0384c", "#ff8078"], ["#1c3c7c", "#356ac0", "#76aaf0"], ["#1c5c3c", "#2e9860", "#70d494"], ["#94601c", "#d89a2c", "#ffd470"], ["#502a6c", "#8450a8", "#bc88dc"], ["#8a8474", "#d8ceb4", "#fff6de"]];

  function book(x, y, w, h, c) {
    const [d, m, l] = BOOKS[c];
    part(() => {
      rect(x, y, w, h, m);
      rect(x, y, w, 1, l);
      rect(x, y + h - 1, w, 1, d);
      if (w > h) { rect(x + 2, y, 1, h, "#ffd86a"); rect(x + w - 2, y + 1, 2, h - 2, "#f4ead0"); }
      else { rect(x, y + 2, w, 1, "#ffd86a"); rect(x + w - 1, y, 1, h, d); }
    }, "#21101c");
  }
  function art(t) {
    // レンガ壁
    part(() => {
      poly([[5, 12], [12, 6], [56, 6], [63, 12], [63, 52], [5, 52]], (x, y) => {
        const row = Math.floor(y / 4), off = (row % 2) * 4;
        if (y % 4 === 0 || (x + off) % 8 === 0) return "#d8b898";
        const n = (Math.floor((x + off) / 8) * 7 + row * 3) % 3;
        return (y % 4 === 1 ? [BRICK[2], BRICK[3], BRICK[2]] : [BRICK[1], BRICK[2], BRICK[0]])[n];
      });
    }, "#3a1418");
    // 運河へ開くアーチ扉
    part(() => {
      oval(34, 24, 15, 14, "#e8d4b0");
      rect(19, 24, 31, 22, tube(16, 52, ["#b89c7c", "#d8c09c", "#f0e0c0"]));
    }, "#3a1418");
    const inside = (x, y) => (y >= 24 ? x >= 22 && x <= 46 : ((x - 34) / 12.5) ** 2 + ((y - 24) / 11.5) ** 2 <= 1) && y <= 45;
    for (let y = 11; y <= 45; y++) {
      for (let x = 20; x <= 48; x++) {
        if (!inside(x, y)) continue;
        let c = pick(["#6cc0f0", "#9cdcfa", "#d0f2ff"], (y - 12) / 22, x, y, 1);
        if (y > 33) {
          c = pick(["#2c78ac", "#236090", "#1a4874"], (y - 34) / 12, x, y, 1);
          if (y % 3 === 0 && (x * 2 + y * 3 + Math.floor(t / 3) * 2) % 16 < 4) c = "#c8f4ff";
        }
        px(x, y, c);
      }
    }
    // 対岸の建物
    part(() => {
      rect(23, 23, 8, 10, "#e8945c"); rect(31, 19, 7, 14, "#f0c878"); rect(38, 25, 8, 8, "#d87878");
      rect(22, 33, 25, 1, "#8a6a60");
    }, null);
    for (const [x, y] of [[25, 25], [28, 25], [25, 29], [28, 29], [33, 22], [35, 22], [33, 27], [35, 27], [40, 27], [43, 27]]) rect(x, y, 1, 2, "#3c4c70");
    poly([[30, 19], [34, 15], [38, 19]], "#b04838");
    poly([[22, 23], [26, 20], [31, 23]], "#c05a3c");
    const gx = 24 + Math.round(wave(t, 48) * 2);
    path([[gx, 13 + 4], [gx + 2, 18], [gx + 4, 17]], "#ffffff");
    // 窓辺の灯り
    for (const x of [11, 57]) {
      part(() => poly([[x - 3, 20], [x, 17], [x + 3, 20], [x + 3, 30], [x - 3, 30]], vgrad(17, 30, ["#fff0a0", "#ffcc50", "#e89028"])), "#3a1418");
      line(x, 18, x, 29, "#7a3a20"); line(x - 2, 24, x + 2, 24, "#7a3a20");
    }
    // 水路
    part(() => {
      rect(5, 46, 59, 17, (x, y) => {
        let c = pick(["#3c94c4", "#2a74a8", "#1c5488", "#143c68"], (y - 46) / 17, x, y, 1);
        if (y % 3 === 1 && (x + y * 5 + Math.floor(t / 2) * (y % 2 ? 1 : -1) + 480) % 12 < 4) c = y < 55 ? "#a8e8f8" : "#5cb4dc";
        return c;
      });
    }, "#0c2240");
    const b = Math.round(wave(t, 24));
    // 舟に積んだ本
    book(15, 36 + b, 5, 14, 1); book(20, 39 + b, 4, 11, 3); book(24, 34 + b, 5, 16, 0);
    book(29, 44 + b, 13, 4, 2); book(30, 40 + b, 11, 4, 5); book(29, 36 + b, 12, 4, 4); book(31, 32 + b, 9, 4, 0);
    book(42, 38 + b, 4, 12, 2); book(46, 41 + b, 5, 9, 4); book(51, 43 + b, 4, 7, 3);
    // ゴンドラ
    part(() => {
      poly([[5, 40 + b], [9, 40 + b], [12, 47 + b], [20, 49 + b], [48, 49 + b], [57, 45 + b], [61, 35 + b], [63, 36 + b], [61, 49 + b], [53, 57 + b], [18, 58 + b], [9, 53 + b]], vgrad(46 + b, 58 + b, [WOOD[3], WOOD[2], WOOD[2], WOOD[1], WOOD[0]]));
    }, "#0c0408");
    path([[11, 47 + b], [20, 49 + b], [48, 49 + b], [57, 45 + b]], WOOD[4]);
    path([[12, 52 + b], [20, 54 + b], [49, 54 + b], [56, 50 + b]], "#e0a840");
    rect(60, 37 + b, 3, 1, "#d8e0f0"); rect(60, 40 + b, 2, 1, "#d8e0f0"); rect(60, 43 + b, 2, 1, "#d8e0f0");
    // 開いた本とめくれる頁
    const u = pulse(t, 8, 20, 24, 36);
    part(() => {
      poly([[28, 30 + b], [35, 31 + b], [42, 30 + b], [42, 32 + b], [35, 33 + b], [28, 32 + b]], "#c84050");
      poly([[29, 28 + b], [34, 28 + b], [35, 31 + b], [29, 30 + b]], "#fff8e4");
      poly([[35, 31 + b], [36, 28 + b], [41, 28 + b], [41, 30 + b]], "#f0e6cc");
    }, "#3a1c20");
    if (u > 0) {
      const a = Math.PI * (0.1 + 0.8 * (t < 22 ? u * 0.5 : 1 - u * 0.5));
      part(() => poly([[35, 31 + b], [35 + Math.cos(a) * 7, 31 + b - Math.sin(a) * 8], [35 + Math.cos(a) * 6, 28 + b - Math.sin(a) * 8]], "#ffffff"), "#6a5468");
    }
    // 舞う紙片
    const p = (t + 8) % 48;
    if (p < 34) {
      const x = 42 + p * 0.38, y = 27 - p * 0.45 + Math.sin(p / 4) * 2;
      part(() => poly([[x, y], [x + 3, y - 1 + (p % 8 < 4 ? 1 : -1)], [x + 3, y + 2], [x, y + 3]], "#fff8e4"), "#5a4050");
    }
    star(19, 56, 2.6 * pulse(t, 0, 4, 7, 12), "#c8f4ff", "#1c5488");
    star(50, 60, 2.4 * pulse(t, 20, 24, 27, 32), "#c8f4ff", "#1c5488");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_venice_bookshop_gondola_16bit;
},
function(){
const sport_kendo_shinai_bag_16bit = (() => {
  // 藍染めに桜紋が映える剣道の竹刀袋　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const INDIGO = ["#0f1438", "#1a2456", "#283a7c", "#3c58a4", "#5c80c8"];
  const LEATHER = ["#96684a", "#c09470", "#e4c29c", "#fbe6c8"];
  const CORD = ["#7a0c24", "#b4182c", "#e8383c", "#ff8874"];
  const BAMBOO = ["#8a5c20", "#b88a34", "#e0b650", "#f8da7c"];

  // 斜めに立つ袋の中心線
  const cx = (y) => 39 - (y - 20) * 0.2;
  function handle(x0, y0, x1, y1) {
    part(() => cap(x0, y0, x1, y1, 2.5, 2.5, LEATHER), "#3c2014");
    const dx = x1 - x0, dy = y1 - y0;
    for (const u of [0.22, 0.36]) {
      const x = x0 + dx * u, y = y0 + dy * u;
      line(x - 2, y, x + 2, y + 1, LEATHER[0]);
    }
    part(() => cap(x0 - 0.5, y0, x0 + dx * 0.08, y0 + dy * 0.08, 2.9, 2.9, LEATHER), "#3c2014");
    px(x0 - 1, y0 - 1, "#ffffff");
    part(() => oval(x0 + dx * 0.52, y0 + dy * 0.52, 4.2, 2, ball(x0 + dx * 0.52, y0 + dy * 0.52, 5, 2.6, BAMBOO)), "#3c2014");
  }
  function sakura(x, y, r) {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 0.4;
      oval(x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, "#ffb0c4");
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 0.4;
      px(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), INDIGO[1]);
      px(x + Math.cos(a) * r, y + Math.sin(a) * r, "#ffe4ec");
    }
    oval(x, y, 1.4, 1.4, "#e85a84"); px(x, y, "#ffe45c");
  }
  function art(t) {
    const sway = wave(t, 48) * 2.6;
    handle(40, 4, 38, 30);
    handle(48, 8, 40, 32);
    // 袋の本体
    part(() => {
      for (let y = 21; y <= 62; y++) {
        const half = y > 59 ? 6.5 - (y - 59) : 6.5;
        const c = cx(y);
        for (let x = Math.round(c - half); x <= Math.round(c + half); x++) {
          const q = (x - c) / 7;
          let col = pick(INDIGO, Math.max(0, Math.cos((q + 0.4) * 1.25)), x, y, 0.8);
          if ((x * 3 + y) % 7 === 0 && q > -0.6) col = INDIGO[1];
          px(x, y, col);
        }
      }
    }, "#070a1e");
    path([[cx(34) - 4, 34], [cx(58) - 4, 58]], INDIGO[4]);
    path([[cx(48) + 3, 48], [cx(60) + 2, 60]], INDIGO[0]);
    sakura(Math.round(cx(49)), 49, 2.6);
    path([[cx(56) - 5, 57], [cx(56) + 5, 55]], "#e8d490");
    // 折り返しの口
    part(() => {
      poly([[cx(23) - 8, 24], [cx(23) - 3, 22], [cx(23) + 8, 25], [cx(31) + 8, 31], [cx(36) + 1, 36], [cx(32) - 8, 30]], (x, y) => pick(INDIGO, 0.9 - (x - 30) / 24 - (y - 22) / 40, x, y, 0.9));
    }, "#070a1e");
    path([[cx(30) - 7, 28], [cx(34) + 1, 34], [cx(29) + 7, 29]], "#e8d490");
    line(cx(24) - 7, 25, cx(23) - 3, 23, INDIGO[4]);
    // 組み紐の結び
    part(() => {
      for (let y = 36; y <= 39; y++) {
        const c = cx(y);
        for (let x = Math.round(c - 8); x <= Math.round(c + 8); x++) {
          const tw = (x + y * 2) % 4;
          px(x, y + Math.round((x - c) * -0.12), y === 36 ? CORD[tw < 2 ? 3 : 2] : CORD[tw < 2 ? 2 : 1]);
        }
      }
    }, "#3a0410");
    const kx = Math.round(cx(38)) - 3, ky = 38;
    const tassel = (ox, len, ph, k) => {
      const ex = ox + sway * k + wave(t, 24, ph), ey = ky + len;
      part(() => {
        cap(kx, ky, (kx + ox) / 2 + sway * k * 0.3, ky + len * 0.5, 1, 1, CORD);
        cap((kx + ox) / 2 + sway * k * 0.3, ky + len * 0.5, ex, ey, 1, 1, CORD);
      }, "#3a0410");
      part(() => {
        poly([[ex - 1, ey], [ex + 2, ey], [ex + 3 + sway * 0.3, ey + 8], [ex - 2 + sway * 0.3, ey + 8]], tube(ex - 3, ex + 5, CORD));
        rect(ex - 1, ey, 3, 2, "#ffd45a");
      }, "#3a0410");
      for (const u of [-1, 1]) line(ex + u, ey + 4, ex + u + sway * 0.25, ey + 8, CORD[1]);
    };
    tassel(kx - 11, 9, 0, 1);
    tassel(kx - 5, 13, 1.4, 1.3);
    part(() => {
      oval(kx - 4, ky - 1, 3.5, 2.5, ball(kx - 4, ky - 1, 4, 3, CORD));
      oval(kx + 3, ky - 2, 3.5, 2.5, ball(kx + 3, ky - 2, 4, 3, CORD));
    }, "#3a0410");
    px(kx - 4, ky - 1, "#3a0410"); px(kx + 3, ky - 2, "#3a0410");
    part(() => oval(kx, ky, 2.4, 2.4, ball(kx, ky, 3, 3, CORD)), "#3a0410");
    star(52, 46, 3.6 * pulse(t, 10, 15, 19, 26), "#ffc0d4");
    star(20, 14, 4 * pulse(t, 28, 33, 37, 45));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_kendo_shinai_bag_16bit;
},
function(){
const cloth_mexican_charro_jacket_16bit = (() => {
  // 銀の飾りボタンが並ぶ黒の短丈マリアッチ上着　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const BLK = ["#15101c", "#221c2e", "#342d44", "#4c4461", "#6c6484"];
  const SILVER = ["#5c6280", "#98a2bc", "#d4dcec", "#ffffff"];
  const RED = ["#7a1020", "#b81c30", "#e8404a", "#ff8a80"];
  const THREAD = ["#f8f6ff", "#b8b4d0"];

  function button(x, y, on) {
    x = Math.round(x); y = Math.round(y);
    part(() => { oval(x, y, 1.6, 1.6, SILVER[2]); px(x + 1, y + 1, SILVER[0]); px(x + 1, y, SILVER[1]); px(x - 1, y - 1, SILVER[3]); }, "#0a0610");
    if (on) star(x, y, 3, "#e8f4ff", "#4a5478");
  }
  function scroll(x, y, dir) {
    const pts = [[0, 0], [1, -1], [2, -1], [3, 0], [3, 1], [2, 2], [1, 1]];
    for (const [u, v] of pts) px(x + u * dir, y + v, THREAD[0]);
    px(x - dir, y + 1, THREAD[1]); px(x - dir, y + 3, THREAD[0]); px(x, y + 4, THREAD[1]); px(x + 2 * dir, y - 3, THREAD[1]);
  }
  function art(t) {
    const sw = wave(t, 24);
    const bob = Math.round(wave(t, 12) * 0.6);
    shear = (y) => Math.round(sw * Math.max(0, y - 14) / 22);
    const flash = Math.floor(t / 4);
    // 内側のシャツ
    part(() => poly([[25, 10], [43, 10], [42, 46], [26, 46]], tube(20, 48, ["#a8a8c4", "#d0d0e4", "#f0f0fa", "#ffffff"])), "#1c1830");
    for (let y = 24; y <= 42; y += 6) { px(34, y, "#8a88a8"); line(31, y - 2, 31, y + 2, "#d0d0e4"); line(37, y - 2, 37, y + 2, "#d0d0e4"); }
    // 袖
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      const a = Math.round(sw * s * 1.2);
      part(() => {
        poly([[X(12), 12], [X(19), 15], [X(23), 24], [X(27) + a, 50 + bob], [X(17) + a, 53 + bob], [X(14), 32], [X(10), 22]], (x, y) => pick(BLK, (s < 0 ? 0.85 : 0.6) - Math.abs(x - X(20)) / 18 - (y - 12) / 130, x, y, 0.8));
      }, "#08040e");
      line(X(18), 17, X(22), 25, s < 0 ? BLK[4] : BLK[3]);
      line(X(16), 33, X(19), 38, BLK[0]);
      // 手
      part(() => oval(X(23) + a, 56 + bob, 3, 3.5, ball(X(23) + a, 56 + bob, 4, 4.5, ["#a5583c", "#cc7c54", "#eaa577", "#ffcb9c"])), "#3c1810");
      // 袖口の刺繍と銀ボタン
      line(X(26) + a, 46 + bob, X(16) + a, 49 + bob, THREAD[0]);
      line(X(27) + a, 51 + bob, X(17) + a, 54 + bob, THREAD[1]);
      scroll(X(22) + a, 40 + bob, s);
      for (let i = 0; i < 4; i++) button(X(25 - i * 0.9) + a, 37 + i * 4 + bob, flash === (s < 0 ? 1 : 7) && i === 1);
    }
    // 身頃
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        poly([[X(5), 9], [X(13), 11], [X(16), 15], [X(13), 27], [X(14), 44], [X(4), 46], [X(3), 30]], (x, y) => pick(BLK, (s < 0 ? 0.82 : 0.58) - Math.abs(x - X(10)) / 24 - (y - 10) / 110, x, y, 0.8));
      }, "#08040e");
      // 襟
      part(() => poly([[X(4), 8], [X(8), 9], [X(11), 19], [X(7), 18], [X(8), 22], [X(3), 30]], vgrad(8, 30, [BLK[4], BLK[3], BLK[2]])), "#08040e");
      path([[X(8), 10], [X(10), 18], [X(7), 19], [X(7), 22], [X(4), 28]], THREAD[0]);
      // 縁の刺繍
      path([[X(4), 31], [X(4), 44], [X(13), 42]], THREAD[0]);
      scroll(X(8), 37, s);
      scroll(X(9), 23, s);
      for (let i = 0; i < 4; i++) button(X(6), 29 + i * 4.4, flash % 8 === i * 2 + (s < 0 ? 0 : 1));
      button(X(12), 14, false);
    }
    // 襟元の赤い蝶結び
    const w = Math.round(wave(t, 24, 1) * 1.2);
    part(() => {
      poly([[34, 13], [27, 9], [27, 17]], vgrad(9, 17, [RED[2], RED[1], RED[0]]));
      poly([[34, 13], [41, 9], [41, 17]], vgrad(9, 17, [RED[2], RED[1], RED[0]]));
      cap(33, 15, 30 - w, 24, 1.2, 1.8, RED);
      cap(35, 15, 38 - w, 25, 1.2, 1.8, RED);
    }, "#3a0410");
    part(() => oval(34, 13, 2.4, 2.4, ball(34, 13, 3, 3, RED)), "#3a0410");
    px(29, 11, RED[3]); px(39, 11, RED[3]);
    shear = null;
    star(10, 12, 3.4 * pulse(t, 16, 21, 24, 31));
    star(58, 16, 4 * pulse(t, 32, 37, 40, 47), "#e8f4ff", "#4a5478");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_mexican_charro_jacket_16bit;
},
function(){
const drink_spanish_clara_lemon_beer_16bit = (() => {
  // ビールとレモン炭酸を半々で割る涼やか杯　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function bar(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const BEER = ["#c87410", "#e8981c", "#f8bc2c", "#ffd84c", "#ffee8c"];
  const FOAM = ["#c8b898", "#e8dcc0", "#fbf4e2", "#ffffff"];
  const GLASS = ["#4a7090", "#7cacc8", "#b8dcec", "#eafaff"];
  const LEMON = ["#c88c08", "#f0c018", "#ffe640", "#fff8a8"];

  // チューリップ形の半幅
  const prof = [[14, 15], [19, 13.5], [24, 14.5], [30, 17], [35, 16], [40, 12], [43, 8], [45, 3]];
  function half(y) {
    for (let i = 1; i < prof.length; i++) {
      if (y <= prof[i][0]) return prof[i - 1][1] + (prof[i][1] - prof[i - 1][1]) * (y - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]);
    }
    return 3;
  }
  function art(t) {
    const bounce = wave(t, 24);
    // 脚と台
    part(() => {
      poly([[31, 44], [35, 44], [34, 50], [35, 58], [31, 58], [32, 50]], tube(30, 37, GLASS));
      oval(33, 59, 12, 2.6, bar(55, 64, GLASS));
    }, "#1c3450");
    line(25, 58, 33, 57, "#ffffff");
    // 杯の胴
    part(() => {
      for (let y = 14; y <= 45; y++) {
        const w = half(y);
        for (let x = Math.round(33 - w); x <= Math.round(33 + w); x++) {
          const q = (x - 33) / (w + 0.5);
          let c = Math.abs(q) > 0.84 ? (q < 0 ? GLASS[3] : GLASS[1]) : pick(BEER, Math.max(0, Math.cos((q + 0.3) * 1.3)) * 0.85 + (y - 20) / 160, x, y, 0.8);
          if (y > 43) c = q < 0 ? GLASS[2] : GLASS[1];
          px(x, y, c);
        }
      }
    }, "#1c3450");
    // 立ち昇る泡
    for (let i = 0; i < 13; i++) {
      const sp = i % 3 === 0 ? 24 : 16;
      const a = (t + i * 7) % sp;
      const y = Math.round(42 - a * 22 / sp);
      const x = Math.round(33 + ((i * 11) % 19 - 9) * Math.min(1, 0.45 + a / sp) + Math.sin(a * 0.9 + i) * 0.8);
      if (i % 4 === 0) { rect(x, y, 2, 2, "#fff6b8"); px(x, y, "#ffffff"); px(x + 1, y + 1, BEER[1]); }
      else px(x, y, "#fff8c8");
    }
    // 艶
    path([[22, 24], [20, 30], [21, 35], [24, 39]], "#ffffff");
    path([[23, 24], [21, 29]], "#fff8c8");
    path([[44, 28], [44, 34], [41, 39]], "#ffee8c");
    // 泡冠
    const h = Math.round(bounce * 1.5);
    part(() => {
      const puffs = [[23, 16 - h * 0.4, 6], [31, 12 - h, 7.5], [40, 14 - h * 0.7, 6.5], [27, 14 - h * 0.7, 6], [44, 17, 4], [36, 16, 6]];
      for (const [x, y, r] of puffs) oval(x, y, r, r * 0.82, ball(x, y, r + 2, r + 1.5, FOAM, 0.9));
      rect(18, 17, 31, 6, vgrad(16, 23, [FOAM[2], FOAM[2], FOAM[1]]));
    }, "#6a5438");
    for (const [x, y] of [[22, 19], [27, 15], [35, 19], [41, 18], [30, 21], [45, 20]]) { px(x, y - h * 0.3, FOAM[0]); px(x, y - h * 0.3 - 1, FOAM[3]); }
    const drip = t % 48;
    part(() => cap(21, 21, 21, 24 + Math.min(4, drip / 8), 1.2, 1.6, FOAM), "#6a5438");
    // 縁のレモン
    part(() => {
      for (let y = 5; y <= 27; y++) {
        for (let x = 40; x <= 62; x++) {
          const dx = x - 49, dy = y - 17, d = Math.hypot(dx, dy);
          if (d > 10.5 || dx * 0.7 - dy * 0.7 < -2) continue;
          let c = d > 8.6 ? (dx + dy < 0 ? LEMON[2] : LEMON[1]) : d > 7.2 ? "#fffbe0" : LEMON[2];
          if (d <= 7.2) {
            const a = Math.atan2(dy, dx);
            if (Math.abs(((a * 8 / Math.PI) % 2 + 2) % 2 - 1) > 0.76 || d < 1.5) c = "#fffbe0";
            else if (d > 4.5 && (x + y) % 3 === 0) c = LEMON[3];
          }
          px(x, y, c);
        }
      }
    }, "#7a4a08");
    // 飛ぶ泡
    for (let i = 0; i < 3; i++) {
      const a = (t + i * 16) % 48;
      if (a < 14) {
        const x = 16 + i * 9 - a * 0.2, y = 9 - a * 0.25;
        part(() => rect(x, y, 2, 2, FOAM[3]), "#8a7454");
      }
    }
    star(14, 30, 4 * pulse(t, 8, 13, 17, 24), "#bfe8ff", "#2c5488");
    star(52, 36, 3.4 * pulse(t, 28, 33, 37, 45));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_spanish_clara_lemon_beer_16bit;
},
function(){
const toy_rubber_band_paddle_boat_16bit = (() => {
  // 輪ゴムのねじれで進む木製外輪お風呂ボート　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const WOOD = ["#7a3c18", "#a85c24", "#d08434", "#eeac54", "#ffd488"];
  const BAND = ["#c88a08", "#ffd21f", "#fff38c"];
  const RED = ["#8a1424", "#c8283a", "#f05048", "#ff9a88"];
  const SEA = ["#1c4c8c", "#2a74b8", "#42a4dc", "#90daf4", "#f0fdff"];

  function art(t) {
    const b = Math.round(wave(t, 16) * 1.2);
    // 帆柱と旗
    part(() => cap(40, 10 + b, 40, 34 + b, 1.3, 1.3, WOOD), "#3a180c");
    part(() => {
      for (let x = 22; x <= 38; x++) {
        const k = (38 - x) / 16;
        const dy = Math.round(Math.sin(k * 5 - t * Math.PI / 6) * 2 * k);
        for (let y = Math.round(11 + k * 4); y <= Math.round(23 - k * 4); y++) px(x, y + dy + b, (y - 11) % 5 < 2 ? "#ffffff" : RED[x % 7 < 3 ? 2 : 1]);
      }
    }, "#3a0814");
    part(() => oval(40, 9 + b, 2, 2, ball(40, 9 + b, 2.5, 2.5, BAND)), "#6a3a08");
    // 船室
    part(() => poly([[34, 30 + b], [49, 30 + b], [49, 40 + b], [34, 40 + b]], tube(32, 52, RED)), "#3a0814");
    part(() => poly([[31, 30 + b], [35, 26 + b], [48, 26 + b], [52, 30 + b]], vgrad(26 + b, 30 + b, [WOOD[4], WOOD[3], WOOD[2]])), "#3a180c");
    part(() => oval(41.5, 34.5 + b, 3, 3, ball(41, 34 + b, 4, 4, ["#2a74b8", "#42a4dc", "#90daf4", "#f0fdff"])), "#ffe6b8");
    // 後ろの張り出し腕
    part(() => poly([[7, 37 + b], [22, 38 + b], [22, 42 + b], [7, 41 + b]], WOOD[1]), "#3a180c");
    // 船体
    part(() => {
      poly([[20, 40 + b], [52, 39 + b], [63, 38 + b], [58, 47 + b], [50, 54 + b], [24, 54 + b], [20, 50 + b]], vgrad(39 + b, 54 + b, [WOOD[3], WOOD[3], WOOD[2], WOOD[2], WOOD[1], WOOD[0]]));
    }, "#3a180c");
    line(21, 41 + b, 61, 39 + b, WOOD[4]);
    path([[23, 46 + b], [40, 45 + b], [57, 45 + b]], WOOD[1]);
    path([[24, 50 + b], [38, 50 + b], [53, 49 + b]], WOOD[1]);
    for (const [x, y] of [[29, 43], [46, 48], [34, 52]]) { line(x, y + b, x + 4, y + b, WOOD[0]); px(x + 1, y - 1 + b, WOOD[4]); }
    for (const x of [25, 52]) { px(x, 43 + b, "#4a2410"); px(x, 42 + b, WOOD[4]); }
    // 手前の張り出し腕
    part(() => poly([[6, 44 + b], [23, 45 + b], [23, 48 + b], [6, 47 + b]], vgrad(44 + b, 48 + b, [WOOD[4], WOOD[2], WOOD[1]])), "#3a180c");
    // 外輪
    const cx = 13, cy = 44 + b;
    const rot = -t * Math.PI / 16;
    for (let i = 0; i < 4; i++) {
      const a = rot + i * Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      part(() => {
        poly([[cx + c * 2 - s * 1.5, cy + s * 2 + c * 1.5], [cx + c * 10 - s * 3, cy + s * 10 + c * 3], [cx + c * 10 + s * 3, cy + s * 10 - c * 3], [cx + c * 2 + s * 1.5, cy + s * 2 - c * 1.5]], WOOD[s < -0.2 ? 3 : s < 0.5 ? 2 : 1]);
        line(cx + c * 4, cy + s * 4, cx + c * 9, cy + s * 9, WOOD[4]);
      }, "#3a180c");
    }
    // 輪ゴム
    part(() => {
      line(7, 39 + b, cx - 1, cy - 2, BAND[1]); line(cx - 1, cy - 2, 22, 40 + b, BAND[1]);
      line(7, 46 + b, cx - 1, cy + 2, BAND[1]); line(cx - 1, cy + 2, 22, 47 + b, BAND[0]);
    }, "#6a3a08");
    part(() => oval(cx, cy, 3, 3, ball(cx, cy, 3.5, 3.5, BAND)), "#6a3a08");
    px(cx - 1, cy - 1, BAND[2]); px(cx + Math.cos(rot * 2) * 1.5, cy + Math.sin(rot * 2) * 1.5, "#8a5408");
    // 水面
    part(() => {
      for (let x = 4; x <= 63; x++) {
        const y = Math.round(54 + Math.sin(x * 0.4 + t * Math.PI / 8) * 1.3 + (x < 24 ? Math.sin(x * 1.3 - t * Math.PI / 4) * 1.2 : 0));
        for (let j = y; j <= 61; j++) px(x, j, j === y ? SEA[4] : j === y + 1 ? SEA[3] : j < 58 ? SEA[2] : SEA[1]);
      }
    }, SEA[0]);
    for (let x = 9; x < 60; x += 11) line(x + (t >> 2) % 6, 59, x + 3 + (t >> 2) % 6, 59, SEA[3]);
    // しぶき
    for (let i = 0; i < 6; i++) {
      const a = (t + i * 4) % 12;
      const x = 13 - (i % 3) * 2 - a * (i % 2 ? 0.55 : 0.15) + (i > 2 ? 8 : 0);
      const y = 54 - a * (2.3 - (i % 3) * 0.4) + a * a * 0.17;
      part(() => { rect(x, y, a < 7 ? 2 : 1, a < 7 ? 2 : 1, SEA[3]); px(x, y, "#ffffff"); }, SEA[0]);
    }
    star(56, 17, 4 * pulse(t, 6, 11, 15, 22));
    star(55, 32, 2.8 * pulse(t, 28, 33, 36, 43), "#bfe8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_rubber_band_paddle_boat_16bit;
},
function(){
const deco_japanese_sensu_stand_16bit = (() => {
  // 金地に波と松が描かれた飾り扇子と黒塗台　12fps・48コマ
  const N = 74, OFF = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const GOLD = ["#a8681c", "#cc9028", "#e8b83c", "#fbd85c", "#fff09c", "#fffbe0"];
  const LAC = ["#0e0810", "#1f1420", "#382838", "#5c4658"];
  const PINE = ["#0e3c28", "#17603a", "#24884a", "#4cb060"];
  const PX = 34, PY = 49;

  function art(t) {
    const sweep = -30 + ((t + 6) % 48) * 2.6;
    const A0 = Math.PI * 1.07, A1 = Math.PI * 1.93;
    // 扇面
    part(() => {
      for (let y = 10; y <= 50; y++) {
        for (let x = 3; x <= 65; x++) {
          const dx = x - PX, dy = y - PY, r = Math.hypot(dx, dy);
          let a = Math.atan2(dy, dx);
          if (a < 0) a += Math.PI * 2;
          if (r < 13 || r > 31.3 || a < A0 || a > A1) continue;
          const f = (a - A0) / (A1 - A0) * 12;
          const fold = Math.floor(f) % 2;
          let k = fold ? 2 : 3;
          if (f % 1 < 0.2) k += fold ? -1 : 1;
          if (r < 16) k -= 1;
          const g = Math.abs(x - y * -0.7 - sweep - 30);
          if (g < 2) k += 2; else if (g < 5) k += 1;
          let c = GOLD[Math.max(0, Math.min(5, k))];
          // 青い波頭
          if (r < 26) {
            const u = (a - A0) * 24, row = Math.floor((r - 13) / 3.6);
            const cu = ((u + row * 2.5) % 5 + 5) % 5 - 2.5, cv = r - 13 - row * 3.6;
            const top = 3.6 - cu * cu * 0.45;
            const crest = 22.5 + Math.sin(u * 0.62) * 2.6;
            if (r < crest) {
              c = cv > top - 1 && cv <= top + 0.4 ? "#e8f8ff" : cv > top - 2.2 ? "#4c98dc" : fold ? "#1c4c94" : "#2660b0";
              if (r > crest - 1.2) c = "#ffffff";
            }
          }
          if (g < 2 && r < 25) c = c === "#ffffff" ? c : "#a8e0ff";
          if (r > 30) c = fold ? "#8a5414" : "#b87c20";
          px(x, y, c);
        }
      }
    }, "#2c140c");
    // 松
    path([[55, 36], [50, 33], [48, 28], [43, 26]], "#5a2c14");
    path([[55, 37], [50, 34], [48, 29]], "#8a4a20");
    path([[49, 30], [53, 27]], "#5a2c14");
    for (const [x, y, w] of [[41, 25, 7], [51, 26, 6], [46, 21, 6], [52, 34, 5]]) {
      part(() => {
        for (let j = -3; j <= 0; j++) {
          const h = Math.round(w * Math.sqrt(1 - (j * j) / 11));
          for (let i = -h; i <= h; i++) px(x + i, y + j, j === -3 ? PINE[3] : j === 0 ? (i % 2 ? PINE[0] : PINE[1]) : (i + j) % 3 === 0 ? PINE[3] : PINE[2]);
        }
      }, "#08281c");
    }
    // 金砂子と紅い日
    part(() => oval(21, 28, 3.6, 3.6, ball(21, 28, 4.5, 4.5, ["#a81828", "#d8303c", "#f8605c"])), "#7a2410");
    for (const [x, y] of [[29, 24], [33, 21], [17, 35], [30, 29], [37, 31], [13, 40]]) px(x, y, GOLD[5]);
    // 扇骨
    for (let i = 1; i < 8; i++) {
      const a = A0 + (A1 - A0) * i / 8;
      line(PX, PY, PX + Math.cos(a) * 13, PY + Math.sin(a) * 13, LAC[1]);
      line(PX + 1, PY, PX + 1 + Math.cos(a) * 12, PY + Math.sin(a) * 12, i % 2 ? LAC[3] : LAC[2]);
    }
    for (const a of [A0, A1]) {
      part(() => cap(PX, PY, PX + Math.cos(a) * 31, PY + Math.sin(a) * 31, 1.4, 1.2, LAC), "#050208");
      path([[PX + Math.cos(a) * 14, PY + Math.sin(a) * 13 - 1], [PX + Math.cos(a) * 29, PY + Math.sin(a) * 29 - 1]], LAC[3]);
    }
    // 黒塗りの扇立て
    part(() => {
      cap(27, 46, 29, 55, 2, 2, LAC);
      cap(41, 46, 39, 55, 2, 2, LAC);
    }, "#050208");
    part(() => {
      poly([[19, 53], [49, 53], [52, 57], [16, 57]], vgrad(53, 57, [LAC[3], LAC[2]]));
      poly([[16, 57], [52, 57], [52, 61], [48, 61], [45, 59], [23, 59], [20, 61], [16, 61]], vgrad(57, 61, [LAC[2], LAC[1], LAC[0]]));
    }, "#050208");
    line(17, 57, 51, 57, "#e8b83c");
    line(20, 54, 30, 54, "#9a7c98");
    for (const x of [20, 34, 48]) { px(x, 58, "#fbd85c"); px(x + 1, 58, "#a8681c"); }
    part(() => oval(PX, PY, 2.6, 2.6, ball(PX, PY, 3, 3, GOLD)), "#2c140c");
    px(27, 48, "#fbd85c"); px(41, 48, "#fbd85c");
    star(11, 18, 4 * pulse(t, 6, 12, 15, 22));
    star(58, 20, 3.4 * pulse(t, 22, 27, 30, 37));
    star(57, 50, 2.6 * pulse(t, 36, 40, 43, 48), "#fff6c0");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_japanese_sensu_stand_16bit;
},
function(){
const mat_raw_leather_brass_eyelets_16bit = (() => {
  // 靴紐や鞄に打つ真鍮と銀のハトメ金具粒　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const HIDE = ["#4a2010", "#6e3418", "#964c22", "#bc6c30", "#dc9450", "#f0b878"];
  const BRASS = ["#6a4008", "#a86c10", "#dca024", "#ffd04c", "#fff0a0"];
  const SILVER = ["#4a5070", "#7a84a4", "#aab4cc", "#dae2f0", "#ffffff"];

  // 穴の開いた金属の輪
  function eyelet(x, y, r, ramp, shine) {
    const ry = r * 0.74, ir = r * 0.46, iry = ry * 0.44;
    oval(x + 1, y + 2, r, ry, HIDE[0]);
    part(() => {
      for (let j = Math.floor(y - ry - 1); j <= y + ry + 2; j++) {
        for (let i = Math.floor(x - r - 1); i <= x + r + 1; i++) {
          const u = (i - x) / (r + 0.35), v = (j - y) / (ry + 0.35);
          const side = (i - x) ** 2 / (r + 0.35) ** 2 + (j - y - 1.5) ** 2 / (ry + 0.35) ** 2 <= 1;
          const top = u * u + v * v <= 1;
          const hole = ((i - x) / (ir + 0.3)) ** 2 + ((j - y) / (iry + 0.3)) ** 2 <= 1;
          if (hole) {
            px(i, j, j < y ? ramp[0] : HIDE[0]);
            continue;
          }
          if (top) {
            let k = u + v < -0.45 ? 3 : u + v < 0.35 ? 2 : 1;
            const inner = ((i - x) / (ir + 1.5)) ** 2 + ((j - y) / (iry + 1.5)) ** 2 <= 1;
            if (inner) k = j < y ? 1 : 4;
            if (shine) k = Math.min(4, k + 1);
            px(i, j, ramp[k]);
          } else if (side) px(i, j, ramp[u < 0 ? 1 : 0]);
        }
      }
    }, "#24100c");
    px(x - r * 0.55, y - ry * 0.45, "#ffffff");
    if (shine) { px(x - r * 0.55 + 1, y - ry * 0.45 - 1, "#ffffff"); px(x + r * 0.55, y + ry * 0.4, ramp[4]); }
  }
  function art(t) {
    // 革の小皿
    part(() => {
      oval(34, 43, 29, 19, vgrad(30, 62, [HIDE[3], HIDE[2], HIDE[1], HIDE[0]]));
    }, "#24100c");
    part(() => oval(34, 40, 29, 19, ball(30, 34, 40, 30, HIDE.slice(1), 0.8)), "#24100c");
    oval(34, 40, 24, 15, HIDE[1]);
    oval(34, 41, 23, 14, vgrad(27, 55, [HIDE[1], HIDE[2], HIDE[2], HIDE[3]]));
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      if (i % 2) continue;
      line(34 + Math.cos(a) * 26.5, 40 + Math.sin(a) * 17, 34 + Math.cos(a + 0.07) * 26.5, 40 + Math.sin(a + 0.07) * 17, "#ffe0a8");
    }
    for (let i = 0; i < 36; i++) px(14 + (i * 17) % 41, 31 + (i * 7) % 21, i % 2 ? HIDE[3] : HIDE[1]);
    // ハトメ（奥から手前へ）
    const pos = [
      [25, 31, 6, 0], [38, 29, 5, 1], [48, 33, 6, 0],
      [17, 39, 5, 1], [31, 39, 7, 1], [44, 40, 5, 0], [53, 42, 5, 1],
      [22, 48, 7, 0], [37, 50, 6, 0], [48, 50, 6, 1], [30, 46, 4, 0]
    ];
    const beat = Math.floor(t / 4);
    pos.forEach(([x, y, r, m], i) => {
      const turn = m ? 6 : 0;
      const shine = beat >= turn && beat < turn + 6 && (beat - turn) === i % 6;
      eyelet(x, y, r, m ? SILVER : BRASS, shine);
      if (shine) star(x - 3, y - 3, [2, 4, 4, 2][t % 4], m ? "#cfe8ff" : "#ffe66d");
    });
    // 跳ねる一粒
    const a = t % 48;
    const lift = a < 20 ? Math.sin(a / 20 * Math.PI) * 9 : a < 30 ? Math.sin((a - 20) / 10 * Math.PI) * 3 : 0;
    oval(14, 20, 4 - lift * 0.15, 1.5, null);
    eyelet(14, Math.round(27 - lift), 6, BRASS, a < 20);
    eyelet(55, Math.round(25 - Math.max(0, Math.sin((t - 24) / 20 * Math.PI)) * (t >= 24 && t < 44 ? 7 : 0)), 5, SILVER, t >= 24 && t < 44);
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_leather_brass_eyelets_16bit;
},
function(){
const inst_orchestra_anvil_bar_16bit = (() => {
  // 金床を鉄槌で打って響かせる吹奏楽のアンビル　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function bar(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const IRON = ["#1d1f2c", "#33374a", "#4d536a", "#6e768e", "#9aa3ba", "#d0d8ea"];
  const RED = ["#70101c", "#ac1c2a", "#e0343a", "#ff7a6a"];
  const WOOD = ["#4a2814", "#74421e", "#a2662e", "#cc9048"];

  function art(t) {
    const k = t % 24;
    const lift = [0, 0, 0.1, 0.3, 0.5, 0.68, 0.82, 0.92, 0.98, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.04, 1.08, 1.04, 0.8, 0.45, 0.18][k];
    const jolt = k < 2 ? 1 : 0;
    // 木の台
    part(() => {
      poly([[14, 52], [46, 52], [48, 62], [12, 62]], tube(8, 52, WOOD));
      rect(11, 52, 39, 3, bar(50, 58, WOOD));
    }, "#24100a");
    for (const x of [19, 27, 36, 42]) line(x, 56, x - 1, 61, WOOD[0]);
    line(13, 52, 30, 52, WOOD[3]);
    // 金床
    const j = jolt;
    part(() => {
      poly([[17, 46 + j], [43, 46 + j], [47, 52], [13, 52]], vgrad(46, 52, [IRON[3], IRON[2], IRON[1]]));
      poly([[23, 40 + j], [37, 40 + j], [40, 47 + j], [20, 47 + j]], tube(18, 43, IRON.slice(0, 5)));
      poly([[14, 32 + j], [49, 32 + j], [49, 39 + j], [42, 41 + j], [22, 41 + j], [14, 38 + j]], vgrad(32 + j, 41 + j, [IRON[4], IRON[3], IRON[2], IRON[1]]));
      poly([[14, 32 + j], [14, 38 + j], [9, 37 + j], [4, 33 + j]], vgrad(32 + j, 38 + j, [IRON[4], IRON[3], IRON[2]]));
    }, "#0a0a14");
    part(() => poly([[5, 32 + j], [12, 29 + j], [51, 29 + j], [49, 33 + j], [8, 34 + j]], (x, y) => pick([IRON[3], IRON[4], IRON[5]], 0.9 - (x - 5) / 70, x, y, 0.8)), "#0a0a14");
    line(12, 30 + j, 40, 30 + j, "#f4f8ff");
    line(15, 34 + j, 47, 34 + j, IRON[5]);
    rect(43, 30 + j, 3, 2, IRON[0]);
    line(17, 47 + j, 42, 47 + j, IRON[4]);
    for (const [x, y] of [[19, 50], [41, 50]]) { rect(x, y, 2, 2, IRON[5]); px(x + 1, y + 1, IRON[0]); }
    // 槌（右の支点を中心に回る）
    const pvx = 56, pvy = 30;
    const ang = Math.PI * (1.02 + lift * 0.34);
    const hx = pvx + Math.cos(ang) * 24, hy = pvy + Math.sin(ang) * 24;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    part(() => cap(pvx - ux * 4, pvy - uy * 4, hx, hy, 2.2, 1.7, RED), "#2c040c");
    part(() => cap(pvx - ux * 4, pvy - uy * 4, pvx + ux * 4, pvy + uy * 4, 2.8, 2.6, ["#14101c", "#2a2434", "#4a4258"]), "#08060e");
    for (const s of [-2, 1]) line(pvx + ux * s - uy * 2, pvy + uy * s + ux * 2, pvx + ux * s + uy * 2, pvy + uy * s - ux * 2, "#6a6080");
    let nx = -uy, ny = ux;
    if (ny < 0) { nx = -nx; ny = -ny; }
    part(() => cap(hx - nx * 6, hy - ny * 6, hx + nx * 3, hy + ny * 3, 4.6, 4.6, IRON), "#0a0a14");
    part(() => cap(hx + nx * 2, hy + ny * 2, hx + nx * 3.5, hy + ny * 3.5, 4.8, 4.8, IRON.slice(2)), "#0a0a14");
    line(hx - nx * 3 - ux * 2, hy - ny * 3 - uy * 2, hx - ux * 2, hy - uy * 2, "#ffffff");
    // 振り下ろしの残像
    if (k >= 22) for (const r of [17, 25, 29]) {
      for (let a = ang + 0.2; a < ang + 0.55; a += 0.05) px(pvx + Math.cos(a) * r, pvy + Math.sin(a) * r, "#e8ecff");
    }
    // 火花と音の輪
    if (k < 10) {
      const hitx = 26, hity = 30;
      for (let i = 0; i < 2; i++) {
        const r = 10 + k * 1.7 + i * 6;
        if (r > 27) continue;
        part(() => {
          for (const [a0, a1] of [[2.65, 3.6], [-0.62, -0.1]]) {
            for (let a = a0; a <= a1; a += 0.04) px(hitx + Math.cos(a) * r * 1.05, hity + Math.sin(a) * r * 0.95, i ? "#ffc83a" : "#fff39a");
          }
        }, "#8a4a10");
      }
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.95 + i * 0.137);
        const r = 5 + k * (1.8 + (i % 3) * 0.5);
        const x = hitx + Math.cos(a) * r, y = hity + Math.sin(a) * r * 0.8 + k * k * 0.12;
        if (k > 6 && i % 2) continue;
        part(() => {
          line(x, y, x - Math.cos(a) * 2, y - Math.sin(a) * 1.6, k < 5 ? "#ffd83a" : "#ff9a20");
          px(x, y, "#fffbe0");
        }, "#9a3c0c");
      }
      star(hitx - 1, hity - 2, 6 - k * 0.7);
    }
    star(12, 16, 4 * pulse(k, 8, 12, 14, 20));
    star(44, 58, 2.4 * pulse(k, 12, 15, 17, 22), "#bfe8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_orchestra_anvil_bar_16bit;
}
]);
