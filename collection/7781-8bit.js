window.pixelBatch("7781-8bit",[
function(){
const food_khao_soi_noodle_8bit = (() => {
  // カオソーイ　12fps・48コマ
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
  // 器
  poly([[2, 13], [21, 13], [19, 18], [15, 21], [8, 21], [4, 18]], '#f4f1fb');
  poly([[14, 16], [20.5, 14], [19, 18], [15, 21], [12, 21]], '#c9c3e0');
  oval(11.5, 13, 9.6, 3, '#2257c4');
  oval(11.5, 13, 8, 2.1, '#f5a11c');
  rect(5, 12, 4, 1, '#ffd050');
  for (let x = 6; x <= 17; x += 4) rect(x, 18, 2, 1, '#2257c4');
  // 揚げ麺の山
  part(() => {
    poly([[5, 13.5], [7, 9], [9.5, 6], [13.5, 6], [16, 9], [17, 13.5]], '#ffc838');
    [[7, 11, 10, 7], [9, 12, 14, 9], [11, 6, 15, 11], [7, 9, 11, 12], [13, 12, 16, 10]].forEach(p => line(p[0], p[1], p[2], p[3], '#b86a12'));
    [[10, 6], [13, 8], [8, 10], [14, 11]].forEach(p => px(p[0], p[1], '#fff09c'));
  });
  // 赤玉ねぎとライム
  part(() => {
    rect(5, 12, 4, 2, '#b4368c');
    rect(6, 12, 2, 1, '#f49ad4');
    px(9, 13, '#b4368c');
  });
  part(() => {
    poly([[14, 13.5], [16.5, 8.5], [21, 11], [19, 13.5]], '#57b928');
    line(16, 11, 19, 11, '#e4ff8c');
  });
  // 湯気
  [[5, 0], [11, 16], [18, 32]].forEach(([x, off], n) => {
    const p = (f + off) % 48;
    const top = n === 1 ? 6 : 9;
    for (let k = 0; k < 4; k++) {
      const y = top - Math.floor(p / 12) - k + 1;
      const wob = Math.round(Math.sin((k + p / 4) * Math.PI / 2) * 0.8);
      if (y >= 2 && y <= top) fx(x + wob, y, '#a79fc4');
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
return food_khao_soi_noodle_8bit;
},
function(){
const outdoor_pingpong_stone_8bit = (() => {
  // 公園の石の卓球台　12fps・48コマ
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
  // 脚
  poly([[5, 18], [9, 18], [8, 21.5], [5, 21.5]], '#8d93a4');
  poly([[14, 18], [18.5, 18], [18.5, 21.5], [15, 21.5]], '#70778a');
  // 天板
  poly([[4.5, 12], [19, 12], [22, 17.5], [1.5, 17.5]], '#aab4c6');
  rect(2, 18, 20, 1, '#6c7388');
  rect(5, 12, 14, 1, '#ffffff');
  rect(3, 17, 18, 1, '#ffffff');
  line(5, 12, 3, 17, '#ffffff');
  line(18, 12, 20, 17, '#ffffff');
  line(5, 15, 18, 15, '#dfe4ee');
  // 鉄板ネット
  part(() => {
    rect(10, 9, 4, 8, '#4a5068');
    rect(10, 9, 4, 1, '#eef2fc');
    [11, 13, 15].forEach(y => { px(11, y, '#9aa2bc'); px(13, y, '#9aa2bc'); });
  });
  // 球の往復
  const t = (f % 24) / 24;
  const dir = f < 24 ? t : 1 - t;
  const bx = 3 + dir * 16;
  const h = Math.sin(t * Math.PI);
  const by = 11 - h * 8;
  rect(Math.round(bx), 14, 2, 1, '#6c7388');
  part(() => {
    rect(Math.round(bx), Math.round(by), 2, 2, '#ffffff');
    px(Math.round(bx) + 1, Math.round(by) + 1, '#ffb84a');
  });
  if (f % 24 < 3) { fx(bx - 1, 11, '#f08a1c'); fx(bx + 3, 11, '#f08a1c'); }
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
return outdoor_pingpong_stone_8bit;
},
function(){
const amber_honeycomb_wall_8bit = (() => {
  // 蜜の巣房壁　12fps・48コマ
  const S = 24, N = 48;
  const DX = 0, DY = 0; // 詰める列と行（0は詰めなし）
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
  rect(3, 3, 18, 18, '#f4ac1e');
  rect(3, 3, 18, 1, '#ffe276');
  rect(3, 20, 18, 1, '#b96c0c');
  rect(20, 4, 1, 16, '#d88a10');
  const cells = [[5, 5], [11, 5], [17, 5], [8, 9], [14, 9], [5, 13], [11, 13], [17, 13], [8, 17], [14, 17]];
  const full = { 1: 1, 4: 1, 5: 1, 9: 1 };
  cells.forEach(([x, y], n) => {
    const honey = full[n];
    const c = honey ? '#ffd23c' : '#8a4308';
    rect(x, y - 1, 3, 1, honey ? '#ffd23c' : '#5c2a08');
    rect(x - 1, y, 5, 1, c);
    rect(x, y + 1, 3, 1, honey ? '#e88c0c' : '#b8660e');
    if (honey) px(x, y, (f + n * 7) % 24 < 6 ? '#ffffff' : '#fff0a0');
  });
  // 垂れる蜜
  [[15, 10, 0], [6, 14, 24]].forEach(([x, y, off]) => {
    const p = (f + off) % 48;
    const len = Math.min(4, Math.floor(p / 6));
    if (p < 32) {
      rect(x, y, 1, len + 1, '#ffc21c');
      if (len >= 2) { rect(x - 1, y + len, 3, 2, '#ffa80c'); px(x - 1, y + len, '#fff6c0'); }
    } else {
      const d = Math.floor((p - 32) / 2);
      rect(x, y, 1, 2, '#ffc21c');
      const yy = y + 4 + d;
      if (yy <= 19) { rect(x - 1, yy, 3, 2, '#ffa80c'); px(x - 1, yy, '#fff6c0'); }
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
return amber_honeycomb_wall_8bit;
},
function(){
const bg_salt_cave_lamp_hall_8bit = (() => {
  // 岩塩の灯り広間　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 10; // 詰める列と行（0は詰めなし）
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
  const glow = (1 - Math.cos(f / 48 * Math.PI * 4)) / 2;
  const lit = glow > 0.66 ? 2 : glow > 0.33 ? 1 : 0;
  const rock = ['#c85a68', '#d8666a', '#e6746c'][lit];
  const hi = ['#ee8c84', '#f89c88', '#ffae8e'][lit];
  oval(11.5, 11, 9.6, 8.6, rock);
  rect(2, 11, 20, 10, rock);
  // 岩塩の目地
  [[4, 7], [8, 4], [15, 4], [19, 8], [3, 13], [20, 14], [4, 17], [19, 18], [11, 3]].forEach(([x, y], n) => {
    rect(x - 1, y, 2, 2, hi);
    px(x + 1, y + 1, '#9c3a54');
  });
  // アーチの奥
  oval(11.5, 12, 6.6, 6, '#a8405a');
  rect(5, 12, 14, 7, '#a8405a');
  oval(11.5, 13, 5, 4.6, ['#e8705c', '#f48460', '#ff9a62'][lit]);
  rect(7, 13, 10, 6, ['#e8705c', '#f48460', '#ff9a62'][lit]);
  oval(11.5, 14, 3, 3, ['#ffb070', '#ffc47a', '#ffd688'][lit]);
  rect(9, 14, 6, 4, ['#ffb070', '#ffc47a', '#ffd688'][lit]);
  // 床
  rect(2, 19, 20, 2, '#8c3450');
  rect(7, 19, 10, 2, '#d8685c');
  rect(9, 19, 6, 1, '#ffb47c');
  // 塩ランプ
  [4, 18].forEach((x, n) => {
    rect(x - 1, 18, 4, 1, '#7a3c2c');
    poly([[x - 1, 18], [x, 14], [x + 2, 15], [x + 2.5, 18]], '#ff8a4c');
    rect(x, 16, 2, 2, (f + n * 12) % 24 < 12 ? '#fff0a8' : '#ffd060');
  });
  rect(11, 16, 2, 3, '#7a2c44');
  px(11, 15, '#fff6b0');
  px(12, 14 + (f % 12 < 6 ? 0 : 1), '#fffbe0');
  // 漂う光粒
  [[8, 0], [14, 17], [11, 33], [17, 8], [6, 25]].forEach(([x, off]) => {
    const p = (f + off) % 48;
    fx(x + Math.round(Math.sin(p / 48 * Math.PI * 4)), 17 - Math.floor(p / 4), p < 36 ? '#fff4b4' : '#ffc890');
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
return bg_salt_cave_lamp_hall_8bit;
},
function(){
const ui_game_emote_wheel_8bit = (() => {
  // エモート選択リング　12fps・48コマ
  const S = 24, N = 48;
  const DX = 0, DY = 0; // 詰める列と行（0は詰めなし）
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
  const sel = Math.floor(f / 12) % 4;
  for (let y = 1; y <= 21; y++) {
    for (let x = 1; x <= 21; x++) {
      const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy);
      if (d > 9.5) continue;
      if (Math.abs(dx) === Math.abs(dy)) { px(x, y, '#1c1630'); continue; }
      const q = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
      px(x, y, q === sel ? (d > 8 ? '#8fe4ff' : '#2f86f0') : (d > 8 ? '#6a6390' : '#453e66'));
    }
  }
  oval(11, 11, 2, 2, '#1c1630');
  oval(11, 11, 1, 1, f % 12 < 4 ? '#ffffff' : '#8fe4ff');
  // 笑顔
  art(9, 3, [".YYY.", "YKYKY", "YYYYY", "YKKKY", ".YYY."], { Y: '#ffd92e', K: '#5a2c10' });
  // ハート
  art(14, 9, [".P.P.", "PWPPP", "PPPPP", ".PPP.", "..P.."], { P: '#ff4f86', W: '#ffd0e0' });
  // 星
  art(9, 15, ["..G..", "GGGGG", ".GWG.", ".GGG.", "G...G"], { G: '#ffc41c', W: '#fff4a8' });
  // 音符
  art(3, 9, ["..MMM", "..M.M", "..M.M", "MMM..", "MMMMM"].map((r, j) => j === 4 ? "MM.MM" : r), { M: '#5cf0c0' });
  const k = f % 12;
  if (k < 4) {
    const p = [[[7, 2], [15, 2]], [[21, 7], [21, 15]], [[15, 21], [7, 21]], [[1, 15], [1, 7]]][sel];
    p.forEach(([x, y]) => fx(x, y, '#2f86f0'));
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
return ui_game_emote_wheel_8bit;
},
function(){
const vintage_wooden_speed_boat_8bit = (() => {
  // 木製モーターボート　12fps・48コマ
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
  const a = f / 48 * Math.PI * 4;
  const by = Math.round(Math.sin(a));
  // 旗
  line(4, 7 + by, 4, 11 + by, '#8a849c');
  rect(5, 7 + by, 2, 2, (f % 12 < 6) ? '#e83c3c' : '#ff6a5a');
  // 座席と風防
  rect(8, 9 + by, 2, 3, '#fff0c8');
  rect(11, 9 + by, 2, 3, '#e8d09a');
  poly([[13.5, 11.5 + by], [14, 7 + by], [16.5, 7.5 + by], [19, 11.5 + by]], '#8fdcff');
  line(15, 8 + by, 17, 10 + by, '#ffffff');
  // 船体
  poly([[2.5, 11.5 + by], [22, 11.5 + by], [17, 17.5 + by], [3.5, 17.5 + by]], '#a4361c');
  rect(3, 12 + by, 18, 1, '#e87838');
  rect(3, 14 + by, 16, 1, '#fff4d8');
  rect(4, 16 + by, 14, 1, '#6c1c14');
  for (let x = 5; x < 18; x += 5) px(x, 13 + by, '#ffb46a');
  // 波
  for (let x = 2; x <= 21; x++) {
    const w = Math.round((Math.sin((x + f / 3) * Math.PI / 4) + 1) / 2);
    rect(x, 18 - w, 1, 3 + w, '#2486d8');
    px(x, 18 - w, (x + Math.floor(f / 3)) % 4 < 2 ? '#ffffff' : '#8fdcff');
    px(x, 20, '#1458a8');
  }
  // 後方のしぶき
  [[0, 0], [1, 4], [2, 8]].forEach(([n, off]) => {
    const p = (f + off) % 12;
    fx(4 - Math.floor(p / 4), 16 - n * 2 - Math.floor(p / 3), '#4ab4f0');
    fx(3 - Math.floor(p / 6), 17 - n, '#ffffff');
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
return vintage_wooden_speed_boat_8bit;
},
function(){
const salt_pan_windmill_hut_8bit = (() => {
  // 塩田の風車小屋　12fps・24コマ
  const S = 24, N = 24;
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
  // 塩田
  rect(2, 20, 20, 1, '#8fd4f4');
  poly([[2, 20.5], [4.5, 16], [7, 20.5]], '#ffffff');
  poly([[16, 20.5], [18.5, 16], [21.5, 20.5]], '#e4eefc');
  // 塔
  poly([[8, 10], [15.5, 10], [17, 21], [6.5, 21]], '#fbf8ff');
  poly([[13.5, 10], [15.5, 10], [17, 21], [14, 21]], '#c6c0dc');
  rect(10, 17, 3, 4, '#2468c8');
  px(10, 17, '#8ac0ff');
  // 帆羽根
  const rot = f / 24 * Math.PI / 4;
  const cx = 11.5, cy = 9.5, step = Math.PI / 4;
  for (let y = 1; y <= 18; y++) {
    for (let x = 2; x <= 21; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d < 1.5 || d > 8.6) continue;
      let t = (Math.atan2(dy, dx) - rot) % step;
      if (t < 0) t += step;
      const across = t * d;
      if (across < 0.9) px(x, y, '#9a5a2c');
      else if (t < 0.5 && d > 3) px(x, y, d > 6.5 ? '#ffffff' : '#d4ecff');
    }
  }
  oval(11.5, 9.5, 2, 2, '#d8542c');
  px(11, 9, '#ffb070');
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
return salt_pan_windmill_hut_8bit;
},
function(){
const volcanic_basalt_maul_8bit = (() => {
  // 玄武岩の戦槌　12fps・48コマ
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
  const heat = (1 - Math.cos(f / 48 * Math.PI * 4)) / 2;
  const lava = heat > 0.66 ? '#ffb81c' : heat > 0.33 ? '#ff6a14' : '#e02c18';
  const core = heat > 0.66 ? '#fff29a' : heat > 0.33 ? '#ffc03c' : '#ff6a14';
  // 柄
  line(3, 20, 12, 11, '#a4622c');
  line(4, 20, 13, 11, '#6e3a1c');
  [[5, 18], [7, 16], [9, 14]].forEach(([x, y]) => { px(x, y, '#e0a868'); px(x + 1, y, '#3c2418'); });
  rect(2, 19, 3, 3, '#8d93a8');
  px(2, 19, '#e4e8f4');
  // 六角柱の頭
  poly([[8, 8], [13, 2.5], [17, 2.5], [21.5, 7], [21.5, 10], [16, 15.5], [12.5, 14]], '#4a4458');
  poly([[8, 8], [13, 2.5], [16, 3], [10, 10]], '#6c6680');
  poly([[14, 15], [21.5, 8], [21.5, 10], [16, 15.5]], '#2e2a3e');
  // 鉄帯
  line(11, 5, 18, 13, '#a9b0c6');
  line(10, 6, 17, 14, '#737a94');
  // 溶岩脈
  line(14, 4, 16, 6, lava);
  line(16, 6, 16, 8, lava);
  line(16, 8, 19, 8, lava);
  line(19, 8, 20, 10, lava);
  line(10, 9, 12, 9, lava);
  line(12, 9, 13, 12, lava);
  px(16, 7, core);
  px(19, 8, core);
  px(12, 10, core);
  [[20, 0, 6], [7, 16, 8], [17, 30, 6], [10, 40, 7]].forEach(([x, off, y]) => {
    const p = (f + off) % 48;
    if (p < 24) fx(x + Math.round(Math.sin(p / 4)), y - Math.floor(p / 5), p < 12 ? '#ff8a14' : '#e02c18');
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
return volcanic_basalt_maul_8bit;
},
function(){
const frog_webbed_foot_8bit = (() => {
  // カエルの水かき足　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 13; // 詰める列と行（0は詰めなし）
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
  const s = (1 + Math.cos(f / 48 * Math.PI * 2)) / 2;
  const mix = (a, b) => a + (b - a) * s;
  const tips = [
    [mix(7, 2.5), mix(16, 11)],
    [mix(8, 4), mix(19, 17.5)],
    [mix(11.5, 11.5), mix(20, 20.5)],
    [mix(15, 19), mix(19, 17.5)],
    [mix(16, 20.5), mix(16, 11)]
  ];
  const root = [11.5, 9];
  // 水かき
  for (let i = 0; i < 4; i++) {
    const a = tips[i], b = tips[i + 1];
    const m = [(a[0] + b[0]) / 2 * 0.7 + root[0] * 0.3, (a[1] + b[1]) / 2 * 0.7 + root[1] * 0.3];
    poly([root, a, m, b], i % 2 ? '#a8ec8a' : '#bdf49c');
  }
  // 脚
  poly([[4, 2], [10, 3], [14, 8], [13, 11], [9.5, 11], [8, 7], [3, 5]], '#3db83a');
  line(5, 3, 10, 5, '#8ee456');
  px(10, 6, '#8ee456');
  px(7, 5, '#1f7a2c');
  px(11, 8, '#1f7a2c');
  // 指
  tips.forEach(([x, y]) => {
    line(root[0], root[1] + 1, x, y, '#1f8a30');
    rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, '#6ed848');
    px(Math.round(x) - 1, Math.round(y) - 1, '#d4ff9c');
  });
  oval(11.5, 10, 2.2, 2, '#3db83a');
  px(11, 9, '#8ee456');
  const p = f % 24;
  const y = 3 + Math.floor(p / 3);
  fx(19, y - 1, '#7ad0ff');
  fx(19, y, '#2a90e0');
  fx(18, y, '#7ad0ff');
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
return frog_webbed_foot_8bit;
},
function(){
const optic_phoropter_lens_8bit = (() => {
  // 検眼マスク　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 5; // 詰める列と行（0は詰めなし）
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
  const sel = Math.floor(f / 12) % 4;
  const cols = [['#28c8e0', '#c8f8ff'], ['#ffaa1e', '#fff0b0'], ['#e8509c', '#ffd0ea'], ['#48c860', '#d4ffc8']];
  // 支柱と上部
  rect(9, 2, 6, 2, '#d8dcec');
  rect(11, 4, 2, 4, '#8d93ac');
  rect(5, 6, 14, 2, '#b9bfd4');
  // 本体（蝶形）
  oval(6.5, 13, 5.2, 6, '#3a3450');
  oval(16.5, 13, 5.2, 6, '#3a3450');
  rect(9, 10, 6, 4, '#57506e');
  rect(4, 8, 5, 1, '#77708e');
  rect(15, 8, 5, 1, '#77708e');
  // レンズ
  [[6.5, 0], [16.5, 1]].forEach(([cx, n]) => {
    const c = cols[(sel + n) % 4];
    oval(cx, 13, 3.6, 3.6, '#e4e8f6');
    oval(cx, 13, 2.6, 2.6, c[0]);
    rect(cx - 1.5, 12, 2, 1, c[1]);
    px(cx - 1.5, 13, c[1]);
    px(cx + 1.5, 14, '#251728');
    if (f % 12 >= 10) rect(cx - 1, 12, 3, 3, '#ffffff');
  });
  // 側面ダイヤルと鼻当て
  const d = Math.floor(f / 3) % 4;
  const off = [[0, 0], [1, 0], [1, 1], [0, 1]][d];
  [[2, 17], [20, 17]].forEach(([x, y]) => {
    rect(x, y, 2, 2, '#c4c9dc');
    px(x + off[0], y + off[1], '#d8303c');
  });
  poly([[9.5, 18.5], [11.5, 14.5], [13.5, 18.5]], '#b9bfd4');
  rect(11, 19, 2, 1, '#77708e');
  rect(8, 21, 8, 1, '#8d93ac');
  rect(11, 20, 2, 1, '#8d93ac');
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
return optic_phoropter_lens_8bit;
}
]);
