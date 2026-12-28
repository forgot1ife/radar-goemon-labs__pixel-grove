window.pixelBatch("6701-16bit",[
function(){
const sparkling_lemon_soda_16bit = (() => {
  // レモンソーダグラス　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d202e"), g0: rgb("#648ab0"), g1: rgb("#a6cde8"), g2: rgb("#dff2ff"), W: rgb("#ffffff"),
    s0: rgb("#d4c04a"), s1: rgb("#f5e878"), s2: rgb("#fff8ba"),
    l0: rgb("#b88612"), l1: rgb("#f2c828"), l2: rgb("#fff078"),
    i0: rgb("#8ac4ec"), i1: rgb("#ccf0ff"),
    r0: rgb("#c83842"), r1: rgb("#ff7a7a")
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
  const bubbles = [
    [26, 0, 1], [31, 9, 0], [36, 17, 1], [40, 26, 0], [28, 33, 1],
    [34, 40, 0], [39, 12, 0], [25, 22, 0], [33, 28, 1], [38, 44, 0]
  ];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Striped straw rising out behind glass rim
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const sx = 35 + t * 9, sy = 33 - t * 24;
      const col = (Math.floor(i / 3) & 1) ? P.W : P.r0;
      ell(sx, sy, 1.8, 1.8, col);
      px(sx - 1, sy, (Math.floor(i / 3) & 1) ? P.W : P.r1);
    }

    // Sliced bright yellow lemon wheel perched on upper-left rim
    const lx = 21, ly = 21;
    ell(lx, ly, 8.2, 8.2, P.l1);
    ell(lx, ly, 6.8, 6.8, P.W);
    ell(lx, ly, 5.6, 5.6, (u, v) => {
      const ang = Math.atan2(v, u);
      const spoke = Math.abs(Math.sin(ang * 4)) < 0.22;
      return spoke ? P.W : (u + v < 0 ? P.l2 : P.l1);
    });
    px(lx, ly, P.W);

    // Tall tapered clear tumbler glass silhouette
    const hwAt = y => 11.5 + (57 - y) * 0.14;
    for (let y = 21; y <= 57; y++) {
      const hw = hwAt(y);
      for (let x = Math.floor(33 - hw); x <= Math.ceil(33 + hw); x++) {
        const u = (x - 33) / hw;
        if (y < 27) {
          px(x, y, Math.abs(u) > 0.85 ? P.g1 : P.g2);
        } else if (y > 53) {
          px(x, y, y > 55 ? P.g0 : u < 0 ? P.W : P.g1);
        } else {
          const wave = Math.sin(u * 4 + a * 2) * 0.9;
          if (y < 28 + wave) px(x, y, P.g2);
          else {
            const s = (y - 28) / 26;
            px(x, y, s > 0.72 ? P.s0 : Math.abs(u) > 0.55 ? P.s1 : P.s2);
          }
        }
      }
    }
    // Floating translucent lemon slice submerged inside soda
    ell(34, 41 + Math.sin(a * 2) * 0.8, 5.8, 2.8, P.l1);
    ell(34, 41 + Math.sin(a * 2) * 0.8, 4.4, 2.0, P.l2);

    // Bobbing crisp ice cubes inside top of soda
    const bob1 = Math.sin(a * 2) * 1.1;
    const bob2 = Math.cos(a * 2) * 1.1;
    poly([[24, 30 + bob1], [32, 29 + bob1], [33, 36 + bob1], [25, 37 + bob1]], P.i1);
    poly([[25, 30 + bob1], [31, 29 + bob1], [28, 32 + bob1], [25, 34 + bob1]], P.W);
    poly([[35, 31 + bob2], [43, 30 + bob2], [42, 37 + bob2], [34, 38 + bob2]], P.i0);
    poly([[36, 31 + bob2], [42, 30 + bob2], [41, 34 + bob2], [36, 34 + bob2]], P.i1);

    // Fizzing white soda bubbles rising non-stop
    for (const [bx, ph, big] of bubbles) {
      const u = ((f + ph) % 48) / 48;
      const by = 52 - u * 23;
      const x = bx + Math.sin(u * Math.PI * 3 + ph) * 1.4;
      if (by > 28) {
        px(x, by, P.W);
        if (big) { px(x + 1, by, P.W); px(x, by + 1, P.g2); }
      }
    }

    // Thick glass walls, bright rim lip & vertical specular highlight
    for (let y = 21; y <= 55; y++) {
      const hw = hwAt(y);
      px(33 - hw, y, P.g0); px(33 - hw + 1, y, P.W);
      px(33 + hw, y, P.g0); px(33 + hw - 1, y, P.g1);
      if (y > 26 && y < 51) { px(33 - hw + 3, y, P.W); px(33 - hw + 4, y, P.g2); }
    }
    ell(33, 21, 16.5, 2.8, (u, v) => Math.hypot(u, v) > 0.72 ? (v > 0 ? P.W : P.g1) : 0);
    // Tiny white fizz droplets popping above meniscus
    const popY = 25 - (f % 16) * 0.5;
    if (f % 16 < 10) px(29, popY, P.W);
    const popY2 = 24 - ((f + 8) % 16) * 0.5;
    if ((f + 8) % 16 < 10) px(38, popY2, P.W);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sparkling_lemon_soda_16bit;
},
function(){
const wooden_spinning_acrobat_16bit = (() => {
  // 木製逆立ち人形　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#241718"), w0: rgb("#59351c"), w1: rgb("#945e32"), w2: rgb("#c98f52"), w3: rgb("#ecc488"),
    r0: rgb("#7d1822"), r1: rgb("#cc2c34"), r2: rgb("#ff6660"),
    s0: rgb("#d49e7c"), s1: rgb("#f6ccb0"), s2: rgb("#ffe8d6"),
    b0: rgb("#1d3d78"), b1: rgb("#386dc4"), c0: rgb("#f0f3fb"), st: rgb("#ffe066")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 1) {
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
    // Squeeze handles -> taut crossbar -> acrobat flips 360 degrees -> cheerful bounce!
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : 0;
    const spin = f < 30 ? (f / 30) * Math.PI * 2 : 0;
    const squeeze = Math.round(sq * 3.5);
    const barY = 23 + Math.round(sq * 2);

    const buf = new Uint32Array(S * S);
    T = buf;

    // Lower wooden horizontal crossbar block
    rect(21, 51, 26, 5, P.w1);
    rect(21, 51, 26, 1, P.w3);
    rect(21, 55, 26, 1, P.w0);

    // Two vertical wooden press sticks (pinching gently inward at bottom)
    for (const side of [-1, 1]) {
      const xBot = 34 + side * (12 - squeeze * 0.4);
      const xTop = 34 + side * (12 + squeeze * 0.4);
      seg(xBot, 56, xTop, 17, P.w1, 2.2);
      seg(xBot - 0.8, 56, xTop - 0.8, 17, P.w2, 0.9);
      seg(xBot + 1, 56, xTop + 1, 17, P.w0, 0.8);
      // Rounded wooden stick finial knobs
      ell(xTop, 16, 2.8, 2.2, P.w2);
      px(xTop - 1, 15, P.w3);
    }

    // Twin crossbar strings linking sticks to acrobat's hands
    seg(22 - squeeze * 0.2, barY, 46 + squeeze * 0.2, barY, P.c0, 0.7);
    seg(22 - squeeze * 0.2, barY + 1, 46 + squeeze * 0.2, barY + 1, P.w0, 0.4);

    // Spinning wooden toy acrobat anchored at crossbar center (34, barY)!
    const cx = 34, cy = barY;
    const ca = Math.cos(spin), sa = Math.sin(spin);
    const pt = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

    // Arms gripping the horizontal bar
    const shL = pt(-4.5, 6), shR = pt(4.5, 6);
    seg(pt(-7, 0)[0], pt(-7, 0)[1], shL[0], shL[1], P.r1, 1.8);
    seg(pt(7, 0)[0], pt(7, 0)[1], shR[0], shR[1], P.r0, 1.8);
    // Tiny hands wrapped on bar
    const hL = pt(-7, 0), hR = pt(7, 0);
    ell(hL[0], hL[1], 1.8, 1.8, P.s1); ell(hR[0], hR[1], 1.8, 1.8, P.s0);

    // Torso (red tunic + white collar)
    const t0 = pt(0, 8), t1 = pt(0, 15);
    seg(t0[0], t0[1], t1[0], t1[1], P.r1, 4.2);
    seg(pt(-1, 8)[0], pt(-1, 8)[1], pt(-1, 14)[0], pt(-1, 14)[1], P.r2, 1.2);
    // Collar & painted wood belt
    const col = pt(0, 6.5); ell(col[0], col[1], 3.4, 1.5, P.c0);
    const belt = pt(0, 15.5); ell(belt[0], belt[1], 3.8, 1.3, P.w0);

    // Blue trousers legs & cute red boots kicked straight
    const lL0 = pt(-2.2, 17), lL1 = pt(-3.0, 25);
    const lR0 = pt(2.2, 17), lR1 = pt(3.0, 25);
    seg(lL0[0], lL0[1], lL1[0], lL1[1], P.b1, 1.8);
    seg(lR0[0], lR0[1], lR1[0], lR1[1], P.b0, 1.8);
    ell(lL1[0], lL1[1], 2.0, 1.5, P.r0);
    ell(lR1[0], lR1[1], 2.0, 1.5, P.r0);

    // Round wooden painted head & bright red cone cap
    const hd = pt(0, 3.5);
    ell(hd[0], hd[1], 4.2, 4.0, P.s1);
    const cap = pt(0, 0.2);
    ell(cap[0], cap[1], 3.8, 2.2, P.r1);
    px(pt(-1.5, 3.8)[0], pt(-1.5, 3.8)[1], P.K);
    px(pt(1.5, 3.8)[0], pt(1.5, 3.8)[1], P.K);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Cheerful little motion sparks during energetic flip!
    if (f > 4 && f < 28 && f % 4 < 2) {
      px(14, 18, P.st); px(13, 19, P.st);
      px(54, 24, P.st); px(55, 25, P.st);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_spinning_acrobat_16bit;
},
function(){
const hanging_macrame_plant_16bit = (() => {
  // マクラメ吊り鉢グリーン　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201a16"), r0: rgb("#9e8c6e"), r1: rgb("#d8c8a8"), r2: rgb("#f5ebd4"),
    p0: rgb("#6e2f1e"), p1: rgb("#a84e30"), p2: rgb("#d67448"), p3: rgb("#ee9b6e"),
    g0: rgb("#1d4522"), g1: rgb("#347532"), g2: rgb("#5ea844"), g3: rgb("#96d666"), g4: rgb("#ccf29c"),
    wd: rgb("#8a5832")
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
  function seg(x0, y0, x1, y1, c, r = 0.7) {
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
    const sw = Math.sin(a) * 0.065;
    const ca = Math.cos(sw), sa = Math.sin(sw);
    const toW = (u, v) => [34 + u * ca - v * sa, 9 + u * sa + v * ca];

    const buf = new Uint32Array(S * S);
    T = buf;

    // Hanging wooden ring at top pivot
    const top = toW(0, 1);
    ell(top[0], top[1], 3.2, 3.2, (u, v) => u * u + v * v < 0.25 ? 0 : P.wd);
    // Macrame rope cords fanning down to pot cradle
    for (const u of [-13, -5, 5, 13]) {
      const p0 = toW(0, 4), p1 = toW(u * 0.7, 21), p2 = toW(u * 1.0, 34), p3 = toW(0, 48);
      seg(p0[0], p0[1], p1[0], p1[1], u < 0 ? P.r2 : P.r1, 0.75);
      seg(p1[0], p1[1], p2[0], p2[1], u < 0 ? P.r1 : P.r0, 0.75);
      seg(p2[0], p2[1], p3[0], p3[1], u < 0 ? P.r1 : P.r0, 0.7);
    }
    // Lower braided tassel below pot
    const ta = toW(0, 48);
    const tb = toW(Math.sin(a - 0.5) * 2.5, 52.5);
    seg(ta[0], ta[1], tb[0], tb[1], P.r1, 1.4);
    seg(ta[0] - 0.6, ta[1], tb[0] - 0.6, tb[1], P.r2, 0.6);

    // Back green foliage crown behind rim
    for (const [lu, lv, rx, ry, col] of [[-9, 25, 5, 4, P.g1], [0, 23, 7, 5, P.g2], [9, 25, 5, 4, P.g1], [-5, 21, 5, 4, P.g3], [5, 22, 4.5, 3.5, P.g2]]) {
      const p = toW(lu, lv);
      ell(p[0], p[1], rx, ry, col);
    }

    // Warm terracotta clay plant pot cradled inside macrame net
    for (let v = 27; v <= 42; v += 0.5) {
      const hw = v < 31 ? 13.8 : 11.5 - (v - 31) * 0.34;
      for (let u = -hw; u <= hw; u += 0.5) {
        const n = u / hw;
        const p = toW(u, v);
        let s = 0.56 - 0.38 * n - (v < 30 ? -0.14 : 0.08);
        if (v >= 30 && v < 31.6) s -= 0.28;
        px(p[0], p[1], s < 0.25 ? P.p0 : s < 0.5 ? P.p1 : s < 0.78 ? P.p2 : P.p3);
      }
    }
    // Foreground macrame diamond knots wrapping tightly around terracotta pot
    const knots = [[-8, 32], [0, 34], [8, 32], [-5, 38], [5, 38], [0, 43]];
    for (const [ku, kv] of knots) {
      const p = toW(ku, kv);
      ell(p[0], p[1], 1.5, 1.5, P.r2);
      px(p[0], p[1] + 1, P.r0);
    }
    seg(...toW(-8, 32), ...toW(0, 34), P.r2, 0.7);
    seg(...toW(8, 32), ...toW(0, 34), P.r1, 0.7);
    seg(...toW(-8, 32), ...toW(-5, 38), P.r1, 0.7);
    seg(...toW(0, 34), ...toW(-5, 38), P.r2, 0.7);
    seg(...toW(0, 34), ...toW(5, 38), P.r1, 0.7);
    seg(...toW(8, 32), ...toW(5, 38), P.r0, 0.7);

    // Trailing green vines draping gracefully past pot edges with gentle sway!
    const vLag = Math.sin(a - 0.4) * 1.8;
    const vines = [
      [-11, [[0, 27], [-3, 33], [-4 + vLag * 0.6, 39], [-2 + vLag, 44]]],
      [-5, [[0, 28], [-2, 33], [-1 + vLag * 0.5, 38]]],
      [6, [[0, 28], [2, 34], [3 + vLag * 0.6, 40]]],
      [12, [[0, 27], [3, 32], [4 + vLag * 0.7, 38], [2 + vLag, 45]]]
    ];
    for (const [baseU, pts] of vines) {
      for (let i = 1; i < pts.length; i++) {
        const p0 = toW(baseU + pts[i - 1][0], pts[i - 1][1]);
        const p1 = toW(baseU + pts[i][0], pts[i][1]);
        seg(p0[0], p0[1], p1[0], p1[1], P.g0, 0.55);
      }
      for (let i = 0; i < pts.length; i++) {
        const p = toW(baseU + pts[i][0], pts[i][1]);
        ell(p[0], p[1], i === 0 ? 3.2 : 2.6, 2.0, i % 2 === 0 ? P.g2 : P.g3);
        px(p[0] - 0.8, p[1] - 0.6, P.g4);
        px(p[0] + 1, p[1] + 0.8, P.g0);
      }
    }
    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hanging_macrame_plant_16bit;
},
function(){
const leather_boxing_glove_16bit = (() => {
  // 赤いボクシンググローブ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#26121c"), r0: rgb("#6e101c"), r1: rgb("#a81c28"), r2: rgb("#df3238"),
    r3: rgb("#ff665c"), r4: rgb("#ffb0a0"), W: rgb("#ffffff"),
    w0: rgb("#adb6ca"), w1: rgb("#dfe6f2"), g1: rgb("#ffe066")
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
    // Quick snappy jab punch cycle with recoil
    let jx = 0, jy = 0;
    if (f < 8) { const u = f / 8; jx = Math.round(u * 5); jy = Math.round(-u * 2); }
    else if (f < 16) { const u = (f - 8) / 8; jx = Math.round((1 - u) * 5); jy = Math.round(-(1 - u) * 2); }
    else if (f >= 24 && f < 32) { const u = (f - 24) / 8; jx = Math.round(u * 4); jy = Math.round(-u * 1); }
    else if (f >= 32 && f < 40) { const u = (f - 32) / 8; jx = Math.round((1 - u) * 4); jy = Math.round(-(1 - u) * 1); }

    const buf = new Uint32Array(S * S);
    T = buf;
    const ox = -1 + jx, oy = 1 + jy;

    // White taped wrist cuff with leather lace strip
    rect(10 + ox, 31 + oy, 14, 17, P.w1);
    rect(10 + ox, 31 + oy, 14, 3, P.W);
    rect(10 + ox, 44 + oy, 14, 4, P.w0);
    // Red cuff trim edge & crisp white wrap lines
    rect(11 + ox, 35 + oy, 12, 1, P.w0);
    rect(11 + ox, 40 + oy, 12, 1, P.w0);
    // Subtle dark palm cuff shadow
    rect(21 + ox, 31 + oy, 3, 17, P.r0);

    // Rounded leather padded glove body
    ell(37 + ox, 31 + oy, 17.5, 16.5, (u, v) => {
      let s = 0.56 - 0.36 * u - 0.38 * v;
      if (u < -0.5 && v > 0.2) s -= 0.15;
      if (v > 0.55) s -= 0.2;
      return s < 0.22 ? P.r0 : s < 0.48 ? P.r1 : s < 0.74 ? P.r2 : s < 0.9 ? P.r3 : P.r4;
    });
    // Classic bright glossy leather sheen arc on knuckle dome
    ell(35 + ox, 22 + oy, 7.2, 3.0, P.r3);
    ell(34 + ox, 21 + oy, 4.5, 1.5, P.r4);
    px(32 + ox, 21 + oy, P.W); px(33 + ox, 21 + oy, P.W);
    // Leather knuckle crease arc
    for (let k = -8; k <= 8; k++) {
      const y = 39 + oy + Math.round(Math.cos(k * 0.18) * 2);
      px(36 + ox + k, y, P.r0);
    }

    // Tucked leather thumb overlapping lower front edge
    ell(33 + ox, 42 + oy, 8.8, 6.2, (u, v) => {
      const s = 0.52 - 0.32 * u - 0.42 * v;
      return s < 0.28 ? P.r0 : s < 0.58 ? P.r1 : s < 0.84 ? P.r2 : P.r3;
    });
    ell(31 + ox, 39.5 + oy, 3.5, 1.5, P.r3);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Comic snappy impact motion lines on peak of each jab!
    if ((f >= 5 && f <= 9) || (f >= 29 && f <= 33)) {
      for (const [lx, ly, dx] of [[57, 22, 4], [59, 31, 4], [56, 40, 3]]) {
        for (let k = 0; k < dx; k++) px(lx + k, ly, k === 0 ? P.W : P.g1);
      }
      // Faint trailing speed ticks behind cuff
      for (let k = 0; k < 3; k++) {
        px(6 + k, 35, P.w0); px(5 + k, 41, P.w0);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return leather_boxing_glove_16bit;
},
function(){
const wooden_cajon_drum_16bit = (() => {
  // 木箱カホン打楽器　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#231510"), d0: rgb("#3b2114"), d1: rgb("#633820"), d2: rgb("#8f5432"), d3: rgb("#bd7a4a"),
    l0: rgb("#966534"), l1: rgb("#c99250"), l2: rgb("#e6b974"), l3: rgb("#fae0a8"),
    sc: rgb("#96a2b8"), n0: rgb("#2a8ad4"), n1: rgb("#70d6ff"), n2: rgb("#ffe066")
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
  function note(cx, cy, col) {
    px(cx, cy + 2, col); px(cx + 1, cy + 2, col); px(cx, cy + 3, col);
    for (let k = -3; k <= 2; k++) px(cx + 1, cy + k, col);
    px(cx + 2, cy - 3, col); px(cx + 3, cy - 2, col);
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
    // Rhythmic cajon thump beats at f=0, 12, 24, 36
    const beat = f % 12;
    const hit = beat < 4 ? Math.sin(beat / 4 * Math.PI) : 0;
    const vib = beat < 3 ? (beat & 1 ? 1 : -1) : 0;

    const buf = new Uint32Array(S * S);
    T = buf;

    // Small rubber legs
    rect(19, 57, 4, 2, P.d0); rect(41, 57, 4, 2, P.d0); rect(50, 52, 3, 2, P.d0);

    // Top walnut face (3/4 angled depth)
    poly([[18, 17], [40, 10], [54, 15], [34, 22]], P.d3);
    poly([[18, 17], [40, 10], [54, 15], [44, 16]], P.d2);
    // Right walnut side panel
    poly([[42, 18], [54, 14], [54, 51], [42, 57]], P.d1);
    for (let y = 16; y <= 52; y++) {
      if (y % 4 === 0) for (let x = 43; x <= 53; x++) px(x, y - (x - 43) * 0.3, P.d0);
    }

    // Light birch tapa front striking panel (vibrates slightly on beat!)
    const tx = 18 + vib * 0.6;
    for (let y = 17; y <= 57; y++) {
      for (let x = Math.floor(tx); x <= Math.floor(tx + 24); x++) {
        const u = (x - tx) / 24;
        const grain = Math.sin(x * 0.72 + Math.sin(y * 0.12) * 1.4);
        let c = grain > 0.55 ? P.l3 : grain > 0.05 ? P.l2 : grain > -0.55 ? P.l1 : P.l0;
        if (y === 17 || y === 18) c = P.l3;
        if (x === Math.floor(tx) || x === Math.floor(tx + 24) || y === 57) c = P.d0;
        // Subtle warm impact ripple ring on beat
        if (hit > 0.2) {
          const d = Math.hypot(x - (tx + 12), y - 34);
          if (Math.abs(d - (4 + beat * 3)) < 1.3) c = P.l3;
        }
        px(x, y, c);
      }
    }
    // Corner mounting screws around tapa rim
    for (const [sx, sy] of [[20, 20], [30, 20], [40, 20], [20, 38], [40, 38], [20, 54], [30, 54], [40, 54]]) {
      px(sx + vib * 0.6, sy, P.sc);
    }
    // Decorative walnut emblem badge on upper tapa
    rect(27 + vib * 0.6, 25, 6, 2, P.d1);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Soundwave arc & cheerful musical notes popping off the drumhead!
    if (hit > 0.15) {
      for (let k = -4; k <= 4; k++) {
        px(13 - Math.round(hit * 2), 34 + k, P.n1);
        px(11 - Math.round(hit * 2), 35 + k, P.n0);
      }
    }
    for (let n = 0; n < 3; n++) {
      const u = ((f + n * 16) % 48) / 48;
      if (u < 0.85) {
        const nx = 14 - u * 6 + Math.sin(u * Math.PI * 3 + n) * 2.5;
        const ny = 34 - u * 23;
        note(Math.round(nx), Math.round(ny), n === 1 ? P.n2 : P.n1);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_cajon_drum_16bit;
},
function(){
const cut_beeswax_block_16bit = (() => {
  // 天然蜜蝋ブロック　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2d1b0e"), w0: rgb("#7d4812"), w1: rgb("#b87218"), w2: rgb("#e6a228"),
    w3: rgb("#ffca48"), w4: rgb("#ffe88a"), w5: rgb("#fff8c4"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function poly(pts, fn) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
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
  const base = new Uint32Array(S * S);
  T = base;
  // Rounded angled beeswax bar: top sunlit slab, warm left face, deep honey right face
  // Top face
  poly([[34, 14], [58, 26], [34, 38], [10, 26]], (x, y) => {
    // Crisp hexagonal honeycomb embossed relief on top slab!
    const u = (x - 34) / 6.0;
    const v = (y - 26) / 3.5;
    const hexY = Math.floor(v);
    const fu = Math.abs(((u + (hexY & 1) * 0.5) % 1 + 1) % 1 - 0.5);
    const fv = Math.abs((v % 1 + 1) % 1 - 0.5);
    const dist = Math.hypot(x - 34, (y - 26) * 2.0);
    if (dist < 14.5 && (fu > 0.36 || fv > 0.36)) return P.w2;
    if (dist < 14.5) return (fu < 0.2 && fv < 0.2) ? P.w4 : P.w3;
    return y < 22 || x < 24 ? P.w4 : P.w3;
  });
  // Soft rounded front rim bevel
  poly([[10, 26], [34, 38], [34, 40], [10, 28]], P.w4);
  poly([[34, 38], [58, 26], [58, 28], [34, 40]], P.w3);
  // Left front face (warm golden wax translucency)
  poly([[10, 28], [34, 40], [34, 54], [10, 42]], (x, y) => {
    const h = (y - 28 - (x - 10) * 0.5);
    if (h < 2) return P.w3;
    if (h > 11) return P.w1;
    return x < 22 ? P.w3 : P.w2;
  });
  // Right front face (amber shadow side)
  poly([[34, 40], [58, 28], [58, 42], [34, 54]], (x, y) => {
    const h = (y - 40 + (x - 34) * 0.5);
    if (h < 2) return P.w2;
    if (h > 11) return P.w0;
    return P.w1;
  });
  // Tiny organic cut wax corner sheen
  px(34, 38, P.w5); px(33, 38, P.w5); px(35, 38, P.w4);
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    // Soft traveling golden glossy sheen sweeping diagonally over the wax block!
    const sh = (f * 1.8) - 24;
    for (let y = 16; y <= 51; y++) {
      for (let x = 12; x <= 56; x++) {
        const i = y * S + x;
        const c = out[i];
        if (!c || c === P.K) continue;
        const d = (x - 34) + (y - 26) * 0.9 - sh;
        if (d > -2.5 && d < 2.5) {
          if (c === P.w4 || c === P.w3) out[i] = Math.abs(d) < 1.1 ? P.W : P.w5;
          else if (c === P.w2) out[i] = P.w4;
        }
      }
    }
    // Gentle twinkling sparkle above honeycomb
    const sp = (f + 10) % 48;
    if (sp < 10) {
      const r = [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][sp];
      const gx = 24, gy = 22;
      if (r > 0) {
        px(gx, gy, P.W);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, P.w5); px(gx + k, gy, P.w5); px(gx, gy - k, P.w5); px(gx, gy + k, P.w5);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return cut_beeswax_block_16bit;
},
function(){
const wooden_clothes_brush_16bit = (() => {
  // 木製洋服ブラシ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#241712"), w0: rgb("#4f2c18"), w1: rgb("#824c28"), w2: rgb("#b87440"), w3: rgb("#dfa268"),
    b0: rgb("#8c7046"), b1: rgb("#c4a46a"), b2: rgb("#ebd098"), b3: rgb("#fff2cc"),
    d0: rgb("#a6aebf"), d1: rgb("#e0e6f0"), W: rgb("#ffffff")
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
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const sweep = Math.sin(a * 2) * 5.0;
    const tilt = Math.sin(a * 2) * 0.08;
    const ox = Math.round(sweep);
    const buf = new Uint32Array(S * S);
    T = buf;

    // Densely packed pale boar bristles sweeping side-to-side!
    for (let x = 14; x <= 54; x++) {
      const t = (x - 14) / 40;
      const swayTip = Math.round(Math.sin(a * 2) * -2.2);
      const len = 15 + Math.sin(t * Math.PI) * 3;
      for (let k = 0; k < len; k++) {
        const bx = x + ox + Math.round((k / len) * swayTip);
        const by = 33 + k;
        const stripe = ((x * 3) % 5);
        let c = stripe === 0 ? P.b0 : stripe === 1 ? P.b3 : stripe < 4 ? P.b2 : P.b1;
        if (k < 3) c = P.b0;
        if (k > len - 3) c = (x % 2 === 0) ? P.b3 : P.b1;
        px(bx, by, c);
      }
    }

    // Ergonomic sculpted walnut wood brush back with curved finger grip!
    for (let x = 12; x <= 56; x++) {
      const t = (x - 12) / 44;
      const topY = 20 - Math.sin(t * Math.PI) * 4.5 + Math.sin(t * Math.PI * 2) * 1.4;
      const botY = 34 + Math.sin(t * Math.PI) * 1.5;
      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        const v = (y - topY) / (botY - topY);
        const grain = ((Math.floor(x * 0.4 + Math.sin(y * 0.5) * 1.5 + tilt * 3) % 3) === 0);
        let c = v < 0.2 ? P.w3 : v < 0.5 ? (grain ? P.w3 : P.w2) : v < 0.82 ? P.w1 : P.w0;
        if (x < 16) c = v < 0.4 ? P.w3 : P.w2;
        if (x > 51) c = P.w0;
        px(x + ox, y, c);
      }
    }
    // Small hanging leather cord loop hole on left end
    ell(17 + ox, 27, 1.8, 1.8, P.w0);
    px(17 + ox, 26, P.K);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Tiny brushed-off dust specks & sparkle flitting away from bristles
    const dust = [[14, 0], [52, 12], [24, 24], [46, 36], [18, 18], [50, 42]];
    for (const [dx, ph] of dust) {
      const u = ((f + ph) % 48) / 48;
      const dir = dx < 34 ? -1 : 1;
      const px0 = dx + dir * u * 10;
      const py0 = 49 + Math.sin(u * Math.PI * 2) * 3 - u * 4;
      if (px0 > 4 && px0 < 63 && py0 > 4 && py0 < 62) {
        px(px0, py0, u < 0.5 ? P.W : P.d1);
        if (u < 0.4) px(px0 + dir, py0, P.d0);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_clothes_brush_16bit;
},
function(){
const healing_clover_aura_16bit = (() => {
  // 四つ葉の回復オーラ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#122618"), g0: rgb("#1b5e2d"), g1: rgb("#329e44"), g2: rgb("#62d45a"),
    g3: rgb("#a8f288"), g4: rgb("#deffc4"), W: rgb("#f8fff4"), y: rgb("#fff2a0")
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
  function ring(cx, cy, rx, ry, col) {
    const n = 72;
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, col);
      px(cx + Math.cos(a) * (rx - 0.8), cy + Math.sin(a) * (ry - 0.6), col);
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
  function plusMark(cx, cy, r, col) {
    for (let k = -r; k <= r; k++) { px(cx + k, cy, col); px(cx, cy + k, col); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const hover = Math.sin(a * 2) * 2.2;

    // Expanding horizontal healing ground rings rising gently around clover
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      const rx = 14 + u * 11;
      const ry = 4.2 + u * 3.0;
      const ryPos = 52 - u * 28;
      ring(34, ryPos, rx, ry, u < 0.35 ? P.g4 : u < 0.7 ? P.g3 : P.g2);
      ring(34, ryPos + 1, rx - 0.5, ry - 0.3, P.g1);
    }

    // Center hovering plump four-leaf clover emblem
    const buf = new Uint32Array(S * S);
    T = buf;
    const cx = 34, cy = 32 + hover;
    // Curved stem descending slightly
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      px(cx + t * t * 3.2, cy + 5 + k, P.g1);
      px(cx + 1 + t * t * 3.2, cy + 5 + k, P.g0);
    }
    // Four heart-like plump clover leaves
    for (let k = 0; k < 4; k++) {
      const ang = -Math.PI / 4 + k * Math.PI / 2;
      const lx = cx + Math.cos(ang) * 7.8;
      const ly = cy + Math.sin(ang) * 7.8;
      for (const s of [-1, 1]) {
        const px0 = lx + Math.cos(ang + Math.PI / 2) * s * 2.6;
        const py0 = ly + Math.sin(ang + Math.PI / 2) * s * 2.6;
        ell(px0, py0, 4.6, 4.6, (u, v) => {
          const d = 0.58 - 0.3 * u - 0.35 * v;
          return d < 0.25 ? P.g0 : d < 0.52 ? P.g1 : d < 0.78 ? P.g2 : P.g3;
        });
      }
      ell(lx, ly, 4.5, 4.5, k === 0 || k === 3 ? P.g2 : P.g1);
      // Bright leaf specular vein highlight
      px(lx - Math.cos(ang) * 1.5, ly - Math.sin(ang) * 1.5, P.g4);
    }
    ell(cx, cy, 3.2, 3.2, P.g3);
    ell(cx - 0.6, cy - 0.6, 1.6, 1.6, P.W);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Rising sparkling healing cross & star motes floating upward
    const motes = [[15, 0, 1], [53, 12, 1], [21, 22, 0], [48, 30, 0], [18, 38, 0], [50, 4, 0]];
    for (const [mx, ph, isPlus] of motes) {
      const u = ((f + ph) % 48) / 48;
      const x = mx + Math.sin(u * Math.PI * 2 + ph) * 2.2;
      const y = 55 - u * 44;
      if (y < 7) continue;
      if (isPlus && u > 0.15 && u < 0.85) {
        plusMark(x, y, u > 0.35 && u < 0.65 ? 2 : 1, P.W);
        px(x, y, P.y);
      } else {
        px(x, y, u < 0.5 ? P.g4 : P.W);
        px(x, y + 1, P.g2);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return healing_clover_aura_16bit;
},
function(){
const golden_star_rating_bar_16bit = (() => {
  // 三つ星の評価ランク枠　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#101426"), n0: rgb("#162044"), n1: rgb("#213468"), n2: rgb("#36549c"), n3: rgb("#6086d6"),
    g0: rgb("#8a4e0c"), g1: rgb("#c98618"), g2: rgb("#f8c22c"), g3: rgb("#ffe86a"), g4: rgb("#fff9c4"),
    W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rrect(x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
      const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (dx * dx + dy * dy <= r * r + 0.3) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function star(cx, cy, r, lit) {
    const R = Math.ceil(r + 1.5);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const ang = Math.atan2(dy, dx) + Math.PI / 2;
      const d = Math.hypot(dx, dy);
      const polyR = r * (0.46 + 0.54 * Math.pow(0.5 + 0.5 * Math.cos(ang * 5), 1.45));
      if (d <= polyR + 0.9) {
        if (d > polyR - 0.3) px(cx + dx, cy + dy, P.K);
        else {
          let s = 0.58 - dx / (r * 2.2) - dy / (r * 2.0) + (lit ? 0.25 : 0);
          px(cx + dx, cy + dy, s < 0.25 ? P.g0 : s < 0.52 ? P.g1 : s < 0.78 ? P.g2 : s < 0.95 ? P.g3 : (lit ? P.W : P.g4));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    if (r < 1) return;
    px(cx, cy, P.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? P.g3 : P.W;
      px(cx - k, cy, c); px(cx + k, cy, c); px(cx, cy - k, c); px(cx, cy + k, c);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    T = out;

    // Dark navy rounded horizontal rank plaque with silver-blue metallic bevel frame
    rrect(8, 20, 52, 28, 7, P.K);
    rrect(10, 22, 48, 24, 6, (x, y) => y < 25 ? P.n3 : y > 42 ? P.n0 : P.n2);
    rrect(12, 24, 44, 20, 4, P.K);
    rrect(13, 25, 42, 18, 3, (x, y) => y < 29 ? P.n1 : y > 38 ? P.n0 : P.n1);
    // Corner bolts on ranking plaque
    for (const [bx, by] of [[11, 23], [55, 23], [11, 43], [55, 43]]) px(bx, by, P.g3);

    // Three sequential golden stars popping left -> center -> right!
    const centers = [[20, 34, 0], [34, 32, 12], [48, 34, 24]];
    for (const [sx, sy, start] of centers) {
      const t = (f - start + 48) % 48;
      const pop = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
      const baseR = sx === 34 ? 8.6 : 7.4;
      const r = baseR + pop * 1.6;
      star(sx, sy - Math.round(pop * 1.5), r, pop > 0.4);
      if (t >= 2 && t <= 9) {
        sparkle(sx + 4, sy - 6, [1, 2, 3, 3, 2, 1, 1, 0][t - 2]);
      }
    }
    // Decorative lower ribbon notch accents centered beneath middle star
    rrect(24, 47, 20, 4, 2, P.K);
    rrect(25, 47, 18, 3, 1, P.g1);
    rrect(26, 47, 16, 1, 0, P.g3);

    // Upper banner crown diamond accent
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 4) px(34 + dx, 19 + dy, Math.abs(dx) + Math.abs(dy) === 4 ? P.K : dy < 0 ? P.g3 : P.g1);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return golden_star_rating_bar_16bit;
},
function(){
const striped_hot_air_blimp_16bit = (() => {
  // 縞模様の小型飛行船　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#241820"), r0: rgb("#7d1826"), r1: rgb("#bd2c34"), r2: rgb("#ec4c46"), r3: rgb("#ff8a78"),
    c0: rgb("#c2b398"), c1: rgb("#efe4c8"), c2: rgb("#fffbf0"),
    w0: rgb("#59351e"), w1: rgb("#945e32"), w2: rgb("#c98d52"),
    g0: rgb("#8c5e18"), g1: rgb("#e6b23c"), g2: rgb("#fff096"),
    sky: rgb("#82d0ff"), W: rgb("#ffffff")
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
    const by = Math.round(Math.sin(a) * 2.4);
    const bx = Math.round(Math.cos(a) * 1.0);
    const buf = new Uint32Array(S * S);
    T = buf;

    // Suspension cables under envelope
    for (const cx of [27, 41]) {
      for (let y = 41; y <= 46; y++) px(cx + bx, y + by, P.w0);
    }
    // Cute dangling wooden passenger gondola
    rect(26 + bx, 46 + by, 16, 7, P.w1);
    rect(26 + bx, 46 + by, 16, 2, P.w2);
    rect(26 + bx, 51 + by, 16, 2, P.w0);
    // Tiny gondola windows
    for (const wx of [29, 34, 39]) rect(wx + bx, 48 + by, 2, 2, P.sky);

    // Top, bottom & side tail fins at rear-left
    poly([[12 + bx, 21 + by], [21 + bx, 14 + by], [25 + bx, 22 + by]], P.r1);
    poly([[12 + bx, 35 + by], [21 + bx, 42 + by], [25 + bx, 34 + by]], P.r0);

    // Plump crimson-and-cream vertical striped dirigible envelope!
    for (let y = 14; y <= 42; y++) {
      for (let x = 11; x <= 57; x++) {
        const u = (x - 35) / 23;
        const v = (y - 28) / 14;
        // Slight teardrop taper toward rear-left
        const ryScale = u < 0 ? 1 - Math.abs(u) * 0.25 : 1;
        if (u * u + (v / ryScale) * (v / ryScale) > 1) continue;
        // Classic vertical stripes curved cleanly over hull
        const stripePhase = Math.floor((x - 11) / 5.5) & 1;
        const lit = 0.56 - 0.35 * v - 0.14 * u;
        let c;
        if (stripePhase === 0) {
          c = lit < 0.28 ? P.r0 : lit < 0.55 ? P.r1 : lit < 0.8 ? P.r2 : P.r3;
        } else {
          c = lit < 0.35 ? P.c0 : lit < 0.72 ? P.c1 : P.c2;
        }
        // Subtle nose seam rim
        if (x > 52) c = P.g1;
        px(x + bx, y + by, c);
      }
    }
    // Horizontal side stabilizer fin
    poly([[12 + bx, 28 + by], [22 + bx, 27 + by], [21 + bx, 30 + by], [12 + bx, 29 + by]], P.g1);
    // Spinning brass rear propeller blade
    const propH = Math.round(Math.abs(Math.sin(a * 6)) * 6) + 1;
    rect(8 + bx, 28 + by - propH, 2, propH * 2 + 1, P.g2);
    rect(9 + bx, 27 + by, 2, 3, P.g0);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Tiny gentle breeze puffs streaming behind propeller
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      const px0 = 8 - u * 4 + bx;
      const py0 = 28 + (i ? 2 : -2) + by;
      if (px0 >= 3 && u < 0.6) px(px0, py0, P.W);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_hot_air_blimp_16bit;
}
]);
