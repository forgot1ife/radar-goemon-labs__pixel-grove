window.pixelBatch("7921-8bit",[
function(){
const mesh_produce_bag_8bit = (() => {
  // 網目の買い物袋　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const s = wave(f, 24);
  const off = (y) => Math.round(s * (y - 3) / 12);
  // 持ち手
  rect(9, 2, 5, 2, '#d8a860');
  for (let y = 3; y <= 9; y++) {
    const k = (y - 3) / 6;
    px(9 - Math.round(k * 3) + off(y), y, '#e8c884');
    px(13 + Math.round(k * 3) + off(y), y, '#c89c5c');
  }
  // 袋の生成り地
  const widths = [13, 15, 17, 17, 17, 15, 13, 9];
  widths.forEach((w, j) => {
    const y = 11 + j + 1;
    rect(11 - (w - 1) / 2 + off(y), y, w, 1, '#f4e4b8');
  });
  // 果物（赤いリンゴと橙のオレンジ）
  const o = off(15);
  oval(7.5 + o, 15.5, 3.6, 3.6, '#8c1028');
  oval(7.3 + o, 15.2, 2.7, 2.7, '#ee3038');
  px(6 + o, 14, '#ffb0b0');
  oval(14.5 + o, 15, 3.6, 3.6, '#b85400');
  oval(14.3 + o, 14.7, 2.7, 2.7, '#ffa018');
  px(13 + o, 13, '#ffe890');
  rect(7 + o, 11, 1, 2, '#5a3010'); px(8 + o, 11, '#3ca030'); px(9 + o, 11, '#3ca030');
  px(15 + o, 11, '#3ca030'); px(14 + o, 11, '#3ca030');
  // 生成りの網目
  const sh = s > 0.4 ? 1 : 0;
  for (let y = 13; y <= 19; y++) {
    const w = widths[y - 12];
    for (let i = 0; i < w; i++) {
      const x = 11 - (w - 1) / 2 + i;
      const a = (x + y + sh) % 5 === 0, b = (x - y + 40 + sh) % 5 === 0;
      if (a || b) px(x + off(y), y, a && b ? '#fff8e0' : '#f0d498');
    }
  }
  // 口の縁
  rect(5 + off(10), 10, 13, 2, '#e8c884');
  rect(5 + off(10), 10, 13, 1, '#fff0c4');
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
return mesh_produce_bag_8bit;
},
function(){
const foot_arch_tendon_8bit = (() => {
  // 土踏まずのアーチ　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const t = f % 24;
  const load = t < 4 ? 0 : t < 12 ? Math.sin((t - 4) / 8 * Math.PI / 2) : t < 16 ? 1 - (t - 12) / 4 * 1.3 : t < 20 ? -0.3 + (t - 16) / 4 * 0.3 : 0;
  const d = Math.round(load * 2);
  // 荷重の矢印
  const ay = 2 + Math.max(0, d);
  art(6, ay, ['.bbb.', '.bBb.', 'bbBbb', '.bbb.', '..b..'], { b: '#2878e0', B: '#88c8ff' });
  // 足の肌
  for (let x = 3; x <= 20; x++) {
    const arch = x >= 6 && x <= 17 ? Math.sin((x - 6) / 11 * Math.PI) : 0;
    const bot = Math.round(19 - arch * (4 - d));
    const top = x < 6 ? 12 : x < 11 ? 8 + Math.max(0, d) : Math.min(16, 8 + Math.round((x - 10) * 0.8) + Math.max(0, Math.round(d * (1 - (x - 10) / 10))));
    for (let y = top; y <= bot; y++) px(x, y, y >= bot - 0 ? '#e08c70' : '#ffc8a8');
  }
  // 骨
  const bone = (x, y) => { oval(x, y, 1.4, 1.3, '#fff6dc'); px(x + 1, y + 1, '#d8bc88'); };
  const q = Math.max(0, d);
  bone(5, 15);
  bone(8, 12 + q);
  bone(11, 11 + q);
  bone(14, 13 + Math.round(q / 2));
  bone(17, 15);
  px(19, 17, '#fff6dc');
  rect(8, 9 + q, 2, 2, '#fff6dc');
  // 赤い弾力腱
  let prev = null;
  for (let x = 5; x <= 18; x += 1) {
    const y = Math.round(17 - Math.sin((x - 5) / 13 * Math.PI) * (3.5 - load * 2));
    if (prev !== null) line(x - 1, prev, x, y, '#e8242c');
    prev = y;
  }
  px(5, 17, '#8c0c20'); px(18, 17, '#8c0c20');
  // 地面
  rect(3, 20, 18, 1, '#6c6c94');
  if (t >= 13 && t < 19) { dot(10, 18, '#ffb020'); dot(13, 18, '#ffb020'); dot(11, 19, '#ffd860'); dot(12, 19, '#ffd860'); }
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
return foot_arch_tendon_8bit;
},
function(){
const rehab_pedal_exerciser_8bit = (() => {
  // リハビリペダル機　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const a = f / 24 * Math.PI * 2;
  // 脚
  line(8, 17, 4, 19, '#2450a8'); line(14, 17, 18, 19, '#2450a8');
  rect(2, 20, 6, 1, '#8890a8'); rect(15, 20, 6, 1, '#8890a8');
  // 左右の固定帯付きペダル（半周ずれて回る）
  const pedal = (side, ph) => {
    const x = 11 + side * 6 + Math.round(Math.cos(a + ph) * side);
    const y = 12 + Math.round(Math.sin(a + ph) * 4);
    line(11 + side * 3, 14, x, y + 1, '#c8d0e0');
    rect(x - 2, y, 5, 2, '#58546c');
    rect(x - 2, y, 5, 1, '#c8c8e0');
    rect(x - 1, y - 3, 3, 1, '#38344c');
    rect(x - 2, y - 2, 1, 2, '#38344c');
    rect(x + 2, y - 2, 1, 2, '#38344c');
  };
  pedal(-1, 0);
  pedal(1, Math.PI);
  // 青い小型本体
  rect(8, 10, 7, 9, '#2474d8');
  rect(9, 9, 5, 1, '#2474d8');
  rect(8, 10, 2, 9, '#58b0ff');
  rect(13, 10, 2, 9, '#14489c');
  // 回転軸
  oval(11, 14, 2.2, 2.2, '#e8eef8');
  px(11 + Math.round(Math.cos(a)), 14 + Math.round(Math.sin(a)), '#38344c');
  px(11, 14, '#38344c');
  // 表示窓
  rect(8, 3, 7, 5, '#38344c');
  rect(9, 4, 5, 3, '#103828');
  const n = Math.floor(f / 4) % 5;
  px(9 + n, 5, '#58ffa0'); px(9 + (n + 2) % 5, 6, '#58ffa0'); px(9 + (n + 4) % 5, 4, '#58ffa0');
  rect(11, 8, 1, 1, '#8890a8');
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
return rehab_pedal_exerciser_8bit;
},
function(){
const fx_electric_arc_coil_8bit = (() => {
  // 放電アーク　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  // 電極の柱
  for (const x of [3, 15]) {
    rect(x + 1, 12, 3, 7, '#c87c28');
    for (let y = 13; y <= 18; y += 2) rect(x + 1, y, 3, 1, '#ffd068');
    rect(x, 19, 5, 2, '#4c4864');
    rect(x, 19, 5, 1, '#8c88a8');
  }
  // 蒼白い光核
  const p = f % 8 < 4 ? 0 : 1;
  for (const x of [5, 17]) {
    oval(x, 9, 3, 3, '#5890f8');
    oval(x, 9, 2.1, 2.1, p ? '#c8f4ff' : '#98dcff');
    px(x - 1, 8, '#ffffff');
  }
  // 稲妻
  const rnd = (n) => {
    const v = Math.sin((f % 48) * 91.7 + n * 37.3) * 4375.85;
    return v - Math.floor(v);
  };
  const pts = [[7, 9]];
  [9, 11, 13].forEach((x, i) => pts.push([x, 9 + Math.round((rnd(i) * 3 + 1.2) * ((i + f) % 2 ? 1 : -1))]));
  pts.push([15, 9]);
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    line(x0, y0 + 1, x1, y1 + 1, '#8c30e8');
    line(x0, y0, x1, y1, '#ffffff');
  }
  // 枝分かれ
  for (let b = 0; b < 2; b++) {
    const [x, y] = pts[1 + b * 2];
    const dir = y < 9 ? -1 : 1;
    const ex = x + (rnd(5 + b) < 0.5 ? -2 : 2);
    const ey = Math.max(3, Math.min(18, y + dir * (2 + Math.round(rnd(8 + b) * 3))));
    line(x, y, ex, ey, '#b860ff');
    dot(ex + (b ? 1 : -1), ey + dir, '#d098ff');
  }
  for (let k = 0; k < 2; k++) dot(3 + Math.round(rnd(11 + k) * 16), 3 + Math.round(rnd(14 + k) * 2), '#9848f0');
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
return fx_electric_arc_coil_8bit;
},
function(){
const ui_game_auto_sort_bag_8bit = (() => {
  // 持ち物自動整頓ボタン　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const t = f % 48;
  const spin = t < 32 ? (1 - Math.cos(t / 32 * Math.PI)) / 2 : 1;
  const base = spin * Math.PI * 2;
  const cx = 11.5, cy = 11.5;
  // 回転する二本の矢印
  for (let k = 0; k < 2; k++) {
    const a0 = base + k * Math.PI + 0.25;
    for (let i = 0; i <= 26; i++) {
      const a = a0 + i / 26 * 2.0;
      px(cx + Math.cos(a) * 7.7, cy + Math.sin(a) * 7.7, '#28a848');
      px(cx + Math.cos(a) * 6.8, cy + Math.sin(a) * 6.8, i > 8 ? '#80f080' : '#48d860');
    }
    const h = a0 + 2.05;
    for (let j = 0; j <= 3; j++) {
      const aa = h + j * 0.14;
      const w = 1.8 - j * 0.55;
      for (let r = -w; r <= w; r += 0.5) px(cx + Math.cos(aa) * (7.2 + r), cy + Math.sin(aa) * (7.2 + r), '#48d860');
    }
  }
  // 革袋
  const pop = t >= 32 && t < 36 ? 1 : 0;
  const y = 0 - pop;
  art(7, 7 + y, [
    '..LLLLL..',
    '...bBb...',
    '..yyyyy..',
    '.bLLBBBb.',
    'bLLBBBBBd',
    'bLBByyBBd',
    'bBBByyBBd',
    'bBBBBBBdd',
    '.dddddd..'
  ], { L: '#e8a050', B: '#b86c2c', b: '#c87c34', d: '#7c4018', y: '#ffd840' });
  if (t >= 32 && t < 44) {
    const r = t < 36 ? 0 : t < 40 ? 1 : 2;
    for (const [x, yy, dx, dy] of [[5, 5, -1, -1], [18, 5, 1, -1], [5, 18, -1, 1], [18, 18, 1, 1]]) {
      dot(x + dx * r, yy + dy * r, '#ffb818');
      if (r < 2) dot(x + dx * (r + 1), yy + dy * (r + 1), '#ffe060');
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
return ui_game_auto_sort_bag_8bit;
},
function(){
const hydrobike_water_cycle_8bit = (() => {
  // 水上自転車　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  R(5, 15, 14, 2, '#1f86c4'); R(6, 15, 12, 1, '#55c8ee'); P(19, 15, '#1f86c4');
  R(7, 17, 2, 1, '#8d93ad'); R(15, 17, 2, 1, '#8d93ad');
  R(4, 18, 15, 3, '#35c6ee'); R(5, 18, 13, 1, '#c4f6ff'); R(5, 20, 13, 1, '#1b7fb4'); R(19, 19, 2, 1, '#35c6ee'); P(19, 18, '#8fe6fb');
  L(6, 14, 9, 9, '#e8323c'); L(9, 9, 16, 9, '#ff5a52'); L(9, 9, 11, 14, '#e8323c'); L(11, 14, 16, 9, '#e8323c'); L(6, 14, 11, 14, '#b81f34'); L(16, 9, 17, 14, '#e8323c');
  R(7, 6, 4, 2, '#8a4a28'); R(7, 6, 3, 1, '#c47a42');
  L(16, 8, 16, 5, '#aab2cc'); R(15, 4, 4, 1, '#59607c'); P(18, 5, '#59607c');
  R(10, 13, 3, 3, '#ffc928'); P(11, 14, '#7a4a10');
  const a = f / 24 * Math.PI * 2;
  for (const s of [0, Math.PI]) {
    const x = Math.round(11 + Math.cos(a + s) * 3), y = Math.round(13.6 + Math.sin(a + s) * 2.6);
    D(x, y, '#251728'); D(x + 1, y, '#e8ecff'); D(x - 1, y, '#e8ecff');
  }
  if (f % 6 < 3) R(3, 16, 1, 4, '#d9a53a'); else R(2, 17, 3, 2, '#d9a53a');
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 8) % 24;
    if (t < 16) { D(3 - (t > 9 ? 1 : 0), 20 - Math.round(Math.sin(t / 16 * Math.PI) * 5), t % 8 < 4 ? '#5fb8e8' : '#9fe0ff'); }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hydrobike_water_cycle_8bit;
},
function(){
const mountain_funicular_shed_8bit = (() => {
  // 山頂のケーブル巻き上げ舎　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  for (let x = 2; x <= 20; x++) {
    const top = Math.max(17, 20 - Math.floor((x - 2) * 0.7));
    R(x, top, 1, 21 - top, '#6a4a3a'); P(x, top, '#5fae4c');
  }
  R(6, 17, 15, 3, '#9a98ac'); for (let x = 7; x < 19; x += 4) { P(x, 18, '#62607a'); P(x + 2, 19, '#62607a'); P(x, 17, '#cfcddc'); }
  R(6, 7, 14, 10, '#b9723a'); R(6, 7, 1, 10, '#6b3a22'); R(19, 7, 1, 10, '#6b3a22'); R(6, 7, 14, 1, '#6b3a22'); R(7, 8, 1, 8, '#e0a060');
  R(5, 5, 16, 2, '#7a4890'); R(7, 3, 12, 2, '#9260a8'); R(9, 2, 8, 1, '#b98ccc'); for (let x = 6; x < 20; x += 3) { P(x, 6, '#4a2a62'); P(x + 1, 4, '#5e3878'); }
  R(8, 8, 10, 9, '#2a2242'); R(9, 8, 8, 1, '#1a1430');
  const a = f / 48 * Math.PI * 2, cx = 12.5, cy = 12.5;
  for (let y = 9; y <= 16; y++) for (let x = 9; x <= 16; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d >= 2.8 && d <= 4.1) P(x, y, y < 12 ? '#ff5a4c' : '#d42a34');
  }
  for (let k = 0; k < 4; k++) L(12.5, 12.5, cx + Math.cos(a + k * Math.PI / 2) * 3, cy + Math.sin(a + k * Math.PI / 2) * 3, '#ff7a5a');
  R(12, 12, 2, 2, '#ffd23c');
  L(2, 19, 9, 14, '#4a4660');
  const t = f % 24;
  D(3 + Math.floor(t / 4), 18 - Math.floor(t * 0.18), '#ffd23c');
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mountain_funicular_shed_8bit;
},
function(){
const frost_crystal_rapier_8bit = (() => {
  // 雪結晶レイピア　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  for (let i = 0; i <= 11; i++) {
    const x = 9 + i, y = 13 - i;
    P(x, y, '#c6f4ff'); if (i < 11) { P(x + 1, y, '#55bdee'); P(x, y - 1, '#c6f4ff'); P(x, y + 1, '#2b86cc'); }
  }
  const g = f % 24;
  if (g < 11) { P(9 + g, 13 - g, '#ffffff'); P(10 + g, 12 - g, '#ffffff'); }
  L(3, 20, 6, 17, '#2f4a9a'); L(4, 20, 7, 17, '#4a72cc'); P(4, 19, '#dfe8f8'); P(6, 17, '#dfe8f8');
  R(2, 19, 2, 2, '#dfe8f8'); P(2, 20, '#8fa0c8');
  L(4, 12, 12, 19, '#aab8dc'); L(8, 11, 8, 19, '#e8f0ff'); L(4, 15, 12, 15, '#e8f0ff'); L(5, 18, 11, 12, '#aab8dc');
  P(8, 10, '#ffffff'); P(8, 20, '#aab8dc'); P(3, 15, '#ffffff'); P(13, 15, '#aab8dc');
  R(7, 14, 3, 3, '#4fc8f8'); P(7, 14, '#ffffff'); P(9, 16, '#1f78c0');
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 12) % 48;
    const x = 19 - Math.floor(t / 8) - (k % 2) * 3, y = 4 + Math.floor(t / 4) + k % 3;
    if (t < 40) { D(x, y, '#38a8ea'); if (t % 12 < 4) { D(x + 1, y, '#9fe4ff'); D(x - 1, y, '#9fe4ff'); D(x, y - 1, '#9fe4ff'); D(x, y + 1, '#9fe4ff'); } }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return frost_crystal_rapier_8bit;
},
function(){
const fire_rainbow_horizon_arc_8bit = (() => {
  // 環水平アーク　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  const col = ['#ee2f3c', '#ff8a1e', '#ffe234', '#3ccb52', '#2e8cf0', '#7a52d8'];
  for (let x = 3; x <= 20; x++) {
    const bow = Math.round(Math.pow((x - 11.5) / 8.5, 2) * 2);
    const w = Math.round(Math.sin(x * 0.9 - f * Math.PI / 12) * 0.8);
    const flame = Math.round(1.2 + Math.sin(x * 2.1 + f * Math.PI / 8) * 1.2);
    const top = 10 + bow + w;
    const len = 6 + flame - (x < 4 || x > 19 ? 2 : 0);
    for (let j = 0; j < len && top + j <= 20; j++) P(x, top + j, col[Math.min(5, j)]);
    if ((x * 3 + Math.floor(f / 4)) % 12 === 0) P(x, top + 2, '#fffbd0');
  }
  E(7, 8, 4.4, 3.2, '#ffffff'); E(12.5, 6.2, 4.6, 4.2, '#ffffff'); E(17, 8.4, 3.6, 2.8, '#ffffff');
  R(4, 9, 16, 2, '#ffffff'); R(5, 10, 14, 1, '#c4d4f2'); P(8, 9, '#dbe6fa'); R(14, 8, 3, 1, '#dbe6fa'); R(9, 7, 2, 1, '#dbe6fa');
  const d = Math.floor(f / 6) % 8;
  R(3 + d, 3, 3, 1, '#e8f0ff'); R(18 - Math.floor(d / 2), 4, 2, 1, '#e8f0ff');
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fire_rainbow_horizon_arc_8bit;
},
function(){
const sailmaker_palm_thimble_8bit = (() => {
  // 帆縫い当て　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  const b = Math.round(Math.sin(f / 48 * Math.PI * 2) * 0.8);
  E(11.5, 8.5 + b, 7.2, 6, '#a5602a'); E(11.5, 8 + b, 6.4, 5, '#d08a40'); E(11.5, 9 + b, 4, 3.2, null);
  E(11.5, 14.5, 8.8, 6, '#a5602a'); E(11.5, 13.8, 7.8, 5, '#c97e36'); L(6, 10, 10, 9, '#eeb066');
  E(6, 14, 1.8, 2.4, '#4a2418'); P(6, 16, '#eeb066');
  E(13.5, 14.5, 4.8, 4.6, '#9a6a14'); E(13.5, 14.5, 3.9, 3.7, '#ffcc3c');
  for (const [x, y] of [[13, 12], [15, 12], [12, 14], [14, 14], [16, 14], [13, 16], [15, 16]]) P(x, y, '#a86c10');
  P(12, 12, '#fff2a8'); P(11, 13, '#fff2a8');
  for (const [x, y] of [[4, 17], [6, 19], [9, 19], [19, 12], [18, 18], [5, 11]]) P(x, y, '#f8d8a0');
  const g = f % 24;
  if (g < 10) for (let j = 0; j < 4; j++) { const x = 9 + g - j, y = 12 + j; if (Math.hypot(x - 13.5, y - 14.5) < 3.8) D(x, y, '#ffffff'); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sailmaker_palm_thimble_8bit;
}
]);
