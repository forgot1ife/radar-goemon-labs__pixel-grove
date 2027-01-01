window.pixelBatch("9351-8bit",[
function(){
const mat_coal_chunks_8bit = (() => {
  const S = 24, N = 48;
  const K = "#0d0f18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#1f2333",
    b: "#33394f",
    c: "#515b78",
    l: "#8896b8",
    w: "#ffffff",
    q: "#cce8ff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === "K") px(x + i, y + j, K);
        else if (PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const COAL = [
    "......llllcc......",
    ".....lccccccb.....",
    "....lccbbbbbab....",
    "....cbbbbbbaab....",
    "....bbbbbbaaaa....",
    "..llKbbbaaaaKcc...",
    ".lcccKbaaaaKllccb.",
    "lccbbaKaaaKlcbbbab",
    "cbbaaaaKKKlcbbbbaa",
    "bbbaaaaaabbbbbaaaa",
    "bbbaaaaaaabbbbaaaa",
    ".aaaaaaaaaabbaaaa.",
    "..aaaaaaa...aaaa.."
  ];

  function scene(f) {
    paint(3, 5, COAL);

    // 鋭い白い光沢が黒光りする3塊の断面を順番に走る
    const step = f % 48;
    const chunks = [
      { t0: 2, x0: 4, y0: 11, len: 5 },
      { t0: 18, x0: 8, y0: 6, len: 6 },
      { t0: 34, x0: 14, y0: 11, len: 5 }
    ];
    for (const ch of chunks) {
      const dt = step - ch.t0;
      if (dt >= 0 && dt <= 8) {
        const off = dt - 2;
        for (let i = 0; i < ch.len; i++) {
          const sx = ch.x0 + off + i * 0.6;
          const sy = ch.y0 + i;
          const rx = Math.round(sx);
          const ry = Math.round(sy);
          if (rx >= 3 && ry >= 5 && rx <= 20 && ry <= 17 && g[ry * S + rx] && g[ry * S + rx] !== K) {
            post.push([rx, ry, i % 2 === 0 ? PAL.w : PAL.q]);
          }
        }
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
return mat_coal_chunks_8bit;
},
function(){
const mat_honeycomb_piece_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2b1608";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#6e3107",
    b: "#ab560c",
    c: "#e69412",
    d: "#ffc229",
    h: "#ffe875",
    w: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 整然と並んだ六角形の巣穴ブロック
  const COMB = [
    "...hhdhhdhhdhh...",
    "..hdaahdaahdaah..",
    "..dabbdabbdabbd..",
    ".hhdhhdhhdhhdhhd.",
    ".hdaahdaahdaahdc.",
    ".dabbdabbdabbdcb.",
    "hhdhhdhhdhhdhhdcb",
    "hdaahdaahdaahdcbb",
    "dabbdabbdabbdcbba",
    ".ccbbccbbccbbcba.",
    "..ccbbbccdbbbca.."
  ];

  function scene(f) {
    paint(3, 5, COMB);

    // 巣穴表面の黄金光沢が順に移る
    const shine = Math.floor((f % 24) / 6);
    const cells = [[7, 6], [11, 6], [15, 6], [13, 9]];
    const [sx, sy] = cells[shine];
    px(sx, sy, PAL.w);
    px(sx + 1, sy, PAL.h);

    // 下縁の右寄りに丸く溜まり、とろりと伸びる一滴のはちみつ
    const t = f % 48;
    const dropLen = t < 16 ? 1 : t < 28 ? 2 : t < 38 ? 3 : t < 44 ? 2 : 1;
    // 蜜だまりを横長に広げて足っぽく見せない
    px(11, 16, PAL.c); px(12, 16, PAL.d); px(13, 16, PAL.h); px(14, 16, PAL.d); px(15, 16, PAL.c);
    for (let k = 1; k < dropLen; k++) {
      px(13, 16 + k, k === dropLen - 1 ? PAL.h : PAL.d);
      px(14, 16 + k, k === dropLen - 1 ? PAL.d : PAL.c);
    }
    if (dropLen >= 2) {
      px(13, 15 + dropLen, PAL.w);
      if (t >= 26 && t <= 36) {
        post.push([12, 16 + dropLen, PAL.h]);
        post.push([15, 16 + dropLen, PAL.h]);
      }
    } else if (t >= 6 && t <= 14) {
      px(13, 16, PAL.w);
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
return mat_honeycomb_piece_8bit;
},
function(){
const inst_acoustic_violin_8bit = (() => {
  const S = 24, N = 48;
  const K = "#241014";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#611a12",
    b: "#9e311a",
    c: "#d45628",
    d: "#f59854",
    h: "#ffdda6",
    w: "#ffffff",
    e: "#382a3b",
    s: "#ede0cc",
    m: "#87431d"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === "K") px(x + i, y + j, K);
        else if (PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // くびれのはっきりしたひょうたん型バイオリン
  const VIOLIN = [
    "..............eee.",
    ".............eese.",
    "............ee....",
    "...........ee.....",
    "..........es......",
    "......dd.es.......",
    ".....dcccse.......",
    "....dcccbcb.......",
    "....ccbaacb.......",
    ".....ccabc........",
    "...dccbabcba......",
    "..dccbbaccbba.....",
    "..dcbbbacbcba.....",
    "..ccbbabebbaa.....",
    "...cbbeeeaa.......",
    "....aeeeea........"
  ];

  function scene(f) {
    paint(3, 4, VIOLIN);

    // 弦と駒・f字孔アクセント
    px(10, 12, PAL.s); px(11, 11, PAL.s); px(12, 10, PAL.s);
    px(13, 9, PAL.s); px(14, 8, PAL.s);
    px(9, 13, PAL.h);
    px(8, 13, K); px(12, 15, K);

    // 細い木の弓をくびれ付近で滑らかに往復させる
    const slide = Math.sin(f / N * Math.PI * 2) * 2.4;
    const dx = Math.round(slide);
    const dy = Math.round(slide * 0.25);
    for (let i = 0; i <= 10; i++) {
      const bx = 4 + i + dx;
      const by = 11 + Math.floor(i * 0.25) + dy;
      if (bx >= 2 && bx <= 20 && by >= 4 && by <= 19) {
        post.push([bx, by, PAL.m]);
        if (i >= 1 && i <= 9) post.push([bx, by + 1, PAL.w]);
      }
    }
    const hx = 4 + dx, hy = 11 + dy;
    const tx = 14 + dx, ty = 13 + dy;
    if (hx >= 2 && hy >= 2) post.push([hx, hy, PAL.e]);
    if (tx <= 21 && ty <= 20) post.push([tx, ty, PAL.h]);

    // 演奏の艶がネック上部とボディをきらりと走る
    const gl = f % 24;
    if (gl >= 4 && gl <= 14) {
      post.push([12, 11, PAL.w]);
      if (gl >= 7 && gl <= 11) {
        post.push([11, 11, PAL.h]);
        post.push([13, 11, PAL.h]);
        post.push([12, 10, PAL.h]);
        post.push([12, 12, PAL.h]);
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
return inst_acoustic_violin_8bit;
},
function(){
const inst_silver_trumpet_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c2236";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#465270",
    b: "#8293b8",
    c: "#c6d6eb",
    w: "#ffffff",
    y: "#ffd642",
    q: "#5cc2ff",
    h: "#fff4a8"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === "K") px(x + i, y + j, K);
        else if (PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 横向きの定番トランペット（右へ開くラッパ口・空きループ・3本バルブ）
  const TRUMPET = [
    ".............c..",
    "............cwb.",
    ".....w.w.w.cwKc.",
    ".cc..b.b.b.cKKc.",
    "cwcbccccccccKKca",
    ".c.cbaaabaaacKKb",
    "...caa.....acwb.",
    "....aaaaaaaaaa.."
  ];

  function scene(f) {
    const t = f % 24;
    const oy = (t === 0 || t === 1 || t === 2) ? -1 : 0;

    paint(2, 9 + oy, TRUMPET);

    // ベル口を右向きに大きく立体的に開く
    px(15, 8 + oy, PAL.w); px(16, 8 + oy, PAL.c);
    px(16, 9 + oy, PAL.c); px(16, 10 + oy, K); px(16, 11 + oy, K);
    px(15, 11 + oy, K); px(15, 12 + oy, K); px(16, 12 + oy, K);
    px(17, 9 + oy, PAL.c); px(17, 10 + oy, PAL.b); px(17, 11 + oy, PAL.b);
    px(17, 12 + oy, PAL.a); px(17, 13 + oy, PAL.a);
    px(16, 14 + oy, PAL.a); px(15, 15 + oy, PAL.a);
    px(15, 13 + oy, PAL.c); px(16, 13 + oy, PAL.b);

    // 3つのピストンバルブがリズミカルに動く
    const v1 = t >= 2 && t <= 6 ? 1 : 0;
    const v2 = t >= 8 && t <= 12 ? 1 : 0;
    const v3 = t >= 14 && t <= 18 ? 1 : 0;
    px(7, 10 + oy + v1, PAL.w); px(7, 11 + oy + v1, PAL.b);
    px(9, 10 + oy + v2, PAL.w); px(9, 11 + oy + v2, PAL.b);
    px(11, 10 + oy + v3, PAL.w); px(11, 11 + oy + v3, PAL.b);

    // 管体のクローム光沢
    const sw = f % 24;
    if (sw < 11) {
      const gx = 5 + sw;
      if (g[(13 + oy) * S + gx]) px(gx, 13 + oy, PAL.w);
    }

    // ベルの先から弾け出る音の星粒（右・右上へ）
    const stars = [
      { bx: 18, by: 9, vx: 3, vy: -4, ph: 0, col: PAL.y },
      { bx: 19, by: 12, vx: 2, vy: 2, ph: 8, col: PAL.q },
      { bx: 18, by: 7, vx: 3, vy: -2, ph: 16, col: PAL.h }
    ];
    for (const s of stars) {
      const dt = (f + s.ph) % 24;
      if (dt < 18) {
        const p = dt / 18;
        const sx = Math.round(s.bx + s.vx * p);
        const sy = Math.round(s.by + s.vy * p);
        if (sx >= 1 && sx <= 21 && sy >= 3 && sy <= 19) {
          post.push([sx, sy, dt < 6 ? PAL.w : s.col]);
          if (dt >= 4 && dt <= 10 && sx - 1 >= 1 && sx + 1 <= 21) {
            post.push([sx - 1, sy, s.col]);
            post.push([sx + 1, sy, s.col]);
          }
        }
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
return inst_silver_trumpet_8bit;
},
function(){
const inst_blue_harmonica_8bit = (() => {
  const S = 24, N = 48;
  const K = "#131e38";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#134594",
    b: "#2076d6",
    c: "#52b2ff",
    l: "#b8e6ff",
    m: "#7a89a6",
    s: "#c8d6eb",
    w: "#ffffff",
    h: "#1c2233"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const HARMONICA = [
    ".llllllllllllllll.",
    "lccccccccccccccccb",
    "lbbbbbbbbbbbbbbbba",
    "abbbbbbbbbbbbbbbba",
    "ssssssssssssssssss",
    "swhshshshshshshshs",
    "smhshshshshshshshm",
    "bmmmmmmmmmmmmmmmma",
    ".aaaaaaaaaaaaaaaa."
  ];

  function scene(f) {
    const oy = Math.sin(f / N * Math.PI * 2) > 0.7 ? 0 : 1;
    paint(3, 7 + oy, HARMONICA);

    // 吹き口プレートの溝と端のネジ止め表現
    px(4, 9 + oy, PAL.l);
    px(19, 9 + oy, PAL.a);
    px(4, 12 + oy, PAL.s);
    px(19, 12 + oy, PAL.m);

    // 銀の吹き口に沿って光沢が滑らかに走る
    const pos = Math.floor(((f % 24) / 24) * 18);
    const gx = 3 + pos;
    if (gx >= 3 && gx <= 20) {
      px(gx, 11 + oy, PAL.w);
      if (g[(12 + oy) * S + gx] === PAL.s) px(gx, 12 + oy, PAL.w);
      if (gx >= 4 && gx <= 19) px(gx, 8 + oy, PAL.l);
      if (pos >= 1 && pos <= 16) post.push([gx, 10 + oy, PAL.w]);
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
return inst_blue_harmonica_8bit;
},
function(){
const inst_red_maracas_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2b121c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#9c192e",
    r: "#e62c3e",
    h: "#ff7a87",
    y: "#ffd93d",
    g: "#2eb85c",
    w: "#ffffff",
    d: "#6b3a1d",
    b: "#b56b35",
    l: "#e09d5e"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const HEAD_L = [
    ".hrrr..",
    "hwhrrr.",
    "rryryyr",
    "rgggggr",
    "ryyyrra",
    "arrraa.",
    ".aaaa.."
  ];

  const HEAD_R = [
    "..rrrh.",
    ".rrrhwh",
    "ryyryrr",
    "rgggggr",
    "arryyyr",
    ".aarrr.",
    "..aaaa."
  ];

  function drawMaraca(cx, cy, dir, lift, right) {
    const hy = cy - lift;
    for (let i = 0; i < 6; i++) {
      const sx = cx + (right ? 2 : 4) - dir * Math.floor(i * 0.55);
      const sy = hy + 6 + i;
      px(sx, sy, PAL.b);
      px(sx + (right ? 1 : -1), sy, i >= 4 ? PAL.d : PAL.l);
    }
    paint(cx, hy, right ? HEAD_R : HEAD_L);
  }

  function scene(f) {
    const phase = f / N * Math.PI * 8;
    const beat = Math.sin(phase);
    const liftL = beat > 0.25 ? 1 : 0;
    const liftR = beat < -0.25 ? 1 : 0;

    drawMaraca(4, 5, 1, liftL, false);
    drawMaraca(13, 5, -1, liftR, true);

    // 交互のシャカシャカに合わせた光粒・リズム線
    const sub = f % 12;
    if (liftL) {
      if (sub >= 1 && sub <= 4) post.push([3, 5 - Math.floor(sub / 2), PAL.y]);
      if (sub >= 2 && sub <= 3) post.push([2, 6, PAL.w]);
    }
    if (liftR) {
      if (sub >= 7 && sub <= 10) post.push([20, 5 - Math.floor((sub - 6) / 2), PAL.y]);
      if (sub >= 8 && sub <= 9) post.push([21, 6, PAL.w]);
    }
    // 頭上のさりげない艶移動
    const gl = f % 24;
    if (gl < 8) post.push([5, 6 - liftL, PAL.w]);
    else if (gl >= 12 && gl < 20) post.push([18, 6 - liftR, PAL.w]);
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
return inst_red_maracas_8bit;
},
function(){
const inst_silver_triangle_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c2236";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#677796",
    b: "#aebcd1",
    c: "#e6eff7",
    w: "#ffffff",
    d: "#1d58b8",
    e: "#4ea1f7",
    l: "#a8dcff",
    y: "#ffe478"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const t = f % 24;
    const hit = t === 6 || t === 7;
    const vib = (t >= 7 && t <= 12) ? (t % 2 === 0 ? 1 : -1) * 0.45 : 0;
    const tx = Math.round(vib);

    // 青い吊り紐ループ（少し丸みをつけて可愛く）
    px(9, 3, PAL.e); px(10, 3, PAL.l); px(11, 3, PAL.e);
    px(8, 4, PAL.d); px(11, 4, PAL.d);
    px(9, 5, PAL.d); px(10, 5, PAL.e);
    px(10, 6, PAL.e);

    // 正三角形の銀色トライアングル（右下に開放隙間）
    for (let k = 0; k <= 12; k++) {
      const x = 10 + tx - Math.round(k * 0.55);
      const y = 7 + k;
      px(x, y, k < 5 ? PAL.w : PAL.c);
      px(x + 1, y, PAL.a);
    }
    for (let k = 0; k <= 9; k++) {
      const x = 10 + tx + Math.round(k * 0.55);
      const y = 7 + k;
      px(x, y, k < 4 ? PAL.w : PAL.b);
      px(x + 1, y, PAL.a);
    }
    for (let x = 4; x <= 16; x++) {
      px(x + tx, 19, PAL.c);
      px(x + tx, 18, PAL.a);
    }
    px(10 + tx, 7, PAL.w);
    px(4 + tx, 19, PAL.w);

    // バチ（叩く瞬間以外は1px以上離してシルエットを明快に）
    const gap = hit ? 0 : (t < 6 ? 1 : (t > 13 ? 1 : 1));
    const bx = hit ? 0 : (t < 4 ? 2 : gap);
    const by = hit ? 0 : -gap;
    for (let i = 0; i < 6; i++) {
      const rx = 14 + i + bx;
      const ry = 13 - i + by;
      const col = i >= 4 ? (i === 5 ? PAL.e : PAL.d) : (i === 0 ? PAL.w : PAL.c);
      px(rx, ry, col);
      if (i >= 4) px(rx + 1, ry, PAL.d);
    }

    // 叩いた瞬間に広がる銀と水色の波紋
    if (t >= 6 && t <= 18) {
      const r = t - 6;
      if (r <= 4) {
        post.push([14, 13, PAL.w]);
        post.push([15, 13, PAL.y]);
        post.push([13, 12, PAL.l]);
        post.push([15, 14, PAL.l]);
      }
      if (r >= 2 && r <= 10) {
        const d = Math.floor(r * 0.5);
        post.push([14 + d, 13 - Math.floor(d * 0.5), PAL.e]);
        post.push([14 + d, 13 + Math.floor(d * 0.5), PAL.l]);
        post.push([14 - Math.floor(d * 0.5), 13 + d, PAL.e]);
      }
      if (r >= 5 && r <= 12) {
        const d = Math.min(6, Math.floor(r * 0.55));
        post.push([14 + d, 11, PAL.l]);
        post.push([14 + d, 15, PAL.e]);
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
return inst_silver_triangle_8bit;
},
function(){
const inst_wooden_recorder_8bit = (() => {
  const S = 24, N = 48;
  const K = "#291a12";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#b5a07b",
    b: "#e0d0ad",
    c: "#f7ecd2",
    w: "#ffffff",
    d: "#6e3819",
    m: "#a85c2d",
    l: "#d98d52",
    q: "#9ce0ff",
    y: "#fff09e"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 斜めのソプラノリコーダー（左下＝足部、右上＝吹き口）
    for (let k = 0; k <= 14; k++) {
      const cx = 4 + k;
      const cy = 18 - k;
      const cream = k <= 2 || k === 6 || k >= 11;
      const hi = cream ? PAL.w : PAL.l;
      const mid = cream ? PAL.c : PAL.m;
      const sh = cream ? PAL.a : PAL.d;
      px(cx - 1, cy - 1, hi);
      px(cx, cy - 1, mid);
      px(cx, cy, mid);
      px(cx + 1, cy, sh);
      // ベル端と吹き口を少し広げる
      if (k === 1 || k === 12) {
        px(cx - 1, cy, mid);
        px(cx + 1, cy - 1, cream ? PAL.b : PAL.m);
      }
    }

    // 指孔の列とくちばし状の歌口窓
    const holes = [[7, 15], [9, 13], [11, 11], [13, 9], [16, 6]];
    for (const [hx, hy] of holes) px(hx, hy, K);
    // 吹き口先端
    px(19, 4, PAL.b); px(19, 3, PAL.c);

    // 木部とクリーム部分を滑る柔らかな艶
    const sw = f % 24;
    if (sw <= 14) {
      const sx = 4 + sw - 1;
      const sy = 18 - sw - 1;
      if (g[sy * S + sx]) px(sx, sy, PAL.w);
    }

    // 吹き口付近から小さな白い音光がふわりと浮かぶ
    const motes = [
      { ph: 0, dx: -2 },
      { ph: 16, dx: 0 },
      { ph: 32, dx: -4 }
    ];
    for (const m of motes) {
      const t = (f + m.ph) % 48;
      if (t >= 30) continue;
      const p = t / 30;
      const mx = Math.round(14 + m.dx + Math.sin(p * Math.PI * 2) * 1.1);
      const my = Math.round(8 - p * 5);
      if (mx >= 2 && mx <= 20 && my >= 2 && my <= 12) {
        post.push([mx, my, t >= 8 && t <= 18 ? PAL.w : (m.ph === 16 ? PAL.y : PAL.q)]);
        if (t >= 10 && t <= 16) {
          post.push([mx - 1, my, PAL.q]);
          post.push([mx + 1, my, PAL.q]);
        }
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
return inst_wooden_recorder_8bit;
},
function(){
const inst_red_accordion_8bit = (() => {
  const S = 24, N = 48;
  const K = "#29121a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#8a1626",
    r: "#d92b3a",
    h: "#ff7078",
    b: "#5d6882",
    m: "#9fb0cf",
    l: "#e3ecfa",
    w: "#ffffff",
    d: "#241c2e",
    y: "#ffe478"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const wave = (Math.sin(f / N * Math.PI * 4) + 1) * 0.5;
    const bw = 4 + Math.round(wave * 3); // 4..7
    const totalW = 6 + bw + 5;
    const startX = Math.floor((S - totalW) / 2);
    const y0 = 6;
    const h = 12;

    // 左の赤いボディ＋白黒鍵盤
    rect(startX, y0, 3, h, PAL.r);
    rect(startX, y0, 3, 2, PAL.h);
    rect(startX, y0 + h - 2, 3, 2, PAL.a);
    for (let y = y0 + 2; y < y0 + h - 2; y++) {
      px(startX, y, y % 2 === 0 ? PAL.h : PAL.r);
    }
    for (let j = 0; j < h - 2; j++) {
      const ky = y0 + 1 + j;
      px(startX + 3, ky, PAL.w);
      px(startX + 4, ky, j % 2 === 1 ? PAL.d : PAL.w);
      px(startX + 5, ky, PAL.l);
    }
    px(startX + 3, y0, PAL.a); px(startX + 4, y0, PAL.a); px(startX + 5, y0, PAL.a);
    px(startX + 3, y0 + h - 1, PAL.a); px(startX + 4, y0 + h - 1, PAL.a); px(startX + 5, y0 + h - 1, PAL.a);

    // 演奏に合わせて白鍵が1つ光る
    const keyIdx = (Math.floor(f / 6) * 2) % 10;
    px(startX + 3, y0 + 1 + keyIdx, PAL.y);

    // 中央の白い蛇腹（伸び縮み）
    const bx = startX + 6;
    for (let i = 0; i < bw; i++) {
      const pleat = i % 2 === 0 ? PAL.w : (bw >= 6 ? PAL.m : PAL.b);
      for (let j = 1; j < h - 1; j++) {
        px(bx + i, y0 + j, pleat);
      }
      px(bx + i, y0, i % 2 === 0 ? PAL.l : PAL.b);
      px(bx + i, y0 + h - 1, PAL.b);
    }

    // 右の赤いボディ＋小さな銀ボタン
    const rx = bx + bw;
    rect(rx, y0, 5, h, PAL.r);
    rect(rx, y0, 5, 2, PAL.h);
    rect(rx, y0 + h - 2, 5, 2, PAL.a);
    for (let y = y0 + 2; y < y0 + h - 2; y++) {
      px(rx + 4, y, PAL.a);
    }
    const bt = Math.floor(f / 8) % 4;
    px(rx + 2, y0 + 3, bt === 0 ? PAL.y : PAL.w);
    px(rx + 2, y0 + 5, bt === 1 ? PAL.y : PAL.l);
    px(rx + 2, y0 + 7, bt === 2 ? PAL.y : PAL.w);
    px(rx + 2, y0 + 9, bt === 3 ? PAL.y : PAL.l);

    // 膨らむ拍に合わせて音光がふわりと昇る
    const nt = f % 24;
    if (nt >= 6 && nt <= 18) {
      const up = Math.floor((nt - 6) / 4);
      post.push([11, 4 - up, PAL.y]);
      if (nt >= 9 && nt <= 15) post.push([13, 5 - up, PAL.w]);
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
return inst_red_accordion_8bit;
},
function(){
const inst_brass_cymbals_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2b1b08";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#75470c",
    b: "#ba7d14",
    c: "#ebae24",
    d: "#ffe366",
    h: "#fff9bd",
    w: "#ffffff",
    s: "#6e291e",
    q: "#a8442f"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }

  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // やや斜め向きの細身な真鍮シンバル一対（中央カップ＋背面の持ち手紐）
  const CYMBAL_L = [
    "...dd...",
    "..dccc..",
    "..dbcdc.",
    ".cbbhdca",
    "sqbbhdca",
    "sqbchcba",
    ".dbbccba",
    "..cbcaa.",
    "..cbcaa.",
    "...aaa.."
  ];

  const CYMBAL_R = [
    "...dd...",
    "..cccd..",
    ".cdcbd..",
    "acdhbbc.",
    "acdhbbqs",
    "abchcbqs",
    "abccbbd.",
    ".aacbc..",
    ".aacbc..",
    "..aaa..."
  ];

  function scene(f) {
    // フレーム0で見やすいよう開いた状態からスタート
    const t = (f + 10) % 24;
    // ゆっくり開いて勢いよくジャンッと打ち合う（全体幅<=20px）
    let gap;
    if (t < 8) gap = Math.round(t / 8 * 2);
    else if (t < 13) gap = 2;
    else if (t === 13 || t === 14) gap = 1;
    else if (t === 15 || t === 16) gap = 0;
    else if (t < 20) gap = 1;
    else gap = 0;

    const shiftY = (t === 15) ? -1 : 0;
    paint(5 - gap, 7 + shiftY, CYMBAL_L);
    paint(11 + gap, 7 + shiftY, CYMBAL_R);

    // 打ち合わせる直前のきらめきと、合わせた瞬間の閃光
    if (t >= 15 && t <= 22) {
      const k = t - 15;
      if (k <= 4) {
        post.push([11, 11, PAL.w]);
        post.push([12, 11, PAL.w]);
      }
      if (k <= 3) {
        post.push([11, 5 - (k > 1 ? 1 : 0), PAL.h]);
        post.push([12, 4, PAL.d]);
        post.push([11, 18 + (k > 1 ? 1 : 0), PAL.h]);
        post.push([12, 19, PAL.d]);
      }
      if (k <= 2) {
        post.push([9, 5, PAL.d]);
        post.push([14, 5, PAL.d]);
        post.push([9, 18, PAL.d]);
        post.push([14, 18, PAL.d]);
      }
      if (k === 0 || k === 1) {
        for (let y = 7; y <= 16; y++) post.push([11, y, y % 2 === 0 ? PAL.w : PAL.h]);
      }
    } else if (t >= 4 && t <= 10) {
      // 開いている間も真鍮の艶が移動
      const gy = 8 + (t - 4);
      if (gy <= 15) {
        post.push([8 - gap, gy, PAL.h]);
        post.push([15 + gap, gy, PAL.h]);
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
return inst_brass_cymbals_8bit;
}
]);
