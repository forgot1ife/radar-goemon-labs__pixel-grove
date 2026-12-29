window.pixelBatch("7111-8bit",[
function(){
const bamboo_leaf_bo_staff_8bit = (() => {
  // 若葉が結ばれた青竹の六尺棒　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const gleamPos = t * 19 - 1;
    const leafSway = Math.round(Math.sin(t * Math.PI * 2) * 1);

    // 青竹の斜め本体（左下から右上へ）
    for (let i = 0; i <= 15; i++) {
      const x = 4 + i;
      const y = 19 - i;
      const isBrass = i <= 1 || i >= 14;
      const isNode = i === 5 || i === 10;
      const isTie = i === 12;

      let hi = "#75e3b8", mid = "#32ab8f", sh = "#195e52";
      if (isBrass) {
        hi = "#ffe880"; mid = "#d99b26"; sh = "#8c5610";
      } else if (isNode) {
        hi = "#a0f2cc"; mid = "#207864"; sh = "#13423b";
      } else if (isTie) {
        hi = "#ff786b"; mid = "#c93030"; sh = "#781818";
      }

      // 端から端へ駆け抜ける光沢
      const d = Math.abs(i - gleamPos);
      if (d < 1.3) {
        hi = "#ffffff";
        mid = isBrass ? "#fff3a8" : "#d9fff4";
      }

      px(x, y - 1, hi);
      px(x, y, mid);
      px(x + 1, y, sh);
    }

    // 先端と石突の丸み
    px(3, 19, "#8c5610"); px(3, 18, "#ffe880");
    px(19, 3, "#ffe880"); px(20, 4, "#8c5610");

    // 結び紐の垂れ
    px(16, 8, "#c93030");

    // 結ばれた二枚の若葉（風にふわり揺れる）
    // 下側の葉
    px(15, 9, "#368f3c");
    px(14, 10, "#5ad152"); px(15, 10, "#368f3c");
    px(13 + leafSway, 11, "#98f06a"); px(14 + leafSway, 11, "#5ad152");
    px(12 + leafSway, 12, "#98f06a"); px(13 + leafSway, 12, "#368f3c");
    px(12 + leafSway, 13, "#267330");
    // 右側の葉
    px(17, 9, "#368f3c");
    px(18, 9 + (leafSway > 0 ? 1 : 0), "#5ad152");
    px(19, 10 + (leafSway > 0 ? 1 : 0), "#98f06a");
    px(18, 10 + (leafSway > 0 ? 1 : 0), "#368f3c");
    px(20, 11, "#5ad152");
    px(19, 11, "#267330");

    // 先端到達時のきらり光粒
    if (f >= 18 && f <= 20) {
      px(18, 2, "#fffbe0");
      px(20, 2, "#fffbe0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bamboo_leaf_bo_staff_8bit;
},
function(){
const owl_ear_tufts_8bit = (() => {
  // ぴんと立つミミズクの羽角　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawTuft(bx, by, dir, tilt, perk) {
    const h = 10 + perk;
    for (let k = 0; k <= h; k++) {
      const t = k / h;
      const cx = bx + dir * (t * (2.6 + tilt));
      const cy = by - k;
      const half = Math.max(0, (1 - t * 0.85) * 2.0);
      const isBar = k === 2 || k === 5 || k === 8;
      for (let dx = -Math.ceil(half); dx <= Math.ceil(half); dx++) {
        if (Math.abs(dx) > half + 0.1) continue;
        let col = "#7a4626";
        if (k >= h - 1) col = "#3b2016";
        else if (isBar && (dx * dir <= 0)) col = "#f5ebd6";
        else if (isBar) col = "#d9c29c";
        else if (dx * dir < -0.5) col = "#b57a4a";
        else if (dx * dir > 0.8) col = "#542e1b";
        px(cx + dx, cy, col);
      }
    }
  }

  function scene(f) {
    // 片方ずつ角度を変えてぴくぴく動く
    let leftTilt = 0, rightTilt = 0;
    let leftPerk = 0, rightPerk = 0;
    if (f >= 2 && f <= 9) {
      const p = Math.sin(((f - 2) / 7) * Math.PI);
      leftTilt = p * 1.5;
      leftPerk = Math.round(p);
    } else if (f >= 12 && f <= 16) {
      const p = Math.sin(((f - 12) / 4) * Math.PI);
      leftTilt = p * 1.1;
    }
    if (f >= 18 && f <= 26) {
      const p = Math.sin(((f - 18) / 8) * Math.PI);
      rightTilt = p * 1.5;
      rightPerk = Math.round(p);
    } else if (f >= 29 && f <= 33) {
      const p = Math.sin(((f - 29) / 4) * Math.PI);
      rightTilt = p * 1.1;
      leftTilt = p * 0.5;
    }

    // 中央のふわふわ眉間クラウン
    for (let x = 7; x <= 16; x++) {
      const dip = Math.abs(x - 11.5) < 2.2 ? 1 : 0;
      px(x, 15 + dip, x % 3 === 0 ? "#f5ebd6" : "#8c5432");
      px(x, 16 + dip, Math.abs(x - 11.5) < 3.5 ? "#d9c29c" : "#6e3e22");
      if (Math.abs(x - 11.5) < 4.5) px(x, 17, "#f5ebd6");
    }
    // 眉の濃茶アクセント
    px(8, 17, "#3b2016"); px(9, 18, "#3b2016"); px(10, 18, "#542e1b");
    px(15, 17, "#3b2016"); px(14, 18, "#3b2016"); px(13, 18, "#542e1b");

    // 左右の羽角（茶と白のまだら模様）
    drawTuft(8, 14, -1, leftTilt, leftPerk);
    drawTuft(15, 14, 1, rightTilt, rightPerk);

    // ふわっと飛び出た白い飾り毛
    px(6, 12, "#fffaf0");
    px(17, 12, "#fffaf0");
    px(11, 14, "#f5ebd6"); px(12, 14, "#f5ebd6");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return owl_ear_tufts_8bit;
},
function(){
const tennis_ball_hopper_wire_8bit = (() => {
  // ボールが詰まったテニス球かご　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function ball(x, y, squash) {
    if (squash) {
      px(x, y + 1, "#d9ff54"); px(x + 1, y + 1, "#efff94"); px(x + 2, y + 1, "#b8e828"); px(x + 3, y + 1, "#90bf1a");
      px(x, y + 2, "#b8e828"); px(x + 1, y + 2, "#f7ffcf"); px(x + 2, y + 2, "#90bf1a"); px(x + 3, y + 2, "#6e9910");
      return;
    }
    px(x + 1, y, "#efff94"); px(x + 2, y, "#c8f238");
    px(x, y + 1, "#d9ff54"); px(x + 1, y + 1, "#f7ffcf"); px(x + 2, y + 1, "#b8e828"); px(x + 3, y + 1, "#82b014");
    px(x, y + 2, "#b8e828"); px(x + 1, y + 2, "#90bf1a"); px(x + 2, y + 2, "#f7ffcf"); px(x + 3, y + 2, "#6e9910");
    px(x + 1, y + 3, "#82b014"); px(x + 2, y + 3, "#6e9910");
  }

  function scene(f) {
    // 銀色の奥フレーム
    for (let x = 5; x <= 18; x++) px(x, 10, "#9aa8b8");
    for (let y = 10; y <= 18; y++) {
      px(4, y, "#8a99ab");
      px(19, y, "#8a99ab");
    }

    // 中に詰まったテニスボール群
    let jostle = 0;
    let jumpY = 0, squash = false;
    if (f <= 12) {
      const t = f / 12;
      jumpY = Math.round(Math.sin(t * Math.PI) * 4.2);
      if (f === 0 || f === 12) { squash = true; jostle = 1; }
    } else if (f >= 14 && f <= 24) {
      const t = (f - 14) / 10;
      jumpY = Math.round(Math.sin(t * Math.PI) * 3.1);
      if (f === 24) { squash = true; jostle = 1; }
    }

    // 下段
    ball(5, 15, false);
    ball(9, 15, false);
    ball(13, 15, false);
    ball(15, 15, false);
    // 中段
    ball(6, 12, false);
    ball(10, 12 + (jostle ? 1 : 0), false);
    ball(14, 12, false);
    // 上段（かご縁の頭出し）
    ball(5, 9, false);
    ball(14, 9, false);

    // 手前の銀色針金フレーム
    for (let x = 4; x <= 19; x++) {
      px(x, 11, x % 2 === 0 ? "#e6f0fa" : "#b8c7d8");
      px(x, 15, "#a4b4c6");
      px(x, 19, "#6d7d91");
    }
    for (let y = 11; y <= 19; y++) {
      px(4, y, "#d4e0ec");
      px(8, y, "#b8c7d8");
      px(12, y, "#a4b4c6");
      px(16, y, "#b8c7d8");
      px(19, y, "#7a8a9e");
    }
    px(4, 11, "#ffffff");
    px(19, 11, "#d4e0ec");

    // 一番上でぽよんと二度跳ねるテニスボール
    ball(10, 7 - jumpY, squash);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return tennis_ball_hopper_wire_8bit;
},
function(){
const roll_sticky_memo_cube_8bit = (() => {
  // 引き出して切るロール付箋箱　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const pull = Math.round((0.5 - 0.5 * Math.cos(t * Math.PI * 2)) * 2.5);
    const flutter = Math.round(Math.sin(t * Math.PI * 4) * 0.9);
    const spin = Math.floor(f / 3) % 4;

    // 白い立方体の付箋ケース上面
    for (let y = 5; y <= 8; y++) {
      const x0 = 7 - (y - 5);
      const x1 = 15 - (y - 5) + 1;
      for (let x = x0; x <= x1; x++) {
        px(x, y, y === 5 ? "#ffffff" : "#edf2f8");
      }
    }
    // 左側面（青灰の濃い影で白を際立たせる）
    for (let y = 9; y <= 17; y++) {
      for (let x = 4; x <= 6; x++) {
        px(x, y, x === 4 ? "#d4dde8" : "#9aa9bd");
      }
    }
    // 正面枠（白）
    for (let y = 9; y <= 17; y++) {
      for (let x = 7; x <= 14; x++) {
        px(x, y, y === 17 ? "#9aa9bd" : y === 9 ? "#f7faff" : "#dce4f0");
      }
    }
    // 右側面（切り口側）
    for (let y = 8; y <= 16; y++) {
      px(15, y, "#b4c2d4");
      px(16, y - 1, "#8c9cb3");
    }

    // 正面窓の中の鮮やかな黄色のロール付箋
    for (let y = 10; y <= 15; y++) {
      for (let x = 8; x <= 13; x++) {
        const edge = y === 10 || y === 15 || x === 8 || x === 13;
        if (edge && (y === 10 || y === 15) && (x === 8 || x === 13)) continue;
        const band = ((y + spin) % 4 === 0);
        let col = band ? "#fff3a0" : "#ffd826";
        if (y === 15) col = "#c9850c";
        else if (x === 13) col = "#e6a412";
        px(x, y, col);
      }
    }
    // ロール中央の白い芯
    px(10, 12, "#fffdf5"); px(11, 12, "#8c9cb3");
    px(10, 13, "#b4c2d4"); px(11, 13, "#fffdf5");

    // 金属のギザギザ切り口
    px(15, 11, "#e8f2fc");
    px(15, 12, "#7c8ca3");
    px(15, 13, "#e8f2fc");
    px(15, 14, "#7c8ca3");

    // 引き出されてふわりと揺れる付箋シート
    const len = 3 + pull;
    for (let i = 0; i < len; i++) {
      const x = 15 + i;
      const drop = i >= 2 ? Math.round((i - 1) * 0.6) + (i === len - 1 ? flutter : 0) : 0;
      px(x, 12 + drop, i === len - 1 ? "#fff4a8" : "#ffe033");
      px(x, 13 + drop, i === len - 1 ? "#ffe033" : "#f5ba18");
      px(x, 14 + drop, "#d99310");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return roll_sticky_memo_cube_8bit;
},
function(){
const silver_wire_spool_8bit = (() => {
  // 銀細工用の細銀線木製ボビン　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if ((dx * dx) / (rx * rx + 0.4) + (dy * dy) / (ry * ry + 0.4) <= 1) {
          fn(cx + dx, cy + dy, dx, dy);
        }
      }
    }
  }

  function scene(f) {
    const t = f / N;
    const shineX = 5 + (t * 10);

    // 下の白木フランジ
    oval(9, 17, 5, 2, (x, y, dx, dy) => {
      px(x, y, dy > 0 ? "#9e7242" : dx < 0 ? "#e8cba0" : "#c79e6a");
    });

    // 整然と巻かれた極細の純銀ワイヤー
    for (let y = 8; y <= 15; y++) {
      const brightRow = y % 2 === 0;
      for (let x = 5; x <= 13; x++) {
        let col = brightRow ? "#c9d6e8" : "#8e9fb5";
        if (x <= 6) col = brightRow ? "#e8f0fc" : "#b5c6dc";
        else if (x >= 12) col = brightRow ? "#6e7f96" : "#4d5b70";
        if (Math.abs(x - shineX + (y - 11) * 0.25) < 0.9) col = "#ffffff";
        px(x, y, col);
      }
    }

    // 上の白木フランジ
    oval(9, 6, 5, 2, (x, y, dx, dy) => {
      if (Math.abs(dx) <= 1 && dy === 0) px(x, y, "#4a3222");
      else if (dy === 2) px(x, y, "#a67b4b");
      else px(x, y, dx < 1 ? "#fae8c8" : "#dec094");
    });

    // 先端からくるりと弧を描く細銀線
    const swing = Math.sin(t * Math.PI * 2) * 0.9;
    const pts = [
      [14, 13], [15, 13], [16, 13], [17, 12],
      [18, 11], [19, 10], [19, 9], [18, 8],
      [17, 8], [16, 9], [16, 10], [17, 11], [18, 12]
    ];
    const sparkIdx = Math.floor(t * pts.length) % pts.length;
    for (let i = 0; i < pts.length; i++) {
      const wx = pts[i][0] + (i >= 5 ? Math.round(swing * 0.6) : 0);
      const wy = pts[i][1] + (i >= 6 ? Math.round(swing) : 0);
      const c = i === sparkIdx || i === (sparkIdx + 1) % pts.length
        ? "#ffffff"
        : i % 2 === 0 ? "#d8e4f5" : "#8fa1b8";
      px(wx, wy, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return silver_wire_spool_8bit;
},
function(){
const faction_reputation_seal_8bit = (() => {
  // 友好度を示す蝋印リボン勲章UI　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const swL = Math.round(Math.sin(t * Math.PI * 2) * 1.1);
    const swR = Math.round(Math.sin(t * Math.PI * 2 + 0.8) * 1.1);

    // 二本の垂れリボン（誇らしげに揺れる）
    for (let j = 0; j < 7; j++) {
      const lx = 7 - Math.floor(j / 3) + (j >= 3 ? swL : 0);
      const rx = 13 + Math.floor(j / 3) + (j >= 3 ? swR : 0);
      const y = 13 + j;
      // 左リボン（燕尾カット）
      if (!(j === 6)) {
        px(lx, y, "#8f1526");
        px(lx + 1, y, "#d92b40");
        px(lx + 2, y, "#e8b84a");
        px(lx + 3, y, "#a61c2e");
      } else {
        px(lx, y, "#a61c2e");
        px(lx + 3, y, "#78101f");
      }
      // 右リボン（燕尾カット）
      if (!(j === 6)) {
        px(rx, y, "#a61c2e");
        px(rx + 1, y, "#e8b84a");
        px(rx + 2, y, "#d92b40");
        px(rx + 3, y, "#78101f");
      } else {
        px(rx, y, "#a61c2e");
        px(rx + 3, y, "#78101f");
      }
    }

    // 深紅の丸い封蝋（少し凹凸ある縁）
    const cx = 11.5, cy = 8.5;
    const shineD = -8 + t * 22;
    for (let y = 3; y <= 14; y++) {
      for (let x = 6; x <= 17; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const bump = ((x + y * 3) % 5 === 0) ? 0.35 : 0;
        if (r > 5.4 + bump) continue;
        let col = "#b81d33";
        if (r > 4.2) col = dx + dy < 0 ? "#e8485c" : "#780f22";
        else if (r > 3.6) col = "#8f1327";
        else col = dx + dy < -1 ? "#cc243b" : "#9e162b";
        // 斜めの光沢が走る
        if (Math.abs((dx + dy * 1.1) - shineD) < 0.9 && r < 5.0) {
          col = r > 4.2 ? "#ffc2cf" : "#ff8599";
        }
        px(x, y, col);
      }
    }

    // 黄金の握手紋
    const gHi = Math.abs(shineD) < 2 ? "#fff8c4" : "#ffe054";
    px(8, 8, "#d99d24"); px(9, 8, gHi); px(10, 8, "#ffe054");
    px(13, 8, "#ffe054"); px(14, 8, gHi); px(15, 8, "#c47f14");
    px(10, 9, "#ffd238"); px(11, 9, gHi); px(12, 9, "#ffd238"); px(13, 9, "#c47f14");
    px(11, 10, "#e6a41c"); px(12, 10, "#b8740e");
    px(11, 7, "#fff3a8"); px(12, 7, "#ffd238");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return faction_reputation_seal_8bit;
},
function(){
const copper_measuring_spoons_8bit = (() => {
  // 輪で束ねた四連の銅製計量スプーン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const t = steps ? i / steps : 0;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function bowl(cx, cy, r, glint) {
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        let col = "#b8502c";
        if (d > r - 0.75) col = dx + dy < 0 ? "#f29a6d" : "#782b15";
        else if (dx <= -0.3 && dy <= -0.3) col = "#632010";
        else if (dx >= 0.4 && dy >= 0.4) col = "#d96b3d";
        if (glint && dx <= 0 && dy <= 0 && d <= r - 0.2) col = "#fff0cc";
        px(cx + dx, cy + dy, col);
      }
    }
    if (glint) {
      px(cx - Math.max(0, rr - 1), cy - Math.max(0, rr - 1), "#ffffff");
    }
  }

  function scene(f) {
    const t = f / N;
    // 扇のように少し広がってから揃う
    const spread = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
    const pivotX = 11.5, pivotY = 4.5;

    // 金属リング
    px(10, 3, "#d4e0ec"); px(11, 3, "#f4f9ff"); px(12, 3, "#d4e0ec"); px(13, 3, "#9aaab8");
    px(10, 4, "#9aaab8"); px(13, 4, "#6f7f91");
    px(11, 5, "#8797a8"); px(12, 5, "#c4d2e0");

    // 4本の大小の赤銅スプーン（左が大きい→右が小さい）
    const specs = [
      { ang: -0.40 - spread * 0.18, len: 12.2, r: 2.6, glintF: [14, 18] },
      { ang: -0.14 - spread * 0.06, len: 11.0, r: 2.1, glintF: [17, 21] },
      { ang: 0.14 + spread * 0.06, len: 9.8, r: 1.7, glintF: [20, 24] },
      { ang: 0.40 + spread * 0.18, len: 8.6, r: 1.3, glintF: [23, 27] }
    ];

    for (let i = 3; i >= 0; i--) {
      const s = specs[i];
      const bx = pivotX + Math.sin(s.ang) * s.len;
      const by = pivotY + Math.cos(s.ang) * s.len;
      const hx = pivotX + Math.sin(s.ang) * 1.4;
      const hy = pivotY + Math.cos(s.ang) * 1.4;
      const glint = f >= s.glintF[0] && f <= s.glintF[1];
      line(hx, hy, bx, by, "#e68557");
      line(hx + 0.6, hy, bx + 0.6, by, "#943b1c");
      bowl(Math.round(bx), Math.round(by), s.r, glint);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return copper_measuring_spoons_8bit;
},
function(){
const floating_hexagon_shelves_8bit = (() => {
  // 蜂の巣状に組んだ六角壁棚　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function hexFrame(cx, cy, glintAng) {
    const pts = [
      [-2, -4], [-1, -4], [0, -4], [1, -4], [2, -4],
      [3, -3], [4, -2], [4, -1], [4, 0], [4, 1], [4, 2], [3, 3],
      [2, 4], [1, 4], [0, 4], [-1, 4], [-2, 4],
      [-3, 3], [-4, 2], [-4, 1], [-4, 0], [-4, -1], [-4, -2], [-3, -3]
    ];
    for (const [dx, dy] of pts) {
      const a = Math.atan2(dy, dx);
      let diff = Math.abs(a - glintAng);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      let col = dy <= -2 ? "#f0c68b" : dy >= 3 ? "#8c572b" : dx < 0 ? "#d99d5e" : "#b0733c";
      if (diff < 0.65) col = "#fff0c2";
      px(cx + dx, cy + dy, col);
    }
    // 棚板の下辺厚み
    for (let dx = -2; dx <= 2; dx++) px(cx + dx, cy + 3, "#c4884c");
  }

  function potPlant(cx, cy, sw, tall) {
    // 小さな素焼き鉢
    px(cx - 1, cy + 2, "#c95f38"); px(cx, cy + 2, "#e38256"); px(cx + 1, cy + 2, "#9c4022");
    px(cx - 1, cy + 1, "#d96d43"); px(cx, cy + 1, "#f09369"); px(cx + 1, cy + 1, "#b04c28");
    // そっと揺れる緑の葉
    px(cx, cy, "#31823b");
    px(cx - 1 + sw, cy - 1, "#5ac754");
    px(cx + 1 + sw, cy - 1, "#44a846");
    if (tall) {
      px(cx + sw, cy - 2, "#87eb6c");
      px(cx + sw, cy - 1, "#6ed962");
    } else {
      px(cx + sw, cy - 1, "#87eb6c");
    }
  }

  function scene(f) {
    const t = f / N;
    const glintAng = -Math.PI + t * Math.PI * 2;
    const sw1 = Math.round(Math.sin(t * Math.PI * 2) * 0.8);
    const sw2 = Math.round(Math.sin(t * Math.PI * 2 + 2.0) * 0.8);

    // 蜂の巣状に連なる三つの六角木製フレーム
    hexFrame(7, 7, glintAng);
    hexFrame(15, 7, glintAng + 0.8);
    hexFrame(11, 14, glintAng + 1.6);

    // 小さな緑の鉢植えたち
    potPlant(7, 7, sw1, true);
    // 右上の棚には小さな丸多肉植物
    px(14, 9, "#e8d2b0"); px(15, 9, "#c9ad85"); px(16, 9, "#a38660");
    px(15, 8, "#47a86b"); px(14 + sw2, 7, "#7be088"); px(16 + sw2, 7, "#58bf72");
    px(15 + sw2, 7, "#a6f59d");
    // 下の棚にも緑の鉢
    potPlant(11, 14, sw2, true);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return floating_hexagon_shelves_8bit;
},
function(){
const cordless_mini_mop_8bit = (() => {
  // 二枚パッドの電動回転モップ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function spinPad(cx, cy, phase, dir) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = (dx * dx) / 16 + (dy * dy) / 7.5;
        if (d > 1) continue;
        const a = Math.atan2(dy * 1.35, dx) + phase * dir;
        const spoke = Math.cos(a * 3);
        let col = "#2578cc";
        if (dy === 2 || d > 0.85) col = "#164d8c";
        else if (spoke > 0.5) col = "#80d4ff";
        else if (spoke > -0.2) col = "#3fa2ed";
        if (Math.hypot(dx, dy) < 1.1) col = "#d9eeff";
        px(cx + dx, cy + dy, col);
      }
    }
  }

  function scene(f) {
    const t = f / N;
    const phase = t * Math.PI * 2;

    // 逆向きに回転する青い二枚のマイクロファイバー円盤
    spinPad(7, 16, phase, 1);
    spinPad(16, 16, phase, -1);

    // 電動モップのハンドル支柱
    for (let y = 5; y <= 9; y++) {
      px(11, y, "#d4e0ec");
      px(12, y, "#8a9bb3");
    }
    // グリップ先端
    px(10, 4, "#4b5a6e"); px(11, 4, "#6c7f96"); px(12, 4, "#3b4657"); px(13, 4, "#3b4657");
    px(11, 3, "#8a9bb3"); px(12, 3, "#54657d");

    // 白い丸型電動ヘッド本体
    for (let y = 10; y <= 14; y++) {
      const rx = y === 10 ? 5 : y === 14 ? 6 : 7;
      for (let x = 11.5 - rx; x <= 11.5 + rx; x++) {
        let col = "#edf3fa";
        if (y === 10) col = "#ffffff";
        else if (y === 13) col = "#b8c7d9";
        else if (y === 14) col = "#8596ad";
        px(x, y, col);
      }
    }
    // 稼働LEDランプ
    const ledOn = f % 12 < 8;
    px(11, 11, ledOn ? "#4cff9b" : "#256e4d");
    px(12, 11, ledOn ? "#b8ffda" : "#256e4d");

    // 回転で弾む光粒
    const s1 = f % 8;
    if (s1 < 5) {
      px(3, 15 - s1, s1 < 2 ? "#ffffff" : "#80e5ff");
      px(20, 15 - s1, s1 < 2 ? "#ffffff" : "#80e5ff");
    }
    const s2 = (f + 4) % 8;
    if (s2 < 4) {
      px(5 + s2, 19, "#a6f0ff");
      px(18 - s2, 19, "#a6f0ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return cordless_mini_mop_8bit;
},
function(){
const covered_wooden_bridge_8bit = (() => {
  // 赤い板壁と屋根の屋根付き木橋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 暗い切妻屋根・赤い板壁・石の橋台
    art(3, 4, [
      "....ggggggggggg...",
      "...gGGGGGGGGGGGg..",
      "..gGdddddddddddGg.",
      ".sGdddddddddddddGs",
      "sGddGGGGGGGGGGGdGs",
      ".wRrRRRRRRRRRRrRw.",
      ".wRrwYRrRrRrYRrRw.",
      ".wRrwYRrRrRrYRrRw.",
      ".wRrRRRRRRRRRRrRw.",
      ".wwwwwwwwwwwwwwww.",
      ".TTbbbbbbbbbbbbTT.",
      "STTbwwwwwwwwwwbTTS",
      "STTbwwwwwwwwwwbTTS",
      "STTbbbbbbbbbbbbTTS",
      ".SSwwwwwwwwwwwwSS."
    ], {
      g: "#5c687a", G: "#444d5c", d: "#2d333d", s: "#75859c",
      w: "#efe6d5",
      R: "#c92c2e", r: "#991b22",
      Y: "#ffe066",
      T: "#858d99", S: "#565d69",
      b: "#2478cc"
    });

    // 小窓が温かく呼吸するように光る
    const glow = Math.sin((f / N) * Math.PI * 2);
    const winCol = glow > 0.35 ? "#fff9c9" : glow > -0.35 ? "#ffe26b" : "#ffbe3b";
    px(7, 10, winCol); px(7, 11, winCol);
    px(14, 10, winCol); px(14, 11, winCol);

    // 橋の下をさらさら流れる澄んだ青い川面
    const flow = Math.floor(f / 2);
    for (let x = 6; x <= 17; x++) {
      const m1 = (x + flow) % 5;
      const m2 = (x + flow + 2) % 6;
      px(x, 15, m1 === 0 ? "#a6e4ff" : m1 === 1 ? "#4daeff" : "#2478cc");
      px(x, 16, m2 === 0 ? "#e6f8ff" : m2 <= 2 ? "#42a4f5" : "#1e63b0");
      px(x, 17, (x + flow + 4) % 5 === 0 ? "#7cd2ff" : "#1a569e");
      px(x, 18, "#164482");
    }
    // 橋脚下の小さな白波
    if (f % 6 < 3) {
      px(6, 15, "#f0fbff");
      px(17, 16, "#f0fbff");
    } else {
      px(6, 16, "#c2edff");
      px(17, 15, "#c2edff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return covered_wooden_bridge_8bit;
}
]);
