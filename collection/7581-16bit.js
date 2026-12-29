window.pixelBatch("7581-16bit",[
function(){
const electric_matcha_whisk_16bit = (() => {
  // 茶筅がくるくる回る電動抹茶点て機　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const MAT = ["#163a14", "#24591a", "#3a7a22", "#5b9c2c", "#8fc444", "#c4e474"];
  const BODY = ["#b4b8d4", "#d8dcf0", "#f4f4ff", "#fffefd"];
  const LEAF = ["#3c6a24", "#5e9434", "#8cc04a", "#b8e070", "#e0f8a4"];
  const BAM = ["#7a4a18", "#b07c2c", "#dcae50", "#f8da88"];
  function art(t) {
    const hum = t % 4 < 2 ? 0 : 1;
    const ph = (t % 12) / 12 * Math.PI * 2;
    const foam = 2 + 2 * (0.5 - 0.5 * Math.cos(t / 48 * Math.PI * 2));
    const top = 45 - foam;
    // カップの奥と抹茶
    part(() => {
      for (let y = 33; y <= 61; y++) {
        const hw = y < 52 ? 19 - (y - 33) * 0.08 : 17.5 - Math.pow((y - 52) / 9, 2) * 7;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw, lit = Math.max(0, Math.cos((u + 0.35) * 1.25));
          const surf = top + wave(t, 12, x * 0.4) * 1.1;
          let c;
          if (y < surf) c = (x + y) % 2 && u > 0.6 ? "#b8d8e8" : pick(["#c2dce8", "#dcf0f6", "#f0fbff"], lit, x, y, 0.5);
          else if (y < surf + foam + 1) c = pick(MAT.slice(3), lit * 0.8 + (((x * 5 + y * 3 + (t >> 1)) % 7) < 2 ? 0.3 : 0), x, y, 0.8);
          else {
            const swirl = Math.sin(x * 0.35 + (y - 45) * 0.6 - ph * 2) > 0.75 ? 0.25 : 0;
            c = pick(MAT, lit * 0.62 + swirl, x, y, 0.6);
          }
          if (y > 58) c = pick(["#8fb4c8", "#b8d8e8", "#e4f6fa"], lit, x, y, 0.5);
          px(x, y, c);
        }
      }
    });
    // 回る茶筅
    const tines = [];
    for (let k = 0; k < 7; k++) {
      const a = ph + k * Math.PI * 2 / 7;
      tines.push([Math.cos(a) * 9, Math.sin(a)]);
    }
    tines.sort((a, b) => a[1] - b[1]);
    part(() => {
      for (const [dx, z] of tines) {
        const c = z > 0.3 ? BAM[3] : z > -0.3 ? BAM[2] : BAM[1];
        path(bez([34 + hum, 30], [34 + dx * 1.5, 36], [34 + dx, top + 2 + z * 2], 10), c);
      }
      cap(34 + hum, 24, 34 + hum, 31, 3, 3.5, BAM);
      line(31 + hum, 29, 37 + hum, 29, "#4a2c10");
    }, "#4a2c10");
    // 泡の盛り上がり
    part(() => {
      for (let i = 0; i < 11; i++) {
        const x = 19 + i * 3, r = 1.2 + ((i * 3) % 4) * 0.35;
        const y = top + 1 - foam * 0.4 * Math.sin(i / 10 * Math.PI) + wave(t, 12, i * 1.9) * 0.9;
        oval(x, y, r + 0.5, r, ball(x, y, r + 1.5, r + 1, ["#5b9c2c", "#8fc444", "#c4e474", "#eefcc0"]));
      }
    }, "#2c6018");
    // 本体
    part(() => {
      poly([[24 + hum, 5], [44 + hum, 5], [47 + hum, 9], [46 + hum, 20], [42 + hum, 25], [26 + hum, 25], [22 + hum, 20], [21 + hum, 9]], tube(20 + hum, 48 + hum, BODY));
      poly([[21 + hum, 14], [47 + hum, 14], [46 + hum, 21], [22 + hum, 21]], tube(20 + hum, 48 + hum, LEAF));
      line(25 + hum, 25, 43 + hum, 25, "#8c8cae");
    });
    oval(34 + hum, 10, 3, 2, ball(34 + hum, 10, 4, 3, ["#c23838", "#ef5a44", "#ff9c80"])); px(33 + hum, 9, W);
    line(24 + hum, 8, 25 + hum, 18, W);
    oval(38 + hum, 17, 2, 1, LEAF[4]); line(31 + hum, 18, 36 + hum, 16, LEAF[4]);
    // カップのふちと反射
    part(() => { line(15, 33, 17, 33, "#e4f6fa", 2); line(50, 33, 52, 33, "#e4f6fa", 2); }, K);
    line(17, 35, 18, 52, glassy(W, 0.75), 2);
    line(50, 37, 49, 50, glassy(W, 0.5));
    // 回転の風
    const s = (t % 12) / 12;
    for (const [dx, dir] of [[-18, -1], [18, 1]]) {
      part(() => path(bez([34 + dx * 0.55, 27], [34 + dx + dir * 2, 27 + s * 3], [34 + dx * 0.7, 31], 8), W), "#8a80a8");
    }
    twinkle(t, 14, 13, 14, "#c4e474", 3);
    twinkle(t, 36, 55, 20, "#c4e474", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_matcha_whisk_16bit;
},
function(){
const music_page_clip_clear_16bit = (() => {
  // 透明な幅広クリップで楽譜を挟む文具　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const PAGE = ["#d8ccb0", "#eee4cc", "#fbf5e2", "#fffdf4"];
  const ACR = ["#2f6f9c", "#54a0c8", "#86cbe6", "#b8e8f6", "#e8fcff"];
  const STEEL = ["#585c78", "#8c90ac", "#c4c8dc", "#f4f6ff"];
  function sheet() {
    part(() => {
      poly([[14, 6], [50, 6], [56, 12], [56, 62], [14, 62]], lin(14, 6, 56, 66, [PAGE[3], PAGE[2], PAGE[2], PAGE[1]]));
    });
    part(() => { poly([[50, 6], [56, 12], [50, 12]], PAGE[0]); });
    [10, 23, 36, 49].forEach((top, s) => {
      for (let i = 0; i < 4; i++) line(18, top + i * 2 + 1, 52, top + i * 2 + 1, "#a8a2b8");
      [[25, 6], [32, 2], [39, 4], [46, 0]].forEach(([x, o], k) => {
        const y = top + ((s + k) % 2 ? o : 6 - o) + 1;
        rect(x - 1, y, 3, 2, K); line(x + 2, y - 5, x + 2, y, K);
        if (k === s) line(x + 2, y - 5, x + 4, y - 3, K);
      });
      line(19, top, 19, top + 8, "#453049"); px(20, top + 1, "#453049"); rect(18, top + 4, 3, 2, "#453049");
    });
  }
  // s=-1 が上の挟み板、1 が下の挟み板。o は開き幅
  function jaw(s, o, sheen) {
    const Y = v => 34 + s * (v + o);
    const shape = [[5, Y(2)], [63, Y(2)], [63, Y(11)], [57, Y(16)], [11, Y(16)], [5, Y(11)]];
    part(() => poly(shape, glassy(s < 0 ? ACR[3] : ACR[2], 0.6)), ACR[0]);
    // 挟み口の厚み
    for (let x = 6; x <= 62; x++) {
      px(x, Y(2), ACR[1]); px(x, Y(3), ACR[1]); px(x, Y(4), ACR[4]);
      if (x % 4 < 2) px(x, Y(1), ACR[0]);
    }
    line(12, Y(15), 56, Y(15), s < 0 ? ACR[4] : ACR[1]);
    line(6, Y(5), 6, Y(10), ACR[4]); line(62, Y(5), 62, Y(10), ACR[1]);
    // つまみ穴
    oval(34, Y(11), 7, 2, glassy(ACR[1], 0.65));
    line(29, Y(11) - s * 2, 39, Y(11) - s * 2, ACR[4]);
    // 斜めに走る光沢
    for (const [off, w] of [[0, 4], [7, 2]]) {
      const top = Math.min(Y(5), Y(14)), bot = Math.max(Y(5), Y(14));
      for (let y = top; y <= bot; y++) {
        for (let i = 0; i < w; i++) {
          const x = Math.round(sheen + off + i + (34 - y) * 0.7);
          if (x > 7 && x < 61) px(x, y, glassy(W, 0.82));
        }
      }
    }
  }
  function art(t) {
    sheet();
    const open = t < 6 ? 0 : t < 12 ? (t - 6) / 6 : t < 26 ? 1 : t < 29 ? 1 - (t - 26) / 3 : 0;
    const o = Math.round(open * 7) + (t === 30 ? 1 : 0);
    const sheen = ((t * 2) % 96) - 14;
    jaw(-1, o, sheen);
    jaw(1, o, sheen);
    // 両端の金属ばね
    for (const x of [9, 59]) {
      part(() => {
        cap(x, 34 - o - 4, x, 34 + o + 4, 1.4, 1.4, STEEL);
        for (const y of [34 - o - 5, 34 + o + 5]) oval(x, y, 3, 3, ball(x, y, 4, 4, STEEL));
      });
      for (let y = 34 - o - 1; y <= 34 + o + 1; y += 3) line(x - 2, y, x + 2, y + 1, STEEL[1]);
      px(x, 34 - o - 5, K); px(x, 34 + o + 5, K);
    }
    if (t >= 29 && t < 34) {
      const r = t - 29;
      part(() => {
        for (const s of [-1, 1]) { line(8 - (r >> 1), 34 + s * (16 + r), 11 - (r >> 1), 34 + s * (20 + r), "#ffe45c"); line(60 + (r >> 1), 34 + s * (16 + r), 57 + (r >> 1), 34 + s * (20 + r), "#ffe45c"); }
      });
    }
    twinkle(t, 16, 59, 9, "#86cbe6", 3);
    twinkle(t, 40, 9, 58, "#86cbe6", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return music_page_clip_clear_16bit;
},
function(){
const butler_tray_table_16bit = (() => {
  // 取っ手盆が外せる優雅な執事トレイ台　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed = 0) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8;
        px(sx, y - k, "#f4f6ff");
        if (k < h - 4) px(sx + 1, y - k, "#d8dcf2");
      }
    }, "#9a90b8");
  }

  const WOOD = ["#2e0e0c", "#511c12", "#7a2e18", "#a34620", "#cc6a2e", "#eea05a"];
  const BRASS = ["#8a5a14", "#c48e24", "#f0c448", "#fff0a0"];
  function leg(x0, y0, x1, y1, ramp) {
    part(() => { cap(x0, y0, x1, y1, 2, 1.6, ramp); oval(x1, y1 + 1, 2, 1, BRASS[2]); });
  }
  function art(t) {
    const lift = Math.round(5 * pulse(t, 6, 15, 27, 34)) - (t === 36 ? 1 : 0);
    // 奥の脚・手前の脚
    leg(19, 41, 47, 57, WOOD.slice(0, 4)); leg(49, 41, 21, 57, WOOD.slice(0, 4));
    part(() => { rect(23, 54, 22, 2, WOOD[2]); });
    leg(13, 45, 49, 62, WOOD.slice(1)); leg(55, 45, 19, 62, WOOD.slice(1));
    oval(34, 55, 2, 2, ball(34, 55, 3, 3, BRASS)); px(33, 54, W);
    // 受け枠
    part(() => {
      poly([[12, 44], [56, 44], [55, 48], [13, 48]], lin(12, 43, 12, 49, [WOOD[4], WOOD[3], WOOD[2]]));
      line(16, 45, 52, 45, WOOD[5]);
    });
    warp = (x, y) => [x, y - lift];
    // トレイの奥の壁
    part(() => {
      poly([[13, 27], [55, 27], [55, 33], [13, 33]], lin(13, 26, 13, 34, [WOOD[4], WOOD[3], WOOD[2]]));
      line(14, 27, 54, 27, WOOD[5]);
    });
    // 底板
    part(() => {
      poly([[11, 32], [57, 32], [62, 42], [6, 42]], lin(10, 30, 55, 45, [WOOD[4], WOOD[3], WOOD[3], WOOD[2]]));
    });
    for (const y of [35, 38]) line(16, y, 52, y, (x) => (x % 7 < 5 ? WOOD[2] : null));
    // 急須と湯のみ
    part(() => {
      oval(29, 33, 8, 7, ball(29, 33, 9, 8, ["#8c92b8", "#c4c8e4", "#eceefc", "#ffffff"]));
      cap(36, 33, 42, 28, 1.8, 1, ["#c4c8e4", "#eceefc", "#ffffff"]);
      ring(20, 33, 4, 4, 2, "#c4c8e4");
      oval(29, 26, 5, 1.5, "#eceefc"); oval(29, 24, 1.5, 1.5, BRASS[2]);
    });
    line(22, 34, 36, 34, "#2a62a8"); px(26, 36, "#4a8ad0"); px(29, 37, "#2a62a8"); px(32, 36, "#4a8ad0"); px(25, 30, W); px(26, 29, W);
    part(() => {
      oval(46, 39, 8, 2.5, "#c4c8e4");
      poly([[41, 31], [51, 31], [49, 38], [43, 38]], tube(41, 51, ["#8c92b8", "#c4c8e4", "#eceefc", "#ffffff"]));
      ring(52, 34, 2.5, 2.5, 1, "#eceefc");
      oval(46, 31, 5, 1.5, "#b8661c");
    });
    line(43, 34, 49, 34, "#2a62a8");
    // 持ち手穴のある両端の壁
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      part(() => {
        poly([[X(21), 27], [X(24), 25], [X(28), 30], [X(29), 42], [X(27), 43]], lin(X(20), 24, X(30), 44, s < 0 ? [WOOD[5], WOOD[4], WOOD[3]] : [WOOD[4], WOOD[3], WOOD[2]]));
        cap(X(23), 26, X(28), 34, 1.2, 1.2, WOOD.slice(2));
      });
      cap(X(24), 30, X(26), 35, 1.2, 1.2, "#1c0808");
    }
    // 手前の縁
    part(() => {
      poly([[6, 40], [62, 40], [61, 45], [7, 45]], lin(6, 39, 6, 46, [WOOD[5], WOOD[4], WOOD[3], WOOD[2]]));
      line(10, 43, 58, 43, BRASS[1]);
    });
    for (const x of [8, 60]) { px(x, 42, BRASS[3]); px(x, 43, BRASS[2]); }
    warp = null;
    steam(46, 26 - lift, 14, t, 1);
    steam(43, 24 - lift, 9, t, 3);
    if (t >= 34 && t < 40) {
      const r = t - 34;
      part(() => { for (const s of [-1, 1]) { rect(34 + s * (23 + r), 47 - (r >> 1), 2, 2, W); px(34 + s * (20 + r), 50, W); } }, "#8a80a8");
    }
    twinkle(t, 18, 11, 20, "#fff0a0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return butler_tray_table_16bit;
},
function(){
const cable_tester_rj45_16bit = (() => {
  // 緑ランプが順に流れるLANケーブル検査器　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const CASE = ["#23263a", "#383c54", "#525872", "#747a96", "#9ca2bc"];
  const BLUE = ["#12427a", "#1c68b8", "#3a98e4", "#8ad0ff"];
  function body(x0, x1, y0, y1) {
    part(() => {
      poly([[x0 + 3, y0], [x1 - 3, y0], [x1, y0 + 3], [x1, y1 - 3], [x1 - 3, y1], [x0 + 3, y1], [x0, y1 - 3], [x0, y0 + 3]], tube(x0, x1, CASE.slice(1)));
    });
    line(x0 + 3, y0 + 1, x1 - 4, y0 + 1, CASE[4]);
    line(x0 + 1, y0 + 3, x0 + 1, y1 - 4, CASE[3]);
    line(x1 - 1, y0 + 3, x1 - 1, y1 - 4, CASE[0]);
    line(x0 + 3, y1 - 1, x1 - 4, y1 - 1, CASE[0]);
  }
  function lamps(cx, on) {
    part(() => rect(cx - 4, 18, 9, 41, CASE[0]), CASE[3]);
    for (let i = 0; i < 8; i++) {
      const y = 21 + i * 5;
      if (i === on) {
        ring(cx, y, 4, 3, 2, (x, j) => ((x + j) % 2 ? "#3cd85a" : "#168a38"));
        oval(cx, y, 2, 2, ball(cx, y, 3, 3, ["#3cd85a", "#8cff8c", "#e8ffd8"])); px(cx - 1, y - 1, W);
      } else {
        const fade = i === (on + 7) % 8;
        oval(cx, y, 1.6, 1.6, fade ? "#22984a" : "#14482c");
        px(cx - 1, y - 1, fade ? "#6ce080" : "#2e7c4a");
      }
    }
  }
  function plug(x) {
    part(() => {
      rect(x - 4, 9, 9, 6, "#c4dcec");
      for (let i = -3; i <= 3; i += 2) rect(x + i, 9, 1, 3, "#e8b830");
      rect(x - 3, 13, 7, 1, "#8cb0c8");
    });
    part(() => { rect(x - 3, 5, 7, 4, BLUE[1]); line(x - 2, 5, x - 2, 8, BLUE[2]); });
  }
  function art(t) {
    const on = Math.floor(t / 6) % 8;
    // ケーブル
    const pts = bez([18, 7], [18, 4], [32, 5], 10).concat(bez([32, 5], [50, 5], [50, 9], 10));
    part(() => {
      path(pts, BLUE[1], 3);
    });
    path(pts, BLUE[2]);
    const f = Math.floor((t % 24) / 24 * (pts.length - 2));
    line(pts[f][0], pts[f][1], pts[f + 1][0], pts[f + 1][1], BLUE[3], 2);
    body(7, 33, 15, 61);
    body(39, 61, 15, 61);
    plug(18); plug(50);
    lamps(20, on);
    lamps(50, on);
    // 電源スイッチと通信灯
    part(() => rect(27, 22, 4, 10, "#16182a"), CASE[4]);
    rect(27, 22 + (t % 48 < 44 ? 0 : 1), 4, 4, "#f0a830"); line(27, 22, 30, 22, "#ffe08a");
    oval(29, 39, 1.6, 1.6, t % 12 < 6 ? "#ff9c32" : "#7a3c10"); px(28, 38, "#ffdc90");
    for (let y = 46; y <= 54; y += 3) line(27, y, 31, y, CASE[0]);
    for (let y = 46; y <= 54; y += 3) line(27, y + 1, 31, y + 1, CASE[4]);
    for (const [x, y] of [[10, 18], [10, 58], [42, 18], [42, 58], [30, 58], [58, 58], [58, 18]]) { px(x, y, CASE[4]); px(x + 1, y + 1, CASE[0]); }
    for (let y = 24; y <= 52; y += 4) { line(9, y, 12, y, CASE[0]); line(56, y, 59, y, CASE[0]); }
    twinkle(t, 30, 35, 34, "#8cff8c", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cable_tester_rj45_16bit;
},
function(){
const polarizing_sugar_tube_16bit = (() => {
  // 砂糖水で偏光の色が変わる旋光性実験管　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const HUE = ["#1c4cc0", "#1e78d8", "#22a8d0", "#2cc4a0", "#74cc54", "#c8d030", "#f4bc1c", "#f89a14"];
  const WOOD = ["#3e1c12", "#6a321a", "#985028", "#c4763a", "#e8a860"];
  const DARK = ["#1c1a30", "#34304c", "#55506e", "#807a98", "#b4aecc"];
  function art(t) {
    const turn = t / 48 * Math.PI * 2;
    const mix = 0.5 - 0.5 * Math.cos(turn);
    const hi = v => HUE[Math.max(0, Math.min(7, Math.round(v)))];
    // 台座
    part(() => {
      poly([[5, 53], [63, 53], [63, 57], [5, 57]], lin(5, 52, 5, 58, [WOOD[4], WOOD[3]]));
      poly([[5, 57], [63, 57], [61, 62], [7, 62]], lin(5, 56, 5, 63, [WOOD[2], WOOD[1]]));
      for (let x = 12; x < 58; x += 5) line(x, 54, x, 56, WOOD[1]);
    });
    // 奥の偏光板
    part(() => { rect(9, 44, 4, 10, DARK[3]); });
    part(() => {
      oval(11, 31, 6, 16, tube(5, 17, DARK.slice(1)));
      oval(11, 31, 4, 13, "#3a4a70");
      for (let k = -10; k <= 10; k += 4) line(8, 31 + k, 14, 31 + k, "#56709c");
    });
    line(9, 22, 9, 30, "#b8d0f0");
    // 支え
    part(() => { for (const x of [22, 41]) poly([[x - 2, 39], [x + 2, 39], [x + 3, 54], [x - 3, 54]], tube(x - 3, x + 4, DARK)); });
    // 光と水溶液の管
    part(() => {
      for (let y = 24; y <= 41; y++) {
        const v = (y - 32.5) / 8.5;
        for (let x = 17; x <= 49; x++) {
          const col = mix * 6 + (x - 17) / 32 * 1.6 - 0.3 + (bayer(x, y) - 0.5) * 0.9;
          let c = hi(col);
          if (v < -0.55 && v > -0.85) c = hi(col + 1) === c ? "#fff4b0" : hi(col + 1);
          if (v > 0.55) c = hi(col - 1);
          px(x, y, c);
        }
      }
    });
    line(20, 26, 44, 26, glassy(W, 0.75));
    line(22, 27, 30, 27, glassy(W, 0.5));
    line(20, 39, 46, 39, glassy(W, 0.3));
    for (const [x, o] of [[24, 0], [31, 19], [37, 8], [44, 33]]) {
      const y = 37 - (((t + o) % 48) >> 2);
      px(x, y, W); px(x + 1, y + 1, "#d8f4ff");
    }
    part(() => {
      for (const x of [16, 46]) rect(x, 22, 5, 22, tube(x, x + 5, ["#8890b0", "#b8c4dc", "#e8f0fc", "#ffffff"]));
      rect(30, 21, 6, 3, "#e8f0fc");
    });
    // 手前の回る偏光枠
    part(() => {
      ring(54, 32, 9, 20, 4, tube(45, 63, DARK.slice(1)));
    });
    const inner = (x, y) => {
      const u = (x - 54) * Math.cos(turn) + (y - 32) * 0.45 * Math.sin(turn);
      return ((Math.round(u) % 4) + 4) % 4 < 1 ? glassy("#2a2050", 0.55)(x, y) : glassy(hi(mix * 7), 0.45)(x, y);
    };
    oval(54, 32, 5, 16, inner);
    // 目盛りとつまみ
    for (let k = 0; k < 8; k++) {
      const a = turn + k * Math.PI / 4;
      px(54 + Math.cos(a) * 6.7, 32 + Math.sin(a) * 17.6, k % 2 ? DARK[4] : W);
    }
    const hx = 54 + Math.cos(turn - 1.2) * 7, hy = 32 + Math.sin(turn - 1.2) * 18.5;
    part(() => oval(hx, hy, 2.4, 2.4, ball(hx, hy, 3.4, 3.4, ["#8a1c20", "#d0302f", "#ff7a5c", "#ffd0b8"])));
    part(() => rect(52, 51, 5, 3, DARK[3]));
    twinkle(t, 2, 24, 14, "#8ad0ff", 3);
    twinkle(t, 26, 39, 13, "#ffe45c", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return polarizing_sugar_tube_16bit;
},
function(){
const person_ship_in_bottle_maker_16bit = (() => {
  // 細いピンセットで瓶に帆船を組む老船大工　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const SKIN = ["#c87a5c", "#eaa47c", "#ffc9a2", "#ffe4c8"];
  const HAIR = ["#a8a4c0", "#d4d2e4", "#f4f2fc", "#ffffff"];
  const SHIRT = ["#163052", "#24487a", "#3666a4", "#5a90c8"];
  const APRON = ["#5a2c16", "#84461e", "#ae662c", "#d48e44"];
  const WOOD = ["#3e1c12", "#6a321a", "#985028", "#c4763a", "#e8a860"];
  const GLASS = "#c8f0f4";
  function man(nod, hand) {
    // 体
    part(() => {
      poly([[6, 36], [10, 30], [22, 30], [27, 37], [28, 55], [6, 55]], tube(3, 30, SHIRT));
    });
    part(() => {
      poly([[10, 37], [22, 37], [24, 55], [8, 55]], tube(7, 26, APRON));
      line(10, 37, 11, 31, APRON[2]); line(22, 37, 21, 31, APRON[2]);
    });
    line(12, 45, 20, 45, APRON[0]); px(16, 40, "#f0c448");
    // 頭
    part(() => { oval(16, 19 + nod, 9, 10, ball(16, 19 + nod, 11, 12, SKIN)); oval(7, 21 + nod, 2, 3, SKIN[2]); });
    part(() => {
      oval(8, 16 + nod, 3, 5, ball(8, 15 + nod, 5, 7, HAIR));
      oval(11, 11 + nod, 4, 3, ball(11, 10 + nod, 6, 5, HAIR));
      oval(25, 17 + nod, 1.5, 3, HAIR[1]);
    });
    // 白ひげと口ひげ
    part(() => {
      poly([[9, 23 + nod], [14, 25 + nod], [23, 24 + nod], [26, 23 + nod], [25, 30 + nod], [21, 35 + nod], [18, 34 + nod], [15, 36 + nod], [11, 32 + nod]], ball(17, 27 + nod, 12, 12, HAIR));
    });
    for (const [x, y] of [[13, 29], [17, 31], [21, 29]]) line(x, y + nod, x + 1, y + 2 + nod, HAIR[0]);
    part(() => { oval(17, 25 + nod, 3, 1.6, HAIR[2]); oval(23, 25 + nod, 3, 1.6, HAIR[3]); });
    part(() => oval(21, 22 + nod, 2, 2, ball(21, 22 + nod, 3, 3, ["#d8705c", "#f09478", "#ffc0a0"])));
    // 丸眼鏡
    for (const x of [15, 24]) {
      oval(x, 18 + nod, 2.6, 2.6, "#d8f4ff");
      ring(x, 18 + nod, 3.4, 3.4, 1, "#7a4a10");
      rect(x, 18 + nod, 2, 2, K); px(x - 1, 17 + nod, W);
    }
    line(18, 17 + nod, 21, 17 + nod, "#7a4a10"); line(8, 18 + nod, 11, 17 + nod, "#7a4a10");
    line(12, 13 + nod, 17, 13 + nod, HAIR[2]); line(22, 13 + nod, 26, 14 + nod, HAIR[2]);
  }
  function art(t) {
    const pull = t < 8 ? 0 : t < 24 ? (t - 8) / 16 : t < 38 ? 1 : 1 - (t - 38) / 10;
    const e = pull * pull * (3 - 2 * pull);
    const nod = t >= 24 && t < 36 ? 1 : 0;
    man(nod, e);
    // 机
    part(() => {
      rect(6, 54, 57, 4, lin(3, 53, 3, 58, [WOOD[4], WOOD[3], WOOD[2]]));
      rect(8, 58, 53, 3, WOOD[1]);
      rect(9, 61, 4, 2, WOOD[1]); rect(55, 61, 4, 2, WOOD[1]);
    });
    for (let x = 9; x < 60; x += 13) line(x, 55, x + 6, 55, WOOD[2]);
    // 瓶の台
    part(() => { for (const x of [40, 56]) poly([[x - 4, 50], [x + 4, 50], [x + 5, 54], [x - 5, 54]], WOOD[2]); });
    const shape = () => {
      rect(32, 40, 6, 7, GLASS);
      poly([[37, 40], [43, 33], [59, 33], [62, 37], [62, 49], [59, 52], [43, 52], [37, 47]], GLASS);
    };
    part(shape, "#3c7c98");
    // 瓶の中の海と帆船
    for (let y = 47; y <= 50; y++) {
      for (let x = 41; x <= 60; x++) {
        const crest = y === 47 && ((x + (t >> 2)) % 6) < 3;
        if (y > 47 || crest) px(x, y, crest ? "#8ad8f0" : y === 48 ? "#3aa0d8" : "#1c68b8");
      }
    }
    const h = 0.12 + 0.88 * e;
    const mx = 52, deck = 45;
    const tipx = Math.round(mx - (1 - h) * 9), tipy = Math.round(deck - 3 - h * 8);
    line(mx, deck, tipx, tipy, "#6a321a");
    if (e > 0.15) {
      const q = (u, v) => [mx + (tipx - mx) * u + v, deck + (tipy - deck) * u];
      part(() => {
        poly([q(0.95, 1), q(0.9, 7 * e), q(0.3, 8 * e), q(0.2, 1)], [W, "#fffefd"][0]);
        poly([q(0.9, -1), q(0.3, -7 * e), q(0.2, -1)], "#e8e4d4");
      }, "#8a7c70");
      line(mx + 2, Math.round(deck - 6 * h), mx + 6, Math.round(deck - 6 * h), "#e8c888");
      rect(tipx - 3, tipy - 1, 3, 2, "#e0343c");
    }
    part(() => {
      poly([[43, 44], [59, 44], [62, 42], [59, 48], [46, 48]], lin(43, 43, 43, 49, [WOOD[3], WOOD[2], WOOD[1]]));
    });
    line(45, 45, 58, 45, "#e0343c"); px(49, 46, "#f0c448"); px(54, 46, "#f0c448");
    // 瓶の反射と口
    line(44, 35, 57, 35, glassy(W, 0.75)); line(58, 35, 60, 36, glassy(W, 0.75));
    line(43, 37, 41, 39, glassy(W, 0.6)); line(46, 51, 59, 51, glassy(W, 0.35));
    line(60, 39, 60, 47, glassy("#3c7c98", 0.45));
    part(() => rect(31, 39, 2, 9, "#a4dce8"), "#3c7c98");
    // ピンセットと両手
    const hx = 29 - Math.round(e * 4), hy = 41 - nod;
    line(hx, hy - 1, mx - Math.round((1 - h) * 9) - 3, Math.max(37, tipy + 2), "#8c90ac");
    line(hx, hy + 2, mx - Math.round((1 - h) * 9) - 3, Math.max(38, tipy + 3), "#d8dcec");
    part(() => {
      cap(9, 38, 15, 48, 3, 3, SHIRT);
      cap(15, 48, hx - 3, hy + 3, 3, 2.4, SHIRT);
    });
    part(() => { oval(hx, hy + 1, 3, 3, ball(hx, hy + 1, 4, 4, SKIN)); });
    line(hx - 1, hy + 2, hx + 2, hy + 2, SKIN[0]);
    if (e > 0.95) twinkle(t, 25, 58, 26, "#ffe45c", 3);
    twinkle(t, 40, 45, 27, "#8ad8f0", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_ship_in_bottle_maker_16bit;
},
function(){
const egg_separator_chick_16bit = (() => {
  // 卵黄だけを残す可愛いひよこ型の白身分け器　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const YEL = ["#a85c0c", "#d88c10", "#f8bc1c", "#ffd840", "#fff080", "#fffbcc"];
  const YOLK = ["#b8480a", "#e87410", "#ff9c18", "#ffc434", "#ffe880"];
  const WHITE = ["#b8ccd4", "#dceaea", "#f2f8ee", "#ffffff"];
  const BLUE = ["#2c608c", "#4c90bc", "#8cc8e4", "#d4f4fc"];
  function art(t) {
    const lean = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 34 ? 1 : t < 44 ? 1 - (t - 34) / 10 : 0;
    // 受け皿
    part(() => { poly([[40, 56], [62, 56], [58, 63], [44, 63]], tube(40, 62, BLUE)); });
    part(() => {
      oval(51, 56, 11, 2.5, BLUE[3]);
      oval(51, 57, 8.5, 1.5, WHITE[1]);
      const w = (t + 6) % 24;
      if (w < 8) ring(51, 57, 2 + w * 0.8, 1 + w * 0.15, 1, WHITE[3]);
    }, BLUE[0]);
    line(44, 59, 46, 61, BLUE[3]);
    // ひよこの器
    warp = (x, y) => [x, y + (x - 26) * lean * 0.14];
    part(() => { oval(18, 54, 4, 2, "#ff9c32"); oval(32, 54, 4, 2, "#ff9c32"); });
    part(() => {
      oval(25, 39, 18, 14, ball(23, 36, 21, 18, YEL));
      poly([[9, 35], [6, 29], [6, 39], [10, 42]], YEL[2]);
    });
    part(() => { oval(25, 29, 17, 6, ball(21, 27, 22, 10, YEL.slice(1))); });
    part(() => { oval(25, 29, 14, 4, lin(12, 25, 38, 34, [YEL[1], YEL[2], YEL[3]])); }, YEL[0]);
    // 中の卵白と黄身
    oval(25, 30, 12, 3, WHITE[1]);
    oval(27, 30, 8, 2, WHITE[2]);
    const jig = t % 12 < 6 ? 0 : 1;
    part(() => { oval(23, 25 + jig * 0.5, 8, 6 - jig * 0.5, ball(22, 24, 10, 9, YOLK)); }, "#8a3408");
    rect(19, 22 + jig, 3, 2, "#fff6c0"); px(23, 21 + jig, "#fff6c0");
    // 翼
    part(() => { poly([[9, 39], [15, 38], [21, 42], [20, 45], [16, 45], [17, 48], [11, 45]], lin(11, 38, 24, 48, [YEL[4], YEL[3], YEL[2], YEL[1]])); }, YEL[0]);
    // 顔
    const blink = t >= 38 && t < 41;
    for (const x of [28, 39]) {
      if (blink) line(x - 1, 39, x + 1, 39, K);
      else { rect(x - 1, 36, 4, 6, K); rect(x - 1, 37, 2, 2, W); px(x + 1, 40, "#ffd840"); }
    }
    oval(23, 43, 2, 1, "#ff8fa8"); oval(45, 41, 1, 1, "#ff8fa8");
    // くちばし（注ぎ口）
    part(() => {
      poly([[29, 45], [35, 43], [49, 44], [46, 47], [33, 47]], lin(30, 43, 33, 48, ["#ffd070", "#ffa830", "#f47a18"]));
      poly([[32, 48], [45, 48], [39, 52], [33, 51]], "#e8661c");
    }, "#7a2e08");
    line(33, 44, 44, 44, "#ffe4a0");
    warp = null;
    // 垂れる卵白
    const bx = 47, by = Math.round(46 + 21 * lean * 0.14);
    const len = Math.round(2 + 6 * lean);
    part(() => {
      for (let y = by; y <= by + len; y++) {
        const x = bx + Math.round(wave(y - t, 12) * 0.7 * (y - by) / 10);
        px(x, y, WHITE[2]); if (y < by + 3 || y > by + len - 3) px(x + 1, y, WHITE[0]);
      }
      oval(bx + Math.round(wave(by + len - t, 12) * 0.7 * len / 10), by + len, 1.8, 2.2, ball(bx, by + len, 3, 3, WHITE.slice(1)));
    }, "#6c8c9c");
    const d = (t + 3) % 12;
    if (lean > 0.6 && d < 3) {
      part(() => oval(bx, by + len + 2 + d, 1.2, 1.6, WHITE[2]), "#6c8c9c");
    }
    px(bx, by + 1, W);
    twinkle(t, 2, 10, 17, "#ffe45c", 3);
    twinkle(t, 20, 50, 24, "#ffe45c", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return egg_separator_chick_16bit;
},
function(){
const cast_iron_tree_grate_16bit = (() => {
  // 街路樹の根元を囲む装飾模様の鉄格子枠　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function bake(draw) {
    main.fill(0);
    draw();
    return main.slice();
  }

  const IRON = ["#14121e", "#262434", "#3e3c52", "#5c5a74", "#8a88a4", "#c0c0d8"];
  const LEAF = ["#1c4a24", "#2e7030", "#4c9a36", "#7cc440", "#b4e45c", "#e4fc98"];
  const BARK = ["#3c2014", "#64381c", "#92582a", "#bc8040"];
  const CY = 48;
  function polar(x, y) {
    const u = (x - 34) / 29, v = (y - CY) / 12;
    return [Math.sqrt(u * u + v * v), Math.atan2(v, u)];
  }
  function grateBase() {
    // 鉄格子の厚み
    part(() => { oval(34, CY + 3, 29, 12, tube(5, 63, IRON.slice(0, 4))); oval(34, CY, 29, 12, IRON[2]); });
    for (let y = CY - 14; y <= CY + 14; y++) {
      for (let x = 4; x <= 64; x++) {
        const [r, a] = polar(x, y);
        if (r > 1.01) continue;
        const k = a / (Math.PI * 2) * 12;
        const f = k - Math.floor(k);
        const lit = (x - 34) / 29 + (y - CY) / 13 < -0.3 ? 1 : 0;
        let c = null;
        if (r > 0.87) c = r > 0.94 ? IRON[3 + lit] : IRON[2 + lit];
        else if (r < 0.36) c = r < 0.27 ? "#4a2a18" : IRON[3 + lit];
        else {
          // 放射状の桟と唐草の渦
          const spoke = Math.abs(f - 0.5) > 0.41;
          const du = (f - 0.5) * r * 3.4, dv = (r - 0.62) * 4.2;
          const d = Math.sqrt(du * du + dv * dv);
          const curl = (d > 0.55 && d < 0.95 && !(du > 0 && dv > 0.2)) || d < 0.22;
          const rim = Math.abs(r - 0.77) < 0.03;
          if (spoke || curl || rim) c = IRON[3 + lit];
          else c = "#24140e";
        }
        px(x, y, c);
      }
    }
    ring(34, CY, 29, 12, 1, (x, y) => (y < CY ? IRON[5] : IRON[1]));
    ring(34, CY, 25, 10, 1, IRON[1]);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      px(34 + Math.cos(a) * 27, CY + Math.sin(a) * 11, IRON[5]);
    }
    // 穴の土
    oval(34, CY, 7, 3, "#3c2014");
    for (const [x, y] of [[29, 49], [32, 51], [39, 50], [37, 47], [30, 47]]) px(x, y, "#92582a");
  }
  const BASE = bake(grateBase);
  function art(t) {
    main.set(BASE);
    const s = wave(t, 48);
    // 木漏れ日
    for (const [x, y, r, p] of [[17, 47, 4, 0], [25, 56, 3, 2], [47, 54, 5, 4], [54, 45, 3, 1], [43, 58, 2, 5], [13, 53, 2, 3]]) {
      const ox = Math.round(wave(t, 48, p) * 2), oy = Math.round(wave(t, 24, p) * 0.8);
      const size = r + wave(t, 16, p * 2) * 0.8;
      oval(x + ox, y + oy, size, size * 0.55, (i, j) => {
        const v = main[j * N + i];
        if (!v || polar(i, j)[0] > 0.98) return null;
        return glassy("#ffe890", 0.5)(i, j);
      });
    }
    const sway = y => Math.round(s * (50 - y) / 20);
    // 幹
    part(() => {
      cap(34, 50, 34 + sway(36), 36, 2.6, 1.8, BARK);
      cap(34 + sway(36), 36, 34 + sway(22), 22, 1.8, 1, BARK);
      cap(34 + sway(36), 37, 26 + sway(26), 27, 1.2, 0.8, BARK);
      cap(34 + sway(34), 34, 43 + sway(25), 25, 1.2, 0.8, BARK);
      cap(31, 51, 37, 51, 1, 1, BARK);
    });
    line(33, 48, 33 + sway(38), 39, BARK[3]);
    // 葉の茂み
    const clumps = [[22, 23, 9, 7], [46, 22, 9, 7], [34, 27, 8, 5], [29, 14, 10, 8], [41, 13, 9, 7], [35, 19, 9, 7]];
    clumps.forEach(([x, y, rx, ry], i) => {
      const dx = sway(y) + Math.round(wave(t, 24, i * 1.7) * 0.8);
      part(() => {
        oval(x + dx, y, rx, ry, ball(x + dx, y, rx + 1, ry + 1, LEAF, 0.9));
        for (let k = 0; k < 9; k++) {
          const a = k / 9 * Math.PI * 2 + i;
          oval(x + dx + Math.cos(a) * rx, y + Math.sin(a) * ry, 1.6, 1.4, ball(x + dx, y, rx + 2, ry + 2, LEAF, 0.9));
        }
      }, "#12301c");
      for (let k = 0; k < 5; k++) {
        const lx = x + dx + ((k * 7 + i * 3) % (rx * 2 - 3)) - rx + 2, ly = y + ((k * 5 + i) % (ry * 2 - 4)) - ry + 2;
        px(lx, ly, k % 2 ? LEAF[4] : LEAF[1]); px(lx + 1, ly - 1, k % 2 ? LEAF[5] : LEAF[2]);
      }
    });
    // 舞う葉
    for (const [x, o] of [[13, 0], [54, 24]]) {
      const k = (t + o) % 48;
      const lx = x + wave(k, 24) * 3, ly = 28 + k * 0.45;
      part(() => { rect(Math.round(lx), Math.round(ly), 3, 2, LEAF[3]); px(lx, ly, LEAF[5]); }, "#12301c");
    }
    twinkle(t, 9, 48, 52, "#ffe890", 2);
    twinkle(t, 33, 18, 46, "#ffe890", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cast_iron_tree_grate_16bit;
},
function(){
const pingo_ice_mound_16bit = (() => {
  // 凍土の下に氷塊が隆起するツンドラ小山　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const MOSS = ["#3a2410", "#5c3a18", "#865824", "#ac7c30", "#cca648"];
  const SNOW = ["#94a8d4", "#c0d0f0", "#e4eefc", "#ffffff"];
  const ICE = ["#14487c", "#1c6cac", "#2c98d0", "#58c4e8", "#a0e8f8", "#e8ffff"];
  const SOIL = ["#2a1a24", "#46303a", "#64464a", "#84605a"];
  function dome(x) {
    const u = Math.abs(x - 34) / 28;
    return u >= 1 ? 50 : 50 - 35 * Math.pow(1 - u * u, 1.35);
  }
  function art(t) {
    const glow = 0.5 - 0.5 * Math.cos(t / 48 * Math.PI * 4);
    // 断面の地層
    part(() => {
      for (let x = 5; x <= 63; x++) {
        for (let y = 50; y <= 61; y++) {
          if ((x < 8 || x > 60) && y > 58) continue;
          const band = y + Math.round(Math.sin(x * 0.3) * 1.2);
          let c = band < 53 ? SOIL[2] : band < 57 ? SOIL[1] : SOIL[0];
          if ((x * 7 + y * 11) % 23 === 0) c = SOIL[3];
          if (band === 56 && x % 9 < 5) c = "#8cb4d8";
          px(x, y, c);
        }
      }
      for (let x = 6; x <= 62; x++) {
        for (let y = Math.round(dome(x)); y <= 50; y++) {
          const depth = y - dome(x);
          let c = pick(SOIL, 0.85 - depth / 44 - (x - 34) / 90, x, y, 0.8);
          px(x, y, c);
        }
      }
    });
    // 内部の氷塊
    part(() => {
      const p = [[11, 52], [15, 43], [20, 36], [26, 29], [33, 26], [40, 29], [47, 34], [52, 43], [57, 52], [46, 56], [33, 54], [20, 56]];
      poly(p, (x, y) => {
        const l = 0.72 - (x - 20) / 90 - (y - 28) / 60 + glow * 0.13;
        return pick(ICE, l, x, y, 0.7);
      });
    }, "#0c2c54");
    const facets = [[[26, 29], [30, 40], [20, 56]], [[30, 40], [44, 42], [33, 54]], [[33, 26], [30, 40]], [[44, 42], [40, 29]], [[44, 42], [57, 52]], [[15, 43], [30, 40]]];
    facets.forEach((f, i) => path(f, i % 2 ? ICE[4] : ICE[1]));
    line(24, 34, 19, 41, ICE[5]); line(27, 34, 24, 39, ICE[5]); line(46, 45, 50, 50, ICE[4]);
    oval(31, 46, 4 + glow * 3, 3 + glow * 2, glassy(ICE[5], 0.25 + glow * 0.3));
    for (const [x, y, r] of [[37, 37, 1], [24, 49, 1.5], [42, 51, 1], [35, 33, 0.6]]) oval(x, y, r, r, ICE[5]);
    // 苔の表層と雪
    part(() => {
      for (let x = 6; x <= 62; x++) {
        const top = Math.round(dome(x));
        const th = 4 + ((x * 5) % 7 > 3 ? 1 : 0);
        for (let y = top - 1; y < Math.min(51, top + th); y++) {
          px(x, y, pick(MOSS, 0.8 - (y - top) / 8 - (x - 34) / 90, x, y, 0.9));
        }
      }
    });
    part(() => {
      for (let x = 17; x <= 51; x++) {
        const top = Math.round(dome(x)) - 2;
        const drip = [3, 4, 6, 5, 3, 2, 4, 7, 5, 3][x % 10];
        const edge = Math.min(1, (x - 16) / 6, (52 - x) / 6);
        for (let y = top; y <= top + Math.round(drip * edge) + 1; y++) {
          px(x, y, y === top ? SNOW[3] : x > 39 ? SNOW[1] : y > top + 3 ? SNOW[1] : SNOW[2 + (x < 30 ? 1 : 0)]);
        }
      }
    }, "#46508c");
    // 苔の房と低木
    for (const [x, c] of [[9, 2], [13, 3], [55, 2], [59, 3], [15, 4], [52, 4]]) {
      const y = Math.round(dome(x)) - 1;
      part(() => { px(x, y - 2, MOSS[4]); rect(x - 1, y - 1, 3, 2, MOSS[c]); });
    }
    // 舞う雪
    [[20, 0], [31, 13], [44, 25], [52, 37], [26, 30], [38, 7], [12, 19]].forEach(([x, o], i) => {
      const k = (t + o) % 48;
      const sx = x + Math.round(wave(k, 24, i) * 2), sy = 5 + Math.round(k * 0.3);
      if (sy < dome(sx) - 4) {
        part(() => { px(sx, sy, W); if (i % 2) { px(sx - 1, sy, SNOW[2]); px(sx + 1, sy, SNOW[2]); px(sx, sy - 1, SNOW[2]); px(sx, sy + 1, SNOW[2]); } }, "#6878b0");
      }
    });
    twinkle(t, 8, 22, 40, ICE[4], 3);
    twinkle(t, 30, 45, 47, ICE[4], 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pingo_ice_mound_16bit;
},
function(){
const bg_stained_glass_cloister_16bit = (() => {
  // 色光が石床に落ちる修道院のアーチ回廊　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function bake(draw) {
    main.fill(0);
    draw();
    return main.slice();
  }

  const STONE = ["#3c3450", "#5a5270", "#7c7690", "#a29cae", "#c8c2c8", "#e8e2dc"];
  const GLS = [["#8a1830", "#d42c40", "#ff6a68"], ["#1c3c9c", "#2c6ce0", "#70b0ff"], ["#b06c08", "#f0b018", "#ffe468"]];
  const BAYS = [[17, 1], [34, 0], [51, 2]];
  function arch(cx, hw, spring, rise, y) {
    // 尖頭アーチの半幅
    if (y >= spring) return hw;
    const v = (spring - y) / rise;
    if (v > 1) return -1;
    return hw * (Math.sqrt(Math.max(0, 1.77 - (v * 1.0) ** 2 * 1.77 + 0.0)) * 1.66 - 1.21);
  }
  function glassCol(k, x, y, ox) {
    const lead = (x + y + 100) % 7 === 0 || (x - y + 100) % 7 === 0;
    if (lead || x === ox) return "#241a34";
    const cell = Math.floor((x + y + 100) / 7) + Math.floor((x - y + 100) / 7);
    const main = cell % 3 === 0 ? (k + 1) % 3 : cell % 5 === 0 ? (k + 2) % 3 : k;
    return GLS[main][y < 24 ? 2 : (x < ox ? 1 : y > 34 ? 0 : 1)];
  }
  const BASE = bake(() => {
    // 壁
    part(() => {
      poly([[8, 10], [13, 5], [55, 5], [60, 10], [60, 45], [8, 45]], (x, y) => {
        const row = Math.floor((y - 5) / 5);
        const joint = (y - 5) % 5 === 0 || (x + (row % 2) * 5) % 10 === 0;
        return joint ? STONE[1] : pick([STONE[2], STONE[3]], 0.95 - (y - 5) / 50 - (x - 7) / 130, x, y, 0.9);
      });
    });
    part(() => { rect(8, 8, 53, 2, STONE[4]); line(8, 10, 60, 10, STONE[1]); }, null);
    // 三連の尖頭アーチと窓
    for (const [cx, k] of BAYS) {
      part(() => {
        for (let y = 10; y <= 45; y++) {
          const w = arch(cx, 8, 27, 16, y);
          if (w < 0) continue;
          for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
            const inner = arch(cx, 6, 27, 13, y);
            if (inner >= 0 && Math.abs(x - cx) <= inner && y < 40) px(x, y, glassCol(k, x, y, cx));
            else px(x, y, x < cx ? STONE[4] : y >= 40 ? STONE[1] : STONE[2]);
          }
        }
      }, STONE[0]);
      ring(cx, 24, 3, 3, 1, "#ffe468");
      px(cx, 24, W);
    }
    // 柱
    for (const x of [11, 25.5, 42.5, 57]) {
      part(() => {
        rect(Math.round(x) - 2, 28, 5, 18, tube(Math.round(x) - 2, Math.round(x) + 3, STONE.slice(1)));
        rect(Math.round(x) - 3, 26, 7, 3, STONE[4]); rect(Math.round(x) - 3, 44, 7, 3, STONE[3]);
        line(Math.round(x) - 3, 26, Math.round(x) + 3, 26, STONE[5]);
      }, STONE[0]);
    }
    // 石畳
    part(() => {
      poly([[10, 47], [58, 47], [62, 62], [6, 62]], (x, y) => {
        const d = y - 46;
        const row = y < 50 ? 0 : y < 54 ? 1 : y < 58 ? 2 : 3;
        const u = (x - 34) / (1 + d * 0.022) + (row % 2) * 5 + 100;
        if (y === 50 || y === 54 || y === 58 || Math.floor(u) % 11 === 0) return STONE[1];
        return pick([STONE[2], STONE[3], STONE[3]], 0.3 + d / 24, x, y, 0.8);
      });
    });
  });
  function art(t) {
    main.set(BASE);
    const breathe = wave(t, 48);
    BAYS.forEach(([cx, k], i) => {
      const sway = wave(t, 48, i * 1.9);
      const strength = 0.44 + 0.2 * sway;
      // 光の帯
      for (let y = 30; y <= 61; y++) {
        const d = (y - 30) / 31;
        const center = cx + d * (6 + sway * 2);
        const hw = 3.5 + d * 4;
        for (let x = Math.round(center - hw); x <= Math.round(center + hw); x++) {
          if (x < 6 || x > 62) continue;
          const v = main[y * N + x];
          if (!v) continue;
          const floor = y >= 48;
          const edge = Math.abs(x - center) > hw - 1.5;
          if (!floor && (edge || bayer(x, y) > 0.55)) continue;
          px(x, y, glassy(GLS[k][floor && !edge ? 2 : 1], strength * (floor ? (edge ? 0.65 : 1) : 0.7))(x, y));
        }
      }
      if (breathe > 0.3) px(cx - 2, 17 + i, W);
    });
    // 漂う光の粒
    [[15, 0], [27, 17], [38, 31], [47, 8], [55, 39], [22, 24]].forEach(([x, o], i) => {
      const k = (t + o) % 48;
      const y = 56 - k * 0.55;
      px(x + wave(k, 24, i) * 2, y, k % 8 < 5 ? "#fff6c0" : W);
    });
    twinkle(t, 5, 34, 24, "#ffe468", 4);
    twinkle(t, 21, 17, 20, "#ff9c98", 3);
    twinkle(t, 37, 51, 20, "#a8d0ff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_stained_glass_cloister_16bit;
}
]);
