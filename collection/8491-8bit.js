window.pixelBatch("8491-8bit",[
function(){
const electric_cordless_scrub_brush_8bit = (() => {
  // 長柄の電動回転ブラシ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    const spin = f % 4;
    line(18, 3, 9, 12, "#f4f8ff");
    line(19, 3, 10, 12, "#f4f8ff");
    line(19, 4, 11, 12, "#a8b4d0");
    line(19, 3, 16, 6, "#4c78b8");
    line(20, 3, 17, 6, "#2c4c88");
    line(18, 2, 15, 5, "#88b8f0");
    px(17, 5, "#60f0a0");
    line(13, 9, 14, 8, "#38c8f0");
    rect(8, 11, 4, 3, "#8c9cbc");
    ell(8.5, 15, 5.8, 2.6, "#28b8ec");
    rect(5, 13, 7, 1, "#a8f0ff");
    for (let x = 3; x <= 14; x++) {
      const m = (x + spin) % 4;
      px(x, 16, m < 2 ? "#1c80c8" : "#48d0ff");
      px(x, 18, m < 2 ? "#ffffff" : "#68b8f0");
      if (m !== 3) px(x, 19, m < 2 ? "#d8f4ff" : "#3890d8");
    }
    rect(3, 17, 12, 1, "#1868a8");
    for (let x = 3; x <= 14; x++) if ((x + spin) % 4 === 0) px(x, 14, "#e8fcff");
    const bub = (x, y) => { [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(([a, b]) => dot(x + a, y + b, "#58a0e0")); dot(x, y, "#ffffff"); };
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      const x = [4, 16, 18][k] + Math.floor(t / 10) * (k ? 1 : -1), y = [12, 19, 14][k] - Math.floor(t / 4);
      if (t < 16) bub(x, y);
      else if (t < 20) { dot(x - 1, y - 1, "#58a0e0"); dot(x + 1, y - 1, "#58a0e0"); dot(x - 1, y + 1, "#58a0e0"); dot(x + 1, y + 1, "#58a0e0"); }
    }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return electric_cordless_scrub_brush_8bit;
},
function(){
const japanese_fude_hanger_stand_8bit = (() => {
  // 木の筆掛け台と毛筆　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function scene(f) {
    rect(3, 3, 18, 2, "#8c4420");
    rect(3, 3, 18, 1, "#c87838");
    rect(3, 5, 1, 15, "#b86830");
    rect(20, 5, 1, 15, "#a05428");
    rect(3, 20, 18, 1, "#a85c2c");
    px(11, 2, "#f0c040"); px(12, 2, "#f0c040"); px(3, 2, "#f0c040"); px(20, 2, "#f0c040");
    const brush = (x, k, c, l, tipc) => {
      const s = Math.sin(f / N * TAU + k * 1.3);
      const o = (y) => Math.round(s * (y - 5) / 9);
      px(x, 5, "#f8d050");
      px(x, 6, "#e8e0d0");
      for (let y = 7; y <= 12; y++) { px(x + o(y), y, l); px(x + 1 + o(y), y, c); }
      rect(x + o(13), 13, 2, 1, "#f8d050");
      for (let y = 14; y <= 15; y++) { px(x + o(y), y, "#fff8ec"); px(x + 1 + o(y), y, "#d8c8b0"); }
      px(x + o(16), 16, tipc); px(x + 1 + o(16), 16, tipc);
      px(x + o(17), 17, tipc); px(x + 1 + o(17), 17, tipc);
      px(x + (k % 2) + o(18), 18, tipc);
    };
    brush(6, 0, "#48883c", "#98d060", "#f8f4e8");
    brush(11, 1, "#a81c2c", "#f05058", "#c86838");
    brush(16, 2, "#c89048", "#f8d898", "#9890b0");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return japanese_fude_hanger_stand_8bit;
},
function(){
const iron_firewood_ring_rack_8bit = (() => {
  // 丸い鉄輪の薪置き　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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

  function scene(f) {
    ell(11.5, 11.5, 9.4, 9.4, "#3c3c54");
    ell(11.5, 11.5, 7.9, 7.9, "#2c1820");
    [[6, 4], [12, 4], [4, 9], [9, 9], [14, 9], [6, 14], [12, 14]].forEach(([x, y], k) => {
      const lit = (f - (x + y) + 48) % 48 < 8;
      art(x, y, [".bbb.", "blllb", "blclb", "blllb", ".bbb."], { b: "#7c3818", l: lit ? "#ffe8a8" : k % 3 ? "#eca450" : "#f8c070", c: "#a85820" });
    });
    for (let a = 2.9; a <= 5.0; a += 0.1) px(11.5 + Math.cos(a) * 8.8, 11.5 + Math.sin(a) * 8.8, "#8484a8");
    const g = f / N * TAU;
    for (let d = -0.2; d <= 0.2; d += 0.1) px(11.5 + Math.cos(g + d) * 8.8, 11.5 + Math.sin(g + d) * 8.8, "#e8ecff");
    rect(4, 20, 3, 2, "#3c3c54"); rect(17, 20, 3, 2, "#3c3c54");
    px(4, 20, "#8484a8"); px(17, 20, "#8484a8");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return iron_firewood_ring_rack_8bit;
},
function(){
const digital_decibel_meter_8bit = (() => {
  // 風防球付き騒音測定器　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    ell(11.5, 5, 3.6, 3.4, "#38344c");
    px(10, 3, "#8880a0"); px(9, 4, "#8880a0"); px(11, 4, "#605878"); px(13, 6, "#605878"); px(10, 6, "#605878"); px(12, 2, "#605878");
    rect(11, 8, 2, 3, "#c8d4e4");
    rect(8, 10, 8, 10, "#aab6cc");
    rect(7, 11, 10, 8, "#aab6cc");
    rect(8, 10, 2, 10, "#e4ecf8");
    rect(15, 11, 2, 8, "#707c98");
    rect(9, 11, 6, 6, "#183430");
    const lv = [[2, 3, 4, 5, 4, 3, 2, 1], [3, 5, 4, 2, 3, 5, 4, 2], [5, 3, 2, 4, 5, 4, 3, 4]];
    for (let i = 0; i < 3; i++) {
      const h = lv[i][Math.floor(f / 3) % 8];
      for (let j = 0; j < h; j++) rect(9 + i * 2, 16 - j, 1, 1, j >= 4 ? "#fff060" : "#80f048");
    }
    px(10, 18, "#f05048"); px(11, 18, "#f05048"); px(13, 18, "#38a8f0");
    const t = f % 12;
    const rip = (d, c) => {
      for (let y = -2; y <= 2; y++) {
        const x = d - (Math.abs(y) === 2 ? 1 : 0);
        dot(11 - 5 - x, 5 + y, c); dot(12 + 5 + x, 5 + y, c);
      }
    };
    rip(Math.floor(t / 3), "#2898e0");
    if (t >= 6) rip(Math.floor((t - 6) / 3), "#88d0f8");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return digital_decibel_meter_8bit;
},
function(){
const plaza_kinetic_wind_pillar_8bit = (() => {
  // 二重銀輪の風彫刻柱　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    rect(7, 18, 10, 1, "#e8e0d0");
    rect(8, 19, 8, 1, "#b8ac9c");
    rect(6, 20, 12, 1, "#d0c4b0");
    rect(14, 20, 4, 1, "#8c8074");
    rect(11, 14, 2, 4, "#c0cce0"); rect(12, 14, 1, 4, "#707c9c");
    const rot = f / N * TAU / 4;
    for (let a = 0; a < TAU; a += 0.08) {
      px(11.5 + Math.cos(a) * 7.6, 9.5 + Math.sin(a) * 7.6, Math.cos(a + 2.3) > 0.2 ? "#f0f6ff" : "#98a8c8");
      px(11.5 + Math.cos(a) * 3.8, 9.5 + Math.sin(a) * 3.8, Math.cos(a + 2.3) > 0.2 ? "#ffffff" : "#a8b4d0");
    }
    for (let k = 0; k < 4; k++) {
      const o = rot + k * TAU / 4;
      rect(Math.round(11 + Math.cos(o) * 7.4), Math.round(9 + Math.sin(o) * 7.4), 2, 2, "#38b0f0");
      const i = -rot + k * TAU / 4 + 0.6;
      px(11.5 + Math.cos(i) * 3.8, 9.5 + Math.sin(i) * 3.8, "#f0a020");
      px(11.5 + Math.cos(i) * 2, 9.5 + Math.sin(i) * 2, "#ffd040");
    }
    rect(11, 9, 2, 2, "#ffd040"); px(11, 9, "#fff8b0");
    const g = f % 24;
    if (g < 8) [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => dot(5 + a, 4 + b, "#f8b820"));
    for (let i = 0; i < 3; i++) { const x = 17 + (Math.floor(f / 3) % 4) + i; if (x < 22) dot(x, 17, "#68b8e8"); }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return plaza_kinetic_wind_pillar_8bit;
},
function(){
const snell_laser_water_tank_8bit = (() => {
  // 赤光線が屈折する水槽　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    rect(4, 7, 16, 14, "#e8f8ff");
    rect(4, 13, 16, 7, "#58c8f0");
    rect(4, 17, 16, 3, "#30a0dc");
    for (let x = 4; x < 20; x++) px(x, 13, (x + Math.floor(f / 3)) % 8 < 4 ? "#d8fcff" : "#98e8ff");
    rect(4, 7, 16, 1, "#a8d8f0");
    rect(3, 7, 1, 14, "#88b8e0"); rect(20, 7, 1, 14, "#6890c0");
    rect(3, 20, 18, 1, "#4c6c9c");
    rect(17, 9, 1, 3, "#ffffff"); rect(17, 14, 1, 4, "#b8f0ff");
    const path = [];
    for (let i = 0; i <= 8; i++) path.push([5 + i, 5 + i]);
    for (let i = 1; i <= 6; i++) path.push([13 + Math.floor(i / 2), 13 + i]);
    path.forEach(([x, y]) => px(x, y, "#f02038"));
    line(2, 3, 4, 5, "#58586c");
    line(3, 2, 5, 4, "#9898b0");
    px(4, 4, "#58586c"); px(2, 2, "#38384c");
    px(12, 13, "#ffffff"); px(14, 13, "#ffffff"); px(13, 12, "#ff9098");
    const h = Math.floor(f / 24 * path.length);
    const [hx, hy] = path[h];
    px(hx, hy, "#ffffff");
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (h > 1) px(hx + a, hy + b, "#ffd048"); });
    rect(14, 19, 4, 1, "#ff6078");
    px(6 + Math.floor(f / 8), 18 - Math.floor(f / 6), "#e8fcff");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return snell_laser_water_tank_8bit;
},
function(){
const glacier_moulin_shaft_8bit = (() => {
  // 氷河の渦巻く竪穴　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    ell(11.5, 16, 9, 4.8, "#58a8e0");
    ell(11.5, 11.5, 9, 5.6, "#c8f0ff");
    [[3, 8, 3], [6, 5, 4], [16, 4, 5], [19, 8, 3]].forEach(([x, y, h]) => {
      for (let j = 0; j < h; j++) rect(x - Math.floor(j / 2), y + j, 1 + Math.floor(j / 2) * 2, 1, j < 2 ? "#ffffff" : "#a0d8f8");
    });
    line(3, 15, 6, 19, "#90d0f8"); line(10, 18, 11, 20, "#2c78c0"); line(17, 17, 19, 15, "#2c78c0");
    line(7, 17, 7, 19, "#2c78c0"); line(14, 18, 15, 19, "#90d0f8");
    ell(11.5, 11.5, 6.8, 4, "#38a0e8");
    ell(11.5, 12, 4.8, 2.7, "#1858a8");
    ell(11.5, 12.4, 2.8, 1.6, "#0c2860");
    const ph = f / N * TAU;
    for (let k = 0; k < 3; k++) {
      for (let s = 0; s < 14; s++) {
        const a = ph + k * TAU / 3 + s * 0.17;
        const r = 1 - s * 0.036;
        px(11.5 + Math.cos(a) * 6.4 * r, 11.7 + Math.sin(a) * 3.6 * r, s > 8 ? "#ffffff" : "#a8ecff");
      }
    }
    for (let i = 0; i <= 6; i++) {
      const x = 19 - i, y = 6 + Math.floor(i * 0.6);
      px(x, y, (i - Math.floor(f / 2) + 24) % 4 < 2 ? "#ffffff" : "#48b8f0");
      px(x, y + 1, "#48b8f0");
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24;
      const x = 9 + k * 2 + Math.round(Math.sin(t / 3 + k)), y = 11 - Math.floor(t / 3);
      if (t < 18) { dot(x, y, "#ffffff"); dot(x + 1, y, "#e0f4ff"); if (t < 10) dot(x, y - 1, "#e0f4ff"); }
    }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return glacier_moulin_shaft_8bit;
},
function(){
const bg_wind_chime_corridor_8bit = (() => {
  // 硝子風鈴の夏回廊　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    rect(5, 2, 14, 1, "#8494ac");
    rect(3, 3, 18, 3, "#48546c");
    for (let x = 4; x < 21; x += 3) rect(x, 3, 1, 3, "#8494ac");
    rect(3, 6, 18, 1, "#c83428");
    rect(3, 7, 2, 12, "#e04030"); rect(3, 7, 1, 12, "#ff7858");
    rect(19, 7, 2, 12, "#b82828"); rect(19, 7, 1, 12, "#e04030");
    rect(5, 16, 14, 1, "#d04030");
    for (let x = 7; x < 19; x += 4) rect(x, 17, 1, 2, "#b82828");
    rect(3, 19, 18, 2, "#d89450"); rect(3, 20, 18, 1, "#8c5028");
    for (let x = 6; x < 20; x += 4) rect(x, 19, 1, 2, "#a86834");
    [[6, "#f04850", "#ffb0a8", "#ffd848"], [10, "#38a8f0", "#c0ecff", "#f86898"], [14, "#d8ecf8", "#ffffff", "#58c868"]].forEach(([x, c, l, tz], k) => {
      const s = Math.sin(f / N * TAU * 2 - k * 1.2);
      const a = Math.round(s * 0.6);
      px(x + 1, 7, "#6c4c48");
      rect(x + a + 1, 8, 1, 1, c);
      rect(x + a, 9, 3, 2, c);
      px(x + a, 9, l);
      px(x + a + 1, 11, "#6c4c48");
      const b = Math.round(s * 1.2), m = Math.round(s * 0.6);
      rect(x + m, 12, 2, 2, tz);
      rect(x + b, 14, 2, 2, tz);
      px(x + m, 13, "#ffffff");
    });
    const w = (f * 1) % 24;
    if (w < 12) { dot(5 + w, 15, "#68c0e8"); dot(6 + w, 15, "#68c0e8"); }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return bg_wind_chime_corridor_8bit;
},
function(){
const medical_eye_shield_perforated_8bit = (() => {
  // 穴あき透明眼帯　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f / N * TAU));
    line(5, 10, 3, 7 + bob, "#ffffff");
    line(3, 7 + bob, 4, 4 + bob, "#ffffff");
    line(5, 14, 3, 17 - bob, "#ffffff");
    line(18, 10, 20, 7 - bob, "#ffffff");
    line(20, 7 - bob, 19, 4 - bob, "#ffffff");
    line(18, 14, 20, 17 + bob, "#ffffff");
    ell(11.5, 12, 8, 7, "#8cb0e0");
    ell(11.5, 11.7, 7, 6, "#d0ecff");
    ell(10.5, 10.5, 5, 4, "#e4f6ff");
    [[8, [9, 14]], [10, [7, 10, 13, 16]], [12, [9, 14]], [14, [7, 10, 13, 16]], [16, [10, 13]]].forEach(([y, xs]) => xs.forEach((x) => px(x, y, "#34548c")));
    rect(3, 11, 2, 3, "#f4f8ff"); rect(19, 11, 2, 3, "#f4f8ff");
    px(4, 12, "#6888b8"); px(19, 12, "#6888b8");
    const gx = Math.floor(f * 0.75) - 6;
    for (let y = 6; y <= 18; y++) for (let i = 0; i < 2; i++) {
      const x = gx + i + Math.floor((18 - y) / 2);
      const c = at(x, y);
      if (c === "#d0ecff" || c === "#e4f6ff" || c === "#8cb0e0") px(x, y, "#ffffff");
    }
    if (f >= 30 && f < 40) [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => dot(17 + a, 4 + b, "#40b0f0"));
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return medical_eye_shield_perforated_8bit;
},
function(){
const human_intestinal_villi_8bit = (() => {
  // 小腸の絨毛　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function scene(f) {
    const villus = (x, top, k, body, lite, dark) => {
      const s = Math.sin(f / N * TAU - k * 0.9);
      for (let y = top; y <= 18; y++) {
        const d = Math.round(s * Math.max(0, 14 - y) / 7);
        if (y === top) { px(x + 1 + d, y, lite); continue; }
        px(x + d, y, lite); px(x + 1 + d, y, body); px(x + 2 + d, y, dark);
      }
    };
    villus(6, 6, 0.5, "#c84870", "#e06888", "#983058");
    villus(10, 5, 1.5, "#c84870", "#e06888", "#983058");
    villus(14, 7, 2.5, "#c84870", "#e06888", "#983058");
    [[4, 8, 0], [8, 3, 1], [12, 8, 2], [16, 4, 3]].forEach(([x, top, k]) => {
      villus(x, top, k, "#ff8ca0", "#ffc0c8", "#d85078");
      const s = Math.sin(f / N * TAU - k * 0.9);
      for (let y = top + 3; y <= 17; y += 1) if ((y + Math.floor(f / 3) + k) % 4 === 0) px(x + 1 + Math.round(s * Math.max(0, 14 - y) / 7), y, "#e82848");
    });
    rect(3, 17, 18, 2, "#f8788c");
    for (let x = 4; x < 20; x += 3) px(x, 17, "#ffc0c8");
    rect(3, 19, 18, 2, "#f8c890");
    for (let x = 4; x < 20; x += 4) { px(x, 19, "#e03848"); px(x + 2, 20, "#4870d0"); }
    rect(4, 21, 16, 1, "#c87858");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return human_intestinal_villi_8bit;
}
]);
