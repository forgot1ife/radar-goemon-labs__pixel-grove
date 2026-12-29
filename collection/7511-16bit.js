window.pixelBatch("7511-16bit",[
function(){
const salt_marsh_creek_bend_16bit = (() => {
  // 紅色の塩生植物が縁取る蛇行干潟水路　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const MUD = ["#2c1810", "#4a2a18", "#6c4222", "#8c5c30"];
  const SOIL = ["#6c6434", "#8c8440", "#aca850", "#c8c468"];
  const WATER = ["#0c2460", "#123a8c", "#1c58b4", "#2c7cd4", "#54a8ec"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    const rim = (a) => 1 + Math.sin(a * 5 + 1) * 0.035 + Math.sin(a * 3) * 0.03;
    const outline = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * TAU;
      outline.push([34 + Math.cos(a) * 27 * rim(a), 31 + Math.sin(a) * 23 * rim(a)]);
    }
    // 土の断面
    part(() => {
      for (let d = 8; d >= 1; d--) {
        poly(outline.map(p => [p[0], p[1] + d]), d > 5 ? MUD[0] : d > 2 ? MUD[1] : MUD[2]);
      }
      for (let i = 0; i < 26; i++) {
        const x = 10 + (i * 19) % 49;
        const y = 31 + 23 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2))) + 3 + (i % 4);
        px(x, y, i % 3 ? MUD[3] : MUD[0]); px(x + 1, y, MUD[2]);
      }
    });
    part(() => poly(outline, (x, y) => pick(SOIL, 0.78 - (x + y) / 260 + (hash(x, y) - 0.5) * 0.5, x, y)));
    // S字の水路
    const at = (s) => [34 + Math.sin(s * TAU * 1.0 + 0.25) * 13 * (1 - 0.15 * s) + (s - 0.5) * 3, 10 + s * 43];
    const pts = [];
    for (let i = 0; i <= 90; i++) pts.push(at(i / 90));
    const width = (s) => 3.6 + s * 3.8;
    pts.forEach((p, i) => ell(p[0], p[1], width(i / 90) + 2, 2.6, "#d0b478"));
    pts.forEach((p, i) => ell(p[0], p[1], width(i / 90) + 0.8, 1.8, MUD[2]));
    pts.forEach((p, i) => {
      const w = width(i / 90);
      ell(p[0], p[1], w, 1.3, (x, y) => {
        const d = (x - p[0]) / w;
        return pick(WATER, 0.62 - Math.abs(d) * 0.5 + d * 0.2, x, y, 0.6);
      });
    });
    // 流れるさざ波
    for (let i = 0; i < 9; i++) {
      const s = ((i / 9) + t / 48 * (3 / 9)) % 1;
      const p = at(s);
      const off = Math.sin(i * 2.6) * width(s) * 0.45;
      const x = Math.round(p[0] + off), y = Math.round(p[1]);
      if (y < 52) {
        line(x - 2, y, x + 1, y, "#e4f8ff");
        px(x - 3, y + 1, "#8cd0f8"); px(x + 2, y + 1, "#8cd0f8");
      }
    }
    // 塩生草の株
    const red = ["#6c0c28", "#b01838", "#e83c50", "#ff8884"];
    const green = ["#145028", "#1f8038", "#3cb44c", "#8ce468"];
    const tufts = [
      [24, 15, red], [15, 24, green], [26, 23, red], [53, 17, red], [56, 27, green], [13, 36, red],
      [49, 35, red], [54, 43, green], [42, 43, red], [19, 49, green], [49, 50, red]
    ];
    tufts.sort((a, b) => a[1] - b[1]).forEach(([x, y, c], i) => {
      const sw = Math.round(Math.sin(ph * 2 + i * 0.9));
      part(() => {
        ell(x, y + 1, 4, 1.6, c[0]);
        for (let k = -2; k <= 2; k++) {
          const h = 5 - Math.abs(k) + ((i + k) & 1);
          line(x + k * 1.5, y + 1, x + k * 2 + sw, y + 1 - h, k < 0 ? c[2] : c[1]);
          px(x + k * 2 + sw, y + 1 - h, c[3]);
          px(x + k * 1.7 + sw, y + 3 - h, c[2]);
        }
      }, "#2a1420");
    });
    // 小石と小さな蟹
    for (const [x, y] of [[42, 50], [18, 31], [50, 25]]) {
      part(() => { ell(x, y, 2, 1.3, "#c0b4a8"); px(x - 1, y - 1, "#ece4d8"); }, "#4a3428");
    }
    const cx = 43 + Math.round(Math.sin(ph) * 2);
    part(() => { ell(cx, 30, 2.2, 1.4, "#ff8c28"); px(cx - 3, 29, "#ff8c28"); px(cx + 3, 29, "#ff8c28"); px(cx - 3, 31, "#d85c10"); px(cx + 3, 31, "#d85c10"); }, "#5c1c04");
    px(cx - 1, 28, K); px(cx + 1, 28, K);
    twinkle(t, 3, 30, 18, "#9fe4ff", "#123a8c");
    twinkle(t, 19, 39, 33, "#9fe4ff", "#123a8c");
    twinkle(t, 35, 31, 47, "#9fe4ff", "#123a8c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return salt_marsh_creek_bend_16bit;
},
function(){
const bg_observatory_dome_open_16bit = (() => {
  // 丸い天蓋が開いて星空を望む天文台内部　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }

  const SKY = ["#05061c", "#0b0e34", "#141c54", "#22307a", "#34489c"];
  const DOME = ["#1a1430", "#2a2248", "#3c3464", "#544c80", "#70689c"];
  const BRASS = ["#5c3408", "#96600c", "#d09418", "#f8c83c", "#fff0a0"];
  const TUBE = ["#26284c", "#3c4478", "#5868a8", "#8498d0", "#c0d0f4"];
  function inside(x, y) {
    return y < 34 ? Math.hypot((x - 34) / 28, (y - 34) / 29) <= 1 : x >= 6 && x <= 62 && y <= 62;
  }
  const art = (t) => {
    const ph = t / 48 * TAU;
    // ドームの内壁
    part(() => {
      for (let y = 4; y <= 62; y++) {
        for (let x = 5; x <= 63; x++) {
          if (!inside(x, y)) continue;
          const u = (x - 34) / 28;
          let l = 0.66 - Math.abs(u + 0.3) * 0.45 - (y - 4) / 220;
          const rib = y < 36 ? Math.abs(Math.asin(clamp(u / Math.max(0.05, Math.sqrt(Math.max(0, 1 - Math.pow((y - 34) / 29, 2)))), -1, 1)) * 3.4 % 1) : Math.abs(((x - 6) % 11) / 11);
          if (rib < 0.14) l -= 0.3;
          px(x, y, pick(DOME, l, x, y, 0.8));
        }
      }
      for (let a = 0; a < 17; a++) {
        const an = Math.PI + a / 16 * Math.PI;
        px(34 + Math.cos(an) * 26, 34 + Math.sin(an) * 27, "#a89cc8");
      }
    }, "#08050f");
    // 開いた天窓
    const slit = (x, y) => {
      if (!inside(x, y) || y > 41) return null;
      const half = 15 + (y - 6) * 0.1;
      if (Math.abs(x - 37) > half) return null;
      const neb = Math.sin(x * 0.19 + y * 0.31) + Math.sin(x * 0.11 - y * 0.17);
      return pick(SKY, (y - 2) / 46 + neb * 0.09, x, y, 1);
    };
    part(() => { for (let y = 6; y <= 41; y++) for (let x = 18; x <= 56; x++) px(x, y, slit(x, y)); }, "#c8bce4");
    // 星
    const stars = [[27, 13], [33, 9], [45, 11], [50, 19], [24, 23], [40, 17], [30, 30], [48, 31], [52, 38], [26, 37], [38, 24], [43, 38], [23, 15], [51, 26], [35, 15], [31, 21]];
    stars.forEach(([x, y], i) => {
      const b = Math.sin(ph * (2 + i % 3) + i * 1.7);
      px(x, y, b > 0.4 ? W : b > -0.4 ? "#b8ccff" : "#6c7cc0");
      if (b > 0.75 && i % 3 === 0) { px(x - 1, y, "#8ca0e8"); px(x + 1, y, "#8ca0e8"); px(x, y - 1, "#8ca0e8"); px(x, y + 1, "#8ca0e8"); }
    });
    // 三日月
    for (let y = 10; y <= 18; y++) {
      for (let x = 26; x <= 34; x++) {
        if (Math.hypot(x - 30, y - 14) < 3.6 && Math.hypot(x - 31.8, y - 13) > 3) px(x, y, "#fff0a8");
      }
    }
    // 流れ星
    if (t >= 10 && t < 28) {
      const s = (t - 10) / 18;
      const x = 52 - s * 27, y = 13 + s * 14;
      const col = [W, "#fff4b0", "#ffd868", "#c09060", "#706080"];
      for (let k = 9; k >= 0; k--) {
        const xx = x + k * 1.3, yy = y - k * 0.67;
        if (xx < 36 + 15) px(xx, yy, col[Math.min(4, k >> 1)]);
      }
      px(x, y + 1, "#fff4b0"); px(x - 1, y, "#fff4b0");
    }
    // 床
    part(() => {
      rect(6, 50, 57, 13, (x, y) => {
        const plank = (x - 34) / (y - 36) * 3.2;
        let l = 0.75 - (y - 50) / 22 - Math.abs(x - 34) / 110;
        if (Math.abs(plank - Math.round(plank)) < 0.1) l -= 0.35;
        return pick(["#2c140c", "#4c2414", "#70381c", "#985428", "#bc7438"], l, x, y, 0.6);
      });
    }, "#08050f");
    // 手すり
    for (let x = 8; x <= 62; x += 8) { line(x, 45, x, 50, "#96600c"); px(x, 44, "#f8c83c"); }
    line(6, 46, 62, 46, "#f8c83c"); line(6, 47, 62, 47, "#5c3408");
    // 架台
    part(() => {
      poly([[28, 58], [31, 41], [39, 41], [43, 58]], tube(28, 43, TUBE));
      rect(25, 57, 22, 3, tube(25, 46, BRASS));
    }, "#08050f");
    // 望遠鏡の鏡筒
    const barrel = (x0, y0, x1, y1, r, ramp) => {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      part(() => {
        for (let y = 8; y <= 60; y++) {
          for (let x = 6; x <= 62; x++) {
            const s = (x - x0) * ux + (y - y0) * uy, v = (y - y0) * ux - (x - x0) * uy;
            if (s < 0 || s > L || Math.abs(v) > r) continue;
            px(x, y, pick(ramp, Math.max(0, Math.cos((v / r + 0.45) * 1.25)), x, y, 0.4));
          }
        }
      }, "#08050f");
    };
    barrel(19, 49, 45, 27, 5.6, TUBE);
    barrel(41, 30.4, 49, 23.6, 7, TUBE);
    barrel(45, 27, 48, 24.5, 7.4, BRASS);
    barrel(28, 41.4, 31.5, 38.4, 6.2, BRASS);
    barrel(12, 55, 20, 48, 2.6, BRASS);
    barrel(24, 39, 39, 27, 2, BRASS);
    part(() => ell(49.5, 23.5, 3, 6, "#7cd4ff", 0.87), "#08050f");
    ell(49.5, 23.5, 1.5, 3.5, "#2c6cc0", 0.87);
    px(48, 20, W); px(49, 21, W);
    part(() => ell(35, 41, 4, 4, ball(34, 40, 5, 5, BRASS)), "#08050f");
    ell(35, 41, 1.5, 1.5, "#5c3408");
    // 机のランタン
    const fl = t % 12 < 6 ? 0 : 1;
    for (let y = 46; y <= 58; y++) for (let x = 48; x <= 62; x++) {
      const d = Math.hypot(x - 54.5, y - 52);
      if (d < 6 + fl && (x + y) % 2 === 0 && d > 3) px(x, y, "#985428");
    }
    part(() => { rect(52, 50, 6, 6, "#ffd048"); rect(51, 49, 8, 1, "#96600c"); rect(51, 56, 8, 2, "#96600c"); rect(53, 47, 4, 2, "#96600c"); }, "#08050f");
    rect(54, 52 - fl, 2, 3 + fl, "#fff8d0"); line(52, 50, 52, 55, "#f89020");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_observatory_dome_open_16bit;
},
function(){
const ui_game_alchemy_flask_16bit = (() => {
  // 色液が混ざり光を放つ調合レシピボタンUI　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }

  const GOLD = ["#6c3c08", "#a86c10", "#e0a41c", "#ffd848", "#fff6ac"];
  const GEM = ["#0c2070", "#1840ac", "#2870e4", "#58b0ff", "#d0f0ff"];
  const POTION = ["#0c5c34", "#148c3c", "#2cc444", "#78ee54", "#d8ff9c"];
  function rounded(x0, y0, x1, y1, r, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = Math.max(x0 + r - x, 0, x - (x1 - r)), cy = Math.max(y0 + r - y, 0, y - (y1 - r));
        if (cx * cx + cy * cy <= r * r + r) px(x, y, c);
      }
    }
  }
  const art = (t) => {
    const ph = t / 48 * TAU;
    part(() => rounded(7, 9, 61, 62, 9, "#06103c"));
    part(() => rounded(7, 6, 61, 59, 9, (x, y) => pick(GEM, 1 - (x + y - 10) / 110, x, y, 0.8)), "#08081c");
    arc(17, 16, 8, 8, 3.2, 4.6, GEM[4]); line(18, 8, 40, 8, GEM[4]); line(9, 18, 9, 34, GEM[3]);
    part(() => rounded(11, 10, 57, 55, 6, (x, y) => {
      const d = Math.hypot(x - 34, y - 38) / 27;
      const ray = Math.sin(Math.atan2(y - 38, x - 34) * 8 + ph) > 0.6 ? 0.13 : 0;
      return pick(["#0a0c2a", "#141a48", "#1e2c68", "#2c448c"], 0.95 - d + ray, x, y, 0.9);
    }), "#ffd848");
    // 四隅の宝石
    for (const [x, y] of [[10, 9], [58, 9], [10, 56], [58, 56]]) {
      part(() => ell(x, y, 3.5, 3.5, ball(x, y, 4, 4, GOLD)));
      poly([[x, y - 2], [x + 2, y], [x, y + 2], [x - 2, y]], GEM[3]);
      px(x, y - 1, W);
    }
    for (const [x, y] of [[34, 8], [34, 57]]) {
      part(() => poly([[x - 6, y], [x, y - 3], [x + 6, y], [x, y + 3]], GOLD[3]), "#3c1c04");
      ell(x, y, 2, 1.2, "#ff5a7c"); px(x - 1, y - 1, W);
    }
    // フラスコ(揺れは上ほど大きい)
    const tilt = Math.sin(ph * 2) * 2.6;
    const sh = (y) => Math.round(tilt * (52 - y) / 30);
    const inBulb = (x, y, r) => Math.hypot(x - 34 - sh(y), y - 39) <= r;
    const inNeck = (x, y, w) => y >= 18 && y <= 30 && Math.abs(x - 34 - sh(y)) <= w;
    part(() => {
      for (let y = 16; y <= 53; y++) for (let x = 18; x <= 50; x++) {
        if (inBulb(x, y, 14.3) || inNeck(x, y, 5)) px(x, y, "#b4e4f4");
      }
    }, "#e8fcff");
    for (let y = 16; y <= 53; y++) for (let x = 18; x <= 50; x++) {
      if (!inBulb(x, y, 12.8) && !inNeck(x, y, 3.6)) continue;
      const level = 35 + Math.round(Math.sin((x - sh(y)) * 0.45 + ph * 4) * 1.2 - (x - 34) * tilt * 0.035);
      if (y < level) px(x, y, pick(["#22346c", "#2c4484", "#3c5c9c"], 1 - Math.hypot(x - 28, y - 25) / 24, x, y, 0.6));
      else if (y <= level + 1) px(x, y, y === level ? POTION[4] : POTION[3]);
      else {
        const d = Math.hypot(x - 29 - sh(y), y - 39) / 18;
        px(x, y, pick(POTION, 0.96 - d, x, y, 0.7));
      }
    }
    // 口とコルク
    part(() => rect(27 + sh(17), 16, 15, 3, tube(27 + sh(17), 41 + sh(17), ["#5c8cac", "#8cc0d8", "#c4ecf8", "#f4ffff"])));
    part(() => rect(30 + sh(14), 11, 9, 5, tube(30 + sh(14), 38 + sh(14), ["#5c3414", "#8c5424", "#c08440", "#e8b870"])), "#2a1408");
    px(32 + sh(14), 13, "#8c5424"); px(36 + sh(14), 14, "#8c5424");
    // ガラスの反射
    for (let y = 33; y <= 45; y++) {
      const x = 34 + sh(y) - Math.round(Math.sqrt(Math.max(0, 121 - (y - 39) * (y - 39))));
      px(x + 1, y, W); if (y > 35 && y < 42) px(x + 2, y, "#e8fcff");
    }
    line(31 + sh(21), 21, 31 + sh(29), 29, W);
    px(43 + sh(47), 47, "#d0ffc0"); px(42 + sh(48), 48, "#d0ffc0");
    // 液中の泡
    for (let i = 0; i < 6; i++) {
      const s = (t + i * 8) % 24;
      const y = 49 - s * 0.55, x = 27 + (i * 11) % 15 + Math.sin(s * 0.5 + i) + sh(y);
      if (y > 37) {
        px(x, y - 1, POTION[4]); px(x - 1, y, POTION[4]);
        px(x + 1, y, POTION[1]); px(x, y + 1, POTION[1]);
      }
    }
    // 立ち昇る星と泡
    for (let i = 0; i < 4; i++) {
      const s = (t + i * 12) % 48;
      const x = Math.round([20, 48, 17, 50][i] + Math.sin(s / 48 * TAU * 2 + i) * 2);
      const y = Math.round(44 - s * 0.6);
      if (i % 2) {
        glint(x, y, s < 8 || s > 40 ? 1 : s % 8 < 4 ? 3 : 2, "#ffe458", "#3c2c08");
      } else {
        const r = s > 40 ? 1 : 2.2;
        part(() => ell(x, y, r, r, "#8cf470"), "#0c5c34");
        px(x - 1, y - 1, W);
      }
    }
    // 枠を走る光
    const g = (t * 3) % 144;
    if (g < 56) { px(9 + g, 7, W); px(10 + g, 7, W); px(11 + g, 7, "#d0f0ff"); }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_alchemy_flask_16bit;
},
function(){
const thai_floating_market_boat_16bit = (() => {
  // 色とりどりの果物を山積みにした水上市場舟　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const HULL = ["#1e0c08", "#3a1a0e", "#5c2c14", "#84421c", "#ac6228", "#d0883c"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    const slope = Math.sin(ph) * 0.07;
    const bob = Math.sin(ph * 2) * 0.8;
    const Y = (x) => Math.round((x - 34) * slope + bob);
    const tilt = (pts) => pts.map(p => [p[0], p[1] + Y(p[0])]);
    // 舟の内側
    part(() => poly(tilt([[6, 34], [13, 33], [34, 36], [55, 33], [62, 34], [52, 44], [16, 44]]), HULL[1]));
    // 果物
    const hop = (i) => -Math.round(Math.max(0, Math.sin(ph * 4 - i * 0.9)) * 1.6);
    const fruit = (kind, x, y0, i) => {
      const y = y0 + Y(x) + hop(i);
      if (kind === "melon") {
        part(() => {
          ell(x, y, 7, 6.4, ball(x, y, 8, 7.4, ["#0c4024", "#14642c", "#249438", "#54c440", "#a8ec6c"]));
          for (let k = -2; k <= 2; k++) {
            for (let j = -6; j <= 6; j++) {
              const xx = x + Math.round(k * 2.8 * Math.sqrt(Math.max(0, 1 - j * j / 46)) + (j & 1) * 0.6);
              if (Math.hypot((xx - x) / 7, j / 6.4) < 0.95) px(xx, y + j, "#0c4024");
            }
          }
          px(x - 3, y - 3, "#d0ffa0"); px(x - 2, y - 4, "#d0ffa0");
        }, "#0a2414");
      } else if (kind === "mango") {
        const a = (i % 2 ? 0.5 : -0.5);
        part(() => {
          ell(x, y, 5.6, 3.9, ball(x - 0.5, y - 0.5, 6.4, 4.8, ["#a85408", "#e08c10", "#ffbc18", "#ffe038", "#fff8a0"]), a);
        }, "#5c2404");
        px(x - 2, y - 2, W); px(x + (a > 0 ? -5 : 5), y - 2, "#3c7c20"); px(x + (a > 0 ? -5 : 5), y - 3, "#64b030");
      } else {
        part(() => ell(x, y, 3.8, 3.8, ball(x, y, 4.6, 4.6, ["#6c0820", "#a81030", "#e02440", "#ff5c60", "#ffb0a0"])), "#3c0410");
        for (let k = 0; k < 7; k++) {
          const an = k / 7 * TAU + i;
          px(x + Math.cos(an) * 4.4, y + Math.sin(an) * 4.4, k % 2 ? "#7cc838" : "#ff5c60");
        }
        px(x - 1, y - 2, W);
      }
    };
    fruit("mango", 24, 22, 0); fruit("red", 32, 19, 1); fruit("melon", 42, 24, 2); fruit("mango", 52, 30, 3);
    fruit("red", 17, 30, 4); fruit("melon", 27, 31, 5); fruit("red", 37, 30, 6); fruit("mango", 36, 22, 7);
    fruit("mango", 20, 37, 8); fruit("red", 46, 31, 9); fruit("mango", 46, 37, 10); fruit("red", 27, 39, 11);
    fruit("mango", 34, 38, 12); fruit("red", 40, 38, 13); fruit("mango", 53, 37, 14); fruit("red", 14, 37, 15);
    // 船体
    part(() => {
      const sheer = bez([7, 28], [11, 43], [22, 42], 10)
        .concat(bez([22, 42], [34, 43], [46, 42], 8), bez([46, 42], [57, 43], [61, 28], 10));
      const keel = bez([61, 33], [57, 54], [44, 55], 10).concat(bez([44, 55], [34, 56], [24, 55], 6), bez([24, 55], [11, 54], [7, 33], 10));
      const pts = tilt(sheer.concat(keel));
      poly(pts, (x, y) => {
        const d = y - Y(x) - 42;
        let c = pick(HULL, 0.82 - d / 20 - (x - 34) / 180, x, y, 0.5);
        if (d === 4 || d === 9) c = HULL[1];
        if (d === 5 || d === 10) c = HULL[4];
        return c;
      });
      path(tilt(sheer), HULL[5], 2);
    }, "#140804");
    // 舳先の飾り布
    for (const [x, dir] of [[8, 1], [59, -1]]) {
      const y = 26 + Y(x);
      part(() => rect(x, y - 2, 2, 7, HULL[4]), "#140804");
      part(() => {
        rect(x, y, 2, 2, "#ff4878");
        const f = Math.round(Math.sin(ph * 4 + x));
        line(x + dir, y + 2, x + dir * 2 + f, y + 8, "#ffd020");
        line(x + dir, y + 1, x + dir * 4 + f, y + 5, "#28c4b0");
      }, "#2a0c18");
    }
    for (let x = 20; x <= 48; x += 7) { const y = 47 + Y(x); px(x, y, "#ffd048"); px(x - 1, y + 1, "#e08c10"); px(x + 1, y + 1, "#e08c10"); px(x, y + 2, "#ffd048"); }
    // 水面
    part(() => {
      for (let x = 7; x <= 61; x++) {
        const edge = 1 - Math.pow((x - 34) / 27.5, 2);
        const top = Math.round(52 + Math.sin(x * 0.42 - ph * 2) * 1.3);
        const bot = Math.round(55 + edge * 8);
        for (let y = top; y <= bot; y++) {
          let c = pick(["#0c4c74", "#12709c", "#1c9cbc", "#48c8d4"], 1 - (y - top) / 11, x, y, 1);
          if (y === top) c = "#c4f8f4";
          if ((y === 57 && (x + Math.floor(t / 2)) % 12 < 4) || (y === 60 && (x + 24 - Math.floor(t / 2)) % 12 < 3)) c = "#a0ecec";
          px(x, y, c);
        }
      }
    }, "#06243c");
    twinkle(t, 8, 13, 57, "#9ff4ff", "#0c4c74");
    twinkle(t, 30, 52, 59, "#9ff4ff", "#0c4c74");
    twinkle(t, 18, 25, 20 + Y(25), "#fff6a0", "#5c2404");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return thai_floating_market_boat_16bit;
},
function(){
const dutch_cheese_weigh_house_16bit = (() => {
  // 赤い鎧戸と天秤看板が映えるオランダ計量館　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const BRICK = ["#5c1c14", "#8c3420", "#b4502c", "#d0703c", "#ec9c5c"];
  const STONE = ["#8c7c74", "#b8a898", "#dcd0bc", "#f4ecd8", "#fffbec"];
  const ROOF = ["#181c34", "#2c3454", "#465074", "#687498", "#98a4c4"];
  const GOLD = ["#7c4c04", "#bc840c", "#f0b81c", "#ffe050", "#fffac0"];
  function win(x, y) {
    part(() => rect(x, y, 7, 9, STONE[3]), "#2c140c");
    rect(x + 1, y + 1, 5, 7, "#2c4c7c");
    line(x + 3, y + 1, x + 3, y + 7, STONE[3]); line(x + 1, y + 4, x + 5, y + 4, STONE[3]);
    px(x + 1, y + 1, "#a0d8ff"); px(x + 2, y + 1, "#a0d8ff"); px(x + 1, y + 2, "#a0d8ff"); px(x + 4, y + 5, "#70a8e0");
    for (const sx of [x - 4, x + 8]) {
      part(() => {
        rect(sx, y, 3, 9, "#e02c30");
        line(sx, y, sx, y + 8, "#ff6c58"); line(sx + 2, y, sx + 2, y + 8, "#9c1424");
        px(sx + 1, y + 2, W); px(sx + 1, y + 6, W);
      }, "#3c0810");
    }
    rect(x - 1, y + 10, 9, 1, STONE[1]);
  }
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 煙突と煙
    part(() => rect(48, 10, 6, 14, tube(48, 53, BRICK)), "#2c0c08");
    part(() => rect(47, 9, 8, 3, STONE[2]), "#2c140c");
    for (let i = 0; i < 2; i++) {
      const s = (t + i * 24) % 48 / 48;
      const x = 52 + s * 6, y = 8 - s * 2, r = 1 + s * 1.4;
      if (s < 0.85) part(() => ell(x, y, r, r * 0.8, "#f4f0f8"), "#8c88a8");
    }
    // 壁
    const brick = (x, y) => {
      const row = Math.floor(y / 3), off = row % 2 * 3;
      if (y % 3 === 0 || (x + off) % 6 === 0) return "#7c3824";
      return pick(BRICK, 0.68 - (x - 10) / 200 + hash(Math.floor((x + off) / 6), row) * 0.22, x, y);
    };
    part(() => {
      rect(10, 33, 49, 27, brick);
      poly([[13, 33], [34, 9], [55, 33]], brick);
    }, "#2c0c08");
    // 切妻屋根
    part(() => {
      poly([[34, 6], [61, 34], [58, 37], [34, 12]], (x, y) => pick(ROOF, (x + y) % 4 === 0 || y % 3 === 0 ? 0.25 : 0.55, x, y));
      poly([[34, 6], [7, 34], [10, 37], [34, 12]], (x, y) => pick(ROOF, (x - y + 80) % 4 === 0 || y % 3 === 0 ? 0.45 : 0.78, x, y));
    }, "#0c0c1c");
    line(10, 36, 34, 12, STONE[3]); line(34, 12, 58, 36, STONE[2]);
    part(() => { rect(33, 5, 3, 3, GOLD[2]); px(34, 4, GOLD[3]); }, "#3c2404");
    // 丸窓と軒飾り
    part(() => ell(34, 21, 4, 4, STONE[3]), "#2c140c");
    ell(34, 21, 2.5, 2.5, "#2c4c7c"); line(34, 19, 34, 23, STONE[3]); line(32, 21, 36, 21, STONE[3]); px(33, 20, "#a0d8ff");
    part(() => rect(9, 33, 51, 3, vgrad(33, 36, [STONE[4], STONE[3], STONE[1]])), "#2c140c");
    win(15, 39); win(47, 39);
    // 扉
    part(() => {
      ell(34, 48, 7, 6, STONE[2]);
      rect(27, 48, 15, 12, STONE[2]);
    }, "#2c140c");
    ell(34, 49, 5, 5, "#5c3014"); rect(29, 49, 11, 11, "#5c3014");
    for (const x of [31, 34, 37]) line(x, 46, x, 59, "#3c1c0c");
    line(30, 48, 30, 59, "#8c5428"); px(36, 53, GOLD[3]); px(32, 53, GOLD[3]);
    // 天秤の飾り
    const sw = Math.sin(ph * 2) * 2.2;
    const bx = 34, by = 30;
    line(34, 25, 34, 29, GOLD[1]);
    const lx = bx - 10, rx = bx + 10, ly = Math.round(by + sw), ry = Math.round(by - sw);
    part(() => {
      line(lx, ly, rx, ry, GOLD[3], 2);
      ell(bx, by, 2, 2, GOLD[2]);
    }, "#3c2404");
    px(bx - 1, by - 1, GOLD[4]);
    for (const [x, y] of [[lx, ly], [rx, ry]]) {
      const dx = Math.round(Math.sin(ph * 2 - 1) * 1);
      line(x, y + 1, x - 4 + dx, y + 8, GOLD[2]); line(x, y + 1, x + 4 + dx, y + 8, GOLD[2]);
      part(() => {
        rect(x - 5 + dx, y + 8, 11, 2, GOLD[3]);
        rect(x - 3 + dx, y + 10, 7, 2, GOLD[1]);
      }, "#3c2404");
      px(x - 4 + dx, y + 8, GOLD[4]);
    }
    twinkle(t, 6, 25, 39 + Math.round(Math.sin(0.8) * 1), "#fff6a0", "#7c4c04");
    twinkle(t, 26, 44, 37, "#fff6a0", "#7c4c04");
    // 石畳とチーズ
    part(() => rect(8, 59, 53, 3, vgrad(59, 63, [STONE[2], STONE[1], STONE[0]])), "#2c140c");
    for (let x = 11; x < 60; x += 7) line(x, 60, x, 61, STONE[0]);
    const cheese = (x, y) => {
      part(() => {
        ell(x, y, 5, 3.4, ball(x - 1, y - 1, 7, 5, ["#a85c08", "#e09410", "#ffc21c", "#ffe048", "#fff6a0"]));
      }, "#4c2404");
      line(x - 4, y + 1, x + 4, y + 1, "#c87808"); px(x - 2, y - 2, W);
    };
    cheese(14, 56); cheese(22, 57); cheese(18, 51); cheese(52, 57);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dutch_cheese_weigh_house_16bit;
},
function(){
const lantern_halberd_polearm_16bit = (() => {
  // 穂先の下に蒼火のランタンが揺れる騎士槍斧　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const STEEL = ["#3c4460", "#66708e", "#98a4bc", "#c8d2e4", "#eef4fc", "#ffffff"];
  const IRON = ["#181424", "#2c2840", "#46425e", "#6c6888", "#a09cbc"];
  const WOOD = ["#3c1c10", "#62301a", "#8c4a24", "#b46c34", "#d89850"];
  const GOLD = ["#7c4c04", "#bc840c", "#f0b81c", "#ffe050", "#fffac0"];
  const BLUE = ["#0c2c8c", "#1458d0", "#24a0f8", "#70e0ff", "#e8ffff"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 柄
    part(() => rect(26, 14, 5, 47, tube(26, 30, WOOD)), "#1e0a08");
    for (let y = 40; y < 56; y += 3) { line(26, y + 1, 30, y, "#a4142c"); line(26, y + 2, 30, y + 1, "#6c0c24"); }
    part(() => { poly([[25, 58], [31, 58], [28, 62]], tube(25, 31, STEEL)); });
    part(() => rect(25, 56, 7, 3, tube(25, 31, GOLD)), "#3c2404");
    // 三日月の斧刃
    part(() => {
      for (let y = 9; y <= 39; y++) {
        for (let x = 6; x <= 28; x++) {
          const d = Math.hypot(x - 24, y - 24), cut = Math.hypot(x - 22, y - 6) , cut2 = Math.hypot(x - 22, y - 42);
          if (d > 16 || cut < 13 || cut2 < 13) continue;
          let c = pick(STEEL, 0.62 - (y - 24) / 40 - (x - 16) / 40, x, y, 0.6);
          if (d > 13.4) c = d > 14.8 ? STEEL[5] : STEEL[4];
          px(x, y, c);
        }
      }
      rect(22, 20, 5, 9, STEEL[2]);
    }, "#14102c");
    arc(24, 24, 10, 10, 2.4, 3.9, STEEL[1]);
    ell(17, 24, 2, 2, "#14102c"); px(17, 24, BLUE[2]);
    // 背の鉤
    part(() => poly([[30, 20], [39, 19], [44, 15], [42, 22], [37, 26], [30, 27]], (x, y) => pick(STEEL, 0.85 - (y - 15) / 18, x, y)), "#14102c");
    // 穂先
    part(() => {
      poly([[28, 5], [33, 11], [31, 17], [25, 17], [23, 11]], (x, y) => (x < 28 ? pick(STEEL, 0.9 - (y - 5) / 40, x, y) : pick(STEEL, 0.55 - (y - 5) / 40, x, y)));
    }, "#14102c");
    line(28, 7, 28, 16, STEEL[5]);
    part(() => { rect(23, 17, 11, 3, tube(23, 33, GOLD)); rect(25, 28, 7, 3, tube(25, 31, GOLD)); }, "#3c2404");
    // 腕金
    part(() => {
      path(bez([30, 30], [40, 23], [48, 29], 16), IRON[3], 2);
      path(bez([48, 29], [52, 32], [48, 34], 8), IRON[3], 2);
      line(30, 36, 39, 27, IRON[2]);
    }, "#0c0814");
    // 揺れるランタン
    const sw = Math.sin(ph * 2) * 0.17;
    const hx = 47, hy = 29;
    const at = (dx, dy) => [hx + dx * Math.cos(sw) + dy * Math.sin(sw), hy - dx * Math.sin(sw) + dy * Math.cos(sw)];
    for (let d = 1; d < 8; d += 2) { const p = at(0, d); px(p[0], p[1], IRON[4]); const q = at(0, d + 1); px(q[0], q[1], IRON[1]); }
    const c = at(0, 20);
    const br = Math.sin(ph * 4);
    for (let y = 36; y <= 62; y++) {
      for (let x = 33; x <= 63; x++) {
        const d = Math.hypot(x - c[0], y - c[1]);
        if (d < 13 + br && d > 8 && bayer(x, y) < (13 + br - d) / 10) px(x, y, d < 11 ? "#2c84f0" : "#1850c0");
      }
    }
    part(() => poly([at(-2, 7), at(2, 7), at(8, 13), at(-8, 13)], (x, y) => pick(IRON, 0.9 - (x - 40) / 16, x, y)), "#0c0814");
    part(() => poly([at(-7, 13), at(7, 13), at(7, 27), at(-7, 27)], (x, y) => {
      const d = Math.hypot(x - c[0], y - c[1] - 1) / 10;
      return pick(["#0a1c54", "#10348c", "#1c60c8", "#40a8f0"], 1 - d + br * 0.06, x, y, 1);
    }), "#0c0814");
    // 蒼い炎
    const h = 9 + Math.round(br * 1.4);
    for (let j = 0; j < h; j++) {
      const s = j / h;
      const w = (1 - s) * 3.8 * Math.min(1, j / 3 + 0.6);
      const bend = Math.sin(ph * 6 + j * 0.6) * s * 1.6;
      for (let i = -4; i <= 4; i++) {
        if (Math.abs(i - bend) > w + 0.2) continue;
        const q = at(i, 24 - j);
        const v = Math.abs(i - bend) / (w + 0.5);
        px(q[0], q[1], pick(BLUE, 0.98 - v * 0.55 - s * 0.45, Math.round(q[0]), Math.round(q[1]), 0.4));
      }
    }
    for (const i of [-7, 7]) { const a = at(i, 13), b = at(i, 27); line(a[0], a[1], b[0], b[1], IRON[3], 2); }
    part(() => {
      poly([at(-8, 26), at(9, 26), at(8, 29), at(-7, 29)], IRON[2]);
      poly([at(-2, 29), at(2, 29), at(0, 32)], GOLD[2]);
    }, "#0c0814");
    { const a = at(-7, 26), b = at(8, 26); line(a[0], a[1], b[0], b[1], IRON[4]); }
    // 房飾りと蒼い火の粉
    const sway = Math.round(Math.sin(ph * 2 - 1) * 1.5);
    part(() => { line(24, 30, 21 + sway, 39, "#d42c34", 2); line(25, 30, 24 + sway, 41, "#f86058"); }, "#4c0814");
    for (let i = 0; i < 4; i++) {
      const s = (t + i * 12) % 24;
      if (s < 18) {
        const x = 47 + (i - 1.5) * 8 + Math.sin(s * 0.4 + i) * 2, y = 40 - s * 0.7;
        if (y < 32 || x > 56 || x < 38) { px(x, y, BLUE[3]); if (s < 9) px(x, y + 1, BLUE[1]); }
      }
    }
    twinkle(t, 4, 11, 22, "#9fe4ff", "#14102c");
    twinkle(t, 28, 29, 8, "#9fe4ff", "#14102c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return lantern_halberd_polearm_16bit;
},
function(){
const ghost_orchid_bloom_16bit = (() => {
  // 細い根だけで木に宿り浮かぶ純白の幽霊蘭　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const BARK = ["#24140c", "#402618", "#603c24", "#825834", "#a87c4c", "#c8a070"];
  const ROOT = ["#38544c", "#587c6c", "#80a48c", "#acc8ac", "#d8ecd0"];
  const PETAL = ["#9ca8d0", "#c4cce8", "#e4e8f8", "#f8f8ff", "#ffffff"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 樹皮の幹
    part(() => {
      poly([[9, 6], [24, 6], [22, 18], [25, 32], [22, 48], [26, 61], [8, 61], [10, 46], [7, 30], [10, 16]], (x, y) => {
        const g = Math.sin(x * 1.5 + Math.sin(y * 0.22 + x * 0.3) * 2.4);
        return pick(BARK, 0.74 - (x - 8) / 30 + (g > 0.55 ? -0.32 : g < -0.8 ? 0.16 : 0), x, y, 0.6);
      });
    }, "#140804");
    for (const [x, y] of [[14, 13], [12, 40], [18, 55]]) {
      ell(x, y, 2.5, 3.5, BARK[0]); arc(x, y, 3, 4, 1.8, 4.2, BARK[4]);
    }
    for (const [x, y, r] of [[11, 24, 3], [20, 9, 2], [13, 57, 3]]) {
      ell(x, y, r, r * 0.7, (a, b) => (hash(a, b) > 0.5 ? "#6c9c3c" : "#90bc54"));
    }
    // 気根
    const root = (pts, w) => {
      part(() => {
        for (let i = 0; i + 2 < pts.length; i += 2) path(bez(pts[i], pts[i + 1], pts[i + 2], 20), ROOT[2], w);
      }, "#16281c");
      for (let i = 0; i + 2 < pts.length; i += 2) path(bez(pts[i], pts[i + 1], pts[i + 2], 20).map(p => [p[0], p[1] - 1]), ROOT[3]);
      const e = pts[pts.length - 1];
      part(() => ell(e[0], e[1], 1.3, 1.3, "#a8d858"), "#2c4c10");
    };
    root([[24, 37], [10, 34], [7, 41], [5, 48], [14, 51]], 3);
    root([[25, 34], [16, 26], [8, 22], [4, 17], [7, 9]], 2);
    root([[24, 38], [33, 46], [22, 50], [12, 55], [18, 58]], 3);
    root([[24, 36], [16, 44], [23, 44], [34, 45], [31, 57]], 2);
    root([[23, 32], [30, 20], [20, 15], [14, 9], [23, 6]], 2);
    ell(25, 36, 3.5, 4, ball(24, 35, 4, 5, ROOT)); px(24, 34, ROOT[4]);
    // 花茎
    const dx = Math.round(Math.sin(ph) * 2), dy = Math.round(Math.sin(ph * 2) * 1.6);
    const fx = 45 + dx, fy = 26 + dy;
    part(() => path(bez([26, 35], [31, 17], [fx - 1, fy - 5], 30), "#8cb45c", 2), "#1c3414");
    px(33, 24, "#c8e490"); px(36, 22, "#c8e490");
    // 淡い光
    for (let i = 0; i < 9; i++) {
      const s = (t + i * 16) % 48;
      const x = 36 + (i * 13) % 26 + Math.sin(s / 48 * TAU + i) * 3, y = 55 - s * 0.9 - (i % 3) * 3;
      if (y > 4 && s % 12 < 8) { part(() => px(x, y, s % 6 < 3 ? "#d8f4ff" : "#a8c8f8"), "#4c5c9c"); }
    }
    // 花びら
    const fl = Math.round(Math.sin(ph * 2 - 0.7) * 1.5);
    const petal = (pts) => {
      part(() => poly(pts, (x, y) => {
        const d = Math.hypot(x - fx, y - fy);
        return pick(PETAL, 0.42 + d / 26 - (x - fx + y - fy) / 90, x, y, 0.6);
      }), "#48508c");
    };
    petal([[fx - 2, fy - 1], [fx - 4, fy - 10], [fx - 1, fy - 18 + fl], [fx + 2, fy - 18 + fl], [fx + 3, fy - 9], [fx + 2, fy - 1]]);
    petal([[fx - 1, fy], [fx - 8, fy - 3], [fx - 15, fy - 9 + fl], [fx - 16, fy - 7 + fl], [fx - 10, fy + 2], [fx - 2, fy + 3]]);
    petal([[fx + 1, fy], [fx + 8, fy - 3], [fx + 15, fy - 9 + fl], [fx + 16, fy - 7 + fl], [fx + 10, fy + 2], [fx + 2, fy + 3]]);
    petal([[fx - 2, fy + 1], [fx - 8, fy + 3], [fx - 13, fy + 9 - fl], [fx - 7, fy + 8], [fx - 1, fy + 4]]);
    petal([[fx + 2, fy + 1], [fx + 8, fy + 3], [fx + 13, fy + 9 - fl], [fx + 7, fy + 8], [fx + 1, fy + 4]]);
    // 蛙の脚のような唇弁
    petal([[fx - 3, fy + 2], [fx + 3, fy + 2], [fx + 9, fy + 10], [fx + 9, fy + 15], [fx + 4, fy + 17], [fx + 1, fy + 12], [fx - 1, fy + 12], [fx - 4, fy + 17], [fx - 9, fy + 15], [fx - 9, fy + 10]]);
    const wig = Math.sin(ph * 2 + 1) * 2;
    for (const s of [-1, 1]) {
      part(() => {
        path(bez([fx + s * 6, fy + 16], [fx + s * 7 + wig, fy + 27], [fx + s * 13 + wig, fy + 30], 16), PETAL[3], 2);
        path(bez([fx + s * 13 + wig, fy + 30], [fx + s * 17 + wig, fy + 30], [fx + s * 15 + wig, fy + 26], 8), PETAL[2]);
      }, "#48508c");
    }
    line(fx, fy - 15 + fl, fx, fy - 6, PETAL[1]);
    line(fx - 12, fy - 5 + fl, fx - 5, fy + 1, PETAL[1]);
    line(fx + 12, fy - 5 + fl, fx + 5, fy + 1, PETAL[1]);
    line(fx, fy + 6, fx, fy + 11, PETAL[1]);
    part(() => ell(fx, fy + 1, 3, 3, ball(fx - 1, fy, 4, 4, ["#90b45c", "#c4dc84", "#ecf8b4", "#ffffe0"])), "#48508c");
    px(fx - 1, fy + 1, "#3c6c24"); px(fx + 1, fy + 1, "#3c6c24"); px(fx, fy + 3, "#e8c040");
    twinkle(t, 9, fx + 9, fy - 14, "#a8d8ff", "#48508c");
    twinkle(t, 32, fx - 11, fy + 14, "#a8d8ff", "#48508c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ghost_orchid_bloom_16bit;
},
function(){
const wood_turning_gouge_16bit = (() => {
  // ろくろで木を丸く削る溝付きの挽物ノミ　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const TAU = Math.PI * 2;
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }

  const STEEL = ["#384060", "#5c6888", "#8c98b4", "#bcc8dc", "#e4ecf8", "#ffffff"];
  const HANDLE = ["#3c160c", "#66280e", "#903e14", "#bc5c1e", "#e08430", "#ffb458"];
  const BRASS = ["#6c4404", "#a87408", "#e0ac1c", "#ffd848", "#fff6b0"];
  const AX = 0.737, AY = -0.676, OX = 11, OY = 56;
  function local(x, y) {
    return [(x - OX) * AX + (y - OY) * AY, (x - OX) * -AY + (y - OY) * AX];
  }
  function world(s, v) {
    return [OX + s * AX - v * AY, OY + s * AY + v * AX];
  }
  // 軸に沿った回転体を描く
  function lathe(s0, s1, width, color, edge) {
    part(() => {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const [s, v] = local(x, y);
          if (s < s0 || s > s1) continue;
          const w = width(s);
          if (Math.abs(v) > w) continue;
          px(x, y, color(s, v / (w + 0.01), x, y));
        }
      }
    }, edge);
  }
  const lit = (n) => Math.max(0, Math.cos((n + 0.42) * 1.3));
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 鋼の刃
    const tip = 70;
    lathe(38, tip, (s) => (s > 62 ? 4.8 * Math.sqrt(Math.max(0, 1 - Math.pow((s - 62) / 8.2, 2))) : 4.8),
      (s, n, x, y) => {
        if (n > -0.3 && n < 0.45 && s > 44) return n < -0.08 ? STEEL[0] : n < 0.14 ? STEEL[1] : n < 0.32 ? STEEL[2] : STEEL[4];
        return pick(STEEL, lit(n) * 0.95, x, y, 0.4);
      }, "#14102c");
    // 刃先の光る丸縁
    for (let i = 0; i <= 14; i++) {
      const a = -1.45 + i * 0.207;
      const p = world(62 + Math.cos(a) * 7, Math.sin(a) * 4);
      px(p[0], p[1], W);
    }
    // 口金
    lathe(30, 40, () => 6.4, (s, n, x, y) => {
      if (s < 31.6 || (s > 34 && s < 35.2) || s > 38.6) return pick(BRASS, lit(n) * 0.6, x, y);
      return pick(BRASS, lit(n), x, y, 0.4);
    }, "#2c1804");
    // 木の柄
    const prof = (s) => {
      if (s < 4) return 4 + Math.sqrt(Math.max(0, 1 - Math.pow((4 - s) / 5, 2))) * 2.6;
      return 6.4 + Math.sin(clamp((s - 4) / 18) * Math.PI) * 2 - Math.sin(clamp((s - 20) / 10) * Math.PI) * 2;
    };
    lathe(-1, 30, prof, (s, n, x, y) => {
      let l = lit(n) * 0.92;
      const grain = Math.sin(s * 0.3 + n * 6 + Math.sin(s * 0.2) * 2);
      if (grain > 0.82) l -= 0.22;
      if (Math.abs(s - 7) < 0.8 || Math.abs(s - 9.6) < 0.8) return pick(HANDLE, l - 0.4, x, y);
      if (n < -0.45 && n > -0.7 && s > 10 && s < 27) l += 0.2;
      return pick(HANDLE, l, x, y, 0.4);
    }, "#1e0804");
    // 刃を走る光沢
    const g = 40 + (t % 24) * 1.7;
    for (let k = 0; k < 4; k++) {
      for (let v = -4; v <= 4; v++) {
        const s = g + k - v * 0.5;
        const p = world(s, v);
        const [ls, lv] = local(Math.round(p[0]), Math.round(p[1]));
        if (ls > 41 && ls < 67 && Math.abs(lv) < 4.2 && k < 2 + (v < 0 ? 1 : 0)) px(p[0], p[1], W);
      }
    }
    const e = world(68, -2);
    glint(e[0], e[1], [1, 1, 2, 3, 4, 3, 2, 1][t % 8] * (t >= 24 && t < 32 ? 1 : 0) + 1, "#bfe0ff", "#14102c");
    // 削りくず
    const curl = (x, y, r, a) => {
      part(() => {
        arc(x, y, r, r, a, a + 4.7, "#f0c078", 2);
        arc(x, y, r * 0.45, r * 0.45, a + 3.8, a + 6.6, "#d89c50");
      }, "#6c3c14");
      px(x + Math.cos(a + 1) * r, y + Math.sin(a + 1) * r, "#fff0c8");
    };
    curl(53 + Math.round(Math.sin(ph) * 1.5), 35 + Math.round(Math.sin(ph * 2) * 2), 4.6, ph);
    curl(47 + Math.round(Math.sin(ph + 2) * 1.5), 49 + Math.round(Math.sin(ph * 2 + 2) * 1.5), 3.6, -ph + 2);
    curl(56 + Math.round(Math.sin(ph + 4)), 56 + Math.round(Math.sin(ph * 2 + 4)), 3, ph + 4);
    curl(17, 17 + Math.round(Math.sin(ph * 2 + 1) * 2), 3.4, -ph);
    for (const [x, y, o] of [[40, 56, 0], [60, 45, 2], [24, 25, 4], [12, 29, 1]]) {
      const yy = y + Math.round(Math.sin(ph * 2 + o));
      part(() => { px(x, yy, "#f0c078"); px(x + 1, yy, "#d89c50"); }, "#6c3c14");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wood_turning_gouge_16bit;
},
function(){
const plush_hedgehog_ball_16bit = (() => {
  // ころんと丸まるふわふわハリネズミぬいぐるみ　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const SPINE = ["#4c2c20", "#7c4c30", "#a87048", "#cc9868", "#e8c090", "#fce4c0"];
  const FACE = ["#d8a078", "#ecc098", "#fcdcb8", "#fff0dc", "#fffaf0"];
  const art = (t) => {
    // 縮んでふわっと弾む
    let q = 0, hop = 0;
    if (t >= 6 && t < 16) q = Math.sin((t - 6) / 20 * Math.PI) * 1;
    else if (t >= 16 && t < 20) q = 1 - (t - 16) / 4 * 1.6;
    else if (t >= 20 && t < 32) { q = -0.6 * Math.cos((t - 20) / 12 * Math.PI / 2); hop = Math.round(Math.sin((t - 20) / 12 * Math.PI) * 4); }
    else if (t >= 32 && t < 44) q = Math.sin((t - 32) / 12 * TAU) * 0.35 * (1 - (t - 32) / 12);
    const sx = 0.9 * (1 + q * 0.1), sy = 0.9 * (1 - q * 0.14);
    const base = 62 - hop;
    const cx = 34, cy = base - 26 * sy;
    const X = (x) => cx + x * sx, Y = (y) => cy + y * sy;
    // 足
    for (const d of [-13, 13]) {
      part(() => ell(X(d), base - 3, 6, 3.4, ball(X(d) - 1, base - 4, 7, 5, FACE)), "#4c2414");
      px(X(d) - 2, base - 2, FACE[0]); px(X(d) + 1, base - 2, FACE[0]);
    }
    // 針の毛玉
    part(() => {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const u = (x - cx) / sx, v = (y - cy) / sy;
          const r = Math.hypot(u, v), th = Math.atan2(v, u);
          const k = ((th / TAU * 30) % 1 + 1) % 1;
          const edge = 23 + (1 - Math.abs(k * 2 - 1)) * 3.6;
          if (r > edge) continue;
          px(x, y, ball(cx, cy, 30 * sx, 30 * sy, SPINE.slice(0, 5), 0.8));
        }
      }
    }, "#2c140c");
    // 針の毛並み
    for (let ring = 0; ring < 4; ring++) {
      const n = 26 - ring * 4;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + ring * 0.37;
        const r = 21 - ring * 5.2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        const lite = -0.5 * x - 0.65 * y > 4;
        line(X(x), Y(y), X(x + Math.cos(a) * 4), Y(y + Math.sin(a) * 4), lite ? SPINE[5] : SPINE[1]);
        line(X(x) + 1, Y(y), X(x + Math.cos(a) * 2) + 1, Y(y + Math.sin(a) * 2), lite ? SPINE[3] : SPINE[0]);
      }
    }
    // 耳
    for (const d of [-13, 13]) {
      part(() => ell(X(d), Y(-4), 5, 5, ball(X(d) - 1, Y(-5), 6, 6, FACE)), "#4c2414");
      ell(X(d), Y(-3), 2.5, 2.5, "#f0909c"); px(X(d) - 1, Y(-4), "#ffc0c4");
    }
    // 顔
    part(() => {
      ell(X(0), Y(11), 17 * sx, 13 * sy, ball(X(-3), Y(6), 24, 20, FACE));
      ell(X(-7), Y(3), 9 * sx, 8 * sy, ball(X(-3), Y(6), 24, 20, FACE));
      ell(X(7), Y(3), 9 * sx, 8 * sy, ball(X(-3), Y(6), 24, 20, FACE));
    }, "#6c3c24");
    // 前髪の針
    part(() => {
      poly([[X(-7), Y(-6)], [X(7), Y(-6)], [X(4), Y(-1)], [X(2), Y(-3)], [X(0), Y(3)], [X(-2), Y(-3)], [X(-4), Y(-1)]], SPINE[2]);
    }, null);
    line(X(-4), Y(-6), X(-3), Y(-2), SPINE[4]); line(X(1), Y(-6), X(0), Y(0), SPINE[4]);
    // 目
    const blink = t >= 12 && t < 19;
    for (const d of [-8, 8]) {
      const ex = Math.round(X(d)), ey = Math.round(Y(6));
      if (blink) {
        line(ex - 2, ey, ex, ey + 1, K); line(ex, ey + 1, ex + 2, ey, K);
      } else {
        ell(ex, ey, 2.4, 3, "#140c14");
        rect(ex - 1, ey - 2, 2, 2, W); px(ex + 1, ey + 1, "#8c6c94");
      }
    }
    ell(X(-12), Y(12), 3, 2, "#ff9ca4"); ell(X(12), Y(12), 3, 2, "#ff9ca4");
    part(() => ell(X(0), Y(11), 3.4, 2.6, ball(X(-1), Y(10), 4, 3.6, ["#a82c4c", "#e05470", "#ff8ca0", "#ffd0d8"])), "#4c0c24");
    const my = Math.round(Y(15));
    line(34, my - 1, 34, my, "#6c2c20");
    line(31, my, 32, my + 1, "#6c2c20"); line(32, my + 1, 34, my, "#6c2c20");
    line(34, my, 36, my + 1, "#6c2c20"); line(36, my + 1, 37, my, "#6c2c20");
    // 縫い目
    for (let i = -3; i <= 3; i++) px(X(i * 3.4), Y(21 - i * i * 0.2), "#c08058");
    if (t >= 20 && t < 26) {
      part(() => { line(9, 60, 5, 59, "#f4e0c4"); line(59, 60, 63, 59, "#f4e0c4"); line(11, 63, 7, 63, "#f4e0c4"); line(57, 63, 61, 63, "#f4e0c4"); }, "#8c6c54");
    }
    twinkle(t, 22, 10, 14, "#ffe0a0", "#7c4c30");
    twinkle(t, 28, 58, 18, "#ffc0d0", "#7c4c30");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plush_hedgehog_ball_16bit;
},
function(){
const baseball_pitching_machine_16bit = (() => {
  // 二つの車輪で白球を放つピッチング機械　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }

  const BLUE = ["#0c1c58", "#16349c", "#2058d8", "#4890ff", "#b0dcff"];
  const RUBBER = ["#0c0a14", "#1e1a28", "#342e44", "#544c68", "#847c9c"];
  const METAL = ["#3c4058", "#666c88", "#98a0b8", "#ccd4e4", "#ffffff"];
  function ballAt(x, y, a) {
    part(() => ell(x, y, 5, 5, ball(x - 1, y - 1, 7, 7, ["#8c88a4", "#bcb8cc", "#e4e0ec", "#fdfcff", "#ffffff"])), "#14102c");
    for (const s of [0, Math.PI]) {
      for (let i = -2; i <= 2; i++) {
        const th = a + s + i * 0.42;
        const r = 3.6 - (2 - Math.abs(i)) * 0.8;
        px(x + Math.cos(th) * r, y + Math.sin(th) * r, "#e0242c");
      }
    }
  }
  function wheel(cx, cy, a) {
    part(() => ell(cx, cy, 10.5, 10.5, ball(cx - 2, cy - 2, 13, 13, RUBBER)), "#04020a");
    for (let i = 0; i < 14; i++) {
      const th = a + i / 14 * TAU;
      line(cx + Math.cos(th) * 8.4, cy + Math.sin(th) * 8.4, cx + Math.cos(th + 0.14) * 10, cy + Math.sin(th + 0.14) * 10, RUBBER[4]);
    }
    part(() => ell(cx, cy, 5.5, 5.5, ball(cx - 1, cy - 1, 7, 7, METAL)), "#14102c");
    for (let i = 0; i < 3; i++) {
      const th = a + i / 3 * TAU;
      line(cx, cy, cx + Math.cos(th) * 4.6, cy + Math.sin(th) * 4.6, METAL[0]);
    }
    ell(cx, cy, 1.4, 1.4, "#ffd838");
  }
  const art = (t) => {
    const spin = t / 48 * TAU * 6;
    // 三脚
    const leg = (x0, y0, x1, y1) => {
      part(() => line(x0, y0, x1, y1, METAL[2], 3), "#14102c");
      line(x0 - 1, y0, x1 - 1, y1, METAL[3]);
      part(() => rect(x1 - 3, y1, 7, 2, RUBBER[2]), "#04020a");
    };
    leg(24, 40, 30, 57);
    leg(22, 40, 9, 61);
    leg(29, 40, 45, 61);
    line(14, 53, 39, 53, METAL[1], 2);
    // 球入れの樋
    part(() => poly([[9, 13], [13, 10], [26, 21], [21, 25]], (x, y) => pick(METAL, 0.8 - (y - x) / 30, x, y)), "#14102c");
    const feed = (t % 24) / 24;
    ballAt(15 + (t % 24 >= 14 ? (feed - 0.583) * 12 : 0), 14 + (t % 24 >= 14 ? (feed - 0.583) * 11 : 0), spin * 0.1);
    if (t % 24 >= 14) ballAt(11 + (feed - 0.583) * 10, 10 + (feed - 0.583) * 10, 2);
    // 本体
    const jolt = t % 24 < 3 ? -1 : 0;
    part(() => {
      for (let y = 20; y <= 42; y++) for (let x = 8; x <= 36; x++) {
        const dx = Math.max(14 - x, 0, x - 30), dy = Math.max(25 - y, 0, y - 37);
        if (dx * dx + dy * dy <= 30) px(x + jolt, y, pick(BLUE, 0.78 - (y - 22) / 30 - (x - 18) / 90, x, y, 0.5));
      }
    }, "#04041c");
    line(13 + jolt, 21, 30 + jolt, 21, BLUE[4]);
    rect(10 + jolt, 27, 16, 2, "#ffd838"); rect(10 + jolt, 29, 16, 1, "#c88c10");
    for (let i = 0; i < 4; i++) rect(12 + jolt + i * 4, 33, 2, 6, BLUE[0]);
    ell(31 + jolt, 24, 1.6, 1.6, t % 12 < 6 ? "#ff5448" : "#901c2c");
    px(10 + jolt, 24, METAL[3]); px(10 + jolt, 39, METAL[3]);
    // 車輪の支え
    part(() => poly([[28, 22], [42, 13], [46, 18], [38, 31], [46, 44], [42, 49], [28, 40]], BLUE[1]), "#04041c");
    line(30, 22, 42, 14, BLUE[3]);
    wheel(42, 17, spin);
    wheel(42, 45, -spin);
    // 投げ出される白球
    const s = t % 24;
    if (s >= 14) {
      ballAt(27 + (s - 14) * 1.2, 31, (s - 14) * 0.5);
    } else if (s < 7) {
      const x = 39 + s * 3.4;
      const y = 31 + s * s * 0.08;
      part(() => {
        for (let i = 0; i < 3; i++) {
          const len = 4 + s * 2 - (i === 1 ? 0 : 3);
          line(Math.max(34, x - 6 - len), y - 3 + i * 3, x - 7, y - 3 + i * 3, i === 1 ? W : "#a8e0ff");
        }
      }, "#28509c");
      ballAt(Math.min(56, x), y, s * 1.3);
    } else {
      ballAt(56 + (s - 7) * 0.2, 35 + (s - 7) * (s - 7) * 0.45, s * 1.3);
    }
    if (s < 3) glint(50, 20, 3 - s, "#ffe458", "#7a4a08");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return baseball_pitching_machine_16bit;
}
]);
