window.pixelBatch("7531-16bit",[
function(){
const person_lacquer_kintsugi_16bit = (() => {
  // 金継ぎ職人　12fps・48コマ
  const N = 72, P = 0;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        px(x, y, tone(r, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const q = (t + 20) % 48, prog = Math.min(1, q / 36);
  const breathe = Math.round(0.6 * Math.sin(A * 2) + 0.4);
  const NAVY = ["#101a3c", "#1c2c5e", "#2c4484", "#4262a8"];
  const SKIN = ["#c07860", "#e6a284", "#ffc8a8", "#ffe2cc"];
  part(() => poly([[13, 34 + breathe], [20, 29 + breathe], [33, 29 + breathe], [41, 35 + breathe], [42, 58], [9, 58]], NAVY));
  path([[22, 30 + breathe], [30, 43], [29, 56]], "#7a94d0", 2);
  path([[32, 30 + breathe], [27, 38]], "#e8e4f0", 2);
  path([[14, 52], [40, 52]], "#101a3c", 2);
  part(() => ell(24, 18 + breathe, 11, 11, SKIN));
  part(() => {
    ell(22, 11 + breathe, 12, 6, ["#24161c", "#43282c", "#684038", "#8c5a44"]);
    poly([[11, 12 + breathe], [17, 12 + breathe], [15, 25 + breathe], [11, 21 + breathe]], "#43282c");
    ell(12, 9 + breathe, 4, 4, ["#24161c", "#43282c", "#684038"]);
  });
  part(() => poly([[12, 12 + breathe], [33, 10 + breathe], [34, 14 + breathe], [12, 16 + breathe]], ["#1c2c5e", "#4262a8", "#e8e4f0"], "v"));
  path([[24, 21 + breathe], [25, 22 + breathe], [28, 22 + breathe], [29, 21 + breathe]], K);
  path([[32, 21 + breathe], [33, 22 + breathe], [34, 21 + breathe]], K);
  path([[24, 18 + breathe], [28, 18 + breathe]], "#43282c");
  rect(22, 24 + breathe, 3, 2, "#f07880"); px(30, 26 + breathe, "#8c3040"); px(31, 26 + breathe, "#8c3040");
  part(() => poly([[5, 58], [66, 58], [66, 64], [5, 64]], ["#4a2418", "#7a4224", "#a86434", "#cc8a4c"], "v"));
  path([[9, 61], [30, 61]], "#4a2418"); path([[40, 62], [62, 62]], "#4a2418");
  const BLUE = ["#14386c", "#205a9c", "#3884c4", "#66b0e0", "#b4e4f8"];
  part(() => rect(43, 56, 13, 3, "#205a9c"));
  part(() => poly([[34, 43], [65, 43], [63, 50], [57, 56], [42, 56], [36, 50]], BLUE, "h"));
  part(() => ell(49.5, 43, 15.5, 3.5, ["#14386c", "#205a9c", "#3884c4"]));
  path([[38, 49], [41, 51], [44, 49], [47, 51], [50, 49], [53, 51], [56, 49], [59, 51], [61, 49]], "#b4e4f8");
  const crack = [[58, 44], [54, 47], [57, 50], [53, 52], [55, 55]];
  path(crack, "#0a1a38");
  const branch = [[54, 47], [49, 46], [46, 49]];
  path(branch, "#0a1a38");
  const all = [[58, 44], [54, 47], [49, 46], [46, 49], [49, 46], [54, 47], [57, 50], [53, 52], [55, 55]];
  const n = prog * (all.length - 1), i = Math.floor(n), f = n - i;
  const j = Math.min(all.length - 1, i + 1);
  const tip = [all[i][0] + (all[j][0] - all[i][0]) * f, all[i][1] + (all[j][1] - all[i][1]) * f];
  const done = all.slice(0, i + 1).concat([tip]);
  path(done, "#ffd040", 2);
  for (let k = 0; k < done.length; k++) px(done[k][0], done[k][1], "#fff4a8");
  const hand = [tip[0] - 9, tip[1] - 14];
  part(() => cap(28, 36 + breathe, 33, 45, 5, 4, NAVY));
  part(() => cap(33, 45, hand[0], hand[1] + 2, 3.5, 2.5, NAVY));
  part(() => line(hand[0] - 3, hand[1] - 7, tip[0] - 2, tip[1] - 3, "#c89050", 2));
  part(() => line(tip[0] - 2, tip[1] - 3, tip[0], tip[1] - 1, "#3a2420", 1));
  px(tip[0], tip[1], "#ffe060");
  part(() => ell(hand[0], hand[1], 3.5, 3, SKIN));
  seal();
  if (q >= 36) spark(54, 49, [1, 2, 3, 4, 4, 3, 3, 2, 2, 1, 1, 0][q - 36]);
  else spark(tip[0] + 1, tip[1], 1 + (q % 6 < 3 ? 1 : 0));
  twinkle(t, 40, 62, 34);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_lacquer_kintsugi_16bit;
},
function(){
const nonogram_pixel_grid_16bit = (() => {
  // お絵かきロジック盤　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const q = (t + 34) % 48;
  const heart = [".......", ".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
  const cells = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (heart[j][i] === "#") cells.push([i, j]);
  part(() => poly([[6, 8], [8, 6], [64, 6], [66, 8], [66, 64], [64, 66], [8, 66], [6, 64]], ["#2c6c78", "#3c94a0", "#58bcc0", "#8ce0dc"]));
  path([[9, 8], [62, 8]], "#c8fff4"); path([[8, 9], [8, 62]], "#c8fff4");
  part(() => rect(14, 14, 50, 50, "#f8f6ff"));
  const n = q < 30 ? Math.floor(q / 30 * cells.length) + 1 : q < 44 ? cells.length : Math.max(0, cells.length - (q - 43) * 7);
  const glow = q >= 30 && q < 44;
  for (let i = 0; i <= 7; i++) { rect(14 + i * 7, 14, 1, 50, "#a8a0c8"); rect(14, 14 + i * 7, 50, 1, "#a8a0c8"); }
  for (let k = 0; k < Math.min(n, cells.length); k++) {
    const x = 15 + cells[k][0] * 7, y = 15 + cells[k][1] * 7;
    const hot = glow && (q % 6) < 3;
    rect(x, y, 6, 6, glow ? (hot ? "#ff6c94" : "#e8386c") : "#342c50");
    rect(x, y, 5, 1, glow ? "#ffc4d4" : "#6c6094"); rect(x, y, 1, 5, glow ? "#ffc4d4" : "#6c6094");
    rect(x + 1, y + 5, 5, 1, glow ? "#a01c50" : "#1a1430"); rect(x + 5, y + 1, 1, 5, glow ? "#a01c50" : "#1a1430");
    if (glow) rect(x + 1, y + 1, 2, 2, "#ffffff");
  }
  const marks = [[0, 0], [2, 1], [3, 0], [3, 0], [2, 1], [1, 1], [0, 1]];
  const count = [[0], [2, 2], [7], [7], [5], [3], [1]];
  for (let j = 0; j < 7; j++) {
    const w = count[j].length > 1 ? 2 : Math.min(4, 1 + Math.floor(count[j][0] / 2));
    if (!count[j][0]) continue;
    if (count[j].length > 1) { rect(9, 16 + j * 7, 2, 3, "#fff0a0"); rect(12, 16 + j * 7, 1, 3, "#fff0a0"); }
    else rect(13 - w, 16 + j * 7, w, 3, "#fff0a0");
    rect(16 + j * 7, 13 - (marks[j][0] + marks[j][1] + 1), 3, marks[j][0] + marks[j][1] + 1, "#fff0a0");
  }
  if (q < 30) {
    const c = cells[Math.min(n, cells.length) - 1];
    const x = 14 + c[0] * 7, y = 14 + c[1] * 7;
    path([[x, y], [x + 7, y], [x + 7, y + 7], [x, y + 7], [x, y]], "#ffb020");
    part(() => poly([[x + 4, y + 4], [x + 7, y + 5], [x + 13, y + 11], [x + 11, y + 13], [x + 5, y + 7]], ["#c87010", "#f8b020", "#ffe060"]));
  }
  seal();
  if (glow) { spark(19, 20, 2 + (q % 4 < 2 ? 1 : 0)); spark(59, 55, 2 + (q % 4 < 2 ? 0 : 1)); }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nonogram_pixel_grid_16bit;
},
function(){
const electric_pizza_oven_dome_16bit = (() => {
  // 卓上ドーム型ピザ窯　12fps・48コマ
  const N = 72, P = 0;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        px(x, y, tone(r, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function steam(x, y, h, t, seed) {
    const p = [];
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      p.push([Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 2), Math.round(y - k), k < h - 4]);
    }
    for (const q of p) for (let dx = -1; dx <= (q[2] ? 2 : 1); dx++) { px(q[0] + dx, q[1] - 1, "#8f88ad"); px(q[0] + dx, q[1] + 1, "#8f88ad"); }
    for (const q of p) { px(q[0] - 1, q[1], "#8f88ad"); px(q[0] + (q[2] ? 2 : 1), q[1], "#8f88ad"); }
    for (const q of p) { px(q[0], q[1], "#ffffff"); if (q[2]) px(q[0] + 1, q[1], "#dfe6fb"); }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const RED = ["#5c0a1c", "#8e1022", "#c01c28", "#e83a32", "#ff6c50"];
  const STEEL = ["#4c4864", "#7a7894", "#aaaac0", "#d4d6e4", "#f4f6ff"];
  part(() => { rect(13, 61, 8, 4, "#3a3448"); rect(51, 61, 8, 4, "#3a3448"); });
  part(() => {
    const p = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + i / 24 * Math.PI;
      p.push([36 + Math.cos(a) * 28, 50 + Math.sin(a) * 33]);
    }
    poly(p, RED);
  });
  path(bez([15, 40], [17, 23], [31, 20]), "#ff9c80", 2);
  rect(14, 43, 2, 4, "#ff9c80");
  part(() => { rect(29, 13, 3, 5, "#aaaac0"); rect(41, 13, 3, 5, "#7a7894"); });
  part(() => cap(29, 12, 43, 12, 2.5, 2.5, ["#14101c", "#2c2838", "#4c465c", "#7c7690"]));
  const arch = (r, ry) => {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + i / 16 * Math.PI;
      p.push([36 + Math.cos(a) * r, 37 + Math.sin(a) * ry]);
    }
    return p.concat([[36 + r, 49], [36 - r, 49]]);
  };
  part(() => poly(arch(19, 13), STEEL));
  const flick = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(t / 3) % 8];
  part(() => poly(arch(16, 10), ["#e85c10", "#ff8a18", "#ffb430", "#ffd860"].slice(0, 3 + (flick > 0 ? 1 : 0)), "v"));
  for (let x = 24; x <= 48; x += 3) rect(x, 30 + (x % 2), 2, 1, flick === 2 ? "#fff6b0" : "#ffe070");
  part(() => ell(36, 43, 14, 5, ["#a8581c", "#d88a30", "#f0b450"]));
  ell(36, 42, 11.5, 3.6, ["#f4a828", "#ffd040", "#ffe880"]);
  for (const [x, y] of [[29, 42], [35, 40], [42, 42], [36, 44]]) { rect(x, y, 3, 2, "#c8281c"); px(x, y, "#ff7050"); }
  for (const [x, y] of [[32, 43], [39, 40], [44, 43]]) { px(x, y, "#3c8c34"); px(x + 1, y, "#6cc450"); }
  if (t % 16 < 6) { px(33, 41, "#ffffff"); px(40, 44, "#fff8c0"); }
  part(() => poly([[7, 49], [65, 49], [64, 60], [61, 62], [11, 62], [8, 60]], STEEL, "v"));
  path([[10, 51], [61, 51]], "#ffffff");
  for (const [x, a] of [[18, -0.7], [54, 0.9]]) {
    part(() => ell(x, 56, 4.5, 4.5, ["#100c18", "#24202e", "#443e54", "#706884"]));
    line(x, 56, x + Math.sin(a) * 3, 56 - Math.cos(a) * 3, "#ffffff");
  }
  part(() => rect(29, 55, 14, 3, "#4c4864"));
  rect(31, 56, 2, 1, t % 24 < 12 ? "#60ff80" : "#2c9c48"); rect(36, 56, 2, 1, "#ff9020"); rect(40, 56, 2, 1, "#ff9020");
  seal();
  for (const [x, s] of [[17, 0], [54, 2]]) steam(x, 20 + s, 13, t, s);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_pizza_oven_dome_16bit;
},
function(){
const drafting_lead_holder_16bit = (() => {
  // 製図用芯ホルダー　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        px(x, y, tone(r, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const press = Math.max(0, Math.min(1, Math.min((t - 6) / 5, (38 - t) / 5)));
  const c = Math.SQRT1_2;
  const P = (s, v) => [59 - s * c + v * c, 13 + s * c + v * c];
  const Q = (list, ramp, edge) => part(() => poly(list.map(q => P(q[0], q[1])), ramp, undefined), edge);
  const L = (a, b, c2, d, col, w) => { const p = P(a, b), r = P(c2, d); line(p[0], p[1], r[0], r[1], col, w); };
  const SILVER = ["#5c5c78", "#8c8ca8", "#bcc0d4", "#e4e8f4", "#ffffff"];
  const BLUE = ["#0c1844", "#142870", "#1e40a0", "#3464cc", "#6c9cf0"];
  const k = press * 3.5;
  Q([[k - 1, -3], [k + 3, -4.5], [13, -3], [13, 3], [k + 3, 4.5], [k - 1, 3]], SILVER);
  L(k + 3, -3, k + 3, 3, "#5c5c78", 1);
  Q([[9, -6], [13, -6], [13, 6], [9, 6]], SILVER);
  Q([[12, -6], [46, -6], [46, 6], [12, 6]], BLUE);
  L(14, -5, 45, -5, "#142870", 2);
  L(14, -1, 45, -1, "#8cb8ff", 1);
  L(14, 1, 45, 1, "#3464cc", 2);
  L(14, 4, 45, 4, "#6c9cf0", 1);
  L(19, -3, 29, -3, "#e4e8f4", 1);
  part(() => { const a = P(13, -8), b = P(29, -8); cap(a[0], a[1], b[0], b[1], 1.2, 1.2, SILVER); });
  Q([[12, -8], [16, -8], [16, -5], [12, -5]], SILVER);
  Q([[45, -6.5], [59, -5], [59, 5], [45, 6.5]], SILVER);
  for (let s = 47; s < 58; s += 3) { L(s, -5, s, 5, "#5c5c78", 1); L(s + 1, -5, s + 1, 5, "#ffffff", 1); }
  const tipLen = 66 + press * 8;
  Q([[56, -1.6], [tipLen, -1.6], [tipLen + 3, 0], [tipLen, 1.6], [56, 1.6]], ["#14121c", "#2c2a38", "#54526a"], K);
  const o = 1.5 + press * 3;
  for (const side of [-1, 1]) {
    Q([[58, side * 4], [63, side * (o + 2.2)], [68, side * (o + 0.6)], [67, side * o * 0.6], [62, side * (o - 0.2)], [58, side * 1.5]], SILVER);
  }
  Q([[58, -1], [66, -0.5], [66, 0.8], [58, 1.2]], ["#8c8ca8", "#bcc0d4"], null);
  Q([[58, -5], [61, -4.5], [61, 4.5], [58, 5]], SILVER);
  seal();
  twinkle(t, 14, 16, 46, "#a0c8ff");
  twinkle(t, 2, 47, 18, "#a0c8ff");
  if (t > 4 && t < 12) { const p = P(-2, -9); line(p[0] - 2, p[1] - 1, p[0], p[1] + 2, "#ffb020", 2); line(p[0] + 4, p[1] + 2, p[0] + 4, p[1] + 6, "#ffb020", 2); }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drafting_lead_holder_16bit;
},
function(){
const mudroom_cubby_locker_16bit = (() => {
  // 玄関の収納棚　12fps・48コマ
  const N = 72, P = 0;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const WOOD = ["#9c94ac", "#c4bcd0", "#e4deea", "#faf6fc", "#ffffff"];
  const BACK = ["#7c6c80", "#948498", "#aa9cae"];
  part(() => rect(11, 9, 50, 52, "#aa9cae"));
  for (let x = 17; x < 58; x += 7) rect(x, 23, 1, 26, "#8c7c90");
  part(() => poly([[7, 6], [65, 6], [65, 10], [7, 10]], WOOD, "v"));
  part(() => rect(11, 10, 50, 13, "#6c5c74"));
  const box = (x, ramp, lid) => {
    part(() => poly([[x, 14], [x + 13, 14], [x + 13, 23], [x, 23]], ramp));
    part(() => rect(x - 1, 13, 15, 2, lid));
    rect(x + 4, 17, 5, 2, "#fff4d0"); rect(x + 4, 19, 5, 1, ramp[0]);
  };
  box(12, ["#8c3c44", "#c05860", "#e88078", "#ffa89c"], "#ffa89c");
  box(29, ["#8c6428", "#b88c3c", "#dcb458", "#f4d880"], "#f4d880");
  box(46, ["#2c6c5c", "#3c947c", "#58bc98", "#88e0bc"], "#88e0bc");
  for (const x of [26, 43]) part(() => poly([[x, 10], [x + 3, 10], [x + 3, 23], [x, 23]], WOOD, "h"));
  part(() => poly([[10, 23], [62, 23], [62, 26], [10, 26]], WOOD, "v"));
  part(() => poly([[13, 29], [59, 29], [59, 34], [13, 34]], WOOD, "v"));
  for (const x of [7, 60]) part(() => poly([[x, 9], [x + 5, 9], [x + 5, 65], [x, 65]], WOOD, "h"));
  const hook = x => {
    part(() => { rect(x - 1, 30, 3, 5, "#e8b440"); rect(x - 2, 36, 2, 2, "#c88c24"); rect(x - 1, 37, 3, 2, "#e8b440"); rect(x + 1, 35, 2, 3, "#ffdc70"); }, "#5c3410");
    px(x - 1, 30, "#fff4b0");
  };
  hook(20); hook(36); hook(52);
  const sw = Math.sin(A) * 2.6;
  path([[36, 37], [31 + sw, 45]], "#16204c", 2);
  path([[36, 37], [41 + sw, 45]], "#16204c", 2);
  part(() => poly([[29 + sw, 43], [43 + sw, 43], [45 + sw, 50], [42 + sw, 53], [30 + sw, 53], [27 + sw, 50]], ["#101a40", "#1c2c64", "#2c4490", "#4c6cbc"]));
  part(() => poly([[29 + sw, 43], [43 + sw, 43], [42 + sw, 48], [36 + sw, 49], [30 + sw, 48]], ["#1c2c64", "#2c4490", "#4c6cbc"]), "#101a40");
  rect(35 + sw, 47, 3, 3, "#ffd050"); px(35 + sw, 47, "#fff4b0");
  part(() => {
    ell(50, 43, 4, 6, ["#c85860", "#f08080", "#ffb0a8"]);
    rect(48, 39, 5, 2, "#ffe0dc");
  });
  part(() => poly([[10, 53], [62, 53], [62, 57], [10, 57]], ["#8c4c28", "#b87040", "#d89458", "#f4bc7c"], "v"));
  part(() => rect(12, 57, 48, 7, "#5c4c64"));
  const shoe = (x, ramp) => {
    part(() => { ell(x + 4, 62, 4.5, 2.4, ramp); rect(x + 6, 59, 4, 4, ramp[1]); });
    rect(x, 64, 11, 1, "#f4f0f8"); px(x + 3, 61, "#ffffff");
  };
  shoe(15, ["#a81c30", "#d83844", "#ff7068"]);
  shoe(27, ["#a81c30", "#d83844", "#ff7068"]);
  shoe(43, ["#14588c", "#2484c0", "#58b8e8"]);
  seal();
  twinkle(t, 20, 52, 32);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mudroom_cubby_locker_16bit;
},
function(){
const overhead_projector_ohp_16bit = (() => {
  // オーバーヘッドプロジェクター　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const BODY = ["#3c3a4c", "#5c5a70", "#848298", "#aeacbc", "#d8d6e2"];
  const flick = Math.sin(A * 4) > 0;
  part(() => { rect(10, 63, 7, 3, "#2c2838"); rect(46, 63, 7, 3, "#2c2838"); });
  part(() => poly([[7, 47], [55, 47], [55, 63], [7, 63]], BODY, "v"));
  part(() => poly([[13, 40], [50, 40], [57, 47], [6, 47]], ["#848298", "#aeacbc", "#d8d6e2"], "v"));
  part(() => poly([[16, 41], [46, 41], [50, 46], [12, 46]], flick ? ["#fff0a0", "#fff8d0", "#ffffff"] : ["#ffe888", "#fff4bc", "#ffffff"]));
  path([[20, 43], [30, 43]], "#58b8e8"); path([[23, 45], [40, 45]], "#e86c8c"); path([[34, 43], [42, 43]], "#58b060");
  for (let x = 12; x < 32; x += 4) rect(x, 51, 2, 8, "#2c2838");
  part(() => ell(47, 55, 4.5, 4.5, ["#14101c", "#2c2838", "#4c465c", "#7c7690"]));
  line(47, 55, 50, 53, "#ffffff");
  part(() => ell(38, 55, 2, 2, ["#a01c20", "#e83838", "#ff9080"]));
  part(() => poly([[52, 12], [57, 12], [57, 47], [52, 47]], BODY, "h"));
  part(() => rect(50, 32, 9, 5, "#3c3a4c"));
  part(() => ell(59, 34, 2.5, 2.5, ["#2c2838", "#5c5a70", "#aeacbc"]));
  part(() => poly([[34, 17], [53, 14], [53, 19], [35, 22]], BODY, "v"));
  part(() => poly([[20, 20], [38, 17], [40, 25], [22, 27]], BODY));
  part(() => ell(30, 27, 8, 3, ["#14284c", "#2c5c94", "#68b4e4", "#d0f4ff"]));
  part(() => poly([[20, 19], [37, 6], [40, 9], [34, 18]], ["#4c7cac", "#8cc4e8", "#d0f0ff", "#ffffff"]));
  path([[24, 17], [36, 8]], "#ffffff");
  seal();
  const phase = Math.floor(t / 2) % 6;
  part(() => {
    for (let k = 0; k < 18; k++) {
      const x = 20 - k, cy = 19 - k * 0.5, half = 2 + k * 0.42;
      for (let y = Math.round(cy - half); y <= cy + half; y++) {
        const d = Math.abs(y - cy) / half;
        px(x, y, (k + phase) % 6 < 2 ? "#ffffff" : d < 0.4 ? "#fffbe0" : d < 0.75 ? "#fff2a8" : "#ffe070");
      }
    }
  }, "#c8901c");
  for (let k = 0; k < 3; k++) {
    const y = 38 - ((t + k * 16) % 48) / 3;
    px(22 + k * 8, y, "#ffe060"); px(22 + k * 8, y + 1, "#fff8c8");
  }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return overhead_projector_ohp_16bit;
},
function(){
const lorenz_butterfly_attractor_16bit = (() => {
  // ローレンツの蝶　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const O = [36, 45];
  const P = (side, s, th) => {
    const u = (1 - Math.cos(th)) / 2, v = Math.sin(th);
    return [O[0] + side * s * (27 * u + 8 * v), O[1] - s * (31 * u - 13 * v)];
  };
  const loopPts = (side, s) => {
    const p = [];
    for (let i = 0; i <= 40; i++) p.push(P(side, s, i / 40 * Math.PI * 2));
    return p;
  };
  part(() => ell(36, 63, 17, 4, ["#1c1830", "#383454", "#5c587c", "#8c88ac"]));
  part(() => poly([[34, 45], [38, 45], [39, 61], [33, 61]], ["#8c5c14", "#c89028", "#f4c848", "#fff0a0"], "h"));
  for (const [side, main, dim, light] of [[-1, "#2858d0", "#1c388c", "#6c9cff"], [1, "#20a8d8", "#146890", "#8ce8ff"]]) {
    part(() => path(loopPts(side, 1), main, 2), "#0c1438");
    part(() => path(loopPts(side, 0.76), dim, 2), "#0c1438");
    part(() => path(loopPts(side, 0.52), main, 1), "#0c1438");
    path(loopPts(side, 0.9), dim, 1);
    path(loopPts(side, 1).slice(14, 27), light, 1);
    path(loopPts(side, 0.76).slice(12, 24), light, 1);
  }
  const at = k => {
    const m = ((k % 48) + 48) % 48, loop = Math.floor(m / 12);
    return P(loop % 2 ? 1 : -1, [1, 1, 0.76, 0.76][loop], (m % 12) / 12 * Math.PI * 2);
  };
  for (let k = 16; k >= 1; k--) {
    const p = at(t + 6 - k * 0.3);
    rect(p[0] - (k < 8 ? 1 : 0), p[1] - (k < 8 ? 1 : 0), k < 8 ? 2 : 1, k < 8 ? 2 : 1, k < 6 ? "#ffe060" : "#e89420");
  }
  const h = at(t + 6);
  part(() => ell(h[0], h[1], 3, 3, ["#e89420", "#ffd030", "#fff080", "#ffffff"]), "#6c3808");
  part(() => ell(36, 45, 2.5, 2.5, ["#8c5c14", "#f4c848", "#fff0a0"]));
  seal();
  twinkle(t, 4, 12, 56, "#8ce8ff");
  twinkle(t, 28, 60, 57, "#8ce8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return lorenz_butterfly_attractor_16bit;
},
function(){
const railroad_water_crane_16bit = (() => {
  // 給水柱　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const IRON = ["#0c2c24", "#14483a", "#1e6850", "#2e8c68", "#5cc494"];
  part(() => { for (let x = 6; x < 66; x += 10) rect(x, 63, 6, 3, "#7a4a28"); });
  part(() => poly([[5, 60], [67, 60], [67, 63], [5, 63]], ["#4c4864", "#8886a0", "#c8cade", "#ffffff"], "v"));
  part(() => poly([[7, 53], [31, 53], [33, 60], [5, 60]], IRON, "v"));
  for (const x of [9, 16, 23, 29]) { px(x, 57, "#a8ecc8"); px(x, 58, "#0c2c24"); }
  part(() => poly([[14, 16], [24, 16], [24, 53], [14, 53]], IRON, "h"));
  for (const y of [20, 34, 47]) part(() => poly([[12, y], [26, y], [26, y + 4], [12, y + 4]], IRON, "h"));
  part(() => ell(19, 14, 8, 6, IRON));
  part(() => { rect(18, 5, 3, 4, "#2e8c68"); ell(19, 6, 2.5, 2.5, ["#8c5c14", "#e8b440", "#fff0a0"]); });
  part(() => line(20, 7, 49, 14, "#8886a0", 1));
  part(() => poly([[23, 13], [57, 13], [59, 16], [59, 21], [23, 21]], IRON, "v"));
  path([[26, 15], [53, 15]], "#8ce0b4");
  for (let x = 30; x <= 52; x += 11) { rect(x, 13, 2, 8, "#0c2c24"); px(x, 14, "#a8ecc8"); }
  const sw = Math.sin(A) * 1.6;
  part(() => {
    const p = bez([55, 22], [57 + sw, 32], [52 + sw, 41], 14);
    for (let i = 0; i < p.length; i++) ell(p[i][0], p[i][1], 3.4, 3.4, ["#14101c", "#2c2838", "#4c465c", "#7c7690"]);
  });
  path(bez([53, 23], [55 + sw, 31], [50 + sw, 39]), "#9c96b4");
  part(() => poly([[52, 20], [60, 20], [60, 25], [52, 25]], ["#8c5c14", "#c89028", "#f4c848", "#fff0a0"]));
  part(() => poly([[47 + sw, 40], [56 + sw, 43], [54 + sw, 47], [46 + sw, 43]], ["#8c5c14", "#c89028", "#f4c848", "#fff0a0"]));
  const wx = 27, wy = 40, a = A;
  part(() => {
    for (let k = 0; k < 24; k++) ell(wx + Math.cos(k * Math.PI / 12) * 6, wy + Math.sin(k * Math.PI / 12) * 6, 1, 1, ["#8c1c20", "#d83834", "#ff7c64"]);
    for (let k = 0; k < 2; k++) line(wx - Math.cos(a / 4 + k * Math.PI / 2) * 5, wy - Math.sin(a / 4 + k * Math.PI / 2) * 5, wx + Math.cos(a / 4 + k * Math.PI / 2) * 5, wy + Math.sin(a / 4 + k * Math.PI / 2) * 5, "#d83834");
  });
  part(() => ell(wx, wy, 2, 2, ["#8c5c14", "#e8b440", "#fff0a0"]));
  seal();
  const WATER = ["#1c70c4", "#48b4f4", "#b8ecff"];
  for (let k = 0; k < 2; k++) {
    const p = ((t + k * 8) % 16) / 16, y = 48 + p * p * 10, x = 49 + sw * (1 - p);
    part(() => { ell(x, y, 1.8, 2, WATER); px(x, y - 3, "#48b4f4"); }, "#10386c");
  }
  const s = (t % 8);
  part(() => ell(50, 59, 7 + (s < 4 ? 1 : 0), 1.6, WATER), "#10386c");
  if (s < 4) { px(42 - s, 57 - s, "#b8ecff"); px(58 + s, 57 - s, "#b8ecff"); }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return railroad_water_crane_16bit;
},
function(){
const cinder_cone_rim_16bit = (() => {
  // スコリア丘　12fps・48コマ
  const N = 72, P = 0;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const ASH = ["#141018", "#241e28", "#37303c", "#4e4652", "#6c626c"];
  part(() => poly([[5, 60], [13, 49], [25, 30], [29, 27], [43, 27], [47, 31], [58, 48], [67, 60], [60, 64], [36, 66], [12, 64]], ASH));
  let s = 7;
  const rnd = () => (s = (s * 137 + 59) % 9973) / 9973;
  for (let i = 0; i < 210; i++) {
    const y = 31 + Math.floor(rnd() * 32), half = 9 + (y - 28) * 0.72;
    const x = 36 + (rnd() * 2 - 1) * Math.min(28, half);
    const lit = x < 34;
    const red = rnd() < 0.12;
    rect(x, y, 2, 1, red ? (lit ? "#b4604c" : "#6c3434") : lit ? "#8c8290" : "#54485c");
    rect(x, y + 1, 2, 1, "#141018");
  }
  path([[28, 30], [22, 44], [15, 55]], "#8c8290");
  path([[40, 33], [44, 45], [42, 52], [46, 62]], "#141018", 2);
  path([[31, 34], [28, 46], [30, 56]], "#241e28", 2);
  part(() => ell(36, 27, 11, 4, ["#4e4652", "#6c626c", "#8c8290", "#b0a6b0"]));
  part(() => ell(36, 28, 7.5, 2.4, ["#100c14", "#241418", "#4c1c1c"]), null);
  const glow = Math.sin(A * 2);
  rect(34, 29, 5, 1, glow > 0 ? "#e8642c" : "#a83c24");
  if (glow > 0.5) rect(35, 29, 2, 1, "#ffb448");
  path([[26, 27], [30, 24], [36, 23]], "#d0c8d0");
  for (const [x, y, r] of [[10, 61, 4], [18, 64, 2.5], [60, 62, 3.5], [52, 65, 2], [33, 65, 2]]) {
    part(() => ell(x, y, r, r * 0.75, ASH.slice(1).concat("#8c8290")));
  }
  seal();
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 18; i++) {
      const y = 22 - i;
      if ((i + 48 - Math.floor(t / 2) + k * 4) % 12 >= 8) continue;
      const x = 29 + k * 7 + Math.sin(i * 0.55 - t * Math.PI / 12 + k * 2) * 2.4;
      rect(x - 1, y, 4, 1, "#aaa4c4");
      rect(x, y, 2, 1, i < 10 ? "#ffffff" : "#dcd8ee");
    }
  }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cinder_cone_rim_16bit;
},
function(){
const bg_lighthouse_spiral_stairs_16bit = (() => {
  // 灯台の螺旋階段　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const WALL = ["#8c88a8", "#aeaac4", "#d0ccdc", "#ece8f0", "#fffcf8"];
  part(() => {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI + i / 20 * Math.PI;
      p.push([36 + Math.cos(a) * 29, 25 + Math.sin(a) * 20]);
    }
    poly(p.concat([[65, 66], [7, 66]]), WALL, "h");
  });
  for (let y = 13; y < 60; y += 8) {
    for (let x = 9; x < 63; x += 12) {
      const ox = (y % 16 === 13) ? 0 : 6;
      if (y < 20 && (x + ox < 20 || x + ox > 50)) continue;
      rect(x + ox, y, 7, 1, "#b8b4cc");
    }
  }
  part(() => ell(24, 23, 10, 10, ["#6c4418", "#a87428", "#dcac48", "#fff0a0"]));
  part(() => ell(24, 23, 7.5, 7.5, "#80d0f4"));
  for (let y = 16; y <= 30; y++) {
    for (let x = 17; x <= 31; x++) {
      if ((x - 24) * (x - 24) + (y - 23) * (y - 23) > 52) continue;
      if (y >= 24) px(x, y, y < 27 ? "#2888d0" : "#1860a8");
      else if (y < 19) px(x, y, "#58b4ec");
      if (y >= 25 && (x + Math.floor(t / 4) + y * 3) % 8 < 2) px(x, y, "#c0ecff");
    }
  }
  rect(26, 19, 4, 2, "#ffffff"); rect(27, 18, 2, 1, "#ffffff");
  path([[24, 16], [24, 30]], "#a87428"); path([[17, 23], [31, 23]], "#a87428");
  for (let k = 0; k < 24; k++) {
    const d = 9 + k * 1.3;
    for (let w = -5; w <= 5; w++) {
      const x = Math.round(24 + d * 0.55 + w), y = Math.round(23 + d * 0.95 - w * 0.6);
      if (y > 62 || x > 60) continue;
      px(x, y, (x + y) % 3 === 0 ? "#fff4b0" : Math.abs(w) === 5 ? "#ffecb8" : "#fffae0");
    }
  }
  const steps = [[47, 61, 17], [41, 55, 15], [42, 48, 14], [49, 43, 14], [52, 36, 12], [47, 30, 11], [40, 27, 8], [42, 20, 8], [48, 16, 7]];
  part(() => poly([[54, 12], [58, 12], [58, 66], [54, 66]], ["#54101c", "#8c1c24", "#c43430", "#ec6450"], "h"));
  for (let i = steps.length - 1; i >= 0; i--) {
    const [x, y, w] = steps[i];
    part(() => poly([[x - w / 2, y], [56, y - 3], [56, y + 1], [x - w / 2, y + 3]], ["#8c1c24", "#c43430", "#ec6450", "#ff9478"], "v"), "#4c0c18");
    path([[x - w / 2, y], [55, y - 3]], "#ffa488");
  }
  const rail = steps.map(([x, y, w]) => [x - w / 2 + 1, y - 9]);
  for (let i = 0; i < steps.length; i++) line(rail[i][0], rail[i][1], rail[i][0], steps[i][1], "#6c1420", 1);
  path(rail, "#4c0c18", 3);
  path(rail, "#e8503c", 1);
  for (const p of rail) px(p[0], p[1], "#ffc0a0");
  part(() => poly([[7, 62], [65, 62], [65, 66], [7, 66]], ["#4c3440", "#74505c", "#9c7478"], "v"));
  seal();
  for (let i = 0; i < 9; i++) {
    const p = ((t + i * 11) % 48) / 48;
    const x = 27 + (i * 7) % 22 + Math.sin(A + i) * 2, y = 30 + (i * 13) % 27 - Math.sin(p * Math.PI * 2) * 3;
    px(x, y, "#f0b030");
    if ((t + i * 5) % 16 < 6) { px(x - 1, y, "#ffd860"); px(x + 1, y, "#ffd860"); px(x, y - 1, "#ffd860"); px(x, y + 1, "#ffd860"); px(x, y, "#ffffff"); }
  }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_lighthouse_spiral_stairs_16bit;
}
]);
