window.pixelBatch("6991-8bit",[
function(){
const amber_lantern_staff_8bit = (() => {
  // 琥珀の灯火が宿る旅人の長杖　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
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
    const t = f / N * Math.PI * 2;
    const sw = Math.round(Math.sin(t) * 1.15);
    const pulse = (Math.sin(t * 2) + 1) * 0.5;
    const core = pulse > 0.65 ? "#fff7be" : pulse > 0.3 ? "#ffe169" : "#ffbe3b";
    const glow = pulse > 0.5 ? "#ffb42b" : "#e68516";

    // 木杖（左下から右上へ曲がる節のある枝）
    const wood = [
      [4, 20, "#e8a528"], [4, 19, "#c4741a"],
      [5, 19, "#6e3b1e"], [5, 18, "#8c4e28"], [6, 18, "#4d2713"],
      [6, 17, "#8c4e28"], [6, 16, "#a66235"], [7, 16, "#4d2713"],
      [7, 15, "#6e3b1e"], [7, 14, "#a66235"], [8, 14, "#4d2713"],
      [8, 13, "#8c4e28"], [8, 12, "#6e3b1e"], [9, 12, "#4d2713"],
      [9, 11, "#8c4e28"], [9, 10, "#a66235"], [10, 10, "#4d2713"],
      [10, 9, "#8c4e28"], [10, 8, "#6e3b1e"], [11, 8, "#4d2713"],
      [10, 7, "#a66235"], [11, 7, "#6e3b1e"],
      [11, 6, "#a66235"], [12, 5, "#a66235"], [12, 6, "#4d2713"],
      [13, 4, "#a66235"], [13, 5, "#6e3b1e"],
      [14, 3, "#a66235"], [14, 4, "#6e3b1e"],
      [15, 3, "#8c4e28"], [15, 4, "#4d2713"],
      [16, 4, "#8c4e28"], [16, 5, "#4d2713"],
      [17, 5, "#6e3b1e"], [17, 6, "#4d2713"],
      [16, 6, "#6e3b1e"]
    ];
    for (const [x, y, c] of wood) px(x, y, c);

    // 杖上部の苔と巻き飾り
    px(7, 10, "#5cb83b"); px(8, 9, "#82de55"); px(8, 10, "#3b8028");
    px(9, 8, "#e0aa3a"); px(10, 8, "#a67018");

    // 鎖と吊り環
    const lx = 16 + sw;
    px(16, 7, "#7d5824");
    px(16 + Math.round(sw * 0.5), 8, "#b88935");

    // 琥珀ランタン本体
    px(lx, 9, "#e8b03a");
    px(lx - 1, 10, "#a86b1a"); px(lx, 10, "#ffe066"); px(lx + 1, 10, "#754312");
    px(lx - 2, 11, "#6e3e14"); px(lx - 1, 11, "#b87922"); px(lx, 11, "#e8a832"); px(lx + 1, 11, "#9c6218"); px(lx + 2, 11, "#5c3310");

    // 発光する琥珀ガラス部
    for (let y = 12; y <= 15; y++) {
      px(lx - 2, y, "#6e3e14");
      px(lx + 2, y, "#59300e");
      px(lx - 1, y, y === 12 || y === 15 ? "#d97a16" : glow);
      px(lx, y, y === 13 || y === 14 ? core : "#ffcf4a");
      px(lx + 1, y, y === 12 || y === 15 ? "#c96612" : glow);
    }
    px(lx, 12, "#fff2a6");

    // ランタン底部と飾り
    px(lx - 1, 16, "#8c5318"); px(lx, 16, "#d99a28"); px(lx + 1, 16, "#6b3c10");
    px(lx, 17, "#b8781e");
    line(lx - 2, 11, lx + 2, 11, "#7d4a16");

    // ゆらりとこぼれる温かな光粒
    const m1 = (f + 4) % 24;
    if (m1 < 18) {
      const my = 15 + Math.floor(m1 / 4);
      const mx = lx - 3 + ((m1 % 6) > 2 ? 0 : 1);
      if (my <= 20) dot(mx, my, m1 < 10 ? "#ffe875" : "#d98218");
    }
    const m2 = (f + 16) % 24;
    if (m2 < 18) {
      const my = 13 + Math.floor(m2 / 3.5);
      const mx = lx + 3 - (m2 > 10 ? 1 : 0);
      if (my <= 19) dot(mx, my, m2 < 8 ? "#fff3b0" : "#e69520");
    }
    if ((f % 16) < 8) {
      dot(lx - 2, 10, "#ffcf4a");
    } else {
      dot(lx + 3, 12, "#ffcf4a");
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
return amber_lantern_staff_8bit;
},
function(){
const origami_lantern_string_8bit = (() => {
  // 和紙の四角提灯が連なる吊り飾り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  function cubeLantern(cx, cy, glowPhase) {
    const core = glowPhase > 0.65 ? "#fff6b8" : glowPhase > 0.3 ? "#ffc447" : "#f28e29";
    const mid = glowPhase > 0.5 ? "#ffd46e" : "#f0a943";
    const paper = "#fff3d9";
    const shade = "#e3b884";
    const fold = "#b87a4a";

    // 上部の赤い結び紐
    px(cx, cy - 3, "#a8242c");

    // 和紙キューブ提灯
    px(cx, cy - 2, fold);
    px(cx - 1, cy - 1, paper); px(cx, cy - 1, "#fff8e8"); px(cx + 1, cy - 1, shade);
    px(cx - 2, cy, paper); px(cx - 1, cy, mid); px(cx, cy, core); px(cx + 1, cy, mid); px(cx + 2, cy, shade);
    px(cx - 2, cy + 1, shade); px(cx - 1, cy + 1, "#eb9834"); px(cx, cy + 1, core); px(cx + 1, cy + 1, "#d9822b"); px(cx + 2, cy + 1, fold);
    px(cx - 1, cy + 2, shade); px(cx, cy + 2, mid); px(cx + 1, cy + 2, fold);

    // 下部の小さな赤い房飾り
    px(cx, cy + 3, "#c92c34");
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const sag = Math.round(Math.sin(t) * 0.55);

    // 赤い吊り紐（x: 4..19 に収めて輪郭込み20px以内を維持）
    const rope = [
      [4, 4], [5, 5], [6, 6], [7, 7], [8, 7 + sag],
      [9, 8], [10, 8], [11, 9 + sag], [12, 9 + sag], [13, 9],
      [14, 8], [15, 8], [16, 7 + sag], [17, 7], [18, 6],
      [19, 5], [19, 4]
    ];
    for (const [x, y] of rope) px(x, y, y <= 5 ? "#e03e3e" : "#b8242c");

    // 両端の結び目と小さく揺れる房（幅が広がりすぎないよう下へ揺らす）
    px(4, 5, "#e03e3e"); px(4, 6, "#9e1e26");
    px(19, 5, "#e03e3e"); px(19, 6, "#9e1e26");
    const bobL = Math.sin(t + 1) > 0.3 ? 1 : 0;
    const bobR = Math.sin(t + 2.5) > 0.3 ? 1 : 0;
    px(4, 7 + bobL, "#d93236");
    px(19, 7 + bobR, "#d93236");

    // 3つの和紙キューブ提灯（上下・光の位相ずらしでゆらめく）
    const swL = Math.sin(t) > 0.45 ? 1 : 0;
    const swC = Math.round(Math.sin(t + 1.4) * 0.65);
    const swR = Math.sin(t + 2.8) > 0.45 ? -1 : 0;

    const gL = (Math.sin(t * 2) + 1) * 0.5;
    const gC = (Math.sin(t * 2 + 2.1) + 1) * 0.5;
    const gR = (Math.sin(t * 2 + 4.2) + 1) * 0.5;

    cubeLantern(6 + swL, 12, gL);
    cubeLantern(12 + swC, 15 + sag, gC);
    cubeLantern(17 + swR, 12, gR);

    if (gC > 0.7) dot(12 + swC, 15 + sag, "#fffce0");
    if (gL > 0.75) dot(6 + swL, 12, "#fffce0");
    if (gR > 0.75) dot(17 + swR, 12, "#fffce0");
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
return origami_lantern_string_8bit;
},
function(){
const electric_noodle_boiler_8bit = (() => {
  // 網かご付き電気ラーメン鍋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  function steamPuff(baseX, baseY, f, phase) {
    const k = (f + phase) % 24;
    if (k >= 18) return;
    const lift = Math.floor(k / 3);
    const sway = Math.round(Math.sin(k * 0.5 + phase) * 0.8);
    const x = baseX + sway;
    const y = baseY - lift;
    if (y < 2) return;
    const edge = k < 10 ? "#7a86a8" : "#9aa4bf";
    const fill = k < 12 ? "#f4f8ff" : "#d9e3f2";
    dot(x, y - 1, edge);
    dot(x - 1, y, edge); dot(x, y, fill); dot(x + 1, y, edge);
    if (k < 12) dot(x, y + 1, edge);
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const bob = Math.sin(t * 2) > 0.35 ? -1 : 0;

    // 左の黒い取っ手
    rect(3, 11, 2, 1, "#52586b");
    rect(3, 12, 2, 3, "#363b4a");

    // 鍋の中のスープ（奥側）
    rect(6, 10, 10, 2, "#8f471e");
    px(7, 10, "#b86327"); px(8, 10, "#b86327");

    // 湯切り網かご（軽く上下に揺れる）
    rect(10, 9 + bob, 6, 3, "#cad6e6");
    px(11, 10 + bob, "#f5cc4c"); px(12, 10 + bob, "#ffd966"); px(13, 10 + bob, "#e3a829"); px(14, 10 + bob, "#f5cc4c");
    px(10, 10 + bob, "#7d8fa8"); px(15, 10 + bob, "#7d8fa8");
    px(12, 11 + bob, "#95a7bf"); px(14, 11 + bob, "#95a7bf");

    // 網かごの柄と赤いグリップ
    px(15, 9 + bob, "#d4e0f0");
    px(16, 8 + bob, "#b0c0d4");
    px(17, 7 + bob, "#e84a3c"); px(18, 7 + bob, "#ff7666");
    px(18, 6 + bob, "#e84a3c"); px(19, 6 + bob, "#b82a22");
    px(19, 5 + bob, "#e84a3c"); px(20, 5 + bob, "#b82a22");
    px(20, 6 + bob, "#8a1e1c");

    // ステンレスの鍋リム
    rect(5, 11, 12, 1, "#e8f2fc");
    px(5, 11, "#9cb0c9"); px(16, 11, "#7b8fa8");

    // ステンレス胴体（ハイライトと陰影）
    for (let y = 12; y <= 16; y++) {
      px(5, y, "#7589a3");
      px(6, y, "#b8cae0");
      px(7, y, "#eef5ff");
      px(8, y, "#eef5ff");
      px(9, y, "#c4d5e8");
      px(10, y, "#a9bed6");
      px(11, y, "#a9bed6");
      px(12, y, "#9bb0c9");
      px(13, y, "#889eb8");
      px(14, y, "#7589a3");
      px(15, y, "#5d708a");
      px(16, y, "#4a5a70");
    }

    // 鍋の下部ベース（濃いグレー）
    rect(6, 17, 10, 3, "#363b4c");
    rect(6, 17, 10, 1, "#50576e");
    px(7, 19, "#2a2e3d"); px(14, 19, "#2a2e3d");

    // 赤い電源ランプと丸い温度つまみ
    const lamp = Math.sin(t * 2) > -0.2 ? "#ff4d4d" : "#c92b2b";
    px(8, 18, lamp); px(9, 18, "#ff998a");
    px(12, 18, "#a6b5cc"); px(13, 18, "#6e7c94");

    // 勢いよく立ち昇る湯気
    steamPuff(8, 8, f, 0);
    steamPuff(12, 7, f, 12);
    steamPuff(10, 7, f, 6);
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
return electric_noodle_boiler_8bit;
},
function(){
const pleated_culotte_shorts_8bit = (() => {
  // 広がりの綺麗なキュロットスカート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const t = f / N * Math.PI * 2;
    const sway = Math.sin(t);
    const sMid = Math.round(sway * 0.55);
    const sHem = Math.round(sway * 0.9);

    // ウエストベルトとボタン
    for (let x = 8; x <= 15; x++) {
      px(x, 4, x % 3 === 0 ? "#c48414" : "#f0b828");
      px(x, 5, x === 11 || x === 12 ? "#8c4a12" : "#d99b1e");
    }
    px(11, 4, "#6b380e");
    px(12, 4, "#b86b24");

    // 広がるプリーツ（輪郭込みで最大20px以内に収める）
    const light = "#ffe169";
    const base = "#f2b829";
    const mid = "#d49118";
    const dark = "#9c5e0e";

    for (let y = 6; y <= 19; y++) {
      const k = (y - 6) / 13;
      const spread = Math.round(k * 3.5);
      const shift = k < 0.35 ? 0 : k < 0.7 ? sMid : sHem;
      const left = 8 - spread + shift;
      const right = 15 + spread + shift;
      const splitHalf = y >= 11 ? 1 + (y >= 17 ? 1 : 0) : 0;

      for (let x = left; x <= right; x++) {
        if (splitHalf > 0 && x >= 11 + shift && x <= 11 + shift + (splitHalf > 1 ? 1 : 0)) {
          if (y >= 12) continue;
        }
        const rel = x - (left + right) * 0.5;
        const pleatPos = Math.abs(Math.floor(rel * 1.15 + sway * 0.45));
        let col = base;
        if (x === left || x === right) col = dark;
        else if (pleatPos % 3 === 0) col = dark;
        else if (pleatPos % 3 === 1) col = light;
        else col = (rel > 0 ? mid : base);
        if (y === 19) col = col === light ? base : dark;
        px(x, y, col);
      }
      if (y === 19) {
        if (left + 1 <= 10 + shift) px(left, 19, "");
        if (right - 1 >= 13 + shift) px(right, 19, "");
      }
    }

    // ウエスト脇をそっと抜ける水色の風ライン（全体の幅内に配置）
    const wf = f % 24;
    if (wf < 14) {
      const wy = 9 - Math.floor(wf / 6);
      dot(4 + Math.floor(wf / 7), wy, "#78b8e6");
      dot(5 + Math.floor(wf / 7), wy + 1, "#4d8ec4");
    }
    const wf2 = (f + 12) % 24;
    if (wf2 < 14) {
      const wy = 10 - Math.floor(wf2 / 6);
      dot(19 - Math.floor(wf2 / 7), wy, "#78b8e6");
      dot(18 - Math.floor(wf2 / 7), wy + 1, "#4d8ec4");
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
return pleated_culotte_shorts_8bit;
},
function(){
const dungeon_floor_depth_ui_8bit = (() => {
  // 階層を示す地下階段メダルUI　12fps・39コマ（文字なし）
  const S = 24, N = 39;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    // 角の落ちた石枠メダルバッジ（文字なし）
    rect(5, 3, 14, 16, "#5d647a");
    rect(4, 4, 16, 14, "#5d647a");
    // 外枠ハイライトと陰影
    rect(5, 3, 13, 1, "#9aa3bd");
    rect(4, 4, 1, 12, "#858ea8");
    rect(5, 18, 14, 1, "#383b4d");
    rect(19, 5, 1, 13, "#383b4d");
    // 四隅のリベット
    px(5, 4, "#c8d0e6"); px(18, 4, "#7a8299");
    px(5, 17, "#7a8299"); px(18, 17, "#2c2f3d");
    // 左下の小さな緑インジケータ
    const green = (f % 39) < 20 ? "#6de66a" : "#3da644";
    px(5, 14, green);

    // 下向きの三角ポインター
    px(10, 19, "#5d647a"); px(11, 19, "#858ea8"); px(12, 19, "#5d647a"); px(13, 19, "#383b4d");
    px(11, 20, "#4a4f63"); px(12, 20, "#383b4d");

    // 内側の暗い井戸と螺旋階段
    rect(6, 5, 12, 12, "#1f1c2e");
    // 上段（明るい石段）
    rect(7, 6, 4, 2, "#8d93ab"); rect(11, 6, 5, 2, "#b3bad1");
    px(7, 6, "#d2d8eb");
    px(10, 6, "#3a3d52"); px(10, 7, "#3a3d52");
    // 右回り中段
    rect(13, 8, 4, 3, "#7a8096");
    px(15, 8, "#9ea5bd"); px(16, 10, "#5c6175");
    px(13, 9, "#323547"); px(14, 9, "#323547"); px(15, 9, "#323547");
    // 下段
    rect(10, 11, 6, 3, "#54586e");
    rect(7, 11, 3, 4, "#404357");
    px(12, 12, "#6c728a"); px(14, 11, "#7d849c");
    px(13, 11, "#2a2d3d"); px(13, 12, "#2a2d3d"); px(10, 13, "#2a2d3d");
    // 左側戻り
    rect(7, 8, 3, 3, "#686e85");
    px(8, 9, "#858ca3");
    px(7, 10, "#2f3245"); px(8, 10, "#2f3245");
    // 中央の深い縦穴
    rect(10, 8, 3, 3, "#14111f");
    px(11, 9, "#0b0812");

    // 赤い現在地光点が螺旋を一段下へぴょこんと降りてきらめく
    const steps = [
      [8, 7],
      [13, 7],
      [15, 10],
      [11, 12]
    ];
    const segLen = 9.75;
    const idx = Math.floor(f / segLen) % steps.length;
    const nextIdx = (idx + 1) % steps.length;
    const u = (f % segLen) / segLen;
    const [x0, y0] = steps[idx];
    const [x1, y1] = steps[nextIdx];

    let mx = x0, my = y0, sparkle = 0;
    if (u < 0.35) {
      sparkle = u < 0.2 ? 1 : 0;
    } else if (u < 0.72) {
      const p = (u - 0.35) / 0.37;
      mx = Math.round(x0 + (x1 - x0) * p);
      my = Math.round(y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 1.4);
    } else {
      mx = x1; my = y1;
      sparkle = 1;
    }

    dot(mx, my, "#ff385c");
    if (sparkle) {
      dot(mx, my, "#fff2f5");
      dot(mx - 1, my, "#ff6b86");
      dot(mx + 1, my, "#ff6b86");
      dot(mx, my - 1, "#ff6b86");
      dot(mx, my + 1, "#ff6b86");
    } else {
      dot(mx + 1, my, "#ff8ca1");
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
return dungeon_floor_depth_ui_8bit;
},
function(){
const film_developing_tank_8bit = (() => {
  // 写真を現像する黒い現像タンク　12fps・44コマ
  const S = 24, N = 44;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const t = f / N * Math.PI * 2;
    const rot = Math.sin(t * 2); // 左右へ交互に回転
    const span = Math.max(1, Math.round(Math.abs(Math.cos(t * 2)) * 4 + 1));
    const wob = Math.abs(rot) > 0.75 ? (rot > 0 ? 1 : -1) : 0;

    // 黒い円筒タンク本体
    for (let y = 9; y <= 19; y++) {
      const band = y >= 16 && y <= 18 && y % 2 === 0;
      for (let x = 7; x <= 16; x++) {
        let col = band ? "#272736" : "#3a3a4f";
        if (x === 8 || x === 9) col = band ? "#3d3f54" : "#565873";
        else if (x === 10) col = "#464860";
        else if (x >= 15) col = "#242433";
        px(x, y, col);
      }
    }
    // 底部リム
    rect(8, 20, 8, 1, "#242433");

    // 前面の小さなフィルム目盛りプレート
    rect(10, 13, 4, 2, "#626680");
    px(11, 13, "#d9dce8"); px(13, 13, "#d9dce8");
    px(10, 14, "#1e1e2b"); px(12, 14, "#1e1e2b");

    // 広い蓋パーツ
    rect(6, 8, 12, 2, "#464860");
    rect(6, 8, 12, 1, "#6c708c");
    px(16, 8, "#333547"); px(17, 8, "#292a3b"); px(17, 9, "#242433");
    rect(8, 7, 8, 1, "#555873");

    // 赤い回転棒（攪拌スティック）の軸
    rect(11, 5, 2, 3, "#c92c34");
    px(11, 5, "#ff6b6b");
    px(11, 7, "#8f1b24"); px(12, 7, "#8f1b24");

    // 上部Tバー（回転で見かけの長さが伸縮）
    const barL = 11 - span;
    const barR = 12 + span;
    for (let x = barL; x <= barR; x++) {
      px(x, 3, rot > 0 ? "#ff7b75" : "#e34242");
      px(x, 4, x === barR ? "#9e1c24" : "#d93236");
    }
    px(barL, 3, "#ff9c94");

    // 攪拌している小さな回転モーション線
    if (Math.abs(rot) > 0.35) {
      const side = rot > 0 ? barR + 1 : barL - 1;
      if (side >= 2 && side <= 21) {
        dot(side, 3, "#ff8f8a");
        dot(side, 4, "#a62028");
      }
    }

    // 蓋の上のハイライトが微かに揺れる
    if (wob !== 0) {
      px(10 + wob, 8, "#8c92b0");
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
return film_developing_tank_8bit;
},
function(){
const french_braid_crown_8bit = (() => {
  // 編み込み冠ヘアスタイル　12fps・45コマ
  const S = 24, N = 45;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const face = "#ffd6bd";
    const faceShade = "#e8ae91";
    const blush = Math.sin(f / N * Math.PI * 2) > 0.3 ? "#ff8da1" : "#ffa6b6";

    // 首と肩の小さな付け根
    for (let x = 9; x <= 14; x++) px(x, 18, x < 11 ? faceShade : face);
    for (let x = 8; x <= 15; x++) px(x, 19, x < 10 || x > 13 ? faceShade : face);

    // 顔と耳のシルエット
    const faceRows = [
      [8, 15, 9], [7, 16, 10], [6, 17, 11], [6, 17, 12],
      [6, 17, 13], [7, 16, 14], [7, 16, 15], [8, 15, 16], [9, 14, 17]
    ];
    for (const [l, r, y] of faceRows) {
      for (let x = l; x <= r; x++) {
        const col = (y >= 15 && x >= 14) || y === 17 || x === l ? faceShade : face;
        px(x, y, col);
      }
    }
    // 閉じた優しい目・頬・口
    px(9, 13, "#6b3b2e"); px(10, 13, "#6b3b2e");
    px(13, 13, "#6b3b2e"); px(14, 13, "#6b3b2e");
    px(8, 14, blush); px(9, 14, blush);
    px(14, 14, blush); px(15, 14, blush);
    px(11, 15, "#cc7a6c"); px(12, 15, "#cc7a6c");

    // 額の上の柔らかな前髪
    for (let x = 8; x <= 15; x++) px(x, 7, "#9c5e24");
    for (let x = 7; x <= 16; x++) px(x, 8, x === 11 || x === 12 ? "#b8732a" : "#d18f3d");
    for (let x = 7; x <= 16; x++) px(x, 9, x % 3 === 0 ? "#8a4f1d" : "#c78234");
    px(7, 10, "#9c5e24"); px(16, 10, "#9c5e24");

    // 丸く滑らかな三つ編み冠ベース（頭頂をぐるりと囲むアーチ）
    const archRows = [
      [8, 15, 4], [7, 16, 5], [6, 17, 6], [5, 18, 7],
      [5, 7, 8], [16, 18, 8], [5, 6, 9], [17, 18, 9],
      [5, 6, 10], [17, 18, 10], [5, 6, 11], [17, 18, 11]
    ];
    for (const [l, r, y] of archRows) {
      for (let x = l; x <= r; x++) px(x, y, "#b8732a");
    }
    px(10, 3, "#c78030"); px(11, 3, "#d9963b"); px(12, 3, "#d9963b"); px(13, 3, "#b06c28");

    // 三つ編み冠の7つのぷっくりした編み目の山と溝
    const seams = [
      [5, 9], [6, 9],
      [6, 7], [7, 7],
      [8, 5], [9, 6],
      [11, 4], [12, 5],
      [14, 4], [14, 5],
      [16, 6], [16, 7],
      [17, 9], [18, 9]
    ];
    for (const [sx, sy] of seams) px(sx, sy, "#693814");

    // 冠の編み目ハイライトが左から右へ順番に艶やかに光る
    const knots = [
      [[5, 10], [6, 10], [5, 11]],
      [[5, 8], [6, 8]],
      [[7, 5], [7, 6], [8, 6]],
      [[9, 4], [10, 4], [10, 5]],
      [[12, 4], [13, 4], [13, 5]],
      [[15, 5], [15, 6], [16, 5]],
      [[17, 7], [17, 8], [18, 8]]
    ];
    const active = Math.floor((f / N) * knots.length) % knots.length;
    const active2 = (active + 1) % knots.length;
    knots.forEach((pts, idx) => {
      const bright = idx === active;
      const warm = idx === active2;
      pts.forEach(([x, y], pi) => {
        if (bright) px(x, y, pi === 0 ? "#fff5bd" : "#ffd66b");
        else if (warm) px(x, y, "#f0b446");
        else px(x, y, pi === 0 ? "#e3a440" : "#cc8530");
      });
    });

    // 内側（額のすぐ上）に冠の立体陰影
    for (let x = 8; x <= 15; x++) px(x, 7, "#693814");

    // そっと揺れる細かな後れ毛
    const wisp = Math.sin(f / N * Math.PI * 2 * 2) > 0.25 ? 1 : 0;
    px(5, 12, "#8a4f1d"); px(5, 13, "#b8732a");
    if (wisp) dot(4, 14, "#9c5e24"); else px(5, 14, "#9c5e24");
    px(18, 12, "#8a4f1d"); px(18, 13, "#b8732a");
    if (wisp) dot(19, 14, "#9c5e24"); else px(18, 14, "#9c5e24");

    if (f % 15 < 7) {
      const [sx, sy] = knots[active][0];
      dot(sx, sy - 1, "#fff1ad");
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
return french_braid_crown_8bit;
},
function(){
const domra_round_string_8bit = (() => {
  // 丸胴の三弦楽器ロシアのドムラ　12fps・21コマ
  const S = 24, N = 21;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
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
    // まんまるの飴色木胴（左下寄り）
    const cx = 9, cy = 15;
    for (let y = 9; y <= 20; y++) {
      for (let x = 3; x <= 15; x++) {
        const dx = (x - cx) / 5.4, dy = (y - cy) / 5.1;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) {
          let col = "#b85c1c";
          if (d2 > 0.72) col = x + y > 24 ? "#59220a" : "#78310f";
          else if (x < 9 && y < 15) col = "#eb9c38";
          else if (x > 10 && y > 15) col = "#7a3310";
          px(x, y, col);
        }
      }
    }
    // 胴のハイライト縁と駒（ブリッジ）
    px(5, 13, "#ffca66"); px(6, 12, "#ffca66"); px(7, 11, "#ffe08a");
    px(6, 18, "#f0d49c"); px(7, 18, "#c79a56");

    // 細長い棹（ネック）とペグヘッド
    for (let i = 0; i <= 7; i++) {
      const nx = 11 + i, ny = 12 - i;
      px(nx, ny, "#6e3316");
      px(nx, ny - 1, "#c98b49");
    }
    px(18, 4, "#8c421c"); px(19, 3, "#a85224"); px(19, 4, "#5e290f");
    px(17, 3, "#f0c85c"); px(20, 4, "#f0c85c"); px(18, 2, "#e0aa3a");

    // くっきり見える丸い黒い響孔（サウンドホール）
    px(9, 14, "#291007"); px(10, 14, "#1c0a04");
    px(8, 15, "#36180c"); px(9, 15, "#1c0a04"); px(10, 15, "#291007");
    px(9, 16, "#36180c");

    // 弦（響孔の暗い穴を残しつつ棹までぴんと張る）
    line(11, 13, 18, 5, "#f5ead6");
    px(7, 17, "#fff4d9"); px(8, 16, "#f5ead6");
    px(10, 13, "#d9ccb4");

    // 響孔上を横切る中央弦の振動
    const pluck = f < 10 ? Math.round(Math.sin(f * 1.45) * (1 - f / 10) * 1.35) : 0;
    if (pluck !== 0) {
      px(9 + pluck, 14 - pluck, "#fff7d6");
      px(10 + pluck, 13 - pluck, "#ffe382");
    } else {
      dot(10, 14, "#d9ccb4");
    }

    // 響孔から走る小気味よい振動波
    if (f >= 1 && f <= 9) {
      const r = Math.floor(f / 3);
      if (r === 0) {
        dot(11, 16, "#ffe47a"); dot(12, 15, "#ffe47a");
      } else if (r === 1) {
        dot(12, 17, "#fff3b0"); dot(13, 16, "#ffe47a"); dot(13, 15, "#d99a1e");
        dot(7, 11, "#fff3b0"); dot(6, 12, "#ffe47a");
      } else {
        dot(14, 17, "#d99a1e"); dot(14, 15, "#e8b435");
        dot(6, 10, "#e8b435"); dot(5, 11, "#d99a1e");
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
return domra_round_string_8bit;
},
function(){
const blue_tongued_skink_8bit = (() => {
  // 青い舌を出すアオジタトカゲ　12fps・46コマ
  const S = 24, N = 46;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const t = f / N * Math.PI * 2;
    const tailTip = Math.sin(t * 2) > 0.35 ? -1 : 0;

    // 尻尾（左へ細く伸びて軽く揺れる）
    px(4, 14 + tailTip, "#693e26");
    px(5, 13, "#693e26"); px(5, 14, "#f0d3a5"); px(5, 15, "#693e26");
    px(6, 12, "#8a5330"); px(6, 13, "#f7e0b7"); px(6, 14, "#d9b07c"); px(6, 15, "#693e26");

    // 縞模様の丸胴ボディ
    const body = [
      "DDLLDDLLDD",
      "LLDDLLDDLL",
      "DDDDLLDDLL",
      "SSSSSSSSSS"
    ];
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) {
        const ch = body[j][i];
        const col = ch === "D" ? "#59301a"
          : ch === "L" ? (j === 0 ? "#fff0cc" : "#e8c490")
          : "#c49464";
        px(7 + i, 11 + j, col);
      }
    }
    px(9, 10, "#8a5330"); px(10, 10, "#fff0cc"); px(11, 10, "#fff0cc"); px(12, 10, "#59301a"); px(13, 10, "#e8c490");

    // 丸い頭と吻（右向き）
    px(14, 9, "#995c36"); px(15, 9, "#d99a5e"); px(16, 9, "#c47d44");
    px(14, 10, "#d99a5e"); px(15, 10, "#f5cc90"); px(16, 10, "#e0aa6e"); px(17, 10, "#a6643a");
    px(15, 11, "#e6b880"); px(16, 11, "#c47d44"); px(17, 11, "#8a4f2b"); px(18, 11, "#703c20");
    px(16, 12, "#d9b07c"); px(17, 12, "#b88454"); px(18, 12, "#703c20");

    // かわいい目（たまにまばたき）
    const blink = f >= 38 && f <= 41;
    px(16, 10, blink ? "#703c20" : "#1c1220");

    // 短い手足
    px(7, 15, "#8a5330"); px(7, 16, "#59301a"); px(8, 16, "#59301a");
    px(13, 15, "#8a5330"); px(13, 16, "#59301a"); px(14, 16, "#59301a");

    // 鮮やかなコバルトブルーの舌をぺろっと出して引っ込める（frame 0 でも覗く可愛い動き）
    let tongue = 0;
    const tf = (f + 10) % N;
    if (tf >= 4 && tf <= 30) {
      const p = (tf - 4) / 26;
      tongue = p < 0.25 ? Math.ceil(p / 0.25 * 3)
        : p < 0.75 ? 3
        : Math.max(0, Math.ceil((1 - p) / 0.25 * 3));
    }
    if (tongue >= 1) {
      px(19, 12, "#1c6aff");
      dot(19, 12, "#3898ff");
    }
    if (tongue >= 2) {
      px(20, 12, "#1456d9");
      px(20, 13, "#4daeff");
      dot(20, 12, "#2480ff");
    }
    if (tongue >= 3) {
      px(21, 13, "#1c6aff");
      dot(21, 13, "#70d0ff");
    }

    if (Math.sin(t) > 0.5) {
      px(10, 10, "#fff8e0");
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
return blue_tongued_skink_8bit;
},
function(){
const mossy_fallen_log_bridge_8bit = (() => {
  // 苔に覆われた倒木の一本橋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    // 倒木本体（左下から右へ横たわる太い丸太）
    for (let x = 4; x <= 19; x++) {
      const slope = Math.floor((x - 4) / 8);
      for (let y = 12 - slope; y <= 17 - slope; y++) {
        let col = "#7d4926";
        if (y === 17 - slope || y === 16 - slope) col = "#4a2815";
        else if (y === 13 - slope) col = "#a6683a";
        if (x % 4 === 0 && y === 15 - slope) col = "#593018";
        px(x, y, col);
      }
    }
    // 左端の空洞になっている暗い切り口
    for (let y = 13; y <= 16; y++) {
      px(3, y, "#5c331a");
      px(4, y, "#2e1910");
      px(5, y, "#3d2214");
    }
    px(4, 12, "#6e3e20"); px(4, 17, "#402212");

    // 右端の明るい年輪の切り口
    for (let y = 11; y <= 15; y++) {
      px(18, y, y === 13 ? "#a6703d" : "#e3ba82");
      px(19, y, y === 11 || y === 15 ? "#8c572e" : "#cfa067");
    }
    px(17, 15, "#593018");

    // 深い緑の苔（上面にふんわり被さる）
    for (let x = 4; x <= 18; x++) {
      const slope = Math.floor((x - 4) / 8);
      const top = 11 - slope;
      px(x, top, x % 3 === 0 ? "#9be858" : "#67c438");
      px(x, top + 1, x % 2 === 0 ? "#489c2c" : "#67c438");
      if (x === 6 || x === 10 || x === 13 || x === 16) px(x, top + 2, "#357a22");
    }
    px(8, 10, "#9be858"); px(9, 10, "#67c438"); px(10, 10, "#9be858");
    px(14, 9, "#9be858"); px(15, 9, "#67c438");

    // 小さな赤いキノコ（左の苔の上）
    px(6, 9, "#fff0d6"); px(6, 10, "#d9c2a3");
    px(5, 8, "#e63946"); px(6, 8, "#fff5eb"); px(7, 8, "#c92434");
    px(6, 7, "#ff5c66");

    px(9, 8, "#fff0d6");
    px(8, 7, "#e63946"); px(9, 7, "#fff5eb"); px(10, 7, "#c92434");

    // 右側のそっと揺れる小さな芽
    const leafSway = Math.sin(f / N * Math.PI * 2 * 2) > 0.25 ? 1 : 0;
    px(16, 9, "#489c2c");
    px(15, 8 - leafSway, "#9be858"); px(16, 8, "#67c438");
    px(17, 7 + (leafSway ? 0 : 1), "#9be858");

    // 丸太の苔の上をきらりと転がる朝露
    const u = (f % 36) / 36;
    if (u < 0.85) {
      const p = u / 0.85;
      const dx = Math.round(10 + p * 7);
      const slope = Math.floor((dx - 4) / 8);
      const dy = 10 - slope - (p > 0.2 && p < 0.6 ? 1 : 0);
      dot(dx, dy, "#5cc8ff");
      if (f % 4 < 2) dot(dx, dy, "#e8fbff");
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
return mossy_fallen_log_bridge_8bit;
}
]);
