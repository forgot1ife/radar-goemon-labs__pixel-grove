window.pixelBatch("8421-16bit",[
function(){
const japanese_binzasara_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WD = ["#8a5428", "#b88044", "#dcac6c", "#f4d49a", "#fff0c8"];
  const RD = ["#5e0c18", "#98151f", "#cc2a2c", "#f05a42", "#ff9a78"];
  function art(t) {
    const cx = 34, cy = 37, n = 13;
    const P0 = t % 24;
    const front = (P0 / 24) * (n + 8) - 4;
    const slat = i => {
      const a = Math.PI + i / (n - 1) * Math.PI;
      const dist = Math.abs(i - front);
      const lift = dist < 3 ? Math.cos(dist / 3 * Math.PI / 2) * 4 : 0;
      return { a, lift, r: 17 + lift };
    };
    const at = (s, d, o) => [cx + Math.cos(s.a) * (s.r + d) - Math.sin(s.a) * o, cy + Math.sin(s.a) * (s.r + d) + Math.cos(s.a) * o];
    const cord = [];
    for (let i = 0; i < n; i++) cord.push(slat(i));
    // 内側でつなぐ紅白の紐
    for (let i = 0; i < n - 1; i++) {
      part(() => L(...at(cord[i], -7, 0), ...at(cord[i + 1], -7, 0), i % 2 ? "#e8303c" : "#fffefd", 2), "#5a0a14");
    }
    // 薄い白木の板
    for (let i = 0; i < n; i++) {
      const s = cord[i];
      const hi = s.lift > 1.6;
      part(() => P([at(s, -6, -1.6), at(s, 7, -2.6), at(s, 8, -1.2), at(s, 8, 1.2), at(s, 7, 2.6), at(s, -6, 1.6)], (x, y) => {
        const o = -(x - cx) * Math.sin(s.a) + (y - cy) * Math.cos(s.a);
        const l = 3 + (o < -0.8 ? 1 : o > 0.9 ? -1 : 0) + (hi ? 1 : 0) - (i > 8 && !hi ? 1 : 0);
        return WD[Math.max(0, Math.min(4, l))];
      }), "#4a220c");
      L(...at(s, -1, 0), ...at(s, 5, 0), WD[hi ? 3 : 1]);
      const knot = at(s, -4, 0);
      R(knot[0], knot[1], 2, 2, i % 2 ? "#d81c2c" : "#8a0c18");
    }
    // 両端の赤い持ち手
    for (const [i, sign] of [[0, -1], [n - 1, 1]]) {
      const s = cord[i];
      const x = Math.round(at(s, 0, 0)[0]), y = Math.round(at(s, 0, 0)[1]) + 2;
      part(() => { R(x - 4, y, 9, 18, vcyl(x - 4, x + 5, RD)); O(x, y + 18, 4, 2, ball(x, y + 18, 4, 2, RD)); }, "#2a060c");
      part(() => { R(x - 5, y, 11, 3, vcyl(x - 5, x + 6, RD)); }, "#2a060c");
      for (const yy of [5, 14]) { R(x - 4, y + yy, 9, 2, "#ffd45c"); R(x + 2, y + yy, 3, 2, "#b9781c"); px(x - 2, y + yy, "#fff4b0"); }
      L(x - 2, y + 8, x - 2, y + 12, RD[4]);
      const sw = Math.round(wave(t + (sign > 0 ? 12 : 0), 24));
      part(() => { L(x + sign * 5, y + 2, x + sign * 6 + sw, y + 10, "#e8303c"); R(x + sign * 6 - 1 + sw, y + 10, 3, 5, "#fffefd"); }, "#5a0a14");
    }
    // 音の響き
    const k = Math.max(0, Math.min(n - 1, Math.round(front)));
    if (P0 >= 3 && P0 < 22) {
      const s = cord[k];
      for (const o of [-3, 3]) L(...at(s, 8.5, o), ...at(s, 8.5, o * 1.3), "#ffb020", 2);
    }
    const note = (x, y, c) => { part(() => { O(x, y + 5, 2, 1.5, c); R(x + 2, y - 2, 1, 7, c); R(x + 3, y - 2, 2, 2, c); }, "#2a1450"); };
    const u = t % 24;
    note(29, 40 - Math.floor(u / 4), "#ff7ab0");
    note(37, 52 - Math.floor(((t + 12) % 24) / 4), "#5ac8ff");
    twinkle(t, 6, 14, 14);
    twinkle(t, 18, 54, 14);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_binzasara_16bit;
},
function(){
const boxing_ring_turnbuckle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SV = ["#2e344c", "#57607e", "#8791ad", "#c2cbe0", "#f2f6ff"];
  const RD = ["#5e0c18", "#98151f", "#d0282c", "#f25a46", "#ffa48c"];
  const WH = ["#8b93b0", "#b9c2da", "#dde4f2", "#f6f8ff", "#ffffff"];
  const BL = ["#101c5c", "#1c3498", "#2c5cd4", "#5490f4", "#a4ccff"];
  const BK = ["#100c18", "#201a2c", "#342c44", "#524866", "#7a6c90"];
  function art(t) {
    const d = [0, 1, 2, 3, 4, 5, 5, 5, 5, -3, -4, -2, 2, 3, 1, -1, -2, -1, 1, 1, 0, 0, 0, 0][t % 24];
    // 角柱
    part(() => R(27, 7, 14, 52, vcyl(27, 41, SV)));
    part(() => { O(34, 7, 8, 3, ball(34, 6, 9, 5, RD)); });
    part(() => { P([[22, 57], [46, 57], [50, 62], [18, 62]], grad(57, 62, ["#8791ad", "#57607e", "#2e344c"])); });
    for (const x of [23, 34, 45]) px(x, 60, SV[4]);
    const ropes = [[17, RD], [33, WH], [49, BL]];
    ropes.forEach(([y, ramp], i) => {
      const dd = d;
      const py = y + Math.round(dd * 0.8);
      // ロープ
      part(() => {
        PA([[6, y - 6], [11, y - 4 + Math.round(dd * 0.25)], [15, y - 2 + Math.round(dd * 0.5)]], ramp[2], 4);
        PA([[62, y - 6], [57, y - 4 + Math.round(dd * 0.25)], [53, y - 2 + Math.round(dd * 0.5)]], ramp[1], 4);
      });
      L(6, y - 7, 14, y - 3 + Math.round(dd * 0.5), ramp[4]);
      L(61, y - 7, 54, y - 3 + Math.round(dd * 0.5), ramp[3]);
      // 締め金具(ターンバックル)
      for (const s of [-1, 1]) {
        const x = 34 + s * 17;
        const yy = y - 1 + Math.round(dd * 0.55);
        part(() => R(Math.min(x, x - s * 9), yy - 1, 10, 3, hcyl(yy - 1, yy + 2, SV)));
        for (let k = 1; k < 9; k += 2) px(x - s * k, yy + 1, SV[0]);
        part(() => R(x - 2, yy - 3, 5, 7, hcyl(yy - 3, yy + 4, SV)));
        L(x, yy - 3, x, yy + 3, SV[1]);
        part(() => R(x - s * 7 - 1, yy - 2, 3, 5, hcyl(yy - 2, yy + 3, ["#7a4a10", "#b9781c", "#ffd45c", "#fff4b0"])));
      }
      // クッションパッド
      const grow = d > 0 ? Math.floor(d / 3) : 0;
      const x0 = 24 - grow, w = 21 + grow * 2, h = 12;
      part(() => {
        P([[x0 + 2, py - 6], [x0 + w - 3, py - 6], [x0 + w - 1, py - 4], [x0 + w - 1, py + 4], [x0 + w - 3, py + 6], [x0 + 2, py + 6], [x0, py + 4], [x0, py - 4]], (x, yy) => {
          const u = (x - x0) / (w - 1), v = (yy - py + 6) / h;
          return pick(ramp, 1.02 - v * 0.62 - Math.abs(u - 0.32) * 0.55, x, yy, 0.6);
        });
      });
      L(x0 + 3, py - 4, x0 + 10, py - 4, ramp[4]); px(x0 + 2, py - 3, ramp[4]);
      for (let x = x0 + 3; x < x0 + w - 2; x += 3) px(x, py + 3, ramp[0]);
      L(x0 + 5, py - 5, x0 + 5, py + 5, ramp[1]); L(x0 + w - 6, py - 5, x0 + w - 6, py + 5, ramp[1]);
      // 中央の締めベルト
      part(() => R(31, py - 6, 7, 13, vcyl(31, 38, BK)), 0);
      for (const yy of [-3, 3]) { R(33, py + yy - 1, 3, 2, "#ffd45c"); px(33, py + yy - 1, "#fff4b0"); }
    });
    if (t % 24 >= 9 && t % 24 < 14) {
      const k = t % 24 - 9;
      for (const s of [-1, 1]) for (const y of [24, 40]) {
        const x = 34 + s * (14 + k);
        L(x, y + 1, x + s * 3, y + (k % 2), "#ffb020");
        L(x - s, y - 1, x + s, y - 2, "#ffe45c");
      }
      spark(34, 58, 2);
    }
    twinkle(t, 2, 26, 12);
    twinkle(t, 16, 43, 27);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return boxing_ring_turnbuckle_16bit;
},
function(){
const japanese_maekake_apron_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const NV = ["#0c1238", "#141e50", "#1e2c6c", "#2c4290", "#4662b4"];
  const RD = ["#6e0c18", "#a8161f", "#dc322c", "#ff7660"];
  const WH = ["#8b93b0", "#c3cbe0", "#eef2fc", "#ffffff"];
  function art(t) {
    const ph = t / 24 * Math.PI * 2;
    const sway = y => Math.round(Math.sin(ph - (y - 20) * 0.07) * Math.max(0, y - 22) / 24);
    // 房飾り(布の後ろ)
    part(() => {
      for (let i = 0; i < 13; i++) {
        const x = 14 + i * 3 + (i === 12 ? 1 : 0);
        const s = Math.sin(ph - i * 0.18);
        const x0 = x + sway(52), tip = x0 + Math.round(s * 2.4);
        const len = 9 + (i % 2);
        L(x0, 51, x0 + Math.round(s), 56, "#ffffff", 2);
        L(x0 + Math.round(s), 56, tip, 51 + len, i % 2 ? "#eef2fc" : "#c3cbe0", 2);
        px(tip, 52 + len, "#c3cbe0");
      }
    }, "#4a5272");
    // 帆布
    part(() => P([[15, 17], [53, 17], [55 + sway(36), 36], [56 + sway(52), 52], [12 + sway(52), 52], [13 + sway(36), 36]], (x, y) => {
      const u = (x - sway(y) - 13) / 43;
      const fold = Math.sin(u * 11 + Math.sin(ph - y * 0.08) * 0.8) * 0.13 * Math.min(1, (y - 20) / 24);
      const weave = (x + y) % 2 === 0 ? 0.05 : -0.03;
      return pick(NV, 0.66 - u * 0.35 + fold + weave - (y - 17) / 200, x, y, 0.5);
    }));
    for (let x = 15; x < 54; x += 2) { px(x + sway(49), 49, "#6c88d4"); }
    for (let y = 21; y < 50; y += 2) { px(16 + sway(y) - (y > 36 ? 1 : 0), y, "#6c88d4"); px(52 + sway(y) + (y > 36 ? 1 : 0), y, "#4662b4"); }
    R(13 + sway(50), 50, 43, 1, NV[0]);
    // 丸に青海波の紋
    const ex = 34 + sway(34), ey = 34;
    part(() => O(ex, ey, 11, 11, (x, y) => {
      const r = Math.hypot(x - ex, y - ey);
      return r > 8.6 ? pick(WH.slice(1), 0.8 - (x - ex + y - ey) / 30, x, y, 0.3) : null;
    }), 0);
    part(() => {
      for (const [dx, dy] of [[0, -1], [-4, 3], [4, 3]]) {
        const cx = ex + dx, cy = ey + dy;
        O(cx, cy, 4, 4, (x, y) => {
          if (y > cy) return null;
          const r = Math.hypot(x - cx, y - cy);
          return r > 3 || (r > 0.9 && r < 2.1) ? "#ffffff" : NV[1];
        });
      }
      R(ex - 8, ey + 4, 17, 2, "#eef2fc");
    }, 0);
    // 紅白の腰紐
    part(() => {
      for (let x = 5; x <= 62; x++) {
        const y = 14 + Math.round(Math.pow((x - 34) / 30, 2) * -3) + 1;
        for (let j = 0; j < 6; j++) {
          const red = (Math.floor((x + j) / 4) % 2) === 0;
          px(x, y + j, red ? RD[j < 2 ? 3 : j < 4 ? 2 : 1] : WH[j < 2 ? 3 : j < 4 ? 2 : 1]);
        }
      }
    }, "#3a0a18");
    // 結び目と垂れ紐
    const s = Math.round(Math.sin(ph - 0.8) * 2);
    part(() => {
      PA([[47, 17], [53 + s / 2, 26], [52 + s, 35]], RD[2], 4);
      PA([[45, 18], [45 + s / 2, 27], [42 + s, 33]], WH[2], 4);
    }, "#3a0a18");
    part(() => { R(50 + s, 36, 1, 4, RD[2]); R(52 + s, 36, 1, 5, RD[3]); R(54 + s, 36, 1, 4, RD[1]); R(40 + s, 34, 1, 4, WH[2]); R(42 + s, 34, 1, 5, WH[3]); R(44 + s, 34, 1, 4, WH[1]); }, 0);
    part(() => {
      O(39, 11, 6, 4, (x, y) => Math.hypot((x - 39) / 3.2, (y - 11) / 1.7) < 1 ? null : ball(39, 11, 6, 4, RD)(x, y));
      O(53, 12, 6, 4, (x, y) => Math.hypot((x - 53) / 3.2, (y - 12) / 1.7) < 1 ? null : ball(53, 12, 6, 4, WH)(x, y));
    }, "#3a0a18");
    part(() => O(46, 15, 4, 4, ball(46, 15, 4, 4, RD)), "#3a0a18");
    L(44, 16, 48, 13, WH[3]);
    twinkle(t, 10, 20, 23, "#a4ccff");
    twinkle(t, 34, ex + 7, 27, "#a4ccff");
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_maekake_apron_16bit;
},
function(){
const thai_pandan_iced_tea_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const PD = ["#0e4020", "#1a6a2a", "#2e9a34", "#62c640", "#b4ee6c"];
  const TEA = ["#3c9a4a", "#62bc54", "#92d866", "#c4ee84", "#eaffb4"];
  const ICE = ["#8ccfb4", "#bcead4", "#e4fcf0", "#ffffff"];
  const GL = ["#5a86a8", "#90bcd4", "#c8e8f4", "#ffffff"];
  function leafBlade(a, m, b, w) {
    const pts = [], back = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10, r = 1 - s;
      const x = r * r * a[0] + 2 * r * s * m[0] + s * s * b[0];
      const y = r * r * a[1] + 2 * r * s * m[1] + s * s * b[1];
      const h = Math.sin(Math.PI * (0.12 + s * 0.88)) * w;
      pts.push([x - h * 0.8, y - h * 0.5]); back.push([x + h * 0.8, y + h * 0.5]);
    }
    part(() => P(pts.concat(back.reverse()), (x, y) => pick(PD.slice(1), 0.9 - (x - a[0] + 18) / 60 - (y - b[1]) / 70, x, y, 0.8)), "#08280f");
    PA([a, [(a[0] + 2 * m[0] + b[0]) / 4, (a[1] + 2 * m[1] + b[1]) / 4], b], PD[4]);
  }
  function cube(x, y, tilt) {
    part(() => P([[x - 6, y - 4 + tilt], [x + 4, y - 6 - tilt], [x + 6, y + 4 - tilt], [x - 4, y + 6 + tilt]], (a, b) => pick(ICE.slice(0, 3), 0.62 - (a - x) / 22 - (b - y) / 18, a, b, 0.7)), "#3e8a68");
    L(x - 4, y - 3 + tilt, x + 2, y - 4 - tilt, ICE[3]);
    L(x - 4, y - 2 + tilt, x - 3, y + 3 + tilt, ICE[3]);
    px(x + 3, y + 2, "#ffffff");
  }
  function art(t) {
    const bob = Math.round(wave(t, 24));
    const bob2 = Math.round(wave(t, 24, 2.2));
    const clink = t % 24 < 6 ? [0, 1, 1, 0, -1, 0][t % 24] : 0;
    const sw = Math.round(wave(t, 48));
    // コースター
    part(() => { O(33, 58, 24, 4, ball(33, 56, 26, 7, ["#6e3a20", "#94552c", "#bd7a40", "#dea45c"])); }, "#2a1008");
    // 奥の葉
    leafBlade([36, 30], [43, 12], [58 + sw, 14], 4);
    leafBlade([34, 28], [34, 9], [46 + sw, 6], 3.4);
    // グラス
    part(() => P([[13, 23], [53, 23], [49, 57], [46, 60], [20, 60], [17, 57]], (x, y) => pick(["#a8d0dc", "#c8e8ee", "#e4f8f8"], 0.9 - (x - 13) / 60, x, y, 0.5)), "#2a4a68");
    // 茶
    P([[16, 29], [50, 29], [47, 55], [44, 57], [22, 57], [19, 55]], (x, y) => pick(TEA.slice(0, 4), 0.78 - (x - 16) / 70 - (y - 29) / 62 + Math.sin(x * 0.35) * 0.04, x, y, 0.8));
    cube(25 + clink, 34 + bob, 0);
    cube(39 - clink, 36 + bob2, 1);
    cube(29, 46 + Math.round(bob2 / 2), -1);
    // 液面
    O(33, 29, 17, 3, (x, y) => ((x - 33) / 17) ** 2 + ((y - 29) / 3) ** 2 < 0.45 ? "#c4ee84" : y < 29 ? "#eaffb4" : null);
    for (let x = 17; x <= 49; x++) px(x, 31 + (Math.abs(x - 33) > 12 ? -1 : 0) + Math.round(wave(x * 2 + t, 24) * 0.6), "#f4ffd0");
    // 葉の茎と結び目
    part(() => { PA([[41, 52], [37, 36], [34, 24], [31, 16]], PD[2], 3); });
    PA([[40, 51], [36, 36], [33, 24], [30, 17]], PD[4]);
    leafBlade([29, 14], [17, 17], [8, 8 + sw], 4.2);
    leafBlade([32, 16], [23, 27], [9 + sw, 24], 3);
    part(() => {
      O(31, 15, 7, 6, (x, y) => Math.hypot((x - 31) / 3, (y - 15) / 2.4) < 1 ? null : ball(31, 15, 7, 6, PD.slice(1), 0.6)(x, y));
    }, "#08280f");
    part(() => { L(27, 11, 35, 20, PD[3], 4); }, "#08280f");
    L(27, 11, 34, 19, PD[4]);
    // グラスの縁と光沢
    AR(33, 23, 20, 3, 0, Math.PI, "#ffffff");
    AR(33, 23, 20, 3, Math.PI, Math.PI * 1.35, "#2a6a88");
    L(17, 27, 20, 53, "#ffffff", 2); L(20, 27, 21, 35, "#e4f8f8"); L(46, 40, 45, 53, "#e4f8f8");
    R(21, 58, 25, 1, "#90bcd4");
    for (const [x, y, ph] of [[45, 33, 0], [23, 48, 20], [42, 50, 34]]) {
      const s = (t + ph) % 48;
      const yy = y + (s > 30 ? Math.floor((s - 30) / 3) : 0);
      part(() => O(x, yy, 1, 1.5, "#e4f8f8"), "#4a8aa0");
      px(x, yy - 1, W);
    }
    twinkle(t, 4, 20, 30, "#eaffb4");
    twinkle(t, 20, 45, 28, "#eaffb4");
    twinkle(t, 34, 30, 45, "#eaffb4");
    twinkle(t, 12, 54, 46, "#c8f4ff");
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return thai_pandan_iced_tea_16bit;
},
function(){
const mini_wooden_loom_toy_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WD = ["#7a4620", "#a86a30", "#d49a54", "#f0c480", "#ffe4ac"];
  const RB = [["#a8142c", "#e83840", "#ff8878"], ["#b85808", "#ff8c1c", "#ffc068"], ["#b88a04", "#ffd224", "#fff08c"], ["#177a34", "#38c04c", "#98f080"], ["#1244a8", "#2c80f0", "#88c4ff"], ["#54209c", "#9050e0", "#c8a0ff"]];
  function art(t) {
    const pass = Math.floor(t / 8), k = t % 8;
    const scroll = Math.floor(t / 2);
    const top = 34;
    // 木枠の支柱と脚
    part(() => { R(8, 8, 7, 52, vcyl(8, 15, WD)); R(53, 8, 7, 52, vcyl(53, 60, WD)); });
    part(() => { R(5, 59, 13, 4, hcyl(58, 65, WD)); R(50, 59, 13, 4, hcyl(58, 65, WD)); });
    // 上の横木と縦糸
    for (let x = 17; x <= 51; x += 4) {
      L(x, 14, x, 54, "#ffffff");
      L(x + 1, 14, x + 1, 54, "#9aa4c4");
    }
    part(() => R(12, 11, 45, 6, hcyl(10, 18, WD)));
    for (let x = 17; x <= 51; x += 4) { R(x, 10, 2, 5, "#f6f8ff"); px(x + 1, 14, "#9aa4c4"); px(x, 9, WD[4]); }
    // 織り上がった虹の布
    const dirNow = pass % 2 === 0 ? 1 : -1;
    const sx = dirNow > 0 ? 17 + k * 4.8 : 51 - k * 4.8;
    part(() => {
      for (let y = top; y <= 52; y++) {
        const q = y - top - scroll + 48;
        const row = Math.floor(q / 4), sub = ((q % 4) + 4) % 4;
        const rel = y - top;
        const color = RB[((-row % 6) + 6) % 6];
        for (let x = 16; x <= 52; x++) {
          if (rel < 4 && (x - sx) * dirNow > 0) continue;
          const over = ((Math.floor((x - 17) / 4) + row) & 1) === 0;
          px(x, y, sub === 0 ? color[over ? 2 : 1] : sub === 3 ? color[0] : color[over ? 1 : 0]);
        }
      }
    }, "#2a1830");
    for (let x = 17; x <= 51; x += 8) for (let y = top + 5; y <= 52; y += 8) px(x, y + (scroll % 4), "#ffffff");
    // 下の横木
    part(() => R(12, 53, 45, 7, hcyl(52, 61, WD)));
    for (let x = 19; x < 52; x += 9) L(x, 56, x + 4, 56, WD[1]);
    for (const x of [11, 56]) {
      part(() => O(x, 14, 3, 3, ball(x, 14, 3, 3, WD)), "#3a1c08");
      part(() => O(x, 56, 3, 3, ball(x, 56, 3, 3, WD)), "#3a1c08");
      px(x, 14, WD[0]); px(x, 56, WD[0]);
    }
    // 毛糸を巻いた木シャトル
    const color = RB[((-Math.floor((48 - scroll) / 4) % 6) + 6) % 6];
    const sy = 29, x = Math.round(sx);
    PA([[dirNow > 0 ? 16 : 52, top], [x - dirNow * 6, top - 1], [x, sy + 2]], color[1], 2);
    part(() => P([[x - 9, sy], [x - 5, sy - 4], [x + 5, sy - 4], [x + 9, sy], [x + 5, sy + 4], [x - 5, sy + 4]], hcyl(sy - 4, sy + 5, WD)), "#2a1208");
    part(() => R(x - 5, sy - 2, 11, 5, hcyl(sy - 3, sy + 4, [color[0], color[0], color[1], color[2]])), color[0]);
    for (let i = -4; i <= 4; i += 2) L(x + i, sy - 2, x + i + 1, sy + 2, color[2]);
    px(x - 7, sy, WD[0]); px(x + 7, sy, WD[0]);
    if (k >= 1 && k < 7) for (let i = 0; i < 3; i++) G(x - dirNow * (11 + i * 2), sy - 3 + i * 3, i === 1 ? "#ffb020" : "#c48a40");
    if (k >= 6) spark(dirNow > 0 ? 50 : 18, top + 1, k === 6 ? 2 : 3, color[2]);
    twinkle(t, 3, 24, 43);
    twinkle(t, 27, 44, 47);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mini_wooden_loom_toy_16bit;
},
function(){
const moving_sand_art_frame_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const WOOD = ["#4a2412", "#6e3a1c", "#96562a", "#bd7a3c", "#dca25a", "#f4c883"];
  part(() => { poly([[15, 55], [23, 55], [20, 63], [11, 63]], WOOD[2]); poly([[45, 55], [53, 55], [57, 63], [48, 63]], WOOD[1]); });
  part(() => oval(34, 33, 28, 28, ball(34, 33, 29, 29, WOOD)));
  oval(34, 33, 24, 24, WOOD[1]);
  const grow = 1.6 * (1 - Math.cos(t / 48 * TAU));
  part(() => oval(34, 33, 22, 22, (x, y) => {
    const r1 = 36 - grow + Math.abs(((x + 4) % 26) - 13) * 0.8;
    const r2 = 42 - grow * 0.7 + Math.abs(((x + 17) % 22) - 11) * 0.7;
    const r3 = 47 - grow * 0.4 + Math.sin(x * 0.28) * 2.2;
    const g = rnd(x * 71 + y * 13);
    if (y >= r3) return y < r3 + 1 ? "#fff3c4" : g > 0.7 ? "#f6d468" : "#d99a2e";
    if (y >= r2) return y < r2 + 2 ? "#ffffff" : g > 0.6 ? "#eef4fb" : "#b9cbe0";
    if (y >= r1) return y < r1 + 1 ? "#a8dcff" : g > 0.65 ? "#3f8fd6" : "#26589c";
    return pick(["#d4f0f4", "#c2e6ee", "#b0dae8", "#9ecce0"], (y - 11) / 36);
  }), "#3a1c10");
  for (let i = 0; i < 9; i++) oval(16 + i * 4.5, 18 + Math.abs(i - 4) * 0.9 + Math.round(wave(24, i)), 2, 1.6, i % 2 ? "#ffffff" : "#e6fbff");
  const COL = ["#2f6fc0", "#e0a028", "#ffffff"];
  for (let s = 0; s < 4; s++) {
    const sx = 22 + s * 8 + (s % 2);
    for (let k = 0; k < 6; k++) {
      const y = 21 + ((k * 4 + t + s * 5) % 24);
      const x = sx + Math.round(Math.sin(y * 0.35 + s));
      if (y < 36 - grow + Math.abs(((x + 4) % 26) - 13) * 0.8) { px(x, y, COL[(s + k) % 3]); px(x, y - 1, COL[(s + k) % 3]); }
    }
  }
  path([[17, 26], [20, 20], [26, 15]], "#ffffff", 2);
  px(16, 30, W); px(50, 46, W);
  for (const [x, y] of [[34, 7], [8, 33], [60, 33]]) { rect(x - 1, y, 2, 2, "#f4c883"); px(x, y + 1, "#4a2412"); }
  twinkle(6, 51, 17);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moving_sand_art_frame_16bit;
},
function(){
const raw_walnut_burl_slab_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const WD = ["#2c140c", "#451f10", "#5e2c15", "#7a3c1b", "#974f24", "#b56830", "#d28a45", "#efb468"];
  const top = [[9, 15], [16, 11], [25, 13], [33, 8], [44, 11], [55, 9], [61, 17], [58, 26], [63, 35], [59, 46], [51, 50], [42, 48], [31, 54], [21, 50], [10, 53], [5, 44], [9, 35], [5, 25]];
  part(() => poly(top.map(p => [p[0], p[1] + 7]), (x, y) => ((x * 3 + (y >> 1)) % 7 < 2 ? "#24100a" : y > 56 ? "#3a1a0e" : "#5a2c18")));
  part(() => poly(top, "#c99256"));
  const inner = top.map(p => [34 + (p[0] - 34) * 0.91, 31 + (p[1] - 31) * 0.89]);
  const eyes = [[20, 23, 9], [42, 20, 8], [30, 39, 10], [50, 36, 9], [15, 42, 6]];
  const sweep = t * 3.4 - 20;
  poly(inner, (x, y) => {
    let best = 99, id = 0;
    eyes.forEach((e, i) => {
      const d = Math.hypot(x - e[0], (y - e[1]) * 1.25) / e[2];
      if (d < best) { best = d; id = i; }
    });
    const e = eyes[id];
    const a = Math.atan2(y - e[1], x - e[0]);
    let l;
    if (best < 1.15) l = 3 + Math.sin(best * 13 + a * 2 + id) * 1.8;
    else l = 3.2 + Math.sin(y * 0.7 + Math.sin(x * 0.2) * 3) * 1.4;
    if (rnd(Math.floor(x / 2) * 53 + Math.floor(y / 2) * 97) > 0.91) l = 0.5;
    l += (34 - y) * 0.025;
    const g = x + y * 0.8 - sweep;
    if (g >= 0 && g < 6) l += 2.2; else if (g >= 9 && g < 11) l += 1.5;
    return WD[Math.max(0, Math.min(7, Math.round(l)))];
  });
  for (const [x, y] of [[20, 23], [42, 20], [30, 39], [50, 36], [15, 42]]) {
    oval(x, y, 1.6, 1.2, "#1f0d08"); px(x - 1, y - 2, "#e8ac62"); px(x, y - 2, "#e8ac62");
  }
  path([[12, 17], [17, 14], [24, 15], [32, 11]], "#f7cc8c");
  twinkle(10, 49, 15);
  twinkle(30, 18, 33);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_walnut_burl_slab_16bit;
},
function(){
const wax_hand_dip_carnival_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const bob = Math.round(wave(48));
  const RB = [["#a81838", "#e8344c", "#ff8a90"], ["#c85410", "#ff8a22", "#ffc070"], ["#c89a10", "#ffd428", "#fff29a"], ["#1c7a44", "#34b860", "#98ec9c"], ["#1c5ab0", "#2f92e8", "#92d4ff"], ["#5a2a98", "#8c4cd0", "#c89cf4"]];
  const hand = (x, y) => {
    const band = Math.max(0, Math.min(5, Math.floor((y - bob - 9 + Math.sin(x * 0.3) * 1.5) / 6.2)));
    const u = x - 34;
    return RB[band][u < -7 ? 2 : u > 7 ? 0 : 1];
  };
  part(() => {
    taper([[25, 25 + bob], [23, 14 + bob]], 2.6, 2.4, hand);
    taper([[32, 24 + bob], [32, 9 + bob]], 2.8, 2.5, hand);
    taper([[39, 25 + bob], [40, 12 + bob]], 2.7, 2.4, hand);
    taper([[44, 28 + bob], [48, 18 + bob]], 2.4, 2.1, hand);
    taper([[25, 36 + bob], [15, 27 + bob]], 3.4, 2.7, hand);
    oval(34, 30 + bob, 12, 9, hand);
    poly([[25, 32 + bob], [44, 32 + bob], [41, 46], [28, 46]], hand);
  });
  for (const [x, y] of [[22, 15], [30, 11], [38, 13], [24, 28], [25, 29], [29, 41]]) { px(x, y + bob, W); px(x, y + 1 + bob, W); }
  path([[29, 32 + bob], [34, 29 + bob], [40, 31 + bob]], "#c85410");
  path([[30, 36 + bob], [33, 33 + bob], [35, 28 + bob]], "#c89a10");
  const TRAY = ["#3c2a4a", "#5a4270", "#7c609a", "#a488c0"];
  part(() => poly([[11, 44], [57, 44], [62, 51], [6, 51]], TRAY[3]));
  const POT = [["#c01e38", "#f04858", "#ffa0a4"], ["#1d63c0", "#3a9cf0", "#a6dcff"], ["#d09a08", "#ffd22c", "#fff4a8"]];
  POT.forEach((p, i) => {
    const x = 10 + i * 17;
    part(() => poly([[x + 1, 46], [x + 14, 46], [x + 15 + (i - 1), 50], [x + (i - 1), 50]], p[1]), "#2c1a38");
    const gx = x + 3 + Math.round(3 + 3 * wave(24, i * 2));
    rect(gx, 47, 4, 1, p[2]); px(x + 3, 49, p[0]); px(x + 11, 48, p[2]);
  });
  part(() => poly([[6, 52], [62, 52], [59, 61], [9, 61]], vg(52, 61, [TRAY[2], TRAY[1], TRAY[0]])));
  rect(8, 53, 53, 1, "#c4aede");
  for (let i = 0; i < 3; i++) { rrect(12 + i * 17, 56, 11, 4, 1, POT[i][1]); rect(13 + i * 17, 56, 7, 1, POT[i][2]); }
  oval(34, 46, 6, 1, "#c89cf4");
  for (const [sx, sy, ph] of [[12, 24, 0], [53, 27, 16], [55, 13, 32], [13, 12, 40]]) {
    const k = (t + ph) % 48;
    if (k < 36) {
      const y = sy + 6 - k / 4;
      part(() => path([[sx, y + 5], [sx + 2 * Math.sin(k / 5), y + 3], [sx, y], [sx - 1 + Math.sin(k / 4), y - 2]], "#ffffff", k > 26 ? 1 : 2), "#9a90b4");
    }
  }
  twinkle(4, 45, 8);
  twinkle(26, 18, 40);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wax_hand_dip_carnival_16bit;
},
function(){
const electric_turkish_coffee_pot_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const CU = ["#5e2414", "#8c3a1c", "#b95426", "#e07636", "#f8a058", "#ffd2a0"];
  const BK = ["#17121c", "#2a2434", "#423a50", "#635a74", "#8a809c"];
  const k = t / 48;
  const foam = k < 0.45 ? k / 0.45 : k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
  const fh = 2 + Math.round(foam * 8);
  part(() => { rrect(8, 52, 48, 11, 3, tube(8, 56, BK)); oval(31, 53, 22, 3, BK[3]); });
  const glow = foam > 0.8 ? (t % 8 < 4 ? "#ff3428" : "#ff9a70") : (t % 24 < 12 ? "#e8281c" : "#ff5a40");
  oval(31, 53, 17, 2, glow);
  oval(31, 53, 13, 1, BK[1]);
  rrect(27, 57, 9, 3, 1, glow); rect(28, 57, 4, 1, "#ffd0c0");
  rect(10, 56, 2, 5, BK[4]);
  part(() => {
    poly([[44, 27], [63, 17], [64, 23], [46, 33]], (x, y) => (y < 45 - x * 0.45 ? BK[4] : BK[1]));
    oval(62, 20, 2, 3, BK[2]);
  });
  part(() => {
    oval(31, 41, 18, 12, ball(31, 41, 19, 13, CU));
    poly([[20, 33], [23, 26], [39, 26], [42, 33]], tube(19, 43, CU));
    poly([[23, 27], [15, 22], [21, 20], [41, 20], [44, 23], [39, 27]], tube(15, 45, CU));
  });
  rect(21, 28, 21, 2, "#ffcf7a"); rect(22, 30, 19, 1, CU[0]);
  for (let i = 0; i < 6; i++) px(19 + i * 5, 43 + (i % 2), CU[5]);
  path([[18, 36], [16, 41], [18, 46]], "#ffdcb4", 2);
  rect(42, 28, 5, 5, "#d8a040"); px(43, 29, "#fff0b0");
  part(() => oval(31, 22, 11, 3, "#4a2010"), CU[1]);
  part(() => {
    oval(31, 22 - fh / 3, 10, 2 + fh / 2.4, ball(31, 20 - fh / 3, 12, 8, ["#8a5028", "#ac6e3a", "#cc9254", "#e8b878", "#fbdca8"]));
  }, "#4a2414");
  for (let i = 0; i < 9; i++) {
    const phase = (t + i * 7) % 12;
    const x = 23 + rnd(i) * 16, y = 23 - rnd(i + 9) * (fh * 0.65);
    if (phase < 6) { oval(x, y, phase < 3 ? 0.6 : 1.3, phase < 3 ? 0.6 : 1.3, "#fbe0b0"); px(x, y, "#a86a36"); }
  }
  for (let i = 0; i < 2; i++) {
    const p = (t + i * 24) % 48, y = 15 - p / 6;
    if (p < 40) part(() => path([[26 + i * 10, y + 2], [28 + i * 10 + Math.sin(p / 5), y], [26 + i * 10, y - 3]], "#ffffff", 2), "#9a90b4");
  }
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_turkish_coffee_pot_16bit;
},
function(){
const fixative_mouth_atomizer_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const AG = ["#3e4258", "#636a86", "#8f98b4", "#bcc4da", "#e4eaf6", "#ffffff"];
  part(() => { rrect(17, 39, 28, 24, 6, "#cfeaf0"); rect(24, 34, 14, 7, "#bfdfe8"); });
  const lv = 47 + Math.round(wave(24));
  rrect(19, lv, 24, 61 - lv, 4, vg(lv, 62, ["#f4c450", "#e09c28", "#b87418", "#8c5210"]));
  rect(20, lv, 22, 1, "#ffe9a0");
  part(() => rect(30, 20, 5, 36, tube(29, 36, AG)), "#3a3c50");
  path([[21, 43], [20, 46], [20, 55]], "#ffffff", 2);
  px(39, 43, W); px(40, 44, W); rect(40, 56, 1, 3, "#f8e0a0");
  part(() => rect(23, 33, 16, 5, tube(23, 39, ["#6a3c1c", "#96602c", "#c08a48", "#e4b670"])));
  for (let i = 0; i < 3; i++) { const p = (t + i * 16) % 48; px(27 + i * 5, 58 - p / 6, "#fff0b0"); }
  part(() => {
    rect(9, 17, 22, 6, bar(16, 23, AG));
    poly([[4, 15], [9, 17], [9, 22], [4, 24]], bar(15, 25, AG));
  }, "#3a3c50");
  rect(13, 17, 2, 6, AG[1]); rect(16, 17, 1, 6, AG[1]);
  part(() => oval(32, 20, 5, 5, ball(32, 20, 6, 6, AG)), "#3a3c50");
  oval(32, 20, 2, 2, "#d8a040"); px(31, 19, "#fff0b0"); px(32, 21, "#7a4a18");
  part(() => poly([[36, 17], [40, 18], [40, 20], [36, 22]], AG[3]), "#3a3c50");
  for (let i = 0; i < 30; i++) {
    const p = ((t + i * 16 / 30 * 7) % 16) / 16;
    const spread = (rnd(i) - 0.5) * 2;
    const x = 42 + p * 19, y = 19 + spread * (2 + p * 14) + p * p * 3;
    const r = p < 0.25 ? 0.5 : p < 0.7 ? 1.2 : 0.6;
    part(() => oval(x, y, r, r, "#ffffff"), "#8a9cc4");
  }
  twinkle(12, 12, 18, "#bfe8ff", "#3a3c50");
  twinkle(34, 40, 52);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fixative_mouth_atomizer_16bit;
}
]);
