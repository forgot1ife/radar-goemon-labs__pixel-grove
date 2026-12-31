window.pixelBatch("8171-8bit",[
function(){
const stork_clattering_bill_8bit = (() => {
  // カタカタ鳴らすコウノトリの長嘴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 12;
  const o = f < 36 ? (t < 3 ? 0 : t < 5 ? 1 : t < 9 ? 3 : t < 11 ? 1 : 0) : 0;
  const bob = f < 36 && t >= 5 && t < 9 ? 1 : 0;
  // 首と胸の羽
  O(() => {
    R(5, 11, 5, 7, '#ffffff');
    R(4, 15, 7, 4, '#ffffff');
    R(2, 18, 11, 3, '#ffffff');
    R(9, 11, 1, 7, '#c4d0ea');
    R(10, 16, 1, 3, '#c4d0ea');
    R(2, 20, 11, 1, '#4a4668');
    R(3, 19, 2, 1, '#4a4668'); R(7, 19, 2, 1, '#4a4668');
    P(6, 16, '#c4d0ea'); P(7, 17, '#c4d0ea');
  });
  // 上下の嘴
  O(() => {
    for (let i = 0; i < 11; i++) {
      const u = 8 - bob - Math.round(o * i / 10);
      const y = u + Math.floor(i / 5);
      R(10 + i, y, 1, i < 4 ? 3 : i < 9 ? 2 : 1, '#ff5424');
      P(10 + i, y, '#ff9a48');
    }
  });
  O(() => {
    for (let i = 0; i < 10; i++) {
      const y = 11 - bob + Math.round(o * i / 9);
      R(10 + i, y, 1, i < 6 ? 2 : 1, '#e0301c');
    }
  });
  // 頭
  O(() => {
    E(7, 8 - bob, 4.6, 4.6, '#ffffff');
    P(4, 3 - bob, '#ffffff'); P(3, 2, '#ffffff'); P(6, 3 - bob, '#ffffff');
    R(8, 6 - bob, 3, 3, '#e8382c');
    R(8, 7 - bob, 2, 2, '#251728');
    P(8, 7 - bob, '#ffffff');
    P(6, 10 - bob, '#ffa0a8'); P(7, 10 - bob, '#ffa0a8');
    R(4, 11 - bob, 4, 1, '#c4d0ea');
  });
  if (f < 36 && t >= 9) {
    for (const [x, y] of [[18, 3], [20, 15]]) { D(x, y, '#4868a8'); D(x + 1, y + 1, '#4868a8'); D(x + 1, y - 1, '#8aa4d8'); }
  } else if (f < 36 && t < 3) {
    D(16, 2, '#4868a8'); D(17, 17, '#4868a8'); D(17, 2, '#8aa4d8'); D(18, 17, '#8aa4d8');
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
return stork_clattering_bill_8bit;
},
function(){
const cooper_hoop_driver_8bit = (() => {
  // 樽の鉄輪を打ち締める楔形の鉄締め具　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 16;
  const h = t < 6 ? 3 : t < 8 ? 2 : t < 9 ? 1 : t < 12 ? 0 : t < 14 ? 1 : 2;
  // 樽の胴と鉄帯
  O(() => {
    R(2, 17, 18, 4, '#a9602c');
    for (let x = 5; x < 20; x += 4) R(x, 17, 1, 4, '#6e3c22');
    R(3, 17, 1, 4, '#d8904c'); R(11, 17, 1, 4, '#d8904c');
    R(2, 18, 18, 2, '#6c7490');
    R(2, 18, 18, 1, '#aab4cc');
  });
  const dy = 1 - h;
  // 堅木の柄
  O(() => {
    L(17, 5 + dy, 12, 10 + dy, '#c8823c');
    L(18, 6 + dy, 13, 11 + dy, '#8a4a20');
    L(16, 5 + dy, 11, 10 + dy, '#eab068');
    R(17, 4 + dy, 3, 2, '#eab068');
  });
  // 扇形の鉄楔
  O(() => {
    const rows = [[10, 4], [9, 5], [8, 7], [7, 8], [6, 10], [5, 11]];
    rows.forEach(([x, w], j) => {
      const y = 10 + j + dy;
      R(x, y, w, 1, '#8c96b0');
      P(x, y, '#dce4f4'); P(x + 1, y, '#dce4f4');
      P(x + w - 1, y, '#545c78');
    });
    R(10, 10 + dy, 4, 1, '#d8a640');
    R(5, 16 + dy, 11, 1, '#e8eefc');
    R(7, 16 + dy, 7, 1, '#545c78');
  });
  if (t >= 9 && t < 13) {
    const d = t - 9;
    for (const [x, y, m] of [[4, 15, -1], [17, 15, 1]]) {
      D(x + m * Math.floor(d / 2), y - d, '#e88800');
      D(x + m * (Math.floor(d / 2) + 1), y - d + 1, '#ffc020');
      D(x, y + 1 - d * 2, '#ffc020');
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
return cooper_hoop_driver_8bit;
},
function(){
const char_globe_map_maker_8bit = (() => {
  // 地球儀へ世界地図を貼る地球儀職人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(x0, y0, cx, cy, x1, y1, c) {
    for (let i = 0; i <= 32; i++) {
      const t = i / 32, u = 1 - t;
      P(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1, c);
    }
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  // 地球儀の台
  O(() => {
    R(15, 17, 2, 3, '#d89c20');
    R(12, 19, 8, 2, '#a9602c');
    R(12, 19, 8, 1, '#d8904c');
    Q(19, 5, 22, 13, 17, 18, '#ffc428');
  });
  // 回る地球儀
  O(() => {
    const cx = 15, cy = 11, r = 5.4;
    for (let y = 5; y <= 17; y++) {
      for (let x = 9; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > r * r) continue;
        const half = Math.sqrt(Math.max(1, r * r - dy * dy));
        const lon = Math.asin(Math.max(-1, Math.min(1, dx / half))) + f * Math.PI / 24;
        const land = Math.sin(lon * 2 + dy * 0.45) + Math.sin(lon * 3 - dy * 0.8) > 0.55;
        P(x, y, land ? (dx > 2 ? '#2f8a34' : '#6cc83c') : (dx > 2 || dy > 3 ? '#1858b8' : '#38a0f0'));
      }
    }
    P(13, 7, '#e8fbff'); P(12, 8, '#e8fbff');
  });
  // 白い仕事着
  O(() => {
    R(3, 12, 6, 9, '#ffffff');
    R(2, 14, 8, 7, '#ffffff');
    R(8, 14, 2, 7, '#c4d0ea');
    R(5, 12, 2, 4, '#48689c');
    P(5, 17, '#8a93ad'); P(5, 19, '#8a93ad');
  });
  // 頭と丸眼鏡
  O(() => {
    R(3, 4, 6, 8, '#ffd2a8');
    R(3, 2, 6, 2, '#e4e8f4');
    R(2, 3, 2, 6, '#e4e8f4');
    P(4, 4, '#e4e8f4'); P(5, 4, '#e4e8f4');
    R(3, 6, 6, 1, '#8a5a30');
    for (const x of [4, 7]) {
      R(x, 6, 2, 2, '#c8f0ff');
      P(x + 1, 7, '#251728');
    }
    R(5, 10, 4, 1, '#f4f6ff');
    R(5, 9, 4, 1, '#d8dcec');
    P(9, 8, '#f0a888');
  });
  // 地図片を貼る手
  const m = Math.round(osc(2) * 1.4);
  O(() => {
    L(11, 9 + m, 13, 13 + m, '#ffe8a8');
    L(12, 9 + m, 14, 13 + m, '#f0c870');
  });
  O(() => {
    L(8, 15, 10, 13 + m, '#ffffff');
    R(10, 12 + m, 2, 2, '#ffd2a8');
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return char_globe_map_maker_8bit;
},
function(){
const dental_amalgam_capsule_8bit = (() => {
  // 歯科材料を混ぜる小さな混合カプセル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const shake = f < 36 ? [-1, 1][f % 2] : 0;
  const x = shake;
  const tilt = i => i < 6 ? 1 : i < 11 ? 0 : -1;
  O(() => {
    for (let i = 0; i < 17; i++) {
      const cap = i === 0 || i === 16 ? 2 : i === 1 || i === 15 ? 1 : 0;
      const y = 7 + tilt(i) + cap, h = 10 - cap * 2;
      const white = i < 7;
      R(3 + i + x, y, 1, h, white ? '#e8ecf8' : '#48b8f4');
      P(3 + i + x, y, white ? '#ffffff' : '#a8e4ff');
      P(3 + i + x, y + h - 1, white ? '#a8b0cc' : '#1c78c8');
      if (h > 7) P(3 + i + x, y + h - 2, white ? '#c8d0e4' : '#2a94e0');
    }
    R(9 + x, 7, 2, 10, '#8c98bc');
    R(9 + x, 7, 1, 10, '#ffffff');
  });
  // 中で弾む銀粒の窓
  O(() => {
    R(12 + x, 8, 5, 6, '#205080');
    R(12 + x, 8, 5, 1, '#143458');
  });
  const j = Math.floor(f / 2);
  [[0, 0], [3, 3], [1, 4], [3, 1]].forEach(([px, py], i) => {
    const bx = f < 36 ? (px + j * (i % 2 ? 1 : 3)) % 4 : px;
    const by = f < 36 ? (py + j * (i % 2 ? 3 : 1)) % 5 : [4, 4, 3, 4][i];
    P(12 + x + bx, 8 + by + (by < 5 ? 0 : -1), '#ffffff');
    P(13 + x + bx, 8 + by, '#b8c4dc');
  });
  R(4 + x, 10, 3, 1, '#ffffff');
  if (f < 36) {
    const c = f % 4 < 2 ? '#4868a8' : '#8aa4d8';
    for (const y of [9, 10, 13, 14]) D(1, y + (f % 4 < 2 ? 0 : 1), c);
    for (const y of [7, 8, 11, 12]) D(21, y, c);
  }
  const star = (sx, sy) => { D(sx, sy, '#e89800'); D(sx - 1, sy, '#ffc820'); D(sx + 1, sy, '#ffc820'); D(sx, sy - 1, '#ffc820'); D(sx, sy + 1, '#ffc820'); };
  if (f % 16 < 6) star(5, 3);
  if ((f + 8) % 16 < 6) star(17, 19);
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
return dental_amalgam_capsule_8bit;
},
function(){
const chuck_a_luck_cage_8bit = (() => {
  // 砂時計金網で回る鳥籠サイコロ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const G = '#f0b020', H = '#ffe878', Dk = '#a86c10';
  // 真鍮の枠
  O(() => {
    R(2, 6, 2, 13, G); R(19, 6, 2, 13, G);
    R(2, 6, 1, 13, H); R(20, 6, 1, 13, Dk);
    R(2, 5, 2, 1, H); R(19, 5, 2, 1, H);
    R(2, 19, 19, 2, '#a9602c');
    R(2, 19, 19, 1, '#e0984c');
  });
  const u = f < 12 ? 0 : f < 36 ? (f - 12) / 24 : 0;
  const a = (u * u * (3 - 2 * u)) * Math.PI * 2;
  const c = Math.cos(a), s = Math.sin(a);
  R(4, 10, 3, 1, Dk); R(17, 10, 2, 1, Dk);
  // 砂時計型の金網
  for (let y = 1; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) {
      const dx = x - 11, dy = y - 10.5;
      const lx = dx * c + dy * s, ly = -dx * s + dy * c;
      const w = 1.6 + Math.abs(ly) * 0.55;
      if (Math.abs(ly) > 7.5 || Math.abs(lx) > w) continue;
      const rim = Math.abs(ly) > 6 || Math.abs(ly) < 1 || Math.abs(lx) > w - 1;
      P(x, y, rim ? (lx < 0 ? H : G) : (Math.round(lx) + Math.round(ly) + 40) % 3 === 0 ? '#e8b848' : '#fff4cc');
    }
  }
  // 三つのサイコロ
  const rolling = f >= 12 && f < 36;
  const die = (x, y, col) => {
    R(x, y, 3, 3, col);
    R(x, y + 2, 3, 1, col === '#e82c38' ? '#98141c' : col === '#2870e0' ? '#14408c' : '#146a30');
    P(x + 1, y + 1, '#ffffff');
  };
  const hop = i => rolling ? Math.round(Math.abs(Math.sin((f - 12) * Math.PI / 6 + i * 1.1)) * 3) : (f >= 36 && f < 42 && i === 1 ? 1 : 0);
  die(8, 14 - hop(0), '#e82c38');
  die(12, 14 - hop(1), '#2870e0');
  die(10, 11 - hop(2), '#28a850');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return chuck_a_luck_cage_8bit;
},
function(){
const electric_salad_spinner_8bit = (() => {
  // 電動サラダ水切り　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const down = f >= 4 && f < 40 ? 1 : 0;
  // 透明ボウル
  poly([[3, 8], [20.5, 8], [18, 19], [5, 19]], "#bfe8f6");
  // 緑のかごとレタス
  box(5, 11, 13, 6, "#2f9e44");
  box(6, 17, 11, 1, "#1f7434");
  const spin = Math.floor(f / 2);
  for (let x = 5; x <= 17; x++) if ((x + spin) % 4 === 0) box(x, 13, 1, 4, "#1f7434");
  for (let i = 0; i < 4; i++) {
    const x = 5.5 + ((i * 3.5 + f / 4) % 12);
    ell(x, 11 - (i % 2), 2, 2, i % 2 ? "#8fdc3c" : "#5cc23a");
    px(x - 1, 10 - (i % 2), "#d4f77a");
  }
  box(4, 9, 1, 6, "#ffffff");
  box(6, 19, 11, 2, "#c5cfe0");
  box(6, 19, 11, 1, "#ffffff");
  // 白い蓋と橙ボタン
  box(3, 7, 17, 1, "#aab6cc");
  box(4, 5, 15, 2, "#f4f7ff");
  box(6, 4, 11, 1, "#ffffff");
  box(9, 2 + down, 5, 3 - down, "#ff8a2b");
  box(10, 2 + down, 2, 1, "#ffd08a");
  // はじける水滴
  [[5, 12, 0], [17, 10, 7], [16, 16, 14], [6, 16, 20]].forEach(p => {
    const t = (f + p[2]) % 24;
    if (t < 8) dot(p[0], p[1] + Math.floor(t / 3), t < 4 ? "#ffffff" : "#4fc3f7");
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
return electric_salad_spinner_8bit;
},
function(){
const wooden_pantograph_arm_8bit = (() => {
  // 木製パンタグラフ写図器　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const a = 5 + wave(f, 48) * 1;
  const b = Math.sqrt(57 - a * a);
  const L = [3, 11], T = [3 + a, 11 - b], R = [3 + 2 * a, 11], B = [3 + a, 11 + b];
  [[L, T], [T, R], [L, B], [B, R]].forEach(s => {
    line(s[0][0], s[0][1] + 1, s[1][0], s[1][1] + 1, "#b9783a");
    line(s[0][0], s[0][1], s[1][0], s[1][1], "#f6d59a");
  });
  // 固定重り
  box(2, 10, 3, 4, "#4a4f6a");
  px(2, 10, "#8d96b8");
  // 赤鉛筆
  const x = Math.round(R[0]) + 2;
  line(x - 1, 11, x + 1, 11, "#f6d59a");
  for (let j = 4; j <= 13; j++) {
    const px0 = x + Math.floor((13 - j) / 4);
    const tip = j === 4 ? ["#ffb6c8", "#e8809c"] : j === 5 ? ["#e4ecff", "#8c98b8"] : ["#ff5a52", "#c01c30"];
    px(px0, j, tip[0]); px(px0 + 1, j, tip[1]);
  }
  px(x, 14, "#ffe2ae"); px(x + 1, 14, "#d8a060");
  px(x, 15, "#ffe2ae");
  px(x, 16, "#54485e");
  [L, T, R, B].forEach(p => px(p[0], p[1], "#ffc52e"));
  // 描いた小さな弧
  for (let i = -3; i <= 3; i++) dot(14 + i + 2, 20 - Math.floor(Math.abs(i) / 2), "#e8323c");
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
return wooden_pantograph_arm_8bit;
},
function(){
const vintage_luggage_rack_8bit = (() => {
  // 旅館の荷物台　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const sag = Math.round(pulse(f, 8, 18, 28, 40) * 2);
  const gl = 3 + Math.floor(f / 2) % 24;
  // X字の木脚
  [[4, 11, 17, 20], [17, 11, 4, 20]].forEach(s => {
    line(s[0], s[1], s[2], s[3], "#e0913a");
    line(s[0] + 1, s[1], s[2] + 1, s[3], "#a85a20");
  });
  px(11, 15, "#ffe27a"); px(11, 16, "#c98a20");
  box(4, 18, 15, 1, "#8a4618");
  // 奥の桟
  box(3, 4, 17, 2, "#c8762c");
  box(3, 4, 17, 1, "#f0a850");
  // 三本の赤縞ベルト
  [4, 10, 16].forEach(x => {
    box(x, 5, 3, 6 + sag, "#d92e3a");
    box(x + 1, 5, 1, 6 + sag, "#fff0d8");
    px(x + 1, 7 + sag, "#ffd0b0");
    px(x, 7 + sag, "#a81c34"); px(x + 2, 7 + sag, "#a81c34");
  });
  // 手前の桟と真鍮鋲
  [2, 3, 7, 8, 9, 13, 14, 15, 19, 20].forEach(x => { px(x, 10, "#f0a850"); px(x, 11, "#b96624"); });
  if (gl <= 18) { px(gl, 10, "#fff4c0"); px(gl + 1, 10, "#fff4c0"); px(gl, 11, "#f0a850"); }
  [3, 8, 14, 19].forEach((x, i) => {
    px(x, 10, "#ffd83a");
    if (Math.floor(f / 4) % 12 === i * 2) { dot(x, 10, "#ffffff"); dot(x, 9, "#fff3a0"); }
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
return vintage_luggage_rack_8bit;
},
function(){
const portable_ph_probe_meter_8bit = (() => {
  // 携帯pH計　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const d = Math.round(pulse(f, 4, 14, 32, 42) * 2);
  // コード
  line(7, 4, 7, 2, "#4a4f6a");
  line(7, 2, 16, 2, "#4a4f6a");
  line(17, 3, 17, 6 + d, "#4a4f6a");
  // 本体
  box(3, 5, 10, 16, "#1f7fe0");
  box(2, 6, 1, 14, "#1f7fe0");
  box(3, 6, 1, 14, "#66c2ff");
  box(12, 6, 1, 14, "#125aa8");
  box(5, 4, 5, 1, "#66c2ff");
  // 画面と緑バー
  box(4, 7, 8, 7, "#14303c");
  const level = 1 + Math.round(pulse(f, 12, 22, 34, 46) * 4);
  for (let i = 0; i < 5; i++) {
    const h = i + 1;
    if (i < level) box(5 + i + (i > 2 ? 1 : 0), 13 - h, 1, h, i < 3 ? "#38d65a" : "#b6f54a");
  }
  [4, 7, 10].forEach((x, i) => box(x, 16, 2, 2, i === 1 ? "#ffd23f" : "#f4f7ff"));
  box(5, 19, 6, 1, "#bfe4ff");
  // 電極棒
  box(16, 6 + d, 3, 3, "#1f7fe0");
  box(16, 9 + d, 3, 6, "#f4fbff");
  box(18, 9 + d, 1, 6, "#b4cde0");
  box(17, 11 + d, 1, 3, "#8fa0c0");
  px(17, 15 + d, "#d8ecff");
  // 水色の雫
  ell(17.5, 19.5, 3.4, 1.4, "#38b6f0");
  box(16, 19, 2, 1, "#c4f0ff");
  if (d === 2) {
    const s = Math.floor(f / 3) % 3;
    dot(14 - (s > 1 ? 0 : 0), 19 - s, "#38b6f0");
    dot(21, 19 - s, "#38b6f0");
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
return portable_ph_probe_meter_8bit;
},
function(){
const pneumatic_trash_chute_8bit = (() => {
  // 空気式ごみ投入口　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const o = pulse(f, 6, 14, 30, 40);
  // 歩道
  box(3, 19, 18, 2, "#a7a0b0");
  box(3, 19, 18, 1, "#d6d0da");
  px(8, 20, "#7b7488"); px(15, 20, "#7b7488");
  // 斜めの銀色円筒
  poly([[5, 8], [14.5, 6], [19, 10], [18, 19], [8, 19]], "#b8c6dc");
  poly([[6, 9], [10, 9], [11, 19], [8, 19]], "#eef4ff");
  poly([[15.5, 8], [19, 10], [18, 19], [15, 19]], "#7f8dac");
  // 色分け帯
  line(8, 14, 18, 13, "#ff9a2e");
  line(8, 15, 18, 14, "#ffd23f");
  line(8, 16, 18, 15, "#22b8a0");
  // 投入口
  ell(9.5, 8.5, 4.6, 3.8, "#e6eeff");
  ell(9.5, 8.5, 3.2, 2.5, "#2b2440");
  if (o < 0.25) {
    ell(9.5, 8.5, 3.2, 2.5, "#c8d4ea");
    line(7, 8, 9, 7, "#ffffff");
    box(9, 9, 2, 1, "#6c7898");
  } else {
    const lift = Math.round(o * 4);
    ell(13, 7 - lift, 3, 1.6, "#d3deef");
    px(12, 6 - lift, "#ffffff");
    line(13, 8 - lift, 13, 7, "#7f8dac");
    ell(9.5, 9.5, 2, 1, "#1f7ce8");
    px(9, 9, "#8ff0ff"); px(10, 9, "#8ff0ff");
  }
  // 筒を滑る艶
  const gy = 10 + Math.floor(f / 2) % 24;
  if (gy <= 17) { px(7, gy, "#ffffff"); px(8, gy, "#ffffff"); px(9, gy + 1, "#ffffff"); }
  // 表示灯
  box(15, 11, 2, 1, o > 0.25 && Math.floor(f / 3) % 2 ? "#a6f4ff" : "#2a86f0");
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
return pneumatic_trash_chute_8bit;
}
]);
