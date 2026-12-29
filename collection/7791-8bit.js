window.pixelBatch("7791-8bit",[
function(){
const bird_nest_fungus_cup_8bit = (() => {
  // チャダイゴケ　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 16; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const hit = f >= 14 && f < 30;
  const jump = hit ? Math.round(Math.sin((f - 14) / 16 * Math.PI) * 5) : 0;
  // 朽木と苔
  oval(11.5, 20, 10, 1.6, '#6c4a2c');
  [3, 7, 16, 20].forEach(x => rect(x, 19, 2, 1, '#5aa82c'));
  function cup(x, y, w, h) {
    poly([[x - 0.5, y], [x + w + 0.5, y], [x + w - 1.2, y + h + 0.5], [x + 1.2, y + h + 0.5]], '#d08438');
    line(x + w - 1, y + 2, x + w - 2, y + h, '#8a4c1e');
    line(x + 1, y + 2, x + 2, y + h, '#f4b868');
    rect(x, y, w + 1, 2, '#3a1c10');
    rect(x, y + 2, w + 1, 1, '#ffd08c');
  }
  function egg(x, y) {
    rect(x, y, 2, 2, '#eceaf6');
    px(x, y, '#ffffff');
    px(x + 1, y + 1, '#9c98b4');
  }
  part(() => cup(2, 15, 4, 4));
  part(() => cup(17, 15, 4, 4));
  part(() => { egg(2, 13); egg(5, 13); });
  part(() => { egg(17, 13); egg(20, 13); });
  part(() => cup(7, 12, 9, 7));
  part(() => { egg(7, 10); egg(10, 10); });
  part(() => egg(15, 10));
  part(() => egg(13, 9 - jump));
  // 雨粒
  if (f < 14) {
    const y = 2 + Math.floor(f / 2);
    fx(11, y - 1, '#8ad4ff'); fx(11, y, '#2a90e0'); fx(13, y, '#2a90e0');
  } else if (f < 22) {
    const d = Math.floor((f - 14) / 2);
    fx(9 - d, 7 - d, '#2a90e0');
    fx(14 + d, 7 - d, '#2a90e0');
  }
  const p = (f + 20) % 48;
  if (p < 20) { fx(4, 2 + p / 2, '#2a90e0'); fx(4, 1 + p / 2, '#8ad4ff'); }
  if (p >= 24 && p < 40) { fx(20, 3 + (p - 24) / 2, '#2a90e0'); fx(20, 2 + (p - 24) / 2, '#8ad4ff'); }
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
return bird_nest_fungus_cup_8bit;
},
function(){
const cheese_wire_harp_8bit = (() => {
  // チーズワイヤーカッター　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 18; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const dy = Math.round((1 - Math.cos(f / 48 * Math.PI * 2)) / 2 * 5);
  // まな板とチーズ
  rect(2, 20, 20, 2, '#b8702e');
  rect(2, 20, 20, 1, '#e4a458');
  rect(5, 15, 14, 5, '#ffc928');
  rect(5, 15, 14, 1, '#ffee80');
  rect(17, 16, 2, 4, '#e09a0c');
  [[7, 17], [12, 18], [15, 17]].forEach(([x, y]) => rect(x, y, 2, 1, '#c87c04'));
  // 持ち手
  rect(10, 2 + dy, 4, 5, '#c47a34');
  rect(10, 2 + dy, 1, 5, '#f0b468');
  rect(13, 2 + dy, 1, 5, '#8a4c1e');
  rect(10, 4 + dy, 4, 1, '#8a4c1e');
  // Y字の枠
  rect(11, 7 + dy, 2, 2, '#dce2f2');
  line(11, 8 + dy, 4, 10 + dy, '#dce2f2');
  line(12, 8 + dy, 19, 10 + dy, '#aab2ca');
  line(3, 10 + dy, 3, 14 + dy, '#dce2f2');
  line(20, 10 + dy, 20, 14 + dy, '#aab2ca');
  // ワイヤー
  const wy = 13 + dy;
  line(4, wy, 19, wy, '#6c7490');
  const gx = 4 + (f % 24) * 15 / 23;
  fx(gx, wy, '#ffffff');
  if (f % 24 > 4 && f % 24 < 20) fx(gx, wy - 1, '#8fdcff');
  if (wy >= 15) {
    for (let x = 6; x < 18; x += 2) px(x, wy + 1, '#e09a0c');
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
return cheese_wire_harp_8bit;
},
function(){
const mon_bubble_teapot_turtle_8bit = (() => {
  // 鉄瓶ガメ　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 0; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const step = Math.floor(f / 6) % 2;
  const bob = step;
  // 足
  rect(5, 18 - step, 3, 3 + 0, '#4caa3c');
  rect(13, 18 - (1 - step), 3, 3, '#4caa3c');
  px(5, 20 - step, '#e8f4b0');
  px(15, 20 - (1 - step), '#e8f4b0');
  // 弦
  line(5, 8 + bob, 7, 5 + bob, '#c8862c');
  line(7, 5 + bob, 12, 5 + bob, '#f0b44c');
  line(12, 5 + bob, 14, 8 + bob, '#c8862c');
  // 注ぎ口
  poly([[5, 13 + bob], [1.5, 8 + bob], [3.8, 7 + bob], [7, 10 + bob]], '#6c6684');
  // 鉄瓶の甲羅
  oval(9.5, 13 + bob, 6.6, 5, '#4a4460');
  oval(9.5, 9 + bob, 3.4, 1.4, '#6c6684');
  rect(9, 7 + bob, 2, 2, '#ffc440');
  for (let y = 11; y <= 15; y += 2) {
    for (let x = 5 + (y % 4 === 1 ? 1 : 0); x <= 13; x += 3) px(x, y + bob, '#948cae');
  }
  rect(5, 10 + bob, 2, 1, '#c4bcdc');
  rect(5, 17 + bob, 10, 1, '#9ad458');
  // 頭
  part(() => {
    oval(17.5, 13.5 + bob, 4, 3.8, '#6cd048');
    rect(15, 16 + bob, 4, 2, '#4caa3c');
    rect(16, 11 + bob, 2, 1, '#b8f478');
  });
  const blink = f >= 40 && f < 43;
  if (blink) rect(18, 13 + bob, 2, 1, '#251728');
  else { rect(18, 12 + bob, 2, 3, '#251728'); px(18, 12 + bob, '#ffffff'); }
  px(19, 16 + bob, '#1f6a2c');
  px(16, 15 + bob, '#ff8a9c');
  // 湯気
  const p = f % 24;
  if (p < 18) {
    const y = 6 - Math.floor(p / 5) + bob;
    fx(2, y, '#a79fc4');
    if (p > 4) { fx(3, y - 1, '#a79fc4'); fx(2, y - 1, '#ffffff'); }
    if (p > 9) { fx(4, y - 1, '#a79fc4'); fx(3, y - 2, '#a79fc4'); }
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
return mon_bubble_teapot_turtle_8bit;
},
function(){
const toy_water_wheel_bath_8bit = (() => {
  // お風呂の水車玩具　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 14; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 浴室の台板と吸盤
  rect(3, 6, 18, 15, '#cdeeff');
  rect(3, 20, 18, 1, '#94cced');
  [[3, 7], [20, 7], [3, 20], [20, 20]].forEach(([x, y]) => rect(x - 1, y - 1, 2, 2, '#4cb4e8'));
  // じょうご
  part(() => {
    poly([[5, 2], [18, 2], [14, 7.5], [9, 7.5]], '#ffd21e');
    rect(5, 2, 13, 1, '#fff27a');
    rect(9, 4, 1, 1, '#251728');
    rect(14, 4, 1, 1, '#251728');
    px(11, 5, '#e8602c'); px(13, 5, '#e8602c');
  });
  // 二段の水車（三色の羽根車）
  function wheel(cx, cy, turn) {
    const cols = ['#f0384c', '#2878e8', '#2cb850'];
    part(() => {
      for (let y = cy - 4; y <= cy + 4; y++) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          if (Math.hypot(x - cx, y - cy) > 4.2) continue;
          let a = (Math.atan2(y - cy, x - cx) - turn) / (Math.PI / 3);
          a = ((a % 6) + 6) % 6;
          px(x, y, cols[Math.floor(a) % 3]);
        }
      }
      oval(cx, cy, 1.4, 1.4, '#ffffff');
      px(cx, cy, '#ffb01e');
    });
  }
  const turn = f / 48 * Math.PI * 2;
  wheel(8, 12, turn);
  wheel(16, 17, -turn);
  // 水流
  for (let y = 7; y <= 13; y++) fx(12 + (y > 9 ? Math.floor((y - 9) / 2) : 0), y, (y - f / 2 + 96) % 4 < 2 ? '#2ab4ff' : '#aee8ff');
  [0, 1, 2].forEach(n => {
    const p = (f + n * 4) % 12;
    fx(18 + Math.floor(p / 4), 9 + Math.floor(p / 2) + n, '#2ab4ff');
    fx(3 + n, 15 + Math.floor(p / 3), '#6cccff');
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
return toy_water_wheel_bath_8bit;
},
function(){
const battle_ropes_wave_8bit = (() => {
  // バトルロープ　12fps・24コマ
  const S = 24, N = 24;
  const DX = 12, DY = 8; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const phase = f / 24 * Math.PI * 2;
  // 固定金具
  rect(8, 2, 8, 3, '#b9c0d6');
  rect(8, 2, 8, 1, '#eef2ff');
  rect(10, 3, 4, 1, '#4a4460');
  [0, 1].forEach(n => {
    const side = n ? 1 : -1;
    for (let y = 5; y <= 18; y++) {
      const t = (y - 5) / 13;
      const amp = Math.sin(t * Math.PI * 0.85) * 2 + 0.2;
      const x = Math.round(11.5 + side * (2 + t * 4.5) + Math.sin(t * 10 - phase + n * Math.PI) * amp);
      const w = y < 9 ? 2 : 3;
      for (let i = 0; i < w; i++) px(x - 1 + i, y, i === 0 ? '#8d86a6' : '#48425c');
      if ((y + n) % 3 === 0) px(x, y, '#bcb4d4');
    }
    const ex = Math.round(11.5 + side * 6.5 + Math.sin(10 - phase + n * Math.PI) * (Math.sin(Math.PI * 0.85) * 2 + 0.2));
    rect(ex - 1, 19, 3, 3, '#f0384c');
    rect(ex - 1, 19, 1, 2, '#ff9a8a');
  });
  if (f % 12 < 4) {
    const x = f % 24 < 12 ? 2 : 21;
    fx(x, 14, '#f59a1c'); fx(x, 16, '#f59a1c');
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
return battle_ropes_wave_8bit;
},
function(){
const ballet_wrap_cardigan_8bit = (() => {
  // バレエの巻き上着　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 16; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f / 48 * Math.PI * 4;
  // 袖
  poly([[8, 3], [5, 4], [1.5, 15], [5.5, 17], [8, 9]], '#ff94b8');
  poly([[15.5, 3], [18.5, 4], [22, 15], [17.5, 17], [15.5, 9]], '#ee74a0');
  line(2, 15, 5, 16, '#c8487c');
  line(18, 16, 21, 15, '#c8487c');
  // 身頃
  part(() => {
    poly([[7.5, 3], [16, 3], [16, 19.5], [7.5, 19.5]], '#ffb4ce');
    rect(8, 18, 8, 2, '#f07ca4');
  });
  // 前合わせ
  poly([[9, 2.5], [14.5, 2.5], [11.8, 10]], '#8c2c58');
  line(9, 3, 14, 12, '#ffffff');
  line(9, 4, 13, 12, '#e8548c');
  line(14, 3, 12, 8, '#ffffff');
  // 腰帯とリボン
  rect(8, 13, 8, 2, '#d83878');
  const s1 = Math.round(Math.sin(a) * 1.4);
  const s2 = Math.round(Math.sin(a - 1.6) * 1.4);
  line(15, 14, 15 + s1, 18, '#e8307a');
  line(15 + s1, 18, 14 + s1, 21, '#e8307a');
  line(16, 14, 17 + s2, 17, '#ff68a0');
  line(17 + s2, 17, 18 + s2, 20, '#ff68a0');
  part(() => {
    oval(13.5, 13.5, 1.6, 1.4, '#ff5c98');
    oval(17, 13, 1.6, 1.4, '#ff5c98');
  });
  rect(15, 13, 1, 2, '#b81c60');
  px(13, 13, '#ffd4e4'); px(17, 12, '#ffd4e4');
  const k = f % 24;
  if (k < 8) { fx(2, 3, '#f06a9c'); if (k > 2 && k < 6) { fx(1, 3, '#f06a9c'); fx(3, 3, '#f06a9c'); fx(2, 2, '#f06a9c'); fx(2, 4, '#f06a9c'); } }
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
return ballet_wrap_cardigan_8bit;
},
function(){
const pistachio_cream_latte_8bit = (() => {
  // ピスタチオラテ　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 17; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f / 48 * Math.PI * 4;
  const puff = Math.sin(a) > 0.2 ? 1 : 0;
  // 受け皿
  oval(11, 20, 8.6, 1.6, '#c8823c');
  // 取っ手
  rect(16, 11, 4, 2, '#d4f0ff');
  rect(18, 12, 2, 5, '#aed8f0');
  rect(16, 16, 3, 2, '#aed8f0');
  // グラス
  poly([[4.5, 9], [17.5, 9], [16, 20.5], [6, 20.5]], '#d4f0ff');
  rect(6, 10, 10, 3, '#8cc83c');
  rect(7, 13, 8, 2, '#b8e068');
  rect(7, 15, 8, 4, '#fff8e8');
  rect(8, 15, 2, 1, '#b8e068'); rect(12, 14, 2, 2, '#fff8e8');
  rect(14, 15, 1, 4, '#e0d4c0');
  line(6, 11, 7, 18, '#ffffff');
  // 泡と砕き実
  part(() => {
    oval(11, 8 - puff * 0.5, 6.4, 2.6 + puff * 0.4, '#c4ec74');
    oval(9, 7 - puff, 3, 2, '#d8f894');
    oval(13.5, 7.5 - puff, 2.4, 1.8, '#b0dc58');
  });
  [[8, 7], [11, 6], [13, 8], [10, 8], [14, 7]].forEach(([x, y], n) => {
    px(x, y - puff, n % 2 ? '#8a5a2c' : '#4c8c24');
  });
  px(7, 7 - puff, '#ffffff');
  // 湯気
  [[8, 0], [13, 24]].forEach(([x, off]) => {
    const p = (f + off) % 48;
    for (let k = 0; k < 3; k++) {
      const y = 4 - Math.floor(p / 16) + 1 - k;
      if (y >= 1 && y <= 4 && p < 40) fx(x + Math.round(Math.sin((k + p / 6) * 1.6)), y, '#a79fc4');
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
return pistachio_cream_latte_8bit;
},
function(){
const enamel_peacock_brooch_8bit = (() => {
  // 孔雀の七宝ブローチ　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 12; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 扇の尾羽（左右三対と頂点）
  const eyes = [[4, 14], [4.5, 9], [7.5, 5.5], [11.5, 4], [15.5, 5.5], [18.5, 9], [19, 14]];
  [0, 6, 1, 5, 2, 4, 3].forEach(n => {
    const [x, y] = eyes[n];
    part(() => {
      poly([[10, 16], [x - 2.6, y + 1], [x - 1.5, y - 2], [x + 1.5, y - 2], [x + 2.6, y + 1], [13, 16]], '#14a088');
      oval(x, y, 2.6, 2.4, '#14a088');
      oval(x, y, 1.7, 1.7, '#ffd040');
      oval(x, y, 1, 1, '#2038b8');
    });
    if (Math.floor(f / 6) % 8 === n) {
      px(x, y, '#ffffff');
      fx(x - 2, y - 2, '#f59a1c'); fx(x + 2, y - 2, '#f59a1c');
    }
  });
  // 金の台座
  rect(4, 16, 16, 2, '#f4bc2c');
  rect(6, 18, 12, 1, '#c88a10');
  // 胴と首
  part(() => {
    oval(11.5, 15.5, 3, 3.4, '#2458d8');
    rect(10, 10, 4, 4, '#2458d8');
    oval(11.5, 9.5, 2.4, 1.8, '#3478f0');
  });
  px(10, 9, '#251728'); px(13, 9, '#251728');
  px(11, 10, '#ffd84a'); px(12, 10, '#ffd84a'); px(11, 11, '#ffb01e');
  px(10, 7, '#f4bc2c'); px(13, 7, '#f4bc2c'); px(11, 7, '#fff0a0');
  px(10, 14, '#6ca8ff'); px(10, 15, '#6ca8ff');
  rect(11, 19, 2, 2, '#e8307a');
  px(11, 19, '#ffb0d0');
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
return enamel_peacock_brooch_8bit;
},
function(){
const shellac_amber_flakes_8bit = (() => {
  // シェラック片　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 18; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f / 48 * Math.PI * 4;
  const warm = Math.sin(a) > 0;
  oval(11.5, 20, 10, 1.6, warm ? '#a8341c' : '#8c2818');
  function flake(pts, base, hi, shade) {
    part(() => {
    poly(pts, base);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      line(p[0], p[1], q[0], q[1], i === 0 ? hi : shade);
    }
    });
  }
  flake([[2, 17], [7, 14], [10, 18], [5, 20]], '#e8701a', '#ffc04c', '#a83c10');
  flake([[13, 18], [17, 13], [21, 18], [17, 20]], '#d85c14', '#ffb040', '#982c0c');
  flake([[8, 20], [9, 15], [15, 16], [15, 20]], '#f48c1c', '#ffd468', '#b04810');
  flake([[5, 14], [9, 9], [13, 13], [10, 16]], '#ff9c20', '#ffe080', '#b85010');
  flake([[12, 11], [16, 9], [18, 14], [13, 15]], '#ec7818', '#ffc450', '#a43c0c');
  flake([[9, 8], [12, 4], [15, 8], [12, 11]], '#ffac2c', '#fff09c', '#c05c10');
  // 透過光
  const glow = warm ? '#ff3c24' : '#e02818';
  [[8, 15], [13, 16], [11, 12], [15, 15]].forEach(([x, y], n) => {
    px(x, y, n % 2 === (warm ? 0 : 1) ? '#ffe45c' : glow);
  });
  // 舞う小片ときらめき
  const hop = Math.round(Math.sin(a) * 1);
  rect(3, 8 + hop, 2, 2, '#f48c1c'); px(3, 8 + hop, '#ffe080');
  rect(19, 5 - hop, 2, 2, '#e8701a'); px(19, 5 - hop, '#ffd468');
  [[11, 6, 0], [7, 12, 16], [17, 11, 32]].forEach(([x, y, off]) => {
    const p = (f + off) % 48;
    if (p < 10) {
      fx(x, y, '#ffffff');
      if (p > 2 && p < 8) { fx(x - 1, y, '#fff4a0'); fx(x + 1, y, '#fff4a0'); fx(x, y - 1, '#fff4a0'); fx(x, y + 1, '#fff4a0'); }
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
return shellac_amber_flakes_8bit;
},
function(){
const bombo_leguero_drum_8bit = (() => {
  // ボンボレグエロ　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 15; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const leftHit = f < 24;
  const lift = t < 4 ? 0 : t < 8 ? 1 : t < 18 ? 2 : t < 21 ? 1 : 0;
  // 胴
  oval(11.5, 18, 8, 3.4, '#b8642c');
  rect(4, 10, 16, 8, '#c87434');
  rect(5, 10, 3, 10, '#e89c50');
  rect(17, 10, 3, 9, '#8c441c');
  // 下の毛皮縁
  for (let x = 5; x <= 18; x++) {
    const v = (x - 11.5) / 8;
    px(x, 18 + Math.round(Math.sqrt(1 - v * v) * 2.6), x % 3 ? '#f4e4c4' : '#a87448');
  }
  // 革紐
  for (let x = 4; x <= 19; x++) {
    const z = Math.abs(((x - 4) % 6) - 3);
    px(x, 13 + z + (x > 6 && x < 17 ? 1 : 0), '#fff0c8');
  }
  // 打面
  oval(11.5, 10, 8.6, 3.6, '#f8ecd0');
  oval(11.5, 10, 7, 2.4, '#fffaec');
  [[7, 10], [8, 10], [13, 9], [14, 11], [11, 11], [16, 10]].forEach(([x, y]) => px(x, y, '#a4683c'));
  for (let x = 4; x <= 19; x += 2) {
    const v = (x - 11.5) / 9;
    px(x, 10 + Math.round(Math.sqrt(1 - v * v) * 3.2), '#b88050');
  }
  // 二本のバチ
  [[-1, leftHit], [1, !leftHit]].forEach(([side, active]) => {
    const up = active ? lift : 2;
    const hx = 11.5 + side * 3.5;
    const hy = 8.6 - up * 1.5;
    line(11.5 + side * 9.5, 3 - up * 0.5, hx, hy, '#d89850');
    rect(Math.round(hx - 0.5), Math.round(hy) - 1, 2, 2, '#e8404c');
    px(Math.round(hx - 0.5), Math.round(hy) - 1, '#ffb0a0');
  });
  // 響きの波紋
  if (t < 10) {
    const r = Math.floor(t / 3);
    const cx = leftHit ? 8 : 15;
    fx(cx - 2 - r, 5 - r, '#f08a1c');
    fx(cx - 3 - r, 7 - r, '#f08a1c');
    fx(cx + 2 + r, 5 - r, '#f08a1c');
    fx(cx + 3 + r, 7 - r, '#f08a1c');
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
return bombo_leguero_drum_8bit;
}
]);
