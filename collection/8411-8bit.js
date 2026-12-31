window.pixelBatch("8411-8bit",[
function(){
const ui_coop_revive_heart_8bit = (() => {
  // 蘇生リングUI　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const t0 = (f + 27) % 48;
    const fill = Math.min(1, t0 / 36);
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      const dx = x - 11.5, dy = y - 11.5, r = Math.sqrt(dx * dx + dy * dy);
      if (r > 9.35 || r < 6.7) continue;
      let a = Math.atan2(dx, -dy) / (Math.PI * 2);
      if (a < 0) a += 1;
      const on = a <= fill;
      let c = on ? (r > 8.1 ? '#38c038' : '#90f058') : '#4a3c5c';
      if (on && fill < 1 && a > fill - 0.08) c = '#f0ffc0';
      if (t0 >= 36 && t0 < 42 && t0 % 4 < 2) c = '#e0ffb0';
      px(x, y, c);
    }
    const hop = t0 >= 36 ? Math.round(Math.abs(Math.sin((t0 - 36) / 12 * Math.PI * 2))) : (t0 % 12 < 2 ? 1 : 0);
    const y = 8 - hop;
    A(7, y, [
      ".KKK.KKK..",
      "KPPPKPPPK.",
      "KPWPPPPPK.",
      "KPPPPPPDK.",
      ".KPPPPDK..",
      "..KPPDK...",
      "...KDK....",
      "....K....."
    ], { K: '#7a1c48', P: '#ff6c9c', W: '#ffe0ec', D: '#e03c78' });
    R(10, y + 2, 2, 4, '#ffffff'); R(9, y + 3, 4, 2, '#ffffff');
    if (t0 >= 36 && t0 < 45) {
      const d = Math.floor((t0 - 36) / 3);
      dot(8 - d, 7 - d, '#fff8a0'); dot(15 + d, 7 - d, '#fff8a0'); dot(8 - d, 16 + d, '#fff8a0'); dot(15 + d, 16 + d, '#fff8a0');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return ui_coop_revive_heart_8bit;
},
function(){
const airport_follow_me_car_8bit = (() => {
  // 空港先導車　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    R(6, 9, 11, 4, '#ffd020'); R(7, 10, 4, 3, '#60c8f0'); R(12, 10, 4, 3, '#60c8f0'); px(7, 10, '#e0f8ff'); px(12, 10, '#e0f8ff');
    R(3, 13, 18, 5, '#ffd020'); R(3, 13, 18, 1, '#ffee80');
    for (let x = 3; x <= 20; x++) for (let y = 15; y <= 16; y++) if ((Math.floor((x - 3) / 2) + y) % 2) px(x, y, '#251728');
    R(20, 13, 1, 2, '#ff5040'); R(3, 13, 1, 2, '#ffffff');
    R(7, 6, 10, 3, '#3a3450'); R(9, 7, 5, 1, '#ffd020'); px(12, 6, '#ffd020'); px(12, 8, '#ffd020');
    px((Math.floor(f / 4) % 6) + 8, 7, '#ffffff');
    R(10, 4, 4, 2, '#2878f0'); R(11, 3, 2, 1, '#2878f0');
    const p = Math.floor(f / 3) % 4;
    px(10 + p, 4, '#e0f8ff'); px(10 + p, 5, '#90d0ff');
    if (p === 0) { dot(7, 3, '#38a0ff'); dot(8, 4, '#38a0ff'); }
    if (p === 2) { dot(16, 3, '#38a0ff'); dot(15, 4, '#38a0ff'); }
    [7, 17].forEach(cx => {
      E(cx - 0.5, 18, 2.6, 2.6, '#3a3450');
      E(cx - 0.5, 18, 1.6, 1.6, '#c8d2e8');
      const a = Math.floor(f / 2) % 4;
      const q = [[-1, -1], [0, -1], [0, 0], [-1, 0]];
      px(cx + q[a][0], 18 + q[a][1], '#565c7c');
    });
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return airport_follow_me_car_8bit;
},
function(){
const portuguese_azulejo_chapel_8bit = (() => {
  // 青タイルの礼拝堂　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    R(11, 2, 2, 3, '#ffd040'); R(10, 3, 4, 1, '#ffd040');
    R(8, 5, 8, 1, '#e86030'); R(9, 6, 1, 4, '#ffffff'); R(14, 6, 1, 4, '#ffffff'); R(10, 6, 4, 4, '#3a3450');
    const s = Math.round(wave(f, 24));
    px(11, 6, '#8892b0'); px(12, 6, '#8892b0');
    R(11 + (s < 0 ? -0 : 0), 7, 2, 1, '#ffd040'); R(10 + Math.max(0, s), 8, 3, 1, '#e8a020'); px(11 + s, 9, '#ffe890');
    for (let i = 0; i < 4; i++) R(7 - i * 1.5, 10 + i * 0.8, i === 3 ? 18 : 10 + i * 3, 1, i % 2 ? '#c84424' : '#f07838');
    R(3, 13, 18, 7, '#ffffff');
    R(3, 20, 18, 1, '#aab4cc');
    [4, 16].forEach(x0 => {
      for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) {
        const k = (x + y) % 2;
        const edge = x % 2 === 0 && y % 3 === 0;
        px(x0 + x, 14 + y, edge ? '#88b8ff' : k ? '#1c50c0' : '#d8e8ff');
      }
    });
    R(10, 15, 4, 5, '#8a4820'); R(11, 14, 2, 1, '#8a4820'); R(11, 15, 1, 5, '#c07840'); px(12, 17, '#ffd040');
    const g2 = Math.floor(f / 2) % 24;
    for (let i = 0; i < 6; i++) {
      const x = g2 - i + 2, y = 14 + i;
      if (g[y * N + x] === '#1c50c0') px(x, y, '#58a0ff');
      else if (g[y * N + x] === '#d8e8ff') px(x, y, '#ffffff');
    }
    if (f % 24 < 6) { dot(5, 8, '#fff090'); dot(18, 7, '#fff090'); }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return portuguese_azulejo_chapel_8bit;
},
function(){
const spore_moss_blowgun_8bit = (() => {
  // 苔の吹き筒　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    for (let i = 0; i <= 13; i++) {
      const x = 3 + i, y = 18 - i;
      const node = i % 5 === 2;
      px(x, y, node ? '#8a5c20' : '#d8a848'); px(x + 1, y, node ? '#8a5c20' : '#b07c2c');
      px(x, y - 1, node ? '#c89038' : '#f8d878'); px(x + 1, y + 1, '#80541c');
    }
    R(16, 3, 2, 3, '#80541c'); R(15, 3, 1, 1, '#f8d878'); px(17, 4, '#251728'); R(3, 18, 2, 3, '#6a3c18');
    [[5, 16], [6, 14], [10, 12], [9, 9], [14, 7]].forEach(([x, y], i) => {
      R(x, y, 2, 2, i % 2 ? '#2c8c38' : '#48b840'); px(x, y, '#a0f060');
    });
    [[7, 16], [11, 8], [12, 11]].forEach(([x, y]) => { R(x, y, 2, 2, '#e02c40'); px(x, y, '#ff9c9c'); });
    const s = Math.round(wave(f, 24));
    L(12, 10, 14 + s, 14, '#8a5c20');
    A(12 + s, 13, [".JJJ.", "JwJJD", "JJJDD", ".J.D."], { J: '#30c8a0', w: '#c0fff0', D: '#18806c' });
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 4) % 24;
      if (t > 19) continue;
      const k = t / 19;
      const x = Math.round(18 + k * [0.5, 2.5, 2.5][i]);
      const y = Math.round(4 + k * [-2.5, -1.5, 3][i]);
      dot(x, y, '#e8ffb0'); dot(x - 1, y, '#58d050'); dot(x + 1, y, '#58d050'); dot(x, y - 1, '#58d050'); dot(x, y + 1, '#58d050');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return spore_moss_blowgun_8bit;
},
function(){
const star_moss_dew_cushion_8bit = (() => {
  // 星苔と朝露　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    R(4, 19, 16, 2, '#6a4428'); R(6, 20, 12, 1, '#4a2c20');
    E(11.5, 15, 9.4, 4.8, '#1c7030');
    E(11, 14, 8.2, 4.4, '#38a838');
    [[3, 13], [5, 11], [8, 10], [12, 9], [15, 10], [18, 11], [20, 14]].forEach(([x, y]) => { px(x, y, '#68d040'); px(x, y - 1, '#b8f860'); });
    [[5, 14], [9, 17], [13, 16], [17, 15], [6, 17], [15, 18], [11, 13]].forEach(([x, y], i) => {
      const c = Math.floor((f + i * 7) / 8) % 6 === 0 ? '#f0ffb0' : '#a8ec50';
      px(x, y, c); px(x - 1, y, '#68d040'); px(x + 1, y, '#68d040'); px(x, y - 1, '#68d040'); px(x, y + 1, '#1c7030');
    });
    L(4, 6, 5, 10, '#c87830'); R(3, 5, 2, 2, '#f09838');
    L(19, 7, 18, 11, '#c87830'); R(19, 5, 2, 2, '#f09838');
    [[5, 10, 0], [10, 7, 16], [14, 11, 32]].forEach(([x, y, o]) => {
      const t = (f - o + 48) % 48;
      const q = t < 12 ? Math.round(wave(t, 6)) : 0;
      A(x + q, y, [".bb.", "bWcb", "bccb", ".dd."], { b: '#68c8f0', W: '#ffffff', c: '#b8f0ff', d: '#2880b8' });
      if (t >= 2 && t < 10) { dot(x + 3, y - 2, '#ffffff'); if (t >= 4 && t < 8) { dot(x + 2, y - 2, '#c8f4ff'); dot(x + 4, y - 2, '#c8f4ff'); dot(x + 3, y - 3, '#c8f4ff'); dot(x + 3, y - 1, '#c8f4ff'); } }
    });
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return star_moss_dew_cushion_8bit;
},
function(){
const mon_hourglass_sand_cat_8bit = (() => {
  // 金砂の子猫精　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    const tw = f % 24 >= 18 && f % 24 < 22 ? 1 : 0;
    const s = Math.round(wave(f, 48) * 1);
    L(14, 19, 18, 18, '#e8a828'); L(14, 20, 18, 19, '#c07818'); R(18, 15, 2, 4, '#f8c840');
    R(17 + s, 13, 2, 3, '#ffd858'); px(17 + s, 13, '#fff4b0');
    A(3 + tw, 2 + tw, ["Y...", "YY..", "YPY.", "YPPY", "YPPY"], { Y: '#ffd048', P: '#ff8c78' });
    A(12, 2, ["...Y", "..YY", ".YPY", "YPPY", "YPPY"], { Y: '#f0b830', P: '#e87060' });
    E(9.5, 9.5, 6.6, 4.6, '#ffd048');
    R(4, 6, 6, 2, '#ffe880');
    R(9, 6, 2, 2, '#30c8d8'); px(9, 6, '#c8ffff');
    const blink = f >= 40 && f < 43;
    [5, 12].forEach(x => {
      if (blink) R(x, 10, 2, 1, '#5a3410');
      else { R(x, 9, 2, 2, '#187860'); px(x, 9, '#d8fff0'); }
    });
    R(7, 11, 5, 3, '#fff4c8'); px(9, 11, '#e86868'); px(8, 13, '#a85828'); px(10, 13, '#a85828');
    R(6, 14, 8, 6, '#f0b830'); R(5, 16, 10, 4, '#f0b830'); R(8, 14, 4, 4, '#fff0b0');
    R(6, 19, 3, 2, '#ffe880'); R(11, 19, 3, 2, '#ffe880'); R(5, 14, 1, 2, '#c07818'); R(14, 16, 1, 4, '#c07818');
    [[5, 12], [7, 17], [13, 8], [12, 15], [4, 9]].forEach(([x, y], i) => {
      if ((Math.floor(f / 4) + i) % 3 === 0) px(x, y, '#fff4b0');
    });
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 4) % 24) / 24;
      const a = t * Math.PI * 1.6 + 3.6;
      const r = 1 + t * 2.4;
      dot(Math.min(21, Math.round(18 + Math.cos(a) * r)), Math.round(11.5 + Math.sin(a) * r), i % 2 ? '#e8a828' : '#ffd858');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_hourglass_sand_cat_8bit;
},
function(){
const japanese_shichirin_grill_8bit = (() => {
  // 珪藻土の七輪　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    R(4, 9, 16, 9, '#f4e0b8'); R(5, 18, 14, 2, '#f4e0b8'); R(3, 9, 18, 3, '#f4e0b8');
    R(17, 12, 3, 6, '#d0ac78'); R(16, 18, 3, 2, '#d0ac78'); R(4, 12, 1, 6, '#fff4dc');
    R(4, 13, 16, 2, '#d89828'); R(5, 13, 4, 1, '#ffe080'); R(18, 13, 2, 2, '#9c6818');
    R(5, 20, 3, 1, '#8a6048'); R(16, 20, 3, 1, '#8a6048');
    R(8, 16, 8, 3, '#3a2030');
    const p = Math.floor(f / 4) % 4;
    R(9, 17, 6, 1, ['#d83020', '#f05820', '#ff8828', '#f05820'][p]);
    px(10 + p, 17, '#ffd840'); px(13 - p, 18, '#d83020');
    E(11.5, 8.5, 9, 3, '#aab4cc');
    E(11.5, 8.5, 7.6, 2.2, '#3a2030');
    for (let x = 5; x <= 18; x++) {
      const h = (x * 5 + Math.floor(f / 4)) % 6;
      px(x, 9, ['#e83820', '#ff7828', '#a82020', '#ffc040', '#e83820', '#702028'][h]);
      if (h < 3) px(x, 8, h === 1 ? '#ffd860' : '#d83020');
    }
    R(7, 7, 4, 2, '#3a3450'); R(13, 8, 4, 2, '#3a3450'); px(8, 7, '#ff7828'); px(14, 9, '#ff7828');
    for (let x = 6; x <= 18; x += 3) R(x, 7, 1, 4, '#e8f0ff');
    R(4, 8, 16, 1, '#c8d2e8');
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 6) % 24;
      if (t > 18) continue;
      const x = [7, 14, 10, 17][i] + Math.round(wave(t, 12, i));
      dot(x, 6 - Math.floor(t / 4.5), t < 7 ? '#ffd040' : t < 13 ? '#ff7828' : '#d83828');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return japanese_shichirin_grill_8bit;
},
function(){
const fx_peacock_feather_fan_8bit = (() => {
  // 孔雀羽根の扇　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const t1 = (f + 18) % 48;
    const open = t1 < 14 ? Math.sin(t1 / 14 * Math.PI / 2) : t1 > 34 ? (1 + Math.cos((t1 - 34) / 14 * Math.PI)) / 2 : 1;
    const max = 0.85 + 0.65 * open, step = max * 2 / 7;
    const cx = 11.5, cy = 16.5;
    for (let y = 3; y <= 18; y++) for (let x = 3; x <= 20; x++) {
      const dx = (x - cx) / 8.8, dy = (y - cy) / 12.6;
      const ang = Math.atan2(x - cx, cy - y);
      if (Math.abs(ang) > max) continue;
      const u = (ang + max) / step, i = Math.min(6, Math.floor(u)), off = u - i - 0.5;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r > 1.04 - off * off * 0.7) continue;
      let c = i % 2 ? '#189860' : '#0c6870';
      if (r > 0.84) c = i % 2 ? '#78f070' : '#30c8a0';
      if (Math.abs(off) > 0.38 && r > 0.3) c = '#083038';
      px(x, y, c);
    }
    for (let i = 0; i < 7; i++) {
      const ang = -max + step * (i + 0.5), k = i % 2 ? 0.5 : 0.77;
      const x = Math.round(cx + Math.sin(ang) * 8.8 * k), y = Math.round(cy - Math.cos(ang) * 12.6 * k);
      A(x - 1, y - 1, [".G.", "GBG", ".g."], { G: '#ffd830', g: '#c08018', B: ['#2048e8', '#2048e8', '#c030a8', '#2048e8'][(Math.floor(f / 4) + i) % 4] });
    }
    E(11.5, 18, 2.6, 1.8, '#f8c830'); px(10, 17, '#fff090'); R(11, 18, 2, 3, '#1c80a0'); px(11, 18, '#48f0ff');
    [[3, 4], [20, 5], [3, 15], [20, 15], [6, 2], [17, 2]].forEach(([x, y], i) => {
      const t = (f + i * 8) % 24;
      if (t < 9) { dot(x, y, '#fff0a0'); if (t >= 3 && t < 6) { dot(x - 1, y, '#ff90d0'); dot(x + 1, y, '#ff90d0'); dot(x, y - 1, '#ff90d0'); dot(x, y + 1, '#ff90d0'); } }
    });
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return fx_peacock_feather_fan_8bit;
},
function(){
const medical_suture_scissors_8bit = (() => {
  // 抜糸ばさみ　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const o = f < 8 ? 1 : f < 14 ? 1 - (f - 8) / 6 : f < 24 ? 0 : f < 34 ? (f - 24) / 10 : 1;
    const px0 = 11, py0 = 11;
    const a1 = -2.36 - 0.36 * o - 0.02, a2 = -2.36 + 0.36 * o + 0.02;
    const blade = (a, lite, dark) => {
      const tx = px0 + Math.cos(a) * 9.5, ty = py0 + Math.sin(a) * 9.5;
      L(px0, py0, tx, ty, lite); L(px0 + 1, py0, tx + 1, ty, dark); L(px0, py0 + 1, tx, ty, dark);
      return [Math.round(tx), Math.round(ty)];
    };
    const ring = (x, y) => {
      x = Math.round(x); y = Math.round(y);
      A(x - 2, y - 2, [".SSS.", "SWssS", "Ss.sS", "Ss.sS", ".SSS."], { S: '#8892b0', s: '#c8d2e8', W: '#ffffff' });
      px(x, y, ''); px(x, y + 1, '');
    };
    const r1x = 17.5, r1y = 12 - o * 1.2, r2x = 12.5 - o * 1.2, r2y = 17.5;
    L(px0, py0, r1x - 1, r1y, '#aab4cc'); L(px0, py0 + 1, r1x - 1, r1y + 1, '#70789c');
    L(px0, py0, r2x, r2y - 1, '#aab4cc'); L(px0 + 1, py0, r2x + 1, r2y - 1, '#70789c');
    ring(r1x, r1y); ring(r2x, r2y);
    const t1 = blade(a1, '#f0f8ff', '#8892b0');
    const t2 = blade(a2, '#c8d8f0', '#70789c');
    const hx = Math.round(px0 + Math.cos(a1) * 7), hy = Math.round(py0 + Math.sin(a1) * 7);
    px(hx, hy, '#251728'); px(hx - 1, hy + 1, '#f0f8ff');
    R(10, 10, 2, 2, '#ffd050'); px(10, 10, '#fff4b0');
    L(2, 12, 4, 10, '#3878ff'); L(4, 10, hx - 1, hy + 1, '#3878ff'); L(2, 13, 2, 16, '#3878ff'); px(3, 17, '#3878ff');
    if (f >= 13 && f < 22) {
      dot(t1[0] + 2, t1[1] - 1, '#ffffff'); dot(t2[0] + 3, t2[1], '#ffffff');
      if (f >= 15 && f < 19) { dot(hx + 3, hy - 3, '#fff080'); dot(hx + 2, hy - 3, '#fff080'); dot(hx + 4, hy - 3, '#fff080'); dot(hx + 3, hy - 4, '#fff080'); dot(hx + 3, hy - 2, '#fff080'); }
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return medical_suture_scissors_8bit;
},
function(){
const camel_cushioned_foot_8bit = (() => {
  // ラクダの足裏　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const lift = f < 10 ? Math.round(f / 5) : f < 16 ? 2 : f < 22 ? 2 - Math.round((f - 16) / 3) : 0;
    const q = f >= 22 && f < 29 ? 1 : 0;
    const u = 1 - lift;
    R(3, 20, 18, 1, '#e8c878'); px(6, 20, '#fff0b0'); px(15, 20, '#fff0b0');
    L(9, 3 + u, 8, 8 + u, '#f0c070'); R(9, 3 + u, 5, 6, '#d89c48'); R(8, 8 + u, 7, 4, '#d89c48');
    R(13, 3 + u, 2, 9, '#a86c2c'); R(10, 3 + u, 1, 8, '#f0c070');
    px(9, 3 + u, '#8a5424'); px(12, 4 + u, '#8a5424'); px(11, 7 + u, '#f0c070'); px(9, 9 + u, '#a86c2c');
    E(11.5, 12 + u, 5, 2.4, '#d89c48');
    const toe = (cx, main, lite) => {
      E(cx, 15 + u, 3.9 + q * 0.5, 3.2, '#8a5424');
      E(cx, 14.6 + u, 3.2 + q * 0.5, 2.6, main);
      R(Math.round(cx - 2), 13 + u, 2, 1, lite);
    };
    toe(7.3 - q, '#f0b860', '#ffe0a0');
    toe(15.5 + q, '#e0a04c', '#ffd088');
    R(11, 13 + u, 2, 5, '#251728');
    [[4, 1], [15, 0]].forEach(([x]) => {
      const l = x < 10 ? -q : q;
      R(x + l, 17 + u, 5, 2, '#6a3c2c'); R(x + 1 + l, 17 + u, 3, 1, '#b87858');
      px(x + 1 + l, 16 + u, '#fff4dc'); px(x + 2 + l, 16 + u, '#fff4dc');
    });
    if (f >= 36) { const k = Math.floor((f - 36) / 3); px(10, 4 + u + k, '#ffe8b8'); px(9, 5 + u + k, '#ffe0a0'); }
    if (f >= 22 && f < 34) {
      const d = Math.floor((f - 22) / 4);
      dot(2, 18 - d, '#d0a858'); dot(21, 18 - d, '#d0a858');
      dot(3, 15 - d, '#f0c870'); dot(20, 15 - d, '#f0c870');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return camel_cushioned_foot_8bit;
}
]);
