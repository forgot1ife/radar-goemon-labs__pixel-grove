window.pixelBatch("8461-8bit",[
function(){
const index_tab_corner_punch_8bit = (() => {
  // 紙端を見出しタブ型に抜くパンチ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 48;
  const press = t < 12 ? 0 : t < 15 ? 1 : t < 26 ? 2 : t < 29 ? 1 : 0;
  const cut = t >= 16;
  part(() => {
    rect(11, 10, 7, 10, "#ffffff");
    rect(11, 18, 7, 2, "#cfd8f0");
    if (cut) {
      rect(18, 12, 1, 6, "#ffb02c");
      rect(19, 13, 1, 4, "#ffb02c");
      rect(20, 14, 1, 2, "#ffd860");
    } else {
      rect(18, 10, 2, 10, "#ffffff");
    }
  });
  if (cut) { rect(16, 13, 2, 4, "#ffb02c"); }
  rect(14, 12, 2, 1, "#9aa8d0"); rect(14, 15, 2, 1, "#9aa8d0");
  part(() => { rect(6, 9 + press, 4, 5 - press, "#c8d4ee"); rect(9, 9 + press, 1, 5 - press, "#7d8db4"); });
  part(() => {
    rect(4, 4 + press * 2, 8, 2, "#8cf0cc");
    rect(3, 5 + press * 2, 10, 4, "#3fd0a4");
    rect(4, 4 + press * 2, 7, 1, "#d0fff0");
    rect(11, 6 + press * 2, 2, 3, "#1f9a7c");
  });
  part(() => { rect(6, 2 + press * 2, 4, 2, "#ffc52e"); rect(6, 2 + press * 2, 3, 1, "#fff0a0"); });
  part(() => {
    rect(3, 13, 11, 7, "#3fd0a4");
    rect(2, 15, 13, 5, "#3fd0a4");
    rect(3, 13, 11, 1, "#8cf0cc");
    rect(2, 18, 13, 2, "#1f9a7c");
    rect(12, 14, 3, 4, "#1f9a7c");
  });
  rect(4, 15, 6, 1, "#146658");
  px(4, 17, "#d0fff0"); px(5, 17, "#d0fff0");
  if (cut && t < 34) {
    const d = t - 16;
    const y = 19 - Math.max(0, 6 - Math.floor(d / 2));
    fx(18 + (d > 6 ? 1 : 0), y, "#ffd860"); fx(19 + (d > 6 ? 1 : 0), y - 1, "#fff6c0");
  }
  twinkle(18, 6, t - 17, "#8cf0cc");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return index_tab_corner_punch_8bit;
},
function(){
const wooden_child_learning_tower_8bit = (() => {
  // 柵付きで安全な子ども用木製踏み台　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 48;
  const sway = t >= 4 && t < 12 ? 1 : t >= 16 && t < 24 ? -1 : 0;
  const L = "#ffe0a4", M = "#eab46a", D = "#b87a38";
  part(() => {
    rect(4 + sway, 3, 2, 8, M); rect(4 + sway, 3, 1, 8, L);
    rect(17 + sway, 3, 2, 8, M); rect(18 + sway, 3, 1, 8, D);
  });
  part(() => { rect(6 + sway, 4, 11, 2, M); rect(6 + sway, 4, 11, 1, L); });
  part(() => { rect(8 + sway, 6, 7, 4, M); rect(8 + sway, 6, 7, 1, L); });
  map(10 + sway, 7, ["h.h", "hhh", ".h."], { h: "#8a3c24" });
  part(() => {
    for (let i = 0; i < 10; i++) {
      const x = 4 - Math.floor(i / 4);
      px(x, 11 + i, L); px(x + 1, 11 + i, M);
      px(21 - x, 11 + i, M); px(22 - x, 11 + i, D);
    }
  });
  part(() => { rect(3, 11, 17, 1, L); rect(3, 12, 17, 1, M); rect(3, 13, 17, 1, D); });
  part(() => { rect(7, 16, 9, 1, L); rect(6, 17, 11, 1, L); rect(6, 18, 11, 1, D); });
  const gl = (f % 24) - 4;
  if (gl >= 0 && gl < 13) { fx(4 + gl, 11, "#ffffff"); fx(5 + gl, 11, "#fff8e0"); }
  twinkle(11, 2, (f % 48) - 28, "#ffe46a");
  twinkle(20, 8, (f % 48) - 8, "#ffe46a");
  twinkle(3, 8, (f % 48) - 38, "#ffe46a");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_child_learning_tower_8bit;
},
function(){
const wireless_mic_charge_case_8bit = (() => {
  // 二つの小型マイクが収まる充電箱　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  part(() => {
    rect(4, 3, 15, 8, "#4a4468");
    rect(3, 4, 17, 7, "#4a4468");
    rect(4, 3, 15, 1, "#8a82b4");
    rect(5, 5, 13, 5, "#2c2744");
  });
  px(6, 5, "#6a6494"); px(7, 5, "#6a6494"); px(6, 6, "#6a6494");
  part(() => {
    rect(2, 11, 19, 8, "#3c3658");
    rect(3, 19, 17, 1, "#2c2744");
    rect(2, 11, 19, 1, "#8a82b4");
    rect(2, 15, 19, 1, "#6a6494");
  });
  const mic = x => {
    part(() => {
      rect(x, 8, 5, 6, "#6e6a90");
      rect(x, 8, 5, 1, "#b8b4d8");
      rect(x + 1, 9, 3, 3, "#c8d0ea");
      px(x + 2, 10, "#4a4468"); px(x + 1, 9, "#ffffff"); px(x + 3, 11, "#7d8db4");
    });
  };
  mic(3); mic(15);
  part(() => {
    rect(9, 9, 5, 5, "#55507a");
    rect(10, 10, 3, 3, "#123a6a");
  });
  for (let i = 0; i < 3; i++) {
    const v = [1, 2, 3, 2, 3, 1][(Math.floor(f / 4) + i * 2) % 6];
    rect(10 + i, 13 - v, 1, v, "#4ce8ff");
  }
  const lit = Math.floor(f / 8) % 6;
  [6, 11, 16].forEach((x, i) => {
    const on = i <= lit && lit < 4 || lit === 4;
    rect(x, 17, 2, 1, on ? "#4cff74" : "#1c5a48");
    if (on) px(x, 17, "#d4ffd8");
  });
  twinkle(18, 5, (f % 48) - 34, "#bfeaff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wireless_mic_charge_case_8bit;
},
function(){
const park_insect_hotel_post_8bit = (() => {
  // 竹筒と松ぼっくりが詰まる昆虫ホテル柱　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 48;
  part(() => { rect(9, 19, 4, 2, "#8a4e24"); rect(9, 19, 1, 2, "#c07c3c"); });
  part(() => { rect(3, 8, 17, 11, "#c88038"); rect(3, 18, 17, 1, "#8a4e24"); });
  part(() => {
    [1, 3, 5, 7, 8, 9].forEach((w, i) => rect(11 - w, 2 + i, w * 2 + 1, 1, i % 2 ? "#c83c30" : "#f0604a"));
  });
  rect(4, 9, 7, 4, "#4a2418"); rect(12, 9, 7, 4, "#4a2418");
  rect(4, 14, 7, 4, "#4a2418"); rect(12, 14, 7, 4, "#4a2418");
  [[4, 9], [8, 9]].forEach(([x, y]) => map(x, y, [".t.", "tht", ".t."], { t: "#ffd880", h: "#4a2418" }));
  map(6, 10, [".t.", "tht", ".t."], { t: "#e8b050", h: "#4a2418" });
  rect(12, 9, 7, 4, "#d89c58");
  [[13, 10], [16, 9], [17, 11], [14, 11]].forEach(([x, y]) => { px(x, y, "#4a2418"); });
  rect(12, 9, 7, 1, "#f0c080");
  map(5, 14, [".bBb.", "BbBbB", "bBbBb", ".dbd."], { b: "#a86030", B: "#f0b868", d: "#7a4020" });
  [[12, 14], [16, 14], [14, 15]].forEach(([x, y]) => map(x, y, [".t.", "tht", ".t."], { t: "#ffd880", h: "#4a2418" }));
  const out = t < 6 ? 0 : t < 9 ? 1 : t < 12 ? 2 : t < 36 ? 3 : t < 39 ? 2 : t < 42 ? 1 : 0;
  if (out) {
    const bx = 16 - out, by = 10 + (out === 3 ? Math.round(Math.sin(t * Math.PI / 6)) : 0);
    part(() => {
      rect(bx, by, out + 2, 3, "#ffcc1e");
      rect(bx + 3, by, out > 1 ? 1 : 0, 3, "#3a2018");
      px(bx, by, "#fff29a");
    });
    px(bx + 1, by + 1, "#251728");
    if (out === 3) {
      const w = (f >> 1) % 2;
      part(() => { rect(bx + 2, by - 2 - w, 2, 2 + w, "#e4f8ff"); px(bx + 4, by - 1 - w, "#bfe4ff"); });
    }
  }
  const sw = Math.floor(f / 6) % 2;
  px(3, 20, "#3cae4c"); px(3 + sw, 19, "#7ad860"); px(5, 20, "#3cae4c");
  px(18, 20, "#3cae4c"); px(18 + sw, 19, "#ffd83c"); px(16, 20, "#7ad860");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return park_insect_hotel_post_8bit;
},
function(){
const reuleaux_triangle_drill_8bit = (() => {
  // おむすび型が四角を掘るルーロー三角　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  part(() => {
    rect(2, 2, 19, 19, "#2f7ce0");
    rect(2, 2, 19, 1, "#9ad4ff"); rect(2, 2, 1, 19, "#7ac0ff");
    rect(2, 20, 19, 1, "#1c4ca8"); rect(20, 2, 1, 19, "#1c4ca8");
  });
  rect(4, 4, 15, 15, "#1c2050");
  const W = 14.2, R = W / Math.sqrt(3), rot = f / 48 * Math.PI * 2;
  const vs = [0, 1, 2].map(k => [Math.cos(rot + k * Math.PI * 2 / 3 - Math.PI / 2) * R, Math.sin(rot + k * Math.PI * 2 / 3 - Math.PI / 2) * R]);
  const inside = (x, y) => vs.every(v => Math.hypot(x - v[0], y - v[1]) <= W);
  let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
  for (let y = -9; y <= 9; y += 0.25) {
    for (let x = -9; x <= 9; x += 0.25) {
      if (!inside(x, y)) continue;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  const cx = 11 - (x0 + x1) / 2, cy = 11 - (y0 + y1) / 2;
  vs.forEach((v, k) => {
    [3, 6].forEach(back => {
      const a = rot - back * Math.PI / 24 + k * Math.PI * 2 / 3 - Math.PI / 2;
      px(Math.max(4, Math.min(18, cx + Math.cos(a) * R)), Math.max(4, Math.min(18, cy + Math.sin(a) * R)), "#5a68b8");
    });
  });
  for (let y = 4; y <= 18; y++) {
    for (let x = 4; x <= 18; x++) {
      if (!inside(x - cx, y - cy)) continue;
      const l = (x - cx) + (y - cy);
      px(x, y, l < -4 ? "#ff9a80" : l > 4 ? "#b81830" : "#ee3a44");
    }
  }
  vs.forEach(v => px(cx + v[0] * 0.78, cy + v[1] * 0.78, "#ffd83c"));
  map(cx - 1, cy - 1, [".w.", "wkw", ".w."], { w: "#ffffff", k: "#251728" });
  px(3, 3, "#ffffff"); px(19, 3, "#ffffff"); px(3, 19, "#bfeaff"); px(19, 19, "#bfeaff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return reuleaux_triangle_drill_8bit;
},
function(){
const biolum_dino_tide_shore_8bit = (() => {
  // 波打ち際が蒼白く光る夜光虫の砂浜　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f / 48 * Math.PI * 2;
  const front = -0.3 - Math.cos(t) * 2.4;
  const hh = x => Math.round(4.6 * (1 - Math.abs(x - 11) / 10.5));
  part(() => {
    for (let x = 2; x <= 20; x++) {
      const d = hh(x);
      for (let y = 11 - d; y <= 11 + d; y++) {
        const s = (x - 11) * 0.42 + (y - 11) + Math.sin(x * 0.9 - t * 2) * 0.7 - front;
        let c = s < -2.2 ? "#14307c" : s < -0.8 ? "#1c62c8" : s < 0.3 ? "#2ce4ff" : s < 1 ? "#d8ffff" : "#463c74";
        if (c === "#463c74" && (x * 7 + y * 5) % 11 === 0) c = "#675a9a";
        px(x, y, c);
      }
      for (let k = 1; k <= 4; k++) px(x, 11 + d + k, x <= 11 ? (k < 3 ? "#30285a" : "#231d46") : (k < 3 ? "#1e1840" : "#161230"));
    }
  });
  [[13, 12], [16, 11], [10, 14], [14, 13], [8, 13], [18, 11], [12, 10]].forEach(([x, y], i) => {
    const s = (x - 11) * 0.42 + (y - 11) - front;
    if (s > 0.8 && Math.sin(t) < 0.2 && (f + i * 3) % 12 < 8) fx(x, y, i % 2 ? "#5cf0ff" : "#b8ffff");
  });
  px(5, 16, "#8a7ab4"); px(6, 16, "#8a7ab4"); px(15, 17, "#5a4e88");
  part(() => { map(16, 2, [".yY", "yy.", "yy.", ".yy"], { y: "#ffe27a", Y: "#fff6c0" }); });
  twinkle(5, 4, (f % 48) - 8, "#7ac8ff");
  twinkle(10, 2, (f % 48) - 30, "#7ac8ff");
  const rise = (f % 24);
  if (rise < 14) fx(7, 8 - Math.floor(rise / 4), "#5cf0ff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return biolum_dino_tide_shore_8bit;
},
function(){
const bg_sky_windmill_island_8bit = (() => {
  // 雲海に浮かぶ岩島で白い風車が回る景　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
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
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  part(() => {
    for (let y = 2; y <= 20; y++) {
      const c = y < 7 ? "#3f8ce8" : y < 11 ? "#62b0f8" : y < 15 ? "#90d0ff" : "#c4ecff";
      const k = y === 2 || y === 20 ? 1 : 0;
      rect(2 + k, y, 19 - 2 * k, 1, c);
    }
  });
  const drift = Math.floor(f / 4) % 12;
  rect(2 + drift, 9, 3, 1, "#ffffff"); px(3 + drift, 8, "#ffffff");
  const bob = f % 48 >= 12 && f % 48 < 36 ? 1 : 0;
  part(() => {
    rect(4, 14 + bob, 14, 1, "#5cd048");
    rect(5, 13 + bob, 11, 1, "#9cec60");
    rect(5, 15 + bob, 12, 1, "#2e8c40");
    rect(6, 16 + bob, 10, 1, "#a8703c");
    rect(8, 17 + bob, 6, 1, "#8a542c");
    rect(10, 18 + bob, 3, 1, "#68381c");
  });
  part(() => {
    rect(9, 10 + bob, 5, 4, "#fff0d0");
    rect(13, 10 + bob, 1, 4, "#d8b490");
    rect(9, 8 + bob, 5, 2, "#e83c40"); rect(10, 7 + bob, 3, 1, "#ff7a64");
  });
  px(11, 12 + bob, "#8a3c24"); px(11, 13 + bob, "#8a3c24");
  part(() => { ell(6, 12 + bob, 1.3, 1.3, "#2e9c48"); px(5, 11 + bob, "#7ad860"); });
  const cx = 11, cy = 7 + bob, a0 = f / 48 * Math.PI + 0.6;
  for (let k = 0; k < 4; k++) {
    const a = a0 + k * Math.PI / 2;
    const ex = cx + Math.cos(a) * 4.4, ey = cy + Math.sin(a) * 4.4;
    line(cx, cy + 1, ex, ey + 1, "#1c4c98");
    line(cx, cy, ex, ey, "#ffffff");
  }
  px(cx, cy, "#ffc21e");
  [[5, 19, 2.4], [8, 19.4, 2.2], [13, 19.4, 2.4], [16.6, 19, 2.4]].forEach(([x, y, r], i) => {
    ell(x + (Math.floor(f / 12) + i) % 2, y, r, 1, "#ffffff");
  });
  rect(3, 20, 17, 1, "#dceaff");
  px(2, 19, "#dceaff"); px(20, 19, "#dceaff");
  px(5, 4, "#251728"); px(6, 5 - (f % 16 < 8 ? 1 : 0), "#251728"); px(7, 4, "#251728");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_sky_windmill_island_8bit;
},
function(){
const medical_ekg_suction_bulbs_8bit = (() => {
  // 胸に吸着する青い心電図吸着球　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const squeeze = (t) => t < 6 ? 0 : t < 9 ? 1 : t < 16 ? 2 : t < 19 ? 1 : 0;
  const bulb = (cx, s) => {
    part(() => {
      rect(cx - 1, 12, 3, 1, "#9aa8cc");
      rect(cx - 2, 13, 5, 2, "#c8d4ee");
      rect(cx - 4, 15, 9, 2, "#e8f0ff");
      rect(cx - 4, 16, 9, 1, "#7d8db4");
      px(cx + 2, 13, "#7d8db4"); px(cx + 2, 14, "#7d8db4"); px(cx + 4, 15, "#9aa8cc");
      px(cx - 1, 13, "#ffffff"); px(cx - 3, 15, "#ffffff");
    });
    part(() => {
      const ry = 4 - s * 0.6, cy = 8 + s * 0.7;
      ell(cx, cy, 4, ry, "#1c8cd8");
      ell(cx - 0.6, cy - 0.5, 3.2, ry - 0.8, "#34c4f4");
      ell(cx - 1.4, cy - 1.2, 1.4, Math.max(0.6, ry - 2.6), "#8ce8ff");
      px(cx - 2, cy - 2, "#ffffff");
      if (s === 2) { px(cx, cy, "#1c6cb0"); px(cx + 1, cy, "#1c6cb0"); px(cx - 1, cy, "#1c6cb0"); }
    });
  };
  bulb(6, squeeze(f % 48));
  bulb(16, squeeze((f + 24) % 48));
  const wave = [0, 0, 0, -1, 0, 1, -2, 1, 0, 0, -1, 0];
  const head = (f % 24) * 1;
  for (let x = 2; x <= 20; x++) {
    const i = (x - head + 48) % 12;
    const y = 19 + Math.max(-1, Math.min(1, wave[i]));
    fx(x, y, i === 6 || i === 5 ? "#c4ffd0" : "#24b860");
  }
  twinkle(11, 4, (f % 48) - 20, "#8ce8ff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return medical_ekg_suction_bulbs_8bit;
},
function(){
const human_lacrimal_gland_8bit = (() => {
  // 涙を育む目尻の淡紅涙腺　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 48;
  part(() => {
    ell(9, 13, 7, 6, "#d8c8e0");
    ell(8.6, 12.6, 6.4, 5.4, "#ffffff");
  });
  const look = t >= 20 && t < 34 ? 1 : 0;
  ell(8 + look, 13, 3, 3, "#14788c");
  ell(8 + look, 13.4, 2.2, 2.2, "#2cbcc4");
  rect(7 + look, 12, 2, 3, "#251728");
  px(7 + look, 12, "#ffffff"); px(9 + look, 14, "#b8ffff");
  px(3, 11, "#ff8a9a"); px(4, 16, "#ff8a9a"); px(3, 12, "#ffb4c0"); px(13, 17, "#ff8a9a");
  const swell = t < 14 && t > 5 ? 0.5 : 0;
  part(() => {
    ell(14.5, 7, 3 + swell, 2.6 + swell, "#e8608c");
    ell(17, 5, 3 + swell, 2.6 + swell, "#e8608c");
    ell(16.6, 4.6, 2.2, 1.8, "#ff96b4");
    ell(14, 6.6, 2, 1.6, "#ff96b4");
    px(13, 6, "#ffd4e0"); px(16, 4, "#ffd4e0"); px(17, 4, "#ffd4e0");
    px(16, 7, "#c4406c"); px(15, 5, "#c4406c"); px(18, 6, "#c4406c");
  });
  if (t >= 8) {
    const y = t < 20 ? 10 : 10 + Math.min(7, Math.floor((t - 20) / 2));
    if (t < 40) {
      part(() => {
        px(17, y, "#8ce8ff");
        if (t >= 13) { rect(16, y + 1, 3, 2, "#3cc4f4"); px(17, y + 3, "#1c8cd8"); px(16, y + 1, "#ffffff"); px(17, y + 1, "#8ce8ff"); }
      });
    } else {
      const r = Math.floor((t - 40) / 3);
      fx(16 - r, 19 - (r > 1 ? 0 : 1), "#8ce8ff"); fx(18 + Math.min(2, r), 19 - (r > 1 ? 0 : 1), "#8ce8ff"); fx(17, 20, "#3cc4f4");
    }
  }
  twinkle(5, 5, (f % 48) - 30, "#8ce8ff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return human_lacrimal_gland_8bit;
},
function(){
const web_sticky_header_pin_8bit = (() => {
  // 上部に留まり続ける固定ヘッダーUI　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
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
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  part(() => {
    rect(3, 3, 17, 18, "#f4f7ff");
    rect(2, 4, 19, 16, "#f4f7ff");
  });
  const scroll = Math.floor(f / 3) % 8;
  for (let y = 9; y <= 19; y++) {
    const r = (y - 9 + scroll) % 8;
    const row = Math.floor((y - 9 + scroll) / 8) % 2;
    if (r < 1 || r > 5) continue;
    rect(4, y, 15, 1, "#c4cce4");
    if (r >= 2 && r <= 4) {
      rect(5, y, 3, 1, row ? "#3cc878" : "#ffb02c");
      rect(9, y, r === 3 ? 6 : 9, 1, r === 3 ? "#dce2f4" : "#7a86ac");
    }
  }
  rect(2, 4, 19, 5, "#2f7ce0");
  rect(3, 3, 17, 1, "#7ac0ff");
  rect(2, 4, 19, 1, "#62a8ff");
  rect(2, 9, 19, 1, "#1c3c8c");
  px(4, 5, "#ff6a5c"); px(6, 5, "#ffd83c"); px(8, 5, "#5ce07a");
  rect(4, 7, 9, 1, "#ffffff");
  const gl = (f % 24) - 3;
  if (gl >= 0 && gl < 14) { px(3 + gl, 8, "#bfeaff"); px(4 + gl, 7, "#ffffff"); px(5 + gl, 6, "#bfeaff"); }
  const hop = f % 48 >= 40 && f % 48 < 44 ? 1 : 0;
  part(() => {
    line(15, 8 - hop, 14, 10 - hop, "#c8d4ee");
    ell(17, 5 - hop, 2.4, 2.4, "#d8243c");
    ell(16.6, 4.6 - hop, 1.6, 1.6, "#ff5050");
    px(16, 4 - hop, "#ffffff");
    px(15, 7 - hop, "#a8142c"); px(16, 7 - hop, "#a8142c");
  });
  twinkle(12, 4, (f % 48) - 12, "#bfeaff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return web_sticky_header_pin_8bit;
}
]);
