window.pixelBatch("7951-16bit",[
function(){
const fx_sunbeam_pillar_drop_16bit = (() => {
  // 黄金の光柱　12fps・48コマ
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

  const EDGE = "#8a4a1c";
  function art(t, a) {
    // 地面の光輪
    part(() => ell(34, 55, 26, 7, (x, y) => ((x + y) & 1) ? "#f2a52c" : "#c9761e"), EDGE);
    for (let k = 0; k < 3; k++) {
      const p = ((t / 24) + k / 3) % 1;
      arc(34, 55, 8 + p * 18, 2 + p * 5, 0, Math.PI * 2, p < 0.4 ? "#fff6c4" : p < 0.75 ? "#ffd455" : "#f7b535");
    }
    // 光の柱（上から下へ広がる）
    part(() => {
      for (let y = 6; y <= 56; y++) {
        const hw = 7 + (y - 6) * 0.21 + (y > 52 ? -(y - 52) * 0.6 : 0);
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const d = Math.abs(x - 34) / hw;
          const flow = Math.sin((x - 34) / hw * 7 + 1.3) + Math.sin(y * Math.PI / 8 - a * 3 + (x - 34) * 0.45);
          let c = d < 0.2 ? "#fffdf0" : d < 0.45 ? (flow > 0.4 ? "#fffbe0" : "#fff0a8") : d < 0.72 ? (flow > 0.6 ? "#fff0a8" : "#ffd95c") : (((x + y) & 1) ? "#ffc23c" : "#f09a28");
          if (y > 51 && d < 0.6) c = "#fffdf0";
          px(x, y, c);
        }
      }
    }, EDGE);
    // 天の光源
    part(() => {
      ell(34, 8, 11, 3, "#ffe57a");
      ell(34, 7, 7, 2, "#fffdf0");
    }, EDGE);
    for (let k = -2; k <= 2; k++) line(34 + k * 7, 4 + Math.abs(k), 34 + k * 8, 4 + Math.abs(k) + 2, "#ffd95c");
    // 舞い上がる塵
    const motes = [[14, 0], [52, 7], [23, 13], [44, 19], [10, 25], [57, 31], [31, 36], [39, 4], [18, 41], [49, 44], [28, 24], [42, 33]];
    motes.forEach(([x, o], i) => {
      const p = ((t + o) % 48) / 48;
      const y = 54 - p * 40;
      const mx = x + Math.sin(a * 2 + i) * 2;
      const big = i % 3 === 0 && p > 0.15 && p < 0.85;
      if (big) spark(mx, y, 2, "#ffc02e", EDGE);
      else part(() => rect(mx, y, 2, 2, (u, v) => v <= Math.round(y) ? "#fff3a0" : "#ffb52a"), EDGE);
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
return fx_sunbeam_pillar_drop_16bit;
},
function(){
const ui_web_cloud_bandwidth_meter_16bit = (() => {
  // 通信帯域モニター　12fps・24コマ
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
  function cyl(x0, x1, ramp) {
    return x => tone(ramp, Math.cos(((x - x0) / (x1 - x0) - 0.34) * 2.5));
  }

  function arrow(cx, y, dir, ramp) {
    part(() => {
      const tip = dir < 0 ? y : y + 23;
      const base = tip - dir * 11;
      poly([[cx, tip], [cx + 11, base], [cx - 11, base]], (x, v) => x < cx - 2 ? ramp[3] : x < cx + 4 ? ramp[2] : ramp[1]);
      const top = dir < 0 ? base : y;
      rect(cx - 5, top, 11, 13, cyl(cx - 5, cx + 5, ramp));
    });
    const s = dir < 0 ? y + 3 : y + 3;
    line(cx - 3, dir < 0 ? s + 3 : y + 1, cx - 3, dir < 0 ? y + 19 : s + 8, "#f4fff4");
    if (dir < 0) line(cx - 2, y + 2, cx - 6, y + 6, "#f4fff4");
  }
  function art(t, a) {
    const up = Math.round(Math.sin(a * 2) * 3), dn = -up;
    // 雲
    part(() => {
      const c = (x, y) => y > 28 ? "#a9bfe8" : y > 24 ? "#cfdcf6" : y > 15 ? "#eef4ff" : "#ffffff";
      ell(18, 22, 12, 9, c);
      ell(31, 16, 13, 11, c);
      ell(46, 19, 11, 10, c);
      ell(54, 25, 8, 7, c);
      rect(10, 22, 46, 11, c);
    });
    arc(30, 17, 10, 8, 3.5, 4.7, "#ffffff", 2);
    arc(46, 20, 8, 7, 4.4, 5.6, "#bcd0f4");
    // 雲の中の帯域メーター
    for (let i = 0; i < 7; i++) {
      const h = 2 + Math.round(3.5 + 3.5 * Math.sin(a * 2 + i * 1.1));
      const x = 19 + i * 4;
      rect(x, 28 - 10, 3, 10, "#c3d3f2");
      rect(x, 28 - h, 3, h, i < 4 ? "#2fbf66" : "#3288f0");
      rect(x, 28 - h, 3, 1, i < 4 ? "#a4f5bc" : "#a8d6ff");
    }
    arrow(20, 37 + up, -1, ["#0c5c38", "#178a48", "#2fbf5c", "#7ee88a"]);
    arrow(48, 37 + dn, 1, ["#173a8c", "#2158c4", "#3288f0", "#84c4ff"]);
    // 中央を往復するデータ粒
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      part(() => rect(32, 58 - p * 21, 2, 3, "#7ee88a"));
      part(() => rect(35, 37 + p * 21, 2, 3, "#84c4ff"));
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
return ui_web_cloud_bandwidth_meter_16bit;
},
function(){
const toy_snow_duck_maker_16bit = (() => {
  // 雪アヒルメーカー　12fps・48コマ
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

  const Y = ["#a85a0c", "#d98a0e", "#f7b812", "#ffdb30", "#fff38a"];
  function mold(cx, side, open) {
    // 半球モールド。side=-1 が左側
    part(() => {
      const shell = ball(cx + side * 3, 25, 17, 17, Y);
      const half = (ex, ey, rx, ry) => ell(ex, ey, rx, ry, (x, y) => (x - cx) * side >= 0 ? shell(x, y) : null);
      half(cx, 30, 14, 11);
      half(cx - 4, 17, 9, 8);
      if (side < 0) poly([[cx - 11, 16], [cx - 15, 20], [cx - 10, 23]], "#ff8c1c");
      else poly([[cx + 6, 24], [cx + 14, 17], [cx + 13, 30]], Y[2]);
    });
    if (side < 0) { rect(cx - 8, 14, 2, 3, "#8a4a08"); px(cx - 8, 14, "#ffffff"); line(cx - 14, 20, cx - 11, 20, "#b8500c"); }
    else arc(cx + 2, 29, 7, 4, 0.2, 2.8, "#c87c0c", 2);
    // 内側の型（開いたときだけ見える）
    if (open > 0.15) {
      const w = 2 + open * 3;
      part(() => {
        ell(cx, 30, w, 10, "#c87c0c");
        ell(cx - 4 - side * 2, 17, w * 0.7, 6, "#c87c0c");
      }, "#8a4a08");
      ell(cx - side, 31, w * 0.55, 7, "#e89c10");
      ell(cx - 4 - side * 3, 17, w * 0.35, 3, "#e89c10");
    }
    px(cx + side * 9, 25, "#fff8c0"); line(cx + side * 10, 27, cx + side * 10, 31, "#fff38a");
  }
  function art(t, a) {
    const smooth = u => u * u * (3 - 2 * u);
    const open = t < 8 ? 0 : t < 18 ? smooth((t - 8) / 10) : t < 36 ? 1 : t < 46 ? 1 - smooth((t - 36) / 10) : 0;
    const off = open * 14;
    const lx = 34 - off, rx = 34 + off;
    // 持ち手（交差するアーム）
    const arm = (mx, hx) => {
      part(() => {
        path([[mx, 36], [34, 48], [hx, 54]], Y[2], 4);
        line(mx - 1, 37, 33, 48, Y[3], 1);
      });
      part(() => {
        arc(hx + (hx < 34 ? -1 : 1), 55, 7, 6, 0, Math.PI * 2, (x, y) => y < 55 ? Y[3] : Y[2], 3);
      });
      arc(hx + (hx < 34 ? -1 : 1), 54, 6, 5, 3.6, 4.6, Y[4]);
    };
    arm(lx, 42 + open * 8);
    arm(rx, 26 - open * 8);
    part(() => ell(34, 48, 3, 3, ball(34, 48, 3.5, 3.5, ["#7a3c10", "#c8641c", "#ff9a3c", "#ffd29a"])));
    // 雪アヒル
    const hop = open > 0.95 ? Math.round(Math.abs(Math.sin((t - 18) / 18 * Math.PI * 2)) * 2) : 0;
    const duck = () => {
      const snow = ["#8fa8d8", "#b9ccec", "#dce8fa", "#f4f8ff", "#ffffff"];
      part(() => {
        ell(34, 33 - hop, 11, 8, ball(34, 32 - hop, 13, 10, snow));
        poly([[41, 31 - hop], [48, 25 - hop], [45, 36 - hop]], "#dce8fa");
      }, "#4a5480");
      part(() => ell(31, 19 - hop, 7, 7, ball(31, 19 - hop, 8, 8, snow)), "#4a5480");
      part(() => poly([[25, 19 - hop], [20, 22 - hop], [25, 23 - hop]], "#c8d8f4"), "#4a5480");
      rect(28, 17 - hop, 2, 2, K); px(28, 17 - hop, "#ffffff");
      px(33, 21 - hop, "#ffc0d0"); px(34, 21 - hop, "#ffc0d0");
      arc(36, 31 - hop, 6, 4, 0.2, 2.8, "#9db4e0");
    };
    if (open > 0.05 && open <= 0.6) duck();
    mold(lx, -1, open);
    mold(rx, 1, open);
    if (open > 0.6) duck();
    if (open < 0.05) line(34, 20, 34, 40, "#a85a0c");
    // 雪の結晶
    [[8, 8, 0], [58, 7, 16], [34, 6, 30]].forEach(([x, y, o]) => {
      const p = (t + o) % 48;
      spark(x, y + Math.floor(p / 8), p < 24 ? 2 : 1, "#9cc8ff", "#4a5480");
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
return toy_snow_duck_maker_16bit;
},
function(){
const floorball_holed_ball_16bit = (() => {
  // フロアボール　12fps・48コマ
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

  const holes = [];
  for (let i = 0; i < 26; i++) {
    const y = 1 - (i + 0.5) / 13, r = Math.sqrt(1 - y * y), th = i * 2.39996;
    holes.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  function art(t, a) {
    const hit = t < 10 ? -Math.sin(t / 10 * Math.PI / 2) : t < 14 ? -1 + (t - 10) / 4 * 1.7 : t < 24 ? 0.7 - (t - 14) / 10 * 0.7 : 0;
    const roll = t < 13 ? 0 : t < 30 ? Math.sin((t - 13) / 17 * Math.PI / 2) : (1 + Math.cos((t - 30) / 18 * Math.PI)) / 2;
    const bx = 44 + roll * 7, by = 47;
    // 床の影
    ell(bx, 59, 10, 2, "#8c86a8");
    // スティック
    const R = (x, y) => rot(x, y, 14, 11, -hit * 0.17);
    part(() => {
      line(...R(14, 9), ...R(23, 49), "#3a3f55", 4);
      line(...R(14, 9), ...R(22, 46), "#8890a8", 1);
    });
    part(() => {
      line(...R(12, 7), ...R(16, 24), "#1e2a6a", 5);
      for (let i = 0; i < 4; i++) line(...R(11 + i, 10 + i * 4), ...R(15 + i, 8 + i * 4), "#ffd23c");
    });
    part(() => {
      poly([R(20, 46), R(26, 47), R(28, 52), R(34, 54), R(41, 51), R(40, 57), R(32, 61), R(22, 58)], (x, y) => y < 53 ? "#4aa0ff" : y < 57 ? "#2466e0" : "#163c9c");
    });
    path([R(22, 49), R(25, 54), R(32, 57), R(38, 54)], "#a8dcff");
    for (const [x, y] of [[25, 56], [30, 58], [36, 55]]) { const p = R(x, y); rect(p[0], p[1], 2, 2, "#0e1c54"); }
    // 穴あきボール
    part(() => ell(bx, by, 12, 12, ball(bx, by, 13, 13, ["#8c90b4", "#b4bcd8", "#dbe2f2", "#f4f7ff", "#ffffff"])));
    const spin = roll * 7 / 12 * 3;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    for (const [x, y, z] of holes) {
      const u = x * cs - y * sn, v = x * sn + y * cs;
      if (z < 0.3) continue;
      const hx = bx + u * 11, hy = by + v * 11;
      const w = z > 0.75 ? 1.6 : 1;
      ell(hx, hy, w * (1 - Math.abs(u) * 0.3), w * (1 - Math.abs(v) * 0.3), "#4c4670");
      px(hx + 1, hy + 1, "#ffffff");
    }
    arc(bx, by, 9, 9, 3.5, 4.3, "#ffffff");
    if (t >= 13 && t < 20) {
      for (let k = 0; k < 3; k++) {
        const y = 40 + k * 7;
        part(() => line(bx - 19 - (t - 13), y, bx - 15 - (t - 13) * 0.5, y, "#fff2a0"));
      }
    }
    if (t >= 12 && t < 17) spark(36, 43, 5 - Math.abs(14 - t), "#ffd23c");
    spark(bx + 8, 29, [0, 1, 2, 3, 2, 1][Math.floor(t / 2) % 12] || 0, "#8cc8ff");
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
return floorball_holed_ball_16bit;
},
function(){
const silk_kimono_haori_cord_16bit = (() => {
  // 組紐の羽織紐　12fps・48コマ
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
  function cyl(x0, x1, ramp) {
    return x => tone(ramp, Math.cos(((x - x0) / (x1 - x0) - 0.34) * 2.5));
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

  const RED = "#e8452c", RED2 = "#a8201c", GOLD = "#ffc938", GOLD2 = "#c07a14";
  function braid(pts, w) {
    let d = 0;
    const list = [];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(len);
      for (let k = 0; k < n; k++) list.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, d + len * k / n]);
      d += len;
    }
    part(() => { for (const [x, y] of list) line(x, y, x, y, RED, w); });
    for (const [x, y, s] of list) {
      const m = Math.floor(s) % 6;
      if (m < 2) { px(x - 1, y + 1, GOLD2); px(x, y, GOLD); px(x + 1, y - 1, GOLD); px(x - 1, y, "#fff0a0"); }
      else if (m === 4) { px(x, y + 1, RED2); px(x + 1, y, RED2); px(x - 1, y - 1, "#ff8a66"); }
    }
  }
  function tassel(x, y, sw) {
    const tx = x + sw;
    part(() => {
      poly([[x - 3, y + 5], [x + 3, y + 5], [tx + 8, y + 21], [tx + 4, y + 20], [tx + 1, y + 22], [tx - 3, y + 20], [tx - 8, y + 21]], (u, v) => u < x + sw * 0.5 - 2 ? "#ff6a48" : u < x + sw * 0.5 + 3 ? RED : RED2);
    });
    for (let k = -2; k <= 2; k++) line(x + k, y + 7, tx + k * 3, y + 20, k < 0 ? "#ffa078" : "#80101c");
    part(() => ell(x, y, 4, 4, ball(x, y, 4.5, 4.5, [RED2, RED, "#ff7a50", "#ffc0a0"])));
    part(() => rect(x - 4, y + 4, 9, 3, cyl(x - 4, x + 4, [GOLD2, "#e09a20", GOLD, "#fff0a0"])));
  }
  function art(t, a) {
    const s = Math.sin(a) * 4, s2 = Math.sin(a - 0.7) * 4;
    // 上の留め輪
    for (const x of [12, 56]) part(() => arc(x, 9, 4, 4, 0, Math.PI * 2, (u, v) => v < 8 ? "#fff0a0" : GOLD2, 2));
    braid([[12, 13], [13, 21], [19, 28], [28, 29]], 5);
    braid([[56, 13], [55, 21], [49, 28], [40, 29]], 5);
    braid([[29, 33], [23, 36], [19 + s * 0.3, 39]], 4);
    braid([[39, 33], [45, 36], [49 + s2 * 0.3, 39]], 4);
    tassel(Math.round(19 + s * 0.3), 39, s);
    tassel(Math.round(49 + s2 * 0.3), 39, s2);
    part(() => ell(34, 29, 9, 9, ball(34, 29, 10, 10, ["#0d5c4a", "#178a68", "#30b888", "#76dcb0", "#d4fff0"])));
    arc(34, 29, 6, 6, 0.3, 1.4, "#8ce8c0");
    px(36, 31, "#0d5c4a"); px(37, 30, "#0d5c4a"); px(30, 33, "#76dcb0");
    const g = Math.round(Math.sin(a) * 2);
    rect(30 + g, 24, 3, 2, "#ffffff"); px(30 + g, 26, "#ffffff");
    for (const x of [24, 43]) part(() => rect(x, 26, 2, 7, (u, v) => v < 29 ? "#fff0a0" : GOLD2));
    spark(43, 17, t < 10 ? [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][t] : 0);
    spark(34, 50, t >= 24 && t < 32 ? [1, 2, 3, 3, 2, 2, 1, 1][t - 24] : 0);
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
return silk_kimono_haori_cord_16bit;
},
function(){
const bandrek_spiced_ginger_16bit = (() => {
  // バンドレック茶　12fps・24コマ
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
  function cyl(x0, x1, ramp) {
    return x => tone(ramp, Math.cos(((x - x0) / (x1 - x0) - 0.34) * 2.5));
  }
  function vcyl(y0, y1, ramp) {
    return (x, y) => tone(ramp, Math.cos(((y - y0) / (y1 - y0) - 0.3) * 2.4));
  }

  const CLAY = ["#4e2214", "#7a3a20", "#a4542c", "#c8743c", "#e8a064"];
  function art(t, a) {
    // 受け皿
    part(() => ell(32, 57, 25, 5, vcyl(52, 62, ["#4a2a18", "#6e4224", "#946034", "#bc884c"])));
    arc(32, 56, 21, 3, 3.3, 6.1, "#d8a868");
    // 取っ手
    part(() => arc(50, 40, 10, 9, -1.7, 1.9, (x, y) => y < 36 ? CLAY[3] : y < 45 ? CLAY[2] : CLAY[1], 3));
    // カップ
    part(() => {
      poly([[11, 29], [53, 29], [50, 46], [45, 56], [37, 58], [27, 58], [19, 56], [14, 46]], cyl(11, 53, CLAY));
    });
    for (let x = 15; x < 50; x += 4) { px(x, 45, "#f0c080"); px(x + 1, 46, "#5c2a16"); px(x + 2, 45, "#f0c080"); }
    line(14, 42, 50, 42, "#5c2a16"); line(15, 49, 49, 49, "#5c2a16");
    for (const [x, y] of [[18, 36], [39, 52], [44, 34], [25, 53], [33, 37]]) px(x, y, "#e8a064");
    line(16, 33, 18, 40, "#f4c088");
    part(() => ell(32, 29, 21, 6, (x, y) => y < 28 ? CLAY[2] : CLAY[3]));
    ell(32, 29, 18, 4, "#3a1408");
    ell(32, 30, 17, 3, "#5e2408");
    ell(30, 31, 10, 1, "#8a3c0c");
    arc(32, 29, 14, 3, 0.4, 1.4, "#c0661c");
    // シナモンと生姜
    part(() => {
      line(42, 29, 51, 16, "#8a3e18", 4);
      line(42, 28, 50, 16, "#c86c30", 1);
    });
    ell(51, 16, 1, 1, "#4a1c08");
    // ココナッツの細切り（ゆっくり漂う）
    [[21, 29, 0], [28, 31, 2], [36, 28, 4], [31, 27, 1], [39, 31, 3]].forEach(([x, y, o], i) => {
      const dx = Math.round(Math.sin(a + o) * 1.5);
      line(x + dx - 2, y, x + dx, y - 1 + (i % 2) * 2, "#fffdf4");
      px(x + dx + 1, y, "#fffdf4"); px(x + dx, y + 1, "#d8b890");
    });
    // 湯気
    for (let s = 0; s < 3; s++) {
      const bx = 20 + s * 11;
      part(() => {
        for (let k = 0; k < (s === 1 ? 19 : 14); k++) {
          if ((k + 48 - t + s * 5) % 12 >= 9) continue;
          const x = bx + Math.sin(k * 0.45 - a + s * 2) * 2.5;
          const y = 22 - k;
          rect(x, y, k > 2 && k < 14 ? 3 : 2, 1, k < 5 ? "#e4dcf4" : "#fffefd");
        }
      }, "#8a7ca8");
    }
    // 生姜のかけら
    part(() => { ell(10, 56, 5, 4, ball(10, 56, 6, 5, ["#96682c", "#c89848", "#e8c474", "#fff0b4"])); ell(14, 53, 3, 2, "#e8c474"); });
    line(8, 55, 9, 58, "#96682c"); line(12, 55, 13, 58, "#96682c");
    part(() => poly([[52, 55], [59, 52], [61, 58], [55, 61]], (x, y) => y < 56 ? "#a85c28" : "#6e3414"));
    px(55, 55, "#e89c50"); px(57, 54, "#e89c50");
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
return bandrek_spiced_ginger_16bit;
},
function(){
const floral_wax_sachet_16bit = (() => {
  // 押し花の香り蝋飾り　12fps・48コマ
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

  function art(t, a) {
    const ang = Math.sin(a) * 0.11;
    const R = (x, y) => rot(x, y, 34, 6, ang);
    const oval = (cx, cy, rx, ry) => {
      const p = [];
      for (let i = 0; i < 40; i++) p.push(R(cx + Math.cos(i / 40 * Math.PI * 2) * rx, cy + Math.sin(i / 40 * Math.PI * 2) * ry));
      return p;
    };
    // 麻紐
    part(() => {
      line(34, 6, ...R(28, 17), "#b88a4c", 2);
      line(34, 6, ...R(39, 17), "#b88a4c", 2);
    });
    part(() => ell(34, 6, 2, 2, ball(34, 6, 2.5, 2.5, ["#7a5428", "#b88a4c", "#f0d498"])));
    // 蝋板
    part(() => poly(oval(34, 39, 20, 23), "#c8ac84"));
    poly(oval(33, 38, 19, 22), "#ece0c4");
    poly(oval(33, 37, 17, 20), "#fcf4de");
    poly(oval(30, 34, 10, 14), "#fffbee");
    part(() => poly(oval(34, 20, 3, 3), "#8a6438"), "#b89468");
    part(() => line(...R(34, 14), ...R(34, 20), "#c89a58", 2), "#6a4420");
    // 茎と葉
    const stem = (p, c) => path(p.map(q => R(q[0], q[1])), c);
    stem([[33, 55], [28, 45], [24, 31]], "#4c7a34");
    stem([[34, 55], [37, 42], [42, 28]], "#5c8c3c");
    stem([[34, 55], [33, 42], [32, 28]], "#4c7a34");
    const leaf = (x, y, dx, dy) => {
      part(() => poly([R(x, y), R(x + dx * 0.4 - dy * 0.3, y + dy * 0.4 + dx * 0.3), R(x + dx, y + dy), R(x + dx * 0.5 + dy * 0.3, y + dy * 0.5 - dx * 0.3)], "#6ca044"), "#2e5428");
      line(...R(x, y), ...R(x + dx * 0.8, y + dy * 0.8), "#a8d070");
    };
    leaf(29, 47, -10, -3); leaf(37, 47, 10, -6); leaf(33, 52, -9, 4); leaf(35, 52, 9, 3);
    // ラベンダー
    for (const [x, y, dx] of [[24, 31, -0.3], [32, 28, -0.05], [42, 28, 0.3]]) {
      for (let k = 0; k < 5; k++) {
        const s = k % 2 ? 1.8 : -1.8;
        const p = R(x + dx * (4 - k) * 2 + s * (k ? 1 : 0), y - 5 + k * 3);
        part(() => ell(p[0], p[1], 2, 2, ball(p[0], p[1], 2.5, 2.5, ["#54348c", "#7c54c0", "#a884e4", "#dcc4ff"])), "#3c2460");
      }
    }
    // 黄色い小花
    for (const [x, y, r] of [[40, 43, 4], [26, 49, 3], [35, 52, 3], [27, 40, 2]]) {
      const c = R(x, y);
      part(() => {
        for (let i = 0; i < 5; i++) {
          const q = i / 5 * Math.PI * 2 - 1.57 + ang;
          ell(c[0] + Math.cos(q) * r * 0.75, c[1] + Math.sin(q) * r * 0.75, r * 0.5, r * 0.5, i === 0 || i === 4 ? "#fff07c" : i === 2 ? "#eca410" : "#ffd022");
        }
      }, "#8a5410");
      rect(c[0] - 1, c[1] - 1, 2, 2, "#d4601c"); px(c[0] - 1, c[1] - 1, "#ffa840");
    }
    spark(...R(45, 29), t < 8 ? [1, 2, 3, 3, 3, 2, 1, 1][t] : 0, "#ffd94a", "#b89468");
    spark(10, 30 + Math.sin(a) * 2, t > 20 && t < 40 ? 2 : 1, "#c4a0ff");
    spark(59, 46 - Math.sin(a) * 2, t > 4 && t < 24 ? 2 : 1, "#ffd94a");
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
return floral_wax_sachet_16bit;
},
function(){
const starlight_prism_shard_16bit = (() => {
  // 星光の結晶片　12fps・48コマ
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

  const HUE = ["#ff5c74", "#ff9c34", "#ffe23c", "#58e470", "#3ce0ee", "#4c86ff", "#b46cff"];
  function art(t, a) {
    const bob = Math.round(Math.sin(a) * 3);
    const P = (x, y) => [x, y + bob];
    const orbit = (front) => {
      HUE.forEach((c, i) => {
        const q = a + i / 7 * Math.PI * 2;
        if ((Math.sin(q) > 0) !== front) return;
        const r = 23 + Math.sin(a * 2 + i) * 3;
        const x = 34 + Math.cos(q) * r, y = 35 + Math.sin(q) * r * 0.55 + Math.sin(i * 2) * 8;
        if (front) spark(x, y, 2 + ((t + i * 5) % 16 < 8 ? 1 : 0), c);
        else part(() => rect(x, y, 2, 2, c));
        px(x - Math.sin(q) * -5, y - Math.cos(q) * 3, c);
      });
    };
    orbit(false);
    // 結晶の面
    part(() => poly([P(34, 9), P(47, 21), P(48, 43), P(35, 58), P(21, 45), P(20, 22)], "#5474c8"), "#1c2460");
    const face = (p, c) => poly(p.map(q => P(q[0], q[1])), c);
    face([[34, 9], [28, 24], [20, 22]], "#e4fbff");
    face([[34, 9], [41, 23], [28, 24]], "#b4ecff");
    face([[34, 9], [47, 21], [41, 23]], "#84c4f4");
    face([[20, 22], [28, 24], [29, 43], [21, 45]], "#a4dcfc");
    face([[28, 24], [41, 23], [42, 42], [29, 43]], "#d0f4ff");
    face([[41, 23], [47, 21], [48, 43], [42, 42]], "#6c94e4");
    face([[21, 45], [29, 43], [35, 58]], "#7cacf0");
    face([[29, 43], [42, 42], [35, 58]], "#98c8f8");
    face([[42, 42], [48, 43], [35, 58]], "#4c64b8");
    // 虹色の反射
    const band = (t * 2) % 48;
    for (let i = 0; i < 6; i++) {
      px(30 + i, 41 - i + bob, HUE[(i + Math.floor(t / 4)) % 7]);
      px(31 + i, 41 - i + bob, HUE[(i + Math.floor(t / 4) + 1) % 7]);
    }
    path([P(34, 9), P(28, 24), P(29, 43), P(35, 58)], "#ffffff");
    path([P(34, 9), P(41, 23), P(42, 42), P(35, 58)], "#e4fbff");
    path([P(20, 22), P(28, 24), P(41, 23), P(47, 21)], "#f4feff");
    path([P(21, 45), P(29, 43), P(42, 42), P(48, 43)], "#d0f4ff");
    line(23, 26 + bob, 23, 26 + bob + 6, "#ffffff");
    if (band < 30) line(23, 18 + band + bob, 27, 14 + band + bob, "#ffffff");
    // 内なる十字星
    const r = 4 + Math.round(2 * Math.sin(a * 2));
    for (let k = -r - 2; k <= r + 2; k++) {
      const c = Math.abs(k) > r ? "#5c9cf0" : Math.abs(k) > r - 2 ? "#fff08c" : "#ffffff";
      px(35 + k, 33 + bob, c); px(35, 33 + k + bob, c);
    }
    rect(34, 32 + bob, 3, 3, "#ffffff");
    for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) px(35 + dx, 33 + dy + bob, "#fff08c");
    // 小さな欠片
    part(() => poly([[11, 46 - bob], [15, 52 - bob], [11, 59 - bob], [8, 52 - bob]], (x) => x < 11 ? "#d0f4ff" : "#6c94e4"), "#1c2460");
    part(() => poly([[57, 9 - bob], [61, 14 - bob], [57, 21 - bob], [54, 14 - bob]], (x) => x < 57 ? "#f0d8ff" : "#9c6ce4"), "#1c2460");
    orbit(true);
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
return starlight_prism_shard_16bit;
},
function(){
const crotales_antique_discs_16bit = (() => {
  // クロテイル　12fps・48コマ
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
  function cyl(x0, x1, ramp) {
    return x => tone(ramp, Math.cos(((x - x0) / (x1 - x0) - 0.34) * 2.5));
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

  const BR = ["#6e3c0c", "#a46414", "#d49420", "#f4c03c", "#fff0a4"];
  function disc(x, y, r, shake) {
    const h = r * 0.55;
    y += shake;
    part(() => {
      ell(x, y + 3, r, h, BR[0]);
      rect(x - r, y, r * 2 + 1, 4, cyl(x - r, x + r, BR));
      ell(x, y, r, h, (u, v) => (u - x) + (v - y) * 2 < -r * 0.5 ? BR[3] : (u - x) + (v - y) * 2 > r * 0.8 ? BR[1] : BR[2]);
    });
    arc(x, y, r - 2, h - 1, 0, Math.PI * 2, BR[1]);
    arc(x, y, r - 1, h, 3.3, 4.5, BR[4]);
    part(() => ell(x, y - 1, Math.max(2, r * 0.32), Math.max(1, r * 0.22), ball(x, y - 1, r * 0.4, r * 0.3, BR)), BR[0]);
    px(x - 1, y - 2, "#ffffff");
    line(x - r + 3, y + 1, x - r + 5, y + 2, BR[4]);
  }
  function art(t, a) {
    const amp = t < 30 ? (30 - t) / 30 : 0;
    const sh = (i) => (t < 16 && i === 0) ? (t % 2) : 0;
    // スタンド
    part(() => {
      line(34, 30, 34, 58, "#2c2838", 3);
      line(34, 54, 17, 61, "#2c2838", 3);
      line(34, 54, 51, 61, "#2c2838", 3);
      path([[11, 34], [20, 40], [34, 43], [48, 40], [57, 34]], "#2c2838", 3);
      line(22, 40, 23, 48, "#2c2838", 2);
      line(45, 40, 45, 48, "#2c2838", 2);
    });
    line(33, 36, 33, 57, "#7c7494");
    for (const x of [17, 34, 51]) part(() => ell(x, 61, 2, 1, "#4c4660"));
    disc(13, 30, 8, 0);
    disc(55, 30, 8, 0);
    disc(34, 25, 14, sh(0));
    disc(22, 46, 10, 0);
    disc(46, 46, 9, 0);
    // 光輪の余韻
    for (let k = 0; k < 2; k++) {
      const p = (t - k * 9) / 24;
      if (p < 0 || p > 1) continue;
      const c = p < 0.35 ? "#fff6b0" : p < 0.7 ? "#ffd444" : "#e8a828";
      for (let i = 0; i < 48; i++) {
        if (p > 0.7 && i % 2) continue;
        const q = i / 48 * Math.PI * 2;
        const x = 34 + Math.cos(q) * (16 + p * 13), y = 24 + Math.sin(q) * (10 + p * 9);
        px(x, y, c); if (p < 0.6) px(x, y + 1, "#c8861c");
      }
    }
    // マレット
    const lift = t < 3 ? 0 : t < 14 ? (t - 3) / 11 : t < 40 ? 1 : (48 - t) / 8;
    const mx = 40 + lift * 9, my = 20 - lift * 11;
    part(() => line(mx, my, mx + 13, my - 5, "#c89458", 2), "#3c2410");
    part(() => ell(mx, my, 3, 3, ball(mx, my, 3.5, 3.5, ["#181420", "#38304c", "#685c88", "#c0b4e0"])));
    if (amp > 0.3) spark(36, 19, Math.round(amp * 5) - 1);
    spark(13, 25, t >= 18 && t < 26 ? [1, 2, 3, 3, 2, 2, 1, 1][t - 18] : 0);
    spark(54, 27, t >= 30 && t < 38 ? [1, 2, 3, 3, 2, 2, 1, 1][t - 30] : 0);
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
return crotales_antique_discs_16bit;
},
function(){
const battery_drop_recycling_bin_16bit = (() => {
  // 乾電池回収筒　12fps・48コマ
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
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function cyl(x0, x1, ramp) {
    return x => tone(ramp, Math.cos(((x - x0) / (x1 - x0) - 0.34) * 2.5));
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

  const GR = ["#0e4c34", "#167048", "#24985c", "#44c078", "#98ecac"];
  function cell(x, y, ang, c) {
    const P = (u, v) => rot(x + u, y + v, x, y, ang);
    part(() => {
      poly([P(-3, -5), P(3, -5), P(3, 5), P(-3, 5)], c[1]);
      poly([P(-1, -7), P(1, -7), P(1, -5), P(-1, -5)], "#e8ecf8");
    });
    poly([P(-3, -5), P(3, -5), P(3, -2), P(-3, -2)], "#d4d8e8");
    line(...P(-2, -1), ...P(-2, 4), c[2]);
    line(...P(2, -1), ...P(2, 4), c[0]);
  }
  function art(t, a) {
    const cells = [["#8c1c24", "#e43c40", "#ff9490"], ["#14448c", "#2c7ce4", "#8cc4ff"], ["#a06c04", "#f4bc14", "#fff08c"], ["#5c248c", "#9c4cd4", "#d8a4ff"], ["#b0480c", "#f87c1c", "#ffc084"]];
    // 透明筒の内側
    part(() => rect(15, 22, 39, 28, (x, y) => x < 19 || x > 49 ? "#a4d4ec" : "#d4f0fc"), "#2c5c80");
    cell(23, 44, -1.35, cells[0]);
    cell(35, 45, 1.5, cells[1]);
    cell(46, 43, -1.1, cells[2]);
    cell(27, 37, 0.5, cells[3]);
    cell(40, 37, -0.45, cells[4]);
    cell(45, 34, 0.8, cells[0]);
    cell(22, 33, -0.3, cells[2]);
    // 落ちた電池（筒の中）
    if (t >= 16 && t < 40) {
      const p = Math.min(1, (t - 16) / 7);
      const bounce = t >= 23 && t < 29 ? [3, 4, 3, 1, 0, 1][t - 23] : 0;
      cell(34, Math.round(27 + p * p * 8 - bounce), t < 23 ? 0 : 0.25, cells[1]);
    }
    // ガラスの反射
    line(18, 24, 18, 46, "#ffffff"); line(19, 24, 19, 36, "#ffffff"); line(50, 26, 50, 44, "#ecfaff");
    // 土台
    part(() => rect(12, 49, 45, 13, cyl(12, 56, GR)));
    part(() => rect(12, 47, 45, 3, cyl(12, 56, ["#a8b0c8", "#d0d8e8", "#f0f4fc", "#ffffff"])));
    part(() => { rect(26, 53, 14, 7, "#ffffff"); rect(40, 55, 3, 3, "#ffffff"); }, "#0e4c34");
    rect(28, 55, 3, 3, "#24985c"); rect(32, 55, 3, 3, "#24985c"); rect(36, 55, 3, 3, "#f4bc14");
    // 上蓋
    part(() => rect(13, 17, 43, 6, cyl(13, 55, ["#a8b0c8", "#d0d8e8", "#f0f4fc", "#ffffff"])));
    rect(13, 21, 43, 2, cyl(13, 55, GR));
    part(() => ell(34, 16, 17, 3, cyl(17, 51, GR)));
    ell(34, 16, 8, 1, "#0c1820");
    // 投入する電池
    if (t < 16) {
      const y = t < 8 ? 10 + Math.round(Math.sin(t / 8 * Math.PI)) : 10 + (t - 8);
      if (t < 8) cell(34, y, 0, cells[1]);
      else {
        part(() => { rect(31, y - 4, 7, Math.max(0, 16 - y + 4), "#2c7ce4"); if (y - 6 < 15) rect(33, y - 6, 3, 2, "#e8ecf8"); });
        if (y < 17) rect(31, y - 4, 7, 3, "#d4d8e8");
      }
    }
    if (t >= 6 && t < 12) { line(27, 5, 27, 10, "#8cc4ff"); line(41, 5, 41, 10, "#8cc4ff"); }
    spark(48, 8, t >= 24 && t < 36 ? [1, 2, 3, 4, 4, 3, 3, 2, 2, 1, 1, 1][t - 24] : 0, "#44c078");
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
return battery_drop_recycling_bin_16bit;
}
]);
