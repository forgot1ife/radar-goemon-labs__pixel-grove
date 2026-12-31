window.pixelBatch("8091-8bit",[
function(){
const iron_forge_tuyere_nozzle_8bit = (() => {
  // 鍛冶炉の送風口　12fps・24コマ
  const S = 24, N = 24;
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  rect(4, 12, 2, 8, "#453e58"); rect(3, 20, 5, 1, "#6a627e");
  for (let i = 0; i <= 8; i++) {
    const x = 3 + i, y = 6 + i * 0.55;
    rect(x, Math.round(y), 2, 5, "#4c4662");
    px(x, Math.round(y) + 1, "#a49cbc"); px(x + 1, Math.round(y) + 1, "#7c7496");
    px(x, Math.round(y) + 4, "#2e2840");
  }
  rect(3, 5, 2, 7, "#7c7496"); px(3, 6, "#c4bcd8");
  rect(12, 9, 2, 8, "#6a627e"); rect(12, 9, 1, 7, "#b4acc8");
  rect(14, 11, 1, 4, "#1a1024");
  art(9, 16, [
    "....KKK......",
    "..KKRKKKRK...",
    ".KRKKORRKKKK.",
    "KKKORKKOKRKKK",
    ".KKKKKKKKKKK."
  ], { K: "#3a2430", R: "#e83418", O: "#ffa01c" });
  const h = Math.floor(f / 3) % 4;
  px(14 + h, 18, "#ffe04a"); px(19 - h, 19, "#ff6a18");
  [[15, 15, 0], [17, 15, 2], [19, 16, 1]].forEach(([x, y, p]) => {
    const n = 1 + (h + p) % 3;
    for (let k = 0; k < n; k++) px(x, y - k + 1, k ? "#ff7a1c" : "#ffd23a");
  });
  [[11, 0], [13, 4]].forEach(([y, p]) => {
    for (let k = 0; k < 7; k++) {
      if ((k - f + p + 48) % 6 < 3) dot(15 + k, y + Math.floor(k / 3), k % 3 ? "#2a9cf4" : "#8cdcff");
    }
  });
  [[18, 0], [16, 8], [20, 16], [17, 12]].forEach(([x, p]) => {
    const t = (f + p) % 24;
    if (t < 9) dot(x + Math.floor(t / 4), 12 - t, t < 4 ? "#ffb81c" : "#f0481c");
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
return iron_forge_tuyere_nozzle_8bit;
},
function(){
const char_piano_tuner_hammer_8bit = (() => {
  // ピアノ調律師　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const bob = f % 24 < 12 ? 0 : 1;
  const pal = {
    H: "#8a4a24", h: "#c47a3a", S: "#ffd2a8", s: "#e8a074", G: "#c8901c", K: "#251728",
    M: "#b0485a", W: "#ffffff", R: "#e0283c", V: "#8a2440", v: "#5e1434", P: "#3c3c68", B: "#6a3a26"
  };
  art(5, 13, [
    "...WWRRRRWW...",
    "..WvVWRRWVvW..",
    ".WWvVVWWVVvWW.",
    ".SS.VVGVVV.SS.",
    "....vVVVVv....",
    "....PPPPPP....",
    "....PP..PP....",
    "...BBB..BBB..."
  ], pal);
  art(7, 4 + bob, [
    "..HHHHHH..",
    ".HhhhHHHH.",
    "HhhHHHHHHH",
    "HHSSSSSSHH",
    "HSSSSSSSSH",
    "SGKGSSGKGS",
    ".SGSSSSGS.",
    ".sSSMMSSs.",
    "..ssSSss.."
  ], pal);
  const v = f % 24 < 14 ? f % 2 : 0;
  rect(3, 8, 1, 5, "#dce6fa"); rect(5 + v, 8, 1, 5, "#9aa6c8");
  rect(3, 13, 3, 1, "#c4cee8"); rect(4, 14, 1, 3, "#9aa6c8"); px(3, 16, "#ffd2a8"); px(5, 16, "#ffd2a8");
  rect(19, 11, 1, 7, "#d89444"); px(19, 17, "#8a4a24");
  rect(19, 9, 1, 2, "#dce6fa"); rect(20, 9, 2, 1, "#c4cee8"); px(21, 10, "#9aa6c8");
  px(18, 16, "#ffd2a8");
  [0, 8, 16].forEach(p => {
    const t = (f + p) % 24;
    if (t < 12) {
      const y = 7 - Math.floor(t / 2.5);
      dot(4 + Math.round(Math.sin(t / 2)), y, "#20a8e8");
      if (t > 3 && t < 9) { dot(2, y + 1, "#8cdcff"); dot(6, y + 1, "#8cdcff"); }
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
return char_piano_tuner_hammer_8bit;
},
function(){
const coconut_shy_carnival_8bit = (() => {
  // ヤシの実落とし屋台　12fps・48コマ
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
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  rect(4, 7, 16, 11, "#2c1c40");
  for (let x = 4; x < 20; x += 4) rect(x, 7, 2, 11, "#40285a");
  for (let x = 3; x < 21; x++) {
    const red = Math.floor((x - 3) / 3) % 2 === 0;
    rect(x, 3, 1, 3, red ? "#f0283c" : "#ffffff");
    if ((x - 3) % 3 === 1) px(x, 6, red ? "#b01434" : "#c8cce4");
  }
  rect(3, 6, 1, 12, "#c07c30"); rect(20, 6, 1, 12, "#8a5226");
  const hit = f >= 16 && f < 40;
  const tilt = hit ? Math.round(Math.sin((f - 16) * Math.PI / 4) * (f < 28 ? 1.6 : f < 34 ? 1 : 0.4)) : 0;
  [7, 12, 17].forEach((x, i) => {
    const dx = i === 1 ? tilt : 0;
    rect(x, 14, 1, 4, "#c4ccdf"); rect(x + 1, 14, 1, 4, "#7880a0");
    art(x - 2 + dx, 8, [".KKKK.", "KCHHCK", "KHHCCK", "KCCCDK", "KCCDDK", ".KKKK."], { K, C: "#c87c34", H: "#ffc470", D: "#8a4a20" });
  });
  rect(3, 18, 18, 1, "#f8c468"); rect(3, 19, 18, 2, "#b86c2c");
  for (let x = 5; x < 20; x += 5) rect(x, 19, 1, 2, "#8a4a20");
  if (f >= 6 && f < 16) {
    const t = (f - 6) / 9;
    const x = Math.round(3 + t * 6), y = Math.round(17 - t * 6 - Math.sin(t * Math.PI) * 2);
    rect(x, y, 2, 2, "#ffffff"); px(x + 1, y + 1, "#b8c0dc"); px(x - 1, y + 2, "#ffe890");
  }
  if (f >= 16 && f < 22) { glint(9, 10, true, "#ffe83a"); dot(9, 8, "#ffe83a"); dot(7, 12, "#ffe83a"); }
  if (f >= 19 && f < 31) {
    const t = f - 19;
    rect(8 - Math.floor(t / 4), Math.min(16, 11 + Math.floor(t * t / 16)), 2, 2, "#ffffff");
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
return coconut_shy_carnival_8bit;
},
function(){
const electric_chestnut_roaster_8bit = (() => {
  // 回転式の焼き栗機　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  oval(12, 9.5, 7.2, 7.2, "#2a2038");
  oval(12, 9.5, 6, 6, "#ffd890");
  oval(12, 10, 4.6, 4.6, "#ffc060");
  const a = f * Math.PI / 24;
  for (let i = 0; i < 3; i++) {
    const t = a + i * Math.PI * 2 / 3;
    const x = Math.round(12 + Math.cos(t) * 3), y = Math.round(9.5 + Math.sin(t) * 3);
    art(x - 2, y - 2, [".KKK.", "KHCCK", "KCCCK", "KtttK", ".KKK."], { K, C: "#9c3a14", H: "#f08c38", t: "#f4d49a" });
  }
  const off = Math.floor(f / 2) % 6;
  for (let y = 4; y <= 14; y++) {
    const x = 7 + off;
    [x, x + 6].forEach(v => { if ((v - 12) ** 2 + (y - 9.5) ** 2 <= 36) px(v, y, "#6c6488"); });
  }
  for (let i = 0; i < 16; i++) {
    const t = i * Math.PI / 8;
    px(12 + Math.cos(t) * 6.7, 9.5 + Math.sin(t) * 6.7, (i + Math.floor(f / 3)) % 4 ? "#4a425c" : "#d8d0ec");
  }
  rect(4, 15, 16, 5, "#e8283c"); rect(5, 14, 3, 1, "#e8283c"); rect(16, 14, 3, 1, "#e8283c");
  rect(5, 15, 14, 1, "#ff8078"); rect(4, 19, 16, 1, "#a01030");
  rect(5, 20, 2, 1, "#4a425c"); rect(17, 20, 2, 1, "#4a425c");
  rect(7, 17, 2, 2, "#ffd23a"); rect(11, 17, 2, 2, "#ffffff"); px(f % 24 < 12 ? 11 : 12, 17, "#251728");
  rect(16, 17, 2, 1, f % 12 < 6 ? "#7cff7c" : "#1c8c4c");
  [[4, 0], [20, 8], [3, 16]].forEach(([x, p]) => {
    const t = (f + p) % 24;
    if (t < 15) {
      const y = 9 - Math.floor(t / 2);
      dot(x + Math.round(Math.sin(t / 2.5)), y, "#9c94b4");
      if (t > 4 && t < 11) dot(x + Math.round(Math.sin((t + 1) / 2.5)), y - 1, "#bcb6d0");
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
return electric_chestnut_roaster_8bit;
},
function(){
const rotary_pattern_stamp_8bit = (() => {
  // 回転絵柄スタンプ　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const k = Math.floor(f / 16), t = f % 16;
  const press = t >= 7 && t < 12 ? 1 : 0;
  const y = press;
  oval(13, 5.5 + y, 4.4, 3, "#ffffff");
  rect(11, 7 + y, 5, 2, "#dce0f4"); px(15, 5 + y, "#c4c8e4"); px(16, 6 + y, "#c4c8e4");
  px(11, 4 + y, "#ffffff");
  rect(8, 9 + y, 11, 9, "#4a3a62"); rect(8, 9 + y, 11, 1, "#8c78ac"); rect(8, 10 + y, 1, 7, "#6c588c");
  oval(13, 13 + y, 3, 3, "#c4ccdf");
  const spin = t < 4 ? t : 0;
  [[0, -3], [2, -2], [3, 0], [2, 2], [0, 3], [-2, 2], [-3, 0], [-2, -2]].forEach(([dx, dy], i) => {
    if ((i + spin + k) % 2 === 0) px(13 + dx, 13 + y + dy, "#e8ecfa");
  });
  px(13, 13 + y, "#4a3a62"); px(12, 13 + y, "#7880a0"); px(14, 13 + y, "#7880a0"); px(13, 12 + y, "#7880a0"); px(13, 14 + y, "#7880a0");
  rect(19, 11 + y, 2, 5, "#ff5c94"); px(19, 11 + y + (spin % 2 ? 1 : 3), "#ffd0e0"); px(20, 12 + y + spin, "#b02464");
  rect(8, 18 + y, 11, 2, "#1e1628");
  for (let x = 9; x < 19; x += 3) px(x + (spin % 3), 18 + y, "#7c6c90");
  const icons = [
    [".P.P.", "PPPPP", ".PYP.", "PPPPP", ".P.P."],
    ["..A..", ".AAA.", "AAAAA", ".AAA.", ".A.A."],
    [".H.H.", "HHHHH", "HHHHH", ".HHH.", "..H.."]
  ];
  rect(3, 15, 5, 6, "#fffaf0"); rect(3, 20, 5, 1, "#d8ccb4");
  const next = t >= 9 ? (k + 1) % 3 : k;
  art(3, 15, icons[next], { P: "#f0489c", Y: "#ffc21c", A: "#f49a10", H: "#e8283c" });
  rect(12, 16 + y, 3, 2, "#fffaf0"); px(13, 16 + y, ["#f0489c", "#f49a10", "#e8283c"][(k + (t >= 4 ? 1 : 0)) % 3]);
  if (t < 4) { dot(21, 9, "#ffb81c"); dot(22, 10, "#ffb81c"); }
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
return rotary_pattern_stamp_8bit;
},
function(){
const midcentury_slat_credenza_8bit = (() => {
  // 北欧の格子引き戸棚　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const s = f < 8 ? 0 : f < 20 ? (f - 8) / 12 : f < 30 ? 1 : f < 42 ? 1 - (f - 30) / 12 : 0;
  const open = Math.round((1 - Math.cos(s * Math.PI)) * 2.5);
  rect(3, 9, 18, 10, "#c8782c");
  rect(3, 9, 18, 1, "#f4b05c"); rect(3, 18, 18, 1, "#8a4a1c");
  rect(4, 11, 16, 7, "#4a2418");
  rect(13, 13, 3, 1, "#8a4a1c"); rect(16, 14, 3, 3, "#38a8b8"); px(16, 14, "#9ce8f0");
  rect(14, 15, 2, 2, "#fffaf0");
  function door(x) {
    rect(x, 11, 8, 7, "#e89a44");
    for (let i = 1; i < 8; i += 2) rect(x + i, 11, 1, 7, "#a85c22");
    rect(x, 11, 8, 1, "#ffc474"); rect(x + 7, 11, 1, 7, "#6e3614");
  }
  door(4);
  door(12 - open);
  px(10, 14, "#fff0a0"); px(13 - open, 14, "#fff0a0");
  line(5, 19, 4, 21, "#8a4a1c"); line(6, 19, 5, 21, "#c8782c");
  line(17, 19, 18, 21, "#c8782c"); line(18, 19, 19, 21, "#8a4a1c");
  rect(5, 7, 3, 2, "#38a8b8"); px(5, 7, "#9ce8f0");
  const sw = f % 24 < 12 ? 0 : 1;
  art(4 + sw, 3, ["G..G.", "GG.GG", ".GgG.", "..g.."], { G: "#4cc04c", g: "#247c3c" });
  px(6, 6, "#247c3c");
  oval(16.5, 6, 2.4, 2.4, "#c07030"); oval(16.5, 6, 1.4, 1.4, "#fffaf0");
  const h = [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.floor(f / 12) % 4];
  px(17, 6, "#251728"); px(17 + h[0], 6 + h[1], "#251728");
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
return midcentury_slat_credenza_8bit;
},
function(){
const handheld_vane_anemometer_8bit = (() => {
  // 携帯羽根車の風速計　12fps・24コマ
  const S = 24, N = 24;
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  oval(12, 9, 6.3, 6.3, "#ffcc1c");
  oval(12, 9, 5, 5, "#dce6fa");
  const a = f * Math.PI / 12;
  for (let y = 4; y <= 13; y++) {
    for (let x = 7; x <= 17; x++) {
      const dx = x - 12, dy = y - 9, d = Math.hypot(dx, dy);
      if (d > 4.7 || d < 1) continue;
      const q = ((Math.atan2(dy, dx) - a + d * 0.16) % (Math.PI / 2) + Math.PI * 2) % (Math.PI / 2);
      if (q < 1) px(x, y, q < 0.4 ? "#6a6288" : "#2a203c");
    }
  }
  rect(11, 8, 2, 2, "#f0324a"); px(11, 8, "#ffb0b0");
  px(8, 4, "#fff29a"); px(7, 5, "#fff29a"); px(16, 13, "#c08a08"); px(17, 12, "#c08a08");
  rect(10, 15, 4, 1, "#7880a0");
  rect(8, 16, 8, 5, "#ffcc1c"); rect(8, 16, 1, 5, "#fff29a"); rect(15, 16, 1, 5, "#c08a08"); rect(9, 21, 6, 1, "#c08a08");
  rect(10, 16, 4, 3, "#1c4434");
  const bar = 1 + Math.floor(f / 3) % 4;
  for (let i = 0; i < bar; i++) px(10 + i, 18, "#7cff9c");
  for (let i = 0; i < bar && i < 4; i++) px(10 + i, 17, i % 2 ? "#3ca868" : "#7cff9c");
  px(10, 20, "#f0324a"); px(13, 20, "#2484ec");
  [[5, 0], [11, 4], [14, 2]].forEach(([y, p]) => {
    const x = 2 + (f + p * 2) % 12 * 1.5;
    for (let k = 0; k < 3; k++) if (x + k <= 21) dot(x + k, y, k === 2 ? "#8cdcff" : "#2a9cf4");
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
return handheld_vane_anemometer_8bit;
},
function(){
const street_bike_repair_stand_8bit = (() => {
  // 街角の自転車修理柱　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const sway = Math.sin(f * Math.PI / 12);
  rect(10, 5, 3, 15, "#2474e4"); rect(10, 5, 1, 15, "#7cc4ff"); rect(12, 5, 1, 15, "#14449c");
  rect(7, 20, 9, 1, "#9aa6c8"); rect(8, 19, 7, 1, "#c4cee8");
  rect(6, 4, 11, 2, "#2474e4"); rect(6, 4, 11, 1, "#7cc4ff");
  rect(3, 3, 4, 2, "#3a3050"); rect(16, 3, 4, 2, "#3a3050"); px(3, 3, "#8c80a8"); px(19, 3, "#8c80a8");
  rect(10, 3, 3, 1, "#7cc4ff");
  rect(10, 9, 3, 2, "#1c2c64"); px(11, 9, "#ffd23a");
  for (let y = 6; y < 11; y++) px(5, y, y % 2 ? "#dce6fa" : "#7880a0");
  rect(3, 11, 5, 1, "#3a3050"); rect(5, 12, 1, 1, "#c4cee8");
  rect(4, 13, 3, 7, "#e8283c"); rect(4, 13, 1, 7, "#ff8078"); rect(3, 20, 5, 1, "#3a3050");
  px(5, 15, "#ffffff"); px(6, 15, "#ffffff");
  line(7, 18, 9, 19, "#3a3050");
  rect(14, 9, 1, 6, "#ffa81c"); rect(14, 9, 1, 2, "#3a3050"); px(14, 15, "#c4cee8"); px(13, 8, "#c4cee8"); px(14, 8, "#c4cee8");
  for (let i = 1; i <= 7; i++) px(17 + sway * i / 7, 5 + i, i % 2 ? "#dce6fa" : "#7880a0");
  const x = Math.round(17 + sway * 1.3);
  art(x - 1, 13, ["M.M", "M.M", "MMM", ".M.", ".M.", ".m.", "MMm", "M.m"], { M: "#eef2ff", m: "#9aa6c8" });
  if (f % 24 < 7) glint(x, 15, f % 24 > 1 && f % 24 < 5, "#8cdcff");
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
return street_bike_repair_stand_8bit;
},
function(){
const stroboscope_wheel_illusion_8bit = (() => {
  // ストロボ円盤の実験　12fps・24コマ
  const S = 24, N = 24;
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const t = f % 12, lit = t < 5;
  rect(9, 18, 2, 2, "#9aa6c8"); rect(6, 20, 8, 1, "#6c7494");
  oval(10, 11, 7.8, 7.8, "#c4cee8");
  const rot = lit ? 0 : (t - 4) * Math.PI / 16;
  for (let y = 4; y <= 18; y++) {
    for (let x = 3; x <= 17; x++) {
      const dx = x - 10, dy = y - 11;
      if (dx * dx + dy * dy > 44) continue;
      const q = (Math.atan2(dy, dx) - rot + Math.PI * 4) / (Math.PI / 4);
      const odd = Math.floor(q) % 2;
      let c = odd ? "#1c1630" : "#ffffff";
      if (!lit) c = q % 1 < 0.35 ? "#8a84a4" : odd ? "#453c60" : "#c8c4d8";
      if (lit && t < 3 && !odd) c = "#d8f4ff";
      px(x, y, c);
    }
  }
  oval(10, 11, 1.6, 1.6, "#ffc21c"); px(10, 10, "#fff29a");
  rect(19, 14, 2, 6, "#6c7494"); rect(18, 20, 4, 1, "#453c60"); px(19, 14, "#c4cee8");
  rect(19, 7, 3, 7, "#453c60"); rect(21, 8, 1, 5, "#2a2240"); px(20, 8, "#8c80a8");
  rect(18, 8, 2, 5, lit ? "#8cecff" : "#1c58a0");
  if (lit) {
    px(18, 9, "#ffffff"); px(18, 10, "#ffffff");
    if (t < 4) { dot(17, 4, "#2ab8ff"); dot(18, 5, "#2ab8ff"); dot(17, 18, "#2ab8ff"); dot(18, 17, "#2ab8ff"); dot(19, 4, "#8cecff"); dot(20, 5, "#8cecff"); }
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
return stroboscope_wheel_illusion_8bit;
},
function(){
const glacial_erratic_boulder_8bit = (() => {
  // 氷河の迷子石　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  rect(4, 16, 16, 1, "#8ce04c"); rect(3, 17, 18, 2, "#54b438"); rect(3, 19, 18, 1, "#2c7c34");
  rect(4, 20, 16, 1, "#8a5630"); rect(5, 21, 14, 1, "#5e3624");
  [[6, 20], [11, 21], [16, 20]].forEach(([x, y]) => px(x, y, "#b88454"));
  const rows = [
    [10, 14], [8, 16], [7, 17], [6, 17], [5, 18], [5, 19], [4, 19], [4, 19], [4, 20], [5, 20], [5, 19], [6, 18], [8, 16]
  ];
  const shade = -6 + f * 32 / 48;
  rows.forEach(([a, b], j) => {
    const y = 5 + j;
    for (let x = a; x <= b; x++) {
      const v = (x - 12) + (y - 11) * 0.8;
      let n = v < -4 ? 0 : v < 2 ? 1 : v < 6 ? 2 : 3;
      if (x - y > 6) n = Math.min(3, n + 1);
      const d = x + y * 0.5 - shade - 4;
      if (d >= 0 && d < 5) n = Math.min(3, n + 1);
      px(x, y, ["#f0f0fa", "#c4c4da", "#9c98b8", "#706a90"][n]);
    }
  });
  line(14, 6, 13, 10, "#706a90"); line(13, 10, 15, 13, "#706a90"); line(8, 12, 10, 14, "#8a86a8");
  px(9, 8, "#ffffff"); px(10, 7, "#ffffff"); px(8, 9, "#ffffff"); px(12, 15, "#706a90"); px(16, 9, "#c4c4da");
  [[4, 0], [7, 2], [17, 4], [19, 1], [14, 3]].forEach(([x, p]) => {
    const s = Math.round(Math.sin(f * Math.PI / 12 + p) * 0.7);
    px(x, 17, "#2c7c34"); px(x, 16, "#54b438"); px(x + s, 15, "#a8f060"); px(x + 1, 16, "#8ce04c");
  });
  px(9, 18, "#ffe83a"); px(18, 18, "#ffffff");
  const t = f % 48;
  dot(2 + t * 0.4, 3 + Math.round(Math.sin(t / 5)), "#8ce04c");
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
return glacial_erratic_boulder_8bit;
}
]);
