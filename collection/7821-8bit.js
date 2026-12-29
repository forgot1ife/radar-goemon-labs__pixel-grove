window.pixelBatch("7821-8bit",[
function(){
const aircraft_black_box_8bit = (() => {
  // 海中でも目立つ鮮やかな橙の飛行記録装置　12fps・48コマ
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
    // 橙の装置箱(上面・正面・側面)
    for (let i = 0; i < 4; i++) box(7 - i, 7 + i, 11, 1, "#ffb04a");
    for (let i = 0; i < 4; i++) box(14 + i, 10 - i + 1, 1, 9, "#c8440c");
    part(() => {
      box(3, 11, 11, 10, "#ff7214");
      box(3, 11, 11, 1, "#ffd08a");
      box(3, 12, 1, 9, "#ff9a3c");
      box(6, 11, 3, 10, "#ffffff");
      box(8, 12, 1, 9, "#c8d0e8");
      px(4, 13, "#ffe0b0"); px(12, 13, "#ffe0b0"); px(4, 19, "#ffe0b0");
    });
    for (let i = 0; i < 4; i++) { box(9 - i, 7 + i, 3, 1, "#ffffff"); }
    // 上の記録端子
    part(() => {
      box(9, 5, 6, 3, "#6c6488");
      box(9, 5, 6, 1, "#a69cc0");
      px(13, 6, f % 16 < 8 ? "#4cf070" : "#186838");
    });
    // 円筒の発信子
    part(() => {
      box(11, 15, 6, 4, "#e4e9f8");
      box(11, 15, 6, 1, "#ffffff");
      box(11, 18, 6, 1, "#9aa4c4");
      box(12, 15, 1, 4, "#59607c");
      box(17, 16, 1, 2, "#6c6488");
    });
    // 青い超音波の波紋
    for (let k = 0; k < 2; k++) {
      const p = Math.floor(((f + k * 8) % 16) / 8);
      const x = 19 + p * 2, h = 2 + p * 2;
      if (k !== 0 && p === Math.floor((f % 16) / 8)) continue;
      const c = p ? "#6ac4fa" : "#1c80e8";
      for (let y = 16 - h + 1; y <= 16 + h; y++) {
        const end = y === 16 - h + 1 || y === 16 + h;
        fx(end ? x - 1 : x, y, c);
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
return aircraft_black_box_8bit;
},
function(){
const diatom_radiolarian_star_8bit = (() => {
  // 放射状のガラス骨格を持つ放散虫標本　12fps・48コマ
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
    const cx = 11.5, cy = 11.5;
    const rot = f * Math.PI / 4 / 48;
    // 放射棘
    for (let i = 0; i < 8; i++) {
      const th = rot + i * Math.PI / 4;
      const len = 8.8;
      line(cx + Math.cos(th) * 5, cy + Math.sin(th) * 5, cx + Math.cos(th) * len, cy + Math.sin(th) * len, "#8fd8ff");
    }
    // ガラスの球状格子
    part(() => {
      oval(cx, cy, 6.4, 6.4, "#bff0ff");
      for (let y = 6; y <= 17; y++) {
        for (let x = 6; x <= 17; x++) {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          if (d > 5.2) continue;
          const col = Math.floor(x + f / 16) % 3, row = y % 3;
          if (col !== 0 && row !== 0) px(x, y, dx + dy > 2 ? "#245c9c" : "#3c88c8");
          else if (dx + dy < -3) px(x, y, "#ffffff");
          else if (dx + dy > 3) px(x, y, "#76bce8");
        }
      }
    });
    // 核
    part(() => {
      box(10, 10, 4, 4, "#48e0d0");
      box(10, 10, 2, 2, "#e4fffa");
    });
    // 棘先のきらめき
    const k = Math.floor(f / 6) % 8;
    const th = rot + ((k * 3) % 8) * Math.PI / 4;
    const sx = Math.round(cx + Math.cos(th) * 8.4), sy = Math.round(cy + Math.sin(th) * 8.4);
    fx(sx, sy, "#ffffff");
    if (f % 6 >= 2 && f % 6 < 5) { fx(sx - 1, sy, "#38b8f8"); fx(sx + 1, sy, "#38b8f8"); fx(sx, sy - 1, "#38b8f8"); fx(sx, sy + 1, "#38b8f8"); }
    fx(7, 9, "#ffffff"); fx(8, 8, "#ffffff");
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
return diatom_radiolarian_star_8bit;
},
function(){
const climbing_cam_device_8bit = (() => {
  // 岩の割れ目に噛み合う登攀用カム器具　12fps・48コマ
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
    // 引き金の引き量(0:開 1:閉)
    let p = 0;
    if (f >= 10 && f < 18) p = (f - 9) / 8;
    else if (f >= 18 && f < 30) p = 1;
    else if (f >= 30 && f < 36) p = 1 - (f - 29) / 6;
    const close = Math.round(p * 2), pull = Math.round(p * 3);
    // 銀の軸
    part(() => {
      box(11, 8, 2, 12, "#cfd6ea");
      box(11, 8, 1, 12, "#ffffff");
    });
    // 下の輪
    part(() => {
      box(10, 18, 4, 1, "#ffd040");
      box(9, 19, 2, 2, "#ffc028");
      box(13, 19, 2, 2, "#d08c18");
      box(10, 21, 4, 1, "#d08c18");
    });
    // 四枚の扇形カム
    const fan = [
      "..llll",
      ".llbbb",
      "llbbbb",
      "lbbbdd",
      "lbbdd.",
      "bbd..."
    ];
    for (const side of [-1, 1]) {
      part(() => {
        fan.forEach((row, j) => {
          for (let i = 0; i < 6; i++) {
            const c = { l: "#7cd0ff", b: "#1f86ee", d: "#1450a8" }[row[i]];
            if (!c) continue;
            px(side < 0 ? 3 + close + i : 20 - close - i, 3 + j + Math.round(close * (i < 3 ? 0.5 : 0)), c);
          }
        });
        const x = side < 0 ? 7 + close : 16 - close;
        px(x, 6, K); px(x - side, 6, K);
      });
    }
    // 軸の車軸
    part(() => {
      oval(11.5, 8, 2.1, 2.1, "#e4e9f8");
      px(11, 8, "#59607c"); px(12, 8, "#59607c");
    });
    // ワイヤーと赤いトリガー
    line(8 + close, 8, 8, 13 + pull, "#8d93ad");
    line(15 - close, 8, 15, 13 + pull, "#8d93ad");
    part(() => {
      box(6, 13 + pull, 12, 2, "#f0343c");
      box(6, 13 + pull, 12, 1, "#ff8a80");
    });
    if (f >= 18 && f < 24) { fx(3, 11, "#f7a81c"); fx(4, 10, "#f7a81c"); fx(20, 11, "#f7a81c"); fx(19, 10, "#f7a81c"); }
    const t = f % 24;
    if (t < 6) { fx(5 + close + Math.floor(t / 2), 6 - Math.floor(t / 2), "#ffffff"); }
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
return climbing_cam_device_8bit;
},
function(){
const chinese_tang_jacket_8bit = (() => {
  // チャイナ結びボタンが並ぶ深紅の唐装上着　12fps・48コマ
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
    // 左右に広がる袖と金縁の袖口
    for (const s of [-1, 1]) {
      part(() => {
        for (let i = 0; i < 7; i++) {
          const x = s < 0 ? 7 - Math.round(i * 0.7) : 13 + Math.round(i * 0.7);
          box(x, 7 + i, 4, 1, s < 0 ? "#e02c42" : "#b01830");
          px(s < 0 ? x : x + 3, 7 + i, s < 0 ? "#ff6468" : "#86102a");
        }
        const cx = s < 0 ? 3 : 17;
        box(cx, 14, 4, 1, "#ffc83c");
        box(cx, 15, 4, 1, s < 0 ? "#fff0cc" : "#e4c494");
      });
    }
    // 身頃
    part(() => {
      box(8, 6, 8, 14, "#d8243c");
      box(8, 6, 1, 14, "#f8505a");
      box(15, 6, 1, 14, "#9c1028");
      box(8, 20, 8, 1, "#ffc83c");
    });
    // 立ち襟
    part(() => {
      box(9, 3, 6, 3, "#d8243c");
      box(9, 3, 6, 1, "#ffc83c");
      box(11, 4, 2, 2, "#6c0820");
    });
    // 五つの飾り結びボタン
    const step = Math.floor(f / 6);
    for (let i = 0; i < 5; i++) {
      const y = 7 + i * 3;
      const lit = step === i || step === 6;
      const c = lit ? "#ffe860" : "#e8a024";
      box(10, y, 4, 1, c);
      px(11, y, lit ? "#ffffff" : "#fff09a"); px(12, y, lit ? "#ffffff" : "#fff09a");
      if (lit && step < 5) { fx(9, y - 1, "#fff6b0"); fx(14, y - 1, "#fff6b0"); fx(9, y + 1, "#fff6b0"); fx(14, y + 1, "#fff6b0"); }
    }
    if (step === 6) { fx(19, 4, "#f7a81c"); fx(18, 4, "#ffd23c"); fx(20, 4, "#ffd23c"); fx(19, 3, "#ffd23c"); fx(19, 5, "#ffd23c"); fx(4, 5, "#f7a81c"); }
    if (step === 7) { fx(19, 4, "#f7a81c"); fx(4, 5, "#ffd23c"); }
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
return chinese_tang_jacket_8bit;
},
function(){
const blueberry_milk_swirl_8bit = (() => {
  // 紫と白の渦が可愛いブルーベリーミルク　12fps・48コマ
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
    // ガラスコップと牛乳
    part(() => {
      for (let y = 8; y <= 21; y++) {
        const inset = y > 17 ? 1 : 0;
        box(5 + inset, y, 14 - inset * 2, 1, "#bfe4fa");
        if (y > 9 && y < 20) box(6 + inset, y, 12 - inset * 2, 1, "#ffffff");
      }
      box(5, 8, 14, 1, "#e8faff");
    });
    // 回るベリーソースの渦
    const rot = f * Math.PI * 2 / 48;
    for (let y = 11; y <= 19; y++) {
      for (let x = 6; x <= 17; x++) {
        if (y > 17 && (x === 6 || x === 17)) continue;
        const dx = x - 11.5, dy = (y - 15) * 1.25, d = Math.hypot(dx, dy);
        const v = Math.sin(Math.atan2(dy, dx) * 2 + d * 1.15 - rot * 2);
        if (v > 0.45) px(x, y, "#6a2c98");
        else if (v > 0) px(x, y, "#a870d8");
        if (y >= 19 && v > -0.5) px(x, y, "#6a2c98");
      }
    }
    box(6, 10, 1, 7, "#e8faff");
    // 氷
    part(() => {
      box(6, 8, 4, 3, "#d4f2ff");
      box(6, 8, 2, 1, "#ffffff");
      box(14, 9, 4, 2, "#a8dcf8");
    });
    // 弾む二粒のブルーベリー
    [[9.5, 0], [14.5, 24]].forEach(([x, off]) => {
      const t = (f + off) % 48;
      const hop = t < 12 ? Math.round(Math.sin(t * Math.PI / 12)) : 0;
      const y = 6.5 - hop;
      part(() => {
        oval(x, y, 2.6, 2.6, "#4448b0");
        px(x - 1.5, y - 1.5, "#b4bcff"); px(x - 0.5, y - 1.5, "#8088e0");
        px(x + 0.5, y - 0.5, "#251c60"); px(x + 1.5, y - 0.5, "#251c60");
        px(x + 1.5, y + 0.5, "#2c2c80");
      });
    });
    // ミントの葉
    part(() => {
      art(16, 5, [".gg", "gLg", "gg."], { g: "#2c9c40", L: "#9ee850" });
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
return blueberry_milk_swirl_8bit;
},
function(){
const japanese_suiban_stone_8bit = (() => {
  // 水盤盆石飾り　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    E(11.5, 16, 9, 4.6, "#41384f");
    E(11.5, 14.6, 8.8, 3.8, "#776c92");
    E(11.5, 14.6, 7.8, 3, "#f4efe0");
    // 白砂の砂紋
    L(5, 14, 6, 16, "#c4b89c"); L(6, 16, 9, 17, "#c4b89c"); L(15, 17, 18, 15, "#c4b89c"); L(17, 13, 18, 14, "#c4b89c");
    L(16, 16, 16, 16, "#c4b89c");
    // 白砂を横切る光の筋
    const sx = 2 + Math.floor(f * 26 / 48);
    for (let y = 11; y <= 18; y++) for (let k = 0; k < 2; k++) {
      const x = sx - Math.floor((y - 12) / 2) + k;
      const c = g[y * S + x];
      if (c === "#f4efe0") px(x, y, "#fff4a8");
      else if (c === "#c4b89c") px(x, y, "#ffd860");
    }
    part(() => {
      A(7, 4, [
        "...m....",
        "..hsd...",
        "..hsdd..",
        "..hsdd..",
        ".hhsddm.",
        ".hssdmmd",
        "mmhssddd",
        "hmmsddmm",
        ".mmddmm.",
      ], { h: "#9c9cb8", s: "#5b5874", d: "#3c3752", m: "#74c23a" });
    });
    part(() => { R(15, 14, 3, 2, "#5b5874"); px(15, 14, "#a7a3bd"); });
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
return japanese_suiban_stone_8bit;
},
function(){
const turmeric_dye_roots_8bit = (() => {
  // 乾燥ウコンの根束　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const B = "#b06a2c", D = "#7d431f", H = "#dc9446";
    part(() => {
      E(11, 12, 5.5, 3.8, B); E(7, 9, 2.4, 2.4, B); L(5, 6, 9, 10, B); L(6, 6, 10, 10, B); L(5, 7, 8, 10, D);
      L(9, 11, 13, 9, H); L(8, 13, 13, 13, D); px(10, 8, H); px(13, 12, D);
    });
    part(() => {
      R(12, 5, 3, 6, B); R(12, 5, 1, 5, H); R(14, 7, 1, 4, D);
      E(18, 9, 2.4, 2.2, B); L(14, 11, 17, 9, B); L(14, 12, 18, 10, D);
    });
    // 断面の山吹色
    part(() => { E(5.5, 5.8, 2, 2, "#ff9a0a"); px(5, 5, "#ffe25a"); px(6, 6, "#ffd022"); });
    part(() => { E(13, 4.6, 1.7, 1.6, "#ff9a0a"); px(12, 4, "#ffe25a"); px(13, 5, "#ffd022"); });
    part(() => { E(18.5, 8.6, 1.7, 1.7, "#ff9a0a"); px(18, 8, "#ffe25a"); });
    part(() => {
      A(3, 14, [
        "........yy........",
        "......yYYyyy......",
        "....yyYYyyyyyo....",
        "..yyYyyyyyyooooo..",
        ".yyyyyyyooooooooo.",
        "yyyooooooooooodddd",
      ], { Y: "#fff06a", y: "#ffc414", o: "#ee9406", d: "#c46a04" });
    });
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t > 34) continue;
      const x = [4, 9, 16, 20][k] + Math.round(Math.sin((t + k * 7) / 6));
      const y = 15 - Math.floor(t / 4);
      dot(x, y, t % 8 < 4 ? "#ffd526" : "#f29b08");
      if (t > 12 && t < 20) { dot(x - 1, y, "#ffe980"); dot(x + 1, y, "#ffe980"); dot(x, y - 1, "#ffe980"); }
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
return turmeric_dye_roots_8bit;
},
function(){
const marimbula_bass_box_8bit = (() => {
  // 箱マリンブラ　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    R(3, 3, 17, 18, "#c8843c");
    R(3, 3, 17, 2, "#eeb566"); R(18, 5, 2, 16, "#8f5326"); R(3, 19, 17, 2, "#8f5326");
    part(() => { E(11, 13.5, 5.4, 5.4, "#f4c67a"); });
    part(() => { E(11, 13.5, 4.2, 4.2, "#24121f"); });
    px(4, 17, "#a8682e"); px(5, 17, "#a8682e"); px(16, 18, "#a8682e"); px(17, 18, "#a8682e");
    part(() => { R(3, 6, 17, 2, "#6a2c24"); });
    for (let i = 0; i < 6; i++) {
      const x = 3 + i * 3;
      const t = (f - i * 8 + 48) % 48;
      const bend = t < 10 ? [2, 1, -1, -1, 1, 1, 0, -1, 0, 0][t] : 0;
      const len = (i === 2 || i === 3 ? 7 : i === 1 || i === 4 ? 6 : 5) + bend;
      part(() => {
        R(x, 7, 2, len, t < 6 ? "#ffffff" : "#d4e0ee");
        R(x + 1, 8, 1, len - 1, "#8796b4");
      });
      px(x, 6, "#ffd45a");
      if (t < 8) {
        const y = 4 - Math.floor(t / 4);
        dot(x + 1, y, "#2aa6d8"); dot(x + 1, y - 1, "#2aa6d8"); dot(x + 2, y - 1, "#8ee0ff");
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
return marimbula_bass_box_8bit;
},
function(){
const umbrella_drip_sleeve_8bit = (() => {
  // 吸水傘カバー　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 持ち手ストラップの輪
    L(8, 8, 8, 4, "#5a7ee0"); L(8, 4, 10, 2, "#5a7ee0"); L(10, 2, 13, 2, "#8cacff"); L(13, 2, 15, 4, "#5a7ee0"); L(15, 4, 15, 8, "#3f62c8");
    A(5, 11, [
      "hbbbbbbbbbbbd",
      ".hbbbbbbbbbd.",
      ".hbbbbbbbbbd.",
      ".hbbbbbbbbbd.",
      ".hbbbbbbbbbd.",
      "..hbbbbbbbd..",
      "..hbbbbbbbd..",
      "..hbbbbbbbd..",
      "...hbbbbbd...",
      "....ddddd....",
    ], { h: "#4a6cd4", b: "#28409a", d: "#182760" });
    for (const [x, y] of [[8, 12], [13, 13], [10, 15], [13, 17], [9, 18]]) R(x, y, 2, 2, "#ffffff");
    part(() => {
      R(5, 9, 13, 2, "#fff6e4");
      for (let x = 5; x < 18; x += 3) { px(x, 8, "#fff6e4"); px(x + 1, 8, "#fff6e4"); px(x + 2, 10, "#dccaa8"); }
    });
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 24) % 48;
      const x = k ? 15 : 7;
      const y = 12 + Math.floor(t / 4);
      if (t < 27) {
        dot(x, y, "#e8fbff"); dot(x, y + 1, "#58c8f4"); dot(x, y - 1, "#9fe2ff");
      } else if (t < 36) {
        const r = t < 31 ? 1 : 2;
        const cx = k ? 19 : 3, cy = 17;
        dot(cx, cy, "#ffffff"); dot(cx - r + 1, cy, "#58c8f4"); dot(cx + r - 1, cy, "#58c8f4");
        dot(cx, cy - r, "#58c8f4"); dot(cx, cy + r, "#58c8f4");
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
return umbrella_drip_sleeve_8bit;
},
function(){
const fx_volcanic_ash_plume_8bit = (() => {
  // 火山の噴煙　12fps・48コマ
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
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    function puff(x, y, r, base, hi) {
      part(() => {
        E(x, y, r, r, "#423a4e");
        E(x - 0.5, y - 0.6, r - 0.9, r - 0.9, base);
        E(x - 1, y - 1.2, r * 0.35, r * 0.35, hi);
      });
    }
    const w = k => Math.sin(f * Math.PI / 12 + k);
    part(() => {
      A(4, 18, [
        "....rYYYYYr....",
        "..kkkrooorkkd..",
        "kkkkkkorkkkkkdd",
      ], { d: "#442a34", k: "#80525a", r: "#e23c16", o: "#ff8412", Y: f % 8 < 4 ? "#ffe14a" : "#ffb02a" });
    });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8) % 24) / 24;
      puff(11 + Math.sin(k * 2.1 + t * 3) * 0.8, 17 - t * 7, 1.6 + t * 1.6, "#625a70", "#948c9e");
    }
    puff(15.5 + w(0) * 0.5, 9 - w(1) * 0.5, 3.6 + w(2) * 0.4, "#6c647a", "#a8a0b4");
    puff(7.5 - w(2) * 0.5, 8.5 + w(3) * 0.5, 3.6 + w(4) * 0.4, "#7a7288", "#b8b0c2");
    puff(11.5, 6.8 - w(0) * 0.4, 4 + w(5) * 0.3, "#948c9e", "#d0cad8");
    px(10, 11, "#ff7a14"); px(11, 11, "#ffc22a"); px(14, 9, f % 12 < 6 ? "#ff7a14" : "#d83612"); px(8, 9, f % 16 < 8 ? "#d83612" : "#ffb02a");
    for (let k = 0; k < 6; k++) {
      const t = (f * 2 + k * 16) % 48;
      const side = k % 2 ? 1 : -1;
      const x = 11.5 + side * (3 + t * 0.08 + (k % 3)) + Math.sin(t / 5 + k);
      const y = 18 - t * 0.28;
      dot(x, y, "#ff5a12"); dot(x, y - 1, t % 6 < 3 ? "#ffd23a" : "#ff9a1a");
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
return fx_volcanic_ash_plume_8bit;
}
]);
