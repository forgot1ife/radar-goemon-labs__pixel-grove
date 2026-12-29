window.pixelBatch("7811-8bit",[
function(){
const prism_bridge_beam_8bit = (() => {
  // 虹色の光線が実体化して渡れる光橋床　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 波打つ七色の光橋
    const cols = ["#ff4a5e", "#ff9a2c", "#ffe23c", "#4cd964", "#34c8f0", "#4a78f0", "#a45ae8"];
    for (let x = 6; x <= 17; x++) {
      const dy = Math.round(Math.sin(x * 0.55 - f * Math.PI / 12) * 1.1);
      for (let i = 0; i < 7; i++) px(x, 10 + dy + i, cols[i]);
      if ((x + 48 - Math.floor(f / 2)) % 6 === 0) px(x, 10 + dy + (x % 5), "#ffffff");
    }
    // 両端の水晶柱
    for (const x of [3, 17]) {
      part(() => {
        art(x, 4, [
          ".ww.",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb",
          "wwlb"
        ], { w: "#ffffff", l: "#bfe6ff", b: "#7fa8e0" });
        box(x, 17, 4, 2, "#ffc93a");
        box(x, 17, 2, 1, "#fff0a0");
        box(x, 19, 4, 1, "#8c6aa8");
        box(x + 1, 20, 2, 1, "#8c6aa8");
      });
    }
    // 渡る光粒と柱の輝き
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 24) % 48;
      const x = 6 + Math.floor(p / 4);
      const y = 8 + Math.round(Math.sin(x * 0.55 - f * Math.PI / 12) * 1.1);
      fx(x, y, "#ffb820"); fx(x, y - 1, "#ffe67a");
    }
    const t = f % 24;
    if (t < 8) { fx(4, 6 + t, "#7fdcff"); fx(19, 13 - t, "#7fdcff"); }
    if (t >= 12 && t < 18) { fx(4, 2, "#4ab8f0"); fx(5, 2, "#4ab8f0"); fx(18, 2, "#4ab8f0"); fx(19, 2, "#4ab8f0"); }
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
return prism_bridge_beam_8bit;
},
function(){
const bg_autumn_persimmon_eaves_8bit = (() => {
  // 軒先に橙の干し柿が連なる秋の古民家風景　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 秋空と紅葉の山
    box(4, 6, 16, 12, "#a8dcf8");
    for (let x = 4; x <= 19; x++) {
      const m1 = 11 + Math.round(Math.abs(x - 8) * 0.55);
      const m2 = 13 + Math.round(Math.abs(x - 17) * 0.5);
      for (let y = m1; y <= 17; y++) px(x, y, "#b8503c");
      for (let y = m2; y <= 17; y++) px(x, y, "#7c8a3c");
    }
    // 柱と縁側
    box(3, 6, 1, 14, "#7a4526"); box(20, 6, 1, 14, "#5c3220");
    box(3, 18, 18, 2, "#b87038");
    box(3, 18, 18, 1, "#e09c54");
    box(3, 20, 18, 1, "#6c3a22");
    // 瓦の深い軒
    box(5, 2, 14, 1, "#8089b4");
    box(3, 3, 18, 2, "#565c88");
    for (let x = 4; x <= 19; x += 3) { px(x, 3, "#9aa4cc"); px(x, 4, "#9aa4cc"); }
    box(3, 5, 18, 1, "#353656");
    box(3, 6, 18, 1, "#96592c");
    // 揺れる干し柿の列
    [6, 11, 16].forEach((x, i) => {
      const s = Math.sin(f * Math.PI / 24 - i * 0.8);
      for (let k = 0; k < 3; k++) {
        const dx = Math.round(s * (k + 1) * 0.4);
        const y = 8 + k * 3 + (i === 1 ? 1 : 0);
        px(x + 1 + dx, y - 1, "#f4e4b8");
        px(x + 1 + Math.round(s * k * 0.4), y - 2, "#f4e4b8");
        part(() => {
          box(x + dx, y, 3, 2, "#ff8a1c");
          px(x + dx, y, "#ffd060");
          px(x + 2 + dx, y + 1, "#d0521a");
        });
      }
    });
    // 風に舞う紅葉
    const p = f / 48;
    const lx = Math.round(19 - p * 14), ly = Math.round(8 + p * 11 + Math.sin(p * Math.PI * 6));
    fx(lx, ly, "#ffcf30"); fx(lx + 1, ly, "#e8402c"); fx(lx, ly + 1, "#e8402c");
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
return bg_autumn_persimmon_eaves_8bit;
},
function(){
const crab_pincer_claw_8bit = (() => {
  // かちんと挟む真っ赤なカニのハサミ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 開いてから素早く閉じる可動指
    let open;
    if (f < 12) open = 1;
    else if (f < 24) open = 1;
    else if (f < 27) open = 1 - (f - 23) / 3;
    else if (f < 36) open = 0;
    else open = (f - 35) / 13;
    const lift = Math.round(open * 3);
    // 白い節のある腕
    part(() => {
      line(4, 20, 7, 17, "#d8302c");
      line(3, 19, 6, 16, "#ff6a44");
      line(5, 21, 8, 18, "#a81c28");
      line(4, 19, 7, 16, "#ff6a44");
      line(5, 19, 8, 16, "#d8302c");
      line(4, 17, 7, 20, "#fff0e0");
    });
    // 固定指
    part(() => {
      line(12, 16, 19, 14, "#e8382c");
      line(12, 17, 17, 16, "#b81e2a");
      line(12, 15, 18, 13, "#ff6a44");
      px(20, 13, "#ffe0c8"); px(19, 13, "#ff9a68");
      px(14, 14, "#fff0e0"); px(16, 13, "#fff0e0");
    });
    // 可動指
    part(() => {
      const tipY = 11 - lift * 2, midY = 7 - lift;
      line(10, 10, 14, midY + 1, "#ff6a44");
      line(10, 11, 14, midY + 2, "#e8382c");
      line(11, 11, 15, midY + 2, "#b81e2a");
      line(11, 12, 15, midY + 3, "#b81e2a");
      line(14, midY + 1, 18, tipY, "#ff6a44");
      line(14, midY + 2, 19, tipY + 1, "#e8382c");
      px(20, tipY + 1, "#ffe0c8"); px(20, tipY + 2, "#ff9a68");
    });
    // 丸い掌
    part(() => {
      oval(10, 14, 5.6, 4.6, "#e8382c");
      oval(9.4, 13.2, 4.2, 3.2, "#ff5638");
      px(7, 11, "#ffd8c0"); px(8, 11, "#ffd8c0"); px(7, 12, "#ffd8c0");
      px(12, 18, "#b81e2a"); px(13, 17, "#b81e2a"); px(11, 18, "#b81e2a");
    });
    // かちんの火花
    if (f >= 26 && f < 33) {
      fx(21, 8, "#f7a81c"); fx(20, 9, "#f7a81c"); fx(18, 7, "#f7a81c"); fx(18, 6, "#ffd23c"); fx(21, 16, "#f7a81c"); fx(21, 17, "#ffd23c");
    }
    const s = f % 24;
    if (s < 6) fx(9 + Math.floor(s / 2), 12 + Math.floor(s / 3), "#ffffff");
    const b = f % 24;
    fx(19, 21 - Math.floor(b / 6), "#4ab0f0");
    if (b > 6) fx(17, 22 - Math.floor(b / 5), "#8cd4fa");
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
return crab_pincer_claw_8bit;
},
function(){
const dental_bite_wing_film_8bit = (() => {
  // 歯を撮影する小型歯科エックス線板　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 白い防水袋
    part(() => {
      box(4, 7, 16, 12, "#f6f8ff");
      box(3, 8, 18, 10, "#f6f8ff");
      box(3, 17, 18, 1, "#b8c0dc");
      box(4, 18, 16, 1, "#b8c0dc");
      // 中の撮像面
      box(5, 9, 14, 8, "#5c6c9c");
      box(5, 9, 14, 1, "#3c4874");
    });
    // うっすら写る上下の歯
    for (const x of [6, 15]) {
      art(x, 10, ["www", "www", "w.w"], { w: "#e4ecff" });
      art(x, 14, ["w.w", "www"], { w: "#aebce4" });
    }
    // 中央に飛び出た青い噛み羽根
    part(() => {
      box(10, 5, 4, 14, "#2f86e8");
      box(10, 5, 1, 14, "#8cd0ff");
      box(13, 5, 1, 14, "#1b58b0");
      box(9, 12, 6, 3, "#2f86e8");
      box(9, 12, 6, 1, "#8cd0ff");
      box(9, 14, 6, 1, "#1b58b0");
      px(11, 6, "#ffffff"); px(11, 7, "#ffffff");
    });
    // 表面を走査する青い光線
    const p = f % 32;
    if (p < 24) {
      const x = 4 + Math.round(p * 15 / 23);
      for (let y = 8; y <= 17; y++) {
        fx(x, y, y % 3 ? "#35e0ff" : "#ffffff");
        if (x > 4 && y % 2) fx(x - 1, y, "#8cf0ff");
      }
    } else {
      fx(19, 4, "#ffffff");
      fx(18, 4, "#1c98e0"); fx(20, 4, "#1c98e0"); fx(19, 3, "#1c98e0"); fx(19, 5, "#1c98e0");
      if (p >= 26 && p < 30) { fx(4, 4, "#1c98e0"); fx(3, 5, "#1c98e0"); fx(5, 5, "#1c98e0"); fx(4, 6, "#1c98e0"); }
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
return dental_bite_wing_film_8bit;
},
function(){
const ui_web_color_palette_wheel_8bit = (() => {
  // 六色の輪がくるりと回転する配色ホイールUI　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 時計回りに回る六色の輪
    const cols = [["#f0364a", "#ff8a8a"], ["#ff8c1a", "#ffbe62"], ["#ffd91f", "#fff184"], ["#35c658", "#8ae890"], ["#2b86ec", "#7cc4ff"], ["#9a4ee0", "#cc98ff"]];
    const rot = f * Math.PI * 2 / 48;
    const cx = 11.5, cy = 12.5;
    for (let y = 3; y <= 22; y++) {
      for (let x = 2; x <= 21; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 8.9 || d < 3.7) continue;
        const a = ((Math.atan2(y - cy, x - cx) - rot) / (Math.PI * 2) + 2) % 1;
        const c = cols[Math.floor(a * 6) % 6];
        px(x, y, d > 7.6 || d < 4.8 ? c[0] : c[x + y < 22 ? 1 : 0]);
      }
    }
    // 頂上の白い選択丸
    part(() => {
      box(10, 4, 4, 3, "#ffffff");
      box(11, 3, 2, 5, "#ffffff");
      const a = ((-Math.PI / 2 - rot) / (Math.PI * 2) + 2) % 1;
      box(11, 4, 2, 2, cols[Math.floor(a * 6) % 6][0]);
    });
    const t = f % 24;
    if (t < 10) {
      fx(17, 3, "#ffc820");
      if (t > 2 && t < 8) { fx(16, 3, "#ffe270"); fx(18, 3, "#ffe270"); fx(17, 2, "#ffe270"); fx(17, 4, "#ffe270"); }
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
return ui_web_color_palette_wheel_8bit;
},
function(){
const toy_pop_beads_chain_8bit = (() => {
  // ぱちんと繋いで輪を作るカラフル連結ビーズ　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const pals = [["#f03848", "#ff9a98"], ["#ffc81c", "#fff08a"], ["#32bc54", "#96ea8c"], ["#2c80e8", "#8ccaff"], ["#9c4cd8", "#d49cff"]];
    // 一か所がぱちんと外れて戻る
    let gap = 0;
    if (f >= 16 && f < 20) gap = (f - 15) / 4;
    else if (f >= 20 && f < 30) gap = 1;
    else if (f >= 30 && f < 33) gap = 1 - (f - 29) / 3;
    const hop = f >= 33 && f < 41 ? -Math.round(Math.sin((f - 33) * Math.PI / 8)) : 0;
    const beat = Math.sin(f * Math.PI / 12);
    for (let i = 0; i < 32; i++) {
      if (gap > 0 && i >= 1 && i <= 3) continue;
      const th = -Math.PI / 2 + i * Math.PI / 16;
      px(11.5 + Math.cos(th) * 6.4, 12 + Math.sin(th) * 6.4 + hop, "#c4cce4");
    }
    for (let i = 0; i < 8; i++) {
      let th = -Math.PI / 2 + i * Math.PI / 4;
      if (i === 1) th += gap * 0.2;
      if (i === 0) th -= gap * 0.3;
      const r = 7 + (i === 1 ? gap * 0.8 : 0);
      const x = Math.round(11.5 + Math.cos(th) * r - 1.5);
      const y = Math.round(12 + Math.sin(th) * r - 1.5 + (i % 2 ? beat * 0.4 : 0)) + hop;
      const c = pals[i % 5];
      part(() => {
        if (i % 2) {
          box(x + 1, y, 2, 4, c[0]);
          box(x, y + 1, 4, 2, c[0]);
          px(x + 1, y + 1, c[1]); px(x + 1, y, c[1]);
        } else {
          box(x, y, 4, 4, c[0]);
          
          box(x + 1, y + 1, 2, 1, c[1]); px(x + 1, y + 2, c[1]);
        }
      });
    }
    if (f >= 30 && f < 37) {
      fx(15, 3, "#f7a81c"); fx(16, 2, "#f7a81c"); fx(19, 6, "#f7a81c"); fx(20, 5, "#f7a81c"); fx(19, 3, "#ffd23c");
    }
    const t = f % 24;
    if (t < 8) { fx(11, 12, "#ffc820"); if (t > 1 && t < 6) { fx(10, 12, "#ffd850"); fx(12, 12, "#ffd850"); fx(11, 11, "#ffd850"); fx(11, 13, "#ffd850"); } }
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
return toy_pop_beads_chain_8bit;
},
function(){
const shut_the_box_wooden_8bit = (() => {
  // 数字札を倒して遊ぶ木製の箱閉じ盤　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 木箱とフェルト
    part(() => {
      box(2, 4, 19, 17, "#c8763a");
      box(2, 4, 19, 1, "#f0a860");
      box(2, 20, 19, 1, "#8a4624");
      box(3, 5, 17, 7, "#5a2c20");
      box(3, 12, 17, 1, "#f0a860");
      box(3, 13, 17, 6, "#24945a");
      box(3, 13, 17, 1, "#146a44");
    });
    // 九枚のめくり札(三枚が順に倒れる)
    for (let i = 0; i < 9; i++) {
      const x = 3 + i * 2;
      let down = 0;
      const k = [1, 4, 6].indexOf(i);
      if (k >= 0) {
        const start = 8 + k * 6;
        if (f >= start && f < 40) down = Math.min(1, (f - start + 1) / 3);
        else if (f >= 40 && f < 43) down = 1 - (f - 39) / 3;
      }
      const top = 6 + Math.round(down * 4);
      box(x, top, 1, 12 - top, down > 0.9 ? "#c89a60" : "#fff0c8");
      if (down < 0.5) px(x, top + 2, i % 2 ? "#2c5cc8" : "#d02c38");
      if (down > 0.9) px(x, 11, "#fff0c8");
    }
    // 二つのサイコロ
    const faces = [[[0, 0], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]]];
    [4, 13].forEach((x, i) => {
      const hop = f >= 42 && f < 46 && i === Math.floor((f - 42) / 2) ? 1 : 0;
      const y = 14 - hop;
      part(() => {
        box(x, y, 7, 5, "#ffffff");
        box(x + 6, y, 1, 5, "#c4cce4");
        const face = f >= 40 && f < 46 ? (Math.floor(f / 2) + i) % 4 : i ? 1 : 2;
        for (const [a, b] of faces[face]) px(x + 1 + a * 2, y + 1 + b, "#251728");
      });
    });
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
return shut_the_box_wooden_8bit;
},
function(){
const electric_herb_infuser_8bit = (() => {
  // ハーブ油を抽出する卓上ボタニカル器　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 緑の取っ手
    part(() => {
      box(16, 11, 4, 2, "#3cbc58");
      box(18, 12, 2, 6, "#3cbc58");
      box(16, 17, 3, 2, "#24843c");
      box(16, 11, 3, 1, "#90e890");
    });
    // 銀色の筒型ボディ
    part(() => {
      box(6, 10, 11, 10, "#cfd6ea");
      box(7, 10, 2, 10, "#ffffff");
      box(14, 10, 3, 10, "#939cbc");
      box(5, 8, 13, 2, "#6c6488");
      box(5, 8, 13, 1, "#a69cc0");
      box(8, 7, 7, 1, "#8c84a8");
      box(5, 20, 13, 2, "#4c4464");
      box(5, 20, 13, 1, "#766c94");
    });
    // 温度表示ランプ
    const glow = f % 24 < 14;
    part(() => {
      oval(11.5, 14.5, 3.1, 3.1, "#f4f8ff");
      oval(11.5, 14.5, 2.1, 2.1, glow ? "#3ee860" : "#1e9a48");
      px(10, 13, glow ? "#e8ffe0" : "#7cd890");
    });
    // 上のハーブ
    part(() => {
      art(8, 4, [
        "gg...gg",
        "gLg.gLg",
        ".gLgLg.",
        "..ggg.."
      ], { g: "#2c9c40", L: "#9ee850" });
    });
    // 左下の葉
    part(() => {
      art(2, 17, [
        "gg..",
        "gLg.",
        ".gLg",
        "..gg"
      ], { g: "#2c9c40", L: "#9ee850" });
    });
    // 立ちのぼる香気粒
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 24;
      const x = [5, 17, 19][k] + Math.round(Math.sin(p * Math.PI / 6 + k) * 0.8);
      const y = 8 - Math.floor(p / 4);
      fx(x, y, p < 12 ? "#2cb850" : "#80d890");
      if (p < 12) fx(x, y + 1, "#80d890");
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
return electric_herb_infuser_8bit;
},
function(){
const archival_binder_screws_8bit = (() => {
  // 書類を束ねて留める真鍮の組ねじ束　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    function post1(x, y) {
      part(() => {
        box(x + 1, y + 2, 2, 3, "#e0a028");
        px(x + 1, y + 2, "#fff0a0");
        box(x, y + 5, 4, 1, "#c07c1c");
        box(x + 1, y, 2, 1, "#fff0a0");
        box(x, y + 1, 4, 1, "#ffc83c");
        px(x, y + 1, "#ffe478"); px(x + 3, y + 1, "#c07c1c");
      });
    }
    // 書類の束
    part(() => {
      box(3, 17, 18, 4, "#fff4d8");
      box(3, 19, 18, 1, "#d4bc90");
      box(3, 20, 18, 1, "#fff4d8");
    });
    // 奥と手前の四組
    post1(3, 6); post1(17, 6); post1(3, 13); post1(17, 13);
    // 中央の大きな組ねじ(回って締まる)
    const drop = f < 24 ? Math.floor(f / 6) : f < 36 ? 3 : 3 - Math.floor((f - 36) / 3);
    const top = 4 + drop;
    part(() => {
      box(10, top + 3, 4, 17 - top - 3, "#d8982c");
      box(10, top + 3, 1, 17 - top - 3, "#ffe478");
      box(13, top + 3, 1, 17 - top - 3, "#9a641c");
      for (let y = top + 4; y < 16; y += 2) box(10, y, 4, 1, "#b0741c");
      box(8, 16, 8, 2, "#ffc83c");
      box(8, 17, 8, 1, "#c07c1c");
    });
    part(() => {
      box(9, top, 6, 1, "#fff0a0");
      box(8, top + 1, 8, 2, "#ffc83c");
      box(8, top + 2, 8, 1, "#e0a028");
      px(8, top + 1, "#fff0a0");
      // 回る溝
      const turn = f < 24 ? Math.floor(f / 2) % 4 : f >= 36 ? 3 - Math.floor(f / 2) % 4 : 1;
      const a = [[10, 1, 13, 1], [10, 0, 13, 2], [11, 0, 12, 2], [13, 0, 10, 2]][turn];
      line(a[0], top + a[1], a[2], top + a[3], "#5c3418");
    });
    if (f >= 24 && f < 34) {
      fx(7, top - 1, "#f7a81c"); fx(6, top - 2, "#f7a81c"); fx(16, top - 1, "#f7a81c"); fx(17, top - 2, "#f7a81c"); fx(11, top - 2, "#ffd23c");
    }
    if (f % 16 < 4) fx(9, top + 1, "#ffffff");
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
return archival_binder_screws_8bit;
},
function(){
const kitchen_pot_rack_hanging_8bit = (() => {
  // 天井から銅鍋を吊るす鉄枠ハンガー棚　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function part(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = edge(g);
    for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
    g = base;
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function edge(src) {
    const out = src.slice();
    const ink = c => c && c !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && ink(src[i - 1])) || (x < S - 1 && ink(src[i + 1])) || ink(src[i - S]) || ink(src[i + S]))) out[i] = K;
      }
    }
    return out;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = Math.round(Math.sin(f * Math.PI / 24));
    const b = Math.round(Math.sin(f * Math.PI / 24 - 1));
    const c = Math.round(Math.sin(f * Math.PI / 24 - 2));
    // 吊り鎖と天井金具
    for (const x of [4, 9, 14, 19]) {
      const tx = x < 12 ? 11 : 12;
      for (let i = 0; i <= 6; i++) fx(tx + (x - tx) * i / 6, 3 + i, i % 2 ? "#8c84a8" : "#3c3458");
    }
    box(10, 2, 4, 1, "#8078a0");
    // 黒い鍛鉄の楕円枠
    box(5, 9, 14, 1, "#8c84b0");
    box(3, 10, 3, 1, "#5c5480"); box(18, 10, 3, 1, "#5c5480");
    box(5, 11, 14, 1, "#4a4264");
    // 吊り鉤
    fx(6 + a, 12, "#6c6488"); fx(11 + b, 12, "#6c6488"); fx(12 + b, 12, "#6c6488"); fx(17 + c, 12, "#6c6488");
    // 左: フライパン
    part(() => {
      box(6 + a, 13, 1, 3, "#c96020");
      oval(6 + a, 17.5, 2.4, 2.4, "#f08a36");
      box(6 + a, 17, 2, 2, "#b8521c");
      px(5 + a, 16, "#ffe0b0");
    });
    // 中: 深鍋
    part(() => {
      line(11 + b, 13, 10 + b, 15, "#e8a060");
      line(12 + b, 13, 13 + b, 15, "#e8a060");
      box(9 + b, 16, 6, 5, "#e8762c");
      box(9 + b, 16, 6, 1, "#ffc878");
      box(10 + b, 17, 1, 4, "#ffb060");
      box(13 + b, 17, 2, 4, "#b8521c");
    });
    // 右: 片手鍋
    part(() => {
      box(17 + c, 13, 1, 2, "#c96020");
      box(16 + c, 15, 4, 4, "#e8762c");
      box(16 + c, 15, 4, 1, "#ffc878");
      box(16 + c, 16, 1, 3, "#ffb060");
      box(19 + c, 16, 1, 3, "#b8521c");
    });
    const t = f % 24;
    if (t < 8) fx(10 + b, 17 + Math.floor(t / 3), "#ffffff");
    if (t >= 12 && t < 20) fx(17 + c, 17, "#ffffff");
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
return kitchen_pot_rack_hanging_8bit;
}
]);
