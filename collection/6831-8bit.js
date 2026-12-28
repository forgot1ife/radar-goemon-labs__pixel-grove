window.pixelBatch("6831-8bit",[
function(){
const stone_herb_greenhouse_8bit = (() => {
  // ガラス屋根の小さな石造り温室 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#f5f8fc", F: "#cdd8e3", f: "#8c9eb0",
    B: "#ccebfa", b: "#84bee0", a: "#5891b5",
    L: "#7cd450", l: "#3e8f3a", d: "#1f542c",
    P: "#bf5d3b", r: "#eb4455", Y: "#ffe042",
    T: "#b0a6b5", t: "#7c7382", s: "#56505e", m: "#3c3742",
    G: "#e8b84a"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.sin(a) > 0.4 ? 1 : 0;
    const sheen = -4 + Math.floor((f / N) * 28);

    // 3/4アングルのガラス屋根と落ち着いた白い木格子
    art(3, 4, [
      ".....FFFFFFFFf...",
      "....WbBFWbbFWbf..",
      "...WbBBFWbbFWbbf.",
      "..WbBBBFWbbFWbbFf",
      ".WbBLlBFWbbFWbbFf",
      "FbBBBBBFWbbFWbbFf",
      "FFFFFFFFFFffffFFF",
      "FblLFWbbFWlLFWblf",
      "FllLWbBBFWllLWllf",
      "FPPPWbBBFWPPPWPPf",
      "FFFFFFffWWffFFFFf",
      "FllLWbBBWWlLFWllf",
      "FPPPWbGPWWPPPWmmf",
      "TtmTTWFFWTmTTmtts",
      "sTTmTWffWsTTmttsm",
      "mTTtsWFFWmttsmts.",
      "TTTTTTTTmTTTTs..."
    ], pal);

    // 右奥の石垣と足元の小さな草むら
    px(18, 17, pal.t); px(19, 17, pal.m);
    px(17, 18, pal.s); px(18, 18, pal.m);
    px(17, 19, pal.m);
    px(3, 20, pal.l); px(4, 20, pal.L);
    px(19, 18, pal.l);

    // 棟の中央の小さな明るいピーク飾り
    px(10, 3, pal.W); px(11, 3, pal.F);

    // 窓越しに揺れるハーブと小さな花
    px(6 + sway, 11, pal.L);
    px(14 + sway, 11, pal.r);
    px(15, 11, pal.Y);
    px(17 - sway, 11, pal.r);
    px(13, 15, pal.L);
    px(5, 15, pal.L);
    px(10, 14, pal.l);

    // 屋根と壁のガラス面を滑る斜めハイライト
    for (let y = 5; y <= 14; y++) {
      const gx = sheen - Math.floor((y - 5) * 0.65);
      if (gx >= 4 && gx <= 18) {
        const cur = g[y * S + gx];
        if (cur === pal.b || cur === pal.B) px(gx, y, pal.W);
      }
    }

    // 屋根の陽光きらめき
    const sk = (f + 6) % N;
    if (sk < 12) {
      dot(12, 3, sk >= 2 && sk <= 7 ? pal.W : pal.Y);
      if (sk >= 3 && sk <= 6) {
        dot(11, 3, pal.Y); dot(13, 3, pal.Y);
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
return stone_herb_greenhouse_8bit;
},
function(){
const winged_silver_buckler_8bit = (() => {
  // 銀翼模様の軽量ナイトヘルム 12fps・36コマ（右向き3/4）
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#f8fcff", S: "#d4e4f5", s: "#94abc9", d: "#586b8a", D: "#38445c",
    F: "#edf3fc", f: "#b1c2db",
    G: "#f5cc51", g: "#b57822",
    V: "#191321", C: "#78e6ff"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const bob = Math.sin(a) > 0.45 ? 0 : 1;
    const flutter = Math.sin(a) > 0.2 ? 0 : 1;

    // 右奥に覗く銀翼
    art(14, 4 + bob + flutter, [
      "..WF",
      ".WFf",
      "ff.."
    ], pal);

    // 銀色の丸い兜本体と右向きバイザー
    art(6, 4 + bob, [
      "....WWWSSS...",
      "...WWSSSSss..",
      "..WWSSsssdd..",
      "..WWSSsssdd..",
      "..WSSssGGdd..",
      ".WWSSGGGGGG..",
      ".WSSVVVVVVVV.",
      ".WSSssSSSSSWW",
      ".WsdgSSVSVSW.",
      "..sddsssssDD.",
      "..ssDssVVVDs.",
      "..sGGGGGGgg..",
      "...ssssssDD.."
    ], pal);

    // 額の金リベットとバイザー先端の鋭い艶
    px(10, 8 + bob, pal.G);
    px(13, 8 + bob, pal.G);
    px(18, 12 + bob, pal.W);
    px(19, 12 + bob, pal.S);

    // 左側面の凛々しい白い翼飾り
    art(2, 4 + bob + flutter, [
      "...WF...",
      "..WFf...",
      ".WFFf...",
      "WFFff...",
      "FFfff...",
      ".fFFf...",
      "..ffGG..",
      "...fGg.."
    ], pal);
    px(7, 11 + bob, pal.G);
    px(8, 11 + bob, pal.W);
    px(7, 12 + bob, pal.g);

    // 兜とバイザーを走る金属の光沢スイープ
    const sweep = Math.floor((f / N) * 18) + 4;
    for (let y = 5 + bob; y <= 14 + bob; y++) {
      const gx = sweep - Math.floor((y - 5) * 0.55);
      if (gx >= 8 && gx <= 18) {
        const cur = g[y * S + gx];
        if (cur === pal.S || cur === pal.s || cur === pal.d) px(gx, y, pal.W);
      }
    }

    // バイザー先の煌めき（すっきり水色クロス）
    if (f >= 6 && f <= 20) {
      const sx = 19, sy = 10 + bob;
      dot(sx, sy, pal.W);
      if (f >= 9 && f <= 16) {
        dot(sx - 1, sy, pal.C); dot(sx + 1, sy, pal.C);
        dot(sx, sy - 1, pal.C); dot(sx, sy + 1, pal.C);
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
return winged_silver_buckler_8bit;
},
function(){
const wooden_loom_shuttle_8bit = (() => {
  // 赤い糸が巻かれた機織りシャトル 12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#fff8eb", H: "#f5c57f", M: "#c77438", m: "#8f4521", d: "#471e12",
    S: "#e0ebf7", s: "#7c8ea8",
    B: "#f2c155",
    P: "#ffa094", R: "#e8383c", r: "#9e1628"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const gx = Math.round(Math.sin(a) * 1.0);
    const gy = Math.sin(a * 2) > 0.45 ? 0 : 1;
    const cx = 11.5 + gx, cy = 8.5 + gy;
    const gleam = Math.floor((f / N) * 16) - 8;

    // 流れる赤い織り糸（下へ優雅なS字カーブ、y<=20に厳守）
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const tx = cx - 1.5 - Math.sin(t * Math.PI * 1.5) * 4.2 + t * 5.8 - gx * t * 0.5;
      const ty = Math.min(20, cy + 3.0 + t * 7.8 + Math.sin(t * Math.PI * 2 - a) * 0.8);
      px(tx, ty, i % 3 === 0 ? pal.P : t > 0.7 ? pal.r : pal.R);
    }

    // 船型木製シャトル本体（両端に銀の穂先）
    const tilt = -0.15;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const halfL = 8.2, maxW = 3.5;
    for (let lx = -Math.ceil(halfL); lx <= Math.ceil(halfL); lx++) {
      const u = Math.abs(lx) / halfL;
      if (u > 1) continue;
      const hw = maxW * Math.sqrt(Math.max(0, 1 - u * u));
      for (let ly = -Math.ceil(hw); ly <= Math.ceil(hw); ly++) {
        if (Math.abs(ly) > hw) continue;
        const x = cx + lx * ct - ly * st;
        const y = cy + lx * st + ly * ct;
        if (Math.abs(lx) < 4.7 && Math.abs(ly) < 2.2) {
          px(x, y, pal.d);
        } else if (Math.abs(lx) > halfL - 2.2) {
          px(x, y, ly < 0 ? pal.S : pal.s);
        } else if (Math.abs(lx - gleam) <= 1 && ly < -1) {
          px(x, y, pal.W);
        } else if (ly <= -hw * 0.4) {
          px(x, y, pal.H);
        } else if (ly >= hw * 0.4) {
          px(x, y, pal.m);
        } else {
          px(x, y, pal.M);
        }
      }
    }
    px(cx - 2, cy + 3, pal.B);

    // 高コントラストな赤い糸巻きボビン
    const roll = Math.round(f / 6) % 2;
    for (let lx = -3.8; lx <= 3.8; lx += 0.8) {
      const u = Math.abs(lx) / 4.0;
      const hw = 1.9 * (0.6 + 0.4 * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let ly = -Math.ceil(hw); ly <= Math.ceil(hw); ly++) {
        if (Math.abs(ly) > hw) continue;
        const x = cx + lx * ct - ly * st;
        const y = cy + lx * st + ly * ct;
        const ridge = (Math.abs(Math.round(lx) + roll) % 2 === 0);
        if (ly < 0) px(x, y, ridge ? pal.P : pal.R);
        else px(x, y, ridge ? pal.R : pal.r);
      }
    }
    px(cx - 4, cy + 1, pal.B);
    px(cx + 4, cy - 1, pal.B);

    // すっと滑るスピード線
    const vel = Math.cos(a);
    if (Math.abs(vel) > 0.45) {
      const side = vel > 0 ? 2 : 21;
      dot(side, cy - 1, pal.m);
      dot(side, cy + 1, pal.M);
    }
    // 穂先のきらめき
    if (f % 36 < 9) {
      dot(Math.min(20, cx + 7), Math.max(3, cy - 3), pal.W);
      dot(Math.min(21, cx + 7), Math.max(2, cy - 4), pal.B);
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
return wooden_loom_shuttle_8bit;
},
function(){
const ink_bottle_gremlin_8bit = (() => {
  // 青いインク瓶から出る小悪魔魔物 12fps・36コマ
  const S = 24, N = 36;
  const K = "#1b1429";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    I: "#4e7dd6", i: "#2c4b9e", d: "#1b2963", H: "#8ec4ff",
    V: "#8694e0", v: "#4e56ab",
    E: "#ffae24", e: "#fff275", W: "#ffffff",
    G: "#a8d2f2", g: "#5e87b8", L: "#f0e3c7", l: "#c7b18c",
    B: "#ebb746", b: "#a36f22", C: "#cc8647", c: "#8a5026"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(a));
    const hop = bounce > 0.55 ? 1 : 0;
    const flap = Math.sin(a * 4) > 0 ? 0 : 1;
    const blink = f === 18 || f === 19;

    // 瓶の横に転がるコルク栓
    art(17, 17, [
      ".C.",
      "CCc",
      "ccc"
    ], pal);

    // 瓶から飛び出す小悪魔魔物（角と中央の雫をくっきり分離）
    const gx = 7, gy = 3 - hop;
    art(gx, gy, [
      ".H..H..i.",
      "II..I..dd",
      ".HHIIIIi.",
      ".HIIIIii.",
      ".IEiIiEi.",
      "..IiiiIi.",
      "..dWWWWd.",
      "..IIIIi..",
      "...iIi..."
    ], pal);
    if (blink) {
      px(gx + 2, gy + 4, pal.e); px(gx + 3, gy + 4, pal.e);
      px(gx + 6, gy + 4, pal.e); px(gx + 7, gy + 4, pal.e);
    } else {
      px(gx + 2, gy + 4, pal.E); px(gx + 3, gy + 4, pal.e);
      px(gx + 6, gy + 4, pal.e); px(gx + 7, gy + 4, pal.E);
    }
    px(gx + 4, gy + 6, pal.d); px(gx + 5, gy + 6, pal.d);
    px(gx + 3, gy + 6, pal.W); px(gx + 6, gy + 6, pal.W);

    // 左右のコウモリ羽（明るめの藍紫で視認性アップ）
    art(3, 6 - hop + flap, [
      "V..V",
      "VVv.",
      ".vv."
    ], pal);
    art(16, 6 - hop + flap, [
      "V..V",
      ".vVV",
      ".vv."
    ], pal);

    // ガラスのインク瓶と真鍮口金
    art(5, 11, [
      "..GGGGGGG..",
      "..BBBBbbb..",
      ".GWGGgggGG.",
      "GWGGIIiiGGg",
      "GWGIIIIiiiG",
      "GWGILLLLLiG",
      "GGIILLiLLiG",
      "gIIIillliiG",
      ".gdddddddg.",
      "..GGGGggg.."
    ], pal);
    // 垂れるインクしずく＆液面のゆらぎ
    px(13, 13 + hop, pal.I);
    px(13, 14 + hop, pal.H);
    const slosh = Math.sin(a * 2) > 0 ? 1 : 0;
    px(9 + slosh, 14, pal.H);
    px(11 - slosh, 14, pal.I);

    // 飛び散る青いインク滴（すっきり小粒）
    const t1 = (f % N) / N;
    const t2 = ((f + 18) % N) / N;
    if (t1 < 0.72) {
      const dx = 4 - Math.round(t1 * 1.4);
      const dy = 12 - Math.round(Math.sin(t1 / 0.72 * Math.PI) * 3.5);
      dot(dx, dy, pal.i);
      if (dy - 1 >= 2) dot(dx, dy - 1, pal.H);
    }
    if (t2 < 0.72) {
      const dx = 19 + Math.round(t2 * 1.4);
      const dy = 12 - Math.round(Math.sin(t2 / 0.72 * Math.PI) * 3.5);
      dot(dx, dy, pal.i);
      if (dy - 1 >= 2) dot(dx, dy - 1, pal.I);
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
return ink_bottle_gremlin_8bit;
},
function(){
const clockmaker_loupe_elder_8bit = (() => {
  // 片眼鏡の優しい老時計職人 12fps・48コマ（正面やや右向き）
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    B: "#a86a3e", b: "#784426", d: "#4a2818",
    G: "#f7ce45", g: "#c7861f", Y: "#fff29c",
    L: "#8be0fa", l: "#3b8ab8", W: "#ffffff",
    H: "#f5f8ff", h: "#c4d0e0", a: "#98a6bd",
    S: "#ffe0c9", s: "#f0b291", r: "#f08e88",
    T: "#3e8591", t: "#1d4c59", C: "#ebe1cf",
    E: "#251728"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const bob = Math.sin(a * 2) > 0.45 ? 0 : 1;
    const blink = f >= 20 && f <= 23;
    const rot = Math.floor(f / 6) % 2;

    // 優しい老時計職人の帽子・ルーペ・顔・白い髭・エプロン
    art(3, 3 + bob, [
      "...BBBBBBb..",
      "..BBBBbGGGb.",
      ".bbbbbGLWGG.",
      ".dBBbbGlLGG.",
      ".hWWHHWWWWH.",
      ".hSSSEsSEsh.",
      ".aSrSSssSrS.",
      ".aHHWWsWWHh.",
      "..hHHWWWWWa.",
      "..hHHWWWWa..",
      ".CTTBBbbBTT.",
      "CTttBBBBbttC",
      ".CttbGGbbtC.",
      "..ttBBBBbt..",
      "..ttBBBBbt..",
      "..dd....dd..",
      "..bB....bB.."
    ], pal);

    // はっきり見える優しい目と白い眉
    px(7, 7 + bob, pal.W); px(8, 7 + bob, pal.W);
    px(11, 7 + bob, pal.W); px(12, 7 + bob, pal.W);
    if (blink) {
      px(8, 8 + bob, pal.E); px(9, 8 + bob, pal.E);
      px(11, 8 + bob, pal.E); px(12, 8 + bob, pal.E);
    } else {
      px(8, 8 + bob, pal.E);
      px(11, 8 + bob, pal.E); px(12, 8 + bob, pal.E);
    }
    px(10, 9 + bob, pal.S);
    px(3, 14 + bob, pal.C);
    px(4, 15 + bob, pal.C);
    px(14, 15 + bob, pal.C);
    px(15, 16 + bob, pal.S);
    px(16, 16 + bob, pal.s);

    // 掲げる黄金の懐中時計歯車（回転アニメーション）
    const gx = 15, gy = 11 + bob;
    if (rot === 0) {
      art(gx, gy, [
        "..G...",
        ".GYGg.",
        "GYgYGg",
        ".gGGg.",
        "..gg.."
      ], pal);
    } else {
      art(gx, gy, [
        ".G..G.",
        ".GYGg.",
        ".GgYG.",
        ".gGGg.",
        ".g..g."
      ], pal);
    }
    px(gx + 2, gy + 2, pal.d);

    // 歯車とルーペに交互に光るきらめき
    const sk = f % N;
    if (sk < 10) {
      const sx = 20, sy = 10 + bob;
      dot(sx, sy, sk >= 2 && sk <= 6 ? pal.W : pal.G);
      if (sk >= 3 && sk <= 5) {
        dot(sx - 1, sy, pal.Y); dot(sx + 1, sy, pal.Y);
        dot(sx, sy - 1, pal.Y); dot(sx, sy + 1, pal.Y);
      }
    } else if (sk >= 24 && sk < 34) {
      dot(12, 4 + bob, pal.W);
      dot(11, 5 + bob, pal.L);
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
return clockmaker_loupe_elder_8bit;
},
function(){
const filter_funnel_sort_ui_8bit = (() => {
  // 粒を仕分ける青いフィルターUI 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d1a33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", L: "#b8e6ff", B: "#57b2ff", b: "#2d74cf", d: "#1c428c", I: "#122147",
    i: "#1b336b", l: "#87d3ff", C: "#5ce4ff", c: "#2196bd", Y: "#ffda42"
  };

  const beads = [
    [-5, 0, "#f54965", "#ffb0bd"],
    [-2, 12, "#ffca2c", "#fff3a6"],
    [2, 24, "#36cf7f", "#b8ffda"],
    [5, 36, "#b257db", "#ecc2ff"]
  ];

  function scene(f) {
    const pulse = Math.sin((f / N) * Math.PI * 8) > 0.7 ? 1 : 0;
    const bob = pulse;

    // 漏斗に吸い込まれる丸く艶やかなカラフル粒（2x2ドットでくっきり）
    for (const [sxOff, delay, col, hi] of beads) {
      const t = ((f - delay) % N + N) % N / N;
      if (t > 0.62) continue;
      const u = t / 0.62;
      const bx = 11 + Math.round(sxOff * (1 - u * u * 0.65));
      const by = 2 + Math.round(u * 4.4);
      if (by <= 6) {
        px(bx, by, hi); px(bx + 1, by, col);
        px(bx, by + 1, col); px(bx + 1, by + 1, col);
      }
    }

    // 丸みのある青いフィルター漏斗本体
    art(4, 7 + bob, [
      "..LLLLBBBBBBBBbb..",
      ".LBBIIIIIIIIIIIBb.",
      "LBBIIIIIiiiIIIIIBb",
      ".LBBBbbbbbbbbbbbd.",
      "..LWBBBBBBbbbbbdd.",
      "...LWWBBBBbbbbdd..",
      "....LWBBBbbbddd...",
      ".....LWBBbbddd....",
      "......LWBbbdd.....",
      "......LWbbbd......",
      "......LBBbdd......",
      "......lbbbd......."
    ], pal);

    // 注ぎ口の下から落ちる水色の仕分け済み粒
    const ot = ((f + 8) % 24) / 24;
    if (ot < 0.88) {
      const oy = Math.min(19, Math.round(18 + bob + ot * 2.0));
      px(11, oy, pal.W); px(12, oy, pal.C);
      px(11, oy + 1, pal.C); px(12, oy + 1, pal.c);
      if (ot > 0.2 && ot < 0.72) {
        dot(15, oy, pal.Y);
        dot(8, oy, pal.B);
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
return filter_funnel_sort_ui_8bit;
},
function(){
const quokka_smiling_leaf_8bit = (() => {
  // 笑顔で葉っぱを持つクオッカ 12fps・36コマ（正面やや右向き）
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    L: "#98e866", l: "#4db03e", d: "#296e2f", B: "#4d2b1d",
    F: "#d99b6c", f: "#a86942", b: "#78442a",
    C: "#fae8cb", c: "#dbbfa0",
    P: "#f59fa3", p: "#d47980",
    E: "#251728", W: "#ffffff", Y: "#f5c22c", y: "#fff29c"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(a * 2));
    const hop = bounce > 0.55 ? 1 : 0;
    const wave = Math.sin(a * 2) > 0.4 ? 1 : Math.sin(a * 2) < -0.4 ? -1 : 0;
    const blink = f >= 16 && f <= 19;

    // 頭上に掲げた元気な緑の葉っぱ
    art(8 + wave, 3 - hop, [
      "..LLll.",
      ".LWLLll",
      ".Llllld",
      "..lBdl."
    ], pal);

    // 笑顔のクオッカ本体
    art(5, 7 - hop, [
      "fF...F.F...ff.",
      "FPF.FFFFF.fPf.",
      ".fFFFFFFFFfff.",
      "..FFFEFFFEff..",
      "..FPPCCCCPPf..",
      "..ffCCEECCff..",
      "...fCCCCCff...",
      "..fFFCCCCFFf..",
      ".ffFFCCCCFFff.",
      "bfFFFCCCCFFff.",
      "..bFFFFFFFbb..",
      "...fFfffFfb..."
    ], pal);

    // ぱっちり目 / にっこり瞬き
    if (blink) {
      px(10, 10 - hop, pal.E); px(11, 9 - hop, pal.E);
      px(13, 10 - hop, pal.E); px(14, 9 - hop, pal.E);
    } else {
      px(10, 10 - hop, pal.E); px(10, 9 - hop, pal.W);
      px(14, 10 - hop, pal.E); px(14, 9 - hop, pal.W);
    }
    // 黒い丸鼻と口角の上がった優しいU字スマイル
    px(12, 11 - hop, pal.E);
    px(10, 12 - hop, pal.E); px(11, 13 - hop, pal.p);
    px(12, 13 - hop, pal.E); px(13, 13 - hop, pal.p);
    px(14, 12 - hop, pal.E);

    // 尻尾と足元
    px(4, 17 - hop, pal.f); px(4, 18 - hop, pal.b);
    const fy = hop ? 19 : 20;
    px(8, fy, pal.f); px(9, fy, pal.F);
    px(13, fy, pal.F); px(14, fy, pal.f);

    // 葉っぱの軸を両手で支える前足
    px(10 + wave, 7 - hop, pal.F);
    px(13 + wave, 7 - hop, pal.F);

    // 幸せそうな金のきらめき（すっきり小星）
    const sk = f % N;
    if (sk < 12) {
      const sx = 19, sy = 4 - hop;
      dot(sx, sy, sk < 6 ? pal.W : pal.Y);
      if (sk >= 2 && sk <= 7) {
        dot(sx - 1, sy, pal.Y); dot(sx + 1, sy, pal.Y);
        dot(sx, sy - 1, pal.Y); dot(sx, sy + 1, pal.Y);
      }
    }
    if (sk >= 18 && sk < 30) {
      dot(4, 5 - hop, sk < 24 ? pal.Y : pal.y);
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
return quokka_smiling_leaf_8bit;
},
function(){
const golden_churros_cup_8bit = (() => {
  // シナモン香る星型チュロスカップ 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    G: "#f7be42", g: "#d47d20", d: "#7a3912", H: "#fff2bd",
    W: "#fffaf0", C: "#ebdec7", c: "#bfa98c",
    R: "#e03c3b", r: "#a31c2b", L: "#fa796b",
    Y: "#ffe054", S: "#918eb3"
  };

  function steam(bx, by, f, seed) {
    for (let k = 0; k < 4; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 6 >= 4) continue;
      const sx = bx + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + seed * 2) * 0.7);
      const sy = by - k;
      if (sy >= 2) dot(sx, sy, pal.S);
    }
  }

  function scene(f) {
    // 立ち上る繊細な甘い湯気
    steam(7, 5, f, 0);
    steam(12, 4, f, 1);
    steam(17, 5, f, 2);

    // 扇状に並んだ3本の星型シナモンチュロス
    art(5, 5, [
      "......Hg......",
      ".Hd...Gg...gH.",
      "HGgd..Gg..dgGH",
      ".GGgd.HG.dgGG.",
      "..GGgdGgdgGG..",
      "..dGGdGGdgGd..",
      "...GGgGggGG...",
      "...gGGHGgGg..."
    ], pal);

    // 赤白ストライプの紙カップと金色の星シール
    art(5, 13, [
      "WWWWWWWWWWWWWc",
      "LRRWWLRRWWLrrc",
      "LRRWWLRRWWLrr.",
      ".LRWWLYYWLRr..",
      ".LRWWYYYYLrr..",
      ".LRWWLYYWLRr..",
      "..RWWLRRWrr...",
      "..rWWrrrrrr..."
    ], pal);

    // 砂糖の結晶のきらめき
    const sparks = [
      [7, 8, 0], [11, 6, 16], [16, 8, 32], [12, 10, 24]
    ];
    for (const [sx, sy, delay] of sparks) {
      const age = ((f - delay) % N + N) % N;
      if (age < 8) {
        dot(sx, sy, age < 4 ? pal.W : pal.Y);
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
return golden_churros_cup_8bit;
},
function(){
const snapping_finger_beat_8bit = (() => {
  // リズムを刻む指パッチン手元 12fps・36コマ（左下の手首から右上へ指を鳴らす）
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    S: "#ffdfc7", s: "#f0a986", m: "#c9745c", d: "#94483e", N: "#fff4ed",
    C: "#488db8", c: "#285d85", b: "#183954", H: "#dce8f5", W: "#ffffff",
    Y: "#ffc928", y: "#fff080", O: "#e85d1a"
  };

  function scene(f) {
    // 36コマで2回鳴るリズミカルな指パッチン
    const b = (f + 7) % 18;
    const isSnap = b >= 6 && b <= 10;
    const rx = isSnap ? -1 : 0;
    const ry = isSnap ? 1 : 0;

    // 左下の袖口
    art(3, 13 + ry, [
      "...HH...",
      "..CHHc..",
      ".CCCcHc.",
      "CCCcccb.",
      "cCWccbb.",
      ".ccbbb..",
      "..bbb..."
    ], pal);

    // 手のひら・人差し指・親指・中指・丸めた小指
    if (isSnap) {
      art(7 + rx, 7 + ry, [
        "........SN..",
        "......SSss..",
        "....SSss....",
        "...SSsSNs...",
        "..SSSSSSsm..",
        ".SSSSssdm...",
        "SSssmmddm...",
        "smmmd..d...."
      ], pal);
    } else {
      art(7, 7, [
        "........SN..",
        "......SSss..",
        "....SSss.SN.",
        "...SSsSSss..",
        "..SSSsSsm...",
        ".SSSSssdm...",
        "SSssmmddm...",
        "smmmd..d...."
      ], pal);
    }

    // シャープに弾ける黄金＆オレンジのリズム線（すっきり放射ダッシュ）
    if (b >= 6 && b <= 15) {
      const step = b - 6;
      const d = Math.min(2, Math.floor(step / 3));
      const cMain = step < 4 ? pal.Y : pal.O;
      const cTip = step < 4 ? pal.y : pal.Y;
      // 上
      dot(14, Math.max(2, 5 - d), cMain);
      dot(14, Math.max(2, 4 - d), cTip);
      // 右上
      dot(Math.min(21, 17 + d), Math.max(2, 5 - d), cMain);
      dot(Math.min(21, 18 + d), Math.max(2, 4 - d), cTip);
      // 右
      dot(Math.min(21, 18 + d), 9, cMain);
      dot(Math.min(21, 19 + d), 9, cTip);
      // 左上
      dot(Math.max(2, 11 - d), Math.max(2, 5 - d), cMain);
      // 衝突の閃光
      if (step <= 3) {
        dot(15, 7, pal.W);
        dot(16, 7, pal.Y);
        dot(15, 6, pal.Y);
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
return snapping_finger_beat_8bit;
},
function(){
const warm_water_bottle_knit_8bit = (() => {
  // ニットカバー付きの赤い湯たんぽ 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", S: "#d4deeb", s: "#9ba8bd",
    C: "#f5e8d4", c: "#c4b299",
    H: "#ff998a", L: "#f26157", R: "#d4333a", r: "#991a2a", d: "#590e20",
    M: "#b88a96"
  };

  function steam(bx, by, f, seed) {
    for (let k = 0; k < 4; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 6 >= 4) continue;
      const sx = bx + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.6);
      const sy = by - k;
      if (sy >= 3) dot(sx, sy, pal.M);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const puff = Math.sin(a * 2) > 0.45 ? 1 : 0;

    // 白いスクリュー栓とクリーム色の受け口
    art(9, 3, [
      ".WWSs.",
      ".WSSs.",
      "CCWWcc",
      ".CWWc."
    ], pal);

    // 縦リブ＆中央ケーブル編みがくっきり可愛い赤いニット湯たんぽ
    art(6, 7, [
      "..LrRLrRLr..",
      ".CWWCWcCCWc.",
      ".LrCWLrCWcr.",
      "HLrRLLRRRrRd",
      "HLrRLRRLRrRd",
      "HLrRLLRRRrRd",
      "LLrRLRRLRrRd",
      "LLrRLLRRRrRd",
      "LLrRLRRLRrRd",
      "LRrRLLRRRrRd",
      ".RrrRRRRrRd.",
      "..Rrrrrrrd..",
      "....Ccc....."
    ], pal);
    px(10, 10, pal.C);
    px(13, 10, pal.c);

    // ぽかぽか呼吸するわずかな膨らみ
    if (puff) {
      px(5, 11, pal.H); px(5, 12, pal.L); px(5, 13, pal.R);
      px(18, 11, pal.r); px(18, 12, pal.r); px(18, 13, pal.d);
    }

    // 湯たんぽからふんわり昇る繊細な湯気（本体から離して縦にゆらゆら）
    steam(3, 8, f, 0);
    steam(20, 8, f, 2);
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
return warm_water_bottle_knit_8bit;
}
]);
