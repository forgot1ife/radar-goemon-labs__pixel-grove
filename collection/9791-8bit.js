window.pixelBatch("9791-8bit",[
function(){
const ui_close_circle_8bit = (() => {
  // 赤い閉じる丸　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function arm(x, y) {
    const dx = x - 11.5, dy = y - 11.5;
    return Math.abs(dx) <= 4.5 && Math.abs(dy) <= 4.5 && (Math.abs(dx - dy) <= 1.2 || Math.abs(dx + dy) <= 1.2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const t = f % 24;
    const hop = t >= 2 && t < 8 ? 1 : 0;
    const R = t >= 8 && t < 11 ? 9.2 : 8.7;
    const band = (f - 12) * 2;
    const L = [];
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - 11.5, dy = y - 11.5, d = Math.hypot(dx, dy);
        if (d > R) continue;
        let c = Math.hypot(dx + 3, dy + 3) < 5 ? "#ff5c58" : Math.hypot(dx + 2, dy + 2) > 8.6 ? "#aa1430" : "#e62c3a";
        if (d > 6.1 && d < 7.4 && dx < -2 && dy < -2) c = "#ffc2b8";
        const s = x + y === band || x + y === band + 1 || x + y === band + 2;
        if (s) c = "#ff8c80";
        if (arm(x, y)) c = s ? "#ffe27a" : dy > 2 ? "#ffdcdc" : "#ffffff";
        else if (arm(x, y - 1) || arm(x - 1, y)) c = "#8a0c24";
        L.push([x, y - hop, c]);
      }
    }
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
    if (t >= 10 && t < 20) {
      put(18, 5, "#ffffff");
      if (t >= 12 && t < 18) { put(17, 5, "#ffe27a"); put(19, 5, "#ffe27a"); put(18, 4, "#ffe27a"); put(18, 6, "#ffe27a"); }
    }
    return canvas;
  };
})();
return ui_close_circle_8bit;
},
function(){
const ui_plus_circle_8bit = (() => {
  // 緑の追加プラス　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function plus(x, y) {
    const dx = Math.abs(x - 11.5), dy = Math.abs(y - 11.5);
    return (dx <= 1.5 && dy <= 4.5) || (dy <= 1.5 && dx <= 4.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const t = f % 24;
    const jelly = t < 16 ? Math.sin(t / 8 * Math.PI) * (1 - t / 18) : 0;
    const rx = 8.7 + jelly * 0.8, ry = 8.7 - jelly * 0.8;
    const glow = t >= 6 && t < 15;
    const L = [];
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - 11.5, dy = y - 11.5;
        if (Math.hypot(dx / rx, dy / ry) > 1) continue;
        let c = Math.hypot(dx + 3, dy + 3) < 5 ? "#4ce292" : Math.hypot(dx + 2, dy + 2) > 8.6 ? "#0c8250" : "#1fc070";
        const d = Math.hypot(dx, dy);
        if (d > 6.1 && d < 7.4 && dx < -2 && dy < -2) c = "#d2ffe2";
        if (plus(x, y)) c = glow ? "#fffbd0" : dy > 2.5 ? "#d4f8e4" : "#ffffff";
        else if (plus(x, y - 1) || plus(x - 1, y)) c = "#086a40";
        else if (glow && (plus(x + 1, y) || plus(x, y + 1))) c = "#aaffc8";
        L.push([x, y, c]);
      }
    }
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
    if (glow) {
      const big = t >= 8 && t < 13;
      [[3, 3], [20, 3], [3, 20], [20, 20]].forEach(([x, y]) => {
        put(x, y, "#ffc62e");
        if (big) put(x + (x < 12 ? 1 : -1), y + (y < 12 ? 1 : -1), "#ffe680");
      });
    }
    return canvas;
  };
})();
return ui_plus_circle_8bit;
},
function(){
const ui_edit_pencil_8bit = (() => {
  // 鉛筆の編集印　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const t = f % 12;
    const wx = t >= 3 && t < 9 ? 1 : 0;
    const wy = t >= 6 ? 1 : 0;
    const gx = (f % 24) - 2 + 2;
    // 紙と下線
    layer(p => {
      for (let y = 4; y <= 20; y++) {
        for (let x = 2; x <= 14; x++) {
          let c = x === 14 || y === 20 ? "#c6cde6" : "#ffffff";
          if (x >= 4 && x <= 12 && (y === 17 || y === 18)) {
            c = y === 17 ? "#3a8cf4" : "#1a50b8";
            if (x === gx || x === gx - 1) c = y === 17 ? "#ffffff" : "#8ed2ff";
          }
          p(x, y, c);
        }
      }
    });
    // 斜めの青い鉛筆
    const tx = 7 + wx, ty = 14 + wy;
    layer(p => {
      for (let y = 1; y <= 15; y++) {
        for (let x = 6; x <= 21; x++) {
          const u = (x - tx) + (ty - y), v = (x - tx) - (ty - y);
          if (u < 0 || u > 22 || Math.abs(v) > 3 || (u < 7 && Math.abs(v) > u / 2 + 0.6) || (u === 22 && Math.abs(v) > 0)) continue;
          let c;
          if (u <= 1) c = "#43375c";
          else if (u <= 6) c = v <= 0 ? "#ffdca4" : "#d89c58";
          else if (u <= 16) c = v < -1 ? "#86ccff" : v <= 1 ? "#2f86f5" : "#1a4cbc";
          else if (u <= 18) c = v <= 0 ? "#f0f3ff" : "#98a0c0";
          else c = v <= 0 ? "#ff98ac" : "#d44a68";
          p(x, y, c);
        }
      }
    });
    if (f % 24 >= 10 && f % 24 < 17) { put(14, 17, "#ffc62e"); put(15, 16, "#ffc62e"); put(16, 18, "#ffc62e"); }
    return canvas;
  };
})();
return ui_edit_pencil_8bit;
},
function(){
const ui_trash_can_red_8bit = (() => {
  // 赤い削除ゴミ箱　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }
  function openness(f) {
    if (f < 8 || f >= 40) return 0;
    if (f < 16) return (f - 7) / 8;
    if (f < 32) return 1;
    return (40 - f) / 9;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const open = openness(f);
    layer(p => {
      for (let y = 10; y <= 20; y++) {
        const x0 = y < 19 ? 6 : 7, x1 = 23 - x0;
        for (let x = x0; x <= x1; x++) {
          let c = x <= x0 + 1 ? "#ff6a62" : x >= x1 - 1 ? "#ac162e" : "#e62c3a";
          if ([8, 11, 12, 15].includes(x) && y >= 12 && y <= 18) c = "#8a0c24";
          if ([9, 13].includes(x) && y >= 12 && y <= 18) c = "#ff5a58";
          if (y === 10) c = open > 0.2 ? "#54081a" : "#8a0c24";
          p(x, y, c);
        }
      }
    });
    if (open > 0.6) {
      put(9, 9, "#ffffff"); put(10, 9, "#dfe4f6"); put(10, 8, "#ffffff");
      put(15, 9, "#ffffff"); put(16, 9, "#c6cde6");
    }
    // 右を支点にぱかっと開くふた
    const rise = x => Math.round(open * ((19 - x) * 0.24 + 0.6));
    const shine = 4 + (f % 24);
    layer(p => {
      for (let x = 4; x <= 19; x++) {
        const d = rise(x);
        p(x, 7 - d, x === shine || x === shine - 1 ? "#ffffff" : "#ff8a7e");
        p(x, 8 - d, x > 16 ? "#ac162e" : "#e62c3a");
      }
      for (let x = 9; x <= 14; x++) {
        p(x, 5 - rise(x), "#ff6a62");
        if (x === 9 || x === 14) p(x, 6 - rise(x), "#c41c34");
      }
    });
    if (f >= 16 && f < 30) {
      const up = Math.floor((f - 16) / 4);
      put(4, 9 - up, "#ffc62e"); put(3, 11 - up, "#ffc62e");
      put(7, 8 - up, "#ffe680");
    }
    return canvas;
  };
})();
return ui_trash_can_red_8bit;
},
function(){
const ui_bell_muted_8bit = (() => {
  // 通知オフのベル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { l: "#d6daee", m: "#969cbc", d: "#62668a" };
  const bell = [
    "......llmm......",
    ".......mm.......",
    ".....llmmmm.....",
    "....llmmmmmm....",
    "...llmmmmmmmm...",
    "...llmmmmmmmm...",
    "...llmmmmmmmd...",
    "...llmmmmmmmd...",
    "..llmmmmmmmmmd..",
    ".llmmmmmmmmmmmd.",
    "llllllllllllllll",
    "dddddddddddddddd",
    "......mmmm......",
    ".......dd......."
  ];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const swing = Math.sin(f * Math.PI / 12);
    layer(p => {
      bell.forEach((row, y) => {
        const dx = Math.round(swing * y / 11);
        for (let x = 0; x < row.length; x++) if (row[x] !== ".") p(4 + x + dx, 4 + y, PAL[row[x]]);
      });
    });
    // 赤い斜め取消線
    const shine = 3 + (f % 24);
    layer(p => {
      for (let x = 3; x <= 20; x++) {
        for (let k = 0; k <= 1; k++) {
          const y = x + k;
          if (y < 3 || y > 20) continue;
          let c = k === 0 ? "#ff5a58" : "#c81c32";
          if (x === shine || x === shine - 1) c = k === 0 ? "#ffffff" : "#ff8a80";
          p(x, y, c);
        }
      }
    });
    if (f % 24 >= 16) {
      put(19, 4, "#ffffff");
      if (f % 24 >= 18 && f % 24 < 22) { put(18, 4, "#ffc62e"); put(20, 4, "#ffc62e"); put(19, 3, "#ffc62e"); put(19, 5, "#ffc62e"); }
    }
    return canvas;
  };
})();
return ui_bell_muted_8bit;
},
function(){
const ui_cloud_save_8bit = (() => {
  // クラウド保存雲　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const arrow = ["...W...", "..WWW..", ".WWWWW.", "WWWWWWW", "..WWw..", "..WWw..", "..WWw.."];
  // 矢印の上端位置（下から雲の中へ昇り、上に消える）
  const path = [7, 7, 7, 7, 7, 7, 6, 5, 4, 3, 2, 1, 14, 14, 14, 13, 12, 11, 10, 9, 8, 7, 7, 7];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function layer(L, edge) {
    for (const [x, y] of L) { put(x - 1, y, edge); put(x + 1, y, edge); put(x, y - 1, edge); put(x, y + 1, edge); }
    for (const [x, y, c] of L) put(x, y, c);
  }
  function inside(x, y) {
    return Math.hypot(x - 7, y - 12) <= 4.3 || Math.hypot(x - 12.5, y - 9) <= 5.8 ||
      Math.hypot(x - 17, y - 12.5) <= 3.8 || (x >= 6 && x <= 18 && y >= 12 && y <= 16);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const bob = f % 24 >= 10 && f % 24 < 17 ? 1 : 0;
    const cloud = [];
    for (let y = 2; y <= 17; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inside(x, y)) continue;
        let c = y >= 15 ? "#2c8ee0" : y >= 13 ? "#48acf0" : "#64c8fc";
        if (!inside(x, y - 2) && y < 13) c = "#d6f4ff";
        cloud.push([x, y - bob, c]);
      }
    }
    layer(cloud, K);
    const top = path[f % 24];
    const up = [];
    arrow.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = 9 + i, y = top + j;
        if (y < 16 && !(inside(x, y) && inside(x, y - 1))) continue;
        up.push([x, y - bob, row[i] === "w" ? "#cfe4ff" : "#ffffff"]);
      }
    });
    layer(up, "#1a4696");
    // 送信中の小さな粒
    const d = f % 12;
    if (d < 9) put(6, 20 - Math.floor(d / 3), "#2c8ee0");
    const e = (f + 6) % 12;
    if (e < 9) put(18, 20 - Math.floor(e / 3), "#48acf0");
    return canvas;
  };
})();
return ui_cloud_save_8bit;
},
function(){
const ui_link_chain_8bit = (() => {
  // リンク鎖マーク　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  // 斜め45度の楕円リング。a は長軸方向、b は短軸方向
  function ring(cx, cy) {
    const L = [];
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const a = (x - cx - (y - cy)) * Math.SQRT1_2;
        const b = (x - cx + (y - cy)) * Math.SQRT1_2;
        const d = Math.hypot(Math.max(Math.abs(a) - 1.8, 0), b);
        if (d <= 4.8 && d >= 2.4) L.push([x, y, a, b]);
      }
    }
    return L;
  }
  const low = ring(8.5, 14.5), high = ring(14.5, 8.5);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const t = f % 24;
    const hop = t >= 3 && t < 9 ? 1 : 0;
    const sweep = t * 2 - 16;
    const color = (x, y, b, tone) => {
      const g = x - y;
      if (g === sweep || g === sweep + 1) return b < 0 ? "#ffffff" : "#c4ecff";
      return tone[b < -0.5 ? 0 : b > 1 ? 2 : 1];
    };
    const deep = ["#3c92f8", "#2468d8", "#163c98"];
    const pale = ["#b4e6ff", "#62bcff", "#2f86f5"];
    const has = (list, x, y) => list.some(q => q[0] === x && q[1] === y);
    const paint = (list, tone) => {
      for (const [x, y] of list) { put(x - 1, y - hop, K); put(x + 1, y - hop, K); put(x, y - 1 - hop, K); put(x, y + 1 - hop, K); }
      for (const [x, y, , b] of list) put(x, y - hop, color(x, y, b, tone));
    };
    paint(low, deep);
    paint(high, pale);
    // 片側だけ下の輪を手前に重ねて、二つの輪を噛み合わせる
    const over = low.filter(([, , a, b]) => a > 0.5 && b > 0);
    for (const [x, y] of over) {
      [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([i, j]) => {
        if (!has(low, i, j)) put(i, j - hop, K);
      });
    }
    for (const [x, y, , b] of over) put(x, y - hop, color(x, y, b, deep));
    if (t >= 10 && t < 20) {
      put(5, 5, "#ffffff");
      if (t >= 12 && t < 18) { put(4, 5, "#ffc62e"); put(6, 5, "#ffc62e"); put(5, 4, "#ffc62e"); put(5, 6, "#ffc62e"); }
    }
    return canvas;
  };
})();
return ui_link_chain_8bit;
},
function(){
const ui_pin_location_8bit = (() => {
  // 赤い地図ピン　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const t = f % 24;
    const hop = t < 16 ? Math.round(Math.sin(t / 16 * Math.PI) * 2) : 0;
    const squash = t >= 16 && t < 19 ? 1 : 0;
    // 地面の丸影（跳ぶと小さくなる）
    const hw = 5.5 - hop + squash;
    for (let x = 4; x <= 19; x++) {
      const d = Math.abs(x - 11.5);
      if (d <= hw) put(x, 20, "#8a83a6");
      if (d <= hw - 1.5) put(x, 21, "#b0aac6");
    }
    const cy = 9.5 + squash, rx = 6.3 + squash * 0.6;
    const L = [];
    for (let y = 2; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - 11.5, dy = y - cy;
        const head = Math.hypot(dx / rx, dy / (6.3 - squash * 0.6)) <= 1;
        const tail = y > cy + 2 && Math.abs(dx) <= (19 - y) * 0.75;
        if (!head && !tail) continue;
        let c = dx + dy < -4 ? "#ff6c62" : dx > 2.5 || dx + dy > 5 ? "#ac1430" : "#e82e3a";
        if (x + y - hop === f - 2 || x + y - hop === f - 1) c = "#ff9c90";
        const h = Math.hypot(dx, dy);
        if (h <= 3.6) c = "#7a0a22";
        if (h <= 2.6) c = dx + dy > 1 ? "#d4daf0" : "#ffffff";
        L.push([x, y - hop, c]);
      }
    }
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
    const gy = 10 + squash - hop;
    put(8, gy - 3, "#ffd4cc"); put(7, gy - 2, "#ffd4cc"); put(9, gy - 4, "#ffd4cc");
    if (t >= 5 && t < 13) {
      put(19, 5, "#ffffff");
      if (t >= 7 && t < 11) { put(18, 5, "#ffc62e"); put(20, 5, "#ffc62e"); put(19, 4, "#ffc62e"); put(19, 6, "#ffc62e"); }
    }
    return canvas;
  };
})();
return ui_pin_location_8bit;
},
function(){
const ui_calendar_month_8bit = (() => {
  // 月間カレンダー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  // 青い注目マスが順番に進む [列, 行]
  const order = [[1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2], [4, 2]];

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function box(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  function layer(draw) {
    const L = [];
    draw((x, y, c) => L.push([x, y, c]));
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const shine = (f % 24) * 2;
    layer(p => {
      for (let y = 4; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          let c = y === 20 ? "#c4c9e2" : x === 20 ? "#dce0f2" : "#ffffff";
          if (y <= 8) {
            c = y === 4 ? "#ff7a6e" : y === 8 ? "#a81230" : x >= 19 ? "#c41c34" : "#e82e3a";
            if (y < 8 && (x + y === shine || x + y === shine + 1)) c = "#ffb4aa";
          }
          p(x, y, c);
        }
      }
    });
    box(3, 9, 18, 1, "#7a0a22");
    // 2本のリング
    layer(p => {
      for (const x of [7, 15]) {
        for (let y = 2; y <= 6; y++) {
          p(x, y, "#f2f4ff");
          p(x + 1, y, "#969cbc");
        }
      }
    });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) box(5 + c * 3, 11 + r * 3, 2, 2, c === 0 ? "#f0929a" : "#b2b8d4");
    }
    const step = Math.floor(f / 4);
    const [c, r] = order[step];
    const x = 5 + c * 3, y = 11 + r * 3;
    box(x - 1, y - 1, 4, 4, "#1a50b8");
    box(x - 1, y - 1, 3, 3, "#3a96ff");
    box(x, y, 2, 2, f % 4 < 2 ? "#ffffff" : "#a8dcff");
    return canvas;
  };
})();
return ui_calendar_month_8bit;
},
function(){
const ui_clock_time_8bit = (() => {
  // 青い時計アイコン　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  function put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function hand(a, len, c) {
    for (let r = 0; r <= len; r += 0.35) {
      put(Math.floor(12 + Math.cos(a) * r + 0.001), Math.floor(12 + Math.sin(a) * r + 0.001), c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const L = [];
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - 11.5, dy = y - 11.5, d = Math.hypot(dx, dy);
        if (d > 9.3) continue;
        let c = dx + dy < -5 ? "#72c2ff" : dx + dy > 6 ? "#1a46ac" : "#2e7cee";
        if (d > 7.3 && d < 8.5 && dx < -3 && dy < -3) c = "#d4eeff";
        if (d <= 7.1) c = "#153078";
        if (d <= 6.4) c = dx + dy > 4.5 ? "#d4daf4" : "#ffffff";
        L.push([x, y, c]);
      }
    }
    for (const [x, y] of L) { put(x - 1, y, K); put(x + 1, y, K); put(x, y - 1, K); put(x, y + 1, K); }
    for (const [x, y, c] of L) put(x, y, c);
    [[11, 6], [12, 6], [11, 17], [12, 17], [6, 11], [6, 12], [17, 11], [17, 12]].forEach(([x, y]) => put(x, y, "#7c84ac"));
    // 短針は固定、長針が1周する
    hand(-Math.PI * 5 / 6, 3.8, K);
    hand(-Math.PI / 2 + f * Math.PI / 24, 5.4, "#1c68e0");
    put(11, 11, "#e82e3a"); put(12, 11, "#e82e3a"); put(11, 12, "#e82e3a"); put(12, 12, "#a81230");
    const g = f % 24;
    if (g >= 8 && g < 18) {
      put(19, 4, "#ffffff");
      if (g >= 10 && g < 16) { put(18, 4, "#ffc62e"); put(20, 4, "#ffc62e"); put(19, 3, "#ffc62e"); put(19, 5, "#ffc62e"); }
    }
    return canvas;
  };
})();
return ui_clock_time_8bit;
}
]);
