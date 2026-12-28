window.pixelBatch("6661-8bit",[
function(){
const herbal_mortar_pestle_8bit = (() => {
  // 薬草をすり潰す白い乳鉢　12fps・48コマ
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
  function line(x0, y0, x1, y1, c, r) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      if (r) {
        px(cx, cy, c);
        px(cx + 1, cy, c);
        px(cx, cy + 1, c);
      } else {
        px(cx, cy, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    const a = (f / N) * Math.PI * 2;
    const gx = Math.round(Math.cos(a) * 1.1);
    const gy = Math.round(Math.sin(a) * 0.6);

    // 乳棒（奥側を回す）
    const bx = 12 + gx;
    const by = 10 + gy;
    const tx = 18 + Math.round(Math.cos(a) * 0.8);
    const ty = 4 + Math.round(Math.sin(a) * 0.5);
    line(bx, by, tx, ty, "#b8c7dc", true);
    line(bx, by, tx, ty - 0.6, "#f7fbff", false);
    px(tx, ty, "#fffdf9");
    px(tx + 1, ty, "#dce6f2");
    px(tx, ty + 1, "#b8c7dc");

    // 溢れる緑の薬草
    const sway = Math.round(Math.sin(a) * 0.6);
    art(5, 8, [
      "..lL..gG..l...",
      ".lGggGGggGg...",
      ".gGgGddGgGgg..",
      "gGddggggddGgg."
    ], { l: "#9cf26e", L: "#c7ff9c", g: "#3dc948", G: "#229e3b", d: "#166b2f" });
    if (sway !== 0) {
      px(7 + sway, 7, "#9cf26e");
      px(12 - sway, 7, "#3dc948");
    }

    // 乳鉢本体（注ぎ口つき白い磁器）
    art(3, 11, [
      "Wwwwwwwwwwwwwwwdd",
      ".WWwwwwwwwwwwwmDD",
      "..WwwwwwwwwwwmmDD",
      "..WwwwwwwwwwmmmDD",
      "...WwwwwwwwmmmDD.",
      "...WwwwwwwmmmDD..",
      "....WWmmmDDDDD...",
      ".....wmmmmDDD....",
      "....wWWWWmmDDD...",
      "....mDDDDDDDDD..."
    ], { W: "#fffdf9", w: "#eef4fa", m: "#c7d5e6", d: "#9eb0c9", D: "#7c91ad" });

    // すり潰した薬草の小さな緑跡
    px(7, 15, "#59d464");
    px(9 + Math.round(Math.sin(a) * 0.6), 16, "#88eb7d");
    px(12, 15, "#3dc948");

    // 爽やかな香りの光粒
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % N;
      const t = p / N;
      const sx = 5 + i * 3 + Math.round(Math.sin(t * Math.PI * 2 + i) * 0.8);
      const sy = 7 - Math.floor(t * 5);
      if (sy >= 2 && sy <= 7 && t < 0.85) {
        dot(sx, sy, t < 0.4 ? "#d9ffbe" : "#7ff092");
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
return herbal_mortar_pestle_8bit;
},
function(){
const vintage_desk_fan_mint_8bit = (() => {
  // 首を振るレトロなミント扇風機　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    const a = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(a) * 1.15);
    const spin = (f / N) * Math.PI * 2 * 2;

    // 台座（固定）
    art(6, 17, [
      "...LLMMmm...",
      "..LMMMMmDD..",
      ".LMwMrMyMDD.",
      ".DDDDDDDDDD."
    ], { L: "#a8edd5", M: "#52bd9f", m: "#36997e", D: "#1d6352", w: "#fffdf0", r: "#e85c5c", y: "#f7d45b" });

    // 首（少し揺れる）
    px(11, 15, "#36997e");
    px(12, 15, "#1d6352");
    px(11 + Math.round(sway * 0.5), 16, "#52bd9f");
    px(12 + Math.round(sway * 0.5), 16, "#1d6352");

    // ガードと回転する濃いミント羽根
    const cx = 11.5 + sway;
    const cy = 9.0;
    const rx = 6.2 - Math.abs(sway) * 0.4;
    const ry = 6.0;

    for (let y = 3; y <= 15; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;

        if (d2 > 0.72) {
          // 金属リング
          px(x, y, dy < -0.25 ? "#f4f9fc" : (dx > 0.25 ? "#7b93a3" : "#bfd3de"));
        } else {
          // 内部背景と3枚羽根（くっきりコントラスト）
          const ang = Math.atan2(dy, dx) - spin;
          const lobe = Math.cos(ang * 3);
          const dist = Math.sqrt(d2);
          if (dist < 0.23) {
            px(x, y, dist < 0.14 ? "#d4fff0" : "#1d6352");
          } else if (lobe > 0.18 && dist < 0.73) {
            px(x, y, lobe > 0.62 ? "#5cd4b2" : (lobe > 0.35 ? "#2fa384" : "#1c755e"));
          } else if (Math.abs(dx) < 0.085 || Math.abs(dy) < 0.085) {
            px(x, y, "#d3e3eb");
          } else {
            px(x, y, dist < 0.5 ? "#eef7f8" : "#bdd6db");
          }
        }
      }
    }

    // ガードの輝き
    px(Math.round(cx - rx * 0.58), 5, "#ffffff");
    px(Math.round(cx - rx * 0.42), 4, "#ffffff");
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
return vintage_desk_fan_mint_8bit;
},
function(){
const colorful_paper_windmill_8bit = (() => {
  // 風を受けて回る四枚羽根風車　12fps・48コマ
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

  const LIGHT = ["#ff5757", "#38d66b", "#4595ff", "#ffe042"];
  const DARK  = ["#c92434", "#178f45", "#1f5bc7", "#d99b16"];

  function scene(f) {
    const cx = 11.5;
    const cy = 9.0;
    const theta = (f / N) * Math.PI * 2 + 0.3;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    // 竹串の棒（高さ20px内に収める）
    for (let y = 12; y <= 20; y++) {
      const sx = Math.round(12 + (y - 12) * 0.14);
      px(sx, y, "#e0aa5a");
      px(sx + 1, y, "#9e6628");
    }

    // 回転する4色羽根（角がはみ出ないコンパクト設計）
    const R = 5.1;
    for (let y = 2; y <= 16; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const u = dx * cos + dy * sin;
        const v = -dx * sin + dy * cos;
        if (Math.abs(u) <= R && Math.abs(v) <= R) {
          let q = 0;
          if (u >= 0 && v < 0) q = 0;
          else if (u >= 0 && v >= 0) q = 1;
          else if (u < 0 && v >= 0) q = 2;
          else q = 3;

          const au = Math.abs(u);
          const av = Math.abs(v);
          const isDark = (q % 2 === 0) ? (av < au * 0.85) : (au < av * 0.85);
          px(x, y, isDark ? DARK[q] : LIGHT[q]);
        }
      }
    }

    // 中央のピン（くっきり2x2）
    px(11, 8, "#fffaf0");
    px(12, 8, "#f03e4f");
    px(11, 9, "#e63244");
    px(12, 9, "#591428");

    // そよ風の線
    const b1 = f % 24;
    if (b1 < 14) {
      const bx = 3 + Math.floor(b1 * 0.28);
      dot(bx, 5, "#6adbf2");
      if (b1 > 2) dot(bx + 1, 5, "#ccf6ff");
    }
    const b2 = (f + 12) % 24;
    if (b2 < 14) {
      const bx = 17 + Math.floor(b2 * 0.22);
      dot(bx, 15, "#6adbf2");
      if (b2 > 3) dot(bx - 1, 15, "#ccf6ff");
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
return colorful_paper_windmill_8bit;
},
function(){
const wooden_pencil_sharpener_8bit = (() => {
  // ハンドル回る卓上手動鉛筆削り　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    const a = (f / N) * Math.PI * 4;
    const py = Math.round(Math.sin(a * 2) * 0.35);

    // 鉛筆削り本体（レトロ赤・クリーンな削りくずトレー）
    art(9, 6, [
      "..hRRRRR..",
      ".hRRRRRRr.",
      "RRRRRRRRRr",
      "RRRRRRRRRr",
      "rrRRRRRRrr",
      "rrRRRRRRrr",
      "RRRRRRRRRr",
      "sSSSSSSSs.",
      "sgggggggs.",
      "sgwwggggs.",
      "sgwtttgts.",
      "sTtttttTs.",
      "sSSSSSSSs.",
      "rRRRRRRRrd",
      "dddddddddd"
    ], {
      h: "#ff8c85", R: "#e33c42", r: "#b82330", d: "#7a1622",
      s: "#8899b3", S: "#dce5f2", g: "#cbe0eb", w: "#f4fcff",
      t: "#e6b873", T: "#a66c32"
    });

    // 差された黄色い鉛筆（左へ少し長めにくっきり）
    px(2, 8 + py, "#ff879c");
    px(3, 8 + py, "#d95773");
    px(4, 8 + py, "#dce5f2");
    px(5, 8 + py, "#ffe15e");
    px(6, 9 + py, "#ffe15e");
    px(7, 9 + py, "#f2c138");
    px(8, 9 + py, "#e6b873");

    px(2, 9 + py, "#e3627a");
    px(3, 9 + py, "#a8344c");
    px(4, 9 + py, "#7b879c");
    px(5, 9 + py, "#e6b83c");
    px(6, 10 + py, "#d9a021");
    px(7, 10 + py, "#c98b1e");
    px(8, 10 + py, "#a66c32");

    // 差込口
    px(9, 9, "#3d1e29");
    px(9, 10, "#3d1e29");

    // 銀ハンドル（くるくる回転）
    const hy = 13 + Math.round(Math.sin(a) * 3.8);
    const front = Math.cos(a) >= 0;
    const armCol = front ? "#e2ebf5" : "#8b9ab0";
    const y0 = Math.min(13, hy);
    const y1 = Math.max(13, hy);
    px(19, 13, "#99a7bd");
    for (let y = y0; y <= y1; y++) px(19, y, armCol);
    px(20, hy, front ? "#ff6b70" : "#a82430");
    px(20, hy + 1, front ? "#c42936" : "#701822");

    // 上に躍る削りくず粒
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % N;
      const t = p / N;
      const sx = 12 + i * 2 + Math.round(Math.sin(t * Math.PI * 2 + i) * 0.9);
      const sy = 5 - Math.floor(Math.sin(t * Math.PI) * 3);
      if (sy >= 2 && sy <= 5) {
        dot(sx, sy, i % 2 === 0 ? "#f5b842" : "#d98b34");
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
return wooden_pencil_sharpener_8bit;
},
function(){
const tiled_moroccan_stool_8bit = (() => {
  // モザイク天板の小さな丸椅子　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    // 木製脚とすっきりした横桟
    art(6, 12, [
      "wM...m..m...Mw",
      "wM...m..m...Mw",
      "wMmmmmmmmmmmMw",
      "wM...d..d...Mw",
      "wM...d..d...Mw",
      "wM...d..d...Mw",
      "wM..........Mw",
      "dd..........dd"
    ], { w: "#db934b", M: "#a8612b", m: "#82451c", d: "#5c2f15" });

    // 縁の木枠（丸天板の下）
    for (let x = 5; x <= 18; x++) {
      px(x, 11, x < 12 ? "#b86d35" : "#783f1c");
    }

    // モザイク天板（青と白と金星）
    const cx = 11.5;
    const cy = 7.4;
    const rx = 7.8;
    const ry = 4.3;
    const sweep = ((f % 48) / 48) * 26 - 6;

    for (let y = 3; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;

        if (d2 > 0.80 && dy > 0.15) {
          px(x, y, "#9c5928");
        } else {
          const adx = Math.abs(x - cx);
          const ady = Math.abs(y - cy) * 1.7;
          let col = "#1f78c4";
          if (adx < 1.3 && ady < 1.4) {
            col = "#ffd24c";
          } else if (adx < 3.0 && ady < 3.2 && Math.abs(adx - ady) < 1.15) {
            col = "#ffffff";
          } else if (d2 > 0.62) {
            col = ((x + y) % 2 === 0) ? "#195fa3" : "#61bff5";
          } else {
            col = ((x + y) % 2 === 0) ? "#2b8ee0" : "#f0f8ff";
          }

          // 釉薬タイルの艶めき走査
          const band = (x - 4) + (y - 4) * 1.2 - sweep;
          if (Math.abs(band) < 0.9 && col !== "#ffd24c") {
            col = "#ffffff";
          } else if (Math.abs(band) < 1.9 && col !== "#ffd24c" && col !== "#ffffff") {
            col = "#b5ecff";
          }
          px(x, y, col);
        }
      }
    }

    // 中央と縁の瞬き
    const sp = f % 24;
    if (sp < 4) px(11, 7, "#fffbd1");
    if (sp >= 12 && sp < 16) px(16, 6, "#ffffff");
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
return tiled_moroccan_stool_8bit;
},
function(){
const tesla_plasma_globe_8bit = (() => {
  // 紫の稲妻が走るプラズマ球　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    const t = (f / N) * Math.PI * 2;
    const cx = 11.5;
    const cy = 9.0;
    const R = 6.7;

    // 透明な暗いガラス球
    for (let y = 2; y <= 16; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > R) continue;
        if (d > R - 0.95) {
          px(x, y, (dx < -0.5 && dy < -0.5) ? "#a8e0ff" : "#56408a");
        } else if (d > R - 2.1) {
          px(x, y, "#241945");
        } else {
          px(x, y, "#14102b");
        }
      }
    }

    // 中心支柱と台座
    for (let y = 11; y <= 14; y++) {
      px(11, y, "#4c516b");
      px(12, y, "#32364d");
    }

    art(6, 15, [
      ".lLLLLLLll..",
      "LLLLLLLLLLdd",
      "LLlLLLLllDdd",
      "lLCLCLCLCDdd",
      "dddddddddddd"
    ], { l: "#6e7694", L: "#434861", d: "#232638", D: "#32364c", C: "#7de8ff" });

    // 四方へ踊る紫と青白い放電線
    const bolts = 5;
    for (let b = 0; b < bolts; b++) {
      const ang = b * (Math.PI * 2 / bolts) + Math.sin(t + b * 1.7) * 0.42;
      const twist = Math.sin(t * 2 + b * 2.1) * 0.35;
      for (let s = 1; s <= 5; s++) {
        const frac = s / 5.4;
        const r = frac * (R - 0.8);
        const wobble = Math.sin(s * 2.1 + t * 3 + b * 1.5) * 0.9 * (1 - frac * 0.2);
        const a = ang + twist * frac;
        const bx = cx + Math.cos(a) * r - Math.sin(a) * wobble;
        const by = cy + Math.sin(a) * r + Math.cos(a) * wobble;
        const col = s === 5 ? "#e0f7ff" : (s >= 3 ? "#f27cff" : "#b84dff");
        px(bx, by, col);
      }
    }

    // 中心電極の光玉（くっきり明るく）
    const pulse = (f % 12 < 6);
    px(11, 8, pulse ? "#ffffff" : "#ffa6fb");
    px(12, 8, "#f070ff");
    px(11, 9, "#d957ff");
    px(12, 9, pulse ? "#fff2ff" : "#e3a6ff");

    // ガラス表面の反射アーク
    px(9, 4, "#a8e0ff");
    px(8, 4, "#ffffff");
    px(7, 5, "#ffffff");
    px(6, 7, "#a8e0ff");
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
return tesla_plasma_globe_8bit;
},
function(){
const cast_iron_park_bench_8bit = (() => {
  // 緑の鉄脚が優雅な公園ベンチ　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    // 鋳鉄の曲線脚と背もたれ飾り・温かな木板ベンチ
    art(3, 6, [
      "......LGGGGML.....",
      ".GWwwwwwwwwwwwwWG.",
      ".GMMMMMMMMMMMMMMG.",
      ".GWwwwwwwwwwwwwWG.",
      ".GddddddddddddddG.",
      "lGWWwwwwwwwwwwWWGl",
      "lGMMMmmmmmmmmMMMGl",
      "lGWwwwwwwwwwwwwWGl",
      "lGddddddddddddddGl",
      "lFGGGGGGGGGGGGGGFl",
      "FF...F......F...FF",
      "F...F........F...F",
      "G...G........G...G"
    ], {
      L: "#73b899", G: "#3b755e", M: "#a86429", F: "#234a3c", l: "#4e8f75",
      W: "#ffcf75", w: "#e09c43", m: "#854a1c", d: "#542c13"
    });

    // 金具の鋲
    px(5, 7, "#ffe68a");
    px(18, 7, "#ffe68a");
    px(5, 9, "#ffe68a");
    px(18, 9, "#ffe68a");
    // 肘掛の明るい緑曲線
    px(3, 12, "#62ab8c");
    px(20, 12, "#62ab8c");
    // 脚下の優雅な飾り
    px(4, 16, "#3b755e");
    px(19, 16, "#3b755e");

    // 舞い降りる小さな葉っぱ（滑らかに48コマ循環）
    const p = f / N;
    let lx, ly;
    if (p < 0.78) {
      const t = p / 0.78;
      lx = 18 - t * 7.5 + Math.sin(t * Math.PI * 3.5) * 1.3;
      ly = 3 + t * 9.5;
    } else {
      const t = (p - 0.78) / 0.22;
      lx = 10.5 + Math.sin(t * Math.PI * 2) * 0.5;
      ly = 12.5;
    }
    const ix = Math.round(lx);
    const iy = Math.round(ly);
    px(ix, iy, "#ffd24c");
    if (ix + 1 <= 20) px(ix + 1, iy + (p < 0.4 ? 1 : 0), "#d97521");
    if (p < 0.78 && iy > 3) dot(ix - 1, iy - 1, "#fff5bd");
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
return cast_iron_park_bench_8bit;
},
function(){
const coral_reef_sunbeams_8bit = (() => {
  // 陽光が差し込む浅瀬のサンゴ礁　12fps・48コマ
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
    const t = (f / N) * Math.PI * 2;
    const cx = 11.5;
    const cy = 11.5;
    const R = 9.0;

    // 澄んだ水色の海中と光の筋
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy > R * R) continue;

        let col = y < 8 ? "#6adbf2" : (y < 13 ? "#33b3db" : "#1c7eb0");
        const rayShift = Math.sin(t) * 1.1;
        const ray = (x - 6) + (y - 3) * 0.45 - rayShift;
        if (y < 16) {
          if (Math.abs(ray - 2.0) < 0.9 || Math.abs(ray - 7.0) < 0.85) {
            col = y < 10 ? "#d9fbff" : "#8deeff";
          } else if (Math.abs(ray - 11.5) < 0.7 && y < 12) {
            col = "#b5f5ff";
          }
        }
        // 砂地
        if (y >= 17 || (y === 16 && x >= 7 && x <= 16)) {
          col = (y === 16 || (y === 17 && x < 12)) ? "#ffe6a6" : (y >= 19 ? "#c7964a" : "#edca7b");
        }
        px(x, y, col);
      }
    }

    // 砂地の小さなヒトデ
    px(11, 18, "#ff763d");
    px(10, 18, "#ffa36e");
    px(12, 18, "#e05324");

    // 桃色のサンゴ（左・少し揺れる）
    const sway = Math.round(Math.sin(t) * 0.55);
    px(6 + sway, 10, "#ffa6c4");
    px(8 + sway, 9, "#ffa6c4");
    px(6 + sway, 11, "#ff689b");
    px(6 + sway, 12, "#ff689b");
    px(7, 13, "#ff689b");
    px(8, 11, "#ff689b");
    px(8, 12, "#ff689b");
    px(7, 14, "#d93e74");
    px(8, 14, "#ff689b");
    px(7, 15, "#d93e74");
    px(8, 15, "#d93e74");
    px(7, 16, "#b52d5e");

    // 中央の小さな紫サンゴ
    px(11, 14, "#c9adff");
    px(11, 15, "#9a77e6");
    px(12, 15, "#9a77e6");

    // 右側の丸い橙サンゴ
    px(14, 13, "#ffad66");
    px(15, 13, "#ffad66");
    px(16, 13, "#ff7b36");
    px(13, 14, "#ffad66");
    px(14, 14, "#ff7b36");
    px(15, 14, "#ff7b36");
    px(16, 14, "#cc4d1e");
    px(17, 14, "#cc4d1e");
    px(13, 15, "#ff7b36");
    px(14, 15, "#e86327");
    px(15, 15, "#cc4d1e");
    px(16, 15, "#cc4d1e");
    px(14, 16, "#b03d19");
    px(15, 16, "#b03d19");

    // ぷくぷく昇る泡
    const bubs = [
      { bx: 9, off: 0 },
      { bx: 13, off: 16 },
      { bx: 16, off: 32 }
    ];
    for (let i = 0; i < bubs.length; i++) {
      const p = ((f + bubs[i].off) % N) / N;
      const by = Math.round(13 - p * 9.0);
      const bx = bubs[i].bx + Math.round(Math.sin(p * Math.PI * 2 + i) * 0.65);
      if ((bx - cx) * (bx - cx) + (by - cy) * (by - cy) < (R - 0.8) * (R - 0.8)) {
        px(bx, by, "#f2ffff");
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
return coral_reef_sunbeams_8bit;
},
function(){
const straw_boater_ribbon_8bit = (() => {
  // 赤いリボンのカンカン帽　12fps・48コマ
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
    const t = (f / N) * Math.PI * 2;
    const sweep = ((f % 48) / 48) * 24 - 4;

    // 広い平らなつば（カンカン帽らしい広さ）
    for (let y = 9; y <= 17; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = (x - 10.8) / 8.7;
        const dy = (y - 12.8) / 3.9;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        let col = ((x + y) % 2 === 0) ? "#f5d382" : "#e3b659";
        if (dy > 0.45) col = "#b57d36";
        else if (d2 > 0.80 && dy > 0.1) col = "#966126";
        else if (Math.abs((x - 2) + (y - 9) - sweep) < 1.2) col = "#fff5c9";
        px(x, y, col);
      }
    }

    // 平らな天面の円柱クラウン（角をくっきり）
    for (let y = 6; y <= 12; y++) {
      for (let x = 6; x <= 15; x++) {
        let col = ((x + y) % 2 === 0) ? "#f7da8c" : "#e8bd61";
        if (y === 6) {
          col = x < 14 ? "#fff3bf" : "#e3b659";
        } else if (y === 7) {
          col = ((x + y) % 2 === 0) ? "#ffebb0" : "#e8bd61";
        } else if (x >= 14) {
          col = "#c79440";
        }
        if (y >= 10) {
          col = (x >= 13) ? "#b01e36" : (y === 10 ? "#ff6e80" : "#e6354c");
        } else if (y > 6 && Math.abs((x - 6) + (y - 6) - sweep * 0.5) < 1.0) {
          col = "#fff7d1";
        }
        px(x, y, col);
      }
    }

    // リボンの結び目
    px(13, 11, "#ff8796");
    px(14, 11, "#e6354c");
    px(15, 11, "#ff6e80");
    px(14, 12, "#b01e36");

    // 風にひらひら揺れるリボンの端（2本）
    const w1 = Math.round(Math.sin(t) * 1.15);
    const w2 = Math.round(Math.sin(t - 0.9) * 1.2);

    px(15, 12, "#e6354c");
    px(15, 13, "#ff6e80");
    px(16 + Math.round(w1 * 0.5), 14, "#e6354c");
    px(16 + w1, 15, "#e6354c");
    px(17 + w1, 16, "#ff6e80");
    px(17 + w1, 17, "#e6354c");
    px(16 + w1, 17, "#b01e36");

    px(13, 13, "#e6354c");
    px(13 + Math.round(w2 * 0.5), 14, "#b01e36");
    px(14 + w2, 15, "#e6354c");
    px(14 + w2, 16, "#b01e36");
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
return straw_boater_ribbon_8bit;
},
function(){
const layered_iced_latte_8bit = (() => {
  // 二層に分かれたアイスカフェラテ　12fps・48コマ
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
    const t = (f / N) * Math.PI * 2;
    const bob1 = Math.round(Math.sin(t) * 0.7);
    const bob2 = Math.round(Math.sin(t + 2.2) * 0.7);
    const tilt = Math.round(Math.sin(t) * 0.55);

    // 赤と白の縞ストロー（高さバランス調整）
    for (let i = 0; i < 5; i++) {
      const sx = 13 + Math.floor(i * 0.8) + (i >= 3 ? tilt : 0);
      const sy = 7 - i;
      const col = (i % 2 === 0) ? "#e83b4c" : "#fff7f0";
      px(sx, sy, col);
      px(sx + 1, sy, (i % 2 === 0) ? "#b82334" : "#dce6f0");
    }

    // 透明グラス本体（緩い台形）
    for (let y = 7; y <= 20; y++) {
      const half = y < 12 ? 4.8 : (y < 17 ? 4.4 : 4.0);
      const xL = Math.round(11.5 - half);
      const xR = Math.round(11.5 + half);
      for (let x = xL; x <= xR; x++) {
        let col = "#e6f6ff";
        if (y === 7) {
          col = (x === xL || x === xR) ? "#b5dcf0" : "#f5fcff";
        } else if (y === 20) {
          col = (x < 12) ? "#b5dcf0" : "#7eb0cc";
        } else if (y === 19) {
          col = (x < 11) ? "#dcf2fc" : "#98c6de";
        } else if (x === xL) {
          col = (y % 2 === 0) ? "#f2fbff" : "#cde9f7";
        } else if (x === xR) {
          col = "#93bfd6";
        } else {
          // 二層の境目を波打つキャラメルマーブル
          const swirl = 13.0 + Math.sin(x * 0.85 + t) * 0.7;
          if (y < swirl - 0.7) {
            col = (y <= 9) ? "#542a16" : (x < 10 ? "#854524" : "#663218");
          } else if (y < swirl + 0.5) {
            col = ((x + Math.floor(f / 6)) % 2 === 0) ? "#c98b51" : "#9e5f2e";
          } else if (y < swirl + 1.5) {
            col = "#edd1ad";
          } else {
            col = (x > 13) ? "#e8d6bd" : "#fff7e8";
          }
        }
        px(x, y, col);
      }
    }

    // 珈琲の中で揺れる氷（2つ）
    const i1y = 9 + bob1;
    px(9, i1y, "#f0fbff");
    px(10, i1y, "#cdeeff");
    px(9, i1y + 1, "#a6daf5");
    px(10, i1y + 1, "#84c3e6");

    const i2y = 10 + bob2;
    px(13, i2y, "#f0fbff");
    px(14, i2y, "#cdeeff");
    px(13, i2y + 1, "#9bd2f0");
    px(14, i2y + 1, "#7ab8db");

    // ガラス側面の縦ハイライト
    px(8, 8, "#ffffff");
    px(8, 10, "#ffffff");
    px(8, 12, "#ffffff");
    px(8, 15, "#ffffff");
    px(8, 16, "#ffffff");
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
return layered_iced_latte_8bit;
}
]);
