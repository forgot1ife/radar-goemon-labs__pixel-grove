window.pixelBatch("8341-8bit",[
function(){
const meteorite_iron_katana_8bit = (() => {
  // 星空の鍛え模様が浮かぶ隕鉄の日本刀　12fps・48コマ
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
  // 刀身
  for (let i = 0; i <= 10; i++) {
    const x = 9 + i, y = 13 - i;
    px(x, y, "#2c3474");
    if (i < 10) { px(x + 1, y, "#181c48"); px(x, y - 1, "#7484bc"); px(x + 1, y + 1, "#181c48"); }
  }
  px(20, 2, "#c8d4f8"); px(20, 3, "#2c3474");
  [[11, 11], [13, 10], [15, 7], [17, 6], [18, 4]].forEach(([x, y], i) => {
    px(x, y, (f + i * 7) % 24 < 8 ? "#ffffff" : "#a8b8ec");
  });
  // 丸い星鍔
  E(8, 15, 3, 3, "#d89c24");
  E(8, 15, 1.5, 1.5, "#ffe068"); px(8, 15, "#ffffff");
  px(8, 13, "#fff4a8"); px(6, 15, "#fff4a8"); px(10, 15, "#8a5c10"); px(8, 17, "#8a5c10");
  // 柄
  L(6, 17, 3, 20, "#8a48c8"); L(5, 16, 2, 19, "#b478f0"); L(7, 17, 4, 20, "#54248c");
  px(4, 18, "#ffe068"); px(5, 19, "#2c1454");
  R(2, 19, 2, 2, "#e8b030");
  // 走る星光
  const g1 = f % 24;
  if (g1 <= 9) {
    const x = 9 + g1, y = 12 - g1;
    px(x, y, "#ffffff"); px(x - 1, y + 1, "#dfe8ff"); px(x + 1, y - 1, "#ffffff");
    if (g1 > 2 && g1 < 9) { dot(x - 2, y - 1, "#8ca0e8"); dot(x + 1, y - 2, "#8ca0e8"); }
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
return meteorite_iron_katana_8bit;
},
function(){
const angel_trumpet_bloom_8bit = (() => {
  // 大きな黄金のラッパ花が垂れる木立花　12fps・48コマ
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
  // 枝と葉
  R(10, 2, 3, 3, "#7a4a24");
  P([[3, 5], [6, 2], [11, 4], [8, 7], [5, 7]], "#2c9044");
  P([[12, 4], [17, 2], [20, 5], [17, 7], [14, 7]], "#1c7438");
  L(5, 5, 10, 4, "#70cc58"); L(13, 4, 18, 5, "#58b04c");
  R(9, 5, 6, 2, "#1c7438"); px(11, 7, "#2c9044"); px(12, 7, "#2c9044");
  // 二輪のラッパ花
  [[6, 0], [16, 1.6]].forEach(([cx, ph]) => {
    const sw = Math.sin(f / 48 * TAU * 2 - ph);
    const halves = [0, 0, 1, 1, 1, 1, 2, 2, 3, 3];
    px(cx, 7, "#3ca048");
    halves.forEach((h, j) => {
      const y = 8 + j;
      const x = cx + Math.round(sw * j / 9);
      for (let i = -h; i <= h; i++) {
        let col = "#ffc414";
        if (j < 3) col = i < 0 || !h ? "#b4dc48" : "#70a830";
        else if (i === -h) col = "#fff08c";
        else if (i === h) col = "#d88408";
        else if (i === 0) col = "#ffe048";
        px(x + i, y, col);
      }
      if (!h) px(x + 1, y, "#70a830");
    });
    const x = cx + Math.round(sw);
    px(x - 3, 18, "#ffe048"); px(x, 18, "#ffc414"); px(x + 3, 18, "#d88408");
    px(x - 3, 19, "#fff08c"); px(x + 3, 19, "#ffc414");
    px(x - 1, 17, "#c86c04"); px(x + 1, 17, "#c86c04"); px(x, 19, "#fff08c");
  });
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
return angel_trumpet_bloom_8bit;
},
function(){
const mon_brass_keyhole_mimic_8bit = (() => {
  // 黄金の鍵穴から目を覗かせる扉の妖怪　12fps・48コマ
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
  const click = f % 24 >= 18 && f % 24 < 22 ? 1 : 0;
  // 真鍮プレート
  E(11, 11.5, 7.6, 9.2, "#e8ac24");
  E(11, 11.5, 6.2, 7.8, "#c8860c");
  E(11, 11, 6, 7.4, "#f4c438");
  L(5, 8, 8, 4, "#fff098"); L(4, 10, 4, 13, "#fff098");
  [[11, 3], [6, 17], [16, 17]].forEach(([x, y]) => { px(x, y, "#fff8c0"); px(x + 1, y, "#8a5408"); });
  // 鍵穴
  E(11.5, 9.5, 4.6, 4.2, "#1a0c24");
  P([[9, 12], [14, 12], [16, 19], [7, 19]], "#1a0c24");
  // 目
  const look = f < 12 ? 0 : f < 24 ? -1 : f < 36 ? 0 : 1;
  const blink = f % 48 >= 42 && f % 48 < 45;
  [8, 13].forEach((x) => {
    if (blink) { R(x, 10, 3, 1, "#ffe428"); return; }
    R(x, 8, 3, 3, "#ffe428"); px(x + 1 + look, 9, "#c81828"); px(x + 1 + look, 10, K);
    px(x, 8, "#ffffff");
  });
  // 赤い小舌
  R(10, 14, 4, 1, "#ffffff"); px(11, 14, "#1a0c24"); px(12, 14, "#1a0c24");
  R(11, 15, 2, 2 + (f % 16 < 8 ? 1 : 0), "#f0344c"); px(11, 15, "#ff8494");
  // 鍵蓋
  const lx = 17 - click, ly = 5 + click;
  E(lx + 0.5, ly + 0.5, 2.6, 2.6, K);
  E(lx + 0.5, ly + 0.5, 1.8, 1.8, "#f4c438"); px(lx, ly, "#fff8c0"); px(lx + 1, ly + 1, "#8a5408");
  if (click) { dot(20, 2, "#e8a010"); dot(21, 9, "#e8a010"); }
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
return mon_brass_keyhole_mimic_8bit;
},
function(){
const dental_rubber_dam_frame_8bit = (() => {
  // 治療歯を守る青いラバーダム枠　12fps・48コマ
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
  const b = Math.round(Math.sin(f / 48 * TAU * 2));
  // 青いゴム膜
  P([[5, 6], [8, 7 + b], [15, 7 + b], [18, 6], [18, 14], [15, 17], [8, 17], [5, 14]], "#3cc8f4");
  L(6, 8, 6, 13, "#a8ecff"); L(17, 9, 17, 14, "#1888c8"); L(9, 16, 14, 16, "#1888c8");
  const band = (f % 24) - 4;
  for (let y = 9; y <= 15; y++) {
    const x = band + 24 - y - 2;
    if (x >= 7 && x <= 16) px(x, y, "#84e0fc");
  }
  // 中央の小穴と歯
  E(11.5, 12, 3, 3, "#105888");
  R(10, 11, 4, 2, "#ffffff"); px(10, 13, "#ffffff"); px(13, 13, "#d8dcec"); R(13, 11, 1, 2, "#d8dcec");
  // U字の銀枠
  R(3, 4, 2, 12, "#c8d0e4"); R(19, 4, 2, 12, "#8c96b8");
  L(4, 16, 7, 19, "#c8d0e4"); L(3, 16, 7, 20, "#c8d0e4"); L(19, 16, 16, 19, "#8c96b8"); L(20, 16, 16, 20, "#8c96b8");
  R(7, 19, 10, 2, "#aab4d0"); R(8, 19, 8, 1, "#e4eaf8");
  R(3, 2, 2, 2, "#f0f4ff"); R(19, 2, 2, 2, "#c8d0e4");
  R(3, 4, 1, 11, "#eef2ff");
  // 枠の上の張り紐
  px(5, 5, "#8c96b8"); px(18, 5, "#8c96b8");
  // きらり
  const t = f % 24;
  if (t < 12) {
    const y = 3 + t;
    px(3, y, "#ffffff"); px(4, y, "#ffffff");
    if (t > 2 && t < 10) { dot(2, y, "#ffd23c"); dot(5, y, "#ffd23c"); dot(3, y - 2, "#ffd23c"); }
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
return dental_rubber_dam_frame_8bit;
},
function(){
const electric_butter_warmer_dish_8bit = (() => {
  // 塗れる柔らかさを保つ電動バター皿　12fps・48コマ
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
  const warm = (Math.sin(f / 48 * TAU * 2) + 1) / 2;
  // ガラスドーム
  E(11.5, 11, 7.2, 7, "#dcf4ff");
  R(5, 11, 14, 4, "#dcf4ff");
  R(10, 2, 4, 2, "#9cd0ec"); px(10, 2, "#ffffff");
  L(17, 8, 18, 13, "#a4d4ee");
  L(6, 9, 8, 6, "#ffffff"); px(6, 10, "#ffffff"); px(6, 11, "#ffffff");
  // バター
  P([[9, 9], [17, 9], [15, 11], [7, 11]], "#fff29c");
  R(7, 11, 9, 4, "#ffd028"); P([[16, 11], [17, 9], [17, 12], [16, 14]], "#e09c10");
  R(7, 14, 9, 1, "#f0b418");
  const sh = 7 + Math.floor((f % 24) / 2);
  if (sh <= 15) { px(sh, 11, "#ffffff"); px(sh + 1, 10, "#ffffff"); px(sh - 1, 12, "#fff6c0"); }
  // 陶器の台座
  R(3, 15, 18, 4, "#f4f0fa"); R(4, 19, 16, 2, "#c8c0dc");
  R(3, 15, 18, 1, "#ffffff"); R(19, 16, 2, 3, "#c8c0dc");
  R(9, 17, 6, 2, warm > 0.5 ? "#ff9c1c" : "#d8640c");
  R(10, 17, 4, 1, warm > 0.5 ? "#ffe068" : "#ff9c1c");
  // ほんのり温気
  for (let k = 0; k < 3; k++) {
    if ((k + Math.floor(f / 4)) % 4 === 0) continue;
    dot(3 - (k & 1), 12 - k * 2, "#f4901c"); dot(20 + (k & 1), 12 - k * 2, "#f4901c");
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
return electric_butter_warmer_dish_8bit;
},
function(){
const brass_drawer_label_frames_8bit = (() => {
  // 引き出しに貼る真鍮の見出し枠束　12fps・48コマ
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
  [[3, 3], [6, 9], [4, 15]].forEach(([x, y], n) => {
    const lit = f >= n * 16 && f < n * 16 + 14;
    R(x, y, 14, 5, "#e0a420");
    R(x, y, 14, 1, lit ? "#fff4a0" : "#ffd454"); R(x, y + 4, 14, 1, "#946008");
    R(x + 3, y + 1, 8, 3, "#f4ecd8"); R(x + 3, y + 1, 8, 1, "#c8b890"); R(x + 3, y + 2, 8, 2, "#ffffff");
    [x + 1, x + 12].forEach((rx) => { px(rx, y + 2, "#fff8c0"); px(rx, y + 3, "#6a4004"); });
    if (lit) {
      const s = x + (f - n * 16);
      for (let j = 0; j < 5; j++) {
        const sx = s + 2 - j;
        if (sx >= x && sx < x + 14) px(sx, y + j, j === 0 || j === 4 ? "#ffffff" : "#ffe878");
      }
      if (f - n * 16 > 8) {
        dot(x + 14, y, "#e89c10"); dot(x + 15, y - 1, "#e89c10"); dot(x + 15, y + 1, "#e89c10");
      }
    }
  });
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
return brass_drawer_label_frames_8bit;
},
function(){
const glass_curio_pedestal_8bit = (() => {
  // 硝子ドームが乗る木柱の展示台家具　12fps・48コマ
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
  // ガラスの鐘
  E(11.5, 8, 5.8, 5.4, "#d4f0ff");
  R(6, 8, 12, 5, "#d4f0ff");
  R(11, 2, 2, 1, "#8cc4e8");
  L(17, 8, 17, 12, "#9cd0ee");
  L(7, 7, 9, 4, "#ffffff"); px(7, 9, "#ffffff"); px(7, 10, "#ffffff");
  // 回る金の星
  const a = f / 48 * TAU * 2;
  const w = Math.abs(Math.cos(a));
  const hw = Math.round(3.4 * w);
  const col = Math.cos(a) >= 0 ? "#ffc418" : "#e89808";
  R(11, 5, 2, 7, col);
  if (hw >= 1) {
    R(11 - hw, 7, 2 + hw * 2, 2, col);
    px(11 - Math.ceil(hw / 2), 11, col); px(12 + Math.ceil(hw / 2), 11, col);
    px(11 - Math.ceil(hw / 2), 10, col); px(12 + Math.ceil(hw / 2), 10, col);
    R(10, 9, 4, 2, col);
  }
  px(11, 7, "#fff8b0"); px(11, 6, "#fff8b0");
  if (f % 16 < 6) { dot(15, 5, "#e8a010"); dot(16, 4, "#e8a010"); dot(16, 6, "#e8a010"); dot(17, 5, "#e8a010"); }
  // 木の台座
  R(4, 13, 16, 2, "#b06828"); R(4, 13, 16, 1, "#e8a058");
  R(8, 15, 8, 4, "#9a541c"); R(9, 15, 2, 4, "#c87c34"); R(14, 15, 2, 4, "#6a340c");
  px(11, 16, "#ffd050"); px(12, 17, "#ffd050"); px(12, 16, "#6a340c"); px(11, 17, "#6a340c");
  R(5, 19, 14, 2, "#8a4818"); R(5, 19, 14, 1, "#c87c34");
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
return glass_curio_pedestal_8bit;
},
function(){
const automatic_card_shuffler_8bit = (() => {
  // 二束を自動で混ぜる電動シャッフル機　12fps・48コマ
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
  // 本体
  R(3, 13, 18, 7, "#94501c"); R(3, 13, 18, 1, "#d08c48"); R(3, 19, 18, 1, "#5c2c0c");
  L(4, 16, 6, 16, "#6a340c"); L(17, 17, 19, 17, "#6a340c");
  R(4, 20, 3, 1, "#3c3450"); R(17, 20, 3, 1, "#3c3450");
  R(8, 13, 8, 7, "#35304a");
  // 混ざった束
  for (let y = 15; y <= 18; y++) R(9, y, 6, 1, y % 2 ? "#e8323c" : "#ffffff");
  px(5, 17, "#ffd84c"); px(18, 15, f % 12 < 6 ? "#58f078" : "#1c8c3c");
  // 左右の赤い束
  P([[3, 8], [8, 10], [8, 12], [3, 12]], "#e8323c");
  P([[20, 8], [15, 10], [15, 12], [20, 12]], "#e8323c");
  L(3, 8, 8, 10, "#ff8c84"); L(20, 8, 15, 10, "#ff8c84");
  L(3, 11, 7, 11, "#ffffff"); L(16, 11, 20, 11, "#ffffff");
  px(5, 10, "#ffffff"); px(18, 10, "#ffffff");
  // 吸い込まれるカード
  [[0, -1], [6, 1]].forEach(([ph, side]) => {
    for (let k = 0; k < 1; k++) {
      const t = (f + ph) % 12;
      const p = t / 12;
      const x = Math.round(side < 0 ? 4 + 5 * p : 16 - 5 * p);
      const y = Math.round(7 - 5 * Math.sin(p * Math.PI) + 7 * p * p);
      const tilt = p < 0.5 ? 0 : 1;
      R(x, y, 4, 1, "#ffffff"); R(x + (side < 0 ? tilt : -tilt), y + 1, 4, 1, "#e8323c");
      px(x + 1, y, "#e8323c");
    }
  });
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
return automatic_card_shuffler_8bit;
},
function(){
const canal_bridge_warning_bell_8bit = (() => {
  // 橋が上がる前に鳴る運河の赤灯警報柱　12fps・48コマ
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
  const left = f % 16 < 8;
  const sh = f % 24 < 16 ? [0, 1, 0, -1][Math.floor(f / 2) % 4] : 0;
  // 支柱と運河
  for (let y = 9; y <= 18; y++) {
    const c = Math.floor(y / 2) % 2 ? "#3c3450" : "#ffffff";
    R(10, y, 4, 1, c); px(13, y, c === "#ffffff" ? "#b4b0cc" : "#1c1830");
  }
  R(8, 17, 8, 2, "#8c8ca8"); R(8, 17, 8, 1, "#c4c4dc");
  R(3, 19, 18, 2, "#2484d8");
  for (let x = 3; x <= 20; x++) if ((x + Math.floor(f / 3)) % 5 < 2) px(x, 19, "#8cdcff");
  // 腕と二連の赤灯
  R(6, 11, 12, 2, "#565670");
  [[6, left], [17, !left]].forEach(([cx, on]) => {
    E(cx, 12, 3, 3, on ? "#ff3838" : "#8a1c30");
    E(cx - 1, 11, 1.2, 1.2, on ? "#ffb0a0" : "#b4384c");
    if (on) {
      px(cx - 1, 11, "#ffffff");
      const d = cx < 12 ? -1 : 1;
      dot(cx + d * 3, 7, "#ff5448"); dot(cx + d * 2, 8, "#ff5448");
      dot(cx + d * 3, 16, "#ff5448"); dot(cx + d * 2, 15, "#ff5448");
    }
  });
  // 銀のベル
  R(11, 2, 2, 2, "#f4bc38");
  E(11.5 + sh, 6, 3.6, 3, "#dce2f2");
  R(8 + sh, 6, 8, 2, "#dce2f2"); R(7 + sh, 8, 10, 1, "#aab4d0");
  px(9 + sh, 5, "#ffffff"); px(10 + sh, 4, "#ffffff"); R(14 + sh, 5, 2, 3, "#98a2c4");
  R(11 - sh, 9, 2, 1, "#f4bc38");
  if (f % 24 < 16 && f % 4 < 2) { dot(5, 3, "#e8a010"); dot(6, 5, "#e8a010"); dot(18, 3, "#e8a010"); dot(17, 5, "#e8a010"); }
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
return canal_bridge_warning_bell_8bit;
},
function(){
const kundt_dust_tube_wave_8bit = (() => {
  // 音の定常波で粉が波打つクントの管　12fps・48コマ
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
  // 台と脚
  R(6, 15, 2, 4, "#b86c2c"); R(16, 15, 2, 4, "#b86c2c"); px(7, 16, "#7a3c10"); px(17, 16, "#7a3c10");
  R(4, 19, 16, 2, "#94501c"); R(4, 19, 16, 1, "#d08c48");
  // ガラス管
  R(4, 7, 15, 8, "#dcf6ff");
  R(5, 8, 13, 1, "#ffffff"); R(4, 14, 15, 1, "#8cc4e0");
  // 左端の振動子と右端の栓
  const push = f % 8 < 4 ? 0 : 1;
  R(2, 7, 2, 8, "#6a6a86"); R(3, 7, 1, 8, "#aab4d0"); R(4 + push, 9, 1, 4, "#e8ecfa");
  R(19, 6, 2, 10, "#e0a420"); R(19, 6, 1, 10, "#ffe068");
  // 定常波の縞山
  [8, 12, 16].forEach((x, i) => {
    const a = Math.abs(Math.sin(f / 48 * TAU * 4 + i * 1.05));
    const h = 2 + Math.round(2 * a);
    for (let j = 0; j < h; j++) {
      const half = j === h - 1 ? 0 : j >= h - 3 ? 1 : 2;
      for (let k = -half; k <= half; k++) {
        if (x + k >= 6 && x + k <= 18) px(x + k, 13 - j, k < 0 ? "#f4604c" : k > 0 ? "#a81c28" : "#d8303c");
      }
    }
    if (a > 0.6) { px(x - 1, 12 - h, "#d8303c"); px(x + 1, 11 - h < 8 ? 8 : 11 - h, "#f4604c"); }
  });
  // 入ってくる音波
  for (let k = 0; k < 2; k++) {
    const d = Math.floor(((f + k * 6) % 12) / 3);
    const x = 2 + d * 2;
    dot(x, 2, "#2c8ee0"); dot(x + 1, 3, "#2c8ee0"); dot(x + 1, 4, "#2c8ee0"); dot(x, 5, "#2c8ee0");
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
return kundt_dust_tube_wave_8bit;
}
]);
