window.pixelBatch("7131-8bit",[
function(){
const ceramic_sleeping_cat_pot_8bit = (() => {
  // 眠る白猫型の小さな多肉鉢飾り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const sw = Math.sin(ph) > 0.45 ? 1 : (Math.sin(ph) < -0.45 ? -1 : 0);
    const lift = Math.sin(ph) > 0.5 ? -1 : 0;

    // 1. 背中の穴と土
    ell(14, 11, 4.2, 1.5, "#4d2f22");

    // 2. 鉢の多肉植物（呼吸するようにそっと揺れる）
    // 外側の葉
    px(10 + sw, 8, "#3d8256"); px(11 + sw, 8, "#64ad6e"); px(10 + sw, 7, "#f0a3b3");
    px(11, 9, "#3d8256"); px(12, 9, "#64ad6e");
    px(17 + sw, 8, "#3d8256"); px(16 + sw, 8, "#64ad6e"); px(17 + sw, 7, "#f0a3b3");
    px(16, 9, "#3d8256"); px(15, 9, "#64ad6e");
    // 中央のふっくらロゼット
    px(13, 6 + lift, "#e098a8"); px(14, 6 + lift, "#98d487");
    px(12, 7 + lift, "#98d487"); px(13, 7 + lift, "#b4e89b"); px(14, 7 + lift, "#64ad6e"); px(15, 7 + lift, "#98d487");
    px(12, 8 + lift, "#64ad6e"); px(13, 8 + lift, "#98d487"); px(14, 8 + lift, "#559960"); px(15, 8 + lift, "#64ad6e");
    px(13, 9, "#64ad6e"); px(14, 9, "#98d487"); px(12, 10, "#3d8256"); px(13, 10, "#64ad6e"); px(14, 10, "#64ad6e"); px(15, 10, "#3d8256");
    // 葉の上の明るい艶
    px(13, 7 + lift, "#e6ffd9");

    // 3. 白磁の丸い猫胴体
    ell(14, 15.5, 6.2, 3.8, (x, y) => {
      if (y >= 18) return "#9aa4b8";
      if (y >= 16 || x >= 18) return "#c2cad9";
      if (x >= 16 && y <= 14) return "#ffffff";
      return "#edf0f7";
    });
    // 背中の縁ハイライト
    for (let x = 11; x <= 17; x++) px(x, 12, "#ffffff");
    // くるっと巻いたしっぽ
    px(19, 17, "#c2cad9"); px(20, 17, "#9aa4b8"); px(20, 18, "#9aa4b8");
    px(19, 19, "#c2cad9"); px(18, 19, "#edf0f7"); px(17, 19, "#ffffff");

    // 4. 白猫の頭（左）
    // 耳
    px(5, 10, "#edf0f7"); px(5, 11, "#f2c2cc"); px(6, 11, "#e0e5ef");
    px(9, 10, "#c2cad9"); px(9, 11, "#f2c2cc"); px(10, 11, "#c2cad9");
    // 顔
    ell(7.5, 14.5, 4.0, 3.2, (x, y) => {
      if (y >= 17) return "#c2cad9";
      if (x <= 5 && y <= 13) return "#ffffff";
      return "#f4f6fa";
    });
    // 前足
    px(6, 18, "#ffffff"); px(7, 18, "#edf0f7"); px(8, 18, "#c2cad9");
    px(6, 19, "#c2cad9"); px(7, 19, "#9aa4b8"); px(8, 19, "#9aa4b8");
    // 眠る目・頬・鼻
    px(5, 15, "#50465e"); px(6, 15, "#50465e");
    px(8, 15, "#50465e"); px(9, 15, "#50465e");
    px(5, 16, "#f7cad4"); px(9, 16, "#f7cad4");
    px(7, 16, "#e88da0");

    // 5. 露のきらめきと穏やかな眠り粒
    if (f >= 8 && f < 14) dot(14, 5 + lift, "#ffffff");
    if ((f + 24) % 48 < 6) dot(6, 13, "#ffffff");
    const zy = 8 - Math.floor((f / N) * 5);
    const zx = 9 + (Math.sin(ph * 2) > 0 ? 1 : 0);
    if (zy >= 3) dot(zx, zy, "#dce8fa");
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
return ceramic_sleeping_cat_pot_8bit;
},
function(){
const beekeeping_hive_tool_8bit = (() => {
  // 巣枠を起こす赤い養蜂用金属へら　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const ang = 0.68 + Math.sin(ph) * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 11.5, pivY = 11.2;
    const shine = ((f % 24) / 24) * 8 - 8.5;

    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    // 平たい赤い塗装ボディと銀刃（左上から右下への斜め）
    for (let u = -8.5; u <= 7.5; u += 0.5) {
      const hw = u < -4.2 ? 2.2 : 1.8;
      for (let v = -hw; v <= hw; v += 0.5) {
        if ((u - 2.6) ** 2 + v * v < 0.7 ** 2) continue;
        const p = tr(u, v);
        if (u < -4.2 || u > 5.5) {
          // 銀の鋼鉄部
          let c = v < -0.5 ? "#d4e0ed" : (v > 0.7 ? "#63728a" : "#9eadc2");
          if (u < -4.2 && Math.abs(u - shine) < 1.1) c = "#ffffff";
          px(p[0], p[1], c);
        } else {
          // 赤塗装ハンドル
          const c = v < -0.6 ? "#ff8c75" : (v > 0.8 ? "#9e1c28" : "#d93535");
          px(p[0], p[1], c);
        }
      }
    }

    // 下端で曲がるJ字フック（巣枠を起こす鉤部）
    for (let k = 0; k <= 5.2; k += 0.5) {
      for (let w = -1.3; w <= 1.3; w += 0.5) {
        const p = tr(7.0 + w * 0.4, 1.5 + k);
        px(p[0], p[1], w < 0 ? "#d4e0ed" : "#707e96");
      }
    }

    // 先端の銀刃についた黄金の蜜蝋の艶
    const w1 = tr(-7.2, -0.8);
    const w2 = tr(-6.5, 0.8);
    px(w1[0], w1[1], "#ffe678");
    px(w2[0], w2[1], "#e09d20");

    // 銀刃と鉤先のきらめき
    const sp1 = tr(-8.2, -2.0);
    if (f % 24 < 6) {
      dot(sp1[0], sp1[1], "#ffffff");
      if (f % 24 >= 2 && f % 24 <= 3) dot(sp1[0] - 1, sp1[1], "#d4eaff");
    }
    const sp2 = tr(-6.8, -0.5);
    if ((f + 12) % 24 < 5) dot(sp2[0], sp2[1], "#fff29e");
    const sp3 = tr(7.2, 6.2);
    if ((f + 18) % 24 < 5) dot(sp3[0], sp3[1], "#ffffff");

    // 小さなてこの動きアクセント
    const tip = tr(-9.8, 0);
    if (Math.cos(ph) > 0.45) dot(tip[0], tip[1] - 1, "#ffe48f");
    if (Math.cos(ph) < -0.45) dot(tip[0], tip[1] + 1, "#ffe48f");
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
return beekeeping_hive_tool_8bit;
},
function(){
const embroidered_obi_sash_8bit = (() => {
  // 金糸の丸帯と赤い帯締め　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function isWave(x, y) {
    // 鮮やかな朱色地に金糸の青海波がくっきり映える弧リズム
    const row = Math.floor((y - 6) / 4);
    const cy = 6 + row * 4 + 3;
    const off = (row % 2) * 3;
    for (let c = -1; c <= 4; c++) {
      const cx = 4 + off + c * 6;
      const dx = x - cx, dy = y - cy;
      if (dy <= 0) {
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - 2.3) < 0.5) return true;
      }
    }
    return false;
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const sweepX = (f / N) * 18 + 3;

    // 1. 帯の上にのぞく淡桃色の帯揚げ
    for (let x = 7; x <= 16; x++) px(x, 5, x >= 9 && x <= 14 ? "#ffe3e8" : "#f2a4b0");

    // 2. 朱色と金糸の青海波丸帯本体
    for (let x = 3; x <= 20; x++) {
      const side = (x <= 4 || x >= 19);
      for (let y = 6; y <= 16; y++) {
        const rim = (y === 6 || y === 16);
        const wave = isWave(x, y);
        const glint = Math.sin((x - sweepX) * 0.55) > 0.68;
        if (rim) {
          px(x, y, glint ? "#fff8b8" : (side ? "#ad7414" : "#f0be40"));
        } else if (wave) {
          px(x, y, glint ? "#fffbe0" : (side ? "#c78d24" : "#ffe066"));
        } else {
          px(x, y, side ? "#8c1722" : (y < 11 ? "#e04432" : "#b82228"));
        }
      }
    }

    // 3. 中央の赤い組紐（帯締め）
    for (let x = 3; x <= 20; x++) {
      px(x, 10, "#f04854");
      px(x, 11, (x % 2 === 0) ? "#ff8c8c" : "#c92438");
      px(x, 12, "#8c1528");
    }
    // 中央結びと金留め
    for (let y = 9; y <= 13; y++) {
      for (let x = 10; x <= 13; x++) {
        px(x, y, y === 9 ? "#ff8c8c" : (y === 13 ? "#8c1528" : "#d92b3a"));
      }
    }
    for (let y = 10; y <= 12; y++) {
      px(9, y, "#ffe678");
      px(14, y, "#f0be40");
    }

    // 4. 垂れる左右の紅房（わずかに揺れる）
    const sw = Math.sin(ph) > 0.45 ? 1 : (Math.sin(ph) < -0.45 ? -1 : 0);
    for (let j = 0; j < 7; j++) {
      const lx = 8 + (j >= 3 ? -1 : 0) + (j >= 5 ? sw : 0);
      const rx = 15 + (j >= 3 ? 1 : 0) + (j >= 5 ? sw : 0);
      px(lx, 13 + j, j === 0 ? "#ffe678" : (j === 6 ? "#ffe678" : "#e03642"));
      px(rx, 13 + j, j === 0 ? "#f0be40" : (j === 6 ? "#ffe678" : "#c92438"));
    }

    // 5. 左→右へ波のように輝く金星スパーク
    const spots = [[6, 8], [9, 14], [14, 8], [17, 14]];
    for (let i = 0; i < spots.length; i++) {
      const t = (f - i * 12 + N) % N;
      if (t < 6) {
        dot(spots[i][0], spots[i][1], "#ffffff");
        if (t === 2 || t === 3) dot(spots[i][0] + 1, spots[i][1], "#ffe87a");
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
return embroidered_obi_sash_8bit;
},
function(){
const fortune_stick_shaker_play_8bit = (() => {
  // シャカシャカ振る六角おみくじ遊び　12fps・48コマ（文字なし）
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    let tilt = 0.28, sx = 0, sy = 0, stickOut = 2.6, lines = false;
    if (f < 24) {
      const s = Math.sin(f / 4 * Math.PI);
      tilt = 0.28 + s * 0.14;
      sx = s * 0.7;
      sy = Math.sin(f / 4 * Math.PI * 2) * 0.8;
      stickOut = 2.6 + Math.max(0, Math.sin(f / 4 * Math.PI * 2)) * 0.7;
      lines = Math.abs(Math.cos(f / 4 * Math.PI)) > 0.38;
    } else if (f < 31) {
      const p = (f - 24) / 7;
      const e = 1 - (1 - p) * (1 - p);
      tilt = 0.28 + e * 0.18;
      sy = -e * 0.4;
      stickOut = 2.6 + e * 3.0;
    } else if (f < 41) {
      tilt = 0.46;
      sy = -0.4;
      stickOut = 5.6;
    } else {
      const p = (f - 41) / 7;
      tilt = 0.46 - p * 0.18;
      sy = -0.4 * (1 - p);
      stickOut = 5.6 - p * 3.0;
    }

    const cx = 11.2 + sx, cy = 14.2 + sy;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function tr(u, v) {
      return [cx + u * ca - v * sa, cy + u * sa + v * ca];
    }

    // 1. 先端からすっと顔を出す細い竹の棒
    for (let v = -4.8 - stickOut; v <= -4.4; v += 0.5) {
      const tip = v < -4.8 - stickOut + 1.5;
      const c = tip ? "#e03b32" : (v < -4.8 - stickOut + 2.2 ? "#f2c646" : "#f0c973");
      const p = tr(0, v);
      px(p[0], p[1], c);
      const p2 = tr(0.6, v);
      px(p2[0], p2[1], tip ? "#ff7a68" : "#cc9e4b");
    }

    // 2. 六角木筒（左朱・中央黒漆＋金菱・右暗朱）
    for (let v = -4.8; v <= 4.8; v += 0.5) {
      for (let u = -4.0; u <= 4.0; u += 0.5) {
        const lift = Math.abs(u) > 1.6 ? (Math.abs(u) - 1.6) * 0.35 : 0;
        const p = tr(u, v - lift);
        const cap = (v < -3.6 || v > 3.6);
        const goldBand = (Math.abs(v + 3.2) < 0.45 || Math.abs(v - 3.2) < 0.45);
        const seam = (Math.abs(u + 1.6) < 0.35 || Math.abs(u - 1.6) < 0.35);
        if (cap) {
          px(p[0], p[1], u < 1.6 ? "#3a304a" : "#221c2e");
        } else if (goldBand) {
          px(p[0], p[1], u < 0 ? "#ffeb85" : "#c99626");
        } else if (seam) {
          px(p[0], p[1], "#c99626");
        } else if (u < -1.6) {
          px(p[0], p[1], u < -2.8 ? "#f56856" : "#d93832");
        } else if (u <= 1.6) {
          const diam = (Math.abs(u) + Math.abs(v) * 0.6) < 1.4;
          px(p[0], p[1], diam ? "#f2c646" : "#2a2238");
        } else {
          px(p[0], p[1], "#991b26");
        }
      }
    }

    // 上面の六角穴（竹棒の出口）
    const hole = tr(0, -4.9);
    px(hole[0], hole[1], "#120c18");

    // 3. シャカシャカ振る動き線
    if (lines) {
      const m1 = tr(-6.2, -1.5), m2 = tr(-6.2, 1.5);
      dot(m1[0], m1[1], "#fff0b0");
      dot(m2[0], m2[1], "#f2c646");
      const m3 = tr(6.2, -1.0), m4 = tr(6.2, 2.0);
      dot(m3[0], m3[1], "#fff0b0");
      dot(m4[0], m4[1], "#f2c646");
    }

    // 4. 棒が飛び出た瞬間の金色キラめき
    if (f >= 29 && f < 41) {
      const sp = tr(2.6, -6.2 - stickOut);
      dot(sp[0], sp[1], "#ffffff");
      if (f >= 31 && f < 38) {
        dot(sp[0] + 1, sp[1], "#ffeb85");
        dot(sp[0], sp[1] - 1, "#ffeb85");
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
return fortune_stick_shaker_play_8bit;
},
function(){
const beetle_rhinoceros_horn_8bit = (() => {
  // 光沢のあるカブトの頭角　12fps・48コマ
  const S = 24, N = 48;
  const K = "#140b14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function capsule(x0, y0, r0, x1, y1, r1, ca, sa, sweep) {
    const px0 = 11.5, py0 = 12.8;
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const ux = x0 + (x1 - x0) * t;
      const uy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      const sx = px0 + ux * ca - uy * sa;
      const sy = py0 + ux * sa + uy * ca;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy > r * r + 0.1) continue;
          const nx = dx / (r || 1);
          const ridge = (nx <= -0.15 && nx >= -0.58);
          const shine = Math.abs((uy + 8.5) - sweep) < 1.3;
          let c = "#4f261e";
          if (nx > 0.5) c = "#6e527a";
          else if (nx > 0.12) c = "#2c1517";
          else if (ridge && shine && r >= 1.2) c = "#ffffff";
          else if (ridge) c = "#c7794a";
          else if (nx < -0.35) c = "#8f4a2e";
          px(sx + dx, sy + dy, c);
        }
      }
    }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const ang = Math.sin(ph) * 0.09;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sweep = (Math.sin(ph - 0.4) * 0.5 + 0.5) * 14.5;

    // 1. 頭殻の丸い付け根
    capsule(-2.5, 5.8, 2.0, 2.5, 5.8, 2.0, ca, sa, -99);
    // 2. 太い主幹
    capsule(0, 5.5, 2.3, 0.2, -2.5, 1.5, ca, sa, sweep);
    // 3. 中腹の小棘（右）
    capsule(1.0, 0.5, 1.0, 2.8, -0.8, 0.5, ca, sa, sweep);
    // 4. Y字左枝と小爪
    capsule(-0.2, -2.2, 1.4, -6.2, -8.2, 0.6, ca, sa, sweep);
    capsule(-3.8, -5.8, 0.8, -2.5, -8.2, 0.5, ca, sa, sweep);
    // 5. Y字右枝と小爪
    capsule(0.6, -2.2, 1.4, 6.4, -8.2, 0.6, ca, sa, sweep);
    capsule(4.0, -5.8, 0.8, 2.7, -8.2, 0.5, ca, sa, sweep);

    // 付け根ハイライトと溝
    const hl = [11.5 - 1.2 * ca - 4.4 * sa, 12.8 - 1.2 * sa + 4.4 * ca];
    px(hl[0], hl[1], "#c7794a");

    // 鋭い白いキラめき（角先端と中腹）
    if (f % 24 < 6) {
      const pL = [11.5 - 6.2 * ca + 8.2 * sa, 12.8 - 6.2 * sa - 8.2 * ca];
      dot(pL[0], pL[1], "#ffffff");
    }
    if ((f + 12) % 24 < 6) {
      const pR = [11.5 + 6.4 * ca + 8.2 * sa, 12.8 + 6.4 * sa - 8.2 * ca];
      dot(pR[0], pR[1], "#ffe8c2");
    }
    if ((f + 6) % 24 < 5) {
      const pM = [11.5 - 0.8 * ca + 1.0 * sa, 12.8 - 0.8 * sa - 1.0 * ca];
      dot(pM[0], pM[1], "#ffffff");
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
return beetle_rhinoceros_horn_8bit;
},
function(){
const sleigh_bells_leather_strap_8bit = (() => {
  // 革帯に並ぶ冬のそり鈴打楽器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawBell(cx, cy, lit) {
    const x = Math.round(cx), y = Math.round(cy);
    // 3x3のくっきりした丸鈴＋黒い切れ込み＋黄金ハイライト
    px(x - 1, y - 1, "#fff8bd");
    px(x, y - 1, lit ? "#ffffff" : "#ffdd64");
    px(x + 1, y - 1, "#e6ab2e");
    px(x - 1, y, lit ? "#fff0a8" : "#ffdd64");
    px(x, y, lit ? "#ffdd64" : "#b57419");
    px(x + 1, y, "#8f540c");
    px(x - 1, y + 1, "#b57419");
    px(x, y + 1, "#3b2007");
    px(x + 1, y + 1, "#8f540c");
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const tilt = Math.sin(ph * 2);
    const tiltStep = tilt > 0.45 ? 1 : (tilt < -0.45 ? -1 : 0);

    // 1. 赤い革ハンドルループ（左右に軽やかに傾く）
    for (let a = 0; a <= Math.PI * 2; a += 0.25) {
      const lx = Math.round(11.5 + Math.cos(a) * 4.5 + tilt * 0.6);
      const ly = Math.round(6.6 + Math.sin(a) * 2.4);
      px(lx, ly, Math.sin(a) < 0 ? "#e85d56" : "#a61d29");
    }

    // 2. 横並びの赤い革帯アーチ＋中央縦ベルトと真鍮鋲
    for (let dx = -8; dx <= 8; dx++) {
      const x = 12 + dx;
      const arch = Math.round((1 - (dx / 8) ** 2) * 1.6);
      const y = 10 + arch + Math.round((dx / 8) * tiltStep * 0.8);
      px(x, y, dx % 3 === 0 ? "#ff998a" : "#e85d56");
      px(x, y + 1, "#c4303a");
      px(x, y + 2, "#8f1b2b");
    }
    // 中央縦留め革と真鍮鋲
    px(11, 9, "#a61d29"); px(12, 9, "#a61d29");
    px(11, 10, "#ffdd64"); px(12, 10, "#e6ab2e");
    px(11, 11, "#c4303a"); px(12, 11, "#8f1b2b");
    px(11, 12, "#ffdd64"); px(12, 12, "#e6ab2e");

    // 3. 整然と並ぶ5つの黄金丸鈴（x=3..21内に収め、上下にシャランと揺れる）
    const bellXs = [4, 8, 12, 16, 20];
    const bellBaseYs = [14, 15, 16, 15, 14];
    const active = Math.floor((f / N) * 10) % 5;
    for (let i = 0; i < 5; i++) {
      const dyTilt = Math.round(((i - 2) / 2) * tiltStep);
      const bx = bellXs[i];
      const by = bellBaseYs[i] + dyTilt;
      drawBell(bx, by, i === active);
      if (i === active) {
        dot(bx - 1, by - 1, "#ffffff");
      }
      // 隣り合う鈴の間に1pxの暗線を入れて5個くっきり分離
      if (i < 4) {
        const midX = (bx + bellXs[i + 1]) / 2;
        dot(midX, by, K);
        dot(midX, by + 1, K);
      }
    }

    // 4. シャランと鳴る音弧線（端から離して配置）
    const spd = Math.cos(ph * 2);
    if (Math.abs(spd) > 0.55) {
      const sx = spd > 0 ? 19 : 4;
      dot(sx, 11, "#fff0b0");
      dot(sx + (spd > 0 ? 1 : -1), 10, "#ffe875");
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
return sleigh_bells_leather_strap_8bit;
},
function(){
const peat_bog_hummock_isle_8bit = (() => {
  // 水苔が盛り上がる湿原の小島　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02) {
          const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
          if (c) px(x, y, c);
        }
      }
    }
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.45 ? -1 : 0;
    const sw = Math.sin(ph) > 0.35 ? 1 : (Math.sin(ph) < -0.35 ? -1 : 0);

    // 1. 深い茶色の湿原水面（ピートウォーター）
    ell(11.5, 16.5, 9.0, 3.8, (x, y, u, v) => {
      if (v > 0.45) return "#2e1b14";
      if (Math.abs(u) > 0.72) return "#45291c";
      return v < -0.2 ? "#875332" : "#663c26";
    });
    // 揺れる水面の細い光沢
    const wx = Math.round(Math.sin(ph) * 1.1);
    px(6 + wx, 17, "#ad784c"); px(7 + wx, 17, "#ad784c");
    px(15 - wx, 18, "#ad784c"); px(16 - wx, 18, "#875332");
    px(10 + wx, 19, "#875332"); px(11 + wx, 19, "#ad784c");

    // 2. 泥炭の土台縁
    ell(11.5, 14 + bob, 6.8, 2.2, "#4d2f22");

    // 3. ふっくらした黄緑と赤茶の水苔マウンド
    // 左右の赤茶ミズゴケ
    ell(7.5, 12.2 + bob, 3.2, 2.4, (x, y, u, v) => v < -0.1 ? "#cf6e46" : "#8f3d28");
    ell(15.5, 12.2 + bob, 3.2, 2.4, (x, y, u, v) => v < -0.1 ? "#ab4d31" : "#6b2a1f");
    // 手前・中央の黄緑水苔
    ell(7.5, 13.5 + bob, 2.6, 1.8, (x, y, u, v) => v < 0 ? "#aad154" : "#4b7530");
    ell(15.5, 13.5 + bob, 2.5, 1.7, (x, y, u, v) => v < 0 ? "#7ba63e" : "#3a6128");
    ell(11.5, 10.6 + bob, 4.4, 3.2, (x, y, u, v) => {
      if (v < -0.4 && u < 0.3) return "#d6ed82";
      if (v < 0.1) return "#aad154";
      if (u > 0.3) return "#4b7530";
      return "#7ba63e";
    });
    // 小さな赤茶斑とツルコケモモの実
    px(10, 12 + bob, "#ab4d31");
    px(13, 13 + bob, "#cf6e46");
    px(8, 12 + bob, "#e83c4e");
    px(14, 12 + bob, "#e83c4e");

    // 4. てっぺんの細いスゲと白いワタスゲ綿毛
    px(10, 7 + bob, "#4b7530");
    px(9 + sw, 6 + bob, "#4b7530");
    px(9 + sw, 5 + bob, "#f0f5ea"); px(10 + sw, 5 + bob, "#ffffff");
    px(13, 8 + bob, "#4b7530");
    px(14 + sw, 7 + bob, "#4b7530");
    px(14 + sw, 6 + bob, "#ffffff"); px(15 + sw, 6 + bob, "#dbe8d5");

    // 5. 水苔の表面にきらめく朝露
    const dews = [[9, 10], [12, 9], [15, 11]];
    for (let i = 0; i < dews.length; i++) {
      const t = (f + i * 16) % N;
      if (t < 8) dot(dews[i][0], dews[i][1] + bob, t < 4 ? "#ffffff" : "#cff2f0");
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
return peat_bog_hummock_isle_8bit;
},
function(){
const foam_glider_shark_8bit = (() => {
  // 手投げで飛ぶサメ型の軽飛行機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const dy = Math.sin(ph) * 1.4;
    const pitch = -Math.cos(ph) * 0.13;
    const ca = Math.cos(pitch), sa = Math.sin(pitch);
    const pivX = 11.2, pivY = 12.2 + dy;

    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    // 1. 奥の主翼
    poly([tr(-1, -1.5), tr(3, -5.0), tr(5.5, -4.6), tr(3.5, -1)], "#2b74c2");

    // 2. 三日月型の尾びれ
    poly([tr(5, -0.5), tr(8.5, -4.2), tr(7.5, -0.5), tr(8.5, 2.8), tr(5, 0.8)], "#2b74c2");
    const th = tr(7.5, -3.2);
    px(th[0], th[1], "#a8dcff");

    // 3. サメ型の背びれ（前寄りで主翼と分離）
    poly([tr(-3.2, -2.0), tr(-0.8, -6.2), tr(1.2, -5.5), tr(0.6, -1.8)], "#4aa0e8");
    const dh = tr(-0.8, -5.5);
    px(dh[0], dh[1], "#c7e9ff");

    // 4. サメ顔の軽飛行機ボディ（左向き・青上＋白腹）
    for (let u = -8.5; u <= 6.8; u += 0.5) {
      const topV = u < -4.5 ? -Math.sin(((u + 8.5) / 4.0) * Math.PI * 0.5) * 2.8 : -2.8 + ((u + 4.5) / 11.3) * 1.8;
      const botV = u < -4.5 ? Math.sin(((u + 8.5) / 4.0) * Math.PI * 0.5) * 2.4 : 2.4 - ((u + 4.5) / 11.3) * 1.8;
      for (let v = topV; v <= botV; v += 0.5) {
        const p = tr(u, v);
        if (v < 0.7) px(p[0], p[1], v < topV + 1.0 ? "#80c9ff" : "#2b74c2");
        else px(p[0], p[1], v > botV - 0.8 ? "#ccd7e6" : "#ffffff");
      }
    }

    // 鼻先の白クッション・可愛いサメ目・歯の笑顔・エラ
    const nose = tr(-8.2, 0);
    px(nose[0], nose[1], "#ffffff");
    const eye = tr(-5.4, -0.8);
    px(eye[0], eye[1], K);
    const tooth = tr(-6.0, 1.3);
    px(tooth[0], tooth[1], "#ffffff");
    const mouth = tr(-4.8, 1.4);
    px(mouth[0], mouth[1], "#d95770");
    const gill = tr(-2.4, 0.0);
    px(gill[0], gill[1], "#1b4d8a");

    // 5. 手前の主翼（ワイドな青＋白発泡ストライプ）
    poly([tr(-2.2, 0.3), tr(2.8, 5.2), tr(5.6, 4.4), tr(2.6, 0)], "#4aa0e8");
    poly([tr(-0.2, 1.2), tr(2.6, 3.8), tr(4.2, 3.3), tr(1.8, 1.0)], "#ffffff");

    // 6. 後ろの気流トレイル
    const t1 = 19 + (f % 4);
    if (t1 <= 22) dot(t1, Math.round(pivY - 2), "#cce8ff");
    const t2 = 18 + ((f + 2) % 4);
    if (t2 <= 22) dot(t2, Math.round(pivY + 2), "#ffffff");
    // 鼻先のキラめき
    if (f % 24 < 5) {
      const sp = tr(-7.5, -2.5);
      dot(sp[0], sp[1], "#ffffff");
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
return foam_glider_shark_8bit;
},
function(){
const calligraphy_dip_nib_set_8bit = (() => {
  // 交換用の真鍮ペン先丸缶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03) {
          const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
          if (c) px(x, y, c);
        }
      }
    }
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawNib(ox, oy, ang, bright) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const len = 7.6;
    // 先に1px細い暗色縁を描くことで、5本のペン先がくっきり分離する
    for (let u = 0.5; u <= len; u += 0.5) {
      const s = u / len;
      const hw = s < 0.35 ? 0.6 : (s < 0.6 ? 1.0 : (1 - (s - 0.6) / 0.4) * 1.0);
      for (let v = -hw - 0.55; v <= hw + 0.55; v += 0.5) {
        const x = ox + v * ca + u * sa;
        const y = oy + v * sa - u * ca;
        px(x, y, K);
      }
    }
    for (let u = 0; u <= len; u += 0.45) {
      const s = u / len;
      const hw = s < 0.35 ? 0.55 : (s < 0.6 ? 0.92 : (1 - (s - 0.6) / 0.4) * 0.92);
      for (let v = -hw; v <= hw; v += 0.45) {
        const x = ox + v * ca + u * sa;
        const y = oy + v * sa - u * ca;
        if (Math.abs(u - 4.7) < 0.55 && Math.abs(v) < 0.45) {
          px(x, y, "#1b1421");
        } else if (u > 5.2 && u < len - 0.4 && Math.abs(v) < 0.25) {
          px(x, y, bright ? "#ffffff" : "#593409");
        } else if (bright && v < 0.15) {
          px(x, y, "#fff8b8");
        } else {
          px(x, y, v < 0 ? "#ffe066" : "#c78d24");
        }
      }
    }
    const tx = ox + (len + 0.2) * sa, ty = oy - (len + 0.2) * ca;
    px(tx, ty, bright ? "#ffffff" : "#fff5b5");
  }

  function scene(f) {
    const cx = 11.5, cy = 14.5;
    const shineX = ((f % 36) / 36) * 18 + 3;

    // 1. 黒い丸缶（3/4ビュー）
    for (let j = 2; j >= 0; j--) {
      ell(cx, cy + j, 7.6, 3.8, (x, y, u) => u < -0.2 ? "#494d66" : (u < 0.4 ? "#2c2e40" : "#181824"));
    }
    ell(cx, cy, 7.6, 3.8, (x, y, u, v) => v < -0.1 ? "#737a99" : "#494d66");
    ell(cx, cy + 0.2, 6.2, 2.8, "#191524");

    // 2. 扇状に並ぶ5本のシャープな黄金色つけペン先
    const angles = [-0.72, -0.36, 0.0, 0.36, 0.72];
    const bases = [[8.6, 14.6], [10.0, 14.9], [11.5, 15.0], [13.0, 14.9], [14.4, 14.6]];
    for (let i = 0; i < 5; i++) {
      const bp = bases[i], ang = angles[i];
      const nx = bp[0] + Math.sin(ang) * 5.6;
      drawNib(bp[0], bp[1], ang, Math.abs(nx - shineX) < 2.2);
    }

    // 3. 手前の金属リムを被せて「丸缶に入っている」立体感
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.12) {
      const rx = cx + Math.cos(a) * 7.2;
      const ry = cy + Math.sin(a) * 3.4;
      px(rx, ry, Math.cos(a) < 0 ? "#b5bed6" : "#68708c");
    }
    // 缶前面の艶バンド
    const gx = Math.round(6 + ((f * 0.4) % 12));
    if (gx >= 6 && gx <= 17) {
      const u = (gx - cx) / 7.6;
      const gy = Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8 + 1.2);
      dot(gx, gy, "#dce6fa");
    }

    // 4. 切り込みに沿って左→右へ走る鋭い星きらめき
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 7 + N) % N;
      if (t < 6) {
        const bp = bases[i], ang = angles[i];
        dot(bp[0] + Math.sin(ang) * 7.8, bp[1] - Math.cos(ang) * 7.8, "#ffffff");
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
return calligraphy_dip_nib_set_8bit;
},
function(){
const swim_pull_buoy_foam_8bit = (() => {
  // 泳ぎを鍛える青白プルブイ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03) {
          const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
          if (c) px(x, y, c);
        }
      }
    }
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function peanut(dx, dy) {
    const topD = (dx / 3.4) ** 2 + ((dy + 3.1) / 2.7) ** 2;
    const botD = (dx / 3.2) ** 2 + ((dy - 3.1) / 2.6) ** 2;
    const neck = (dx / 1.4) ** 2 + (dy / 1.6) ** 2;
    return Math.min(topD, botD, neck);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) * 0.85;
    const frontX = 8.6, frontY = 10.6 + bob;

    // 1. 下の水面プール波紋
    ell(11.5, 18.0, 8.2, 2.0, (x, y, u, v) => {
      if (v > 0.35) return "#144f7d";
      return Math.sin(ph * 2 + u * 4) > 0.3 ? "#62bff0" : "#2884c4";
    });
    const wShift = Math.sin(ph * 2) > 0 ? 1 : 0;
    px(5 + wShift, 18, "#d4f5ff");
    px(17 - wShift, 17, "#d4f5ff");

    // 2. 奥から手前へ押し出したひょうたん型二層プルブイ（青＋白）
    for (let s = 7; s >= 0; s--) {
      const t = s / 7;
      const sx = frontX + t * 6.8;
      const sy = frontY - t * 2.6;
      const front = (s === 0);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const pd = peanut(dx, dy);
          if (pd > 1.0) continue;
          const blue = dy < 0;
          let c;
          if (dy === 0) c = "#132a57";
          else if (front) {
            if (pd > 0.72) c = blue ? "#144899" : "#6c84a3";
            else if (blue) c = dx < 0 && dy < -2 ? "#8ad0ff" : "#2578de";
            else c = dx < 0 && dy < 4 ? "#ffffff" : "#dce8f5";
          } else {
            if (blue) c = dy < -4 ? "#52a8ff" : (s > 5 ? "#0d2e69" : "#1752ad");
            else c = dy < 3 ? "#e2ebf5" : "#8c9eb8";
          }
          px(sx + dx, sy + dy, c);
        }
      }
    }

    // 3. 手前の小さな波頭
    px(4, 17, "#ffffff"); px(5, 17, "#b8ebff");
    px(17, 16, "#ffffff"); px(18, 16, "#b8ebff");

    // 4. ぴょんと弾ける小さな水しぶき粒
    const d1t = (f % 24) / 24;
    if (d1t < 0.75) {
      const p = d1t / 0.75;
      dot(3.5 - p * 1.2, 14.5 - Math.sin(p * Math.PI) * 3.0, "#ffffff");
    }
    const d2t = ((f + 12) % 24) / 24;
    if (d2t < 0.75) {
      const p = d2t / 0.75;
      dot(19.2 + p * 1.2, 14.0 - Math.sin(p * Math.PI) * 3.0, "#ffffff");
    }
    // フォームのきらめき
    if (f % 36 < 6) dot(frontX + 1, frontY - 4, "#ffffff");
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
return swim_pull_buoy_foam_8bit;
}
]);
