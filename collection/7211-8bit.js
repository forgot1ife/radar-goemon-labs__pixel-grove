window.pixelBatch("7211-8bit",[
function(){
const throat_lozenge_blister_8bit = (() => {
  // のどを潤すハーブトローチシート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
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
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    a: "#424c62", A: "#6a7690", s: "#96a4bc", S: "#c4d0e4", w: "#e8f0fa",
    h: "#24583c", H: "#44965a", l: "#88d284",
    g: "#a65410", G: "#dc8818", o: "#f8be34", O: "#ffe67c", e: "#fffbe0",
    b: "#b4cce2"
  };

  function lozenge(cx, cy, isHero, sheenShift) {
    // 丸みのある艶やかな黄金のど飴ドーム（十字丸フォルム＋右上反射）
    px(cx, cy - 1, PAL.O);
    px(cx + 1, cy - 1, PAL.o);
    px(cx - 1, cy, PAL.e);
    px(cx, cy, isHero && sheenShift ? PAL.e : PAL.o);
    px(cx + 1, cy, PAL.G);
    px(cx - 1, cy + 1, PAL.G);
    px(cx, cy + 1, PAL.G);
    px(cx + 1, cy + 1, PAL.g);
    px(cx - 1, cy - 1, PAL.b);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const swayY = Math.round(Math.sin(ph) * 0.65);
    const sheenPos = ((f % 48) / 48) * 26 - 4;

    const tl = [6, 4 + swayY];
    const tr = [19, 6 + swayY];
    const br = [17, 18 + swayY];
    const bl = [4, 16 + swayY];

    // 厚みエッジ
    poly([
      [bl[0], bl[1] + 1],
      [br[0], br[1] + 1],
      [tr[0], tr[1] + 1],
      [tl[0], tl[1] + 1]
    ], PAL.a);

    // 銀アルミ台紙
    poly([tl, tr, br, bl], (x, y) => {
      const band = Math.abs((x - 4) + (y - 4) * 0.65 - sheenPos);
      if (band < 1.8) return PAL.w;
      const lum = (x + y - 8) / 26;
      return lum < 0.35 ? PAL.S : (lum < 0.7 ? PAL.s : PAL.A);
    });

    // 切り取りミシン目（中央横線）
    for (let x = 6; x <= 17; x += 2) {
      px(x, 11 + swayY, PAL.a);
    }

    // 小さなハーブ葉マーク（右下）
    px(15, 16 + swayY, PAL.H);
    px(16, 16 + swayY, PAL.l);
    px(14, 17 + swayY, PAL.h);

    // 並ぶ6粒の黄金色のど飴（2列×3行）
    const rows = [0.23, 0.50, 0.76];
    const cols = [0.31, 0.70];
    const centers = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const u = cols[c], v = rows[r];
        const tx = tl[0] + (tr[0] - tl[0]) * u;
        const ty = tl[1] + (tr[1] - tl[1]) * u;
        const bx = bl[0] + (br[0] - bl[0]) * u;
        const by = bl[1] + (br[1] - bl[1]) * u;
        centers.push([Math.round(tx + (bx - tx) * v), Math.round(ty + (by - ty) * v)]);
      }
    }
    const heroIdx = 2;
    const heroGlint = ((f + 4) % 48) < 12;
    for (let i = 0; i < centers.length; i++) {
      lozenge(centers[i][0], centers[i][1], i === heroIdx, heroGlint);
    }

    const t1 = (f + 4) % 48;
    if (t1 < 10) {
      const [hx, hy] = centers[heroIdx];
      dot(hx - 1, hy, PAL.e);
      if (t1 >= 2 && t1 <= 6) {
        dot(hx - 2, hy, PAL.O); dot(hx, hy, PAL.O);
        dot(hx - 1, hy - 1, PAL.O); dot(hx - 1, hy + 1, PAL.O);
      }
    }
    const t2 = (f + 28) % 48;
    if (t2 < 8 && t2 >= 2 && t2 <= 5) {
      const [ax, ay] = centers[1];
      dot(ax - 1, ay, PAL.e);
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
return throat_lozenge_blister_8bit;
},
function(){
const brass_page_anchor_8bit = (() => {
  // 開いた頁を押さえる錨型文鎮　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    d: "#6e4414", D: "#a46a1c", m: "#d4982c", M: "#f2c852", h: "#ffea8c", w: "#fffbe0"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.7);
    const sheenD = ((f % 48) / 48) * 14 - 2;

    function colFor(x, y, base) {
      const dist = Math.abs(Math.abs(x - 11.5) - sheenD);
      if (dist < 1.2) return base === "d" ? PAL.m : (base === "D" ? PAL.M : PAL.w);
      if (dist < 2.4 && base === "M") return PAL.h;
      return PAL[base];
    }

    // 1. 頂上の真鍮リング
    const rx = 10 + sway;
    art(rx, 3, [
      ".hM.",
      "M..d",
      "m..d",
      ".MD."
    ], PAL);

    // 2. 横棒（ストック）と丸玉エンド
    const sx = 6 + (sway > 0 ? 1 : (sway < 0 ? -1 : 0));
    art(sx, 8, [
      "hMmmmmmmmmMD",
      "MDddddddddDd"
    ], PAL);
    px(sx, 7, PAL.h); px(sx + 11, 7, PAL.m);

    // 3. 中央の太い軸（シャンク）
    for (let y = 7; y <= 18; y++) {
      const dx = y < 12 ? sway : 0;
      const lx = 11 + dx;
      px(lx, y, colFor(lx, y, "M"));
      px(lx + 1, y, colFor(lx + 1, y, "D"));
    }
    px(10 + sway, 7, PAL.h);
    px(13 + sway, 7, PAL.D);

    // 4. 左右に反り上がる重厚な錨の腕（x:4..19で20px幅に収まる！）
    const armShift = sway;
    const leftFluke = [
      [5, 10], [5, 11], [6, 11], [4, 12], [5, 12], [6, 12], [7, 12],
      [5, 13], [6, 13], [5, 14], [6, 14], [6, 15], [7, 15],
      [7, 16], [8, 16], [8, 17], [9, 17], [10, 17], [10, 18], [11, 18]
    ];
    for (const [x, y] of leftFluke) {
      const isHi = (y <= 12 && x <= 6) || (y === 14 && x === 5) || (y === 16 && x === 7);
      const b = isHi ? "h" : (y > 16 ? "m" : "M");
      px(x + (y < 14 ? armShift : 0), y, colFor(x, y, b));
    }
    const rightFluke = [
      [18, 10], [18, 11], [17, 11], [19, 12], [18, 12], [17, 12], [16, 12],
      [18, 13], [17, 13], [18, 14], [17, 14], [17, 15], [16, 15],
      [16, 16], [15, 16], [15, 17], [14, 17], [13, 17], [13, 18], [12, 18]
    ];
    for (const [x, y] of rightFluke) {
      const isDark = y >= 15 || x >= 18;
      const b = isDark ? "D" : "m";
      px(x + (y < 14 ? armShift : 0), y, colFor(x, y, b));
    }

    // 5. 厚みのある底クラウン
    art(9, 18, [
      "mMMMMd",
      ".mDDd.",
      "..dd.."
    ], PAL);
    px(10, 18, PAL.h);

    // 6. 金属光沢が滑った瞬間の星きらめき
    const t1 = (f + 8) % 48;
    if (t1 < 10 && t1 >= 2 && t1 <= 6) {
      const kx = 5 + armShift, ky = 10;
      dot(kx, ky, PAL.w);
      dot(kx - 1, ky, PAL.h); dot(kx + 1, ky, PAL.h);
      dot(kx, ky - 1, PAL.h); dot(kx, ky + 1, PAL.h);
    }
    const t2 = (f + 32) % 48;
    if (t2 < 8 && t2 >= 2 && t2 <= 5) {
      dot(18 + armShift, 10, PAL.w);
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
return brass_page_anchor_8bit;
},
function(){
const cloisonne_floral_egg_8bit = (() => {
  // 七宝焼きの花模様エッグ飾り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 深い瑠璃色の釉薬
    l: "#162058", L: "#223886", b: "#345cb4", B: "#5c8ee0", c: "#b4d6ff",
    // 金線・真鍮三本脚台座
    g: "#845218", G: "#bc8224", y: "#e8b83c", Y: "#ffdf70", e: "#fff8c8",
    // 赤い花・白い花・翡翠の葉
    r: "#e03c48", R: "#ff827c", w: "#e6e4f2", W: "#ffffff", m: "#308854", M: "#6cc878"
  };

  function scene(f) {
    const glint = 5 + ((f % 48) / 48) * 16;
    const wire = (x, y) => Math.abs((x - 5) + (y - 4) * 0.45 - glint) < 1.5 ? PAL.e : PAL.y;

    // 1. 真鍮の三本脚台座
    // 受けリング
    for (let x = 8; x <= 15; x++) px(x, 16, x < 12 ? PAL.y : PAL.G);
    // 左脚
    px(8, 17, PAL.Y); px(7, 18, PAL.y); px(6, 19, PAL.G); px(6, 20, PAL.y); px(5, 20, PAL.G);
    // 中央脚
    px(11, 17, PAL.G); px(11, 18, PAL.g); px(12, 17, PAL.g); px(12, 18, PAL.G); px(11, 19, PAL.y); px(12, 19, PAL.G);
    // 右脚
    px(15, 17, PAL.G); px(16, 18, PAL.g); px(17, 19, PAL.G); px(17, 20, PAL.G); px(18, 20, PAL.g);

    // 2. 深い瑠璃色の卵型本体（上細・下ふっくら）
    const spans = [
      [4, 11, 12],
      [5, 9, 14],
      [6, 8, 15],
      [7, 7, 16],
      [8, 7, 16],
      [9, 6, 17],
      [10, 6, 17],
      [11, 6, 17],
      [12, 6, 17],
      [13, 7, 16],
      [14, 7, 16],
      [15, 8, 15]
    ];
    for (const [y, x0, x1] of spans) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - 11.5) / 5.5;
        const v = (y - 10) / 6;
        const lum = 0.55 - u * 0.35 - v * 0.28;
        let col = lum > 0.72 ? PAL.B : (lum > 0.4 ? PAL.b : (lum > 0.16 ? PAL.L : PAL.l));
        if (Math.abs((x - 5) + (y - 4) * 0.45 - glint) < 1.1) col = PAL.c;
        px(x, y, col);
      }
    }

    // 3. 頂上の真鍮飾り珠
    px(11, 3, PAL.Y);
    px(12, 3, PAL.y);

    // 4. 繊細な金線の帯（中央に上品な1本、上下は点描ビード）
    for (let x = 7; x <= 16; x++) {
      px(x, 10, wire(x, 10));
    }
    px(10, 5, wire(10, 5)); px(13, 5, wire(13, 5));
    px(9, 15, wire(9, 15)); px(14, 15, wire(14, 15));

    // 5. 赤・白の七宝花と翡翠の葉（すっきりした花びら塊で視認性アップ）
    px(7, 9, PAL.M); px(16, 9, PAL.m);
    px(10, 12, PAL.M); px(13, 12, PAL.m);
    // 赤い花（中央上、左下、右下）
    px(11, 7, PAL.R); px(12, 7, PAL.R); px(11, 8, PAL.r); px(12, 8, PAL.r);
    px(8, 12, PAL.R); px(9, 12, PAL.r); px(8, 13, PAL.r); px(9, 13, PAL.R);
    px(14, 12, PAL.R); px(15, 12, PAL.r); px(14, 13, PAL.r); px(15, 13, PAL.r);
    // 白い花（左上、右上、中央下）
    px(8, 7, PAL.W); px(9, 7, PAL.w); px(8, 8, PAL.w);
    px(14, 7, PAL.w); px(15, 7, PAL.W); px(15, 8, PAL.w);
    px(11, 13, PAL.W); px(12, 13, PAL.W); px(11, 14, PAL.w); px(12, 14, PAL.w);

    // ガラス釉薬の左上ハイライト
    px(8, 6, PAL.c);
    px(7, 8, PAL.B);

    // 6. 金線が繊細にきらめく星
    const t1 = (f + 4) % 48;
    if (t1 < 10 && t1 >= 2 && t1 <= 6) {
      dot(9, 7, PAL.e);
      dot(8, 7, PAL.Y); dot(10, 7, PAL.Y);
      dot(9, 6, PAL.Y); dot(9, 8, PAL.Y);
    }
    const t2 = (f + 24) % 48;
    if (t2 < 8 && t2 >= 2 && t2 <= 5) {
      dot(15, 11, PAL.e);
    }
    const t3 = (f + 36) % 48;
    if (t3 < 8 && t3 >= 2 && t3 <= 5) {
      dot(11, 2, PAL.e);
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
return cloisonne_floral_egg_8bit;
},
function(){
const waxed_canvas_field_coat_8bit = (() => {
  // 太畝襟の深緑フィールドコート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    o: "#18241b", O: "#253927", g: "#385234", G: "#4f6f42", h: "#6f9256",
    c: "#4e2d1c", C: "#78492e", t: "#a46a44", T: "#cc9262",
    b: "#a67624", B: "#e4b846", y: "#fff2a8", w: "#ffffff"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const hem = Math.round(Math.sin(ph) * 0.6);
    const cuff = Math.round(Math.sin(ph - 0.6) * 0.6);
    const gleam = Math.floor(((f % 36) / 36) * 5);

    // 1. 両袖（20px幅内に収めつつ軽く揺らす）
    art(3, 6, [
      "..hg",
      ".hgg",
      ".hgG",
      "hggG",
      "ggGO"
    ], PAL);
    const lc = Math.max(3, 3 + cuff);
    rect(lc, 11, 2, 4, PAL.g);
    px(lc, 11, PAL.h); px(lc, 12, PAL.h);
    rect(lc, 15, 2, 2, PAL.c);
    px(lc, 15, PAL.t);

    art(17, 6, [
      "gO..",
      "ggO.",
      "ggO.",
      "ggOO",
      "gOOo"
    ], PAL);
    const rc = Math.min(19, 19 + cuff);
    rect(rc, 11, 2, 4, PAL.O);
    px(rc + 1, 11, PAL.o); px(rc + 1, 14, PAL.o);
    rect(rc, 15, 2, 2, PAL.c);
    px(rc, 15, PAL.C);

    // 2. 深緑オイルドコットンの胴体
    art(6, 6, [
      ".hGGGGGGGggO",
      "hGGGGGgggggO",
      "GGGGGggggggO",
      "GGGGggggggOO",
      "GGGgggggggOO",
      "GGggggggggOO",
      "GggggggggOOo",
      "gggggggggOOo",
      "gggggggggOOo",
      "ggggggggOOoo",
      "gggggggOOOoo",
      "gggggggOOooo",
      "ggOOoooOOooo"
    ], PAL);
    const hy = 19;
    for (let x = 6 + hem; x <= 17 + hem; x++) {
      px(x, hy, x < 11 + hem ? PAL.g : PAL.O);
    }
    px(11 + hem, hy, PAL.o); px(12 + hem, hy, PAL.o);

    // 3. 大きな四つポケット（上2つ＋下2つ）
    rect(7, 10, 3, 3, PAL.G); rect(7, 10, 3, 1, PAL.h); px(7, 12, PAL.O); px(9, 12, PAL.O);
    px(8, 11, gleam === 0 ? PAL.y : PAL.B);
    rect(14, 10, 3, 3, PAL.g); rect(14, 10, 3, 1, PAL.G); px(14, 12, PAL.o); px(16, 12, PAL.o);
    px(15, 11, gleam === 1 ? PAL.y : PAL.B);
    rect(7 + (hem > 0 ? 1 : 0), 14, 3, 4, PAL.g);
    rect(7 + (hem > 0 ? 1 : 0), 14, 3, 1, PAL.h);
    px(8 + (hem > 0 ? 1 : 0), 15, gleam === 2 ? PAL.y : PAL.B);
    rect(14 + (hem > 0 ? 1 : 0), 14, 3, 4, PAL.O);
    rect(14 + (hem > 0 ? 1 : 0), 14, 3, 1, PAL.G);
    px(15 + (hem > 0 ? 1 : 0), 15, gleam === 3 ? PAL.y : PAL.B);

    // 4. 中央の前立てと光る真鍮スナップボタン列
    for (let y = 8; y <= 18; y++) {
      px(11, y, PAL.G);
      px(12, y, PAL.o);
    }
    const btns = [9, 12, 15, 18];
    for (let i = 0; i < btns.length; i++) {
      const lit = (i === gleam % 4);
      px(11, btns[i], lit ? PAL.w : PAL.B);
      px(12, btns[i], lit ? PAL.y : PAL.b);
    }

    // 5. 茶色の太畝コーデュロイ襟（縦畝ストライプ）
    art(8, 3, [
      ".tCtCtC.",
      "tCTcCtCT",
      "CToootCT",
      "tC.oo.Cc"
    ], PAL);
    px(11, 5, PAL.o); px(12, 5, PAL.o);
    px(12, 6, PAL.B);

    if ((f % 18) < 4) {
      dot(11, btns[gleam % 4], PAL.w);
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
return waxed_canvas_field_coat_8bit;
},
function(){
const cobbler_stitching_awl_8bit = (() => {
  // 太糸を巻いた靴職人の縫い千枚通し　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 木製グリップ・ボビン
    w: "#6a361e", W: "#9a562e", l: "#c87c44", L: "#e8aa6e", q: "#fce0a6",
    // 真鍮口金・ステー
    b: "#8a5a1c", B: "#c8902a", y: "#f0c650", Y: "#fff2a8",
    // 鋼の針先
    s: "#586882", S: "#90a4be", c: "#ccddf0", e: "#ffffff",
    // 太い白麻糸
    t: "#cec9d8", T: "#edeae4", a: "#ffffff"
  };

  function scene(f) {
    // ひと突きモーション：斜め左下へ鋭く突き出し→引き抜き→白糸がぴんと張る
    const cyc = f % 48;
    let thrust = 0;
    if (cyc < 10) thrust = Math.sin(cyc / 10 * Math.PI * 0.5) * 1.4;
    else if (cyc < 22) thrust = 1.4 - (cyc - 10) / 12 * 1.4;
    const dx = Math.round(-thrust * 0.8);
    const dy = Math.round(thrust * 0.8);
    const taut = cyc >= 20 && cyc <= 42;
    const sheenT = (f % 24) / 24;

    // 1. 鋼の針先（斜め左下へ伸びる）
    const bx = 11 + dx, by = 12 + dy;
    const tx = 4 + dx, ty = 19 + dy;
    line(bx, by, tx, ty, PAL.S);
    line(bx - 1, by, tx + 1, ty - 1, PAL.c);
    // 針先光沢
    const sx = Math.round(bx + (tx - bx) * sheenT);
    const sy = Math.round(by + (ty - by) * sheenT);
    px(sx, sy, PAL.e);
    // 針穴
    px(tx + 2, ty - 2, PAL.s);

    // 2. 真鍮チャック口金
    px(bx, by - 1, PAL.y); px(bx + 1, by - 1, PAL.B);
    px(bx, by, PAL.Y);     px(bx + 1, by, PAL.b);

    // 3. 洋梨形の木製グリップ（右上）
    const gx = 12 + dx, gy = 10 + dy;
    const handle = [
      [3, -5, "L"], [4, -5, "y"], [5, -5, "B"],
      [2, -4, "L"], [3, -4, "q"], [4, -4, "l"], [5, -4, "W"],
      [1, -3, "l"], [2, -3, "L"], [3, -3, "l"], [4, -3, "W"], [5, -3, "w"],
      [0, -2, "l"], [1, -2, "l"], [2, -2, "W"], [3, -2, "W"], [4, -2, "w"],
      [0, -1, "W"], [1, -1, "l"], [2, -1, "W"], [3, -1, "w"],
      [0, 0, "B"],  [1, 0, "W"],  [2, 0, "w"]
    ];
    for (const [ox, oy, c] of handle) px(gx + ox, gy + oy, PAL[c]);

    // 4. 側面の木製糸巻きボビン（太い白糸がぎっしり）
    const spx = 17 + dx, spy = 14 + dy;
    // 真鍮L字ステー
    px(13 + dx, 11 + dy, PAL.B);
    px(14 + dx, 11 + dy, PAL.y);
    px(15 + dx, 11 + dy, PAL.B);
    // ボビン上フランジ
    px(spx - 2, spy - 2, PAL.l); px(spx - 1, spy - 2, PAL.L);
    px(spx, spy - 2, PAL.y);     px(spx + 1, spy - 2, PAL.W);
    // 白糸コイル層
    const sh = Math.floor(f / 6) % 2;
    for (let r = -1; r <= 1; r++) {
      const col = (r + sh) % 2 === 0 ? PAL.a : PAL.T;
      px(spx - 2, spy + r, PAL.T);
      px(spx - 1, spy + r, col);
      px(spx, spy + r, col);
      px(spx + 1, spy + r, PAL.t);
    }
    // ボビン下フランジ
    px(spx - 2, spy + 2, PAL.W); px(spx - 1, spy + 2, PAL.W);
    px(spx, spy + 2, PAL.w);     px(spx + 1, spy + 2, PAL.w);

    // 5. 針穴から外へぴんと張る太い白麻糸（postでシャープに）
    const ex = tx + 2, ey = ty - 2;
    const endX = taut ? 19 : 16;
    const endY = taut ? 18 : 18;
    const slack = taut ? 0 : 1.6;
    line(spx - 2, spy, bx, by + 1, PAL.T);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const lx = Math.round(ex + (endX - ex) * t);
      const ly = Math.round(ey + (endY - ey) * t + Math.sin(t * Math.PI) * slack);
      px(lx, ly, taut ? PAL.a : PAL.T);
    }
    px(endX, endY, PAL.t);

    // 6. 針先のきらめき（糸がぴんと張る瞬間）
    if (cyc >= 26 && cyc <= 36) {
      dot(tx, ty, PAL.e);
      if (cyc >= 28 && cyc <= 33) {
        dot(tx - 1, ty, PAL.c);
        dot(tx, ty + 1, PAL.c);
      }
    }
    if (cyc >= 8 && cyc <= 14) {
      dot(tx - 1, ty + 1, PAL.c);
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
return cobbler_stitching_awl_8bit;
},
function(){
const chinese_yueqin_lute_8bit = (() => {
  // 満月のように丸い中国の月琴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#fff7e8",
    w: "#f0dcc0",
    t: "#d4aa7b",
    b: "#8f643e",
    m: "#5c3720",
    R: "#e34252",
    r: "#a81e36",
    d: "#691426",
    p: "#ff8c91",
    G: "#ffd966",
    g: "#c78d24",
    D: "#473036"
  };

  // 短い棹と突き出た糸巻き、真っ丸な満月型の白木の胴（中央に鮮やかな赤い花文様）
  const BODY = [
    "...R.tGGt.R...",
    ".....DDDD.....",
    "...R.tDDt.R...",
    ".....GGGG.....",
    "...WWWwwwwt...",
    ".WWWWwwwwwwtt.",
    ".WWwwgGGgwwtb.",
    "WWwwgRRRRgwwtb",
    "WwwgRpGGRRgwtb",
    "wwwgRGRRGRgwtb",
    "wwwgRpGGRRgwtb",
    "twwggRRRRggwbb",
    "twwwggGGggwwbb",
    ".twwwWWWWwwbb.",
    ".bbwRRRRRRwbb.",
    "..bbtGGGGtbb..",
    "...bbbbbbbb..."
  ];

  function scene(f) {
    // x=5..18, y=3..19（輪郭込み x=4..19, y=2..20）
    art(5, 3, BODY, PAL);

    // 4本の弦（赤いロゼットがくっきり見えるよう細く繊細な色調で通し、弾いた1本だけ白く煌めく）
    const sx = [10, 11, 12, 13];
    const active = Math.floor(f / 12) % 4;
    const sub = f % 12;
    for (let i = 0; i < 4; i++) {
      const isHit = i === active;
      for (let y = 5; y <= 17; y++) {
        const bg = g[y * S + sx[i]];
        const onRed = bg === "#e34252" || bg === "#a81e36" || bg === "#ff8c91";
        const spark = isHit && sub < 8 && Math.abs(y - (6 + sub * 1.4)) < 1.2;
        const glow = isHit && sub < 4;
        let col;
        if (spark) col = "#ffffff";
        else if (glow) col = "#ffd966";
        else if (onRed) col = i % 2 === 0 ? "#ffd1cc" : "#d96b75";
        else col = i % 2 === 0 ? "#fff5d6" : "#d4aa7b";
        dot(sx[i], y, col);
      }
    }

    // 弾かれた瞬間の小さな煌めき
    if (sub < 5) {
      const hx = sx[active];
      dot(hx, 13, "#ffffff");
      if (sub >= 1 && sub <= 3) {
        dot(hx - 1, 13, "#ff8c91");
        dot(hx + 1, 13, "#ff8c91");
      }
    }

    // 舞い上がる柔らかな赤い音粒（範囲 x=2..21）
    const notes = [
      { ox: 3, oy: 15, ph: 0, dir: -1 },
      { ox: 20, oy: 14, ph: 12, dir: 1 },
      { ox: 3, oy: 9, ph: 24, dir: -1 },
      { ox: 20, oy: 9, ph: 36, dir: 1 }
    ];
    for (const m of notes) {
      const t = (f + m.ph) % 48;
      if (t >= 34) continue;
      const p = t / 34;
      const ny = Math.round(m.oy - p * 6);
      const col = t < 10 ? "#ff8c91" : t < 24 ? "#e34252" : "#a81e36";
      dot(m.ox, ny, col);
      if (t >= 5 && t <= 22) {
        dot(m.ox + (m.dir < 0 ? -1 : 1), ny - 1, "#ff8c91");
        dot(m.ox, ny - 1, col);
      }
    }

    const pulse = Math.sin(f * Math.PI / 12);
    if (pulse > 0.35) {
      dot(2, 12, "#ff8c91");
      dot(21, 12, "#ff8c91");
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
return chinese_yueqin_lute_8bit;
},
function(){
const rockhopper_penguin_8bit = (() => {
  // 黄色い冠羽のイワトビペンギン　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    d: "#273554",
    b: "#3b4e75",
    h: "#5a729e",
    W: "#f2f7fc",
    s: "#dce7f5",
    Y: "#ffd22e",
    y: "#fff06e",
    o: "#de9914",
    R: "#d92136",
    r: "#ff7880",
    B: "#f07229",
    k: "#c4451d",
    F: "#f59062",
    f: "#d46342"
  };

  // 中央の紺色の額を残し、左右それぞれの目の上に黄色い眉冠羽を配置
  const STAND = [
    "...bhdbdd...",
    "..bbdddddb..",
    ".dYYddddYYd.",
    ".dRddddddRd.",
    "..ddBBBBdd..",
    "..ddWkkWdd..",
    "..dWWWWWWd..",
    ".dWWWWWWWWd.",
    ".dWWWssWWWd.",
    ".dWWWssWWWd.",
    ".dWWWWWWWWd.",
    "..dsWWWWsd..",
    "..ddssssdd..",
    "...FF..FF...",
    "...ff..ff..."
  ];

  const CROUCH = [
    "...bhdbdd...",
    "..bbdddddb..",
    ".dYYddddYYd.",
    ".dRddddddRd.",
    "..ddBBBBdd..",
    "..dWWWWWWd..",
    ".dWWWWWWWWd.",
    ".dWWWssWWWd.",
    ".dWWWssWWWd.",
    ".dWWWWWWWWd.",
    ".dssWWWWssd.",
    "..ddssssdd..",
    "..FFF..FFF..",
    "..fff..fff.."
  ];

  function scene(f) {
    let jumpY = 0, flap = 0, crestLift = 0, crouch = false, hopFeet = false;
    if (f < 6) {
      const k = Math.sin(f / 6 * Math.PI);
      crouch = k > 0.45;
      jumpY = crouch ? 1 : 0;
      flap = 0;
      crestLift = 0;
    } else if (f < 26) {
      const u = (f - 6) / 20;
      const arc = Math.sin(u * Math.PI);
      jumpY = -Math.round(arc * 2);
      flap = Math.sin(u * Math.PI * 4 - 0.3) > 0.15 ? 2 : (Math.sin(u * Math.PI * 4 - 0.3) > -0.45 ? 1 : 0);
      crestLift = arc > 0.4 ? 1 : 0;
      hopFeet = arc > 0.35;
    } else {
      const k = Math.sin((f - 26) / 6 * Math.PI);
      crouch = k > 0.45;
      jumpY = crouch ? 1 : 0;
      flap = 0;
    }

    const ox = 6;
    const oy = 5 + jumpY;

    // 目の上から後ろへ跳ね上がる鮮やかな黄色い冠羽（左右に分かれた房）
    const cy = oy + 2 - crestLift;
    art(ox - 3, cy - 1, [
      "yY.",
      ".Yo",
      "..Y"
    ], PAL);
    art(ox + 10, cy - 1, [
      ".Yy",
      "oY.",
      "Y.."
    ], PAL);

    // 胴体
    art(ox, oy, crouch ? CROUCH : STAND, PAL);

    // 目の上の黄色いハイライト眉＋くっきりした赤い瞳
    dot(ox + 2, oy + 2, "#fff06e");
    dot(ox + 3, oy + 2, "#ffd22e");
    dot(ox + 8, oy + 2, "#ffd22e");
    dot(ox + 9, oy + 2, "#fff06e");
    dot(ox + 3, oy + 3, "#d92136");
    dot(ox + 2, oy + 3, "#ff7880");
    dot(ox + 8, oy + 3, "#d92136");
    dot(ox + 9, oy + 3, "#ff7880");
    // くちばしのハイライト
    dot(ox + 5, oy + 4, "#ffa64d");

    // 羽ばたく両翼フリッパー
    const wy = oy + (crouch ? 5 : 6);
    if (flap === 0) {
      art(ox - 2, wy + 1, ["hb", "dd", "dd", ".d"], PAL);
      art(ox + 10, wy + 1, ["bh", "dd", "dd", "d."], PAL);
    } else if (flap === 1) {
      art(ox - 3, wy, [".hb", "ddd", "bW."], PAL);
      art(ox + 10, wy, ["bh.", "ddd", ".Wb"], PAL);
    } else {
      art(ox - 3, wy - 2, ["hb.", "ddd", ".db"], PAL);
      art(ox + 10, wy - 2, [".bh", "ddd", "bd."], PAL);
    }

    if (hopFeet) {
      px(ox + 3, oy + 14, "#f59062");
      px(ox + 4, oy + 14, "#f59062");
      px(ox + 7, oy + 14, "#f59062");
      px(ox + 8, oy + 14, "#f59062");
    }

    if (f >= 7 && f <= 16) {
      const p = f - 7;
      if (p < 7) {
        dot(4, 20 - Math.floor(p * 0.4), "#dce7f5");
        dot(19, 20 - Math.floor(p * 0.4), "#dce7f5");
      }
      if (p < 4) {
        dot(6, 21, "#f2f7fc");
        dot(17, 21, "#f2f7fc");
      }
    }

    if (f >= 13 && f <= 19) {
      dot(19, 3, "#fff06e");
      if (f >= 15 && f <= 17) {
        dot(19, 2, "#ffffff");
        dot(4, 3, "#fff06e");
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
return rockhopper_penguin_8bit;
},
function(){
const coral_limestone_arch_8bit = (() => {
  // 珊瑚石が固まった海辺の穴岩　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#fff6e3",
    C: "#f7e8cc",
    c: "#ebd2ad",
    t: "#d4ae87",
    s: "#b38866",
    d: "#8c664a",
    p: "#694a36",
    m: "#4e8a56",
    M: "#7cb872",
    r: "#de6464",
    R: "#ff9e94",
    k: "#a83a47"
  };

  // 中央に丸い波穴が抜けた珊瑚石灰岩アーチ（x=3..20, y=5..19、輪郭込み x=2..21, y=4..20）
  const ARCH = [
    "..R..LLLLL..R..R..",
    ".rR.LLCCcccC.Rrk..",
    ".kCCcCCpCCpCCcr...",
    ".CCpCC......pCCs..",
    "CCCcC........cCCs.",
    "CCpCc........cpCds",
    "cCCcc........ccCds",
    "cCpCc........cpdds",
    "ccCcc........ccddd",
    "tcccs........sddtd",
    "mMttt........tddMm",
    "mmMtsssssssssstMmm",
    "tMtttdcCtCcdttdttt",
    ".ssddpsdspsdpsdds.",
    "..ddddpppppppddd.."
  ];

  function scene(f) {
    art(3, 5, ARCH, PAL);

    // 波穴（x=8..15, y=8..15）の底でさらさら揺れる鮮やかなエメラルド潮水
    const ph = f * Math.PI / 24;
    for (let x = 8; x <= 15; x++) {
      const waveY = 12.6 + Math.sin(x * 0.72 + ph) * 0.9 + Math.cos(x * 0.45 - ph * 2) * 0.4;
      const top = Math.round(waveY);
      // 穴の壁の上端の丸みに合わせる（角の1pxは岩の下で既に塗られているので空白のみ塗る）
      for (let y = top; y <= 15; y++) {
        const i = y * S + x;
        if (g[i]) continue;
        const depth = y - top;
        let col = "#18a397";
        if (depth === 0) {
          col = (x + Math.floor(f / 6)) % 4 === 0 ? "#f2fffa" : "#8df5de";
        } else if (depth === 1) {
          col = (Math.sin(x * 0.9 - ph * 2) > 0.45) ? "#8df5de" : "#3dd4ba";
        } else if (depth >= 3) {
          col = "#0e6e70";
        }
        dot(x, y, col);
      }
    }

    // 波の縁に浮かぶ小さな白い泡粒とキラリ
    const gx = 9 + Math.floor(((f % 24) / 24) * 6);
    const gy = Math.round(12.2 + Math.sin(gx * 0.72 + ph) * 0.8);
    dot(gx, gy, "#f2fffa");
    if (f % 16 < 8) {
      const bx = 13 - Math.round(Math.sin(ph) * 2);
      const by = 10 + (f % 16 < 4 ? 0 : 1);
      if (!g[by * S + bx]) dot(bx, by, "#e0fff7");
    }

    // 右上の小さな珊瑚粒のほのかなハイライト
    if (f % 24 < 10) {
      dot(17, 5, "#ffc2ba");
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
return coral_limestone_arch_8bit;
},
function(){
const electric_boot_hose_dryer_8bit = (() => {
  // 二股ノズルの長靴用温風乾燥機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    C: "#faf5eb",
    c: "#f0e7d8",
    t: "#dbd0be",
    s: "#b8a690",
    d: "#52464f",
    k: "#362d33",
    B: "#5ea4e8",
    b: "#3878c4",
    n: "#25528f",
    h: "#9cd0ff",
    O: "#f78d2a",
    Y: "#ffc44a",
    W: "#fff2a3"
  };

  const BODY = [
    ".hB......Bh.",
    "CCCCCCCCCCcc",
    "Cttttttttttc",
    "CtdddtCtYttc",
    "CtdddtCBBttc",
    "Cttttttnbttc",
    "csssssssssss",
    ".kk......kk."
  ];

  const HOSE_L_0 = [
    "hOBO.",
    "BBBB.",
    ".nBn.",
    ".hBB.",
    "..nb."
  ];
  const HOSE_L_1 = [
    ".hOBO",
    ".BBBB",
    ".nBn.",
    ".hBB.",
    "..nb."
  ];
  const HOSE_R_0 = [
    ".OBOh",
    ".BBBB",
    ".nBn.",
    ".BBh.",
    ".bn.."
  ];
  const HOSE_R_1 = [
    "OBOh.",
    "BBBB.",
    ".nBn.",
    ".BBh.",
    ".bn.."
  ];

  // ノズルからふわりと立ち昇るつながった温かな橙色の風線
  function drawWind(cx, y0, f, seed) {
    const phase = (f + seed * 12) % 24;
    const lift = Math.floor(phase / 8); // 0, 1, 2
    const wave = Math.sin(f * Math.PI / 12 + seed * 2) > 0 ? 1 : -1;
    const pts = [
      [cx - 1, y0 - lift],
      [cx - 1 + wave, y0 - 1 - lift],
      [cx - 1, y0 - 2 - lift],
      [cx + 1, y0 - lift - (lift === 2 ? 0 : 1)],
      [cx + 1 - wave, y0 - 1 - lift - (lift === 2 ? 0 : 1)],
      [cx + 1, y0 - 2 - lift - (lift === 2 ? 0 : 1)]
    ];
    for (let i = 0; i < pts.length; i++) {
      const [wx, wy] = pts[i];
      if (wy < 2 || wy > 7) continue;
      const col = i % 3 === 0 ? "#f78d2a" : (i % 3 === 1 ? "#ffc44a" : "#fff2a3");
      dot(wx, wy, col);
    }
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const swayL = Math.sin(ph) > 0.35;
    const swayR = Math.sin(ph + 2.0) > 0.35;
    const ledOn = Math.sin(f * Math.PI / 12) > -0.25;

    // 温かな橙色の風線
    drawWind(6, 6, f, 0);
    drawWind(17, 6, f, 1);

    // 二本の青い伸縮ホース
    art(4, 8, swayL ? HOSE_L_1 : HOSE_L_0, PAL);
    art(15, 8, swayR ? HOSE_R_1 : HOSE_R_0, PAL);

    // 持ち手アーチ（本体中央上に隙間付きでくっきり）
    px(10, 11, "#faf5eb");
    px(11, 11, "#faf5eb");
    px(12, 11, "#f0e7d8");
    px(13, 11, "#dbd0be");
    px(10, 12, "#dbd0be");
    px(13, 12, "#b8a690");

    // クリーム色の乾燥機本体
    art(6, 13, BODY, PAL);

    // LED通電ランプと青ダイヤル
    dot(14, 16, ledOn ? "#ffc44a" : "#9e3512");
    if (ledOn) dot(14, 15, "#fff2a3");
    dot(13, 17, "#5ea4e8");
    dot(14, 17, "#3878c4");
    dot(13, 18, "#25528f");
    dot(14, 18, "#25528f");
    if (Math.sin(ph) > 0) dot(13, 17, "#dff1ff");
    else dot(14, 17, "#dff1ff");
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
return electric_boot_hose_dryer_8bit;
},
function(){
const tin_windup_penguin_ski_8bit = (() => {
  // スキーを滑るブリキのペンギン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#8dc4ff",
    B: "#478ee0",
    b: "#2663b8",
    n: "#183e82",
    W: "#f5f9fc",
    w: "#d8e6f2",
    R: "#e03e44",
    r: "#ad2132",
    p: "#ff7c75",
    O: "#f58833",
    o: "#cf511d",
    Y: "#ffe45c",
    y: "#f0c224",
    z: "#c79014",
    G: "#ffd65c",
    g: "#b07119"
  };

  const BODY = [
    "...LBBb...",
    "..LBbKW...",
    "..BBbWWOO.",
    "..bbWWwo..",
    "..pRRRRr..",
    "..bLBBWw..",
    ".bBBGBWWw.",
    ".nBBBWWww.",
    ".nbBBWww..",
    "..nbbww..."
  ];

  // よりくっきり読みやすい反り先端の黄色いスキー板（14px）
  const SKI_BACK = [
    ".............z",
    "zzzzzzzzzzzzz."
  ];
  const SKI_FRONT = [
    ".............Y",
    "YYYYYYYYYYYYY."
  ];

  function scene(f) {
    const ph = f * Math.PI / 12;
    const stride = Math.round(Math.sin(ph));
    const bob = Math.abs(Math.cos(ph)) > 0.65 ? -1 : 0;
    const keyPhase = Math.floor((f % 16) / 4);

    const backX = 4 - stride;
    const frontX = 5 + stride;

    // 奥のスキー板と脚
    art(backX, 17, SKI_BACK, PAL);
    px(11 - stride, 16, "#cf511d");

    // 背中の真鍮ぜんまいねじ（くるくる回る4状態）
    const ky = 11 + bob;
    px(8, ky, "#ffd65c");
    if (keyPhase === 0) {
      px(6, ky - 2, "#ffd65c"); px(6, ky - 1, "#b07119");
      px(6, ky, "#ffd65c"); px(7, ky, "#ffd65c");
      px(6, ky + 1, "#b07119"); px(6, ky + 2, "#ffd65c");
    } else if (keyPhase === 1 || keyPhase === 3) {
      px(6, ky - 1, "#ffd65c"); px(6, ky, "#b07119");
      px(7, ky, "#ffd65c"); px(6, ky + 1, "#ffd65c");
    } else {
      px(5, ky, "#fff4b0"); px(6, ky, "#ffd65c"); px(7, ky, "#b07119");
    }

    // なびく赤いマフラー
    const mw = Math.sin(ph * 1.5) > 0 ? 0 : 1;
    px(8, 8 + bob, "#e03e44");
    px(7, 8 + bob, "#ff7c75");
    px(6, 8 + bob + mw, "#e03e44");
    px(5, 9 + bob + mw, "#ad2132");
    px(4, 9 + bob + mw, "#ff7c75");

    // ブリキのペンギン本体
    art(9, 4 + bob, BODY, PAL);

    dot(15, 5 + bob, "#ffffff");
    dot(12, 10 + bob, "#ffd65c");

    // 手前の脚と黄色いスキー板
    px(12 + stride, 16 + bob, "#f58833");
    px(13 + stride, 17, "#f58833");
    art(frontX, 18, SKI_FRONT, PAL);
    dot(frontX + 7, 18, "#183e82");
    dot(frontX + 8, 18, "#478ee0");

    // 手前の細いストック
    dot(10 - stride, 12 + bob, "#d8e6f2");
    dot(9 - stride, 13 + bob, "#d8e6f2");
    dot(8 - stride, 14, "#d8e6f2");
    dot(7 - stride, 15, "#d8e6f2");
    dot(6 - stride, 16, "#b07119");

    // スキー尾のすぐ後ろで跳ねる雪粒
    const sp = f % 12;
    if (sp < 7) {
      dot(3, 18 - (sp < 3 ? 0 : 1), "#d9efff");
      if (sp < 4) dot(3, 17, "#ffffff");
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
return tin_windup_penguin_ski_8bit;
}
]);
