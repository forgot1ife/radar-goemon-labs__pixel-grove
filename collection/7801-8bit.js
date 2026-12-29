window.pixelBatch("7801-8bit",[
function(){
const foursquare_court_bounce_8bit = (() => {
  // 四分割のマスで跳ねる四角ドッジ盤　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 斜め上から見た四色コート
    for (let y = 8; y <= 18; y++) {
      const half = 6 + Math.round((y - 8) * 3 / 10);
      for (let x = 12 - half; x <= 11 + half; x++) {
        const right = x >= 12, low = y >= 14;
        px(x, y, low ? (right ? "#2fae5a" : "#f6c62f") : (right ? "#2a7fe0" : "#b8323f"));
        if (x === 11 || x === 12 || y === 13) px(x, y, "#fff6dc");
      }
    }
    box(3, 19, 18, 2, "#7a5f86");
    box(3, 19, 18, 1, "#b79dc0");
    // 四つのマスを順に跳ねる球
    const spots = [[8, 11], [15, 11], [16, 16], [7, 16]];
    const q = (f + 6) % 48, seg = Math.floor(q / 12), t = (q % 12) / 12;
    const a = spots[seg], b = spots[(seg + 1) % 4];
    const x = Math.round(a[0] + (b[0] - a[0]) * t);
    const ground = Math.round(a[1] + (b[1] - a[1]) * t);
    const y = ground - 2 - Math.round(Math.sin(t * Math.PI) * 4);
    box(x - 1, ground + 1, 3, 1, "#3a2740");
    part(() => {
      if (q % 12 === 0) oval(x, y + 1, 2.6, 1.3, "#f0352f");
      else oval(x, y, 1.9, 1.9, "#f0352f");
      px(x - 1, y - 1, "#ffd5c8");
      px(x + 1, y + 1, "#b3121f");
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
return foursquare_court_bounce_8bit;
},
function(){
const smart_water_leak_sensor_8bit = (() => {
  // 水滴を検知して光る丸い漏水アラーム　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 円盤本体
    oval(11.5, 16, 6.6, 3.2, "#a9b6d4");
    box(5, 13, 14, 3, "#c9d5ec");
    box(5, 13, 2, 3, "#eef4ff");
    box(17, 13, 2, 3, "#8e9abc");
    part(() => {
      oval(11.5, 13, 6.6, 3.2, "#f6f9ff");
      oval(11.5, 13, 4, 1.8, "#cfe0fb");
    });
    px(11, 17, "#38e08a"); px(12, 17, "#38e08a");
    // 上面の水滴ランプ
    const lit = f % 12 < 6;
    part(() => {
      art(8, 4, [
        "...bb...",
        "...bb...",
        "..bbbb..",
        ".bwbbbb.",
        ".wbbbbd.",
        ".bbbbbd.",
        ".bbbbdd.",
        "..bddd.."
      ], lit ? { b: "#35c6ff", w: "#ffffff", d: "#1478d8" } : { b: "#1f8fe8", w: "#c8f2ff", d: "#1055a8" });
    });
    // 広がる波紋
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24;
      const rx = 7.4 + p * 2.1, ry = 4.4 + p * 1.8;
      for (let a = 0; a < 80; a++) {
        const th = a * Math.PI / 40;
        if (Math.sin(th) < -0.35) continue;
        const x = Math.round(11.5 + Math.cos(th) * rx), y = Math.round(15 + Math.sin(th) * ry);
        if (!g[y * S + x] && !g[y * S + x - 1] && !g[y * S + x + 1] && !g[y * S + x - S]) fx(x, y, p < 0.5 ? "#2a8ee8" : "#74c4f4");
      }
    }
    if (lit) { fx(5, 6, "#2a8ee8"); fx(4, 5, "#2a8ee8"); fx(18, 6, "#2a8ee8"); fx(19, 5, "#2a8ee8"); }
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
return smart_water_leak_sensor_8bit;
},
function(){
const brass_pen_nib_holder_8bit = (() => {
  // 斜め軸が美しいカリグラフィーペン軸　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
    // 黒檀の軸
    line(11, 9, 20, 18, "#9a74a4");
    line(10, 9, 20, 19, "#5a3a60");
    line(10, 10, 19, 19, "#3a2442");
    px(20, 20, "#3a2442"); px(19, 20, "#3a2442");
    px(13, 11, "#e4cdea"); px(14, 12, "#e4cdea");
    // 真鍮フランジ
    part(() => {
      line(7, 9, 11, 7, "#e59a22");
      line(8, 10, 12, 8, "#ffc94a");
      line(9, 11, 12, 10, "#a9621c");
      px(8, 9, "#fff2b0");
    });
    // 斜めに付く金のペン先
    part(() => {
      const tx = 4 + sway, ty = 2 - Math.min(0, sway);
      line(tx, ty, 7, 7, "#ffd23f");
      line(tx, ty + 1, 6, 8, "#e59a22");
      line(tx + 1, ty + 1, 8, 7, "#ffd23f");
      box(6, 6, 3, 2, "#ffd23f");
      px(tx, ty, "#fff6c0");
      px(6, 6, K);
      const s = (f % 24) / 3;
      if (s < 4) fx(tx + Math.round((7 - tx) * s / 4) + 1, ty + 1 + Math.round((6 - ty) * s / 4), "#ffffff");
    });
    // 書き出すインクの曲線
    const ink = [[3, 16], [4, 15], [5, 15], [6, 16], [6, 17], [5, 18], [4, 19], [4, 20], [5, 21], [6, 21], [7, 20], [8, 19], [9, 19], [10, 20]];
    const len = Math.min(ink.length, 4 + Math.floor(f / 3));
    for (let i = 0; i < len; i++) fx(ink[i][0], ink[i][1], i === len - 1 ? "#5a7ce8" : "#24357c");
    if (f % 24 < 6) { fx(12, 3, "#e59a22"); fx(11, 3, "#ffc94a"); fx(13, 3, "#ffc94a"); fx(12, 2, "#ffc94a"); fx(12, 4, "#ffc94a"); }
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
return brass_pen_nib_holder_8bit;
},
function(){
const rolling_library_ladder_8bit = (() => {
  // レールを滑る真鍮フック付きの書棚梯子　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const dx = Math.round(Math.sin(f * Math.PI / 24) * 3);
    // 上部の真鍮レール
    box(3, 5, 18, 2, "#e8a92c");
    box(3, 5, 18, 1, "#ffe27a");
    box(3, 4, 1, 4, "#a96a1c"); box(20, 4, 1, 4, "#a96a1c");
    // はしご本体
    part(() => {
      for (let y = 6; y <= 19; y++) {
        const w = Math.round((y - 6) / 7);
        box(8 + dx - w, y, 2, 1, "#c97a34");
        box(14 + dx + w, y, 2, 1, "#a55a28");
        px(8 + dx - w, y, "#f0a95a");
      }
      for (let y = 8; y <= 17; y += 3) {
        const w = Math.round((y - 6) / 7);
        box(10 + dx - w, y, 4 + w * 2, 1, "#f0b566");
      }
    });
    // レールに掛かる曲線フック
    part(() => {
      for (const x of [8 + dx, 14 + dx]) {
        box(x, 3, 2, 1, "#ffe27a");
        px(x - 1, 4, "#ffc94a");
        box(x + 1, 4, 1, 4, "#e8a92c");
      }
    });
    // 下端の滑車
    part(() => {
      for (const x of [6 + dx, 16 + dx]) {
        box(x, 20, 2, 2, "#8d93ad");
        px(x + (f % 4 < 2 ? 0 : 1), 20 + (f % 4 === 1 || f % 4 === 2 ? 1 : 0), "#eef2ff");
      }
    });
    const move = Math.cos(f * Math.PI / 24);
    if (Math.abs(move) > 0.7) {
      const x = move > 0 ? 3 : 20;
      fx(x, 13, "#8d93ad"); fx(x, 16, "#8d93ad");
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
return rolling_library_ladder_8bit;
},
function(){
const marine_epirb_beacon_8bit = (() => {
  // 海上で赤灯を点滅させる黄色い救難発信機　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const flash = f % 12 < 5, red = f % 24 < 12;
    // 白いアンテナ
    line(17, 4, 17, 12, "#f4f6ff");
    px(17, 3, "#ff5a48");
    box(15, 12, 3, 2, "#8c93ae");
    // 黄色い浮力ボディ
    part(() => {
      box(8, 9, 7, 3, "#ffd21f");
      box(6, 12, 11, 7, "#ffd21f");
      box(6, 12, 2, 7, "#fff07a");
      box(15, 12, 2, 7, "#e09a12");
      box(8, 9, 1, 3, "#fff07a");
      box(6, 14, 11, 2, "#ffffff");
      box(15, 14, 2, 2, "#c3cadd");
      box(10, 17, 3, 1, "#c4382c");
      px(11, 16, "#c4382c"); px(11, 18, "#c4382c");
    });
    // 頂上のストロボ灯
    part(() => {
      box(8, 8, 7, 1, "#59607c");
      box(9, 5, 5, 3, flash ? (red ? "#ff3b35" : "#ffffff") : "#a8dcf0");
      box(10, 4, 3, 1, flash ? (red ? "#ff8a70" : "#fff4b0") : "#d8f4ff");
      px(10, 5, "#ffffff");
    });
    // 放つ光の波紋
    if (flash) {
      const c = red ? "#f0303c" : "#f7a81c";
      const r = f % 12 < 2 ? 0 : 1;
      for (const s of [-1, 1]) {
        const x = 11 + s * (4 + r);
        fx(x, 5, c); fx(x, 6, c);
        fx(x + s * 2, 4, c); fx(x + s * 2, 5, c); fx(x + s * 2, 6, c); fx(x + s * 2, 7, c);
      }
      fx(11, 2, c); fx(8 - r, 2, c); fx(14 + r, 2, c);
    }
    // 波間
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const top = 19 + Math.round(Math.sin((x + f / 3) * Math.PI / 4) * 0.6);
        box(x, top, 1, 22 - top, "#2e8ee0");
        px(x, top, (x + Math.floor(f / 3)) % 8 < 3 ? "#e4fbff" : "#7fd4f8");
      }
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
return marine_epirb_beacon_8bit;
},
function(){
const ciliate_stentor_trumpet_8bit = (() => {
  // ラッパ型で繊毛が回る微生物ラッパムシ　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sw = Math.sin(f * Math.PI / 24);
    // ラッパ型の胴と付着部
    for (let y = 7; y <= 20; y++) {
      const t = (y - 7) / 13;
      const half = Math.max(1, Math.round(6.5 * (1 - t) ** 1.7 + 1));
      const c = Math.round(11.5 - 0.5 + sw * t * t * 1.6 + t * 1.5);
      for (let x = c - half + 1; x <= c + half; x++) {
        const rel = (x - c + half - 1) / (half * 2 - 1 || 1);
        px(x, y, rel < 0.22 ? "#b4f4da" : rel > 0.72 ? "#178a86" : "#43cdb0");
      }
    }
    box(11 + Math.round(sw * 1.6), 21, 4, 1, "#178a86");
    // 数珠状の核
    px(12, 11, "#8a4fc8"); px(12, 12, "#c58cf4");
    px(13 + Math.round(sw * 0.4), 14, "#8a4fc8"); px(13 + Math.round(sw * 0.7), 16, "#8a4fc8");
    px(10, 10, "#eafff4");
    // 広い口縁
    part(() => {
      oval(11.5, 6.5, 7.6, 2.8, "#5fe0c0");
      oval(11.5, 6.5, 5.4, 1.6, "#0f5f6c");
      box(9, 7, 6, 1, "#168089");
      px(6, 5, "#d8fff0"); px(7, 5, "#d8fff0");
    });
    // くるくる波打つ繊毛
    const phase = Math.floor(f / 3) % 4;
    for (let i = 0; i < 20; i++) {
      if ((i + phase) % 4 > 1) continue;
      const th = i * Math.PI / 10;
      const x = 11.5 + Math.cos(th) * 9, y = 6.5 + Math.sin(th) * 4.2;
      if (y > 9) continue;
      fx(x, y, (i + phase) % 4 === 0 ? "#0f6f78" : "#2fb8a0");
    }
    // 引き寄せる水の渦
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const th = p * Math.PI * 4 + k * Math.PI;
      const r = (1 - p) * 4 + 1;
      const side = k ? 1 : -1;
      const x = Math.round(11.5 + side * (7 - p * 5) + Math.cos(th) * r * 0.4);
      const y = Math.round(3 + p * 3 + Math.sin(th) * 0.8);
      fx(x, y, "#3a9be0");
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
return ciliate_stentor_trumpet_8bit;
},
function(){
const key_finder_tray_leather_8bit = (() => {
  // 玄関で鍵と小銭を受ける四隅留めの革トレイ　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 立ち上がった縁を四隅で留めた浅い革トレイ
    for (let y = 5; y <= 18; y++) {
      const half = 7 + Math.round((y - 5) * 2 / 13);
      box(12 - half, y, half * 2, 1, "#e09a52");
    }
    box(3, 19, 18, 2, "#8a4a22");
    box(3, 19, 18, 1, "#b86c34");
    // 一段深い底面
    for (let y = 7; y <= 16; y++) box(6, y, 12, 1, y === 7 ? "#3c1c14" : "#6e3820");
    // 縁のステッチ
    for (let x = 8; x <= 15; x += 2) { px(x, 6, "#ffe6b0"); px(x, 18, "#ffe6b0"); }
    for (let y = 9; y <= 15; y += 2) { px(4, y, "#ffe6b0"); px(19, y, "#ffe6b0"); }
    // 真鍮スナップ
    for (const [x, y] of [[5, 5], [17, 5], [3, 17], [19, 17]]) {
      box(x, y, 2, 2, "#ffcf45");
      px(x, y, "#fff6c0");
      px(x + 1, y + 1, "#a96a1c");
    }
    // 小銭
    part(() => {
      oval(15, 14.5, 1.8, 1.4, "#cfd8ea");
      px(14, 14, "#ffffff");
    });
    // 斜めに置いた金の鍵
    part(() => {
      oval(9, 10, 2.4, 2.4, "#ffcf3a");
      px(9, 10, "#6e3820");
      px(8, 9, "#fff9d0");
      line(11, 11, 15, 11, "#ffe982");
      line(11, 12, 15, 12, "#e59a22");
      px(14, 13, "#ffcf3a"); px(16, 11, "#ffcf3a"); px(16, 12, "#e59a22"); px(16, 13, "#e59a22");
    });
    // 鍵のきらめき
    const t = f % 24;
    if (t < 8) fx(8 + t, 11, "#ffffff");
    if (t >= 9 && t < 17) {
      fx(16, 9, "#ffffff");
      if (t >= 11 && t < 15) { fx(15, 9, "#fff6a8"); fx(17, 9, "#fff6a8"); fx(16, 8, "#fff6a8"); fx(16, 10, "#fff6a8"); }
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
return key_finder_tray_leather_8bit;
},
function(){
const fx_emerald_bamboo_slash_8bit = (() => {
  // 青竹の葉が舞い散る鋭い一閃の翠斬撃軌跡　12fps・48コマ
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
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 14) % 48;
    const head = Math.min(1, t / 10), tail = Math.max(0, (t - 28) / 20);
    // 水平に走る翠の一閃
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const u = (x - 3) / 17;
        if (u > head || u < tail * 0.85) continue;
        const y = Math.round(14 - u * 4);
        const w = Math.sin(Math.min(1, u * 0.85 + 0.08) * Math.PI);
        px(x, y, w > 0.45 ? "#ffffff" : "#b8ffd8");
        if (w > 0.3) { px(x, y - 1, "#3fe08a"); px(x, y + 1, "#12a862"); }
        if (w > 0.8) { px(x, y + 2, "#08784c"); px(x, y - 1, "#c8ffe0"); px(x, y - 2, "#2fcf7c"); }
      }
    });
    // 舞い散る竹の葉
    const poses = [
      ["....ll", "..llmm", "llmm..", "mm...."],
      ["llll..", "lmmmml", "..mmmm"],
      ["ll....", "mmll..", "..mmll", "....mm"],
      ["..llll", "lmmmml", "mmmm.."]
    ];
    const pal = { l: "#8fe04a", m: "#2f9a3c" };
    const leaves = [[3, 4, 0], [13, 3, 1], [6, 16, 2], [14, 15, 3]];
    leaves.forEach(([x, y, k], i) => {
      const p = f * Math.PI / 24 + i * 1.7;
      const pose = (k + Math.floor(f / 6)) % 4;
      part(() => art(x + Math.round(Math.sin(p) * 1.2), y + Math.round(Math.cos(p) * 1.2), poses[pose], pal));
    });
    if (t >= 8 && t < 22) {
      const x = 20, y = 8;
      fx(x, y, "#ffffff"); fx(x - 1, y, "#20c878"); fx(x + 1, y, "#20c878"); fx(x, y - 1, "#20c878"); fx(x, y + 1, "#20c878");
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
return fx_emerald_bamboo_slash_8bit;
},
function(){
const person_weather_observer_8bit = (() => {
  // 百葉箱の前で風速計を掲げる気象観測員　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 百葉箱
    part(() => {
      box(3, 11, 6, 6, "#f4f6ff");
      box(4, 12, 4, 1, "#8f9cc4"); box(4, 14, 4, 1, "#8f9cc4");
      box(3, 10, 6, 1, "#c6cfe6");
      box(4, 9, 4, 1, "#ffffff");
      box(3, 17, 1, 4, "#c6cfe6");
      box(8, 17, 1, 4, "#97a5c8");
    });
    // 雨合羽の胴と長靴
    part(() => {
      box(11, 15, 6, 4, "#ffd022");
      box(10, 17, 8, 2, "#ffd022");
      box(11, 15, 1, 4, "#fff07a");
      box(16, 15, 1, 4, "#e0961a");
      box(13, 16, 1, 3, "#c97f12");
    });
    part(() => { box(11, 20, 2, 1, "#2f7ac8"); box(15, 20, 2, 1, "#2f7ac8"); });
    // 見上げる顔と帽子
    part(() => {
      box(10, 11, 7, 3, "#ffcfa8");
      box(10, 11, 1, 3, "#8a4a2c");
      px(13, 11, "#251728"); px(16, 11, "#251728");
      px(12, 12, "#ff8f88");
      px(15, 13, "#c0483c");
    });
    part(() => {
      box(11, 8, 5, 1, "#fff07a");
      box(10, 9, 7, 1, "#ffd022");
      box(9, 10, 9, 1, "#e0961a");
    });
    // 掲げた腕と支柱
    part(() => {
      line(16, 15, 18, 12, "#ffd022");
      line(17, 16, 19, 13, "#e0961a");
      box(18, 10, 2, 2, "#ffcfa8");
    });
    line(18, 6, 18, 9, "#6c7494");
    // くるくる回る三杯風速計
    for (let i = 0; i < 3; i++) {
      const th = f * Math.PI / 6 + i * Math.PI * 2 / 3;
      const x = Math.round(17.5 + Math.cos(th) * 2), y = Math.round(5 + Math.sin(th) * 1.4);
      line(18, 5, x, y, "#6c7494");
      box(x, y - 1, 2, 2, Math.sin(th) > 0 ? "#f2423c" : "#c0283a");
      px(x, y - 1, "#ff9a86");
    }
    // 風
    for (let k = 0; k < 2; k++) {
      const x = 3 + (Math.floor(f / 2) + k * 4) % 8;
      const y = 3 + k * 3;
      fx(x, y, "#3a90dc"); fx(x + 1, y, "#3a90dc"); fx(x + 2, y, "#8cc8f4");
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
return person_weather_observer_8bit;
},
function(){
const pedestrian_bollard_retract_8bit = (() => {
  // 地面から上下して道を塞ぐ電動昇降ポール　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 地面の円形金属枠
    oval(11.5, 19, 8.6, 2.7, "#8f8aa8");
    oval(11.5, 18.6, 7, 1.8, "#d2d6ea");
    oval(11.5, 18.6, 5, 1.2, "#453a58");
    // せり上がるポール
    let h;
    if (f < 14) h = 13;
    else if (f < 24) h = 13 - (f - 13);
    else if (f < 32) h = 3;
    else if (f < 42) h = 3 + (f - 31);
    else h = 13;
    const top = 18 - h;
    const lamp = f % 8 < 4;
    part(() => {
      for (let y = top + 1; y <= 18; y++) {
        box(8, y, 8, 1, "#cdd4ea");
        px(9, y, "#ffffff"); px(10, y, "#eef3ff");
        px(14, y, "#8d97b8"); px(15, y, "#6f789c");
      }
      box(9, 19, 6, 1, "#8d97b8");
      if (h > 7) {
        for (let x = 8; x <= 15; x++) {
          px(x, top + 4, (x % 4 < 2) ? "#ffcd25" : "#3a3048");
          px(x, top + 5, ((x + 1) % 4 < 2) ? "#ffcd25" : "#3a3048");
        }
      }
      // 赤い発光リングと頂部
      box(8, top + 1, 8, 2, lamp ? "#ff3b35" : "#a8202e");
      box(9, top + 1, 2, 1, lamp ? "#ffd0c0" : "#e05a58");
      box(9, top, 6, 1, "#eef3ff");
    });
    if (lamp) {
      fx(6, top + 1, "#ff3b35"); fx(5, top + 1, "#ff3b35"); fx(17, top + 1, "#ff3b35"); fx(18, top + 1, "#ff3b35");
      fx(6, top - 1, "#ff3b35"); fx(17, top - 1, "#ff3b35");
    }
    if ((f >= 32 && f < 42) || (f >= 14 && f < 24)) {
      const up = f >= 32;
      for (const x of [4, 19]) {
        const y = 12;
        fx(x, y + (up ? 0 : 3), "#f09a10"); fx(x, y + 1, "#f09a10"); fx(x, y + 2, "#f09a10");
        fx(x - 1, y + (up ? 1 : 2), "#f09a10"); fx(x + 1, y + (up ? 1 : 2), "#f09a10");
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
return pedestrian_bollard_retract_8bit;
}
]);
