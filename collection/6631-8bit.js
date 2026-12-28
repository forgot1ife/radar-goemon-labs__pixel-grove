window.pixelBatch("6631-8bit",[
function(){
const blushing_dimple_cheek_8bit = (() => {
  // 照れて赤らむえくぼほっぺ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2e1624";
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
  function sparkle(x, y, c, r) {
    dot(x, y, c);
    if (r >= 1) {
      dot(x - 1, y, "#e89420");
      dot(x + 1, y, "#e89420");
      dot(x, y - 1, "#e89420");
      dot(x, y + 1, "#e89420");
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
    const t = f * Math.PI * 2 / N;
    const bounce = Math.round(Math.sin(t * 2) * 0.9);
    const wide = Math.cos(t * 2) > 0.6 ? 0.35 : (Math.cos(t * 2) < -0.6 ? -0.35 : 0);
    const warm = Math.sin(t * 2 + 0.4) > 0.1;

    const cx = 11.5;
    const cy = 11.5 + bounce;
    const rx = 7.4 + wide;
    const ry = 7.2 - wide * 0.7;

    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;

        let c = "#f6bfa4";
        if (dx > 0.32 || dy > 0.48 || (d2 > 0.72 && dx + dy > 0.35)) c = "#df907a";
        if (dy < -0.25 && dx < 0.15) c = "#fad4be";
        if (dx < -0.18 && dy < -0.30 && d2 < 0.60) c = "#fff0e2";
        if (dx < -0.30 && dy < -0.18 && d2 < 0.44) c = "#fff8f0";
        px(x, y, c);
      }
    }

    // 上部のぷっくり丸み線
    px(10, 7 + bounce, "#c97468");
    px(11, 6 + bounce, "#e39a86");
    px(12, 7 + bounce, "#c97468");

    // 左下のぷっくりチーク＋照れ斜線
    const bCore = warm ? "#ff7098" : "#ff89aa";
    const bEdge = warm ? "#f29ab4" : "#f7b0c4";
    const bLine = warm ? "#d93d6c" : "#e35a84";
    const by = Math.round(13 + bounce);
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -3; dx <= 2; dx++) {
        const ed = (dx + 0.5) * (dx + 0.5) / 8.5 + (dy + 0.5) * (dy + 0.5) / 3.6;
        if (ed <= 1.0) px(9 + dx, by + dy, ed < 0.58 ? bCore : bEdge);
      }
    }
    px(7, by, bLine);
    px(8, by - 1, bLine);
    px(9, by, bLine);
    px(10, by - 1, bLine);
    px(11, by, bLine);

    // 右側の愛らしいえくぼ
    const dmx = 15;
    const dmy = Math.round(12 + bounce);
    px(dmx, dmy, "#78313f");
    px(dmx + 1, dmy + 1, "#78313f");
    px(dmx, dmy + 2, "#9a4250");
    px(dmx - 1, dmy + 1, "#e8a090");

    // 瞬く小さな星
    const s1 = (f + 4) % 24;
    if (s1 < 10) {
      sparkle(19, 4 + (s1 < 5 ? 0 : 1), "#ffe666", s1 >= 2 && s1 <= 6 ? 1 : 0);
    } else if (s1 >= 14 && s1 <= 20) {
      dot(19, 5, "#ffb830");
    }
    const s2 = (f + 16) % 24;
    if (s2 < 8) {
      sparkle(4, 18, "#ffd447", s2 >= 2 && s2 <= 4 ? 1 : 0);
    }
    if (warm) {
      dot(20, 6, "#ff7fa4");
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
return blushing_dimple_cheek_8bit;
},
function(){
const cotton_gauze_roll_box_8bit = (() => {
  // 救急用の白い包帯ロール　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251c2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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

  function scene(f) {
    const t = f * Math.PI * 2 / N;

    // 後ろへふわりとほどけるガーゼ帯（横幅をすっきり20px以内に収める）
    for (let x = 12; x <= 20; x++) {
      const dist = x - 12;
      const wave = Math.round(Math.sin(t * 2 - dist * 0.55) * (0.35 + dist * 0.1));
      const topY = 12 + wave;
      const botY = 16 + wave;
      for (let y = topY; y <= botY; y++) {
        if (x === 20 && (y === topY || y === botY) && (f % 16 < 8)) continue;
        let c = "#e2ebf6";
        if (y === topY) c = "#ffffff";
        else if (y === botY) c = "#a2b8d4";
        else if ((x + y) % 2 === 0) c = "#cbd9ea";
        px(x, y, c);
      }
    }
    // 端のほどけた小さな糸
    const tipY = 13 + Math.round(Math.sin(t * 2 - 4.0) * 0.8);
    px(20, tipY, "#f5f9ff");
    px(20, tipY + 2, "#b4c8e0");

    // 銀色の留め具クリップ（くっきり金属バンド）
    const cy = 12 + Math.round(Math.sin(t * 2 - 1.3) * 0.45);
    for (let dy = 0; dy <= 3; dy++) {
      px(14, cy + dy, dy === 0 ? "#8da4bf" : "#445870");
      px(15, cy + dy, dy === 1 ? "#ffffff" : (dy === 0 ? "#dce8f6" : "#6d85a1"));
    }

    // 白い包帯ロール本体（左寄り縦円柱）
    for (let y = 8; y <= 18; y++) {
      const half = y === 18 ? 3 : 4;
      for (let x = 7 - half; x <= 7 + half; x++) {
        const dx = x - 7;
        let c = "#ecf2fa";
        if (dx <= -3) c = "#c5d6e8";
        else if (dx <= 0) c = "#ffffff";
        else if (dx >= 3) c = "#b0c4dc";
        else c = "#dae5f2";
        if (y >= 17) c = dx <= 0 ? "#b4c8e0" : "#90a8c4";
        else if ((x + y) % 2 === 0 && dx >= 1 && y >= 10 && y <= 16) c = "#c2d4e8";
        px(x, y, c);
      }
    }

    // 上部の渦巻き天面と茶色の芯
    for (let y = 5; y <= 9; y++) {
      for (let x = 3; x <= 11; x++) {
        const dx = (x - 7) / 4.2;
        const dy = (y - 7.0) / 2.2;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        let c = "#f5f9ff";
        if (d > 0.72) c = "#d8e4f2";
        else if (d > 0.50) c = "#b4c8e0";
        else if (d > 0.25) c = "#ffffff";
        else c = "#c99668";
        px(x, y, c);
      }
    }
    px(6, 7, "#7d502c");
    px(7, 7, "#5e3a1e");
    px(8, 7, "#b58255");

    // 清潔なきらめき（20px枠内に収める）
    const p1 = (f + 4) % 24;
    if (p1 < 9) {
      const gx = 16, gy = 6;
      dot(gx, gy, "#ffffff");
      dot(gx - 1, gy, "#5b9be0");
      dot(gx + 1, gy, "#5b9be0");
      dot(gx, gy - 1, "#5b9be0");
      dot(gx, gy + 1, "#5b9be0");
    }
    const p2 = (f + 16) % 24;
    if (p2 < 7) {
      dot(19, 8, "#88c4ff");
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
return cotton_gauze_roll_box_8bit;
},
function(){
const mini_waffle_maker_8bit = (() => {
  // 焼き目くっきり小型ワッフル器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291420";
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 6 >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2) * 0.8);
      dot(sx, y - k, k === h - 1 ? "#b8b0cc" : "#8b83a3");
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
    const t = f * Math.PI * 2 / N;
    const lift = Math.sin(t * 2) > 0.2 ? -1 : (Math.sin(t * 2) < -0.7 ? 1 : 0);

    // 下の赤い本体ベース
    for (let x = 5; x <= 18; x++) {
      px(x, 19, "#8a1b28");
      px(x, 18, x >= 6 && x <= 17 ? "#d4333d" : "#a11e2b");
    }
    for (let x = 4; x <= 19; x++) {
      px(x, 16, "#463e52");
      px(x, 17, x >= 5 && x <= 18 ? "#c92b37" : "#8c1a27");
    }
    px(6, 17, "#ef6a72");
    px(7, 17, "#ef6a72");

    // 鉄プレートの受け皿
    for (let x = 4; x <= 19; x++) {
      px(x, 14, "#3b3546");
      px(x, 15, x >= 5 && x <= 18 ? "#574e66" : "#3b3546");
    }

    // 黄金色の格子ワッフル
    const glow = Math.sin(t * 2) > 0;
    for (let y = 12; y <= 15; y++) {
      for (let x = 6; x <= 17; x++) {
        if ((x === 6 || x === 17) && y === 12) continue;
        let c = glow ? "#ffc845" : "#f4b234";
        if (x % 2 === 0 && y % 2 === 1) c = "#b86416";
        else if (y === 12) c = "#ffe48a";
        else if (y === 15) c = "#d9821e";
        px(x, y, c);
      }
    }

    // 上蓋（ぱかっと開閉）
    const ly = 6 + lift;
    for (let x = 4; x <= 19; x++) {
      px(x, ly + 4, "#362f42");
      px(x, ly + 5, "#4c435c");
    }
    for (let y = 0; y <= 3; y++) {
      const inset = y === 0 ? 3 : (y === 1 ? 1 : 0);
      for (let x = 4 + inset; x <= 19 - inset; x++) {
        let c = "#e03a45";
        if (y === 0) c = "#ff7e88";
        else if (y === 1 && x <= 10) c = "#ff6872";
        else if (y === 3) c = "#a81d2b";
        else if (x >= 16) c = "#b82433";
        px(x, ly + y, c);
      }
    }
    // 天面のツヤ
    px(7, ly + 1, "#ffd4d6");
    px(8, ly + 1, "#ffd4d6");
    // 正面中央の丸い黄色エンブレム
    px(11, ly + 2, "#ffe066");
    px(12, ly + 2, "#f2a629");
    px(11, ly + 3, "#f2a629");
    px(12, ly + 3, "#c97014");

    // 隙間から昇る白い湯気
    steam(8, 3 + Math.min(0, lift), 3, f, 0);
    steam(15, 4 + Math.min(0, lift), 3, f, 2);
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
return mini_waffle_maker_8bit;
},
function(){
const wooden_kendama_cup_8bit = (() => {
  // 赤い玉が跳ねる木製けん玉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1820";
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

  function scene(f) {
    const t = f / N;
    // 赤い玉が右の皿から弧を描いて跳ね、皿へ見事に戻る
    let bx = 17, by = 8.4;
    if (t < 0.65) {
      const p = t / 0.65;
      bx = 17 - Math.sin(p * Math.PI) * 5.0;
      by = 8.4 - Math.sin(p * Math.PI) * 3.6;
    } else if (t < 0.80) {
      const p = (t - 0.65) / 0.15;
      bx = 17;
      by = 8.4 - Math.sin(p * Math.PI) * 1.1;
    }
    const rbx = Math.round(bx), rby = Math.round(by);

    // 紐（玉の下からけんの胴へしなやかに垂れる）
    const sx0 = 11, sy0 = 13;
    for (let k = 1; k <= 10; k++) {
      const u = k / 11;
      const lx = sx0 + (rbx - sx0) * u;
      const ly = sy0 + (rby + 2 - sy0) * u + Math.sin(u * Math.PI) * 3.0;
      dot(lx, ly, "#8f6b4a");
    }

    // 白木のけん（剣先と持ち手）
    px(10, 6, "#f5dcad");
    px(10, 7, "#e8c488");
    px(11, 7, "#c99654");
    for (let y = 8; y <= 20; y++) {
      const wide = y === 19 || y === 20;
      for (let x = wide ? 9 : 10; x <= (wide ? 12 : 11); x++) {
        let c = "#e6c082";
        if (x <= 10) c = "#f5dcad";
        if (x >= 11) c = "#c79250";
        if (x >= 12) c = "#9e6b34";
        if (y === 15 || y === 16) c = x <= 10 ? "#d4a464" : "#8f5e2c";
        px(x, y, c);
      }
    }

    // 左の大皿（縁が丸くくぼんだ形）
    for (let x = 3; x <= 9; x++) {
      px(x, 10, "#f5dcad");
      px(x, 11, x <= 6 ? "#d9a966" : "#b88242");
      if (x >= 4 && x <= 8) px(x, 12, "#9a6834");
    }
    px(4, 9, "#e6c082");
    px(5, 9, "#8f5e2c");
    px(6, 9, "#a8743c");
    px(7, 9, "#8f5e2c");
    px(8, 9, "#c99654");

    // 右の小皿
    for (let x = 12; x <= 18; x++) {
      px(x, 11, "#e8c488");
      if (x >= 13 && x <= 17) px(x, 12, "#b57e3e");
    }
    px(14, 13, "#9a6834");
    px(15, 13, "#8f5e2c");

    // 赤い木玉（艶やかで丸いシルエット）
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 8.6) continue;
        let c = "#e63946";
        if (dx <= -1 && dy <= -1) c = "#ff6b78";
        if (dx === -1 && dy === -2) c = "#ffd4d8";
        if (dx >= 1 || dy >= 2) c = "#b82030";
        if (dx >= 2 && dy >= 1) c = "#8c1422";
        px(rbx + dx, rby + dy, c);
      }
    }
    px(rbx - 1, rby - 1, "#ffa6ae");
    px(rbx, rby + 2, "#4a0f18");

    // 着地瞬間のきらめき
    if (t >= 0.65 && t <= 0.78) {
      dot(19, 4, "#ffd447");
      dot(20, 5, "#ffe88a");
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
return wooden_kendama_cup_8bit;
},
function(){
const brass_paper_clip_tray_8bit = (() => {
  // 真鍮クリップの丸い磁石皿　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14182b";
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

  // 一目で見分けられるループ型の真鍮ペーパークリップ
  function clipH(x, y, lit) {
    const hi = lit ? "#fff5ad" : "#ffe066";
    const mid = lit ? "#ffd24a" : "#e3a624";
    const sh = "#a66b12";
    // 上ループ・下ループを離して中の紺皿を見せる
    px(x, y, hi); px(x + 1, y, hi); px(x + 2, y, mid); px(x + 3, y, mid); px(x + 4, y, hi);
    px(x, y + 1, mid); px(x + 4, y + 1, sh);
    px(x + 1, y + 2, mid); px(x + 2, y + 2, hi); px(x + 3, y + 2, sh);
    px(x + 1, y + 1, "#18284a"); px(x + 2, y + 1, "#18284a"); px(x + 3, y + 1, "#18284a");
  }

  function scene(f) {
    const t = f % 24;
    const hop1 = t >= 2 && t <= 5 ? -1 : 0;
    const hop2 = t >= 9 && t <= 12 ? -1 : 0;
    const hop3 = t >= 16 && t <= 19 ? -1 : 0;

    // 濃紺の丸い磁石皿（底面厚み）
    for (let y = 11; y <= 18; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = (x - 11.5) / 9.2;
        const dy = (y - 13.0) / 5.4;
        if (dx * dx + dy * dy <= 1.0) {
          px(x, y, y >= 16 ? "#1b2847" : "#253a66");
        }
      }
    }
    // 皿の内側と光る縁
    for (let y = 6; y <= 16; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = (x - 11.5) / 9.2;
        const dy = (y - 11.2) / 5.2;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        let c = "#1e3059";
        if (d > 0.72) c = dy < 0 ? "#4a6eb0" : "#2a4375";
        else if (d > 0.56) c = "#2c4678";
        else if (d < 0.16) c = "#142240";
        if (dy < -0.78 && Math.abs(dx) < 0.65) c = "#8cb2ee";
        else if (dy > 0.76 && Math.abs(dx) < 0.55) c = "#3b5a96";
        px(x, y, c);
      }
    }
    // 磁力パルス
    if (t === 4 || t === 11 || t === 18) {
      px(10, 11, "#6292d9"); px(13, 11, "#6292d9");
    }

    // 重なりを整理した真鍮クリップ3本
    clipH(5, 9 + hop1, hop1 < 0);
    clipH(13, 8 + hop2, hop2 < 0);
    clipH(9, 12 + hop3, hop3 < 0);

    // カチッと瞬く小さな光
    if (hop1 < 0) dot(6, 5, "#ffe46b");
    if (hop2 < 0) dot(18, 5, "#ffe46b");
    if (hop3 < 0) { dot(11, 4, "#fff2a8"); dot(12, 4, "#ffd24a"); }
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
return brass_paper_clip_tray_8bit;
},
function(){
const curved_bentwood_rocker_8bit = (() => {
  // ゆらゆら揺れる曲木ロッキングチェア　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261614";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    const t = f * Math.PI * 2 / N;
    const ang = Math.sin(t) * 0.13;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const glint = (f % 24) / 24;

    function rot(x, y, c) {
      const rx = 11.5 + (x - 11.5) * ca - (y - 17.5) * sa;
      const ry = 17.5 + (x - 11.5) * sa + (y - 17.5) * ca;
      px(rx, ry, c);
    }
    function rline(x0, y0, x1, y1, c) {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        let col = c;
        if (c === "#b86f38" && Math.abs(u - glint) < 0.16) col = "#f2be7a";
        rot(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, col);
      }
    }

    // 細身ですっきりした背もたれ（隙間から背景が抜ける）
    rline(5, 4, 8, 13, "#b86f38");
    rline(6, 4, 8, 9, "#e8a560");
    rline(7, 4, 10, 12, "#7d4122");
    rline(5, 3, 8, 4, "#cf8244");

    // 座面
    rline(8, 13, 15, 13, "#cf8244");
    rline(8, 14, 16, 14, "#7d4122");

    // 曲木アームレスト（内側にしっかり空間を開ける）
    rline(8, 9, 14, 9, "#e09452");
    rline(14, 9, 15, 13, "#b86f38");

    // 前脚と後脚（抜けの良いXカーブシルエット）
    rline(9, 14, 7, 19, "#a86232");
    rline(14, 14, 16, 18, "#a86232");
    rline(12, 14, 13, 19, "#69351c");

    // 滑らかに湾曲する底の揺り足
    for (let x = 3; x <= 20; x++) {
      const u = (x - 11.5) / 8.5;
      const y = 20.0 - u * u * 3.0;
      rot(x, y, x >= 7 && x <= 16 ? "#c97e42" : "#b06530");
    }
    rot(3, 16, "#d99252");
    rot(20, 16, "#e09c5a");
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
return curved_bentwood_rocker_8bit;
},
function(){
const glass_prism_rainbow_8bit = (() => {
  // 虹を分ける三角ガラスプリズム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2238";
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

  function scene(f) {
    const phase = (f % 24) / 24;

    // 右側へ広がる七色の光の帯
    const bands = ["#f03e3e", "#ff922b", "#ffd43b", "#40c057", "#22b8cf", "#339af0", "#845ef7"];
    for (let cIdx = 0; cIdx < bands.length; cIdx++) {
      const slope = 0.08 + cIdx * 0.24;
      const yStart = 9 + Math.floor(cIdx * 0.65);
      for (let d = 0; d <= 8; d++) {
        const x = 13 + d;
        const y = Math.round(yStart + d * slope);
        if (x > 21 || y > 20 || y < 5) continue;
        const edgeRight = 10 + (y - 5) * 0.55;
        if (x <= edgeRight - 1) continue;
        const wave = ((d - Math.floor(phase * 10) + cIdx + 24) % 8);
        const bright = wave === 0 || wave === 1;
        let col = bands[cIdx];
        if (bright) {
          col = cIdx === 2 ? "#fff4a3" : (cIdx === 0 ? "#ff7070" : (cIdx === 1 ? "#ffb566" : (cIdx === 3 ? "#7be08a" : (cIdx === 4 ? "#7ae3f2" : (cIdx === 5 ? "#7cc0ff" : "#b399ff")))));
        }
        dot(x, y, col);
        if (d >= 4 && y + 1 <= 20 && cIdx < 6) {
          dot(x, y + 1, bands[cIdx]);
        }
      }
    }

    // 透明な三角ガラスプリズム本体
    const peakX = 9.5, peakY = 4;
    for (let y = 4; y <= 18; y++) {
      const u = (y - peakY) / 14;
      const leftX = Math.round(peakX - u * 5.2);
      const rightX = Math.round(peakX + u * 5.8);
      const midX = Math.round(peakX + u * 1.8);
      for (let x = leftX; x <= rightX; x++) {
        let c = "#9ad2f0";
        if (x === leftX || x === leftX + 1) c = "#e6f8ff";
        else if (x === rightX) c = "#d4f0ff";
        else if (x > midX) c = "#6aa8d4";
        else if (y >= 15) c = "#70aed9";
        else if (x === midX) c = "#f2fbff";
        if (y === 18) c = x <= midX ? "#639cc7" : "#4476a3";
        if (y >= 16 && x > midX + 1) c = "#5084b2";
        px(x, y, c);
      }
    }

    // 左から鋭く差し込む白い光線（プリズムの枠線に途切れず貫通させる）
    for (let i = 0; i <= 6; i++) {
      const bx = 2 + i;
      const by = 15 - Math.floor(i * 0.5);
      const pulse = Math.abs(((i / 6) - phase + 1) % 1) < 0.25;
      dot(bx, by - 1, "#9cc9ea");
      dot(bx, by, pulse ? "#ffffff" : "#f2faff");
      dot(bx, by + 1, pulse ? "#fff7cc" : "#b8e4ff");
    }

    // プリズム内部の屈折ビームと面の煌めき
    for (let k = 0; k <= 5; k++) {
      px(7 + k, 12 - Math.floor(k * 0.35), "#ffffff");
    }
    const gpos = Math.floor(phase * 10);
    if (gpos >= 1 && gpos <= 8) {
      px(Math.round(9 - gpos * 0.32), 5 + gpos, "#ffffff");
    }
    // 虹の先端のきらめき
    if (f % 16 < 7) dot(21, 9, "#ffd43b");
    if ((f + 8) % 16 < 7) dot(20, 19, "#845ef7");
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
return glass_prism_rainbow_8bit;
},
function(){
const analog_vu_meter_box_8bit = (() => {
  // 針が踊るアナログ音量メーター　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191524";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    if (steps === 0) { px(x0, y0, c); return; }
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    const t = f * Math.PI * 2 / N;
    const raw = Math.sin(t * 2) * 0.55 + Math.sin(t * 5 + 0.6) * 0.35 + Math.cos(t * 3) * 0.2;
    const level = Math.max(-0.92, Math.min(0.92, raw));
    const peak = level > 0.38;

    // ゴム足
    px(5, 19, "#242030"); px(6, 19, "#3a354a");
    px(17, 19, "#242030"); px(18, 19, "#3a354a");

    // 黒い箱型ケース本体（幅18px＋枠線2px＝20px / 83.3%）
    for (let y = 4; y <= 18; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((x === 3 || x === 20) && (y === 4 || y === 18)) continue;
        let c = "#3b364a";
        if (y === 4) c = "#6a6380";
        else if (y === 5) c = "#504a63";
        else if (y >= 17) c = "#262230";
        else if (x === 3 || x === 20) c = "#2c2838";
        else if (y >= 15) c = "#312c3e";
        px(x, y, c);
      }
    }
    // 角のビス
    px(4, 5, "#8c869e"); px(19, 5, "#8c869e");

    // 温かな電球色に光るメーター盤面
    for (let y = 6; y <= 13; y++) {
      for (let x = 5; x <= 18; x++) {
        let c = "#ffd66b";
        if (y === 6) c = "#e6a432";
        else if (y >= 9 && y <= 12 && x >= 8 && x <= 15) c = "#fff6cc";
        else if (y === 7 || y === 12) c = "#ffe99e";
        if (x === 5 || x === 18) c = "#c98520";
        px(x, y, c);
      }
    }

    // 目盛り弧（右側は赤ピーク帯）
    const pivotX = 11.5, pivotY = 14.0;
    for (let k = -4; k <= 4; k++) {
      const a = -Math.PI / 2 + k * 0.22;
      const rx = Math.round(pivotX + Math.cos(a) * 5.6);
      const ry = Math.round(pivotY + Math.sin(a) * 5.6);
      if (ry >= 7 && ry <= 12) px(rx, ry, k >= 2 ? "#d92b2b" : "#4a3020");
    }

    // すっきり真っ直ぐ振れる赤い指針
    const needleAng = -Math.PI / 2 + level * 0.85;
    const tipX = pivotX + Math.cos(needleAng) * 5.1;
    const tipY = pivotY + Math.sin(needleAng) * 5.1;
    line(pivotX, 13, tipX, tipY, "#e02424");
    px(11, 13, "#302838");
    px(12, 13, "#302838");

    // 下部のランプとつまみ
    px(6, 16, "#40d060"); px(7, 16, "#1e6e34");
    px(11, 16, "#665f7a"); px(12, 16, "#8a82a1");
    px(16, 16, peak ? "#ff4d4d" : "#702424");
    px(17, 16, peak ? "#ff9999" : "#4d1818");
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
return analog_vu_meter_box_8bit;
},
function(){
const vintage_street_clock_8bit = (() => {
  // 街角の白い双面柱時計　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191826";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    if (steps === 0) { px(x0, y0, c); return; }
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    const mAng = -Math.PI / 2 + (f / N) * Math.PI * 2;
    const hAng = -Math.PI / 2 + Math.PI / 3 + (f / N) * Math.PI * 0.5;
    const glint = (f % 24) < 8;

    // 頂上の真鍮飾り（20px枠内に収める）
    px(11, 3, glint ? "#fff6ad" : "#ffd447");
    px(12, 3, "#d49420");

    // 装飾的な黒鉄台座と支柱
    for (let x = 7; x <= 16; x++) {
      px(x, 20, "#292838");
      if (x >= 8 && x <= 15) px(x, 19, x <= 11 ? "#585670" : "#3a384d");
      if (x >= 9 && x <= 14) px(x, 18, x <= 11 ? "#4b4963" : "#2f2e40");
    }
    for (let y = 14; y <= 17; y++) {
      const wide = y === 15;
      for (let x = 10; x <= 13; x++) {
        if (!wide && (x === 10 || x === 13)) continue;
        let c = "#47455c";
        if (x <= 11) c = "#6c6985";
        if (wide && x >= 11 && x <= 12) c = "#e0aa36";
        px(x, y, c);
      }
    }

    // 時計を抱える黒鉄アーム
    px(7, 12, "#3b394d"); px(8, 13, "#595670"); px(9, 14, "#6b6885");
    px(16, 12, "#2d2c3d"); px(15, 13, "#45435c"); px(14, 14, "#3c3a4f");

    // 大きめで見やすい丸い白い双面文字盤
    const cx = 11.5, cy = 8.5;
    for (let y = 4; y <= 13; y++) {
      for (let x = 7; x <= 16; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > 22.8) continue;
        if (d2 > 16.5) {
          px(x, y, dx < 0 && dy < 0 ? "#8582a3" : (dx > 1 ? "#2b293b" : "#4f4d68"));
        } else {
          let c = "#ffffff";
          if (d2 > 12.8) c = "#d8e0ee";
          else if (dy > 2.6) c = "#e8edf5";
          px(x, y, c);
        }
      }
    }

    // 文字盤の12・3・6・9時の小さな点
    px(11, 5, "#605e78");
    px(15, 8, "#605e78");
    px(11, 12, "#605e78");
    px(8, 8, "#605e78");

    // 軽快に進む長針と短針
    line(cx, cy, cx + Math.cos(hAng) * 2.0, cy + Math.sin(hAng) * 2.0, "#232133");
    line(cx, cy, cx + Math.cos(mAng) * 3.0, cy + Math.sin(mAng) * 3.0, "#1c1a29");
    px(11, 8, "#d4333d");

    // 頂上の飾り光
    if (glint) {
      dot(14, 3, "#ffe666");
    } else if ((f % 24) >= 12 && (f % 24) <= 17) {
      dot(9, 3, "#ffd447");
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
return vintage_street_clock_8bit;
},
function(){
const autumn_ginkgo_avenue_8bit = (() => {
  // 黄金の銀杏並木と石の小道　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291a16";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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

  function scene(f) {
    const t = f * Math.PI * 2 / N;
    const sway = Math.round(Math.sin(t * 2) * 0.6);

    // 遠くへ抜ける黄金の並木光
    for (let y = 10; y <= 18; y++) {
      for (let x = 6; x <= 17; x++) {
        px(x, y, y <= 12 ? "#fff09e" : (y <= 15 ? "#f5aa28" : "#d97818"));
      }
    }

    // 地面の黄金絨毯と石の小道
    for (let y = 14; y <= 20; y++) {
      const roadHalf = Math.round((y - 12) * 0.62);
      const carpetHalf = 5 + Math.round((y - 14) * 0.58);
      for (let x = 11 - carpetHalf; x <= 12 + carpetHalf; x++) {
        if (x < 3 || x > 20) continue;
        if (Math.abs(x - 11.5) <= roadHalf) {
          let c = "#a3b5cc";
          if (y % 2 === 0 && (x + y) % 3 === 0) c = "#d0dceb";
          else if (y % 2 === 1) c = "#7a8da6";
          if (y === 20) c = "#63748c";
          px(x, y, c);
        } else {
          const wave = ((x + Math.floor(f / 6)) % 3 === 0);
          px(x, y, y >= 19 ? "#b85f10" : (wave ? "#ffd43b" : "#f09c14"));
        }
      }
    }

    // 左右に並ぶ暗い木の幹
    for (let y = 11; y <= 18; y++) {
      px(5, y, "#593018"); px(6, y, "#8a4f26");
      px(17, y, "#8a4f26"); px(18, y, "#593018");
      if (y <= 15) {
        px(8, y, "#6e3b1e");
        px(15, y, "#6e3b1e");
      }
    }

    // 2つのふわっとした銀杏の樹冠（幅20px枠内に収めて並木らしく）
    const blobs = [
      [7.0, 7.5, 4.0], [16.0, 7.5, 4.0], [5.2, 10.6, 2.3], [17.8, 10.6, 2.3], [11.5, 9.8, 2.8]
    ];
    for (let y = 3; y <= 13; y++) {
      for (let x = 3; x <= 20; x++) {
        let hit = false;
        let minD = 9;
        for (const [bx, by, br] of blobs) {
          const dx = x - (bx + (y <= 6 ? sway * 0.35 : 0));
          const dy = (y - by) * 1.1;
          const d = Math.sqrt(dx * dx + dy * dy) / br;
          if (d <= 1.0) { hit = true; if (d < minD) minD = d; }
        }
        if (!hit) continue;
        let c = "#ffc928";
        if (y <= 5 || (y <= 8 && (x + Math.floor(f / 8)) % 5 === 0)) c = "#fff3a0";
        else if (y >= 11 || minD > 0.85 && y > 8) c = "#c96e14";
        else if ((x + y) % 3 === 0) c = "#f59f00";
        px(x, y, c);
      }
    }

    // 中央の並木奥の明かり
    px(11, 13, "#fff6b0");
    px(12, 13, "#ffe46b");
    px(11, 14, "#ffd447");
    px(12, 14, "#f5a623");

    // ひらひら舞い落ちる扇形の銀杏の葉
    const leaves = [
      { sx: 7, sy: 6, off: 0 },
      { sx: 15, sy: 7, off: 16 },
      { sx: 11, sy: 5, off: 32 }
    ];
    for (const lf of leaves) {
      const p = ((f + lf.off) % N) / N;
      const ly = Math.round(lf.sy + p * 12);
      const lx = Math.round(lf.sx + Math.sin(p * Math.PI * 4) * 1.8);
      if (ly >= 8 && ly <= 19) dot(lx, ly, p < 0.5 ? "#fff380" : "#ffd43b");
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
return autumn_ginkgo_avenue_8bit;
}
]);
