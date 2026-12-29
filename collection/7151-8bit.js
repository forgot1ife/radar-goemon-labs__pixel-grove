window.pixelBatch("7151-8bit",[
function(){
const automatic_page_turner_8bit = (() => {
  // 楽譜をめくる足踏みペダル機器 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    // 内側3..20に収めてアウトライン2..21 (20px = 83.3%)
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }
  function pulse(t, start, dur) {
    if (t < start || t >= start + dur) return 0;
    return Math.sin((t - start) / dur * Math.PI);
  }

  function scene(t) {
    const lp = pulse(t, 4, 14);
    const rp = pulse(t, 28, 14);
    const lSh = lp > 0.35 ? 1 : 0;
    const rSh = rp > 0.35 ? 1 : 0;
    const led = Math.max(lp, rp);

    // 黒い丸角の二連ペダル筐体
    for (let y = 10; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((y === 10 || y === 19) && (x === 3 || x === 20)) continue;
        const col = y >= 18 ? "#1d1f2e" : (y === 10 ? "#656b8c" : (y === 11 ? "#484d69" : "#31354a"));
        px(x, y, col);
      }
    }

    // 左ペダル
    rect(4, 11 + lSh, 6, 6, lp > 0.3 ? "#2c3145" : "#404661");
    rect(4, 11 + lSh, 6, 1, lp > 0.3 ? "#484d69" : "#818bb5");
    rect(4, 16 + lSh, 6, 1, "#14151f");
    const la = lp > 0.3 ? "#63ccff" : "#dbe5ff";
    px(6, 14 + lSh, la); px(7, 13 + lSh, la); px(7, 15 + lSh, la);

    // 右ペダル
    rect(14, 11 + rSh, 6, 6, rp > 0.3 ? "#2c3145" : "#404661");
    rect(14, 11 + rSh, 6, 1, rp > 0.3 ? "#484d69" : "#818bb5");
    rect(14, 16 + rSh, 6, 1, "#14151f");
    const ra = rp > 0.3 ? "#63ccff" : "#dbe5ff";
    px(17, 14 + rSh, ra); px(16, 13 + rSh, ra); px(16, 15 + rSh, ra);

    // 中央の青い無線ランプ
    rect(11, 13, 2, 3, "#14151f");
    const lc = led > 0.5 ? "#ffffff" : led > 0.12 ? "#63ccff" : (t % 16 < 8 ? "#1f78ff" : "#103d85");
    px(11, 14, lc); px(12, 14, led > 0.25 ? "#63ccff" : "#1f78ff");
    px(11, 15, "#103d85"); px(12, 15, "#1f78ff");
    if (led > 0.2) { dot(11, 13, "#63ccff"); dot(12, 13, "#63ccff"); }

    // 広がる青い電波アーク（待機時も小さな信号弧を表示）
    const wpL = (t >= 4 && t < 22) ? (t - 4) / 18 : -1;
    const wpR = (t >= 28 && t < 46) ? (t - 28) / 18 : -1;
    const wp = wpL >= 0 ? wpL : wpR;
    function arc(rad, col) {
      for (let i = -3; i <= 3; i++) {
        const a = -Math.PI * 0.5 + i * 0.28;
        dot(Math.round(11.5 + Math.cos(a) * rad), Math.round(10 + Math.sin(a) * rad), col);
      }
    }
    if (wp >= 0) {
      const r1 = 2.6 + wp * 4.5;
      const r2 = r1 - 2.2;
      if (r1 <= 6.2) arc(r1, wp < 0.55 ? "#63ccff" : "#1f78ff");
      if (r2 >= 2.2) arc(r2, "#d4f7ff");
    } else {
      arc(3.0, "#1f78ff");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return automatic_page_turner_8bit;
},
function(){
const salted_lychee_cooler_8bit = (() => {
  // 白い果肉入りの塩ライチドリンク 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const b1 = Math.sin(ph) > 0.35 ? 1 : 0;
    const b2 = Math.sin(ph + 2.5) > 0.35 ? 1 : 0;

    // 透明な短グラス本体と乳白色のライチ果汁
    for (let y = 7; y <= 20; y++) {
      const taper = y >= 16 ? 1 : 0;
      const x0 = 6 + taper, x1 = 17 - taper;
      for (let x = x0; x <= x1; x++) {
        if (y === 20 && (x === x0 || x === x1)) continue;
        let col;
        if (y >= 19) col = (x < 12) ? "#b8dcf2" : "#7da8cc";
        else if (y === 18) col = "#e3f5ff";
        else if (x === x0) col = "#e3f5ff";
        else if (x === x1) col = "#7da8cc";
        else if (y === 7) col = x < 12 ? "#ffffff" : "#b8dcf2";
        else if (y === 8) col = "#b8dcf2";
        else if (y === 9) col = "#d4e8f7";
        else if (y < 14) col = "#a8cce8";
        else col = "#88b4d9";
        px(x, y, col);
      }
    }

    // 縁の結晶ソルトリム（左側）
    px(6, 7, "#ffffff"); px(7, 7, "#ffffff"); px(9, 7, "#f5fbff");
    px(7, 6, "#ffffff"); px(9, 6, "#e3f5ff");

    // 浮かぶ氷キューブ（小さく揺れる）
    px(8, 9 + b1, "#dff5ff"); px(9, 9 + b1, "#ffffff"); px(10, 9 + b1, "#66c2f0");
    px(8, 10 + b1, "#66c2f0"); px(9, 10 + b1, "#b8ebff"); px(10, 10 + b1, "#4594c7");
    px(13, 10 + b2, "#ffffff"); px(14, 10 + b2, "#66c2f0");
    px(13, 11 + b2, "#66c2f0"); px(14, 11 + b2, "#4594c7");

    // 白い丸いライチ果肉（2粒・淡い藤紫の陰と桃色で果汁からくっきり分離）
    // 上果肉
    px(9, 12, "#faf7ff"); px(10, 12, "#ffffff"); px(11, 12, "#e8e3f2");
    px(9, 13, "#e8e3f2"); px(10, 13, "#faf7ff"); px(11, 13, "#ebbcd0");
    px(10, 14, "#b6a8d1"); px(11, 14, "#8c7da8");
    // 下果肉
    px(12, 15, "#faf7ff"); px(13, 15, "#ffffff"); px(14, 15, "#e8e3f2");
    px(12, 16, "#e8e3f2"); px(13, 16, "#ebbcd0"); px(14, 16, "#b6a8d1");
    px(13, 17, "#8c7da8");

    // ガラス縦ハイライトと水滴
    for (let y = 10; y <= 17; y++) px(7, y, "#ffffff");
    const dropY = 11 + (Math.floor(t / 8) % 6);
    px(16, dropY, "#ffffff"); px(16, dropY + 1, "#7da8cc");

    // 縁のフレッシュなミント葉（上右）
    const sw = Math.sin(ph + 0.5) > 0.4 ? 1 : 0;
    px(12, 6, "#2e873e"); px(13, 5, "#5ec454");
    // 右葉
    px(14, 4, "#b2f283"); px(15, 4, "#5ec454"); px(16 + sw * 0, 4, "#2e873e");
    px(14, 5, "#5ec454"); px(15, 5, "#1a5429");
    // 左葉
    px(11, 4, "#5ec454"); px(10, 3, "#b2f283"); px(11, 3, "#2e873e");
    px(12, 5, "#1a5429");

    // キラッと光る冷たい煌めき
    if (Math.sin(ph * 2) > 0.25) dot(5, 11, "#ffffff");
    if (Math.sin(ph * 2 + 2.4) > 0.3) dot(18, 13, "#e3f5ff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return salted_lychee_cooler_8bit;
},
function(){
const tram_overhead_catenary_8bit = (() => {
  // 路面電車を支える装飾架線柱 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 基礎台座と深緑の柱
    for (let x = 9; x <= 14; x++) px(x, 20, x < 12 ? "#3f8066" : "#1a3d31");
    for (let x = 10; x <= 13; x++) px(x, 18, x < 12 ? "#66a88c" : "#295c49");
    for (let x = 10; x <= 13; x++) px(x, 19, x < 12 ? "#3f8066" : "#1a3d31");
    for (let y = 5; y <= 17; y++) {
      px(11, y, "#66a88c");
      px(12, y, "#295c49");
    }
    // 柱中段の飾り帯と先端の真鍮飾り
    px(10, 11, "#66a88c"); px(13, 11, "#295c49");
    px(11, 4, "#f0cb65"); px(12, 4, "#bd8d32");
    px(11, 3, "#ffffff");

    // 左右へ伸びる深緑のアーチ腕木（すっきり美しいシルエット）
    for (let dx = 1; dx <= 7; dx++) {
      px(11 - dx, 6, "#66a88c");
      px(12 + dx, 6, "#3f8066");
    }
    // 優雅な下側のアーチ曲線支柱
    px(10, 10, "#3f8066"); px(9, 9, "#66a88c"); px(8, 8, "#66a88c"); px(7, 7, "#3f8066");
    px(13, 10, "#295c49"); px(14, 9, "#3f8066"); px(15, 8, "#3f8066"); px(16, 7, "#295c49");
    // 腕木先端の真鍮飾り
    px(4, 5, "#f0cb65"); px(19, 5, "#f0cb65");

    // 白い磁器碍子
    px(4, 7, "#f2f7ff"); px(4, 8, "#bdcce0");
    px(19, 7, "#f2f7ff"); px(19, 8, "#bdcce0");

    // すっきり1本の張られた架線
    for (let x = 2; x <= 21; x++) dot(x, 9, "#251728");

    // 電線上を駆け抜ける青い放電光
    const cyc = t % 24;
    if (cyc < 22) {
      const bx = 2 + Math.round(cyc / 21 * 19);
      for (let k = 0; k < 5; k++) {
        const tx = bx - k;
        if (tx < 2 || tx > 21) continue;
        dot(tx, 9, k === 0 ? "#ffffff" : k < 3 ? "#57ccff" : "#146eff");
      }
      dot(bx, 8, "#57ccff");
      if (Math.abs(bx - 4) <= 1 || Math.abs(bx - 19) <= 1) {
        dot(bx, 10, "#ccf7ff"); dot(bx, 7, "#ffffff");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return tram_overhead_catenary_8bit;
},
function(){
const windmill_marsh_sunrise_8bit = (() => {
  // 朝焼けに染まる湿原の風車群 12fps・48コマ（丸角風景フレーム）
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const SKY = ["#4f2454", "#7a3363", "#b84b70", "#e36d70", "#f59664", "#fcbe68", "#ffe087", "#fff2b3"];
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function drawMill(cx, baseY, h, bladeLen, ang) {
    for (let y = baseY - h; y <= baseY; y++) {
      const w = (y >= baseY - 1 && h >= 5) ? 1 : 0;
      for (let x = cx - w; x <= cx + w; x++) px(x, y, "#1f0e26");
    }
    const hy = baseY - h;
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 1; k <= bladeLen; k++) {
        px(cx + ca * k, hy + sa * k, k === 1 ? "#4a223d" : "#1f0e26");
      }
    }
    px(cx, hy, "#ffdf78");
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const horizon = 13;

    // すっきり滑らかな朝焼け空（桃色〜黄金色）
    for (let y = 3; y < horizon; y++) {
      const idx = Math.min(SKY.length - 1, Math.floor((y - 3) / (horizon - 3) * SKY.length));
      for (let x = 3; x <= 20; x++) px(x, y, SKY[idx]);
    }

    // 水平線から覗く朝日
    for (let y = 10; y < horizon; y++) {
      for (let x = 9; x <= 14; x++) {
        if (Math.hypot(x - 11.5, y - 12.6) <= 2.5) px(x, y, y === 12 ? "#fffde6" : "#fff2b3");
      }
    }

    // ゆっくり流れる桃色の朝雲
    const cOff = Math.floor(t / 12) % 16;
    px(3 + (2 + cOff) % 16, 6, "#ffb08f"); px(3 + (3 + cOff) % 16, 6, "#ffe4ab");
    px(3 + (11 + cOff) % 16, 5, "#ffb08f");

    // 朝焼けを映す静かな湿原水面
    for (let y = horizon; y <= 20; y++) {
      const v = (y - horizon) / 7;
      for (let x = 3; x <= 20; x++) {
        const wave = Math.sin(y * 1.4 - ph * 2) * 0.8;
        const dist = Math.abs(x - (11.5 + wave));
        let col = v < 0.3 ? "#6b3154" : v < 0.65 ? "#4a2242" : "#2f1533";
        if (dist < (1 - v * 0.5) * 2.4 && ((y + Math.floor(t / 6)) & 1) === 0) {
          col = dist < 1.1 ? "#f7b372" : "#c76069";
        }
        px(x, y, col);
      }
    }

    // 遠景の土手ライン
    for (let x = 3; x <= 20; x++) px(x, 13, "#1f0e26");

    // 三基のシルエット風車（揃ってゆったり回転）
    drawMill(10, 13, 3, 2.0, ph + 0.4);
    drawMill(6, 14, 5, 2.8, ph + 0.15);
    drawMill(16, 14, 6, 3.6, ph);

    // 揺れる手前の葦原シルエット（両隅）
    const sw = Math.sin(ph) > 0.45 ? 1 : (Math.sin(ph) < -0.45 ? -1 : 0);
    for (const rx of [3, 4, 19, 20]) {
      const top = rx === 4 || rx === 19 ? 16 : 17;
      for (let y = top; y <= 20; y++) px(rx + (y === top ? sw : 0), y, "#1c0e24");
    }
    for (let x = 3; x <= 20; x++) px(x, 20, "#1c0e24");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    g = new Array(S * S).fill("");
    scene(((Math.floor(frame) % P) + P) % P);

    // すっきり1px丸角フレーム（端接触ゼロ）
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const corner = (x === 2 || x === 21) && (y === 2 || y === 21);
        if (corner) continue;
        if (x === 2 || x === 21 || y === 2 || y === 21) g[y * S + x] = K;
      }
    }
    g[3 * S + 3] = K; g[3 * S + 20] = K; g[20 * S + 3] = K; g[20 * S + 20] = K;

    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return windmill_marsh_sunrise_8bit;
},
function(){
const moth_feathery_antennae_8bit = (() => {
  // 羽根状のふわふわ蛾の触角 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    // 内側3..20に収めてアウトライン2..21 (20px = 83.3%)
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function antenna(dir, phase, shimmerU) {
    const steps = 11;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const wave = Math.sin(phase - u * 2.8) * (u * u * 1.0);
      const ax = 11.5 + dir * (1.8 + Math.pow(u, 0.8) * 5.6 + wave * 0.45);
      const ay = 16.5 - Math.sin(u * Math.PI * 0.62) * 11.2 + Math.pow(u, 2.3) * 1.8 + wave * 0.3;
      pts.push([ax, ay]);
    }

    // 細かな櫛歯の羽根（隙間を残してふわふわ感を表現）
    for (let i = 2; i < steps; i++) {
      const u = i / steps;
      const [px0, py0] = pts[i];
      const glint = Math.abs(u - shimmerU) < 0.16;
      const len = i < 4 || i > 9 ? 1.2 : 1.9;
      if (i % 2 === 0) {
        const ox = px0 + dir * len, oy = py0 - 0.8;
        px(ox, oy, glint ? "#ffffff" : "#ffe26b");
        px(px0 + dir * (len * 0.5), py0 - 0.4, glint ? "#fff7bf" : "#f5be36");
        const ix = px0 - dir * (len * 0.8), iy = py0 + 0.6;
        px(ix, iy, glint ? "#fff7bf" : "#db931d");
      }
    }

    // 軸
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const glint = Math.abs(u - shimmerU) < 0.16;
      px(pts[i][0], pts[i][1], glint ? "#ffffff" : (u < 0.45 ? "#ffe26b" : "#f5be36"));
    }
    const tip = pts[steps];
    px(tip[0] + dir * 0.6, tip[1] + 0.5, "#fff7bf");
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const shL = (t % 36) / 36;
    const shR = ((t + 18) % 36) / 36;

    // 時間差で波打つ左右一対の羽根触角
    antenna(-1, ph, shL);
    antenna(1, ph + 1.9, shR);

    // 付け根の茶色いふわふわ額毛
    for (let y = 17; y <= 20; y++) {
      const hw = y === 20 ? 2 : 3;
      for (let x = 11.5 - hw; x <= 11.5 + hw; x++) {
        const u = Math.abs(x - 11.5);
        px(x, y, y === 17 ? (u < 1.5 ? "#f0b975" : "#cc8c4c") : (y === 20 ? "#3d2415" : (x < 12 ? "#9c6234" : "#693e22")));
      }
    }
    px(9, 17, "#ffe26b"); px(14, 17, "#ffe26b");

    // 漂う花粉・匂いの光粒
    if (Math.sin(ph * 2) > 0.25) dot(11 + Math.round(Math.sin(ph)), 7, "#fff7bf");
    if (Math.sin(ph * 2 + 2.4) > 0.3) dot(4, 4, "#ffe26b");
    if (Math.sin(ph * 2 + 4.4) > 0.3) dot(19, 5, "#ffe26b");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return moth_feathery_antennae_8bit;
},
function(){
const brass_botanical_mobile_8bit = (() => {
  // 真鍮の葉が巡る吊り下げ飾り 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const BR = ["#5f3612", "#8f5818", "#c28522", "#e8b642", "#ffe078", "#fff5bc"];
  const CU = ["#682914", "#a64920", "#db773a"];
  const GL = "#fffef4";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function wire(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function leaf(cx, cy, h, face, sheen, dim) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    const broad = face > 0.52;
    for (let j = 0; j < h; j++) {
      const v = j / Math.max(1, h - 1);
      const midRow = j >= 1 && j <= h - 2;
      const lit = Math.max(0, Math.min(5, Math.round(2.8 + dim * 0.9 + sheen * 1.2 - v * 0.5)));
      if (broad && midRow) {
        px(x0 - 1, y0 + j, BR[Math.min(5, lit + 1)]);
        px(x0, y0 + j, BR[Math.max(1, lit - (j === h >> 1 ? 1 : 0))]);
        px(x0 + 1, y0 + j, BR[Math.max(1, lit - 1)]);
      } else if (midRow) {
        px(x0, y0 + j, BR[Math.min(5, lit + 1)]);
        px(x0 + (dim >= 0 ? 1 : -1), y0 + j, BR[Math.max(1, lit - 1)]);
      } else {
        px(x0, y0 + j, BR[j === 0 ? Math.min(5, lit + 1) : Math.max(1, lit - 1)]);
      }
    }
    px(x0, y0, CU[2]);
  }
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, GL]);
    if (r > 0) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 1 && ny >= 1 && nx <= S - 2 && ny <= S - 2) post.push([nx, ny, BR[5]]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 11.5;
    const ax1 = cx + Math.cos(a + 0.3) * 7.2;
    const az1 = Math.sin(a + 0.3);
    const ay1 = 6 + az1 * 0.9;
    const ax2 = cx - Math.cos(a + 0.3) * 6.5;
    const az2 = -az1;
    const ay2 = 6 - az1 * 0.9;

    const mx = cx + Math.cos(a + 0.3 + Math.PI) * 2.2;
    const my = 10;
    const b1x = mx + Math.cos(a + 2.1) * 5.6;
    const b1z = Math.sin(a + 2.1);
    const b2x = mx + Math.cos(a + 4.2) * 5.6;
    const b2z = Math.sin(a + 4.2);
    const b3x = mx + Math.cos(a) * 3.8;
    const b3z = Math.sin(a);

    const leaves = [
      { id: 0, tx: ax1, ty: ay1, y: 8 + az1, h: 6, z: az1, ph: 0.0 },
      { id: 1, tx: ax2, ty: ay2, y: 8 - az1, h: 5, z: az2, ph: 1.1 },
      { id: 2, tx: b1x, ty: 12 + b1z, y: 14 + b1z, h: 6, z: b1z, ph: 2.2 },
      { id: 3, tx: b2x, ty: 12 + b2z, y: 14 + b2z, h: 5, z: b2z, ph: 3.6 },
      { id: 4, tx: b3x, ty: 13 + b3z, y: 15 + b3z, h: 5, z: b3z, ph: 5.0 }
    ];

    const back = leaves.filter(l => l.z < 0).sort((u, v) => u.z - v.z);
    const front = leaves.filter(l => l.z >= 0).sort((u, v) => u.z - v.z);

    for (const l of back) {
      wire(l.tx, l.ty, l.tx, l.y, BR[2]);
      leaf(l.tx, l.y, l.h, Math.abs(Math.cos(a + l.ph)), Math.sin(a * 2 + l.ph), l.z);
    }

    // 天井リングと上下ワイヤーアーム
    px(11, 2, BR[4]); px(12, 2, BR[3]);
    px(11, 3, BR[3]); px(12, 3, BR[2]);
    wire(11.5, 4, mx, my, BR[3]);
    wire(ax1, ay1, 11.5, 5, BR[4]);
    wire(11.5, 5, ax2, ay2, BR[3]);
    wire(b1x, 12 + b1z, mx, my, BR[2]);
    wire(b2x, 12 + b2z, mx, my, BR[3]);
    wire(b3x, 13 + b3z, mx, my + 1, BR[3]);
    px(11.5, 5, CU[2]);
    px(mx, my, BR[4]);
    px(ax1, ay1, CU[2]); px(ax2, ay2, CU[1]);
    px(b1x, 12 + b1z, CU[2]); px(b2x, 12 + b2z, CU[1]); px(b3x, 13 + b3z, CU[2]);

    for (const l of front) {
      wire(l.tx, l.ty, l.tx, l.y, BR[4]);
      leaf(l.tx, l.y, l.h, Math.abs(Math.cos(a + l.ph)), Math.sin(a * 2 + l.ph), l.z);
    }

    // 最前面を向く葉に小さな光
    for (const l of front) {
      const t = (f - Math.round(l.ph * 7) + P) % P;
      if (t < 6) glint(l.tx, l.y + 2, t === 2 || t === 3 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return brass_botanical_mobile_8bit;
},
function(){
const spice_drying_tower_8bit = (() => {
  // 赤い唐辛子を干す土壁の乾燥塔 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const CL = ["#9b623c", "#bd7d4e", "#d69a68", "#e7b684"];
  const CR = ["#6d4128", "#875434", "#a36942"];
  const BS = ["#5c4438", "#7c5f4c", "#9a7a62"];
  const WD = ["#452716", "#6e3f22", "#965b32"];
  const CH = ["#6e0d1c", "#a31420", "#d62628", "#f04e32", "#ff8f60"];
  const ST = ["#517c28", "#78a63c"];
  const DR = "#26120c";
  const GL = "#fff8e8";
  const DT = "#f0cfa0";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function bundle(x, y, h, sw, glint) {
    const bx = Math.round(x), by = Math.round(y);
    const sx = Math.round(sw);
    px(bx, by, ST[1]);
    px(bx + 1, by, ST[0]);
    for (let j = 1; j <= h; j++) {
      const dx = j >= h - 1 ? sx : 0;
      const c1 = j === 1 ? CH[3] : j === h ? CH[0] : CH[2];
      const c2 = j === 1 ? CH[2] : j === h ? CH[1] : CH[1];
      px(bx + dx, by + j, glint && j === 2 ? GL : c1);
      if (j < h) px(bx + 1 + dx, by + j, c2);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const sw1 = Math.sin(a) * 0.75;
    const sw2 = Math.sin(a + 1.2) * 0.75;

    // 土台石段
    rect(3, 19, 12, 2, BS[1]);
    rect(3, 19, 12, 1, BS[2]);
    rect(15, 18, 5, 2, BS[0]);
    px(19, 18, BS[1]);

    // 塔本体（正面左〜中央）
    for (let y = 4; y <= 18; y++) {
      for (let x = 4; x <= 14; x++) {
        const mort = (y % 3 === 0 && (x + Math.floor(y / 3)) % 4 === 0) ? -1 : 0;
        const base = x <= 6 ? 3 : x <= 11 ? 2 : 1;
        px(x, y, CL[Math.max(0, Math.min(3, base + mort))]);
      }
    }
    // 上端ハイライトと右側面の日陰
    rect(4, 4, 11, 1, CL[3]);
    for (let y = 5; y <= 18; y++) {
      const sh = y > 16 ? 0 : y < 8 ? 2 : 1;
      for (let x = 15; x <= 19; x++) {
        px(x, y, CR[x === 19 ? Math.max(0, sh - 1) : sh]);
      }
    }
    // 屋上の胸壁凹凸
    for (const cx of [4, 8, 12]) {
      rect(cx, 2, 3, 2, CL[2]);
      rect(cx, 2, 3, 1, CL[3]);
    }
    rect(16, 3, 2, 2, CR[2]);
    rect(19, 4, 1, 1, CR[1]);

    // 換気スリットと正面アーチ扉
    rect(8, 4, 3, 2, DR);
    rect(8, 15, 3, 4, DR);
    px(9, 14, DR);
    rect(7, 14, 5, 1, WD[1]);
    px(7, 14, WD[2]);

    // 乾燥用の木の横棒
    rect(4, 6, 11, 1, WD[2]);
    rect(4, 10, 11, 1, WD[2]);
    rect(15, 7, 5, 1, WD[1]);
    rect(15, 11, 5, 1, WD[1]);

    // 唐辛子束の列（乾いた風でわずかに揺れる）
    const gl = Math.floor(f / 8) % 6;
    bundle(4, 7, 3, sw1, gl === 0);
    bundle(7, 7, 3, sw2, gl === 1);
    bundle(10, 7, 3, sw1, gl === 2);
    bundle(13, 7, 3, sw2, gl === 3);

    bundle(5, 11, 3, sw2, gl === 4);
    bundle(9, 11, 3, sw1, false);
    bundle(12, 11, 3, sw2, gl === 5);

    bundle(4, 15, 3, sw1, false);
    bundle(13, 15, 3, sw2, false);

    // 右側面の唐辛子束
    bundle(15, 8, 3, sw1 * 0.6, false);
    bundle(18, 8, 3, sw2 * 0.6, false);
    bundle(16, 12, 3, sw2 * 0.6, false);

    // 乾いた風に舞う砂粒
    const d1 = f % 24;
    if (d1 < 14) {
      const dx = Math.min(21, 19 + Math.floor(d1 / 6));
      const dy = 4 + (d1 % 3 === 0 ? 1 : 0);
      post.push([dx, dy, DT]);
    }
    const d2 = (f + 12) % 24;
    if (d2 < 12) {
      post.push([21, 15 - Math.floor(d2 / 5), DT]);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return spice_drying_tower_8bit;
},
function(){
const ribbon_maypole_dance_8bit = (() => {
  // 虹色の紐が編まれる五月柱遊び 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const POLE = ["#b7c2d6", "#d9e1ef", "#f2f6fc", "#ffffff"];
  const GOLD = ["#945f18", "#cf9526", "#f7cb52", "#fff0a2"];
  const GRASS = ["#295c26", "#458a34", "#6cb846", "#a3dc64"];
  const LEAF = ["#1f592e", "#35873e", "#5cb550"];
  const FL = ["#ff6e9c", "#ffe054", "#fff8fc", "#68baff"];
  const RIBS = [
    ["#a61d30", "#e83d4a", "#ff8a8c"],
    ["#b87b12", "#f5bd2e", "#ffe882"],
    ["#1c4ea6", "#3484e8", "#86cbff"],
    ["#1e703c", "#3ab55a", "#8ef096"]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function drawRibbons(list) {
    for (const seg of list) {
      for (const [x, y, z, col] of seg) {
        px(x, y, z > 0.45 ? col[2] : z > -0.2 ? col[1] : col[0]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 11.5;

    // 地面の小さな芝生マウンド
    for (let y = 18; y <= 20; y++) {
      const hw = y === 19 ? 6 : 4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const c = y === 20 ? GRASS[0] : (x < cx ? GRASS[2] : GRASS[1]);
        px(x, y, c);
      }
    }
    px(7, 19, GRASS[3]); px(8, 19, FL[0]); px(15, 19, FL[1]); px(12, 20, FL[2]);

    // 8本の虹色リボンを前後2層に分離（すっきりと間合いを確保）
    const back = [], front = [];
    for (let r = 0; r < 8; r++) {
      const col = RIBS[r % 4];
      const dir = r % 2 === 0 ? 1 : -1;
      const s0 = r * Math.PI / 4 + dir * a;
      const bRun = [], fRun = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const y = 7 + t * 11;
        const rad = 1.5 + Math.pow(t, 1.38) * 7.0;
        const th = s0 + dir * t * 2.1;
        const x = cx + Math.cos(th) * rad;
        const z = Math.sin(th);
        if (z >= 0) fRun.push([x, y, z, col]);
        else bRun.push([x, y, z, col]);
      }
      if (bRun.length) back.push(bRun);
      if (fRun.length) front.push(fRun);
    }

    drawRibbons(back);

    // 白い五月柱＋巻き付いた編目リボン模様
    for (let y = 5; y <= 18; y++) {
      if (y >= 8 && y <= 13) {
        const p1 = (Math.floor((y - f / 6) + 24)) & 3;
        const p2 = (Math.floor((y + f / 6) + 24)) & 3;
        px(11, y, RIBS[y & 1 ? p1 : p2][2]);
        px(12, y, RIBS[y & 1 ? p2 : p1][1]);
      } else {
        px(11, y, POLE[3]);
        px(12, y, POLE[1]);
      }
    }
    px(10, 18, GOLD[2]); px(11, 18, GOLD[3]); px(12, 18, GOLD[2]); px(13, 18, GOLD[0]);

    drawRibbons(front);

    // 頂点の金フィニアルと広めの花輪クラウン
    px(11, 2, GOLD[3]); px(12, 2, GOLD[2]);
    px(11, 3, GOLD[2]); px(12, 3, GOLD[1]);
    for (let x = 6; x <= 17; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= 5.0) px(x, 5, LEAF[x < cx ? 2 : 1]);
      if (dx <= 5.6) px(x, 6, LEAF[dx > 4.0 ? 0 : 1]);
    }
    // 回転する花びら点
    for (let i = 0; i < 4; i++) {
      const fa = i * Math.PI / 2 + a * 0.5;
      const fx = Math.round(cx + Math.cos(fa) * 4.5);
      const fy = Math.round(5.6 + Math.sin(fa) * 0.8);
      px(fx, fy, FL[i]);
    }
    px(11, 4, POLE[3]); px(12, 4, GOLD[2]);

    // 舞う花びら2点
    const fy1 = 8 + Math.floor((f % P) * 0.2);
    if (fy1 <= 17) post.push([4 + (f % 16 < 8 ? 0 : 1), fy1, FL[0]]);
    const fy2 = 8 + Math.floor(((f + 24) % P) * 0.2);
    if (fy2 <= 17) post.push([19 - (f % 16 < 8 ? 0 : 1), fy2, FL[1]]);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return ribbon_maypole_dance_8bit;
},
function(){
const stained_glass_solderer_8bit = (() => {
  // 鉛線を組むステンド窓ガラス師 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const SK = ["#d49378", "#f0baa0", "#ffd8be"];
  const HR = ["#381f18", "#5c3322", "#875134"];
  const SH = ["#c6cfe0", "#ecf0f8"];
  const AP = ["#1a3e7a", "#2960b0", "#4586db", "#74b0f5"];
  const BT = "#523124";
  const BR = ["#cc902c", "#f5ca56"];
  const IR = ["#8a98b0", "#cbd6e6"];
  const GA = ["#15458c", "#2870cc", "#54a8f5", "#a6dcff"];
  const GB = ["#2094b8", "#52d0eb", "#b8f5ff"];
  const GG = ["#e8a82e", "#ffde66"];
  const LD = "#323a4a";
  const WD = ["#4f2d18", "#784826", "#a3663a"];
  const SP = ["#ff9a2e", "#ffe052", "#ffffff"];
  const SM = "#e6ecf8";
  const CK = "#f59590";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a * 2) > 0.55 ? 1 : 0;
    const tipY = 12 - (Math.sin(a) > 0.25 ? 1 : 0);
    const tipX = 7 + (Math.sin(a) > 0.45 ? 1 : 0);

    // 左手前の木製作業台と青いステンドグラス枠
    rect(2, 18, 8, 2, WD[1]);
    rect(2, 18, 8, 1, WD[2]);
    rect(3, 19, 1, 1, WD[0]);
    rect(8, 19, 1, 1, WD[0]);
    // ガラスパネル（中央に金ダイヤ、鉛線で区切られた青・水色片）
    for (let y = 10; y <= 17; y++) {
      for (let x = 2; x <= 8; x++) {
        if (x === 2 || x === 8 || y === 10 || y === 17) { px(x, y, LD); continue; }
        const dx = x - 5, dy = y - 13.5;
        if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) px(x, y, dy < 0 ? GG[1] : GG[0]);
        else if (x === 5 || y === 13) px(x, y, LD);
        else px(x, y, (dx * dy > 0) ? GA[x < 5 ? 2 : 1] : GB[y < 13 ? 1 : 0]);
      }
    }
    // ガラス片の光沢きらり
    const sh = (f % 24) < 8;
    if (sh) { px(4, 11, GA[3]); px(3, 12, GB[2]); }
    if ((f + 12) % 24 < 8) px(7, 15, GB[2]);

    // 職人（右側に立って左のガラスをハンダ付け）
    // ブーツ
    rect(13, 19, 2, 1, BT);
    rect(17, 19, 2, 1, BT);
    // シャツ肩と青い作業エプロン
    rect(12, 11 + bob, 8, 4, SH[1]);
    rect(13, 11 + bob, 6, 8 - bob, AP[1]);
    rect(13, 11 + bob, 2, 7 - bob, AP[2]);
    rect(18, 12 + bob, 1, 6 - bob, AP[0]);
    px(14, 11 + bob, BR[1]); px(17, 11 + bob, BR[1]);
    rect(14, 15 + bob, 4, 2, AP[0]);
    rect(14, 15 + bob, 3, 1, AP[3]);

    // 頭（茶髪・肌・保護眼鏡）
    rect(13, 3 + bob, 7, 3, HR[1]);
    rect(14, 3 + bob, 4, 1, HR[2]);
    rect(19, 5 + bob, 2, 4, HR[1]);
    rect(18, 4 + bob, 2, 2, HR[2]);
    rect(12, 6 + bob, 7, 4, SK[1]);
    rect(12, 6 + bob, 2, 2, SK[2]);
    px(13, 9 + bob, CK); px(17, 9 + bob, SK[0]);
    // 前髪
    px(12, 5 + bob, HR[1]); px(14, 5 + bob, HR[2]); px(16, 5 + bob, HR[1]);
    // 保護眼鏡（真鍮フレーム＋明るい水色レンズ＋白反射）
    rect(12, 6 + bob, 7, 2, BR[0]);
    px(13, 7 + bob, GB[1]); px(14, 7 + bob, K);
    px(13, 6 + bob, SP[2]);
    px(16, 7 + bob, GB[1]); px(17, 7 + bob, K);
    px(16, 6 + bob, SP[2]);
    rect(19, 7 + bob, 1, 1, WD[0]);

    // 左手と右腕＋ハンダごて
    px(9, 15, SK[2]);
    px(12, 13 + bob, SH[1]); px(11, 13 + bob, SK[2]);
    px(10, 13 + bob, WD[2]);
    px(9, tipY + 1, IR[0]);
    px(tipX, tipY, IR[1]);

    // ハンダ先端の小さな光・火花・煙
    if ((f % 8) < 5) {
      post.push([tipX, tipY, SP[2]]);
      if (tipX > 2) post.push([tipX - 1, tipY, SP[1]]);
      if (tipY > 2) post.push([tipX, tipY - 1, SP[0]]);
    }
    const sm = f % 16;
    if (sm < 10) post.push([tipX + (sm > 5 ? 1 : 0), tipY - 2 - Math.floor(sm / 4), SM]);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return stained_glass_solderer_8bit;
},
function(){
const lace_fingerless_gloves_8bit = (() => {
  // 指先が出る白いレース手袋 12fps・48コマ
  const S = 24, P = 48;
  const K = "#2b2342";
  const LC = ["#8a95b8", "#b8c2db", "#dde3f2", "#f4f6fc", "#ffffff"];
  const RB = ["#6e84b8", "#9eb4de", "#dce8ff"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function drawGlove(x0, y0, flip, sheenY) {
    // 指先の出た4本のレースカフ（短めオープンフィンガー）
    const rows = [
      ".W.W.W.W.",
      ".l.l.l.l.",
      ".WFWEWFW.",
      ".WeWeWeW.",
      ".WFWEWFW.",
      ".WeWeWeW.",
      ".BBBBBBB.",
      ".BBWPWBB.",
      "WFWEFWEFW",
      "WlWlWlWlW",
      ".W.W.W.W."
    ];
    const map = { W: LC[4], F: LC[3], l: LC[2], e: LC[0], E: LC[1], B: RB[1], P: LC[4] };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const dx = flip ? (row.length - 1 - i) : i;
        let c = map[ch];
        if (ch === "F" && Math.abs(j - sheenY) <= 1) c = LC[4];
        if (ch === "B" && i === 4) c = RB[2];
        if (ch === "B" && (i === 1 || i === 7)) c = RB[0];
        px(x0 + dx, y0 + j, c);
      }
    });
    // 親指カフ（外側へちょこんと開く）
    const tx = flip ? x0 + 9 : x0 - 1;
    px(tx, y0 + 3, LC[4]);
    px(tx, y0 + 4, LC[2]);
    px(tx, y0 + 5, LC[3]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const ly = Math.round(Math.sin(a) * 0.9);
    const ry = Math.round(Math.sin(a + 1.6) * 0.9);
    const sh = Math.floor((f % 24) / 24 * 12);

    // ペアの手袋を少し段差をつけて美しく並べる（占有率83〜87%に収める）
    drawGlove(4, 5 + ly, false, sh);
    drawGlove(11, 7 + ry, true, (sh + 5) % 12);

    // 指先とパールに柔らかな光沢きらめき
    const t1 = (f - 4 + P) % P;
    if (t1 < 8) {
      post.push([5, 3 + ly, LC[4]]);
      if (t1 > 1 && t1 < 6) {
        post.push([4, 3 + ly, LC[2]]);
        post.push([6, 3 + ly, LC[2]]);
      }
    }
    const t2 = (f - 28 + P) % P;
    if (t2 < 8) {
      post.push([18, 15 + ry, LC[4]]);
      if (t2 > 1 && t2 < 6) post.push([18, 14 + ry, LC[2]]);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return lace_fingerless_gloves_8bit;
}
]);
