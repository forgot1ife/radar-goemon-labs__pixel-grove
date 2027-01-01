window.pixelBatch("9531-16bit",[
function(){
const bld_wooden_inn_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function smoke(f, x, y, dx, dy, r, n, edge, c1, c2) {
    for (let k = n - 1; k >= 0; k--) {
      const t = ((f + k * 48 / n) % 48) / 48;
      const s = t < 0.72 ? 1.2 + (r - 1.2) * (t / 0.72) : r * (1 - (t - 0.72) * 2.7);
      if (s < 0.7) continue;
      const cx = x + dx * t + Math.sin(t * 6.283) * 1.2, cy = y - dy * t;
      part(() => {
        oval(cx, cy, s, s, c1);
        if (s > 1.3) oval(cx - 0.6, cy - 0.7, s - 1, s - 1, c2);
      }, edge);
    }
  }
  function spark(f, at, x, y, c = "#ffe45c") {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : "#ffffff";
        px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
      }
    }, r > 1 ? "#a8621c" : null);
  }

  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48", "#f5c772"];
  const BL = ["#27305c", "#37477e", "#4e66a4", "#7694cc"];
  function pane(x, y, w, h, flick) {
    part(() => rect(x, y, w, h, WD[3]));
    part(() => rect(x + 1, y + 1, w - 2, h - 2, (X, Y) => {
      const d = Math.abs(X - (x + w / 2 - 0.5)) + Math.abs(Y - (y + h / 2)) - flick;
      return d < 2 ? "#fff6b8" : d < 4 ? "#ffd248" : "#f59a2c";
    }), "#4a2418");
    rect(x + Math.floor(w / 2), y + 1, 1, h - 2, WD[2]);
    rect(x + 1, y + Math.floor(h / 2), w - 2, 1, WD[2]);
  }

  function scene(f) {
    const flick = [0, 0, 1, 1, 0, 0, 0, 1][Math.floor(f / 3) % 8];
    part(() => poly([[18, 18], [54, 18], [65, 32], [7, 32]], (x, y) =>
      shingle(x, y, 18, 4, 6, x < 40 ? [BL[0], BL[1], BL[2], BL[3]] : [BL[0], BL[0], BL[1], BL[2]])));
    part(() => rect(17, 17, 39, 2, (x, y) => y === 17 ? "#f5c772" : "#b86c30"));
    part(() => rect(47, 12, 8, 10, (x, y) => mod(y, 3) === 0 || mod(x + (Math.floor(y / 3) & 1) * 2, 4) === 0 ? "#8a3a34" : x < 50 ? "#e07a54" : "#bd5540"));
    part(() => rect(46, 11, 10, 2, (x) => x < 51 ? "#cfccda" : "#8e8aa4"));
    smoke(f, 50, 9, -15, 2, 3.2, 3, "#6d6488", "#d4d0e4", "#ffffff");
    part(() => poly([[29, 25], [36, 19], [43, 25], [43, 32], [29, 32]], "#f4e4c4"));
    pane(32, 24, 9, 8, flick);
    part(() => poly([[36, 16], [46, 25], [44, 27], [36, 20], [28, 27], [26, 25]], (x) => x < 36 ? "#b86c30" : "#8f4a24"));
    part(() => rect(12, 33, 49, 13, (x, y) => mod(x * 11 + y * 7, 41) === 0 ? "#d9c29c" : x < 40 ? "#fbeccb" : "#ecd5ac"));
    part(() => {
      for (const x of [12, 23, 35, 48, 59]) rect(x, 33, 2, 13, x < 40 ? WD[3] : WD[2]);
      line(14, 45, 22, 34, WD[2]); line(15, 45, 22, 35, WD[2]);
      line(50, 34, 58, 45, WD[1]); line(50, 35, 57, 45, WD[1]);
      rect(12, 33, 49, 2, WD[2]);
    }, "#4a2418");
    pane(26, 36, 8, 9, flick);
    pane(38, 36, 8, 9, 1 - flick);
    part(() => rect(10, 46, 53, 3, (x, y) => y === 46 ? WD[4] : y === 47 ? WD[3] : WD[1]));
    part(() => rect(13, 49, 47, 15, (x, y) => mod(x, 5) === 0 ? WD[1] : x < 36 ? (mod(x, 5) === 1 ? WD[4] : WD[3]) : WD[2]));
    part(() => rect(13, 60, 47, 4, (x, y) => y === 60 || mod(x + (y > 61 ? 4 : 0), 8) === 0 ? "#625e7c" : x < 36 ? "#bdbacb" : "#9693a8"));
    pane(16, 50, 11, 9, flick);
    part(() => rect(15, 59, 13, 2, "#b86c30"));
    for (const [x, c] of [[17, "#ff6a6a"], [21, "#ffd248"], [25, "#ff8fb0"]]) {
      part(() => { px(x, 57, c); px(x - 1, 58, c); px(x + 1, 58, c); px(x, 58, "#ffffff"); }, "#2a5a34");
      rect(x - 1, 59, 3, 1, "#4fae45");
    }
    part(() => { oval(36, 54, 6, 4, "#cfccda"); rect(30, 54, 13, 10, "#cfccda"); }, "#45415c");
    part(() => {
      const c = (x) => x === 36 ? WD[0] : mod(x, 3) === 0 ? WD[0] : WD[1];
      oval(36, 54.5, 4.3, 3.5, c); rect(32, 55, 9, 9, c);
    });
    rect(34, 54, 5, 3, "#ffd248");
    rect(36, 54, 1, 3, WD[1]);
    rect(39, 60, 1, 2, "#ffd85a");
    part(() => { rect(45, 49, 19, 1, "#6e6888"); rect(45, 50, 2, 3, "#6e6888"); line(47, 52, 50, 49, "#6e6888"); });
    const s = Math.sin(f * Math.PI / 12) * 1.8;
    const dx = Math.round(s);
    part(() => { line(52, 50, 52 + dx, 52, "#8e8aa4"); line(61, 50, 61 + dx, 52, "#8e8aa4"); });
    part(() => rect(49 + dx, 52, 16, 12, (x, y) => y === 52 || x === 49 + dx ? WD[4] : y === 63 || x === 64 + dx ? WD[2] : "#3a2440"));
    const bx = 50 + dx;
    part(() => {
      rect(bx + 1, 54, 2, 9, WD[4]);
      px(bx + 1, 54, WD[5]); px(bx + 2, 54, WD[5]);
      rect(bx + 12, 57, 2, 6, WD[3]);
      rect(bx + 3, 60, 9, 1, WD[2]);
      rect(bx + 3, 57, 4, 3, "#ffffff");
      px(bx + 3, 57, "#3a2440");
      rect(bx + 7, 58, 5, 2, "#e8485a");
      rect(bx + 7, 58, 5, 1, "#ff8a8a");
      rect(bx + 7, 57, 1, 1, "#ffd9d9");
    }, null);
    spark(f, 10, 15, 51);
    spark(f, 34, 44, 37);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_wooden_inn_16bit;
},
function(){
const bld_item_shop_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function spark(f, at, x, y, c = "#ffe45c") {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : "#ffffff";
        px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
      }
    }, r > 1 ? "#a8621c" : null);
  }

  const GR = ["#10433e", "#1b6a4c", "#2c9257", "#56ba5e", "#a4e278"];
  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48", "#f5c772"];
  function bottle(x, y, c, hi) {
    rect(x, y + 3, 4, 4, c);
    rect(x + 1, y + 1, 2, 2, "#d8f0ff");
    rect(x + 1, y, 2, 1, "#c98a4a");
    px(x, y + 3, hi);
    px(x, y + 4, hi);
  }

  function scene(f) {
    part(() => rect(12, 33, 49, 31, (x, y) => {
      if (y < 36) return "#b89a86";
      if (mod(x * 7 + y * 13, 43) === 0) return "#dcc39c";
      return x < 40 ? "#fbeac6" : "#ecd3a8";
    }));
    part(() => {
      rect(12, 34, 2, 30, WD[3]);
      rect(59, 34, 2, 30, WD[2]);
    }, "#4a2418");
    part(() => rect(12, 59, 49, 5, (x, y) => y === 59 ? "#cfccda" : mod(x + (y > 61 ? 4 : 0), 8) === 0 || y === 62 ? "#625e7c" : x < 36 ? "#aaa6bc" : "#85819c"));
    part(() => poly([[36, 9], [62, 34], [10, 34]], (x, y) =>
      shingle(x, y, 9, 4, 6, x < 36 ? [GR[1], GR[2], GR[3], GR[4]] : [GR[0], GR[1], GR[2], GR[3]])));
    part(() => {
      poly([[36, 7], [65, 34], [62, 36], [36, 12], [10, 36], [7, 34]], (x) => x < 36 ? (mod(x, 9) === 0 ? WD[3] : WD[4]) : (mod(x, 9) === 0 ? WD[1] : WD[2]));
    });
    part(() => oval(36, 25, 5.5, 5.5, "#dd9a48"), "#3f1e1c");
    part(() => oval(36, 25, 3.5, 3.5, (x, y) => x + y < 60 ? "#d8f6ff" : y > 26 ? "#3a7ac8" : "#72c0f0"));
    rect(36, 22, 1, 7, "#8f4a24");
    rect(33, 25, 7, 1, "#8f4a24");

    part(() => rect(15, 39, 23, 19, (x, y) => y === 39 || x === 15 ? WD[4] : WD[2]));
    const sweep = mod(f * 2, 48);
    part(() => rect(17, 41, 19, 15, (x, y) => {
      const d = mod(x + y - sweep - 58, 48);
      if (d < 3) return "#d8f6ff";
      return y < 45 ? "#3f86c8" : "#2b5c9c";
    }), "#4a2418");
    part(() => { rect(17, 48, 19, 1, WD[4]); rect(17, 55, 19, 1, WD[4]); }, null);
    bottle(19, 41, "#e8384a", "#ffb0b8");
    bottle(25, 41, "#3aa0f0", "#c4ecff");
    bottle(31, 41, "#5cc648", "#d4ffb0");
    bottle(21, 49, "#f0b424", "#fff6b0");
    bottle(29, 49, "#a45ae0", "#e8c8ff");
    rect(26, 41, 1, 7, WD[2]);
    part(() => rect(14, 57, 25, 3, (x, y) => y === 57 ? WD[5] : WD[3]));

    part(() => { oval(48, 48, 6.5, 5, WD[4]); rect(42, 48, 14, 16, WD[4]); });
    part(() => {
      const c = (x) => x === 48 ? WD[0] : mod(x, 3) === 0 ? WD[1] : x < 48 ? WD[3] : WD[2];
      oval(48, 48.5, 4.5, 3.5, c);
      rect(44, 49, 10, 15, c);
    }, "#4a2418");
    part(() => rect(46, 47, 5, 4, (x, y) => x + y < 97 ? "#d8f6ff" : "#ffd248"), "#4a2418");
    rect(51, 56, 2, 2, "#ffd85a");
    rect(44, 53, 4, 1, "#4a3d58");
    rect(44, 61, 4, 1, "#4a3d58");

    part(() => { rect(53, 39, 13, 2, "#6e6888"); line(58, 41, 54, 45, "#6e6888"); });
    const dx = Math.round(Math.sin(f * Math.PI / 12) * 1.7);
    part(() => { line(56, 41, 56 + dx, 44, "#aaa6bc"); line(63, 41, 63 + dx, 44, "#aaa6bc"); });
    part(() => {
      rect(54 + dx, 45, 12, 13, (x, y) => y === 45 ? WD[5] : y === 57 || x === 65 + dx ? WD[3] : WD[4]);
    });
    part(() => {
      oval(59.5 + dx, 53, 3.8, 3.2, "#e0283c");
      rect(58 + dx, 48, 4, 3, "#bfe4ff");
      rect(58 + dx, 47, 4, 1, "#8f4a24");
      px(57 + dx, 52, "#ffffff");
      px(57 + dx, 53, "#ff9aa6");
      rect(57 + dx, 55, 6, 1, "#9c1834");
    }, "#4a1420");

    for (const [x, c] of [[11, 1], [62, 0]]) {
      part(() => {
        oval(x, 61, 3.5, 2.5, GR[2]);
        oval(x - 1, 60, 2, 1.5, GR[3]);
        px(x, 59, c ? "#ff8fb0" : "#ffe45c");
      });
    }
    spark(f, 0, 20, 43);
    spark(f, 24, 40, 14);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_item_shop_16bit;
},
function(){
const bld_weapon_smithy_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function smoke(f, x, y, dx, dy, r, n, edge, c1, c2) {
    for (let k = n - 1; k >= 0; k--) {
      const t = ((f + k * 48 / n) % 48) / 48;
      const s = t < 0.72 ? 1.2 + (r - 1.2) * (t / 0.72) : r * (1 - (t - 0.72) * 2.7);
      if (s < 0.7) continue;
      const cx = x + dx * t + Math.sin(t * 6.283) * 1.2, cy = y - dy * t;
      part(() => {
        oval(cx, cy, s, s, c1);
        if (s > 1.3) oval(cx - 0.6, cy - 0.7, s - 1, s - 1, c2);
      }, edge);
    }
  }
  function spark(f, at, x, y, c = "#ffe45c") {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : "#ffffff";
        px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
      }
    }, r > 1 ? "#a8621c" : null);
  }

  const ST = ["#45415c", "#625e7c", "#85819c", "#aaa6bc", "#cfccda", "#ece9f2"];
  const SL = ["#2b3048", "#414a68", "#5b678a", "#8392b0"];
  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48", "#f5c772"];
  function blocks(x, y) {
    const row = Math.floor((y - 34) / 5);
    const kx = mod(x + row * 5, 10), ky = mod(y - 34, 5);
    if (ky === 4 || kx === 0) return ST[1];
    let i = x < 30 ? 3 : x < 50 ? 3 : 2;
    if (ky === 0) i++;
    if (mod(Math.floor((x + row * 5) / 10) * 5 + row * 7, 3) === 0) i--;
    return ST[i];
  }

  function scene(f) {
    part(() => rect(13, 33, 48, 31, blocks));
    part(() => rect(13, 14, 11, 17, (x, y) => {
      if (mod(y, 4) === 0 || mod(x + (Math.floor(y / 4) & 1) * 3, 6) === 0) return ST[1];
      return x < 17 ? ST[4] : x < 21 ? ST[3] : ST[2];
    }));
    part(() => rect(11, 13, 15, 3, (x, y) => y === 13 ? ST[5] : x < 19 ? ST[3] : ST[2]));
    part(() => rect(15, 12, 7, 1, "#2a1c2c"), null);
    part(() => poly([[17, 20], [55, 20], [67, 34], [7, 34]], (x, y) =>
      shingle(x, y, 20, 4, 7, x < 40 ? [SL[0], SL[1], SL[2], SL[3]] : [SL[0], SL[0], SL[1], SL[2]])));
    part(() => rect(16, 18, 41, 3, (x, y) => y === 18 ? ST[4] : mod(x, 7) === 0 ? ST[1] : ST[3]));
    part(() => rect(8, 34, 59, 2, (x, y) => y === 34 ? WD[3] : WD[1]));
    smoke(f, 19, 9, 25, 4, 4, 4, "#55506e", "#a8a2bc", "#d8d4e6");

    part(() => { oval(27, 49, 12, 8, ST[4]); rect(15, 49, 25, 15, ST[4]); });
    part(() => {
      for (const [x, y] of [[16, 51], [16, 57], [38, 51], [38, 57], [19, 43], [27, 41], [35, 43]]) rect(x - 1, y, 3, 1, ST[2]);
    }, null);
    const heat = [0, 1, 2, 1, 2, 0, 1, 2][Math.floor(f / 2) % 8];
    part(() => {
      const c = (x, y) => {
        const d = Math.hypot(x - 27, (y - 60) * 0.9);
        return d < 7 + heat ? "#a8301c" : d < 11 + heat ? "#6e1c20" : "#2e1220";
      };
      oval(27, 50, 9, 6, c);
      rect(18, 50, 19, 13, c);
    }, "#c8481c");
    part(() => {
      for (let i = -7; i <= 7; i++) {
        const h = Math.max(2, Math.round(11 - Math.abs(i) * 1.1 + 2.4 * Math.sin(i * 1.7 + f * Math.PI / 4)));
        for (let j = 0; j < h; j++) {
          const t = j / h + Math.abs(i) / 16;
          px(27 + i, 60 - j, t < 0.35 ? "#fff6a8" : t < 0.6 ? "#ffc22c" : t < 0.85 ? "#ff7a1c" : "#e0341c");
        }
      }
    }, null);
    part(() => {
      for (let i = 0; i < 9; i++) {
        oval(19 + i * 2, 61.5 + (i % 2), 1.6, 1.3, mod(i + Math.floor(f / 4), 3) === 0 ? "#ff8a2c" : "#4a2430");
      }
    }, null);

    part(() => rect(45, 57, 14, 7, (x, y) => y === 57 ? WD[5] : mod(x, 4) === 0 ? WD[1] : x < 52 ? WD[3] : WD[2]));
    part(() => {
      poly([[37, 49], [43, 48], [60, 48], [60, 51], [55, 52], [54, 54], [58, 55], [58, 56], [45, 56], [45, 55], [49, 54], [48, 52], [42, 52]], (x, y) =>
        y === 48 ? "#e8f0fc" : y === 49 ? "#a8b6d4" : y >= 55 ? (x < 52 ? "#66709a" : "#4a5276") : x < 50 ? "#56607e" : "#3c4462");
    });
    const t = f % 24;
    const ang = t < 4 ? -0.05 : t < 16 ? -0.05 - (t - 3) * 0.075 : t < 20 ? -0.95 : -0.95 + (t - 19) * 0.18;
    const hx = 63 - Math.cos(ang) * 12, hy = 45 + Math.sin(ang) * 12;
    part(() => {
      line(63, 45, hx, hy, WD[4]);
      line(63, 46, hx, hy + 1, WD[2]);
    });
    part(() => {
      const nx = Math.sin(ang), ny = Math.cos(ang);
      for (let k = -3; k <= 3; k++) {
        for (let w = -1; w <= 1; w++) px(hx + nx * k + ny * w * 1.1, hy + ny * k - nx * w * 1.1, w < 0 ? "#f0f6ff" : w === 0 ? "#9aa8c8" : "#5a6486");
      }
    });
    if (t < 6) {
      part(() => {
        for (const [vx, vy] of [[-2.2, -1.9], [-1, -2.6], [0.6, -2.4], [-2.8, -0.6], [1.5, -1.5]]) {
          const x = 50 + vx * (t + 1), y = 46 + vy * (t + 1) + t * t * 0.3;
          px(x, y, "#fff6a8");
          if (t < 4) px(x - vx * 0.5, y - vy * 0.5, "#ffa01c");
        }
      }, "#c8581c");
    }

    part(() => rect(5, 36, 13, 2, "#4a3d58"));
    const dx = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
    part(() => { line(8, 38, 8 + dx, 39, "#aaa6bc"); line(15, 38, 15 + dx, 39, "#aaa6bc"); }, null);
    part(() => rect(6 + dx, 40, 11, 17, (x, y) => y === 40 || x === 6 + dx ? WD[5] : y === 56 || x === 16 + dx ? WD[2] : WD[4]));
    part(() => {
      const c = 11 + dx;
      rect(c - 1, 42, 3, 2, "#ffd248");
      rect(c, 44, 1, 2, "#8a2a2a");
      rect(c - 3, 46, 7, 2, "#ffd248");
      rect(c - 1, 48, 1, 5, "#ffffff");
      rect(c, 48, 2, 5, "#aab6d0");
      px(c - 1, 53, "#ffffff"); px(c, 53, "#aab6d0"); px(c, 54, "#aab6d0");
    }, "#3f1e1c");
    spark(f, 8, 60, 24, "#c4e4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_weapon_smithy_16bit;
},
function(){
const bld_ramen_stall_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }

  const RD = ["#640e22", "#98182a", "#cc2a32", "#ee4c3c", "#ff8262"];
  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48", "#f5c772"];
  function lantern(x, f, phase) {
    const s = Math.sin(f * Math.PI / 12 + phase);
    const dx = Math.round(s * 1.6);
    part(() => line(x, 20, x + dx, 25, "#4a3d58"));
    part(() => {
      const X = x + dx;
      oval(X, 32, 5, 6, (px_, py) => {
        const u = px_ - X;
        if (mod(py, 3) === 0) return u < -2 ? RD[3] : RD[1];
        const d = Math.hypot(u + 1, (py - 31) * 0.8);
        return d < 1.8 ? "#ffd27a" : d < 3 ? "#ff8a4a" : u < 2 ? RD[3] : RD[2];
      });
      rect(X - 3, 24, 7, 2, "#3a2a40");
      rect(X - 3, 38, 7, 2, "#3a2a40");
      rect(X - 2, 24, 3, 1, "#8e82a0");
      px(X, 40, "#ffd248");
      px(X, 41, "#e8a020");
    });
  }

  function scene(f) {
    part(() => rect(14, 20, 45, 24, (x, y) => {
      const d = Math.hypot(x - 36, (y - 37) * 1.4);
      return d < 10 ? "#c8702c" : d < 17 ? "#8c4424" : "#542a28";
    }));
    part(() => {
      rect(17, 33, 38, 1, WD[1]);
      for (const [x, c] of [[40, "#e8e4f0"], [45, "#5ab4e8"], [50, "#e8e4f0"]]) { rect(x, 30, 3, 3, c); px(x, 30, "#ffffff"); }
    }, null);
    part(() => { rect(11, 19, 4, 26, (x) => x < 13 ? WD[4] : WD[2]); rect(58, 19, 4, 26, (x) => x < 60 ? WD[3] : WD[1]); });

    const sw = k => Math.sin(f * Math.PI / 12 - k * 0.9);
    for (let k = 0; k < 4; k++) {
      const x0 = 19 + k * 9;
      part(() => {
        for (let y = 21; y <= 32; y++) {
          const dx = Math.round(sw(k) * 1.6 * (y - 21) / 11);
          for (let i = 0; i < 8; i++) {
            let c = i < 2 ? RD[3] : i < 6 ? RD[2] : RD[1];
            if (y < 23) c = RD[1];
            if (y === 31) c = "#fff0d8";
            if (((y === 24 || y === 28) && i > 1 && i < 6) || (y > 24 && y < 28 && (i === 1 || i === 6))) c = "#fff0d8";
            px(x0 + i + dx, y, c);
          }
        }
      });
    }

    part(() => poly([[13, 10], [60, 10], [66, 20], [7, 20]], (x, y) => {
      if (y === 19) return WD[1];
      if (mod(x - 7, 6) === 0) return WD[1];
      return mod(x - 7, 6) === 1 ? WD[4] : x < 38 ? WD[3] : WD[2];
    }));
    part(() => rect(11, 8, 51, 3, (x, y) => y === 8 ? "#f25a48" : y === 9 ? RD[2] : RD[1]));
    part(() => rect(7, 20, 60, 2, (x, y) => y === 20 ? WD[5] : WD[3]));

    part(() => { rect(17, 36, 3, 2, "#6e7896"); rect(33, 36, 3, 2, "#6e7896"); });
    part(() => rect(19, 34, 15, 9, (x, y) => y === 39 ? "#4a5276" : x < 22 ? "#eef4ff" : x < 29 ? "#aab6d0" : "#6e7896"));
    part(() => { oval(26, 34, 8, 1.8, "#dce6f4"); oval(26, 34, 6, 1, "#f0b860"); });
    part(() => { rect(36, 40, 3, 3, WD[5]); rect(36, 39, 3, 1, "#c94a3a"); });

    part(() => { poly([[39, 38], [55, 38], [52, 43], [42, 43]], (x, y) => y === 40 ? "#fff0d8" : x < 45 ? RD[3] : x < 50 ? RD[2] : RD[1]); });
    part(() => { oval(47, 37.5, 7.5, 2, "#ffd878"); for (const x of [42, 45, 48, 51]) px(x, 37, "#fff0a8"); });
    part(() => { oval(43, 36, 2, 1.5, "#ffffff"); px(43, 36, "#ff6a8a"); }, "#8a5a3a");
    part(() => { oval(50, 36, 2, 1.5, "#ffffff"); px(50, 36, "#ffb020"); }, "#8a5a3a");
    part(() => { rect(46, 35, 2, 2, "#2f8a4a"); px(45, 36, "#5cb646"); }, null);
    part(() => { line(50, 35, 57, 30, "#dd9a48"); line(52, 36, 58, 33, "#dd9a48"); });

    part(() => rect(10, 43, 53, 4, (x, y) => y === 43 ? WD[5] : y === 46 ? WD[2] : WD[4]));
    part(() => rect(12, 47, 49, 10, (x, y) => mod(x - 12, 7) === 0 ? RD[0] : y === 47 ? RD[0] : x < 30 ? RD[2] : RD[1]));
    part(() => rect(29, 49, 15, 6, (x, y) => y === 49 || y === 54 || x === 29 || x === 43 ? "#f0b830" : "#7a1426"), null);
    part(() => {
      for (let j = -2; j <= 2; j++) {
        const w = 4 - Math.abs(j) * 2;
        rect(36 - w, 52 + j, w * 2 + 1, 1, j < 0 ? "#fff6b0" : "#f0b830");
      }
    }, null);

    for (const x of [19, 53]) {
      part(() => oval(x, 58, 6.5, 6.5, "#8f4a24"));
      part(() => oval(x, 58, 4.5, 4.5, "#3f1e1c"), null);
      for (let k = 0; k < 4; k++) line(x - Math.round(Math.cos(k * 0.785) * 4), 58 - Math.round(Math.sin(k * 0.785) * 4), x + Math.round(Math.cos(k * 0.785) * 4), 58 + Math.round(Math.sin(k * 0.785) * 4), "#dd9a48");
      part(() => oval(x, 58, 1.5, 1.5, "#f5c772"), "#66301f");
    }
    part(() => line(62, 45, 66, 43, WD[3]));
    part(() => { rect(31, 57, 2, 7, WD[2]); rect(40, 57, 2, 7, WD[1]); });

    lantern(13, f, 0);
    lantern(59, f, 2.2);

    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const len = t < 0.2 ? Math.round(t * 35) : t > 0.7 ? Math.round((1 - t) * 23) : 7;
      if (len < 2) continue;
      const x0 = [23, 29, 26][k], y0 = 32 - t * 10;
      part(() => {
        for (let j = 0; j < len; j++) {
          const x = x0 + Math.round(Math.sin(j * 0.65 - f * Math.PI / 6 + k) * 1.2);
          px(x, y0 - j, "#ffffff");
          if (j > 0 && j < len - 2) px(x + 1, y0 - j, "#f0eefa");
        }
      }, "#c0b4d4");
    }
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24 + 8) % 48) / 48;
      if (t < 0.75) part(() => { const x = 47 + Math.sin(t * 9) * 1.5, y = 33 - t * 9; px(x, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x + 1, y - 2, "#ffffff"); }, "#9c90b8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_ramen_stall_16bit;
},
function(){
const bld_beach_hut_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function shingle(x, y, y0, rh, tw, r) {
    const row = Math.floor((y - y0) / rh), ky = mod(y - y0, rh);
    const kx = mod(x + (row & 1) * (tw >> 1), tw);
    if (ky === rh - 1) return r[0];
    if (kx === 0) return r[1];
    if (ky === 0 && kx < tw - 2) return r[3];
    return r[2];
  }
  function spark(f, at, x, y, c = "#ffe45c") {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][t];
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : "#ffffff";
        px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
      }
    }, r > 1 ? "#a8621c" : null);
  }

  const AQ = ["#1c4a80", "#2a72b8", "#46a4dc", "#82d0f0", "#c8f0ff"];
  const WH = ["#97a4c4", "#c2d0e6", "#e6f0fa", "#ffffff"];
  const WD = ["#3f1e1c", "#66301f", "#8f4a24", "#b86c30", "#dd9a48", "#f5c772"];
  function scene(f) {
    const a = f * Math.PI / 12;
    part(() => rect(14, 26, 45, 33, (x, y) => {
      if (mod(x - 14, 5) === 0) return WH[0];
      if (y > 49) return x < 40 ? AQ[3] : AQ[2];
      return mod(x - 14, 5) === 1 ? WH[3] : x < 40 ? WH[2] : WH[1];
    }));
    part(() => rect(14, 49, 45, 2, WH[3]), AQ[1]);
    part(() => poly([[36, 11], [65, 27], [7, 27]], (x, y) =>
      shingle(x, y, 11, 4, 6, x < 36 ? [AQ[1], AQ[2], AQ[3], AQ[4]] : [AQ[0], AQ[1], AQ[2], AQ[3]])));
    part(() => rect(7, 26, 59, 3, (x, y) => y === 26 ? WH[3] : y === 27 ? WH[2] : WH[0]));
    part(() => { rect(36, 6, 1, 6, "#c98a4a"); });
    part(() => {
      for (let i = 0; i < 13; i++) {
        const w = Math.round(Math.sin(i * 0.6 - a) * Math.min(1.4, i / 4));
        const h = i < 9 ? 6 : 6 - (i - 8);
        for (let j = 0; j < h; j++) px(37 + i, 6 + w + j + Math.floor((6 - h) / 2), j < 2 ? "#ff6a4a" : j < 4 ? "#fff6e8" : "#e8343a");
      }
    });

    part(() => rect(21, 36, 30, 15, (x, y) => y < 40 ? "#3a2440" : x < 24 || x > 47 ? "#66302c" : "#8c4a30"));
    part(() => {
      rect(23, 43, 26, 1, WD[4]);
      for (const [x, c] of [[25, "#ff5a78"], [32, "#5ae078"], [39, "#ffd23c"]]) {
        poly([[x, 46], [x + 5, 46], [x + 4, 50], [x + 1, 50]], "#d8f0ff");
        oval(x + 2.5, 45, 2.6, 1.8, "#ffffff");
        rect(x + 2, 43, 2, 2, c);
        px(x + 1, 45, c);
        rect(x + 1, 48, 4, 1, c);
      }
      for (const [x, c] of [[43, "#5ab4ff"], [46, "#ff9a3c"]]) { rect(x, 39, 2, 4, c); px(x, 38, "#ffffff"); }
    }, "#2a1830");
    part(() => rect(19, 51, 34, 3, (x, y) => y === 51 ? WD[5] : y === 52 ? WD[4] : WD[2]));

    part(() => {
      for (let x = 17; x <= 55; x++) {
        const stripe = Math.floor((x - 17) / 5) % 2;
        const bot = 37 + Math.round(Math.sin(x * 0.55 - a) * 1.2) + [0, 1, 1, 1, 0][(x - 17) % 5];
        const top = x < 20 ? 31 - (x - 17) : x > 52 ? 29 + (x - 52) - 1 : 29;
        for (let y = top; y <= bot; y++) {
          const low = y > 34;
          px(x, y, stripe ? (low ? WH[1] : WH[3]) : (low ? "#e2463c" : "#ff6e58"));
        }
      }
    });
    part(() => rect(17, 28, 39, 2, WD[4]));

    part(() => rect(8, 58, 57, 6, (x, y) => mod(x * 7 + y * 5, 17) === 0 ? "#e0a85a" : y === 58 ? "#fff0b8" : "#f6d488"));
    part(() => {
      for (let j = -17; j <= 17; j++) {
        const u = j / 17;
        const w = 4.6 * Math.sqrt(1 - u * u) * (1 - 0.12 * u);
        const cx = 14 - j * 0.14, y = 44 + j;
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
          const v = (x - cx) / 4.6;
          px(x, y, Math.abs(x - cx) < 1 ? "#e8403c" : v < -0.45 ? "#fff6a8" : v < 0.35 ? "#ffd23c" : "#f09a1c");
        }
      }
    });
    part(() => { rect(10, 38, 6, 1, "#e8403c"); rect(9, 50, 8, 2, "#2a9ad8"); }, null);

    part(() => {
      for (let y = 37; y <= 55; y++) {
        for (let x = 49; x <= 67; x++) {
          const dx = x - 57, dy = y - 46, d = Math.hypot(dx, dy);
          if (d > 8.4 || d < 3.6) continue;
          const red = (Math.abs(dx) < 3) !== (Math.abs(dy) < 3);
          const hi = dx + dy < -5 && d > 5;
          px(x, y, red ? (hi ? "#ff8a6a" : dx + dy > 5 ? "#b01c2c" : "#e8343a") : (hi ? "#ffffff" : dx + dy > 5 ? "#b8c4de" : "#f0f4fc"));
        }
      }
    });

    part(() => {
      for (let x = 30; x <= 67; x++) {
        const top = 61 + Math.round(Math.sin(x * 0.42 - a) * 1.1) + (x < 36 ? 2 : 0);
        for (let y = top; y <= 64; y++) px(x, y, y === top ? "#ffffff" : y === top + 1 ? AQ[3] : AQ[2]);
      }
    }, AQ[1]);
    part(() => { for (const [x, y] of [[11, 61], [19, 63]]) { rect(x, y, 3, 1, "#ff9aa6"); px(x + 1, y - 1, "#ffd0d8"); } }, "#b8684a");
    spark(f, 0, 44, 61, "#82d0f0");
    spark(f, 16, 57, 62, "#82d0f0");
    spark(f, 32, 34, 61, "#82d0f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_beach_hut_16bit;
},
function(){
const bld_igloo_snow_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const SN = ["#8396cc", "#a8bce6", "#cbdaf6", "#e8f1ff", "#ffffff"];
  function dome(x, y) {
    const nx = (x - 36) / 27, ny = (59 - y) / 34;
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const cell = (X, Y) => {
      const v = (59 - Y) / 34, row = Math.floor(Math.asin(Math.max(0, Math.min(1, v))) / 0.27);
      const u = (X - 36) / (27 * Math.sqrt(Math.max(0.02, 1 - v * v)));
      return row * 100 + Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + (row & 1) * 0.24) / 0.48);
    };
    const c = cell(x, y);
    const l = -0.5 * nx + 0.45 * ny + 0.68 * z;
    let i = l > 0.72 ? 3 : l > 0.45 ? 2 : l > 0.15 ? 1 : 0;
    if (c !== cell(x, y - 1) || c !== cell(x - 1, y)) return SN[Math.max(0, i - 1)];
    if (c !== cell(x, y - 2)) i++;
    return SN[Math.min(4, i)];
  }

  function scene(f) {
    const flick = [0, 1, 2, 1, 0, 2, 1, 1][Math.floor(f / 3) % 8];
    part(() => {
      for (let y = 25; y <= 59; y++) {
        const v = (59 - y) / 34, s = 27.3 * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.ceil(36 - s); x <= 36 + s; x++) px(x, y, dome(x, y));
      }
    }, "#2c2a52");

    part(() => { oval(36, 47, 14, 12, SN[3]); rect(22, 47, 29, 15, SN[3]); }, "#2c2a52");
    part(() => {
      for (let y = 34; y <= 61; y++) {
        for (let x = 22; x <= 50; x++) {
          const dx = x - 36, dy = Math.min(0, y - 47), d = Math.hypot(dx, dy * 1.17);
          const out = y >= 47 ? Math.abs(dx) <= 14 : d <= 14.2;
          if (!out) continue;
          const joint = y >= 47 ? mod(y - 47, 5) === 0 : mod(Math.atan2(-dy, dx), 0.52) < 0.09;
          px(x, y, joint ? SN[1] : dx < -11 ? SN[4] : dx > 10 ? SN[2] : SN[3]);
        }
      }
    }, null);
    part(() => {
      const warm = (x, y) => {
        const d = Math.hypot(x - 36, (y - 54) * 1.15);
        return d < 4 + flick * 0.6 ? "#fff0a0" : d < 7 + flick * 0.6 ? "#ffc23c" : d < 10 + flick * 0.5 ? "#f5861c" : "#c8521c";
      };
      oval(36, 49, 9, 8, warm);
      rect(27, 49, 19, 13, warm);
    }, "#56406a");

    part(() => { rect(30, 57, 13, 2, "#b86c30"); rect(31, 59, 2, 3, "#66301f"); rect(40, 59, 2, 3, "#66301f"); rect(30, 57, 13, 1, "#f5c772"); }, "#4a2418");
    part(() => { oval(33, 55, 1.8, 1.5, "#ff9a1c"); px(32, 54, "#ffe07a"); px(33, 53, "#3a8a3a"); }, "#8a3a14");
    part(() => rect(39, 53, 2, 4, "#fff8e8"), "#8a3a14");
    const sway = [0, 0, 1, 0, -1, 0, 1, -1][Math.floor(f / 3) % 8];
    part(() => {
      oval(39.5, 50, 1, 1.5 + (flick > 1 ? 0.6 : 0), "#ffdc4a");
      px(40 + sway, 48 - (flick > 0 ? 1 : 0), "#ff8a1c");
      px(40, 51, "#ffffff");
    }, "#e05a14");

    part(() => { oval(36, 62, 30, 3, (x, y) => y < 62 ? SN[4] : y < 64 ? SN[3] : SN[2]); }, "#4a5890");
    part(() => { for (const [x, y] of [[28, 63], [33, 64], [41, 63], [47, 64]]) rect(x, y, 2, 1, SN[1]); }, null);
    part(() => rect(29, 61, 15, 2, (x, y) => y === 61 ? "#ffe0a0" : "#f8ecd8"), null);

    part(() => oval(58, 58, 5.5, 5, (x, y) => x + y < 115 ? SN[4] : x + y > 120 ? SN[2] : SN[3]), "#2c2a52");
    part(() => oval(58, 50, 4, 3.8, (x, y) => x + y < 107 ? SN[4] : x + y > 111 ? SN[2] : SN[3]), "#2c2a52");
    part(() => rect(54, 53, 9, 2, "#e8343a"), "#6a1428");
    part(() => rect(60, 55, 2, 3, "#c0242e"), "#6a1428");
    rect(56, 49, 1, 2, "#251728");
    rect(59, 49, 1, 2, "#251728");
    rect(57, 51, 2, 1, "#ff8a1c");
    part(() => { rect(55, 45, 7, 2, "#3a6ac8"); rect(56, 43, 5, 2, "#4a86e0"); px(58, 42, "#ffffff"); }, "#1c2a60");

    const flakes = [[10, 0, 1], [18, 29, 0], [27, 11, 0], [49, 5, 1], [61, 21, 0], [64, 40, 0], [8, 33, 0], [41, 37, 0], [56, 43, 1], [14, 17, 0]];
    flakes.forEach(([x, start, big], i) => {
      const y = 4 + mod(start + f, 48);
      const X = x + Math.round(Math.sin(f * Math.PI / 12 + i * 2) * 1.4);
      part(() => {
        px(X, y, "#ffffff");
        if (big) { px(X - 1, y, "#ffffff"); px(X + 1, y, "#ffffff"); px(X, y - 1, "#ffffff"); px(X, y + 1, "#ffffff"); }
      }, "#6c84c4");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_igloo_snow_16bit;
},
function(){
const veh_ambulance_mini_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function wheel(cx, cy, r, f) {
    part(() => {
      const a = f * Math.PI / 8;
      oval(cx, cy, r, r, "#4a3d58");
      oval(cx + 0.4, cy + 0.4, r - 1, r - 1, "#31263d");
      for (let k = 0; k < 6; k++) {
        const t = a + k * Math.PI / 3;
        px(cx + Math.cos(t) * (r - 0.7), cy + Math.sin(t) * (r - 0.7), "#81728f");
      }
      oval(cx, cy, r - 2.5, r - 2.5, "#eeeaf6");
      oval(cx + 0.5, cy + 0.5, r - 3.5, r - 3.5, "#aeaac4");
      for (let k = 0; k < 4; k++) {
        const t = a + k * Math.PI / 2;
        line(cx, cy, cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3), "#5c5674");
      }
      rect(cx - 1, cy - 1, 2, 2, "#ffffff");
      px(cx + Math.cos(a + 0.8) * (r - 3), cy + Math.sin(a + 0.8) * (r - 3), "#ff6a4a");
    });
  }

  function arch(x) {
    part(() => {
      for (let y = 45; y <= 53; y++) for (let i = -9; i <= 9; i++) if (Math.hypot(i, y - 55) <= 9.4) px(x + i, y, "#3a2a48");
    });
  }
  function lamp(x, on) {
    part(() => rect(x - 1, 20, 11, 2, "#8e8aa8"));
    part(() => {
      rect(x, 17, 9, 3, on ? "#ff4a3c" : "#8e1830");
      rect(x + 1, 16, 7, 1, on ? "#ff7a5a" : "#a8243c");
      if (on) { rect(x + 2, 17, 4, 2, "#fff2a0"); px(x + 3, 17, "#ffffff"); }
      else rect(x + 2, 17, 2, 1, "#d0586a");
    });
    if (on) {
      part(() => {
        line(x - 3, 17, x - 6, 16, "#ff5a3c");
        line(x - 1, 13, x - 3, 11, "#ff5a3c");
        line(x + 4, 13, x + 4, 10, "#ff5a3c");
        line(x + 9, 13, x + 11, 11, "#ff5a3c");
        line(x + 11, 17, x + 14, 16, "#ff5a3c");
      }, "#ffd878");
    }
  }

  function scene(f) {
    const dy = [0, 0, 0, -1, -1, -1, -1, 0, 0, 0, 0, 0][f % 12];
    const on = Math.floor(f / 6) % 2 === 0;
    oy = dy;
    part(() => poly([[7, 25], [8, 22], [11, 21], [47, 21], [52, 23], [60, 34], [64, 36], [66, 41], [66, 53], [7, 53]], (x, y) => {
      if (y <= 22) return "#ffffff";
      if (y >= 50) return "#a89cc0";
      if (y >= 46) return "#d4c9de";
      return x < 10 ? "#ffffff" : x > 44 && x < 47 ? "#dcd3e6" : "#f5f0f8";
    }));
    part(() => rect(7, 40, 59, 5, (x, y) => y === 40 ? "#ff7058" : y === 44 ? "#a4183a" : "#e02c3c"), null);
    part(() => {
      line(17, 42, 24, 42, "#ffffff"); line(24, 42, 26, 39, "#ffffff"); line(26, 39, 29, 45, "#ffffff");
      line(29, 45, 31, 42, "#ffffff"); line(31, 42, 38, 42, "#ffffff");
    }, null);
    const sweep = mod(f * 3, 48);
    const glass = (x, y) => {
      const d = mod(x + y - sweep - 70, 48);
      if (d < 3) return "#e8fbff";
      return y < 29 ? "#8ad4f8" : y < 32 ? "#4aa4e4" : "#2c74bc";
    };
    part(() => poly([[48, 25], [52, 25], [58, 35], [48, 35]], glass), "#40305a");
    part(() => rect(31, 26, 11, 9, glass), "#40305a");
    rect(36, 26, 1, 9, "#40305a");
    part(() => {
      oval(18, 29.5, 2.6, 2.4, "#e02c3c");
      oval(23, 29.5, 2.6, 2.4, "#e02c3c");
      poly([[16, 30], [25, 30], [20.5, 36]], "#e02c3c");
      rect(17, 28, 2, 2, "#ff9a90");
      px(17, 30, "#ff9a90");
    }, "#7a1030");
    part(() => {
      rect(12, 23, 1, 16, "#aca0c0");
      rect(45, 23, 1, 16, "#aca0c0");
      rect(45, 45, 1, 8, "#8c80a4");
      rect(12, 45, 1, 5, "#8c80a4");
      rect(48, 37, 4, 1, "#5c5276");
    }, null);
    part(() => rect(7, 33, 2, 6, (x, y) => y < 36 ? "#ff6a4a" : "#c0182c"), "#6a1428");
    part(() => rect(63, 40, 3, 4, "#ffe46a"), "#8a5a1a");
    px(63, 40, "#ffffff");
    lamp(15, on);
    lamp(34, !on);
    arch(19);
    arch(53);
    part(() => rect(6, 50, 6, 4, (x, y) => y === 50 ? "#e4e0ee" : "#8e8aa8"));
    part(() => rect(62, 49, 5, 5, (x, y) => y === 49 ? "#e4e0ee" : y === 53 ? "#6e6a88" : "#a29ebc"));
    oy = 0;
    wheel(19, 55, 7.5, f);
    wheel(53, 55, 7.5, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_ambulance_mini_16bit;
},
function(){
const veh_fire_truck_mini_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function wheel(cx, cy, r, f) {
    part(() => {
      const a = f * Math.PI / 8;
      oval(cx, cy, r, r, "#4a3d58");
      oval(cx + 0.4, cy + 0.4, r - 1, r - 1, "#31263d");
      for (let k = 0; k < 6; k++) {
        const t = a + k * Math.PI / 3;
        px(cx + Math.cos(t) * (r - 0.7), cy + Math.sin(t) * (r - 0.7), "#81728f");
      }
      oval(cx, cy, r - 2.5, r - 2.5, "#eeeaf6");
      oval(cx + 0.5, cy + 0.5, r - 3.5, r - 3.5, "#aeaac4");
      for (let k = 0; k < 4; k++) {
        const t = a + k * Math.PI / 2;
        line(cx, cy, cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3), "#5c5674");
      }
      rect(cx - 1, cy - 1, 2, 2, "#ffffff");
      px(cx + Math.cos(a + 0.8) * (r - 3), cy + Math.sin(a + 0.8) * (r - 3), "#ff6a4a");
    });
  }

  const RD = ["#6a0c20", "#a0142a", "#d22430", "#f04438", "#ff7e5c"];
  function arch(x) {
    part(() => {
      for (let y = 47; y <= 54; y++) for (let i = -8; i <= 8; i++) if (Math.hypot(i, y - 55) <= 8.3) px(x + i, y, "#3a1c30");
    });
  }
  function beacon(x, y, on) {
    part(() => {
      rect(x, y + 1, 6, 3, on ? "#ff4a3c" : "#8e1830");
      rect(x + 1, y, 4, 1, on ? "#ff8a5a" : "#a8243c");
      if (on) rect(x + 2, y + 1, 2, 2, "#fff2a0");
      rect(x, y + 4, 6, 1, "#c9c6da");
    });
    if (on) {
      part(() => {
        line(x - 3, y, x - 5, y - 2, "#ff5a3c");
        line(x + 2, y - 3, x + 2, y - 6, "#ff5a3c");
        line(x + 8, y, x + 10, y - 2, "#ff5a3c");
      }, "#ffd878");
    }
  }
  function ladder(x0, x1, top, bot, hi, lo, off) {
    part(() => {
      for (let x = x0 + 2 + off; x < x1 - 1; x += 5) {
        rect(x, top + 1, 1, bot - top - 1, lo);
        line(x, bot - 1, Math.min(x1, x + 4), top + 1, lo);
      }
      rect(x0, top, x1 - x0 + 1, 2, (x, y) => y === top ? "#ffffff" : hi);
      rect(x0, bot, x1 - x0 + 1, 2, (x, y) => y === bot ? hi : lo);
      rect(x1, top, 2, bot - top + 2, hi);
    }, "#2c2444");
  }

  function scene(f) {
    const dy = [0, -1, -1, -1, 0, 0, 0, 1, 1, 0, 0, 0][f % 12];
    const on = Math.floor(f / 4) % 2 === 0;
    oy = dy;
    part(() => rect(7, 34, 38, 20, (x, y) => y === 34 ? RD[4] : y < 37 ? RD[3] : y > 50 ? RD[1] : RD[2]));
    part(() => poly([[45, 30], [48, 27], [58, 27], [61, 29], [65, 39], [66, 42], [66, 54], [45, 54]], (x, y) =>
      y <= 28 ? RD[4] : y < 31 ? RD[3] : y > 50 ? RD[1] : RD[2]));
    const sweep = mod(f * 3, 48);
    part(() => poly([[48, 31], [58, 31], [62, 39], [48, 39]], (x, y) => {
      const d = mod(x + y - sweep - 84, 48);
      if (d < 3) return "#e8fbff";
      return y < 34 ? "#8ad4f8" : y < 37 ? "#4aa4e4" : "#2c74bc";
    }), "#3a1430");
    rect(55, 31, 1, 9, "#3a1430");
    part(() => { rect(46, 30, 1, 23, RD[0]); rect(48, 42, 4, 1, "#e4e0ee"); }, null);

    part(() => rect(10, 37, 12, 10, (x, y) => x === 10 || y === 37 ? "#ffffff" : mod(y, 3) === 0 ? "#8e8aa8" : "#cfcbe0"), RD[0]);
    rect(14, 45, 4, 1, "#3a2a48");
    part(() => oval(30, 42, 5.5, 5.5, "#cfcbe0"), RD[0]);
    part(() => oval(30, 42, 4.3, 4.3, (x, y) => {
      const d = Math.hypot(x - 30, y - 42);
      return d < 0.8 ? "#3a2a48" : mod(d, 2) < 1 ? "#8a6432" : x + y < 72 ? "#f6dca0" : "#d8ac62";
    }), null);
    part(() => rect(37, 37, 7, 10, (x, y) => x === 37 || y === 37 ? RD[3] : RD[1]), RD[0]);
    for (const [x, y] of [[39, 39], [39, 43]]) {
      part(() => { rect(x, y, 3, 3, "#ffffff"); px(x + 1, y + 1, "#e02c3c"); }, "#5c5276");
    }
    part(() => rect(7, 49, 59, 2, (x, y) => y === 49 ? "#ffffff" : "#c9c6da"), null);
    part(() => rect(63, 42, 3, 4, "#ffe46a"), "#8a5a1a");
    part(() => rect(8, 34, 2, 4, "#ffb03a"), "#8a3a14");

    part(() => rect(11, 30, 15, 4, (x, y) => y === 30 ? "#e4e0ee" : "#8e8aa8"));
    part(() => rect(15, 25, 7, 5, (x) => x < 18 ? "#cfcbe0" : "#8e8aa8"));
    const ext = Math.round(3 - 3 * Math.cos(f * Math.PI / 24));
    ladder(30 + ext, 56 + ext, 20, 22, "#aaa6c4", "#76728e", 1);
    ladder(8, 47, 18, 23, "#d8d4ea", "#9894b0", 0);
    part(() => oval(18, 24, 2, 2, "#ffd23c"), "#6a3a10");
    beacon(50, 22, on);
    beacon(10, 28, !on);

    arch(17);
    arch(33);
    arch(56);
    part(() => rect(6, 51, 4, 4, (x, y) => y === 51 ? "#ffffff" : "#8e8aa8"));
    part(() => rect(64, 50, 3, 5, (x, y) => y === 50 ? "#ffffff" : "#a29ebc"));
    oy = 0;
    wheel(17, 55, 6.8, f);
    wheel(33, 55, 6.8, f);
    wheel(56, 55, 6.8, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_fire_truck_mini_16bit;
},
function(){
const veh_police_car_mini_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function wheel(cx, cy, r, f) {
    part(() => {
      const a = f * Math.PI / 8;
      oval(cx, cy, r, r, "#4a3d58");
      oval(cx + 0.4, cy + 0.4, r - 1, r - 1, "#31263d");
      for (let k = 0; k < 6; k++) {
        const t = a + k * Math.PI / 3;
        px(cx + Math.cos(t) * (r - 0.7), cy + Math.sin(t) * (r - 0.7), "#81728f");
      }
      oval(cx, cy, r - 2.5, r - 2.5, "#eeeaf6");
      oval(cx + 0.5, cy + 0.5, r - 3.5, r - 3.5, "#aeaac4");
      for (let k = 0; k < 4; k++) {
        const t = a + k * Math.PI / 2;
        line(cx, cy, cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3), "#5c5674");
      }
      rect(cx - 1, cy - 1, 2, 2, "#ffffff");
      px(cx + Math.cos(a + 0.8) * (r - 3), cy + Math.sin(a + 0.8) * (r - 3), "#ff6a4a");
    });
  }

  function arch(x) {
    part(() => {
      for (let y = 43; y <= 52; y++) for (let i = -9; i <= 9; i++) if (Math.hypot(i, y - 53) <= 9.4) px(x + i, y, "#141024");
    });
  }

  function scene(f) {
    const dy = [0, 0, -1, -1, 0, 0][f % 6];
    [[30, 0, 6], [40, 5, 5], [48, 9, 6]].forEach(([y, ph, len]) => {
      const t = mod(f + ph, 12);
      const x1 = 8 - Math.floor(t / 2);
      if (x1 >= 4) part(() => rect(Math.max(4, x1 - len + 2), y, x1 - Math.max(4, x1 - len + 2) + 1, 1, "#aab8e0"), "#5c6894");
    });
    oy = dy;
    part(() => poly([[10, 40], [13, 37], [20, 36], [27, 25], [30, 23], [43, 23], [46, 25], [54, 36], [62, 38], [65, 41], [66, 45], [65, 52], [10, 52]], (x, y) => {
      if (y >= 43) return y === 43 ? "#6a6494" : y >= 50 ? "#1c1830" : "#322c4a";
      if (y <= 24) return "#ffffff";
      return y >= 41 ? "#c4bcd4" : y === 37 ? "#ffffff" : "#efeaf6";
    }));
    const sweep = mod(f * 4, 48);
    const glass = (x, y) => {
      const d = mod(x + y - sweep - 70, 48);
      if (d < 3) return "#e8fbff";
      return y < 29 ? "#8ad4f8" : y < 32 ? "#4aa4e4" : "#2c74bc";
    };
    part(() => poly([[29, 27], [35, 27], [35, 35], [23, 35]], glass), "#322c4a");
    part(() => poly([[38, 27], [44, 27], [50, 35], [38, 35]], glass), "#322c4a");
    part(() => { rect(22, 37, 1, 6, "#b4acc8"); rect(37, 36, 1, 6, "#b4acc8"); rect(52, 37, 1, 6, "#b4acc8"); rect(22, 44, 1, 7, "#56507a");  rect(52, 44, 1, 3, "#56507a"); }, null);
    part(() => { rect(32, 39, 3, 1, "#5c5276"); rect(47, 39, 3, 1, "#5c5276"); }, null);
    part(() => {
      poly([[37, 43], [39, 46], [42, 46], [39.5, 48], [41, 51], [37, 49], [33, 51], [34.5, 48], [32, 46], [35, 46]], (x, y) => y < 47 ? "#ffe46a" : "#e8a82c");
      px(37, 47, "#fff6c0");
    }, "#7a4a10");
    part(() => oval(52.5, 34, 1.8, 2, "#efeaf6"));
    part(() => rect(62, 40, 3, 4, "#ffe46a"), "#8a5a1a");
    px(62, 40, "#ffffff");
    part(() => rect(10, 40, 3, 4, "#e02c3c"), "#6a1428");

    const p = (f % 12) * Math.PI / 6, c = Math.cos(p), s = Math.sin(p);
    part(() => rect(29, 21, 15, 2, (x, y) => y === 21 ? "#e4e0ee" : "#8e8aa8"));
    part(() => {
      for (let y = 15; y <= 20; y++) {
        const w = [3, 4, 5, 6, 6, 6][y - 15];
        for (let i = -w; i <= w; i++) {
          const d = Math.abs(i - c * 4);
          let col = "#c01c30";
          if (s > -0.3 && d < 1.2) col = "#fff6b0";
          else if (s > -0.3 && d < 2.6) col = "#ff8a4a";
          else if (i < -w + 2) col = "#f04438";
          else if (i > w - 2) col = "#8e1028";
          px(36 + i, y, col);
        }
      }
      px(33, 16, "#ffffff");
    });
    if (c > 0.4) part(() => { line(45, 17, 50, 15, "#ff5a3c"); line(46, 20, 52, 20, "#ff5a3c"); line(42, 13, 45, 10, "#ff5a3c"); }, "#ffd878");
    if (c < -0.4) part(() => { line(27, 17, 22, 15, "#ff5a3c"); line(26, 20, 20, 20, "#ff5a3c"); line(30, 13, 27, 10, "#ff5a3c"); }, "#ffd878");
    if (s > 0.8) part(() => { line(36, 12, 36, 9, "#ff5a3c"); }, "#ffd878");

    arch(21);
    arch(53);
    part(() => rect(8, 48, 5, 4, (x, y) => y === 48 ? "#ffffff" : "#8e8aa8"));
    part(() => rect(62, 48, 5, 4, (x, y) => y === 48 ? "#ffffff" : "#8e8aa8"));
    oy = 0;
    wheel(21, 53, 7.5, f);
    wheel(53, 53, 7.5, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_police_car_mini_16bit;
},
function(){
const veh_yellow_school_bus_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  const K = "#251728";
  let cur = main, oy = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    const X = Math.round(x), Y = Math.round(y) + oy;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(X, Y - oy) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function wheel(cx, cy, r, f) {
    part(() => {
      const a = f * Math.PI / 8;
      oval(cx, cy, r, r, "#4a3d58");
      oval(cx + 0.4, cy + 0.4, r - 1, r - 1, "#31263d");
      for (let k = 0; k < 6; k++) {
        const t = a + k * Math.PI / 3;
        px(cx + Math.cos(t) * (r - 0.7), cy + Math.sin(t) * (r - 0.7), "#81728f");
      }
      oval(cx, cy, r - 2.5, r - 2.5, "#eeeaf6");
      oval(cx + 0.5, cy + 0.5, r - 3.5, r - 3.5, "#aeaac4");
      for (let k = 0; k < 4; k++) {
        const t = a + k * Math.PI / 2;
        line(cx, cy, cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3), "#5c5674");
      }
      rect(cx - 1, cy - 1, 2, 2, "#ffffff");
      px(cx + Math.cos(a + 0.8) * (r - 3), cy + Math.sin(a + 0.8) * (r - 3), "#ff6a4a");
    });
  }

  function arch(x) {
    part(() => {
      for (let y = 45; y <= 53; y++) for (let i = -9; i <= 9; i++) if (Math.hypot(i, y - 55) <= 9.4) px(x + i, y, "#3a2434");
    });
  }
  function kid(x, y, hair, shirt) {
    part(() => {
      oval(x, y + 6, 3.4, 2, shirt);
      oval(x, y + 1, 3, 3, "#ffd6b4");
      rect(x - 3, y - 2, 7, 2, hair);
      rect(x - 2, y - 3, 5, 1, hair);
      rect(x - 3, y, 1, 2, hair);
      px(x, y + 1, "#251728");
      px(x + 2, y + 1, "#251728");
      px(x - 1, y + 2, "#ff8a8a");
    }, null);
  }

  function scene(f) {
    const dy = [0, 0, -1, -2, -2, -1, 0, 0, 1, 0, 0, 0][f % 12];
    oy = dy;
    part(() => rect(14, 18, 36, 3, (x, y) => y === 18 ? "#fff6a8" : "#ffcb1f"));
    part(() => poly([[6, 25], [8, 22], [12, 20], [54, 20], [58, 21], [60, 24], [61, 36], [65, 38], [66, 41], [66, 53], [6, 53]], (x, y) => {
      if (y <= 21) return "#fff6a8";
      if (y <= 23) return "#ffe45c";
      if (y >= 50) return "#d98a0c";
      if (x > 60 && y <= 38) return "#ffe45c";
      return y >= 43 ? "#f4ad0c" : x < 9 ? "#ffe45c" : "#ffcb1f";
    }));
    const win = (x, y, w, h) => part(() => rect(x, y, w, h, (X, Y) => {
      const d = mod(X + Y - mod(f * 3, 48) - 60, 48);
      if (d < 3) return "#f0fcff";
      return Y < y + 3 ? "#c4ecff" : "#8ad0f4";
    }), "#2c2440");
    [[9, "#6a3418", "#e0485a"], [20, "#33243c", "#3a9ae0"], [31, "#e89828", "#4ab85a"]].forEach(([x, hair, shirt], k) => {
      win(x, 25, 9, 11);
      kid(x + 4, 28 + Math.round(Math.sin(f * Math.PI / 6 - k * 1.9) * 0.8), hair, shirt);
      rect(x, 36, 9, 1, "#2c2440");
    });
    win(52, 25, 7, 11);
    kid(55, 28, "#8a5a2a", "#4a5a9a");
    rect(52, 36, 7, 1, "#2c2440");

    part(() => rect(7, 39, 59, 2, "#322640"), null);
    part(() => rect(7, 46, 59, 2, "#322640"), null);
    part(() => rect(42, 25, 8, 26, "#f4ad0c"), "#2c2440");
    for (const x of [42, 46]) {
      part(() => rect(x, 26, 3, 17, (X, Y) => X + Y < x + 32 ? "#e8faff" : Y < 34 ? "#8ad0f4" : "#4a98d8"), "#2c2440");
    }
    rect(48, 45, 2, 1, "#322640");
    part(() => rect(7, 42, 2, 4, "#e02c3c"), "#6a1428");
    part(() => rect(63, 42, 3, 4, "#fff2a0"), "#8a5a1a");
    px(63, 42, "#ffffff");
    part(() => { rect(62, 49, 4, 1, "#7a4a10"); rect(62, 51, 4, 1, "#7a4a10"); }, null);
    part(() => rect(61, 29, 3, 5, "#aab6d0"), "#2c2440");

    const blink = Math.floor(f / 6) % 2 === 0;
    for (const [x, lit] of [[11, blink], [53, !blink]]) {
      part(() => {
        rect(x, 18, 4, 2, lit ? "#ff6a2c" : "#a82c24");
        if (lit) rect(x + 1, 18, 2, 1, "#fff2a0");
      });
      if (lit) part(() => { line(x - 1, 14, x - 3, 12, "#ff7a2c"); line(x + 2, 14, x + 2, 11, "#ff7a2c"); line(x + 5, 14, x + 7, 12, "#ff7a2c"); }, "#ffd878");
    }

    arch(18);
    arch(53);
    part(() => rect(5, 50, 6, 4, (x, y) => y === 50 ? "#8a86a4" : "#4a4260"));
    part(() => rect(62, 50, 5, 4, (x, y) => y === 50 ? "#8a86a4" : "#4a4260"));
    oy = 0;
    wheel(18, 55, 7.5, f);
    wheel(53, 55, 7.5, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    oy = 0;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_yellow_school_bus_16bit;
}
]);
