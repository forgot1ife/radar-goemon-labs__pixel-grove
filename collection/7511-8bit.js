window.pixelBatch("7511-8bit",[
function(){
const salt_marsh_creek_bend_8bit = (() => {
  // 紅色の塩生植物が縁取る蛇行干潟水路　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    oval(11.5, 11.5, 9.4, 9, "#8c9c3c");
    oval(11.5, 10.8, 9.4, 8.4, "#b8c450");
    const center = y => 11.5 + 4.2 * Math.sin((y - 3) / 16 * Math.PI * 2);
    for (let y = 2; y <= 20; y++) {
      const cx = Math.round(center(y));
      for (let x = cx - 3; x <= cx + 3; x++) {
        const edge = ((x - 11.5) / 9.4) ** 2 + ((y - 11.5) / 9) ** 2;
        if (edge > 1) continue;
        px(x, y, Math.abs(x - cx) === 3 ? "#6c4828" : Math.abs(x - cx) === 2 ? "#1c4ca8" : "#2c7cd8");
      }
    }
    // 流れる白いさざ波
    for (let k = 0; k < 3; k++) {
      const y = 3 + ((Math.floor(f / 3) + k * 5) % 16);
      const x = Math.round(center(y));
      px(x, y, "#ffffff"); px(x + 1, y, "#b8e4ff");
      px(Math.round(center(y - 1)), y - 1, "#7cc0f8");
    }
    const tuft = (x, y, c, hi) => {
      px(x - 1, y - 1, hi); px(x + 1, y - 1, hi); px(x, y - 2, hi);
      px(x - 1, y, c); px(x, y, c); px(x + 1, y, c); px(x, y - 1, c);
      px(x, y + 1, "#4c5c20");
    };
    const R = ["#c8203c", "#ff6470"], G = ["#287838", "#58c050"];
    [[6, 6, R], [4, 11, G], [6, 16, R], [9, 12, R], [18, 8, R], [19, 13, G], [15, 17, R], [17, 4, G]].forEach(([x, y, c], i) => {
      const s = (Math.floor(f / 6) + i) % 8 === 0 ? 1 : 0;
      tuft(x + s, y, c[0], c[1]);
    });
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
return salt_marsh_creek_bend_8bit;
},
function(){
const bg_observatory_dome_open_8bit = (() => {
  // 丸い天蓋が開いて星空を望む天文台内部　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    oval(11.5, 11.5, 8.7, 8.6, "#4c3c74");
    rect(3, 12, 18, 9, "#4c3c74");
    // 天蓋の骨組み
    line(4, 13, 7, 5, "#6c5898"); line(19, 13, 17, 5, "#6c5898");
    rect(3, 13, 18, 1, "#8c74b4");
    // 開いたスリットと星空
    for (let y = 3; y <= 13; y++) {
      for (let x = 7; x <= 16; x++) {
        if (y < 5 && (x < 9 || x > 14)) continue;
        px(x, y, x === 7 || x === 16 ? "#b09cd8" : y < 8 ? "#101448" : y < 11 ? "#182468" : "#28388c");
      }
    }
    [[9, 5], [14, 6], [8, 9], [11, 11], [15, 10], [12, 4]].forEach(([x, y], i) => {
      const p = (f + i * 7) % 24;
      px(x, y, p < 6 ? "#ffffff" : p < 12 ? "#ffe880" : "#8ca0e8");
      if (p < 3 && i < 3) { px(x - 1, y, "#8ca0e8"); px(x + 1, y, "#8ca0e8"); px(x, y - 1, "#8ca0e8"); px(x, y + 1, "#8ca0e8"); }
    });
    if (f >= 20 && f < 32) {
      const t = f - 20;
      const x = 15 - Math.floor(t * 0.6), y = 5 + Math.floor(t * 0.4);
      dot(x, y, "#ffffff"); dot(x + 1, y - 1, "#fff080"); dot(x + 2, y - 1, "#c8a040");
    }
    rect(3, 17, 18, 4, "#7c4828"); rect(3, 17, 18, 1, "#b87840");
    // 望遠鏡
    layer(() => {
      rect(11, 15, 3, 4, "#9ca8c4"); rect(9, 19, 7, 1, "#c4d0e8");
    });
    layer(() => {
      for (let i = 0; i <= 7; i++) {
        const x = 7 + i, y = 16 - Math.round(i * 0.75);
        const c = i === 2 || i === 6 ? "#ffc838" : "#e4ecfc";
        px(x, y - 1, c); px(x, y, c); px(x, y + 1, i === 2 || i === 6 ? "#b87c18" : "#8c98bc");
      }
      px(15, 10, "#80d0ff"); px(15, 11, "#3878c0"); px(6, 16, "#38304c");
    });
    px(18, 16, "#ffc838"); px(18, 15, f % 8 < 4 ? "#fff0a0" : "#ff9828");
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
return bg_observatory_dome_open_8bit;
},
function(){
const ui_game_alchemy_flask_8bit = (() => {
  // 色液が混ざり光を放つ調合レシピボタンUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 18, 18, "#2c6ce0");
    rect(3, 3, 18, 1, "#8cc8ff"); rect(3, 3, 1, 18, "#64a4f8");
    rect(3, 20, 18, 1, "#183c98"); rect(20, 4, 1, 17, "#183c98");
    rect(5, 5, 14, 14, "#181440");
    rect(6, 6, 12, 12, "#241c54");
    for (const [x, y] of [[3, 3], [19, 3], [3, 19], [19, 19]]) {
      rect(x, y, 2, 2, "#ffc828"); px(x, y, "#fff4a0");
    }
    const sway = Math.round(Math.sin(f / 48 * Math.PI * 4) * 0.8);
    layer(() => {
      rect(10 + sway, 6, 4, 1, "#c88448");
      rect(10 + sway, 7, 4, 5, "#c8e8ff");
      oval(11.5, 14, 5.2, 4.4, "#c8e8ff");
    });
    rect(11 + sway, 8, 2, 4, "#40508c");
    const wave = Math.floor(f / 6);
    for (let y = 9; y <= 17; y++) {
      for (let x = 6; x <= 17; x++) {
        if (((x - 11.5) / 4.2) ** 2 + ((y - 14) / 3.5) ** 2 > 1) continue;
        const top = 12 + ((x + wave) % 4 < 2 ? 0 : 1);
        px(x, y, y < top ? "#40508c" : y === top ? "#c0ff90" : y >= 16 ? "#149048" : "#30d058");
      }
    }
    px(8, 13, "#ffffff"); px(8, 14, "#ffffff");
    for (const [x, o] of [[10, 0], [13, 9], [12, 17]]) {
      const p = (f + o) % 24;
      const y = 16 - Math.floor(p / 2);
      if (y >= 6) dot(x + (y < 12 ? sway - (x > 12 ? 1 : 0) : 0), y, y < 12 ? "#90ffb0" : "#e8ffd8");
    }
    const q = f % 24;
    if (q < 12) spark(16, 8, q >= 4 && q < 8 ? 2 : 1, "#ffe860");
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
return ui_game_alchemy_flask_8bit;
},
function(){
const thai_floating_market_boat_8bit = (() => {
  // 色とりどりの果物を山積みにした水上市場舟　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const T = f / 48 * Math.PI * 2;
    const tilt = Math.round(Math.sin(T) * 1.2);
    const bob = Math.round(Math.sin(T * 2) * 0.6);
    const lift = x => bob + Math.round(tilt * (x - 11.5) / 9);
    const fruit = (x, y, c, hi, lo, hop) => {
      layer(() => {
        const yy = y + lift(x) - hop;
        rect(x, yy, 3, 3, c); px(x, yy, hi); px(x + 2, yy + 2, lo);
      });
    };
    const h = o => ((f + o) % 24 < 5 ? 1 : 0);
    fruit(8, 6, "#ffc820", "#fff490", "#d07810", h(0));
    fruit(12, 6, "#e83848", "#ff98a0", "#981838", h(8));
    fruit(5, 9, "#e83848", "#ff98a0", "#981838", h(16));
    fruit(10, 9, "#30a848", "#98e868", "#10602c", 0);
    fruit(15, 9, "#ffc820", "#fff490", "#d07810", h(4));
    fruit(7, 11, "#ffc820", "#fff490", "#d07810", 0);
    fruit(13, 11, "#e86020", "#ffb060", "#a83010", h(12));
    layer(() => {
      for (let x = 3; x <= 20; x++) {
        const d = Math.abs(x - 11.5);
        const top = 14 - Math.round(Math.max(0, d - 5) * 0.9) + lift(x);
        const bottom = 18 - Math.round(Math.max(0, d - 5.5) * 1.1) + lift(x);
        for (let y = top; y <= bottom; y++) {
          px(x, y, y === top ? "#e8a050" : y === top + 2 ? "#5c2c1c" : "#94502c");
        }
      }
    });
    for (let x = 3; x <= 20; x++) {
      const w = Math.floor((x + f / 4) % 6);
      px(x, 19, w < 3 ? "#48b8f0" : "#2474c8");
      if (x > 4 && x < 19) px(x, 20, w > 1 && w < 4 ? "#c8f0ff" : "#2474c8");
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
return thai_floating_market_boat_8bit;
},
function(){
const dutch_cheese_weigh_house_8bit = (() => {
  // 赤い鎧戸と天秤看板が映えるオランダ計量館　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [ax, ay] = p[i], [bx, by] = p[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(16, 3, 3, 5, "#b86c48"); rect(16, 3, 3, 1, "#e8a478");
    rect(4, 10, 16, 10, "#c85c38");
    for (let y = 12; y < 20; y += 2) for (let x = 4 + (y % 4 ? 1 : 0); x < 20; x += 3) px(x, y, "#984028");
    layer(() => {
      poly([[11.5, 2.4], [22, 11], [1.8, 11]], "#5c4878");
    });
    line(11, 3, 3, 10, "#f4e8d0"); line(12, 3, 20, 10, "#f4e8d0");
    oval(11.5, 7, 1.6, 1.6, "#fff8e8"); px(11, 7, "#4878b0");
    for (const x of [5, 16]) {
      rect(x, 12, 3, 4, "#e82c38"); rect(x, 12, 3, 1, "#ff8880"); px(x + 1, 13, "#fff0c0"); px(x + 1, 14, "#fff0c0");
    }
    rect(9, 16, 6, 4, "#f4e8d0"); rect(10, 16, 4, 4, "#743c20"); px(13, 18, "#ffd838");
    rect(4, 20, 16, 1, "#9c94ac");
    for (const x of [5, 16]) { rect(x, 18, 3, 2, "#ffc828"); rect(x, 18, 3, 1, "#fff090"); }
    // 揺れる黄金の天秤飾り
    const tilt = Math.round(Math.sin(f / 48 * Math.PI * 4));
    layer(() => {
      rect(11, 10, 2, 5, "#ffd030");
      line(8, 11 + tilt, 15, 11 - tilt, "#ffd030");
      rect(7, 13 + tilt, 3, 1, "#fff080"); rect(14, 13 - tilt, 3, 1, "#fff080");
      px(8, 12 + tilt, "#d09010"); px(15, 12 - tilt, "#d09010");
    });
    const p = f % 24;
    if (p < 8) spark(11, 10, p >= 2 && p < 6 ? 2 : 1, "#ffe860");
    const s = Math.floor(f / 6) % 4;
    dot(17 + (s > 1 ? 1 : 0), 2 - (s % 2), "#e4e0f0");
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
return dutch_cheese_weigh_house_8bit;
},
function(){
const lantern_halberd_polearm_8bit = (() => {
  // 穂先の下に蒼火のランタンが揺れる騎士槍斧　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [ax, ay] = p[i], [bx, by] = p[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(9, 6, 2, 15, "#a8602c"); rect(10, 6, 1, 15, "#74381c");
    rect(9, 13, 2, 3, "#d83840"); px(9, 14, "#ffc828"); rect(9, 19, 2, 2, "#ffc828");
    layer(() => {
      px(9, 2, "#ffffff"); px(10, 2, "#c0cce4");
      rect(8, 3, 2, 3, "#e8f0ff"); rect(10, 3, 2, 3, "#8c9cc0"); px(8, 3, "");
    });
    layer(() => {
      poly([[8.6, 6], [4, 3.5], [2.5, 7], [2.5, 10], [4.5, 13.5], [6, 10.5], [8.6, 10]], "#c4d0ec");
    });
    line(3, 6, 3, 10, "#ffffff"); px(4, 4, "#ffffff"); px(4, 11, "#ffffff"); px(5, 8, "#7c8cb4"); px(6, 8, "#7c8cb4");
    rect(8, 6, 4, 2, "#ffc828"); px(8, 6, "#fff4a0");
    // 腕木と揺れるランタン
    rect(11, 9, 7, 1, "#ffc828"); px(12, 10, "#c88810");
    const s = Math.round(Math.sin(f / 48 * Math.PI * 4) * 1.1);
    line(17, 10, 17 + s, 11, "#8c84a0");
    const x = 14 + s;
    layer(() => {
      rect(x + 1, 12, 5, 1, "#6c6488"); rect(x, 13, 7, 1, "#8c84a8");
      rect(x + 1, 14, 5, 5, "#182c78");
      rect(x, 14, 1, 5, "#6c6488"); rect(x + 6, 14, 1, 5, "#4c4468");
      rect(x, 19, 7, 1, "#6c6488"); rect(x + 2, 20, 3, 1, "#ffc828");
    });
    const tall = [3, 4, 3, 2][Math.floor(f / 3) % 4];
    const lean = [0, 1, 0, -1][Math.floor(f / 4) % 4];
    rect(x + 2, 17, 3, 2, "#30a8ff");
    for (let i = 0; i < tall; i++) px(x + 3 + (i > 1 ? lean : 0), 17 - i, i < 2 ? "#e0fcff" : "#58d0ff");
    px(x + 3, 18, "#ffffff");
    const p = f % 16;
    dot(x + (p < 8 ? -1 : 7), 17 - Math.floor((p % 8) / 2), "#58c8ff");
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
return lantern_halberd_polearm_8bit;
},
function(){
const ghost_orchid_bloom_8bit = (() => {
  // 細い根だけで木に宿り浮かぶ純白の幽霊蘭　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [ax, ay] = p[i], [bx, by] = p[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 4, 18, "#8c5834"); rect(3, 3, 1, 18, "#b88050"); rect(6, 3, 1, 18, "#5c3420");
    for (const [x, y] of [[4, 4], [5, 9], [4, 14], [5, 18]]) rect(x, y, 1, 2, "#5c3420");
    // 樹皮を抱く灰緑の気根
    const R = "#9cc898", D = "#648c6c";
    line(2, 7, 7, 10, R); line(7, 10, 10, 11, R); line(7, 13, 2, 17, R); line(3, 13, 7, 12, D);
    line(6, 17, 9, 20, R); line(5, 6, 9, 3, D); line(10, 11, 13, 11, D);
    const y = Math.round(Math.sin(f / 48 * Math.PI * 2));
    const w = Math.round(Math.sin(f / 48 * Math.PI * 4));
    layer(() => {
      poly([[14.5, 2], [17.6, 5], [16, 10], [13, 10], [11.5, 5]].map(([a, b]) => [a, b + y]), "#ffffff");
      poly([[8.5, 6 + w], [14, 8], [14, 12.5]].map(([a, b]) => [a, b + y]), "#ffffff");
      poly([[21.2, 6 + w], [15, 8], [15, 12.5]].map(([a, b]) => [a, b + y]), "#ffffff");
      rect(12, 9 + y, 6, 6, "#ffffff");
      // 蛙の脚のような唇弁
      for (const d of [0, 1]) {
        line(12 + d, 14 + y, 10 + d, 17 + y, "#ffffff"); line(10 + d, 17 + y, 11 + d + w, 19 + y, "#e4eaff");
        line(17 - d, 14 + y, 19 - d, 17 + y, "#ffffff"); line(19 - d, 17 + y, 18 - d - w, 19 + y, "#e4eaff");
      }
    });
    line(14, 4 + y, 14, 8 + y, "#bcccf4"); px(9, 7 + w + y, "#dce4ff"); px(20, 7 + w + y, "#dce4ff");
    line(12, 7 + y, 13, 9 + y, "#8ca0e0"); line(17, 7 + y, 16, 9 + y, "#8ca0e0");
    line(10, 8 + y + w, 13, 10 + y, "#dce4ff"); line(19, 8 + y + w, 16, 10 + y, "#dce4ff");
    px(13, 11 + y, "#78c050"); px(16, 11 + y, "#78c050"); rect(14, 11 + y, 2, 2, "#d8f090");
    px(14, 14 + y, "#bcccf4"); px(15, 14 + y, "#bcccf4");
    const p = f % 24;
    if (p < 9) spark(19, 3, p >= 3 && p < 6 ? 2 : 1, "#88b8ff");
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
return ghost_orchid_bloom_8bit;
},
function(){
const wood_turning_gouge_8bit = (() => {
  // ろくろで木を丸く削る溝付きの挽物ノミ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bar = (u0, u1, half, pick) => {
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x - y, v = x + y - 23;
          if (u < u0 || u > u1 || Math.abs(v) > half(u)) continue;
          px(x, y, pick(u, v));
        }
      }
    };
    bar(-1, 15, u => u > 13 ? 1.2 : 2.2, (u, v) => v < -1 ? "#ffffff" : v > 1 ? "#7c8cb4" : v === 0 && u < 13 ? "#4c587c" : "#ccd8f0");
    layer(() => bar(-16, -5, u => u < -14 ? 2.2 : 4.2 - (u > -8 ? 1 : 0), (u, v) => v < -1 ? "#f0a050" : v > 1 ? "#80401c" : "#bc6c2c"));
    layer(() => bar(-4, -1, () => 3.4, (u, v) => v < -1 ? "#fff8a0" : v > 1 ? "#b07810" : "#ffc830"));
    // 刃先を走る光
    const p = f % 24;
    if (p < 12) {
      const u = p + 2;
      for (let k = 0; k < 2; k++) {
        const x = Math.floor((23 + u + k) / 2), y = x - u - k;
        dot(x, y - 1, "#ffffff"); dot(x, y, "#ffffff");
      }
    }
    if (p >= 11 && p < 20) spark(18, 5, p >= 13 && p < 17 ? 2 : 1, "#a8e8ff");
    // くるりと舞う削りくず
    const curl = (cx, cy) => {
      art(cx, cy, [".aa.", "a..a", "a.ba", ".aa."], { a: "#f4c478", b: "#c88c48" });
    };
    const d = Math.floor((f % 48) / 16);
    curl(15, 12 + d);
    curl(3, 3 + Math.round(Math.sin(f / 48 * Math.PI * 4)));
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
return wood_turning_gouge_8bit;
},
function(){
const plush_hedgehog_ball_8bit = (() => {
  // ころんと丸まるふわふわハリネズミぬいぐるみ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f - 16;
    let sq = 0.25 * Math.sin(f / 16 * Math.PI * 2);
    if (f >= 6 && f < 16) sq = 1.4 * Math.sin((f - 6) / 10 * Math.PI / 2);
    else if (t >= 0 && t < 24) sq = 1.4 * Math.cos(t * Math.PI / 6) * Math.exp(-t / 9);
    const hop = t >= 3 && t < 9 ? 1 : 0;
    const rx = 7.45 + sq * 0.45, ry = 7.4 - sq * 0.7, cy = 19.3 - ry - hop;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = (x - 11.5) / rx, dy = (y - cy) / ry;
        const a = Math.atan2(dy, dx);
        const r = Math.hypot(dx, dy);
        const tip = 1 + 0.12 * (Math.cos(a * 18) > 0 ? 1 : -0.6);
        if (r > tip) continue;
        const fleck = (x * 3 + y * 5) % 7;
        px(x, y, fleck === 0 ? "#f8d8a0" : fleck === 3 ? "#8c5830" : dy > 0.5 ? "#a87040" : "#cc9458");
      }
    }
    const fy = Math.round(cy + 1.4);
    layer(() => {
      oval(11.5, fy + 0.5, 5.5 + sq * 0.3, 4.3 - sq * 0.3, "#ffeccc");
    });
    px(8, fy - 3, "#cc9458"); px(11, fy - 3, "#cc9458"); px(12, fy - 3, "#cc9458"); px(15, fy - 3, "#cc9458");
    const shut = f >= 10 && f < 16;
    for (const x of [8, 14]) {
      if (shut) rect(x, fy, 2, 1, K);
      else { rect(x, fy - 1, 2, 2, K); px(x, fy - 1, "#ffffff"); }
      rect(x === 8 ? 7 : 15, fy + 1, 2, 1, "#ff9cac");
    }
    rect(11, fy + 1, 2, 2, "#f0507c"); px(11, fy + 1, "#ffb0c0");
    layer(() => {
      const by = Math.min(20, Math.round(cy + ry));
      rect(7, by - 1, 3, 2, "#ffc8b0"); rect(14, by - 1, 3, 2, "#ffc8b0");
    });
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
return plush_hedgehog_ball_8bit;
},
function(){
const baseball_pitching_machine_8bit = (() => {
  // 二つの車輪で白球を放つピッチング機械　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    line(9, 13, 4, 20, "#b4c0dc"); line(10, 13, 10, 20, "#7c88a8"); line(11, 13, 15, 20, "#98a4c4");
    rect(3, 20, 3, 1, "#4c4460"); rect(9, 20, 3, 1, "#4c4460"); rect(14, 20, 3, 1, "#4c4460");
    layer(() => {
      rect(3, 7, 10, 7, "#2870e0"); rect(3, 7, 10, 1, "#88c4ff"); rect(3, 13, 10, 1, "#163c98");
      rect(5, 9, 5, 2, "#ffd030"); rect(5, 11, 5, 1, "#c88810");
    });
    const wheel = (cy, dir) => {
      layer(() => oval(14, cy, 3.2, 3.2, "#3c3450"));
      for (let i = 0; i < 3; i++) {
        const a = dir * f / 12 * Math.PI * 2 / 1.5 + i * Math.PI * 2 / 3;
        line(14, cy, 14 + Math.cos(a) * 2.4, cy + Math.sin(a) * 2.4, "#8c84a8");
      }
      px(14, cy, "#ffe060");
    };
    wheel(6, 1);
    wheel(14, -1);
    const ball = (x, y) => layer(() => {
      art(x, y, [".ww.", "rwww", "wwwr", ".ww."], { w: "#ffffff", r: "#e82c40" });
    });
    const p = f % 16;
    if (p < 4) ball(3, 3);
    else {
      const x = Math.min(17, 12 + (p - 4));
      ball(x, 8);
      if (p >= 7 && p < 13) { dot(x - 1, 9, "#ff9838"); dot(x - 1, 11, "#ffc848"); }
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
return baseball_pitching_machine_8bit;
}
]);
