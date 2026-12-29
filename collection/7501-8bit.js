window.pixelBatch("7501-8bit",[
function(){
const fx_solar_eclipse_corona_8bit = (() => {
  // 黒い太陽から黄金の炎冠が揺らめく日食光輪　12fps・48コマ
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
    const T = f / 48 * Math.PI * 2;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - 11.5, dy = y - 11.5;
        const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const edge = Math.min(9.3, 7.8 + 1.3 * Math.sin(a * 6 + T * 2) + 0.7 * Math.sin(a * 9 - T * 3));
        if (r > edge && r > 6.6) continue;
        let c = "#e8561c";
        if (r <= 4.7) c = "#160a20";
        else if (r <= 6.0) c = "#fff8dc";
        else if (r <= 7.0) c = "#ffd838";
        else if (r <= edge - 0.9) c = "#ff9a1c";
        px(x, y, c);
      }
    }
    // 炎冠を走る白い閃き
    const a = T - 2.3;
    spark(11.5 + Math.cos(a) * 5.4, 11.5 + Math.sin(a) * 5.4, 1, "#fff0a0");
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
return fx_solar_eclipse_corona_8bit;
},
function(){
const chameleon_curled_tail_8bit = (() => {
  // 渦巻き状に丸まるカメレオン尾　12fps・48コマ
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
    const curl = Math.sin(f / 48 * Math.PI * 2);
    const turns = 2.75 * Math.PI + curl * 0.55 * Math.PI;
    const path = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      path.push([15.5 + 2 * Math.sin(u * Math.PI / 2 + Math.PI / 2) * u + 2 * u - 2 * u * u, 3.8 + 8.7 * u, 1.7]);
    }
    for (let i = 1; i <= 70; i++) {
      const u = i / 70, a = turns * u;
      const r = 7 - 3.7 * a / (Math.PI * 2);
      path.push([10.5 + Math.cos(a) * r, 12.5 + Math.sin(a) * r, 1.6 - u * 0.95]);
    }
    const age = {};
    let len = 0;
    path.forEach(([cx, cy, w], n) => {
      if (n) len += Math.hypot(cx - path[n - 1][0], cy - path[n - 1][1]);
      const stripe = Math.floor(len / 2) % 4 === 2;
      for (let y = Math.floor(cy - 3); y <= cy + 3; y++) {
        for (let x = Math.floor(cx - 3); x <= cx + 3; x++) {
          const d = Math.hypot(x - cx, y - cy), id = y * S + x;
          if (d <= w) {
            const light = (x - cx) + (y - cy) < -0.6;
            px(x, y, stripe ? (light ? "#fff27a" : "#f4c51e") : (light ? "#a8ee58" : "#36ac40"));
            age[id] = n;
          } else if (d <= w + 1.15 && age[id] !== undefined && n - age[id] > 22) {
            px(x, y, K);
          }
        }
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
return chameleon_curled_tail_8bit;
},
function(){
const hematocrit_slide_tray_8bit = (() => {
  // 血球を数える医療用血球計算盤　12fps・48コマ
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
    poly([[6, 4], [18.5, 4], [21.5, 17], [2.5, 17]], "#bfe8f8");
    poly([[6.5, 5], [8, 5], [5.5, 16], [4, 16]], "#ffffff");
    rect(3, 17, 18, 1, "#e8fbff");
    rect(3, 18, 18, 2, "#5a9cc8");
    layer(() => {
      poly([[8, 6], [16.5, 6], [18, 16], [6.5, 16]], "#8494b8");
    });
    for (let y = 7; y <= 14; y++) {
      for (let x = 8; x <= 16; x++) {
        if ((x - 8) % 3 === 2 || (y - 7) % 3 === 2) px(x, y, "#eef4ff");
      }
    }
    for (const [x, y] of [[8, 8], [11, 7], [12, 11], [9, 13], [14, 14]]) px(x, y, "#e03048");
    const p = f % 24;
    px(15, 8, "#ff4058"); px(14, 8, "#ff4058"); px(15, 7, "#ff8090");
    if (p >= 4 && p < 16) spark(15, 8, p >= 7 && p < 13 ? 2 : 1, "#ff5068");
    // ガラス面を流れる反射
    const s = (f % 48) - 6;
    for (let j = 0; j < 4; j++) {
      const x = s - j + 6, y = 12 + j;
      if (x >= 3 && x <= 6) dot(x, y, "#ffffff");
      if (x >= 18 && x <= 19) dot(x, y, "#ffffff");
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
return hematocrit_slide_tray_8bit;
},
function(){
const sudoku_number_grid_8bit = (() => {
  // 色タイルで埋める九マスの数独盤　12fps・48コマ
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
    rect(3, 3, 18, 18, "#b86a2c");
    rect(3, 3, 18, 1, "#f0b060"); rect(3, 3, 1, 18, "#dc9048");
    rect(3, 20, 18, 1, "#743a1c"); rect(20, 4, 1, 17, "#743a1c");
    rect(4, 4, 16, 16, "#3a1c20");
    const C = {
      r: ["#e83848", "#ff9098", "#a01838"], b: ["#2878e8", "#80c0ff", "#1840a0"],
      y: ["#ffc820", "#fff080", "#c07810"], g: ["#28b048", "#88e878", "#107038"]
    };
    const tile = (x, y, k) => {
      rect(x, y, 4, 4, C[k][0]);
      rect(x, y, 3, 1, C[k][1]); px(x, y + 1, C[k][1]);
      rect(x + 1, y + 3, 3, 1, C[k][2]); px(x + 3, y + 2, C[k][2]);
    };
    ["r", "y", "b", "g", "", "r", "y", "b", "g"].forEach((k, i) => {
      if (k) tile(5 + (i % 3) * 5, 5 + Math.floor(i / 3) * 5, k);
    });
    if (f >= 6 && f < 42) {
      const fall = Math.min(1, (f - 6) / 12);
      const lift = Math.round((1 - fall * fall) * 8);
      if (lift > 0) layer(() => tile(10, 10 - lift, "y"));
      else tile(10, 10, "y");
      if (f >= 18 && f < 30) {
        const r = f < 22 ? 3 : f < 26 ? 4 : 5;
        for (const [ox, oy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          dot(11.5 + ox * (r - 0.5), 11.5 + oy * (r - 0.5), "#ffffff");
        }
      }
      if (f >= 30 && f % 4 < 2) spark(11, 11, 1, "#fff080");
    } else {
      rect(10, 10, 4, 4, f % 6 < 3 ? "#5a3038" : "#4a242c");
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
return sudoku_number_grid_8bit;
},
function(){
const electric_skewer_rotisserie_8bit = (() => {
  // 串がくるくる回る卓上自動焼き鳥機　12fps・48コマ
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
    rect(10, 3, 4, 1, "#3c3448");
    rect(6, 4, 12, 1, "#ffffff");
    rect(5, 5, 14, 2, "#d4deee"); rect(14, 5, 5, 2, "#94a2c0");
    rect(5, 7, 1, 9, "#c0cce0"); rect(18, 7, 1, 9, "#7c88a8");
    rect(6, 7, 12, 9, "#3c1830");
    const glow = Math.floor(f / 4) % 2;
    rect(6, 15, 12, 1, glow ? "#ffb020" : "#ff6018");
    // 三本の串（肉とねぎの焼き色が横へ流れて回転して見える）
    for (let s = 0; s < 3; s++) {
      const x = 7 + s * 4;
      px(x, 7, "#e8d0a0"); px(x, 14, "#e8d0a0");
      for (let y = 8; y <= 13; y++) {
        const leek = y === 10 || y === 11;
        const tone = leek ? ["#f4ffd0", "#90d038", "#4c8c20"] : ["#ffb040", "#d86820", "#8c3418"];
        const turn = (Math.floor(f / 3) + s + (y % 2)) % 4;
        px(x, y, tone[[0, 1, 2, 1][turn]]);
        px(x + 1, y, tone[[1, 2, 1, 0][turn]]);
      }
    }
    rect(4, 16, 16, 4, "#e83c40");
    rect(4, 16, 16, 1, "#ff9088"); rect(4, 19, 16, 1, "#961c30"); rect(17, 17, 3, 2, "#b82438");
    rect(10, 17, 3, 2, "#e4e8f4"); px(11, 17 + glow, "#3c3448");
    px(6, 18, glow ? "#fff060" : "#ffa020");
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
return electric_skewer_rotisserie_8bit;
},
function(){
const paper_stump_blender_8bit = (() => {
  // 木炭をぼかす紙巻きの擦筆三本セット　12fps・48コマ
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
    const T = f / 48 * Math.PI * 2;
    const stick = (vc, uc, len) => {
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x - y - uc, v = x + y - vc;
          const a = Math.abs(u);
          if (a > len) continue;
          const half = Math.min(2.6, (len - a) * 0.45 + 0.6);
          if (Math.abs(v) > half) continue;
          let c = v < -0.5 ? "#ffffff" : v > 0.5 ? "#b4b0c4" : "#eceaf2";
          if (a > len - 4) c = v > 0.5 ? "#4c4458" : "#8a8296";
          else if ((u - v + 40) % 9 === 0) c = "#c8c4d6";
          px(x, y, c);
        }
      }
    };
    layer(() => stick(15, Math.round(Math.sin(T)), 9));
    layer(() => stick(23, Math.round(Math.sin(T + 2.1)), 13));
    layer(() => stick(31, Math.round(Math.sin(T + 4.2)), 9));
    // 穂先が描く木炭の陰影
    const n = Math.floor(f / 3) % 8;
    for (let i = 0; i < Math.min(n + 1, 6); i++) {
      dot(3 + i, 20 - (i % 2), i % 2 ? "#9a92a8" : "#6c6478");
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
return paper_stump_blender_8bit;
},
function(){
const gossip_telephone_bench_8bit = (() => {
  // 小机と椅子が一体化したレトロ電話台　12fps・48コマ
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
    // 左の椅子
    rect(3, 4, 2, 16, "#b8642c"); rect(8, 5, 1, 8, "#94481f");
    rect(4, 4, 5, 2, "#e09448"); rect(5, 6, 1, 7, "#b8642c"); rect(3, 8, 6, 1, "#94481f");
    rect(4, 13, 8, 2, "#e8404c"); rect(4, 13, 7, 1, "#ff8a88");
    rect(3, 15, 9, 1, "#b8642c"); rect(10, 16, 2, 4, "#94481f");
    // 右の小机と棚
    rect(11, 12, 10, 2, "#e09448"); rect(11, 12, 10, 1, "#ffc070");
    rect(12, 14, 2, 6, "#b8642c"); rect(18, 14, 2, 6, "#94481f");
    rect(14, 17, 4, 1, "#e09448");
    rect(14, 15, 3, 2, "#3888c8"); rect(14, 15, 3, 1, "#78c0f0");
    const g1 = (f % 48) - 4;
    if (g1 >= 11 && g1 <= 20) { dot(g1, 12, "#ffffff"); dot(g1 - 1, 13, "#fff0b0"); }
    // 黒電話（前半で鳴る）
    const ring = f >= 4 && f < 28;
    const j = ring ? [1, 0, 0, 0][f % 4] : 0;
    const tilt = ring ? [0, 0, 1, 0][f % 4] : 0;
    layer(() => {
      rect(13, 10, 6, 2, "#38304c"); rect(14, 9, 4, 1, "#38304c");
      rect(15, 10, 2, 2, "#e8e4f4"); px(13, 10, "#6a5c8a");
    });
    px(15 + [0, 1, 1, 0][Math.floor(f / 3) % 4], 10 + [0, 0, 1, 1][Math.floor(f / 3) % 4], "#6a5c8a");
    layer(() => {
      const y = 6 - j;
      rect(13, y + tilt, 3, 1, "#4a3e66"); rect(16, y, 4, 1, "#4a3e66");
      rect(13, y + 1 + tilt, 2, 1, "#38304c"); rect(18, y + 1, 2, 1, "#38304c");
      px(14, y + tilt, "#9484bc");
    });
    if (ring) {
      const c = "#f0a818";
      const k = Math.floor(f / 2) % 3;
      dot(12 - k, 5 - k, c); dot(20 + Math.min(k, 1), 4 - k, c); dot(16, 4 - k, c);
      if (k) { dot(13 - k, 6 - k, c); dot(19 + Math.min(k, 1), 5 - k, c); }
    } else {
      // 余韻の音符
      const t = (f + 20) % 48;
      if (t < 24) {
        const x = 17 + Math.round(Math.sin(t / 3)), y = 4 - Math.floor(t / 10);
        dot(x, y, "#7858c8"); dot(x, y - 1, "#7858c8"); dot(x + 1, y - 1, "#7858c8"); dot(x - 1, y, "#7858c8");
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
return gossip_telephone_bench_8bit;
},
function(){
const slide_carousel_projector_8bit = (() => {
  // 円盤トレイが回るレトロなスライド映写機　12fps・48コマ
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
    // 光束
    const reach = [2, 3, 4, 4, 4, 3][Math.floor(f / 8)];
    for (let i = 0; i < reach; i++) {
      const x = 5 - i;
      for (let y = 14 - Math.min(i, 3); y <= 15 + Math.min(i, 3); y++) {
        if ((x + y + f) % 3) dot(x, y, i < 2 ? "#fff6a8" : "#ffd848");
      }
    }
    rect(8, 12, 13, 6, "#f4e4bc"); rect(8, 12, 13, 1, "#fff8e0"); rect(18, 13, 3, 5, "#c8ac7c");
    rect(8, 16, 13, 1, "#e86838");
    for (let x = 13; x <= 17; x += 2) rect(x, 14, 1, 2, "#8a7050");
    rect(9, 18, 2, 2, "#4a3c50"); rect(17, 18, 2, 2, "#4a3c50");
    layer(() => {
      rect(6, 13, 3, 4, "#8490ac"); rect(6, 13, 1, 4, "#b8e8ff"); px(6, 13, "#ffffff");
    });
    // 回る円盤トレイ
    layer(() => {
      oval(14, 9, 6.6, 3.4, "#38304c");
      oval(14, 7.6, 6.6, 3.2, "#5c5078");
    });
    const step = Math.floor(f / 8) + (f % 8 >= 6 ? 0.5 : 0);
    for (let i = 0; i < 8; i++) {
      const a = (i + step) / 8 * Math.PI * 2;
      px(14 + Math.cos(a) * 4.8, 7.6 + Math.sin(a) * 2.2, i === 0 ? "#ff6858" : i % 2 ? "#f8f0d8" : "#a8dcff");
    }
    oval(14, 7, 2, 1.3, "#f4e4bc"); px(14, 6, "#ffffff");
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
return slide_carousel_projector_8bit;
},
function(){
const wheatstone_bridge_lab_8bit = (() => {
  // 菱形回路で抵抗を測るブリッジ実験板　12fps・48コマ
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
    rect(3, 3, 18, 18, "#b8743c");
    rect(3, 3, 18, 1, "#f0b060"); rect(3, 20, 18, 1, "#743a1c"); rect(20, 4, 1, 17, "#8c4c24");
    for (const [x, y] of [[4, 5], [17, 5], [4, 18], [17, 18]]) rect(x, y, 3, 1, "#9c5c2c");
    const pts = [[11.5, 4], [19, 11.5], [11.5, 19], [4, 11.5]];
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4];
      line(a[0], a[1], b[0], b[1], "#3c1c18");
    }
    // 色帯つきの抵抗4本
    const R = [[14, 6, 1], [17, 14, -1], [6, 14, 1], [9, 6, -1]];
    const bands = [["#e83840", "#2868d8"], ["#28a048", "#784020"], ["#2868d8", "#e83840"], ["#784020", "#28a048"]];
    R.forEach(([x0, y0, sx], i) => {
      layer(() => {
        for (let k = 0; k < 4; k++) {
          const x = x0 + k * sx, y = y0 + k;
          const c = k === 1 ? bands[i][0] : k === 2 ? bands[i][1] : "#fff0c8";
          px(x, y, c); px(x + sx, y, c);
        }
      });
    });
    for (const [x, y] of pts) rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, "#ffe060");
    layer(() => {
      rect(10, 9, 4, 6, "#e0a820"); rect(9, 10, 6, 4, "#e0a820");
      rect(10, 10, 4, 4, "#fff8ec");
    });
    line(12, 12, 12, 10, "#d82830"); px(11, 13, K); px(12, 13, K); px(10, 11, "#8a7c90"); px(13, 11, "#8a7c90");
    // 左右へ均等に分かれて流れる金色の電流
    for (let k = 0; k < 2; k++) {
      const t = ((f / 24) + k * 0.5) % 1;
      for (const side of [1, 3]) {
        const m = pts[side];
        const a = t < 0.5 ? pts[0] : m, b = t < 0.5 ? m : pts[2];
        const u = (t * 2) % 1;
        const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        dot(x, y, "#ffffff"); dot(x + (side === 1 ? 1 : -1), y, "#ffe030");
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
return wheatstone_bridge_lab_8bit;
},
function(){
const ski_rack_wooden_slats_8bit = (() => {
  // ゲレンデ前に並ぶ木製のスキー板立て柵　12fps・48コマ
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
    rect(3, 8, 2, 11, "#a8602c"); rect(19, 8, 2, 11, "#80441f");
    rect(3, 11, 18, 2, "#c8803c");
    const skis = [[6, "#e83c44", "#ff9c94", "#a01c38"], [11, "#2870e0", "#84bcff", "#163c98"], [16, "#e83c44", "#ff9c94", "#a01c38"]];
    for (const [x, c, hi, lo] of skis) {
      layer(() => {
        px(x, 3, c); rect(x, 4, 2, 15, c);
        rect(x, 4, 1, 15, hi); rect(x + 1, 9, 1, 10, lo);
        px(x, 7, "#ffe040"); px(x + 1, 7, "#ffe040");
        rect(x, 13, 2, 2, "#4c4060"); px(x, 13, "#c8c4dc");
      });
    }
    layer(() => {
      rect(3, 16, 18, 2, "#e09448"); rect(3, 16, 18, 1, "#ffc070");
    });
    layer(() => {
      rect(3, 7, 2, 2, "#ffffff"); rect(19, 7, 2, 2, "#ffffff"); px(3, 9, "#cce4ff"); px(20, 9, "#cce4ff");
      rect(3, 19, 18, 2, "#e4f2ff"); rect(5, 18, 4, 1, "#ffffff"); rect(14, 18, 3, 1, "#ffffff");
      rect(4, 20, 16, 1, "#a8c8f0");
    });
    for (const [x, o] of [[4, 0], [9, 17], [14, 31], [19, 8]]) {
      const y = 2 + Math.floor(((f + o) % 48) / 3);
      dot(x + Math.round(Math.sin((f + o) * Math.PI / 12)), y, "#ffffff");
    }
    const p = f % 48;
    if (p >= 8 && p < 17) spark(6, 10, 1, "#fff6c0");
    if (p >= 24 && p < 33) spark(11, 6, 1, "#c8f0ff");
    if (p >= 38 && p < 47) spark(16, 11, 1, "#fff6c0");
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
return ski_rack_wooden_slats_8bit;
}
]);
