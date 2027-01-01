window.pixelBatch("9921-8bit",[
function(){
const dev_ultrawide_monitor_8bit = (() => {
  // ワイド液晶モニター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 両端が上下に張り出した湾曲フレーム
    rect(3, 5, 4, 11, "#45405c");
    rect(17, 5, 4, 11, "#45405c");
    rect(7, 6, 10, 9, "#45405c");
    rect(3, 5, 4, 1, "#8c88aa");
    rect(17, 5, 4, 1, "#8c88aa");
    rect(7, 6, 10, 1, "#8c88aa");
    // 画面
    rect(4, 6, 3, 9, "#1d3468");
    rect(17, 6, 3, 9, "#1d3468");
    rect(7, 7, 10, 7, "#1d3468");

    // 左ペイン：棒グラフ
    rect(4, 7, 5, 1, "#ff6f8b");
    rect(4, 8, 5, 5, "#eef6ff");
    ["#2f8fe8", "#2fbf62", "#ffab1f"].forEach((c, i) => {
      const h = 2 + Math.round(Math.sin(f * Math.PI / 24 + i * 2.1) * 1.6);
      rect(5 + i, 13 - Math.max(1, h), 1, Math.max(1, h), c);
    });

    // 中央ペイン：流れる折れ線
    rect(10, 7, 5, 1, "#a184ff");
    rect(10, 8, 5, 5, "#101c40");
    let prev = null;
    for (let i = 0; i < 5; i++) {
      const y = 10 + Math.round(Math.sin(i * 1.25 - f * Math.PI / 12) * 1.7);
      if (prev !== null) for (let k = Math.min(prev, y) + 1; k < Math.max(prev, y); k++) px(10 + i, k, "#27b99a");
      px(10 + i, y, "#5cffd0");
      prev = y;
    }

    // 右ペイン：回る円グラフ
    rect(16, 7, 4, 1, "#ffb020");
    rect(16, 8, 4, 5, "#eef6ff");
    const ring = [[17, 9], [18, 9], [19, 10], [19, 11], [18, 12], [17, 12], [16, 11], [16, 10]];
    const colors = ["#2f8fe8", "#ff5d7a", "#ffc02c", "#2fbf62"];
    ring.forEach(([x, y], i) => px(x, y, colors[Math.floor((i + Math.floor(f / 3)) / 2) % 4]));

    rect(4, 13, 16, 1, "#2b5aa0");
    px(9, 13, "#ffd23c");
    px(11, 13, "#ff7f9a");
    px(13, 13, "#7dffb0");

    // 画面を斜めに渡る光
    const pos = Math.floor(f / 2) * 1;
    for (let y = 6; y <= 14; y++) {
      for (let x = 4; x <= 19; x++) {
        const d = x - 4 + y - 7 - pos;
        const c = g[y * S + x];
        if ((d === 0 || d === 1) && c !== "#45405c" && c !== "#8c88aa") px(x, y, lit(c, 0.45));
      }
    }

    // 電源LED
    const level = Math.round((Math.sin(f * Math.PI / 24) + 1) * 1.5);
    rect(11, 14, 2, 1, ["#1d7a55", "#2cb878", "#55efa2", "#c4ffe0"][level]);

    // スタンド
    rect(11, 15, 2, 3, "#8a87a6");
    rect(11, 15, 1, 3, "#c3c1d8");
    rect(8, 18, 8, 1, "#c3c1d8");
    rect(8, 19, 8, 1, "#7d799a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return dev_ultrawide_monitor_8bit;
},
function(){
const dev_mouse_pad_set_8bit = (() => {
  // マウスとマウスパッド　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 下地に重なる部分は濃い縁で区切る
  function over(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 角の丸い青いパッド（奥がすぼまる平たい形）
    const pad = [[5, 18], [4, 19], [4, 19], [4, 19], [3, 20], [3, 20], [3, 20], [3, 20], [3, 20], [4, 19]];
    pad.forEach(([a, b], j) => {
      const y = 8 + j;
      for (let x = a; x <= b; x++) {
        let c = j === 0 ? "#7cc8ff" : "#2f8cea";
        // ステッチ
        if (((j === 2 || j === 7) && x > a + 1 && x < b - 1 && x % 2 === 0) || ((x === a + 2 || x === b - 2) && (j === 4 || j === 6))) c = "#a8dcff";
        const d = x + y - (6 + f);
        if (d === 0 || d === 1) c = lit(c, 0.5);
        px(x, y, c);
      }
    });
    rect(3, 17, 18, 1, "#1d5cbc");
    rect(4, 18, 16, 1, "#143a7e");

    const dx = Math.round(Math.sin(f * Math.PI / 24) * 1.4);
    const dy = Math.round(Math.sin(f * Math.PI / 12) * 0.7);
    // 影
    for (let y = 11; y <= 16; y++) {
      for (let x = 12; x <= 18; x++) {
        if ((x === 18 || x === 12) && y === 16) continue;
        if (g[(y + dy) * S + x + dx]) px(x + dx, y + dy, "#1750a8");
      }
    }
    over(10 + dx, 6 + dy, [
      "..HHW..",
      ".HWKWW.",
      "HWWDWWS",
      "HWWKWWS",
      "SSSSSSS",
      "HWWWWWS",
      "HWWBWWS",
      ".WWWWS.",
      "..SSS.."
    ], { H: "#ffffff", W: "#eaeefb", S: "#aab6da", D: "#2f8cea", B: "#2f8cea", K });
    // ボディを走る光沢
    const t = f % 24;
    if (t < 8) {
      px(11 + dx, 12 - Math.floor(t / 2) + dy, "#ffffff");
      px(12 + dx, 11 - Math.floor(t / 2) + dy, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return dev_mouse_pad_set_8bit;
},
function(){
const dev_usb_hub_silver_8bit = (() => {
  // 銀のUSBハブ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 天面
    [[9, 20], [8, 20], [7, 19], [6, 19], [5, 18]].forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) {
        let c = j === 4 ? "#ffffff" : "#d9dfef";
        const d = x + j - (2 + f);
        if (d === 0 || d === 1) c = lit(c, 0.8);
        px(x, 6 + j, c);
      }
    });
    // 右側面
    rect(19, 10, 1, 5, "#737c9e");
    rect(20, 8, 1, 6, "#737c9e");
    // 正面と4ポート
    rect(5, 11, 14, 4, "#a8b1cc");
    rect(5, 15, 14, 1, "#838cac");
    [6, 9, 12, 15].forEach((x, i) => {
      rect(x, 12, 2, 3, K);
      const on = Math.floor(f / 6) % 4 === i;
      px(x, 13, on ? "#d8f6ff" : "#5cc4ff");
      px(x + 1, 13, on ? "#7fd8ff" : "#2378dc");
    });
    // USBマーク
    [[9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [12, 7], [13, 7], [10, 9], [11, 9]].forEach(([x, y]) => px(x, y, "#737c9e"));
    // 通電ランプ
    const level = Math.round((Math.sin(f * Math.PI / 12) + 1) * 1.5);
    rect(16, 7, 2, 2, ["#2257b8", "#2f86e8", "#48b8ff", "#a8ecff"][level]);
    if (level > 1) {
      px(15, 7, "#b0e0ff");
      px(18, 8, "#b0e0ff");
      px(16, 6, "#b0e0ff");
    }

    // 短いケーブルとプラグ
    const cable = [[6, 18], [5, 18], [4, 18], [3, 17], [3, 16], [3, 15], [3, 14], [4, 13]];
    const p = Math.floor(f / 2) % 12;
    cable.forEach(([x, y], i) => px(x, y, i === p ? "#a8ecff" : i === p - 1 ? "#58b8f0" : "#6c7394"));
    rect(7, 17, 5, 3, "#5b6283");
    rect(7, 17, 5, 1, "#9aa2c0");
    rect(12, 17, 3, 3, "#eef1fb");
    rect(12, 19, 3, 1, "#a8b1cc");
    px(13, 18, "#56608a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return dev_usb_hub_silver_8bit;
},
function(){
const dev_wifi_extender_8bit = (() => {
  // コンセントWi-Fi中継機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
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
    // 2本のアンテナ
    for (const x of [6, 15]) {
      rect(x, 4, 2, 7, "#c3cbe2");
      rect(x, 4, 1, 6, "#f4f6ff");
      rect(x, 8, 2, 1, "#8f99bc");
    }

    // 角丸ボディ
    const body = [[7, 15], [6, 16], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [6, 16], [7, 15]];
    body.forEach(([a, b], j) => {
      const y = 10 + j;
      for (let x = a; x <= b; x++) {
        let c = j > 8 ? "#aab3d0" : x === a ? "#ffffff" : x >= b - 1 ? "#c3cae2" : "#f1f3fd";
        const d = x + y - (10 + f);
        if (d === 0 || d === 1) c = lit(c, 0.8);
        px(x, y, c);
      }
    });

    // 緑の電波インジケーター
    const lv = (Math.floor(f / 6) + 3) % 4;
    const on = i => (lv >= i ? (lv === 3 ? "#16b552" : "#0f9a46") : "#c2c9de");
    [[9, 12], [10, 12], [11, 12], [12, 12], [13, 12], [8, 13], [14, 13]].forEach(([x, y]) => px(x, y, on(2)));
    [[10, 15], [11, 15], [12, 15], [9, 16], [13, 16]].forEach(([x, y]) => px(x, y, on(1)));
    rect(10, 18, 3, 1, on(0));
    px(11, 17, on(0));
    px(15, 18, Math.floor(f / 6) % 2 ? "#2fd66b" : "#78f0a4");

    // アンテナ先から広がる波紋
    const rings = [
      [[4, 3], [3, 4], [3, 5], [4, 6]],
      [[2, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 7]]
    ];
    rings.forEach((ring, r) => {
      const age = (f % 16 - r * 5 + 16) % 16;
      if (age >= 11) return;
      const c = age < 5 ? "#0d7fe0" : "#43b8ff";
      ring.forEach(([x, y]) => {
        post.push([x, y, c]);
        post.push([22 - x, y, c]);
      });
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
return dev_wifi_extender_8bit;
},
function(){
const dev_printer_home_8bit = (() => {
  // 家庭用プリンター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const photo = [
    "WWWWWWWWWW",
    "WbbbbbbYYW",
    "WbbbMbbYYW",
    "WbbMMMbbbW",
    "WbMMMMMGGW",
    "WGGGGGGGGW",
    "WWWWWWWWWW"
  ];
  const pal = { W: "#ffffff", b: "#55bcff", Y: "#ffc81f", M: "#7a62d6", G: "#2fbb58" };

  function scene(f) {
    // 背面の給紙
    rect(7, 3, 10, 5, "#ffffff");
    rect(8, 4, 8, 1, "#b0badc");
    rect(8, 6, 6, 1, "#b0badc");
    // 角ばった本体
    rect(3, 8, 18, 2, "#eef1fc");
    rect(6, 8, 12, 1, K);
    rect(3, 10, 18, 1, "#69729a");
    rect(3, 11, 18, 2, "#d5dbf0");
    rect(3, 13, 18, 4, "#99a2c4");
    rect(4, 17, 16, 1, "#6f789c");
    rect(6, 13, 12, 1, K);
    rect(4, 11, 4, 2, "#2f9cf0");
    rect(4, 11, 2, 1, "#a8e4ff");

    // 印刷ランプ
    const printing = f >= 8 && f < 30;
    const level = printing ? Math.round((Math.sin(f * Math.PI / 4) + 1)) : Math.round((Math.sin(f * Math.PI / 12) + 1) * 0.5) + 1;
    rect(17, 11, 2, 2, ["#1c8a4c", "#2fd472", "#a8ffc8"][level]);

    // 排紙済みの写真の上に、次の一枚が滑り出る
    const sheet = (len, top) => {
      for (let j = 0; j < len; j++) {
        const row = photo[photo.length - len + j];
        for (let i = 0; i < row.length; i++) px(7 + i, top + j, pal[row[i]]);
      }
    };
    rect(6, 14, 1, 7, K);
    rect(17, 14, 1, 7, K);
    sheet(7, 14);
    const len = f < 8 ? 0 : Math.min(7, Math.floor((f - 8) / 3));
    if (len > 0 && len < 7) {
      sheet(len, 14);
      rect(7, 14 + len, 10, 1, "#7f88aa");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return dev_printer_home_8bit;
},
function(){
const dev_portable_charger_8bit = (() => {
  // 携帯充電アダプター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 銀の2本プラグ
    for (const x of [8, 14]) {
      rect(x, 3, 1, 6, "#e6ebf8");
      rect(x + 1, 3, 1, 6, "#8f98ba");
      px(x, 5, "#4f5778");
      const s = 3 + (Math.floor(f / 2) + (x === 14 ? 6 : 0)) % 12;
      if (s < 9 && s !== 5) px(x, s, "#ffffff");
    }
    // 天面と右側面
    rect(7, 8, 13, 1, "#ffffff");
    rect(6, 9, 13, 1, "#ffffff");
    rect(5, 10, 13, 1, "#fbfcff");
    rect(19, 9, 1, 10, "#a6afce");
    rect(18, 10, 1, 10, "#b9c1dc");
    rect(17, 11, 1, 10, "#b9c1dc");
    // 正面
    rect(5, 11, 12, 10, "#dde3f6");
    rect(5, 11, 1, 9, "#ffffff");
    rect(6, 11, 11, 1, "#a9b2d4");
    rect(6, 20, 11, 1, "#c3cbe4");
    // 下の角を丸める
    g[20 * S + 5] = "";
    g[19 * S + 19] = "";
    g[20 * S + 18] = "";

    // 稲妻マーク
    const pulse = Math.round((Math.sin(f * Math.PI / 12) + 1));
    const bolt = ["#1468c8", "#1e8cf0", "#46b4ff"][pulse];
    [[11, 12], [12, 12], [10, 13], [11, 13], [9, 14], [10, 14], [11, 14], [12, 14], [10, 15], [11, 15], [9, 16], [10, 16]]
      .forEach(([x, y]) => px(x, y, bolt));

    // 青い充電ポート
    rect(7, 17, 9, 3, K);
    rect(8, 18, 7, 1, "#249cf5");
    const s = Math.floor(f / 2) % 12;
    for (let k = 0; k < 2; k++) {
      const x = 8 + s - k;
      if (x >= 8 && x <= 14) px(x, 18, k ? "#8fdcff" : "#ffffff");
    }

    // きらり
    if (f >= 14 && f < 28) {
      const r = f < 18 || f >= 24 ? 1 : 2;
      for (let k = 1; k <= r; k++) {
        const c = k === 1 ? "#31a8ff" : "#7fd0ff";
        post.push([15 - k, 16, c], [15 + k, 16, c], [15, 16 - k, c], [15, 16 + k, c]);
      }
      post.push([15, 16, "#ffffff"]);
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
return dev_portable_charger_8bit;
},
function(){
const dev_digital_camera_8bit = (() => {
  // コンパクトデジカメ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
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
    // シャッターボタン
    rect(5, 6, 4, 2, "#aab3d2");
    rect(5, 6, 4, 1, "#f6f8ff");
    // 銀色ボディ
    rect(4, 8, 16, 1, "#ffffff");
    rect(3, 9, 18, 3, "#e3e8f6");
    rect(3, 12, 18, 5, "#b6bfda");
    rect(4, 17, 16, 2, "#8b95b7");
    rect(3, 9, 1, 8, "#f6f8ff");
    rect(19, 12, 2, 5, "#8b95b7");

    // 飛び出した丸レンズ
    art(5, 9, [
      "...KKKK...",
      ".KKLLLLKK.",
      ".KLMMMMDK.",
      "KLMBBBBMDK",
      "KLMBHBBMDK",
      "KLMBBBbMDK",
      "KLMBBbbMDK",
      ".KLMMMMDK.",
      ".KKDDDDKK.",
      "...KKKK..."
    ], { K, L: "#ffffff", M: "#3a3858", B: "#2f84e8", H: "#d8f6ff", b: "#1a3f94", D: "#8f99bc" });
    const arc = [[9, 12], [10, 12], [11, 13], [11, 14], [9, 15], [8, 13]];
    const [gx, gy] = arc[Math.floor(f / 4) % arc.length];
    px(gx, gy, "#d8f6ff");

    // 電源ランプ
    const level = Math.round((Math.sin(f * Math.PI / 12) + 1));
    rect(16, 15, 2, 2, ["#1c5fc0", "#2f92f5", "#8fe0ff"][level]);

    // フラッシュ
    const flash = f >= 28 && f < 40;
    rect(15, 9, 5, 4, K);
    rect(16, 10, 3, 2, flash ? "#ffffff" : "#ffcf33");
    px(16, 10, "#fff6c8");
    if (flash) {
      const r = f < 31 ? 1 : f < 36 ? 2 : 1;
      const c = f < 36 ? "#ffaa00" : "#ffd24a";
      for (let k = 1; k <= r; k++) {
        post.push([17, 7 - k, c], [15 - k, 7 - k, c], [19 + k, 7 - k, c]);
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
return dev_digital_camera_8bit;
},
function(){
const dev_microphone_usb_8bit = (() => {
  // 配信用コンデンサマイク　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 下地に重なる部分は濃い縁で区切る
  function over(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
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
    // 丸いメッシュヘッド
    const shine = 3 + Math.floor(f / 3) % 16;
    for (let y = 3; y <= 10; y++) {
      for (let x = 10; x <= 16; x++) {
        if (y === 3 && (x === 10 || x === 16)) continue;
        let c = (x + y) % 2 ? "#494263" : "#7a7498";
        if (x <= 11) c = (x + y) % 2 ? "#6a648a" : "#b4afd0";
        if (x >= 15) c = (x + y) % 2 ? "#332d4a" : "#585175";
        if (y === shine && (x + y) % 2 === 0) c = "#eceaff";
        px(x, y, c);
      }
    }
    rect(10, 11, 7, 1, "#dde2f2");
    rect(10, 12, 7, 2, "#453d5e");
    rect(11, 12, 1, 2, "#746c92");
    px(13, 12, Math.floor(f / 8) % 3 === 0 ? "#b8f0ff" : "#2f9cf5");
    // U字ホルダー
    rect(18, 9, 1, 7, "#a6adca");
    rect(10, 15, 9, 1, "#a6adca");
    px(17, 12, "#dde2f2");
    rect(12, 16, 3, 2, "#c9cfe4");
    rect(14, 16, 1, 2, "#7c84a4");
    // 卓上スタンド
    rect(9, 18, 9, 1, "#8d87a8");
    rect(8, 19, 11, 1, "#4d4668");

    // ポップガードと支柱
    [[5, 14], [5, 15], [6, 16], [7, 17]].forEach(([x, y]) => px(x, y, "#a6adca"));
    over(2, 7, [
      "..RRR..",
      ".R...R.",
      "R.....Q",
      "R.....Q",
      "R.....Q",
      ".Q...Q.",
      "..QQQ.."
    ], { R: "#eef1fc", Q: "#9199bc" });
    for (let y = 8; y <= 12; y++) {
      for (let x = 3; x <= 7; x++) {
        if ((y === 8 || y === 12) && (x < 4 || x > 6)) continue;
        px(x, y, (x + y) % 2 ? "#3a3454" : "#615b80");
      }
    }

    // ゆれる音波
    const dy = Math.round((Math.sin(f * Math.PI / 12) + 1) / 2);
    const t = f % 16;
    if (t < 12) {
      const c = t < 6 ? "#0f78dc" : "#38aaf8";
      [[18, 3], [19, 4], [19, 5], [18, 6]].forEach(([x, y]) => post.push([x, y + dy, c]));
      [[8, 2], [7, 3], [7, 4], [8, 5]].forEach(([x, y]) => post.push([x, y + dy, c]));
    }
    if (t >= 4) {
      const c = t < 11 ? "#38aaf8" : "#86d4ff";
      [[20, 2], [21, 3], [21, 4], [21, 5], [21, 6], [20, 7]].forEach(([x, y]) => post.push([x, y + dy, c]));
      [[6, 1], [5, 2], [5, 3], [5, 4], [6, 5]].forEach(([x, y]) => post.push([x, y + dy, c]));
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
return dev_microphone_usb_8bit;
},
function(){
const street_bus_shelter_8bit = (() => {
  // 屋根付きバス停　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 下地に重なる部分は濃い縁で区切る
  function over(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 背面ガラス
    rect(6, 9, 12, 8, "#c4e9ff");
    for (let y = 9; y <= 16; y++) {
      for (let x = 6; x <= 17; x++) if ((x + y) % 9 === 0 || (x + y) % 9 === 1) px(x, y, "#eefaff");
    }
    // 青い透明屋根
    [[6, 17, "#c8eeff"], [4, 19, "#6cccff"], [3, 20, "#2fa2ee"]].forEach(([a, b, c], j) => {
      const y = 4 + j;
      for (let x = a; x <= b; x++) {
        const d = x + y - (5 + f);
        let col = (x % 4 === 0 && j > 0) ? "#1677c8" : c;
        if (d >= 0 && d <= 2) col = lit(col, d === 1 ? 0.9 : 0.55);
        px(x, y, col);
      }
    });
    rect(3, 7, 18, 1, "#f6f8ff");
    rect(3, 8, 18, 1, K);
    // 白い柱
    for (const x of [4, 18]) {
      rect(x, 8, 1, 12, "#ffffff");
      rect(x + 1, 8, 1, 12, "#b4bdd8");
    }
    // 案内板と丸い停留所マーク
    over(7, 10, ["WWWW", "RrrW", "WWgW", "bbbW"], { W: "#ffffff", R: "#f0404e", r: "#f0404e", g: "#2fb35a", b: "#2f7fe0" });
    over(13, 9, [".BB.", "BWWB", "BWWB", ".BB."], { B: "#1f5fd0", W: "#ffffff" });

    // 木のベンチ
    const pos = f - 24;
    const wood = (x, y, w, c) => {
      for (let i = 0; i < w; i++) {
        const d = x + i - 6 - pos;
        px(x + i, y, d >= 0 && d <= 2 ? lit(c, 0.55) : c);
      }
    };
    rect(6, 14, 12, 7, "");
    wood(7, 14, 10, "#f6ac50");
    wood(7, 15, 10, "#c8742a");
    rect(7, 16, 10, 1, K);
    wood(6, 17, 12, "#ffc46a");
    wood(6, 18, 12, "#a8581c");
    rect(7, 19, 1, 2, "#4f567a");
    rect(16, 19, 1, 2, "#4f567a");
    // 足元の歩道
    rect(3, 20, 18, 1, "#a8aec4");
    rect(7, 20, 1, 1, "#4f567a");
    rect(16, 20, 1, 1, "#4f567a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return street_bus_shelter_8bit;
},
function(){
const street_zebra_sign_8bit = (() => {
  // 横断旗ボックス　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 下地に重なる部分は濃い縁で区切る
  function over(cells) {
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function flag(x0, y0, w, h, phase, f) {
    const cells = [];
    for (let i = 0; i < w; i++) {
      const off = Math.round(Math.sin(i * 1.15 - f * Math.PI / 8 + phase) * Math.min(0.9, i * 0.3));
      const c = off < 0 ? "#fff36a" : off > 0 ? "#f29a0c" : "#ffd214";
      for (let j = 0; j < h; j++) cells.push([x0 + i, y0 + j + off, c]);
    }
    over(cells);
  }

  function scene(f) {
    // 電柱
    rect(4, 3, 1, 18, "#e4e7f4");
    rect(5, 3, 2, 18, "#b2b8cc");
    rect(7, 3, 1, 18, "#7a819c");
    rect(4, 13, 4, 1, "#555c7c");
    rect(4, 18, 4, 1, "#555c7c");

    // 旗の棒と2本の横断旗
    rect(9, 4, 1, 8, "#c06a28");
    flag(10, 4, 5, 3, 0, f);
    rect(15, 9, 1, 3, "#c06a28");
    flag(16, 8, 5, 3, 2.4, f);
    px(9, 3, "#ff4a30");
    px(15, 8, "#ff4a30");

    // 黄色いケース
    rect(8, 12, 10, 1, "#fff47c");
    rect(8, 13, 9, 7, "#ffc81a");
    rect(17, 13, 1, 7, "#d8890c");
    rect(8, 20, 10, 1, "#a8660a");
    rect(9, 12, 7, 1, "#8a5408");
    // 横断する人の絵
    rect(9, 13, 7, 7, "#ffffff");
    const step = Math.floor(f / 12) % 2;
    [
      "..K..",
      ".....",
      ".KKK.",
      "K.K.K",
      ".K.K.",
      step ? ".K.K." : "K...K"
    ].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "K") px(10 + i, 14 + j, K);
    });

    // ケースに走る照り
    const t = f - 12;
    if (t >= 0 && t < 8) {
      px(16, 13 + t % 7, "#fff9c0");
      px(16, 13 + (t + 1) % 7, "#fff9c0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return street_zebra_sign_8bit;
}
]);
