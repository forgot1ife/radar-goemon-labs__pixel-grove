window.pixelBatch("9831-16bit",[
function(){
const bld_watchtower_wood_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 縦置き円柱の陰影（ramp は暗い順）
  function cyl(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.12)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  const LOG = ["#4a2614", "#70401e", "#9a5c2a", "#c6843e", "#e6ae60"];
  function log(x0, y0, x1, y1, w, dim) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    part(() => {
      poly([[x0 + nx * w / 2, y0 + ny * w / 2], [x1 + nx * w / 2, y1 + ny * w / 2], [x1 - nx * w / 2, y1 - ny * w / 2], [x0 - nx * w / 2, y0 - ny * w / 2]], dim ? "#6a3a1c" : "#9a5c2a");
      line(x0 + nx * (w / 2 - 0.8), y0 + ny * (w / 2 - 0.8), x1 + nx * (w / 2 - 0.8), y1 + ny * (w / 2 - 0.8), dim ? "#8a5026" : "#d99a50");
    }, "#2c140a");
  }
  function rope(x, y) {
    part(() => { rect(x - 1, y - 1, 3, 3, "#e8d098"); px(x - 1, y - 1, "#fff2c4"); px(x, y, "#a8844c"); px(x + 1, y + 1, "#a8844c"); }, "#4a2c14");
  }
  function art(t) {
    log(26, 35, 23, 55, 3, true); log(42, 35, 45, 55, 3, true);
    log(23, 39, 45, 53, 1.8, true); log(45, 39, 23, 53, 1.8, true);
    log(22, 35, 16, 58, 4.4); log(46, 35, 52, 58, 4.4);
    rope(20, 42); rope(48, 42);
    part(() => {
      for (const x of [30, 37]) { rect(x, 35, 2, 24, "#c6843e"); rect(x, 35, 1, 24, "#e6ae60"); }
      for (let y = 38; y < 58; y += 4) rect(32, y, 5, 2, "#b0702f");
    }, "#2c140a");
    log(18, 20, 18, 31, 3.6); log(50, 20, 50, 31, 3.6);
    // 手すりと床
    part(() => {
      for (let x = 22; x <= 46; x += 6) { rect(x, 26, 2, 6, "#c6843e"); rect(x, 26, 1, 6, "#e6ae60"); }
      rect(14, 25, 41, 3, "#b0702f"); rect(14, 25, 41, 1, "#e6ae60");
    }, "#2c140a");
    part(() => {
      rect(12, 31, 45, 5, (x, y) => y === 31 ? "#f0bc6c" : y === 35 ? "#70401e" : (x - 12) % 7 === 0 ? "#70401e" : "#b87434");
      for (let x = 16; x < 56; x += 7) px(x, 33, "#3a2030");
    });
    // 屋根
    part(() => {
      poly([[34, 12], [58, 20], [55, 22], [13, 22], [10, 20]], (x, y) => {
        if ((y - 12) % 4 === 3) return "#8a4a1c";
        if ((x + Math.floor((y - 12) / 4) * 3) % 5 === 0) return "#a8641f";
        return x < 30 ? "#eab44e" : x > 44 ? "#b8742a" : "#d29438";
      });
      line(11, 19, 33, 12, "#ffdc82", 2);
      line(35, 13, 56, 19, "#c88830");
    }, "#3a1c08");
    // 旗
    part(() => rect(32, 5, 2, 8, "#dcdfee"), "#3a3654");
    part(() => {
      for (let i = 0; i < 13; i++) {
        const dy = Math.round(wave(t * 2 - i * 3, 24) * Math.min(1.2, i * 0.22));
        for (let j = 0; j < 6; j++) {
          if (i > 10 && (j === 2 || j === 3)) continue;
          px(34 + i, 5 + j + dy, j === 0 ? "#ff8a70" : wave(t * 2 - i * 3, 24) > 0.3 ? "#c01c2c" : "#ee3438");
        }
      }
      px(38, 8 + Math.round(wave(t * 2 - 12, 24)), "#ffe04a");
    }, "#560a18");
    rect(32, 5, 2, 1, "#ffe04a");
    // 吊り提灯
    const sw = wave(t, 24) * 2, lx = Math.round(45 + sw);
    part(() => line(45, 23, 45 + sw * 0.7, 26, "#c8a870"), "#3a1c08");
    part(() => {
      ell(lx, 31, 3, 3.6, ball(lx, 31, 4, 4.5, wave(t, 12) > 0 ? ["#f08a1c", "#ffb830", "#ffe060", "#fff6b8"] : ["#d86a14", "#f89a24", "#ffc844", "#ffe888"]));
      rect(lx - 2, 26, 5, 2, "#4a3050"); rect(lx - 2, 35, 5, 1, "#4a3050");
      rect(lx - 3, 31, 7, 1, "#e07018");
    }, "#2c140a");
    // 樽と草
    part(() => {
      ell(11, 53, 5, 6.4, cyl(6, 16, LOG));
      rect(7, 49, 9, 1, "#8c90ac"); rect(7, 56, 9, 1, "#8c90ac");
      ell(11, 47, 4, 1.6, "#d99a50");
    }, "#2c140a");
    part(() => {
      const G = ["#1f5a34", "#2f8440", "#52ac48", "#8cd45a"];
      ell(56, 56, 5, 4, ball(56, 55, 6, 5, G, 0.5));
      ell(49, 58, 3, 2.4, ball(49, 58, 4, 3, G, 0.5));
      for (let x = 14; x < 52; x += 2) px(x, 59 - ((x * 5) % 3), "#52ac48");
      rect(14, 59, 40, 2, "#2f8440");
    });
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_watchtower_wood_16bit;
},
function(){
const bld_farm_silo_red_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 縦置き円柱の陰影（ramp は暗い順）
  function cyl(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.12)), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  const REDS = ["#6e1220", "#9c1c28", "#cc2c30", "#ee4a3c", "#ff8466"];
  const SILVER = ["#434c6c", "#636d90", "#8c96b6", "#b9c2da", "#e4e9f6"];
  function art(t) {
    const L = 17, R = 45;
    part(() => rect(L, 23, R - L + 1, 37, (x, y) => {
      const u = (x - L) / (R - L) * 2 - 1;
      const l = Math.cos((u + 0.38) * 1.12);
      let i = l > 0.96 ? 4 : l > 0.78 ? 3 : l > 0.42 ? 2 : l > 0.15 ? 1 : 0;
      if ((x - L) % 5 === 4 && i > 0) i--;
      return REDS[i];
    }));
    for (const y of [32, 44]) {
      part(() => rect(L - 1, y, R - L + 3, 3, cyl(L - 1, R + 1, SILVER)), "#4a1420");
    }
    part(() => rect(L - 1, 58, R - L + 3, 3, cyl(L - 1, R + 1, ["#55506c", "#7e7896", "#aaa6be", "#d4d1e2"])));
    // 扉
    part(() => rect(23, 46, 13, 13, "#f4eee4"));
    part(() => {
      rect(25, 48, 9, 11, "#a82430");
      line(25, 48, 33, 58, "#f4eee4"); line(33, 48, 25, 58, "#f4eee4");
      rect(29, 48, 1, 11, "#f4eee4");
    }, "#5a1018");
    // 銀のドーム
    const sweep = (t % 24) * 2.6 + 6;
    part(() => {
      for (let y = 9; y <= 23; y++) {
        const v = (23 - y) / 14.4, w = 15.2 * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.round(31 - w); x <= Math.round(31 + w); x++) {
          let c = ball(31, 23, 16, 15, SILVER)(x, y);
          const d = x + (y - 9) * 0.6 - sweep;
          if (d >= 0 && d < 3) c = "#ffffff";
          else if (d >= 5 && d < 6) c = "#f0f4ff";
          if ((x - 31) % 7 === 0 && y > 12 && c !== "#ffffff") c = "#8a94b4";
          px(x, y, c);
        }
      }
    }, "#2a2c48");
    part(() => rect(15, 22, 33, 3, cyl(15, 47, SILVER)), "#2a2c48");
    part(() => { rect(28, 7, 7, 3, "#acb6ce"); rect(28, 7, 7, 1, "#ffffff"); }, "#2a2c48");
    // 風見
    const vane = Math.cos(t / 48 * TAU);
    const len = Math.round(6 * (0.4 + 0.6 * Math.abs(vane))) * (vane >= 0 ? 1 : -1);
    part(() => rect(31, 6, 1, 1, "#e8c050"), "#4a3410");
    part(() => {
      line(31 - len, 5, 31 + len, 5, "#ffd24a");
      const d = len > 0 ? 1 : -1;
      px(31 + len - d, 4, "#ffd24a"); px(31 + len - d, 6, "#ffd24a");
    }, "#4a3410");
    // はしご
    part(() => {
      for (const x of [38, 43]) rect(x, 24, 1, 35, "#eef2fc");
      for (let y = 27; y < 58; y += 4) rect(39, y, 4, 1, "#b8c0d8");
    }, "#3a1420");
    // 干し草
    part(() => {
      rect(46, 49, 16, 12, vg(49, 60, ["#ffe27a", "#f6c440", "#e0a42c", "#b87c1c"]));
      for (let i = 0; i < 22; i++) { const x = 47 + (i * 5) % 14, y = 50 + (i * 7) % 9; px(x, y, "#fff0a8"); px(x, y + 1, "#a8701a"); }
      rect(50, 49, 2, 12, "#8a4a24"); rect(57, 49, 2, 12, "#8a4a24");
    }, "#4a2808");
    // 柵と草
    part(() => {
      for (const x of [7, 13]) { rect(x, 49, 3, 12, "#d8984c"); rect(x, 49, 1, 12, "#f4c478"); px(x + 1, 48, "#f4c478"); }
      rect(6, 52, 11, 2, "#c07c36"); rect(6, 57, 11, 2, "#c07c36");
    }, "#3a1c08");
    const sw = Math.round(wave(t, 24));
    for (const x of [8, 18, 44]) {
      part(() => { line(x, 60, x - 2 + sw, 56, "#6cc458"); line(x, 60, x + sw, 55, "#8cd45a"); line(x + 1, 60, x + 3 + sw, 57, "#3f9a44"); }, "#1f4a2c");
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_farm_silo_red_16bit;
},
function(){
const bld_ice_cream_stand_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wheel(cx, cy, r, a, spokes, rim = ["#5f6a8c", "#8f9ab8", "#c3cbe0", "#eef2fb"]) {
    part(() => ell(cx, cy, r, r, ball(cx, cy, r, r, ["#1a1420", "#2a2434", "#3d374b", "#59536c"])));
    for (let k = 0; k < 10; k++) {
      const q = a + k * TAU / 10;
      px(cx + Math.cos(q) * (r - 1), cy + Math.sin(q) * (r - 1), "#6f6a84");
    }
    const h = r - 3;
    part(() => ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, rim)), "#120d18");
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes;
      line(cx, cy, cx + Math.cos(q) * (h - 0.6), cy + Math.sin(q) * (h - 0.6), "#49516f");
    }
    part(() => ell(cx, cy, 1.2, 1.2, "#f4f6ff"), "#49516f");
  }
  const OUTER = K;
  const PINK = ["#d8447c", "#f4689c", "#ff92ba", "#ffc4da"];
  const CREAM = ["#ecc4d4", "#fce6ea", "#fffaf2", "#ffffff"];
  function scoop(x, y, ramp) {
    part(() => { ell(x, y, 3.8, 3.4, ball(x, y, 4.5, 4, ramp)); rect(x - 4, y + 2, 9, 2, ramp[1]); px(x - 2, y - 1, "#ffffff"); }, "#6a2a4a");
  }
  function art(t) {
    // 奥の壁と柱
    part(() => rect(13, 33, 43, 12, (x, y) => y < 37 ? "#7a2a52" : (x % 6 < 3 ? "#a84070" : "#983664")));
    part(() => {
      for (const x of [11, 55]) { rect(x, 31, 3, 15, "#fff4f8"); rect(x + 2, 31, 1, 15, "#d8bcd0"); for (let y = 34; y < 45; y += 5) rect(x, y, 3, 2, "#ff8ab4"); }
    });
    scoop(20, 40, ["#e0608c", "#ff86ac", "#ffb0ca", "#ffd8e6"]);
    scoop(30, 40, ["#3ca890", "#6cd0b4", "#a4ecd4", "#d4fff0"]);
    scoop(40, 40, ["#5a2c1c", "#7e4426", "#a46238", "#cc8c58"]);
    scoop(49, 40, ["#dca030", "#f8c848", "#ffe47c", "#fff6c0"]);
    // カウンター
    part(() => rect(11, 46, 47, 11, (x, y) => {
      const k = Math.floor((x - 11) / 6) % 2;
      if (y > 54) return k ? "#e4c8d4" : "#d85486";
      return k ? ((x - 11) % 6 === 0 ? "#ffffff" : "#fff2f6") : ((x - 11) % 6 === 0 ? "#ffa8c8" : "#ff78a8");
    }));
    part(() => { rect(9, 43, 51, 4, "#f4c078"); rect(9, 43, 51, 1, "#ffe4b0"); rect(9, 46, 51, 1, "#b8783c"); }, "#4a2418");
    part(() => { ell(34.5, 51, 4, 4, "#ffffff"); }, "#8a2a58");
    part(() => {
      poly([[32, 51], [37, 51], [34.5, 55]], "#dc9440");
      ell(34.5, 50, 2.4, 2, "#ff8ab4"); px(33, 49, "#ffffff"); px(34, 47, "#e8243c");
    }, null);
    // 車輪
    for (const x of [17, 52]) wheel(x, 55, 5.6, 0.4, 4, ["#b8486c", "#e8709c", "#ffa8c4", "#ffd8e6"]);
    // 屋根とフリル
    part(() => {
      for (let y = 23; y <= 31; y++) {
        const k = (y - 23) / 8, l = 15 - k * 8, r = 54 + k * 8;
        for (let x = Math.round(l); x <= Math.round(r); x++) {
          const s = Math.floor((x - l) / (r - l + 0.01) * 9);
          px(x, y, s % 2 ? (y < 25 ? "#ffffff" : x > 48 ? "#f0dce6" : "#fff4f8") : y < 25 ? PINK[3] : x > 48 ? PINK[1] : PINK[2]);
        }
      }
    }, "#6a1c44");
    part(() => {
      for (let s = 0; s < 9; s++) {
        const x = 7 + s * 6.1, d = Math.round(wave(t, 24, -s * 0.75) * 1.3);
        const c = s % 2 ? "#fff4f8" : PINK[1], c2 = s % 2 ? "#e4c8d8" : PINK[0];
        rect(Math.round(x), 32, 6, 2, c);
        ell(x + 2.6, 34 + d, 2.6, 2.2, c);
        rect(Math.round(x) + 1, 35 + d, 4, 1, c2);
      }
    }, "#6a1c44");
    // ソフトクリーム看板
    const sw = wave(t, 24) * 1.8;
    part(() => {
      poly([[28, 17], [41, 17], [34.5, 27]], (x, y) => ((x + y) % 4 === 0 || (x - y + 80) % 4 === 0) ? "#b46a22" : x < 33 ? "#ffc868" : "#e89c40");
      rect(27, 16, 16, 2, "#ffd890");
    }, "#5a2c0c");
    part(() => {
      ell(34.5 + sw * 0.2, 14, 8, 3.2, ball(33, 13, 9, 5, CREAM));
      ell(34.5 + sw * 0.6, 10.5, 6, 2.8, ball(33.5, 10, 7, 4.5, CREAM));
      ell(34.5 + sw, 7.5, 3.8, 2.4, ball(34, 7, 4.5, 4, CREAM));
      poly([[32 + sw, 7], [37 + sw, 6], [36 + sw * 1.6, 4]], "#fff8e8");
      line(29 + sw * 0.3, 15, 39 + sw * 0.3, 13, "#ff9cc0");
      line(31 + sw * 0.7, 12, 39 + sw * 0.7, 10, "#ff9cc0");
      line(33 + sw, 9, 37 + sw, 7, "#ff9cc0");
    }, "#6a3a50");
    part(() => { rect(31, 27, 8, 2, "#f4c078"); }, "#5a2c0c");
    for (const [x, y, ph] of [[47, 10, 0], [21, 15, 24]]) {
      const v = (t + ph) % 48;
      if (v < 8) spark(x, y, [1, 2, 3, 4, 3, 2, 2, 1][v], "#fff3a0", "#c04a80");
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_ice_cream_stand_16bit;
},
function(){
const bld_japanese_house_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rot(p, cx, cy, a, sx = 1, sy = 1) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * sx * c - q[1] * sy * s, cy + q[0] * sx * s + q[1] * sy * c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  const KAWARA = ["#2a2c3e", "#42465e", "#5e6480", "#868ea8", "#b4bcd0"];
  function tiles(x0, x1, y0, y1, slant) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        const k = (y - y0) / (y1 - y0);
        const l = x0 - slant * k, r = x1 + slant * k;
        for (let x = Math.round(l); x <= Math.round(r); x++) {
          const u = (x - 34) / (1 + k * slant / ((x1 - x0) / 2));
          const p = ((Math.round(u) % 5) + 5) % 5;
          let c = p === 0 ? KAWARA[3] : p === 1 ? KAWARA[2] : p === 4 ? KAWARA[0] : KAWARA[1];
          if ((y - y0) % 4 === 3 && p !== 4) c = p < 2 ? KAWARA[1] : KAWARA[0];
          if (x < 22 && p === 0) c = KAWARA[4];
          px(x, y, c);
        }
      }
    }, "#141220");
  }
  function lattice(x, y, w, h, g, step) {
    part(() => rect(x - 1, y - 1, w + 2, h + 2, "#5c3418"));
    part(() => {
      rect(x, y, w, h, vg(y, y + h, g > 0.3 ? ["#fffbe0", "#fff0a8", "#ffd870", "#ffc050"] : g > -0.5 ? ["#fff4c8", "#ffe690", "#ffcc5c", "#f8ac40"] : ["#ffecb0", "#ffd878", "#f8ba4c", "#e89830"], 0.8));
      for (let i = step; i < w; i += step) rect(x + i, y, 1, h, "#8a5428");
      for (let j = 5; j < h; j += 5) rect(x, y + j, w, 1, "#8a5428");
    }, null);
  }
  function art(t) {
    const g = wave(t, 24);
    part(() => rect(11, 30, 47, 22, (x, y) => y < 35 ? "#c4c2d4" : x > 49 ? "#e4e2ee" : x < 15 ? "#ffffff" : "#f6f4f8"));
    part(() => {
      for (const x of [11, 23, 45, 56]) { rect(x, 31, 2, 21, "#7a4a24"); rect(x, 31, 1, 21, "#a86c38"); }
      rect(11, 46, 47, 2, "#7a4a24");
    }, null);
    lattice(15, 37, 7, 8, g, 3);
    lattice(26, 36, 17, 15, g, 3);
    part(() => { rect(34, 36, 2, 15, "#5c3418"); px(33, 44, "#3a1c08"); px(36, 44, "#3a1c08"); }, null);
    // 縁側と礎石
    part(() => {
      rect(8, 52, 53, 4, (x, y) => y === 52 ? "#f0bc72" : y === 55 ? "#7a4418" : (x - 8) % 9 === 0 ? "#9a5c28" : "#c8863e");
    }, "#321a0a");
    part(() => { for (const x of [10, 22, 45, 57]) rect(x, 57, 3, 3, "#8a5228"); }, "#321a0a");
    part(() => {
      ell(34, 59, 9, 2.8, ball(34, 58, 11, 4, ["#6a6684", "#928ea8", "#bab6cc", "#e0dded"]));
    }, "#2a2640");
    part(() => { rect(8, 61, 53, 1, "#5c9a44"); for (let x = 9; x < 60; x += 4) px(x, 60, "#8cd45a"); }, "#1f4a2c");
    // 屋根
    tiles(16, 52, 22, 31, 10);
    part(() => {
      for (let x = 7; x <= 61; x += 5) { ell(x, 32, 1.6, 1.6, KAWARA[3]); px(x, 32, KAWARA[1]); px(x - 1, 31, KAWARA[4]); }
    }, "#141220");
    part(() => poly([[23, 13], [45, 13], [52, 22], [16, 22]], (x, y) => {
      const p = (x - 14) % 4;
      return y === 21 ? KAWARA[0] : p === 0 ? KAWARA[3] : p === 1 ? KAWARA[2] : p === 3 ? KAWARA[0] : KAWARA[1];
    }), "#141220");
    part(() => { rect(20, 10, 29, 4, KAWARA[2]); rect(20, 10, 29, 1, KAWARA[4]); for (let x = 23; x < 47; x += 4) rect(x, 12, 2, 1, KAWARA[0]); }, "#141220");
    for (const x of [19, 49]) part(() => { ell(x, 11, 2.6, 3, ball(x, 11, 3.5, 4, KAWARA)); px(x - 1, 7, KAWARA[3]); px(x, 8, KAWARA[3]); }, "#141220");
    part(() => { rect(15, 22, 39, 1, "#e4e2ee"); }, "#141220");
    // 風鈴
    const a = wave(t, 24) * 0.3;
    const at = d => [52 + Math.sin(a) * d, 33 + Math.cos(a) * d];
    const bell = at(5), tail = [bell[0] + Math.sin(a * 1.7) * 9, bell[1] + Math.cos(a * 1.7) * 9];
    part(() => {
      line(52, 33, bell[0], bell[1] - 2, "#6a6684");
      line(bell[0], bell[1] + 2, tail[0], tail[1] - 4, "#6a6684");
    }, null);
    part(() => {
      ell(bell[0], bell[1], 3.4, 3, ball(bell[0], bell[1], 4, 4, ["#58a8dc", "#8cd0f4", "#c4ecff", "#ffffff"]));
      px(bell[0] - 1, bell[1] - 1, "#ffffff"); px(bell[0], bell[1] + 1, "#ff5a6c"); px(bell[0] + 1, bell[1] + 1, "#ff5a6c");
    }, "#16406a");
    part(() => {
      poly(rot([[-2, -4.5], [2, -4.5], [2, 4.5], [-2, 4.5]], tail[0], tail[1], -a * 1.5 + wave(t, 12) * 0.12), "#ff5a5a");
      line(tail[0] - 1, tail[1] - 2, tail[0] - 1, tail[1] + 2, "#ffd0c0");
    }, "#6a1020");
    // 盆栽
    part(() => { poly([[7, 54], [17, 54], [15, 60], [9, 60]], "#3a6cb8"); rect(7, 54, 11, 2, "#6ca4e8"); }, "#16244a");
    part(() => {
      line(12, 54, 11, 52, "#7a4a24", 2);
      const L = ["#1f5a34", "#2f8440", "#52ac48", "#8cd45a"];
      ell(10, 51, 3.2, 2.2, ball(10, 51, 4, 3, L, 0.5)); ell(15, 52, 2.6, 1.8, ball(15, 52, 3, 2.5, L, 0.5)); ell(12, 48, 2.8, 2, ball(12, 48, 3.5, 2.5, L, 0.5));
    }, "#102c1c");
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_japanese_house_16bit;
},
function(){
const bld_apartment_small_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 縦置き円柱の陰影（ramp は暗い順）
  function cyl(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.12)), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  const GLOW = [["#fffbe0", "#fff0a8", "#ffda68"], ["#fff0a8", "#ffd860", "#f8b840"], ["#ffe080", "#f8c048", "#e49a2c"]];
  function lamp(x, y, t, ph) {
    const g = wave(t, 24, ph);
    part(() => rect(x, y, 8, 9, "#fffaf0"));
    part(() => {
      rect(x + 1, y + 1, 6, 7, vg(y + 1, y + 8, GLOW[g > 0.35 ? 0 : g > -0.45 ? 1 : 2]));
      rect(x + 4, y + 1, 1, 7, "#b87838");
      poly([[x + 1, y + 1], [x + 3, y + 1], [x + 1, y + 5]], "#ff9c7c");
      px(x + 5, y + 2, "#ffffff");
    }, "#7a4a2a");
  }
  function door(x, y) {
    part(() => rect(x - 1, y - 1, 10, 17, "#fff4dc"));
    part(() => {
      rect(x, y, 8, 16, "#3478d8");
      rect(x, y, 2, 16, "#64a8f4"); rect(x + 6, y, 2, 16, "#2458ac");
      rect(x + 3, y + 2, 3, 4, "#a8e0ff"); px(x + 3, y + 2, "#ffffff");
      rect(x + 2, y + 12, 4, 1, "#2458ac");
      rect(x + 6, y + 8, 1, 2, "#ffe04a");
    }, "#1a2a5c");
  }
  function art(t) {
    part(() => rect(8, 13, 41, 48, (x, y) => x > 45 ? "#dcbc88" : x < 11 ? "#fff0cc" : (x * 5 + y * 11) % 37 === 0 ? "#eaca96" : "#f6dcaa"));
    // 屋上
    part(() => { rect(6, 11, 45, 4, "#a8765c"); rect(6, 11, 45, 1, "#d8a888"); rect(6, 14, 45, 1, "#7a5040"); });
    part(() => {
      ell(16, 8, 5, 3.2, cyl(11, 21, ["#6a7496", "#98a2c0", "#c8d0e4", "#eef2fc"]));
      rect(13, 9, 2, 2, "#6a7496"); rect(18, 9, 2, 2, "#6a7496");
    });
    part(() => { rect(39, 5, 1, 6, "#c8d0e4"); for (let i = 0; i < 3; i++) rect(36 + i, 5 + i * 2, 7 - i * 2, 1, "#eef2fc"); }, "#3a3e5c");
    // 二階
    door(11, 19); lamp(21, 21, t, 0); door(31, 19); lamp(40, 21, t, 2.1);
    part(() => { rect(6, 35, 44, 4, "#c89c74"); rect(6, 35, 44, 1, "#fff0cc"); rect(6, 38, 44, 1, "#8a6048"); });
    part(() => {
      for (let x = 7; x <= 47; x += 4) rect(x, 29, 1, 6, "#f4f6ff");
      rect(6, 28, 43, 2, "#ffffff");
    }, "#4a4a6c");
    // 洗濯物
    const sw = Math.round(wave(t, 24));
    part(() => { rect(22, 30, 5, 4, "#ff7a90"); rect(21 + sw, 34, 5, 1, "#ff7a90"); rect(22, 30, 5, 1, "#ffb0bc"); }, "#7a1c38");
    part(() => { rect(41, 30, 4, 4, "#7cd890"); rect(41 - sw, 34, 4, 1, "#7cd890"); rect(41, 30, 4, 1, "#c0f4c8"); }, "#1f5a34");
    // 一階
    door(11, 44); lamp(21, 46, t, 4.2); door(31, 44); lamp(40, 46, t, 1.2);
    part(() => { rect(7, 60, 43, 2, "#b8b4c8"); rect(7, 60, 43, 1, "#e0dcec"); });
    // 外階段
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 49 + i * 2, y = 38 + i * 4;
        rect(x, y, 2, 62 - y, i % 2 ? "#8e96b4" : "#9ea6c2");
        rect(x, y, 3, 2, "#f4f6ff");
        rect(x, y + 2, 2, 1, "#5c6484");
      }
      rect(61, 58, 1, 4, "#8e96b4");
    }, "#2a2c48");
    part(() => {
      line(50, 30, 60, 50, "#ffffff", 2);
      rect(50, 31, 1, 6, "#c8d0e4"); rect(55, 41, 1, 7, "#c8d0e4"); rect(60, 51, 1, 7, "#c8d0e4");
    }, "#3a3e5c");
    part(() => {
      const L = ["#1f5a34", "#2f8440", "#52ac48", "#8cd45a"];
      ell(8, 58, 3.6, 3.4, ball(8, 58, 4.5, 4, L, 0.5));
      ell(29, 59, 2, 2.4, ball(29, 58, 3, 3, L, 0.5));
    });
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_apartment_small_16bit;
},
function(){
const bld_dog_house_red_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  const OUTER = K;
  const PLANK = ["#6a3416", "#95501f", "#bc702c", "#dc9240", "#f4b660"];
  const ROOF = ["#8a121e", "#b81e28", "#e02e30", "#f85040", "#ff8a68"];
  function bone(x, y) {
    part(() => {
      rect(x - 5, y - 1, 11, 3, "#fff8e8");
      for (const [dx, dy] of [[-6, -2], [-6, 2], [6, -2], [6, 2]]) ell(x + dx, y + dy, 2, 2, "#fff8e8");
      rect(x - 5, y + 1, 11, 1, "#dcc8b0");
      px(x - 7, y - 3, "#ffffff"); px(x + 5, y - 3, "#ffffff"); px(x - 7, y + 3, "#dcc8b0"); px(x + 7, y + 3, "#dcc8b0");
    }, "#5a2a18");
  }
  function art(t) {
    // 側面
    part(() => {
      poly([[35, 34], [57, 34], [57, 55], [35, 58]], (x, y) => (y - 34) % 6 === 5 ? PLANK[0] : (y - 34) % 6 === 0 ? PLANK[2] : (x * 3 + y * 7) % 29 === 0 ? PLANK[0] : PLANK[1]);
    });
    // 屋根の斜面
    part(() => {
      poly([[23, 13], [48, 13], [60, 36], [39, 39]], (x, y) => {
        const r = (y - 13) % 6;
        if (r === 5) return ROOF[0];
        if ((x - Math.floor(y / 2) + Math.floor((y - 13) / 6) * 3) % 7 === 0) return ROOF[1];
        return r === 0 ? ROOF[3] : x < 38 ? ROOF[2] : ROOF[1];
      });
      line(24, 13, 46, 13, ROOF[4], 2);
    }, "#3a0a10");
    // 正面
    part(() => {
      poly([[10, 36], [23, 19], [37, 36], [37, 58], [10, 58]], (x, y) => (y - 22) % 6 === 5 ? PLANK[1] : (y - 22) % 6 === 0 ? PLANK[4] : (x * 7 + y * 3) % 31 === 0 ? PLANK[2] : x < 13 ? PLANK[4] : x > 34 ? PLANK[2] : PLANK[3]);
      for (const [x, y] of [[13, 38], [34, 38], [13, 54], [34, 54]]) px(x, y, PLANK[0]);
    });
    // 入り口
    part(() => { ell(23.5, 47, 9.4, 8.4, "#7a3c18"); rect(14, 47, 20, 11, "#7a3c18"); });
    part(() => {
      ell(23.5, 48, 7, 6.6, "#241020");
      rect(16, 48, 16, 10, "#241020");
      ell(25, 49, 5, 5, "#170a16"); rect(20, 49, 11, 9, "#170a16");
      rect(16, 55, 16, 3, "#4a2030");
      for (let x = 17; x < 31; x += 3) { px(x, 55, "#e4b454"); px(x + 1, 54, "#c89038"); px(x + 1, 56, "#a8742c"); }
    }, "#3a1808");
    // 屋根の縁
    part(() => {
      poly([[6, 37], [23, 13], [41, 37], [37, 40], [23, 21], [10, 40]], ROOF[2]);
      line(7, 36, 23, 14, ROOF[4], 2);
      line(24, 16, 39, 37, ROOF[1], 2);
    }, "#3a0a10");
    bone(23, 31);
    const v = t % 24;
    if (v < 10) {
      for (let j = -3; j <= 3; j++) {
        const x = 15 + v * 2 - Math.round(j * 0.6);
        if (x >= 17 && x <= 29 && Math.abs(j) < 2) px(x, 31 + j, "#fff27a");
      }
    }
    if (v >= 8 && v < 16) spark(29, 28, [1, 2, 3, 4, 4, 3, 2, 1][v - 8], "#fff3a0", "#9a4a0c");
    part(() => { rect(8, 58, 51, 3, "#5cb446"); rect(8, 58, 51, 1, "#a0e468"); }, "#1f4a2c");
    // エサ皿
    part(() => {
      for (const [x, y] of [[47, 52], [50, 51], [53, 52], [49, 53], [52, 53], [55, 53], [46, 54]]) { rect(x, y, 2, 2, "#b87034"); px(x, y, "#eaa85c"); }
    }, "#4a2008");
    part(() => {
      poly([[45, 54], [58, 54], [61, 61], [42, 61]], vg(54, 61, ["#a8e0ff", "#5cb4f4", "#3484d8", "#2460ac"]));
      rect(45, 54, 14, 1, "#e0f6ff");
      rect(49, 58, 5, 1, "#ffffff"); rect(48, 57, 1, 3, "#ffffff"); rect(54, 57, 1, 3, "#ffffff");
    }, "#142a54");
    const sw = Math.round(wave(t, 24));
    for (const x of [9, 38]) {
      part(() => { line(x, 59, x - 2 + sw, 54, "#6cc458"); line(x, 59, x + sw, 52, "#8cd45a"); line(x + 1, 59, x + 3 + sw, 55, "#3f9a44"); }, "#1f4a2c");
    }
    part(() => { rect(7 + sw, 50, 3, 1, "#ffffff"); rect(8 + sw, 49, 1, 3, "#ffffff"); px(8 + sw, 50, "#ffd23a"); }, "#1f4a2c");
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_dog_house_red_16bit;
},
function(){
const veh_green_sedan_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wheel(cx, cy, r, a, spokes, rim = ["#5f6a8c", "#8f9ab8", "#c3cbe0", "#eef2fb"]) {
    part(() => ell(cx, cy, r, r, ball(cx, cy, r, r, ["#1a1420", "#2a2434", "#3d374b", "#59536c"])));
    for (let k = 0; k < 10; k++) {
      const q = a + k * TAU / 10;
      px(cx + Math.cos(q) * (r - 1), cy + Math.sin(q) * (r - 1), "#6f6a84");
    }
    const h = r - 3;
    part(() => ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, rim)), "#120d18");
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes;
      line(cx, cy, cx + Math.cos(q) * (h - 0.6), cy + Math.sin(q) * (h - 0.6), "#49516f");
    }
    part(() => ell(cx, cy, 1.2, 1.2, "#f4f6ff"), "#49516f");
  }
  const OUTER = K;
  const GRN = ["#0f5a38", "#178a46", "#2cb44e", "#5cd85c", "#b0f690"];
  function glass(p, y0, y1) {
    part(() => poly(p, vg(y0, y1, ["#e4faff", "#a8e0fc", "#72bcf0", "#4e96da"])), "#123a38");
  }
  function art(t) {
    const dy = -Math.round(Math.abs(Math.sin(t * Math.PI / 8)) * 1.6);
    const a = t / 8 * TAU / 4;
    // 路面と砂ぼこり
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const r = 2.6 - u * 1.6;
      part(() => ell(11 - u * 5, 56 - u * 4 - i % 2, r, r * 0.8, u < 0.5 ? "#f2eee6" : "#d8d4d0"), "#8c89a6");
    }
    const P = pts => pts.map(q => [q[0], q[1] + dy]);
    part(() => poly(P([[6, 45], [8, 36], [14, 34], [21, 22], [27, 20], [39, 20], [43, 22], [50, 33], [58, 36], [61, 40], [61, 49], [58, 51], [8, 51], [6, 49]]), (x, y) => {
      const v = y - dy;
      if (v <= 22) return GRN[4];
      if (v >= 47) return GRN[1];
      if (v >= 45) return GRN[2];
      if (v === 35 || v === 36) return x > 14 && x < 55 ? GRN[4] : GRN[3];
      return x < 10 ? GRN[3] : x > 58 ? GRN[2] : v < 30 ? GRN[3] : GRN[2];
    }));
    glass(P([[17, 33], [23, 24], [31, 23], [31, 33]]), 23 + dy, 33 + dy);
    glass(P([[35, 23], [40, 23], [46, 33], [35, 33]]), 23 + dy, 33 + dy);
    line(20, 31 + dy, 25, 25 + dy, "#ffffff"); line(22, 31 + dy, 26, 27 + dy, "#f0fcff"); line(38, 30 + dy, 41, 26 + dy, "#ffffff");
    // ドアの線と取っ手
    line(33, 24 + dy, 33, 47 + dy, GRN[0]); line(16, 37 + dy, 16, 40 + dy, GRN[0]);
    line(47, 36 + dy, 47, 41 + dy, GRN[0]);
    part(() => { rect(27, 38 + dy, 4, 1, "#eef6ff"); rect(36, 38 + dy, 4, 1, "#eef6ff"); }, GRN[0]);
    part(() => { ell(47, 33 + dy, 1.8, 1.4, GRN[3]); px(46, 32 + dy, GRN[4]); }, "#0c3c24");
    // ライトとバンパー
    part(() => { ell(59, 40 + dy, 2.2, 2.6, "#ffe666"); px(58, 39 + dy, "#ffffff"); px(59, 39 + dy, "#fff8c8"); }, "#7a5a08");
    part(() => { rect(7, 38 + dy, 3, 5, "#f03c44"); rect(7, 38 + dy, 3, 1, "#ff9088"); }, "#6a0c18");
    part(() => { rect(56, 46 + dy, 6, 4, "#d4d9ea"); rect(56, 46 + dy, 6, 1, "#ffffff"); rect(7, 46 + dy, 6, 4, "#aab0c8"); rect(7, 46 + dy, 6, 1, "#e4e8f4"); }, "#2a2c44");
    for (const x of [18, 48]) {
      part(() => ell(x, 50 + dy, 9.4, 8.8, "#0e3c28"), null);
      wheel(x, 51.5, 7.8, a, 4);
    }
    for (const [x, y, ph] of [[24, 21, 4], [56, 37, 28]]) {
      const v = (t + 48 - ph) % 48;
      if (v < 7) spark(x, y + dy, [1, 2, 3, 3, 2, 2, 1][v], "#ffffff", "#17723c");
    }
  }
  
  function late(t) {
    for (let x = 7; x <= 60; x++) if ((x + t) % 12 < 7) rect(x, 61, 1, 1, "#8c89a6");
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER, late, t);
    return canvas;
  };
})();
return veh_green_sedan_16bit;
},
function(){
const veh_white_minivan_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wheel(cx, cy, r, a, spokes, rim = ["#5f6a8c", "#8f9ab8", "#c3cbe0", "#eef2fb"]) {
    part(() => ell(cx, cy, r, r, ball(cx, cy, r, r, ["#1a1420", "#2a2434", "#3d374b", "#59536c"])));
    for (let k = 0; k < 10; k++) {
      const q = a + k * TAU / 10;
      px(cx + Math.cos(q) * (r - 1), cy + Math.sin(q) * (r - 1), "#6f6a84");
    }
    const h = r - 3;
    part(() => ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, rim)), "#120d18");
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes;
      line(cx, cy, cx + Math.cos(q) * (h - 0.6), cy + Math.sin(q) * (h - 0.6), "#49516f");
    }
    part(() => ell(cx, cy, 1.2, 1.2, "#f4f6ff"), "#49516f");
  }
  const OUTER = K;
  const WHT = ["#8e94b8", "#bcc2da", "#dde2f0", "#f6f8ff", "#ffffff"];
  function wpane(p, dy) {
    part(() => poly(p.map(q => [q[0], q[1] + dy]), vg(22 + dy, 33 + dy, ["#d8f6ff", "#98d4fa", "#64ace8", "#3f80c8"])), "#262c4c");
  }
  function art(t) {
    const dy = (t % 12) < 6 ? 0 : -1;
    const a = t / 12 * TAU / 4;
    const P = pts => pts.map(q => [q[0], q[1] + dy]);
    // ルーフキャリアと旅行かばん
    part(() => { rect(13, 11 + dy, 12, 8, "#c0503c"); rect(13, 11 + dy, 12, 2, "#e87c54"); rect(16, 11 + dy, 2, 8, "#f4c860"); rect(21, 11 + dy, 2, 8, "#f4c860"); }, "#3a1410");
    part(() => { rect(17, 9 + dy, 4, 2, "#6a3020"); rect(18, 10 + dy, 2, 1, null); }, "#3a1410");
    part(() => { ell(31, 15 + dy, 5, 3.6, ball(31, 14 + dy, 6, 5, ["#1c6a5c", "#2c9a78", "#54c496", "#96ecba"])); rect(26, 16 + dy, 11, 3, "#2c9a78"); rect(30, 12 + dy, 2, 7, "#f4c860"); }, "#0c342c");
    part(() => { rect(11, 19 + dy, 31, 1, "#8c90b0"); for (const x of [12, 25, 40]) rect(x, 19 + dy, 2, 2, "#6a6e90"); }, "#1e2038");
    // 車体
    part(() => poly(P([[7, 47], [7, 25], [10, 21], [15, 20], [40, 20], [44, 22], [53, 33], [60, 35], [62, 39], [62, 49], [60, 51], [8, 51]]), (x, y) => {
      const v = y - dy;
      if (v >= 48) return WHT[0];
      if (v >= 45) return WHT[1];
      if (v <= 21) return WHT[4];
      if (v === 35) return WHT[4];
      if (v === 39 || v === 40) return x > 55 ? WHT[2] : "#6cb4f0";
      return x < 10 ? WHT[4] : x > 57 ? WHT[2] : WHT[3];
    }), "#262a48");
    wpane([[11, 23], [19, 23], [19, 33], [10, 33]], dy);
    wpane([[23, 23], [34, 23], [34, 33], [23, 33]], dy);
    wpane([[38, 23], [42, 23], [50, 33], [38, 33]], dy);
    for (const [x, y] of [[12, 30], [25, 30], [40, 30]]) { line(x, y + dy, x + 4, y - 5 + dy, "#ffffff"); line(x + 3, y + dy, x + 5, y - 2 + dy, "#e0f8ff"); }
    // スライドドア
    line(21, 22 + dy, 21, 47 + dy, WHT[0]); line(36, 22 + dy, 36, 47 + dy, WHT[0]);
    line(8, 36 + dy, 20, 36 + dy, WHT[0]);
    part(() => { rect(31, 37 + dy, 4, 1, "#8c90b0"); rect(39, 37 + dy, 4, 1, "#8c90b0"); }, null);
    part(() => { rect(50, 31 + dy, 3, 4, WHT[3]); px(50, 31 + dy, WHT[4]); }, "#262a48");
    const g = wave(t, 24);
    part(() => { poly(P([[57, 36], [61, 37], [62, 42], [57, 41]]), g > 0 ? "#fff4a0" : "#ffd840"); px(58, 37 + dy, "#ffffff"); px(59, 38 + dy, "#ffffff"); }, "#6a4a08");
    part(() => { rect(7, 37 + dy, 2, 7, "#f03c44"); px(7, 37 + dy, "#ff9c94"); }, "#6a0c18");
    part(() => { rect(59, 45 + dy, 4, 2, "#585c7c"); }, null);
    for (const x of [18, 49]) {
      part(() => ell(x, 50 + dy, 9.6, 9, "#4c506c"), "#262a48");
      wheel(x, 51, 8.2, a, 5);
    }
    if (g > 0.25) {
      const r = g > 0.85 ? 3 : g > 0.6 ? 2 : 1;
      spark(59, 33 + dy, r, "#fff48c", "#b8860c");
      part(() => { for (let i = 0; i < r + 1; i++) { px(62 + i * 0.3, 39 + dy, "#fff8b0"); } }, "#b8860c");
    }
  }
  
  function late(t) {
    for (let x = 7; x <= 60; x++) if ((x + t) % 12 < 7) rect(x, 61, 1, 1, "#8c89a6");
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER, late, t);
    return canvas;
  };
})();
return veh_white_minivan_16bit;
},
function(){
const veh_red_sports_car_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wheel(cx, cy, r, a, spokes, rim = ["#5f6a8c", "#8f9ab8", "#c3cbe0", "#eef2fb"]) {
    part(() => ell(cx, cy, r, r, ball(cx, cy, r, r, ["#1a1420", "#2a2434", "#3d374b", "#59536c"])));
    for (let k = 0; k < 10; k++) {
      const q = a + k * TAU / 10;
      px(cx + Math.cos(q) * (r - 1), cy + Math.sin(q) * (r - 1), "#6f6a84");
    }
    const h = r - 3;
    part(() => ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, rim)), "#120d18");
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes;
      line(cx, cy, cx + Math.cos(q) * (h - 0.6), cy + Math.sin(q) * (h - 0.6), "#49516f");
    }
    part(() => ell(cx, cy, 1.2, 1.2, "#f4f6ff"), "#49516f");
  }
  const OUTER = K;
  const RED = ["#6c0a1c", "#a81024", "#de1c2c", "#ff4a3c", "#ff9a78"];
  function art(t) {
    const dy = (t % 8) < 4 ? 0 : 1;
    const a = t / 6 * TAU / 5;
    const sweep = (t % 24) * 4 - 14;
    // 速度線と路面
    const P = pts => pts.map(q => [q[0], q[1] + dy]);
    const shine = (c) => (x, y) => {
      const d = x + (y - 40) * 0.8 - sweep * 1.5;
      if (d >= 0 && d < 3) return "#ffe4d4";
      if (d >= 5 && d < 6) return "#ffb8a0";
      return c(x, y);
    };
    // リアウイング
    part(() => { rect(10, 32 + dy, 3, 6, RED[1]); rect(16, 32 + dy, 2, 5, RED[1]); }, "#2c040c");
    part(() => { poly(P([[6, 28], [19, 30], [20, 33], [7, 32]]), RED[2]); line(7, 28 + dy, 19, 30 + dy, RED[4]); rect(6, 27 + dy, 3, 7, RED[1]); }, "#2c040c");
    // 車体
    part(() => poly(P([[7, 47], [8, 38], [13, 35], [22, 35], [29, 27], [34, 26], [40, 27], [48, 36], [57, 39], [61, 44], [61, 48], [58, 51], [10, 51]]), shine((x, y) => {
      const v = y - dy;
      if (v >= 49) return "#3a1428";
      if (v >= 47) return RED[1];
      if (v <= 28) return RED[4];
      if (v === 39 && x > 9 && x < 56) return RED[4];
      if (v === 40) return RED[3];
      return x < 10 ? RED[3] : v > 44 ? RED[2] : x > 55 ? RED[3] : RED[2];
    })), "#2c040c");
    part(() => poly(P([[25, 36], [30, 29], [38, 29], [45, 36]]), vg(29 + dy, 36 + dy, ["#d4f2ff", "#78c4f8", "#3c78c0", "#24487c"])), "#2c040c");
    line(34, 29 + dy, 33, 36 + dy, "#6c0a1c", 2);
    line(29, 34 + dy, 32, 30 + dy, "#ffffff"); line(39, 31 + dy, 41, 33 + dy, "#ffffff");
    // 吸気口・ドア・ライト
    part(() => { poly(P([[26, 42], [31, 42], [30, 46], [27, 46]]), "#3c0814"); line(27, 44 + dy, 30, 44 + dy, "#a81024"); }, null);
    line(33, 37 + dy, 31, 47 + dy, RED[1]); line(43, 38 + dy, 42, 47 + dy, RED[1]);
    part(() => { rect(36, 41 + dy, 4, 1, "#f4f6ff"); }, RED[0]);
    part(() => { poly(P([[53, 40], [58, 42], [59, 44], [53, 43]]), "#fff08c"); px(54, 41 + dy, "#ffffff"); px(55, 41 + dy, "#ffffff"); }, "#6a4a08");
    part(() => { rect(8, 40 + dy, 4, 3, "#ff9c28"); px(8, 40 + dy, "#ffe098"); }, "#4a0a10");
    part(() => { rect(5, 47 + dy, 4, 2, "#c8d0e4"); px(5, 47 + dy, "#ffffff"); }, "#2a2c44");
    for (const x of [19, 48]) {
      part(() => ell(x, 50 + dy, 8.4, 7.8, "#3a0a18"), "#2c040c");
      wheel(x, 51.5, 7, a, 5);
      part(() => {
        for (let q = 0; q < 1.5; q += 0.12) { px(x + Math.cos(q - a * 2) * 5, 51.5 + Math.sin(q - a * 2) * 5, "#ffffff"); px(x + Math.cos(q + Math.PI - a * 2) * 5, 51.5 + Math.sin(q + Math.PI - a * 2) * 5, "#ffffff"); }
      }, null);
    }
    const v = t % 24;
    if (v >= 12 && v < 18) spark(48, 37 + dy, [1, 2, 3, 3, 2, 1][v - 12], "#ffffff", "#a81024");
  }
  
  function late(t) {
    for (const [y, len, off, c] of [[18, 15, 0, "#5c98e4"], [22, 10, 5, "#8cc4fa"], [26, 13, 9, "#5c98e4"]]) {
      const u = ((t + off) % 12) / 12;
      const x = Math.round(17 - u * 12);
      rect(x, y, Math.round(len * (1 - u * 0.5)), 1, c);
    }
    for (let x = 6; x <= 61; x++) if ((x + t * 2) % 16 < 10) rect(x, 61, 1, 1, "#8c89a6");
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER, late, t);
    return canvas;
  };
})();
return veh_red_sports_car_16bit;
},
function(){
const veh_dump_truck_yellow_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rot(p, cx, cy, a, sx = 1, sy = 1) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * sx * c - q[1] * sy * s, cy + q[0] * sx * s + q[1] * sy * c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function wheel(cx, cy, r, a, spokes, rim = ["#5f6a8c", "#8f9ab8", "#c3cbe0", "#eef2fb"]) {
    part(() => ell(cx, cy, r, r, ball(cx, cy, r, r, ["#1a1420", "#2a2434", "#3d374b", "#59536c"])));
    for (let k = 0; k < 10; k++) {
      const q = a + k * TAU / 10;
      px(cx + Math.cos(q) * (r - 1), cy + Math.sin(q) * (r - 1), "#6f6a84");
    }
    const h = r - 3;
    part(() => ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, rim)), "#120d18");
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes;
      line(cx, cy, cx + Math.cos(q) * (h - 0.6), cy + Math.sin(q) * (h - 0.6), "#49516f");
    }
    part(() => ell(cx, cy, 1.2, 1.2, "#f4f6ff"), "#49516f");
  }
  const OUTER = K;
  const YEL = ["#8a5408", "#c8860c", "#f4b414", "#ffd830", "#fff494"];
  const ROCK = ["#55506a", "#7c7690", "#a8a2b8", "#d4d0dc"];
  function art(t) {
    const lift = (1 - Math.cos(t / 24 * TAU)) / 2;
    const q = -0.14 * lift;
    const a = t / 12 * TAU / 5;
    const dy = (t % 8) < 4 ? 0 : 1;
    const B = pts => rot(pts.map(p => [p[0] - 12, p[1] - 42]), 12, 42 + dy, q);
    // 排気の煙と煙突
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 12) % 24) / 24;
      const r = 1.4 + u * 1.8;
      part(() => ell(41 - u * 4, 14 - u * 5, r, r * 0.85, u < 0.6 ? "#c8c6d8" : "#e8e6f0"), "#6a668a");
    }
    part(() => { rect(40, 18 + dy, 3, 20, "#9a9eb8"); rect(40, 18 + dy, 1, 20, "#e0e4f4"); rect(39, 17 + dy, 5, 2, "#5a5e7c"); }, "#1e2038");
    // 車台と油圧シリンダー
    part(() => { rect(9, 45 + dy, 51, 5, "#46425c"); rect(9, 45 + dy, 51, 1, "#7a7694"); }, "#16121f");
    const joint = B([[29, 42]])[0];
    part(() => { line(29, 46 + dy, joint[0], joint[1], "#c8cce0", 3); line(29, 46 + dy, joint[0], joint[1], "#ffffff"); }, "#2a2c44");
    // 砂利
    const pile = [[13, 26, 3.4], [19, 23, 4], [26, 21, 4.4], [33, 23, 3.8], [36, 26, 2.8], [16, 25, 3], [30, 25, 3.4], [23, 25, 3.6]];
    pile.forEach(([x, y, r], i) => {
      const c = B([[x, y]])[0];
      part(() => {
        ell(c[0], c[1], r, r * 0.82, ball(c[0], c[1], r + 0.5, r, ROCK, 0.4));
        if (i % 2) px(c[0] - 1, c[1] - 1, "#f4f2f8");
      }, "#2e2a40");
    });
    // 荷台
    part(() => poly(B([[8, 25], [39, 25], [37, 43], [13, 43]]), YEL[2]), "#3a2004");
    part(() => {
      poly(B([[11, 29], [36, 29], [34, 40], [15, 40]]), YEL[1]);
      for (const x of [17, 23, 29]) {
        poly(B([[x, 29], [x + 3, 29], [x + 3, 40], [x, 40]]), YEL[3]);
        poly(B([[x + 3, 29], [x + 4, 29], [x + 4, 40], [x + 3, 40]]), YEL[0]);
      }
    }, null);
    part(() => poly(B([[7, 24], [40, 24], [40, 27], [7, 27]]), YEL[3]), "#3a2004");
    const rim = B([[9, 24], [38, 24]]);
    line(rim[0][0], rim[0][1], rim[1][0], rim[1][1], YEL[4]);
    // 運転席
    part(() => poly([[42, 23 + dy], [45, 21 + dy], [53, 21 + dy], [56, 24 + dy], [58, 32 + dy], [61, 35 + dy], [61, 48 + dy], [42, 48 + dy]], (x, y) => {
      const v = y - dy;
      if (v <= 22) return YEL[4];
      if (v >= 45) return YEL[1];
      return x < 45 ? YEL[3] : x > 57 ? YEL[1] : v === 36 ? YEL[4] : YEL[2];
    }), "#3a2004");
    part(() => poly([[45, 25 + dy], [52, 25 + dy], [55, 33 + dy], [45, 33 + dy]], vg(25 + dy, 33 + dy, ["#e4faff", "#9cd8fc", "#5ca4e4", "#3a74b8"])), "#3a2004");
    line(47, 31 + dy, 51, 27 + dy, "#ffffff"); line(49, 32 + dy, 52, 29 + dy, "#e0f6ff");
    line(44, 35 + dy, 44, 44 + dy, YEL[0]); line(55, 35 + dy, 55, 44 + dy, YEL[0]);
    part(() => { rect(46, 37 + dy, 3, 1, "#f4f6ff"); }, YEL[0]);
    part(() => { rect(44, 18 + dy, 5, 3, wave(t, 12) > 0 ? "#ff8c1c" : "#ffc43c"); px(45, 18 + dy, "#fff4b0"); }, "#5a2404");
    part(() => { rect(59, 37 + dy, 2, 5, "#fff6b0"); px(59, 37 + dy, "#ffffff"); }, "#6a4a08");
    part(() => {
      rect(56, 45 + dy, 6, 5, (x, y) => (x + y - dy) % 4 < 2 ? "#2e2a40" : "#ffd830");
    }, "#16121f");
    part(() => { rect(9, 43 + dy, 3, 5, "#f03c44"); px(9, 43 + dy, "#ff9c94"); }, "#4a0a10");
    for (const x of [16, 31, 51]) {
      wheel(x, 52, 7.6, a, 5, ["#8a5408", "#c8860c", "#ffc830", "#fff494"]);
    }
  }
  function late(t) {
    for (let x = 7; x <= 60; x++) if ((x + t) % 12 < 7) rect(x, 61, 1, 1, "#8c89a6");
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER, late, t);
    return canvas;
  };
})();
return veh_dump_truck_yellow_16bit;
}
]);
