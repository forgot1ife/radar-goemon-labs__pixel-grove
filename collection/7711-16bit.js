window.pixelBatch("7711-16bit",[
function(){
const toy_ribbon_wand_star_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const ST = H("a85e08 d88c0c ffba1c ffdc3c fff27c fffbd0");
  const WH = H("8a88a8 b6b6d0 e0e2ee ffffff");
  const RIB = [H("8c1428 d82c3c ff5c5c ffa894"), H("b06c08 f0b014 ffdc30 fff69a"), H("0e6a3c 1ca452 46d46c aef49c"), H("1c3c98 2c6cd8 4ca0ff a8d8ff")];
  function art(t) {
    const sw = wave(t, 24);
    const cx = 22 + Math.round(2 * sw), cy = 19 + Math.round(wave(t, 24, 1.3));
    for (let i = 3; i >= 0; i--) {
      const top = [], shade = [];
      const ph = t / 24 * TAU;
      for (let k = 0; k <= 26; k++) {
        const s = k / 26;
        const x = cx + s * (38 - i * 3) + Math.sin(s * 6 - ph + i) * 1.5 * s;
        const y = cy + s * [-4, 9, 24, 40][i] + Math.sin(s * 8 - ph + i * 1.4) * 5 * s - Math.sin(s * Math.PI) * [9, 8, 4, 0][i];
        top.push([x, y]);
        shade.push(Math.cos(s * 8 - ph + i * 1.4));
      }
      part(() => {
        for (let k = 1; k < top.length; k++) {
          const a = top[k - 1], b = top[k];
          const c = RIB[i][shade[k] > 0.45 ? 2 : shade[k] > -0.4 ? 1 : 0];
          const w = 2 + Math.round(1.6 * Math.abs(Math.sin(k * 0.22 + i)));
          for (let o = 0; o < w + 1; o++) line(a[0], a[1] + o, b[0], b[1] + o, o === 0 && shade[k] > 0 ? RIB[i][3] : c);
        }
      });
    }
    part(() => line(cx - 2, cy + 8, 11 + sw, 59, (x, y) => ((x + y) % 2 ? WH[3] : WH[2]), 5));
    line(cx - 1, cy + 9, 12 + sw, 58, WH[1], 2);
    line(cx - 3, cy + 9, 10 + sw, 57, WH[3]);
    for (let i = 0; i < 4; i++) {
      const k = i * 0.07;
      const x = 11 + sw + (cx - 13 - sw) * k, y = 59 - (51 - cy) * k;
      line(x - 2, y - 1, x + 2, y + 1, i % 2 ? RIB[0][2] : RIB[3][2], 2);
    }
    const rot = 0.32 * sw;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const g = -Math.PI / 2 + rot + i * Math.PI / 5, r = i % 2 ? 6.5 : 13;
      pts.push([cx + Math.cos(g) * r, cy + Math.sin(g) * r]);
    }
    part(() => poly(pts, lit(cx - 11, cy - 11, cx + 11, cy + 11, ST.slice(1))));
    for (let i = 0; i < 10; i += 2) line(cx, cy, pts[i][0], pts[i][1], i > 3 ? ST[4] : ST[2]);
    oval(cx, cy, 3, 3, ball(cx, cy, 4, 4, ST.slice(2)));
    rect(cx - 2, cy - 2, 2, 2, W);
    spark(cx - 13, cy - 10, 3 * pulse(t % 24, 3, 8, 10, 16), ST[5]);
    spark(cx + 12, cy - 11, 3 * pulse(t % 24, 13, 17, 19, 23), ST[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_ribbon_wand_star_16bit;
},
function(){
const slackline_balance_strap_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const BARK = H("3c2018 5c3420 7e4c2a a06a38 c08c50");
  const LEAF = H("1c5430 2c7c38 4ca83c 86d048 c8f070");
  const STRAP = H("a85a08 e08c0c ffbc14 ffdc34 fff48c");
  function art(t) {
    const q = t % 24;
    let d;
    if (q < 9) d = 3 + 14 * Math.sin(q / 9 * Math.PI / 2);
    else if (q < 12) d = 17 - (q - 8) * 8;
    else d = 3 - 10 * Math.cos((q - 11) / 4 * Math.PI) * Math.exp(-(q - 11) / 5) * (23 - q) / 12;
    const Y = (x) => {
      const u = (x - 33.5) / 20;
      return 31 + d * Math.pow(Math.max(0, 1 - Math.abs(u)), 0.75);
    };
    const tree = (x0, x1) => {
      part(() => poly([[x0 + 1, 18], [x1 - 1, 18], [x1, 52], [x1 + 2, 60], [x0 - 2, 60], [x0, 52]], tube(x0, x1, BARK, 1)));
      for (let y = 22; y < 57; y += 7) { line(x0 + 2, y, x0 + 3, y + 3, BARK[0]); line(x1 - 3, y + 3, x1 - 2, y + 6, BARK[0]); px(x0 + 2, y - 1, BARK[4]); }
      const m = (x0 + x1) / 2;
      part(() => {
        for (const [dx, dy, r] of [[-3, 0, 5], [3, -1, 5], [0, -5, 5]]) {
          oval(m + dx, 16 + dy, r, r - 1, ball(m + dx, 16 + dy, r + 1, r, LEAF, 1.2));
        }
      }, rgb("12301c"));
      px(m - 3, 11, LEAF[4]); px(m - 2, 10, LEAF[4]); px(m + 3, 13, LEAF[4]);
    };
    tree(8, 16); tree(51, 59);
    part(() => {
      for (let x = 14; x <= 53; x++) {
        const y = Math.round(Y(x));
        px(x, y, STRAP[4]); px(x, y + 1, STRAP[3]); px(x, y + 2, STRAP[2]); px(x, y + 3, STRAP[1]); px(x, y + 4, STRAP[0]);
      }
    });
    for (let x = 17; x < 52; x += 4) px(x, Math.round(Y(x)) + 2, STRAP[0]);
    part(() => { rect(8, 30, 9, 6, lit(8, 30, 17, 36, STRAP)); rect(51, 30, 9, 6, lit(51, 30, 60, 36, STRAP.slice(0, 4))); });
    part(() => rect(52, 28, 7, 4, lit(52, 28, 59, 32, H("6a6e88 a8aec4 eef2fc"))));
    line(58, 29, 61, 26, rgb("c0342c"), 2);
    part(() => { for (let x = 4; x <= 63; x += 1) if (x < 22 || x > 45) rect(x, 60 - ((x * 7) % 3 === 0 ? 2 : 0), 1, 3, LEAF[(x * 5) % 3 + 1]); }, rgb("12301c"));
    if (q >= 9 && q < 16) {
      const k = q - 9;
      for (const x of [25, 34, 43]) line(x, 42 + k, x, 46 + k + (x === 34 ? 3 : 0), rgb("ffdc34"));
    }
    if (q >= 3 && q < 10) {
      arc(33.5, Y(33.5) + 6, 7 + q / 2, 4, 0.3, 1.1, rgb("e08c0c"));
      arc(33.5, Y(33.5) + 6, 7 + q / 2, 4, 2.0, 2.85, rgb("e08c0c"));
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return slackline_balance_strap_16bit;
},
function(){
const quilted_liner_coat_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const OL = H("2e3418 454e22 5e6a2c 7a8838 98a648 bac464");
  const RIBB = H("343a1c 505a28 6e7a34");
  function art(t) {
    const w = wave(t, 24);
    const p = Math.round(w), h = Math.round(wave(t, 24, -0.8) * 0.8);
    const quilt = (x0, x1, base) => (x, y) => {
      const u = (x - x0) / (x1 - x0);
      const col = Math.floor((x - 4) / 8);
      const off = Math.sin((y - 2) * Math.PI / 8) * 2.4 * (col & 1 ? -1 : 1);
      const dx = (((x - 4 - off) % 8) + 8) % 8;
      const puff = Math.sin(dx / 8 * Math.PI);
      if (dx < 1) return OL[0];
      let l = base - u * 0.3 + puff * 0.22 - (dx > 5.5 ? 0.14 : 0) + (dx < 2.5 ? 0.1 : 0) + w * 0.04;
      return pick(OL, l, x, y, 0.8);
    };
    part(() => poly([[18, 14], [11, 20], [7 - p, 34], [5 - p * 0.5, 50 + h], [14, 52 + h], [17, 36], [22, 24]], quilt(4, 26, 0.68)));
    part(() => poly([[50, 14], [57, 20], [61 + p, 34], [63 + p * 0.5, 50 + h], [54, 52 + h], [51, 36], [46, 24]], quilt(30, 66, 0.55)));
    for (const [x, y] of [[5, 50 + h], [54, 50 + h]]) part(() => poly([[x, y], [x + 9, y + 2], [x + 8, y + 6], [x, y + 4]], lit(x, y, x + 9, y + 6, RIBB)));
    part(() => poly([[19, 13], [27, 9], [34, 16], [41, 9], [49, 13], [51, 22], [50 + p, 36], [52 + p, 58 + h], [42, 61 + h], [26, 61 + h], [16 - p, 58 + h], [18 - p, 36], [17, 22]], quilt(12, 56, 0.72)));
    part(() => {
      path([[27, 9], [29, 13], [34, 16], [39, 13], [41, 9]], RIBB[2], 3);
    });
    oval(34, 10, 5, 3, rgb("2a2018"));
    path([[30, 9], [34, 8], [38, 9]], rgb("e8dcc0"));
    path([[18 - p, 56 + h], [26, 59 + h], [42, 59 + h], [50 + p, 56 + h]], RIBB[0], 2);
    line(34, 17, 34, 60 + h, OL[0]); line(35, 17, 35, 60 + h, OL[5]); line(33, 17, 33, 60 + h, OL[2]);
    for (let y = 21; y <= 53; y += 8) {
      part(() => oval(34, y, 1.6, 1.6, ball(34, y, 2.5, 2.5, H("8a6430 c8a060 f8e4a8"))));
    }
    for (const [x, dir] of [[21 - p, 1], [47 + p, -1]]) {
      line(x, 43, x + dir * 3, 52, OL[0], 2); line(x + dir * 2, 43, x + dir * 5, 52, OL[5]);
    }
    path([[18, 14], [17, 22], [22, 26]], OL[0]); path([[50, 14], [51, 22], [46, 26]], OL[0]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quilted_liner_coat_16bit;
},
function(){
const switchel_ginger_jug_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const LIQ = H("a85808 cc7c0c eca418 ffc62c ffe060 fff29c");
  const GLA = H("5a88a8 8cbcd4 c4e4f0 eefaff");
  const GIN = H("c8862c eeb848 ffdc80 fff0b8");
  const MINT = H("12603c 229a48 54cc58 aef088");
  function art(t) {
    const q = t / 48 * TAU;
    part(() => path([[46, 24], [54, 23], [59, 29], [59, 38], [54, 46], [46, 49]], GLA[2], 4));
    path([[47, 23], [54, 22], [59, 28]], GLA[3]); path([[58, 40], [53, 45], [47, 48]], GLA[1]);
    const body = [[11, 13], [16, 14], [46, 14], [45, 24], [48, 36], [49, 48], [46, 58], [40, 61], [22, 61], [16, 58], [13, 48], [14, 36], [17, 24], [15, 18]];
    part(() => poly(body, (x, y) => {
      const u = (x - 31) / 18;
      if (y < 24) return pick(GLA, 0.75 - u * 0.3, x, y, 1);
      if (y > 57) return pick(GLA, 0.5 - u * 0.4, x, y, 1);
      return pick(LIQ, 0.62 - u * 0.25 + (y - 40) / 60 - u * u * 0.28, x, y, 1);
    }));
    const surf = 24 + Math.round(0.6 * Math.sin(q * 2));
    oval(31, surf, 14, 3, lit(17, surf - 3, 45, surf + 3, LIQ.slice(2)));
    arc(31, surf, 14, 3, 0, Math.PI, LIQ[5]);
    const ginger = (cx, cy, rx, ry, ph) => {
      const x = cx + Math.round(Math.sin(q + ph) * 2), y = cy + Math.round(Math.cos(q * 2 + ph) * 1.4);
      part(() => oval(x, y, rx, ry, lit(x - rx, y - ry, x + rx, y + ry, GIN)), rgb("8a5010"));
      arc(x, y, rx - 2.4, ry - 1.8, 0, TAU, GIN[1]);
      px(x, y, GIN[0]); px(x - 2, y, GIN[3]); px(x + 2, y + 1, GIN[0]); px(x + 1, y - 1, GIN[1]);
    };
    ginger(25, 37, 7, 6, 0);
    ginger(38, 47, 7, 5, 2.2);
    ginger(24, 52, 5, 4, 4.1);
    const leaf = (x, y, a, l) => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      part(() => poly([P(0, 0), P(l * 0.3, -4), P(l * 0.7, -3.5), P(l, 0), P(l * 0.7, 3.5), P(l * 0.3, 4)], lit(x - l, y - l, x + l, y + l, MINT)), rgb("0c3822"));
      const e = P(l * 0.85, 0);
      line(x, y, e[0], e[1], MINT[0]);
      const h = P(l * 0.45, -2);
      px(h[0], h[1], MINT[3]);
    };
    const b = Math.round(Math.sin(q * 2 + 1));
    leaf(33, 21 + b, -2.5, 13); leaf(33, 21 + b, -0.7, 14); leaf(32, 22 + b, -1.7, 12);
    line(33, 22 + b, 36, 31, MINT[0], 2);
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 24) / 24;
      const x = [20, 32, 42, 28, 44, 35][i] + Math.round(Math.sin(p * TAU + i)), y = 56 - p * 28;
      px(x, y, W); if (i % 2) { px(x + 1, y, LIQ[5]); px(x, y + 1, LIQ[5]); }
    }
    path([[11, 13], [16, 14], [46, 14]], GLA[3]);
    path([[17, 27], [16, 36], [15, 47], [18, 55]], W);
    path([[19, 29], [18, 36], [18, 41]], GLA[3]);
    path([[45, 30], [46, 40], [46, 50], [43, 56]], LIQ[5]);
    line(21, 17, 21, 21, W); line(42, 16, 42, 20, GLA[3]);
    spark(52 + Math.round(wave(t, 48)), 12, 3 * pulse(t, 10, 15, 18, 24));
    spark(9, 30, 3 * pulse(t, 30, 35, 38, 44), LIQ[5]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return switchel_ginger_jug_16bit;
},
function(){
const crystal_geode_bookend_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const ROCK = H("34303c 4c4854 68646c 888488 aaa6a4 c8c4bc");
  const AGA = H("8a8498 c4bccc f0ecf4 ffffff");
  const AME = H("2c0c4c 4c1878 7428a8 a044d4 cc7cf4 ecc0ff ffffff");
  function art(t) {
    part(() => rect(5, 57, 57, 5, lit(5, 55, 62, 63, H("2a2634 46404e 6a6474 948ea0"))));
    line(6, 57, 60, 57, rgb("b8b2c4"));
    const book = (x, w, y, ramp) => {
      part(() => rect(x, y, w, 57 - y, tube(x, x + w - 1, ramp)));
      rect(x, y + 4, w, 2, rgb("ffcc48")); rect(x, 49, w, 2, rgb("ffcc48")); rect(x + 1, y + 1, w - 2, 1, ramp[ramp.length - 1]);
      rect(x + 2, y + 10, w - 4, 6, rgb("f4ead0"));
    };
    book(40, 9, 17, H("5c1420 8c2430 c03c40 e8685c"));
    book(50, 9, 24, H("0e3c4c 165c6c 248c90 50c0b4"));
    part(() => poly([[5, 57], [5, 36], [8, 22], [14, 11], [22, 6], [30, 8], [36, 16], [39, 30], [39, 57]], (x, y) => {
      const n = ((x * 13 + y * 7 + ((x * y) % 11)) % 9) / 9;
      return pick(ROCK, 0.78 - (x - 5) / 60 - (y - 6) / 120 + (n - 0.5) * 0.35, x, y, 0.8);
    }));
    for (const [x, y] of [[8, 29], [13, 14], [7, 44], [9, 52], [33, 14]]) { line(x, y, x + 2, y + 2, ROCK[1]); px(x, y - 1, ROCK[5]); }
    part(() => poly([[11, 54], [10, 39], [12, 26], [17, 16], [23, 12], [30, 14], [34, 22], [36, 34], [36, 54]], lit(10, 12, 36, 54, AGA)), rgb("56506a"));
    poly([[13, 52], [13, 39], [14, 28], [19, 19], [24, 15], [29, 17], [32, 24], [34, 35], [34, 52]], AGA[0]);
    poly([[14, 51], [14, 39], [16, 28], [20, 20], [24, 17], [28, 19], [30, 25], [32, 35], [32, 51]], AME[0]);
    const gem = (bx, by, tx, ty, w, k) => {
      const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
      const mx = bx + dx * 0.6, my = by + dy * 0.6;
      const glow = wave(t - k * 6, 24) > 0.55 ? 1 : 0;
      part(() => {
        poly([[bx + nx, by + ny], [mx + nx, my + ny], [tx, ty], [bx, by]], AME[3 + glow + (nx + ny < 0 ? 1 : -1)]);
        poly([[bx, by], [tx, ty], [mx - nx, my - ny], [bx - nx, by - ny]], AME[3 + glow + (nx + ny < 0 ? -1 : 1)]);
      }, AME[1]);
      line(bx + dx * 0.25, by + dy * 0.25, tx, ty, AME[4 + glow]);
      px(tx, ty, AME[5 + glow]);
    };
    gem(15, 33, 23, 29, 3, 0); gem(20, 21, 24, 31, 3, 1); gem(27, 20, 25, 29, 3, 2); gem(31, 30, 22, 34, 3, 3);
    gem(15, 42, 23, 37, 3, 4); gem(32, 40, 24, 39, 3, 5); gem(15, 50, 20, 38, 3.5, 6); gem(31, 51, 27, 37, 3.5, 7);
    gem(23, 52, 23, 40, 4, 8); gem(19, 52, 16, 45, 2.5, 1); gem(28, 52, 31, 44, 2.5, 3);
    spark(19, 26, 3 * pulse(t, 2, 7, 10, 16), W, AME[2]);
    spark(28, 35, 4 * pulse(t, 17, 22, 25, 31), W, AME[2]);
    spark(21, 46, 3 * pulse(t, 33, 38, 41, 47), W, AME[2]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_geode_bookend_16bit;
},
function(){
const brass_mesh_sheet_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const BRS = H("4a2a08 7a4a0c a87014 d49c24 f4c840 ffe478 fff8c8");
  function art(t) {
    const sheen = t / 48 * 120 - 30;
    const shine = (x, y) => {
      const s = x + y * 0.55 - sheen;
      return s > 0 && s < 8 ? 2 : (s > -5 && s < 13) || (s > 17 && s < 21) ? 1 : 0;
    };
    const weave = (x, y) => {
      const u = x + Math.floor(y / 7), v = y + Math.floor((68 - x) / 8);
      const a = u % 5, b = v % 5, over = (Math.floor(u / 5) + Math.floor(v / 5)) & 1;
      const wa = a < 3, wb = b < 3;
      const base = 3 - Math.floor((x + y - 70) / 34) + shine(x, y);
      const c = (i) => BRS[Math.max(0, Math.min(6, i))];
      if (wa && wb) return c(base + (over ? [2, 1, -1][a] : [2, 1, -1][b]));
      if (wa) return c(base + [1, 0, -2][a] - (b === 3 && !over ? 1 : 0));
      if (wb) return c(base + [1, 0, -2][b] - (a === 3 && over ? 1 : 0));
      return BRS[0];
    };
    const sheet = [[9, 14], [30, 11], [52, 8], [56, 22], [59, 50], [48, 56], [30, 56], [18, 59], [8, 46]];
    part(() => poly(sheet, weave), rgb("33180a"));
    path([[9, 14], [30, 11], [50, 8]], BRS[5]); path([[9, 15], [8, 45]], BRS[4]);
    path([[56, 22], [59, 50], [49, 56]], BRS[2], 2);
    const roll = (pts, r) => {
      part(() => poly(pts, (x, y) => {
        const k = shine(x, y);
        if ((x + y) % 4 === 0 || (x - y + 68) % 4 === 0) return BRS[2 + k];
        return pick(BRS.slice(2 + k, 6 + k), r(x, y), x, y, 0.8);
      }), rgb("33180a"));
    };
    roll([[41, 9], [52, 6], [61, 12], [62, 22], [58, 27], [53, 18], [47, 13]], (x, y) => 1 - Math.abs((x - y) - 40) / 12);
    path([[41, 9], [47, 13], [53, 18], [58, 27]], BRS[6]);
    path([[50, 9], [57, 12], [59, 19], [56, 20], [54, 15]], BRS[1]);
    roll([[8, 45], [14, 48], [19, 53], [20, 60], [13, 62], [7, 57], [5, 50]], (x, y) => 1 - Math.abs((x - y) + 44) / 10);
    path([[8, 45], [14, 48], [19, 53], [20, 59]], BRS[6]);
    path([[14, 60], [10, 57], [9, 52], [12, 52], [13, 55]], BRS[1]);
    spark(18 + t % 24, 22, 3 * pulse(t % 24, 2, 8, 12, 20), BRS[6]);
    spark(48, 42, 3 * pulse(t, 24, 29, 32, 38), BRS[6]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_mesh_sheet_16bit;
},
function(){
const tonkori_ainu_harp_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const WOOD = H("4a2414 6e381a 945224 b87434 d8984c f0c070");
  const AX = 14, AY = 59, TX = 53, TY = 8;
  const LEN = Math.hypot(TX - AX, TY - AY), UX = (TX - AX) / LEN, UY = (TY - AY) / LEN;
  const at = (s, w) => [AX + UX * s - UY * w, AY + UY * s + UX * w];
  const PROFILE = [[0, 2], [3, 5], [6, 8], [10, 9.5], [20, 8], [28, 9], [38, 10], [42, 9], [45, 4], [50, 3.5], [53, 6.5], [58, 7], [62, 5], [64, 2]];
  function art(t) {
    const left = PROFILE.map(([s, w]) => at(s, w)), right = PROFILE.map(([s, w]) => at(s, -w)).reverse();
    part(() => poly(left.concat(right), (x, y) => {
      const dx = x - AX, dy = y - AY, s = dx * UX + dy * UY, w = -dx * UY + dy * UX;
      const grain = Math.sin(w * 1.5 + Math.sin(s * 0.16) * 2.2);
      return pick(WOOD, 0.58 - w / 24 + (grain > 0.8 ? -0.18 : grain < -0.85 ? 0.12 : 0), x, y, 0.6);
    }));
    const seg = (s0, w0, s1, w1, c, th) => { const a = at(s0, w0), b = at(s1, w1); line(a[0], a[1], b[0], b[1], c, th); };
    seg(7, -7, 41, -8, WOOD[5]); seg(7, 7, 41, 8, WOOD[1]);
    seg(44, -4, 44, 4, WOOD[0], 2); seg(52, -5, 52, 5, WOOD[0]);
    for (const k of [-1, 1]) { seg(34, k * 8, 39, k * 6, WOOD[1]); seg(39, k * 6, 37, k * 4, WOOD[1]); }
    const hole = at(29, 0);
    part(() => oval(hole[0], hole[1], 3, 3, WOOD[0]), WOOD[5]);
    oval(hole[0], hole[1], 1.5, 1.5, K);
    const head = at(58, 0);
    part(() => oval(head[0], head[1], 3, 3, ball(head[0], head[1], 4, 4, WOOD)), WOOD[0]);
    part(() => {
      for (const s of [53, 57]) for (const k of [-1, 1]) seg(s, k * 6, s, k * 9, WOOD[4], 2);
    });
    part(() => { seg(9, -6, 9, 6, WOOD[1], 3); });
    seg(10, -6, 10, 6, WOOD[5]);
    const playing = Math.floor(t / 8) % 5, order = [0, 2, 4, 1, 3][playing], fade = 1 - (t % 8) / 9;
    for (let i = 0; i < 5; i++) {
      const w0 = (i - 2) * 2.6, w1 = (i - 2) * 1.3;
      const amp = i === order ? 1.9 * fade * (t % 2 ? 1 : -1) : 0;
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        pts.push(at(9 + u * 43, w0 + (w1 - w0) * u + Math.sin(u * Math.PI) * amp));
      }
      path(pts, i === order ? rgb("fffbe0") : i % 2 ? rgb("e8d8b8") : rgb("b8a488"));
    }
    seg(3, -3, 3, 3, K);
    for (let k = 0; k < 3; k++) {
      const age = (t + k * 16) % 48, p = age / 48;
      const base = at(18 + k * 12, -9);
      const x = base[0] - 4 - p * 7 + Math.sin(p * 9) * 2, y = base[1] - p * 9;
      spark(x, y, Math.round(2.6 * Math.sin(p * Math.PI)), rgb(["fff2a0", "a8f0ff", "ffc0dc"][k]));
    }
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24 + 8) % 48) / 48;
      const base = at(16 + k * 18, 10);
      spark(base[0] + 4 + p * 7, base[1] + 3 - p * 10, Math.round(2.4 * Math.sin(p * Math.PI)), rgb(k ? "c8ffb0" : "fff2a0"));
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
return tonkori_ainu_harp_16bit;
},
function(){
const airport_wind_tee_sign_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const WH = H("7c7c9c a8aac4 d0d4e4 f0f2fa ffffff");
  const GR = H("1c4c28 2c7430 4a9c34 74c43c acE458");
  const CON = H("545066 7a768c a4a0b0 d0ccd4");
  function art(t) {
    const th = -0.3 + 0.55 * wave(t, 48) + 0.06 * wave(t, 12);
    part(() => { oval(34, 52, 26, 9, lit(8, 43, 60, 61, GR)); });
    oval(34, 50, 24, 7, lit(10, 42, 58, 58, GR.slice(1)));
    for (let i = 0; i < 26; i++) {
      const x = 12 + (i * 19) % 45, y = 46 + (i * 7) % 12;
      px(x, y, GR[4]); px(x, y + 1, GR[1]);
    }
    part(() => oval(34, 50, 9, 3, lit(25, 47, 43, 53, CON)));
    part(() => rect(31, 34, 7, 16, tube(31, 37, CON)));
    const c = Math.cos(th), s = Math.sin(th);
    const P = (u, v, dy) => [34 + u * c - v * s, 29 + (u * s + v * c) * 0.62 + dy];
    const shape = [[-22, -5], [13, -5], [13, -19], [24, -19], [24, 19], [13, 19], [13, 5], [-22, 5]];
    oval(34 + 3, 52, 14, 3, GR[0]);
    for (let d = 5; d >= 1; d--) {
      part(() => poly(shape.map((q) => P(q[0], q[1], d)), d > 3 ? WH[0] : WH[1]), d === 5 ? K : 0);
    }
    part(() => poly(shape.map((q) => P(q[0], q[1], 0)), lit(8, 14, 60, 44, WH.slice(2))), rgb("5c5a7c"));
    const inner = [[-19, -2], [16, -2], [16, -16], [21, -16]].map((q) => P(q[0], q[1], 0));
    path(inner, W);
    path([P(-19, 2, 0), P(16, 2, 0), P(16, 16, 0), P(21, 16, 0)], WH[2]);
    for (const q of [[-18, 0], [18, -14], [18, 14]]) {
      const p = P(q[0], q[1], 0);
      part(() => oval(p[0], p[1], 1.5, 1, rgb("ff8c28")));
    }
    part(() => oval(34, 29, 3, 2, ball(34, 29, 4, 3, CON)));
    for (const [x, y] of [[11, 53], [56, 54], [34, 60]]) {
      part(() => { rect(x - 1, y - 2, 3, 3, (t + x) % 24 < 12 ? rgb("ffd83c") : rgb("ff8c28")); });
      px(x - 1, y - 2, W);
    }
    const k = (t % 16) / 16;
    line(6 + k * 8, 10, 14 + k * 8, 10, WH[1]); line(9 + k * 8, 13, 13 + k * 8, 13, WH[2]);
    line(46 + k * 8, 7, 53 + k * 8, 7, WH[1]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return airport_wind_tee_sign_16bit;
},
function(){
const springboard_leaf_pad_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const LF = H("12482c 1c6c30 2e9434 54bc38 90dc44 d0f468");
  const UND = H("0e3420 164c28 236430");
  const SOIL = H("4a2818 704020 98602c c08c48");
  const BUG = H("7a1018 b81c24 ea382c ff7c5c");
  function art(t) {
    let b;
    if (t < 6) b = 2;
    else if (t < 16) b = 2 + 12 * Math.sin((t - 6) / 10 * Math.PI / 2);
    else if (t < 20) b = 14 - (t - 15) * 5;
    else b = 2 - 8 * Math.cos((t - 19) / 7 * Math.PI) * Math.exp(-(t - 19) / 9) * Math.min(1, (47 - t) / 10);
    const Y = (u) => 37 + b * u * u - 3 * u;
    part(() => path([[19, 58], [13, 52], [11, 45], [13, 40], [18, 37]], LF[2], 6));
    path([[17, 56], [12, 50], [10, 44], [12, 40], [16, 37]], LF[4], 2);
    part(() => oval(20, 59, 13, 4, lit(7, 55, 33, 63, SOIL)));
    for (const [x, y] of [[13, 59], [19, 61], [27, 58], [30, 60]]) { px(x, y, SOIL[0]); px(x, y - 1, SOIL[3]); }
    part(() => poly([[22, 57], [30, 50], [40, 49], [35, 56], [27, 59]], lit(22, 49, 40, 59, LF.slice(1, 5))));
    line(23, 57, 36, 51, LF[1]);
    const U = [0.17, 0.01, -0.04, 0.01, 0.12, 0.28, 0.45, 0.62, 0.78, 0.9, 1];
    const HW = [0.5, 6, 11, 14.5, 15, 13.5, 11, 8, 5, 2.5, 0];
    const top = U.map((u, i) => [16 + u * 46, Y(Math.max(0, u)) - HW[i] * 0.96]);
    const bot = U.map((u, i) => [16 + u * 46, Y(Math.max(0, u)) + HW[i] * 0.86]).reverse();
    const shape = top.concat(bot);
    part(() => poly(shape.map((p) => [p[0], p[1] + 3]), lit(14, 25, 64, 55, UND)));
    part(() => poly(shape, (x, y) => {
      const u = Math.max(0, Math.min(1, (x - 16) / 46)), v = y - Y(u);
      return pick(LF, 0.66 - v / 28 - u * 0.12 + (v > 0 ? -0.08 : 0.06), x, y, 0.8);
    }));
    const rib = [];
    for (let i = 0; i <= 10; i++) rib.push([17 + i * 4.1, Y(i * 4.1 / 46 + 0.02)]);
    path(rib, LF[5]);
    for (const u of [0.14, 0.34, 0.54, 0.72]) {
      const x = 16 + u * 46, y = Y(u), h = 10 * (1 - u * 0.75);
      path([[x, y], [x + 5, y - h * 0.5], [x + 8, y - h * 0.7]], LF[4]);
      path([[x, y], [x + 5, y + h * 0.45], [x + 8, y + h * 0.6]], LF[2]);
    }
    let by;
    if (t < 6) by = 13 + 17 * Math.pow(t / 6, 2);
    else if (t < 16) by = Y(0.7) - 5;
    else if (t < 20) by = Y(0.7) - 5 - (t - 15) * 3;
    else if (t < 34) by = 19 - 10 * Math.sin((t - 19) / 15 * Math.PI / 2);
    else by = 9 + 4 * Math.pow((t - 33) / 14, 2);
    if (t < 6) by = 13 + (Y(0.7) - 5 - 13) * Math.pow(t / 6, 2);
    const bx = 48;
    part(() => oval(bx, by, 6, 5, ball(bx, by, 7, 6, BUG)));
    part(() => oval(bx + 5, by + 1, 3, 3, rgb("3a2438")));
    px(bx + 5, by, W); px(bx + 7, by, W);
    line(bx, by - 4, bx - 1, by + 4, K);
    px(bx - 3, by - 1, K); px(bx - 2, by + 2, K); px(bx + 2, by - 2, K); px(bx + 2, by + 2, K);
    px(bx - 3, by - 3, W);
    if (t >= 16 && t < 27) {
      for (const x of [42, 50, 58]) line(x, Y(0.7) - 8 + (t - 16) * 0.5, x, Y(0.7) - 3 + (t - 16) * 0.5 - (x === 50 ? 0 : 2), rgb("d0f468"));
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return springboard_leaf_pad_16bit;
},
function(){
const bg_botanical_herbarium_room_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const WALL = H("34483c 40584a 4e6a56 5e7c64");
  const WD = H("3c2014 5c3420 80502c a8743c cc9c58 e8c484");
  const PAPR = H("b4a484 d8ccac f0e8cc fffcea");
  const PLANT = H("1c5430 348838 6cb444 b0d860");
  function art(t) {
    const sway = wave(t, 48) * 3;
    part(() => rect(5, 5, 58, 58, (x, y) => {
      if (y > 52) return pick(WD.slice(1, 5), 0.5 - (x % 11 === 0 ? 0.4 : 0) + (y === 53 ? -0.4 : (y % 4 === 0 ? -0.2 : 0.1)), x, y);
      return pick(WALL, 0.55 - (y - 5) / 140 + (x % 7 < 1 ? -0.25 : 0), x, y, 0.8);
    }));
    part(() => { oval(15, 15, 8, 8, WD[4]); rect(7, 15, 17, 10, WD[4]); });
    const sky = (x, y) => pick(H("8cccf0 b4e4fc fff2c0"), (y - 8) / 16, x, y, 1.2);
    oval(15, 15, 6, 6, sky); rect(9, 15, 13, 9, sky);
    line(15, 9, 15, 23, WD[3]); line(9, 16, 21, 16, WD[3]);
    oval(11, 21, 2, 3, PLANT[1]); oval(19, 22, 3, 2, PLANT[2]);
    part(() => rect(6, 25, 19, 2, WD[4]));
    const frame = (x, y, w, h, kind) => {
      part(() => rect(x, y, w, h, lit(x, y, x + w, y + h, WD.slice(1))));
      rect(x + 1, y + 1, w - 2, h - 2, lit(x, y, x + w, y + h, PAPR.slice(1)));
      const m = x + (w >> 1), b = y + h - 3;
      line(m, b, m, y + 3, PLANT[0]);
      if (kind === 0) {
        for (let k = 0; k < 3; k++) { line(m - 1, b - 2 - k * 2, m - 2, b - 3 - k * 2, PLANT[2]); line(m + 1, b - 3 - k * 2, m + 2, b - 4 - k * 2, PLANT[1]); }
      } else if (kind === 1) {
        oval(m, y + 4, 2, 2, rgb("e86890")); px(m, y + 4, rgb("ffe060")); px(m - 2, b - 2, PLANT[2]); px(m - 1, b - 1, PLANT[2]); px(m + 1, b - 3, PLANT[1]);
      } else if (kind === 2) {
        oval(m, y + 5, 2.5, 3, PLANT[2]); line(m, y + 3, m, b, PLANT[0]); px(m - 1, y + 4, PLANT[3]);
      } else {
        for (const [dx, dy] of [[-2, 3], [0, 2], [2, 4]]) { px(m + dx, y + dy, rgb("8c5cd0")); px(m + dx, y + dy + 1, rgb("b48cf0")); line(m, b - 1, m + dx, y + dy + 2, PLANT[1]); }
      }
      px(x + 2, y + 2, rgb("e8c484"));
    };
    frame(27, 8, 11, 14, 0); frame(39, 8, 11, 14, 1); frame(51, 8, 10, 14, 2);
    frame(27, 26, 11, 14, 3); frame(39, 26, 11, 14, 2); frame(51, 26, 10, 14, 0);
    frame(8, 29, 9, 12, 1);
    part(() => rect(26, 22, 36, 2, WD[4])); line(26, 24, 61, 24, WD[1]);
    part(() => rect(26, 40, 36, 2, WD[4])); line(26, 42, 61, 42, WD[1]);
    part(() => rect(12, 49, 4, 12, WD[2])); part(() => rect(51, 49, 4, 12, WD[1]));
    part(() => poly([[13, 43], [54, 43], [58, 49], [9, 49]], lit(9, 40, 58, 52, WD.slice(2))));
    part(() => rect(10, 49, 48, 4, lit(10, 47, 58, 56, WD.slice(1, 4))));
    px(33, 51, WD[5]); px(34, 51, WD[5]);
    part(() => poly([[17, 44], [30, 43], [31, 47], [16, 48]], PAPR[2]), WD[1]);
    line(19, 46, 27, 45, PLANT[1]); px(22, 44, PLANT[2]); px(25, 46, PLANT[2]); px(28, 44, rgb("e86890"));
    part(() => { rect(48, 37, 6, 8, rgb("a4d4e0")); rect(49, 35, 4, 2, WD[3]); });
    line(49, 39, 49, 43, W); line(51, 34, 53, 30, PLANT[2]); oval(52, 41, 1, 2, PLANT[1]);
    part(() => line(41, 46, 46, 49, WD[1], 2));
    part(() => oval(37, 44, 5, 4, rgb("ecc450")), K);
    oval(37, 44, 3, 2, rgb("b4e4fc")); px(36, 43, W); px(35, 44, W);
    spark(37 + Math.round(wave(t, 48)), 43, 2 * pulse(t, 20, 24, 27, 32), W, 0);
    poly([[16, 17], [23, 14], [46 + sway, 48], [28 + sway, 52]], (x, y) => {
      const i = y * N + x, v = cur[i];
      if (!v || v === K || y < 17 || (x + y * 2) % 4) return 0;
      return rgb("ffe6a0");
    });
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 48) / 48;
      const x = 18 + i * 4 + p * 8 + sway * p, y = 22 + i * 3 + p * 8 + Math.sin(p * TAU + i) * 2;
      px(x, y, W); if ((t + i * 5) % 16 < 8) px(x + 1, y, rgb("fff2c0"));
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
return bg_botanical_herbarium_room_16bit;
}
]);
