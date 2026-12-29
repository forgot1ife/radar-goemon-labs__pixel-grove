window.pixelBatch("7181-8bit",[
function(){
const crystal_ice_cave_glow_8bit = (() => {
  // 青い氷が透き通る氷河洞窟内　12fps・48コマ
  const S = 24, N = 48;
  const K = "#141830";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const ICE = [
    "#0f1c47", "#183070", "#224a9c", "#326ec9",
    "#4d96e8", "#75bcf5", "#a3dcff", "#d4f2ff", "#f2fcff"
  ];
  const CW = "#ffffff";
  let g = [];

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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }
  function inArch(x, y) {
    const cx = 11.5;
    if (y > 20 || y < 2) return false;
    if (y >= 11) {
      const taper = (y - 11) / 9;
      return Math.abs(x - cx) <= 9.2 - taper * taper * 1.1;
    }
    const u = (x - cx) / 9.2, v = (y - 11) / 9.0;
    return u * u + v * v <= 1;
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t);
    const cx = 11.5, cy = 12.6;

    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inArch(x, y)) continue;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy * 1.15);

        if (y >= 16) {
          const fD = (y - 16) / 4.5;
          const ref = Math.exp(-Math.pow(dx / (2.8 + fD * 3.2), 2));
          const wave = Math.sin(y * 1.2 - t * 2) * 0.08;
          const l = 0.24 + ref * (0.58 + pulse * 0.14) - fD * 0.22 + wave;
          px(x, y, ICE[Math.max(0, Math.min(8, Math.floor(l * 9)))]);
          continue;
        }

        if (d < 2.6) {
          px(x, y, d < 1.3 ? CW : ICE[8]);
          continue;
        }
        const norm = d / 10.0;
        const rib = Math.sin(norm * 14) * 0.08;
        const wave = Math.sin(norm * 6 - t * 2) * 0.1;
        const l = (1 - Math.min(1, norm * 0.95)) * 0.8 + 0.08 + rib + wave + (1 - norm) * pulse * 0.14;
        px(x, y, ICE[Math.max(0, Math.min(8, Math.floor(l * 9)))]);
      }
    }

    // 天井のつらら
    const icicles = [[6, 5, 3], [9, 4, 2], [11, 3, 3], [14, 4, 2], [17, 6, 3]];
    for (const [ix, iy, len] of icicles) {
      for (let k = 0; k < len; k++) px(ix, iy + k, k === len - 1 ? CW : ICE[6]);
      px(ix + 1, iy, ICE[2]);
    }

    // 手前左右の氷結晶
    px(4, 19, ICE[4]); px(4, 18, ICE[5]); px(5, 19, ICE[3]); px(5, 17, ICE[6]); px(5, 16, CW); px(6, 18, ICE[2]); px(6, 19, ICE[1]);
    px(17, 19, ICE[4]); px(17, 18, ICE[5]); px(18, 17, ICE[6]); px(18, 16, CW); px(18, 19, ICE[2]); px(19, 18, ICE[2]); px(19, 19, ICE[1]);

    // 淡い光の筋と床反射きらめき
    const rOff = Math.round(Math.sin(t) * 0.8);
    px(10 + rOff, 14, CW); px(11 + rOff, 15, ICE[7]);
    px(10, 18, ICE[7]); px(11, 18, CW); px(12, 18, ICE[7]);

    // 氷壁の結晶きらめき
    const sparks = [[4, 7, 10], [14, 16, 8], [26, 11, 6], [36, 7, 14]];
    for (const [at, sx, sy] of sparks) {
      const k = (f - at + N) % N;
      if (k < 6) px(sx, sy, k >= 1 && k <= 3 ? CW : ICE[6]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return crystal_ice_cave_glow_8bit;
},
function(){
const giant_bubble_hoop_play_8bit = (() => {
  // 大輪で作る巨大シャボン玉遊び　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const CE = "#3a2b6e";
  const CW = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const WAND = ["#163366", "#2354a3", "#3a81d9", "#6fb8f5", "#b8e3ff"];
  const CORE = ["#b8e0fa", "#d4edfc", "#ebf8ff", "#f7fcff"];
  const RAINBOW = ["#52e0eb", "#6df2b0", "#ffe861", "#ff87ab", "#b27cf5"];
  let gB = [], gW = [];

  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function line(buf, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function addLayer(out, src, edge) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) { out[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) out[i] = edge;
      }
    }
  }
  function miniBubble(buf, cx, cy, r, t, ph) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r, d = Math.hypot(u, v);
        if (d > 1) continue;
        if (d > 0.65) {
          const ri = Math.floor((((Math.atan2(v, u) + t + ph) / (Math.PI * 2)) % 1 + 1) % 1 * RAINBOW.length);
          put(buf, x, y, RAINBOW[ri]);
        } else {
          put(buf, x, y, CORE[2]);
        }
      }
    }
    put(buf, Math.round(cx - r * 0.4), Math.round(cy - r * 0.4), CW);
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const bx = 14.0 + Math.cos(t) * 0.3;
    const by = 9.0 + Math.sin(t) * 0.7;
    const rx = 6.2 + Math.sin(t * 2) * 0.6;
    const ry = 5.6 + Math.cos(t * 2) * 0.5;

    // 巨大シャボン玉＋首筋
    line(gB, 8, 13, bx - 1, by + 1, CORE[1]);
    line(gB, 8, 14, bx - 1, by + 2, CORE[1]);
    for (let y = Math.floor(by - ry - 1); y <= Math.ceil(by + ry + 1); y++) {
      for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x++) {
        const u = (x - bx) / rx, v = (y - by) / ry, r2 = u * u + v * v;
        if (r2 > 1) continue;
        const r = Math.sqrt(r2), ang = Math.atan2(v, u);
        const flow = ((ang + t + r * 2.0) / (Math.PI * 2) * 2 % 1 + 1) % 1;
        if (r > 0.68) {
          put(gB, x, y, RAINBOW[Math.floor(flow * RAINBOW.length) % RAINBOW.length]);
        } else {
          const band = Math.sin(u * 2.5 + v * 2.0 - t * 2);
          if (band > 0.65) {
            const ri = Math.floor((((u - v) * 0.7 + t / (Math.PI * 2)) % 1 + 1) % 1 * RAINBOW.length);
            put(gB, x, y, RAINBOW[ri]);
          } else {
            put(gB, x, y, r > 0.42 ? CORE[1] : r > 0.18 ? CORE[2] : CORE[3]);
          }
        }
      }
    }
    // ツヤ白い弧と反射点
    put(gB, bx - 3, by - 3, CW); put(gB, bx - 4, by - 2, CW); put(gB, bx - 4, by - 1, CW);
    put(gB, bx - 2, by - 4, CW); put(gB, bx + 3, by + 3, CW);

    // 小さな浮きシャボン玉2つ
    miniBubble(gB, 4.2, 5.8 + Math.sin(t + 1.2) * 0.8, 1.7, t, 1.0);
    miniBubble(gB, 18.2, 17.5 + Math.cos(t + 0.5) * 0.7, 1.5, -t, 2.4);

    // 手前の青い大きな輪っか棒
    line(gW, 3, 20, 6, 17, WAND[1]);
    put(gW, 3, 19, WAND[3]); put(gW, 4, 18, WAND[3]); put(gW, 5, 17, WAND[3]);
    put(gW, 3, 20, WAND[0]);
    const hx = 8.0, hy = 13.4, hrx = 2.4, hry = 4.0, tilt = -0.35;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const lx = Math.cos(a) * hrx, ly = Math.sin(a) * hry;
      const wx = hx + lx * ct - ly * st, wy = hy + lx * st + ly * ct;
      put(gW, wx, wy, ly < -1.5 ? WAND[4] : lx < 0 ? WAND[3] : lx > 0.8 ? WAND[1] : WAND[2]);
    }
    put(gW, 6, 11, CW);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    gB = new Array(S * S).fill("");
    gW = new Array(S * S).fill("");
    scene(f);
    const out = new Array(S * S).fill("");
    addLayer(out, gB, CE);
    addLayer(out, gW, K);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return giant_bubble_hoop_play_8bit;
},
function(){
const wooden_lint_comb_sweater_8bit = (() => {
  // 毛玉を梳かす小さな木製ニットくし　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const KNIT = ["#223d59", "#31587d", "#4778a6", "#6da0cc", "#9cc7eb"];
  const WOOD = ["#472515", "#6e3c20", "#9c5b33", "#c9824d", "#e8b07a"];
  const BRASS = ["#573d12", "#8c651c", "#c7972e", "#ebd059", "#fff5a8"];
  const LINT = ["#ccd6e6", "#ebf1fa", "#ffffff"];
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function over(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    const t = (f / N) * Math.PI * 2;
    const sweepX = Math.round(Math.sin(t) * 1.6);
    const sweepY = Math.abs(Math.sin(t)) > 0.65 ? 1 : 0;
    const shineU = (f % 24) / 24;

    // ふんわり編み目の青いニット布片
    for (let y = 14; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((x === 3 || x === 20) && (y === 14 || y === 19)) continue;
        if (y === 19) { px(x, y, KNIT[0]); continue; }
        const rib = (x % 3 === 0) ? 0 : 1;
        const vPat = ((x + y) % 2 === 0) ? 1 : 0;
        const idx = Math.min(4, 1 + rib + vPat + (y === 14 ? 1 : 0));
        px(x, y, KNIT[idx]);
      }
    }
    // 残っている小さな白い毛玉
    px(5, 16, LINT[2]); px(18, 17, LINT[1]);

    // 丸みのある茶色の木柄（左右にさらりと揺れる）
    const cx = 11.5 + sweepX;
    const cy = 9 + sweepY;
    const handleRows = [
      "..wwwwww..",
      ".WWwwwwww.",
      "WWWWwwwwww",
      "wwwwwwHwww",
      ".wwwwwwww."
    ];
    for (let j = 0; j < handleRows.length; j++) {
      const row = handleRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = Math.round(cx - 4.5 + i);
        const y = cy - 4 + j;
        if (ch === "H") px(x, y, WOOD[0]);
        else if (ch === "W") px(x, y, j === 1 ? WOOD[4] : WOOD[3]);
        else px(x, y, j === 4 ? WOOD[1] : (i > 6 ? WOOD[1] : WOOD[2]));
      }
    }
    // 小さな真鍮リベット
    px(cx - 2, cy, BRASS[3]); px(cx + 2, cy, BRASS[3]);

    // 先端の細かな真鍮メッシュ刃
    const mx = Math.round(cx - 5.5);
    const my = cy + 1;
    for (let j = 0; j <= 2; j++) {
      for (let i = 0; i <= 11; i++) {
        const mesh = (i + j) % 2 === 0;
        const shine = Math.abs(i / 11 - shineU) < 0.14;
        if (shine && j === 1) px(mx + i, my + j, BRASS[4]);
        else if (j === 0) px(mx + i, my + j, BRASS[4]);
        else if (j === 2) px(mx + i, my + j, mesh ? BRASS[1] : BRASS[0]);
        else px(mx + i, my + j, mesh ? BRASS[3] : BRASS[1]);
      }
    }
    // 細かなくし歯
    for (let i = 1; i <= 10; i += 2) px(mx + i, my + 3, BRASS[0]);

    // 撫でられてぽろっと浮き上がる白い毛玉
    const lints = [
      { ph: 0, x0: 8, y0: 14, dir: -1 },
      { ph: 24, x0: 15, y0: 14, dir: 1 }
    ];
    for (const ln of lints) {
      const u = ((f + ln.ph) % N) / N;
      if (u < 0.58) {
        const p = u / 0.58;
        const lx = ln.x0 + ln.dir * p * 3.5;
        const ly = ln.y0 - Math.sin(p * Math.PI) * 5.0;
        over(lx, ly, LINT[2]);
        if (p < 0.4) over(lx + ln.dir, ly, LINT[0]);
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
return wooden_lint_comb_sweater_8bit;
},
function(){
const stained_glass_owl_kin_8bit = (() => {
  // 色ガラスの羽を持つフクロウ精　12fps・48コマ
  const S = 24, N = 48;
  const K = "#19223b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const LEAD = ["#1d3359", "#2a4e85", "#4073b8"];
  const RUBY = ["#8f1833", "#cf2947", "#f2556b", "#ffa1ab"];
  const GOLD = ["#ad670e", "#e6a01e", "#ffd245", "#fff29e"];
  const AQUA = ["#156385", "#2499bf", "#4fd1ed", "#b8f4ff"];
  const EYE = ["#c27d10", "#f7cb2d", "#fff69e"];
  const CW = "#ffffff";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function over(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    const t = (f / N) * Math.PI * 2;
    const bob = Math.sin(t) > 0.55 ? -1 : Math.sin(t) < -0.55 ? 1 : 0;
    const flap = Math.sin(t - 0.7) > 0.4 ? -1 : Math.sin(t - 0.7) < -0.4 ? 1 : 0;
    const blink = (f >= 12 && f <= 15) || (f >= 38 && f <= 40);
    const shim = Math.floor((f / N) * 6) % 3;
    const cy = 11 + bob;

    // 尾羽（下端の色ガラス）
    px(10, cy + 7, AQUA[2]); px(11, cy + 7, RUBY[2]); px(12, cy + 7, RUBY[1]); px(13, cy + 7, GOLD[2]);
    px(10, cy + 8, AQUA[1]); px(11, cy + 8, RUBY[1]); px(12, cy + 8, GOLD[1]); px(13, cy + 8, GOLD[1]);

    // 左右の色ガラスの翼（ふわりと揺れる）
    for (const sgn of [-1, 1]) {
      const cx = sgn < 0 ? 6 : 17;
      const wy = cy + flap;
      const cA = shim === 0 ? AQUA[3] : AQUA[2];
      const cG = shim === 1 ? GOLD[3] : GOLD[2];
      const cR = shim === 2 ? RUBY[3] : RUBY[2];
      // 上の羽根（水色）
      px(cx + sgn * 3, wy - 2, cA); px(cx + sgn * 2, wy - 2, cA); px(cx + sgn, wy - 1, AQUA[1]);
      px(cx + sgn * 2, wy - 1, LEAD[1]);
      // 中の羽根（黄色）
      px(cx + sgn * 3, wy, cG); px(cx + sgn * 2, wy, cG); px(cx + sgn, wy, GOLD[1]);
      px(cx + sgn * 2, wy + 1, LEAD[1]);
      // 下の羽根（赤）
      px(cx + sgn * 2, wy + 2, cR); px(cx + sgn, wy + 2, RUBY[1]); px(cx, wy + 1, RUBY[2]);
      // 付け根の青い鉛線
      px(cx, wy - 1, LEAD[1]); px(cx, wy + 2, LEAD[1]);
    }

    // 小さな金の足爪
    px(9, cy + 7, GOLD[1]); px(14, cy + 7, GOLD[1]);

    // 丸いフクロウの胴体（青い鉛線モザイク腹羽）
    for (let y = cy - 4; y <= cy + 6; y++) {
      for (let x = 7; x <= 16; x++) {
        const u = (x - 11.5) / 5.1, v = (y - (cy + 1)) / 5.4;
        if (u * u + v * v <= 1) px(x, y, LEAD[1]);
      }
    }
    // お腹の明るい色ガラスモザイク羽根（2x2寄り宝石タイル）
    const gA = shim === 0 ? GOLD[3] : GOLD[2];
    const rA = shim === 1 ? RUBY[3] : RUBY[2];
    const qA = shim === 2 ? AQUA[3] : AQUA[2];
    px(8, cy + 2, GOLD[1]); px(9, cy + 2, gA); px(8, cy + 3, GOLD[2]); px(9, cy + 3, GOLD[1]);
    px(11, cy + 2, rA); px(12, cy + 2, rA); px(11, cy + 3, RUBY[2]); px(12, cy + 3, RUBY[1]);
    px(14, cy + 2, qA); px(15, cy + 2, AQUA[2]); px(14, cy + 3, AQUA[2]); px(15, cy + 3, AQUA[1]);
    px(9, cy + 4, qA); px(10, cy + 4, AQUA[2]); px(13, cy + 4, gA); px(14, cy + 4, GOLD[1]);
    px(11, cy + 5, rA); px(12, cy + 5, RUBY[2]);

    // 耳羽（ぴょこんと立つ三角）
    px(7, cy - 6, GOLD[2]); px(8, cy - 5, RUBY[2]); px(7, cy - 5, GOLD[3]);
    px(16, cy - 6, AQUA[2]); px(15, cy - 5, RUBY[2]); px(16, cy - 5, AQUA[3]);

    // 頭部（水色パネル＋黄色い眉冠）
    for (let y = cy - 4; y <= cy + 1; y++) {
      for (let x = 7; x <= 16; x++) {
        if ((x === 7 || x === 16) && y === cy - 4) continue;
        px(x, y, y === cy - 4 ? LEAD[2] : AQUA[1]);
      }
    }
    // 眉のステンド装飾
    px(8, cy - 3, GOLD[2]); px(9, cy - 4, GOLD[2]); px(10, cy - 4, GOLD[3]);
    px(11, cy - 4, CW); px(12, cy - 4, CW);
    px(13, cy - 4, GOLD[3]); px(14, cy - 4, GOLD[2]); px(15, cy - 3, GOLD[2]);

    // 大きな金色の瞳（ぱちくり瞬き）
    for (const ex of [9, 13]) {
      for (let dy = -2; dy <= -1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          px(ex + dx, cy + dy, blink ? AQUA[2] : EYE[1]);
        }
      }
      if (blink) {
        px(ex, cy - 1, LEAD[0]); px(ex + 1, cy - 1, LEAD[0]);
      } else {
        px(ex, cy - 2, CW);
        px(ex + 1, cy - 1, K);
        px(ex, cy - 1, EYE[2]);
      }
    }
    // 黄金のクチバシ
    px(11, cy, GOLD[3]); px(12, cy, GOLD[2]);
    px(11, cy + 1, GOLD[1]); px(12, cy + 1, GOLD[0]);

    // 周囲を舞う小さな魔導の光粒
    const m1y = 5 + Math.round(Math.sin(t * 2) * 0.8);
    const m2y = 6 + Math.round(Math.cos(t * 2) * 0.8);
    if (f % 16 < 10) over(3, m1y, f % 16 < 5 ? CW : GOLD[3]);
    if ((f + 8) % 16 < 10) over(20, m2y, (f + 8) % 16 < 5 ? CW : AQUA[3]);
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
return stained_glass_owl_kin_8bit;
},
function(){
const wooden_nut_boat_candle_8bit = (() => {
  // くるみ殻に灯る小さな浮き蝋燭　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const FE = "#9e2014";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const WATER = ["#173975", "#2459ad", "#3882d6", "#6bb3f5", "#b0deff", "#e6f6ff"];
  const SHELL = ["#331a0f", "#572e19", "#824726", "#b06839", "#d6935e"];
  const WAX = ["#aeb9cf", "#d6dfed", "#eef3fc", "#ffffff"];
  const WARM = ["#ffd678", "#fff0b8"];
  const FLAME = ["#cc3512", "#f26e18", "#ffb329", "#ffed70", "#ffffff"];
  const WICK = "#2e1812";
  const CW = "#ffffff";
  let gB = [], gF = [], post = [];

  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function over(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function addLayer(out, src, edge) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (src[i]) { out[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) out[i] = edge;
      }
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const bob = Math.sin(t) > 0.45 ? 1 : Math.sin(t) < -0.45 ? -1 : 0;
    const tilt = Math.sin(t - 0.5) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cx = 11.5, by = 14 + bob;

    // 青い水紋パッチ（広がる同心円リング＋炎の照り返し）
    for (let y = 14; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - 11.5) / 8.8, v = (y - 17.0) / 3.4;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const ring = Math.sin(r * 9.5 - t * 2);
        const glow = Math.exp(-Math.pow(u * 2.4, 2) - Math.pow((v - 0.35) * 2.2, 2));
        if (glow > 0.52 && (x + y + (f >> 2)) % 2 === 0) put(gB, x, y, WARM[0]);
        else if (ring > 0.65 && r > 0.48 && r < 0.94) put(gB, x, y, r > 0.8 ? WATER[4] : WATER[5]);
        else if (ring > 0.3 && r > 0.42 && r < 0.94) put(gB, x, y, WATER[3]);
        else put(gB, x, y, WATER[Math.max(0, Math.min(2, Math.floor((0.6 - r * 0.5) * 3)))]);
      }
    }
    put(gB, 6 + Math.round(Math.sin(t)), 18, CW);
    put(gB, 17 - Math.round(Math.cos(t)), 18, CW);

    function bt(u, v) { return [cx + u * ct - v * st, by + u * st + v * ct]; }

    // くるみの殻舟（ぷかぷか揺れ）
    for (let v = -1; v <= 3.6; v += 0.35) {
      const hR = Math.max(0, (v + 1) / 4.6);
      const hw = 6.7 * Math.sqrt(Math.max(0, 1 - Math.pow(hR, 1.8)));
      for (let u = -hw; u <= hw; u += 0.4) {
        const [wx, wy] = bt(u, v);
        const rib = Math.sin(u * 1.1) > 0.2 ? 1 : 0;
        const l = 0.64 - (u / 9.0) * 0.24 - hR * 0.36 + rib * 0.16;
        put(gB, wx, wy, SHELL[Math.max(0, Math.min(4, Math.floor(l * 5)))]);
      }
    }
    // くるみの殻の縁ハイライトと反り上がった舟首・舟尾
    for (let u = -6.2; u <= 6.2; u += 0.5) {
      const lift = Math.pow(Math.abs(u) / 6.2, 2.2) * 1.2;
      const [wx, wy] = bt(u, -0.7 - lift);
      put(gB, wx, wy, u < 1.5 ? SHELL[4] : SHELL[2]);
    }

    // 殻の中に注がれた白い蝋＋芯台＋黒い芯
    for (let v = -2.1; v <= 0.4; v += 0.35) {
      for (let u = -5.5; u <= 5.5; u += 0.4) {
        const e = (u * u) / (5.5 * 5.5) + ((v + 0.8) * (v + 0.8)) / (1.4 * 1.4);
        if (e > 1) continue;
        const [wx, wy] = bt(u, v);
        const dC = Math.hypot(u / 2.6, v + 0.8);
        if (dC < 1) put(gB, wx, wy, dC < 0.5 ? WARM[1] : WARM[0]);
        else put(gB, wx, wy, u < -1 ? WAX[3] : u < 2 ? WAX[2] : WAX[1]);
      }
    }
    const [px0, py0] = bt(0, -2.5);
    put(gB, px0 - 1, py0, CW); put(gB, px0, py0, WARM[1]); put(gB, px0 + 1, py0, WAX[1]);
    put(gB, px0 - 1, py0 + 1, WAX[2]); put(gB, px0, py0 + 1, WARM[0]); put(gB, px0 + 1, py0 + 1, WAX[0]);
    const [wkx, wky] = bt(0, -3.5);
    put(gB, wkx, wky, WICK);

    // 小さな橙色の揺らめく炎
    const sway = Math.sin(t * 2 + 0.4) * 0.65;
    const flickH = 4.6 + Math.sin(t * 3) * 0.8;
    const [fx0, fy0] = bt(0, -4.4);
    for (let j = 0; j <= flickH; j += 0.4) {
      const u = j / flickH;
      const w = 1.9 * Math.sin(Math.pow(u, 0.58) * Math.PI);
      const cf = fx0 + sway * u * u;
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
        if (Math.abs(i) > w) continue;
        const c = u < 0.4 && Math.abs(i) < 0.6 ? FLAME[4]
          : u < 0.65 && Math.abs(i) < 1.1 ? FLAME[3]
          : u < 0.85 ? FLAME[2] : FLAME[1];
        put(gF, cf + i, fy0 - j, c);
      }
    }
    // 炎の先に瞬く小さな火の粉
    if (f % 16 < 9) {
      over(fx0 + sway, Math.max(2, fy0 - flickH - 1.5 - (f % 16) * 0.12), f % 16 < 5 ? FLAME[3] : FLAME[2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    gB = new Array(S * S).fill("");
    gF = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = new Array(S * S).fill("");
    addLayer(out, gB, K);
    addLayer(out, gF, FE);
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return wooden_nut_boat_candle_8bit;
},
function(){
const perforated_ticket_roll_8bit = (() => {
  // ミシン目入りのロール回数券　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const over = [];

  const R0 = "#9e192d", R1 = "#d92e3c", R2 = "#f55a56", R3 = "#ffa18c";
  const C0 = "#c9ab89", C1 = "#ebd6b7", C2 = "#faeed9", C3 = "#fffaf0";
  const B0 = "#613726", B1 = "#ba7d59";
  const G0 = "#ebad26", G1 = "#ffe866", W = "#ffffff";

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drawRoll(bob) {
    // 胴体（右奥へ伸びる赤いロールとクリーム帯）
    const barrel = [
      "....RRR",
      "..RCRRR",
      ".RCGRR0",
      "RCRR00.",
      ".RR00..",
      "..R0..."
    ];
    for (let j = 0; j < barrel.length; j++) {
      for (let i = 0; i < barrel[j].length; i++) {
        const ch = barrel[j][i];
        if (ch === ".") continue;
        const c = ch === "C" ? (j < 3 ? C3 : C2) : ch === "G" ? G0 : ch === "0" ? R0 : (j < 2 ? R2 : R1);
        px(7 + i, 4 + j + bob, c);
      }
    }
    // 手前上辺のハイライト
    px(11, 4 + bob, R3);
    px(12, 4 + bob, W);
    px(13, 4 + bob, R3);
    px(10, 5 + bob, G0);
    px(10, 6 + bob, G0);

    // 手前断面（渦巻き紙層と茶色の芯）
    const face = [
      "..RRRR..",
      ".RCCCCR.",
      "RC1221CR",
      "RC2BB2CR",
      "RC2BB2CR",
      "RC1221CR",
      ".RC00CR.",
      "..R00R.."
    ];
    for (let j = 0; j < face.length; j++) {
      for (let i = 0; i < face[j].length; i++) {
        const ch = face[j][i];
        if (ch === ".") continue;
        let c = R1;
        if (ch === "R") c = (j <= 2 && i <= 4) ? R2 : (j >= 6 ? R0 : R1);
        else if (ch === "C") c = j < 4 ? C3 : C2;
        else if (ch === "1") c = R0;
        else if (ch === "2") c = j < 4 ? C2 : C1;
        else if (ch === "0") c = C0;
        else if (ch === "B") c = (i === 3 && j === 3) ? B1 : B0;
        px(3 + i, 4 + j + bob, c);
      }
    }
    px(5, 4 + bob, R3);
    px(4, 5 + bob, R3);
    px(3, 6 + bob, R2);
  }

  function drawTickets(bob, flap, f) {
    // 1枚目（ロールに繋がる券）＋ミシン目＋2枚目（風にぴらぴら揺れる先端券）
    for (let s = 0; s < 13; s++) {
      const isSecond = s >= 7;
      const isPerf = s === 6;
      const localS = isSecond ? s - 7 : s;
      const wave = isSecond ? Math.round(flap * ((localS + 1) / 6)) : 0;
      const bx = 8 + s;
      const by = 11 + bob + Math.round(s * 0.24) + wave;
      for (let v = 0; v < 6; v++) {
        const y = by + v;
        if (isPerf) {
          // ミシン目の穴あき表現
          if (v === 1 || v === 3 || v === 4) continue;
          px(bx, y, C0);
          continue;
        }
        const edge = v === 0 || v === 5 || localS === 0 || localS === 5;
        let c;
        if (edge) {
          c = v === 0 ? R2 : (v === 5 ? R0 : R1);
        } else if ((v === 2 || v === 3) && localS === 2) {
          c = G1;
        } else if ((v === 2 || v === 3) && localS === 3) {
          c = R1;
        } else {
          c = v < 3 ? C3 : (v < 4 ? C2 : C1);
        }
        px(bx, y, c);
      }
    }
    // 先端券の風揺れハイライト
    if (flap < -0.3) {
      px(17, 13 + bob + Math.round(flap * 0.8), R3);
      px(18, 13 + bob + Math.round(flap), R3);
    }

    // ミシン目を走る光のスイープ
    const sweep = f % 24;
    if (sweep < 12) {
      const sy = 12 + bob + Math.floor(sweep / 2);
      if (sy >= 12 + bob && sy <= 17 + bob) {
        dot(14, sy, W);
        if (sy > 12 + bob) dot(14, sy - 1, G1);
      }
    }
    // きらめきアクセント
    if (f >= 8 && f <= 16) {
      const k = Math.abs(f - 12);
      dot(15, 11 + bob, k < 2 ? W : G1);
      if (k < 2) {
        dot(14, 11 + bob, G1);
        dot(16, 11 + bob, G1);
        dot(15, 10 + bob, G1);
      }
    }
    if (f >= 28 && f <= 36) {
      const k = Math.abs(f - 32);
      dot(19, 13 + bob + Math.round(flap), k < 2 ? W : G1);
      if (k < 2) dot(19, 12 + bob + Math.round(flap), G1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const bob = Math.sin(ph) > 0.65 ? 0 : (Math.sin(ph) < -0.65 ? -1 : 0);
    const flap = Math.sin(ph - 0.8) * 1.1;
    grid.fill("");
    over.length = 0;
    drawTickets(bob, flap, f);
    drawRoll(bob);
    flush();
    return canvas;
  };
})();
return perforated_ticket_roll_8bit;
},
function(){
const fair_isle_wool_socks_8bit = (() => {
  // 雪結晶柄の厚手ウール靴下　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const edgeMap = new Array(S * S);
  const over = [];

  const PAL = {
    k: K,
    r: "#9e1c30", R: "#d4333f", h: "#f05b59",
    b: "#203463", B: "#31508f", n: "#5178bd",
    w: "#ccc6bf", W: "#fffcf5",
    y: "#ffbd59", Y: "#ffea94", Z: "#ffffff"
  };

  function putLayer(rows, x, y, dim) {
    const tmp = new Array(S * S).fill("");
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const gx = x + i, gy = y + j;
        if (gx < 2 || gy < 2 || gx > S - 3 || gy > S - 3) continue;
        let col = PAL[ch];
        if (dim) {
          if (ch === "R") col = "#9e1c30";
          else if (ch === "h") col = "#d4333f";
          else if (ch === "B") col = "#203463";
          else if (ch === "n") col = "#31508f";
          else if (ch === "W") col = "#ede8df";
        }
        tmp[gy * S + gx] = col;
      }
    }
    // パーツごとの1px暗色アウトラインで2足の重なりをくっきり分離
    for (let gy = 1; gy < S - 1; gy++) {
      for (let gx = 1; gx < S - 1; gx++) {
        const idx = gy * S + gx;
        if (tmp[idx]) {
          grid[idx] = tmp[idx];
        } else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) {
          edgeMap[idx] = K;
        }
      }
    }
    for (let gy = 1; gy < S - 1; gy++) {
      for (let gx = 1; gx < S - 1; gx++) {
        const idx = gy * S + gx;
        if (edgeMap[idx] && !tmp[idx]) grid[idx] = K;
        edgeMap[idx] = "";
      }
    }
  }

  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }

  const sockRows = [
    "hRRhRR.",
    "WWWWWW.",
    "BBWBBB.",
    "BWnWBB.",
    "BBWBBB.",
    "WRWRWR.",
    "RRWRRR.",
    "bRWRR..",
    "bbWWWRh",
    "bbWRWWh",
    ".bbRhhR",
    "..bRRr."
  ];

  const sockRowsFlex = [
    "hRRhRR.",
    "WWWWWW.",
    "BBWBBB.",
    "BWnWBB.",
    "BBWBBB.",
    "WRWRWR.",
    "RRWRRR.",
    "bRWRRh.",
    "bbWWRhh",
    "bbWRRRr",
    ".bbRRr.",
    "..brr.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const b1 = Math.sin(ph) > 0.35 ? -1 : 0;
    const b2 = Math.sin(ph + Math.PI * 0.5) > 0.35 ? -1 : 0;
    const flex1 = Math.sin(ph * 2) > 0.45;
    const flex2 = Math.sin(ph * 2 + Math.PI) > 0.45;

    grid.fill("");
    over.length = 0;

    // 奥の靴下
    putLayer(flex1 ? sockRowsFlex : sockRows, 4, 4 + b1, true);
    // 手前の靴下（右下に重ねる）
    putLayer(flex2 ? sockRowsFlex : sockRows, 10, 8 + b2, false);

    // ぽかぽかの温もり粒（ふわっと上昇）
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 16) % P) / P;
      if (k > 0.12 && k < 0.85) {
        const wx = 12 + i * 3 + Math.round(Math.sin(k * Math.PI * 2 + i));
        const wy = 6 - Math.round(k * 3);
        if (!grid[wy * S + wx]) dot(wx, wy, k < 0.48 ? PAL.Y : PAL.y);
      }
    }
    // かかと・つま先の小さな温もりキラッ
    if (f >= 4 && f <= 14) {
      const k = Math.abs(f - 9);
      dot(19, 17 + b2, k < 2 ? PAL.Z : PAL.Y);
      if (k < 2) dot(20, 17 + b2, PAL.Y);
    }
    if (f >= 24 && f <= 34) {
      const k = Math.abs(f - 29);
      dot(3, 12 + b1, k < 2 ? PAL.Z : PAL.Y);
      if (k < 2) dot(3, 11 + b1, PAL.Y);
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!grid[i]) continue;
      ctx.fillStyle = grid[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return fair_isle_wool_socks_8bit;
},
function(){
const alchemist_bandolier_kit_8bit = (() => {
  // 三色小瓶が並ぶ革の斜め掛け帯　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const tmp = new Array(S * S);

  const L0 = "#381d13", L1 = "#59301e", L2 = "#824b2e", L3 = "#ad6d44";
  const G0 = "#996619", G1 = "#db9e2e", G2 = "#fad255", G3 = "#fff5a8";
  const C0 = "#855230", C1 = "#ba8050";
  const GL0 = "#99bddb", GL1 = "#d6ecfc", GL2 = "#ffffff";

  const RAMPS = [
    ["#b51e34", "#eb424c", "#ff8c94", "#ffe0e3"],
    ["#1f50ad", "#3b8ff0", "#8cd0ff", "#e3f6ff"],
    ["#1c8544", "#3bc961", "#94f299", "#e3ffe5"]
  ];

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }

  function stampOutline(drawFn) {
    tmp.fill("");
    drawFn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          grid[i] = tmp[i];
        } else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) {
          grid[i] = K;
        }
      }
    }
  }

  function drawBelt(bob) {
    stampOutline((b) => {
      // 頑丈な焦げ茶革の斜めベルト
      for (let s = 0; s <= 17; s++) {
        const x = 3 + s;
        const y = 17 - Math.round(s * 0.72) + bob;
        px(b, x, y - 1, L3);
        px(b, x, y, (s % 4 === 0) ? C1 : L2);
        px(b, x, y + 1, L1);
        px(b, x, y + 2, L0);
      }
      // 左下の真鍮バックル
      px(b, 3, 16 + bob, G2); px(b, 4, 16 + bob, G3); px(b, 5, 16 + bob, G2);
      px(b, 3, 17 + bob, G1); px(b, 4, 17 + bob, L1); px(b, 5, 17 + bob, G1);
      px(b, 3, 18 + bob, G0); px(b, 4, 18 + bob, G1); px(b, 5, 18 + bob, G0);
      // 右上端の真鍮留めリング
      px(b, 19, 4 + bob, G2); px(b, 20, 4 + bob, G3);
      px(b, 19, 5 + bob, G1); px(b, 20, 5 + bob, G0);
    });
  }

  function drawVial(cx, cy, ramp, phase, f) {
    const tilt = Math.sin(phase) * 0.55;
    const bub = ((f + Math.round(phase * 4)) % 18) < 9 ? 0 : 1;
    stampOutline((b) => {
      // コルク栓とガラス首
      px(b, cx, cy - 3, C1);
      px(b, cx - 1, cy - 2, GL1); px(b, cx, cy - 2, GL2); px(b, cx + 1, cy - 2, GL0);
      // 丸い小瓶ボディ（赤・青・緑の液体が鮮やかに見える比率）
      for (let dy = -1; dy <= 3; dy++) {
        const w = (dy === -1 || dy === 3) ? 1 : 2;
        for (let dx = -w; dx <= w; dx++) {
          const level = Math.round(tilt * dx);
          if (dy >= level) {
            let col = ramp[1];
            if (dy === level) col = ramp[2];
            else if (dy === 3 || dx === 2) col = ramp[0];
            px(b, cx + dx, cy + dy, col);
          } else {
            px(b, cx + dx, cy + dy, dx < 0 ? GL1 : GL0);
          }
        }
      }
      // ガラス反射と揺れる泡
      px(b, cx - 1, cy - 1, GL2);
      px(b, cx + (bub ? 0 : -1), cy + (bub ? 1 : 2), ramp[3]);
      // 両端の小さな革ホルダー金具（液体中央を邪魔しない位置）
      px(b, cx - 2, cy + 2, G2);
      px(b, cx + 2, cy + 2, G1);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    // 歩行に合わせた2拍子バウンス
    const bob = Math.abs(Math.sin(ph * 2)) > 0.65 ? -1 : 0;

    grid.fill("");
    drawBelt(bob);
    drawVial(7, 14 + bob, RAMPS[0], ph * 2, f);
    drawVial(12, 11 + bob, RAMPS[1], ph * 2 + 2.1, f);
    drawVial(17, 8 + bob, RAMPS[2], ph * 2 + 4.2, f);

    // 瓶のきらめきアクセント
    const sparks = [
      [4, 6, 12 + bob],
      [20, 11, 9 + bob],
      [36, 16, 6 + bob]
    ];
    for (let i = 0; i < sparks.length; i++) {
      const k = (f - sparks[i][0] + P) % P;
      if (k < 6) {
        px(grid, sparks[i][1], sparks[i][2], k < 3 ? GL2 : G3);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!grid[i]) continue;
      ctx.fillStyle = grid[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return alchemist_bandolier_kit_8bit;
},
function(){
const ear_wax_curette_light_8bit = (() => {
  // 先端が光る診察用耳かきライト　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const over = [];

  const W0 = "#7e93ab", W1 = "#adc3d9", W2 = "#dbe8f5", W3 = "#ffffff";
  const M0 = "#40546b", M1 = "#6b85a1", M2 = "#a8c1d9";
  const T0 = "#185966", T1 = "#268a99", T2 = "#50bfcc";
  const G0 = "#4fa8c9", G1 = "#8cd4ed", G2 = "#ccf2ff";
  const L0 = "#ffa62b", L1 = "#ffd454", L2 = "#fff19e", L3 = "#ffffff";
  const E0 = "#38d975", E1 = "#b8ffd0";

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const bright = glow > 0.45;
    const peak = glow > 0.78;

    grid.fill("");
    over.length = 0;

    // 1. 尾端キャップ（医療ティール）
    px(3, 20, T0); px(3, 19, T1); px(4, 20, T0); px(4, 19, T2);

    // 2. 白い細長い持ち手本体（左下から右上へ斜め配置・白さをはっきり強調）
    for (let s = 2; s <= 9; s++) {
      const bx = 3 + s;
      const by = 20 - s;
      const isGrip = s === 7;
      if (isGrip) {
        px(bx - 1, by, T2);
        px(bx, by, T1);
        px(bx, by + 1, T0);
      } else {
        px(bx - 1, by, W3);
        px(bx, by, s % 2 === 0 ? W3 : W2);
        px(bx, by + 1, W1);
      }
    }
    // ポケットクリップ（金属細線）
    px(4, 16, M2); px(5, 15, M2); px(6, 14, M1); px(7, 13, M1);
    // 緑LED電源ランプ
    px(8, 14, bright ? E1 : E0);

    // 3. クローム金属カラー
    px(12, 10, M2); px(13, 10, M1); px(13, 11, M0);

    // 4. 透明な導光軸
    const sw = Math.floor((f % 24) / 6);
    px(14, 9, sw === 0 ? L3 : G2);
    px(14, 8, G1);
    px(15, 8, sw === 1 ? L3 : (bright ? L2 : G2));
    px(15, 9, G0);
    px(16, 7, sw === 2 ? L3 : L2);

    // 5. スプーン型透明耳鏡の受け皿（温かく灯る丸スプーン形状）
    px(16, 6, G2); px(17, 5, G2); px(18, 5, bright ? L3 : L2);
    px(17, 6, L3); px(18, 6, L3); px(19, 6, bright ? L2 : L1);
    px(17, 7, L2); px(18, 7, bright ? L2 : L1); px(19, 5, L2);

    // 1pxの濃い暗色アウトラインで持ち手から耳鏡まで引き締める
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }

    // 6. 先端の温かい光放射ときらめき星（明るい透明感ある光線）
    dot(18, 3, bright ? L1 : L0);
    dot(21, 6, bright ? L1 : L0);
    dot(20, 4, peak ? L3 : L2);
    dot(16, 3, bright ? L2 : L1);
    dot(21, 8, bright ? L2 : L1);
    if (peak) {
      dot(18, 2, L0);
      dot(22, 6, L0);
      dot(21, 3, L1);
    }
    // 清潔なきらめき
    if (f >= 6 && f <= 16) {
      const k = Math.abs(f - 11);
      dot(14, 4, k < 2 ? L3 : G2);
      if (k < 2) { dot(13, 4, G2); dot(15, 4, G2); dot(14, 3, G2); }
    }
    if (f >= 28 && f <= 38) {
      const k = Math.abs(f - 33);
      dot(20, 10, k < 2 ? L3 : L1);
      if (k < 2) { dot(20, 9, L1); dot(20, 11, L1); }
    }

    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return ear_wax_curette_light_8bit;
},
function(){
const marimba_yarn_mallets_8bit = (() => {
  // 毛糸巻き頭の二本マリンバばち　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const tmp = new Array(S * S);
  const over = [];

  const W0 = "#5e3618", W1 = "#945a28", W2 = "#c98b44", W3 = "#f0be73";
  const BR = ["#142763", "#204aa3", "#387ce8", "#7ec0ff", "#cce8ff"];
  const RR = ["#631020", "#a81d32", "#e03e49", "#ff8580", "#ffd4cc"];
  const Y0 = "#f0ad29", Y1 = "#ffe866", W = "#ffffff";

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }
  function stamp(fn) {
    tmp.fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = K;
      }
    }
  }

  function drawMallet(hx, hy, bx, by, ramp, squash) {
    stamp((b) => {
      // 細長い藤柄と丸エンド
      const steps = Math.max(Math.abs(hx - bx), Math.abs(hy - by));
      for (let i = 0; i <= steps; i++) {
        const x = Math.round(bx + (hx - bx) * i / steps);
        const y = Math.round(by + (hy - by) * i / steps);
        px(b, x, y, i < 3 ? W3 : W2);
        px(b, x, y + 1, W0);
      }
      px(b, bx, by, W3);
      px(b, bx + (bx > hx ? 1 : -1), by, W1);

      // 丸い毛糸玉ヘッド（打撃時は横に少し潰れる）
      const head = squash ? [
        ".hbbbbb.",
        "hBBLBBb.",
        "BBLBLBbb",
        "BBBLBbbb",
        ".bbbbb0."
      ] : [
        "..hbb..",
        ".hBLBb.",
        "hBBLBbb",
        "BBLBBb0",
        "BBBBB00",
        ".b0000."
      ];
      const ox = hx - Math.floor(head[0].length / 2);
      const oy = hy - Math.floor(head.length / 2);
      for (let j = 0; j < head.length; j++) {
        for (let i = 0; i < head[j].length; i++) {
          const ch = head[j][i];
          if (ch === ".") continue;
          let c = ramp[2];
          if (ch === "h") c = ramp[4];
          else if (ch === "L") c = ramp[3];
          else if (ch === "b") c = ramp[1];
          else if (ch === "0") c = ramp[0];
          // 毛糸巻き風の織りアクセント
          if (ch === "B" && (i + j) % 3 === 0) c = ramp[3];
          px(b, ox + i, oy + j, c);
        }
      }
    });
  }

  function tapWave(cx, cy, age, col) {
    if (age < 0 || age > 8) return;
    if (age < 5) {
      dot(cx - 2, cy + 4, W);
      dot(cx - 1, cy + 5, col);
      dot(cx, cy + 5, W);
      dot(cx + 1, cy + 5, col);
      dot(cx + 2, cy + 4, W);
    } else {
      dot(cx - 3, cy + 5, col);
      dot(cx + 3, cy + 5, col);
    }
    if (age < 4) {
      dot(cx - 4, cy + 2, Y1);
      dot(cx + 4, cy + 2, Y1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const tp = (f + 6) % P;
    const beatL = (tp % 24) / 24;
    const beatR = ((tp + 12) % 24) / 24;
    const liftL = Math.round(Math.pow(Math.abs(Math.sin(beatL * Math.PI)), 0.78) * 4);
    const liftR = Math.round(Math.pow(Math.abs(Math.sin(beatR * Math.PI)), 0.78) * 4);
    const ageL = tp % 24;
    const ageR = (tp + 12) % 24;
    const sqL = ageL < 3;
    const sqR = ageR < 3;

    const lhx = 7, lhy = 10 - liftL + (sqL ? 1 : 0);
    const rhx = 16, rhy = 10 - liftR + (sqR ? 1 : 0);

    grid.fill("");
    over.length = 0;

    // 叩く方のマレットを手前に描く
    if (liftL > liftR) {
      drawMallet(lhx, lhy, 13, 19, BR, sqL);
      drawMallet(rhx, rhy, 10, 19, RR, sqR);
    } else {
      drawMallet(rhx, rhy, 10, 19, RR, sqR);
      drawMallet(lhx, lhy, 13, 19, BR, sqL);
    }

    tapWave(7, 10, ageL, BR[3]);
    tapWave(16, 10, ageR, RR[3]);

    // リズムの小さな煌めき
    if (f < 5) dot(3, 8, f < 2 ? W : Y1);
    if (f >= 12 && f < 17) dot(20, 8, f < 14 ? W : Y1);
    if (f >= 24 && f < 29) dot(3, 6, Y0);
    if (f >= 36 && f < 41) dot(20, 6, Y0);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!grid[i]) continue;
      ctx.fillStyle = grid[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return marimba_yarn_mallets_8bit;
}
]);
