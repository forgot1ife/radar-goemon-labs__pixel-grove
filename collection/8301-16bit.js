window.pixelBatch("8301-16bit",[
function(){
const french_village_lavoir_16bit = (() => {
  // 澄んだ泉を屋根で囲う村の石造り洗濯場　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const STONE = ["#5d5560", "#7d7478", "#9e948f", "#c2b8a9", "#e0d7c4"];
  const WOOD = ["#4a2416", "#6f3a1f", "#96562b", "#bd7c3f"];
  const TILE = ["#6d1c22", "#9c2b27", "#c9432f", "#e8673d", "#f79258"];
  part(() => {
    rect(12, 22, 45, 24, (x, y) => {
      const row = Math.floor(y / 5), bx = (x + row * 4) % 9;
      if (y % 5 === 0 || bx === 0) return "#4c4352";
      if (y < 28) return "#5d5560";
      return pick(STONE, 0.25 + (hash(Math.floor((x + row * 4) / 9), row) % 30) / 100, x, y, 0.5);
    });
  });
  part(() => { oval(34, 31, 4, 4, ball(34, 31, 5, 5, STONE)); px(32, 30, K); px(36, 30, K); rect(33, 33, 3, 2, "#2d2434"); });
  for (const x of [9, 55]) {
    part(() => {
      rect(x, 22, 4, 30, tube(x, x + 3, WOOD));
      for (let y = 27; y < 50; y += 7) px(x + 2, y, "#4a2416");
    });
  }
  part(() => { line(13, 30, 19, 24, WOOD[2], 2); line(54, 30, 48, 24, WOOD[1], 2); });
  part(() => {
    poly([[14, 6], [54, 6], [63, 22], [5, 22]], (x, y) => {
      const row = Math.floor((y - 6) / 4), k = (x + (row % 2) * 3) % 6, v = (y - 6) % 4;
      if (v === 3 && (k === 0 || k === 5)) return TILE[0];
      if (v === 0) return TILE[1];
      if (k === 0) return TILE[1];
      return TILE[Math.max(1, Math.min(4, (x < 26 ? 3 : x < 46 ? 2 : 1) + (v === 1 && k < 3 ? 1 : 0)))];
    });
  });
  part(() => { rect(13, 5, 43, 2, "#f79258"); });
  part(() => { rect(6, 23, 57, 3, (x, y) => y === 23 ? WOOD[3] : y === 24 ? WOOD[2] : WOOD[0]); });
  part(() => poly([[10, 42], [58, 42], [63, 52], [5, 52]], (x, y) => y < 44 ? "#e0d7c4" : "#c2b8a9"));
  part(() => {
    poly([[13, 44], [55, 44], [58, 50], [10, 50]], (x, y) => {
      const w = Math.sin(x * 0.55 + y * 1.7 - T * 3);
      if (y === 44) return "#1d5c8f";
      if (w > 0.86) return "#d9fbff";
      if (w > 0.45) return "#6fd0ee";
      return y < 47 ? "#2b86bd" : "#3fa6d6";
    });
  });
  const ring = (f % 16) / 16;
  arc(34, 47, 2 + ring * 9, 1 + ring * 2.5, 0, TAU, ring < 0.7 ? "#d9fbff" : "#9ce4f6");
  for (let y = 34; y <= 46; y++) {
    const on = (y - f * 2 + 96) % 6;
    px(34, y, on < 2 ? "#ffffff" : "#8fdcf4");
    px(35, y, on > 3 ? "#d9fbff" : "#4fb6e0");
  }
  px(32, 46, "#ffffff"); px(37, 45, f % 8 < 4 ? "#ffffff" : "#8fdcf4");
  part(() => {
    rect(5, 52, 59, 10, (x, y) => {
      const bx = (x + (y > 56 ? 7 : 0)) % 14;
      if (y === 52) return "#eee7d6";
      if (y === 57 || bx === 0) return "#5d5560";
      return pick(STONE, 0.78 - (y - 52) * 0.045 - (bx > 11 ? 0.15 : 0) + (hash(x, y) % 9 === 0 ? -0.2 : 0), x, y, 0.6);
    });
  });
  part(() => {
    poly([[13, 41], [24, 41], [22, 54], [9, 54]], (x, y) => (y % 3 === 0 ? WOOD[1] : y % 3 === 1 ? "#dca05a" : WOOD[2]));
  });
  part(() => {
    poly([[44, 49], [53, 49], [55, 57], [50, 55], [46, 58]], (x, y) => y < 52 ? "#ffffff" : x > 50 ? "#9fb4d8" : "#d6e2f5");
    rect(46, 52, 7, 1, "#4a7ac0");
  });
  twinkle(f, 2, 17, 45, "#8fdcf4");
  twinkle(f, 20, 45, 46, "#8fdcf4");
  twinkle(f, 34, 20, 51, "#8fdcf4");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return french_village_lavoir_16bit;
},
function(){
const seashell_ocarina_scepter_16bit = (() => {
  // 巻き貝と銀細工が巻く潮汐の魔導杖　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const BLUE = ["#132a5c", "#1f468a", "#2f6cb8", "#5a9fe0"];
  const SILVER = ["#59607a", "#8b94ae", "#c3cbe0", "#f3f7ff"];
  const PEARL = ["#b58fa8", "#dcb7bd", "#f4dccb", "#fff2e2", "#ffffff"];
  const bob = Math.round(Math.sin(T * 2));
  part(() => line(11, 60, 33, 36, BLUE[1], 5));
  line(10, 59, 32, 35, BLUE[3]);
  line(13, 61, 35, 37, BLUE[0]);
  for (let i = 0; i < 4; i++) {
    const x = 15 + i * 5, y = 56 - i * 5.4;
    part(() => path([[x - 3, y - 3], [x, y - 2], [x + 1, y + 1], [x + 3, y + 3]], (a, b) => a < x ? SILVER[3] : SILVER[1], 2));
  }
  part(() => oval(10, 60, 3, 3, ball(10, 60, 4, 4, SILVER)));
  part(() => {
    poly([[26, 6 + bob], [34, 9 + bob], [30, 15 + bob]], PEARL[1]);
  });
  const whorl = (cx, cy, rx, ry) => {
    part(() => oval(cx, cy + bob, rx, ry, ball(cx, cy + bob, rx + 1, ry + 1, PEARL)), "#6a3f63");
  };
  whorl(31, 11, 3, 3);
  part(() => { poly([[34, 9 + bob], [39, 7 + bob], [38, 13 + bob]], PEARL[2]); }, "#6a3f63");
  whorl(34, 14, 5, 4.5);
  part(() => { poly([[41, 12 + bob], [49, 9 + bob], [46, 18 + bob]], PEARL[3]); }, "#6a3f63");
  whorl(38, 19, 8, 7);
  part(() => {
    poly([[50, 17 + bob], [59, 16 + bob], [53, 24 + bob]], PEARL[2]);
    poly([[29, 21 + bob], [24, 26 + bob], [32, 28 + bob]], PEARL[1]);
  }, "#6a3f63");
  whorl(42, 27, 13, 11);
  arc(38, 25 + bob, 9, 8, 2.0, 4.6, "#c98aa0");
  arc(40, 28 + bob, 11, 9, 1.9, 3.6, "#d9a3b0");
  arc(39, 21 + bob, 7, 5, 3.3, 5.4, "#c98aa0");
  part(() => oval(48, 29 + bob, 5.5, 8, "#ffc2cc"), "#8a4a6c");
  part(() => oval(49, 30 + bob, 3, 5.5, (x, y) => y < 29 + bob ? "#7a2e58" : "#c4587c"), "#ff98ae");
  for (const [x, y] of [[35, 24], [36, 30], [41, 34], [34, 13], [40, 18]]) { px(x, y + bob, W); px(x + 1, y + bob, W); }
  part(() => {
    path([[26, 33], [28, 39], [34, 41], [42, 39], [47, 36]], SILVER[2], 3);
    path([[26, 33], [27, 30]], SILVER[3], 2);
  });
  line(29, 39, 34, 40, SILVER[3]);
  part(() => {
    poly([[32, 30], [37, 37], [36, 41], [32, 43], [28, 41], [27, 37]], (x, y) => x + y < 68 ? "#b8f4ff" : x + y < 73 ? "#46c8ec" : "#1f7fbe");
  });
  rect(30, 36, 2, 3, W);
  for (let i = 0; i < 3; i++) {
    const p = ((f + i * 16) % 48) / 48;
    const x = 56 + Math.sin(p * 7 + i * 2) * 3 - p * 2, y = 30 - p * 24;
    if (i < 2) {
      part(() => {
        oval(x - 1, y + 3, 2, 1.5, "#56c4f4");
        line(x + 1, y - 3, x + 1, y + 3, "#56c4f4");
        line(x + 2, y - 3, x + 4, y - 1, "#a8e8ff");
      });
    } else {
      part(() => arc(x, y, 3, 3, 0, TAU, "#8fdcff"));
      px(x - 1, y - 1, W);
    }
    const q = ((f + i * 16 + 24) % 48) / 48;
    part(() => arc(52 + Math.sin(q * 9) * 3 + q * 6, 38 - q * 18, 1.6, 1.6, 0, TAU, "#c4f0ff"), "#2a6fa8");
  }
  twinkle(f, 6, 33, 33, "#8fdcff");
  twinkle(f, 28, 36, 24, "#ffc2e4");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return seashell_ocarina_scepter_16bit;
},
function(){
const romanesco_fractal_head_16bit = (() => {
  // 螺旋の山が連なる幾何学のロマネスコ　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const LEAF = ["#173f24", "#245c2c", "#3a7f36", "#62a548"];
  const A = ["#4f7d1d", "#76a61f", "#a3c92c", "#cfe345", "#eef77e"];
  const B = ["#6b9a22", "#9cc22a", "#c8df3d", "#e9f46a", "#fbffc4"];
  const leaf = (pts, rib) => {
    part(() => poly(pts, (x, y) => pick(LEAF, 0.85 - (x - 6) / 90 - (y - 38) / 60, x, y, 0.8)), "#10261a");
    path(rib, "#a8d478");
  };
  leaf([[5, 36], [16, 42], [30, 55], [24, 62], [12, 56]], [[8, 40], [17, 51], [25, 58]]);
  leaf([[63, 36], [52, 42], [38, 55], [44, 62], [56, 56]], [[60, 40], [51, 51], [43, 58]]);
  part(() => poly([[34, 9], [44, 24], [56, 46], [50, 54], [34, 58], [18, 54], [12, 46], [24, 24]], "#5b8a20"), "#1f3a1a");
  const list = [];
  for (let i = 1; i <= 46; i++) {
    const t = Math.sqrt(i / 46), a = i * 2.39996;
    const r = t * 21, z = Math.sin(a) * r;
    if (z < -r * 0.55 && t > 0.4) continue;
    list.push([34 + Math.cos(a) * r, 13 + t * 34 + z * 0.3, t, i]);
  }
  list.sort((p, q) => p[1] - q[1]);
  for (const [x, y, t, i] of list) {
    const w = 3 + t * 3, h = 4 + t * 4;
    const phase = (((i * 8 % 13) / 13 - f / 48) % 1 + 1) % 1;
    const ramp = phase < 0.22 ? B : A;
    const lean = (x - 34) * 0.12;
    part(() => {
      poly([[x + lean, y - h], [x + w * 0.55 + lean * 0.5, y - h * 0.3], [x + w, y + 1], [x + w * 0.5, y + 3], [x - w * 0.5, y + 3], [x - w, y + 1], [x - w * 0.55 + lean * 0.5, y - h * 0.3]],
        (a, b) => pick(ramp, 0.62 - (a - x) / (w * 2.6) - (b - y + h * 0.3) / (h * 2.6), a, b, 0.5));
    }, "#33591a");
    for (let k = 0; k < 3; k++) {
      const yy = y + 1 - k * h * 0.33, ww = w * (0.75 - k * 0.22);
      px(x - ww + lean * k / 3, yy, ramp[4]);
      px(x - ww + 1 + lean * k / 3, yy - 1, ramp[3]);
      px(x + ww * 0.3 + lean * k / 3, yy, ramp[1]);
    }
    px(x + lean, y - h, ramp[4]);
  }
  leaf([[10, 48], [22, 52], [36, 62], [22, 63], [13, 58]], [[13, 52], [23, 58], [31, 61]]);
  leaf([[58, 48], [46, 52], [32, 62], [46, 63], [55, 58]], [[55, 52], [45, 58], [37, 61]]);
  twinkle(f, 4, 26, 24, "#eef77e");
  twinkle(f, 28, 45, 34, "#eef77e");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return romanesco_fractal_head_16bit;
},
function(){
const mon_glass_marble_frog_16bit = (() => {
  // 透き通るビー玉腹に渦が光る硝子ガエル　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const G = ["#2c7fa8", "#48acca", "#74d0e4", "#a9e9f2", "#d9fbff"];
  const phase = f % 24;
  const hop = phase < 12 ? Math.round(Math.sin(phase / 12 * Math.PI) * 6) : 0;
  const squash = phase >= 12 && phase < 16 ? 1 : 0;
  const y0 = -hop + squash;
  const glassy = (cx, cy, rx, ry) => part(() => oval(cx, cy, rx, ry, ball(cx, cy, rx + 1, ry + 1, G)), "#153e66");
  const lift = Math.round(hop * 0.6);
  for (const s of [-1, 1]) {
    const x = 34 + s * 21;
    glassy(x, 47 - lift, 8, 10);
    arc(x - s * 1, 47 - lift, 5, 7, s < 0 ? 2.2 : -0.9, s < 0 ? 4.4 : 1.3, "#d9fbff");
    part(() => {
      line(x + s * 1, 54 - lift, x - s * 3, 58 - lift, G[2], 3);
      for (const d of [-4, 0, 4]) { line(x - s * 2, 58 - lift, x - s * 2 + s * 2 + d, 61 - lift, G[2], 2); oval(x + d, 61 - lift, 1.3, 1, G[3]); }
    }, "#153e66");
  }
  glassy(34, 40 + y0, 21 + squash, 17 - squash);
  part(() => { oval(21, 24 + y0, 9, 9, ball(21, 24 + y0, 10, 10, G)); oval(47, 24 + y0, 9, 9, ball(47, 24 + y0, 10, 10, G)); }, "#153e66");
  oval(34, 34 + y0, 17, 10, ball(34, 34 + y0, 22, 16, G));
  const cx = 34, cy = 46 + y0;
  part(() => {
    oval(cx, cy, 11, 9, (x, y) => {
      const dx = x - cx, dy = (y - cy) * 1.2, d = Math.sqrt(dx * dx + dy * dy);
      const s = (((Math.atan2(dy, dx) / TAU * 3 + d * 0.13 - f / 16) % 1) + 1) % 1;
      const dark = dx + dy > 5;
      if (s < 0.38) return dark ? "#a81c3a" : "#ee3b4e";
      if (s < 0.68) return dark ? "#c9d6e8" : "#ffffff";
      return dark ? "#3a93b8" : "#8fdcea";
    });
  }, "#2c7fa8");
  px(cx - 6, cy - 4, W); px(cx - 5, cy - 5, W); px(cx - 4, cy - 5, W);
  const blink = f >= 40 && f < 43;
  for (const x of [21, 47]) {
    if (blink) { arc(x, 23 + y0, 4, 2, 0, Math.PI, K, 2); continue; }
    part(() => oval(x, 23 + y0, 5, 6, W), "#153e66");
    oval(x + (x < 34 ? 1 : -1), 24 + y0, 3, 4, K);
    rect(x + (x < 34 ? 0 : -2), 21 + y0, 2, 2, W);
    px(x + (x < 34 ? 2 : 0), 26 + y0, "#8fdcea");
  }
  path([[21, 33 + y0], [25, 35 + y0], [30, 36 + y0], [34, 35 + y0], [38, 36 + y0], [43, 35 + y0], [47, 33 + y0]], "#153e66");
  rect(16, 33 + y0, 4, 2, "#ff9ab0"); rect(49, 33 + y0, 4, 2, "#ff9ab0");
  px(31, 29 + y0, "#153e66"); px(37, 29 + y0, "#153e66");
  arc(34, 40 + y0, 18, 14, 3.35, 3.95, W, 2);
  arc(34, 41 + y0, 19, 15, 0.3, 0.9, "#d9fbff");
  for (const s of [-1, 1]) {
    const x = 34 + s * 14;
    part(() => {
      line(x, 46 + y0, x + s * 1, 57 + y0 - squash, G[3], 4);
      for (const d of [-3, 0, 3]) oval(x + s + d, 59 + y0 - squash, 1.4, 1.2, G[3]);
    }, "#153e66");
    line(x - 1, 47 + y0, x - 1 + s, 55 + y0, W);
  }
  rect(16, 21 + y0 - 4, 2, 1, W);
  twinkle(f, 14, 52, 38, "#a9e9f2");
  twinkle(f, 34, 14, 40, "#a9e9f2");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_glass_marble_frog_16bit;
},
function(){
const star_nosed_tentacles_16bit = (() => {
  // 星形に開くモグラの桃色鼻触手　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const FUR = ["#1d1214", "#33201f", "#4d312a", "#6b4738", "#8c614a"];
  const PINK = ["#a53d62", "#d65c7c", "#f58a9c", "#ffc0c4"];
  part(() => {
    oval(34, 33, 25, 25, ball(34, 30, 28, 28, FUR));
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * TAU, c = Math.cos(a), s = Math.sin(a);
      if (s > 0.8) continue;
      poly([[34 + c * 23 - s * 3, 33 + s * 23 + c * 3], [34 + c * 29, 33 + s * 29 + 1], [34 + c * 23 + s * 3, 33 + s * 23 - c * 3]], FUR[c + s < 0 ? 3 : 1]);
    }
  });
  for (let i = 0; i < 70; i++) {
    const a = hash(i, 3) % 628 / 100, r = 12 + hash(i, 7) % 12;
    const x = 34 + Math.cos(a) * r, y = 33 + Math.sin(a) * r;
    line(x, y, x + Math.cos(a) * 2, y + Math.sin(a) * 2, x + y < 62 ? FUR[4] : FUR[x + y < 76 ? 3 : 1]);
  }
  const blink = f >= 30 && f < 33;
  for (const x of [19, 49]) {
    if (blink) { rect(x - 2, 23, 5, 1, "#0d0608"); continue; }
    oval(x, 22, 2.5, 2, "#0d0608"); px(x - 1, 21, W); arc(x, 22, 4, 3.5, 3.6, 5.8, FUR[4]);
  }
  const cx = 34, cy = 38;
  for (let i = 0; i < 22; i++) {
    const k = i < 11 ? i : 21 - i, side = i < 11 ? -1 : 1;
    const base = 0.16 + k * (Math.PI - 0.32) / 10;
    const ang = -Math.PI / 2 + side * base;
    const len = [14, 17, 16, 18, 15, 19, 16, 18, 15, 16, 13][k];
    const w = Math.sin(T * 4 + i * 1.7) * 0.14;
    const m = [cx + Math.cos(ang + w) * len * 0.62, cy + Math.sin(ang + w) * len * 0.62];
    const e = [cx + Math.cos(ang - w * 0.6) * len, cy + Math.sin(ang - w * 0.6) * len];
    part(() => {
      line(cx + Math.cos(ang) * 4, cy + Math.sin(ang) * 4, m[0], m[1], PINK[k % 2 ? 2 : 1], 3);
      line(m[0], m[1], e[0], e[1], PINK[2], 2);
      px(e[0], e[1], PINK[3]);
    }, "#5c1c38");
    px(m[0], m[1] - 1, PINK[3]);
  }
  part(() => oval(cx, cy, 7, 7, ball(cx, cy, 8, 8, PINK)), "#5c1c38");
  oval(cx - 3, cy + 1, 1.3, 2, "#4a1430");
  oval(cx + 3, cy + 1, 1.3, 2, "#4a1430");
  rect(cx - 3, cy - 5, 3, 2, "#ffe0e0");
  px(cx, cy + 4, PINK[0]); px(cx, cy + 5, PINK[0]);
  for (const s of [-1, 1]) {
    const x = 34 + s * 20, dy = Math.round(Math.sin(T * 2 + s) * 1);
    part(() => {
      oval(x, 55 + dy, 8, 5, ball(x, 55 + dy, 9, 6, ["#8a4a52", "#c47274", "#eb9c94", "#ffc8b8"]));
    });
    for (const d of [-5, -1, 3]) {
      part(() => poly([[x + d, 57 + dy], [x + d + 3, 57 + dy], [x + d + 1 + s, 63]], (a, b) => b < 60 ? "#fff1dc" : "#d9b79a"), "#5c2c38");
    }
  }
  twinkle(f, 10, 13, 13, "#ffc0c4");
  twinkle(f, 34, 55, 14, "#ffc0c4");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return star_nosed_tentacles_16bit;
},
function(){
const kayak_spray_skirt_ring_16bit = (() => {
  // 水の侵入を防ぐカヤックの防水腰幕　12fps・48コマ
  const N = 74, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const BK = ["#14141f", "#232438", "#363a55", "#545b7c"];
  const CY = ["#125f8c", "#1d92bf", "#37c4e0", "#8fe9f4"];
  const RED = ["#8a1224", "#c8202c", "#ef4438", "#ff8a6a"];
  const bounce = Math.round(Math.abs(Math.sin(T * 2)) * 3) - 1;
  part(() => oval(34, 44, 29, 14, (x, y) => y < 44 ? CY[2] : CY[1]));
  part(() => oval(34, 43, 26, 12, ball(30, 38, 30, 17, BK)));
  arc(34, 43, 24, 10, 0.15, 2.99, CY[2]);
  arc(34, 44, 29, 14, 3.5, 4.5, CY[3], 2);
  arc(34, 44, 29, 14, 0.5, 2.6, CY[0]);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * TAU;
    px(34 + Math.cos(a) * 27.5, 44 + Math.sin(a) * 13, "#0c3550");
  }
  path([[14, 41], [23, 38]], CY[2], 2);
  path([[54, 41], [45, 38]], CY[1], 2);
  const top = 17 - bounce;
  part(() => {
    poly([[22, top], [46, top], [49, 41], [42, 45], [26, 45], [19, 41]], tube(19, 49, BK));
  });
  poly([[21, 30 - bounce], [47, 30 - bounce], [47, 34 - bounce], [34, 36 - bounce], [21, 34 - bounce]], tube(19, 49, CY));
  line(21, 29 - bounce, 34, 31 - bounce, CY[3]);
  line(34, 31 - bounce, 47, 29 - bounce, CY[2]);
  path([[24, 38], [26, 43]], BK[3]); path([[44, 37], [43, 43]], BK[0]); path([[34, 38], [34, 44]], BK[0]);
  part(() => oval(34, top, 13, 5, (x, y) => y < top ? CY[2] : CY[1]));
  oval(34, top, 10, 3, "#0b0a14");
  arc(34, top, 9, 2, 0.2, 2.9, BK[2]);
  arc(34, top, 12, 4.5, 3.5, 4.6, CY[3]);
  const ry = 55 + Math.round(Math.sin(T * 2 - 0.8) * 1.5);
  part(() => rect(30, 51, 9, 5, (x, y) => y < 53 ? BK[2] : BK[1]));
  part(() => {
    arc(34, ry + 2, 8, 5, 0, TAU, RED[1], 3);
  });
  arc(34, ry + 2, 8, 5, 3.6, 4.6, RED[3]);
  arc(34, ry + 2, 8, 5, 0.4, 1.8, RED[0]);
  part(() => rect(31, ry - 5, 7, 4, (x, y) => x < 33 ? RED[3] : x < 36 ? RED[2] : RED[1]));
  for (let i = 0; i < 8; i++) {
    const s = i < 4 ? -1 : 1, p = ((f + i * 7) % 24) / 24, k = i % 4;
    const x = 34 + s * (20 + p * (4 + k * 1.4)), y = 40 - Math.sin(p * Math.PI) * (13 + k * 4) + p * 8;
    part(() => {
      oval(x, y, p < 0.65 ? 1.5 : 1, p < 0.65 ? 1.8 : 1, CY[2]);
      px(x - 1, y - 1, W); px(x, y - 2, CY[3]);
    }, "#12456c");
  }
  for (const s of [-1, 1]) {
    const x = 34 + s * 24, lift = Math.round(Math.sin(T * 3 + s) * 1.5);
    part(() => poly([[x - s * 8, 55], [x - s * 2, 51 + lift], [x + s * 2, 54], [x + s * 6, 49 - lift], [x + s * 5, 57], [x - s * 6, 60]], (a, b) => b < 53 ? "#e8fdff" : b < 56 ? CY[3] : CY[2]), "#12456c");
  }
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kayak_spray_skirt_ring_16bit;
},
function(){
const english_deerstalker_hat_16bit = (() => {
  // 前後につばと耳紐が付く格子探偵帽　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const BR = ["#3b2118", "#5c3622", "#855232", "#b07a4a", "#d8ab76"];
  const TOOTH = ["1101", "1110", "0100", "1000"];
  const tweed = (base) => (x, y) => {
    const dark = TOOTH[y & 3][x & 3] === "1";
    let l = base - (x - 34) / 24 - (y - 30) / 30;
    const i = l > 0.6 ? 3 : l > -0.3 ? 2 : 1;
    return BR[dark ? i - 1 : i + 1];
  };
  part(() => poly([[20, 38], [4, 49], [5, 53], [12, 55], [22, 52], [30, 44]], tweed(0.3)));
  path([[5, 52], [12, 54], [22, 51], [29, 45]], BR[0]);
  path([[6, 49], [20, 40]], BR[4]);
  part(() => poly([[48, 38], [63, 47], [62, 51], [55, 54], [46, 51], [38, 44]], tweed(-0.3)));
  path([[62, 50], [55, 53], [46, 50], [39, 45]], BR[0]);
  part(() => {
    poly([[13, 43], [14, 33], [19, 23], [27, 17], [34, 15], [41, 17], [49, 23], [54, 33], [55, 43], [45, 46], [34, 47], [23, 46]], tweed(0.15));
  });
  path([[34, 16], [28, 19], [22, 27], [19, 36], [19, 44]], BR[0]);
  path([[35, 17], [29, 20], [23, 28], [20, 36], [20, 43]], BR[4]);
  path([[34, 16], [40, 19], [46, 27], [49, 36], [49, 44]], BR[0]);
  arc(33, 36, 18, 18, 3.55, 4.35, "#f0cd9a");
  part(() => {
    poly([[23, 45], [24, 32], [29, 24], [34, 21], [39, 24], [44, 32], [45, 45], [34, 49]], tweed(0.05));
  });
  path([[25, 44], [26, 33], [30, 26], [34, 23], [38, 26], [42, 33], [43, 44], [34, 47], [25, 44]], BR[4]);
  part(() => oval(34, 41, 2.5, 2.5, ball(34, 41, 3, 3, ["#2a1408", "#5a3416", "#a8702c", "#e8b860"])));
  const sw = Math.sin(T * 2) * 3, up = Math.round(Math.abs(Math.sin(T * 2)) * 1.5);
  const RB = ["#24140f", "#4a2a1c", "#74462a"];
  for (const s of [-1, 1]) {
    part(() => {
      poly([[34, 17], [34 + s * 8, 8 + up], [34 + s * 13, 10 + up], [34 + s * 12, 17], [34 + s * 6, 19]], (x, y) => y < 12 ? RB[2] : RB[1]);
    });
    line(34 + s * 4, 16, 34 + s * 9, 12 + up, RB[0], 2);
    part(() => {
      poly([[34 + s * 1, 19], [34 + s * 4, 19], [34 + s * 9 + sw, 27 - up], [34 + s * 6 + sw, 29 - up], [34 + s * 5 + sw, 26 - up]], RB[2]);
    });
    line(34 + s * 3, 20, 34 + s * 7 + sw, 26 - up, RB[1]);
  }
  part(() => oval(34, 18, 3, 2.5, ball(34, 18, 4, 3, RB)));
  px(33, 17, "#b07a4a");
  twinkle(f, 12, 33, 40, "#ffd27a");
  const q = f % 48;
  if (q < 24) {
    const y = 14 - Math.round(Math.sin(q / 24 * Math.PI) * 2);
    part(() => {
      path([[52, y - 2], [53, y - 5], [56, y - 6], [58, y - 4], [58, y - 2], [55, y], [55, y + 2]], "#ffe66d", 2);
      rect(55, y + 5, 2, 2, "#ffe66d");
    });
  }
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return english_deerstalker_hat_16bit;
},
function(){
const moroccan_avocado_shake_16bit = (() => {
  // 濃厚な若緑にデーツが香る濃密杯　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const AV = ["#547a22", "#76a02e", "#9cc440", "#bfdc62", "#e2f098"];
  const jig = Math.round(Math.sin(T * 3));
  part(() => poly([[17, 19], [51, 19], [45, 60], [43, 62], [25, 62], [23, 60]], "#cfe9f2"), "#2c3e5c");
  part(() => {
    poly([[20, 21], [48, 21], [43, 56], [25, 56]], (x, y) => {
      const wave = y + Math.sin(x * 0.22 + T) * 2;
      let i = wave < 29 ? 3 : wave < 37 ? 2 : wave < 40 ? 3 : wave < 49 ? 2 : 1;
      if (x < 27) i++;
      if (x > 40) i--;
      return AV[Math.max(0, Math.min(4, i))];
    });
  }, "#76a02e");
  const sheen = (f * 1.5) % 72;
  for (let y = 22; y < 55; y++) {
    const x = 16 + sheen - (y - 22) * 0.25;
    if (x > 24 && x < 43) { px(x, y, AV[4]); px(x + 1, y, AV[4]); }
  }
  for (let i = 0; i < 16; i++) {
    const y = 52 - ((i * 7 + f / 2) % 24), x = 27 + (hash(i, 2) % 15);
    px(x, y, AV[i % 2 ? 4 : 1]);
  }
  part(() => rect(23, 45, 23, 5, (x, y) => (y === 45 || y === 49) ? "#ffd766" : "#b8862a"), "#5c4012");
  for (let x = 26; x <= 43; x += 6) { px(x, 46, "#fff2b0"); rect(x - 1, 47, 3, 1, "#fff2b0"); px(x, 48, "#fff2b0"); }
  part(() => rect(26, 58, 17, 3, (x, y) => y === 58 ? "#f4fdff" : "#9cc4da"), "#4a6a8c");
  line(21, 22, 25, 54, W);
  line(23, 23, 24, 31, W);
  line(47, 23, 44, 52, "#e4f6fc");
  part(() => oval(34, 20, 16, 4, (x, y) => y < 20 ? AV[4] : AV[3]), "#2c3e5c");
  arc(34, 20, 11, 2, 0.3, 2.8, AV[2]);
  arc(34, 19, 17, 5, 0.05, 3.09, "#f4fdff");
  const walnut = (x, y) => {
    part(() => oval(x, y, 4.5, 4, ball(x, y, 6, 5, ["#5a3010", "#8a5220", "#b87a34", "#e0aa5c"])), "#3a1c0a");
    path([[x, y - 3], [x - 1, y - 1], [x + 1, y + 1], [x, y + 3]], "#5a3010");
    px(x - 3, y, "#5a3010"); px(x + 3, y + 1, "#5a3010"); px(x - 2, y - 2, "#f4cc84");
  };
  const date = (x, y) => {
    part(() => poly([[x - 4, y], [x - 2, y - 3], [x + 3, y - 2], [x + 4, y + 2], [x - 2, y + 3]], (a, b) => b < y ? "#8a3020" : "#5a1812"), "#2a0a08");
    px(x - 2, y - 1, "#e07a50"); px(x - 1, y - 2, "#e07a50");
  };
  date(24, 17 + (jig > 0 ? 1 : 0));
  walnut(34, 14 - jig);
  date(44, 17 + jig);
  walnut(29, 19);
  walnut(41, 20 - (jig > 0 ? 1 : 0));
  part(() => poly([[36, 9 - jig], [42, 5 - jig], [46, 7 - jig], [42, 11 - jig], [38, 12 - jig]], (x, y) => y < 8 - jig ? "#6ac44a" : "#2f8a3a"), "#14401c");
  line(38, 11 - jig, 44, 7 - jig, "#b8f088");
  twinkle(f, 8, 24, 27, "#e2f098");
  twinkle(f, 30, 47, 41, "#e2f098");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moroccan_avocado_shake_16bit;
},
function(){
const magnetic_robot_dressup_16bit = (() => {
  // 磁石部品を付け替えるブリキ箱ロボ　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const TIN = ["#1b3a7a", "#2a5cb0", "#3f84d8", "#6cb4f2", "#b4e0ff"];
  const MET = ["#5a6480", "#8c98b4", "#c0cade", "#eef3ff"];
  const panel = (x0, y0, x1, y1, fill, edge) => part(() => {
    poly([[x0 + 3, y0], [x1 - 3, y0], [x1, y0 + 3], [x1, y1 - 3], [x1 - 3, y1], [x0 + 3, y1], [x0, y1 - 3], [x0, y0 + 3]], fill);
  }, edge);
  panel(5, 7, 48, 61, (x, y) => pick(TIN, 0.75 - (x - 5) / 120 - (y - 7) / 110, x, y, 1));
  panel(8, 10, 45, 58, (x, y) => (x + y) % 8 === 0 ? "#d8ecff" : "#eaf6ff", "#1b3a7a");
  line(6, 11, 6, 56, TIN[4]); line(9, 8, 44, 8, TIN[4]);
  for (const [x, y] of [[11, 13], [42, 13], [11, 55], [42, 55]]) { oval(x, y, 1, 1, MET[1]); px(x, y - 1, W); }
  const second = f >= 24, t = f % 24;
  const pop = t < 6 ? Math.round(Math.sin(t / 6 * Math.PI) * 3) : 0;
  part(() => { line(19, 49, 19, 54, MET[2], 3); line(33, 49, 33, 54, MET[1], 3); });
  part(() => { rect(15, 54, 9, 3, "#ef4438"); rect(30, 54, 9, 3, "#ef4438"); });
  part(() => rect(17, 34, 20, 15, (x, y) => pick(["#c87a14", "#f0a422", "#ffc93c", "#ffe680"], 0.9 - (x - 17) / 28 - (y - 34) / 40, x, y, 0.5)));
  part(() => rect(20, 37, 14, 7, "#2b3050"));
  for (let i = 0; i < 3; i++) oval(23 + i * 4, 40, 1, 1, (Math.floor(f / 4) % 3) === i ? "#8cff9a" : "#3c7a62");
  rect(21, 45, 12, 1, "#8a5008");
  px(19, 35, W); px(20, 35, W);
  for (const s of [-1, 1]) {
    const x = 27 + s * 13, dy = Math.round(Math.sin(T * 2 + (s > 0 ? Math.PI : 0)) * 2);
    part(() => {
      line(27 + s * 11, 37, x + s * 1, 43 + dy, s < 0 ? "#ef4438" : "#3fb45a", 3);
      arc(x + s * 1, 46 + dy, 2.5, 2.5, -0.2, Math.PI + 0.2, MET[2], 2);
    });
  }
  part(() => rect(25, 30, 5, 4, (x) => x < 27 ? MET[3] : MET[1]));
  part(() => poly([[18, 17], [36, 17], [39, 20], [39, 30], [36, 31], [18, 31], [15, 29], [15, 20]], (x, y) => pick(MET, 1 - (x - 15) / 32 - (y - 17) / 36, x, y, 0.5)));
  const round = (x, y) => { part(() => oval(x, y, 3.5, 3.5, W)); oval(x, y, 2, 2, "#1e6ad0"); oval(x, y, 1, 1, K); px(x - 1, y - 1, W); };
  const square = (x, y) => { part(() => rect(x - 3, y - 3, 7, 7, "#8cff9a")); rect(x - 1, y - 1, 3, 3, "#146a3a"); px(x - 2, y - 2, W); };
  const eyeA = second ? square : round, eyeB = second ? round : square;
  eyeA(21, 23 - pop); eyeA(33, 23 - pop);
  for (let x = 23; x <= 31; x += 2) rect(x, 28, 1, 2, "#59607a");
  const heart = (x, y) => part(() => { oval(x - 1.5, y, 1.7, 1.7, "#ff5a7a"); oval(x + 1.5, y, 1.7, 1.7, "#ff5a7a"); poly([[x - 3, y + 1], [x + 3, y + 1], [x, y + 4]], "#ff5a7a"); px(x - 2, y - 1, W); });
  line(27, 16, 27, 13 - pop, MET[0], 2);
  if (second) heart(27, 10 - pop);
  else part(() => oval(27, 11 - pop, 2.5, 2.5, ball(27, 11 - pop, 3, 3, ["#a0141e", "#ef4438", "#ff9a7a", "#ffffff"])));
  const tray = (y, fill) => panel(50, y, 63, y + 14, fill, K);
  tray(8, (x, y) => y < 10 ? "#fff2b0" : "#ffd766");
  eyeB(54, 15 + pop); eyeB(60, 15 + pop);
  tray(26, (x, y) => y < 28 ? "#d4f8c8" : "#94dc88");
  if (second) part(() => oval(56, 33, 4, 4, ball(56, 33, 5, 5, ["#a0141e", "#ef4438", "#ff9a7a", "#ffffff"])));
  else heart(56, 31);
  tray(44, (x, y) => y < 46 ? "#ffd4d0" : "#f59a94");
  part(() => { line(54, 55, 58, 49, "#8a4ad0", 3); arc(59, 48, 2.5, 2.5, 2.2, 5.6, MET[3], 2); });
  if (t < 8) { star(36, 16, [1, 2, 3, 3, 2, 2, 1, 1][t]); star(15, 33, [1, 1, 2, 2, 2, 1, 1, 1][t]); }
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_robot_dressup_16bit;
},
function(){
const bamboo_hanging_flower_basket_16bit = (() => {
  // 編み目が優美な竹細工の掛け花入れ　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const BAM = ["#5a2e0e", "#8a4e16", "#b87424", "#dc9c3c", "#f6c86a"];
  const LF = ["#123c24", "#1f6034", "#348a44", "#6cc060"];
  const RED = ["#7a0c24", "#b4142c", "#e02c34", "#ff6a58"];
  const sw = y => Math.round(Math.sin(T) * (y - 3) / 24);
  const bend = pts => pts.map(p => [p[0] + sw(p[1]), p[1]]);
  part(() => arc(31, 6, 2.5, 2.5, 0, TAU, "#8c98b4", 2));
  part(() => path(bend([[31, 9], [23, 14], [19, 23], [20, 34], [25, 41]]), BAM[2], 3));
  path(bend([[30, 9], [22, 14], [18, 23], [19, 33]]), BAM[4]);
  part(() => path(bend([[31, 9], [37, 13], [39, 21], [37, 30]]), BAM[1], 2));
  const weave = (cx, cy, rx, ry) => (x, y) => {
    const u = x - sw(y), a = (u + y) % 6, b = (u - y + 600) % 6;
    const dx = (u - cx) / rx, dy = (y - cy) / ry;
    const l = 0.62 - dx * 0.35 - dy * 0.3 - (dx * dx + dy * dy) * 0.18;
    let i = Math.floor(l * 5);
    if (a < 2 && b < 2) i += 1;
    else if (a < 2) i += (Math.floor(u / 3) % 2 ? 0 : 1);
    else if (b >= 2) i -= 2;
    return BAM[Math.max(0, Math.min(4, i))];
  };
  const bulb = (cx, cy, rx, ry) => part(() => {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x + sw(y), y, weave(cx, cy, rx, ry));
    }
  });
  bulb(30, 49, 19, 13);
  bulb(30, 33, 11, 8);
  const band = (y, w) => {
    part(() => rect(30 - w + sw(y), y, w * 2 + 1, 3, (x, yy) => yy === y ? BAM[4] : (x % 3 === 0 ? BAM[1] : BAM[2])));
  };
  band(39, 9);
  band(59, 10);
  band(24, 9);
  px(30 + sw(40), 40, "#ffffff");
  const leaf = (pts, rib) => {
    part(() => poly(bend(pts), (x, y) => pick(LF, 0.9 - (x - pts[0][0]) / 40 - (y - pts[0][1]) / 30, x, y, 0.6)), "#0a2416");
    path(bend(rib), "#a8e488");
    const t = (f % 24) / 24;
    const i = t * (rib.length - 1), k = Math.floor(i), r = i - k;
    const x = rib[k][0] + (rib[k + 1][0] - rib[k][0]) * r, y = rib[k][1] + (rib[k + 1][1] - rib[k][1]) * r;
    px(x + sw(y), y - 1, "#f0ffd8"); px(x + sw(y) + 1, y - 1, "#f0ffd8");
  };
  leaf([[35, 23], [42, 24], [52, 28], [57, 36], [48, 35], [39, 29]], [[37, 24], [46, 29], [55, 34]]);
  leaf([[30, 23], [24, 19], [13, 18], [8, 23], [17, 27], [26, 26]], [[28, 23], [19, 22], [10, 23]]);
  const fx = 38 + sw(18), fy = 18;
  part(() => {
    oval(fx - 5, fy - 3, 5, 5, ball(fx - 5, fy - 3, 7, 7, RED));
    oval(fx + 5, fy - 3, 5, 5, ball(fx + 5, fy - 3, 7, 7, RED));
  }, "#4a0618");
  part(() => oval(fx, fy - 6, 5.5, 4.5, ball(fx, fy - 6, 7, 6, RED)), "#4a0618");
  part(() => oval(fx - 4, fy + 3, 5.5, 4.5, ball(fx - 4, fy + 3, 7, 6, RED)), "#4a0618");
  part(() => oval(fx + 4, fy + 3, 5.5, 4.5, ball(fx + 4, fy + 3, 7, 6, RED)), "#4a0618");
  part(() => oval(fx, fy - 1, 3.5, 3.5, (x, y) => y < fy ? "#ffe66d" : "#e8a41c"), "#7a0c24");
  for (const [a, b] of [[-2, -3], [0, -4], [2, -3], [-1, -1], [2, 0]]) { px(fx + a, fy + b, "#fff6c0"); px(fx + a, fy + b + 1, "#c87a14"); }
  arc(fx - 4, fy - 3, 4, 4, 3.5, 4.6, "#ffa090");
  twinkle(f, 6, 48 + sw(30), 30, "#c8f4a0");
  twinkle(f, 30, 17, 22, "#c8f4a0");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_hanging_flower_basket_16bit;
}
]);
