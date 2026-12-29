window.pixelBatch("6901-8bit",[
function(){
const collarbone_ribbon_neck_8bit = (() => {
  // 鎖骨が美しい首元　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#8c4a55", b: "#b86d6d", c: "#dc9689", d: "#f2beac", e: "#ffe0cc", w: "#fff4eb",
    r: "#782d59", p: "#b84b7d", q: "#e67ea6", h: "#ffc4da",
    g: "#c99330", y: "#f5cf64",
    n: "#2b2f52", m: "#464d78", s: "#7a86b3"
  };

  function scene(f) {
    const t = f / N;
    const breath = Math.sin(t * Math.PI * 2);
    const by = breath > 0.35 ? 1 : 0;

    // 顎・首筋
    art(8, 2, [
      "ccbbbbcc",
      ".cddeec.",
      ".cddeec.",
      ".bcddcb.",
      ".bcddcb."
    ], PAL);

    // 胸元・鎖骨（呼吸に合わせて上下）
    art(3, 7 + by, [
      "....bbdddeddbb....",
      "...ccdddwwdddcc...",
      "..ccbbddddddbbcc..",
      "..ccbbbbddbbbbcc..",
      ".cddcbbcbbbbcdddc.",
      ".ceeeeddbbddeeeec.",
      "cdeeebcdbbdcbeeec.",
      "cdeddccddddccddedc",
      "mnbccccddddccccbnm",
      "msmnnnccccccnnnmsm",
      ".msmmnnnnnnnnmmsm.",
      "..mmmssssssssmmm.."
    ], PAL);

    // 襟元のネイビー裾を滑らかに整える
    for (let x = 4; x <= 19; x++) {
      if (x <= 5 || x >= 18) px(x, 15 + by, PAL.n);
    }

    // 首元のサテンリボンと金のチャーム
    art(8, 6 + by, [
      ".rpprrp.",
      "pqqhhqqp",
      "rpqggqpr",
      ".ppyypp.",
      ".r.gg.r."
    ], PAL);
    if (breath > 0.55) {
      px(11, 9 + by, "#fff5bf");
      px(12, 9 + by, "#fff5bf");
    }

    // 中央のくぼみと鎖骨に沿う柔らかな光の移動
    const sheen = Math.floor(((f % 24) / 24) * 5);
    const hx1 = 10 - sheen;
    const hx2 = 13 + sheen;
    if (sheen <= 3) {
      px(hx1, 11 + by + (sheen > 1 ? 1 : 0), "#fff4eb");
      px(hx2, 11 + by + (sheen > 1 ? 1 : 0), "#fff4eb");
    }
    if (breath > -0.2 && breath < 0.7) {
      dot(11, 11 + by, "#fff4eb");
      dot(12, 11 + by, "#fff4eb");
    } else if (breath >= 0.7) {
      dot(11, 10 + by, "#fff4eb");
      dot(12, 12 + by, "#fff4eb");
    }
    // 鎖骨のきらめき粒
    if (f >= 10 && f <= 17) dot(6, 11 + by, "#fff5bf");
    if (f >= 30 && f <= 37) dot(17, 11 + by, "#fff5bf");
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
return collarbone_ribbon_neck_8bit;
},
function(){
const golden_turmeric_latte_8bit = (() => {
  // 黄金色のターメリックラテ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(f / 3) + seed * 3 + 48) % 6;
      if (m >= 4) continue;
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2.1) * 0.8);
      dot(x + dx, y - k, m === 0 ? "#fff8e8" : "#b0a6c4");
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#7d5e49", b: "#ab886b", c: "#d4ba96", d: "#ede0c5", w: "#fff8e8",
    o: "#bd5d0c", t: "#e88c14", y: "#ffbd2b", l: "#ffe373",
    s: "#5e2e1d", u: "#8f4b30", n: "#ba6e47"
  };

  function scene(f) {
    // ソーサー（木製コースター）と陶器マグ＋取っ手（x=3..21, outline=2..22）
    art(3, 8, [
      ".ccddttllttddcc.",
      "cdwotyyllyytowdc",
      "cwwdoottttoodwwc",
      "cwwwddddddddwwwcbbb",
      "cdwwddccccddwwdc.cb",
      "cdwddcyyccyddwdc.cb",
      ".cdwdylllyydwdc..cb",
      ".cdwddcyycddwdc.bba",
      "..cdwddccddwdbbbb..",
      "..cbddccccddbb.....",
      ".uuubbbbbbbbuuu....",
      "snnnnuuuuuunnnns...",
      ".ssssuuuuuussss...."
    ], PAL);

    // マグ表面の湯面で揺れるシナモン粒と泡
    const sway = Math.round(Math.sin((f / N) * Math.PI * 2));
    const sway2 = Math.round(Math.sin((f / N) * Math.PI * 2 + 2.2));
    px(8 + sway, 9, "#8a3906");
    px(12 + sway2, 9, "#5e2e1d");
    px(10 - sway, 10, "#8a3906");
    px(13 - sway2, 8, "#fff8e8");
    if ((f % 16) < 8) {
      px(7, 9, "#ffe373");
    } else {
      px(14, 9, "#ffe373");
    }

    // 太陽マークのほのかな艶
    if ((f % 24) >= 4 && (f % 24) <= 10) {
      px(10, 14, "#fff8e8");
    }

    // 立ち昇る白い湯気（y=2..6）
    steam(8, 6, 5, f, 0);
    steam(12, 6, 5, f, 2);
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
return golden_turmeric_latte_8bit;
},
function(){
const stained_glass_tiffany_lamp_8bit = (() => {
  // 花柄ステンドの卓上ランプ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function lerpHex(c1, c2, t) {
    const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
    const gr = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
    const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
    return "#" + ((1 << 24) | (r << 16) | (gr << 8) | bl).toString(16).slice(1);
  }

  function scene(f) {
    const pulse = 0.5 + 0.5 * Math.sin((f / N) * Math.PI * 2);
    const step = Math.round(pulse * 5) / 5;

    const pal = {
      b: "#5e381d", m: "#8f5d2b", g: "#c28e40",
      y: lerpHex("#d9a84c", "#fff0a8", step),
      d: "#164531",
      e: lerpHex("#28704a", "#58ad66", step),
      l: lerpHex("#6eb860", "#c4ed9a", step),
      r: lerpHex("#8f1a2e", "#bd2d42", step),
      f: lerpHex("#cc3241", "#ff7a6e", step),
      a: lerpHex("#b88233", "#fff0a8", step)
    };

    // ステンドグラスのドームシェードと真鍮の台座
    art(3, 2, [
      "........gg........",
      ".......gyyg.......",
      ".....ddeeeddd.....",
      "...dderfeleredd...",
      "..delrfyfryfrled..",
      ".defyrrfyrfrryfed.",
      ".derffyfyfyffryed.",
      "deellfyffyfyllleed",
      "ggggaaagaaagaaaggg",
      "....gggggggggg....",
      ".......bmmy.......",
      ".......bmgy.......",
      ".......bmgy.......",
      ".......bmgy.......",
      "......bbmgyb......",
      ".....bbmgyybb.....",
      "...bbbmmggyybbb...",
      "...bmmmmgggmmmb..."
    ], pal);

    // 揺れる真鍮のプルチェーン
    const sw = Math.round(Math.sin((f / N) * Math.PI * 2 * 2) * 0.8);
    px(7, 11, "#c28e40");
    px(7 + sw, 12, "#c28e40");
    px(7 + sw, 13, "#edc468");
    px(7 + sw, 14, lerpHex("#edc468", "#fff0a8", step));

    // シェード下の柔らかな光粒
    if (step >= 0.6) {
      dot(10, 12, "#fff0a8");
      dot(13, 12, "#fff0a8");
      if (step >= 0.8) {
        dot(4, 11, "#edc468");
        dot(19, 11, "#edc468");
      }
    } else if (step >= 0.4) {
      dot(11, 12, "#edc468");
      dot(12, 12, "#edc468");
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
return stained_glass_tiffany_lamp_8bit;
},
function(){
const amber_beehive_orchard_8bit = (() => {
  // 陽だまりのリンゴ果樹園風景　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    b: "#6eb3e8", c: "#99d1f5", d: "#ccebfa", w: "#fffdf5",
    u: "#ffdf66", s: "#fff9d4",
    f: "#326939", g: "#4c9443", l: "#7ac255", h: "#a8e06c",
    r: "#d93232",
    t: "#693f1f", o: "#9c6632",
    p: "#d9be8a", e: "#edd8aa",
    v: "#dce8f2", k: "#52495c"
  };

  function scene(f) {
    // 角丸の風景タイル本体（枠含む20×20px）
    art(3, 3, [
      ".uusbbbbbcccbbbbc.",
      "uusbbbbbbcccwwwwcc",
      "usbbllbbgglbbccddc",
      "bbllglgllrlgllbbdd",
      "bllrlgllglgllrlgbd",
      "bggllgllgllgllggbd",
      "bffffgglgglfffffgd",
      "ffotfffgglfffotfff",
      "lggtooggglgggotoog",
      "llglllglppglglllgl",
      "gllgllgpppegllggll",
      "lggwwwlpppegwwwggl",
      "llgvvvkpppegvvvkgl",
      "gllwwwgpppegwwwlgg",
      "llgtttgpppegtttgll",
      "gllgllppppeegllgll",
      "fgglgppppeeeglgfgf",
      ".ffffppppeeefffff."
    ], PAL);

    // 雲の流れと太陽のきらめき
    const cd = Math.floor((f / N) * 4) % 4;
    const cx = 14 + (cd === 3 ? 1 : cd === 0 ? 0 : cd === 1 ? -1 : 0);
    px(cx, 4, "#fffdf5");
    px(cx + 1, 4, "#fffdf5");
    if ((f % 16) < 8) px(6, 4, "#fffdf5");

    // 木漏れ日の揺れ
    const dl = Math.round(Math.sin((f / N) * Math.PI * 2));
    px(10 + dl, 13, "#a8e06c");
    px(11 - dl, 16, "#f7e8bd");
    if ((f % 24) < 12) px(7, 6, "#a8e06c");
    else px(16, 6, "#a8e06c");

    // 舞う蜜蜂の点光（2匹が巣箱の周りを周回）
    const a1 = (f / N) * Math.PI * 2;
    const b1x = 7 + Math.round(Math.cos(a1) * 1.4);
    const b1y = 11 + Math.round(Math.sin(a1 * 2) * 1.1);
    dot(b1x, b1y, "#fff4a3");

    const a2 = (f / N) * Math.PI * 2 + Math.PI;
    const b2x = 16 + Math.round(Math.cos(a2) * 1.3);
    const b2y = 12 + Math.round(Math.sin(a2 * 2) * 1.0);
    dot(b2x, b2y, "#ffdf66");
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
return amber_beehive_orchard_8bit;
},
function(){
const tabletop_shuffleboard_8bit = (() => {
  // 卓上シャッフルボードの滑走　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 平行な直線のマホガニー枠と飴色ウッドレーン（斜めアイソメ投影）
    // 上面: u in [0..14], v in [0..5]
    for (let u = 0; u <= 14; u++) {
      const bx = 5 + u * 0.85;
      const by = 14 - u * 0.6;
      for (let v = -2; v <= 3; v++) {
        const x = Math.round(bx + v * 0.9);
        const y = Math.round(by + v * 0.72);
        if (v === -2 || v === 3 || u === 0 || u === 14) {
          px(x, y, v === 3 || u === 0 ? "#87392a" : "#59231b");
          if (v === 3 || u === 0) {
            px(x, y + 1, "#59231b");
            px(x, y + 2, "#331410");
          }
        } else if (u === 11) {
          px(x, y, "#fff4db");
        } else if (u === 12) {
          px(x, y, "#f5c23b");
        } else if (u === 13) {
          px(x, y, "#cc333b");
        } else {
          px(x, y, (u + v) % 4 === 0 ? "#ffd88f" : v === 0 ? "#ebad59" : "#cc8439");
        }
      }
      // 手前側面の厚み
      const ex = Math.round(bx + 3 * 0.9);
      const ey = Math.round(by + 3 * 0.72);
      px(ex, ey + 1, "#59231b");
      px(ex, ey + 2, "#331410");
    }

    // 青い金属パック（奥の得点ゾーン脇）
    px(15, 7, "#6bb4f0"); px(16, 7, "#2b6cb0");
    px(15, 8, "#2b6cb0"); px(16, 8, "#1b4475");

    // 赤い金属パックの滑走（イージングして得点ライン手前でぴたりと停止）
    let s;
    if (f < 22) {
      const u = f / 22;
      s = 1 - Math.pow(1 - u, 2.3);
    } else if (f < 36) {
      s = 1;
    } else {
      const u = (f - 36) / 12;
      s = 1 - u * u;
    }
    const uPuck = 2 + s * 7.8;
    const rx = Math.round(5 + uPuck * 0.85);
    const ry = Math.round(14 - uPuck * 0.6);

    px(rx, ry, "#ff7a7a"); px(rx + 1, ry, "#cc333b");
    px(rx, ry + 1, "#cc333b"); px(rx + 1, ry + 1, "#851822");

    // 滑走中の細い光跡
    if (f >= 2 && f < 18) {
      dot(rx - 1, ry + 2, "#fff4db");
      if (f < 12) dot(rx - 2, ry + 3, "#ffd88f");
    }
    // 停止時のきらめき
    if (f >= 22 && f <= 34 && (f % 6) < 3) {
      dot(rx + 2, ry - 1, "#fff4db");
      px(rx, ry, "#ffd8d8");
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
return tabletop_shuffleboard_8bit;
},
function(){
const wooden_salad_tongs_pair_8bit = (() => {
  // 木製オリーブのサラダサーバー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 軽く開閉する角度オフセット
    const open = Math.round((0.5 + 0.5 * Math.sin((f / N) * Math.PI * 2)) * 1.4);

    // 左のスプーン柄（左上→右下）
    const sL = 8 - open;
    const hR = 14 + open;
    line(sL + 1, 9, hR, 19, "#5e361c");
    line(sL + 2, 9, hR + 1, 19, "#bf8143");
    px(hR + 1, 18, "#e3ad68");
    px(hR + 1, 19, "#8c5529");
    px(hR + 2, 19, "#bf8143");
    px(hR + 1, 20, "#5e361c");

    // 右のフォーク柄（右上→左下）
    const fR = 15 + open;
    const hL = 9 - open;
    line(fR - 1, 9, hL, 19, "#5e361c");
    line(fR - 2, 9, hL - 1, 19, "#8c5529");
    line(fR - 1, 9, hL + 1, 18, "#bf8143");
    px(hL - 1, 18, "#e3ad68");
    px(hL - 1, 19, "#5e361c");
    px(hL, 20, "#5e361c");

    // 左のスプーン頭
    const sx = 6 - open;
    for (let dy = 0; dy < 7; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        if ((dy === 0 || dy === 6) && (dx === 0 || dx === 4)) continue;
        const c = dy <= 1 ? "#e3ad68" : dx <= 1 ? "#bf8143" : dx >= 3 ? "#5e361c" : "#8c5529";
        px(sx + dx, 3 + dy, c);
      }
    }
    px(sx + 1, 4, "#fae0a5");
    px(sx + 1, 5, "#e3ad68");
    px(sx + 2, 6, "#5e361c");

    // 右のフォーク頭（三又の歯）
    const fx = 13 + open;
    for (let dy = 3; dy < 7; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        px(fx + dx, 3 + dy, dx <= 1 ? "#e3ad68" : dx >= 3 ? "#8c5529" : "#bf8143");
      }
    }
    px(fx, 3, "#e3ad68"); px(fx, 4, "#bf8143"); px(fx, 5, "#8c5529");
    px(fx + 2, 3, "#fae0a5"); px(fx + 2, 4, "#e3ad68"); px(fx + 2, 5, "#bf8143");
    px(fx + 4, 3, "#bf8143"); px(fx + 4, 4, "#8c5529"); px(fx + 4, 5, "#5e361c");

    // 交差部の結束リング
    px(11, 12, "#3d2212"); px(12, 12, "#5e361c");
    px(11, 13, "#bf8143"); px(12, 13, "#e3ad68");

    // 木目の艶がきらりと走る
    const gl = f % 24;
    if (gl < 8) {
      const gy = 4 + Math.floor(gl * 0.7);
      px(sx + 1, gy, "#ffffff");
    } else if (gl >= 12 && gl < 20) {
      const gy = 4 + Math.floor((gl - 12) * 0.7);
      px(fx + 2, gy, "#ffffff");
    }
    if (f >= 20 && f <= 26) dot(12, 13, "#fff6d6");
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
return wooden_salad_tongs_pair_8bit;
},
function(){
const amber_fossil_sprite_8bit = (() => {
  // 琥珀の翼を持つ小さな古代精霊　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#993c10", o: "#cc6618", m: "#f29c24", y: "#ffd04d", l: "#fff09e", w: "#fffce0",
    v: "#753711", b: "#b86b24", c: "#e8a846", d: "#ffdf85",
    e: "#36180a", p: "#d95b2b"
  };

  function scene(f) {
    const t = f / N;
    const by = Math.round(Math.sin(t * Math.PI * 2) * 1.2);
    const flap = Math.sin(t * Math.PI * 2 * 4);
    const wy = flap > 0.35 ? -1 : flap < -0.35 ? 1 : 0;

    // 左右対称の上翼（x=3..20 -> outline x=2..21, span=20=83.3%）
    art(3, 6 + by + wy, [
      "bcc............ccb",
      "bcdd..........ddcb",
      "vbcdc........cdcbv",
      ".vbbcd......dcbbv."
    ], PAL);
    // 上翼付け根を本体へ接続
    px(7, 9 + by, "#b86b24"); px(8, 9 + by, "#e8a846");
    px(15, 9 + by, "#e8a846"); px(16, 9 + by, "#b86b24");

    // 左右対称の下翼（x=4..19、本体に常時接続）
    art(4, 11 + by - (wy > 0 ? 1 : 0), [
      "vbcd........dcbv",
      ".bbdc......cdbb.",
      "..vbbc....cbbv.."
    ], PAL);
    px(8, 11 + by, "#b86b24"); px(15, 11 + by, "#b86b24");
    px(8, 12 + by, "#753711"); px(15, 12 + by, "#753711");

    // 透き通る黄金の琥珀ボディ（x=7..16）
    art(7, 5 + by, [
      "..llwwll..",
      ".llwwwwll.",
      "myywwlyyym",
      "myylllyyym",
      "oyemmmeyyo",
      "opyymmyypo",
      "oyymemmyyo",
      ".ooymmyoo.",
      "..aaooaa.."
    ], PAL);

    // まばたき
    if (f >= 40 && f <= 43) {
      px(9, 9 + by, "#f29c24");
      px(14, 9 + by, "#f29c24");
    } else {
      px(9, 9 + by, "#36180a");
      px(14, 9 + by, "#36180a");
    }
    if ((f % 16) < 8) px(10, 5 + by, "#ffffff");
    else px(11, 6 + by, "#ffffff");

    // 体からこぼれ落ちる金の光粒
    const d1 = (f % 24) / 24;
    dot(9 + (f % 12 < 6 ? 0 : 1), 15 + Math.floor(d1 * 4), d1 < 0.5 ? "#fff09e" : "#ffd04d");
    const d2 = ((f + 12) % 24) / 24;
    dot(14 - (f % 10 < 5 ? 0 : 1), 16 + Math.floor(d2 * 4), d2 < 0.5 ? "#fffce0" : "#f29c24");
    if (f >= 16 && f <= 30) {
      dot(12, 18 + Math.floor(((f - 16) / 14) * 2), "#ffd04d");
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
return amber_fossil_sprite_8bit;
},
function(){
const brass_astrolabe_pendant_8bit = (() => {
  // 精密な目盛りの真鍮星盤飾り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const cx = 11.5, cy = 12.5;
    // 上部の吊りカン
    px(10, 3, "#cfa03c"); px(11, 2, "#f5cf64"); px(12, 2, "#f5cf64"); px(13, 3, "#9e6b22");
    px(11, 4, "#f5cf64"); px(12, 4, "#cfa03c");

    // 真鍮の目盛り付き外輪と紺色の夜空盤面
    for (let y = 5; y <= 20; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 7.7) continue;
        if (r >= 5.8) {
          const tick = Math.abs(Math.round(Math.atan2(dy, dx) * 6 / Math.PI)) % 2 === 0;
          const lit = dx + dy < -1.5;
          px(x, y, tick ? (lit ? "#fff4b8" : "#9e6b22") : (lit ? "#f5cf64" : "#cfa03c"));
          if (r >= 7.0 && dx + dy > 2) px(x, y, "#6b4417");
        } else {
          const ring = Math.abs(r - 3.6) < 0.45;
          px(x, y, ring ? "#354978" : (dx + dy < 0 ? "#243054" : "#161d36"));
        }
      }
    }

    // ゆっくり回転する透かし星指針（4方向）
    const ang = (f / N) * Math.PI * 2;
    for (let k = 0; k < 4; k++) {
      const a = ang + k * Math.PI / 2;
      const maxLen = k % 2 === 0 ? 5.2 : 4.2;
      for (let s = 1; s <= 10; s++) {
        const d = (s / 10) * maxLen;
        const x = Math.round(cx + Math.cos(a) * d);
        const y = Math.round(cy + Math.sin(a) * d);
        px(x, y, d > maxLen - 1.2 ? "#fff4b8" : (k === 0 ? "#f5cf64" : "#cfa03c"));
      }
    }

    // 中央の紅玉
    px(11, 12, "#ff6685"); px(12, 12, "#b82346");
    px(11, 13, "#b82346"); px(12, 13, "#691229");

    // 主星先のきらめき
    const tx = Math.round(cx + Math.cos(ang) * 5.2);
    const ty = Math.round(cy + Math.sin(ang) * 5.2);
    if ((f % 12) < 6) dot(tx, ty, "#ffffff");
    else px(11, 12, "#fff4d6");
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
return brass_astrolabe_pendant_8bit;
},
function(){
const heron_fountain_glass_8bit = (() => {
  // 水圧で吹き上がるヘロンの噴水　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    s: "#294a6e", g: "#5285b3", l: "#8cc2e6", c: "#ccebff",
    d: "#124878", m: "#1e72b0", b: "#3ea7e6", a: "#8cd9ff", w: "#def7ff",
    o: "#4d2f12", y: "#8f5e24", r: "#cfa042", t: "#f7d472",
    u: "#361b12", n: "#5e3422"
  };

  function scene(f) {
    // 支柱2本と木製台座
    for (let y = 8; y <= 16; y++) {
      px(7, y, "#8f5e24");
      px(16, y, "#4d2f12");
    }
    // 三段のガラス容器（細い管で分離感を出して視認性UP）
    art(5, 5, [
      ".lcbwwbcl.....",
      ".gcbammmbcg...",
      "..ssgbbggss...",
      "....l..g......",
      "...lcbwcl.....",
      "...gammmg.....",
      "...sabbgs.....",
      "....g..l......",
      "...lcbwcl.....",
      "...gammmg.....",
      "...sabbgs.....",
      "....g..l......",
      "..yrrryyrryy..",
      ".unnnnnnnnnnu.",
      ".uuuuuuuuuuuu."
    ], PAL);

    // 細いガラス管を流れる水
    const p1 = Math.floor(f / 3) % 4;
    px(10, 8 + p1, "#8cd9ff");
    px(12, 12 + ((p1 + 2) % 4), "#def7ff");

    // 最下段で上がる小さな泡
    const bubY = 15 - (Math.floor(f / 4) % 2);
    px(9, bubY, "#def7ff");
    const bubY2 = 14 - (Math.floor((f + 6) / 4) % 2);
    px(11, bubY2, "#def7ff");

    // 上段ノズルから弧を描いて噴き上がる青い水
    const phase = (f % 12) / 12;
    const drops = [0, 0.25, 0.5, 0.75];
    for (const off of drops) {
      const u = (phase + off) % 1;
      const lx = Math.round(10 - u * 3);
      const rx = Math.round(11 + u * 3);
      const y = Math.round(5 - Math.sin(u * Math.PI) * 3.1);
      dot(lx, y, u < 0.5 ? "#def7ff" : "#3ea7e6");
      dot(rx, y, u < 0.5 ? "#8cd9ff" : "#3ea7e6");
    }
    px(10, 4, "#def7ff");
    px(11, 4, "#8cd9ff");
    px(8 + (f % 4 < 2 ? 0 : 1), 6, "#def7ff");
    px(13 - (f % 4 < 2 ? 0 : 1), 6, "#def7ff");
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
return heron_fountain_glass_8bit;
},
function(){
const corner_rounder_punch_8bit = (() => {
  // 紙の角を丸めるかどまるパンチ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAL = {
    a: "#566285", b: "#8291b3", c: "#b5c2db", d: "#dde6f5", w: "#f5f9ff",
    r: "#5e1020", m: "#a11b2e", R: "#d93242", p: "#fa6661", h: "#ffb0a3",
    k: "#32394f",
    t: "#aba08f", e: "#dbd2c1", u: "#fffaf0"
  };

  function scene(f) {
    // 押し下げタイミング（ぎゅっと押して戻る）
    const press = (f >= 10 && f < 16) ? 1 : (f >= 16 && f < 22) ? 2 : (f >= 22 && f < 26) ? 1 : 0;

    // 差し込まれた白い紙の角（手前左へ平たく出る）
    art(3, 15, [
      "..uuuue",
      ".uuuuet",
      "uuueet.",
      "teett..",
      ".ttt..."
    ], PAL);

    // 角張った白い小型コーナーパンチ本体（アイソメ箱型）
    art(6, 9, [
      "....ddddwwwwwd.",
      "..ddwwwwwwwwdc.",
      "ddwwwwwwdwwdccc",
      "dwwwdrrddwwdcca",
      "dddccbbccbcbbaa",
      "cccccbbbbbbkbaa",
      "ccbbbbbbkkbbbaa",
      ".abbbbkkkbbba..",
      "...aabkbbbaa..."
    ], PAL);

    // 鮮やかな赤い押しレバー（平たい斜めレバー）
    art(8, 4 + press, [
      "....pphhhpp.",
      "..pphRRRRRpp",
      "pphRRRRRRRmm",
      "pRRRRRRmmmmr",
      ".mmmmmrrrr.."
    ], PAL);
    if (press > 0) {
      px(11, 11 + (press > 1 ? 1 : 0), "#fa6661");
    }

    // 押された瞬間にぴょんと跳ねる小さな白い紙片
    if (f >= 18 && f <= 36) {
      const u = (f - 18) / 18;
      const cx = Math.round(7 - u * 4);
      const cy = Math.round(14 - Math.sin(u * Math.PI) * 6);
      dot(cx, cy, "#fffaf0");
      if (u < 0.7) dot(cx + 1, cy, "#dde6f5");
    }
    if (f >= 16 && f <= 20) dot(11, 11, "#ffffff");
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
return corner_rounder_punch_8bit;
}
]);
