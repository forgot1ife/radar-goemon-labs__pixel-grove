window.pixelBatch("7491-8bit",[
function(){
const coastal_wave_cut_notch_8bit = (() => {
  // 波に深くえぐられた海岸の波食窪み崖　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241926";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const C = {
    r0: "#361f21", r1: "#573129", r2: "#7d4834", r3: "#a66642", r4: "#cc8d5e", r5: "#eab885",
    wet: "#291a20",
    g0: "#1c4529", g1: "#2d6938", g2: "#4b9445", g3: "#7dc454", g4: "#c2eb81",
    fl: "#fff8d6", flc: "#ffd24d",
    s0: "#0d335c", s1: "#16528a", s2: "#247cc2", s3: "#48aee8", s4: "#8ee0ff",
    fm: "#dff8ff", w: "#ffffff"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const surge = 0.5 - 0.5 * Math.cos(ph);
    const breeze = Math.round(Math.sin(ph));

    // 大きく弓形にえぐられた茶色の岩崖
    poly([
      [7, 6], [12, 4], [19, 5], [20, 7], [20, 19],
      [15, 20], [10, 18],
      [13, 16], [16, 15], [17, 13], [16, 11], [12, 10],
      [7, 10], [5, 9], [6, 7]
    ], (x, y) => {
      if (x > 13 && y > 11 && y < 16 && x < 18) return y > 14 ? C.wet : C.r0;
      if (x < 9 && y < 9) return C.r5;
      const b = (y + Math.floor(x / 5)) & 3;
      if (b === 0) return C.r1;
      if (b === 1) return C.r2;
      if (b === 2) return C.r3;
      return C.r4;
    });
    for (let y = 11; y <= 15; y++) px(16, y, C.r0);

    // 上部の緑の草冠と風に揺れる葉先
    poly([[5, 7], [8, 4], [17, 4], [20, 6], [19, 7], [13, 7], [6, 8]], (x, y) => {
      if (y <= 4) return C.g4;
      if (y <= 5) return C.g3;
      if (y >= 7) return C.g0;
      return (x & 1) ? C.g2 : C.g1;
    });
    px(10 + breeze, 3, C.g4);
    px(15 + breeze, 3, C.g3);
    px(11, 5, C.fl);
    px(16, 5, C.flc);

    // 断面のある青い海水（窪みの奥まで入り込む）
    poly([[3, 16], [16, 15], [16, 18], [14, 20], [4, 20], [3, 18]], (x, y) => {
      if (y >= 19) return C.s0;
      if (y >= 18) return C.s1;
      if (y >= 17) return C.s2;
      return C.s3;
    });
    poly([[14, 18], [20, 17], [20, 19], [15, 20]], C.r1);

    // 窪みへ寄せて引き戻る白い波頭
    const wx = Math.round(5 + surge * 9.5);
    const wh = Math.round(1 + Math.sin(surge * Math.PI) * 2.1);
    for (let x = 3; x <= 14; x++) {
      const wy = Math.round(15.5 + Math.sin(x * 0.7 - ph * 2) * 0.4);
      px(x, wy, C.s4);
    }
    poly([[Math.max(3, wx - 3), 16], [Math.max(4, wx - 1), 14 - wh], [wx + 1, 14 - wh], [wx + 2, 16]], (x, y) => {
      if (y <= 14 - wh) return C.w;
      if (x >= wx) return C.fm;
      return C.s4;
    });
    px(wx, 14 - wh, C.w);
    px(wx - 1, 14 - wh, C.fm);

    // 窪み奥のしぶき粒子
    if (surge > 0.58) {
      const sp = (surge - 0.58) / 0.42;
      dot(14 - sp * 2, 12 - sp * 1.5, C.w);
      dot(15, 11 + sp * 2, C.fm);
    }
    const fx = Math.max(4, Math.round(11 - surge * 4));
    px(fx, 17, C.fm);
    px(fx + 1, 17, C.w);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return coastal_wave_cut_notch_8bit;
},
function(){
const bg_cork_oak_harvest_grove_8bit = (() => {
  // 樹皮を剥いだコルク樫が並ぶ赤い森の風景　12fps・48コマ
  const S = 24, N = 48;
  const X0 = 2, Y0 = 2, X1 = 21, Y1 = 21;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= X0 + 1 && x <= X1 - 1 && y >= Y0 + 1 && y <= Y1 - 1) buf[y * S + x] = c;
  }

  const C = {
    k: "#261720",
    sky0: "#57a5e3", sky1: "#85c3ed", sky2: "#bfe2f5", sky3: "#fff2cf",
    cl1: "#f7fbff", cl2: "#fffdf5",
    dh0: "#6e8c4c", dh1: "#8ca859", dh2: "#afc26b",
    gr0: "#5e8034", gr1: "#85a646", gr2: "#b0be57", gr3: "#d6c265",
    pt0: "#a67846", pt1: "#c9995d",
    ck0: "#4a1b17", ck1: "#7a2c22", ck2: "#b0472e", ck3: "#d96b3e", ck4: "#f29c66",
    bk0: "#3d332d", bk1: "#635449",
    lf0: "#1c3d28", lf1: "#2f6336", lf2: "#4e8a40", lf3: "#7bb350", lf4: "#b2d96c",
    sun: "#fff7bf", sun2: "#ffe47a", pp: "#e0463d"
  };

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(u, v));
      }
    }
  }

  function oak(cx, yBase, tw, th, rw, rh, sway) {
    const forkY = yBase - th;
    const stripY = forkY + Math.max(1, Math.round(th * 0.3));
    for (let y = forkY; y <= yBase; y++) {
      for (let x = cx - (tw > 1 ? 1 : 0); x <= cx; x++) {
        const left = tw > 1 && x === cx - 1;
        if (y < stripY) px(x, y, left ? C.bk1 : C.bk0);
        else if (y === stripY) px(x, y, C.ck0);
        else px(x, y, left ? C.ck4 : C.ck2);
      }
    }
    oval(cx + sway, forkY - Math.round(rh * 0.5), rw, rh, (u, v) => {
      const l = -0.35 * u - 0.65 * v;
      if (l > 0.45) return C.lf4;
      if (l > 0.1) return C.lf3;
      if (l > -0.25) return C.lf2;
      if (l > -0.55) return C.lf1;
      return C.lf0;
    });
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const swayA = Math.round(Math.sin(ph) * 0.7);
    const swayB = Math.round(Math.sin(ph + 1.6) * 0.7);
    const cShift = (f / N) * 18;

    // 南欧の明るい空と流れる白い雲
    for (let y = Y0 + 1; y <= 11; y++) {
      const c = y <= 4 ? C.sky0 : (y <= 7 ? C.sky1 : (y <= 9 ? C.sky2 : C.sky3));
      for (let x = X0 + 1; x <= X1 - 1; x++) px(x, y, c);
    }
    const c1x = X0 + 1 + ((4 + cShift) % 18);
    const c2x = X0 + 1 + ((13 + cShift) % 18);
    px(c1x, 5, C.cl2); px(c1x + 1, 5, C.cl1); px(c1x + 2, 5, C.cl1); px(c1x + 1, 4, C.cl2);
    px(c2x, 4, C.cl2); px(c2x + 1, 4, C.cl1);

    // 遠くのオリーブ色の丘と手前の草原・小道
    for (let x = X0 + 1; x <= X1 - 1; x++) {
      const h1 = Math.round(10 + Math.sin(x * 0.3) * 1.1);
      for (let y = h1; y <= Y1 - 1; y++) px(x, y, y === h1 ? C.dh2 : (y < 13 ? C.dh1 : C.dh0));
      const h2 = Math.round(13 + Math.sin(x * 0.25 + 1) * 1.1);
      for (let y = h2; y <= Y1 - 1; y++) {
        const pathC = 11.5 + Math.sin(y * 0.5) * 2.1;
        if (Math.abs(x - pathC) < 0.7 + (y - 13) * 0.14) {
          px(x, y, Math.abs(x - pathC) > 1.2 ? C.pt0 : C.pt1);
          continue;
        }
        let gc = y <= 14 ? C.gr3 : (y <= 17 ? C.gr2 : (y <= 19 ? C.gr1 : C.gr0));
        if (Math.sin(x * 0.8 + y * 0.9 + ph) > 0.7 && y > 14 && y < 20) gc = C.gr3;
        px(x, y, gc);
      }
    }

    // 樹皮を剥いだ赤い幹のコルク樫の森
    oak(12, 14, 1, 4, 2.5, 2.1, swayB);
    oak(6, 18, 2, 8, 3.6, 2.8, swayA);
    oak(17, 19, 2, 9, 3.8, 3.0, swayA);
    // 手前の赤い野花
    px(9, 19, C.pp); px(14, 20, C.sun2);

    // 柔らかな木漏れ日と舞う一葉
    for (let k = 0; k < 2; k++) {
      const bx = 7 + k * 6 + Math.sin(ph + k) * 1.2;
      for (let s = 0; s < 10; s++) {
        if ((s + Math.floor(f / 4)) % 3 === 0) px(bx + s * 0.4, 4 + s * 1.4, s < 4 ? C.sun : C.sun2);
      }
    }
    const lt = (f % N) / N;
    px(9 + lt * 5 + Math.sin(lt * Math.PI * 4), 8 + lt * 9, C.lf4);

    // 四辺2px余白を残す角丸ダークフレーム
    for (let x = X0; x <= X1; x++) { buf[Y0 * S + x] = C.k; buf[Y1 * S + x] = C.k; }
    for (let y = Y0; y <= Y1; y++) { buf[y * S + X0] = C.k; buf[y * S + X1] = C.k; }
    buf[Y0 * S + X0] = ""; buf[Y0 * S + X1] = "";
    buf[Y1 * S + X0] = ""; buf[Y1 * S + X1] = "";
    buf[(Y0 + 1) * S + (X0 + 1)] = C.k;
    buf[(Y0 + 1) * S + (X1 - 1)] = C.k;
    buf[(Y1 - 1) * S + (X0 + 1)] = C.k;
    buf[(Y1 - 1) * S + (X1 - 1)] = C.k;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return bg_cork_oak_harvest_grove_8bit;
},
function(){
const tin_space_rocket_toy_8bit = (() => {
  // 尾翼と窓が可愛いレトロなブリキ宇宙船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231726";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const C = {
    s0: "#2f384d", s1: "#53617a", s2: "#7f8fa8", s3: "#aebcd1", s4: "#dce6f2", w: "#ffffff",
    r0: "#52111e", r1: "#8a1b28", r2: "#c92c34", r3: "#f0594d", r4: "#ff9f87",
    p0: "#142442", p1: "#26538a", p2: "#5db8f5", p3: "#d4f4ff",
    f0: "#9e2a11", f1: "#e35e19", f2: "#ff9c29", f3: "#ffe45c"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const oy = Math.round(Math.sin(ph * 2) * 0.9);
    const cx = 12;

    // ぱちぱち揺れるブリキ火花と炎
    const fLen = 2 + ((f % 4 < 2) ? 1 : 0);
    for (let j = 0; j < fLen; j++) {
      const w = j === 0 ? 1 : 0;
      for (let dx = -w; dx <= w; dx++) {
        px(cx + dx, 17 + j + oy, j === 0 ? C.f3 : (dx === 0 ? C.f2 : C.f1));
      }
    }
    if (f % 6 < 3) dot(cx - 2, 19 + oy, C.f2);
    if ((f + 3) % 6 < 3) dot(cx + 2, 19 + oy, C.f3);

    // 左右の赤い尾翼
    px(cx - 4, 13 + oy, C.r3); px(cx - 5, 14 + oy, C.r4);
    px(cx - 4, 14 + oy, C.r2); px(cx - 5, 15 + oy, C.r2);
    px(cx - 4, 15 + oy, C.r1); px(cx - 5, 16 + oy, C.r0);

    px(cx + 4, 13 + oy, C.r2); px(cx + 5, 14 + oy, C.r1);
    px(cx + 4, 14 + oy, C.r1); px(cx + 5, 15 + oy, C.r0);
    px(cx + 4, 15 + oy, C.r0); px(cx + 5, 16 + oy, C.r0);

    // 流線型の銀と赤のブリキ胴体
    const prof = [
      [1, 1], [1, 1], [2, 1], [3, 0], [3, 0], [3, 0], [3, 0], [3, 0], [3, 1], [2, 0], [2, 0]
    ];
    // 先端アンテナ球
    px(cx, 3 + oy, C.r4);
    px(cx, 4 + oy, C.s4);
    for (let j = 0; j < prof.length; j++) {
      const y = 5 + j + oy;
      const hw = prof[j][0];
      const isRed = prof[j][1] === 1;
      for (let dx = -hw; dx <= hw; dx++) {
        let col;
        if (isRed) col = dx <= -1 ? C.r4 : (dx === 0 ? C.r2 : (dx === 1 ? C.r1 : C.r0));
        else col = dx <= -2 ? C.w : (dx === -1 ? C.s4 : (dx === 0 ? C.s3 : (dx === 1 ? C.s2 : C.s0)));
        px(cx + dx, y, col);
      }
    }
    // 排気ノズル
    px(cx - 1, 16 + oy, C.s1); px(cx, 16 + oy, C.s0); px(cx + 1, 16 + oy, C.s0);

    // 中央手前の赤い尾翼
    px(cx, 14 + oy, C.r3);
    px(cx, 15 + oy, C.r2);
    px(cx, 16 + oy, C.r1);

    // 丸い青い覗き窓と銀枠
    px(cx - 1, 10 + oy, C.p3);
    px(cx, 10 + oy, C.p2);
    px(cx + 1, 10 + oy, C.p1);
    px(cx - 1, 11 + oy, C.p2);
    px(cx, 11 + oy, C.p1);
    px(cx + 1, 11 + oy, C.p0);

    // 胴体上のきらめき
    if (f >= 10 && f <= 15) dot(cx + 4, 5 + oy, f % 2 === 0 ? C.w : C.f3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tin_space_rocket_toy_8bit;
},
function(){
const disc_golf_chain_basket_8bit = (() => {
  // 鎖が鳴って円盤を受けるディスクゴルフ籠　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1726";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ease(t) { return t * t * (3 - 2 * t); }

  const C = {
    y0: "#704407", y1: "#b87c0c", y2: "#ebba1c", y3: "#ffde4d", y4: "#fff6a8",
    s0: "#3d4859", s1: "#6f7e96", s2: "#a4b3c7", s3: "#dae3ef", w: "#ffffff",
    c0: "#465366", c1: "#8a9ab3", c2: "#cdd8e8",
    d0: "#153973", d1: "#2364ba", d2: "#479be8", d3: "#94e0ff",
    spk: "#ffe45c"
  };

  function drawDisc(dx, dy, shrink) {
    const cx = Math.round(dx), cy = Math.round(dy);
    if (shrink) {
      px(cx - 1, cy, C.d2); px(cx, cy, C.d3); px(cx + 1, cy, C.d1);
      return;
    }
    px(cx - 2, cy, C.d1); px(cx - 1, cy, C.d3); px(cx, cy, C.w); px(cx + 1, cy, C.d2); px(cx + 2, cy, C.d0);
    px(cx - 1, cy + 1, C.d0); px(cx, cy + 1, C.d1); px(cx + 1, cy + 1, C.d0);
  }

  function scene(f) {
    const cx = 13;
    let swing = 0;
    if (f >= 11 && f < 38) {
      const t = (f - 11) / 27;
      swing = Math.sin(t * Math.PI * 5.2) * Math.exp(-t * 3.1) * 2.1;
    }

    // 中央ポールと円盤台座
    rect(cx - 4, 20, 9, 1, C.s1);
    line(cx - 3, 20, cx - 1, 20, C.s2);
    line(cx + 2, 20, cx + 4, 20, C.s0);
    rect(cx, 5, 1, 15, C.s2);
    rect(cx - 1, 10, 3, 1, C.s1);

    // 受け籠の奥側リブ
    line(cx - 6, 12, cx + 6, 12, C.s0);
    line(cx - 4, 15, cx + 4, 15, C.s0);

    // 青い円盤の位置計算
    let disc = null;
    if (f < 11) {
      const t = ease(f / 11);
      disc = { x: 4 + t * 7.5, y: 6 + t * 1.5, shrink: false };
    } else if (f < 21) {
      const t = ease((f - 11) / 10);
      disc = { x: 12 + Math.sin(t * Math.PI) * 1.1, y: 8 + t * 5.5, shrink: false };
    } else if (f < 41) {
      const settle = f < 25 ? Math.sin((f - 21) / 4 * Math.PI) * 0.6 : 0;
      disc = { x: 12.6, y: 13.5 - settle, shrink: false };
    } else if (f < 45) {
      disc = { x: 12.6, y: 13.5, shrink: true };
    }

    // 籠の中に入った円盤（手前の金網の奥）
    if (disc && f >= 14) drawDisc(disc.x, disc.y, disc.shrink);

    // すだれ状に垂れる銀色の鎖（円盤が当たるとじゃらんと揺れる）
    const strands = [-4, -2, 0, 2, 4];
    for (let i = 0; i < strands.length; i++) {
      const ox = strands[i];
      const sw = swing * (ox < 0 ? 1.15 : 0.85);
      for (let s = 0; s <= 5; s++) {
        const u = s / 5;
        const x = cx + ox * (1 - u * 0.68) + sw * Math.sin(u * Math.PI * 0.9);
        const y = 6 + u * 5;
        px(x, y, s % 2 === 0 ? C.c2 : C.c1);
        if (s === 2 && i % 2 === 0) px(x, y, C.w);
      }
    }

    // 黄色い上輪バンド
    for (let dx = -5; dx <= 5; dx++) {
      const cTop = dx < -1 ? C.y4 : (dx > 2 ? C.y2 : C.y3);
      const cMid = dx < -2 ? C.y3 : (dx > 2 ? C.y1 : C.y2);
      px(cx + dx, 3, cTop);
      px(cx + dx, 4, cMid);
      px(cx + dx, 5, dx > 2 ? C.y0 : C.y1);
    }
    px(cx, 2, C.s2);

    // 手前の銀色受け籠（ワイヤー柵）
    line(cx - 5, 16, cx + 5, 16, C.s2);
    for (const dx of [-5, -3, 0, 3, 5]) {
      line(cx + dx, 13, cx + dx * 0.8, 16, dx < 0 ? C.s3 : C.s1);
    }
    line(cx - 6, 13, cx + 6, 13, C.s3);
    line(cx - 5, 14, cx + 5, 14, C.s1);

    // 飛び込む前の青い円盤（手前）
    if (disc && f < 14) {
      if (f < 11) {
        dot(Math.max(2, disc.x - 4), disc.y, C.d3);
        dot(Math.max(2, disc.x - 3), disc.y + 1, C.w);
      }
      drawDisc(disc.x, disc.y, false);
    }

    // 鎖が鳴る瞬間のきらめき
    if (f >= 11 && f <= 17) {
      dot(cx + 6, 7, C.w);
      dot(cx + 7, 8, C.spk);
      dot(cx - 6, 8, C.spk);
    }
    if (f >= 44 && f <= 47) {
      dot(13, 13, C.w);
      if (f === 45 || f === 46) {
        dot(12, 13, C.d3); dot(14, 13, C.d3);
        dot(13, 12, C.w); dot(13, 14, C.w);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return disc_golf_chain_basket_8bit;
},
function(){
const scottish_tam_oshanter_8bit = (() => {
  // 格子柄と赤い房のスコットランドベレー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221622";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const C = {
    g0: "#0e261b", g1: "#18422d", g2: "#296945", g3: "#469160", g4: "#6eb880",
    r0: "#57111e", r1: "#8f1b2b", r2: "#cc333f", r3: "#f05c5b", r4: "#ff9e8e",
    n1: "#1e273d", y1: "#e3b944",
    b0: "#0c2017", b1: "#173626", b2: "#25523a", b3: "#3d7553"
  };

  function tartan(x, y, light) {
    // はっきりした縦横のタータン格子柄
    const sx = (x + 1) % 6;
    const sy = (y + 2) % 5;
    const rX = sx === 1;
    const rY = sy === 1;
    const gld = (sx === 4 && sy === 3);
    const nX = sx === 4;
    const nY = sy === 3;
    if (gld) return C.y1;
    if (rX && rY) return light > 0.5 ? C.r3 : C.r2;
    if (rX || rY) return light > 0.52 ? C.r2 : C.r1;
    if (nX || nY) return C.n1;
    if (light > 0.72) return C.g4;
    if (light > 0.48) return C.g3;
    if (light > 0.28) return C.g2;
    return light > 0.14 ? C.g1 : C.g0;
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 1.8;
    const bounce = Math.abs(Math.sin(ph * 2)) * 0.7;
    const shift = Math.round(sway * 0.35);

    // 引き締まったリブ編みの濃い緑の鉢巻バンド
    for (let y = 16; y <= 19; y++) {
      const hw = y === 19 ? 6 : 7;
      for (let dx = -hw; dx <= hw; dx++) {
        const rib = (dx & 1) === 0;
        let c = rib ? C.b2 : C.b1;
        if (dx < -2 && rib) c = C.b3;
        if (dx > 3 || y === 19) c = C.b0;
        const arch = Math.abs(dx) > 4 ? 0 : 1;
        px(12 + dx, y + (arch - 1), y === 16 && (dx % 3 === 0) ? C.r1 : c);
      }
    }

    // 伝統タータン格子柄のふっくら丸いベレー帽体
    const cx = 12 + shift * 0.4;
    const cy = 12;
    const rx = 8.9, ry = 5.1;
    for (let y = 6; y <= 17; y++) {
      for (let x = 2; x <= 21; x++) {
        const lx = (x - cx) * 0.99 + (y - cy) * 0.14;
        const ly = (y - cy) * 0.99 - (x - cx) * 0.14;
        const d2 = (lx / rx) * (lx / rx) + (ly / ry) * (ly / ry);
        if (d2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const light = 0.28 + 0.68 * Math.max(0, -0.45 * (lx / rx) - 0.55 * (ly / ry) + 0.65 * z);
        px(x, y, ly > 3.6 ? C.g0 : tartan(x - shift, y, light));
      }
    }

    // ぽよんと可愛く左右に揺れる赤い毛糸の房（トゥーリー）
    const tx = Math.round(12 + sway);
    const ty = Math.round(5 - bounce);
    px(12 + Math.round(sway * 0.5), 7, C.r0);
    px(tx - 1, ty, C.r3); px(tx, ty, C.r4); px(tx + 1, ty, C.r2);
    px(tx - 2, ty + 1, C.r2); px(tx - 1, ty + 1, C.r3); px(tx, ty + 1, C.r2); px(tx + 1, ty + 1, C.r1); px(tx + 2, ty + 1, C.r0);
    px(tx - 1, ty + 2, C.r1); px(tx, ty + 2, C.r0); px(tx + 1, ty + 2, C.r0);
    px(tx, ty - 1, C.r4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return scottish_tam_oshanter_8bit;
},
function(){
const soba_tea_buckwheat_8bit = (() => {
  // 香ばしい粒が沈む黄金色のそば茶湯呑み　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261b22";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const C = {
    g0: "#363d34", g1: "#555e50", g2: "#7a8770", g3: "#a4b094", g4: "#cbd4b8", g5: "#eef2e1",
    cl0: "#422b21", cl1: "#694635", cl2: "#946951",
    t0: "#784810", t1: "#a86d18", t2: "#d49926", t3: "#f0c248", t4: "#ffeb8f", w: "#fffdf0",
    sb0: "#382112", sb1: "#5e381c", sb2: "#87542b",
    st: "#f5f7ff", str: "#8c84a8"
  };

  function scene(f) {
    const cx = 12;
    const ph = f / N * Math.PI * 2;

    // 素朴な土色の高台
    for (let y = 19; y <= 20; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        px(cx + dx, y, dx < -1 ? C.cl2 : (dx > 1 || y === 20 ? C.cl0 : C.cl1));
      }
    }
    // 灰釉の和風湯呑み胴体
    for (let y = 10; y <= 19; y++) {
      const t = (y - 10) / 9;
      const hw = 6.2 - Math.pow(t, 1.8) * 1.9;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const drip = 16.8 + Math.sin(x * 1.3) * 0.9;
        if (y > drip) {
          px(x, y, u < -0.3 ? C.cl2 : (u > 0.4 ? C.cl0 : C.cl1));
          continue;
        }
        let c = C.g2;
        if (u < -0.5) c = C.g4;
        else if (u < -0.2) c = C.g3;
        else if (u > 0.55) c = C.g0;
        else if (u > 0.2) c = C.g1;
        if (u > -0.52 && u < -0.3 && y < 15 && y % 2 === 0) c = C.g5;
        if ((x + y * 3) % 11 === 0) c = C.g0;
        px(x, y, c);
      }
    }

    // 湯呑みの口縁と澄んだ黄金色のそば茶
    const ry = 10.5;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = (dx / 6.2) * (dx / 6.2) + (dy / 2.8) * (dy / 2.8);
        if (d2 > 1.05) continue;
        if (d2 >= 0.72) {
          px(cx + dx, ry + dy, dy < -1 && dx < 2 ? C.g5 : (dy > 1 ? C.g4 : (dx > 3 ? C.g1 : C.g3)));
          continue;
        }
        if (dy < -1.4) { px(cx + dx, ry + dy, dx < 0 ? C.g3 : C.g1); continue; }
        let tc = C.t2;
        if (d2 < 0.25 && dy >= 0) tc = C.t1;
        else if (dy >= 1) tc = C.t3;
        else if (dx < -2) tc = C.t3;
        const rip = Math.sin(Math.hypot(dx * 0.9, dy * 1.6) * 1.2 - ph * 2);
        if (rip > 0.85 && Math.abs(dx) > 1) tc = C.t4;
        px(cx + dx, ry + dy, tc);
      }
    }
    px(cx - 3, 10, C.w);
    px(cx - 2, 10, C.t4);

    // 底に沈む焙煎そば粒
    const bob = Math.round(Math.sin(ph) * 0.45);
    px(cx - 2, 11 + bob, C.sb1);
    px(cx + 1, 11, C.sb0);
    px(cx, 12, C.sb2);
    px(cx + 2, 10 - bob, C.sb1);

    // ふんわり立ち昇る香ばしい白い湯気（柔らかい縁取りで明背景対応）
    const mist = [];
    for (const [wx, h, seed] of [[cx - 3, 5, 0], [cx, 6, 2], [cx + 3, 5, 4]]) {
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 3) + seed * 3 + 48) % 8) >= 4) continue;
        const sx = Math.round(wx + Math.sin(k * 0.9 - ph * 2 + seed) * 0.8);
        const sy = 7 - k;
        if (sy >= 2) mist.push([sx, sy]);
      }
    }
    for (const [mx, my] of mist) {
      if (mx > 1) dot(mx - 1, my, C.str);
      if (mx < S - 2) dot(mx + 1, my, C.str);
    }
    for (const [mx, my] of mist) dot(mx, my, C.st);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return soba_tea_buckwheat_8bit;
},
function(){
const porcelain_cat_figurine_8bit = (() => {
  // 金の首輪を巻いた優雅な白磁の座り猫像　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2c253b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const C = {
    p0: "#6c7a94", p1: "#94a3bd", p2: "#bdc9de", p3: "#dee6f2", p4: "#f5f8fc", w: "#ffffff",
    ep: "#e8cfd8",
    r0: "#631220", r1: "#a31f30", r2: "#de3a45", r3: "#ff7e7a",
    g0: "#704408", g1: "#b88116", g2: "#edbf34", g3: "#fff39c",
    eye: "#282138", ns: "#cf8e9e"
  };

  function glaze(u, v, d2) {
    const z = Math.sqrt(Math.max(0, 1 - d2));
    const l = -0.45 * u - 0.5 * v + 0.72 * z;
    if (l > 0.76) return C.w;
    if (l > 0.44) return C.p4;
    if (l > 0.14) return C.p3;
    if (l > -0.15) return C.p2;
    if (l > -0.42) return C.p1;
    return C.p0;
  }

  function scene(f) {
    const sheenPos = (f / N) * 32 - 4;
    const sh = (x, y, base) => {
      if (base === C.p0) return base;
      const d = Math.abs((x * 0.6 + y * 0.9) - sheenPos);
      if (d < 0.95) return C.w;
      if (d < 1.65) return C.p4;
      return base;
    };

    // 楕円形の白磁台座
    ell(11.5, 19.6, 5.8, 1.4, (x, y, u, v, d2) => v > 0.35 ? C.p1 : sh(x, y, glaze(u, v, d2)));

    // 右側へ優雅に巻く尾
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const a = Math.PI * 0.08 + t * Math.PI * 0.85;
      const tx = 13 + Math.cos(a) * 4.5 * (1 - t * 0.2);
      const ty = 17 - Math.sin(a) * 4.1;
      px(tx, ty, sh(tx, ty, t < 0.5 ? C.p2 : C.p3));
      px(tx + 0.6, ty, C.p1);
    }
    px(16, 13, C.p3); px(16, 12, C.p2);

    // 背筋の伸びた座り猫の胴体と前脚
    ell(12.2, 16, 3.6, 3.4, (x, y, u, v, d2) => sh(x, y, glaze(u, v, d2)));
    for (let y = 10; y <= 18; y++) {
      for (let x = 8; x <= 14; x++) {
        const u = (x - 11) / 3;
        const c = u < -0.45 ? C.p4 : (u < 0.1 ? C.p3 : (u < 0.5 ? C.p2 : C.p1));
        px(x, y, sh(x, y, c));
      }
    }
    for (let y = 12; y <= 18; y++) {
      px(11, y, y > 16 ? C.p0 : C.p2);
      px(8, y, C.w);
    }
    px(9, 19, C.p4); px(10, 19, C.p2);
    px(12, 19, C.p3); px(13, 19, C.p1);

    // 気品ある猫の頭部と尖った耳
    px(8, 3, C.p4); px(8, 4, C.p4); px(9, 4, C.ep); px(8, 5, C.p4); px(9, 5, C.ep); px(10, 5, C.p3);
    px(14, 3, C.p3); px(13, 4, C.ep); px(14, 4, C.p2); px(12, 5, C.p3); px(13, 5, C.ep); px(14, 5, C.p2);
    ell(11, 7, 3.1, 2.7, (x, y, u, v, d2) => sh(x, y, glaze(u, v, d2)));
    px(9, 7, C.eye); px(13, 7, C.eye);
    px(11, 8, C.ns);
    px(10, 6, C.w);

    // 首元の赤い紐と金の鈴
    for (let dx = -2; dx <= 2; dx++) {
      px(11 + dx, 9 + (Math.abs(dx) === 2 ? 0 : 1), dx < 0 ? C.r3 : (dx > 1 ? C.r0 : C.r2));
    }
    px(10, 11, C.g3); px(11, 11, C.g2);
    px(10, 12, C.g1); px(11, 12, C.g0);

    // 耳と鈴の上を跳ねる小さな光沢きらめき
    if (f >= 14 && f <= 20) dot(7, 5, f % 2 === 0 ? C.w : C.p3);
    if (f >= 30 && f <= 36) dot(11, 11, f % 2 === 0 ? C.w : C.g3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return porcelain_cat_figurine_8bit;
},
function(){
const rhodonite_pink_slab_8bit = (() => {
  // 薔薇色に黒い脈が走るバラ輝石の原石　12fps・48コマ
  const S = 24, N = 48;
  const K = "#21141e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const C = {
    p0: "#78243e", p1: "#a63656", p2: "#cf5375", p3: "#eb7d9a", p4: "#f7abbe", p5: "#ffd4de",
    q0: "#e3b6b3", q1: "#f5d7d3",
    m0: "#15101a", m1: "#33253d",
    c0: "#2c1e28", c1: "#45313c", c2: "#634954",
    w: "#ffffff", ws: "#ffeef3"
  };

  function distSeg(px0, py0, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((px0 - x0) * dx + (py0 - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px0 - (x0 + t * dx), py0 - (y0 + t * dy));
  }

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // 角張った平たい原石スライス断面と暗い側面厚み
  const crustPoly = [[6, 5], [14, 4], [20, 7], [21, 12], [20, 17], [13, 20], [5, 19], [3, 15], [3, 10]];
  const facePoly = [[6, 5], [14, 4], [19, 7], [19, 12], [17, 16], [11, 17], [5, 16], [3, 12], [3, 9]];
  // X字に見えない自然な枝分かれマンガン脈
  const veins = [
    [3.5, 11.5, 8.5, 10.5], [8.5, 10.5, 13.5, 12.2], [13.5, 12.2, 19, 8.5],
    [8.5, 10.5, 9.5, 5.2], [13.5, 12.2, 12.5, 16.5], [15.5, 10.8, 17.2, 14.5]
  ];
  const base = new Array(S * S).fill("");
  const crust = new Array(S * S).fill("");

  for (let y = 2; y <= S - 3; y++) {
    for (let x = 2; x <= S - 3; x++) {
      if (inPoly(x + 0.5, y + 0.5, crustPoly)) {
        crust[y * S + x] = y >= 17 ? C.c0 : (x >= 18 ? C.c1 : C.c2);
      }
      if (inPoly(x + 0.5, y + 0.5, facePoly)) {
        const b = (y - 4) * 0.24 + (x - 3) * 0.08 + Math.sin(x * 0.5 + y * 0.4) * 0.35;
        let col = b < 1.1 ? C.p4 : (b < 2.2 ? C.p3 : (b < 3.1 ? C.p2 : C.p1));
        if (Math.hypot(x - 15, y - 7.5) < 1.9) col = C.q1;
        else if (Math.hypot(x - 6.5, y - 14) < 1.6) col = C.q0;
        let md = 99;
        for (const [x0, y0, x1, y1] of veins) md = Math.min(md, distSeg(x, y, x0, y0, x1, y1));
        if (md < 0.42) col = C.m0;
        else if (md < 0.72) col = C.m1;
        base[y * S + x] = col;
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const sweep = (f / N) * 40 - 8;
    for (let i = 0; i < S * S; i++) {
      if (crust[i]) g[i] = crust[i];
      if (!base[i]) continue;
      const x = i % S, y = (i / S) | 0;
      const d = Math.abs(x * 0.85 + y * 0.55 - sweep);
      let c = base[i];
      if (d < 0.85) c = C.w;
      else if (d < 1.6 && c !== C.m0) c = C.ws;
      g[i] = c;
    }
    for (let x = 6; x <= 14; x++) if (base[5 * S + x]) g[5 * S + x] = C.p5;
    if (f >= 12 && f <= 18) post.push([7, 7, f % 2 === 0 ? C.w : C.p5]);
    if (f >= 32 && f <= 38) post.push([15, 8, f % 2 === 0 ? C.w : C.q1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return rhodonite_pink_slab_8bit;
},
function(){
const viola_da_gamba_8bit = (() => {
  // 六弦とフレットが優雅な古楽器ヴィオラダガンバ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26161c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const C = {
    w0: "#472210", w1: "#733b18", w2: "#a35924", w3: "#cf7f34", w4: "#ebab52", w5: "#ffda8a",
    e0: "#17131c", e1: "#2c2536", e2: "#463c54",
    ft: "#c9aa73",
    st0: "#c9b58e", st1: "#fffaf0", vib: "#fff3b0",
    b0: "#4f2512", b1: "#8a4720", b2: "#c47539", hr: "#f2ebd9",
    nt: "#ffe47a"
  };

  function gambaHalf(y) {
    if (y < 9 || y > 20) return 0;
    const t = (y - 9) / 11;
    if (t < 0.18) return 1.8 + (t / 0.18) * 2.8;
    if (t < 0.4) return 4.6 + Math.sin((t - 0.18) / 0.22 * Math.PI) * 0.5;
    if (t < 0.58) return 4.6 - Math.sin((t - 0.4) / 0.18 * Math.PI) * 1.1;
    if (t < 0.86) return 4.6 + Math.sin((t - 0.58) / 0.28 * Math.PI) * 1.4;
    return Math.max(1.8, 4.6 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.86) / 0.14, 2))));
  }

  function scene(f) {
    const cx = 12;
    const ph = f / N * Math.PI * 2;
    const bowShift = Math.sin(ph) * 2.4;
    const vib = Math.round(Math.sin(f * 2.1));

    // 装飾的な糸巻き頭と左右各3本の糸巻き（合計6本）
    px(cx - 1, 2, C.w4); px(cx, 2, C.w3); px(cx + 1, 2, C.w2);
    px(cx - 1, 3, C.w3); px(cx, 3, C.w0); px(cx + 1, 3, C.w1);
    px(cx - 1, 4, C.w3); px(cx, 4, C.w0); px(cx + 1, 4, C.w1);
    px(cx - 1, 5, C.w3); px(cx, 5, C.w0); px(cx + 1, 5, C.w1);
    for (const py of [3, 4, 5]) {
      px(cx - 2, py, C.e2);
      px(cx + 2, py, C.e1);
    }

    // なで肩で蜂蜜色の美しい木胴
    for (let y = 9; y <= 20; y++) {
      const hw = gambaHalf(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        let c = C.w3;
        if (u < -0.5) c = C.w4;
        else if (u > 0.55) c = C.w1;
        else if (u > 0.18) c = C.w2;
        if (u < -0.35 && u > -0.7 && (y === 11 || y === 17 || y === 18)) c = C.w5;
        px(x, y, c);
      }
    }
    // C字型の響孔（左右対称）
    px(cx - 3, 14, C.w0); px(cx - 4, 15, K); px(cx - 4, 16, K); px(cx - 3, 17, C.w0);
    px(cx + 3, 14, C.w0); px(cx + 4, 15, K); px(cx + 4, 16, K); px(cx + 3, 17, C.w0);

    // 駒と黒檀のテールピース
    line(cx - 2, 16, cx + 2, 16, C.w4);
    px(cx - 1, 18, C.e2); px(cx, 18, C.e1); px(cx + 1, 18, C.e0);
    px(cx, 19, C.e0); px(cx, 20, C.e0);

    // 黒檀の指板と3段のフレット（暗色を保って上品に見せる）
    for (let y = 6; y <= 13; y++) {
      const isFret = y === 7 || y === 9 || y === 11;
      px(cx - 1, y, isFret ? C.ft : C.e2);
      px(cx, y, isFret ? C.ft : C.e0);
      px(cx + 1, y, isFret ? C.ft : C.e1);
    }
    // 指板中央に細く通る弦と、駒周辺に並ぶ6弦表現
    for (let y = 6; y <= 17; y++) {
      const isMid = y >= 13 && y <= 16;
      if (y <= 13) {
        if (y !== 7 && y !== 9 && y !== 11) px(cx, y, C.st1);
      } else {
        for (let i = 0; i < 6; i++) {
          const sx = cx - 2 + (i >= 3 ? i - 1 : i) + (i === 5 ? 1 : 0);
          if (i === 1 && sx === cx - 1) continue;
          const sc = isMid && (i === 2 || i === 4) && vib !== 0 ? C.vib : (i % 2 === 0 ? C.st1 : C.st0);
          px(sx, y, sc);
        }
      }
    }

    // 低い位置を優雅に往復する古楽の弓（細い馬毛と濃い木棒）
    const bx = Math.round(cx + bowShift);
    line(bx - 5, 15, bx + 5, 14, C.b1);
    px(bx - 4, 15, C.hr); px(bx, 15, C.hr); px(bx + 3, 14, C.hr);
    px(bx - 6, 15, C.e1);
    px(bx + 6, 14, C.b2);

    // 響孔から浮かぶ小さな金の音粒
    for (const [ox, ph0] of [[-6, 0], [6, 24]]) {
      const mt = ((f + ph0) % N) / N;
      if (mt < 0.65) {
        dot(cx + ox + Math.sin(mt * Math.PI * 3) * 0.6, 13 - mt * 7, C.nt);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return viola_da_gamba_8bit;
},
function(){
const cherry_pitter_press_8bit = (() => {
  // さくらんぼの種をぽんと抜く赤い種抜き器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261522";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(u, v));
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  const C = {
    r0: "#59101e", r1: "#8f1c2b", r2: "#cc2d39", r3: "#f05754", r4: "#ff9f8c",
    s0: "#3d4759", s1: "#718099", s2: "#adc0d9", s3: "#e3ecf5", w: "#ffffff",
    ch0: "#4a0814", ch1: "#8c1125", ch2: "#cc1d34", ch3: "#f54e5d",
    g0: "#235428", g1: "#4f9940", g2: "#8fd164",
    p0: "#6e492d", p1: "#a6764c", p2: "#dbb282", p3: "#f7e3be"
  };

  function scene(f) {
    let close = 0;
    if (f >= 8 && f < 19) close = ease((f - 8) / 11);
    else if (f >= 19 && f < 28) close = 1;
    else if (f >= 28 && f < 42) close = 1 - ease((f - 28) / 14);
    const pivX = 17.5, pivY = 12;
    const armAng = (1 - close) * 0.24;
    const rp = (x, y) => rot(x, y, pivX, pivY, armAng);

    // 下側の赤いハンドルと丸いくぼみ受け皿
    line(7, 13, 17, 12.5, C.r3);
    line(7, 14, 17, 13.5, C.r2);
    line(17, 12.5, 20.5, 16, C.r2);
    line(17, 13.5, 19.5, 16.5, C.r0);
    line(15, 10.5, 15, 12.2, C.s2);
    ell(7, 13.2, 3.2, 1.8, (u, v) => v < -0.1 ? C.r3 : (v > 0.45 ? C.r0 : C.r2));
    px(6, 15, C.r2); px(7, 15, C.r1); px(8, 15, C.r0);

    // 受け皿にのった艶やかなさくらんぼと小さな葉
    const sq = close > 0.65 ? 1 : 0;
    line(5.5, 9 + sq, 3.8, 6.8 + sq, C.g1);
    px(4.5, 7.6 + sq, C.g2); px(5.5, 7.6 + sq, C.g1);
    ell(7, 11 + sq, 2.2 + sq * 0.2, 2.0 - sq * 0.2, (u, v) => {
      if (u < -0.25 && v < -0.25) return C.ch3;
      if (u > 0.35 || v > 0.4) return C.ch0;
      return u < 0.1 ? C.ch2 : C.ch1;
    });
    px(6, 10 + sq, C.w);

    // 細い銀の押し棒
    const cap = rp(7, 7.6);
    const tipY = 9.5 + close * 4.2;
    line(cap[0], cap[1], 7, tipY, C.s3);
    line(cap[0] + 0.6, cap[1], 7.6, tipY, C.s1);
    px(7, tipY, C.w);

    // 上側の赤い握りハンドル（切れ目なく滑らかなアーム）
    const a0 = rp(5.5, 7), a1 = rp(17.5, 10.2), a2 = rp(20.5, 7.2);
    line(a0[0], a0[1], a1[0], a1[1], C.r4);
    line(a0[0], a0[1] + 1, a1[0], a1[1] + 1, C.r2);
    line(a1[0], a1[1], a2[0], a2[1], C.r3);
    line(a1[0], a1[1] + 1, a2[0], a2[1] + 1, C.r1);
    px(cap[0], cap[1], C.r3);
    px(cap[0] - 1, cap[1], C.r4);
    px(pivX, pivY, C.s2);
    px(pivX - 0.6, pivY - 0.6, C.w);

    // 下からぽんと落ちる小さな種
    if (f >= 18 && f <= 35) {
      const u = (f - 18) / 17;
      const py = Math.round(16 + u * 5);
      const pxP = Math.round(7 + Math.sin(u * Math.PI) * 0.9);
      if (py <= 21) {
        px(pxP, py, C.p2);
        px(pxP, py - 1, C.p3);
        px(pxP + 1, py, C.p0);
      }
      if (f >= 18 && f <= 22) {
        const sp = f - 18;
        dot(Math.max(2, 5 - sp), 17, C.ch3);
        dot(Math.min(21, 9 + sp), 17, C.ch3);
        dot(7, Math.min(21, 18 + sp), C.w);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cherry_pitter_press_8bit;
}
]);
