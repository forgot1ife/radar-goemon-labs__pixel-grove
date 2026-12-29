window.pixelBatch("6941-8bit",[
function(){
const bass_clarinet_curved_8bit = (() => {
  // 先端が曲がった黒いバスクラリネット　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const pal = {
      d: "#14101f", k: "#26203a", b: "#3d355a", h: "#5b5280",
      S: "#e2eaf6", s: "#b5c3db", m: "#7d8ca8", n: "#4c5875",
      c: "#b8803c", C: "#e6b872"
    };

    // マウスピース〜黒い管体〜上向きに反った銀ベル
    art(3, 3, [
      "khd.............",
      ".kSs............",
      "..sSk...........",
      "...kc...........",
      "...kbs..........",
      "....bks.........",
      "....kbS.........",
      ".....bks...nmmm.",
      ".....kbs..mSSSSm",
      "......bks.nNNNNn",
      "......kbS.msSSsm",
      "......kbS.msSSsm",
      ".......bksmsSSsm",
      ".......kbmsSSsn.",
      "........msSSsn..",
      "........nmmm...."
    ], { ...pal, N: "#26203a" });

    // 下のU字ベンドの繋がりを強調
    px(10, 17, pal.m); px(11, 18, pal.m); px(12, 18, pal.s);
    px(13, 17, pal.s); px(14, 16, pal.S);
    px(10, 16, pal.k); px(11, 17, pal.b);
    px(10, 14, pal.s); px(11, 15, pal.S);

    // キーのきらめきアニメーション
    const kIdx = Math.floor(f / 4) % 5;
    const keys = [[6, 7], [7, 9], [8, 11], [9, 13], [10, 15]];
    const [kx, ky] = keys[kIdx];
    px(kx, ky, "#ffffff");

    // 銀ベルの内部から深い青紫の音波弧がくっきり広がる
    const waves = [0, 16, 32];
    for (const off of waves) {
      const p = ((f + off) % N) / N;
      const r = 1.9 + p * 5.8;
      const c = p < 0.32 ? "#3a2980" : (p < 0.62 ? "#6149c4" : (p < 0.85 ? "#9680f0" : "#d4caff"));
      const cx = 16, cy = 9.8;
      for (const a of [-0.95, -0.6, -0.25, 0.1, 0.45, 0.8]) {
        const wx = Math.round(cx + Math.sin(a) * r);
        const wy = Math.round(cy - Math.cos(a) * r * 0.85);
        if (wx >= 11 && wx <= 21 && wy >= 2 && wy <= 9) {
          dot(wx, wy, c);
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
return bass_clarinet_curved_8bit;
},
function(){
const desert_rain_frog_8bit = (() => {
  // ぷっくり丸いフクラガエル　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 息を吸ってぷっくり膨らみ、きゅっと戻る呼吸リズム
    const t = f / N;
    let puff = 0;
    if (t < 0.28) puff = Math.sin(t / 0.28 * Math.PI * 0.5);
    else if (t < 0.56) puff = 1;
    else if (t < 0.80) puff = Math.cos((t - 0.56) / 0.24 * Math.PI * 0.5);

    const rx = 7.6 + puff * 1.3;
    const ry = 6.2 + puff * 1.5;
    const cx = 11.5;
    const cy = 13.4 - puff * 0.8;

    const L = "#fae0b4", T = "#e6ba88", M = "#c48f60", D = "#966542";
    const B = "#fff4dc", b = "#edd6b2", bs = "#ccb08c";
    const S0 = "#6b462e", S1 = "#4f3120";
    const BL = "#e88c74";

    for (let y = 5; y <= 19; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          if (dy > 0.22 && Math.abs(dx) < 0.68) {
            px(x, y, dy > 0.62 ? bs : (dy > 0.42 ? b : B));
          } else if (dy < -0.45 && Math.abs(dx) < 0.62) {
            px(x, y, L);
          } else if (dy > 0.36 || dx > 0.66) {
            px(x, y, D);
          } else if (dx > 0.36 || dy > 0.08) {
            px(x, y, M);
          } else {
            px(x, y, T);
          }
        }
      }
    }

    // 脇腹だけの砂色斑点（顔まわりをすっきり見せる）
    const sy = Math.round(cy);
    const spots = [[5, sy], [18, sy], [6, sy + 2], [17, sy + 2]];
    for (let i = 0; i < spots.length; i++) {
      const [sx, ssy] = spots[i];
      if (g[ssy * S + sx]) px(sx, ssy, i % 2 === 0 ? S0 : S1);
    }

    // ぷっくり頬の赤み
    if (puff > 0.25) {
      px(6, Math.round(cy + 1), BL);
      px(17, Math.round(cy + 1), BL);
    }

    // 丸くて愛らしい困り目（黒縁＋白キラリ＋琥珀の輪郭）
    const ey = Math.round(cy - 2.4 - puff * 0.5);
    const blink = (f >= 38 && f <= 40);
    // 左目
    px(7, ey - 1, S0); px(8, ey - 1, D); px(9, ey - 1, M);
    // 右目
    px(14, ey - 1, M); px(15, ey - 1, D); px(16, ey - 1, S0);
    if (blink) {
      px(7, ey, S1); px(8, ey, S1); px(9, ey, S1);
      px(14, ey, S1); px(15, ey, S1); px(16, ey, S1);
    } else {
      px(7, ey, K); px(8, ey, K); px(9, ey, S1);
      px(7, ey + 1, S0); px(8, ey + 1, K); px(9, ey + 1, D);
      px(8, ey, "#fffdf7");

      px(14, ey, S1); px(15, ey, K); px(16, ey, K);
      px(14, ey + 1, D); px(15, ey + 1, K); px(16, ey + 1, S0);
      px(15, ey, "#fffdf7");
    }

    // への字の小さな困り口
    const my = Math.round(cy + 1.0);
    px(10, my + 1, S1); px(11, my, S1); px(12, my, S1); px(13, my + 1, S1);

    // ちょこんと出た短い手足
    px(6, 18, M); px(6, 19, D); px(7, 19, S0);
    px(16, 19, S0); px(17, 19, D); px(17, 18, M);
    px(9, 19, bs); px(14, 19, bs);

    // 息を吐くときの小さな水色泡粒
    if (t >= 0.72 && t <= 0.90) {
      const p = (t - 0.72) / 0.18;
      dot(12 + Math.round(p * 1.4), Math.round(my - 1 - p * 2.5), "#9ec9e6");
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
return desert_rain_frog_8bit;
},
function(){
const limestone_karst_sink_8bit = (() => {
  // 緑が覗くカルストのすり鉢窪地　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cx = 11.5, cy = 14.0;

    // ゴツゴツした石灰岩のすり鉢外壁
    for (let y = 8; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - cx) / 8.5;
        const dy = (y - cy) / 5.7;
        const crag = Math.sin(x * 1.4 + y * 0.9) * 0.11;
        if (dx * dx + dy * dy <= 1.0 + crag) {
          if (y <= 10) {
            px(x, y, (x + y) % 3 === 0 ? "#ffffff" : "#eaedf2");
          } else if (y <= 13) {
            px(x, y, dx < -0.35 ? "#eaedf2" : (dx > 0.45 ? "#8f9cb3" : "#c3ccd9"));
          } else if (y <= 17) {
            px(x, y, dx < -0.25 ? "#c3ccd9" : ((x + y) % 4 === 0 ? "#606c85" : "#8f9cb3"));
          } else {
            px(x, y, dx < 0.0 ? "#606c85" : "#3a435a");
          }
        }
      }
    }
    // 岩肌の割れ目テクスチャ
    px(5, 16, "#606c85"); px(6, 17, "#3a435a");
    px(15, 17, "#3a435a"); px(17, 15, "#606c85");
    px(18, 12, "#8f9cb3"); px(4, 12, "#ffffff");

    // すり鉢の奥の暗い岩壁
    for (let y = 10; y <= 16; y++) {
      for (let x = 6; x <= 17; x++) {
        const dx = (x - cx) / 5.8;
        const dy = (y - 13.0) / 3.0;
        if (dx * dx + dy * dy <= 1.0) {
          if (y <= 11) px(x, y, "#222b3d");
          else if (y === 12) px(x, y, "#36455c");
          else px(x, y, "#526680");
        }
      }
    }

    // 底に茂る鮮やかな若草
    const sway = Math.round(Math.sin(f / N * Math.PI * 4) * 0.6);
    for (let y = 12; y <= 15; y++) {
      for (let x = 7; x <= 16; x++) {
        const dx = (x - cx) / 4.9;
        const dy = (y - 13.8) / 1.9;
        if (dx * dx + dy * dy <= 1.0) {
          if (y === 12) px(x, y, "#256e35");
          else if (y === 13) px(x, y, ((x + sway) % 2 === 0) ? "#7ad452" : "#44a142");
          else if (y === 14) px(x, y, (x % 3 === 0) ? "#c2f078" : "#44a142");
          else px(x, y, "#144225");
        }
      }
    }
    px(9 + sway, 12, "#7ad452");
    px(12 - sway, 12, "#c2f078");
    px(14 + sway, 12, "#44a142");
    px(11, 14, "#755640");
    px(13, 13, "#fff07c");

    // 窪地の上をふわりと舞う小さな白い蝶（濃い体＆青い縁でくっきり視認）
    const p = f / N;
    const by = Math.round(7.0 - Math.sin(p * Math.PI) * 3.2);
    const bx = Math.round(12 + Math.sin(p * Math.PI * 2) * 3.0);
    const flap = Math.floor(f / 3) % 2 === 0;
    dot(bx, by, "#251728");
    if (flap) {
      dot(bx - 1, by, "#fffef9"); dot(bx + 1, by, "#fffef9");
      dot(bx - 1, by - 1, "#72aef0"); dot(bx + 1, by - 1, "#72aef0");
      dot(bx - 2, by, "#3a435a"); dot(bx + 2, by, "#3a435a");
    } else {
      dot(bx, by - 1, "#fffef9");
      dot(bx - 1, by - 1, "#72aef0");
      dot(bx + 1, by - 1, "#3a435a");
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
return limestone_karst_sink_8bit;
},
function(){
const split_ergo_keyboard_8bit = (() => {
  // 左右に分かれた分割キーボード　12fps・48コマ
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawHalf(cx, cy, ang, waveX, isRight) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hw = 2.8, hh = 4.1;
    // 外枠ケース（角張ったエルゴ長方形）
    for (let y = 6; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        const ux = (x - cx) * ca + (y - cy) * sa;
        const uy = -(x - cx) * sa + (y - cy) * ca;
        if (Math.abs(ux) <= hw && Math.abs(uy) <= hh) {
          let c = "#282c42";
          if (uy < -hh + 0.9) c = "#565e85";
          else if (uy > hh - 1.1) c = "#191b29";
          else if ((isRight && ux > hw - 0.9) || (!isRight && ux < -hw + 0.9)) c = "#191b29";
          px(x, y, c);
        }
      }
    }
    // 3列×4行のくっきり光る水色キーキャップ
    for (let r = 0; r < 4; r++) {
      for (let cIdx = 0; cIdx < 3; cIdx++) {
        const lu = -1.7 + cIdx * 1.7;
        const lv = -2.6 + r * 1.7;
        const kx = Math.round(cx + lu * ca - lv * sa);
        const ky = Math.round(cy + lu * sa + lv * ca);
        const d = Math.abs(kx - waveX);
        let col = "#17597a";
        if (r === 3 && ((isRight && cIdx === 0) || (!isRight && cIdx === 2))) col = "#278cb8";
        if (d < 1.3) col = "#e3fbff";
        else if (d < 2.6) col = "#9ce7ff";
        else if (d < 4.0) col = "#4ec2eb";
        else if (d < 5.5) col = "#278cb8";
        px(kx, ky, col);
      }
    }
  }

  function scene(f) {
    const waveX = (f / N) * 24 - 2;

    // 上部を繋ぐ水色の編み込みカールコード
    const cable = [
      [8, 8], [9, 7], [9, 6], [10, 5], [11, 4],
      [12, 4], [13, 5], [14, 6], [14, 7], [15, 8]
    ];
    const pulseIdx = Math.floor(f / 4) % cable.length;
    for (let i = 0; i < cable.length; i++) {
      const [cx, cy] = cable[i];
      px(cx, cy, i === pulseIdx ? "#e3fbff" : (i % 2 === 0 ? "#2c82ad" : "#56bae3"));
      if (cy >= 5 && cy <= 7) px(cx, cy + 1, "#1a4d6b");
    }

    // ハの字に並んだ鋭角な左右の分割キーボード（中央にすき間あり）
    drawHalf(6.3, 13.7, -0.24, waveX, false);
    drawHalf(16.7, 13.7, 0.24, waveX, true);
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
return split_ergo_keyboard_8bit;
},
function(){
const electric_raclette_grill_8bit = (() => {
  // 小皿が並ぶ電気ラクレット機　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 5 >= 3) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 1.9) * 0.7);
      dot(sx, y - k, k === h - 1 ? "#c0cadc" : "#6b7794");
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const glow = (Math.sin(f / N * Math.PI * 2 * 2) + 1) * 0.5;
    const hHot = glow > 0.6 ? "#fff09c" : (glow > 0.3 ? "#ffaa3d" : "#f56622");
    const hMid = glow > 0.5 ? "#ffaa3d" : "#f56622";
    const hLow = glow > 0.4 ? "#c43318" : "#7d1810";

    // 上段の黒い鉄板
    for (let x = 4; x <= 19; x++) {
      px(x, 8, x % 3 === 0 ? "#8282a8" : "#5e5e7d");
      px(x, 9, "#414159");
      px(x, 10, "#2a293b");
    }
    // 鉄板の上の食材（左に肉・右にチーズ）
    px(7, 7, "#a84e2b"); px(8, 7, "#e67c4c"); px(9, 7, "#a84e2b");
    px(14, 7, "#ffc83d"); px(15, 7, "#ffea82");
    px(7, 8, "#5e2d1a"); px(8, 8, "#a84e2b"); px(9, 8, "#5e2d1a");
    px(14, 8, "#db921f"); px(15, 8, "#ffc83d");

    // 木のサイド取っ手
    px(3, 10, "#ab6a36"); px(3, 11, "#784523");
    px(20, 10, "#d49456"); px(20, 11, "#784523");

    // 本体の側面フレームと脚
    for (let y = 11; y <= 17; y++) {
      px(4, y, "#414159"); px(5, y, "#2a293b");
      px(18, y, "#2a293b"); px(19, y, "#191724");
    }
    for (let x = 4; x <= 19; x++) px(x, 17, "#191724");

    // 赤熱ヒーター部（じんわり脈動）
    for (let x = 6; x <= 17; x++) {
      px(x, 11, (x + Math.floor(f / 6)) % 3 === 0 ? hHot : hMid);
      px(x, 12, x % 2 === 0 ? hMid : hLow);
      px(x, 13, hLow);
    }

    // 二枚の小さなチーズトレイと木の柄
    const bubble = Math.floor(f / 8) % 2;
    for (const tx of [6, 13]) {
      for (let x = tx; x <= tx + 4; x++) {
        px(x, 14, (x === tx + 1 + bubble) ? "#fff9d4" : "#ffea82");
        px(x, 15, x === tx + 4 ? "#a66014" : "#ffc83d");
        px(x, 16, "#2a293b");
      }
    }
    // 左と右の手前へ伸びる木製ハンドル
    px(8, 17, "#d49456"); px(7, 18, "#ab6a36"); px(6, 19, "#784523");
    px(15, 17, "#d49456"); px(16, 18, "#ab6a36"); px(17, 19, "#784523");

    // チーズと鉄板の湯気
    steam(8, 5, 3, f, 0);
    steam(12, 5, 3, f, 1);
    steam(15, 5, 3, f, 2);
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
return electric_raclette_grill_8bit;
},
function(){
const tin_windup_ladybug_8bit = (() => {
  // ぜんまい仕掛けの赤いテントウムシ　12fps・48コマ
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f / N * Math.PI * 2;
    const bounce = Math.sin(a * 4) > 0.45 ? -1 : 0;
    const step = Math.floor(f / 4) % 2;

    // 背中の銀のぜんまいねじ鍵（左右の輪がくるくる回転）
    const kx = 13;
    for (let y = 6; y <= 10; y++) {
      px(kx, y + bounce, y <= 7 ? "#e6eef8" : "#7f8fa8");
    }
    const cosK = Math.cos(a * 2);
    const kw = Math.round(Math.abs(cosK) * 3.0);
    if (kw === 0) {
      px(kx, 3 + bounce, "#ffffff");
      px(kx, 4 + bounce, "#e6eef8");
      px(kx, 5 + bounce, "#b7c6de");
      px(kx, 6 + bounce, "#7f8fa8");
    } else if (kw === 1) {
      px(kx - 1, 4 + bounce, "#e6eef8"); px(kx, 4 + bounce, "#ffffff"); px(kx + 1, 4 + bounce, "#b7c6de");
      px(kx - 1, 5 + bounce, "#b7c6de"); px(kx, 5 + bounce, "#7f8fa8"); px(kx + 1, 5 + bounce, "#4b5873");
      px(kx, 6 + bounce, "#7f8fa8");
    } else {
      const hiSide = cosK >= 0 ? -1 : 1;
      // 左と右に広がる丸いねじ羽根（中心は細くスッキリ）
      for (const s of [-1, 1]) {
        const hi = s === hiSide ? "#ffffff" : "#b7c6de";
        const mid = s === hiSide ? "#e6eef8" : "#7f8fa8";
        const edge = s === hiSide ? "#b7c6de" : "#4b5873";
        px(kx + s, 4 + bounce, hi);
        px(kx + s * 2, 3 + bounce, hi);
        px(kx + s * kw, 4 + bounce, mid);
        px(kx + s * kw, 5 + bounce, edge);
        px(kx + s * 2, 6 + bounce, edge);
        px(kx + s, 5 + bounce, mid);
      }
      px(kx, 5 + bounce, "#7f8fa8");
      px(kx, 4 + bounce, "#b7c6de");
    }

    // 触角（左を向いてぴょこぴょこ揺れる）
    const antY = bounce + (Math.sin(a * 4 + 1) > 0.5 ? -1 : 0);
    px(5, 11 + antY, "#4b4963"); px(4, 10 + antY, "#d92b36");
    px(7, 10 + antY, "#4b4963"); px(6, 9 + antY, "#d92b36");

    // 頭（黒ブリキ・パッチリ白い瞳）
    for (let y = 12; y <= 17; y++) {
      for (let x = 5; x <= 8; x++) {
        if ((x === 5 && y === 12) || (x === 5 && y === 17)) continue;
        px(x, y + bounce, y <= 13 ? "#4b4963" : (x === 5 ? "#2e2c40" : "#191724"));
      }
    }
    px(6, 14 + bounce, "#ffffff");
    px(6, 15 + bounce, "#e6eef8");
    px(7, 15 + bounce, "#7f8fa8");

    // 赤いブリキの丸い翅と黒水玉
    const shimmer = 10 + (Math.floor(f / 8) % 4);
    for (let y = 10; y <= 17; y++) {
      for (let x = 8; x <= 19; x++) {
        const dx = (x - 13.5) / 6.0;
        const dy = (y - 16.5) / 6.9;
        if (dx * dx + dy * dy <= 1.0 && y <= 17) {
          let c = "#d92b36";
          if (y <= 11 && x >= 10 && x <= 15) c = "#f5564e";
          if (y === 11 && x >= shimmer && x <= shimmer + 1) c = "#ff948a";
          if (y >= 16) c = "#9e1828";
          if (y === 17) c = "#5e0d1c";
          px(x, y + bounce, c);
        }
      }
    }
    // 翅の黒水玉
    const spots = [[10, 13], [11, 13], [14, 12], [15, 12], [13, 15], [14, 15], [17, 14]];
    for (const [sx, sy] of spots) px(sx, sy + bounce, "#191724");
    for (let x = 9; x <= 18; x++) px(x, 17 + bounce, x % 3 === 0 ? "#f0be4a" : "#5e0d1c");

    // 短く元気な足（交互にトコトコ）
    px(8 + step, 18, "#4b5873"); px(8 + step, 19, "#7f8fa8");
    px(12 - step, 18, "#4b5873"); px(12 - step, 19, "#7f8fa8");
    px(16 + step, 18, "#4b5873"); px(16 + step, 19, "#7f8fa8");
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
return tin_windup_ladybug_8bit;
},
function(){
const ceramic_butter_bell_crock_8bit = (() => {
  // 水で密閉する陶器のバター壺　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const lift = (t > 0.15 && t < 0.72) ? (Math.sin((t - 0.15) / 0.57 * Math.PI) > 0.5 ? -2 : -1) : 0;
    const shineX = Math.floor(t * 24);

    // クリーム色の丸い陶器カップ（水密容器の下側）
    for (let y = 12; y <= 19; y++) {
      const half = y === 19 ? 5 : (y === 18 ? 6 : 6.5);
      for (let x = Math.round(11.5 - half); x <= Math.round(11.5 + half); x++) {
        if (x < 5 || x > 18) continue;
        let c = "#eae0ce";
        if (x <= 8) c = "#fff9ed";
        if (x >= 16) c = "#cbbca7";
        if (y === 19) c = "#9e8f7f";
        if (y === 14 || y === 15) {
          c = x <= 8 ? "#82c0f7" : (x >= 16 ? "#295da8" : "#488de0");
        }
        if (y === 12) c = x <= 10 ? "#a2e0fa" : "#5bb2db";
        if (x + (y - 12) === shineX && x <= 16) c = "#fffef9";
        px(x, y, c);
      }
    }
    // 蓋が少し持ち上がると覗く水面のきらめき
    if (lift < 0) {
      for (let x = 6; x <= 17; x++) {
        px(x, 11, (x + Math.floor(f / 4)) % 3 === 0 ? "#e8faff" : "#a2e0fa");
      }
      if (lift === -2) {
        for (let x = 7; x <= 16; x++) px(x, 10, "#2f7ba8");
        px(11, 10, "#fff5b8"); px(12, 10, "#ffdc61");
      }
    }

    // 上に伏せた青い持ち手付き蓋
    const ly = lift;
    // 蓋のつば
    for (let x = 4; x <= 19; x++) {
      px(x, 11 + ly, x <= 8 ? "#82c0f7" : (x >= 16 ? "#19386b" : "#295da8"));
      px(x, 10 + ly, x <= 8 ? "#d1eeff" : (x >= 16 ? "#295da8" : "#488de0"));
    }
    // ドーム本体
    for (let y = 7; y <= 9; y++) {
      const half = y === 7 ? 3.5 : (y === 8 ? 5.5 : 6.5);
      for (let x = Math.round(11.5 - half); x <= Math.round(11.5 + half); x++) {
        let c = "#488de0";
        if (x <= 9) c = "#82c0f7";
        if (x === 8 && y === 8) c = "#d1eeff";
        if (x >= 15) c = "#295da8";
        if (x >= 17) c = "#19386b";
        if (x + y - 7 === shineX) c = "#fffef9";
        px(x, y + ly, c);
      }
    }
    // 丸い持ち手ツマミ
    px(11, 6 + ly, "#295da8"); px(12, 6 + ly, "#19386b");
    px(10, 5 + ly, "#82c0f7"); px(11, 5 + ly, "#d1eeff"); px(12, 5 + ly, "#488de0"); px(13, 5 + ly, "#295da8");
    px(11, 4 + ly, "#fffef9"); px(12, 4 + ly, "#82c0f7");

    // 釉薬の艶キラリ
    if (f % 24 >= 8 && f % 24 <= 12) {
      dot(15, 6 + ly, "#fffef9");
      dot(16, 6 + ly, "#d1eeff");
      dot(15, 5 + ly, "#d1eeff");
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
return ceramic_butter_bell_crock_8bit;
},
function(){
const gymnastic_hoop_spin_8bit = (() => {
  // 新体操のきらめく黄金フープ　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f / N * Math.PI * 2;
    const tilt = Math.sin(a) * 0.35;
    const squash = 0.72 + 0.28 * Math.abs(Math.cos(a));
    const cx = 11.5, cy = 11.5;
    const rx = 7.4 * squash;
    const ry = 7.5;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const ux = x - cx, uy = y - cy;
        const px0 = ux * ct + uy * st;
        const py0 = -ux * st + uy * ct;
        const nx = px0 / Math.max(2.6, rx);
        const ny = py0 / ry;
        const d = Math.hypot(nx, ny);
        const thick = 0.19;
        if (d >= 1.0 - thick && d <= 1.0 + thick * 0.75) {
          const ang = Math.atan2(ny, nx);
          const band = (ang * 4.5 + a * 3 + Math.PI * 10) % (Math.PI * 2);
          const isBlue = band > Math.PI;
          const rimBright = Math.abs(d - 0.96) < 0.08 && (ux + uy < 2);
          const rimDark = d > 1.04 || (ux + uy > 6);
          if (isBlue) {
            px(x, y, rimBright ? "#ebfbff" : (rimDark ? "#16527d" : (d < 0.96 ? "#a8e5ff" : "#57bcf0")));
          } else {
            px(x, y, rimBright ? "#fff6b0" : (rimDark ? "#ab6d16" : (d < 0.96 ? "#ffda5c" : "#e6a728")));
          }
        }
      }
    }

    // 回転に追従するきらめき粒
    const sAng = a * 2 + 0.6;
    const sx = Math.round(cx + Math.cos(sAng) * Math.max(3.2, rx) * ct - Math.sin(sAng) * ry * st);
    const sy = Math.round(cy + Math.cos(sAng) * Math.max(3.2, rx) * st + Math.sin(sAng) * ry * ct);
    dot(sx, sy, "#ffffff");
    if (sx > 2) dot(sx - 1, sy, "#fff6b0");
    if (sx < 21) dot(sx + 1, sy, "#a8e5ff");
    if (sy > 2) dot(sx, sy - 1, "#fff6b0");
    if (sy < 21) dot(sx, sy + 1, "#a8e5ff");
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
return gymnastic_hoop_spin_8bit;
},
function(){
const pedestrian_count_clock_8bit = (() => {
  // 残り時間を示す歩行者カウント灯　12fps・48コマ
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 歩行者カウント灯（文字なし）
    // 上下の本体ハウジング
    for (let y = 3; y <= 18; y++) {
      for (let x = 7; x <= 16; x++) {
        if ((x === 7 || x === 16) && y === 3) continue;
        let c = "#25293b";
        if (x === 7) c = "#5b6485";
        else if (x === 8) c = "#3c435e";
        else if (x === 16) c = "#161824";
        if (y === 3) c = x <= 11 ? "#828db0" : "#5b6485";
        if (y === 18) c = "#161824";
        px(x, y, c);
      }
    }
    // 側面の取付金具と下の支柱
    px(6, 7, "#3c435e"); px(6, 14, "#3c435e");
    px(17, 7, "#161824"); px(17, 14, "#161824");
    for (let y = 19; y <= 20; y++) {
      px(10, y, "#3c435e"); px(11, y, "#5b6485");
      px(12, y, "#25293b"); px(13, y, "#161824");
    }

    // 上段：緑の歩く人ランプのガラス背景
    for (let y = 4; y <= 10; y++) {
      for (let x = 9; x <= 14; x++) {
        px(x, y, y === 4 ? "#1b3836" : "#0b1718");
      }
    }
    // 下段：カウント目盛りランプのガラス背景
    for (let y = 12; y <= 16; y++) {
      for (let x = 9; x <= 14; x++) {
        px(x, y, "#0b1718");
      }
    }
    // 真ん中の仕切りひさし
    for (let x = 8; x <= 15; x++) px(x, 11, "#3c435e");

    // 残り段階（5段階が一段ずつ減り、最後は黄橙に点滅）
    const warn = f >= 36;
    const blinkOn = Math.floor(f / 3) % 2 === 0;
    const barsLeft = warn ? (blinkOn ? 1 : 0) : (5 - Math.floor(f / 7.2));
    const walkCol = warn ? (blinkOn ? "#ffd242" : "#874d0f") : "#57f09a";
    const walkHi = warn ? (blinkOn ? "#fff8b8" : "#874d0f") : "#c9ffe0";
    const walkMid = warn ? (blinkOn ? "#db921c" : "#874d0f") : "#24b06b";

    // 歩く人マーク（足が交互に一歩ずつ動く）
    const stride = Math.floor(f / 6) % 2 === 0;
    // 頭
    px(11, 5, walkHi); px(12, 5, walkCol);
    // 胴体と腕
    px(11, 6, walkCol); px(12, 6, walkMid);
    px(11, 7, walkCol); px(12, 7, walkMid);
    px(10, stride ? 7 : 6, walkMid);
    px(13, stride ? 6 : 7, walkMid);
    // 脚
    if (stride) {
      px(10, 8, walkCol); px(10, 9, walkMid);
      px(12, 8, walkCol); px(13, 9, walkMid);
    } else {
      px(11, 8, walkCol); px(11, 9, walkMid);
      px(12, 8, walkCol); px(12, 9, walkMid);
    }

    // 下部の光る目盛り棒（1pxの暗い隙間で3段の目盛り棒としてくっきり表示）
    const activeBars = warn ? (blinkOn ? 1 : 0) : Math.max(1, 3 - Math.floor(f / 12));
    const barYs = [16, 14, 12];
    for (let b = 0; b < barYs.length; b++) {
      const y = barYs[b];
      const lit = b < activeBars;
      for (let x = 9; x <= 14; x++) {
        if (!lit) {
          px(x, y, "#122626");
        } else if (warn) {
          px(x, y, (x === 9 || x === 14) ? "#db921c" : (x === 11 ? "#fff8b8" : "#ffd242"));
        } else {
          px(x, y, (x === 9 || x === 14) ? "#24b06b" : (x === 11 && b === activeBars - 1 ? "#c9ffe0" : "#57f09a"));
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
return pedestrian_count_clock_8bit;
},
function(){
const stained_glass_cullet_8bit = (() => {
  // 色とりどりのステンドガラス塊　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function block(x, y, w, h, hi, main, sh, dk, gl) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let c = main;
        if (j === 0 || i === 0) c = hi;
        if (j === h - 1 || i === w - 1) c = sh;
        if (j === h - 1 && i === w - 1) c = dk;
        if (j === 0 && i === 0) c = gl;
        px(x + i, y + j, c);
      }
    }
  }

  function scene(f) {
    // 後ろの青いガラス塊（左上と右上）
    block(9, 5, 5, 5, "#8fd4ff", "#3d95eb", "#1f59b8", "#142f78", "#e6f7ff");
    block(14, 7, 5, 6, "#8fd4ff", "#3d95eb", "#1f59b8", "#142f78", "#e6f7ff");
    // 左上の緑ガラス塊
    block(5, 7, 4, 5, "#8af0c4", "#38c488", "#1b8a60", "#0c4f38", "#e6fff4");
    // 左側の琥珀ガラス塊
    block(4, 11, 5, 6, "#ffd966", "#f29d22", "#bd6614", "#733708", "#fff8cc");
    // 中央の赤いガラス塊（宝石の主役）
    block(8, 9, 6, 6, "#ff8aa0", "#e33952", "#a81c36", "#660e22", "#ffe6ec");
    // 右下の琥珀ガラス塊
    block(14, 12, 5, 6, "#ffd966", "#f29d22", "#bd6614", "#733708", "#fff8cc");
    // 下中央の鮮やかな緑ガラス塊
    block(8, 15, 6, 4, "#8af0c4", "#38c488", "#1b8a60", "#0c4f38", "#e6fff4");

    // 鋭い面同士の境界エッジ
    px(8, 10, "#ffe6ec"); px(9, 10, "#ff8aa0");
    px(14, 8, "#e6f7ff"); px(4, 12, "#fff8cc");
    px(8, 16, "#e6fff4"); px(14, 13, "#fff8cc");

    // 各エッジが宝石のように次々白光を弾く
    const glints = [
      { x: 9, y: 5, c: "#e6f7ff" },
      { x: 14, y: 7, c: "#e6f7ff" },
      { x: 8, y: 9, c: "#ffe6ec" },
      { x: 4, y: 11, c: "#fff8cc" },
      { x: 8, y: 15, c: "#e6fff4" },
      { x: 15, y: 12, c: "#fff8cc" }
    ];
    const slot = (f / N) * glints.length;
    for (let i = 0; i < glints.length; i++) {
      let d = Math.abs(slot - i);
      if (d > glints.length / 2) d = glints.length - d;
      if (d < 0.78) {
        const gl = glints[i];
        px(gl.x, gl.y, "#ffffff");
        if (d < 0.42) {
          dot(gl.x - 1, gl.y, gl.c);
          dot(gl.x + 1, gl.y, gl.c);
          dot(gl.x, gl.y - 1, "#ffffff");
          dot(gl.x, gl.y + 1, gl.c);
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
return stained_glass_cullet_8bit;
}
]);
