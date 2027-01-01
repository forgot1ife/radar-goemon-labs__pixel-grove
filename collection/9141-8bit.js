window.pixelBatch("9141-8bit",[
function(){
const char_black_mage_8bit = (() => {
  // 黒魔道士 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b132b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#21469c", B: "#376ee0", h: "#68a3ff", d: "#162c63",
    g: "#f4b929", G: "#ffe570",
    f: "#1a1122", e: "#ffdf33", E: "#ffffaa",
    w: "#9c5c2e", W: "#d0884a",
    p: "#7f29cf", P: "#bf66ff", q: "#f2bdff", u: "#fff8ff",
    t: "#5c3620", s: "#3c54a8"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) {
    fx.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const hat = [
    ".......BBh..",
    "......BBBB..",
    "....BBBBh...",
    "...BBBhhB...",
    "..bBBBhBBb..",
    "..bBBBBBBb..",
    "..ggggGGgg..",
    "bbbbBBBBbbbb",
    ".ddddbbdddd."
  ];
  const body = [
    "..ffffffff..",
    "..f.ffff.f..",
    "..ffffffff..",
    "...gggggg...",
    "..bBBBBBBb..",
    ".bBBgGGgBBb.",
    ".bBBBBBBBBb.",
    ".dbBBbBBbbd.",
    ".dggggggggd.",
    "..ttt..ttt.."
  ];
  const orbA = [".PP.", "Pqqu", "PqqP", ".pP."];
  const orbB = [".qq.", "quuP", "PqqP", ".PP."];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.55 ? -1 : 0;
    const tipShift = Math.round(Math.sin(f * Math.PI / 24) * 0.7);
    const staffBob = Math.sin((f + 8) * Math.PI / 12) > 0.6 ? -1 : 0;

    // 杖の柄と先端の紫オーブ
    for (let j = 0; j < 11; j++) px(4, 10 + j + staffBob, j % 3 === 0 ? P.W : P.w);
    px(3, 9 + staffBob, P.g); px(4, 9 + staffBob, P.G); px(5, 9 + staffBob, P.g);
    draw((f % 8 < 4) ? orbA : orbB, 2, 5 + staffBob);

    // 本体とローブ
    draw(body, 7, 11 + bob);
    // 光る黄色い瞳（まばたきあり）
    const blink = f >= 34 && f <= 36;
    if (blink) {
      px(10, 12 + bob, P.e); px(14, 12 + bob, P.e);
    } else {
      px(10, 12 + bob, f % 24 < 6 ? P.E : P.e);
      px(10, 13 + bob, P.e);
      px(14, 12 + bob, f % 24 < 6 ? P.E : P.e);
      px(14, 13 + bob, P.e);
    }
    // 杖を支える袖
    px(6, 15 + bob, P.B); px(5, 15 + bob, P.h); px(5, 16 + bob, P.b);

    // つば広の三角帽（先端がわずかに揺れる）
    draw(hat, 6, 3 + bob);
    if (tipShift !== 0) {
      px(13 + tipShift, 2 + bob, P.h);
      px(14 + tipShift, 2 + bob, P.B);
    }

    // ぱちぱち弾ける紫と白の魔力スパーク
    const ang = f * Math.PI / 12;
    const sx1 = 4 + Math.cos(ang) * 2.6;
    const sy1 = 6 + staffBob + Math.sin(ang) * 2.2;
    spark(sx1, sy1, f % 4 < 2 ? P.u : P.q);
    if (f % 6 < 4) spark(2 + ((f * 3) % 5), 3 + staffBob + (f % 2), P.P);
    if (f % 12 < 5) spark(7, 4 + staffBob, P.q);

    flush();
    return canvas;
  };
})();
return char_black_mage_8bit;
},
function(){
const char_archer_girl_8bit = (() => {
  // 弓使いの少女 12fps・48コマ
  const S = 24, N = 48;
  const K = "#24161a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#8a4a24", H: "#be6c36", l: "#e09052",
    s: "#ffd6b4", S: "#e8a882",
    e: "#2b6b38", w: "#fffdf6",
    r: "#cc2e3d", R: "#ff5c65", d: "#8c1a2a",
    g: "#2c8f47", G: "#4fc463", t: "#1d5e31",
    b: "#784421", B: "#ab6631", y: "#f4c430",
    a: "#d4dce8", A: "#fff8ff", c: "#d9b98c"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "..HHHlll..",
    ".HHHHHllH.",
    "hHHHssssH.",
    "hHHsssesH.",
    ".hHsssssS.",
    "..sssssS.."
  ];
  const tunic = [
    ".gGGGg.",
    "gGGGGgg",
    "bbyBbbb",
    "tGGgGGt",
    "tt...tt",
    ".b...b.",
    "bb...bb"
  ];
  const bow = [
    "B..",
    ".B.",
    "..B",
    "..b",
    "..b",
    "..B",
    ".B.",
    "B.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const drawAmt = Math.max(0, Math.sin(f * Math.PI / 24));
    const pull = drawAmt > 0.45 ? 1 : 0;
    const bob = Math.sin(f * Math.PI / 12) > 0.65 ? -1 : 0;
    const wave = Math.sin(f * Math.PI / 8);

    // 風になびく赤いマント
    const cw = Math.round(wave * 0.8);
    px(6, 11 + bob, P.R); px(7, 11 + bob, P.r);
    px(5, 12 + bob, P.R); px(6, 12 + bob, P.r); px(7, 12 + bob, P.d);
    px(4, 13 + bob + (cw > 0 ? 0 : 1), P.R); px(5, 13 + bob, P.r); px(6, 13 + bob, P.r);
    px(3, 14 + bob + cw, P.r); px(4, 14 + bob + cw, P.r); px(5, 14 + bob, P.d);
    px(2 + (cw < 0 ? 1 : 0), 15 + bob + (cw > 0 ? 1 : 0), P.d);
    px(3, 15 + bob, P.d); px(4, 15 + bob, P.r);

    // 緑のチュニックとブーツ
    draw(tunic, 7, 12 + bob);
    // ポニーテール
    px(6, 7 + bob + (wave > 0.4 ? 1 : 0), P.h);
    px(5, 8 + bob + (wave > 0.4 ? 1 : 0), P.H);
    // 顔と髪
    draw(head, 6, 5 + bob);
    if (f >= 36 && f <= 38) px(12, 8 + bob, P.h);
    else { px(12, 8 + bob, P.e); px(12, 9 + bob, P.s); }

    // 腕と木弓
    px(13, 12 + bob, P.g); px(14, 12 + bob, P.s); px(15, 12 + bob, P.s);
    px(11 - pull, 13 + bob, P.g); px(12 - pull, 13 + bob, P.s);
    // 弓の弦（引き絞りで後退）
    const sx = 15 - pull;
    for (let j = 0; j < 8; j++) {
      const lx = (j === 0 || j === 7) ? 15 : sx;
      if (j === 3 || j === 4) px(sx, 8 + j + bob, P.c);
      else px(j === 1 || j === 6 ? 15 : lx, 8 + j + bob, P.c);
    }
    // 木の弓
    draw(bow, 15, 8 + bob);
    // 番えた矢と光る矢じり
    const ax = 12 - pull;
    px(ax, 12 + bob, P.r);
    for (let i = 1; i <= 6; i++) px(ax + i, 12 + bob, P.B);
    px(ax + 7, 12 + bob, P.a);
    px(ax + 8, 12 + bob, P.A);
    if (pull === 1 && f % 10 < 4) spark(ax + 9, 11 + bob, P.A);
    if (f % 16 < 4) spark(3, 12 + bob, P.R);

    flush();
    return canvas;
  };
})();
return char_archer_girl_8bit;
},
function(){
const char_paladin_shield_8bit = (() => {
  // 聖なる盾騎士 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1f36";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#f6f8ff", a: "#cbd5e8", d: "#7f8fad",
    b: "#3878e0", B: "#6eb6ff",
    g: "#f2b824", G: "#ffe97a", m: "#b37314",
    s: "#ffd6b4", e: "#253054", t: "#a66d2e"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const helm = [
    "...mG...",
    "..wwwa..",
    ".wwwwaa.",
    ".mGGgma.",
    ".msssma.",
    "..swws.."
  ];
  const armor = [
    ".gwwg..",
    "dwwwwd.",
    "abbBba.",
    "agmgga.",
    "aawbaa.",
    ".dw.wd.",
    "dd..dd."
  ];
  const shield = [
    "mggGggm",
    "mwwGwwm",
    "mwwGwwm",
    "mGGGGgm",
    "mwaGawm",
    ".maGam.",
    ".mwGwm.",
    "..mgm..",
    "...m..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.6 ? -1 : 0;
    const sbob = Math.sin((f + 4) * Math.PI / 12) > 0.55 ? -1 : 0;
    const pwave = Math.sin(f * Math.PI / 8) > 0 ? 0 : 1;

    // 兜の青い羽飾り
    px(4, 4 + bob + pwave, P.B);
    px(5, 3 + bob + pwave, P.B); px(5, 4 + bob, P.b);
    px(6, 3 + bob, P.b); px(6, 4 + bob, P.b);
    // 左肩と胴鎧
    draw(armor, 5, 11 + bob);
    // 兜と顔
    draw(helm, 5, 5 + bob);
    px(8, 9 + bob, P.e); px(10, 9 + bob, P.e);
    // 十字紋章の大盾
    const sx = 12, sy = 9 + sbob;
    draw(shield, sx, sy);

    // 盾を斜めに走る黄金の守護光
    const sweep = (f % 32) - 4;
    if (sweep >= 0 && sweep <= 12) {
      for (let j = 0; j < 9; j++) {
        const i = sweep - j;
        if (i >= 0 && i < 7) {
          const ch = shield[j][i];
          if (ch !== "." && ch !== "m") px(sx + i, sy + j, P.G);
        }
      }
    }
    // 盾右上のきらめき
    const st = f % 24;
    if (st >= 2 && st <= 8) {
      spark(19, 7 + sbob, P.G);
      if (st >= 4 && st <= 6) {
        spark(18, 7 + sbob, P.w); spark(20, 7 + sbob, P.w);
        spark(19, 6 + sbob, P.w); spark(19, 8 + sbob, P.w);
      }
    }
    // 小さな兜の輝き
    if (f % 20 < 4) spark(9, 3 + bob, P.G);

    flush();
    return canvas;
  };
})();
return char_paladin_shield_8bit;
},
function(){
const char_ninja_kunoichi_8bit = (() => {
  // くノ一忍者 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e1326";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#4c3270", P: "#7350a3", d: "#311e4a", h: "#9c78cc",
    r: "#d42b47", R: "#ff5c77", D: "#8f182e",
    s: "#ffd6b4", e: "#20142a",
    m: "#b8c7d9", M: "#eff5ff", g: "#68788f"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".PPPPPh.",
    "pPPPPPP.",
    "rrrrRRRr",
    "psssesep",
    "rRRRRRRr",
    ".rRRRRr."
  ];
  const torso = [
    ".pPPPp.",
    "dRRRRRd",
    ".pPPPp."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const hop = Math.abs(Math.sin(f * Math.PI / 12)) > 0.65 ? -1 : 0;
    const wave = Math.sin(f * Math.PI / 6);
    const w1 = Math.round(wave * 0.8);
    const w2 = Math.round(Math.sin(f * Math.PI / 6 - 1.1) * 1.1);

    // なびく紫のポニーテール
    px(8, 5 + hop, P.P); px(7, 4 + hop, P.h);
    px(6, 4 + hop + (w1 > 0 ? 1 : 0), P.p);
    px(5, 5 + hop + w1, P.d);

    // 風になびく赤いマフラー
    px(8, 10 + hop, P.R); px(7, 10 + hop, P.R);
    px(6, 10 + hop + w1, P.r); px(5, 10 + hop + w1, P.R);
    px(4, 11 + hop + w2, P.r); px(3, 11 + hop + w2, P.r);
    px(2, 12 + hop + w2, P.D);
    // 下の房
    px(6, 12 + hop, P.r); px(5, 12 + hop + w1, P.D);
    px(4, 13 + hop + w2, P.D);

    // 敏捷な跳躍の脚（交互に軽やか）
    const stride = hop === -1 ? 1 : 0;
    // 前脚
    px(13, 15 + hop, P.p); px(14, 16 + hop, P.P);
    px(15, 17 + hop - stride, P.p); px(14, 18 + hop - stride, P.d);
    px(15, 18 + hop - stride, P.r);
    // 後脚
    px(10, 15 + hop, P.d); px(9, 16 + hop + stride, P.p);
    px(8, 17 + hop + stride, P.d); px(7, 18 + hop + stride, P.d);
    px(8, 18 + hop + stride, P.r);

    // 胴体と頭
    draw(torso, 9, 12 + hop);
    draw(head, 8, 5 + hop);
    if (f >= 30 && f <= 31) px(13, 8 + hop, P.p);

    // 後方の小さなクナイ（バランス用）
    px(8, 13 + hop, P.s); px(7, 14 + hop, P.g); px(6, 15 + hop, P.m);

    // 前方に構えた銀のクナイ
    px(15, 12 + hop, P.p); px(16, 12 + hop, P.s);
    px(17, 11 + hop, P.g); px(18, 10 + hop, P.m);
    px(19, 9 + hop, P.M); px(18, 11 + hop, P.m);

    // キラリと光るクナイの閃光
    if (f % 16 >= 2 && f % 16 <= 6) {
      spark(20, 8 + hop, P.M);
      if (f % 16 >= 3 && f % 16 <= 5) {
        spark(19, 8 + hop, P.m); spark(21, 8 + hop, P.m);
        spark(20, 7 + hop, P.m); spark(20, 9 + hop, P.m);
      }
    }
    if (f % 12 < 3) spark(3, 10 + hop + w2, P.R);

    flush();
    return canvas;
  };
})();
return char_ninja_kunoichi_8bit;
},
function(){
const char_pirate_sailor_8bit = (() => {
  // 陽気な海賊 12fps・48コマ
  const S = 24, N = 48;
  const K = "#24161a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#cc2836", R: "#ff5560", d: "#8c1622",
    s: "#f2ba8c", S: "#cf8c62", w: "#fffcf5", e: "#26161d", m: "#a82436",
    h: "#3b2318", b: "#2c5ca8", B: "#5088e0", n: "#1e2e52",
    y: "#f7c22d", Y: "#ffec7d",
    t: "#6e3d20", T: "#9e5c30",
    i: "#b4c3d6", I: "#f2f7ff", g: "#76879e"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "..RRRrr..",
    ".RRRRRrr.",
    "rRRRRRRR.",
    "hssssssh.",
    "hsesesSh.",
    ".sswwss..",
    ".ssmmss..",
    "..ssss..."
  ];
  const body = [
    "bBBBBBBb",
    "wwwwwwww",
    "bBBBBBBb",
    "ttTYTttt",
    "nBBnnBBn",
    "nn....nn",
    "tt....tt"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.6 ? -1 : 0;
    const wave = Math.sin(f * Math.PI / 8);
    const tw = Math.round(wave * 0.8);
    const raise = Math.sin(f * Math.PI / 12) > 0.15 ? -1 : 0;

    // 潮風に揺れる赤いバンダナの端
    px(5, 6 + bob, P.R);
    px(4, 6 + bob + tw, P.r);
    px(3, 7 + bob + tw, P.d);
    px(4, 7 + bob + (tw > 0 ? 1 : 0), P.R);
    px(3, 8 + bob, P.r);

    // 胴体とボーダーシャツ・ベルト
    draw(body, 6, 12 + bob);
    // 左腕（腰の鞘へ）
    px(5, 13 + bob, P.b); px(4, 14 + bob, P.s);
    px(4, 15 + bob, P.t); px(3, 15 + bob, P.T); px(5, 16 + bob, P.t);
    // 顔とバンダナ
    draw(head, 6, 4 + bob);
    // 金のピアス
    px(6, 9 + bob, P.Y);
    if (f >= 28 && f <= 30) { px(8, 8 + bob, P.s); px(11, 8 + bob, P.s); }

    // 掲げる右腕とサーベル
    px(14, 12 + bob + raise, P.b);
    px(15, 11 + bob + raise, P.s);
    px(15, 10 + bob + raise, P.y); px(16, 11 + bob + raise, P.y);
    px(16, 9 + bob + raise, P.I); px(17, 8 + bob + raise, P.I);
    px(17, 9 + bob + raise, P.i); px(18, 7 + bob + raise, P.I);
    px(18, 8 + bob + raise, P.g); px(19, 6 + bob + raise, P.I);
    px(19, 7 + bob + raise, P.i);

    // サーベルとピアスのきらめき
    if (f % 16 >= 2 && f % 16 <= 6) {
      spark(20, 5 + bob + raise, P.I);
      if (f % 16 === 4) {
        spark(19, 5 + bob + raise, P.Y); spark(21, 5 + bob + raise, P.Y);
      }
    }
    if (f % 24 < 4) spark(5, 9 + bob, P.Y);

    flush();
    return canvas;
  };
})();
return char_pirate_sailor_8bit;
},
function(){
const char_bakery_staff_8bit = (() => {
  // パン屋の店員 12fps・48コマ
  const S = 24, N = 48;
  const K = "#291b18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    c: "#e8d2b0", C: "#fff0d6", d: "#bfa17a",
    h: "#7d4b2b", H: "#ab6d42",
    s: "#ffd6b8", S: "#eba688", p: "#ff99a4", e: "#2b1c18", m: "#a84448",
    w: "#fffcf5", a: "#8f5634", A: "#b87447", t: "#5c341f",
    b: "#d99b4e", B: "#b57430", g: "#f2ab3c", G: "#ffe08c", r: "#a85c1b"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "..CCCCc..",
    ".CCCCCcc.",
    ".dcccccd.",
    "HssssssH.",
    "hspsssps.",
    "..ssms..."
  ];
  const body = [
    ".wAAAw.",
    "wwAAAww",
    ".aAAAa.",
    ".aAtAa.",
    ".t...t.",
    ".t...t."
  ];
  const basket = [
    "bBBBBBBb",
    "BbbbbbbB",
    "bBbbbbBb",
    ".BBBBBB."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.5 ? -1 : 0;
    const bbob = Math.sin((f + 3) * Math.PI / 12) > 0.4 ? -1 : 0;
    const ktail = Math.sin(f * Math.PI / 12) > 0 ? 1 : 0;

    // 三角巾の結び目
    px(4, 7 + bob, P.c); px(3, 8 + bob + ktail, P.d);
    px(4, 8 + bob, P.d);

    // 店員の体
    draw(body, 5, 12 + bob);
    // 左手
    px(4, 14 + bob, P.w); px(4, 15 + bob, P.s);

    // 頭と笑顔（左右対称のぱっちり目）
    draw(head, 4, 6 + bob);
    if (f >= 32 && f <= 34) { px(6, 10 + bob, P.s); px(9, 10 + bob, P.s); }
    else { px(6, 10 + bob, P.e); px(9, 10 + bob, P.e); }

    // パン籠と焼き立てフランスパン
    const bx = 11, by = 11 + bbob;
    // フランスパン3本（斜め・切れ目でくっきり）
    px(bx + 1, by, P.g); px(bx + 2, by - 1, P.G); px(bx + 2, by, P.r);
    px(bx + 3, by - 2, P.g); px(bx + 4, by - 2, P.r);
    px(bx + 4, by, P.G); px(bx + 5, by - 1, P.g); px(bx + 5, by, P.r);
    px(bx + 6, by - 2, P.G);
    px(bx + 6, by + 1, P.g); px(bx + 7, by, P.G); px(bx + 8, by - 1, P.g);
    draw(basket, bx, by + 1);
    // 籠を支える手
    px(bx - 1, by + 3, P.w); px(bx, by + 3, P.s); px(bx + 1, by + 3, P.s);

    // 焼き立てパンから昇る温かな香りの光と湯気
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      const t = p / 48;
      const sy = Math.round(8 + bbob - t * 5);
      const sx = bx + 2 + k * 2 + Math.round(Math.sin(t * Math.PI * 2 + k) * 0.7);
      if (sy >= 2 && t < 0.85) spark(sx, sy, t < 0.45 ? P.G : P.C);
    }

    flush();
    return canvas;
  };
})();
return char_bakery_staff_8bit;
},
function(){
const char_florist_staff_8bit = (() => {
  // 花屋の店員 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251a1c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#7c4c2e", H: "#a86c44",
    s: "#ffd6b8", p: "#ff99a8", e: "#26181c", m: "#b54252",
    w: "#fffcf5", g: "#2c8f4c", G: "#52bd6e", d: "#1c5e31",
    y: "#f7c224", Y: "#fff078", o: "#b86b1c",
    k: "#ff5c94", r: "#f03d6e", L: "#ffafc8",
    c: "#e6cfa8", C: "#fff2d9", t: "#5e3a24"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "..HHHHh..",
    ".HGGHHHh.",
    ".HhhhhhH.",
    "hHssssshh",
    "hspsepshh",
    "h.ssms.hh",
    "h..ss..hh"
  ];
  const body = [
    ".wGGGw.",
    "wwGGGww",
    ".gGGdg.",
    ".gGggg.",
    ".ddddd.",
    ".t...t."
  ];
  const bouquet = [
    ".kL.yYy.k",
    "rkkYooYrk",
    ".g.yYy.g.",
    ".gCCCCcg.",
    "..CCCcc..",
    "..cCCc...",
    "...rr....",
    "...cC...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.55 ? -1 : 0;
    const sway = Math.round(Math.sin(f * Math.PI / 16) * 0.7);
    const fbob = Math.sin((f + 6) * Math.PI / 12) > 0.5 ? -1 : 0;

    // 店員の体
    draw(body, 4, 12 + bob);
    // 頭と緑のヘアピン
    draw(head, 3, 5 + bob);
    if (f >= 30 && f <= 32) { px(6, 9 + bob, P.s); px(9, 9 + bob, P.s); }
    else { px(6, 9 + bob, P.e); px(9, 9 + bob, P.e); }

    // チューリップとひまわりの花束
    const bx = 12 + sway, by = 8 + fbob;
    draw(bouquet, bx, by);
    // 差し出す手
    px(bx - 1, by + 5, P.w); px(bx, by + 5, P.s); px(bx + 1, by + 5, P.s);

    // ひらめく小さな花びらときらめき
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 24) % 48;
      const t = p / 48;
      const px0 = 13 + k * 6 + Math.round(Math.sin(t * Math.PI * 2 + k) * 1.4);
      const py0 = 6 - Math.round(t * 3) + (k === 1 ? 1 : 0);
      if (t < 0.75) spark(px0, py0, k === 0 ? P.L : P.Y);
    }
    if (f % 16 >= 2 && f % 16 <= 6) spark(bx + 8, by + 1, P.w);

    flush();
    return canvas;
  };
})();
return char_florist_staff_8bit;
},
function(){
const char_train_driver_8bit = (() => {
  // 電車の運転士 12fps・48コマ
  const S = 24, N = 48;
  const K = "#161a2c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    n: "#203670", N: "#3556a8", h: "#5e86e6", d: "#16244a",
    g: "#f2c02c", G: "#ffe97a",
    s: "#ffd6b8", e: "#1d2238", m: "#a85c52",
    t: "#2a2024", w: "#fffdf8", a: "#d4dced", r: "#cc2d3d"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cap = [
    ".NNhhhNN.",
    "NNNgggNNN",
    "ddddGGddd",
    ".ddddddd."
  ];
  const face = [
    "tsssssst",
    "tsesess.",
    ".ssmmss.",
    "..ssss.."
  ];
  const body = [
    ".NwrrwN.",
    "NNNgNNNN",
    "NNNgNNNN",
    "dddddddd",
    ".nN..Nn.",
    ".dd..dd.",
    ".tt..tt."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.65 ? -1 : 0;
    const snap = Math.sin(f * Math.PI / 24);
    const ext = snap > 0.2 ? 1 : 0;

    // 胴体と制服
    draw(body, 5, 12 + bob);
    // 左腕（脇でしっかり構え）
    px(4, 13 + bob, P.n); px(4, 14 + bob, P.n); px(4, 15 + bob, P.w);

    // 顔と制帽
    draw(face, 5, 8 + bob);
    draw(cap, 4, 4 + bob);
    if (f >= 34 && f <= 36) { px(7, 9 + bob, P.s); px(10, 9 + bob, P.s); }

    // 制帽のつや光がすっと走る
    const shine = (f % 36) - 2;
    if (shine >= 0 && shine <= 5) {
      px(5 + shine, 4 + bob, P.w);
    }

    // 右腕と白手袋の前方指差し確認
    px(13, 12 + bob, P.N); px(14, 12 + bob, P.N);
    px(15, 12 + bob, P.g);
    px(16 + ext, 11 + bob, P.w);
    px(16 + ext, 12 + bob, P.w);
    px(17 + ext, 12 + bob, P.a);
    px(18 + ext, 12 + bob, P.w);
    px(19 + ext, 12 + bob, P.w);

    // 指差し先のきらめき
    if (ext === 1 && f % 14 >= 2 && f % 14 <= 7) {
      spark(20 + ext, 10 + bob, P.G);
      if (f % 14 === 4) {
        spark(19 + ext, 10 + bob, P.w); spark(21 + ext, 10 + bob, P.w);
        spark(20 + ext, 9 + bob, P.w); spark(20 + ext, 11 + bob, P.w);
      }
    }
    if (f % 20 < 4) spark(8, 3 + bob, P.G);

    flush();
    return canvas;
  };
})();
return char_train_driver_8bit;
},
function(){
const char_lifeguard_beach_8bit = (() => {
  // 海の監視員 12fps・48コマ
  const S = 24, N = 48;
  const K = "#26181a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#6e4226", H: "#9c6239",
    s: "#cf8f63", S: "#a86b44", e: "#20161d", w: "#fffdf8", m: "#a8323e",
    g: "#202636", G: "#5b6d8c",
    r: "#d92b3a", R: "#ff5c66", d: "#961a28",
    b: "#265cb0", B: "#4a8ce0",
    o: "#f06824", O: "#ff9b42", q: "#bd3e15",
    i: "#d8e3f2", I: "#ffffff"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".hHHHHh.",
    "HggGGggH",
    "hHHHHHHh",
    "hssssssh",
    "hsesessh",
    ".sswwss.",
    "..ssss.."
  ];
  const shirt = [
    ".rRwRrw.",
    "rRRwiRRr",
    "rRRiIRRr",
    "dRRRRRRd",
    "bBBBBBBb",
    "bb....bb"
  ];
  const tube = [
    ".OO.",
    "OqqO",
    "OOoO",
    "OqqO",
    "OOoO",
    "OqqO",
    ".oo."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const phase = f % 24;
    const stepL = phase < 12 ? -1 : 0;
    const stepR = phase >= 12 ? -1 : 0;
    const bob = (phase % 12 < 5) ? -1 : 0;

    // 力強い足踏み（左右交互・高さもしっかり確保）
    px(7, 17 + bob + stepL, P.s); px(8, 17 + bob + stepL, P.S);
    px(7, 18 + bob + stepL, P.s); px(8, 18 + bob + stepL, P.S);
    px(7, 19 + bob + stepL, P.S); px(8, 19 + bob + stepL, P.S);
    px(11, 17 + bob + stepR, P.s); px(12, 17 + bob + stepR, P.S);
    px(11, 18 + bob + stepR, P.s); px(12, 18 + bob + stepR, P.S);
    px(11, 19 + bob + stepR, P.S); px(12, 19 + bob + stepR, P.S);

    // 左腕
    px(5, 11 + bob, P.R); px(4, 12 + bob, P.s); px(4, 13 + bob, P.s);
    // 赤Tシャツ・ホイッスル・海パン
    draw(shirt, 6, 11 + bob);
    // 頭とサングラス
    draw(head, 6, 4 + bob);
    if (f >= 32 && f <= 34) { px(8, 8 + bob, P.s); px(11, 8 + bob, P.s); }

    // オレンジのレスキューチューブ
    const tb = (phase % 12 < 6) ? -1 : 0;
    draw(tube, 15, 10 + tb);
    // チューブを支える右腕
    px(14, 12 + bob, P.R); px(14, 13 + bob, P.s);

    // ホイッスルがきらりと光る
    if (f % 16 >= 2 && f % 16 <= 6) {
      spark(10, 12 + bob, P.I);
      if (f % 16 === 4) {
        spark(9, 12 + bob, P.i); spark(11, 12 + bob, P.i);
        spark(10, 11 + bob, P.i); spark(10, 13 + bob, P.i);
      }
    }
    if (f % 20 < 4) spark(18, 8 + tb, P.O);

    flush();
    return canvas;
  };
})();
return char_lifeguard_beach_8bit;
},
function(){
const char_baseball_batter_8bit = (() => {
  // 野球の打者 12fps・48コマ
  const S = 24, N = 48;
  const K = "#181e30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#2454b0", B: "#4580e8", h: "#85b5ff", d: "#1a3875",
    w: "#f6f8ff", a: "#ccd6ea",
    r: "#d92e3d",
    s: "#ffd6b8", e: "#1d2236",
    o: "#a8622a", O: "#db9348", l: "#f2c27c"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const helm = [
    "..BBhh..",
    ".BBBBBB.",
    "bBBBBBB.",
    "dBBBBBBB",
    "BBssses.",
    ".Bsssss."
  ];
  const body = [
    "wBwwBww",
    "wBwwBww",
    "bbbbbbb",
    "wBw.wBw",
    "wBw.wBw",
    "dd...dd",
    "ww...ww"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const cyc = f * Math.PI / 12;
    const wt = Math.round(Math.sin(cyc) * 1.1);
    const bob = Math.sin(cyc + 0.5) > 0.45 ? -1 : 0;
    const step = (f % 24 >= 12) ? 1 : 0;

    // タイミングを取る木製バット（肩の上でゆらゆら）
    const bx = 4 + (wt < 0 ? 1 : 0);
    const by = 4 + (wt > 0 ? -1 : 0) + bob;
    px(bx, by, P.l); px(bx + 1, by, P.O);
    px(bx, by + 1, P.O); px(bx + 1, by + 1, P.o);
    px(5, 6 + bob, P.O); px(6, 6 + bob, P.o);
    px(6, 7 + bob, P.O); px(7, 7 + bob, P.o);
    px(7, 8 + bob, P.O); px(8, 8 + bob, P.o);
    px(8, 9 + bob, P.O); px(9, 9 + bob, P.o);

    // 青白ストライプのユニフォームとスパイク
    draw(body, 9, 12 + bob);
    // 左足の踏み込みタイミング調整
    if (step) {
      px(10, 18 + bob, P.a);
    }

    // ヘルメットと顔
    draw(helm, 9, 5 + bob);
    // 右向きつば
    px(16, 8 + bob, P.d); px(17, 8 + bob, P.b); px(18, 8 + bob, P.d);
    px(14, 9 + bob, P.e);

    // バットを握る赤い袖と両手
    px(8, 12 + bob, P.r);
    px(9, 11 + bob, P.s);
    px(10, 11 + bob, P.w);
    px(10, 10 + bob, P.o);

    // ヘルメットとバット先の小さな輝き
    if (f % 16 >= 1 && f % 16 <= 6) spark(14, 3 + bob, P.w);
    if (f % 24 >= 8 && f % 24 <= 14) spark(bx - 1, by, P.l);
    if (f % 24 >= 16 && f % 24 <= 21) spark(19, 7 + bob, P.w);

    flush();
    return canvas;
  };
})();
return char_baseball_batter_8bit;
}
]);
