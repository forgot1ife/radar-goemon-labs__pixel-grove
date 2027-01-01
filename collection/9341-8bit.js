window.pixelBatch("9341-8bit",[
function(){
const deco_ribbon_bow_pink_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2a1026";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    d: "#7a1e4c",
    s: "#c4306e",
    p: "#f04c92",
    l: "#ff82ba",
    w: "#ffd4e8",
    h: "#fff4fa"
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

  const BOW = [
    ".llllll....llllll.",
    "llwwwwlp..plwwwwll",
    "lwwppllpllpplppwwl",
    "lppsdppllwlppdsspl",
    "lppdpllplwlppldppl",
    "sppssppsllsppsspps",
    "sspssspssssppsssps",
    ".sssss.sdds.sssss."
  ];

  const TAIL_L = [
    "llpl",
    "lppl",
    "lps.",
    "pps.",
    "sps.",
    "s.s."
  ];

  const TAIL_R = [
    "lpll",
    "lppl",
    ".spl",
    ".spp",
    ".sps",
    ".s.s"
  ];

  function scene(f) {
    const a = f / N * Math.PI * 2;
    const swayL = Math.sin(a);
    const swayR = Math.sin(a - 0.55);

    for (let j = 0; j < TAIL_L.length; j++) {
      const shift = Math.round(swayL * (j >= 4 ? 1.15 : j >= 2 ? 0.65 : 0.2));
      const row = TAIL_L[j];
      const baseX = 7 - Math.floor(j * 0.65) + shift;
      for (let i = 0; i < row.length; i++) {
        if (PAL[row[i]]) px(baseX + i, 12 + j, PAL[row[i]]);
      }
    }
    for (let j = 0; j < TAIL_R.length; j++) {
      const shift = Math.round(swayR * (j >= 4 ? 1.15 : j >= 2 ? 0.65 : 0.2));
      const row = TAIL_R[j];
      const baseX = 13 + Math.floor(j * 0.65) + shift;
      for (let i = 0; i < row.length; i++) {
        if (PAL[row[i]]) px(baseX + i, 12 + j, PAL[row[i]]);
      }
    }

    const bob = Math.sin(a * 2) > 0.72 ? 0 : 1;
    paint(3, 4 + bob, BOW);

    // 結び目をくっきり立体化（濃いマゼンタの折り目）
    px(10, 6 + bob, PAL.w); px(11, 6 + bob, PAL.h); px(12, 6 + bob, PAL.w); px(13, 6 + bob, PAL.l);
    px(9, 7 + bob, PAL.d); px(14, 7 + bob, PAL.d);
    px(10, 8 + bob, PAL.l); px(11, 8 + bob, PAL.w); px(12, 8 + bob, PAL.p); px(13, 8 + bob, PAL.s);
    px(9, 9 + bob, PAL.d); px(14, 9 + bob, PAL.d);
    px(10, 10 + bob, PAL.s); px(11, 10 + bob, PAL.d); px(12, 10 + bob, PAL.d); px(13, 10 + bob, PAL.s);

    const glossX = 4 + Math.floor(((f % 24) / 24) * 16);
    if (f % 24 < 18) {
      for (let j = 0; j < 2; j++) {
        const tx = glossX + j;
        const ty = 5 + bob + (j === 1 ? 1 : 0);
        if (tx >= 4 && tx <= 19 && g[ty * S + tx]) px(tx, ty, PAL.h);
      }
    }

    const sp = f % 48;
    if (sp >= 14 && sp <= 20) {
      post.push([20, 4, PAL.w]);
      if (sp >= 16 && sp <= 18) {
        post.push([19, 4, PAL.l]);
        post.push([21, 4, PAL.l]);
        post.push([20, 3, PAL.l]);
        post.push([20, 5, PAL.l]);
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
return deco_ribbon_bow_pink_8bit;
},
function(){
const deco_ceramic_cat_8bit = (() => {
  const S = 24, N = 48;
  const K = "#261e34";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#808bb0",
    b: "#bac5de",
    c: "#e6edf8",
    w: "#ffffff",
    p: "#f294ad",
    r: "#e82c46",
    d: "#9e192e",
    q: "#ff8899",
    y: "#ffe478"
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

  const CAT = [
    "..w..........w...",
    ".wpw..wwww..wpw..",
    ".wpwwwwwwwwwwpw..",
    "..wwwwwwwwwwwwc..",
    ".wwwwwwwwwwwwccb.",
    ".wwwKKwwwwKKwccb.",
    ".wpwwwwppwwwwcpb.",
    "..cbddrrrrddbba..",
    ".cwwcadrqrdawwca.",
    ".wwwbaadrdawwwcba",
    ".cwbcwwwwwwcbwcba",
    ".bwbcwwwwwwcbwbaa",
    ".bwbbccbbaabbbac.",
    "..aabbbwwbbbaba..",
    "...aaabbbbaaaa..."
  ];

  function scene(f) {
    paint(4, 4, CAT);

    // 頬を少しふくよかに、額に上品な白い光沢
    px(5, 9, PAL.w); px(6, 9, PAL.w);
    px(15, 9, PAL.c);
    px(9, 6, PAL.w); px(10, 6, PAL.w); px(11, 6, PAL.w);

    // 右下に丸まるしっぽの先をくっきり分離
    px(18, 16, PAL.c); px(19, 15, PAL.w); px(19, 16, PAL.b); px(18, 17, PAL.a);
    px(17, 16, PAL.a);

    // 穏やかな陶器の斜め光沢が滑る
    const sw = (f % 36) - 4;
    if (sw >= 0 && sw <= 18) {
      for (let y = 5; y <= 17; y++) {
        const x = 4 + sw - Math.floor((y - 5) * 0.55);
        if (x >= 5 && x <= 18 && g[y * S + x] === PAL.c) px(x, y, PAL.w);
        if (x >= 5 && x <= 18 && g[y * S + x] === PAL.b) px(x, y, PAL.c);
      }
    }

    // 首の赤い鈴がきらりと光る
    const bell = f % 24;
    if (bell >= 5 && bell <= 14) {
      const strong = bell >= 8 && bell <= 12;
      px(11, 12, PAL.w);
      post.push([11, 11, strong ? PAL.y : PAL.q]);
      post.push([11, 13, strong ? PAL.y : PAL.q]);
      post.push([10, 12, strong ? PAL.y : PAL.q]);
      post.push([12, 12, strong ? PAL.y : PAL.q]);
      if (bell === 9 || bell === 10) {
        post.push([11, 12, PAL.w]);
        post.push([11, 10, PAL.w]);
        post.push([11, 14, PAL.w]);
        post.push([9, 12, PAL.w]);
        post.push([13, 12, PAL.w]);
      }
    }

    // 眠る頭上の小さな光の粒
    const z = f % 48;
    if (z >= 24 && z <= 38) {
      const up = Math.floor((z - 24) / 4);
      post.push([19, 6 - up, PAL.y]);
      if (z >= 28 && z <= 34) post.push([20, 6 - up, PAL.w]);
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
return deco_ceramic_cat_8bit;
},
function(){
const deco_framed_art_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2b1b12";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#8a5210",
    b: "#c98518",
    c: "#f0be35",
    h: "#fff099",
    w: "#ffffff",
    n: "#241d4a",
    v: "#412d6b",
    u: "#753c73",
    o: "#cc5e6e",
    s: "#f59d62",
    m: "#1d1438",
    t: "#3c285c",
    y: "#ffe673"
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

  const FRAME = [
    "hcbbbbbbbbbbbbbbch",
    "ccaaaaaaaaaaaaaacc",
    "bannnnnnnnnnnnnnab",
    "bannnnnnnnnnyynnab",
    "bavvvvvvvvvvvnnyab",
    "bavvvvvvvvvvvvyyab",
    "bauuuuuuuutuuuuvab",
    "bauuuuttttttutuuab",
    "baoooottttttmmmoab",
    "basoommmmmmmmmmsab",
    "bammmmmmmmmmmmmmab",
    "bammmmmmmmmmmmmmab",
    "caaaaaaaaaaaaaaaac",
    "hbbbbbbbbbbbbbbbbh"
  ];

  function scene(f) {
    // 吊り紐と金具
    px(11, 3, PAL.c); px(12, 3, PAL.b);
    px(9, 4, PAL.b); px(10, 4, PAL.c); px(13, 4, PAL.c); px(14, 4, PAL.b);
    px(7, 5, PAL.b); px(8, 5, PAL.c); px(15, 5, PAL.c); px(16, 5, PAL.b);

    // 金の装飾額縁と夕暮れの山と三日月
    paint(3, 6, FRAME);

    // 額縁内側のくっきり境界
    for (let x = 5; x <= 18; x++) { px(x, 7, PAL.a); px(x, 18, PAL.a); }
    for (let y = 7; y <= 18; y++) { px(4, y, PAL.a); px(19, y, PAL.a); }
    // 四隅の飾り鋲
    px(3, 6, PAL.h); px(20, 6, PAL.c); px(3, 19, PAL.c); px(20, 19, PAL.b);

    // 額縁表面の金の艶が斜めに走る
    const sw = (f % 48) - 2;
    if (sw >= 0 && sw < 22) {
      const tx = 3 + sw;
      if (tx <= 20) {
        px(tx, 6, PAL.w);
        if (tx >= 4 && tx <= 19) px(tx, 19, PAL.h);
      }
    }

    // 絵の中の小さな星と三日月がきらりと光る
    const tw = f % 24;
    if (tw < 10) px(7, 9, PAL.h);
    else if (tw >= 12 && tw < 20) px(10, 10, PAL.w);

    const mc = f % 24;
    if (mc >= 4 && mc <= 10) {
      px(16, 9, PAL.w);
      px(17, 10, PAL.w);
      if (mc >= 6 && mc <= 8) {
        post.push([16, 8, PAL.h]);
        post.push([16, 10, PAL.h]);
        post.push([15, 9, PAL.h]);
        post.push([17, 9, PAL.h]);
      }
    }

    // 額縁の角が順番に瞬く
    const corners = [[3, 6], [20, 6], [20, 19], [3, 19]];
    const ci = Math.floor(f / 12) % 4;
    const cp = f % 12;
    if (cp >= 2 && cp <= 8) {
      const [cx, cy] = corners[ci];
      post.push([cx, cy, PAL.w]);
      if (cp >= 4 && cp <= 6) {
        post.push([cx - 1, cy, PAL.h]);
        post.push([cx + 1, cy, PAL.h]);
        post.push([cx, cy - 1, PAL.h]);
        post.push([cx, cy + 1, PAL.h]);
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
return deco_framed_art_8bit;
},
function(){
const deco_potpourri_bowl_8bit = (() => {
  const S = 24, N = 48;
  const K = "#241b36";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    s: "#6e82ad",
    m: "#9eb3d6",
    l: "#d8e6f7",
    w: "#ffffff",
    p: "#ff7ab3",
    P: "#db3b80",
    v: "#9f5cd9",
    V: "#63329c",
    r: "#c71f42",
    g: "#3ea659",
    y: "#ffe478",
    q: "#ffc2e2"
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

  const BOWL = [
    ".....pprvvpp......",
    "...ppPppvrppgpp...",
    "..vpPrrpvvPppgVp..",
    ".wvpvvPPpvrpPpVVw.",
    "wllwllllllllllwmw.",
    "wwllllllllllllmms.",
    "wwlllllllllllmmss.",
    ".wwlllllllllmmss..",
    ".wwllllllllmmsss..",
    "..wwllllllmmsss...",
    "...ssmmmmmssss....",
    "....sssssssss....."
  ];

  const MOTES = [
    { x: 6, phase: 0, col: "#ff7ab3" },
    { x: 11, phase: 12, col: "#b57ef0" },
    { x: 15, phase: 24, col: "#ffd65c" },
    { x: 9, phase: 36, col: "#ff99cc" }
  ];

  function scene(f) {
    paint(3, 8, BOWL);

    // ガラス鉢の縁と立体的な映り込み
    px(4, 12, PAL.w); px(5, 12, PAL.w); px(18, 12, PAL.m);
    px(7, 15, PAL.w); px(8, 16, PAL.w);

    // 実と花びらのさりげない煌めき
    const tw = Math.floor(f / 8) % 6;
    if (tw === 0) px(8, 10, PAL.w);
    if (tw === 2) px(13, 9, PAL.y);
    if (tw === 4) px(16, 10, PAL.w);

    // 香りの光粒がふわっと上昇
    for (const m of MOTES) {
      const t = (f + m.phase) % 48;
      if (t >= 34) continue;
      const p = t / 34;
      const mx = m.x + Math.round(Math.sin(p * Math.PI * 2 + m.phase) * 0.85);
      const my = 7 - Math.round(p * 4);
      if (my >= 2 && my <= 7) {
        const col = t >= 12 && t <= 22 ? PAL.w : m.col;
        post.push([mx, my, col]);
        if (t >= 14 && t <= 18) {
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
return deco_potpourri_bowl_8bit;
},
function(){
const mat_wood_plank_stack_8bit = (() => {
  const S = 24, N = 48;
  const K = "#26150e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#5e3117",
    b: "#8c4a22",
    c: "#b5662f",
    d: "#d98c45",
    e: "#f2b86b",
    h: "#ffe6ab",
    w: "#fff9e0"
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

  // 角の立った製材板3枚の重なり（明るい天板＋濃い木口）
  const PLANKS = [
    "...heeeeeeeeeeee..",
    "..heeeddddbddddda.",
    ".heeeeeeeeeeeeddaa",
    ".ccddddddddddccbaa",
    ".bbccbbbbbbbbbbbaa",
    ".KKKKKKKKKKKKKKKKK",
    "heeeeeeeeeeeeeeeba",
    "cddbddedddedddccba",
    "bbccccccccccbbbbaa",
    "KKKKKKKKKKKKKKKKK.",
    "..heeeeeeeeeeeeeba",
    "..cddedddbddedccba",
    "..bbccccccccbbbbaa",
    "...aaaaaaaaaaaaaa."
  ];

  function scene(f) {
    paint(3, 5, PLANKS);

    // 木目の節をワンポイント配置
    px(12, 6, PAL.a);
    px(7, 12, PAL.a);
    px(14, 16, PAL.a);

    // 明るい光沢が木肌を斜めに滑る
    const sw = (f % 36) - 4;
    if (sw >= 0 && sw <= 20) {
      for (let y = 5; y <= 18; y++) {
        const sx = 3 + sw - Math.floor((y - 5) * 0.45);
        for (let k = 0; k < 2; k++) {
          const tx = sx + k;
          if (tx >= 3 && tx <= 20) {
            const cur = g[y * S + tx];
            if (cur === PAL.e || cur === PAL.d || cur === PAL.h) {
              px(tx, y, k === 0 ? PAL.w : PAL.h);
            } else if (cur === PAL.c) {
              px(tx, y, PAL.e);
            }
          }
        }
      }
    }

    if (f % 36 >= 10 && f % 36 <= 15) {
      post.push([15, 6, PAL.w]);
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
return mat_wood_plank_stack_8bit;
},
function(){
const mat_gold_nugget_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2b1a08";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#7a4408",
    b: "#bd740f",
    c: "#ebaa1a",
    d: "#ffd842",
    h: "#fff6a8",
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

  // ゴツゴツと面がくっきり割れた自然金塊（左下に出っ張り結晶）
  const NUGGET = [
    ".......hhhhh......",
    "......hhddddd.....",
    "....hhdddwddcb....",
    "...hhddcccccddb...",
    "...hddccbbbccddb..",
    "..hddccbcccbbccda.",
    "..dcccbbccccbbcca.",
    ".hhccbbbbccccbbaa.",
    "hdhbcbbaacccbbbaa.",
    "hccbbbbbbbccbbba..",
    "dbbcbaabbbbbbaa...",
    "bbbcbaaaaabbaaa...",
    ".aa.aaaaaaa..aa..."
  ];

  const SPARKS = [
    { x: 11, y: 5, t0: 0 },
    { x: 5, y: 12, t0: 12 },
    { x: 18, y: 9, t0: 24 },
    { x: 13, y: 16, t0: 36 }
  ];

  function scene(f) {
    paint(3, 5, NUGGET);

    // 面の稜線をくっきり光らせる
    const pulse = Math.sin(f / N * Math.PI * 2);
    if (pulse > 0.2) {
      px(10, 6, PAL.w); px(11, 6, PAL.h);
      px(6, 9, PAL.w); px(14, 8, PAL.h);
    }

    for (const sp of SPARKS) {
      const dt = (f - sp.t0 + N) % N;
      if (dt <= 10) {
        post.push([sp.x, sp.y, PAL.w]);
        if (dt >= 2 && dt <= 8) {
          post.push([sp.x - 1, sp.y, PAL.h]);
          post.push([sp.x + 1, sp.y, PAL.h]);
          post.push([sp.x, sp.y - 1, PAL.h]);
          post.push([sp.x, sp.y + 1, PAL.h]);
        }
        if (dt >= 4 && dt <= 6) {
          post.push([sp.x - 2, sp.y, PAL.d]);
          post.push([sp.x + 2, sp.y, PAL.d]);
          post.push([sp.x, sp.y - 2, PAL.d]);
          post.push([sp.x, sp.y + 2, PAL.d]);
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
return mat_gold_nugget_8bit;
},
function(){
const mat_silver_ore_8bit = (() => {
  const S = 24, N = 48;
  const K = "#181c28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#2b3142",
    b: "#454e66",
    c: "#69758f",
    m: "#8ea8c7",
    l: "#cde2f7",
    w: "#ffffff",
    q: "#78d2ff"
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

  // 角張った濃い灰色の母岩に鋭い銀色の鉱脈が走る
  const ORE = [
    ".....ccccc.c......",
    "...cccbbbcccb.....",
    "..ccbmllbbbbbcb...",
    ".ccblwlmbbbbmmcb..",
    ".cbbmmllbbbmllmcb.",
    "cbbbbbmmbbllwlmba.",
    "cmllbbbaabbmmbbaa.",
    "blwlmbaamllbbaa...",
    "bmmmbabllwlmbba...",
    ".abbbabmmllbba....",
    ".aaabaaabbmbba....",
    "..aaaa...aaaaa...."
  ];

  const VEINS = [
    { x: 9, y: 8, t0: 0 },
    { x: 16, y: 10, t0: 12 },
    { x: 6, y: 12, t0: 24 },
    { x: 12, y: 13, t0: 36 }
  ];

  function scene(f) {
    paint(3, 5, ORE);

    // 岩の稜線を走るさりげない艶
    const sw = (f % 48) - 4;
    if (sw >= 0 && sw < 18) {
      const tx = 4 + sw;
      const ty = 7 + Math.floor(sw * 0.45);
      if (tx <= 19 && ty <= 16 && (g[ty * S + tx] === PAL.m || g[ty * S + tx] === PAL.l)) {
        post.push([tx, ty, PAL.w]);
      }
    }

    // 銀の鉱脈が順番にきらりと光を反射
    for (const v of VEINS) {
      const dt = (f - v.t0 + N) % N;
      if (dt <= 10) {
        post.push([v.x, v.y, PAL.w]);
        if (dt >= 2 && dt <= 8) {
          post.push([v.x - 1, v.y, PAL.l]);
          post.push([v.x + 1, v.y, PAL.l]);
          post.push([v.x, v.y - 1, PAL.l]);
          post.push([v.x, v.y + 1, PAL.l]);
        }
        if (dt >= 4 && dt <= 6) {
          post.push([v.x - 1, v.y - 1, PAL.q]);
          post.push([v.x + 1, v.y + 1, PAL.q]);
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
return mat_silver_ore_8bit;
},
function(){
const mat_red_brick_stack_8bit = (() => {
  const S = 24, N = 48;
  const K = "#291214";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#6e221b",
    b: "#9e3528",
    c: "#c94d38",
    d: "#e87252",
    h: "#ffa382",
    w: "#ffe8bd"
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

  // 角の立ったレンガ3つ（上段1つ＋下段左右に互い違い2つ）
  const BRICKS = [
    "....hhhhhhhhhh....",
    "....hddddddddb....",
    "....hddddddddba...",
    "....cccccccccbaa..",
    "....bbbbbbbbbbaa..",
    "....KKKKKKKKKKaa..",
    "hhhhhhKKhhhhhhha..",
    "hdddddbKhdddddbba.",
    "hdddddbKhdddddbba.",
    "ccccccbKccccccbba.",
    "bbbbbbbaabbbbbbaa.",
    ".aaaaaaa.aaaaaaa.."
  ];

  const SPARKS = [
    { x: 10, y: 6, t0: 2 },
    { x: 5, y: 12, t0: 18 },
    { x: 17, y: 12, t0: 34 }
  ];

  function scene(f) {
    paint(3, 6, BRICKS);

    // レンガの焼き穴・質感ドット
    px(10, 7, PAL.a); px(12, 7, PAL.a); px(14, 7, PAL.a);
    px(5, 13, PAL.a); px(14, 13, PAL.a);

    // 温かな斜めの光沢がレンガ面を滑る
    const sw = (f % 36) - 3;
    if (sw >= 0 && sw <= 20) {
      for (let y = 6; y <= 17; y++) {
        const tx = 3 + sw - Math.floor((y - 6) * 0.4);
        if (tx >= 3 && tx <= 20) {
          const cur = g[y * S + tx];
          if (cur === PAL.d || cur === PAL.h) px(tx, y, PAL.w);
          else if (cur === PAL.c) px(tx, y, PAL.h);
        }
      }
    }

    for (const sp of SPARKS) {
      const dt = (f - sp.t0 + N) % N;
      if (dt <= 8) {
        post.push([sp.x, sp.y, PAL.w]);
        if (dt >= 2 && dt <= 6) {
          post.push([sp.x - 1, sp.y, PAL.h]);
          post.push([sp.x + 1, sp.y, PAL.h]);
          post.push([sp.x, sp.y - 1, PAL.h]);
          post.push([sp.x, sp.y + 1, PAL.h]);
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
return mat_red_brick_stack_8bit;
},
function(){
const mat_white_cloth_roll_8bit = (() => {
  const S = 24, N = 48;
  const K = "#222036";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#8696b8",
    b: "#b8c6de",
    c: "#e6edf7",
    w: "#ffffff",
    x: "#613318",
    y: "#a15a2a",
    z: "#d98e4c"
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

  const ROLL = [
    "...wwwwwwwwwwcc...",
    "..wwwwwwwwwwwccb..",
    ".zywwwwwwwwwwwcbb.",
    "zxyKwwwwwwwwwwcbab",
    "zxyKccccccccccbaba",
    ".xxbbbbbbbbbbbaba.",
    "..aaaaaaaaaaaaa..."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const sway = Math.sin(ph);

    // 垂れた白い布端がそよ風にふわりと揺れる
    for (let j = 0; j < 9; j++) {
      const dx = Math.round(sway * (j >= 6 ? 1.25 : j >= 3 ? 0.65 : 0.15));
      const y = 11 + j;
      for (let i = 0; i < 11; i++) {
        const x = 6 + i + dx;
        let col = PAL.c;
        if (i === 0 || i === 1) col = PAL.w;
        else if (i === 9) col = PAL.b;
        else if (i === 10) col = PAL.a;
        else if (j === 0) col = PAL.a;
        else if (j === 7) col = PAL.b;
        else if (j === 8) col = PAL.a;
        // 風で布のひだ光沢がゆっくり横へ流れる
        const fold = Math.round(Math.sin(ph - j * 0.45) * 2.5) + 5;
        if (i === fold || i === fold + 1) col = PAL.w;
        else if (i === fold + 2) col = PAL.b;
        px(x, y, col);
      }
      if (j === 6) {
        for (let i = 1; i <= 9; i++) {
          if (i % 2 === 1) px(6 + i + dx, y, PAL.b);
        }
      }
    }

    paint(3, 4, ROLL);
    // 右端の木芯を左端と揃えてバランスよく表示
    px(19, 6, PAL.z); px(20, 6, PAL.y);
    px(19, 7, PAL.y); px(20, 7, PAL.x);
    px(19, 8, PAL.x);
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
return mat_white_cloth_roll_8bit;
},
function(){
const mat_rope_yarn_blue_8bit = (() => {
  const S = 24, N = 48;
  const K = "#142240";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#194485",
    b: "#2174c7",
    c: "#47a6f0",
    l: "#91d8ff",
    w: "#e8f8ff"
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

  // くっきり巻かれた太めの糸束が見える丸い毛糸玉
  const BALL_A = [
    "....llcccbb...",
    "..llwccaabbb..",
    ".lwlcaallcbbb.",
    ".lcabllwccabba",
    "lcbblccablccba",
    "ccaacbbacccbba",
    "bcbbacccabcbba",
    "bbbaaccbbacbba",
    ".bbbaacccabaa.",
    ".abbbaaccabaa.",
    "..aabbbabbaaa.",
    "....aaaaaaa..."
  ];

  const BALL_B = [
    "....llcccbb...",
    "..lwccaabbbb..",
    ".lwlcabllcbbb.",
    ".lcabllwccabba",
    "lcabllccblccba",
    "ccaacbbacccbba",
    "bcbbacbbacbbaa",
    "bbbaccbbacbbaa",
    ".bbbaacccabaa.",
    ".aabbaaccabaa.",
    "..aabbbabbaaa.",
    "....aaaaaaa..."
  ];

  function scene(f) {
    const a = f / N * Math.PI * 2;
    const rock = Math.sin(a);
    const ox = Math.round(rock * 0.6); // 0..1 shifts -> wait: -1..1 so clamp tail <= 20
    const oy = Math.abs(Math.sin(a * 2)) > 0.78 ? 0 : 1;

    // くるんと伸びた毛糸の端（全体幅を20px以内に収める）
    const wy1 = Math.round(Math.sin(a * 2 - 0.8) * 0.85);
    const wy2 = Math.round(Math.sin(a * 2 - 1.5) * 1.1);
    const bx = Math.min(1, Math.max(-1, ox));
    const tail = [
      [15 + bx, 15 + oy, PAL.b],
      [16 + bx, 16 + oy, PAL.c],
      [17 + bx, 16 + oy + (wy1 > 0 ? 1 : 0), PAL.c],
      [18 + bx, 15 + oy + wy1, PAL.l],
      [18 + bx, 14 + oy + wy2, PAL.w]
    ];
    for (const [tx, ty, col] of tail) {
      if (tx <= 19) px(tx, ty, col);
    }

    // ベース毛糸玉（中心を少し左寄りに配置し、尻尾を含めて幅<=20px）
    paint(4 + bx, 5 + oy, rock > 0 ? BALL_B : BALL_A);
    px(8 + bx, 7 + oy, PAL.w);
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
return mat_rope_yarn_blue_8bit;
}
]);
