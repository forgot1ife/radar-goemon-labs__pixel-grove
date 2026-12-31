window.pixelBatch("8291-8bit",[
function(){
const fortune_teller_automaton_8bit = (() => {
  // ガラス箱で人形が頷く自動占い機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const nod = f % 24 >= 8 && f % 24 < 18 ? 1 : 0;
  const glow = f % 24 >= 11 && f % 24 < 22;
  layer(() => {
    rect(8, 2, 8, 1, "#e8343f");
    rect(6, 3, 12, 1, "#e8343f");
    rect(4, 4, 16, 16, "#d0232f");
    rect(18, 4, 2, 16, "#8c1428");
    rect(4, 4, 16, 1, "#ffcc3a");
    rect(4, 15, 16, 1, "#ffcc3a");
    rect(5, 20, 3, 1, "#8c1428");
    rect(16, 20, 3, 1, "#8c1428");
    px(11, 3, "#ffee90");
    px(12, 3, "#ffee90");
  });
  layer(() => {
    rect(6, 6, 12, 8, "#241c54");
    px(7, 7, "#6c78c8");
    px(8, 7, "#6c78c8");
    px(7, 8, "#6c78c8");
  });
  layer(() => {
    rect(9, 11, 6, 3, "#6a2c9a");
    rect(10, 8 + nod, 4, 3, "#ffc99a");
    rect(9, 6 + nod, 6, 2, "#b04ce0");
    rect(10, 6 + nod, 2, 1, "#e290ff");
    px(11, 7 + nod, "#ffd23a");
    px(10, 9 + nod, "#251728");
    px(13, 9 + nod, "#251728");
  });
  layer(() => {
    rect(10, 12, 4, 2, glow ? "#5ce8ff" : "#4a78c8");
    rect(11, 11, 2, 1, glow ? "#b8faff" : "#6c98dc");
    px(11, 12, "#ffffff");
    px(8, 12, "#ffc99a");
    px(15, 12, "#ffc99a");
  });
  if (glow) for (const [x, y] of [[7, 10], [16, 10], [8, 9], [15, 9]]) if ((f + x) % 4 < 2) dot(x, y, "#8cf0ff");
  layer(() => {
    rect(8, 17, 8, 1, "#2a1420");
    const out = f % 24 >= 14 ? Math.min(2, Math.floor((f % 24 - 14) / 2) + 1) : 0;
    if (out) {
      rect(10, 18, 4, out, "#fff6d8");
      px(11, 18, "#e8343f");
    }
  });
  px(6, 17, "#ffcc3a");
  px(17, 17, "#ffcc3a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return fortune_teller_automaton_8bit;
},
function(){
const electric_glove_dryer_twin_8bit = (() => {
  // 手袋を二組同時に乾かす温風乾燥機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const shape = [
    ".hc.",
    "hccc",
    "hlcl",
    "hlcl",
    "cccl",
    "lhcl",
    "wkwk",
    "wkwk"
  ];
  const gloves = [[3, 6], [8, 4], [13, 4], [18, 6]].map(([x, y], i) => [x, y + Math.round((wave(f, 24, i * Math.PI / 2) + 1) / 2)]);
  gloves.forEach(([x, y]) => {
    layer(() => {
      rect(x + 1, y + 8, 2, 17 - y - 8, "#2f86e8");
      rect(x + 1, y + 8, 1, 17 - y - 8, "#8cd0ff");
    });
  });
  gloves.forEach(([x, y], i) => {
    const pal = i < 2 ? { c: "#ee3c4a", h: "#ff9a90", l: "#a81a38" } : { c: "#14b89e", h: "#80f0d4", l: "#0a7466" };
    layer(() => art(x, y, shape, { ...pal, w: "#fff2d4", k: "#c9a86c" }));
  });
  layer(() => {
    rect(3, 17, 18, 4, "#f4f7ff");
    rect(3, 20, 18, 1, "#a9b6d1");
    rect(10, 18, 4, 2, "#39406a");
    px(10 + Math.floor(f / 4) % 4, 18, "#ffb020");
    rect(5, 18, 2, 1, "#2fd070");
    px(18, 18, "#e8343f");
  });
  [4, 9, 14, 19].forEach((x, i) => {
    if ((Math.floor(f / 3) + i) % 4 === 0) return;
    const bend = (Math.floor(f / 4) + i) % 2;
    dot(x + bend, 2, "#ff8a2c");
    dot(x + 1 - bend, 1, "#ffa850");
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return electric_glove_dryer_twin_8bit;
},
function(){
const brass_desk_calendar_flip_8bit = (() => {
  // 真鍮の輪で日札をめくる卓上めくり暦　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const half = Math.floor(f / 24);
  const t = f % 24;
  const flip = t < 12 ? 0 : (t - 11) / 12;
  function card(red, top, h) {
    layer(() => {
      rect(4, top, 16, h, red ? "#e8343f" : "#fffaf0");
      rect(18, top, 2, h, red ? "#a81a30" : "#d8cdb8");
      if (h >= 8) {
        if (red) {
          rect(10, top + 3, 4, 4, "#fff2d0");
          for (const [x, y] of [[10, 3], [13, 3], [10, 6], [13, 6]]) px(x, top + y, "#e8343f");
        } else {
          rect(11, top + 2, 2, 6, "#e8343f");
          rect(9, top + 4, 6, 2, "#e8343f");
        }
      }
    });
  }
  layer(() => {
    rect(3, 17, 18, 2, "#a85a28");
    rect(3, 17, 18, 1, "#d88a48");
    rect(3, 19, 18, 2, "#6a3018");
    rect(10, 19, 4, 1, "#ffcc3a");
    g[20 * S + 3] = "";
    g[20 * S + 20] = "";
  });
  card(half === 1, 8, 9);
  if (flip > 0 && flip < 0.75) {
    const h = Math.max(2, Math.round(9 * (1 - flip / 0.75)));
    card(half === 0, 8, h);
    layer(() => rect(4, 7 + h, 16, 1, half === 0 ? "#ff8a80" : "#ffffff"));
  } else if (flip === 0) {
    card(half === 0, 8, 9);
  } else {
    card(half === 0, 5, flip < 0.9 ? 3 : 2);
  }
  for (const x of [5, 13]) {
    layer(() => {
      rect(x + 1, 2, 4, 1, "#ffe27a");
      rect(x, 3, 1, 7, "#f0b02c");
      rect(x + 5, 3, 1, 7, "#d8981c");
      px(x, 3, "#fff6c0");
    });
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return brass_desk_calendar_flip_8bit;
},
function(){
const curved_diner_banquette_8bit = (() => {
  // 弧を描いて囲む赤い革の喫茶長椅子　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const sweep = f % 48 * 0.55 - 3;
  layer(() => {
    for (let y = 4; y < 17; y++) for (let x = 2; x < 22; x++) {
      const d = ((x - 11.5) / 9) ** 2 + ((y - 15) / 11) ** 2;
      if (d > 1) continue;
      const seam = x % 3 === 1;
      let c = seam ? "#9c1430" : "#e8303c";
      if (x % 3 === 2) c = "#ff5a54";
      if (((x - 11.5) / 7.5) ** 2 + ((y - 15) / 9) ** 2 > 1) c = y < 9 ? "#fff0d8" : "#d8c4b0";
      else if (Math.abs(x - sweep - (15 - y) * 0.25) < 0.9) c = seam ? "#ff8a80" : "#ffffff";
      px(x, y, c);
    }
  });
  layer(() => {
    for (let x = 4; x < 20; x++) {
      const bend = Math.round(2.6 * (1 - ((x - 11.5) / 8) ** 2));
      rect(x, 15 - bend, 1, 3, "#ff4a4c");
      px(x, 15 - bend, "#ff9a8c");
      rect(x, 18 - bend, 1, 1, "#a81832");
      if (x % 3 === 1) rect(x, 16 - bend, 1, 2, "#c41e34");
    }
  });
  for (const x of [3, 17]) {
    layer(() => {
      rect(x, 13, 4, 6, "#d42436");
      rect(x, 13, 4, 1, "#ff7a70");
      rect(x + (x < 10 ? 0 : 3), 14, 1, 5, "#8c1028");
      rect(x, 19, 4, 1, "#c7d0e6");
    });
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return curved_diner_banquette_8bit;
},
function(){
const electronic_drum_octapad_8bit = (() => {
  // 八角形の黒い電子ドラム叩きパッド　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const t = f % 16;
  const hit = t < 4;
  function octo(r, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = Math.abs(x - 11.5), dy = Math.abs(y - 11.5);
      if (dx <= r && dy <= r && dx + dy <= r * 1.42) px(x, y, c);
    }
  }
  layer(() => {
    octo(8.6, hit ? "#c4fbff" : t < 8 ? "#4cc8ff" : "#2474e0");
  });
  layer(() => {
    octo(6.6, "#34344c");
    for (let x = 8; x < 16; x++) px(x, 5, "#62627e");
    for (let y = 8; y < 14; y++) px(5, y, "#4a4a66");
  });
  layer(() => {
    const r = t < 2 ? 2.8 : t < 4 ? 3.2 : t < 7 ? 4.4 : 3.9;
    octo(r, t < 2 ? "#14141f" : "#1f1f30");
    if (r > 3) {
      px(9, 9, "#8a8aac");
      px(10, 9, "#8a8aac");
      px(9, 10, "#8a8aac");
    }
    rect(11, 11, 2, 2, hit ? "#c4fbff" : "#55557a");
  });
  layer(() => {
    rect(16, 16, 2, 2, f % 24 < 12 ? "#ff4048" : "#c01828");
    px(16, 16, "#ffb0a8");
  });
  if (t < 5) {
    const d = t < 2 ? 0 : 1;
    for (const [x, y, sx, sy] of [[4, 4, -1, -1], [19, 4, 1, -1], [4, 19, -1, 1]]) {
      dot(x + sx * d, y + sy * d, "#1c8cf0");
      dot(x + sx * (d + 1), y + sy * (d + 1), "#55d4ff");
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return electronic_drum_octapad_8bit;
},
function(){
const avalanche_beacon_check_8bit = (() => {
  // 登山口で発信器を確かめる雪山点検板　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const t = f % 24;
  const lit = t >= 12 && t < 22;
  layer(() => {
    for (let y = 10; y < 19; y++) for (let x = 12; x < 16; x++) {
      const stripe = (x + y) % 6 < 3;
      px(x, y, stripe ? (x === 15 ? "#d89a10" : "#ffd21e") : "#34283c");
    }
  });
  layer(() => {
    rect(10, 3, 8, 8, "#484c6c");
    rect(10, 3, 8, 1, "#ffd21e");
    rect(17, 4, 1, 7, "#30304c");
    rect(13, 2, 2, 1, "#ffd21e");
  });
  layer(() => {
    oval(13.5, 7, 2.6, 2.6, lit ? "#3cf06c" : "#178c4c");
    px(12, 6, lit ? "#ffffff" : "#7cd8a0");
    if (lit) {
      px(13, 6, "#d8ffe0");
      px(12, 7, "#d8ffe0");
    }
  });
  if (lit && t < 18) for (const [x, y] of [[20, 3], [20, 7], [20, 11]]) dot(x, y, "#2cc85c");
  layer(() => {
    rect(19, 14, 1, 1, "#2a8c58");
    rect(18, 15, 3, 1, "#1f7450");
    rect(17, 16, 5, 1, "#2a8c58");
    rect(18, 17, 3, 1, "#1f7450");
    px(19, 15, "#ffffff");
  });
  layer(() => {
    rect(5, 18, 15, 2, "#ffffff");
    rect(8, 17, 4, 1, "#ffffff");
    rect(4, 20, 16, 1, "#b4c4ec");
    px(6, 19, "#dce6ff");
    px(15, 19, "#dce6ff");
  });
  for (let k = 0; k < 2; k++) {
    const p = (t + k * 12) % 24;
    if (p >= 14) continue;
    const x = 3 + Math.floor(p / 2);
    for (const [a, b] of [[-1, -3], [0, -2], [1, -1], [1, 0], [1, 1], [0, 2], [-1, 3]]) {
      dot(x + a, 8 + b, p < 7 ? "#1f6ce0" : "#38b0ff");
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return avalanche_beacon_check_8bit;
},
function(){
const barlow_copper_wheel_8bit = (() => {
  // 磁石の間で銅歯車が回るバローの車輪　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const turn = f / 48 * Math.PI * 2;
  layer(() => {
    rect(3, 12, 3, 7, "#e8343f");
    rect(3, 19, 9, 2, "#e8343f");
    rect(18, 12, 3, 7, "#2474e0");
    rect(12, 19, 9, 2, "#2474e0");
    rect(3, 12, 1, 8, "#ff8a80");
    rect(18, 12, 1, 7, "#7cc0ff");
    rect(3, 12, 3, 2, "#e8f0ff");
    rect(18, 12, 3, 2, "#e8f0ff");
  });
  layer(() => {
    rect(11, 2, 9, 1, "#ffd23a");
    rect(11, 3, 2, 6, "#f0b02c");
    rect(19, 3, 1, 9, "#d8981c");
    rect(18, 11, 3, 2, "#c4861a");
    px(19, 2, "#fff6c0");
  });
  layer(() => {
    for (let y = 3; y < 18; y++) for (let x = 4; x < 20; x++) {
      const dx = x - 11.5, dy = y - 11.5;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) - turn;
      const rim = Math.cos(a * 6) > 0.2 ? 6.4 : 4.7;
      if (d > rim) continue;
      let c = dx + dy < 0 ? "#ff9a4c" : "#d8642a";
      if (d > 1.8 && d < 3.9 && Math.cos(a * 3) < -0.25) c = "#7a2c1c";
      px(x, y, c);
    }
    rect(10, 10, 4, 4, "#ffd23a");
    rect(11, 11, 2, 2, "#8c5a10");
    px(10, 10, "#fff6c0");
  });
  layer(() => {
    rect(8, 18, 8, 1, "#e4ecfc");
    rect(8, 19, 8, 2, "#8a94b4");
    px(9 + Math.floor(f / 4) % 6, 18, "#9cb0d8");
  });
  const t = f % 8;
  if (t < 5) {
    const x = f % 16 < 8 ? 9 : 14;
    dot(x, 17, "#ffffff");
    for (const [a, b] of t < 2 ? [[-1, -1], [1, -1]] : [[-2, -1], [2, -1], [0, -1]]) dot(x + a, 17 + b, "#30c8ff");
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return barlow_copper_wheel_8bit;
},
function(){
const medical_dermoscope_loupe_8bit = (() => {
  // 肌を照らし拡大する発光観察鏡　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    for (let i = 0; i < 6; i++) rect(13 + i, 13 + i, 3, 2, "#3c3c58");
    line(15, 13, 19, 17, "#787898");
    rect(18, 19, 3, 2, "#26263c");
    px(16, 16, "#38b8ff");
  });
  layer(() => {
    oval(10, 9.5, 7.8, 7.8, "#3a3a56");
    for (let y = 2; y < 9; y++) for (let x = 2; x < 10; x++) {
      const d = Math.hypot(x - 10, y - 9.5);
      if (d > 6.8 && d <= 7.8 && x + y < 14) px(x, y, "#8484a8");
    }
  });
  const on = Math.floor(f / 3) % 8;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 - Math.PI / 2;
    const age = (on - k + 8) % 8;
    px(10 + Math.cos(a) * 6, 9.5 + Math.sin(a) * 6, age === 0 ? "#ffffff" : age === 1 ? "#d0f4ff" : age === 2 ? "#7cccf0" : "#6c7090");
  }
  layer(() => {
    oval(10, 9.5, 4.4, 4.4, "#ffc4a0");
    for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) {
      if (Math.hypot(x - 10, y - 9.5) <= 4.4 && x + y > 22) px(x, y, "#ee9c80");
    }
    const big = f % 24 >= 12 ? 1 : 0;
    rect(9, 9, 3, 2, "#8c4428");
    rect(10, 8, 1 + big, 4, "#8c4428");
    px(10, 9, "#4a2018");
    if (big) px(12, 10, "#8c4428");
    px(7, 7, "#ffffff");
    px(8, 6, "#ffffff");
    px(7, 8, "#ffffff");
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return medical_dermoscope_loupe_8bit;
},
function(){
const ui_boss_stagger_break_8bit = (() => {
  // 敵の体勢崩れを示すひび割れ黄ゲージ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const t = f % 16;
  const dx = t < 8 ? (t % 4 < 2 ? 1 : -1) : 0;
  const flash = t < 6;
  layer(() => {
    rect(6 + dx, 9, 12, 7, "#5c6080");
    rect(5 + dx, 10, 14, 5, "#5c6080");
    rect(4 + dx, 12, 16, 1, "#5c6080");
    rect(6 + dx, 9, 12, 1, "#c4cce4");
    rect(6 + dx, 15, 12, 1, "#343854");
  });
  layer(() => {
    rect(7 + dx, 11, 10, 3, flash ? "#ffe838" : "#ffc814");
    rect(7 + dx, 11, 10, 1, "#fff8a0");
    rect(7 + dx, 13, 10, 1, "#e88a08");
  });
  for (const x of [5, 18]) px(x + dx, 12, "#ff3c4c");
  const crack = [[15, 4], [14, 5], [14, 6], [13, 7], [12, 8], [11, 9], [11, 10], [12, 11], [13, 12], [12, 13], [11, 14], [10, 15], [10, 16], [9, 17], [8, 18], [8, 19]];
  layer(() => {
    for (const [x, y] of crack) px(x + dx, y, flash ? "#ffffff" : "#fff2a0");
  });
  if (t < 8) {
    const r = t < 4 ? 1 : 2;
    for (const [a, b] of [[0, 0], [-r, 0], [r, 0], [0, -r], [0, r]]) px(12 + dx + a, 12 + b, "#ffffff");
  }
  const s = Math.floor(t / 4);
  for (const [x, y, vx, vy] of [[6, 6, -1, -1], [18, 6, 0, -1], [17, 18, 1, 0], [4, 18, 0, 1]]) {
    if (t >= 12) break;
    dot(x + vx * s, y + vy * s, "#ee8c00");
    dot(x + vx * s + 1, y + vy * s, "#ffb000");
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return ui_boss_stagger_break_8bit;
},
function(){
const vintage_milk_rail_car_8bit = (() => {
  // 銀タンクを積んだ鉄道の牛乳輸送貨車　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const sweep = f % 24 / 2 - 1;
  for (const x of [3, 12]) {
    layer(() => {
      art(x, 5, [
        ".HHHHHHH.",
        "HHHHHHHHM",
        "WWWWWWWWM",
        "HHHHHHHHM",
        "MMMMMMMMD",
        "MMMMMMMMD",
        "DDDDDDDDD",
        ".DDDDDDD."
      ], { H: "#d8e4fa", W: "#ffffff", M: "#a4b4d8", D: "#6c7ca8" });
      for (let k = 0; k < 8; k++) {
        const c = Math.round(sweep - k / 3);
        if (c >= 1 && c <= 7 && k > 0 && k < 7) px(x + c, 5 + k, "#ffffff");
      }
      rect(x + 2, 5, 1, 8, "#f0b02c");
      rect(x + 6, 5, 1, 8, "#c4861a");
      rect(x + 3, 3, 3, 2, "#c4861a");
      rect(x + 3, 3, 3, 1, "#ffd860");
    });
  }
  layer(() => {
    rect(3, 14, 18, 1, "#ffffff");
    rect(3, 15, 18, 1, "#d8cdb8");
    rect(3, 14, 1, 2, "#8c4a28");
    rect(20, 14, 1, 2, "#8c4a28");
    for (const x of [5, 11, 12, 18]) px(x, 15, "#8c4a28");
  });
  const spin = [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.floor(f / 2) % 4];
  for (const cx of [5, 9, 14, 18]) {
    layer(() => {
      rect(cx - 1, 17, 3, 3, "#585474");
      px(cx, 18, "#ff4c54");
      px(cx + spin[0], 18 + spin[1], "#e4ecfc");
    });
  }
  for (let x = 3; x < 21; x++) px(x, 21, (x + Math.floor(f / 2)) % 4 < 1 ? "#8c4a28" : "#6c7090");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return vintage_milk_rail_car_8bit;
}
]);
