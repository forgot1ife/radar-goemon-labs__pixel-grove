window.pixelBatch("9231-8bit",[
function(){
const bld_lighthouse_red_8bit = (() => {
  const S = 24, N = 48;
  const K = "#221628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#dc3834", r: "#9e1c26", rh: "#ff7466",
    W: "#eef4fc", w: "#a8b8d2", M: "#ffffff",
    IR: "#424c6c", ir: "#24283e",
    RK: "#7c7a92", rk: "#464458",
    G: "#50a852",
    SW: "#2f84d6", sw: "#1c5498", foam: "#9ae0ff",
    WD: "#6e4022",
    L1: "#ffbc2c", L2: "#ffe672", L3: "#fffbd0"
  };
  let g = [], post = [], glow = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
  }
  function beam(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    glow.push([x, y, P[c] || c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (const [x, y, c] of glow) out[y * S + x] = c;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) out[i] = g[i];
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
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
    const p = f / N;
    const rot = p * Math.PI * 2;
    const rStr = Math.max(0, Math.sin(rot));
    const lStr = Math.max(0, -Math.sin(rot));
    const front = Math.max(0, Math.cos(rot));

    // 左右へゆったり回転照射する黄金の光線
    if (rStr > 0.12) {
      const len = Math.round(3 + rStr * 6);
      for (let d = 1; d <= len; d++) {
        const spread = d > 4 ? 2 : 1;
        for (let dy = -spread; dy <= spread; dy++) {
          if (Math.abs(dy) === 2 && d < 5) continue;
          beam(13 + d, 7 + dy, Math.abs(dy) === 0 ? "L3" : (d < len - 1 ? "L2" : "L1"));
        }
      }
    }
    if (lStr > 0.12) {
      const len = Math.round(3 + lStr * 6);
      for (let d = 1; d <= len; d++) {
        const spread = d > 4 ? 2 : 1;
        for (let dy = -spread; dy <= spread; dy++) {
          if (Math.abs(dy) === 2 && d < 5) continue;
          beam(10 - d, 7 + dy, Math.abs(dy) === 0 ? "L3" : (d < len - 1 ? "L2" : "L1"));
        }
      }
    }

    // 岩の岬と緑・揺れる青い海波
    for (let y = 17; y <= 19; y++) {
      const hw = y === 17 ? 5 : (y === 18 ? 7 : 8);
      for (let x = 11 - hw; x <= 12 + hw; x++) {
        px(x, y, y === 17 ? (Math.abs(x - 11.5) < 4 ? "G" : "RK") : (x < 12 ? "RK" : "rk"));
      }
    }
    for (let x = 3; x <= 20; x++) {
      const wv = Math.sin(x * 0.65 - rot * 2) > 0.35;
      px(x, 19, wv ? "foam" : "SW");
      px(x, 20, x % 4 === 0 && !wv ? "SW" : "sw");
    }

    // 赤白ストライプの円筒灯台本体
    for (let y = 10; y <= 17; y++) {
      const hw = y < 12 ? 2 : (y < 15 ? 3 : 4);
      const isRed = y === 10 || y === 11 || y === 14 || y === 15;
      for (let x = 12 - hw; x <= 11 + hw; x++) {
        let c;
        if (isRed) c = x <= 10 ? "rh" : (x >= 13 ? "r" : "R");
        else c = x <= 10 ? "M" : (x >= 13 ? "w" : "W");
        px(x, y, c);
      }
    }
    // 小さな扉と丸窓
    px(11, 16, "WD"); px(12, 16, "WD"); px(11, 17, "WD"); px(12, 17, "WD");
    px(11, 13, "ir"); px(12, 12, "L2");

    // バルコニー手すり
    rect(8, 9, 8, 1, "IR");
    rect(8, 10, 8, 1, "ir");

    // 光る灯室と赤いドーム屋根・避雷針
    rect(9, 6, 6, 3, front > 0.45 ? "M" : "L3");
    px(9, 6, "IR"); px(14, 6, "IR");
    px(9, 7, "IR"); px(14, 7, "IR");
    px(9, 8, "IR"); px(14, 8, "IR");
    px(11, 7, front > 0.35 ? "M" : "L2"); px(12, 7, "M");
    // 赤いドーム屋根
    rect(9, 5, 6, 1, "R");
    rect(10, 4, 4, 1, "rh");
    px(11, 3, "L2"); px(12, 3, "L1");

    // 正面を向いたときの輝きスター
    if (front > 0.55) {
      dot(11, 7, "M"); dot(12, 7, "M");
      dot(10, 7, "L3"); dot(13, 7, "L3");
      dot(11, 6, "L3"); dot(12, 8, "L3");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    glow = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bld_lighthouse_red_8bit;
},
function(){
const bld_castle_gate_8bit = (() => {
  const S = 24, N = 48;
  const K = "#221a2a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s0: "#464658", s1: "#6e6e84", s2: "#9898b0", s3: "#c6c6dc",
    VD: "#161220",
    IR: "#7884a4", ir: "#3e465e",
    B: "#3a78e8", b: "#1d44a4", bh: "#80c2ff",
    G: "#e8b43c",
    F0: "#e8541c", F1: "#ffbc2e", F2: "#fff6b8",
    M: "#4e964c"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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

  function stoneWall(x, y, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const seam = (j % 2 === 1 && (i + Math.floor(j / 2)) % 3 === 0);
        if (seam) px(x + i, y + j, "s0");
        else if (i === 0) px(x + i, y + j, "s3");
        else if (i === w - 1) px(x + i, y + j, "s1");
        else px(x + i, y + j, j % 2 === 0 ? "s2" : "s1");
      }
    }
  }

  function flag(fx, fy, p, phase) {
    rect(fx, fy, 1, 5, "IR");
    dot(fx, fy - 1, "G");
    for (let i = 0; i < 4; i++) {
      const wave = Math.round(Math.sin(p * Math.PI * 2 + phase - i * 1.1) * 0.65);
      const h = i < 2 ? 2 : 1;
      for (let j = 0; j < h; j++) {
        px(fx + 1 + i, fy + j + wave, j === 0 ? "bh" : "B");
      }
    }
  }

  function scene(f) {
    const p = f / N;
    const flick = Math.sin(p * Math.PI * 4) > 0;

    // 地面の石土台
    rect(3, 20, 18, 1, "s0");

    // 中央の城門ブリッジ壁と胸壁
    stoneWall(8, 10, 8, 10);
    px(9, 9, "s3"); px(10, 9, "s2"); px(13, 9, "s3"); px(14, 9, "s2");
    rect(8, 10, 8, 1, "s3");

    // アーチ型の暗い門と鉄格子
    rect(9, 14, 6, 6, "VD");
    rect(10, 13, 4, 1, "VD");
    // 鉄格子の縦横バー
    for (let x = 10; x <= 13; x += 1) {
      if (x % 2 === 0) rect(x, 13, 1, 5, "IR");
    }
    rect(9, 14, 6, 1, "ir");
    rect(9, 16, 6, 1, "IR");

    // 門の上の小さな盾紋章
    px(11, 11, "G"); px(12, 11, "G"); px(11, 12, "B"); px(12, 12, "B");

    // 左右の見張り塔と胸壁・狭間
    for (const tx of [3, 16]) {
      stoneWall(tx, 8, 5, 12);
      rect(tx, 7, 1, 2, "s3"); rect(tx + 2, 7, 1, 2, "s3"); rect(tx + 4, 7, 1, 2, "s2");
      rect(tx + 2, 11, 1, 3, "VD");
      rect(tx + 2, 16, 1, 2, "VD");
    }
    // さりげない苔
    px(3, 19, "M"); px(4, 19, "M"); px(19, 19, "M");

    // 両塔の松明の明かり
    dot(8, 15, flick ? "F2" : "F1"); dot(8, 16, "F0");
    dot(15, 15, !flick ? "F2" : "F1"); dot(15, 16, "F0");

    // 風にたなびく青い三角旗二本
    flag(5, 3, p, 0);
    flag(18, 3, p, 1.7);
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
return bld_castle_gate_8bit;
},
function(){
const bld_shrine_torii_8bit = (() => {
  const S = 24, N = 48;
  const K = "#22141e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    v0: "#8c1620", V: "#dc362c", vh: "#ff7c5c",
    bk0: "#201c2c", bk1: "#443e56",
    st0: "#58586c", st1: "#9e9eb4",
    G0: "#9c6a18", G1: "#f0c248", G2: "#fff098",
    W: "#ffffff", w: "#d6def0",
    PK: "#ffc0d4"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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

  function shide(ax, ay, sway) {
    const s = sway > 0.35 ? 1 : (sway < -0.35 ? -1 : 0);
    dot(ax, ay, "W");
    dot(ax + s, ay + 1, "W");
    dot(ax, ay + 2, "w");
    dot(ax + s, ay + 3, "W");
  }

  function scene(f) {
    const p = f / N;
    const breeze = Math.sin(p * Math.PI * 2);

    // 2本の朱塗りの柱と根巻き・石土台
    for (const cx of [6, 16]) {
      rect(cx, 8, 2, 10, "V");
      rect(cx, 8, 1, 10, "vh");
      rect(cx, 17, 2, 2, "bk0");
      px(cx, 17, "bk1");
      rect(cx - 1, 19, 4, 2, "st1");
      rect(cx - 1, 20, 4, 1, "st0");
    }

    // 下の貫（横木）とくさび
    rect(4, 9, 16, 2, "V");
    rect(4, 9, 16, 1, "vh");
    px(5, 9, "bk0"); px(8, 9, "bk0"); px(15, 9, "bk0"); px(18, 9, "bk0");

    // 中央の額束（文字なしの金枠額）
    rect(10, 7, 4, 3, "G1");
    rect(11, 8, 2, 1, "bk0");
    dot(11, 7, "G2");

    // 反り上がった笠木（黒）と島木（朱）（全体幅83%以内に収める）
    for (let x = 3; x <= 20; x++) {
      const u = Math.abs((x - 11.5) / 8.5);
      const lift = u > 0.72 ? 2 : (u > 0.48 ? 1 : 0);
      px(x, 5 - lift, "bk1");
      px(x, 6 - lift, "bk0");
      if (x >= 4 && x <= 19) {
        px(x, 7 - lift, "vh");
        px(x, 8 - lift, "v0");
      }
    }

    // 注連縄（しめ縄）
    for (let x = 7; x <= 16; x++) {
      const sag = (x >= 9 && x <= 14) ? 1 : 0;
      px(x, 10 + sag, (x % 2 === 0) ? "G2" : "G1");
      if (x >= 9 && x <= 14) px(x, 11 + sag, "G0");
    }

    // 清らかな風に揺れる白い紙垂（しで）
    shide(8, 12, breeze);
    shide(11, 13, Math.sin(p * Math.PI * 2 - 0.8));
    shide(15, 12, Math.sin(p * Math.PI * 2 - 1.5));

    // さりげなく舞う花びら
    for (let i = 0; i < 2; i++) {
      const life = (p + i * 0.5) % 1;
      const sx = Math.round(4 + life * 15);
      const sy = Math.round(8 + i * 6 + Math.sin(life * Math.PI * 2 + i) * 1.3);
      if (sx >= 3 && sx <= 20 && sy >= 3 && sy <= 20) dot(sx, sy, "PK");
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
return bld_shrine_torii_8bit;
},
function(){
const bld_wooden_pier_8bit = (() => {
  const S = 24, N = 48;
  const K = "#201a28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    wt0: "#163e76", wt1: "#266ec0", wt2: "#58b4f4", wt3: "#b8e8ff",
    wd0: "#422616", wd1: "#7e4c2a", wd2: "#b87c4a", wd3: "#e0ac72",
    WH: "#eef4ff", wh: "#9eaac2",
    RP: "#d6a452",
    IR: "#3c4664", ir: "#6e7ca2",
    G1: "#ffa82c", G2: "#ffe064", G3: "#fffbd0"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const wave = p * Math.PI * 2;
    const glow = Math.sin(wave * 2) > 0;

    // 揺れる湖面の楕円とランタンの反射
    for (let y = 16; y <= 20; y++) {
      const hw = y === 16 ? 7 : (y === 20 ? 6 : 9);
      for (let x = 12 - hw; x <= 11 + hw; x++) {
        const rip = Math.sin(x * 0.8 + y * 1.4 - wave * 2);
        let c = rip > 0.4 ? "wt2" : (rip < -0.45 ? "wt0" : "wt1");
        if (Math.abs(x - 17) <= (glow ? 2 : 1) && y >= 17 && y <= 19 && rip > -0.25) {
          c = rip > 0.3 ? "G3" : "G2";
        }
        px(x, y, c);
      }
    }
    // 水面のキラリ波光
    const gx = 5 + Math.floor((f * 0.35) % 9);
    dot(gx, 18, "wt3"); dot(gx + 1, 18, "wt3");

    // 丸太杭と水際の泡
    for (const hx of [5, 11, 17]) {
      rect(hx, 13, 2, 5, "wd1");
      px(hx + 1, 13, "wd0"); px(hx, 17, "wd0"); px(hx + 1, 17, "wd0");
      dot(hx - 1, 17, Math.sin(wave * 2 + hx) > 0 ? "wt3" : "wt2");
      dot(hx + 2, 17, Math.sin(wave * 2 + hx) < 0 ? "wt3" : "wt2");
    }

    // 桟橋の木板デッキと横桁（滑らかな板張りに見せる）
    rect(3, 12, 17, 2, "wd1");
    rect(3, 11, 17, 1, "wd3");
    rect(3, 12, 17, 1, "wd2");
    for (let x = 6; x <= 18; x += 4) px(x, 12, "wd0");

    // 木の欄干杭とたるむロープ
    for (const px0 of [4, 9, 13]) {
      rect(px0, 8, 2, 3, "wd2");
      px(px0, 8, "wd3"); px(px0 + 1, 10, "wd0");
    }
    for (let x = 5; x <= 13; x++) {
      const sag = (x === 7 || x === 11) ? 1 : 0;
      px(x, 9 + sag, "RP");
    }

    // 白い係留柱と巻きロープ
    rect(14, 9, 2, 2, "WH");
    px(15, 9, "wh");
    rect(14, 10, 2, 1, "RP");

    // 桟橋の先の鉄ランタン柱とゆらめく灯り
    rect(18, 4, 1, 7, "ir");
    rect(17, 4, 2, 1, "IR");
    const lx = 17 + (Math.sin(wave) > 0.6 ? 1 : 0);
    px(lx, 5, "IR");
    rect(lx - 1, 6, 3, 3, glow ? "G3" : "G2");
    px(lx - 1, 6, "IR"); px(lx + 1, 6, "IR");
    px(lx - 1, 8, "ir"); px(lx + 1, 8, "ir");
    dot(lx, 7, "G3");
    if (glow) { dot(lx - 2, 7, "G2"); dot(lx + 2, 7, "G2"); }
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
return bld_wooden_pier_8bit;
},
function(){
const bld_park_gazebo_8bit = (() => {
  const S = 24, N = 48;
  const K = "#221a28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g0: "#184e38", g1: "#2a7c56", g2: "#4cb078", g3: "#92e2a2",
    W: "#ffffff", w: "#c8d4e8", ws: "#96a2bc",
    st0: "#58566a", st1: "#8a88a0", st2: "#c2c0d4",
    WD: "#8c5630", wd: "#522e18",
    G1: "#e6b036", G2: "#fff098",
    L1: "#3a8c44", L2: "#6cc45c",
    FP: "#ff88b4", FY: "#ffe066"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const sweep = (p * 24) - 4;
    const sway = Math.sin(p * Math.PI * 2) > 0.4 ? 1 : 0;

    // 石の段差床と中央階段
    rect(4, 18, 16, 2, "st1");
    rect(4, 18, 16, 1, "st2");
    rect(9, 19, 6, 2, "st2");
    rect(8, 20, 8, 1, "st0");

    // 中の木製ベンチと奥の白い柱
    rect(6, 16, 4, 2, "WD"); rect(6, 17, 4, 1, "wd");
    rect(14, 16, 4, 2, "WD"); rect(14, 17, 4, 1, "wd");
    rect(7, 12, 1, 6, "ws"); rect(16, 12, 1, 6, "ws");

    // 手前の白い手すり格子と4本柱
    for (const rx of [6, 15]) {
      rect(rx, 15, 3, 1, "W"); rect(rx, 17, 3, 1, "w");
      px(rx + 1, 16, "W");
    }
    for (const cx of [5, 9, 14, 18]) {
      rect(cx, 11, 1, 7, cx < 12 ? "W" : "w");
    }
    rect(4, 11, 16, 1, "W");

    // 緑の六角屋根（3面＋稜線ハイライト＋光のきらめき）
    for (let j = 0; j < 6; j++) {
      const hw = 1 + Math.round(j * 1.45);
      for (let x = 11 - hw; x <= 12 + hw; x++) {
        if (j === 5 && x % 3 === 0) continue;
        const u = (x - 11.5) / Math.max(1, hw);
        let c;
        if (j === 5) c = "G1";
        else if (Math.abs(u + 0.35) < 0.14 || Math.abs(u - 0.35) < 0.14) c = "g3";
        else if (Math.abs((x - 4) + j - sweep) < 1.2 && u < 0.25) c = "g3";
        else c = u < -0.35 ? "g2" : (u < 0.35 ? "g1" : "g0");
        px(x, 6 + j, c);
      }
    }

    // てっぺんの金飾りときらめき星
    px(11, 4, "G2"); px(12, 4, "G1");
    px(11, 5, "G1"); px(12, 5, "G1");
    dot(11, 3, "G2");
    if (Math.sin(p * Math.PI * 4) > 0.3) {
      dot(15, 3, "G2"); dot(14, 3, "W"); dot(15, 4, "W");
    }

    // そよ風に揺れる両脇の花つき植え込み
    rect(3, 18, 2, 2, "L1"); px(3, 17 + sway, "L2"); px(3, 18, "FP");
    rect(19, 18, 2, 2, "L1"); px(20, 17 + (1 - sway), "L2"); px(20, 18, "FY");

    // 舞う花びら
    const lf = (p * 1.0) % 1;
    const pxp = Math.round(4 + lf * 16);
    const pyp = Math.round(9 + Math.sin(lf * Math.PI * 2) * 2.5);
    if (pxp >= 3 && pxp <= 20) dot(pxp, pyp, "FP");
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
return bld_park_gazebo_8bit;
},
function(){
const bld_greenhouse_small_8bit = (() => {
  const S = 24, N = 48;
  const K = "#20202e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#d4e0f0", ws: "#9eb0c8",
    B: "#b85c3a", b: "#783422",
    G0: "#589ec2", G1: "#82cae6", G2: "#cceffb",
    L0: "#246c36", L1: "#50b450", L2: "#98e478",
    FR: "#f04c4c", FY: "#ffda4c", FP: "#ff84b8", FL: "#b680ff",
    C: "#8a889c", c: "#585668", GD: "#ffda58"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const sway = Math.sin(p * Math.PI * 2) > 0.35 ? 1 : 0;
    const sheen = (p * 26) - 4;

    // 地面の石パッド
    rect(3, 20, 18, 1, "c");

    // 温室のガラス面（三角屋根＋壁）
    for (let y = 5; y <= 10; y++) {
      const t = y - 5;
      const x0 = 9 - t;
      const x1 = 14 + t;
      for (let x = x0; x <= x1; x++) {
        const diag = (x - 4) + (y - 5) - sheen;
        px(x, y, Math.abs(diag) < 1.2 ? "W" : (y < 8 ? "G2" : "G1"));
      }
    }
    for (let y = 10; y <= 16; y++) {
      for (let x = 4; x <= 19; x++) {
        const diag = (x - 4) + (y - 10) - sheen;
        px(x, y, Math.abs(diag) < 1.1 ? "W" : (y < 14 ? "G1" : "G0"));
      }
    }

    // 温室の中で揺れる色とりどりの鉢植え植物
    rect(5, 14, 2, 2, "B");
    px(5 + sway, 12, "L2"); px(6, 13, "L1"); px(5, 13, "L0"); px(5 + sway, 11, "FP");
    rect(9, 13, 2, 2, "B");
    px(9, 11 + sway, "L1"); px(10, 12, "L2"); px(9, 11, "FR"); px(10, 11, "FL");
    rect(16, 14, 2, 2, "B");
    px(17 - sway, 12, "L1"); px(16, 13, "L0"); px(17 - sway, 11, "FY");
    // 屋根内の吊りツタ
    px(10 + sway, 8, "L1"); px(12, 8, "L2");

    // 下部のテラコッタレンガ基礎壁
    for (let y = 17; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        px(x, y, (y === 18 && x % 3 === 0) ? "b" : (y === 17 ? "w" : "B"));
      }
    }

    // 白い鉄骨フレーム（柱・軒・屋根の骨組み）
    for (const mx of [4, 8, 12, 16, 19]) rect(mx, 10, 1, 7, mx < 14 ? "W" : "w");
    rect(3, 10, 18, 1, "W");
    rect(8, 4, 8, 1, "W");
    for (let y = 5; y <= 9; y++) {
      const t = y - 5;
      px(9 - t, y, "W"); px(14 + t, y, "w");
      px(11 - Math.floor(t * 0.5), y, "w");
      px(12 + Math.floor(t * 0.5), y, "w");
    }

    // ガラスドアと真鍮ノブ
    rect(12, 13, 4, 7, "W");
    rect(13, 14, 2, 3, "G2");
    rect(13, 17, 2, 2, "w");
    dot(15, 17, "GD");

    // きらりと光る屋根ガラスの星
    const sp = Math.sin(p * Math.PI * 4 - 0.6);
    if (sp > 0.35) {
      dot(8, 7, "W");
      if (sp > 0.72) { dot(7, 7, "G2"); dot(9, 7, "G2"); dot(8, 6, "G2"); dot(8, 8, "G2"); }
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
return bld_greenhouse_small_8bit;
},
function(){
const veh_blue_compact_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1e1628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b0: "#1a4296", B: "#3686ec", b1: "#6cc0ff", b2: "#c2ecff",
    G0: "#28588a", G1: "#58ace8", G2: "#def6ff",
    TR: "#2e2b3e", tr: "#524e68",
    CH: "#cbd6e8", ch: "#7c88a2", W: "#ffffff",
    HL: "#ffdc58", hl: "#fffce0",
    TL: "#e62c42",
    SH: "#3a3852", SM: "#e8efff"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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

  function wheel(cx, cy, phase) {
    rect(cx - 1, cy - 2, 3, 5, "TR");
    rect(cx - 2, cy - 1, 5, 3, "TR");
    // くるくる回転するシルバーリム
    rect(cx - 1, cy - 1, 3, 3, "ch");
    px(cx, cy, "W");
    const sp = phase % 4;
    if (sp === 0) { px(cx, cy - 1, "CH"); px(cx, cy + 1, "CH"); }
    else if (sp === 1) { px(cx + 1, cy - 1, "CH"); px(cx - 1, cy + 1, "CH"); }
    else if (sp === 2) { px(cx - 1, cy, "CH"); px(cx + 1, cy, "CH"); }
    else { px(cx - 1, cy - 1, "CH"); px(cx + 1, cy + 1, "CH"); }
  }

  function scene(f) {
    const p = f / N;
    const by = Math.sin(p * Math.PI * 8) > 0.35 ? -1 : 0;
    const wp = Math.floor(f / 2);

    // 道路の影とスピード線
    for (let i = 0; i < 2; i++) {
      const sx = 3 + ((i * 10 + f * 2) % 16);
      dot(sx, 20, "ch"); dot(sx + 1, 20, "ch");
    }

    // 丸くて可愛いコンパクトカーの上部キャビン（左向き）
    rect(8, 8 + by, 9, 1, "b2");
    rect(7, 9 + by, 11, 2, "b1");
    rect(6, 10 + by, 13, 3, "B");
    // 後ろのアンテナ
    px(15, 7 + by, "CH"); px(16, 6 + by, "CH");

    // ガラス面と中央ピラー・ハイライト
    rect(7, 9 + by, 9, 3, "G1");
    px(7, 9 + by, "G2"); px(8, 9 + by, "G2"); px(8, 10 + by, "G2");
    px(11, 9 + by, "B"); px(11, 10 + by, "B"); px(11, 11 + by, "B");
    px(14, 11 + by, "G0"); px(15, 11 + by, "G0");

    // 下部の丸みボディ
    rect(4, 12 + by, 16, 4, "B");
    rect(5, 12 + by, 14, 1, "b2");
    rect(4, 15 + by, 16, 1, "b0");
    px(3, 13 + by, "b1"); px(3, 14 + by, "B");
    // ドアハンドルとライン
    px(11, 13 + by, "b0"); px(11, 14 + by, "b0"); px(12, 13 + by, "W");

    // ヘッドライト・テールライト・バンパー
    px(3, 13 + by, "hl"); px(4, 13 + by, "HL");
    px(19, 13 + by, "TL"); px(19, 14 + by, "TL");
    px(3, 15 + by, "CH"); px(4, 15 + by, "ch");
    px(19, 15 + by, "CH"); px(20, 15 + by, "ch");

    // くるくる回るタイヤ
    wheel(7, 16, (wp + 4) % 4);
    wheel(16, 16, (wp + 4) % 4);

    // 後ろからぽこっと出る排気ガス
    const ex = f % 12;
    if (ex < 8) {
      dot(20 + (ex > 4 ? 1 : 0), 14 - (ex > 3 ? 1 : 0), "SM");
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
return veh_blue_compact_8bit;
},
function(){
const veh_pickup_truck_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c1824";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g0: "#184e2e", G: "#32964c", g1: "#62d068", g2: "#b4f29c",
    W0: "#582e18", W1: "#a66432", W2: "#dea05e",
    GL0: "#285880", GL1: "#58b0e8", GL2: "#e4faff",
    TR: "#2a2838", CH: "#cbd6e8", ch: "#78849e", W: "#ffffff",
    HL: "#ffdc58", TL: "#e62c42", SM: "#e6edff"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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

  function wheel(cx, cy, phase) {
    rect(cx - 1, cy - 2, 3, 5, "TR");
    rect(cx - 2, cy - 1, 5, 3, "TR");
    rect(cx - 1, cy - 1, 3, 3, "ch");
    px(cx, cy, "W");
    const sp = phase % 4;
    if (sp === 0) { px(cx, cy - 1, "CH"); px(cx, cy + 1, "CH"); }
    else if (sp === 1) { px(cx + 1, cy - 1, "CH"); px(cx - 1, cy + 1, "CH"); }
    else if (sp === 2) { px(cx - 1, cy, "CH"); px(cx + 1, cy, "CH"); }
    else { px(cx - 1, cy - 1, "CH"); px(cx + 1, cy + 1, "CH"); }
  }

  function scene(f) {
    const p = f / N;
    const by = Math.sin(p * Math.PI * 8) > 0.3 ? -1 : 0;
    const cy = Math.sin(p * Math.PI * 8 - 1.3) > 0.35 ? -1 : 0;
    const wp = Math.floor(f / 2);

    // 道路のスピード線
    for (let i = 0; i < 2; i++) {
      const sx = 3 + ((i * 11 + f * 2) % 16);
      dot(sx, 20, "ch"); dot(sx + 1, 20, "ch");
    }

    // 荷台の木箱（トコトコ揺れる）
    rect(13, 8 + cy, 4, 4, "W1");
    rect(13, 8 + cy, 4, 1, "W2");
    px(14, 9 + cy, "W2"); px(15, 10 + cy, "W0"); px(13, 11 + cy, "W0");
    rect(17, 9 + by, 3, 3, "W1");
    px(17, 9 + by, "W2"); px(18, 10 + by, "W0");

    // 緑色の頑丈なピックアップキャブ（左向き）
    rect(7, 7 + by, 5, 5, "G");
    rect(7, 7 + by, 5, 1, "g2");
    px(6, 9 + by, "g1"); px(6, 10 + by, "G"); px(6, 11 + by, "G");
    // 運転席ガラスとミラー
    rect(7, 8 + by, 4, 3, "GL1");
    px(7, 8 + by, "GL2"); px(8, 8 + by, "GL2"); px(10, 10 + by, "GL0");
    px(9, 6 + by, "HL");

    // 下部のボンネット・ドア・荷台パネル
    rect(3, 11 + by, 17, 5, "G");
    rect(3, 11 + by, 17, 1, "g2");
    rect(3, 12 + by, 17, 1, "g1");
    rect(3, 15 + by, 17, 1, "g0");
    px(11, 12 + by, "g0"); px(11, 13 + by, "g0"); px(10, 13 + by, "W");

    // ヘッドライト・テールライト・クロームバンパー
    px(3, 12 + by, "HL"); px(3, 13 + by, "HL");
    px(19, 12 + by, "TL"); px(19, 13 + by, "TL");
    px(2, 14 + by, "CH"); px(3, 14 + by, "ch");
    px(20, 14 + by, "CH");

    // ごついオフロードタイヤ
    wheel(7, 16, (wp + 4) % 4);
    wheel(16, 16, (wp + 4) % 4);

    // 排気ガスぽこっ
    const ex = f % 12;
    if (ex < 7) dot(21, 14 - (ex > 3 ? 1 : 0), "SM");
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
return veh_pickup_truck_8bit;
},
function(){
const veh_scooter_mint_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1b202c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    m0: "#1e7a72", M: "#4ac6b6", m1: "#94f2e4", m2: "#dcfff8",
    C0: "#aa8c6e", C1: "#eedcc0", C2: "#fffaf0",
    CH: "#cbd6e8", ch: "#78849e", W: "#ffffff",
    TR: "#2a2838",
    HL: "#ffdc58", hl: "#fffce0",
    TL: "#e6324a", SM: "#eef4ff"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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

  function wheel(cx, cy, phase) {
    rect(cx - 1, cy - 2, 3, 5, "TR");
    rect(cx - 2, cy - 1, 5, 3, "TR");
    // レトロなホワイトリボン
    rect(cx - 1, cy - 1, 3, 3, "W");
    px(cx, cy, phase % 2 === 0 ? "ch" : "CH");
  }

  function scene(f) {
    const p = f / N;
    // ブルブル震える可愛いエンジン振動
    const by = (f % 4 === 1) ? -1 : 0;
    const wp = Math.floor(f / 2);

    // 道路のスピード線
    for (let i = 0; i < 2; i++) {
      const sx = 4 + ((i * 10 + f * 2) % 14);
      dot(sx, 20, "ch"); dot(sx + 1, 20, "ch");
    }

    // 後ろの荷台ラック
    rect(17, 10 + by, 3, 1, "CH"); px(17, 11 + by, "ch");

    // 小さな丸ミラー
    px(9, 6 + by, "ch"); px(10, 5 + by, "CH"); px(10, 4 + by, "W");

    // クリーム色のレトロシート
    rect(11, 10 + by, 6, 2, "C1");
    rect(12, 10 + by, 4, 1, "C2");
    rect(11, 11 + by, 6, 1, "C0");

    // ミントグリーンの丸いボディ（左向き）
    // リアカウル
    rect(12, 12 + by, 6, 4, "M");
    rect(13, 12 + by, 4, 1, "m1");
    rect(12, 15 + by, 6, 1, "m0");
    px(14, 13 + by, "W"); px(15, 13 + by, "W");
    // ステップボード
    rect(8, 14 + by, 5, 2, "m0");
    rect(8, 14 + by, 4, 1, "CH");
    // フロントレッグシールドと泥除け
    rect(6, 9 + by, 3, 6, "M");
    px(5, 10 + by, "m2"); px(5, 11 + by, "m1"); px(5, 12 + by, "m1"); px(5, 13 + by, "M");
    rect(4, 14 + by, 4, 1, "m1");
    // ハンドル・丸いヘッドライト
    rect(7, 7 + by, 3, 2, "M");
    px(9, 7 + by, "TR"); px(10, 7 + by, "TR");
    px(6, 7 + by, "HL"); px(5, 7 + by, "hl");
    px(18, 12 + by, "TL"); px(18, 13 + by, "TL");
    // クロームマフラー
    rect(16, 15 + by, 4, 1, "CH");

    // ホワイトリボンタイヤ
    wheel(7, 17, wp);
    wheel(16, 17, wp);

    // ぽこぽこ出る排気ガス
    const ex = f % 12;
    if (ex < 8) dot(20 + (ex > 4 ? 1 : 0), 15 - (ex > 3 ? 1 : 0), "SM");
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
return veh_scooter_mint_8bit;
},
function(){
const veh_city_bicycle_8bit = (() => {
  const S = 24, N = 48;
  const K = "#221a28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    Y0: "#a87218", Y1: "#f6ce42", Y2: "#fff298",
    CH: "#d0dae8", ch: "#7c88a2", W: "#ffffff",
    TR: "#2e2b3e",
    BR0: "#582e18", BR1: "#a86834", BR2: "#dca05e",
    RD: "#e6324a", SM: "#d8e0f0"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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

  function wheel(cx, cy, phase) {
    // 細いシティサイクルのタイヤ輪郭と回転する銀スポーク
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      px(cx + Math.cos(ang) * 3.1, cy + Math.sin(ang) * 3.1, "TR");
    }
    // 回転する銀スポーク（黒い内縁を増やさずにすっきり描画）
    for (let s = 0; s < 3; s++) {
      const ang = phase + (s / 3) * Math.PI * 2;
      dot(cx + Math.cos(ang) * 2.0, cy + Math.sin(ang) * 2.0, s === 0 ? "W" : "CH");
    }
    dot(cx, cy, "W");
  }

  function scene(f) {
    const p = f / N;
    const rot = -p * Math.PI * 4;
    const bob = Math.sin(p * Math.PI * 4) > 0.65 ? -1 : 0;

    // 道路のスピード線
    for (let i = 0; i < 2; i++) {
      const sx = 4 + ((i * 10 + f * 2) % 14);
      dot(sx, 20, "ch"); dot(sx + 1, 20, "ch");
    }

    // 前後の車輪
    wheel(7, 16, rot);
    wheel(17, 16, rot);

    // 銀色の泥除けフェンダー
    for (const cx of [7, 17]) {
      px(cx - 2, 13, "CH"); px(cx - 1, 12, "W"); px(cx, 12, "W"); px(cx + 1, 12, "CH"); px(cx + 2, 13, "CH");
    }

    // パステルイエローのママチャリフレーム
    // 前フォーク・ハンドル軸
    px(7, 15, "Y1"); px(8, 13 + bob, "Y1"); px(8, 11 + bob, "Y2"); px(9, 9 + bob, "Y1");
    // ステップスルー斜めフレーム
    px(9, 12 + bob, "Y1"); px(10, 13 + bob, "Y1"); px(11, 14 + bob, "Y1"); px(12, 15 + bob, "Y1");
    // シートチューブ・チェーンステー
    px(13, 14 + bob, "Y1"); px(13, 12 + bob, "Y1"); px(14, 10 + bob, "Y1");
    rect(12, 16, 6, 1, "Y0");
    px(14, 13 + bob, "Y1"); px(15, 14, "Y1"); px(16, 15, "Y1");

    // 後ろの銀色荷台と赤い反射板
    rect(15, 11 + bob, 5, 1, "CH");
    dot(20, 11 + bob, "RD");

    // ハンドル・ブレーキ・ベル・ライト
    px(9, 8 + bob, "CH"); px(9, 7 + bob, "CH"); px(10, 7 + bob, "W"); px(11, 7 + bob, "BR1");
    dot(9, 6 + bob, "RD");
    px(7, 11 + bob, "Y2");

    // 茶色のサドル
    rect(13, 8 + bob, 4, 1, "BR1");
    px(13, 8 + bob, "BR2"); px(14, 9 + bob, "BR0");

    // 前の籐かご
    rect(4, 8 + bob, 4, 3, "BR1");
    rect(4, 8 + bob, 4, 1, "BR2");
    px(5, 9 + bob, "BR0"); px(7, 9 + bob, "BR0"); px(4, 10 + bob, "BR0"); px(6, 10 + bob, "BR0");

    // 回転するクランクとペダル
    const pxp = Math.round(12 + Math.cos(rot) * 1.9);
    const pyp = Math.round(16 + Math.sin(rot) * 1.9);
    dot(12, 16, "Y2");
    dot(pxp, pyp, "TR");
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
return veh_city_bicycle_8bit;
}
]);
