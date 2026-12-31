window.pixelBatch("8241-16bit",[
function(){
const savonius_wind_rotor_lab_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // S字羽根が回るサボニウス風車実験　12fps・48コマ
  function art(t) {
    const BLUE = ["#12386c", "#1c5ca8", "#2c88dc", "#58b8f8", "#b0e8ff"];
    const STEEL = ["#4a5272", "#767f9e", "#aab4cc", "#e4ecf8"];
    const WOOD = ["#5c3018", "#8c5028", "#bc783c", "#e4a860"];
    const th = t / 24 * TAU;
    const cx = 30, R = 17;
    part(() => poly([[9, 56], [63, 56], [65, 60], [7, 60]], vgrad(56, 60, [WOOD[3], WOOD[3], WOOD[2]])));
    part(() => rect(7, 60, 59, 5, vgrad(60, 65, [WOOD[2], WOOD[1], WOOD[0]])));
    path([[9, 62], [24, 62]], WOOD[3]); path([[40, 63], [60, 63]], WOOD[3]);
    part(() => oval(cx, 56, 9, 2.5, tube(cx - 9, cx + 9, STEEL)));
    part(() => rect(cx - 1, 8, 3, 48, tube(cx - 1, cx + 2, STEEL)));
    const plate = (y) => part(() => {
      oval(cx, y, R + 1, 4, tube(cx - R, cx + R, STEEL));
    });
    plate(50);
    const blade = (i) => {
      const an = th + i * Math.PI, c = Math.cos(an), sn = Math.sin(an);
      const convex = c > 0;
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, b = Math.sin(u * Math.PI) * 8;
        const x = cx + u * c * R - b * sn;
        const depth = u * sn * R + b * c;
        pts.push([x, depth * 0.3, u]);
      }
      part(() => {
        for (let k = 0; k < 16; k++) {
          const p = pts[k], q = pts[k + 1], u = (p[2] + q[2]) / 2;
          let l;
          if (convex) l = 0.28 + Math.sin(u * Math.PI * 0.9 + (i ? 0.3 : 0)) * 0.7;
          else l = 0.55 - Math.sin(u * Math.PI) * 0.55;
          const col = BLUE[Math.max(0, Math.min(3, Math.floor(l * 4)))];
          poly([[p[0], 19 + p[1]], [q[0], 19 + q[1]], [q[0], 47 + q[1]], [p[0], 47 + p[1]]], col);
        }
        path(pts.map(p => [p[0], 19 + p[1]]), BLUE[4], 2);
        path(pts.map(p => [p[0], 46 + p[1]]), convex ? BLUE[3] : BLUE[0], 2);
        const e = pts[16];
        line(e[0], 19 + e[1], e[0], 47 + e[1], BLUE[4]);
        const m = pts[8];
        for (const y of [25, 40]) { px(m[0], y + m[1], "#e8f8ff"); px(m[0], y + 1 + m[1], BLUE[0]); }
      }, "#0a1c40");
    };
    const order = Math.sin(th) > 0 ? [1, 0] : [0, 1];
    blade(order[0]);
    line(cx, 14, cx, 48, STEEL[2], 2);
    blade(order[1]);
    part(() => line(cx, 10, cx + 1, 18, STEEL[2], 2));
    part(() => oval(cx, 10, 4, 2.5, ball(cx, 9, 5, 3.5, STEEL)));
    const lit = [0, 1, 2, 2, 2, 1][Math.floor(t / 2) % 6];
    path([[cx + 8, 57], [45, 59], [52, 56], [57, 54]], "#e83848");
    path([[cx + 6, 58], [46, 61], [56, 59], [60, 55]], "#283050");
    part(() => rect(54, 49, 9, 7, tube(54, 63, ["#885818", "#c89030", "#f8d060", "#fff0a8"])));
    path([[55, 51], [62, 51]], "#885818"); path([[55, 53], [62, 53]], "#885818");
    part(() => {
      oval(58.5, 41, 7, 7.5, ball(58.5, 40, 9, 9, lit ? ["#ffb428", "#ffd840", "#fff080", "#fffce0"] : ["#8898c0", "#b0c4e0", "#dce8f8", "#ffffff"]));
      rect(55, 45, 8, 4, lit ? "#ffd840" : "#b0c4e0");
    });
    path([[56, 47], [57, 42], [58, 44], [59, 42], [60, 44], [61, 42], [61, 47]], lit ? "#e86810" : "#586080");
    px(55, 38, W); px(56, 37, W); px(55, 39, W);
    after(() => {
      if (lit) {
        const r = 9 + lit;
        for (let i = 0; i < 5; i++) {
          const a = Math.PI + i / 4 * Math.PI;
          part(() => line(58.5 + Math.cos(a) * r, 41 + Math.sin(a) * r, 58.5 + Math.cos(a) * (r + lit), 41 + Math.sin(a) * (r + lit), "#ffe048"), "#b06c10");
        }
      }
      for (let i = 0; i < 4; i++) {
        const k = (t * 2 + i * 13) % 48;
        const y = [20, 31, 40, 26][i], x = 5 + k * 0.25;
        part(() => path([[x, y], [x + 4, y - 1], [x + 8, y], [x + 9, y + 1]].map(p => [p[0], p[1] + wave(k, 24) * 1.2]), i % 2 ? "#a8e8ff" : "#5cc4f4"), i % 2 ? "#2870b8" : null);
      }
      twinkle(t, 9, 21, 24, "#b0e8ff");
      twinkle(t, 33, 40, 36, "#b0e8ff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return savonius_wind_rotor_lab_16bit;
},
function(){
const redwood_hollow_root_arch_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 巨木の根が門を作る森の根トンネル　12fps・48コマ
  function art(t) {
    const BARK = ["#3a140e", "#5e2416", "#8a3a20", "#b0542c", "#d27840"];
    const LEAF = ["#123828", "#1e5c34", "#348a3c", "#62b446", "#a8dc60"];
    part(() => oval(36, 61, 31, 5, (x, y) => pick(LEAF.slice(0, 4), 0.9 - (y - 56) / 12 - Math.abs(x - 36) / 90, x, y)));
    const hole = (x, y) => y > 61 ? null : y < 44
      ? pick(["#62a86c", "#a4d488", "#e0f4b0", "#fffad0"], 1.1 - Math.hypot(x - 37, y - 36) / 20, x, y)
      : pick(["#1c4c40", "#2c6c50", "#4c9058", "#80bc70"], 0.95 - (y - 44) / 20, x, y);
    part(() => { oval(36, 42, 15, 17, hole); rect(21, 42, 31, 20, hole); }, null);
    for (const [x, h] of [[25, 20], [30, 26], [44, 25], [49, 18]]) {
      line(x, 53, x + (x < 36 ? -1 : 1), 53 - h, "#3c7450", 2);
      oval(x, 53 - h, 3, 2.5, "#4c9058");
    }
    part(() => poly([[21, 54], [51, 54], [53, 63], [19, 63]], vgrad(54, 63, ["#80bc70", "#4c9058", "#2c6c50"])), null);
    part(() => poly([[34, 50], [39, 50], [37, 54], [45, 58], [50, 66], [22, 66], [27, 59], [36, 54]], vgrad(50, 66, ["#f8e4a8", "#e4c078", "#c49450", "#9c6c38"])), null);
    for (const [x, y] of [[33, 62], [41, 63], [36, 57], [28, 64], [45, 65]]) { rect(x, y, 2, 1, "#8c6438"); px(x, y - 1, "#fff0c0"); }
    const bark = (seed) => (x, y) => {
      const g = Math.floor(x + Math.sin(y * 0.18 + seed) * 2.2);
      const m = ((g % 5) + 5) % 5;
      const base = 0.72 - (x - 10) / 110 - (y - 30) / 150;
      if (m === 0) return BARK[0];
      return pick(BARK.slice(1), base + (m === 1 ? 0.28 : m === 4 ? -0.2 : 0), x, y);
    };
    part(() => poly([[13, 10], [28, 12], [26, 28], [22, 36], [21, 48], [22, 57], [27, 64], [20, 61], [17, 66], [14, 60], [6, 64], [10, 56], [13, 48], [13, 30]], bark(0)));
    part(() => poly([[44, 12], [59, 10], [59, 30], [59, 48], [62, 56], [66, 63], [58, 60], [55, 66], [52, 60], [46, 64], [50, 57], [51, 45], [50, 34], [46, 28]], bark(2)));
    part(() => poly([[18, 11], [55, 11], [54, 34], [49, 37], [45, 30], [40, 27], [33, 27], [27, 31], [22, 38], [18, 30]], bark(4)));
    path([[22, 37], [27, 31], [33, 28], [40, 28], [45, 31], [49, 36]], BARK[0], 2);
    path([[23, 36], [27, 30], [33, 26], [40, 26], [46, 29], [50, 34]], BARK[4]);
    part(() => path([[14, 40], [10, 48], [9, 55], [6, 59]], BARK[3], 3));
    part(() => path([[58, 40], [61, 48], [62, 53], [65, 58]], BARK[2], 3));
    oval(18, 44, 2.4, 3.4, BARK[0]); arc(18, 44, 3.4, 4.6, 0.3, 3.6, BARK[4]);
    path([[29, 33], [31, 37], [30, 41]], "#3c7030"); px(31, 37, "#80c448"); px(29, 40, "#80c448");
    for (const [x, y] of [[11, 57], [17, 62], [55, 61], [61, 58], [26, 14]]) { oval(x, y, 2.4, 1, LEAF[2]); px(x - 1, y - 1, LEAF[4]); }
    const clumps = [[14, 13, 9, 7], [57, 14, 9, 7], [24, 9, 11, 7], [47, 9, 11, 7], [36, 8, 12, 6], [18, 19, 7, 5], [52, 19, 8, 5], [34, 16, 9, 5], [12, 22, 5, 5], [61, 23, 4, 4]];
    clumps.forEach(([x, y, rx, ry], i) => {
      const s = Math.round(wave(t, 48, i * 1.7));
      part(() => {
        oval(x + s, y, rx - 1, ry - 1, ball(x + s, y, rx * 1.1, ry * 1.1, LEAF));
        for (let k = 0; k < 9; k++) {
          const a = k / 9 * TAU + i;
          oval(x + s + Math.cos(a) * (rx - 1), y + Math.sin(a) * (ry - 1), 1.8, 1.5, ball(x + s, y, rx * 1.2, ry * 1.2, LEAF));
        }
      }, LEAF[0]);
      for (let k = 0; k < 4; k++) {
        const lx = x + s - rx * 0.5 + (k * 5 + i) % rx, ly = y - ry * 0.5 + (k * 3 + i) % ry;
        px(lx, ly, LEAF[4]); px(lx + 1, ly, LEAF[3]); px(lx + 1, ly + 1, LEAF[1]);
      }
    });
    after(() => {
      const motes = [[30, 0], [41, 9], [21, 18], [50, 27], [36, 36], [56, 42], [13, 6]];
      motes.forEach(([x, ph], i) => {
        const k = (t + ph) % 48;
        const y = 22 + k * 0.8, mx = x + wave(k, 24, i) * 2.5;
        if (i % 3 === 0) part(() => { px(mx, y, LEAF[4]); px(mx + 1, y, LEAF[3]); px(mx + 1, y + 1, LEAF[2]); }, LEAF[0]);
        else spark(mx, y, k % 12 < 4 ? 2 : 1, "#e8ff80", "#5c7c20");
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return redwood_hollow_root_arch_16bit;
},
function(){
const bg_amazon_giant_waterlily_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 巨大な丸い大鬼蓮が並ぶ朝霧の大河景　12fps・48コマ
  function art(t) {
    const PAD = ["#14482c", "#1e6c38", "#339440", "#5cbc48", "#a4e060"];
    const L = 5, R = 66, T = 6, B = 65;
    const inside = (x, y) => {
      const cx = Math.max(L + 5, Math.min(R - 5, x)), cy = Math.max(T + 5, Math.min(B - 5, y));
      return x >= L && x <= R && y >= T && y <= B && Math.hypot(x - cx, y - cy) <= 5.4;
    };
    const put = (x, y, c) => { if (inside(Math.round(x), Math.round(y))) px(x, y, c); };
    const jungle = x => 20 + Math.round(Math.sin(x * 0.31) * 2.4 + Math.sin(x * 0.83) * 1.5);
    const far = x => 17 + Math.round(Math.sin(x * 0.2 + 2) * 3 + Math.sin(x * 0.67) * 1.2);
    for (let y = T; y <= B; y++) for (let x = L; x <= R; x++) {
      let c;
      if (y < far(x)) c = pick(["#8cb8e4", "#b4ccec", "#e8d4e0", "#ffe4c4", "#fff0b8"], (y - T) / 14, x, y, 0.9);
      else if (y < jungle(x)) c = "#7cb0a0";
      else if (y < 27) c = y < jungle(x) + 2 ? "#4c9474" : "#2c6c5c";
      else c = pick(["#a0d4c4", "#68b4b0", "#40909c", "#2c7088", "#1c5474", "#144264"], (y - 27) / 38, x, y, 0.9);
      put(x, y, c);
    }
    oval(18, 13, 4, 4, "#fff4c0"); oval(18, 13, 2.5, 2.5, "#ffffff");
    for (const [x, h] of [[9, 15], [57, 16]]) {
      line(x, 25, x + 1, h, "#386850");
      for (const d of [[-5, 2], [-4, -2], [0, -4], [4, -2], [5, 2]]) line(x + 1, h, x + 1 + d[0], h + d[1], "#3c8058", 2);
    }
    for (let i = 0; i < 24; i++) {
      const x = L + 2 + (i * 17 + Math.round(wave(t, 24, i))) % 57, y = 29 + (i * 11) % 34;
      for (let k = 0; k < 3; k++) put(x + k, y, i % 3 ? "#8cd4d4" : "#e0fcf4");
    }
    const pad = (cx, cy, rx, ry, notch) => {
      part(() => {
        oval(cx, cy + 2, rx, ry, (x, y) => inside(x, y) ? (x % 3 === 0 ? "#8c2c48" : PAD[0]) : null);
      }, "#0c2c34");
      part(() => {
        oval(cx, cy, rx, ry, (x, y) => inside(x, y) ? pick(PAD.slice(2), 0.9 - (x - cx) / (rx * 4) - (y - cy) / (ry * 3), x, y) : null);
      }, PAD[0]);
      oval(cx, cy + 0.5, rx - 2.2, Math.max(1, ry - 1.6), (x, y) => inside(x, y) ? pick([PAD[1], PAD[2], PAD[3]], 0.55 + (y - cy) / (ry * 2.4) - (x - cx) / (rx * 4), x, y) : null);
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * TAU + 0.3;
        for (let k = 1; k <= 8; k++) put(cx + Math.cos(a) * (rx - 3) * k / 8, cy + 0.5 + Math.sin(a) * (ry - 2) * k / 8, PAD[3]);
      }
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI * 0.95 + i / 20 * Math.PI * 1.1;
        put(cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 0.6), PAD[4]);
      }
      const n = cx + Math.cos(notch) * rx, m = cy + Math.sin(notch) * ry;
      line(n, m, cx + (n - cx) * 0.6, cy + (m - cy) * 0.6, PAD[0], 2);
    };
    const b = Math.round(wave(t, 48) * 0.8);
    pad(30, 29, 9, 3, 0.5);
    pad(53, 32 + b, 11, 4, 2.6);
    pad(15, 38 - b, 13, 5, 1.0);
    pad(48, 48 + b, 18, 7, 3.6);
    pad(17, 57 - b, 15, 6.5, 5.6);
    pad(61, 62, 9, 4, 3.4);
    const flower = (x, y, s) => {
      const petal = (a, len, w, c, e) => part(() => {
        const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len * 0.75;
        const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
        poly([[x, y], [(x + tx) / 2 + nx, (y + ty) / 2 + ny], [tx, ty], [(x + tx) / 2 - nx, (y + ty) / 2 - ny]], c);
      }, e);
      for (let i = 0; i < 9; i++) petal(i / 9 * TAU + 0.2, 10 * s, 3 * s, i % 2 ? "#f4e4f4" : "#ffffff", "#9c78b0");
      for (let i = 0; i < 6; i++) petal(-Math.PI + i / 5 * Math.PI, 7 * s, 2.2 * s, i % 2 ? "#fffdf4" : "#ffe4ee", "#b484a8");
      oval(x, y, 2.6 * s, 2 * s, "#ffb828"); oval(x, y - 1, 1.6 * s, 1, "#ffec70");
    };
    flower(34, 49, 1);
    flower(55, 30 + b, 0.55);
    after(() => {
      for (const [y, sp, ph, len] of [[25, 1, 0, 24], [34, -1, 20, 16], [23, -1, 6, 14], [44, 1, 36, 12]]) {
        const x0 = ((ph + sp * t + 96) % 48) * 1.6 - 10;
        for (let k = 0; k < 3; k++) {
          const w = len - k * 6;
          if (w <= 0) continue;
          for (let i = 0; i < w; i++) {
            const x = L + ((x0 + k * 3 + i) % 62 + 62) % 62;
            if (k === 0 && i % 2 && (i < 3 || i > w - 4)) continue;
            put(x, y + k, k === 1 ? "#ffffff" : "#e4f4f0");
          }
        }
      }
      const dew = [[44, 3, 6, 42], [15, 18, 12, 34], [32, 33, 62, 46], [39, 26, 22, 53]];
      for (const [, at, x, y] of dew) twinkle(t, at, x + 3, y, "#ffffff", "#1e6c38");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_amazon_giant_waterlily_16bit;
},
function(){
const hammerhead_cephalofoil_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 左右に広がるシュモクザメの頭部　12fps・48コマ
  function art(t) {
    const SKIN = ["#243450", "#38506e", "#54728e", "#7896ac", "#a8c4d0"];
    const BELLY = ["#a8b8cc", "#ccd8e4", "#eef4f8", "#ffffff"];
    const a = wave(t, 48) * 0.16;
    const tail = Math.round(wave(t, 48, -1.4) * 4);
    const H = (x, y) => rot(x, y, a, 36, 36);
    part(() => poly([[31, 50], [41, 50], [37 + tail, 61], [42 + tail * 1.6, 66], [36 + tail, 63], [30 + tail * 1.6, 66], [35 + tail, 61]], vgrad(50, 66, SKIN.slice(0, 4).reverse())));
    for (const s of [-1, 1]) part(() => {
      poly([[36 + s * 8, 37], [36 + s * 25, 49 + s * tail * 0.4], [36 + s * 27, 55 + s * tail * 0.4], [36 + s * 17, 50], [36 + s * 6, 50]], (x, y) => pick(SKIN, 0.72 - (y - 37) / 40 - s * 0.14, x, y));
    });
    part(() => {
      poly([H(27, 27), H(45, 27), [46, 40], [43 + tail * 0.3, 50], [38 + tail * 0.6, 57], [34 + tail * 0.6, 57], [29 + tail * 0.3, 50], [26, 40]], tube(25, 48, SKIN));
    });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = 36 + s * (7 + i * 0.4), y = 35 + i * 3.4;
      line(x, y, x + s * 2, y + 2, SKIN[0]); line(x + s, y, x + s * 3, y + 2, SKIN[3]);
    }
    part(() => poly([[34, 39], [38, 37], [39 + tail * 0.4, 46], [38 + tail * 0.5, 54], [35, 46]], vgrad(37, 54, [SKIN[4], SKIN[2], SKIN[0]])), SKIN[0]);
    const head = [[7, 18], [11, 14], [16, 14], [22, 11], [29, 12], [36, 10], [43, 12], [50, 11], [56, 14], [61, 14], [65, 18], [64, 27], [59, 30], [52, 26], [45, 29], [40, 33], [32, 33], [27, 29], [20, 26], [13, 30], [8, 27]].map(p => H(p[0], p[1]));
    part(() => poly(head, (x, y) => {
      const q = rot(x, y, -a, 36, 36);
      return pick(SKIN, 0.98 - (q[1] - 10) / 30 - Math.abs(q[0] - 30) / 160, x, y);
    }));
    path([[11, 16], [17, 16], [23, 13], [29, 14], [36, 12], [43, 14]].map(p => H(p[0], p[1])), SKIN[4]);
    path([[9, 27], [13, 28], [20, 24], [27, 27], [32, 31], [40, 31], [45, 27], [52, 24], [59, 28], [63, 26]].map(p => H(p[0], p[1])), BELLY[1], 2);
    for (const s of [-1, 1]) {
      const e = H(36 + s * 23, 21);
      part(() => oval(e[0], e[1], 5.4, 5.6, ball(e[0], e[1], 7, 7, BELLY)), SKIN[0]);
      const blink = t === 22 || t === 23;
      if (blink) { rect(e[0] - 5, e[1] - 5, 11, 4, SKIN[2]); line(e[0] - 3, e[1] + 1, e[0] + 3, e[1] + 1, K); }
      else {
        oval(e[0] + s * 0.6, e[1], 3.6, 4, "#120a1c");
        rect(e[0] - 2 + s * 0.6, e[1] - 3, 2, 2, W); px(e[0] + 2 + s * 0.6, e[1] + 2, "#8cc8f0");
      }
      const n = H(36 + s * 11, 15);
      line(n[0] - s, n[1], n[0] + s, n[1] + 1, SKIN[0]);
      const b = H(36 + s * 15, 24);
      rect(b[0] - 1, b[1], 3, 2, "#d8849c");
    }
    const m = [[31, 22], [33, 24.5], [36, 25.5], [39, 24.5], [41, 22]].map(p => H(p[0], p[1]));
    path(m, "#182438");
    const f1 = H(33, 25.5), f2 = H(39, 25.5);
    px(f1[0], f1[1], W); px(f2[0], f2[1], W);
    after(() => {
      const look = wave(t, 48);
      const el = H(10, 18), er = H(62, 18);
      twinkle(t, 9, er[0], er[1] - 1, "#8ffcff");
      twinkle(t, 33, el[0], el[1] - 1, "#8ffcff");
      for (let i = 0; i < 4; i++) {
        const k = (t + i * 12) % 48;
        const x = [11, 60, 18, 55][i] + wave(k, 16) * 1.5 + look, y = 64 - k * 0.55;
        if (k < 40) part(() => { arc(x, y, 1.8, 1.8, 0, TAU, "#c8f4ff"); px(x - 1, y - 1, W); }, "#3880b8");
      }
      if (Math.abs(Math.cos(t / 48 * TAU)) > 0.7) {
        const d = Math.cos(t / 48 * TAU) > 0 ? -1 : 1;
        arc(36, 36, 28, 28, -1.57 + d * 0.5 - 0.18, -1.57 + d * 0.5 + 0.18, "#8cd8ff");
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hammerhead_cephalofoil_16bit;
},
function(){
const char_cuckoo_clock_carver_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 木彫りの小鳥を時計へ仕込む木彫り師　12fps・48コマ
  function art(t) {
    const WOOD = ["#3c1c10", "#623018", "#8c4c24", "#b46c34", "#dc9850"];
    const SKIN = ["#c87860", "#eca884", "#ffcca4", "#ffe4c8"];
    const GRN = ["#123c2c", "#1c5c3c", "#2c844c", "#4cac60"];
    const HAIR = ["#4a2818", "#7c4824", "#a86c34"];
    const BIRD = ["#14408c", "#2470cc", "#48a8f0", "#a0e0ff"];
    const out = [0, 0, 0, 0, 1, 3, 5, 6, 6, 6, 6, 6, 5, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][t % 24];
    const bob = Math.round(wave(t, 24) * 0.8);
    part(() => poly([[40, 26], [66, 26], [66, 54], [40, 54]], (x, y) => (x - 40) % 6 === 0 ? WOOD[1] : pick(WOOD.slice(1), 0.75 - (x - 40) / 60 - (y - 26) / 110, x, y)));
    part(() => poly([[53, 8], [67, 26], [63, 29], [53, 16], [43, 29], [39, 26]], vgrad(8, 29, [WOOD[4], WOOD[2], WOOD[1]])));
    part(() => poly([[53, 16], [63, 29], [43, 29]], WOOD[3]), WOOD[0]);
    for (const [x, y] of [[41, 25], [45, 20], [49, 15], [65, 25], [61, 20], [57, 15]]) oval(x, y, 1.6, 1.6, GRN[2]);
    part(() => oval(53, 10, 3.5, 2.5, ball(53, 10, 4.5, 3.5, GRN)));
    part(() => { oval(53, 25, 6, 5, "#1c0c10"); rect(47, 25, 13, 9, "#1c0c10"); }, WOOD[4]);
    part(() => poly([[60, 22], [64, 24], [64, 33], [60, 34]], tube(59, 65, WOOD.slice(1))), WOOD[0]);
    px(61, 28, "#ffd860");
    part(() => oval(53, 44, 8.5, 8.5, ball(53, 44, 11, 11, ["#d8c090", "#f4e4b8", "#fffae0"])), WOOD[0]);
    arc(53, 44, 9.5, 9.5, 0, TAU, WOOD[4]);
    for (let i = 0; i < 12; i++) px(53 + Math.cos(i / 12 * TAU) * 7, 44 + Math.sin(i / 12 * TAU) * 7, "#6a3c20");
    const h = t / 48 * TAU - 1.57;
    line(53, 44, 53 + Math.cos(h) * 6, 44 + Math.sin(h) * 6, K);
    line(53, 44, 56, 42, "#c02c30"); px(53, 44, "#ffd040");
    for (const [x, ph] of [[46, 0], [60, 2.6]]) {
      const y = 61 + Math.round(wave(t, 48, ph));
      line(x, 54, x, y - 4, "#c8a860");
      part(() => oval(x, y, 3, 4.5, (px1, py) => (px1 + py) % 3 === 0 ? WOOD[1] : WOOD[3]), WOOD[0]);
    }
    const bx = 53 - out * 0.7, by = 30 - (out > 0 ? 1 : 0);
    if (out > 2) part(() => rect(bx + 2, by + 3, 8, 2, WOOD[2]), WOOD[0]);
    part(() => {
      oval(bx, by, 4.4, 4, ball(bx, by, 6, 5.5, BIRD));
      poly([[bx + 3, by], [bx + 8, by - 4], [bx + 7, by + 1]], BIRD[1]);
    }, BIRD[0]);
    oval(bx + 1, by + 1, 2.2, 1.6, BIRD[1]); oval(bx - 1, by + 2, 2, 1.4, "#ffe4a0");
    part(() => poly([[bx - 4, by - 1], [bx - 8, by + (out > 4 ? -1 : 0)], [bx - 4, by + 1], [bx - 7, by + 2], [bx - 4, by + 2]], "#ffa428"), "#8c4808");
    rect(bx - 3, by - 2, 2, 2, K); px(bx - 3, by - 2, W);
    px(bx, by - 5, BIRD[2]); px(bx + 1, by - 5, BIRD[2]);
    part(() => poly([[11, 39 + bob], [30, 39 + bob], [34, 60], [7, 60]], vgrad(39, 60, ["#ffffff", "#f0e8e4", "#c8bcd0"])));
    for (const x of [10, 23]) part(() => rect(x, 60, 9, 5, vgrad(60, 65, [WOOD[3], WOOD[2], WOOD[0]])));
    part(() => poly([[14, 44 + bob], [28, 44 + bob], [31, 61], [10, 61]], tube(9, 32, GRN)), GRN[0]);
    path([[15, 45 + bob], [14, 39 + bob]], GRN[2], 2); path([[27, 45 + bob], [28, 39 + bob]], GRN[1], 2);
    path([[11, 58], [30, 58]], "#f4d060");
    part(() => rect(16, 50 + bob, 11, 6, GRN[1]), GRN[0]);
    for (const [x, y] of [[19, 53], [21, 52], [23, 53], [21, 54]]) px(x, y + bob, "#ff6870");
    px(21, 53 + bob, "#ffe060");
    line(19, 50 + bob, 18, 46 + bob, "#c8ccd8"); line(23, 50 + bob, 24, 47 + bob, WOOD[4]);
    const hy = 27 + bob;
    part(() => oval(20, hy, 13, 12, ball(18, hy - 3, 17, 16, HAIR)));
    part(() => oval(22, hy + 2, 11, 10, ball(20, hy, 16, 15, SKIN)), HAIR[0]);
    part(() => {
      poly([[9, hy - 5], [15, hy - 9], [24, hy - 8], [33, hy - 4], [27, hy - 4], [21, hy - 6], [17, hy - 3], [13, hy + 1], [10, hy]], HAIR[1]);
    }, HAIR[0]);
    oval(10, hy + 3, 2.4, 3, SKIN[2]); px(10, hy + 3, SKIN[0]);
    part(() => poly([[10, hy - 8], [14, hy - 16], [24, hy - 18], [30, hy - 9]], tube(9, 31, GRN)), GRN[0]);
    part(() => rect(7, hy - 9, 27, 3, vgrad(hy - 9, hy - 6, [GRN[3], GRN[2], GRN[1]])), GRN[0]);
    path([[12, hy - 10], [28, hy - 10]], "#c83c34");
    part(() => poly([[13, hy - 11], [8, hy - 20], [11, hy - 21], [16, hy - 13]], "#fff0d0"), "#8c6848");
    line(10, hy - 19, 14, hy - 12, "#e87840");
    const blink = t === 12 || t === 13;
    for (const x of [22, 30]) {
      if (blink) rect(x - 1, hy + 2, 3, 1, K);
      else { rect(x - 1, hy, 3, 4, K); px(x - 1, hy, W); }
    }
    rect(18, hy + 5, 3, 2, "#f47c80"); rect(31, hy + 5, 2, 2, "#f47c80");
    path([[24, hy + 7], [26, hy + 8], [28, hy + 7]], "#8c3c38");
    px(27, hy + 4, SKIN[0]);
    part(() => {
      line(27, 43 + bob, 36, 41, "#f0e8e4", 4);
      line(36, 41, 41, 35 + bob, "#ffffff", 3);
    });
    part(() => oval(43, 34 + bob, 3, 3, ball(43, 34 + bob, 4, 4, SKIN)), "#8c4c40");
    px(45, 33 + bob, SKIN[3]);
    part(() => { line(13, 43 + bob, 12, 51, "#e0d8e0", 4); });
    part(() => oval(12, 53, 2.6, 2.6, ball(12, 53, 3.5, 3.5, SKIN)), "#8c4c40");
    part(() => { line(12, 52, 6, 47, "#c8ccd8", 2); line(12, 53, 15, 56, WOOD[3], 2); });
    after(() => {
      if (out >= 6) {
        for (const [x, y] of [[39, 20], [45, 15]]) part(() => { oval(x, y + 2, 1.5, 1, "#ffe060"); line(x + 1, y + 2, x + 1, y - 2, "#ffe060"); px(x + 2, y - 2, "#ffe060"); }, "#8c5810");
      }
      twinkle(t, 26, 46, 38);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_cuckoo_clock_carver_16bit;
},
function(){
const pediatric_spacer_chamber_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 吸入薬をためる透明な小児スペーサ　12fps・48コマ
  function art(t) {
    const AQ = ["#1c6c98", "#2c98c0", "#50c4e0", "#90e4f0", "#d4fbff"];
    const BLUE = ["#1c3c88", "#2c5cb8", "#4488e0", "#80bcfc"];
    const bob = Math.round(wave(t, 48));
    const y0 = 34 + bob;
    part(() => oval(25, y0 + 1, 4, 16, tube(21, 30, BLUE)));
    part(() => {
      rect(23, y0 - 13, 28, 27, vgrad(y0 - 13, y0 + 14, ["#ecfbff", "#d8f4fc", "#c4ecf8", "#bce4f4", "#a0d0ec", "#b8e0f4"]));
      oval(51, y0, 4, 13, "#b0dcf0");
    }, "#306890");
    const k = t % 24;
    const puffs = [[44, -3, 0], [43, 4, 1.5], [37, -6, 3], [36, 5, 4], [31, 0, 6], [41, 0, 2]];
    for (let i = 0; i < puffs.length; i++) {
      const [x, y, d] = puffs[i];
      const life = k - d;
      if (life < 0 || life > 17) continue;
      const r = life < 6 ? 1.5 + life * 0.7 : life < 12 ? 5.2 : 5.2 - (life - 12) * 0.9;
      const mx = x + 4 - (life > 9 ? (life - 9) * 1.8 : life * 0.3);
      if (r < 1) continue;
      oval(Math.max(29, mx), y0 + y + wave(t, 8, i), r, r * 0.85, (px1, py) => pick(["#e4f6ff", "#f6fcff", "#ffffff"], 0.8 - (px1 - mx + py - y0 - y) / 12, px1, py, 1.4));
    }
    for (let i = 0; i < 16; i++) {
      const x = 28 + ((i * 7 - t + 480) % 22), y = y0 - 10 + (i * 11) % 21;
      if (k > 2 && k < 20) px(x, y, "#ffffff");
    }
    path([[26, y0 - 10], [49, y0 - 10]], "#ffffff", 2);
    path([[26, y0 - 7], [34, y0 - 7]], "#ffffff");
    path([[28, y0 + 11], [50, y0 + 11]], "#78b8e0");
    arc(51, y0, 3, 12, -1.5, 1.5, "#5c9cc4");
    for (let x = 34; x <= 46; x += 4) { line(x, y0 + 13, x, y0 + (x % 8 === 2 ? 8 : 10), "#4888b8"); }
    for (const x of [23, 49]) part(() => rect(x, y0 - 14, 3, 29, roll(y0 - 14, y0 + 15, AQ)), AQ[0]);
    part(() => {
      poly([[22, y0 - 9], [14, y0 - 11], [8, y0 - 17], [6, y0 - 15], [6, y0 + 16], [9, y0 + 18], [14, y0 + 11], [22, y0 + 9]], (x, y) => pick(AQ.slice(1), 0.9 - (y - y0 + 14) / 40 - (x - 6) / 70, x, y));
    }, AQ[0]);
    part(() => oval(8, y0, 3.4, 17, tube(4, 12, AQ.slice(1))), AQ[0]);
    oval(8, y0, 1.4, 13, "#1c6c98");
    path([[13, y0 - 9], [21, y0 - 7]], AQ[4]);
    for (const x of [15, 20]) { rect(x, y0 - 2, 2, 3, K); px(x, y0 - 2, W); }
    path([[16, y0 + 3], [18, y0 + 5], [20, y0 + 3]], "#104868");
    rect(13, y0 + 2, 2, 2, "#ff8cac"); rect(21, y0 + 2, 1, 2, "#ff8cac");
    part(() => rect(53, y0 - 9, 6, 19, roll(y0 - 9, y0 + 10, BLUE)));
    part(() => rect(57, y0 - 5, 7, 11, roll(y0 - 5, y0 + 6, ["#c85c18", "#ee8424", "#ffac40", "#ffd488"])));
    const press = k < 4 ? 2 : 0;
    part(() => poly([[58, y0 - 8], [66, y0 - 8], [66, y0 + 12], [60, y0 + 12], [60, y0 + 6], [58, y0 + 6]], tube(57, 67, ["#c85c18", "#ee8424", "#ffac40", "#ffd488"])), "#6c2c08");
    part(() => rect(59, y0 - 18 + press, 7, 10 - press, tube(59, 66, ["#68708c", "#9ca6c0", "#d4dcec", "#ffffff"])));
    path([[60, y0 - 15 + press], [65, y0 - 15 + press]], "#e84850", 1);
    after(() => {
      if (k < 8) {
        for (let i = 0; i < 3; i++) spark(56 - k * 2 - i * 3, y0 - 3 + i * 4 - (i === 1 ? 2 : 0), 1, "#e4f6ff", "#5c9cc4");
      }
      if (k > 11) {
        const s = (k - 12) % 6;
        line(3 + s, y0 - 21, 6 + s, y0 - 19, "#50c4e0");
      }
      twinkle(t, 10, 30, y0 - 11, "#8ffcff", "#306890");
      twinkle(t, 34, 47, y0 + 8, "#8ffcff", "#306890");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pediatric_spacer_chamber_16bit;
},
function(){
const weightlifting_bumper_plate_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 色鮮やかな競技用の重量バンパー円盤　12fps・48コマ
  function art(t) {
    const k = t % 24;
    const lift = [0, 0, 2, 4, 5, 6, 6, 5, 4, 2, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][k];
    const squash = k === 10 || k === 11 || k === 0 ? 1 : 0;
    const RED = ["#5c0818", "#940e20", "#cc1c28", "#ee3c34", "#ff7860"];
    const BLUE = ["#0c1850", "#142c84", "#1c4cbc", "#2c74e4", "#68acff"];
    const STEEL = ["#484e6c", "#727a9a", "#a8b2cc", "#dce4f4", "#ffffff"];
    part(() => oval(36, 63, 29 - lift, 3, "#4a4670"), null);
    const plate = (cx, cy, r, ramp, ang) => {
      const ry = r - squash, rx = r + squash;
      part(() => {
        for (let i = 8; i >= 1; i--) oval(cx - i, cy, rx * 0.9, ry, roll(cy - ry, cy + ry, ramp.slice(0, 3)));
      });
      part(() => oval(cx, cy, rx * 0.9, ry, ball(cx + 2, cy + 2, rx * 1.3, ry * 1.3, ramp)), ramp[0]);
      arc(cx, cy, rx * 0.9 - 1, ry - 1, 2.2, 4.6, ramp[4]);
      arc(cx, cy, rx * 0.9 - 4, ry - 4, 0, TAU, ramp[1]);
      arc(cx, cy, rx * 0.9 - 5, ry - 5, 2.6, 4.9, ramp[1]);
      arc(cx, cy, rx * 0.9 - 5, ry - 5, -0.6, 1.8, ramp[4]);
      for (const a of [ang, ang + Math.PI]) {
        arc(cx, cy, (rx * 0.9 + 9) / 2, (ry + 9) / 2, a - 0.5, a + 0.5, "#f4f0ff", 2);
        for (let i = -1; i <= 1; i++) {
          const m = a + Math.PI / 2 + i * 0.22;
          rect(cx + Math.cos(m) * (rx * 0.9 + 9) / 2, cy + Math.sin(m) * (ry + 9) / 2, 2, 2, "#f4f0ff");
        }
      }
    };
    const lb = [0, 0, 1, 2, 3, 4, 4, 4, 3, 2, 1, 0][Math.max(0, Math.min(11, k - 1))] || 0;
    plate(29, 30 - lb + squash, 22, BLUE, -1.9);
    const cx = 44, cy = 37 - lift + squash;
    plate(cx, cy, 22, RED, -1.2);
    const silver = (x, y) => pick(STEEL, 0.62 - (x - cx + y - cy) / 24, x, y);
    part(() => oval(cx, cy, 9, 9.6, silver), STEEL[0]);
    arc(cx, cy, 8, 8.6, 3.0, 5.0, W);
    part(() => oval(cx, cy, 5, 5.6, BLUE[1]), STEEL[0]);
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
      if ((x / 5) ** 2 + (y / 5.6) ** 2 <= 1 && ((x - 2.6) / 5) ** 2 + (y / 5.6) ** 2 > 1) px(cx + x, cy + y, x < -3 ? STEEL[1] : STEEL[2]);
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.5;
      rect(cx + Math.cos(a) * 7 - 0.5, cy + Math.sin(a) * 7.4 - 0.5, 2, 2, STEEL[1]);
    }
    const g = t % 24;
    if (g >= 12 && g < 22) {
      for (let y = -9; y <= 9; y++) {
        const x = -12 + (g - 12) * 2.6 - y * 0.5;
        for (let i = 0; i < 2; i++) {
          const d = Math.hypot(x + i, y);
          if (d < 8.6 && d > 5.6) px(cx + x + i, cy + y, W);
        }
      }
    }
    after(() => {
      twinkle(t, 14, cx - 6, cy - 7, "#ffe66d");
      twinkle(t, 34, cx + 5, cy + 5, "#8ffcff");
      if (k === 10 || k === 11 || k === 12) {
        const s = k - 9;
        for (const d of [-1, 1]) {
          part(() => oval(36 + d * (25 + s), 61 - s, 2, 1.5, "#e8e4f8"), "#7c74a8");
          line(36 + d * 24, 56, 36 + d * (25 + s), 53, "#ffe66d");
        }
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return weightlifting_bumper_plate_16bit;
},
function(){
const greek_tsarouchia_shoes_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 大きな黒ポンポンが付く赤い革靴　12fps・48コマ
  function art(t) {
    const RED = ["#7c0c1c", "#b01822", "#e02c2c", "#fc5038", "#ff9468"];
    const POM = ["#0c0812", "#1a1424", "#2c2440", "#484068", "#766ca0"];
    const GOLD = ["#8c5810", "#d89c24", "#ffd850", "#fff4b0"];
    const shoe = (ox, oy, ph) => {
      const k = (t + ph) % 24;
      const lift = k < 12 ? Math.round(Math.sin(k / 12 * Math.PI) * 5) : 0;
      const jig = k >= 12 ? Math.round(Math.sin((k - 12) * 1.3) * Math.max(0, 3 - (k - 12) * 0.35)) : -Math.round(Math.cos(k / 12 * Math.PI) * 1.2);
      const y = oy - lift;
      const P = list => list.map(p => [ox + p[0], y + p[1]]);
      part(() => oval(ox + 24, oy + 24, 19 - lift, 2, "#4a4670"), null);
      part(() => poly(P([[3, 16], [10, 19], [44, 19], [45, 23], [41, 25], [10, 24], [4, 21]]), vgrad(y + 16, y + 26, ["#e0a468", "#b4723c", "#7c4420"])));
      part(() => poly(P([[1, -1], [5, 0], [7, 5], [10, 11], [17, 12], [27, 10], [31, 13], [36, 12], [38, 4], [44, 3], [46, 11], [45, 20], [10, 21], [3, 17], [1, 11], [0, 4]]), (x, py) => pick(RED, 0.9 - (py - y - 6) / 24 - (x - ox) / 170, x, py)), RED[0]);
      part(() => poly(P([[27, 10], [31, 7], [38, 4], [39, 8], [36, 12], [31, 13]]), vgrad(y + 4, y + 14, ["#5c1c10", "#8c4420", "#d89858"])), RED[0]);
      path(P([[1, 1], [3, 2], [5, 7], [6, 10]]), RED[4]);
      path(P([[26, 11], [31, 14], [36, 13], [38, 5], [43, 4]]), GOLD[2], 2);
      path(P([[6, 16], [12, 18], [43, 18]]), GOLD[2]);
      for (let x = 12; x <= 42; x += 4) { rect(ox + x, y + 21, 2, 2, "#fff0c8"); px(ox + x + 1, y + 22, "#8c6838"); }
      path(P([[39, 9], [42, 8], [44, 10]]), RED[4]);
      path(P([[36, 14], [39, 16], [43, 15]]), GOLD[1]);
      for (const [x, py] of [[32, 17], [36, 17], [40, 16]]) { px(ox + x, y + py - 1, GOLD[3]); }
      path(P([[18, 12], [24, 11], [27, 15]]), RED[4]);
          const cx = ox + 16, cy = y + 7 + jig * 0.7;
      const wob = Math.abs(jig) * 0.4;
      part(() => {
        const rx = 8 + (jig > 0 ? wob : -wob * 0.5), ry = 8 - (jig > 0 ? wob : -wob * 0.5);
        oval(cx, cy, rx - 1, ry - 1, ball(cx, cy, rx * 1.15, ry * 1.15, POM));
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * TAU + wave(t, 24, i) * 0.06;
          const e = i % 2 ? 1 : 0.1;
          line(cx + Math.cos(a) * (rx - 3), cy + Math.sin(a) * (ry - 3), cx + Math.cos(a) * (rx - 0.4 + e), cy + Math.sin(a) * (ry - 0.4 + e), ball(cx, cy, rx * 1.15, ry * 1.15, POM), 2);
        }
      }, "#000000");
      for (const [dx, dy] of [[-5, -2], [-3, -5], [0, -6], [-4, 1], [-1, -3], [2, -2], [3, 3], [-2, 3]]) {
        px(cx + dx, cy + dy, POM[4]); px(cx + dx + 1, cy + dy - 1, POM[3]);
      }
    };
    shoe(21, 11, 12);
    shoe(4, 38, 0);
    after(() => {
      twinkle(t, 4, 56, 40);
      twinkle(t, 20, 12, 20, "#8ffcff");
      twinkle(t, 36, 60, 57);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return greek_tsarouchia_shoes_16bit;
},
function(){
const indian_nimbu_pani_mint_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // ライムと香辛料が香る涼やかレモン水　12fps・48コマ
  function art(t) {
    const LIME = ["#5c8c20", "#8cbc30", "#b8dc58", "#d4ec84", "#ecf8b0"];
    const MINT = ["#10482c", "#1c7440", "#34a450", "#78d466"];
    const bob = Math.round(wave(t, 24) * 1.5), bob2 = Math.round(wave(t, 24, 2.2) * 1.5);
    const left = y => 16 + (y - 17) * 0.12, right = y => 52 - (y - 17) * 0.12;
    part(() => oval(34, 62.5, 21, 3, vgrad(60, 66, ["#e8b468", "#b47c3c", "#7c5024"])));
    const leaf = (x, y, a, s) => {
      const P = (u, v) => rot(x + u, y + v, a, x, y);
      part(() => poly([P(0, 0), P(s * 0.3, -s * 0.42), P(s * 0.7, -s * 0.38), P(s, 0), P(s * 0.7, s * 0.4), P(s * 0.3, s * 0.4)], (px1, py) => pick(MINT.slice(1), 0.8 - (px1 - x + py - y) / (s * 2.6), px1, py)), MINT[0]);
      const e = P(s - 2, 0);
      line(x, y, e[0], e[1], "#a8ec88");
      for (const d of [-1, 1]) { const p = P(s * 0.4, 0), q = P(s * 0.62, d * s * 0.25); line(p[0], p[1], q[0], q[1], MINT[0]); }
    };
    const sw = wave(t, 48) * 0.1;
    part(() => line(30, 26, 24, 13, "#3c8838", 2));
    part(() => line(38, 36, 47, 6, (x, y) => (y + x) % 7 < 3 ? "#e84858" : "#fff4ec", 3));
    part(() => {
      poly([[16, 17], [52, 17], [47.5, 60], [44, 63], [24, 63], [20.5, 60]], (x, y) => {
        const u = (x - left(y)) / (right(y) - left(y));
        if (y < 24) return u < 0.14 ? "#ffffff" : u > 0.82 ? "#98c4dc" : "#d4eef8";
        const f = Math.floor(u * 5);
        let l = [0.75, 0.98, 0.7, 0.55, 0.3][Math.max(0, Math.min(4, f))];
        if (y > 40) {
          const d1 = ((x + y) % 10 + 10) % 10, d2 = ((x - y) % 10 + 10) % 10;
          if (d1 === 0 || d2 === 0) return "#f4ffd8";
          if (d1 === 1 || d2 === 1) l -= 0.28;
          else l += (d1 < 5) === (d2 < 5) ? 0.14 : -0.06;
        }
        return pick(LIME, l - (y - 24) / 130, x, y);
      });
    }, "#2c4c54");
    path([[17, 24], [51, 24]], "#f8ffd8"); path([[18, 25], [50, 25]], LIME[4]);
    const ice = (x, y, a) => {
      const P = (u, v) => rot(x + u, y + v, a, x, y);
      part(() => poly([P(-6, -5), P(5, -6), P(6, 5), P(-5, 6)], vgrad(y - 7, y + 7, ["#ffffff", "#e0f8f4", "#b8e4d0", "#c8ec98"])), "#5c9c88");
      path([P(-4, -3), P(3, -4)], W); path([P(-4, -3), P(-4, 3)], W);
      path([P(-2, 3), P(4, 3), P(4, -2)], "#8cc8b0");
    };
    ice(27, 30 + bob, -0.25 + wave(t, 48) * 0.1);
    ice(41, 33 + bob2, 0.4 - wave(t, 48) * 0.1);
    ice(32, 42 + Math.round(bob2 * 0.6), 0.15);
    const slice = (x, y, r, rim) => {
      part(() => oval(x, y, r, r, "#488c24"), "#20480c");
      oval(x, y, r - 1.4, r - 1.4, "#f0fcc8");
      oval(x, y, r - 2.6, r - 2.6, ball(x, y, r, r, ["#98c428", "#bce040", "#dcf468"]));
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + rim;
        line(x, y, x + Math.cos(a) * (r - 2.4), y + Math.sin(a) * (r - 2.4), "#f4fcd0");
      }
    };
    slice(38, 52 + Math.round(bob * 0.5), 6, 0.3);
    leaf(21, 50, -0.5 - sw * 2, 10);
    for (let i = 0; i < 14; i++) {
      const k = (t + i * 7) % 24;
      const x = 22 + (i * 11) % 24, y = 58 - k * 0.9 - (i % 3) * 4;
      if (y > 27) px(x, y, i % 3 === 0 ? "#8c5418" : "#f8ffe0");
    }
    arc(34, 17, 18, 3.4, 0, TAU, "#3c6c80");
    arc(34, 17, 17, 2.6, 0, Math.PI, "#ffffff");
    path([[20, 28], [23, 56]], "#ffffff", 2);
    path([[48, 27], [46, 46]], "#e0fcff");
    slice(54, 19, 10, 0.1);
    leaf(24, 17, -3.0 + sw, 15);
    leaf(25, 16, -1.95 - sw, 13);
    leaf(27, 18, -0.6 + sw, 13);
    after(() => {
      const drops = [[21, 36, 0], [46, 29, 9], [44, 55, 21], [25, 53, 30], [49, 40, 38], [19, 27, 16]];
      drops.forEach(([x, y, ph], i) => {
        const k = (t + ph) % 48;
        const dy = k > 30 ? (k - 30) * 0.4 : 0;
        part(() => { px(x, y + dy, "#ffffff"); px(x, y + 1 + dy, "#c8f0ff"); px(x + 1, y + 1 + dy, "#80c4e8"); }, "#3c7c90");
        if (k < 8) spark(x, y + dy, [1, 2, 3, 3, 2, 2, 1, 1][k], "#8ffcff", "#3c7c90");
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return indian_nimbu_pani_mint_16bit;
},
function(){
const paper_shadow_dragon_toy_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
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
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 棒を動かすと口が開く影絵の竜おもちゃ　12fps・48コマ
  function art(t) {
    const RED = ["#6c0c1c", "#a01424", "#d42c2c", "#f05038", "#ff8860"];
    const GOLD = ["#94580c", "#d0901c", "#f8c438", "#ffe878", "#fff8c8"];
    const BAM = ["#6c5418", "#a88c30", "#d8c058", "#f4e898"];
    const jaw = Math.round((1 - Math.cos(t / 16 * TAU)) * 3);
    const flap = wave(t, 24);
    const hb = Math.round(wave(t, 24, 0.8) * 2);
    const bb = Math.round(wave(t, 24, -1) * 2);
    const red = (x, y) => pick(RED, 0.82 - (y - 14) / 70 - (x - 8) / 180, x, y);
    const stick = (x0, y0, x1, y1) => {
      part(() => line(x0, y0, x1, y1, tube(Math.min(x0, x1) - 1, Math.max(x0, x1) + 3, BAM), 2));
      for (const u of [0.3, 0.65]) {
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
        line(x, y, x + 1, y, BAM[0]);
      }
    };
    const wing = (s, ox, oy, main1) => {
      const tip = flap * 9 * s;
      const P = [[ox, oy], [ox + 3, oy - 16 - tip * 0.6], [ox + 9, oy - 21 - tip], [ox + 22, oy - 18 - tip], [ox + 17, oy - 13 - tip * 0.7], [ox + 22, oy - 8 - tip * 0.6], [ox + 15, oy - 6 - tip * 0.3], [ox + 17, oy + 1 - tip * 0.2], [ox + 8, oy - 1]];
      part(() => poly(P, main1), RED[0]);
      for (const i of [3, 5, 7]) {
        path([P[0], P[2], P[i]], GOLD[2]);
        const mx = (P[0][0] + P[i][0] + P[2][0]) / 3, my = (P[0][1] + P[i][1] + P[2][1]) / 3;
        oval(mx + 1, my, 1.6, 1.6, "#3c0c18"); px(mx + 1, my - 2, GOLD[3]);
      }
      path([P[0], P[1], P[2], P[3]], GOLD[3], 2);
    };
    wing(0.7, 28, 30 + bb, (x, y) => pick(GOLD.slice(0, 3), 0.7 - (y - 10) / 80, x, y));
    const body = [[24, 29 + hb], [27, 36 + hb], [33, 42 + bb], [41, 43 + bb], [49, 40 + bb], [56, 42 + bb], [60, 48 + bb], [57, 54 + bb], [51, 55 + bb], [50, 51 + bb]];
    const rad = [5.5, 5.8, 6.4, 6.4, 5.6, 4.6, 3.8, 3, 2.2, 1.6];
    part(() => {
      for (let i = 0; i + 1 < body.length; i++) for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const x = body[i][0] + (body[i + 1][0] - body[i][0]) * u, y = body[i][1] + (body[i + 1][1] - body[i][1]) * u;
        const r = rad[i] + (rad[i + 1] - rad[i]) * u;
        oval(x, y, r, r, red);
      }
    }, RED[0]);
    part(() => poly([[50, 51 + bb], [43, 47 + bb], [45, 52 + bb], [41, 56 + bb], [51, 55 + bb]], GOLD[2]), GOLD[0]);
    for (let i = 1; i < 8; i++) {
      const [x, y] = body[i];
      part(() => oval(x, y, 1.4, 1.4, GOLD[2]), GOLD[0]);
      px(x, y, RED[0]);
      const nx = (body[i][0] + body[i + 1][0]) / 2, ny = (body[i][1] + body[i + 1][1]) / 2;
      arc(nx, ny, rad[i] - 1.5, rad[i] - 1.5, 0.5, 2.4, GOLD[1]);
      if (i > 2 && i % 2) part(() => poly([[x - 2, y - rad[i]], [x + 2, y - rad[i] - 4], [x + 3, y - rad[i] + 1]], GOLD[2]), GOLD[0]);
    }
    wing(1, 40, 33 + bb, (x, y) => pick(RED.slice(2), 0.9 - (y - 8) / 50, x, y));
    for (const [x, ly] of [[31, 46], [46, 46]]) {
      part(() => {
        line(x, ly + bb, x - 3, ly + 6 + bb - jaw * 0.4, RED[2], 3);
        poly([[x - 6, ly + 5 + bb - jaw * 0.4], [x - 1, ly + 6 + bb - jaw * 0.4], [x - 2, ly + 9 + bb], [x - 4, ly + 7 + bb], [x - 7, ly + 9 + bb]], GOLD[2]);
      }, RED[0]);
      px(x, ly + bb, GOLD[4]); px(x, ly + 1 + bb, K);
    }
    stick(18, 36 + hb, 13, 65);
    stick(44, 45 + bb, 41, 65);
    const y = hb;
    part(() => poly([[24, 27 + y], [22, 33 + y + jaw], [10, 33 + y + jaw * 1.7], [7, 30 + y + jaw * 1.6], [16, 27 + y + jaw]], vgrad(26 + y, 40 + y, [RED[3], RED[2], RED[1]])), RED[0]);
    if (jaw > 1) {
      poly([[22, 27 + y], [9, 28 + y], [10, 29 + y + jaw * 1.4], [22, 30 + y + jaw * 0.5]], "#3c0414");
      line(13, 29 + y + jaw, 19, 29 + y + jaw * 0.7, "#ff7088", 2);
    }
    path([[9, 30 + y + jaw * 1.5], [15, 28 + y + jaw], [21, 28 + y + jaw * 0.5]], GOLD[3]);
    for (const x of [11, 15]) { px(x, 28 + y + jaw * (x < 13 ? 1.4 : 1), W); }
    part(() => poly([[24, 18 + y], [30, 8 + y], [34, 6 + y], [31, 12 + y], [30, 20 + y]], vgrad(6 + y, 20 + y, [GOLD[4], GOLD[2], GOLD[1]])), GOLD[0]);
    part(() => poly([[28, 22 + y], [37, 20 + y], [33, 24 + y], [38, 28 + y], [30, 28 + y], [33, 33 + y], [25, 30 + y]], GOLD[2]), GOLD[0]);
    part(() => poly([[5, 23 + y], [8, 19 + y], [15, 19 + y], [18, 15 + y], [25, 14 + y], [30, 19 + y], [30, 26 + y], [25, 30 + y], [18, 28 + y], [6, 28 + y], [4, 26 + y]], red), RED[0]);
    path([[8, 20 + y], [14, 20 + y], [19, 16 + y], [24, 15 + y]], RED[4]);
    path([[6, 27 + y], [17, 27 + y], [24, 29 + y]], GOLD[2]);
    for (const x of [9, 13, 17]) { px(x, 28 + y, W); px(x, 29 + y, W); }
    oval(7, 23 + y, 1.2, 1.2, "#3c0414"); px(8, 21 + y, GOLD[3]);
    part(() => oval(21, 21 + y, 4, 4, W), GOLD[1]);
    const blink = t === 30 || t === 31;
    if (blink) { rect(17, 18 + y, 9, 4, RED[2]); line(18, 22 + y, 24, 22 + y, K); }
    else { rect(19, 19 + y, 3, 5, K); px(19, 19 + y, W); px(19, 20 + y, W); }
    path([[17, 16 + y], [21, 15 + y], [26, 17 + y]], GOLD[3], 2);
    path([[6, 22 + y], [3, 18 + y], [5, 14 + y + bb], [9, 13 + y + bb]], GOLD[2]);
    for (const [x, py] of [[27, 23], [27, 26], [13, 24]]) { rect(x, py + y, 2, 2, "#3c0c18"); px(x, py - 1 + y, GOLD[3]); }
    part(() => oval(24, 27 + y, 2, 2, ball(24, 27 + y, 3, 3, GOLD.slice(1))), RED[0]);
    px(24, 27 + y, K);
    for (const [x, py] of [[18, 36 + hb], [44, 45 + bb]]) {
      part(() => oval(x, py, 1.6, 1.6, GOLD[3]), GOLD[0]);
      px(x, py, K);
    }
    after(() => {
      twinkle(t, 6, 29, 9 + hb);
      twinkle(t, 24, 56, 16);
      twinkle(t, 38, 62, 40, "#ffe878");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return paper_shadow_dragon_toy_16bit;
}
]);
