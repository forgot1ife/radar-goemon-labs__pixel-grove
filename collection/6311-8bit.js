window.pixelBatch("6311-8bit",[
function(){
const crystal_stepping_tile_8bit = (() => {
  // 水晶の浮遊踏み石　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    const b = Math.round(wave(f, 48));
    poly([[2.5, 9.5 + b], [21.5, 9.5 + b], [15, 16 + b], [11.5, 19.4 + b], [8, 16 + b]], "#2a86d8");
    poly([[2.5, 9.5 + b], [8, 12 + b], [11.5, 19.4 + b], [8, 16 + b]], "#58c4f4");
    poly([[15, 12 + b], [21.5, 9.5 + b], [15, 16 + b], [11.5, 19.4 + b]], "#175aa8");
    poly([[2.5, 9.5 + b], [7, 5.6 + b], [16, 5.6 + b], [21.5, 9.5 + b], [16, 13.4 + b], [7, 13.4 + b]], "#a8ecff");
    poly([[5.5, 9.5 + b], [8.5, 7.4 + b], [14.5, 7.4 + b], [18, 9.5 + b], [14.5, 11.8 + b], [8.5, 11.8 + b]], "#d8faff");
    line(7, 13 + b, 16, 13 + b, "#ffffff");
    const t = f % 24;
    const x = 6 + Math.floor(t / 2);
    line(x, 11 + b, x + 3, 8 + b, "#ffffff");
    px(11, 15 + b + Math.floor(t / 8), "#e8ffff"); px(11, 16 + b + Math.floor(t / 8), "#8ee8ff");
    const w = 3 - b;
    for (let i = 12 - w; i < 12 + w; i++) dot(i, 21, "#7e8cb8");
    if (t < 12) spark(19, 4, "#1c9ce0"); else spark(4, 16, "#1c9ce0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crystal_stepping_tile_8bit;
},
function(){
const pleated_tartan_cape_8bit = (() => {
  // 格子柄のショートケープ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    const hem = x => 18 + Math.round(wave(f, 24, -x * 0.75));
    for (let x = 3; x <= 20; x++) {
      const d = Math.abs(x - 11.5);
      const top = d < 4 ? 6 : Math.round(6 + (d - 4) * 1.1);
      const bot = hem(x);
      for (let y = top; y <= bot; y++) {
        const u = Math.round((x - 11.5) * 14 / (8 + (y - 6) * 0.55) + 20);
        const v = u % 6 < 2, h = (y === 10 || y === 11 || y === 15);
        let c = v && h ? "#f03a44" : v || h ? "#b02434" : "#17734a";
        if (u % 6 === 4 || y === 13) c = "#0e4a34";
        px(x, y, c);
      }
      px(x, bot - 1, "#ffd34a");
      if (Math.sin(x * 0.75 - f * Math.PI / 12) > 0.6) px(x, bot - 2, "#3caa6c");
    }
    rect(8, 3, 8, 3, "#17734a"); rect(8, 3, 8, 1, "#3caa6c"); rect(10, 5, 4, 2, "#0a2e22"); px(11, 7, "#0a2e22"); px(12, 7, "#0a2e22");
    rect(7, 7, 2, 2, "#ffd34a"); rect(15, 7, 2, 2, "#ffd34a"); px(7, 7, "#fff6b8"); px(15, 7, "#fff6b8");
    line(9, 8, 14, 8, "#d99a14");
    if (f % 24 < 8) spark(f < 24 ? 7 : 16, 7, "#fff4a0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pleated_tartan_cape_8bit;
},
function(){
const iced_hojicha_latte_8bit = (() => {
  // 二層の冷たいほうじ茶ラテ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    line(15, 3, 13, 8, "#e8323f"); line(16, 3, 14, 8, "#ff8a80");
    poly([[5.6, 6], [18.4, 6], [16.6, 20.6], [7.4, 20.6]], "#e4f6ff");
    poly([[6.6, 8.6], [17.4, 8.6], [16.6, 14], [7.4, 14]], "#a8541c");
    poly([[7.4, 14], [16.6, 14], [15.8, 19.6], [8.2, 19.6]], "#fff0d4");
    for (let x = 8; x <= 15; x++) { px(x, 13 + ((x + Math.floor(f / 6)) % 3 === 0 ? 1 : 0), "#d89458"); px(x, 14, (x + Math.floor(f / 6)) % 2 ? "#d89458" : "#fff0d4"); }
    rect(7, 9, 1, 4, "#7a3610"); rect(15, 14, 1, 5, "#e8c8a0"); rect(16, 9, 1, 5, "#7a3610");
    const a = Math.round(wave(f, 24)), b = Math.round(wave(f, 24, 3.1));
    const ice = (x, y) => { rect(x, y, 4, 3, "#bfe8fa"); rect(x, y, 4, 1, "#ffffff"); px(x, y + 1, "#ffffff"); px(x + 2, y + 1, "#dca870"); px(x + 3, y + 2, "#78a8c8"); };
    ice(8, 8 + a); ice(12, 10 + b);
    rect(6, 6, 12, 1, "#ffffff"); rect(6, 7, 12, 1, "#9ac4e0");
    line(8, 15, 9, 18, "#ffffff");
    const d = Math.floor(f / 4) % 12;
    px(15, 8 + d, "#ffffff"); px(15, 9 + d, "#8ed8ff");
    if (f % 48 < 10) spark(4, 9, "#2aa0e0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return iced_hojicha_latte_8bit;
},
function(){
const clockwork_tin_whale_8bit = (() => {
  // ぜんまい仕掛けのブリキ鯨　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    const t = Math.round(wave(f, 24) * 1.6);
    poly([[14, 13], [18, 11 + t], [20, 12 + t], [18, 15 + t * 0.5], [14, 17]], "#2474d0");
    poly([[17, 12 + t], [17.6, 6.6 + t], [20, 9.6 + t], [21.6, 8 + t], [21.6, 12 + t], [19.6, 14 + t]], "#3a98ec");
    ell(9.5, 14.5, 7.4, 5.6, "#3a98ec");
    ell(8.5, 12.5, 5, 2.8, "#62bcfc");
    for (let y = 16; y <= 20; y++) for (let x = 3; x <= 16; x++) if (Math.pow((x - 9.5) / 7.4, 2) + Math.pow((y - 14.5) / 5.6, 2) <= 1) px(x, y, y === 16 ? "#ffffff" : x % 3 ? "#ffeec0" : "#dcae60");
    rect(5, 11, 3, 1, "#d0f0ff"); px(4, 12, "#d0f0ff");
    rect(5, 13, 2, 3, "#ffffff"); rect(5, 14, 2, 2, "#141030"); px(5, 14, "#ffffff");
    px(7, 16, "#ff8a98"); line(3, 17, 6, 17, "#1a4a90");
    rect(11, 15, 3, 2, "#1c62b4");
    px(10, 10, "#1a4a90"); px(14, 14, "#d8f0ff");
    rect(10, 6, 2, 4, "#d99a14"); px(10, 6, "#ffe27a");
    const w = [4, 3, 1, 3][Math.floor(f / 3) % 4];
    const wing = (x) => { rect(x, 3, w, 4, "#e8323f"); rect(x, 3, w, 1, "#ff8a80"); if (w > 2) rect(x + 1, 4, w - 2, 2, "#7a1020"); };
    wing(10 - w); wing(12);
    rect(10, 4, 2, 2, "#e8323f");
    if (f % 24 < 8) { dot(3, 7, "#3ab4f0"); dot(4, 8, "#3ab4f0"); dot(2, 9, "#3ab4f0"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return clockwork_tin_whale_8bit;
},
function(){
const archery_quiver_stand_8bit = (() => {
  // 競技アーチェリーの矢立て　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    const s = Math.round(wave(f, 48) * 0.9), s2 = Math.round(wave(f, 48, 1.8) * 0.9);
    const arrow = (bx, tx, ty, c, l) => {
      line(bx, 12, tx, ty + 3, "#d8c8a8");
      rect(tx - 1, ty, 3, 3, c); px(tx - 1, ty, l); px(tx, ty + 1, "#ffffff"); px(tx, ty + 3, "#ffd34a");
    };
    arrow(9, 5 + s, 4, "#e8323f", "#ff9a90");
    arrow(14, 18 + s2, 4, "#18a878", "#80f0c0");
    arrow(11, 9 + s2, 3, "#ffc414", "#fff29a");
    arrow(12, 14 + s, 3, "#f07018", "#ffc080");
    line(8, 18, 5, 21, "#5a5470"); line(15, 18, 18, 21, "#3a3450");
    poly([[6.6, 11], [17.4, 11], [15.4, 20.4], [8.6, 20.4]], "#1e6ce0");
    rect(8, 13, 2, 6, "#5ab4ff"); rect(15, 13, 1, 6, "#10439c");
    rect(8, 15, 8, 2, "#ffffff"); rect(14, 15, 2, 2, "#b8c8e8");
    rect(6, 11, 12, 2, "#163c84"); rect(6, 11, 12, 1, "#78c8ff");
    px(11, 18, "#ffd34a"); px(12, 18, "#ffd34a"); px(11, 19, "#d99a14");
    line(19, 14, 19, 18, "#c8d0e0"); px(19, 19, "#ffd34a"); px(19, 20, "#ffd34a"); px(18, 19, "#ffe88a"); px(20, 19, "#d99a14");
    if (f % 24 < 9) spark(20, 18, "#e8a200");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return archery_quiver_stand_8bit;
},
function(){
const amber_glass_suncatcher_8bit = (() => {
  // 琥珀ガラスの窓飾り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ring(cx, cy, r, inner, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r && d >= inner) px(x, y, c);
    }
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    rect(10, 2, 4, 1, "#ffd34a"); px(10, 3, "#ffd34a"); px(13, 3, "#c88a16");
    ring(11.5, 9, 6, 4.7, "#f0b41e");
    for (const [x, y] of [[7, 6], [8, 5], [9, 4], [6, 7], [6, 8]]) px(x, y, "#fff09a");
    for (const [x, y] of [[16, 12], [15, 13], [14, 14]]) px(x, y, "#a86a0c");
    const hw = 0.8 + Math.abs(Math.cos(f * Math.PI / 24)) * 2.2;
    const L = 11.5 - hw, R = 11.5 + hw;
    poly([[11.5, 5.6], [R, 9], [11.5, 12.6], [L, 9]], "#ff9c14");
    poly([[11.5, 5.6], [L, 9], [11.5, 9]], "#ffd45a");
    poly([[11.5, 9], [R, 9], [11.5, 12.6]], "#c85a06");
    line(11.5, 6, 11.5, 12, "#ffe9a0");
    px(10, 7, "#ffffff");
    for (const [x, y, k] of [[5, 16, -1], [11, 17, 0], [17, 16, 1]]) {
      const dx = Math.round(wave(f, 24, k * 1.3));
      line(x + (k ? -k : 0), y - (k ? 3 : 2), x + dx, y, "#c88a16");
      rect(x + dx, y, 2, 3, "#ffa81c"); px(x + dx, y, "#fff0b0"); px(x + dx + 1, y + 2, "#c85a06");
    }
    const p = Math.floor(f / 12);
    const pos = [[4, 4], [19, 5], [3, 12], [20, 12]][p];
    if (f % 12 < 9) spark(pos[0], pos[1], "#e89000");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amber_glass_suncatcher_8bit;
},
function(){
const ceramic_ocarina_bird_8bit = (() => {
  // 小鳥形の陶器オカリナ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    poly([[2.5, 9], [8, 13], [8, 18], [3, 13.5]], "#2474c8");
    line(3, 10, 7, 14, "#9ce0ff");
    ell(10.5, 15.5, 7, 4.8, "#4cb8f0");
    for (let y = 17; y <= 20; y++) for (let x = 4; x <= 17; x++) if (((x - 10.5) / 7) ** 2 + ((y - 15.5) / 4.8) ** 2 <= 1) px(x, y, y === 20 ? "#d8b888" : "#fff0d0");
    ell(15, 10.5, 4.3, 4.1, "#68ccfc");
    px(14, 6, "#2474c8"); px(13, 5, "#2474c8"); px(15, 5, "#4cb8f0");
    line(12, 13, 17, 14, "#2474c8");
    rect(13, 8, 3, 1, "#e0f8ff"); px(12, 9, "#e0f8ff"); rect(6, 12, 3, 1, "#e0f8ff");
    rect(16, 9, 2, 3, "#141030"); px(16, 9, "#ffffff"); px(15, 12, "#ff8a98"); px(14, 12, "#ff8a98");
    rect(19, 10, 2, 3, "#ffb818"); px(21, 11, "#d07808"); px(19, 10, "#ffe27a");
    for (const [x, y] of [[6, 14], [9, 15], [12, 16]]) { rect(x, y, 2, 2, "#122650"); px(x + 1, y + 2, "#c8f0ff"); }
    rect(8, 20, 2, 1, "#d07808"); rect(13, 20, 2, 1, "#d07808");
    const note = (x, ph, c) => {
      const p = (f + ph) % 48;
      if (p > 38) return;
      const y = 7 - Math.floor(p / 10), dx = Math.round(wave(p, 16));
      dot(x + dx, y, c); dot(x + dx - 1, y, c); dot(x + dx, y - 1, c); dot(x + dx, y - 2, c); dot(x + dx + 1, y - 2, c);
    };
    note(5, 0, "#e8388c"); note(9, 24, "#e89800");
    if (f % 24 < 10) spark(20, 5, "#28a8e8"); else dot(20, 5, "#28a8e8");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ceramic_ocarina_bird_8bit;
},
function(){
const raw_indigo_leaves_8bit = (() => {
  // 摘みたての藍の生葉束　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    const s = Math.round(wave(f, 48));
    const leaf = (tx, ty, w, c, l, v) => {
      const bx = 11.5, by = 16, dx = tx - bx, dy = ty - by, n = Math.hypot(dx, dy), ox = -dy / n * w, oy = dx / n * w;
      const mx = bx + dx * 0.55, my = by + dy * 0.55;
      poly([[bx, by], [mx + ox, my + oy], [tx, ty], [mx - ox, my - oy]], c);
      poly([[bx, by], [mx + ox, my + oy], [tx, ty]], l);
      line(bx, by - 1, bx + dx * 0.8, by + dy * 0.8, v);
    };
    leaf(3 + s, 9, 3, "#0f5458", "#1c7c74", "#6cc8b4");
    leaf(20 + s, 9, 3, "#0c4450", "#176468", "#4cac9c");
    leaf(6 + s, 3, 3, "#17706a", "#2a9c88", "#90e4c4");
    leaf(17 + s, 3, 3, "#135c60", "#20847a", "#70ccb4");
    leaf(11.5 + s, 1.8, 3.2, "#1e847a", "#38b498", "#c4fce0");
    rect(10, 18, 1, 4, "#2a8c5c"); rect(12, 18, 1, 4, "#1c6c48"); px(9, 20, "#2a8c5c"); px(13, 21, "#1c6c48");
    rect(8, 16, 8, 2, "#e0ac60"); rect(8, 16, 8, 1, "#ffe0a0"); px(10, 17, "#8a5a24"); px(13, 16, "#8a5a24");
    px(15, 18, "#e0ac60"); px(16, 19, "#b88040"); px(15, 19, "#e0ac60");
    const p = f % 48, y = p < 24 ? 11 : 11 + Math.floor((p - 24) / 3);
    if (y < 19) {
      dot(20, y, "#2848d8"); dot(20, y + 1, "#2848d8"); dot(19, y + 1, "#8cb0ff"); dot(20, y + 2, "#182c90"); dot(19, y + 2, "#2848d8");
    }
    if (p < 12) spark(3, 4, "#3870e8");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return raw_indigo_leaves_8bit;
},
function(){
const copper_tea_canister_8bit = (() => {
  // 鎚目模様の銅製茶筒　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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

  function scene(f) {
    const lift = Math.round(Math.max(0, Math.min(1, (f - 4) / 10, (44 - f) / 10)) * 4);
    rect(6, 11, 12, 9, "#c8622c"); rect(7, 20, 10, 1, "#8a361c");
    rect(7, 11, 2, 9, "#ffae70"); px(8, 12, "#ffe0c0"); px(8, 13, "#ffe0c0");
    rect(14, 11, 2, 9, "#a84420"); rect(16, 11, 2, 9, "#7c2c18");
    for (const [x, y] of [[10, 13], [12, 15], [10, 17], [13, 12], [13, 18], [15, 14], [11, 19], [15, 17]]) { px(x, y, "#ffa060"); px(x + 1, y + 1, "#8a361c"); }
    rect(6, 19, 12, 1, "#e8844c");
    rect(7, 10, 10, 1, "#f0d0a8");
    if (lift > 0) {
      rect(8, 11 - lift, 8, lift, "#d8a878");
      rect(8, 10, 8, 1, "#3c8c28");
      for (let x = 8; x < 16; x += 2) px(x, 10, "#a4e048");
    }
    const t = 7 - lift;
    rect(6, t, 12, 3, "#d87038"); rect(6, t, 12, 1, "#ffc890"); rect(7, t + 1, 2, 2, "#ffb880"); rect(14, t + 1, 4, 2, "#94381c");
    rect(10, t - 1, 4, 1, "#ffd34a");
    if (lift >= 2) {
      for (let k = 0; k < 6; k++) {
        if ((k + 48 - Math.floor(f / 2)) % 6 > 3) continue;
        const y = 10 - k;
        dot(5 - (k > 2 ? 1 : 0) + Math.round(wave(f, 16, k)), y, "#6cbc34");
        dot(19 + (k > 2 ? 1 : 0) - Math.round(wave(f, 16, k + 2)), y - 1, "#94d44c");
      }
    }
    if (f >= 44 || f < 4) spark(5, 8, "#e88820");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return copper_tea_canister_8bit;
},
function(){
const prism_star_burst_8bit = (() => {
  // 七色星の炸裂エフェクト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const p = (f + 10) % 24;
    const g = p < 8 ? 0.55 + p / 18 : p < 16 ? 1 : 1 - (p - 16) / 18;
    const n = Math.round(8 * g);
    const beam = (ux, uy, c, l) => {
      for (let i = 2; i <= n; i++) {
        const x = (ux ? 11.5 + ux * i : 11) , y = (uy ? 11.5 + uy * i : 11);
        px(x, y, i < 4 ? l : c);
        if (i <= n - 3) { if (ux) px(x, y + 1, c); else px(x + 1, y, c); }
      }
    };
    beam(0, -1, "#ff2c48", "#ffa8b0"); beam(1, 0, "#ffc414", "#ffee90"); beam(0, 1, "#1c8cff", "#a0d8ff"); beam(-1, 0, "#ff48c0", "#ffb4e8");
    const cols = ["#ff7c18", "#14b860", "#10a8e0", "#9040f0"];
    [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([ux, uy], i) => {
      for (let k = 3; k <= Math.round(6 * g); k++) dot(11.5 + ux * (k - 0.1), 11.5 + uy * (k - 0.1), cols[i]);
    });
    ell(11.5, 11.5, 2.8, 2.8, "#fff29a");
    rect(11, 10, 2, 4, "#ffffff"); rect(10, 11, 4, 2, "#ffffff");
    if (p < 6) { px(10, 10, "#ffffff"); px(13, 10, "#ffffff"); px(10, 13, "#ffffff"); px(13, 13, "#ffffff"); }
    const r = 5 + p * 0.19;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8 + (f < 24 ? 0 : 0.18);
      const x = 11.5 + Math.cos(a) * r * 1.05, y = 11.5 + Math.sin(a) * r * 1.05;
      const c = [cols[0], cols[1], cols[2], cols[3], "#ff2c48", "#e89800", "#1c8cff", "#ff48c0"][i];
      if (p > 2) dot(x, y, c);
      if (p > 4 && p < 17) dot(x - Math.cos(a), y - Math.sin(a), c);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return prism_star_burst_8bit;
}
]);
