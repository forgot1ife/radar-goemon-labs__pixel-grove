window.pixelBatch("7951-8bit",[
function(){
const fx_sunbeam_pillar_drop_8bit = (() => {
  // 天から真っ直ぐ降り注ぎ塵が舞う黄金の光柱　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    const half = y => 2.6 + (y - 2) * 0.22;
    // 足元の光輪
    part(() => {
      ell(11.5, 18.5, 9.4, 2.6, "#f2a51c");
      ell(11.5, 18.5, 7, 1.7, "#ffd94a");
      ell(11.5, 18.5, 4.6, 1, "#fffbe0");
    });
    // 上から下へ広がる光柱
    part(() => {
      for (let y = 2; y <= 18; y++) {
        const w = half(y);
        for (let x = Math.ceil(11.5 - w); x <= Math.floor(11.5 + w); x++) {
          const d = Math.abs(x - 11.5) / w;
          let c = d < 0.3 ? "#fffbe0" : d < 0.68 ? "#ffe57a" : "#ffc63a";
          if (d >= 0.3 && (x === 9 || x === 14) && (y - Math.floor(f / 2) + x + 48) % 8 < 4) c = "#fff6b8";
          px(x, y, c);
        }
      }
    });
    // 舞い上がる金の塵
    [[8, 0], [15, 5], [11, 9], [13, 14], [9, 17]].forEach(([x, s], i) => {
      const y = 17 - ((f / 3 + s * 1.0) % 16);
      const sx = x + Math.round(Math.sin(a * 2 + i * 2));
      dot(sx, y, "#b8700a");
      if (i % 2 === 0) dot(sx + 1, y, "#e89a10");
    });
    // 広がる輪のきらめき
    const r = 4 + (f % 24) / 24 * 5.5;
    for (let k = 0; k < 8; k++) {
      const t = k * Math.PI / 4 + 0.4;
      dot(11.5 + Math.cos(t) * r, 18.5 + Math.sin(t) * r * 0.3, "#ffffff");
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_sunbeam_pillar_drop_8bit;
},
function(){
const ui_web_cloud_bandwidth_meter_8bit = (() => {
  // 緑と青の矢印が往復する通信帯域モニターUI　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }

  const scene = function (f, a) {
    part(() => {
      ell(7, 8, 4, 3.4, "#ffffff");
      ell(12.5, 6, 4.6, 4, "#ffffff");
      ell(17, 8.4, 3.6, 3, "#ffffff");
      rect(4, 8, 16, 4, "#ffffff");
      rect(5, 11, 14, 1, "#a9cdf2");
      rect(4, 10, 2, 1, "#a9cdf2");
      rect(18, 10, 2, 1, "#a9cdf2");
    });
    const u = Math.round(Math.max(0, Math.sin(a * 2)) * 2);
    const d = Math.round(Math.max(0, -Math.sin(a * 2)) * 2);
    part(() => art(3, 14 - u, [
      "...H...",
      "..HGG..",
      ".HGGGg.",
      "HGGGGGg",
      "..HGg..",
      "..HGg..",
      "..HGg..",
      "..ggg.."
    ], { H: "#a6f58a", G: "#2fc44a", g: "#168a3a" }));
    part(() => art(15, 12 + d, [
      "..bbb..",
      "..CBb..",
      "..CBb..",
      "..CBb..",
      "CBBBBBb",
      ".CBBBb.",
      "..CBb..",
      "...b..."
    ], { C: "#8fe0ff", B: "#1f8fee", b: "#1552af" }));
    // 通信中の点
    for (let i = 0; i < 3; i++) px(9 + i * 3, 9, Math.floor(f / 4) % 3 === i ? "#1f8fee" : "#c4ddf6");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return ui_web_cloud_bandwidth_meter_8bit;
},
function(){
const toy_snow_duck_maker_8bit = (() => {
  // 雪を挟んでアヒルを作る黄色い雪型トング　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    const o = Math.max(0, Math.min(1, 0.5 - Math.cos(a) * 1.1));
    const d = Math.round(o * 4);
    const Y = { H: "#fff39a", Y: "#ffd21f", y: "#e0920c", O: "#ff8a1f", k: "#251728" };
    // 持ち手
    part(() => {
      line(11 - d, 12, 15, 17, "#ffd21f");
      line(12 + d, 12, 8, 17, "#ffd21f");
      for (const x of [6, 17]) {
        rect(x - 2, 18, 5, 4, "#ffd21f");
        rect(x - 2, 21, 5, 1, "#e0920c");
      }
    });
    for (const x of [6, 17]) rect(x - 1, 19, 3, 2, K);
    part(() => rect(11, 14, 2, 2, "#ff5a3c"));
    if (d >= 2) {
      // 雪のアヒル
      part(() => art(8, 3, [
        "..WWW...",
        ".WkWWW..",
        "OOWWWW..",
        "..WWW...",
        ".WWWWW.W",
        "WWWWWWWW",
        "WWWWWWsW",
        ".WWssss.",
        "..ssss.."
      ], { W: "#ffffff", s: "#b8dcff", k: "#251728", O: "#8fb8ee" }));
      part(() => art(2 + Math.max(0, 4 - d), 3, [
        "..HY",
        ".HY.",
        "HY..",
        "HY..",
        "HY..",
        "HY..",
        "YY..",
        ".YY.",
        "..yy"
      ], Y));
      part(() => art(18 - Math.max(0, 4 - d), 3, [
        "YY..",
        ".YY.",
        "..Yy",
        "..Yy",
        "..Yy",
        "..Yy",
        "..yy",
        ".yy.",
        "yy.."
      ], Y));
    } else {
      // 閉じたアヒル形の型
      part(() => art(5 - d, 2, [
        "....HHY.....",
        "...HYYYY....",
        "...HkYYY....",
        ".OOYYYYy....",
        "...YYYYy....",
        "..HHYYYYYY.Y",
        ".HYYYYYYYYYY",
        ".HYYYYYYYYYy",
        ".YYYYYYYYyy.",
        "..yyyyyyyy.."
      ], Y));
      for (let y = 7; y <= 11; y++) px(11, y, "#c47a08");
    }
    if (o > 0.7) spark(19, 16, f % 8 < 4 ? 1 : 0, "#5ab8ff");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return toy_snow_duck_maker_8bit;
},
function(){
const floorball_holed_ball_8bit = (() => {
  // 丸い穴が空いた白いフロアボールと棒　12fps・48コマ
  const S = 25, N = 48;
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    // 打つ → 転がる → 戻る
    const hit = Math.max(0, Math.sin(a * 2));
    const back = Math.max(0, -Math.sin(a * 2));
    const bx = 9 - Math.round(hit * 2);
    const sx = Math.round(back * 2 - hit * 2);
    part(() => {
      line(20 + Math.min(0, sx), 2, 15 + sx, 17, "#4a4f66");
      line(19 + Math.min(0, sx), 2, 14 + sx, 17, "#c8d0e0");
      line(20 + Math.min(0, sx), 2, 18 + Math.round(sx * 0.4), 7, "#ff4a3a");
      line(19 + Math.min(0, sx), 2, 17 + Math.round(sx * 0.4), 7, "#ff7a50");
    });
    part(() => art(11 + sx, 16, [
      "...BB.",
      "..BBb.",
      "..BBb.",
      "BBBBb.",
      ".bbbb."
    ], { B: "#1f8fee", b: "#1552af" }));
    part(() => {
      ell(bx, 15, 5, 5, "#c3cce0");
      ell(bx - 0.5, 14.5, 4.3, 4.3, "#ffffff");
    });
    const rot = -hit * 2.6;
    px(bx, 15, "#4a3a68");
    for (let k = 0; k < 5; k++) {
      const t = rot + k * Math.PI * 2 / 5 - 1.2;
      px(bx + Math.cos(t) * 3.1, 15 + Math.sin(t) * 3.1, "#4a3a68");
    }
    if (hit > 0.35) {
      for (let i = 0; i < 3; i++) dot(bx + 7 + i, 20, "#8a93b0");
      dot(bx + 6, 9, "#ffb820"); dot(bx + 7, 8, "#ffb820");
    }
    dot(3, 3 + Math.round(Math.sin(a)), "#1f8fee");
    spark(5, 5, f >= 30 && f < 40 ? 1 : 0, "#ffb820");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return floorball_holed_ball_8bit;
},
function(){
const silk_kimono_haori_cord_8bit = (() => {
  // 房が揺れる組紐の羽織紐と留め玉飾り　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    const s = Math.round(Math.sin(a) * 1.6);
    const s2 = Math.round(Math.sin(a - 0.8) * 1.6);
    const braid = (pts) => {
      let k = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let j = 0; j < n; j++, k++) {
          const x = x0 + (x1 - x0) * j / n, y = y0 + (y1 - y0) * j / n;
          const c = k % 3 === 0 ? "#ffd94a" : "#e8452c";
          px(x, y, c); px(x, y + 1, k % 3 === 2 ? "#a8201c" : c);
        }
      }
    };
    part(() => {
      braid([[3, 6], [5, 9], [10, 10]]);
      braid([[20, 6], [18, 9], [13, 10]]);
    });
    for (const x of [2, 18]) {
      part(() => art(x, 2, [".YY.", "Y..y", "Y..y", ".yy."], { Y: "#ffd94a", y: "#c07a14" }));
    }
    // 絹の房
    [[7, s], [16, s2]].forEach(([x, w]) => {
      part(() => {
        line(x === 7 ? 9 : 14, 12, x, 14, "#e8452c");
        rect(x - 1, 14, 3, 1, "#ff8a66");
        rect(x - 1, 15, 3, 1, "#ffd94a");
        for (let y = 16; y <= 21; y++) {
          const h = y < 18 ? 1 : y < 20 ? 2 : 3;
          const dx = Math.round(w * (y - 15) / 6);
          for (let i = -h; i <= h; i++) {
            if (y === 21 && i % 2 !== 0) continue;
            px(x + dx + i, y, i < 0 ? "#ff6a48" : i === 0 ? "#e8452c" : "#a8201c");
          }
        }
      });
    });
    part(() => {
      ell(11.5, 10.5, 2.6, 2.6, "#178a68");
      ell(11, 10, 1.6, 1.6, "#30b888");
      px(11, 10, "#8ce8c0"); px(12, 10, "#8ce8c0");
    });
    px(10, 9, "#ffffff");
    spark(14, 4, f < 12 ? [1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 0, 0][f] : 0, "#30b888");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return silk_kimono_haori_cord_8bit;
},
function(){
const bandrek_spiced_ginger_8bit = (() => {
  // 椰子糖と香辛料が温まるバンドレック茶　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    // 肉桂の棒
    part(() => {
      line(17, 4, 14, 11, "#b8622a");
      line(18, 4, 15, 11, "#7a3a18");
    });
    // 素焼きの器
    part(() => {
      rect(17, 13, 4, 2, "#a8592c");
      rect(19, 13, 2, 6, "#a8592c");
      rect(17, 17, 4, 2, "#7a3a1e");
    });
    part(() => {
      rect(4, 12, 14, 6, "#b9683a");
      rect(5, 18, 12, 2, "#a8592c");
      rect(6, 20, 10, 1, "#7a3a1e");
      rect(5, 13, 2, 5, "#dc9058");
      rect(15, 13, 3, 6, "#8c4624");
      ell(10.5, 11.5, 6.5, 2.4, "#e8a066");
      ell(10.5, 11.5, 5.4, 1.5, "#4a1e10");
    });
    for (let x = 7; x <= 14; x += 2) px(x, 17, "#ffd9a0");
    for (let x = 8; x <= 13; x += 2) px(x, 16, "#7a3a1e");
    // 浮かぶ細切りココナッツ
    const b = Math.round(Math.sin(a));
    rect(7 + b, 11, 3, 1, "#fffaf0");
    px(12 - b, 12, "#fffaf0"); px(13 - b, 11, "#fffaf0");
    px(14, 11, "#c47030");
    // 湯気
    [[7, 0], [11, 2.1], [14, 4.2]].forEach(([x, p], i) => {
      for (let k = 0; k < 7; k++) {
        if ((k - Math.floor(f / 3) + i * 2 + 48) % 8 >= 5) continue;
        dot(x + Math.round(Math.sin(k * 0.9 - a * 2 + p)), 7 - k * 0.9 - (i === 1 ? 0 : -1), "#9d92b8");
      }
    });
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bandrek_spiced_ginger_8bit;
},
function(){
const floral_wax_sachet_8bit = (() => {
  // 押し花を閉じ込めた白い楕円の香り蝋飾り　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    const sw = Math.sin(a) * 2.2;
    const off = y => Math.round(sw * (y - 2) / 19);
    part(() => {
      for (let y = 6; y <= 21; y++) {
        const v = (y - 13.5) / 7.9;
        const w = Math.sqrt(Math.max(0, 1 - v * v)) * 7;
        for (let x = Math.ceil(11.5 - w); x <= Math.floor(11.5 + w); x++) {
          const c = x - 11.5 > w - 1.6 || y >= 20 ? "#e2d0ae" : x - 11.5 < -w + 1.6 ? "#fffffa" : "#fff4dc";
          px(x + off(y), y, c);
        }
      }
    });
    // 麻紐の輪
    part(() => {
      line(11, 2, 9, 4, "#c89048"); line(12, 2, 14, 4, "#a86c2c");
      line(9, 4, 11, 7, "#c89048"); line(14, 4, 12, 7, "#a86c2c");
    });
    const q = (x, y, c) => px(x + off(y), y, c);
    q(11, 8, "#8a6a40"); q(12, 8, "#8a6a40");
    // 茎
    for (let y = 12; y <= 19; y++) q(y > 16 ? 11 : 10, y, "#4a9a3c");
    for (let y = 14; y <= 18; y++) q(13 - (y > 16 ? 1 : 0), y, "#3a8030");
    q(8, 16, "#6cc04c"); q(9, 17, "#6cc04c"); q(14, 17, "#6cc04c"); q(15, 16, "#6cc04c");
    // ラベンダー
    [[10, 10], [9, 11], [10, 11], [10, 12], [9, 13], [11, 13]].forEach(([x, y], i) => q(x, y, i % 2 ? "#6a3cb0" : "#a270e8"));
    // 黄色い小花
    for (const [x, y] of [[14, 12], [8, 14], [13, 17]]) {
      q(x - 1, y, "#ffc21c"); q(x + 1, y, "#ffc21c"); q(x, y - 1, "#ffdc40"); q(x, y + 1, "#e8940c");
      q(x, y, "#c8501c");
    }
    spark(19, 6, f >= 8 && f < 18 ? (f < 11 || f > 15 ? 1 : 2) : 0, "#ffb820");
    spark(4, 18, f >= 30 && f < 40 ? 1 : 0, "#a270e8");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return floral_wax_sachet_8bit;
},
function(){
const starlight_prism_shard_8bit = (() => {
  // 七色の光条を放つ幻想的な星光の結晶片　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    const b = Math.round(Math.sin(a) * 1.4);
    part(() => {
      for (let y = 3; y <= 20; y++) {
        const w = y < 9 ? (y - 3) * 0.9 + 0.5 : y < 15 ? 5.5 : 5.5 - (y - 14) * 0.85;
        for (let x = Math.ceil(11.5 - w); x <= Math.floor(11.5 + w); x++) {
          const u = (x - 11.5) / Math.max(1, w);
          let c = u < -0.45 ? "#dff8ff" : u < 0.1 ? "#9fe4ff" : u < 0.6 ? "#62b4f4" : "#4a72d8";
          if (y < 9 && Math.abs(u) < 0.35) c = "#effcff";
          if (y > 15 && u > -0.3) c = u < 0.35 ? "#5c9cee" : "#3c54b8";
          px(x, y + b, c);
        }
      }
    });
    // 内部の十字星
    const r = 2 + (Math.floor(f / 6) % 2);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#fff0a0" : "#ffffff";
      px(11 - k, 12 + b, c); px(12 + k, 12 + b, c);
      px(11, 12 - k + b, c); px(11, 12 + k + b, c);
    }
    rect(11, 12 + b, 2, 1, "#ffffff");
    // 七色の微光
    ["#ff4a5a", "#ff9a1f", "#f2c400", "#2fc44a", "#1fb8e8", "#4a5ae8", "#b050e0"].forEach((c, i) => {
      const t = a + i * Math.PI * 2 / 7;
      const x = 11.5 + Math.cos(t) * 8.8, y = 12 + Math.sin(t) * 8.8;
      dot(x, y, c);
      if ((i + Math.floor(f / 4)) % 3 === 0) { dot(x + 1, y, c); dot(x, y + 1, c); }
    });
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return starlight_prism_shard_8bit;
},
function(){
const crotales_antique_discs_8bit = (() => {
  // 澄んだ高音が響く小さな真鍮円盤クロテイル　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    // 黒い細棒の台
    part(() => {
      rect(3, 11, 18, 1, "#5a5270");
      rect(5, 18, 14, 1, "#5a5270");
      line(5, 12, 3, 21, "#3c3450");
      line(18, 12, 20, 21, "#3c3450");
      rect(11, 7, 2, 5, "#3c3450");
    });
    const disc = (cx, cy, rx, ry, glow) => part(() => {
      ell(cx, cy + 1, rx, ry, "#a86a10");
      ell(cx, cy, rx, ry, glow ? "#ffe066" : "#f0b528");
      ell(cx - 0.5, cy - 0.3, rx * 0.55, ry * 0.4, glow ? "#fff8c0" : "#ffd94a");
      px(cx, cy, "#7a4a08");
    });
    const hit = f % 24;
    disc(4, 9, 2, 1.2);
    disc(19, 9, 2, 1.2);
    disc(11.5, 5.5, 3.6, 2, hit < 8);
    disc(7, 15.5, 2.8, 1.8);
    disc(16, 15.5, 2.8, 1.8);
    px(11, 5, "#7a4a08"); px(12, 5, "#7a4a08");
    // 打音の光輪と余韻
    const r = 5 + hit / 24 * 5;
    for (let k = 0; k < 16; k++) {
      if (hit > 16 && k % 2) continue;
      const t = k * Math.PI / 8 + 0.2;
      dot(11.5 + Math.cos(t) * r, 6.5 + Math.sin(t) * r * 0.55, k % 2 ? "#ffd94a" : "#e8940c");
    }
    spark(9, 5, hit < 6 ? 1 : 0, "#fff8c0");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return crotales_antique_discs_8bit;
},
function(){
const battery_drop_recycling_bin_8bit = (() => {
  // 乾電池マークが並ぶ街角の小型電池回収筒　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    const t = f % 24;
    // 透明な円筒と中の電池
    part(() => {
      rect(5, 10, 14, 9, "#cdeefa");
      rect(6, 10, 2, 9, "#ffffff");
      rect(17, 10, 2, 9, "#98cce4");
    });
    const cell = (x, y, c, c2) => {
      rect(x, y, 2, 4, c); px(x + 1, y + 1, c2); px(x + 1, y + 2, c2);
      px(x, y, "#e8ecf4"); px(x + 1, y, "#8a93a8");
    };
    cell(8, 15, "#ff5a3c", "#b82a20");
    cell(11, 14, "#ffc21c", "#c07a0c");
    cell(14, 15, "#2f8cee", "#1552af");
    rect(8, 12, 4, 2, "#8a50d8"); px(12, 12, "#e8ecf4"); px(12, 13, "#8a93a8");
    part(() => {
      rect(4, 19, 16, 3, "#22a455");
      rect(5, 19, 14, 1, "#58d27c");
      rect(10, 20, 4, 1, "#ffffff");
    });
    part(() => {
      rect(5, 8, 14, 2, "#22a455");
      rect(6, 7, 12, 1, "#58d27c");
      rect(9, 8, 6, 1, "#143a28");
    });
    // ぽんと落ちる電池
    if (t < 15) {
      const y = t < 5 ? 2 : Math.min(7, 2 + Math.round((t - 5) * (t - 5) / 16));
      part(() => art(10, y, [".ss.", "OOOO", "OhOo", "OOOo", "kkkk"].slice(0, Math.max(0, 8 - y)), { s: "#c8d0e0", O: "#ff8a1f", h: "#ffd090", o: "#c85a10", k: "#3a3450" }));
      if (y >= 7) rect(9, 8, 6, 1, "#143a28");
    } else if (t < 20) {
      dot(7, 5 - (t - 15) / 2, "#22a455"); dot(16, 5 - (t - 15) / 2, "#22a455");
      dot(5, 6, "#ffb820"); dot(18, 6, "#ffb820");
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return battery_drop_recycling_bin_8bit;
}
]);
