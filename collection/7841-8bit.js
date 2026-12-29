window.pixelBatch("7841-8bit",[
function(){
const cider_apple_corer_8bit = (() => {
  // リンゴ芯抜き器　12fps・48コマ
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
    part(() => { R(10, 7, 4, 4, "#c4cede"); R(10, 7, 1, 4, "#ffffff"); R(13, 7, 1, 4, "#7884a0"); });
    part(() => {
      R(6, 3, 12, 5, "#e0342c"); R(5, 4, 14, 3, "#e0342c");
      R(6, 3, 11, 1, "#ff8a70"); px(5, 4, "#ff8a70"); R(6, 7, 12, 1, "#94122a");
      R(8, 3, 1, 5, "#b01c2a"); R(15, 3, 1, 5, "#b01c2a"); R(6, 4, 2, 1, "#ffd0c0"); px(18, 5, "#94122a");
    });
    const turn = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    part(() => {
      R(7, 11, 10, 8, "#aab6cc");
      R(7, 11, 1, 8, "#e8eef8"); R(8, 11, 2, 8, "#ffffff"); R(14, 11, 3, 8, "#6c7694");
      R(7, 11, 10, 1, "#d8e0ee");
      // 刃のスリットが半回転
      const sx = 9 + Math.round(turn * 5);
      R(sx, 13, sx >= 11 && sx <= 12 ? 2 : 1, 5, "#3a3858");
      for (let x = 7; x < 17; x++) {
        const tooth = (x + Math.round(turn * 4)) % 2 === 0;
        if (tooth) { px(x, 19, "#dfe6f4"); px(x, 20, "#ffffff"); }
      }
    });
    const t = f % 24;
    if (t < 10) {
      const x = t < 5 ? 6 : 18, y = t < 5 ? 18 : 13;
      dot(x, y, "#ffffff");
      if (t % 5 > 1) { dot(x - 1, y, "#58c8f4"); dot(x + 1, y, "#58c8f4"); dot(x, y - 1, "#58c8f4"); dot(x, y + 1, "#58c8f4"); }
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
return cider_apple_corer_8bit;
},
function(){
const mon_snowflake_ermine_spirit_8bit = (() => {
  // 吹雪オコジョ精霊　12fps・48コマ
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
    const h = f < 24 ? Math.round(Math.sin(f * Math.PI / 24) * 2) : 0;
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    const y0 = 4 - h;
    // 尾
    part(() => {
      A(14 + 0, y0 + 9 + (sway > 0 ? 0 : 1), [
        "...kk.",
        "...kkk",
        "...kkk",
        "...www",
        "..www.",
        "wwwww.",
        "wwww..",
      ], { k: "#3a2c4c", w: "#e4eefc" });
    });
    part(() => {
      A(5, y0 + 9, [
        "..wwwwww..",
        ".wwwwwwws.",
        ".wwwwwwwss",
        "wwwwwwwwss",
        "wwsswwwwss",
        "wwsswwwsss",
        "swwsssssws",
        ".sww...sww",
      ], { w: "#ffffff", s: "#c4d6f4" });
    });
    part(() => {
      A(4, y0 + 3, [
        ".ww....ww.",
        "wpww..wwpw",
        "wwwwwwwwww",
        "wwwwwwwwww",
        "wwKwwwwKww",
        "wwKwwwwKws",
        "ppwwNNwwpp",
        ".swwwwwws.",
        "..ssssss..",
      ], { w: "#ffffff", s: "#c4d6f4", p: "#ffa8c0", K: f % 48 >= 42 && f % 48 < 45 ? "#ffffff" : "#1d2c6e", N: "#e0648c" });
    });
    part(() => {
      A(7, y0, [
        "b.c.b",
        ".cwc.",
        "cwbwc",
        ".cwc.",
      ], { c: "#48c4f8", w: "#ffffff", b: "#1c74d0" });
    });
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 10) % 48;
      const x = [2, 19, 4, 20, 17][k] + (Math.floor(t / 8) % 2), y = 2 + Math.floor((t + k * 7) % 48 / 2.6);
      dot(x, y, k % 2 ? "#58b8f0" : "#90dcff");
      if (k < 2 && t % 16 < 6) { dot(x - 1, y, "#c8f0ff"); dot(x + 1, y, "#c8f0ff"); dot(x, y - 1, "#c8f0ff"); dot(x, y + 1, "#c8f0ff"); }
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
return mon_snowflake_ermine_spirit_8bit;
},
function(){
const ocho_domino_train_8bit = (() => {
  // ドミノのメキシカントレイン　12fps・48コマ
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
    function tile(x, y, w, h, pips) {
      part(() => {
        R(x, y, w, h, "#fff8e8");
        if (w > h) { R(x + 3, y, 1, h, "#b8a888"); R(x, y + h - 1, w, 1, "#e0d2b4"); }
        else { R(x, y + 3, w, 1, "#b8a888"); R(x + w - 1, y, 1, h, "#e0d2b4"); }
        for (const [px0, py0, c] of pips) px(x + px0, y + py0, c);
      });
    }
    const r = "#d8302c", b = "#1c5cc0", gr = "#1c8c48";
    tile(4, 3, 4, 7, [[1, 1, r], [1, 4, b], [2, 5, b]]);
    tile(13, 14, 7, 4, [[1, 1, gr], [4, 1, r], [5, 2, r]]);
    tile(4, 19, 7, 2, [[1, 0, b], [5, 0, gr]]);
    // 中央の木製ハブ
    part(() => {
      A(3, 11, [
        "..hhhhh..",
        ".hwwwwwd.",
        "hwwrrrwwd",
        "hwwrRrwwd",
        "hwwrrrwwd",
        ".hwwwwwd.",
        "..ddddd..",
      ], { h: "#f0b465", w: "#c07a34", d: "#80461c", r: "#8a2a1c", R: "#ff6a48" });
    });
    // 赤い汽車駒が列の先頭へ移動して止まる
    const m = f < 8 ? 0 : f < 28 ? (f - 8) / 20 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const x = 9 + Math.round(m * 6);
    const hop = f >= 8 && f < 28 ? (f % 4 < 2 ? 1 : 0) : 0;
    const y = 8 - hop;
    part(() => {
      R(x, y, 3, 4, "#e4342c"); R(x, y, 3, 1, "#8a1420"); R(x + 3, y + 2, 3, 2, "#e4342c");
      R(x + 3, y + 2, 3, 1, "#ff8a6a"); R(x + 4, y, 1, 2, "#2e2a44"); px(x + 1, y + 1, "#a8e4ff");
      R(x, y + 4, 6, 1, "#ffc828");
      px(x + 1, y + 5, "#3b3550"); px(x + 4, y + 5, "#3b3550");
    });
    const s = f % 12;
    dot(x + 4 - Math.floor(s / 4), y - 2 - Math.floor(s / 3), "#b4bcd0");
    if (s > 5) dot(x + 2 - Math.floor(s / 4), y - 3, "#d4dae8");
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
return ocho_domino_train_8bit;
},
function(){
const countertop_dish_dryer_8bit = (() => {
  // 卓上食器乾燥機　12fps・48コマ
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
    // 半透明ドーム
    E(11.5, 12, 8.6, 8.2, "#bfe8f8");
    E(11.5, 12.6, 7.4, 6.8, "#e6f8ff");
    R(3, 13, 18, 3, "#e6f8ff"); R(3, 13, 1, 3, "#bfe8f8"); R(20, 13, 1, 3, "#bfe8f8");
    part(() => R(10, 2, 4, 2, "#e8eef8"));
    // 白いお皿とマグ
    part(() => { E(8, 12, 3.2, 4.2, "#ffffff"); E(8, 12, 1.6, 2.6, "#c8d4ea"); E(8.5, 12, 0.8, 1.6, "#f4f8ff"); });
    part(() => {
      R(13, 10, 4, 6, "#ff8a4a"); R(13, 10, 4, 1, "#ffd0a8"); R(16, 11, 1, 5, "#d05a24");
      px(17, 11, "#ff8a4a"); px(18, 12, "#ff8a4a"); px(17, 13, "#ff8a4a"); px(14, 12, "#ffffff");
    });
    // 温風がくるりと巡る
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 4; i++) {
        const a = f * Math.PI / 24 * 2 + k * Math.PI - i * 0.2;
        px(11.5 + Math.cos(a) * 6.5, 10 + Math.sin(a) * 4.5, i < 2 ? "#ff9a2c" : "#ffcc80");
      }
    }
    part(() => {
      R(3, 16, 18, 4, "#eef0f8"); R(3, 16, 18, 1, "#ffffff"); R(3, 19, 18, 1, "#a8aec8");
      for (let x = 5; x < 10; x += 2) R(x, 17, 1, 2, "#8a90ac");
      R(12, 17, 4, 2, "#243050"); px(13, 17, f % 16 < 8 ? "#4af0a0" : "#1c9c6c"); px(14, 17, "#4af0a0");
      R(18, 17, 1, 2, "#2a8ae0");
    });
    R(4, 20, 2, 1, "#6c7290"); R(18, 20, 2, 1, "#6c7290");
    px(5, 8, "#ffffff"); px(6, 7, "#ffffff"); px(5, 9, "#ffffff");
    const t = f % 24;
    if (t < 10) {
      const x = f < 24 ? 16 : 6, y = f < 24 ? 7 : 9;
      dot(x, y, "#ffffff");
      if (t > 2 && t < 8) { dot(x - 1, y, "#ffb828"); dot(x + 1, y, "#ffb828"); dot(x, y - 1, "#ffb828"); dot(x, y + 1, "#ffb828"); }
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
return countertop_dish_dryer_8bit;
},
function(){
const chalk_compass_wood_8bit = (() => {
  // 黒板用の木製コンパス　12fps・48コマ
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
    const s = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    const lx = Math.round(6 - s * 2), rx = Math.round(16 + s * 2);
    part(() => { L(10, 6, lx, 17, "#f4cc80"); L(11, 6, lx + 1, 17, "#c08a44"); });
    part(() => { L(12, 6, rx - 1, 15, "#f4cc80"); L(13, 6, rx, 15, "#c08a44"); });
    // 開き止めの金具
    part(() => { L(9, 11, 14, 11, "#aab4cc"); });
    // 吸盤
    part(() => { R(lx - 1, 18, 3, 1, "#e03c34"); R(lx - 2, 19, 5, 2, "#c02830"); px(lx - 1, 19, "#ff8a6a"); });
    // 白いチョークと金具
    part(() => { R(rx - 1, 17, 2, 4, "#ffffff"); px(rx, 18, "#c4cce4"); px(rx, 19, "#c4cce4"); });
    part(() => { R(rx - 2, 15, 4, 2, "#ffd040"); px(rx - 2, 15, "#fff29a"); px(rx + 1, 16, "#b47c10"); });
    // 上部の蝶番
    part(() => { R(11, 2, 2, 2, "#c08a44"); });
    part(() => { E(11.5, 5.5, 2.6, 2.4, "#ffc828"); px(10, 4, "#fff8b0"); px(11, 4, "#fff8b0"); R(11, 5, 2, 2, "#8a5a10"); });
    // チョークが描いた弧
    for (let x = 9; x < rx - 2; x++) {
      const y = 21 - Math.round((rx - 2 - x) * (rx - 2 - x) * 0.07);
      if (y >= 17) dot(x, y, "#5c74b8");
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
return chalk_compass_wood_8bit;
},
function(){
const sheet_music_cabinet_8bit = (() => {
  // 楽譜収納棚　12fps・48コマ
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
    // 猫脚
    part(() => {
      R(5, 18, 2, 2, "#8a3e1c"); R(4, 20, 2, 1, "#c06a34");
      R(16, 18, 2, 2, "#8a3e1c"); R(17, 20, 2, 1, "#c06a34");
    });
    part(() => {
      R(5, 2, 13, 17, "#a8501f");
      R(4, 2, 15, 2, "#d8833c"); R(4, 2, 15, 1, "#f4b066");
      R(5, 4, 1, 14, "#cf7434"); R(17, 4, 1, 14, "#74300f");
      for (let y = 4; y < 18; y += 2) {
        R(6, y, 11, 1, "#c96c2e"); R(6, y + 1, 11, 1, "#62260e");
        px(11, y, "#ffd84a"); px(12, y, "#fff29a");
      }
      R(5, 18, 13, 1, "#74300f");
    });
    // 中段の一枚がすっと引き出される
    const o = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 32 ? 1 : f < 40 ? 1 - (f - 32) / 8 : 0;
    const d = Math.round(o * 3);
    if (d > 0) {
      part(() => {
        const y = 10;
        R(5 - Math.min(d, 2), y, 13 + Math.min(d, 2) * 2, d + 2, "#8a3e1c");
        R(6, y, 11, d, "#fffaf0");
        for (let x = 7; x < 16; x += 2) px(x, y + Math.max(0, d - 2), "#3c3858");
        R(5 - Math.min(d, 2), y + d, 13 + Math.min(d, 2) * 2, 2, "#e08c42");
        R(10, y + d, 3, 1, "#ffe25a"); px(11, y + d + 1, "#b47c10");
      });
    }
    if (f >= 16 && f < 30) {
      const y = 9 - Math.floor((f - 16) / 3);
      dot(20, y, "#2a78d0"); dot(20, y - 1, "#2a78d0"); dot(20, y - 2, "#2a78d0"); dot(19, y, "#2a78d0"); dot(21, y - 1, "#2a78d0");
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
return sheet_music_cabinet_8bit;
},
function(){
const parking_ticket_validator_8bit = (() => {
  // 電子検札機　12fps・48コマ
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
    part(() => { R(7, 19, 10, 2, "#6a7090"); R(7, 19, 10, 1, "#a8aec8"); });
    part(() => {
      R(5, 3, 14, 16, "#ffc818");
      R(5, 3, 2, 16, "#ffee70"); R(17, 3, 2, 16, "#c88a04");
      R(5, 2, 14, 2, "#b8c0d8"); R(6, 2, 11, 1, "#eef2ff");
      for (let x = 7; x < 17; x++) px(x, 18, (x % 4 < 2) ? "#3b3550" : "#ffc818");
    });
    const ok = f >= 24 && f < 42;
    part(() => { R(8, 5, 8, 4, "#243050"); });
    for (let i = 0; i < 3; i++) px(9 + i * 2, 7, ok ? "#4af0a0" : (Math.floor(f / 6) % 3 === i ? "#e8f4ff" : "#5a78a8"));
    part(() => R(8, 11, 8, 2, "#3b3550"));
    part(() => {
      E(15.5, 15.5, 1.6, 1.6, ok ? "#3cf470" : "#1c6c44");
      if (ok) px(15, 15, "#e0ffe8");
    });
    px(8, 15, "#d8302c"); px(9, 15, "#d8302c"); px(10, 15, "#d8302c");
    // 白い切符の出し入れ
    let d;
    if (f < 6) d = 0;
    else if (f < 20) d = (f - 6) / 14;
    else if (f < 26) d = 1;
    else if (f < 36) d = 1 - (f - 26) / 10;
    else d = 0;
    const len = 8 - Math.round(d * 6);
    const click = f === 24 || f === 25 ? 1 : 0;
    part(() => {
      R(9, 12 + click, 6, len, "#ffffff");
      if (len > 3) R(10, 14 + click, 4, 1, "#2a8ae0");
      if (len > 5) R(10, 16 + click, 3, 1, "#9aa4c0");
      if (len > 2) px(13, 12 + click + len - 2, "#5a78a8");
    });
    if (ok && f % 6 < 3) { dot(20, 13, "#24b858"); dot(21, 15, "#24b858"); dot(20, 17, "#24b858"); }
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
return parking_ticket_validator_8bit;
},
function(){
const hydra_budding_polyp_8bit = (() => {
  // 淡水ヒドラ　12fps・48コマ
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
    const P = f * Math.PI / 24;
    // 六本の触手
    const tips = [[3, 12], [3, 6], [8, 2], [15, 2], [20, 6], [20, 12]];
    part(() => {
      tips.forEach(([ex, ey], k) => {
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const wave = Math.sin(P * 2 - t * 3.5 + k * 1.1) * t * 1.2;
          const x = 11.5 + (ex - 11.5) * t + (ey < 4 ? wave : 0);
          const y = 9 + (ey - 9) * t - Math.sin(t * Math.PI) * 2 + (ey < 4 ? 0 : wave);
          px(x, y, i > 11 ? "#d8ffb0" : "#8ade6c");
        }
      });
    });
    const sw = Math.round(Math.sin(P) * 0.7);
    part(() => {
      for (let y = 8; y <= 19; y++) {
        const off = y < 13 ? sw : 0;
        R(10 + off, y, 4, 1, "#62c25c");
        px(10 + off, y, "#b8f498"); px(13 + off, y, "#2f8c4c");
      }
      R(10 + sw, 8, 4, 2, "#8ade6c"); px(11 + sw, 8, "#2f6c44"); px(12 + sw, 8, "#2f6c44");
      px(11, 12, "#e8d860"); px(12, 15, "#e8d860"); px(11, 17, "#e8d860");
    });
    // ぷっくり育つ小さな芽
    const gr = 0.5 - 0.5 * Math.cos(P);
    part(() => {
      E(15 + gr, 14 - gr, 1.2 + gr, 1.2 + gr * 0.8, "#8ade6c");
      px(15 + gr, 13 - gr * 2, "#d8ffb0");
      if (gr > 0.4) { px(17 + gr, 12 - gr, "#b8f498"); px(16 + gr, 11 - gr, "#b8f498"); px(18, 15, "#b8f498"); }
    });
    part(() => { E(11.5, 19.6, 5.5, 1.1, "#8a7c9c"); px(8, 19, "#bcb0cc"); px(9, 19, "#bcb0cc"); });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      const x = [4, 18, 7][k] + (Math.floor(t / 8) % 2), y = 20 - Math.floor(t / 4);
      dot(x, y, "#58c8f4"); if (t % 12 < 4) dot(x, y - 1, "#c8f0ff");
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
return hydra_budding_polyp_8bit;
},
function(){
const animal_ribbon_seal_ring_8bit = (() => {
  // クラカケアザラシ　12fps・48コマ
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
    const up = f >= 8 && f < 36 ? 1 : 0;
    const jig = Math.round(Math.sin(f * Math.PI / 6) * 0.6);
    // 氷
    part(() => { R(3, 19, 18, 2, "#bfeaff"); R(3, 19, 18, 1, "#f4fcff"); R(6, 20, 3, 1, "#7cc4ec"); R(14, 20, 4, 1, "#7cc4ec"); });
    // 尾びれと胴
    part(() => {
      A(17, 11 - (f % 24 < 12 ? 1 : 0), [
        "..bb",
        ".bbb",
        "bbb.",
        "bbbb",
        "bb..",
      ], { b: "#3a3254" });
    });
    part(() => {
      A(5, 11, [
        "..hhhwwbbbb....",
        ".hbbwwbbbbbbb..",
        ".bbbwbbbbbbwwbb",
        "bbbbwbbbbbwwbbb",
        "bbbbwwbbbwwbbbb",
        "bbbbbwwbwwbbbbb",
        ".dddddwwwdddd..",
        "..ddddddddd....",
      ], { h: "#8a7cb0", b: "#3a3254", d: "#241c3c", w: "#ffffff" });
      if (jig) { R(8, 19 - 1, 6, 1, "#241c3c"); }
    });
    // 首と頭
    part(() => {
      A(3, 4 - up, [
        "..hhhh...",
        ".hhbbbbb.",
        "hhbbbbbbb",
        "hbbbbbbbb",
        "bbbbbbbbb",
        "ggggbbbbb",
        "ggggbbbbb",
        ".gggbbbbb",
        "..wwwwwww",
        "...wwwwww",
      ], { h: "#8a7cb0", b: "#3a3254", g: "#b8accc", w: "#ffffff" });
      const blink = (f >= 20 && f < 23) || (f >= 42 && f < 45);
      if (blink) { R(5, 7 - up, 2, 1, "#120c1e"); R(9, 7 - up, 2, 1, "#120c1e"); }
      else { R(5, 6 - up, 2, 2, "#120c1e"); px(5, 6 - up, "#ffffff"); R(9, 6 - up, 2, 2, "#120c1e"); px(9, 6 - up, "#ffffff"); }
      R(4, 9 - up, 2, 1, "#120c1e"); px(5, 10 - up, "#5a4a70");
      px(3, 10 - up, "#ffffff"); px(7, 10 - up, "#ffffff"); px(8, 8 - up, "#ff8cb0");
      if (up) R(6, 14 - up, 6, 1, "#ffffff");
    });
    // 前びれと白い輪
    part(() => {
      A(9 + jig, 15, [
        "wwww.",
        "wbbww",
        ".wwbbw",
        "...www",
      ], { w: "#ffffff", b: "#3a3254" });
    });
    if (f >= 12 && f < 30) {
      const y = 6 - Math.floor((f - 12) / 6);
      dot(17, y, "#ff6c98"); dot(19, y, "#ff6c98"); dot(17, y + 1, "#ff6c98"); dot(18, y + 1, "#ff6c98"); dot(19, y + 1, "#ff6c98"); dot(18, y + 2, "#ff6c98");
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
return animal_ribbon_seal_ring_8bit;
},
function(){
const toy_accordion_mini_kids_8bit = (() => {
  // 子どもアコーディオン　12fps・48コマ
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
    const s = 0.5 - 0.5 * Math.cos(f * Math.PI / 12);
    const w = 3 + Math.round(s * 5);
    const total = w + 10;
    const x0 = 12 - Math.ceil(total / 2);
    const x1 = x0 + 5 + w;
    // 肩ひも
    L(x0 + 1, 9, x0 + 1, 7, "#8a4a1e"); L(x0 + 2, 6, x0 + 3, 7, "#8a4a1e");
    L(x1 + 3, 9, x1 + 3, 7, "#8a4a1e"); L(x1 + 2, 6, x1 + 1, 7, "#8a4a1e");
    // 紙の蛇腹
    part(() => {
      for (let x = x0 + 5; x < x1; x++) {
        const odd = (x - x0) % 2;
        R(x, 10 + odd, 1, 10 - odd * 2, odd ? "#c4cbe4" : "#ffffff");
      }
    });
    for (const [x, side] of [[x0, 0], [x1, 1]]) {
      part(() => {
        R(x, 8, 5, 13, "#e4342c");
        R(x, 8, 5, 1, "#ff9072"); R(x, 9, 1, 11, "#ff6450"); R(x + 4, 9, 1, 11, "#a81a28"); R(x, 20, 5, 1, "#a81a28");
        if (side === 0) {
          R(x + 1, 10, 3, 9, "#fff4d8");
          for (let y = 11; y < 19; y += 2) R(x + 1, y, 2, 1, "#3b3550");
        } else {
          for (let y = 10; y < 19; y += 3) { R(x + 1, y, 2, 2, "#ffffff"); px(x + 2, y + 1, "#b8c0dc"); }
          px(x + 3, 11, "#ffe25a"); px(x + 3, 17, "#ffe25a");
        }
      });
    }
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 24) % 48;
      if (t > 28) continue;
      const x = k ? 17 : 7, y = 6 - Math.floor(t / 8);
      const c = k ? "#e8489c" : "#1c74d8";
      dot(x, y, c); dot(x - 1, y, c); dot(x, y - 1, c); dot(x, y - 2, c); dot(x + 1, y - 2, c); dot(x + 1, y - 1, c);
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
return toy_accordion_mini_kids_8bit;
}
]);
