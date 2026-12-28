window.pixelBatch("6741-16bit",[
function(){
const feathered_ranger_hood_16bit = (() => {
  // 羽根飾りの深緑フード　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#161c18"), g0: rgb("#183624"), g1: rgb("#265938"), g2: rgb("#3e824c"), g3: rgb("#6cb26c"),
    r0: rgb("#7d1824"), r1: rgb("#d1323a"), r2: rgb("#ff7a6a"),
    b0: rgb("#7a5218"), b1: rgb("#d49c36"), b2: rgb("#ffe482"),
    sh: rgb("#0e1812")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const sw = Math.sin(a * 2) * 2.5;
    const fSw = Math.sin(a * 2 - 0.6) * 1.8;

    const buf = new Uint32Array(S * S);
    T = buf;

    // Flowing forest-green ranger shoulder mantle rippling gently at hem
    poly([
      [19, 36], [49, 36],
      [57 + sw, 53], [46 + sw * 0.7, 57], [34 + sw * 0.5, 53], [22 + sw * 0.7, 56], [11 + sw, 52]
    ], P.g1);
    poly([[19, 36], [34, 36], [28 + sw * 0.4, 52], [11 + sw, 52]], P.g2);
    poly([[40, 36], [49, 36], [57 + sw, 53], [44 + sw * 0.5, 54]], P.g0);
    // Crisp fabric fold highlight lines across mantle
    for (const cx of [25, 39]) {
      for (let y = 39; y <= 52; y++) px(cx + sw * ((y - 39) / 13) * 0.6, y, cx < 34 ? P.g3 : P.g0);
    }

    // Pointed forest hood cowl curving gracefully backward-left
    poly([[11, 27], [22, 12], [41, 13], [48, 27], [46, 40], [21, 40], [16, 33]], P.g1);
    poly([[22, 12], [41, 13], [42, 22], [18, 24]], P.g2);
    poly([[23, 13], [36, 14], [32, 19], [20, 19]], P.g3);
    // Deep cozy hood face shadow opening
    ell(36, 29, 8.8, 10.2, P.sh);
    // Rolled leather-trimmed hood collar edge
    ell(34, 38, 13, 3.6, P.g0);

    // Ornate bronze clasp brooch pinning mantle front
    ell(34, 41, 3.8, 3.2, P.b0);
    ell(34, 41, 2.5, 2.0, P.b1);
    px(33, 40, P.b2);

    // Vivid crimson ranger feather tucked into left hood band & fluttering!
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const fx = 21 - t * 10 + fSw * t;
      const fy = 22 - t * 10;
      const w = 3.2 * Math.sin(t * Math.PI);
      ell(fx, fy, w + 0.8, w * 0.65 + 0.6, t > 0.55 ? P.r2 : t > 0.25 ? P.r1 : P.r0);
      px(fx, fy, P.b2);
    }

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return feathered_ranger_hood_16bit;
},
function(){
const opening_cherry_blossom_16bit = (() => {
  // 満開の桜一輪　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2d1828"), p0: rgb("#cf6c92"), p1: rgb("#f5a6c2"), p2: rgb("#ffd4e4"), p3: rgb("#fff2f7"),
    c0: rgb("#a62c54"), c1: rgb("#e66a88"), y0: rgb("#d99a1e"), y1: rgb("#ffdf60"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function petal(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = 0; u <= len; u += 0.45) {
      const t = u / len;
      const w = wid * Math.sin(Math.pow(t, 0.65) * Math.PI * 0.94);
      for (let v = -w; v <= w; v += 0.45) {
        // Classic sakura heart notch at outer petal tip!
        if (t > 0.8 && Math.abs(v) < (t - 0.8) * wid * 2.2) continue;
        const x = cx + u * ca - v * sa;
        const y = cy + u * sa + v * ca;
        let c = t < 0.25 ? P.c1 : t < 0.55 ? P.p1 : t < 0.82 ? P.p2 : P.p3;
        if (Math.abs(v) > w - 0.8) c = P.p0;
        px(x, y, c);
      }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const rot = Math.sin(a) * 0.08;
    const bob = Math.sin(a * 2) * 1.1;

    const buf = new Uint32Array(S * S);
    T = buf;
    const cx = 32, cy = 34 + bob;
    // Five notched soft-pink sakura petals arranged radially
    for (let k = 0; k < 5; k++) {
      const ang = -Math.PI / 2 + rot + k * Math.PI * 2 / 5;
      petal(cx, cy, ang, 22.5, 10.5);
    }
    // Deep rose center & golden pollen stamen ring
    ell(cx, cy, 4.5, 4.5, P.c0);
    ell(cx, cy, 3.0, 3.0, P.c1);
    for (let k = 0; k < 8; k++) {
      const stA = rot + k * Math.PI / 4;
      const sx = cx + Math.cos(stA) * 7.2;
      const sy = cy + Math.sin(stA) * 7.2;
      px(cx + Math.cos(stA) * 5, cy + Math.sin(stA) * 5, P.p3);
      ell(sx, sy, 1.3, 1.3, k % 2 ? P.y1 : P.y0);
    }
    px(cx, cy, P.y1);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // One delicate cherry blossom petal drifting gracefully off to lower-right!
    const u = f / N;
    const px0 = 42 + u * 16 + Math.sin(u * Math.PI * 4) * 2.5;
    const py0 = 14 + u * 41;
    if (py0 < 60 && px0 < 60) {
      const fp = new Uint32Array(S * S);
      T = fp;
      ell(px0, py0, 4.2, 2.5, P.p2);
      px(px0 - 1, py0, P.p3); px(px0 + 1, py0 + 1, P.p0);
      T = out;
      rim(fp, P.K);
      for (let i = 0; i < S * S; i++) if (fp[i]) out[i] = fp[i];
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return opening_cherry_blossom_16bit;
},
function(){
const wooden_hand_plane_tool_16bit = (() => {
  // 大工の木製かんな道具　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#231712"), w0: rgb("#6e4422"), w1: rgb("#a8703c"), w2: rgb("#d8a464"), w3: rgb("#f0cf92"),
    m0: rgb("#3c465c"), m1: rgb("#7889a8"), m2: rgb("#c2d2e8"), W: rgb("#ffffff"),
    s0: rgb("#c9a268"), s1: rgb("#ecd09c"), s2: rgb("#fff5d8")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const slide = Math.round(Math.sin(a) * 4.5);
    const ox = slide;

    const buf = new Uint32Array(S * S);
    T = buf;

    // Angled steel cutting blade iron emerging upward from plane body slot
    poly([[26 + ox, 39], [36 + ox, 39], [46 + ox, 18], [38 + ox, 18]], P.m1);
    poly([[38 + ox, 18], [46 + ox, 18], [43 + ox, 26], [35 + ox, 26]], P.m2);
    poly([[28 + ox, 39], [31 + ox, 39], [41 + ox, 18], [39 + ox, 18]], P.W);

    // Classic Japanese/carpenter smooth pale hardwood plane block (`かんな`)
    poly([[12 + ox, 39], [56 + ox, 39], [58 + ox, 52], [10 + ox, 52]], P.w1);
    poly([[12 + ox, 39], [56 + ox, 39], [56 + ox, 43], [12 + ox, 43]], P.w3);
    // Horizontal wood grain streaks
    for (let x = 13 + ox; x <= 55 + ox; x++) {
      px(x, 45, P.w2);
      px(x, 49, P.w0);
    }
    rect(10 + ox, 50, 48, 2, P.w0);
    // Recessed mouth opening & dark wedge holding steel blade
    rect(25 + ox, 39, 9, 4, P.w0);
    poly([[32 + ox, 39], [37 + ox, 39], [41 + ox, 28], [36 + ox, 28]], P.w0);
    // Soft front timber end face bevel
    rect(10 + ox, 40, 4, 11, P.w2);

    // Springy curling pale wood shaving ribbon dancing upward out of slot!
    const curl = Math.sin(a * 2) * 1.6;
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const sx = 30 + ox - Math.sin(t * Math.PI * 2.2) * (6.5 + t * 3) - t * 6;
      const sy = 37 - t * 18 + Math.cos(t * Math.PI * 2.2) * 3.5 + curl * t;
      for (let w = -2; w <= 2; w++) {
        px(sx, sy + w, w < -1 ? P.s2 : w > 1 ? P.s0 : P.s1);
      }
    }

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_hand_plane_tool_16bit;
},
function(){
const clockwork_beetle_bot_16bit = (() => {
  // 黄金歯車のからくりカブトムシ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201512"), b0: rgb("#593214"), b1: rgb("#9e6020"), b2: rgb("#d89c32"), b3: rgb("#ffe068"), b4: rgb("#fff7b8"),
    c0: rgb("#3c4658"), c1: rgb("#7d8ea8"), cy: rgb("#62e8ff"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 1.2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function gear(cx, cy, r, ang) {
    ell(cx, cy, r + 1.8, r + 1.8, (u, v) => {
      const d = Math.hypot(u, v);
      const th = Math.atan2(v, u) - ang;
      if (d > 0.72 && Math.cos(th * 6) < 0.15) return 0;
      if (d < 0.34) return P.c0;
      return u + v < -0.1 ? P.b4 : u + v < 0.4 ? P.b2 : P.b0;
    });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const nod = Math.sin(a * 2) * 0.12;
    const bob = Math.round(Math.sin(a * 4) * 0.6);

    const buf = new Uint32Array(S * S);
    T = buf;

    // Articulated brass mechanical legs bracing beetle
    for (const [lx, rx] of [[18, 12], [28, 25], [38, 39]]) {
      seg(lx, 46 + bob, rx, 52, P.c1, 1.4);
      seg(rx, 52, rx - 2, 57, P.b1, 1.1);
      px(rx, 52, P.b3);
    }

    // Spinning golden clockwork gear mounted visibly on beetle's back!
    gear(26, 26 + bob, 9.2, a * 2);

    // Riveted brass beetle shell carapace
    ell(26, 41 + bob, 16.5, 11.2, (u, v) => {
      if (Math.abs(v + 0.15) < 0.08 && u < 0.4) return P.b0;
      const s = 0.56 - 0.36 * u - 0.35 * v;
      return s < 0.24 ? P.b0 : s < 0.52 ? P.b1 : s < 0.8 ? P.b2 : P.b3;
    });
    // Tiny steel rivets along shell seam
    for (const rx of [16, 22, 28, 34]) px(rx, 46 + bob, P.c1);
    ell(21, 35 + bob, 4.2, 1.6, P.b4);

    // Armored head thorax & glowing cyan mechanical lens eye
    ell(42, 41 + bob, 7.6, 8.2, (u, v) => u + v < -0.1 ? P.b3 : u + v < 0.4 ? P.b1 : P.b0);
    ell(45, 40 + bob, 2.4, 2.4, P.cy);
    px(44, 39 + bob, P.W);

    // Prominent curved brass rhinoceros beetle horn nodding upward!
    const ca = Math.cos(-nod), sa = Math.sin(-nod);
    const pivX = 46, pivY = 39 + bob;
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const lu = t * 14 - Math.sin(t * Math.PI * 0.7) * 2;
      const lv = -t * t * 23;
      const hx = pivX + lu * ca - lv * sa;
      const hy = pivY + lu * sa + lv * ca;
      const w = 3.2 * (1 - t * 0.65);
      ell(hx, hy, w, w, t > 0.7 ? P.b3 : P.b2);
      px(hx - 1, hy - 1, P.b4);
    }

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockwork_beetle_bot_16bit;
},
function(){
const florist_bouquet_girl_16bit = (() => {
  // 花束を抱えるお花屋さん　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#24171e"), sk0: rgb("#dca082"), sk1: rgb("#f9ccb0"), sk2: rgb("#ffe6d2"), cheek: rgb("#ff8ba0"),
    h0: rgb("#42241a"), h1: rgb("#703e28"), h2: rgb("#a05e3a"),
    a0: rgb("#285936"), a1: rgb("#4a9458"), a2: rgb("#82cc7e"),
    w0: rgb("#c8cfe0"), w1: rgb("#ffffff"),
    f0: rgb("#ff5c8a"), f1: rgb("#ffdf54"), f2: rgb("#e63946"),
    p0: rgb("#b88e60"), p1: rgb("#e8c89c"), g0: rgb("#36783c"), g1: rgb("#6ec258")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 0.8);
    const bSw = Math.sin(a * 2 - 0.5) * 1.4;
    const blink = f >= 30 && f <= 33;

    const buf = new Uint32Array(S * S);
    T = buf;

    // Warm bobbed chestnut hair & cute florist headband bow
    ell(34, 21 + bob, 12.2, 11.2, (u, v) => v < -0.3 ? P.h2 : u > 0.4 ? P.h0 : P.h1);
    ell(34, 11 + bob, 4.2, 2.2, P.a1);
    // Warm smiling face
    ell(34, 23 + bob, 8.8, 7.6, (u, v) => v > 0.65 ? P.sk0 : u < -0.2 && v < 0 ? P.sk2 : P.sk1);
    // Side hair framing cheeks
    rect(24, 18 + bob, 3, 12, P.h1); rect(41, 18 + bob, 3, 12, P.h0);
    rect(26, 15 + bob, 16, 4, P.h1); rect(27, 15 + bob, 6, 2, P.h2);
    // Cute eyes, rosy blush & cheerful smile
    for (const side of [-1, 1]) {
      const ex = 34 + side * 3.8;
      if (blink) { px(ex - 1, 23 + bob, P.K); px(ex, 23 + bob, P.K); }
      else { rect(ex - 1, 22 + bob, 2, 3, P.K); px(ex - 1, 22 + bob, P.w1); }
      ell(ex + side * 1.5, 25 + bob, 1.5, 1.0, P.cheek);
    }
    px(32, 26 + bob, P.K); px(33, 27 + bob, P.K); px(34, 27 + bob, P.K); px(35, 27 + bob, P.K); px(36, 26 + bob, P.K);

    // White cream shirt & sage-green florist apron dress
    rect(20, 32 + bob, 28, 25, P.w0);
    rect(20, 32 + bob, 6, 16, P.w1);
    rect(23, 32 + bob, 22, 25, P.a1);
    rect(23, 32 + bob, 6, 25, P.a2);
    rect(40, 32 + bob, 5, 25, P.a0);
    rect(23, 31 + bob, 3, 4, P.a2); rect(42, 31 + bob, 3, 4, P.a0);

    // Lush wrapped tulip bouquet held proudly in front!
    const bx = 34 + bSw * 0.5, by = 40 + bob;
    // Wrapping kraft paper cone
    poly([[bx - 10, by - 2], [bx + 10, by - 2], [bx + 3, by + 13], [bx - 3, by + 13]], P.p1);
    poly([[bx + 1, by - 2], [bx + 10, by - 2], [bx + 3, by + 13], [bx, by + 13]], P.p0);
    // Ribbon tie around wrap
    rect(bx - 5, by + 7, 10, 2, P.f0);
    // Leaves poking outward behind tulips
    ell(bx - 8 + bSw, by - 4, 3.2, 5.2, P.g1);
    ell(bx + 8 + bSw, by - 4, 3.2, 5.2, P.g0);
    ell(bx + bSw, by - 6, 3.5, 4.5, P.g1);
    // Colorful tulip blossoms gently swaying
    for (const [tx, ty, col] of [[-6, -6, P.f0], [0, -8, P.f1], [6, -6, P.f2], [-3, -2, P.f1], [3, -2, P.f0]]) {
      ell(bx + tx + bSw, by + ty, 3.4, 4.0, col);
      px(bx + tx + bSw - 1, by + ty - 1, P.w1);
    }

    // Arms & gentle hands cradling bouquet wrap
    ell(24, 44 + bob, 3.2, 2.8, P.sk1);
    ell(44, 44 + bob, 3.2, 2.8, P.sk0);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return florist_bouquet_girl_16bit;
},
function(){
const search_magnifier_scan_16bit = (() => {
  // 検索虫眼鏡UI　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#14192c"), b0: rgb("#183878"), b1: rgb("#2864c4"), b2: rgb("#4c98ee"), b3: rgb("#90ccff"),
    h0: rgb("#2d3246"), h1: rgb("#505875"), h2: rgb("#828cb0"),
    l0: rgb("#9ecceb"), l1: rgb("#d8f2ff"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 3.2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 1.6);
    const sweep = (f % 32) * 2.2 - 18;

    const buf = new Uint32Array(S * S);
    T = buf;
    const cx = 29, cy = 28 + bob;

    // Angled dark slate rubber handle extending bottom-right
    seg(cx + 12, cy + 12, cx + 25, cy + 25, P.h1, 4.2);
    seg(cx + 11, cy + 11, cx + 24, cy + 24, P.h2, 1.8);
    seg(cx + 14, cy + 14, cx + 27, cy + 27, P.h0, 1.6);
    // Silver ferrule collar connecting handle to frame
    seg(cx + 11, cy + 11, cx + 15, cy + 15, P.b3, 3.8);

    // Outer thick vibrant cobalt-blue lens bezel ring
    ell(cx, cy, 18.2, 18.2, (u, v) => {
      const s = 0.56 - 0.38 * u - 0.38 * v;
      return s < 0.25 ? P.b0 : s < 0.56 ? P.b1 : s < 0.85 ? P.b2 : P.b3;
    });
    // Translucent pale cyan glass lens interior with sweeping white scan beam!
    ell(cx, cy, 13.6, 13.6, (u, v, x, y) => {
      const d = (x - cx) + (y - cy) - sweep;
      if (d > -2.8 && d < 2.8) return P.W;
      if (u + v < -0.65) return P.W;
      return u + v > 0.35 ? P.l0 : P.l1;
    });

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return search_magnifier_scan_16bit;
},
function(){
const alpaca_fluffy_chew_16bit = (() => {
  // もふもふの白いアルパカ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#261c20"), w0: rgb("#c2b4a0"), w1: rgb("#e8dece"), w2: rgb("#f7f2e6"), W: rgb("#fffdf8"),
    s0: rgb("#c99d88"), s1: rgb("#f0ccba"), p1: rgb("#ff9cac"), h0: rgb("#423028")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const chew = Math.sin(a * 6) * 1.4;
    const nod = Math.round(Math.sin(a * 2) * 0.8);
    const blink = f >= 20 && f <= 23;

    const buf = new Uint32Array(S * S);
    T = buf;

    // Sturdy fluffy legs & hooves planted cleanly at bottom
    for (const lx of [22, 29, 39, 45]) {
      rect(lx, 46, 5, 11, lx < 34 ? P.w1 : P.w0);
      rect(lx, 55, 5, 2, P.h0);
    }
    // Fluffy poofy cream wool body clouds!
    ell(31, 43, 14.5, 9.2, P.w1);
    ell(21, 41, 6.2, 6.2, P.w2); // cute fluffy bob tail on left
    for (const [cx, cy, r] of [[24, 38, 6], [32, 36, 7], [40, 38, 6.5], [27, 45, 5.5], [37, 45, 5.5]]) {
      ell(cx, cy, r, r * 0.85, (u, v) => v > 0.35 ? P.w0 : u + v < -0.1 ? P.W : P.w2);
    }

    // Long fluffy alpaca neck rising upright
    ell(42, 30 + nod, 6.2, 12.2, (u, v) => u < -0.2 ? P.W : u > 0.45 ? P.w0 : P.w2);
    // Fluffy wool head crown & cute tall upright ears
    ell(39, 13 + nod, 2.2, 4.8, P.w1); px(39, 13 + nod, P.p1);
    ell(47, 13 + nod, 2.2, 4.8, P.w2); px(47, 13 + nod, P.p1);
    ell(44, 21 + nod, 8.8, 7.6, (u, v) => v > 0.4 ? P.w0 : u < 0 ? P.W : P.w2);
    // Extra fluffy forelock tuft
    ell(42, 14 + nod, 4.8, 3.2, P.W);

    // Sweet tan snout muzzle chewing happily side-to-side!
    ell(49 + chew * 0.4, 22 + nod, 5.0, 4.0, (u, v) => v > 0.35 ? P.s0 : P.s1);
    px(52 + chew * 0.5, 21 + nod, P.K); // cute dark nose
    px(51 + chew * 0.6, 23 + nod, P.K); px(50 + chew * 0.6, 24 + nod, P.K);
    // Warm rosy cheek dot
    ell(45, 24 + nod, 1.5, 1.0, P.p1);
    // Gentle glossy blinking alpaca eye
    if (blink) { px(44, 20 + nod, P.K); px(45, 20 + nod, P.K); px(46, 20 + nod, P.K); }
    else { ell(45, 20 + nod, 1.7, 1.9, P.K); px(44.4, 19.3 + nod, P.W); }

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return alpaca_fluffy_chew_16bit;
},
function(){
const colorful_macaron_tower_16bit = (() => {
  // 三段のパステルマカロン　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2c1926"),
    g0: rgb("#428c54"), g1: rgb("#7cc97e"), g2: rgb("#bcf0b2"),
    y0: rgb("#b88c24"), y1: rgb("#f5d458"), y2: rgb("#fff2a8"),
    p0: rgb("#b8486e"), p1: rgb("#f58aa8"), p2: rgb("#ffc6d6"),
    c0: rgb("#d8c8b0"), c1: rgb("#fffaf0"), W: rgb("#ffffff"), st: rgb("#ffe866")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function macaron(cx, cy, rx, pal) {
    const [d, m, h] = pal;
    // Bottom biscuit shell
    ell(cx, cy + 4.5, rx, 5.2, (u, v) => v > 0.35 || u > 0.45 ? d : m);
    // Creamy ganache filling band
    for (let x = Math.floor(cx - rx + 1); x <= Math.ceil(cx + rx - 1); x++) {
      px(x, cy + 1, P.c1); px(x, cy + 2, P.c0);
    }
    // Ruffled bottom & top macaron "pied" feet
    for (let x = Math.floor(cx - rx + 1); x <= Math.ceil(cx + rx - 1); x += 2) {
      px(x, cy, d); px(x, cy + 3, d);
    }
    // Glossy domed upper macaron shell
    ell(cx, cy - 2.5, rx, 5.8, (u, v) => {
      const s = 0.56 - 0.35 * u - 0.38 * v;
      return s < 0.25 ? d : s < 0.65 ? m : h;
    });
    // Crisp baked meringue specular spot
    ell(cx - rx * 0.38, cy - 4.5, 3.2, 1.3, P.W);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    px(cx, cy, P.W);
    for (let k = 1; k <= r; k++) {
      px(cx - k, cy, k === r ? P.st : P.W);
      px(cx + k, cy, k === r ? P.st : P.W);
      px(cx, cy - k, k === r ? P.st : P.W);
      px(cx, cy + k, k === r ? P.st : P.W);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const sw1 = Math.sin(a * 2) * 1.2;
    const sw2 = Math.sin(a * 2 - 0.7) * 2.0;

    const buf = new Uint32Array(S * S);
    T = buf;
    // Bottom pistachio macaron
    macaron(34, 49, 17.5, [P.g0, P.g1, P.g2]);
    // Middle sunny lemon macaron
    macaron(34 + sw1, 34, 15.8, [P.y0, P.y1, P.y2]);
    // Top glossy rose-pink macaron
    macaron(34 + sw2, 19, 14.0, [P.p0, P.p1, P.p2]);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Sweet golden twinkle stars sparkling sequentially beside the three tiers!
    const glints = [[14, 17, 0], [54, 31, 16], [14, 47, 32]];
    for (const [gx, gy, at] of glints) {
      const t = (f - at + 48) % 48;
      if (t < 10) star(gx, gy, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][t]);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colorful_macaron_tower_16bit;
},
function(){
const clapping_happy_hands_16bit = (() => {
  // 拍手する明るい両手　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#26151c"), s0: rgb("#d48a70"), s1: rgb("#f5bd9e"), s2: rgb("#ffddc6"), s3: rgb("#fff2e6"),
    c0: rgb("#2c68a8"), c1: rgb("#529ce6"), y0: rgb("#e6a218"), y1: rgb("#ffe45e"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 2.6) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function drawHand(side, ang, offX) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 34 + side * (7 + offX), pivY = 47;
    const pt = (u, v) => [pivX + side * (u * ca - v * sa), pivY + u * sa + v * ca];
    // Shirt cuff sleeve angled outward
    const cu0 = pt(3, 3), cu1 = pt(7, 7);
    seg(cu0[0], cu0[1], cu1[0], cu1[1], side < 0 ? P.c1 : P.c0, 4.4);
    // Warm plump palm silhouette
    const pm = pt(0, -9);
    ell(pm[0], pm[1], 6.4, 9.2, side < 0 ? P.s2 : P.s1);
    const pmd = pt(2.6, -7.5);
    ell(pmd[0], pmd[1], 3.8, 7.2, side < 0 ? P.s1 : P.s0);
    // Fingers fanning cleanly upward toward clap line
    for (const [fu, fv, fl] of [[-3.5, -16, 9], [-0.8, -19, 10.5], [1.8, -18, 9.5], [4.4, -15, 8]]) {
      const a0 = pt(fu, fv + fl * 0.45), a1 = pt(fu, fv - fl * 0.45);
      seg(a0[0], a0[1], a1[0], a1[1], side < 0 ? P.s2 : P.s1, 2.0);
      px(a1[0], a1[1], P.s3);
    }
    // Outstretched thumb curving slightly outward
    const th0 = pt(4.5, -5.5), th1 = pt(9, -11.5);
    seg(th0[0], th0[1], th1[0], th1[1], side < 0 ? P.s1 : P.s0, 2.2);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Rhythmic lively clap every 12 frames!
    const bt = f % 12;
    const clap = bt < 4 ? 0 : Math.sin((bt - 4) / 8 * Math.PI);
    const ang = 0.04 + clap * 0.30;
    const gap = Math.round(clap * 4.5);

    const buf = new Uint32Array(S * S);
    T = buf;
    drawHand(-1, ang, gap);
    drawHand(1, ang, gap);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Cheerful golden burst lines snapping sharply at clap impact!
    if (bt < 5) {
      const spread = bt * 1.4;
      for (const [dx, dy] of [[0, -1], [-0.8, -0.7], [0.8, -0.7], [-1.0, 0], [1.0, 0]]) {
        const sx = 34 + dx * (8 + spread);
        const sy = 21 + dy * (7 + spread);
        for (let k = 0; k < 3; k++) {
          px(sx + dx * k, sy + dy * k, k < 1 ? P.W : P.y1);
        }
      }
      px(34, 13, P.y0);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clapping_happy_hands_16bit;
},
function(){
const ice_pack_cloth_bag_16bit = (() => {
  // 布製のレトロ氷嚢パック　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#161c2e"), b0: rgb("#1e4e8c"), b1: rgb("#3c84d6"), b2: rgb("#82c2fa"),
    w0: rgb("#c2d2e6"), w1: rgb("#eef5fc"), W: rgb("#ffffff"),
    s0: rgb("#525e75"), s1: rgb("#90a0bc"), s2: rgb("#dbe6f5"),
    c0: rgb("#42b8e8"), c1: rgb("#a8f0ff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const pulse = Math.sin(a * 2) * 0.9;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Rounded pleated retro blue-and-white gingham cloth ice bag!
    const rx = 21.5 + pulse * 0.5, ry = 16.5 - pulse * 0.4;
    ell(34, 41, rx, ry, (u, v, x, y) => {
      // Soft cloth pleats gathering upward toward metal neck collar
      const pleat = Math.sin(Math.atan2(v + 0.85, u) * 10) * 0.14;
      const gx = (Math.floor((x + pleat * 6) / 4) & 1) === 0;
      const gy = (Math.floor((y + pleat * 4) / 4) & 1) === 0;
      const shade = 0.5 - 0.35 * u - 0.32 * v + pleat;
      if (gx && gy) return shade < 0.2 ? P.b0 : P.b1;
      if (gx || gy) return shade < 0.25 ? P.b1 : P.b2;
      return shade < 0.25 ? P.w0 : shade > 0.7 ? P.W : P.w1;
    });
    // Gathered cloth neck ruff below screw collar
    rect(26, 22, 16, 4, P.b1);
    rect(28, 22, 3, 4, P.w1); rect(35, 22, 3, 4, P.w0);

    // Metallic silver clamping ring & ribbed screw cap at top!
    rect(25, 19, 18, 4, P.s1);
    rect(25, 19, 6, 4, P.s2);
    rect(39, 19, 4, 4, P.s0);
    ell(34, 15, 8.2, 4.4, (u, v) => v < -0.2 ? P.s2 : u > 0.4 ? P.s0 : P.s1);
    for (let x = 28; x <= 40; x += 2) px(x, 15, P.s0);
    px(30, 13, P.W);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Cool cyan frost sparkles & condensation droplets drifting around ice bag!
    const drops = [[11, 24, 0], [56, 28, 12], [14, 48, 24], [54, 47, 36], [19, 18, 18], [49, 18, 30]];
    for (const [dx, dy, ph] of drops) {
      const u = ((f + ph) % 48) / 48;
      const sx = dx + Math.sin(u * Math.PI * 2 + ph) * 1.4;
      const sy = dy - u * 4.5;
      if (u < 0.75) {
        px(sx, sy, u < 0.35 ? P.W : P.c1);
        if (u > 0.15 && u < 0.55) {
          px(sx - 1, sy, P.c0); px(sx + 1, sy, P.c0);
          px(sx, sy - 1, P.c0); px(sx, sy + 1, P.c0);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_pack_cloth_bag_16bit;
}
]);
