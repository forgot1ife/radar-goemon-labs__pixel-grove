window.pixelBatch("7431-8bit",[
function(){
const enamel_badge_compass_rose_8bit = (() => {
  // 八芒星が輝く七宝羅針盤バッジ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#171426";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    g0: "#5c3a0e", g1: "#9c6a18", g2: "#d9a230", g3: "#f5cd58", g4: "#fff09c", g5: "#fffbe0",
    n0: "#0a1433", n1: "#102252", n2: "#193473", n3: "#284c96", n4: "#4270bd",
    e1: "#d4dcf0", e2: "#eef2fa", e3: "#fffdf5",
    r1: "#cc3242", r2: "#ff6e6e"
  };
  const GOLD = [C.g0, C.g1, C.g2, C.g3, C.g4, C.g5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function tone(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const sweep = -10 + (f / N) * 38;
    const cx = 11.5, cy = 11.5;
    main = new Array(S * S).fill("");

    part(() => {
      // 金縁ベゼル（下厚み含む）
      for (let y = 3; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= 8.8) {
            if (d > 7.4) {
              const l = 0.45 - dx * 0.045 - dy * 0.045;
              px(x, y, tone(GOLD, l));
            } else if (d > 6.4) {
              px(x, y, (Math.abs(dx) < 0.8 || Math.abs(dy) < 0.8) ? C.g3 : C.e2);
            } else {
              const diag = dx * 0.8 + dy * 0.6;
              const gloss = Math.exp(-Math.pow((diag - sweep + 10) / 1.8, 2)) * 0.5;
              const v = 0.2 + (1 - d / 6.8) * 0.25 + gloss;
              px(x, y, v > 0.72 ? C.n4 : v > 0.5 ? C.n3 : v > 0.28 ? C.n2 : C.n1);
            }
          }
        }
      }

      // 下側縁のアンティーク陰影
      for (let x = 8; x <= 15; x++) px(x, 20, C.g0);

      // 北の赤い三角印
      px(11, 4, C.r1); px(12, 4, C.r2);

      // 方位丸玉（E, S, W）
      px(18, 11, C.g4); px(18, 12, C.g1);
      px(5, 11, C.g4); px(5, 12, C.g1);
      px(11, 18, C.g3); px(12, 18, C.g1);

      // 八芒星（斜め4本の金の小星：くっきり対角）
      for (let d = 1; d <= 4; d++) {
        px(11 - d, 11 - d, d === 4 ? C.g5 : C.g4);
        px(12 + d, 11 - d, d === 4 ? C.g4 : C.g3);
        px(11 - d, 12 + d, d === 4 ? C.g3 : C.g2);
        px(12 + d, 12 + d, d === 4 ? C.g2 : C.g1);
      }

      // 八芒星（上下左右4本の白七宝の大星：内盤面に綺麗に収める）
      for (let d = 1; d <= 5; d++) {
        px(11, 11 - d, d === 5 ? C.g4 : C.e3);
        px(12, 11 - d, d === 5 ? C.g3 : C.n3);
        px(11, 12 + d, d === 5 ? C.g3 : C.e2);
        px(12, 12 + d, d === 5 ? C.g1 : C.n3);
        px(11 - d, 11, d === 5 ? C.g4 : C.e3);
        px(11 - d, 12, d === 5 ? C.g2 : C.n3);
        px(12 + d, 11, d === 5 ? C.g3 : C.e2);
        px(12 + d, 12, d === 5 ? C.g1 : C.n3);
      }

      // 左右に小さく振れる中央の金の羅針盤針
      const na = -Math.PI / 2 + Math.sin(ph) * 0.34;
      const nx = Math.cos(na), ny = Math.sin(na);
      for (let t = 1; t <= 5; t++) {
        px(cx + nx * t, cy + ny * t, t > 3 ? C.r2 : C.r1);
        px(cx - nx * t, cy - ny * t, t > 3 ? C.g4 : C.g2);
      }

      // 中央のドーム金鋲
      px(11, 11, C.g5); px(12, 11, C.g4);
      px(11, 12, C.g3); px(12, 12, C.g0);
    });

    // 8つの方位星先端が順にきらめく
    const active = Math.floor(f / 6) % 8;
    const sub = f % 6;
    if (sub >= 1 && sub <= 4) {
      const a = -Math.PI / 2 + active * Math.PI / 4;
      const len = active % 2 === 0 ? 6.2 : 4.5;
      const sx = Math.round(cx + Math.cos(a) * len);
      const sy = Math.round(cy + Math.sin(a) * len);
      main[sy * S + sx] = C.W;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return enamel_badge_compass_rose_8bit;
},
function(){
const harbor_net_mending_loft_8bit = (() => {
  // 漁網が干された港の赤い網小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1521";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    r0: "#5c181d", r1: "#852427", r2: "#b03230", r3: "#d1493f", r4: "#ea6b59",
    t0: "#b0b8c9", t1: "#dce3f0", t2: "#f7f9ff",
    s0: "#1e2336", s1: "#2d364f", s2: "#425070", s3: "#5d6f96",
    g1: "#f2b644", g2: "#ffea88",
    w0: "#3b251b", w1: "#5c3b28", w2: "#85573a", w3: "#b07a52",
    n0: "#12362d", n1: "#1b5c46", n2: "#2a8762", n3: "#4cb581", n4: "#85deab",
    f1: "#eb8d3b", f2: "#ffd180",
    p0: "#d1b27d", p1: "#f0dbb2"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    main = new Array(S * S).fill("");

    // 桟橋土台と杭
    part(() => {
      rect(3, 19, 17, 1, C.w3);
      for (const hx of [4, 9, 14, 18]) px(hx, 20, C.w1);
    });

    // 赤い木造2階建て港小屋 (x: 3..12)
    part(() => {
      // 正面壁
      rect(4, 9, 9, 10, C.r2);
      for (let y = 9; y <= 18; y++) {
        px(6, y, C.r1); px(9, y, C.r1); px(12, y, C.r0);
        if (y < 14) px(5, y, C.r3);
      }
      // 切妻三角壁
      for (let row = 0; row < 4; row++) {
        for (let x = 8 - row; x <= 8 + row; x++) px(x, 5 + row, x === 6 || x === 10 ? C.r1 : C.r2);
      }
      // 白い縦コーナー＆階境トリム
      rect(4, 9, 1, 10, C.t2);
      rect(12, 9, 1, 10, C.t0);
      rect(4, 13, 9, 1, C.t1);

      // スレート屋根
      for (let i = 0; i <= 5; i++) {
        px(8 - i, 4 + i, C.s3); px(8 - i, 5 + i, C.t2);
        px(8 + i, 4 + i, C.s1); px(8 + i, 5 + i, C.t1);
      }
      // 小さな風向旗（右屋根上）
      rect(11, 4, 1, 3, C.w1);
      const fy = Math.sin(ph * 2) > 0.3 ? 4 : 5;
      px(12, 4, C.r3); px(13, fy, C.r4);

      // 2階積み出し扉の灯り窓
      rect(7, 9, 3, 3, C.t2);
      px(8, 10, C.g2); px(8, 11, C.g1);
      // 1階木製扉と窓
      rect(5, 15, 3, 4, C.w1); px(6, 15, C.w2); px(7, 17, C.g2);
      rect(9, 15, 2, 2, C.t2); px(10, 15, C.g2); px(9, 16, C.g1);
    });

    // 右側の漁網干し木枠
    part(() => {
      rect(13, 9, 6, 1, C.w3);
      rect(18, 9, 1, 10, C.w1);
      px(13, 11, C.w0); px(14, 10, C.w0);
    });

    // 海風に吹かれて大きくふわりと揺れ動く緑の漁網
    part(() => {
      for (let row = 0; row <= 7; row++) {
        const t = row / 7;
        const wave = Math.sin(ph - t * 2.0) * (0.4 + t * 1.6) + t * 0.5;
        const lx = Math.round(13 + wave * 0.6);
        const rx = Math.round(18 + wave * 0.85 - t * 0.4);
        const y = 10 + row;
        for (let x = lx; x <= rx; x++) {
          const isTop = row === 0;
          const isBorder = row === 7 || x === lx || x === rx;
          const knot = ((x + row) % 2 === 0);
          if (isTop) px(x, y, x % 2 === 0 ? C.f2 : C.p1);
          else if (isBorder) px(x, y, C.n0);
          else if (knot) px(x, y, wave > 0.3 && row < 5 ? C.n4 : C.n3);
          else px(x, y, (x + row) % 3 === 0 ? C.n2 : C.n1);
        }
      }
      // 浮きコルク
      px(14, 10, C.f2); px(16, 10, C.f1);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return harbor_net_mending_loft_8bit;
},
function(){
const domino_bridge_cascade_8bit = (() => {
  // アーチ橋を渡る虹色ドミノ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    w0: "#3b2114", w1: "#5e341d", w2: "#8a4f29", w3: "#b8723d", w4: "#dc9b5c", w5: "#f2c285",
    s0: "#3e4052", s1: "#5d6278", s2: "#868ca6", s3: "#aeb4cc"
  };
  const RAINBOW = [
    ["#a82038", "#f03d54", "#ff9ca6"],
    ["#bd4912", "#ff8428", "#ffc985"],
    ["#ba8808", "#ffd429", "#fff59e"],
    ["#1e803b", "#38cf5e", "#9ef7ad"],
    ["#0e6f91", "#22b8eb", "#94ebff"],
    ["#243ea8", "#4270f5", "#9ec0ff"],
    ["#5e2499", "#9e4ff5", "#d9adff"]
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function bridgeY(x) {
    const u = (x - 11.5) / 8.5;
    return 12.2 + u * u * 3.6;
  }
  function easeOut(t) {
    const u = 1 - Math.max(0, Math.min(1, t));
    return 1 - u * u * u;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");

    // 七色のドミノ牌7枚（左から右へパタパタ倒れて戻る）
    for (let i = 0; i < 7; i++) {
      const bx = 4.6 + i * 2.3;
      const by = bridgeY(bx);
      const fs = i * 3.1;
      const rs = 30 + i * 1.9;
      let tilt = 0, glow = 0;
      if (f >= fs && f < rs) {
        const k = (f - fs) / 5.5;
        tilt = easeOut(k) * 0.88;
        if (k < 1.2) glow = 1 - Math.abs(k - 0.5) / 0.7;
      } else if (f >= rs) {
        tilt = (1 - easeOut((f - rs) / 4.5)) * 0.88;
      }
      const sa = Math.sin(tilt), ca = Math.cos(tilt);
      const pal = RAINBOW[i];
      part(() => {
        for (let t = 0; t <= 4.8; t += 0.5) {
          const x = bx + sa * t;
          const y = by - 0.6 - ca * t;
          const col = t >= 4.0 ? (glow > 0.35 ? C.W : pal[2]) : (t > 2.0 && t < 2.8 ? C.W : pal[1]);
          px(x, y, col);
        }
      });
      if (glow > 0.4) {
        const sx = Math.round(bx + sa * 6.0);
        const sy = Math.round(by - 1.5 - ca * 6.0);
        if (sx >= 2 && sx <= 21 && sy >= 2 && sy <= 21) main[sy * S + sx] = pal[2];
      }
    }

    // 木製の小さなアーチ橋本体＋石台橋脚
    part(() => {
      rect(3, 15, 2, 4, C.s2); px(3, 15, C.s3); px(4, 18, C.s0);
      rect(18, 15, 2, 4, C.s1); px(18, 15, C.s3); px(19, 18, C.s0);

      for (let x = 3; x <= 19; x++) {
        const top = bridgeY(x);
        const u = (x - 11.5) / 8.5;
        const arch = 15.0 + u * u * 4.5;
        for (let y = Math.round(top); y <= Math.min(18, Math.round(arch)); y++) {
          const d = y - top;
          if (d < 0.9) px(x, y, C.w5);
          else if (d < 2.0) px(x, y, x % 3 === 0 ? C.w2 : C.w4);
          else px(x, y, y >= Math.round(arch) - 1 ? C.w0 : C.w2);
        }
      }
      // 両端の小さな欄干ポスト
      px(3, 14, C.w5); px(19, 14, C.w5);
    });

    // 上を渡る虹色の光の粒
    if (f < 32) {
      const wx = 5 + (f / 32) * 13;
      const ci = Math.min(6, Math.floor((wx - 5) / 2.0));
      const wy = Math.round(bridgeY(wx) - 6.8);
      if (wy >= 2) main[wy * S + Math.round(wx)] = RAINBOW[ci][2];
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return domino_bridge_cascade_8bit;
},
function(){
const optical_fiber_bend_lab_8bit = (() => {
  // 曲がった管を光が進む全反射実験　12fps・48コマ
  const S = 24, N = 48;
  const K = "#161524";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    m0: "#232738", m1: "#3b425c", m2: "#5c6687", m3: "#8994b8", m4: "#c2c9e0",
    a0: "#3b5c82", a1: "#6a98c2", a2: "#a0ceee", a3: "#d1efff", a4: "#f2fbff",
    r0: "#8a142c", r1: "#d62242", r2: "#ff3b58", r3: "#ff8594", r4: "#ffe0e3"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }

  const CX = 11.5, CY = 15.0, RIN = 4.6, ROUT = 8.6;
  const pts = [
    [5.0, 15.0],
    [4.0, 11.0],
    [7.8, 12.2],
    [8.2, 7.6],
    [11.5, 10.6],
    [14.8, 7.6],
    [15.2, 12.2],
    [19.0, 11.0],
    [18.0, 15.0]
  ];
  const lens = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(l); total += l;
  }
  function sample(s) {
    let rem = s;
    for (let i = 0; i < lens.length; i++) {
      if (rem <= lens[i] || i === lens.length - 1) {
        const t = Math.max(0, Math.min(1, rem / lens[i]));
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
      }
      rem -= lens[i];
    }
    return pts[0];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const prog = (f / N) * (total + 8);
    main = new Array(S * S).fill("");

    // 実験台と光源・受光ボックス
    part(() => {
      rect(3, 18, 18, 2, C.m1);
      rect(3, 18, 18, 1, C.m3);
      rect(3, 15, 5, 3, C.m2); px(3, 15, C.m4); px(4, 16, C.r4); px(5, 16, C.r2);
      rect(16, 15, 5, 3, C.m2); px(16, 15, C.m4);
      rect(17, 16, 3, 1, prog > total - 2 ? C.r3 : C.r0);
    });

    // 大きく弧を描く透明アクリル管
    part(() => {
      for (let y = 6; y <= 15; y++) {
        for (let x = 2; x <= 21; x++) {
          const d = Math.hypot(x - CX, y - CY);
          if (d >= RIN && d <= ROUT) {
            const u = (d - RIN) / (ROUT - RIN);
            px(x, y, u > 0.72 ? C.a4 : u > 0.5 ? C.a2 : u < 0.2 ? C.a3 : C.a1);
          }
        }
      }

      // 常時の赤いジグザグ全反射光線
      for (let i = 0; i < pts.length - 1; i++) {
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], C.r2);
      }

      // 駆け抜ける明るい光の粒と尾
      for (let k = 0; k < 8; k++) {
        const sp = prog - k * 0.6;
        if (sp < 0 || sp > total) continue;
        const [gx, gy] = sample(sp);
        px(gx, gy, k === 0 ? C.W : k < 3 ? C.r4 : k < 6 ? C.r3 : C.r2);
      }

      // 反射点での一瞬の閃光
      let acc = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        acc += lens[i - 1];
        if (Math.abs(prog - acc) < 2.2) {
          px(pts[i][0], pts[i][1], C.W);
        }
      }
      // 出口フラッシュ
      if (prog > total - 1.5 && prog < total + 4) {
        px(18, 15, C.W); px(18, 14, C.r3);
      }
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return optical_fiber_bend_lab_8bit;
},
function(){
const lighthouse_lens_polisher_8bit = (() => {
  // 水晶レンズを磨く白服の灯台技師　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d192b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    c0: "#38789c", c1: "#5db0d9", c2: "#9ce0fa", c3: "#d4f5ff", c4: "#fffdf0",
    b0: "#5c3d12", b1: "#9c6d20", b2: "#d9a436", b3: "#ffe885",
    u0: "#9ca8c2", u1: "#cfd9ed", u2: "#eef3fc", u3: "#ffffff",
    n0: "#162140", n1: "#233766", n2: "#385494",
    s0: "#d9987e", s1: "#f7c6ac", pk: "#f58b99", h0: "#362520",
    cl0: "#4290c4", cl1: "#7cc7f0", cl2: "#c2ebff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const rub = Math.sin(ph * 2);
    const cy = Math.round(11 + rub * 2.0);
    const lean = rub > 0.55 ? 1 : 0;
    const blink = f >= 40 && f <= 42;
    main = new Array(S * S).fill("");

    // 右の大きな段々水晶レンズ (x: 13..20, y: 4..20)
    part(() => {
      // 真鍮の台座と冠
      rect(14, 18, 6, 2, C.b1); rect(14, 18, 6, 1, C.b3);
      rect(16, 4, 2, 1, C.b2); px(16, 4, C.b3);

      // 段々水晶プリズム
      for (let y = 5; y <= 17; y++) {
        const t = (y - 5) / 12;
        const hw = 2.6 + Math.sin(t * Math.PI) * 1.6;
        const near = Math.abs(y - cy) <= 1.2;
        for (let x = Math.round(16.5 - hw); x <= Math.round(16.5 + hw); x++) {
          const u = (x - 16.5) / hw;
          if (Math.abs(x - 16.5) < 0.6 && y > 5 && y < 17) px(x, y, C.b3);
          else if (near && u < 0.5) px(x, y, C.c4);
          else if (y % 3 === 0) px(x, y, C.c3);
          else if (y % 3 === 2) px(x, y, C.c1);
          else px(x, y, u < -0.15 ? C.c3 : C.c2);
        }
      }
      // 中央ブルズアイ光
      px(16, 11, C.W); px(17, 11, C.c4);
    });

    // 白服の灯台技師 (x: 4..10)
    part(() => {
      // 紺ズボン・黒靴
      rect(5, 17, 2, 3, C.n1);
      rect(8, 17, 2, 3, C.n0);
      px(5, 20, K); px(6, 20, K); px(8, 20, K); px(9, 20, K);

      // 白い制服ジャケット
      rect(4, 12, 6 + lean, 5, C.u2);
      rect(4, 12, 1, 5, C.u3);
      rect(9 + lean, 12, 1, 5, C.u0);
      rect(4, 12, 2, 1, C.n1);
      px(8 + lean, 13, C.b2); px(8 + lean, 15, C.b2);

      // 横顔の頭と目・ほっぺ
      rect(5, 8, 5 + lean, 4, C.s1);
      rect(4, 8, 2, 2, C.h0);
      px(9 + lean, 9, blink ? C.s0 : K);
      px(8 + lean, 10, C.pk);

      // 白い制帽と紺のつば・金章
      rect(4, 5, 6 + lean, 2, C.u3);
      rect(4, 7, 6 + lean, 1, C.n1);
      px(7 + lean, 7, C.b3);
      rect(7 + lean, 8, 4, 1, C.n0);
    });

    // 伸びる腕と柔らかな水色の磨き布
    part(() => {
      px(9 + lean, 12, C.u2);
      px(10, Math.round((12 + cy) * 0.5), C.u3);
      px(11, cy, C.s1);
      // 磨き布
      rect(12, cy - 1, 2, 2, C.cl1);
      px(12, cy - 1, C.cl2);
      px(13, cy, C.cl0);
    });

    // レンズがまぶしくきらりと光る
    const sp = (f + 4) % 12;
    if (sp >= 1 && sp <= 4) {
      const sy = Math.max(5, cy - 2);
      main[sy * S + 16] = C.W;
      if (sp === 2 || sp === 3) {
        if (main[sy * S + 15]) main[sy * S + 15] = C.b3;
        if (main[sy * S + 17]) main[sy * S + 17] = C.b3;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return lighthouse_lens_polisher_8bit;
},
function(){
const sailor_peacoat_double_8bit = (() => {
  // 金ボタン二列の紺色ピーコート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#10101e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    n0: "#0d1329", n1: "#162142", n2: "#21325e", n3: "#2e467d", n4: "#4260a3",
    l0: "#1f1d2b", i0: "#c2c9d9", i1: "#f0f3fa",
    g0: "#5c3a0e", g1: "#9c6818", g2: "#d9a22e", g3: "#f5cd58", g4: "#fff09c", g5: "#fffbe0"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const sheenX = 4 + (f / N) * 18;
    const sway = Math.sin(ph) * 0.4;
    main = new Array(S * S).fill("");

    // 左右の厚手ウール袖
    part(() => {
      for (let y = 6; y <= 16; y++) {
        const t = (y - 6) / 10;
        const lx = Math.round(5 - t * 2);
        const rx = Math.round(18 + t * 2);
        px(lx, y, C.n3); px(lx + 1, y, C.n2); px(lx + 2, y, C.n1);
        px(rx, y, C.n0); px(rx - 1, y, C.n1); px(rx - 2, y, C.n2);
      }
      // 袖口カフスと飾り金ボタン
      px(3, 15, C.n4); px(4, 15, C.g3); px(5, 16, C.n0);
      px(20, 15, C.n2); px(19, 15, C.g2); px(18, 16, C.n0);
    });

    // コート胴体
    part(() => {
      // 立ち襟と内側の白シャツV
      for (let x = 8; x <= 15; x++) px(x, 3, x < 12 ? C.n4 : C.n2);
      for (let x = 9; x <= 14; x++) px(x, 4, C.l0);
      px(10, 5, C.i1); px(11, 5, C.i1); px(12, 5, C.i0); px(13, 5, C.i0);
      px(11, 6, C.i1); px(12, 6, C.i0);
      px(11, 7, C.i1); px(12, 7, C.i0);
      px(11, 8, C.n0); px(12, 8, C.n0);

      // メイン身頃
      for (let y = 5; y <= 20; y++) {
        const t = (y - 5) / 15;
        const ox = Math.round(sway * t);
        const hw = y < 10 ? 5.2 : y < 15 ? 4.8 : 5.4;
        for (let x = Math.round(11.5 - hw); x <= Math.round(11.5 + hw); x++) {
          if (y <= 7 && x >= 10 && x <= 13) continue;
          const sh = Math.exp(-Math.pow((x - sheenX) / 2.2, 2));
          let col = C.n2;
          if (x < 9) col = sh > 0.5 ? C.n4 : C.n3;
          else if (x > 14) col = C.n0;
          else if (y > 18) col = C.n1;
          else col = sh > 0.6 ? C.n3 : C.n2;
          px(x + ox, y, col);
        }
      }
      // 合わせの中央ステッチ線
      for (let y = 9; y <= 20; y++) px(11, y, C.n0);

      // 凛々しく大きな左右のピークドラペル（襟＋外縁ハイライトと下影）
      for (let i = 0; i <= 4; i++) {
        px(6 + i, 5 + i, C.n4);
        px(7 + i, 5 + i, C.n3);
        px(6 + i, 6 + i, C.n0);
        px(17 - i, 5 + i, C.n4);
        px(16 - i, 5 + i, C.n3);
        px(17 - i, 6 + i, C.n0);
      }
      px(5, 6, C.n4); px(6, 7, C.n0);
      px(18, 6, C.n4); px(17, 7, C.n0);

      // 二列の黄金の錨ボタン（3段×2列、しっかり2x2視認性！）
      const rows = [11, 14, 17];
      const wave = (f / N) * 6;
      for (let r = 0; r < rows.length; r++) {
        const by = rows[r];
        for (let c = 0; c < 2; c++) {
          const idx = r * 2 + c;
          const bx = c === 0 ? 8 : 13;
          const dist = Math.abs(((wave - idx + 6) % 6) - 0.5);
          const lit = dist < 0.85;
          const hi = lit ? C.g5 : C.g4;
          const mid = lit ? C.g4 : C.g2;
          const lo = lit ? C.g2 : C.g0;
          px(bx, by, hi); px(bx + 1, by, mid);
          px(bx, by + 1, mid); px(bx + 1, by + 1, lo);
        }
      }
    });

    // きらめくボタン上に白ハイライト
    const ab = Math.floor((f / N) * 6) % 6;
    const ar = Math.floor(ab / 2), ac = ab % 2;
    const sy = [11, 14, 17][ar], sx = ac === 0 ? 8 : 13;
    if (f % 8 >= 2 && f % 8 <= 5) main[sy * S + sx] = C.W;

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sailor_peacoat_double_8bit;
},
function(){
const spanish_bandurria_lute_8bit = (() => {
  // 十二弦の洋梨型バンドゥリア　12fps・48コマ
  const S = 24, N = 48;
  const K = "#21141c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    t0: "#8a4b1f", t1: "#b56c2c", t2: "#d99141", t3: "#f0b862", t4: "#ffe094",
    e0: "#1f1014", e2: "#572c26",
    r0: "#381814", r1: "#5c281c", r2: "#85402b",
    h0: "#14080a",
    rs1: "#d93d38", rs2: "#f5ca4a", rs3: "#2aa89b", rs4: "#fff2cc",
    s0: "#cfd6e6", s1: "#ffffff",
    g0: "#b8872a", g1: "#f5cf5b", g2: "#fff5b8"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }

  const OX = 9.0, OY = 14.5;
  const ang = -Math.PI * 0.25;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const w = (u, v) => [OX + u * ca - v * sa, OY + u * sa + v * ca];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const vib = Math.sin(ph * 6);
    main = new Array(S * S).fill("");

    part(() => {
      // 洋梨・涙型の木胴（側板の立体厚み→表板）
      for (let pass = 0; pass < 2; pass++) {
        const sx = pass === 0 ? 1 : 0, sy = pass === 0 ? 1 : 0;
        for (let u = -6; u <= 4.5; u += 0.45) {
          const k = (u + 6) / 10.5;
          const hw = k < 0.36
            ? 5.6 * Math.sqrt(Math.max(0, 1 - Math.pow((0.36 - k) / 0.36, 2)))
            : 5.6 * Math.pow(1 - (k - 0.36) / 0.64, 0.72) + 0.9 * (1 - k);
          for (let v = -hw; v <= hw; v += 0.45) {
            const [wx, wy] = w(u, v);
            if (pass === 0) px(wx + sx, wy + sy, v > 0 ? C.r0 : C.r1);
            else if (Math.abs(v) > hw - 0.55) px(wx, wy, C.t0);
            else {
              const lit = 0.62 - v / (hw * 2.2) + (u > -2 ? 0.1 : -0.1);
              px(wx, wy, lit > 0.85 ? C.t3 : lit > 0.55 ? C.t2 : lit > 0.25 ? C.t1 : C.t0);
            }
          }
        }
      }

      // くっきりした丸いサウンドホールと宝石モザイクのロゼッタ円環
      for (let du = -2.8; du <= 2.8; du += 0.4) {
        for (let dv = -2.8; dv <= 2.8; dv += 0.4) {
          const d = Math.hypot(du, dv);
          const [wx, wy] = w(du - 0.3, dv);
          if (d <= 1.75) px(wx, wy, C.h0);
          else if (d <= 2.55) {
            const seg = Math.floor((Math.atan2(dv, du) + Math.PI) / 1.05);
            px(wx, wy, seg % 3 === 0 ? C.rs1 : seg % 3 === 1 ? C.rs2 : C.rs3);
          }
        }
      }

      // 下側のブリッジ弦止め
      for (let v = -2.4; v <= 2.4; v += 0.45) {
        const [wx, wy] = w(-4.1, v);
        px(wx, wy, C.e0);
      }

      // 短い黒檀ネックと金フレット
      for (let u = 3.5; u <= 9.0; u += 0.45) {
        for (let v = -1.3; v <= 1.3; v += 0.45) {
          const [wx, wy] = w(u, v);
          px(wx, wy, v < -0.6 ? C.e2 : C.e0);
        }
        if (Math.abs(u - 5.2) < 0.25 || Math.abs(u - 7.4) < 0.25) {
          const [wx, wy] = w(u, 0);
          px(wx, wy, C.g1);
        }
      }

      // 広めのヘッドストック＋両側の真鍮ペグ
      for (let u = 9.0; u <= 12.6; u += 0.45) {
        const hw = 1.4 + ((u - 9) / 3.6) * 0.5;
        for (let v = -hw; v <= hw; v += 0.45) {
          const [wx, wy] = w(u, v);
          px(wx, wy, v < 0 ? C.r2 : C.r0);
        }
      }
      for (const pu of [9.6, 10.8, 12.0]) {
        const [lx, ly] = w(pu, -2.2);
        const [rx, ry] = w(pu, 2.2);
        px(lx, ly, C.g2); px(rx, ry, C.g1);
      }

      // 複弦が円孔の上で一斉にきらりと震える（くっきり白・銀）
      for (let c = 0; c < 3; c++) {
        const v = -1.0 + c * 1.0;
        const dv = ((f + c) % 2 === 0 ? 0.5 : -0.5) * (Math.abs(vib) > 0.3 ? 1 : 0);
        const glow = Math.sin(ph * 4 - c * 0.7);
        const col = glow > 0.2 ? C.s1 : C.s0;
        const [sx, sy] = w(-3.8, v);
        const [mx, my] = w(-0.3, v + dv);
        const [ex, ey] = w(9.2, v * 0.75);
        line(sx, sy, mx, my, col);
        line(mx, my, ex, ey, col);
      }
    });

    // 小さな音の閃き
    if ((f + 4) % 16 < 5) main[12 * S + 5] = C.g2;
    if ((f + 12) % 16 < 5) main[6 * S + 16] = C.s1;

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return spanish_bandurria_lute_8bit;
},
function(){
const patagonian_mara_rest_8bit = (() => {
  // 長い耳と脚の草原のマーラ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231720";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    f0: "#4a2d1d", f1: "#6e442b", f2: "#96623d", f3: "#bd8557", f4: "#dba878",
    r0: "#362119",
    w0: "#c4c7d4", w1: "#e8ebf2", w2: "#fffdf9",
    e0: "#bd6e6b", e1: "#e6a09a",
    g0: "#3b662d", g1: "#639c44", g2: "#96cc66"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function ear(bx, by, lean, inner) {
    part(() => {
      for (let k = 0; k <= 4; k++) {
        const x = bx + lean * (k / 4);
        const y = by - k;
        px(x, y, inner && k > 0 && k < 4 ? C.e1 : C.f2);
        px(x + 1, y, k === 0 ? C.f3 : C.f1);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const breath = Math.sin(ph) > 0.5 ? 1 : 0;
    const earL = -1.2 + Math.pow(Math.max(0, Math.sin(ph)), 2) * 1.4;
    const earR = 0.2 + Math.pow(Math.max(0, Math.sin(ph + Math.PI)), 2) * 1.3;
    const blink = f >= 34 && f <= 36;
    const nose = f >= 18 && f <= 21 ? -1 : 0;
    main = new Array(S * S).fill("");

    // 奥の前脚
    part(() => {
      for (let y = 14; y <= 19; y++) px(15, y, C.f0);
      px(16, 19, C.f0);
    });

    // 奥の長い耳
    ear(14, 7, earR, false);

    // 胴体・首・頭
    part(() => {
      // 丸いお尻と茶褐色の胴体
      for (let y = 10; y <= 16; y++) {
        for (let x = 4; x <= 14; x++) {
          const d = Math.hypot((x - 9) / 5.2, (y - 13) / 3.6);
          if (d <= 1.0) {
            if (x <= 6 && y >= 13) px(x, y, C.w2);
            else if (x <= 7 && y === 12) px(x, y, C.r0);
            else if (y >= 15) px(x, y, C.w1);
            else px(x, y, y < 11 + breath ? C.f4 : y < 13 ? C.f3 : C.f2);
          }
        }
      }
      // 白いちょぼ尾
      px(3, 14, C.w1);

      // 首〜胸（白い胸毛）
      for (let y = 9; y <= 15; y++) {
        for (let x = 11; x <= 15; x++) {
          px(x, y, x >= 14 && y >= 12 ? C.w2 : y < 11 ? C.f4 : C.f3);
        }
      }

      // 鹿×ウサギの愛らしい頭部と鼻先
      for (let y = 7; y <= 11; y++) {
        for (let x = 13; x <= 19; x++) {
          if (y === 7 && (x === 13 || x >= 18)) continue;
          if (y === 11 && x === 19) continue;
          px(x, y, y === 11 || (y === 10 && x >= 16) ? C.w2 : y === 7 ? C.f4 : C.f3);
        }
      }
      px(19, 9 + nose, C.r0);
      px(20, 9 + nose, K);
      // 瞳（まばたき付き）
      if (blink) {
        px(16, 9, K); px(17, 9, K);
      } else {
        px(16, 8, C.W); px(17, 8, K);
        px(16, 9, K); px(17, 9, K);
      }
    });

    // 折りたたんだ長い後ろ脚
    part(() => {
      for (let x = 6; x <= 10; x++) { px(x, 15, C.f3); px(x, 16, C.f2); px(x, 17, C.f0); }
      for (let x = 5; x <= 12; x++) { px(x, 18, C.f2); px(x, 19, C.f0); }
      px(12, 19, C.f1);
    });

    // 手前の長い前脚
    part(() => {
      for (let y = 14; y <= 19; y++) { px(13, y, C.f3); px(14, y, C.f1); }
      px(15, 19, C.f2);
    });

    // 手前のぴんと立った長い耳
    ear(12, 7, earL, true);

    // 足元の草芽
    const gs = Math.sin(ph) > 0.4 ? 1 : 0;
    part(() => {
      px(3, 19, C.g0); px(3 + gs, 18, C.g2);
      px(18, 19, C.g0); px(18 + gs, 18, C.g2);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return patagonian_mara_rest_8bit;
},
function(){
const wax_crayons_melting_tin_8bit = (() => {
  // 再生クレヨンの星型シリコン型　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1a29";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    s0: "#363a47", s1: "#505666", s2: "#70778a", s3: "#959cb0", s4: "#bcc2d4",
    c0: "#20232e", c1: "#2f3342",
    rb: ["#e63950", "#f78328", "#ffd93b", "#38c768", "#2ca6e8", "#8f4ee6"],
    rbHi: ["#ff8a98", "#ffc080", "#fff49c", "#94f2b0", "#91e0ff", "#cfa8ff"]
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function miniStar(cx, cy, seed, lifted, glowIdx) {
    const pts = [
      [0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]
    ];
    const fn = () => {
      if (lifted) {
        // 浮かんだ星は一回り大きく5角のシルエットをはっきり
        const big = [
          [0, -2], [-1, -1], [0, -1], [1, -1],
          [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
          [-1, 1], [0, 1], [1, 1], [-1, 2], [1, 2]
        ];
        for (const [dx, dy] of big) {
          const idx = ((Math.floor(dx + dy + seed + 12)) % 6 + 6) % 6;
          if (dy <= 1) px(cx + dx, cy + dy + 1, C.rb[idx]);
          px(cx + dx, cy + dy, glowIdx === idx ? C.W : (dy < 0 ? C.rbHi[idx] : C.rb[idx]));
        }
        px(cx, cy - 1, C.W);
      } else {
        for (const [dx, dy] of pts) {
          const idx = ((Math.floor(dx + dy + seed + 12)) % 6 + 6) % 6;
          px(cx + dx, cy + dy, dy < 0 ? C.rbHi[idx] : C.rb[idx]);
        }
      }
    };
    if (lifted) part(fn, K);
    else fn();
  }
  function starHole(cx, cy) {
    const pts = [[0, -1], [-1, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1]];
    for (const [dx, dy] of pts) px(cx + dx, cy + dy, dy < 0 ? C.c0 : C.c1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const liftT = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ph - 0.8));
    const lift = Math.round(liftT * 5.0);
    const glowIdx = Math.floor(f / 4) % 6;
    main = new Array(S * S).fill("");

    // 3/4 ひし形の灰色シリコン型（仕切りのグレーをしっかり見せる）
    part(() => {
      for (let y = 8; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          const dx = Math.abs(x - 11.5);
          const dy = Math.abs(y - 13.5);
          if (dx / 8.6 + dy / 5.4 <= 1.0) {
            px(x, y, dy > 4.2 ? C.s4 : C.s3);
          } else if (y >= 14 && dx / 8.6 + (y - 15.6) / 5.0 <= 1.0) {
            px(x, y, x < 12 ? C.s2 : C.s1);
          }
        }
      }
      // 4つの星型くぼみと収まった虹色マーブル星3個（グレーの仕切りで分離）
      starHole(11.5, 10.0); miniStar(11.5, 10.0, 0, false, -1);
      starHole(6.8, 13.5); miniStar(6.8, 13.5, 2, false, -1);
      starHole(16.2, 13.5); miniStar(16.2, 13.5, 4, false, -1);
      starHole(11.5, 16.5);
    });

    // 中央手前の星形クレヨンがぽんと浮いて七色にきらめく
    miniStar(11.5, 12.5 - lift, 3, true, lift >= 2 ? glowIdx : -1);

    // 浮いた星の輪郭上に七色のきらり（孤立1px点なし）
    if (lift >= 2) {
      const sp = f % 12;
      if (sp >= 1 && sp <= 4) {
        const sy = Math.round(12.5 - lift);
        if (sy - 2 >= 2) main[(sy - 2) * S + 11] = C.W;
        if (main[sy * S + 9]) main[sy * S + 9] = C.rbHi[glowIdx];
        if (main[sy * S + 13]) main[sy * S + 13] = C.rbHi[(glowIdx + 3) % 6];
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return wax_crayons_melting_tin_8bit;
},
function(){
const geothermal_sulfur_vent_8bit = (() => {
  // 黄色い硫黄が結晶する噴気岩　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1924";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    r0: "#232530", r1: "#363a4a", r2: "#4f5469", r3: "#6c728a", r4: "#8f97b0",
    s0: "#856608", s1: "#bd9810", s2: "#edd11f", s3: "#fff247", s4: "#ffffa6",
    v0: "#170d10", v1: "#66380a", v2: "#e69b1a",
    mEdge: "#6c7c96", m0: "#bdcce0", m1: "#e1ebf7", m2: "#f7fbff", m3: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function blob(cx, cy, r) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx / 1.15, dy * 1.05);
        if (d <= r) {
          px(cx + dx, cy + dy, dy < -0.5 ? C.m3 : dy < 0.8 ? C.m2 : C.m0);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    main = new Array(S * S).fill("");

    // もくもく立ち昇る真っ白な湯気の煙（青灰アウトラインで白背景でもくっきり）
    part(() => {
      for (let i = 0; i < 7; i++) {
        const life = ((f / N) + i / 7) % 1;
        const py = 12 - life * 7.6;
        const px0 = 11.5 + Math.sin(life * 4.2 - ph) * (0.7 + life * 1.6) + life * 1.0;
        const rad = life < 0.7 ? 1.5 + life * 2.0 : 2.8 * (1 - (life - 0.7) * 2.1);
        if (rad >= 0.9) blob(px0, py, rad);
      }
      const l2 = ((f / N) + 0.35) % 1;
      if (l2 > 0.1 && l2 < 0.85) blob(9.5 - l2 * 1.8, 11 - l2 * 5.8, 1.6 + l2 * 0.8);
    }, C.mEdge);

    // 暗い灰色の火山噴気岩と鮮やかな檸檬色の硫黄結晶
    part(() => {
      for (let y = 12; y <= 20; y++) {
        const t = (y - 12) / 8;
        const hw = 4.2 + Math.pow(t, 0.72) * 4.3;
        for (let x = Math.round(11.5 - hw); x <= Math.round(11.5 + hw); x++) {
          const dx = x - 11.5;
          if (y === 20) px(x, y, C.r0);
          else if (dx < -2.6) px(x, y, y < 16 ? C.r4 : C.r3);
          else if (dx > 2.8) px(x, y, y > 17 ? C.r0 : C.r1);
          else px(x, y, (x + y) % 3 === 0 ? C.r3 : C.r2);
        }
      }
      // 岩の暗い割れ目
      px(8, 14, C.r0); px(9, 16, C.r0); px(8, 18, C.r0);
      px(15, 14, C.r0); px(14, 16, C.r0); px(15, 18, C.r0);
      px(11, 16, C.r0); px(12, 18, C.r0);

      // 中央の噴気穴と奥の熱光
      px(10, 12, C.v0); px(11, 12, heat > 0.5 ? C.v2 : C.v1); px(12, 12, C.v0); px(13, 12, C.v0);

      // 大胆な檸檬色の硫黄結晶クラスター（尖った結晶の群生）
      // 噴気口エッジ＋上に伸びる尖り
      px(8, 10, C.s4); px(9, 11, C.s4); px(9, 12, C.s3); px(10, 11, C.s3);
      px(13, 11, C.s3); px(14, 10, C.s4); px(14, 11, C.s3); px(14, 12, C.s2);
      // 左結晶群
      px(5, 13, C.s4); px(6, 13, C.s3); px(6, 14, C.s4); px(7, 14, C.s3); px(7, 15, C.s2);
      px(4, 16, C.s4); px(5, 15, C.s3); px(5, 16, C.s2); px(6, 16, C.s2); px(6, 17, C.s1);
      px(7, 13, C.s2); px(8, 13, C.s3); px(8, 15, C.s1);
      // 右結晶群
      px(18, 13, heat > 0.5 ? C.s4 : C.s3); px(17, 13, C.s3); px(16, 13, C.s2);
      px(16, 14, C.s3); px(17, 14, C.s2); px(17, 15, C.s3); px(16, 15, C.s2);
      px(19, 16, C.s3); px(18, 15, C.s3); px(18, 16, C.s2); px(17, 17, C.s1);
      // 中央割れ目の結晶
      px(10, 16, C.s3); px(10, 17, C.s4); px(11, 17, C.s2); px(10, 18, C.s1);
      px(13, 16, C.s3); px(13, 17, C.s2); px(14, 17, C.s1);
    });

    // 結晶先端のきらり
    const gl = f % 24;
    if (gl >= 2 && gl <= 5) {
      const gx = f < 24 ? 9 : 17;
      const gy = f < 24 ? 11 : 13;
      main[gy * S + gx] = C.W;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return geothermal_sulfur_vent_8bit;
}
]);
