window.pixelBatch("7911-8bit",[
function(){
const marina_power_pedestal_8bit = (() => {
  // マリーナ給電柱　12fps・48コマ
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
  const lv = [0, 1, 2, 1][Math.floor(f / 6) % 4];
  // 桟橋
  rect(3, 19, 16, 2, '#b87840');
  rect(3, 19, 16, 1, '#e0a860');
  for (let x = 6; x <= 16; x += 4) px(x, 20, '#6c3c20');
  // 柱
  rect(7, 8, 8, 11, '#f4f8ff');
  rect(13, 8, 2, 11, '#b4c0dc');
  rect(7, 8, 8, 2, '#24408c');
  rect(7, 16, 8, 3, '#24408c');
  rect(7, 16, 8, 1, '#4874d0');
  // 差込口
  rect(9, 11, 3, 3, '#38507c');
  px(9, 12, '#ffd83c'); px(11, 12, '#ffd83c');
  // ランプ
  rect(8, 6, 6, 2, '#24408c');
  oval(10.5, 4.5, 2.7, 2.6, ['#2878c8', '#38a8f0', '#80e0ff'][lv]);
  px(9, 4, '#e8fcff');
  if (lv === 2) {
    for (const [x, y] of [[6, 4], [5, 4], [15, 4], [16, 4], [6, 2], [15, 2]]) dot(x, y, '#38b4f8');
  } else if (lv === 1) {
    dot(6, 4, '#88d4ff'); dot(15, 4, '#88d4ff');
  }
  // 巻かれた給電ケーブル
  const s = Math.round(wave(f, 24) * 0.6);
  line(12, 14, 17, 11, '#e8a810');
  for (const y of [12, 14, 16]) {
    rect(16 + s, y - 1, 4, 1, '#ffe048');
    px(15 + s, y, '#e8a810'); px(20 + s, y, '#e8a810');
    rect(16 + s, y, 4, 1, '#f8c420');
  }
  line(18 + s, 17, 16, 18, '#e8a810');
  // 水面のきらめき
  const t = Math.floor(f / 8) % 3;
  dot(3 + t, 17, '#58c0f0'); dot(4 + t, 17, '#58c0f0');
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
return marina_power_pedestal_8bit;
},
function(){
const submerged_ruin_steps_8bit = (() => {
  // 水底の石段　12fps・48コマ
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
  rect(2, 8, 19, 13, '#14606c');
  rect(2, 8, 19, 3, '#2c98a0');
  rect(2, 18, 19, 3, '#0c4454');
  // 石段
  const steps = [[11, 9, '#c8d4c0', '#8c9c90'], [8, 12, '#a0bcb0', '#648488'], [5, 15, '#789c9c', '#486c78'], [2, 18, '#5c8890', '#345864']];
  for (const [x, y, top, face] of steps) {
    rect(x, y, 21 - x, 3, face);
    rect(x, y, 21 - x, 1, top);
    px(x + 4, y + 2, '#2c4c58'); px(x + 10 > 20 ? 20 : x + 10, y + 1, '#2c4c58');
    px(x + 1, y, '#58b848'); px(x + 2, y, '#58b848'); px(x + 1, y + 1, '#2c8038');
  }
  // 水上の遺跡柱と苔
  rect(14, 4, 4, 5, '#c8d4c0');
  rect(17, 4, 1, 5, '#8c9c90');
  rect(13, 3, 6, 1, '#e4ecd8');
  px(15, 6, '#7c8c80'); px(16, 7, '#7c8c80');
  rect(13, 3, 3, 1, '#58b848'); px(14, 4, '#2c8038');
  // 揺れる水面
  for (let x = 2; x <= 20; x++) {
    const y = 8 + Math.round(wave(f, 24, x * 0.7) * 0.5);
    px(x, y, '#e0ffff');
    if (y === 7) px(x, 8, '#58c8c8');
  }
  // 網目の光
  for (let y = 11; y <= 19; y++) {
    for (let x = 3; x <= 19; x++) {
      const a = wave(f, 48, x * 0.9 + y * 0.7) + wave(f, 24, y * 1.3 - x * 0.6);
      if (a > 1.45) px(x, y, '#98f0e0');
    }
  }
  // 小魚
  const fx = 3 + Math.round((1 - Math.cos(f / 48 * Math.PI * 2)) * 3);
  rect(fx + 1, 13, 2, 2, '#ff9020'); px(fx, 12 + (f % 8 < 4 ? 0 : 1), '#ffb040'); px(fx, 14, '#ffb040'); px(fx + 2, 13, '#251728');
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
return submerged_ruin_steps_8bit;
},
function(){
const bg_alpine_meadow_haystacks_8bit = (() => {
  // アルプスの干し草丘　12fps・48コマ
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
  rect(3, 3, 18, 18, '#58b0f0');
  rect(3, 8, 18, 4, '#98d8ff');
  // 雪峰
  const peak = (cx, top, h) => {
    for (let j = 0; j < h; j++) {
      for (let x = cx - j; x <= cx + j; x++) {
        if (x >= 3 && x <= 20) px(x, top + j, j < 2 || (j === 2 && (x + cx) % 2 === 0) ? '#ffffff' : x > cx ? '#4c60a0' : '#7488c4');
      }
    }
  };
  peak(8, 6, 7);
  peak(16, 7, 7);
  // 流れる雲
  const c = Math.floor(f / 3) % 16;
  for (const [ox, oy] of [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1], [2, -1]]) px(3 + (c + ox + 2) % 18, 5 + oy, '#ffffff');
  px(17, 4, '#fff27a'); px(18, 4, '#fff27a'); px(17, 5, '#fff27a'); px(18, 5, '#ffd830');
  // 緑の丘
  for (let x = 3; x <= 20; x++) {
    const top = 12 + Math.round(Math.sin(x * 0.4 + 1) * 1.2);
    for (let y = top; y <= 20; y++) px(x, y, y === top ? '#a0e050' : y > 17 ? '#2c8c38' : '#54b840');
  }
  // 干し草塚
  const stack = (x, y, big) => {
    const rows = big ? ['...k...', '..YyO..', '.YYyOO.', '.YyYOO.', 'YYyYOOO', 'YyYYyOO', '.ddddd.'] : ['..k..', '.YyO.', '.YYO.', 'YyYOO', '.ddd.'];
    art(x, y, rows, { k: '#6c3c18', Y: '#ffd848', y: '#fff098', O: '#d89420', d: '#1c6430' });
  };
  stack(5, 12, true);
  stack(14, 11, false);
  // 波打つ草穂
  for (let x = 4; x <= 19; x += 3) {
    const k = Math.round(wave(f, 24, -x * 0.5));
    px(x, 19, '#a0e050'); px(x + k, 18, '#d8f878');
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
return bg_alpine_meadow_haystacks_8bit;
},
function(){
const person_bird_bander_ranger_8bit = (() => {
  // 野鳥観察員　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  const lift = f % 48 >= 18 && f % 48 < 34 ? 1 : 0;
  // 体とベスト
  art(5, 13, [
    '..CCCCCCCC..',
    '.CVVCCCCVVC.',
    'CCVVVwwVVVCC',
    'CCVpVwwVpVCC',
    '.SVVVwwVVVS.',
    '..bbbbbbbb..',
    '..bbb..bbb..',
    '..ddd..ddd..'
  ], { C: '#c8b068', V: '#5c8038', w: '#ece0b0', p: '#3c5828', S: '#f8b890', b: '#8c5c30', d: '#503420' });
  // 顔
  rect(8, 8, 7, 5, '#ffcca0');
  rect(7, 8, 1, 4, '#7c4420'); rect(15, 8, 1, 4, '#7c4420');
  px(11, 12, '#b85040');
  // つば広帽
  rect(8, 3, 7, 3, '#c8b068');
  rect(9, 3, 4, 1, '#ead894');
  rect(8, 5, 7, 1, '#5c8038');
  rect(5, 6, 13, 2, '#c8b068');
  rect(5, 6, 13, 1, '#ead894');
  // 双眼鏡
  const by = 9 - lift;
  rect(7, by, 4, 4, '#38304c');
  rect(12, by, 4, 4, '#38304c');
  rect(11, by + 1, 1, 2, '#6c6488');
  rect(8, by + 1, 2, 2, '#48b8f0'); px(8, by + 1, '#ffffff');
  rect(13, by + 1, 2, 2, '#48b8f0'); px(13, by + 1, '#ffffff');
  rect(6, by + 2, 1, 3, '#ffcca0'); rect(16, by + 2, 1, 3, '#ffcca0');
  // 肩の双葉
  const s = Math.round(wave(f, 24));
  px(18, 14, '#2c7830'); px(18, 13, '#2c7830');
  rect(19 + s, 11, 2, 2, '#78d048');
  rect(16 + s, 12, 2, 1, '#78d048');
  // 小鳥
  const up = f % 8 < 4 ? 0 : 1;
  const bx = 18, y = 3 + Math.round(wave(f, 24));
  rect(bx, y + 1, 3, 2, '#2c80e0'); px(bx - 1, y + 1, '#ffb020'); px(bx, y + 1, '#251728');
  px(bx + 2, y + 2, '#a0d8ff');
  px(bx + 1, y + (up ? 0 : 3), '#1c54a8'); px(bx + 2, y + (up ? 0 : 3), '#1c54a8');
  if (f % 24 < 12) { dot(3, 4, '#d88818'); dot(3, 5, '#d88818'); dot(3, 6, '#d88818'); dot(2, 6, '#d88818'); dot(4, 4, '#d88818'); }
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
return person_bird_bander_ranger_8bit;
},
function(){
const pachisi_cross_cloth_8bit = (() => {
  // パチーシの十字布盤　12fps・48コマ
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
  const red = '#c8283c', gold = '#ffc838';
  rect(8, 3, 7, 17, red);
  rect(3, 8, 17, 7, red);
  rect(11, 3, 1, 17, gold);
  rect(3, 11, 17, 1, gold);
  for (let k = 4; k <= 18; k += 2) { px(9, k, '#8c1430'); px(13, k, '#8c1430'); px(k, 9, '#8c1430'); px(k, 13, '#8c1430'); }
  art(9, 9, ['..g..', '.gGg.', 'gGrGg', '.gGg.', '..g..'], { g: gold, G: '#fff090', r: '#8c1430' });
  const pawn = (x, y, c, h) => {
    art(x, y, ['.hh.', '.cc.', 'cccc', 'kkkk'], { h: h, c: c, k: '#251728' });
  };
  pawn(10, 2, '#2c70e0', '#88c0ff');
  pawn(2, 8, '#28a050', '#80e890');
  pawn(17, 8, '#f0a010', '#ffe878');
  // 赤い駒が一歩跳ねる
  const t = f % 48;
  const step = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
  const jump = (t >= 8 && t < 16) || (t >= 32 && t < 40) ? Math.round(Math.sin(((t % 8) / 8) * Math.PI) * 2) : 0;
  pawn(10, 17 - Math.round(step * 2) - jump, '#ff5848', '#ffc0a8');
  // 子安貝
  const b = f % 24 < 12 ? Math.round(Math.sin((f % 12) / 12 * Math.PI) * 2) : 0;
  const shell = (x, y) => art(x, y, ['.ww.', 'wkkw', '.ss.'], { w: '#fffaf0', k: '#b08858', s: '#d8c4a0' });
  shell(16, 16 - b);
  shell(3, 17);
  shell(4, 3);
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
return pachisi_cross_cloth_8bit;
},
function(){
const electric_multi_cooker_8bit = (() => {
  // 電気マルチ調理鍋　12fps・48コマ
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
  // 本体
  rect(4, 11, 15, 8, '#b8c0d4');
  rect(4, 11, 3, 8, '#e8eef8');
  rect(16, 11, 3, 8, '#7c84a0');
  rect(5, 19, 13, 1, '#38344c');
  rect(5, 20, 2, 1, '#38344c'); rect(16, 20, 2, 1, '#38344c');
  // 持ち手
  rect(2, 12, 2, 3, '#38344c'); rect(19, 12, 2, 3, '#38344c');
  // 蓋
  rect(4, 9, 15, 2, '#4c4864');
  rect(6, 7, 11, 2, '#6c6888');
  rect(6, 7, 6, 1, '#a8a4c4');
  rect(3, 10, 17, 1, '#2c2840');
  rect(8, 6, 4, 1, '#38344c');
  // 操作パネル
  rect(7, 13, 9, 5, '#2c2840');
  rect(9, 14, 5, 1, f % 24 < 12 ? '#48f0a0' : '#28b878');
  oval(11, 16.3, 1.6, 1.4, '#2890ff');
  px(10, 16, '#b0e0ff');
  px(8, 16, '#ff9a30'); px(14, 16, '#e8eef8');
  // 蒸気切替弁
  const v = f % 6 < 3 && f % 24 < 14 ? 1 : 0;
  rect(13 + v, 4, 4, 2, '#e8303c');
  px(13 + v, 4, '#ff9088');
  rect(14, 6, 2, 1, '#8c1c2c');
  // 蒸気
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 8) % 24;
    const y = 4 - Math.floor(t / 8);
    const x = 12 - Math.floor(t / 4);
    const c = '#a4a8c8';
    dot(x, y, c); dot(x - 1, y, '#c8cce4');
    if (t > 6 && t < 18) { dot(x, y - 1, '#c8cce4'); dot(x - 1, y - 1, c); }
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
return electric_multi_cooker_8bit;
},
function(){
const alphabet_letter_stamps_8bit = (() => {
  // 文字はんこ箱　12fps・48コマ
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
  // 開いた蓋
  rect(4, 3, 15, 8, '#b86c28');
  rect(5, 4, 13, 7, '#6c3418');
  rect(5, 4, 13, 1, '#502410');
  // 箱の内側
  rect(3, 11, 17, 5, '#4c2010');
  // はんこ
  const t = f % 48;
  const lift = t >= 8 && t < 32 ? Math.round(Math.sin((t - 8) / 24 * Math.PI) * 4) : 0;
  const stamp = (x, y) => {
    art(x, y, [
      '.oo',
      'ooO',
      '.O.',
      'WWw',
      'WWw',
      'rrR'
    ], { o: '#ffc870', O: '#c87830', W: '#ffe0a8', w: '#d8a058', r: '#f04848', R: '#a81c2c' });
  };
  stamp(5, 7); stamp(13, 7); stamp(17, 7);
  stamp(9, 8 - lift);
  // 手前の板
  rect(3, 14, 17, 6, '#d88c38');
  rect(3, 14, 17, 1, '#ffc470');
  rect(3, 19, 17, 1, '#8c4c1c');
  rect(19, 14, 1, 6, '#a86024');
  px(5, 17, '#a86024'); px(6, 17, '#a86024'); px(16, 16, '#a86024'); px(17, 16, '#a86024');
  rect(10, 16, 3, 2, '#ffd838'); px(11, 17, '#8c5c10');
  if (t >= 31 && t < 37) { dot(8, 6, '#ff9818'); dot(13, 5, '#ff9818'); dot(7, 5, '#ffc838'); dot(14, 4, '#ffc838'); }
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
return alphabet_letter_stamps_8bit;
},
function(){
const apothecary_scale_counter_8bit = (() => {
  // 古風な調剤棚　12fps・48コマ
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
  rect(4, 4, 15, 15, '#8c4c24');
  rect(3, 2, 17, 2, '#c07c3c');
  rect(3, 2, 17, 1, '#e8a860');
  rect(3, 15, 17, 1, '#c07c3c');
  rect(4, 19, 3, 2, '#5c2c14'); rect(16, 19, 3, 2, '#5c2c14');
  // ガラス戸
  rect(5, 5, 6, 10, '#284058');
  rect(12, 5, 6, 10, '#284058');
  rect(5, 9, 6, 1, '#c07c3c'); rect(12, 9, 6, 1, '#c07c3c');
  // 薬瓶
  const jar = (x, y, c, h) => { px(x, y, '#e8d8b0'); rect(x, y + 1, 2, 3, c); px(x, y + 1, h); px(x, y + 2, '#fff8e0'); };
  jar(5, 5, '#e08818', '#ffcc58'); jar(8, 5, '#2870d8', '#78b8ff');
  jar(12, 5, '#2870d8', '#78b8ff'); jar(15, 5, '#e08818', '#ffcc58');
  jar(6, 11, '#2870d8', '#78b8ff'); jar(9, 11, '#e08818', '#ffcc58');
  jar(13, 11, '#e08818', '#ffcc58'); jar(16, 11, '#2870d8', '#78b8ff');
  // 引き出し
  rect(5, 16, 6, 2, '#a86030'); rect(12, 16, 6, 2, '#a86030');
  rect(7, 17, 2, 1, '#ffd048'); rect(14, 17, 2, 1, '#ffd048');
  // ガラスを横切る光沢
  const s = (f % 32) - 2;
  for (let j = 0; j < 10; j++) {
    const x = s + 9 - j;
    if ((x >= 5 && x <= 10) || (x >= 12 && x <= 17)) px(x, 5 + j, '#e8fcff');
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
return apothecary_scale_counter_8bit;
},
function(){
const usb_midi_breath_pipe_8bit = (() => {
  // 電子ウインド楽器　12fps・48コマ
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
  // 斜めの管
  for (let i = 0; i <= 12; i++) {
    const x = 4 + i, y = 17 - i;
    rect(x, y - 1, 3, 3, '#38344c');
    px(x, y - 1, '#c8d0e4');
    px(x + 1, y - 1, '#e8eef8');
    px(x + 2, y + 1, '#1c1830');
  }
  // 吹き口
  rect(16, 3, 3, 3, '#9aa4c0');
  rect(18, 2, 3, 2, '#38344c');
  px(16, 3, '#ffffff');
  // ベル端
  rect(3, 17, 4, 4, '#b8c0d8');
  rect(3, 17, 2, 2, '#e8eef8');
  px(6, 20, '#687090');
  // タッチキー
  for (const i of [3, 6, 9]) {
    oval(3 + i, 15.5 - i, 1.2, 1.2, '#e0e6f4');
    px(3 + i, 15 - i, '#ffffff');
    px(4 + i, 16 - i, '#7c84a4');
  }
  // 下から上へ波打つ青い光
  const head = Math.floor(f % 24 * 0.7);
  for (let i = 1; i <= 12; i++) {
    const d = head - i;
    px(5 + i, 17 - i, d >= 0 && d < 3 ? '#a0f8ff' : d >= 3 && d < 6 ? '#28b8ff' : '#1c5cb0');
  }
  const note = (x, y, c) => { dot(x, y, c); dot(x + 1, y, c); dot(x + 1, y - 1, c); dot(x + 1, y - 2, c); dot(x + 2, y - 2, c); };
  note(3, 8 - Math.floor((f % 24) / 6), '#18a8d8');
  note(15, 18 - Math.floor(((f + 12) % 24) / 6), '#e04888');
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
return usb_midi_breath_pipe_8bit;
},
function(){
const seismic_shake_table_8bit = (() => {
  // 耐震実験台　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  const base = Math.round(wave(f, 12) * 1);
  // 固定台
  rect(3, 20, 17, 1, '#4c4864');
  // ばね
  for (const x of [5, 15]) {
    px(x, 18, '#c8d0e0'); px(x + 1, 18, '#c8d0e0'); px(x + 2, 18, '#8890a8');
    px(x + 1 + base, 19, '#e8eef8'); px(x + 2 + base, 19, '#8890a8');
  }
  // 振動台
  rect(3 + base, 16, 17, 2, '#a8b0c4');
  rect(3 + base, 16, 17, 1, '#e0e6f0');
  px(5 + base, 17, '#ffd030'); px(11 + base, 17, '#ffd030'); px(17 + base, 17, '#ffd030');
  // 模型ビル（高い方と低い方で別のリズム）
  const tower = (x, w, h, bend, roof) => {
    for (let j = 0; j < h; j++) {
      const y = 15 - j;
      const o = base + Math.round(bend * (j / (h - 1)) ** 2);
      rect(x + o, y, w, 1, '#f4f6ff');
      px(x + w - 1 + o, y, '#a8b4d4');
      if (j % 3 === 1) { rect(x + 1 + o, y, 2, 1, '#2c80e0'); if (w > 5) px(x + 4 + o, y, '#2c80e0'); }
      if (j === h - 1) rect(x + o, y - 1, w, 1, roof);
    }
  };
  tower(5, 4, 12, wave(f, 24) * 2.2, '#e83c44');
  tower(12, 6, 7, wave(f, 16) * 1.3, '#28a868');
  if (f % 12 < 6) { dot(2, 13, '#ff9418'); dot(2, 14, '#ff9418'); dot(21, 7, '#ff9418'); dot(21, 8, '#ff9418'); }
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
return seismic_shake_table_8bit;
}
]);
