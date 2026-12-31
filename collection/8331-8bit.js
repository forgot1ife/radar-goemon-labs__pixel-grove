window.pixelBatch("8331-8bit",[
function(){
const tennis_umpire_high_chair_8bit = (() => {
  // コート脇で見下ろす白い高い審判椅子　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.round(Math.sin(f / 48 * TAU * 2));
  // 庇の支柱
  L(8, 5, 8, 10, "#c4cce0"); L(15, 5, 15, 10, "#c4cce0");
  // はしご脚
  L(8, 12, 4, 20, "#c4cce0"); L(9, 12, 5, 20, "#8a94b4");
  L(15, 12, 19, 20, "#c4cce0"); L(14, 12, 18, 20, "#8a94b4");
  R(8, 14, 8, 1, "#eef2fc"); R(7, 17, 10, 1, "#eef2fc"); R(5, 19, 14, 1, "#eef2fc");
  // 背もたれと座面
  R(9, 7, 6, 4, "#2a9a62"); R(9, 7, 6, 1, "#60d494");
  R(6, 10, 12, 2, "#ffffff"); R(6, 12, 12, 1, "#a8b2cc");
  // 日除け庇
  P([[8 + s, 2], [15 + s, 2], [18 + s, 4], [5 + s, 4]], "#ffffff");
  for (let x = 5; x <= 18; x++) px(x + s, 5, Math.floor((x - 5 + Math.floor(f / 4) % 4) / 2) % 2 ? "#ffffff" : "#32b070");
  L(12 + s, 3, 17 + s, 4, "#d4dcee");
  // ボール
  R(10, 20, 3, 1, "#d8f040");
  R(11, 19, 2, 2, "#d8f040"); px(11, 19, "#fbffc0");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tennis_umpire_high_chair_8bit;
},
function(){
const japanese_hachimaki_twist_8bit = (() => {
  // 紅白にねじり巻いた祭りのねじり鉢巻　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const up = Math.round(2 * Math.abs(Math.sin(f / 48 * TAU * 2)));
  const upR = Math.round(2 * Math.abs(Math.sin(f / 48 * TAU * 2 + 0.9)));
  // ねじり輪
  for (let y = 2; y <= 14; y++) {
    for (let x = 2; x <= 21; x++) {
      const nx = x - 11.5, ny = y - 8;
      if ((nx / 9) ** 2 + (ny / 5.3) ** 2 > 1 || (nx / 5) ** 2 + (ny / 2.2) ** 2 < 1) continue;
      const red = (((x + y * (x < 12 ? 1 : -1) + 40) % 4) < 2);
      const shade = ny > 2.5;
      px(x, y, red ? (shade ? "#b81c34" : "#f23a48") : (shade ? "#cfc4d8" : "#ffffff"));
    }
  }
  // 垂れ
  P([[9, 14], [11, 15], [8, 20 - up], [4, 18 - up]], "#f23a48");
  L(9, 15, 6, 18 - up, "#ffffff");
  P([[12, 15], [14, 14], [19, 18 - upR], [15, 20 - upR]], "#ffffff");
  L(14, 15, 17, 18 - upR, "#f23a48");
  // 結び目
  R(9, 11, 6, 5, K);
  R(9, 12, 6, 3, "#f23a48"); R(10, 11, 4, 5, "#f23a48");
  L(10, 15, 13, 12, "#ffffff"); L(12, 15, 14, 13, "#ffffff"); px(10, 12, "#ff8c8c"); px(11, 12, "#ff8c8c");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return japanese_hachimaki_twist_8bit;
},
function(){
const japanese_kuromoji_tea_8bit = (() => {
  // 爽やかな香り枝が浮かぶ黒文字茶杯　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.round(Math.sin(f / 48 * TAU));
  // 受け皿
  R(3, 19, 16, 2, "#a8622c"); R(3, 19, 16, 1, "#d89050");
  // 取っ手
  R(17, 11, 3, 1, "#cfeefa"); R(19, 11, 1, 5, "#cfeefa"); R(17, 15, 3, 1, "#8cc4e0");
  // ガラスカップ
  P([[4, 10], [17, 10], [16, 15], [13, 18], [8, 18], [5, 15]], "#dcf6ff");
  P([[5, 12], [16, 12], [15, 15], [13, 17], [8, 17], [6, 15]], "#f6c630");
  R(5, 12, 12, 1, "#fff09a"); L(9, 17, 13, 17, "#c8881c"); L(15, 14, 13, 16, "#d89c20");
  px(6, 13, "#ffffff"); px(6, 14, "#ffffff"); px(7, 16, "#fff8d0");
  // 黒文字の枝
  L(8, 16, 14 + s, 6, "#3e7a2c"); L(9, 16, 15 + s, 6, "#6cb83c");
  px(10, 14, "#24421c"); px(12, 11, "#24421c");
  R(15 + s, 4, 3, 2, "#8cd84c"); px(17 + s, 3, "#8cd84c"); px(12 + s, 8, "#8cd84c"); px(11 + s, 7, "#8cd84c");
  // 湯気
  for (let n = 0; n < 2; n++) {
    for (let k = 0; k < 7; k++) {
      if ((k + Math.floor(f / 3) + n * 3) % 7 >= 4) continue;
      dot(6 + n * 4 + Math.round(Math.sin(k * 1.1 - f / 48 * TAU * 2 + n * 2)), 8 - k, "#968db3");
    }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return japanese_kuromoji_tea_8bit;
},
function(){
const bath_squirting_whale_8bit = (() => {
  // お腹を押すと潮を吹くお風呂クジラ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const sq = f >= 10 && f < 30 ? 1 : 0;
  const rx = 7.6 + sq, ry = 5.6 - sq * 0.9, cy = 14 + sq;
  const cx = 11;
  // 尾びれ
  P([[16, 13], [18, 11 + sq], [17, 8 + sq], [19, 9 + sq], [20, 7 + sq], [20, 11 + sq], [18, 15]], "#2cbcf0");
  px(20, 8 + sq, "#8ce4ff");
  // 体
  E(cx, cy, rx, ry, "#2cbcf0");
  for (let y = cy + 1; y <= 20; y++) {
    for (let x = 1; x <= 21; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, y > cy + 3 ? "#bcd8ee" : x > 14 ? "#1484d0" : "#ffffff");
    }
  }
  E(8, cy - 3, 2.5, 1.2, "#8ce4ff"); px(7, cy - 3, "#ffffff");
  // 顔
  px(6, cy - 1, K); px(6, cy, K); px(7, cy - 1, "#ffffff");
  px(8, cy + 1, "#ff88a8"); px(9, cy + 1, "#ff88a8");
  L(4, cy + 2, 6, cy + 2, "#1c6ca8");
  const top = Math.round(cy - ry);
  R(11, top, 2, 1, "#125c96");
  // 潮のアーチ
  if (f >= 12 && f < 36) {
    const h = Math.min(6, f - 11);
    const fade = f >= 30 ? f - 29 : 0;
    for (let k = fade; k < h; k++) dot(11 + (k & 1), top - 1 - k, k % 3 ? "#56c8ff" : "#2484d8");
    if (h >= 5) {
      const d = Math.min(4, Math.floor((f - 15) / 3));
      for (let i = 1; i <= d; i++) {
        const y = top - 6 + Math.floor(i * i / 3) + Math.floor(fade / 2);
        dot(11 - i, y, "#2484d8"); dot(12 + i, y, "#2484d8");
      }
    }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bath_squirting_whale_8bit;
},
function(){
const amber_cicada_netsuke_8bit = (() => {
  // 琥珀を彫り出した幸運のセミ型根付　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.round(Math.sin(f / 48 * TAU * 2));
  // 組み紐の輪と紐先
  for (let a = 0; a < 24; a++) px(11.5 + 2.8 * Math.cos(a / 24 * TAU), 4.5 + 2.4 * Math.sin(a / 24 * TAU), a % 3 ? "#9c48e0" : "#d494ff");
  L(15, 4, 19, 5, "#9c48e0"); L(19, 5, 19 + Math.min(0, s), 9, "#9c48e0");
  R(18 + Math.min(0, s), 10, 3 - (s > 0 ? 1 : 0), 2, "#c070ff"); px(18 + s, 12, "#7a2cb8");
  // 腹
  P([[10, 12], [13, 12], [13, 16], [12, 19], [11, 19], [10, 16]], "#a85804");
  R(10, 14, 4, 1, "#e89810"); R(10, 16, 4, 1, "#e89810");
  // 左右の長い羽根
  P([[9, 11], [10, 13], [8, 19], [6, 20], [4, 18], [5, 14]], "#ffd458");
  P([[14, 11], [13, 13], [15, 19], [17, 20], [19, 18], [18, 14]], "#f4b020");
  L(9, 12, 5, 18, "#b86c08"); L(9, 13, 7, 19, "#b86c08"); px(6, 15, "#fff8d0"); px(7, 14, "#fff8d0");
  L(14, 12, 18, 18, "#8a4a04"); L(14, 13, 16, 19, "#8a4a04");
  L(10, 13, 8, 20, K); L(13, 13, 15, 20, K);
  // 胸と頭と飛び出した目
  E(11.5, 11, 3.6, 2.2, "#e89810");
  R(8, 7, 8, 3, "#f4ac20"); R(9, 7, 6, 1, "#ffdc70"); R(9, 9, 6, 1, "#8a4a04");
  R(6, 7, 2, 3, "#4a1c02"); R(16, 7, 2, 3, "#4a1c02"); px(6, 7, "#ffcc70"); px(16, 7, "#ffcc70");
  // 奥から灯る光
  const glow = (Math.sin(f / 48 * TAU) + 1) / 2;
  px(11, 11, "#fff8c0"); px(12, 11, glow > 0.3 ? "#fff8c0" : "#ffcc48");
  if (glow > 0.65) { px(11, 10, "#fff8c0"); px(12, 10, "#ffe488"); px(11, 12, "#ffe488"); px(10, 11, "#ffe488"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return amber_cicada_netsuke_8bit;
},
function(){
const raw_kozo_mulberry_bark_8bit = (() => {
  // 和紙の原料となる白く晒した楮樹皮束　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const w = (i) => Math.round(Math.sin(f / 48 * TAU * 2 - i * 0.9) * 0.8);
  const ys = [4, 7, 10, 13, 16];
  // 左右に広がる白い繊維
  ys.forEach((y, i) => {
    const a = y + w(i), b = y + 1 + w(i + 2);
    const c = i % 2 ? "#eadcc0" : "#ffffff";
    P([[10, 9 + i], [3, a], [3 + (i % 2), a + 2], [10, 10 + i]], c);
    P([[12, 9 + i], [20, b], [19 - (i % 2), b + 2], [12, 10 + i]], c);
  });
  ys.forEach((y, i) => {
    if (!i) return;
    L(9, 9 + i, 4, y + w(i), "#b49c78");
    L(13, 9 + i, 19, y + 1 + w(i + 2), "#b49c78");
  });
  // 藁紐
  R(9, 8, 5, 7, "#d8a434"); R(9, 8, 1, 7, "#f8d468"); R(13, 8, 1, 7, "#946414");
  R(9, 10, 5, 1, "#946414"); R(9, 12, 5, 1, "#946414");
  L(10, 15, 9, 19 + w(1) - 1, "#d8a434"); L(12, 15, 13, 19 + w(3) - 1, "#b88420");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return raw_kozo_mulberry_bark_8bit;
},
function(){
const hawaiian_ipu_heke_8bit = (() => {
  // 二つのひょうたんを繋いだハワイ打楽器　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 12;
  const dy = t < 2 ? 0 : t < 5 ? -1 : t < 8 ? -1 : 0;
  // 下の大きなひょうたん
  E(11, 14 + dy, 6.6, 5.4, "#b8661c");
  E(12, 15 + dy, 5, 4, "#9a4e14");
  E(10, 13 + dy, 4.5, 3.6, "#b8661c");
  E(8, 12 + dy, 1.8, 1.6, "#e89c44"); px(7, 11 + dy, "#ffe0a0");
  // 上の小さなひょうたん
  E(11, 6 + dy, 4, 3.4, "#c8761f");
  E(9.5, 5 + dy, 1.6, 1.3, "#eca850"); px(9, 4 + dy, "#ffe0a0");
  R(10, 3 + dy, 3, 1, "#3c1c0c");
  // くびれの巻き紐
  R(8, 9 + dy, 7, 1, "#5c2c10"); R(9, 10 + dy, 5, 1, "#f0d08c");
  // 刻み模様
  for (let x = 6; x <= 16; x += 2) px(x, 15 + dy + (x % 4 ? 1 : 0), "#5c2c10");
  // 手首の輪紐
  L(14, 9 + dy, 18, 8 + dy, "#e83c34"); L(18, 8 + dy, 20, 11 + dy, "#e83c34"); L(20, 11 + dy, 19, 14 + dy, "#e83c34"); L(19, 14 + dy, 17, 12 + dy, "#b81c28");
  // 音紋
  if (t < 6) {
    const d = Math.floor(t / 2);
    [[-1, 0], [1, 0]].forEach(([sx]) => {
      const x = 11 + sx * (7 + d);
      dot(x, 18, "#f49420"); dot(x + sx, 19, "#f49420"); dot(x, 20, "#f49420");
    });
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hawaiian_ipu_heke_8bit;
},
function(){
const ui_time_skip_dial_8bit = (() => {
  // 太陽と月が入れ替わる時間経過待ちUI　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const ease = (t) => t * t * (3 - 2 * t);
  const turn = (a) => ease(Math.max(0, Math.min(1, (f - a) / 14)));
  const ang = Math.PI * (turn(6) + turn(30));
  const c = Math.cos(ang), s = Math.sin(ang);
  // 回る矢印
  const spin = f / 48 * Math.PI;
  for (let n = 0; n < 2; n++) {
    const base = spin + n * Math.PI - 2.5;
    for (let a = 0; a <= 1.5; a += 0.08) px(11.5 + 8.4 * Math.cos(base + a), 11.5 + 8.4 * Math.sin(base + a), "#ffffff");
    const e = base + 1.5;
    for (const [r, d] of [[7.4, 0], [8.9, 0], [8.9, -0.18], [8.4, 0.28]]) px(11.5 + r * Math.cos(e + d), 11.5 + r * Math.sin(e + d), "#ffffff");
  }
  // 金の縁と昼夜の盤面
  E(11.5, 11.5, 6.8, 6.8, "#e8a820");
  for (let y = 5; y <= 18; y++) {
    for (let x = 5; x <= 18; x++) {
      const nx = x - 11.5, ny = y - 11.5;
      if (nx * nx + ny * ny > 31) continue;
      const u = nx * c + ny * s, v = -nx * s + ny * c;
      let col = v < 0 ? "#6cd0ff" : "#23317c";
      if (u * u + (v + 2.6) ** 2 <= 4.2) col = u * u + (v + 2.6) ** 2 <= 1 ? "#fff6a0" : "#ffc21c";
      if ((u + 0.3) ** 2 + (v - 2.7) ** 2 <= 4.5 && (u - 1.2) ** 2 + (v - 2) ** 2 > 3) col = "#eef2ff";
      if (v > 0 && Math.abs(u - 3) < 0.75 && Math.abs(v - 1.8) < 0.75) col = "#ffffff";
      px(x, y, col);
    }
  }
  px(11, 5, "#ff4444"); px(12, 5, "#ff4444");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return ui_time_skip_dial_8bit;
},
function(){
const quarry_narrow_loco_8bit = (() => {
  // 採石場を走る小さな緑の背低蒸気車　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const bob = f % 8 < 4 ? 0 : 1;
  const y = bob;
  // 運転席
  R(13, 8 + y, 8, 2, "#48b070"); R(13, 8 + y, 8, 1, "#8ce4a8");
  R(14, 10 + y, 1, 3, "#1e6c42"); R(19, 10 + y, 1, 3, "#1e6c42");
  R(13, 13 + y, 8, 3, "#1e6c42"); R(13, 13 + y, 8, 1, "#48b070");
  R(16, 11 + y, 2, 2, "#3c3450"); px(16, 10 + y, "#ffcfa0");
  // 寸胴ボイラー
  R(4, 11 + y, 10, 5, "#238850"); R(5, 11 + y, 8, 1, "#70d898"); R(4, 15 + y, 10, 1, "#135434");
  R(3, 11 + y, 2, 5, "#4a4a64"); px(3, 12 + y, "#ffe888");
  R(8, 11 + y, 1, 5, "#e8b030"); R(12, 11 + y, 1, 5, "#e8b030");
  R(10, 9 + y, 2, 2, "#f4bc38");
  // 真鍮の煙突
  R(5, 9 + y, 2, 2, "#c8881c"); R(4, 7 + y, 4, 2, "#f4bc38"); px(4, 7 + y, "#fff0a0");
  // 台枠と車輪
  R(3, 16 + y, 18, 1, "#c83c34");
  [5, 11, 17].forEach((x, i) => {
    R(x - 1, 17, 4, 2, "#565670"); R(x, 17, 2, 3, "#565670");
    const q = (Math.floor(f / 2) + i) % 4;
    px(x + (q === 1 || q === 2 ? 1 : 0), 17 + (q > 1 ? 1 : 0), "#f0f4ff");
  });
  R(2, 20, 19, 1, "#a8784c");
  // 蒸気の輪
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 12) % 24;
    const cx = 6 + Math.floor(t / 3), cy = 5 - Math.floor(t / 8);
    const ring = t < 8 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, -1], [1, -1], [-1, 0], [2, 0], [0, 1], [1, 1]];
    ring.forEach(([i, j]) => dot(cx + i, cy + j, t < 16 ? "#8c86ac" : "#b4b0cc"));
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return quarry_narrow_loco_8bit;
},
function(){
const caribbean_gingerbread_villa_8bit = (() => {
  // 白い木彫り縁飾りの南国カラフル邸　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.round(Math.sin(f / 48 * TAU * 2));
  // 壁
  R(4, 10, 16, 10, "#6ee0c0"); R(16, 10, 4, 10, "#48b89c");
  R(9, 10, 6, 10, "#ff7c6c");
  // 屋根
  P([[11, 3], [12, 3], [20, 10], [3, 10]], "#e8485c");
  L(10, 4, 4, 9, "#ff98a0"); L(13, 4, 19, 9, "#a82844");
  R(11, 2, 2, 2, "#ffffff");
  // 白いレース軒飾り
  L(11, 4, 5, 9, "#ffffff"); L(12, 4, 18, 9, "#ffffff");
  R(3, 10, 18, 1, "#ffffff");
  for (let x = 3; x <= 20; x += 2) px(x + (s > 0 ? 1 : 0) - (x === 19 && s > 0 ? 1 : 0), 11, "#ffffff");
  for (let x = 4; x <= 19; x += 2) px(x, 11, s > 0 ? "#48b89c" : "#2c8c78");
  R(10, 6, 4, 3, "#ffffff"); px(11, 7, "#2c78d0"); px(12, 7, "#2c78d0");
  // 風で流れる軒飾りの影
  for (let x = 4; x <= 19; x++) if ((x + 48 - Math.floor(f / 3)) % 8 < 3) px(x, 12, x >= 9 && x <= 14 ? "#c84c48" : "#2c9c84");
  // 鎧戸つきの窓
  [[5, 0], [16, 0]].forEach(([x]) => {
    R(x, 13, 3, 3, "#ffe678"); px(x + 1, 13, "#c88c28"); px(x + 1, 15, "#c88c28");
    const w = s > 0 ? 1 : 0;
    R(x - w, 13, 1, 3, "#2c78d0"); R(x + 2 + w, 13, 1, 3, "#2c78d0");
  });
  // 扉と手すり
  R(10, 13, 4, 7, "#ffffff"); R(11, 14, 2, 6, "#1c7c70"); px(12, 17, "#ffd84c");
  R(3, 17, 7, 1, "#ffffff"); R(14, 17, 7, 1, "#ffffff");
  for (let x = 4; x <= 8; x += 2) { px(x, 18, "#ffffff"); px(x, 19, "#ffffff"); }
  for (let x = 15; x <= 19; x += 2) { px(x, 18, "#ffffff"); px(x, 19, "#ffffff"); }
  R(3, 20, 18, 1, "#a8683c");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return caribbean_gingerbread_villa_8bit;
}
]);
