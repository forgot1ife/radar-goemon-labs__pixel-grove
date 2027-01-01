window.pixelBatch("9171-16bit",[
function(){
const equip_chainmail_shirt_16bit = (() => {
  const S = 68;
  const K = "#201c2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const MAIL = ["#282d3f", "#454f69", "#6c7894", "#98a6c4", "#ccd7ed", "#ffffff"].map(c32);
  const LEATHER = ["#361c17", "#613324", "#914f34", "#bf724c"].map(c32);
  const BRASS = ["#6e4714", "#b88224", "#f0c248", "#fff09e"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, MAIL[5]]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : MAIL[5];
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const wavePos = f * 1.9 - 10;
    main.fill(0);
    post.length = 0;

    // Back collar dark interior opening
    part(() => {
      poly([[25, 11], [43, 11], [43, 19], [25, 19]], (x, y) => {
        return y < 14 ? MAIL[0] : c32("#191726");
      });
    }, KC);

    // Full chainmail hauberk body + short sleeves + scalloped hem
    part(() => {
      const outline = [
        [24, 11], [29, 15], [39, 15], [44, 11],
        [52, 13], [60, 22], [56, 33], [48, 30],
        [48, 41], [51, 56], [47, 58], [44, 56],
        [40, 59], [36, 56], [34, 59], [31, 56],
        [27, 59], [23, 56], [19, 58], [17, 56],
        [20, 41], [20, 30], [12, 33], [8, 22], [16, 13]
      ];
      poly(outline, (x, y) => {
        // Interlocking 4x3 staggered chainmail ring pattern
        const row = Math.floor(y / 3);
        const ry = y % 3;
        const ox = (row & 1) ? 2 : 0;
        const rx = (x + ox) % 4;
        // Ring shape mask: hole in middle of each ring
        const isHole = (ry === 1 && (rx === 1 || rx === 2));
        // Subtle 3D torso cylinder shading (left sunlit, right shaded, folds near waist)
        const nx = (x - 34) / 22;
        const waistPinch = Math.exp(-Math.pow((y - 40) / 6, 2)) * -0.14;
        const fold = Math.sin((x - 34) * 0.45) * 0.06 * (y > 41 ? 1.8 : 0.4);
        // Metallic sheen wave rippling across chainmail rings!
        const dist = (x - 10) * 0.65 + (y - 12) * 0.75 - wavePos;
        const ripple = Math.exp(-(dist * dist) / 26) * 0.48 + Math.sin(ph + x * 0.14 - y * 0.1) * 0.05;
        let l = 0.56 - nx * 0.28 - (y - 12) * 0.004 + waistPinch + fold + ripple;
        if (isHole) return MAIL[0];
        if (ry === 0 && (rx === 1 || rx === 2)) l += 0.16; // top arc of iron link
        if (ry === 2 && rx === 0) l -= 0.14; // link shadow
        // Dark leather underarm seam hint
        if ((x === 20 || x === 48) && y >= 22 && y <= 31) l -= 0.3;
        // Hem shadow band
        if (y >= 54) l -= 0.16;
        return rampPick(MAIL, l);
      });

      // Dark leather trim lining collar & sleeve cuffs
      line(24, 12, 29, 16, LEATHER[2]);
      line(29, 16, 39, 16, LEATHER[1]);
      line(39, 16, 44, 12, LEATHER[0]);
      line(25, 13, 29, 17, LEATHER[3]);
      line(39, 17, 43, 13, LEATHER[2]);
      // Left & right cuff trims
      line(10, 23, 13, 32, LEATHER[2]);
      line(58, 23, 55, 32, LEATHER[1]);
      // Center vertical neck lacing slit
      line(34, 17, 34, 24, LEATHER[0]);
      px(33, 18, LEATHER[2]); px(35, 18, LEATHER[2]);
      px(33, 21, LEATHER[2]); px(35, 21, LEATHER[2]);
      px(34, 20, MAIL[4]);

      // Heavy cinched leather waist belt with brass buckle
      poly([[19, 39], [49, 39], [49, 44], [19, 44]], (x, y) => {
        const ny = y - 39;
        const lit = ny === 0 ? 0.85 : ny === 1 ? 0.65 : ny === 4 ? 0.15 : 0.42;
        return rampPick(LEATHER, lit - (x - 19) * 0.008);
      });
      // Belt loops & studs
      for (const sx of [23, 27, 41, 45]) {
        px(sx, 41, BRASS[2]);
        px(sx, 42, BRASS[0]);
      }
      // Ornate central brass buckle
      rect(30, 38, 8, 7, BRASS[1]);
      rect(31, 39, 6, 5, BRASS[2]);
      rect(32, 40, 4, 3, LEATHER[0]);
      line(31, 39, 36, 39, BRASS[3]);
      rect(34, 40, 1, 3, BRASS[2]);
      // Hanging leather strap tail
      rect(39, 43, 3, 5, LEATHER[1]);
      px(39, 44, LEATHER[2]);
      px(41, 47, BRASS[1]);
    }, KC);

    // Subtle crisp chainmail link sparkles following the sheen wave
    const s1 = (f + 44) % 48;
    if (s1 < 9) star(24, 24, [0, 1, 2, 3, 2, 1, 0, 0, 0][s1], MAIL[4]);
    const s2 = (f + 22) % 48;
    if (s2 < 9) star(41, 32, [0, 1, 2, 3, 2, 1, 0, 0, 0][s2], MAIL[4]);
    const s3 = (f + 10) % 48;
    if (s3 < 8) star(28, 49, [0, 1, 2, 2, 1, 0, 0, 0][s3], MAIL[4]);

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_chainmail_shirt_16bit;
},
function(){
const equip_wizard_robe_blue_16bit = (() => {
  const S = 68;
  const K = "#191830";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const ROBE = ["#101c4a", "#193078", "#2650b0", "#427be0", "#7ab0ff"].map(c32);
  const GOLD = ["#734914", "#b88224", "#f0c248", "#fff09e", "#ffffff"].map(c32);
  const INNER = c32("#0c112e");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function goldStar(cx, cy, bright) {
    const col = bright ? GOLD[4] : GOLD[2];
    const arm = bright ? GOLD[3] : GOLD[1];
    px(cx, cy, col);
    px(cx - 1, cy, arm); px(cx + 1, cy, arm);
    px(cx, cy - 1, arm); px(cx, cy + 1, arm);
    if (bright) {
      px(cx - 2, cy, GOLD[2]); px(cx + 2, cy, GOLD[2]);
      px(cx, cy - 2, GOLD[2]); px(cx, cy + 2, GOLD[2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const w1 = Math.round(Math.sin(ph) * 2.2);
    const w2 = Math.round(Math.sin(ph - 1.1) * 2.8);
    const sl = Math.round(Math.sin(ph - 0.6) * 1.8);
    main.fill(0);
    post.length = 0;

    // Deep hooded back collar opening
    part(() => {
      poly([[25, 9], [43, 9], [44, 18], [24, 18]], INNER);
    }, KC);

    // Wide flowing wizard robe body with undulating sleeves & bell hem
    part(() => {
      const robePts = [
        [24, 9], [28, 12], [34, 14], [40, 12], [44, 9],
        [52, 13], [59 + sl, 28], [55 + sl, 37], [47, 32],
        [45, 36], [51 + w1, 49], [54 + w2, 59],
        [46 + w2, 61], [38 + w1, 59], [34 + w1, 61],
        [26 + w1, 59], [16 + w2, 61], [14 + w2, 58],
        [19 + w1, 49], [23, 36], [21, 32],
        [13 - sl, 37], [9 - sl, 28], [16, 13]
      ];
      poly(robePts, (x, y) => {
        const nx = (x - 34) / 22;
        const drape = Math.sin((x - 34 - w1 * 0.5) * 0.42) * (y > 32 ? 0.22 : 0.08);
        const l = 0.52 - nx * 0.26 + drape - (y - 10) * 0.005;
        return rampPick(ROBE, l);
      });

      // Vertical shadow crease lines inside flowing skirt
      line(27, 36, 22 + w2, 58, ROBE[0]);
      line(41, 36, 46 + w2, 58, ROBE[0]);
      line(29, 36, 24 + w2, 56, ROBE[3]);
      line(39, 36, 44 + w2, 56, ROBE[2]);

      // Wide gold embroidered hem trim curving with breeze
      line(15 + w2, 57, 26 + w1, 56, GOLD[2]);
      line(26 + w1, 56, 34 + w1, 58, GOLD[2]);
      line(34 + w1, 58, 46 + w2, 58, GOLD[1]);
      line(46 + w2, 58, 53 + w2, 56, GOLD[1]);
      line(15 + w2, 58, 26 + w1, 57, GOLD[3]);
      line(26 + w1, 57, 34 + w1, 59, GOLD[3]);
      line(34 + w1, 59, 46 + w2, 59, GOLD[2]);

      // Wide gold cuff borders on sleeves
      line(10 - sl, 27, 13 - sl, 35, GOLD[3]);
      line(11 - sl, 27, 14 - sl, 35, GOLD[1]);
      line(58 + sl, 27, 55 + sl, 35, GOLD[2]);
      line(57 + sl, 27, 54 + sl, 35, GOLD[0]);

      // High standing arcane collar / cowl with gold piping
      poly([[23, 10], [27, 13], [34, 24], [34, 18], [26, 10]], GOLD[2]);
      poly([[45, 10], [41, 13], [34, 24], [34, 18], [42, 10]], GOLD[1]);
      // Inner shadow V-neck
      poly([[27, 11], [41, 11], [34, 22]], INNER);
      // Central front gold embroidered placket stripe
      line(33, 23, 33 + Math.round(w1 * 0.4), 58, GOLD[3]);
      line(34, 23, 34 + Math.round(w1 * 0.4), 58, GOLD[2]);
      line(35, 23, 35 + Math.round(w1 * 0.4), 58, GOLD[0]);

      // Gold braided rope sash belt & hanging tassel
      line(22, 33, 46, 33, GOLD[3]);
      line(22, 34, 46, 34, GOLD[2]);
      line(22, 35, 46, 35, GOLD[0]);
      // Center knot & swinging tassel cord
      px(33, 33, GOLD[3]); px(34, 34, GOLD[3]); px(35, 33, GOLD[1]);
      line(34, 35, 37 + Math.round(w1 * 0.7), 44, GOLD[2]);
      px(37 + Math.round(w1 * 0.7), 45, GOLD[3]);
      px(38 + Math.round(w1 * 0.7), 45, GOLD[1]);
      px(37 + Math.round(w1 * 0.7), 46, GOLD[2]);

      // Golden embroidered stars across shoulders, sleeves & skirt
      const stars = [
        [20, 21, 0], [48, 22, 12],
        [26, 26, 24], [42, 26, 36],
        [24 + Math.round(w1 * 0.5), 46, 6],
        [44 + Math.round(w1 * 0.5), 46, 30],
        [28 + Math.round(w2 * 0.5), 52, 18],
        [40 + Math.round(w2 * 0.5), 52, 42]
      ];
      for (const [sx, sy, off] of stars) {
        const bright = ((f + off) % 48) < 10;
        goldStar(sx, sy, bright);
      }
      // Small golden crescent motif on left chest
      px(26, 20, GOLD[3]); px(25, 21, GOLD[2]); px(25, 22, GOLD[2]); px(26, 23, GOLD[2]);
    }, KC);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_wizard_robe_blue_16bit;
},
function(){
const equip_iron_gloves_16bit = (() => {
  const S = 68;
  const K = "#1f1d2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const STEEL = ["#252c40", "#44506e", "#6f7f9e", "#a8b8d4", "#e0ebfc", "#ffffff"].map(c32);
  const LEATHER = ["#2e1a1c", "#522f2c", "#7d4b40"].map(c32);
  const GOLD = ["#734914", "#b88224", "#f0c248", "#fff09e"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, STEEL[5]]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : STEEL[5];
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function drawGauntlet(cx, side, flex, sweep) {
    const dy = Math.round(flex * -2.2);
    const clench = flex > 0.55 ? 1 : 0;

    part(() => {
      poly([[cx - 9, 49], [cx + 9, 49], [cx + 11, 56], [cx - 11, 56]], (x, y) => y < 52 ? LEATHER[0] : LEATHER[1]);
    }, KC);

    part(() => {
      poly([
        [cx - 8, 39 + dy], [cx + 8, 39 + dy],
        [cx + 11, 54], [cx - 11, 54]
      ], (x, y) => {
        const nx = (x - cx) / 10;
        const sheen = Math.abs((x - 10) * 0.7 + (y - 20) * 0.5 - sweep) < 2.4 ? 0.36 : 0;
        return rampPick(STEEL, 0.5 - nx * 0.36 - side * 0.08 + sheen);
      });
      line(cx - 10, 52, cx + 10, 52, GOLD[2]);
      line(cx - 10, 53, cx + 10, 53, GOLD[0]);
      px(cx - 7, 45 + dy, GOLD[3]);
      px(cx + 7, 45 + dy, GOLD[2]);
      line(cx - 7, 40 + dy, cx + 7, 40 + dy, STEEL[0]);
    }, KC);

    part(() => {
      poly([
        [cx - 10, 26 + dy + clench],
        [cx + 10, 26 + dy + clench],
        [cx + 9, 40 + dy],
        [cx - 9, 40 + dy]
      ], (x, y) => {
        const nx = (x - cx) / 10;
        const lame = ((y - (26 + dy)) % 4 === 0) ? -0.28 : 0;
        const sheen = Math.abs((x - 10) * 0.7 + (y - 20) * 0.5 - sweep) < 2.4 ? 0.42 : 0;
        return rampPick(STEEL, 0.56 - nx * 0.36 - side * 0.06 + lame + sheen);
      });
      line(cx - 8, 29 + dy + clench, cx + 5, 29 + dy + clench, STEEL[4]);
      line(cx - 8, 33 + dy, cx + 5, 33 + dy, STEEL[3]);
      line(cx - 7, 37 + dy, cx + 5, 37 + dy, STEEL[3]);
    }, KC);

    part(() => {
      const tx = cx - side * 11;
      const tTop = 27 + dy + clench;
      poly([
        [cx - side * 7, 35 + dy],
        [tx, 30 + dy],
        [tx + side * 1, tTop],
        [cx - side * 5, 29 + dy + clench]
      ], (x, y) => rampPick(STEEL, 0.62 - (y - 27) * 0.045));
      px(tx, 29 + dy, STEEL[4]);
    }, KC);

    part(() => {
      poly([
        [cx - 10, 23 + dy + clench],
        [cx + 10, 23 + dy + clench],
        [cx + 10, 27 + dy + clench],
        [cx - 10, 27 + dy + clench]
      ], (x, y) => {
        const bump = Math.cos((x - cx) * 0.78) * 0.18;
        return rampPick(STEEL, 0.6 - (x - cx) * 0.032 + bump);
      });
      for (let i = 0; i < 4; i++) {
        const fx = cx - 7.5 + i * 5;
        const fTop = 14 + dy + clench * 2 + (i === 0 || i === 3 ? 2 : 0);
        const fBot = 24 + dy + clench;
        ell(fx, (fTop + fBot) * 0.5, 2.3, (fBot - fTop) * 0.5 + 0.5, (x, y, u, v) => {
          const joint = Math.abs(v) < 0.18 ? -0.28 : 0;
          const sheen = Math.abs((x - 10) * 0.7 + (y - 20) * 0.5 - sweep) < 2.4 ? 0.34 : 0;
          return rampPick(STEEL, 0.54 - u * 0.28 - v * 0.22 + joint + sheen);
        });
        px(Math.round(fx - 1), Math.round(fTop + 2), STEEL[4]);
      }
      for (const kx of [cx - 7, cx - 2, cx + 3, cx + 7]) {
        px(kx, 25 + dy + clench, GOLD[3]);
      }
    }, KC);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const flexL = Math.sin(f * Math.PI * 2 / 48) * 0.5 + 0.5;
    const flexR = Math.sin(f * Math.PI * 2 / 48 + Math.PI * 0.35) * 0.5 + 0.5;
    const sweep = ((f + 16) % 48) * 2.2 - 18;
    main.fill(0);
    post.length = 0;

    drawGauntlet(20, -1, flexL, sweep);
    drawGauntlet(48, 1, flexR, sweep);

    const t1 = (f + 40) % 48;
    if (t1 < 9) star(17, 23, [0, 1, 2, 3, 2, 1, 0, 0, 0][t1], STEEL[3]);
    const t2 = (f + 18) % 48;
    if (t2 < 9) star(46, 22, [0, 1, 2, 3, 2, 1, 0, 0, 0][t2], STEEL[3]);

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_gloves_16bit;
},
function(){
const equip_gold_crown_16bit = (() => {
  const S = 68;
  const K = "#291820";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const GOLD = ["#5e310d", "#9e5c16", "#db9925", "#ffd147", "#fff18c", "#fffde0"].map(c32);
  const VELVET = ["#4d0c1f", "#801630", "#b8283b", "#eb525a", "#ff8d87"].map(c32);
  const RUBY = ["#5e0b22", "#a81834", "#eb364a", "#ff8285", "#ffffff"].map(c32);
  const SAPPHIRE = ["#0f2666", "#1d4db5", "#3b8cff", "#91d4ff", "#ffffff"].map(c32);
  const PEARL = ["#9e94ad", "#cfc7db", "#f2eeff", "#ffffff"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, c32("#ffffff")]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : c32("#ffffff");
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function drawGem(cx, cy, rx, ry, ramp, glow) {
    ell(cx, cy, rx + 0.8, ry + 0.8, (x, y, u, v) => (u + v < 0) ? GOLD[5] : GOLD[0]);
    ell(cx, cy, rx, ry, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
      let l = 0.25 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
      if (glow) l += 0.22;
      return rampPick(ramp, l);
    });
    px(Math.round(cx - 1), Math.round(cy - 1), ramp[ramp.length - 1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.0);
    main.fill(0);
    post.length = 0;

    // Back dark rim curve for 3D crown ring depth
    part(() => {
      poly([[15, 31 + bob], [21, 20 + bob], [47, 20 + bob], [53, 31 + bob]], GOLD[0]);
      // Soft crimson velvet inner cap dome
      ell(25, 29 + bob, 11, 10, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(VELVET, 0.22 + 0.72 * Math.max(0, -0.4 * u - 0.55 * v + 0.68 * z));
      });
      ell(43, 29 + bob, 11, 10, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(VELVET, 0.16 + 0.64 * Math.max(0, -0.4 * u - 0.55 * v + 0.68 * z));
      });
      ell(34, 26 + bob, 12, 10, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        return rampPick(VELVET, 0.24 + 0.72 * Math.max(0, -0.42 * u - 0.55 * v + 0.7 * z));
      });
      // Tuft crease
      line(34, 17 + bob, 34, 29 + bob, VELVET[0]);
    }, KC);

    // Ornate scalloped gold crown front peaks & band
    part(() => {
      // Sculpted royal gold crown body
      const pts = [
        [10, 50 + bob],
        [7, 27 + bob],
        [15, 34 + bob],
        [21, 22 + bob],
        [27, 33 + bob],
        [34, 17 + bob],
        [41, 33 + bob],
        [47, 22 + bob],
        [53, 34 + bob],
        [61, 27 + bob],
        [58, 50 + bob],
        [48, 54 + bob],
        [34, 55 + bob],
        [20, 54 + bob]
      ];
      poly(pts, (x, y) => {
        const nx = (x - 34) / 26;
        const ny = (y - (34 + bob)) / 22;
        const shine = Math.exp(-Math.pow((x - 24) / 10, 2)) * 0.22;
        return rampPick(GOLD, 0.58 - nx * 0.32 - ny * 0.12 + shine);
      });

      // Lower curved band ridge piping
      for (let x = 11; x <= 57; x++) {
        const u = (x - 34) / 24;
        const curveY = Math.round(42 + bob + (1 - u * u) * 2.5);
        px(x, curveY, GOLD[5]);
        px(x, curveY + 1, GOLD[2]);
        px(x, curveY + 8, GOLD[0]);
        const botY = Math.round(51 + bob + (1 - u * u) * 2.5);
        px(x, botY, GOLD[3]);
      }

      // Little pearl beading trim along base band
      for (let x = 14; x <= 54; x += 5) {
        const u = (x - 34) / 24;
        const py = Math.round(42 + bob + (1 - u * u) * 2.5);
        px(x, py - 1, PEARL[3]);
      }

      // Central top cross/orb finial above middle peak
      ell(34, 15 + bob, 3.0, 2.8, (x, y, u, v) => (u + v < 0) ? GOLD[5] : GOLD[1]);
      line(34, 9 + bob, 34, 13 + bob, GOLD[4]);
      line(32, 11 + bob, 36, 11 + bob, GOLD[4]);
      px(34, 11 + bob, GOLD[5]);

      // Glowing ivory pearls perched atop side peaks
      for (const [tx, ty] of [[7, 25 + bob], [21, 20 + bob], [47, 20 + bob], [61, 25 + bob]]) {
        ell(tx, ty, 2.6, 2.6, (x, y, u, v) => {
          return rampPick(PEARL, 0.55 - u * 0.35 - v * 0.35);
        });
        px(tx - 1, ty - 1, PEARL[3]);
      }

      // Five band jewels gleaming sequentially across 48 frames!
      const gIdx = Math.floor(f / 9.6);
      drawGem(16, 47 + bob, 2.8, 2.8, RUBY, gIdx === 0);
      drawGem(25, 48 + bob, 2.8, 2.8, SAPPHIRE, gIdx === 1);
      drawGem(34, 49 + bob, 4.0, 3.8, RUBY, gIdx === 2);
      drawGem(43, 48 + bob, 2.8, 2.8, SAPPHIRE, gIdx === 3);
      drawGem(52, 47 + bob, 2.8, 2.8, RUBY, gIdx === 4);

      // Tiny accent sapphires on mid peaks
      drawGem(21, 31 + bob, 2.0, 2.0, SAPPHIRE, gIdx === 1);
      drawGem(47, 31 + bob, 2.0, 2.0, SAPPHIRE, gIdx === 3);
      drawGem(34, 30 + bob, 2.4, 2.4, PEARL, gIdx === 2);
    }, KC);

    // Sequential jewel sparkle stars!
    const sparkDefs = [
      [16, 46 + bob, 0, RUBY[3]],
      [25, 47 + bob, 10, SAPPHIRE[3]],
      [34, 47 + bob, 20, RUBY[3]],
      [43, 47 + bob, 30, SAPPHIRE[3]],
      [52, 46 + bob, 40, RUBY[3]],
      [34, 14 + bob, 14, GOLD[4]]
    ];
    for (const [sx, sy, at, col] of sparkDefs) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        star(sx, sy, [0, 1, 2, 3, 3, 2, 1, 0][dt], col);
      }
    }

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_gold_crown_16bit;
},
function(){
const equip_emerald_pendant_16bit = (() => {
  const S = 68;
  const K = "#1f1d24";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const GOLD = ["#613610", "#a6671a", "#e6aa2e", "#ffe066", "#fff8c4"].map(c32);
  const EMER = ["#0b3d2c", "#146e48", "#1fa863", "#52e388", "#a8ffc2", "#ffffff"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, EMER[5]]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : EMER[5];
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const swing = Math.sin(ph) * 2.8;
    const bx = 34 + Math.round(swing * 0.55);
    const gx = 34 + Math.round(swing);
    const flash = Math.sin(f * Math.PI * 2 / 24) * 0.5 + 0.5;
    main.fill(0);
    post.length = 0;

    // Gold link necklace chain looping from upper shoulders down to bail
    part(() => {
      // Back clasp arc across top
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const x = 16 + u * 36;
        const y = 9 + Math.sin(u * Math.PI) * -1 + Math.abs(u - 0.5) * 4;
        ell(x, y, 1.5, 1.3, i % 2 ? GOLD[1] : GOLD[3]);
      }
      // Left & right swinging link chains
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const lx = 16 + (bx - 2 - 16) * Math.pow(t, 0.88);
        const ly = 11 + (30 - 11) * Math.pow(t, 0.72);
        const rx = 52 + (bx + 2 - 52) * Math.pow(t, 0.88);
        const ry = 11 + (30 - 11) * Math.pow(t, 0.72);
        const brightL = i % 2 === 0;
        ell(lx, ly, 1.8, 1.5, brightL ? GOLD[3] : GOLD[1]);
        ell(rx, ry, 1.8, 1.5, brightL ? GOLD[2] : GOLD[0]);
      }
    }, KC);

    // Ornate gold bail mount & scrolled cradle prongs
    part(() => {
      // Loop ring & bezel crown
      ell(bx, 29, 3.8, 4.2, (x, y, u, v) => {
        if (u * u + v * v < 0.25) return 0;
        return rampPick(GOLD, 0.65 - u * 0.35 - v * 0.3);
      });
      // Leafy side filigree wings embracing emerald top
      poly([[bx, 31], [gx - 11, 35], [gx - 9, 41], [gx - 2, 36]], (x, y) => {
        return y < 36 ? GOLD[4] : GOLD[2];
      });
      poly([[bx, 31], [gx + 11, 35], [gx + 9, 41], [gx + 2, 36]], (x, y) => {
        return y < 36 ? GOLD[3] : GOLD[1];
      });
      // Tiny gold bezel bead at crown center
      ell(bx, 32.5, 2.2, 2.2, GOLD[4]);
    }, KC);

    // Faceted glowing emerald teardrop pendant!
    part(() => {
      // Outer gold frame rim hugging teardrop
      poly([
        [gx, 32], [gx + 9, 40], [gx + 11, 48], [gx + 7, 56],
        [gx, 60], [gx - 7, 56], [gx - 11, 48], [gx - 9, 40]
      ], (x, y) => {
        const nx = (x - gx) / 11;
        return rampPick(GOLD, 0.68 - nx * 0.35 - (y - 34) * 0.012);
      });

      // Inner crystal emerald teardrop body
      poly([
        [gx, 34], [gx + 7, 41], [gx + 9, 48], [gx + 5.5, 54.5],
        [gx, 58], [gx - 5.5, 54.5], [gx - 9, 48], [gx - 7, 41]
      ], (x, y) => {
        const dx = x - gx;
        const dy = y - 47;
        // Distinct 8-plane emerald cut facet shading!
        if (Math.abs(dx) < 3.6 && Math.abs(dy + 0.5) < 5.5) {
          // Central table facet
          return rampPick(EMER, 0.62 - dx * 0.05 - dy * 0.03 + flash * 0.16);
        }
        if (dx < 0 && dy < 0) return EMER[4];
        if (dx >= 0 && dy < 0) return EMER[2];
        if (dx < 0 && dy >= 0) return EMER[2];
        if (dy > 5) return EMER[0];
        return EMER[1];
      });

      // Bright crisp inner facet ridge lines
      const lTop = [gx - 3.5, 41.5], rTop = [gx + 3.5, 41.5];
      const lBot = [gx - 3.5, 52], rBot = [gx + 3.5, 52];
      // Specular gleam bar upper-left facet
      px(gx - 5, 42, EMER[5]); px(gx - 4, 41, EMER[5]);
      px(gx - 6, 44, EMER[4]); px(gx - 5, 43, EMER[5]);
      // Table inner bevel highlight
      for (let x = lTop[0]; x <= rTop[0]; x++) px(x, lTop[1], EMER[4]);
      for (let y = lTop[1]; y <= lBot[1]; y++) px(lTop[0], y, EMER[4]);
      // Bottom glow bounce light inside crystal
      if (flash > 0.4) {
        px(gx + 1, 53, EMER[4]);
        px(gx, 54, EMER[3]);
      }
      // Clasp gold prongs gripping sides of teardrop
      px(gx - 9, 44, GOLD[3]); px(gx - 9, 45, GOLD[2]);
      px(gx + 9, 44, GOLD[2]); px(gx + 9, 45, GOLD[0]);
      px(gx, 59, GOLD[3]);
    }, KC);

    // Shimmering green-white star twinkles
    const t1 = (f + 4) % 48;
    if (t1 < 10) star(gx - 4, 42, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][t1], EMER[4]);
    const t2 = (f + 26) % 48;
    if (t2 < 9) star(gx + 3, 52, [0, 1, 2, 3, 2, 1, 0, 0, 0][t2], EMER[3]);
    const t3 = (f + 16) % 48;
    if (t3 < 8) star(bx, 31, [0, 1, 2, 2, 1, 0, 0, 0][t3], GOLD[4]);

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_emerald_pendant_16bit;
},
function(){
const equip_feather_hat_16bit = (() => {
  const S = 68;
  const K = "#201724";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const GREEN = ["#122e22", "#1c5238", "#2d7d4f", "#52b068", "#88d48c"].map(c32);
  const LEATHER = ["#3b1c17", "#6e3422", "#a85736", "#d47f53"].map(c32);
  const GOLD = ["#704614", "#bd8624", "#f2c649", "#fff2a6"].map(c32);
  const FEATHER = ["#5e1022", "#9e1a32", "#db303e", "#ff665c", "#ffb09c"].map(c32);
  const QUILL = c32("#fff2db");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function drawFeather(f) {
    const ph = f * Math.PI * 2 / 48;
    const tipSwayX = Math.sin(ph) * 2.8;
    const tipSwayY = Math.cos(ph * 2) * 1.1;

    part(() => {
      // Sleek curved bard plume silhouette with clean notched vane & central quill!
      const spine = [];
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const sw = Math.pow(u, 1.55);
        const cx = 40 + u * 18 - Math.sin(u * Math.PI * 0.92) * 5 + tipSwayX * sw;
        const cy = 38 - u * 27 - Math.sin(u * Math.PI * 0.5) * 3 + tipSwayY * sw;
        spine.push([cx, cy]);
        if (u < 0.08) continue;

        // Asymmetric sleek feather vane width (wider upper-left vane, crisp notches)
        const baseW = Math.sin(Math.pow(u, 0.72) * Math.PI) * 4.4 + 0.6;
        const notchL = (i === 13 || i === 23) ? 0.52 : 1.0;
        const notchR = (i === 17 || i === 27) ? 0.48 : 1.0;
        const wL = baseW * 0.85 * notchL;
        const wR = baseW * 1.15 * notchR;
        // Normal perpendicular to plume sweep
        const nx = 0.82, ny = 0.57;

        for (let k = -Math.ceil(wL); k <= Math.ceil(wR); k++) {
          const fx = cx + k * nx;
          const fy = cy + k * ny;
          if (k < -wL || k > wR) continue;
          // Smooth sunlit upper-left vane vs rich crimson lower-right vane
          let l = k < 0 ? 0.74 + u * 0.14 : 0.42 - (k / (wR || 1)) * 0.34;
          if (i % 7 === 0 && k > 0) l -= 0.15;
          px(fx, fy, rampPick(FEATHER, l));
        }
      }
      // Clear continuous ivory central quill shaft along spine
      for (let i = 0; i < spine.length - 4; i++) {
        const [sx, sy] = spine[i];
        px(sx, sy, i < 6 ? QUILL : (i < 22 ? FEATHER[4] : FEATHER[2]));
      }
      // Graceful feathered tip wisps
      const [ex, ey] = spine[spine.length - 1];
      px(ex + 1, ey, FEATHER[3]);
      px(ex + 2, ey + 1, FEATHER[2]);
    }, KC);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const brimSway = Math.round(Math.sin(ph - 0.8) * 0.8);
    main.fill(0);

    part(() => {
      ell(32, 46, 23, 8.5, (x, y, u, v) => rampPick(GREEN, 0.25 - u * 0.15 - v * 0.15));
    }, KC);

    part(() => {
      const crown = [
        [16, 44], [14, 32], [20, 22], [32, 19],
        [43, 24], [47, 36], [46, 44]
      ];
      poly(crown, (x, y) => {
        const nx = (x - 28) / 17;
        const ny = (y - 29) / 15;
        const crease = Math.exp(-Math.pow((x - 24 + (y - 28) * 0.3) / 3.5, 2)) * -0.18;
        return rampPick(GREEN, 0.68 - nx * 0.38 - ny * 0.22 + crease);
      });
      line(18, 28, 28, 22, GREEN[4]);
      line(19, 29, 27, 24, GREEN[3]);
      line(22, 31, 30, 35, GREEN[0]);
      line(34, 24, 41, 31, GREEN[1]);
    }, KC);

    part(() => {
      poly([[15, 38], [28, 41], [46, 37], [46, 43], [28, 47], [15, 44]], (x, y) => {
        const nx = (x - 28) / 18;
        const bot = y > 43 ? -0.18 : 0.1;
        return rampPick(LEATHER, 0.58 - nx * 0.32 + bot);
      });
      line(16, 39, 28, 42, LEATHER[3]);
      line(29, 42, 45, 38, LEATHER[2]);
      poly([[24, 39], [31, 40], [31, 46], [24, 45]], GOLD[2]);
      poly([[25, 40], [30, 41], [30, 45], [25, 44]], GOLD[3]);
      poly([[26, 41], [29, 41.5], [29, 43.5], [26, 43]], LEATHER[0]);
      line(27, 41, 27, 44, GOLD[2]);
      px(24, 39, GOLD[3]);
    }, KC);

    part(() => {
      const brim = [
        [7, 44 + brimSway], [16, 41], [30, 45], [46, 41],
        [56, 35 - brimSway], [57, 41 - brimSway],
        [45, 51], [29, 55], [13, 52], [6, 48 + brimSway]
      ];
      poly(brim, (x, y) => {
        const nx = (x - 28) / 26;
        const ny = (y - 46) / 10;
        const rimLip = y < 44 ? 0.18 : 0;
        return rampPick(GREEN, 0.58 - nx * 0.25 - ny * 0.22 + rimLip);
      });
      line(8, 45 + brimSway, 17, 42, GREEN[4]);
      line(17, 42, 29, 46, GREEN[3]);
      line(31, 46, 46, 42, GREEN[3]);
      line(46, 42, 55, 36 - brimSway, GREEN[4]);
      line(13, 51, 29, 54, GREEN[0]);
      line(29, 54, 45, 50, GREEN[0]);
    }, KC);

    drawFeather(f);

    part(() => {
      ell(40, 39, 3.0, 2.2, (x, y, u, v) => v < 0 ? GOLD[3] : GOLD[1]);
      px(39, 38, GOLD[3]);
    }, KC);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_feather_hat_16bit;
},
function(){
const tool_yellow_potion_16bit = (() => {
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const GLASS = ["#4e678f", "#7f9ec7", "#bdd7f2", "#eaf4ff", "#ffffff"].map(c32);
  const CORK = ["#59321b", "#8c542b", "#c48047", "#ebae6c"].map(c32);
  const GOLD = ["#7a3208", "#bd660c", "#f0a318", "#ffd83d", "#fff599"].map(c32);
  const TAG = ["#b8a27c", "#e6d5b3", "#fff5de"].map(c32);
  const TWINE = c32("#6b4024");
  const BOLT = c32("#d95f0e");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, c32("#ffffff")]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : c32("#ffffff");
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.round(Math.sin(ph) * 1.4);
    const glow = Math.sin(f * Math.PI * 2 / 24) * 0.5 + 0.5;
    main.fill(0);
    post.length = 0;

    part(() => {
      poly([[27, 8], [39, 8], [38, 17], [28, 17]], (x, y) => {
        const grain = ((x * 29 + y * 13) % 7 === 0) ? -0.22 : 0;
        return rampPick(CORK, 0.65 - (x - 27) * 0.045 + grain);
      });
      line(28, 9, 36, 9, CORK[3]);
    }, KC);

    part(() => {
      ell(33, 17, 8.5, 3.0, (x, y, u, v) => rampPick(GLASS, 0.62 - u * 0.28 - v * 0.35));
      poly([[27, 18], [39, 18], [39, 27], [27, 27]], (x, y) => {
        const nx = (x - 33) / 6;
        return rampPick(GLASS, 0.58 - nx * 0.38);
      });
      px(29, 20, GLASS[4]); px(29, 22, GLASS[4]); px(29, 24, GLASS[3]);

      ell(33, 42, 18.5, 17.5, (x, y, u, v) => {
        const d = u * u + v * v;
        const wave = Math.sin(ph * 2 + u * 3.8) * 1.1;
        const surfY = 34 + wave;
        if (d > 0.78) {
          const rim = -0.35 * u - 0.45 * v;
          return rampPick(GLASS, 0.5 + rim * 0.44);
        }
        if (y >= surfY) {
          const depth = (y - surfY) / 24;
          const shimmer = Math.sin((x - 16) * 0.35 + f * 0.22) * 0.07 + glow * 0.08;
          let l = 0.62 - depth * 0.48 - u * 0.24 + shimmer;
          if (y < surfY + 2.4) l = 0.88;
          if (d > 0.58 && v > 0.25 && u > -0.25) l += 0.24;
          return rampPick(GOLD, l);
        }
        return rampPick(GLASS, 0.52 - u * 0.28 - v * 0.18);
      });

      const bubs = [
        [27, 0, 2.0],
        [36, 16, 1.5],
        [31, 32, 1.8],
        [40, 8, 1.3]
      ];
      for (const [bx, off, r] of bubs) {
        const u = ((f + off) % 24) / 23;
        const by = 52 - u * 17;
        const wob = bx + Math.sin(u * Math.PI * 2) * 1.5;
        if (by > 35 && by < 53) {
          ell(wob, by, r, r, (x, y, eu, ev) => (eu + ev < 0) ? GOLD[4] : GOLD[3]);
        }
      }

      line(20, 32, 19, 39, GLASS[4]);
      line(21, 31, 20, 38, GLASS[4]);
      line(22, 29, 24, 28, GLASS[4]);
      px(19, 42, GLASS[4]); px(20, 43, GLASS[4]);
      line(45, 45, 43, 51, GLASS[3]);
    }, KC);

    part(() => {
      line(26, 22, 40, 22, TWINE);
      line(26, 23, 40, 23, TWINE);
      line(39, 23, 47 + sway, 30, TWINE);
      const tx = 44 + sway, ty = 30;
      poly([[tx, ty], [tx + 12, ty + 2], [tx + 11, ty + 16], [tx - 1, ty + 14]], (x, y) => {
        return rampPick(TAG, 0.85 - (x - tx) * 0.03 - (y - ty) * 0.025);
      });
      px(tx + 3, ty + 2, TWINE);
      const lx = tx + 6, ly = ty + 4;
      px(lx + 1, ly, BOLT);
      px(lx, ly + 1, BOLT); px(lx + 1, ly + 1, BOLT);
      px(lx - 1, ly + 2, BOLT); px(lx, ly + 2, GOLD[2]); px(lx + 1, ly + 2, BOLT);
      px(lx - 1, ly + 3, BOLT); px(lx, ly + 3, BOLT); px(lx + 1, ly + 3, BOLT); px(lx + 2, ly + 3, BOLT);
      px(lx, ly + 4, GOLD[2]); px(lx + 1, ly + 4, BOLT);
      px(lx, ly + 5, BOLT); px(lx + 1, ly + 5, BOLT);
      px(lx, ly + 6, BOLT);
      px(lx - 1, ly + 7, BOLT);
    }, KC);

    const t1 = (f + 4) % 48;
    if (t1 < 10) star(27, 42, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][t1], GOLD[3]);
    const t2 = (f + 28) % 48;
    if (t2 < 9) star(41, 36, [0, 1, 2, 3, 2, 1, 0, 0, 0][t2], GLASS[3]);

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_yellow_potion_16bit;
},
function(){
const tool_purple_potion_16bit = (() => {
  const S = 68;
  const K = "#221430";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const GLASS = ["#4e5887", "#889bc7", "#c4d8f5", "#eff6ff", "#ffffff"].map(c32);
  const GOLD = ["#6e4312", "#bd8624", "#f0c248", "#fff09e"].map(c32);
  const ELIXIR = ["#310a59", "#6018a6", "#9f36eb", "#dc78ff", "#ffd6ff", "#ffffff"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function starPoly(cx, cy, rOut, rIn) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * 0.5 + i * Math.PI / 5;
      const r = (i % 2 === 0) ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  function glint(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, c32("#ffffff")]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : c32("#ffffff");
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const pulse = Math.sin(f * Math.PI * 2 / 24) * 0.5 + 0.5;
    main.fill(0);
    post.length = 0;

    const cx = 34, cy = 41;

    // Ornate faceted purple crystal stopper
    part(() => {
      poly([[34, 7], [40, 13], [38, 20], [30, 20], [28, 13]], (x, y) => {
        if (x < 33 && y < 14) return ELIXIR[4];
        if (x < 34) return ELIXIR[2];
        if (y > 16) return ELIXIR[0];
        return ELIXIR[1];
      });
      px(32, 11, ELIXIR[5]); px(31, 12, ELIXIR[4]);
    }, KC);

    // Glass neck + star-cut crystalline elixir bottle
    part(() => {
      // Gold collared rim lip
      poly([[26, 18], [42, 18], [40, 23], [28, 23]], (x, y) => {
        const nx = (x - 34) / 8;
        return rampPick(GOLD, 0.72 - nx * 0.35 - (y - 18) * 0.06);
      });
      line(27, 19, 36, 19, GOLD[3]);

      // Outer 5-point star-cut crystal glass shell
      const outerStar = starPoly(cx, cy, 22, 12.2);
      poly(outerStar, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const angle = Math.atan2(dy, dx);
        const facet = Math.sin(angle * 5) * 0.2;
        const nx = dx / 22, ny = dy / 22;
        return rampPick(GLASS, 0.62 - nx * 0.28 - ny * 0.2 + facet);
      });

      // Inner star-cut glowing royal purple elixir!
      const innerStar = starPoly(cx, cy, 18.2, 9.6);
      poly(innerStar, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        // Faceted radial crystal wave
        const wave = Math.sin(ph * 2 + dx * 0.28) * 0.8;
        if (y < 32 + wave) {
          return rampPick(GLASS, 0.7 - dx * 0.015);
        }
        const swirl = Math.sin(d * 0.45 - ph * 2) * 0.12;
        let l = 0.72 - d * 0.025 - (dx * 0.014) + swirl + pulse * 0.12;
        if (y < 34 + wave) l = 0.92; // bright meniscus line
        return rampPick(ELIXIR, l);
      });

      // Crisp crystal facet ridge lines radiating from center to star points
      const pts = starPoly(cx, cy, 21.5, 11.5);
      for (let i = 0; i < pts.length; i += 2) {
        line(cx, cy, pts[i][0], pts[i][1], i < 4 || i === 8 ? GLASS[4] : ELIXIR[1]);
      }

      // Luminous inner heart highlight orb of the elixir
      ell(cx - 2, cy + 2, 4.5, 4.0, (x, y, u, v) => {
        return rampPick(ELIXIR, 0.85 - (u * u + v * v) * 0.45 + pulse * 0.1);
      });
      px(cx - 3, cy + 1, ELIXIR[5]);

      // Sharp glass edge glints on star tips
      line(16, 35, 22, 35, GLASS[4]);
      px(33, 24, GLASS[4]);
      px(32, 26, GLASS[4]);
      px(23, 55, GLASS[3]);
      px(45, 55, GLASS[2]);

      // Tiny rising magenta magic bubbles
      for (let i = 0; i < 3; i++) {
        const u = ((f + i * 16) % 24) / 23;
        const bx = cx - 4 + i * 4 + Math.sin(u * 6 + i) * 1.4;
        const by = 52 - u * 18;
        if (by > 33) px(bx, by, ELIXIR[5]);
      }
    }, KC);

    // Floating mystical star sparkles orbiting around the bottle!
    const orbits = [
      [14, 21, 0, GOLD[3]],
      [54, 20, 14, ELIXIR[4]],
      [11, 50, 26, ELIXIR[4]],
      [56, 48, 38, GOLD[3]],
      [34, 42, 8, ELIXIR[4]]
    ];
    for (let i = 0; i < orbits.length; i++) {
      const [ox, oy, off, col] = orbits[i];
      const bobY = i < 4 ? Math.round(Math.sin(ph + i * 1.6) * 2.2) : 0;
      const dt = (f + off) % 24;
      if (dt < 10) {
        glint(ox, oy + bobY, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][dt], col);
      } else if (i < 4 && dt < 18) {
        post.push([ox, oy + bobY, col]);
      }
    }

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_purple_potion_16bit;
},
function(){
const tool_bomb_round_16bit = (() => {
  const S = 68;
  const K = "#191524";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const IRON = ["#121321", "#1e2136", "#313654", "#4d567d", "#8492bd", "#e3ecff"].map(c32);
  const BRASS = ["#5e3914", "#a36d22", "#e0a938", "#ffe880"].map(c32);
  const FUSE = ["#5e432b", "#997249", "#c99e6b"].map(c32);
  const FIRE = ["#c92418", "#f05a1a", "#ff9e24", "#ffe44d", "#fffce0"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) px(x, y, col);
        }
      }
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const pulse = Math.sin(f * Math.PI * 2 / 12);
    const rx = 18.8 + pulse * 0.9;
    const ry = 18.2 - pulse * 0.9;
    const cx = 31;
    const cy = 41 + (pulse < -0.5 ? 1 : 0);
    main.fill(0);
    post.length = 0;

    let tipX = 46, tipY = 14;
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const fx = 31 + u * 16 + Math.sin(u * Math.PI) * -2;
        const fy = 22 - Math.sin(u * Math.PI * 0.78) * 11 + (u > 0.7 ? (u - 0.7) * 9 : 0);
        const tw = i % 3 === 0 ? FUSE[2] : i % 3 === 1 ? FUSE[1] : FUSE[0];
        ell(fx, fy, 1.9, 1.9, tw);
        if (i === 20) { tipX = fx; tipY = fy; }
      }
    }, KC);

    // Glossy cast-iron round bomb sphere with crisp crescent reflection & subtle warm rim!
    part(() => {
      ell(cx, cy, rx, ry, (x, y, u, v) => {
        const d = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, d)));
        const l = 0.06 + 0.82 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
        // Thin crisp warm-orange rim highlight reflected from burning fuse spark
        if (u > 0.35 && v < -0.25 && d > 0.82) {
          return FIRE[2];
        }
        if (u > 0.25 && v < -0.2 && d > 0.74 && ((x + y) & 1) === 0) {
          return FIRE[0];
        }
        return rampPick(IRON, Math.min(0.8, l));
      });

      // Clean sleek curved glossy specular arc highlight (classic 16bit bomb sheen!)
      for (let a = 3.55; a <= 4.32; a += 0.08) {
        const hx = cx + Math.cos(a) * (rx * 0.62);
        const hy = cy + Math.sin(a) * (ry * 0.62);
        const thick = a > 3.7 && a < 4.16 ? 2.2 : 1.2;
        ell(hx, hy, thick, thick, IRON[4]);
        if (a > 3.76 && a < 4.08) px(hx, hy, IRON[5]);
      }
      // Single tiny dot glint beneath crescent
      px(cx - 12, cy - 1, IRON[4]);
      px(cx - 12, cy, IRON[5]);
      // Subtle lower-right cool backlight rim
      for (let a = 0.38; a < 1.2; a += 0.14) {
        px(cx + Math.cos(a) * (rx - 2), cy + Math.sin(a) * (ry - 2), IRON[3]);
      }
    }, KC);

    part(() => {
      poly([
        [cx - 7, cy - ry + 3],
        [cx - 6, cy - ry - 4],
        [cx + 6, cy - ry - 4],
        [cx + 7, cy - ry + 3]
      ], (x, y) => {
        const nx = (x - cx) / 7;
        return rampPick(IRON, 0.54 - nx * 0.34);
      });
      for (let x = cx - 6; x <= cx + 6; x++) {
        px(x, cy - ry + 2, x < cx ? BRASS[2] : BRASS[0]);
      }
      px(cx - 4, cy - ry - 1, BRASS[3]);
      px(cx + 3, cy - ry - 1, BRASS[1]);
    }, KC);

    const sp = f % 6;
    const rays = [
      [8, 6, 4, 7, 5, 7],
      [6, 8, 7, 5, 8, 4],
      [7, 5, 8, 6, 4, 8],
      [5, 7, 6, 8, 7, 5],
      [8, 4, 5, 7, 6, 7],
      [6, 7, 8, 4, 7, 6]
    ][sp];

    part(() => {
      const angles = [0, 1.05, 2.1, 3.14, 4.19, 5.24];
      for (let i = 0; i < 6; i++) {
        const a = angles[i] + (f % 4) * 0.14;
        const len = rays[i] + 1;
        for (let k = 0; k <= len; k++) {
          const sx = tipX + Math.cos(a) * k;
          const sy = tipY + Math.sin(a) * k;
          const col = k < 3 ? FIRE[4] : k < 5 ? FIRE[3] : k < 7 ? FIRE[2] : FIRE[0];
          px(sx, sy, col);
          if (k < 4) px(sx + 1, sy, col);
        }
      }
      ell(tipX, tipY, 3.8, 3.8, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.28) return FIRE[4];
        if (d < 0.6) return FIRE[3];
        return FIRE[2];
      });
    }, c32("#4d131a"));

    for (let i = 0; i < 5; i++) {
      const life = (f + i * 5) % 12;
      if (life > 8) continue;
      const a = i * 1.28 + Math.floor((f + i * 5) / 12) * 0.7;
      const dist = 5 + life * 1.25;
      const sx = Math.round(tipX + Math.cos(a) * dist);
      const sy = Math.round(tipY + Math.sin(a) * dist + life * 0.25);
      const sc = life < 3 ? FIRE[4] : life < 6 ? FIRE[3] : FIRE[1];
      post.push([sx, sy, sc]);
    }

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_bomb_round_16bit;
},
function(){
const tool_rope_coil_16bit = (() => {
  const S = 68;
  const K = "#291a1c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function c32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache[hex] = v;
    return v;
  }

  const KC = c32(K);
  const ROPE = ["#593722", "#8c5c36", "#bd8d55", "#e3be84", "#f7e4b8"].map(c32);
  const STEEL = ["#313a4f", "#5a6885", "#94a6c4", "#d6e4f7", "#ffffff"].map(c32);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const v = typeof c === "string" ? c32(c) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
        const col = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (col) px(x, y, col);
      }
    }
  }

  function part(fn, edge = KC, t = 1) {
    cur = temp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xStart = Math.max(2, bx0 - t);
    const xEnd = Math.min(S - 3, bx1 + t);
    const yStart = Math.max(2, by0 - t);
    const yEnd = Math.min(S - 3, by1 + t);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * S + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
        } else if (edge) {
          if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S]) {
            main[idx] = edge;
          }
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function rampPick(r, t) {
    const i = Math.floor(Math.max(0, Math.min(0.999, t)) * r.length);
    return r[i];
  }

  function star(x, y, r, col) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    post.push([x, y, STEEL[4]]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : STEEL[4];
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function drawCoilRing(cx, cy, rx, ry, thick, backOnly, seed) {
    const steps = 68;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const isBack = Math.sin(a) < 0;
      if (backOnly && !isBack) continue;
      if (!backOnly && isBack) continue;
      const px0 = cx + Math.cos(a) * rx;
      const py0 = cy + Math.sin(a) * ry;
      const twist = Math.sin(i * 1.15 + seed * 1.7) * 0.22;
      const sideLit = -Math.cos(a) * 0.14 - (isBack ? 0.16 : -0.08);
      ell(px0, py0, thick, thick * 0.92, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        const l = 0.28 + 0.56 * Math.max(0, -0.35 * u - 0.55 * v + 0.68 * z) + twist + sideLit;
        return rampPick(ROPE, l);
      });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.round(Math.sin(ph) * 1.3);
    main.fill(0);
    post.length = 0;

    const cx = 31, baseY = 48;
    const rx = 18.5, ry = 8.2;
    for (let r = 0; r < 4; r++) {
      part(() => {
        drawCoilRing(cx, baseY - r * 5.2, rx - (r === 3 ? 0.6 : 0), ry, 3.2, true, r);
      }, KC);
    }

    const hx = 49 + sway, hy = 15;
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const tx = 41 + u * (hx - 41) + Math.sin(u * Math.PI) * 3.5;
        const ty = 32 - u * (32 - hy - 6);
        const tw = Math.sin(i * 1.1) * 0.2;
        ell(tx, ty, 2.8, 2.6, (x, y, eu, ev) => rampPick(ROPE, 0.58 - eu * 0.28 - ev * 0.24 + tw));
      }
    }, KC);

    for (let r = 0; r < 4; r++) {
      part(() => {
        drawCoilRing(cx, baseY - r * 5.2, rx - (r === 3 ? 0.6 : 0), ry, 3.3, false, r + 4);
      }, KC);
    }

    part(() => {
      for (let k = 0; k < 4; k++) {
        const ly = 35 + k * 4.5;
        ell(20, ly, 3.6, 2.4, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          return rampPick(ROPE, 0.24 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z));
        });
        px(19, ly - 1, ROPE[4]);
      }
    }, KC);

    // Crisp slender steel J-hook tied at end of trailing rope
    part(() => {
      ell(hx - 1, hy + 8, 3.0, 2.2, (x, y, u, v) => rampPick(ROPE, 0.58 - u * 0.25 - v * 0.3));
      // Small eye ring
      ell(hx + 1, hy + 5, 2.4, 2.4, (x, y, u, v) => {
        if (u * u + v * v < 0.28) return 0;
        return rampPick(STEEL, 0.62 - u * 0.35 - v * 0.3);
      });
      // Clean sweeping steel J-hook stem & curve
      for (let i = 0; i <= 26; i++) {
        const a = Math.PI * 0.5 - (i / 26) * Math.PI * 1.45;
        const gx = hx + 2 + Math.cos(a) * 6.5;
        const gy = hy - 2 + Math.sin(a) * 6.5;
        const gleam = Math.abs(i - ((f * 0.7) % 30)) < 2.2 ? 0.45 : 0;
        const rad = i > 22 ? 1.1 : 1.6;
        ell(gx, gy, rad, rad, (x, y, u, v) => rampPick(STEEL, 0.58 - u * 0.3 - v * 0.3 + gleam));
      }
      // Sharp tapered barb point curving left
      px(hx - 4, hy - 3, STEEL[4]);
      px(hx - 5, hy - 2, STEEL[3]);
      px(hx + 7, hy - 5, STEEL[4]);
      px(hx + 5, hy - 7, STEEL[4]);
    }, KC);

    const t1 = (f + 42) % 48;
    if (t1 < 11) star(hx + 6, hy - 6, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0][t1], STEEL[3]);
    const t2 = (f + 22) % 48;
    if (t2 < 8) star(hx - 4, hy - 3, [0, 1, 2, 3, 2, 1, 0, 0][t2], STEEL[3]);

    for (const [x, y, c] of post) {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_rope_coil_16bit;
}
]);
