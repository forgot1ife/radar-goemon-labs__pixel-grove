window.pixelBatch("6971-8bit",[
function(){
const wooden_fife_flute_8bit = (() => {
  // 行進用の細い木製横笛ファイフ　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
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
    const sheenPos = (f % 24) - 4;

    // 斜めに構えたローズウッドの横笛ファイフ
    for (let s = 0; s <= 16; s++) {
      const x = 3 + s;
      const y = 19 - Math.round(s * 0.68);
      const isRing = (s === 0 || s === 1 || s === 7 || s === 15 || s === 16);
      const isGlint = (s === sheenPos || s === sheenPos + 1);

      const topC = isRing ? "#fff099" : isGlint ? "#d47463" : "#a8473e";
      const midC = isRing ? "#e0a42b" : "#7a2e2c";
      const botC = isRing ? "#9c6614" : "#4a1c1d";

      px(x, y - 1, topC);
      px(x, y, midC);
      px(x, y + 1, botC);

      if (s === 3 || s === 5 || s === 9 || s === 11 || s === 12 || s === 13) {
        px(x, y, "#1c0e14");
      }
    }

    // 笛の上方にぽんと跳ねる♪形の小さな白い音符（濃い縁でくっきり）
    const hop = f % 18;
    const ny = hop < 9 ? 8 - Math.floor(hop / 3) : 5 + Math.floor((hop - 9) / 3);
    const nx = 9 + (hop < 9 ? 0 : 1);
    // 玉（左下）＋縦棒＋右の旗
    px(nx, ny, "#ffffff"); px(nx + 1, ny, "#c7dcff");
    px(nx, ny - 1, "#ffffff"); px(nx + 1, ny - 1, "#ffffff");
    px(nx + 1, ny - 2, "#ffffff");
    px(nx + 1, ny - 3, "#ffffff"); px(nx + 2, ny - 3, "#ffe066");
    px(nx + 3, ny - 2, "#ffe066");

    // 小さな金のきらめき
    if (f % 12 < 5) dot(16, 4, "#ffe066");
    if ((f + 6) % 12 < 4) dot(6, 9, "#fff2a8");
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
return wooden_fife_flute_8bit;
},
function(){
const river_cobble_ford_pad_8bit = (() => {
  // 丸石が敷き詰まる浅瀬の渡河床　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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

  function bigStone(cx, cy, hi, mid, lo) {
    px(cx - 1, cy - 1, hi); px(cx, cy - 1, hi);
    px(cx - 2, cy, mid); px(cx - 1, cy, hi); px(cx, cy, mid); px(cx + 1, cy, lo);
    px(cx - 1, cy + 1, lo); px(cx, cy + 1, lo);
  }
  function smallStone(cx, cy, hi, mid, lo) {
    px(cx - 1, cy, hi); px(cx, cy, hi); px(cx + 1, cy, mid);
    px(cx - 1, cy + 1, mid); px(cx, cy + 1, lo); px(cx + 1, cy + 1, lo);
  }

  function scene(f) {
    // 角丸の浅瀬タイル本体と川床の厚み
    for (let y = 5; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((x === 3 || x === 20) && (y === 5 || y === 6 || y === 18 || y === 19)) continue;
        if ((x === 4 || x === 19) && (y === 5 || y === 19)) continue;

        if (y >= 17) {
          px(x, y, y === 19 ? "#402e24" : (x % 3 === 0 ? "#8c6c52" : "#6e513e"));
        } else {
          const flow = Math.sin((x * 0.7 + y * 0.45) - (f / N) * Math.PI * 2);
          let c = "#389ee0";
          if (flow > 0.68) c = "#eefaff";
          else if (flow > 0.25) c = "#7ad4ff";
          else if (flow < -0.55) c = "#1e6da8";
          px(x, y, c);
        }
      }
    }

    // 滑らかな灰・茶・白の丸い川石（大小バランスよく配置）
    bigStone(7, 7, "#ebe7df", "#b8b4aa", "#6b6861");
    smallStone(13, 6, "#c4d0de", "#8b97a6", "#586370");
    bigStone(17, 10, "#c4a88d", "#967a62", "#5e4938");
    bigStone(11, 12, "#f0ece4", "#c4d0de", "#6b7888");
    smallStone(6, 13, "#c4d0de", "#8b97a6", "#586370");
    smallStone(16, 14, "#d4dee8", "#8b97a6", "#586370");

    // 石の間をさらさら渡る白い泡
    const off = Math.floor(f / 3) % 8;
    const foamPts = [
      [4 + off, 9], [10 + ((off + 3) % 7), 8],
      [5 + ((off + 5) % 10), 15], [12 + (off % 6), 16]
    ];
    for (const [fx, fy] of foamPts) {
      if (fx >= 4 && fx <= 19 && fy >= 6 && fy <= 16) {
        px(fx, fy, "#ffffff");
        if (fx + 1 <= 19) px(fx + 1, fy, "#c9eeff");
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
return river_cobble_ford_pad_8bit;
},
function(){
const harbor_dredger_barge_8bit = (() => {
  // 海底をさらう小さな浚渫作業船　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    // 船体の小波による緩やかな揺れ
    const bob = Math.sin(f * Math.PI / 12) > 0.35 ? -1 : 0;
    const armShift = Math.round(Math.sin(f * Math.PI / 24) * 1.1);

    // 操舵室（左）
    for (let y = 9 + bob; y <= 13 + bob; y++) {
      for (let x = 4; x <= 8; x++) {
        let c = "#f5f5fa";
        if (y === 10 + bob && x >= 5 && x <= 7) c = "#4385c7";
        else if (x === 8 || y === 13 + bob) c = "#bdcce0";
        px(x, y, c);
      }
    }
    // マストと灯火
    line(6, 5 + bob, 6, 8 + bob, "#555e6e");
    px(6, 5 + bob, (f % 16 < 8) ? "#ffe873" : "#ff882e");
    px(5, 8 + bob, "#bdcce0"); px(7, 8 + bob, "#bdcce0");

    // 黄色いクレーン台座と腕（ゆっくり上下）
    px(10, 12 + bob, "#f2be2e"); px(11, 12 + bob, "#9c6614");
    px(10, 13 + bob, "#9c6614"); px(11, 13 + bob, "#f2be2e");

    const tipX = 17;
    const tipY = 8 + bob - armShift;
    line(11, 12 + bob, tipX, tipY, "#ffe873");
    line(11, 13 + bob, tipX, tipY + 1, "#c98c1a");

    // ケーブルと浚渫バケット
    const bucketY = tipY + 4 + (armShift < 0 ? 1 : 0);
    line(tipX, tipY + 1, tipX, bucketY, "#2f3542");
    px(tipX - 1, bucketY, "#555e6e");
    px(tipX, bucketY, "#8c97a6");
    px(tipX + 1, bucketY, "#555e6e");
    px(tipX - 1, bucketY + 1, "#2f3542");
    px(tipX + 1, bucketY + 1, "#2f3542");
    if (armShift >= 0) px(tipX, bucketY + 1, "#2f3542");

    // 赤い船体
    for (let x = 3; x <= 15; x++) {
      px(x, 14 + bob, x >= 14 ? "#f0564b" : "#cc302e");
      px(x, 15 + bob, "#cc302e");
      px(x, 16 + bob, "#851d24");
    }
    px(16, 14 + bob, "#f0564b");
    px(16, 15 + bob, "#851d24");
    // 舷窓のアクセント
    px(5, 15 + bob, "#ffe873");
    px(8, 15 + bob, "#ffe873");
    px(11, 15 + bob, "#ffe873");

    // 青い小波（スクロール）
    const shift = Math.floor(f / 4) % 4;
    for (let x = 3; x <= 20; x++) {
      const crest = ((x + shift) % 4 === 0 || (x + shift) % 4 === 1);
      px(x, 17, crest ? "#e6f7ff" : "#3692e0");
      px(x, 18, "#3692e0");
      px(x, 19, "#1a5ea8");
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
return harbor_dredger_barge_8bit;
},
function(){
const wooden_stacking_rainbow_8bit = (() => {
  // 七色アーチの木製虹積み木　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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

  const BANDS = [
    ["#e03c31", "#ff6b5e"],
    ["#f28524", "#ffb054"],
    ["#f7cf36", "#ffed80"],
    ["#4eb050", "#82d97c"],
    ["#2ca5e0", "#75d4ff"],
    ["#3662cc", "#6b92f0"],
    ["#8f4cc4", "#c287ed"]
  ];

  function scene(f) {
    const cx = 11.5, baseY = 19;

    // 上段（外側）のアーチから順にふわりと少し浮いて重なり戻る
    const lifts = BANDS.map((_, i) => {
      const w = Math.sin((f / N) * Math.PI * 2 - i * 0.5);
      return w > 0.68 ? -2 : w > 0.15 ? -1 : 0;
    });

    for (let i = 0; i < BANDS.length; i++) {
      const rOuter = 8.4 - i;
      const rInner = i === 6 ? 0 : rOuter - 1.0;
      const [mid, hi] = BANDS[i];
      const lift = lifts[i];

      for (let y = 10; y <= baseY; y++) {
        for (let x = 3; x <= 20; x++) {
          const d = Math.hypot((x - cx) / 1.04, (baseY - y) * 0.92);
          if (d <= rOuter && d > rInner) {
            px(x, y + lift, (y <= baseY - 4 && x < 12) ? hi : mid);
          }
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
return wooden_stacking_rainbow_8bit;
},
function(){
const pet_fountain_bowl_post_8bit = (() => {
  // 低い水皿が付いた犬用水飲み柱　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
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
    // 深緑の細長い水柱と丸い頂部ドーム
    px(7, 3, "#5eb389");
    px(6, 4, "#5eb389"); px(7, 4, "#35805d"); px(8, 4, "#143628");
    for (let y = 5; y <= 18; y++) {
      const wide = (y === 5 || y === 10 || y === 17 || y === 18);
      const x0 = wide ? 5 : 6;
      const x1 = wide ? 9 : 8;
      for (let x = x0; x <= x1; x++) {
        let c = "#1f5941";
        if (x === x0) c = "#5eb389";
        else if (x === x0 + 1 && wide) c = "#35805d";
        else if (x === x1) c = "#143628";
        px(x, y, c);
      }
    }
    // 台座ベース
    for (let x = 4; x <= 18; x++) px(x, 19, "#586675");

    // 上部の細い銀色蛇口
    px(9, 7, "#dbe7f5"); px(10, 7, "#dbe7f5"); px(11, 7, "#97a8bd");
    px(12, 8, "#dbe7f5"); px(13, 8, "#586675");

    // 落ちてくる細い水筋（きらめき連続流）
    for (let y = 9; y <= 15; y++) {
      const m = (y - Math.floor(f / 2) + 24) % 4;
      px(13, y, m === 0 ? "#ffffff" : m === 1 ? "#82d9ff" : "#2a89d6");
    }

    // 下部の丸い銀色ペット用水皿
    for (let x = 10; x <= 19; x++) {
      px(x, 15, (x === 10 || x === 19) ? "#dbe7f5" : "#2a89d6");
      px(x, 16, x <= 12 ? "#dbe7f5" : x >= 17 ? "#586675" : "#97a8bd");
      if (x >= 11 && x <= 18) px(x, 17, x <= 13 ? "#97a8bd" : "#586675");
    }
    for (let x = 11; x <= 18; x++) {
      px(x, 15, x >= 12 && x <= 16 ? "#2a89d6" : "#82d9ff");
    }

    // 水皿に広がる涼やかな青い波紋（なめらか）
    const r = Math.floor(f / 2) % 6;
    if (r === 0 || r === 1) {
      px(13, 15, "#ffffff");
    } else if (r === 2 || r === 3) {
      px(12, 15, "#eefaff");
      px(14, 15, "#eefaff");
    } else {
      px(11, 15, "#c9f0ff");
      px(15, 15, "#c9f0ff");
    }
    // 跳ねる小さな水しぶき
    const sp = f % 6;
    if (sp < 2) dot(12, 14 - sp, "#eefaff");
    if (sp >= 2 && sp < 4) dot(15, 14 - (sp - 2), "#82d9ff");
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
return pet_fountain_bowl_post_8bit;
},
function(){
const spiky_hedgehog_hair_8bit = (() => {
  // ツンツン逆立つハリネズミ髪　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#1f1215";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d: "#3d2321",
    m: "#693d30",
    l: "#965e45",
    g: "#c89474",
    h: "#f0d3b2",
    u: "#4e2e27"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 3 && iy >= 3 && ix <= 20 && iy <= 20) {
      grid[iy * S + ix] = c;
    }
  }

  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (const [, y] of pts) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [x1, y1] = pts[j], [x2, y2] = pts[i];
        if ((y1 <= y + 0.01 && y2 > y + 0.01) || (y2 <= y + 0.01 && y1 > y + 0.01)) {
          xs.push(x1 + ((y + 0.01 - y1) / (y2 - y1)) * (x2 - x1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          set(x, y, c);
        }
      }
    }
  }

  function paint(t) {
    const phase = (t / N) * Math.PI * 2;
    const sweep = (t % 24) / 24;

    // 放射状のツンツン毛束（風で左から右へぴょこぴょこ弾む）
    const spikes = [
      { bx: 6, by: 13, w: 3, tx: 3, ty: 10, ph: 0.0 },
      { bx: 7, by: 10, w: 3, tx: 5, ty: 6, ph: 0.8 },
      { bx: 10, by: 9, w: 3, tx: 8, ty: 4, ph: 1.5 },
      { bx: 12, by: 9, w: 3, tx: 12, ty: 3, ph: 2.2 },
      { bx: 15, by: 9, w: 3, tx: 16, ty: 4, ph: 2.9 },
      { bx: 17, by: 11, w: 3, tx: 19, ty: 7, ph: 3.6 },
      { bx: 18, by: 13, w: 3, tx: 20, ty: 11, ph: 4.3 }
    ];

    // ベース頭頂ドーム
    for (let y = 9; y <= 16; y++) {
      const half = y === 9 ? 5 : y === 10 ? 6 : y === 11 ? 7 : y === 12 ? 8 : y === 13 ? 8 : y === 14 ? 8 : y === 15 ? 7 : 6;
      for (let x = 12 - half; x <= 11 + half; x++) {
        let c = PAL.m;
        if (y >= 14) c = PAL.u;
        else if (y === 9 || x <= 5 || x >= 18) c = PAL.d;
        set(x, y, c);
      }
    }

    // 毛束スパイクを塗る
    for (let i = 0; i < spikes.length; i++) {
      const sp = spikes[i];
      const sway = Math.round(Math.sin(phase * 2 - sp.ph) * 0.9);
      const bob = Math.round(Math.cos(phase * 2 - sp.ph) * 0.65);
      const tx = Math.max(3, Math.min(20, sp.tx + sway));
      const ty = Math.max(3, Math.min(12, sp.ty + bob));
      const col = i === 0 || i === 6 ? PAL.d : i === 3 ? PAL.l : PAL.m;
      poly([[sp.bx - 2, sp.by], [sp.bx + 2, sp.by], [tx, ty]], col);
      // 先端の明るい照り
      set(tx, ty, i === 0 || i === 6 ? PAL.m : PAL.l);
    }

    // 下部のぎざぎざ襟足・前髪フリンジ
    const teeth = [
      [5, 16], [6, 17], [7, 16], [8, 18], [9, 17], [10, 16],
      [11, 18], [12, 18], [13, 17], [14, 16], [15, 18], [16, 17], [17, 16], [18, 17]
    ];
    for (let x = 5; x <= 18; x++) {
      set(x, 16, PAL.u);
      set(x, 17, PAL.d);
    }
    for (const [tx, ty] of teeth) {
      const wag = Math.round(Math.sin(phase * 2 - tx * 0.45) * 0.5);
      set(tx, Math.min(19, ty + wag), PAL.d);
    }
    set(8, 16, PAL.m);
    set(11, 16, PAL.m);
    set(14, 16, PAL.m);

    // 明るい天使の輪ハイライト
    const shineX = 5 + sweep * 14;
    for (let x = 6; x <= 17; x++) {
      const archY = Math.abs(x - 11.5) > 4.2 ? 12 : 11;
      const dist = Math.abs(x - shineX);
      if (dist < 1.3) {
        set(x, archY, PAL.h);
        set(x, archY + 1, PAL.g);
      } else if (dist < 3.0) {
        set(x, archY, PAL.g);
      } else {
        set(x, archY, PAL.l);
      }
    }
    // 頭頂の小さな艶
    if (Math.sin(phase * 2) > 0.25) {
      set(11, 7, PAL.g);
      set(12, 6, PAL.h);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return spiky_hedgehog_hair_8bit;
},
function(){
const climbing_quickdraw_clip_8bit = (() => {
  // 登攀を支える二連クイックドロー　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#1d1729";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    R: "#e03c3c", r: "#b01f2d", rh: "#ff7f75",
    Y: "#f2b92e", y: "#c48216", yh: "#ffe57a",
    B: "#2d7be8", b: "#194da8", bh: "#78bdff",
    M: "#d8e4f2", m: "#8b9cb5", W: "#ffffff"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function stamp(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) set(ox + i, oy + j, PAL[ch]);
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c);
    }
  }

  // 上の赤いアルミカラビナ
  const topRed = [
    "..hRR...",
    ".R...R..",
    "R.....m.",
    "R.....m.",
    "r.....M.",
    "r.....m.",
    ".r...r..",
    "..rrr..."
  ];

  // 丈夫な黄色いスリング
  const sling = [
    ".yY..",
    "yYhY.",
    ".yYY.",
    "..yY."
  ];

  // 下の青いアルミカラビナ（右のゲートは別描画で開閉）
  const botBlueClosed = [
    "..bBB...",
    ".b...B..",
    ".B....m.",
    "B.....M.",
    "B.....M.",
    "b.....m.",
    ".b...b..",
    "..bbb..."
  ];

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    const gateCycle = t % 24;
    const gateOpen = gateCycle >= 5 && gateCycle <= 11 ? (gateCycle >= 7 && gateCycle <= 9 ? 2 : 1) : 0;
    const sway = Math.round(Math.sin(ph) * 0.55);

    // 1. 赤い上カラビナ（固定気味・少しだけ艶が走る）
    for (let j = 0; j < topRed.length; j++) {
      for (let i = 0; i < topRed[j].length; i++) {
        const ch = topRed[j][i];
        if (ch === ".") continue;
        let col = ch === "h" ? PAL.rh : PAL[ch];
        if (ch === "R" && (t % 48 >= 0 && t % 48 <= 5) && i + j === (t % 48) + 2) col = PAL.W;
        set(4 + i, 3 + j, col);
      }
    }
    set(5, 4, PAL.rh);
    set(5, 5, PAL.rh);

    // 2. 黄色いスリング（中央斜め）
    stamp(sling, 9, 9);
    if (t % 48 >= 8 && t % 48 <= 14) {
      const k = t % 48 - 8;
      set(10 + Math.min(2, k >> 1), 10 + Math.min(2, k >> 1), PAL.W);
    }
    // 補強の縫い目ステッチ
    set(10, 10, PAL.y);
    set(12, 11, PAL.y);

    // 3. 下の青いカラビナ（ゲートがカチッと開閉）
    const bx = 11 + sway, by = 13;
    for (let j = 0; j < botBlueClosed.length; j++) {
      for (let i = 0; i < botBlueClosed[j].length; i++) {
        const ch = botBlueClosed[j][i];
        if (ch === "." || ch === "m" || ch === "M") continue;
        let col = PAL[ch];
        if (ch === "B" && i === 1 && j === 2) col = PAL.bh;
        if (ch === "B" && j === 0 && i === 3) col = PAL.bh;
        set(bx + i, by + j, col);
      }
    }

    // 右側シルバーゲート開閉
    const gx = bx + 6;
    if (gateOpen === 0) {
      set(gx, by + 2, PAL.m);
      set(gx, by + 3, PAL.M);
      set(gx, by + 4, PAL.M);
      set(gx, by + 5, PAL.m);
    } else if (gateOpen === 1) {
      line(gx - 1, by + 2, gx, by + 5, PAL.M);
      set(gx - 1, by + 2, PAL.W);
    } else {
      line(gx - 2, by + 2, gx, by + 5, PAL.M);
      set(gx - 2, by + 2, PAL.W);
      set(gx + 1, by + 3, PAL.W);
    }

    // 青フレームを走る金属光沢
    const glint = t % 24;
    if (glint >= 14 && glint <= 20) {
      const k = glint - 14;
      set(bx + 1 + (k > 3 ? 1 : 0), by + 1 + Math.min(5, k), PAL.W);
    }
    if (glint === 12) {
      set(gx, by + 2, PAL.W);
      set(gx + 1, by + 2, PAL.W);
    }
    // ゲート閉鎖時の小さな艶ハイライト
    set(bx + 2, by + 1, PAL.bh);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return climbing_quickdraw_clip_8bit;
},
function(){
const raw_kyanite_blade_8bit = (() => {
  // 深い青の藍晶石ブレード原石　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#14172b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    kd: "#353a4d", km: "#525870",
    d: "#15369c", m: "#2665e3", b: "#54a6ff", l: "#a6e2ff", w: "#ffffff"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (const [, y] of pts) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [x1, y1] = pts[j], [x2, y2] = pts[i];
        if ((y1 <= y + 0.01 && y2 > y + 0.01) || (y2 <= y + 0.01 && y1 > y + 0.01)) {
          xs.push(x1 + ((y + 0.01 - y1) / (y2 - y1)) * (x2 - x1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          set(x, y, c);
        }
      }
    }
  }

  function drawBlade(cxTop, yTop, cxBot, yBot, hw, waveY) {
    const h = yBot - yTop;
    for (let y = yTop; y <= yBot; y++) {
      const frac = (y - yTop) / h;
      const cx = cxTop + (cxBot - cxTop) * frac;
      const width = frac < 0.22 ? Math.max(0.6, hw * (frac / 0.22)) : hw;
      const x0 = Math.round(cx - width);
      const x1 = Math.round(cx + width);
      for (let x = x0; x <= x1; x++) {
        const rel = x - cx;
        let col = PAL.m;
        if (rel <= -width * 0.35) col = PAL.b;
        else if (rel >= width * 0.35) col = PAL.d;
        // 鋭い縦筋（藍晶石の劈開ストライプ）
        if (Math.round(rel) === 0 && frac > 0.14) col = PAL.d;
        if (Math.round(rel) === -1 && frac > 0.1) col = PAL.b;
        // 縦結晶面に沿って青い銀光沢がすっと上下に走る
        const band = Math.abs(y - waveY);
        if (band < 1.1) {
          col = rel <= 0 ? PAL.w : PAL.l;
        } else if (band < 2.4 && rel <= 0.2) {
          col = PAL.l;
        }
        set(x, y, col);
      }
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    const wCenter = 11 + Math.sin(ph) * 7;
    const wLeft = 12 + Math.sin(ph - 1.7) * 5;
    const wRight = 12 + Math.sin(ph + 1.5) * 5;

    // 1. 左のブレード結晶（左傾き）
    drawBlade(5, 6, 8, 18, 2.2, wLeft);
    // 2. 右のブレード結晶（右傾き）
    drawBlade(18, 6, 15, 18, 2.2, wRight);
    // 3. 中央のいちばん高い板状結晶
    drawBlade(11.5, 3, 11.5, 19, 3.0, wCenter);

    // 4. 手前の小さな副結晶
    poly([[8, 13], [10, 18], [6, 18]], PAL.b);
    set(8, 14, PAL.l);
    set(8, 16, PAL.m);

    // 5. 黒灰色の母岩ベース
    for (let x = 5; x <= 18; x++) {
      set(x, 19, (x === 7 || x === 12 || x === 15) ? PAL.km : PAL.kd);
      if (x >= 6 && x <= 17) set(x, 20, PAL.kd);
    }
    set(9, 18, PAL.km);
    set(14, 18, PAL.km);

    // 6. 鋭い結晶面のきらめき
    if (t % 24 >= 2 && t % 24 <= 5) {
      set(11, 4, PAL.w);
      set(10, 5, PAL.l);
      set(12, 5, PAL.l);
    }
    if (t % 24 >= 14 && t % 24 <= 17) {
      set(5, 7, PAL.w);
      set(18, 7, PAL.w);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return raw_kyanite_blade_8bit;
},
function(){
const wooden_pasta_drying_rack_8bit = (() => {
  // 生パスタを干す木製スタンド　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#291a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    wd: "#8a552c", wm: "#c4894d", wl: "#ebc085", wh: "#ffe3b0",
    pd: "#d99a1e", pm: "#f7ca3e", pl: "#fff08a"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c);
    }
  }

  function drawStrand(ox, oy, len, phase, bright) {
    for (let k = 0; k < len; k++) {
      const sway = k < 2 ? 0 : Math.round(Math.sin(phase + k * 0.45) * (k / len) * 1.15);
      const col = k === 0 ? PAL.pl : (bright ? (k % 3 === 1 ? PAL.pl : PAL.pm) : (k % 3 === 0 ? PAL.pd : PAL.pm));
      set(ox + sway, oy + k, col);
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;

    // 1. 丸い白木の土台ベース
    for (let x = 7; x <= 16; x++) {
      set(x, 19, x <= 12 ? PAL.wl : PAL.wm);
      set(x, 20, x <= 10 ? PAL.wm : PAL.wd);
    }
    set(8, 18, PAL.wl);
    for (let x = 9; x <= 14; x++) set(x, 18, x <= 11 ? PAL.wh : PAL.wl);
    set(15, 18, PAL.wm);

    // 2. 奥側へ伸びる枝棒（放射状の8本のうち奥の2本＋左右奥）
    line(11, 6, 6, 4, PAL.wd);
    line(12, 6, 17, 4, PAL.wd);
    set(5, 4, PAL.wm);
    set(18, 4, PAL.wm);

    // 3. 白木の中心柱
    for (let y = 3; y <= 18; y++) {
      set(11, y, PAL.wl);
      set(12, y, PAL.wm);
    }
    // 頭頂ノブ
    set(11, 3, PAL.wh);
    set(12, 3, PAL.wl);
    set(11, 4, PAL.wl);
    set(12, 4, PAL.wd);

    // 4. 左右へ放射状に伸びる細い枝棒と先端丸ノブ
    // 左側（手前・横）
    line(11, 6, 4, 7, PAL.wm);
    line(11, 7, 5, 9, PAL.wd);
    set(3, 7, PAL.wl);
    set(4, 9, PAL.wl);
    // 右側（手前・横）
    line(12, 6, 19, 7, PAL.wm);
    line(12, 7, 18, 9, PAL.wd);
    set(20, 7, PAL.wl);
    set(19, 9, PAL.wl);
    // 手前中央左右
    line(11, 7, 8, 10, PAL.wl);
    line(12, 7, 15, 10, PAL.wl);

    // 5. 枝に掛けた黄色い生パスタ束（そよ風でゆらゆら）
    drawStrand(5, 7, 9, ph * 2 + 0.0, false);
    drawStrand(6, 7, 10, ph * 2 + 0.4, true);
    drawStrand(8, 8, 9, ph * 2 + 0.9, false);
    drawStrand(9, 8, 10, ph * 2 + 1.3, true);

    drawStrand(14, 8, 10, ph * 2 + 1.8, false);
    drawStrand(15, 8, 9, ph * 2 + 2.2, true);
    drawStrand(17, 7, 10, ph * 2 + 2.7, false);
    drawStrand(18, 7, 9, ph * 2 + 3.1, true);

    // 上部の掛け山ループ（枝をまたぐ黄色の弧）
    set(5, 6, PAL.pl);
    set(6, 6, PAL.pm);
    set(8, 7, PAL.pl);
    set(9, 7, PAL.pm);
    set(14, 7, PAL.pl);
    set(15, 7, PAL.pm);
    set(17, 6, PAL.pl);
    set(18, 6, PAL.pm);

    // 艶ハイライト移動
    const sheen = (t % 24);
    if (sheen >= 2 && sheen <= 10) {
      const yy = 7 + (sheen - 2);
      if (yy <= 15) set(6, yy, PAL.pl);
    }
    if (sheen >= 12 && sheen <= 20) {
      const yy = 7 + (sheen - 12);
      if (yy <= 15) set(17, yy, PAL.pl);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return wooden_pasta_drying_rack_8bit;
},
function(){
const nasal_speculum_tool_8bit = (() => {
  // 鼻腔を診察する銀の鼻鏡　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#1c202e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d: "#5a647a", m: "#8f9bb3", l: "#c4d0e5", h: "#edf4ff", w: "#ffffff", g: "#e0b048"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function thickLine(x0, y0, x1, y1, cCore, cLight) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = y0 + ((y1 - y0) * i) / steps;
      set(x, y, cCore);
      set(x, y - 0.8, cLight);
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    const pinch = (1 - Math.cos(ph * 2)) * 0.5; // 0..1..0 smoothly twice per 48f
    const gap = Math.round(pinch * 1.3);
    const squeeze = Math.round(pinch * 1.15);

    // 1. くちばし状の細い銀先端（ハンドルを握ると滑らかに開閉）
    const lx = 10 - gap;
    const rx = 13 + gap;
    for (let y = 3; y <= 9; y++) {
      const spread = y <= 5 ? 0 : (y - 5) * 0.0;
      set(lx + spread, y, PAL.l);
      set(lx + 1, y, y <= 4 ? PAL.h : PAL.m);
      set(rx - 1, y, y <= 4 ? PAL.h : PAL.m);
      set(rx - spread, y, PAL.d);
    }
    // 先端の丸み
    set(lx, 3, PAL.h);
    set(rx, 3, PAL.l);
    if (gap === 0) {
      set(11, 4, PAL.m);
      set(12, 4, PAL.m);
    }

    // 2. 交差するカーブハンドル（握ると少し内側に寄る）
    const leftPts = [
      [10, 11], [8, 12], [6 + squeeze, 14], [5 + squeeze, 17], [5 + squeeze, 19], [6 + squeeze, 20]
    ];
    const rightPts = [
      [13, 11], [15, 12], [17 - squeeze, 14], [18 - squeeze, 17], [18 - squeeze, 19], [17 - squeeze, 20]
    ];

    for (let i = 0; i < leftPts.length - 1; i++) {
      thickLine(leftPts[i][0], leftPts[i][1], leftPts[i + 1][0], leftPts[i + 1][1], PAL.m, PAL.l);
      thickLine(rightPts[i][0], rightPts[i][1], rightPts[i + 1][0], rightPts[i + 1][1], PAL.d, PAL.m);
    }
    // 内側のばねアーチ（交差部分の板バネ表現）
    set(8 + squeeze, 16, PAL.m);
    set(9, 14, PAL.d);
    set(14, 14, PAL.d);
    set(15 - squeeze, 16, PAL.m);

    // 3. 中央の丸いピボット支点
    for (let y = 9; y <= 12; y++) {
      for (let x = 10; x <= 13; x++) {
        set(x, y, (x === 10 || y === 9) ? PAL.l : PAL.d);
      }
    }
    set(11, 10, PAL.g);
    set(12, 10, PAL.g);
    set(11, 11, PAL.d);
    set(12, 11, PAL.d);

    // ハンドル末端の球ノブ
    set(6 + squeeze, 20, PAL.h);
    set(17 - squeeze, 20, PAL.l);

    // 金属光沢が上下に滑らかに走る
    const shineY = 3 + ((t % 24) / 24) * 16;
    const sy = Math.round(shineY);
    if (sy <= 9) {
      set(lx, sy, PAL.w);
      set(rx, sy, PAL.h);
    } else if (sy <= 19) {
      for (let x = 4; x <= 19; x++) {
        if (grid[sy * S + x] === PAL.l || grid[sy * S + x] === PAL.m) {
          set(x, sy, x < 12 ? PAL.w : PAL.h);
        }
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return nasal_speculum_tool_8bit;
}
]);
