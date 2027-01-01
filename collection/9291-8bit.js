window.pixelBatch("9291-8bit",[
function(){
const daily_umbrella_fold_8bit = (() => {
  // 青い折りたたみ傘　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1c1c30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    B: "#267ae8", C: "#6ac4ff", W: "#d6f2ff", b: "#184ca8", d: "#123276",
    M: "#c2d0e2", m: "#6c7e98",
    H: "#3c445c", h: "#6c7894",
    S: "#448cf0"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.sin(a) > 0.45 ? 1 : (Math.sin(a) < -0.45 ? -1 : 0);
    const strap = Math.sin(a - 1.1) > 0.35 ? 1 : (Math.sin(a - 1.1) < -0.35 ? -1 : 0);

    // 開いた青い傘の天蓋
    stamp(4 + sway, 4, [
      "......MW........",
      "....CCBBBB......",
      "..CCBBBBCBBb....",
      ".CWWBBBBCBBBbb..",
      ".CBBBBBBCBBBBb..",
      "CBBBbBBBCbBBBBb.",
      "BBbb.bbb.bbb.bb.",
      "d.....d...d...d."
    ], pal);

    // コンパクトな軸と持ち手
    px(11, 11, "#6c7e98");
    px(11, 12, "#c2d0e2");
    px(11, 13, "#c2d0e2");
    px(11, 14, "#6c7e98");
    px(11, 15, "#3c445c");
    px(11, 16, "#6c7894");
    px(11, 17, "#3c445c");
    px(11, 18, "#3c445c");

    // ストラップ紐（反対位相でゆらり）
    const sx = 12 + strap;
    px(sx, 17, "#448cf0");
    px(sx + (strap >= 0 ? 1 : 0), 18, "#6ac4ff");
    px(sx, 19, "#267ae8");
    px(12, 19, "#184ca8");

    // 天蓋のツヤきらめき
    const gl = f % 24;
    if (gl < 8) dot(7 + sway, 6, "#ffffff");
    else if (gl < 16) dot(10 + sway, 7, "#ffffff");

    // 落ちてきらりと光る水滴
    const d1 = f % 18;
    if (d1 < 12) {
      const y1 = 12 + Math.floor(d1 / 2);
      if (y1 <= 19) {
        dot(5 + sway, y1, "#48b4f8");
        if (d1 % 4 < 2 && y1 - 1 >= 12) dot(5 + sway, y1 - 1, "#e2f8ff");
      }
    }
    const d2 = (f + 9) % 18;
    if (d2 < 12) {
      const y2 = 12 + Math.floor(d2 / 2);
      if (y2 <= 19) {
        dot(18 + sway, y2, "#62c6ff");
        if (d2 % 4 < 2 && y2 - 1 >= 12) dot(18 + sway, y2 - 1, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_umbrella_fold_8bit;
},
function(){
const daily_bath_towel_8bit = (() => {
  // たたんだバスタオル　12fps・36コマ
  const S = 24, N = 36;
  const K = "#202b40";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", w: "#d6e6f6", s: "#98b4d4",
    L: "#8cd0f8", B: "#5aaee8", b: "#3078ba",
    D: "#245894", E: "#c8ecff"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const puffTop = Math.sin(a) > 0.3 ? -1 : 0;
    const puffBot = Math.sin(a - 0.9) > 0.45 ? 1 : 0;
    const sw = Math.sin(a * 2) > 0.55 ? 1 : 0;

    // 下段：パステルブルーのバスタオル
    stamp(3, 13, [
      ".EEEEEEEEEEEEEEE.",
      "BLLLLLLLLLLLLLLBb",
      "BBBBBBBBBBBBBBBBb",
      "bEEEEEBBBBEEEEEbD",
      "bBBBBBBBBBBBBBBbD",
      ".DDDDDDDDDDDDDDD."
    ], pal);
    if (puffBot) {
      px(3, 16, "#5aaee8");
      px(20, 16, "#3078ba");
    }

    // 上段：真っ白なふわふわバスタオル
    stamp(4, 6 + puffTop, [
      "..WWWWWWWWWWWW...",
      ".WWWWWWWWWWWWWWw.",
      "WWWWWWWWWWWWWWWWw",
      "WwwwwLLwwLLwwwwww",
      "WWWWWWWWWWWWWWWWs",
      "wsssssssssssssssw",
      ".ssWWWWWWWWWWWss."
    ], pal);
    if (sw) {
      dot(5, 7 + puffTop, "#ffffff");
      dot(6, 7 + puffTop, "#e8f4ff");
    }

    // 布地を斜めに渡る柔らかな光
    const gl = f % 24;
    if (gl < 10) {
      const gx = 6 + gl;
      if (gx <= 16) dot(gx, 7 + puffTop, "#eef8ff");
      if (gx <= 17) dot(gx, 14, "#d6f2ff");
    }

    // 清潔なきらめき星
    const sp = f % 18;
    if (sp >= 2 && sp <= 7) {
      dot(19, 5, "#68c2ff");
      if (sp >= 4 && sp <= 5) {
        dot(18, 5, "#ffffff");
        dot(20, 5, "#ffffff");
        dot(19, 4, "#ffffff");
        dot(19, 6, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_bath_towel_8bit;
},
function(){
const daily_soap_bar_pink_8bit = (() => {
  // ピンクの固形石けん　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2a1830";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#ffd4e6", P: "#ff8eb4", p: "#de5688", d: "#ab3262",
    W: "#ffffff", c: "#cce2f8", e: "#7898c0"
  };

  function bubble(cx, cy, ph) {
    if (ph < 0.78) {
      dot(cx, cy, "#e6f8ff");
      dot(cx - 1, cy, "#6db4ec");
      dot(cx + 1, cy, "#ffa4d4");
      dot(cx, cy - 1, "#ffffff");
      dot(cx, cy + 1, "#70a8dc");
    } else if (ph < 0.92) {
      dot(cx - 1, cy - 1, "#7cc8ff");
      dot(cx + 1, cy - 1, "#ffffff");
      dot(cx - 1, cy + 1, "#ffb0da");
      dot(cx + 1, cy + 1, "#7cc8ff");
    }
  }

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const jig = Math.sin(a * 2) > 0.35 ? 1 : 0;

    // 桃色の丸みのある固形石けん本体（くっきりした立体陰影）
    stamp(6, 8, [
      "..HHHHHHHHH..",
      ".HWWPPPPPPPP.",
      "HWWPPPPPPPPPp",
      "PPPPPPPPPPPPp",
      "pPPPPPPPPPPpd",
      ".ppPPPPPPpdd.",
      "..ddddddddd.."
    ], pal);

    // 左右と下を包み込む白いもこもこ泡
    stamp(3, 13, [
      "..WW.........WW..",
      ".WWWW..WW...WWWW.",
      "WWWWWWWWWcWWWWWWW",
      "WccWWcWWWWWcWWccW",
      "ecccWWcccccWWccce",
      ".eeecceeeeeeccee."
    ], pal);
    if (jig) {
      px(4, 12, "#ffffff");
      px(18, 12, "#ffffff");
      px(10, 14, "#ffffff");
    }

    // 石けんのツヤ輝き
    const gl = f % 24;
    if (gl < 10) dot(8 + Math.floor(gl / 3), 9, "#fff6fa");

    // 昇って弾けるシャボン玉（3つ時差）
    for (let i = 0; i < 3; i++) {
      const ph = ((f + i * 12) % 36) / 36;
      const bx = 6 + i * 6 + Math.round(Math.sin(ph * Math.PI * 2 + i) * 1.1);
      const by = 9 - Math.round(ph * 5.8);
      if (by >= 3 && by <= 9) bubble(bx, by, ph);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_soap_bar_pink_8bit;
},
function(){
const daily_tooth_cup_8bit = (() => {
  // 歯ブラシコップ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1e2036";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    R: "#e83a44", r: "#ff9a92", d: "#a4202c",
    W: "#ffffff", w: "#d0deee",
    T: "#3a98ec",
    B: "#4ab8f0", C: "#a6e6ff", b: "#2474bc", D: "#1c4a86"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const sw = Math.sin(a * 2) > 0.45 ? -1 : (Math.sin(a * 2) < -0.45 ? 1 : 0);

    // 白い歯磨き粉チューブ（右）
    stamp(12, 4, [
      "wWWWw",
      "WRRRW",
      "WTTTW",
      "WWWWW",
      "WwwwW",
      "WwwwW",
      "WwwwW"
    ], pal);

    // 赤い歯ブラシ（左・軽く揺れる）
    stamp(6 + sw, 3, [
      "WW..",
      "WWR.",
      "WWd.",
      ".Rr.",
      "..Rr",
      "..Rr",
      "...R",
      "...d"
    ], pal);

    // 水色のプラスチックコップ
    stamp(6, 11, [
      ".DDDDDDDDD..",
      "CBBBBBBBBbb.",
      "CBBBBBBBBbbB",
      "CBBBBBBBBbb.",
      "CBBBBBBBBbbB",
      "CBBBBBBBBbb.",
      ".BBBBBBBBb..",
      ".BBBBBBBBb..",
      "..bbbbbbb..."
    ], pal);
    // コップ取っ手と穴
    px(17, 13, "#4ab8f0");
    px(18, 14, "#2474bc");
    px(17, 15, "#2474bc");
    px(17, 12, "#a6e6ff");

    // 歯磨ききらめき
    const sp = f % 20;
    if (sp >= 2 && sp <= 7) {
      dot(4 + Math.max(0, sw), 4, "#6ad0ff");
      if (sp === 4 || sp === 5) {
        dot(3 + Math.max(0, sw), 4, "#ffffff");
        dot(5 + Math.max(0, sw), 4, "#ffffff");
        dot(4 + Math.max(0, sw), 3, "#ffffff");
        dot(4 + Math.max(0, sw), 5, "#ffffff");
      }
    }
    if (sp >= 11 && sp <= 16) {
      dot(18, 7, "#ffe678");
      if (sp === 13 || sp === 14) dot(18, 6, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_tooth_cup_8bit;
},
function(){
const daily_clothes_hanger_8bit = (() => {
  // 木製ハンガー　12fps・36コマ
  const S = 24, N = 36;
  const K = "#261822";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c, thick) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      px(x, y, c);
      if (thick) px(x, y + 1, thick);
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function rot(x, y, ang) {
    const ox = 11.5, oy = 4.5;
    const dx = x - ox, dy = y - oy;
    return [
      ox + dx * Math.cos(ang) - dy * Math.sin(ang),
      oy + dx * Math.sin(ang) + dy * Math.cos(ang)
    ];
  }

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const ang = Math.sin(a) * 0.11;

    // 銀色のフック（上端を軸に固定）
    px(11, 3, "#e4eef8");
    px(12, 3, "#b8c8dc");
    px(13, 4, "#96a8c0");
    px(13, 5, "#6c7e98");
    px(12, 6, "#d8e6f4");
    px(11, 7, "#96a8c0");
    px(11, 8, "#6c7e98");

    // 回転する木製ハンガー三角フレーム
    const apex = rot(11.5, 9.5, ang);
    const lEnd = rot(4.5, 16, ang);
    const rEnd = rot(18.5, 16, ang);

    line(apex[0], apex[1], lEnd[0], lEnd[1], "#ecb066", "#be7634");
    line(apex[0], apex[1], rEnd[0], rEnd[1], "#d68c44", "#8e4e1e");
    line(lEnd[0], lEnd[1], rEnd[0], rEnd[1], "#c67e38", "#8a4a1c");

    // 肩部の丸みと木目ハイライト
    px(Math.round(lEnd[0]), Math.round(lEnd[1]) + 1, "#8e4e1e");
    px(Math.round(rEnd[0]), Math.round(rEnd[1]) + 1, "#703814");
    px(Math.round(apex[0]), Math.round(apex[1]) + 1, "#c67e38");

    // 銀フックのきらめき
    const gl = f % 18;
    if (gl >= 3 && gl <= 7) dot(11, 3, "#ffffff");
    if (gl >= 10 && gl <= 14) dot(12, 6, "#ffffff");
    // 木部の温かなハイライト
    const wx = Math.round(7.5 + (f % 18) * 0.42);
    const pTop = rot(wx, 9.5 + Math.abs(wx - 11.5) * 0.85, ang);
    if (pTop[0] >= 5 && pTop[0] <= 18 && Math.abs(wx - 11.5) < 4) {
      dot(pTop[0], pTop[1], "#ffe29c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_clothes_hanger_8bit;
},
function(){
const daily_laundry_basket_8bit = (() => {
  // 白い洗濯かご　12fps・36コマ
  const S = 24, N = 36;
  const K = "#22243a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#f6f9ff", w: "#ccd8ec", s: "#8d9eb8",
    P: "#ff88a8", p: "#ffd4e0",
    Y: "#ffd84a", y: "#fff4ac",
    G: "#58d888", g: "#b4f6ca",
    B: "#54b2f4", b: "#aee2ff",
    R: "#e04868", O: "#f0a020", E: "#2892cc", T: "#2ca658"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const bounce = Math.sin(a * 2) > 0.55 ? 1 : 0;
    const pop = Math.sin(a * 2 - 0.8) > 0.35 ? -1 : 0;

    // こんもり積もったカラフルな洗濯物
    stamp(4, 4 + pop, [
      "....ppPP..ggGG..",
      "..ppPPPPyyGGGG..",
      ".bbBBPPyyyyGGgg.",
      "bbBBBBByyyyYBBb.",
      "BBBBYYyyyyYBBBB."
    ], pal);

    // 白い網目ランドリーバスケット
    stamp(3, 10 + bounce, [
      "WWWWWWWWWWWWWWWWWW",
      "swwwwwwwwwwwwwwwws",
      ".WWRWWOwWEWWTWWw..",
      ".WWWWWWWWWWWWWWw..",
      ".WWTWWRwWOWWEWWw..",
      ".WWWWWWWWWWWWWWw..",
      "..WWEWWTWWRWWw....",
      "..WWWWWWWWWWWw....",
      "...ssssssssss....."
    ], pal);
    // 左右の持ち手出っ張り
    px(3, 9 + bounce, "#f6f9ff");
    px(20, 9 + bounce, "#ccd8ec");

    // 網目越しに除く色布の立体感補正
    px(6, 12 + bounce, "#e04868");
    px(9, 12 + bounce, "#f0a020");
    px(12, 12 + bounce, "#2892cc");
    px(15, 12 + bounce, "#2ca658");
    px(7, 14 + bounce, "#2ca658");
    px(10, 14 + bounce, "#e04868");
    px(13, 14 + bounce, "#f0a020");
    px(16, 14 + bounce, "#2892cc");
    px(8, 16 + bounce, "#2892cc");
    px(11, 16 + bounce, "#2ca658");
    px(14, 16 + bounce, "#e04868");

    // 柔らかい清潔光のきらめき
    const sp = f % 24;
    if (sp >= 2 && sp <= 7) {
      dot(5, 4 + pop, "#ffe678");
      if (sp === 4 || sp === 5) dot(5, 3 + pop, "#ffffff");
    }
    if (sp >= 12 && sp <= 17) {
      dot(19, 5 + pop, "#8ad8ff");
      if (sp === 14 || sp === 15) dot(19, 4 + pop, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_laundry_basket_8bit;
},
function(){
const daily_broom_dustpan_8bit = (() => {
  // ほうきとちりとり　12fps・36コマ
  const S = 24, N = 36;
  const K = "#221a28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    B: "#2a7ae0", C: "#72c4ff", b: "#184ea4", d: "#123878",
    R: "#ec4848", W: "#dc944a", w: "#9e5c26",
    T: "#623a20",
    Y: "#f4c44a", y: "#ffea94", o: "#be7e22"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const sw = Math.sin(a * 3) > 0.35 ? 1 : (Math.sin(a * 3) < -0.35 ? -1 : 0);

    // 右側：青いプラスチックちりとり
    stamp(13, 6, [
      "...CB.",
      "...CB.",
      "...CB.",
      "...bB.",
      "..CCb.",
      ".CBBBb",
      ".CBBBb",
      "CCbbbB",
      "CbdddB",
      "CbdddB",
      "bBBBBB"
    ], pal);
    px(12, 16, "#72c4ff");
    px(12, 17, "#2a7ae0");
    px(13, 17, "#184ea4");

    // 左側：木柄のほうき（サッサッと掃く動き）
    px(7, 3, "#ec4848");
    px(8, 3, "#ff9c94");
    for (let i = 0; i < 9; i++) {
      const x = 7 + Math.round(sw * (i > 4 ? 0.6 : 0)) + (i > 6 ? sw : 0);
      px(x, 4 + i, i % 2 === 0 ? "#dc944a" : "#9e5c26");
      px(x + 1, 4 + i, "#9e5c26");
    }
    // 穂先の留め帯と扇形のわら
    stamp(5 + sw, 13, [
      ".TTTTT.",
      ".yYYYo.",
      "yYYyYYo",
      "YyoYyoY",
      "yYoYyo.",
      "o.o.o.o"
    ], pal);
    // 掃いて舞うほこりきらめき（右のちりとり方向へ）
    const p = f % 12;
    if (p < 8) {
      const dx = 10 + Math.floor(p * 0.4);
      const dy = 19 - (p < 4 ? 1 : 0);
      dot(dx, dy, p % 2 === 0 ? "#ffe888" : "#80d6ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_broom_dustpan_8bit;
},
function(){
const daily_sponge_yellow_8bit = (() => {
  // 台所スポンジ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#222430";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    G: "#38b856", g: "#7be888", d: "#1e7c3c",
    Y: "#ffd238", y: "#fff08a", o: "#d89418", p: "#ae6a10",
    W: "#ffffff", c: "#cce2f8", e: "#7696be"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const sq = Math.sin(a * 2) > 0.5 ? 1 : 0;

    // 緑の硬質面＋黄色の気泡層（ぷにゅっと上下弾む）
    stamp(4, 10 + sq, [
      "...ggGGGGGGGGg..",
      ".ggGGGGGGGGGGGd.",
      "gGGGGGGGGGGGGdd.",
      "YYYYYYYYYYYYYdo.",
      "YyYpYYYYpYYYYoo.",
      "YYYYYpYYYYpYYoo.",
      "YoYYYYpYYYYYo.."
    ], pal);
    if (sq) {
      px(3, 14, "#ffd238");
      px(19, 14, "#d89418");
    }

    // 上にもこもこ乗った洗剤の白い泡
    stamp(5, 6 + sq, [
      "..WW..WWWWW...",
      ".WWWWWWWWWcW..",
      "WWcWWcWWWWWcc.",
      "eccWWccWWcecc.",
      ".e....e...ee.."
    ], pal);

    // 右上に浮かぶシャボン玉（光って昇る）
    for (let i = 0; i < 2; i++) {
      const ph = ((f + i * 18) % 36) / 36;
      const bx = (i === 0 ? 18 : 6) + Math.round(Math.sin(ph * Math.PI * 2) * 0.8);
      const by = (i === 0 ? 8 : 6) - Math.round(ph * 3.5);
      if (ph < 0.85 && by >= 3) {
        dot(bx, by, "#ffffff");
        dot(bx + 1, by, "#6cb8f0");
        dot(bx, by + 1, "#7aa8dc");
      }
    }
    // 泡のツヤ瞬き
    const gl = f % 18;
    if (gl < 6) dot(8, 7 + sq, "#e8f8ff");
    else if (gl < 12) dot(13, 8 + sq, "#e8f8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_sponge_yellow_8bit;
},
function(){
const daily_mug_cup_red_8bit = (() => {
  // 赤いマグカップ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#261626";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    R: "#e2343e", H: "#ff9aa2", W: "#fff0f2", r: "#a41a28", d: "#741020",
    C: "#4c2618", c: "#884a28", E: "#ffdcd0"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;

    // つやつやの赤いマグカップと飲み口・取っ手
    stamp(4, 9, [
      ".EEEEEEEEEEE...",
      "ECCcCCCCCCcCE..",
      "ECCCCCCCCCCCE..",
      "RRWHRRRRRRRrr..",
      "RRWHRRRRRRRrrRR",
      "RRWHRRRRRRRrr.R",
      "RRWHRRRRRRRrr.R",
      "RRHRRRRRRRRrr.r",
      "RRRRRRRRRRRrrR.",
      ".rRRRRRRRRdd...",
      "..dddddddd....."
    ], pal);

    // 飲み物表面のほのかなゆらめき
    const cx = 8 + Math.round((Math.sin(a * 2) + 1) * 1.6);
    dot(cx, 10, "#b86e3c");

    // 陶器面の縦ハイライト光の流れ
    const sy = 12 + (f % 18 < 10 ? Math.floor((f % 18) / 2) : 0);
    if (sy >= 12 && sy <= 16) dot(6, sy, "#ffffff");

    // ゆらゆら立ち昇る2筋の湯気（明るい背景でも読める青灰縁付き）
    for (let k = 0; k < 5; k++) {
      const m = (k + Math.floor(f / 3)) % 7;
      if (m >= 5) continue;
      const sx1 = 8 + Math.round(Math.sin(k * 1.1 - a * 2) * 0.9);
      const sy1 = 7 - k;
      if (sy1 >= 2) {
        dot(sx1, sy1, k >= 3 ? "#9ab2d4" : "#6c86b0");
        if (sx1 + 1 <= 16 && k <= 2) dot(sx1 + 1, sy1, "#ffffff");
      }
      const m2 = (k + 3 + Math.floor(f / 3)) % 7;
      if (m2 >= 5) continue;
      const sx2 = 13 + Math.round(Math.cos(k * 1.1 - a * 2) * 0.9);
      if (sy1 >= 2) {
        dot(sx2, sy1, k >= 3 ? "#9ab2d4" : "#7892bc");
        if (sx2 - 1 >= 6 && k <= 2) dot(sx2 - 1, sy1, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_mug_cup_red_8bit;
},
function(){
const daily_wall_clock_round_8bit = (() => {
  // 丸い掛け時計　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241820";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(cx, cy, tx, ty, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(tx - cx), Math.abs(ty - cy))));
    for (let i = 0; i <= n; i++) {
      dot(Math.round(cx + (tx - cx) * i / n), Math.round(cy + (ty - cy) * i / n), c);
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function draw(f) {
    const cx = 11.5, cy = 11.5;

    // 濃い木枠と白い文字盤（滑らかな円形アウトライン）
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 8.7) continue;
        if (d > 6.4) {
          const wood = (dx + dy < -2.5) ? "#be7a3e" : (dx + dy > 4.5 ? "#4a2414" : "#804624");
          px(x, y, wood);
        } else if (d > 5.7 && dy < -1.5) {
          px(x, y, "#d4e0ee");
        } else {
          px(x, y, "#ffffff");
        }
      }
    }

    // 12/3/6/9時の目盛りと斜め小ドット
    dot(11, 6, "#2c2434"); dot(12, 6, "#2c2434");
    dot(11, 17, "#2c2434"); dot(12, 17, "#2c2434");
    dot(6, 11, "#2c2434"); dot(6, 12, "#2c2434");
    dot(17, 11, "#2c2434"); dot(17, 12, "#2c2434");
    dot(8, 7, "#8c9ab0"); dot(15, 7, "#8c9ab0");
    dot(8, 16, "#8c9ab0"); dot(15, 16, "#8c9ab0");

    // 黒い短針（10時）と長針（2時）
    line(11, 11, 8, 9, "#241c2c");
    line(11, 11, 14, 7, "#241c2c");

    // 赤い秒針が12ステップでカチコチ進む（36f = 3f × 12）
    const tick = Math.floor(f / 3) % 12;
    const ang = (tick / 12) * Math.PI * 2 - Math.PI / 2;
    const tx = 11.5 + Math.cos(ang) * 4.6;
    const ty = 11.5 + Math.sin(ang) * 4.6;
    line(11.5, 11.5, tx, ty, "#ee3038");

    // 中央のピン
    dot(11, 11, "#e8a828");
    // 木枠ツヤのさりげない移動
    const gl = (f % 18);
    if (gl < 6) dot(6, 6, "#f0b872");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return daily_wall_clock_round_8bit;
}
]);
