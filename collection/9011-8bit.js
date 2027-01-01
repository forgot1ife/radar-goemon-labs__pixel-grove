window.pixelBatch("9011-8bit",[
function(){
const stat_fountain_pen_blue_8bit = (() => {
  // 青い万年筆　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#a6cbf7", h: "#5280d6", b: "#27458f", d: "#142452",
    G: "#fff3a8", g: "#ffd245", o: "#c98614", O: "#7a490c",
    c: "#b3e0ff", i: "#3888f5", I: "#143da3", W: "#fffefd"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  // 右上から左下へ斜めに構えた万年筆（軸・金リング・黄金ペン先）
  const PEN = [
    "..............hL.",
    ".............hLbd",
    "............hLbdd",
    "...........hLbdd.",
    "..........hLbdd..",
    ".........hLbdd...",
    "........hLbdd....",
    ".......GLgOd.....",
    "......GgOOd......",
    ".....hLbdd.......",
    "....hLbdd........",
    "...GLgOd.........",
    "..GGgOO..........",
    ".GGdgO...........",
    ".ggOO............",
    "gOO.............."
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const bob = Math.sin(a) > 0.65 ? -1 : 0;
    const sheenPos = (f / N) * 26 - 3;

    PEN.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 4 + i;
        const y = 4 + j + bob;
        let col = PAL[ch];
        // ペン軸に沿って流れるツヤ光沢
        const diag = i + (15 - j);
        if (Math.abs(diag - sheenPos) < 1.3) {
          if (ch === "h" || ch === "b") col = PAL.L;
          else if (ch === "g") col = PAL.G;
        }
        px(x, y, col);
      }
    });

    // ペン先の中心スリットとブリーザー穴
    px(6, 17 + bob, PAL.d);
    px(5, 18 + bob, PAL.d);

    // ペン先でぷっくり瞬く青いインクの雫
    const dp = f % 48;
    const big = dp >= 10 && dp <= 26;
    const fall = dp >= 22 && dp <= 28 ? 1 : 0;
    px(3, 19 + bob + fall, big ? PAL.c : PAL.i);
    if (big) {
      px(3, 20 + bob + fall, PAL.I);
      px(4, 20 + bob + fall, PAL.i);
    }

    // 金のペン先と軸のきらめき
    if (f >= 10 && f <= 18) {
      const sx = 7, sy = 15 + bob;
      dot(sx, sy, PAL.W);
      if (f >= 12 && f <= 16) {
        dot(sx - 1, sy, PAL.G); dot(sx + 1, sy, PAL.G);
        dot(sx, sy - 1, PAL.G); dot(sx, sy + 1, PAL.G);
      }
    }
    if (f >= 30 && f <= 36) {
      dot(16, 6 + bob, PAL.W);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_fountain_pen_blue_8bit;
},
function(){
const stat_pastel_markers_8bit = (() => {
  // パステルマーカー束　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const MARKERS = [
    { x: 4, hi: "#ffd1e2", mid: "#f78fb5", lo: "#bf4f7c" },
    { x: 8, hi: "#c7ebff", mid: "#7bc6f7", lo: "#3c82ba" },
    { x: 12, hi: "#cef7c6", mid: "#88de83", lo: "#429651" },
    { x: 16, hi: "#fff0a8", mid: "#f7d85e", lo: "#ba8f1a" }
  ];
  const W = "#fffefd", w = "#e1e7f2", g = "#b6c2d9";
  const P0 = "#5a86ab", P1 = "#9ecce6", P2 = "#d9f2ff", P3 = "#f2fbff";
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function draw(f) {
    // 透明ケース背面
    for (let y = 10; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (x === 3 || x === 20 || y === 10) px(x, y, P0);
        else px(x, y, P2);
      }
    }

    // 4本のパステルマーカー（ピンク・水色・黄緑・黄色）
    const hops = [];
    for (let i = 0; i < 4; i++) {
      const t = (f - i * 12 + N) % N;
      const lit = t < 10;
      const hop = lit && t >= 2 && t <= 7 ? -1 : 0;
      hops.push(lit);
      const m = MARKERS[i];
      const top = 5 + hop;
      // キャップ
      for (let y = top; y <= top + 4; y++) {
        px(m.x, y, lit ? W : m.hi);
        px(m.x + 1, y, lit ? m.hi : m.mid);
        px(m.x + 2, y, lit ? m.mid : m.lo);
      }
      // マーカー間の濃い仕切り
      for (let y = top; y <= 18; y++) px(m.x + 3, y, K);
      // 白い軸＋カラー帯（文字なし）
      for (let y = top + 5; y <= 18; y++) {
        if (y === top + 6) {
          px(m.x, y, m.hi); px(m.x + 1, y, m.mid); px(m.x + 2, y, m.lo);
        } else {
          px(m.x, y, W); px(m.x + 1, y, w); px(m.x + 2, y, g);
        }
      }
      // 弾んだキャップの上に小さな星キラッ
      if (lit && t >= 2 && t <= 7) {
        dot(m.x + 1, Math.max(2, top - 2), W);
        if (t >= 3 && t <= 6) {
          dot(m.x, Math.max(2, top - 2), m.hi);
          dot(m.x + 2, Math.max(2, top - 2), m.hi);
        }
      }
    }

    // 透明ケース前面（斜めの白い反射光で透明感を表現）
    for (let y = 13; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (x === 3 || x === 20) {
          px(x, y, x === 3 ? P3 : P0);
        } else if (y === 13) {
          px(x, y, P3);
        } else if (y === 19) {
          px(x, y, P0);
        } else if (y === 14) {
          px(x, y, P1);
        } else {
          const d = x + y;
          if (d === 22 || d === 23 || d === 29) px(x, y, P3);
          else if (d === 24) px(x, y, P2);
        }
      }
    }
    // 仕切りの外側右端を消して綺麗な外枠にする
    for (let y = 4; y <= 9; y++) px(19, y, "");
    for (let y = 10; y <= 19; y++) px(20, y, P0);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_pastel_markers_8bit;
},
function(){
const stat_eraser_sleeve_8bit = (() => {
  // プラスチック消しゴム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    E: "#fffefd", e: "#e1e8f2", g: "#b0bdd4",
    B: "#5fa0fa", b: "#2762c9", d: "#163a82",
    W: "#f5f8fc", w: "#ccd5e6",
    D: "#5a6485", c: "#2b324a", k: "#161926",
    Y: "#fff2a8"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  // 青・白・黒の定番ストライプ紙ケースに包まれた四角い白い消しゴム（文字なし）
  const ERASER = [
    ".EEEEEKBBBBBBBBb.",
    ".EEEEEKBBBBBBBBb.",
    ".EEeeeKWWWWWWWWw.",
    ".EeeegKWWWWWWWWw.",
    ".EeeegKcccccccck.",
    ".eegggKccccccckk.",
    ".gggggKddwwwwkk..",
    "..ggggKkkkkkkk..."
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) > 0.6 ? -1 : 0;
    const shiftX = Math.sin(a) > 0.65 ? 1 : (Math.sin(a) < -0.65 ? -1 : 0);
    const sheen = ((f * 0.6) % 24) - 2;

    ERASER.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 全体を均一に2pxほど傾けずに平行四辺形の角を揃える
        const x = 3 + i + shiftX;
        const y = 8 + j + bob;
        let col = ch === "K" ? K : PAL[ch];
        // 四角い形を保ったまま光の帯が斜めに滑る
        if (Math.abs((i + j * 0.8) - sheen) < 1.1) {
          if (ch === "e" || ch === "g") col = PAL.E;
          else if (ch === "b") col = PAL.B;
          else if (ch === "w") col = PAL.W;
          else if (ch === "c") col = PAL.D;
        }
        px(x, y, col);
      }
    });

    // 白い消しゴム角につやキラッ
    if (f >= 12 && f <= 20) {
      const sx = 5 + shiftX, sy = 9 + bob;
      dot(sx, sy, PAL.E);
      if (f >= 14 && f <= 18) {
        dot(sx - 1, sy, PAL.Y); dot(sx + 1, sy, PAL.Y);
        dot(sx, sy - 1, PAL.Y); dot(sx, sy + 1, PAL.Y);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_eraser_sleeve_8bit;
},
function(){
const stat_clear_ruler_8bit = (() => {
  // 透明な定規　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    W: "#ffffff", L: "#dcf7ff", a: "#a8e3f7", m: "#70c1de", d: "#367fa3",
    t: "#182d4a"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const bob = Math.sin(a) > 0.65 ? -1 : 0;
    const sheen = ((f * 0.65) % 24) - 10;

    // 斜め向き透明プラスチック定規（-40度、文字なし）
    const cx = 11.5, cy = 11.5 + bob;
    const ca = Math.cos(-0.68), sa = Math.sin(-0.68);
    const halfL = 9.3, halfW = 2.6;

    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > halfL || Math.abs(v) > halfW) continue;
        // 右端の丸い吊り下げ穴は透明に抜く
        if (Math.hypot(u - 7.3, v - 0.1) < 1.05) continue;

        let col = v < 0 ? PAL.a : PAL.m;
        if (v < -halfW + 0.9) col = PAL.L;
        else if (v > halfW - 0.85) col = PAL.d;
        // 透明ボディを斜めに滑る光の帯
        const sw = Math.abs((u - v * 0.8) - sheen);
        if (sw < 1.35) col = sw < 0.6 ? PAL.W : PAL.L;
        // 上辺のくっきり黒い目盛り線
        if (u >= -8.3 && u <= 5.2 && v < -0.1) {
          const step = Math.round((u + 8.3) / 1.5);
          const dist = Math.abs((u + 8.3) - step * 1.5);
          if (dist < 0.42) {
            const len = step % 2 === 0 ? 1.85 : 1.05;
            if (v < -halfW + 0.4 + len) col = PAL.t;
          }
        }
        px(x, y, col);
      }
    }

    // 吊り穴のそばできらっと瞬く光
    if (f >= 28 && f <= 36) {
      const sx = 18, sy = 6 + bob;
      dot(sx, sy, PAL.W);
      if (f >= 30 && f <= 34) {
        dot(sx - 1, sy, PAL.L); dot(sx + 1, sy, PAL.L);
        dot(sx, sy - 1, PAL.L); dot(sx, sy + 1, PAL.L);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_clear_ruler_8bit;
},
function(){
const stat_hole_punch_8bit = (() => {
  // 二穴パンチ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#a6ccff", h: "#528feb", b: "#265ec2", d: "#153678",
    W: "#fffefd", s: "#d4dceb", m: "#96a5bf", g: "#5e6b82",
    r: "#33364d", R: "#1d1e2e"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function draw(f) {
    // 10-14: 少し持ち上がる、14-18: パチンと押下、18-22: 保持、22-30: 復帰
    let press = 0;
    if (f >= 10 && f < 14) press = -1;
    else if (f >= 14 && f < 18) press = Math.round((f - 13) * 0.5);
    else if (f >= 18 && f < 22) press = 2;
    else if (f >= 22 && f < 28) press = f < 25 ? 1 : 0;

    const drop = press;

    // 底部ゴムトレイ
    for (let x = 4; x <= 19; x++) {
      px(x, 18, PAL.r);
      px(x, 19, PAL.R);
    }
    // 銀色の金属ベースプレート
    for (let x = 4; x <= 19; x++) {
      px(x, 16, x < 14 ? PAL.W : PAL.s);
      px(x, 17, x < 13 ? PAL.m : PAL.g);
    }
    // 紙差し込み隙間と2本の銀色パンチ刃
    for (let x = 5; x <= 15; x++) px(x, 15, PAL.R);
    for (const dx of [7, 12]) {
      const top = 12 + Math.max(0, press);
      for (let y = top; y <= 15; y++) {
        px(dx, y, PAL.W);
        px(dx + 1, y, PAL.m);
      }
    }
    // 後ろの青い金属ヒンジ部
    for (let y = 12; y <= 15; y++) {
      px(16, y, PAL.b); px(17, y, PAL.b); px(18, y, PAL.d);
    }
    // 銀のヒンジリベット
    px(17, 13, PAL.W);

    // 上部の青いアーチ型ハンドル（左側から支点に向かって傾き押し下がる）
    const ys = [
      [4, 11 + drop, PAL.h], [5, 10 + drop, PAL.L], [6, 9 + drop, PAL.L],
      [7, 9 + drop, PAL.L], [8, 9 + drop, PAL.L], [9, 9 + drop, PAL.h],
      [10, 9 + drop, PAL.h], [11, 10 + drop, PAL.h], [12, 10 + drop, PAL.h],
      [13, 10 + Math.round(drop * 0.6), PAL.b], [14, 11 + Math.round(drop * 0.5), PAL.b],
      [15, 11 + Math.round(drop * 0.4), PAL.b], [16, 12, PAL.b], [17, 12, PAL.d],
      [18, 12, PAL.d]
    ];
    for (const [x, y, c] of ys) {
      px(x, y, c);
      px(x, y + 1, x < 12 ? PAL.b : PAL.d);
      px(x, y + 2, PAL.d);
    }
    // 左ハンドル側面のリベット
    px(8, 11 + drop, PAL.s);

    // パチンと押された瞬間に跳ね上がる小さな白い紙片
    const chads = [
      { st: 18, sx: 7, sy: 14, vx: -3, vy: -8, dur: 18 },
      { st: 19, sx: 13, sy: 14, vx: 2, vy: -9, dur: 18 },
      { st: 20, sx: 10, sy: 14, vx: 0, vy: -7, dur: 16 }
    ];
    for (const c of chads) {
      const t = (f - c.st) / c.dur;
      if (t >= 0 && t < 1) {
        const x = Math.round(c.sx + c.vx * t);
        const y = Math.round(c.sy + c.vy * t + 9 * t * t);
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
          dot(x, y, PAL.W);
          dot(x + 1, y, PAL.s);
        }
      }
    }

    // ハンドルが戻る時のつやキラッ
    if (f >= 23 && f <= 28) dot(6, 8 + drop, PAL.W);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_hole_punch_8bit;
},
function(){
const stat_clipboard_pad_8bit = (() => {
  // クリップボード板　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#e6b07d", w: "#bd7a46", b: "#8a4f29", d: "#592f19",
    W: "#fffefd", p: "#e1e8f5", g: "#adb9cf", l: "#6e82a3",
    S: "#eef3fa", s: "#b8c5db", m: "#707f99",
    G: "#5cf09d", c: "#21a666", Y: "#fff29e"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const curl = Math.sin(a) > 0.35 ? 3 : (Math.sin(a) < -0.5 ? 1 : 2);
    const active = Math.floor(f / 16) % 3;

    // 茶色いボード本体
    for (let y = 5; y <= 20; y++) {
      for (let x = 5; x <= 18; x++) {
        if ((y === 5 || y === 20) && (x === 5 || x === 18)) continue;
        let col = PAL.w;
        if (x === 5 || y === 5) col = PAL.L;
        else if (x === 18 || y === 20) col = PAL.d;
        else if (x > 15 || y > 18) col = PAL.b;
        px(x, y, col);
      }
    }

    // 白いチェックシート（右下角が軽くめくれる・文字なし）
    for (let y = 7; y <= 18; y++) {
      for (let x = 7; x <= 16; x++) {
        const dCorner = (x - (16 - curl)) + (y - (18 - curl));
        if (dCorner > curl) {
          px(x, y, dCorner <= curl + 1 ? PAL.d : PAL.b);
        } else if (x === 7) {
          px(x, y, PAL.W);
        } else if (y === 7) {
          px(x, y, PAL.g);
        } else {
          px(x, y, x + y < 23 ? PAL.W : PAL.p);
        }
      }
    }
    // めくれ上がった白い用紙の角フラップ
    for (let dy = 0; dy <= curl; dy++) {
      for (let dx = 0; dx <= curl; dx++) {
        if (dx + dy <= curl) {
          px(16 - curl + dx, 18 - curl + dy, dx + dy === curl ? PAL.g : PAL.W);
        }
      }
    }

    // 3行のチェック欄（四角いチェック＋横線バー）
    for (let r = 0; r < 3; r++) {
      const ry = 9 + r * 3;
      const lit = r === active;
      px(8, ry, lit ? PAL.G : PAL.c);
      px(8, ry + 1, lit ? PAL.c : PAL.l);
      px(9, ry + 1, lit ? PAL.G : PAL.c);
      for (let x = 11; x <= 14; x++) {
        if (r === 2 && x >= 16 - curl) continue;
        px(x, ry, lit ? PAL.G : PAL.l);
        px(x, ry + 1, PAL.g);
      }
    }

    // 上部の銀色クリップと吊り下げループ
    px(11, 3, PAL.S); px(12, 3, PAL.s);
    px(10, 4, PAL.S); px(13, 4, PAL.m);
    for (let x = 8; x <= 15; x++) {
      px(x, 5, PAL.S);
      px(x, 6, x < 13 ? PAL.s : PAL.m);
    }
    // クリップ左右のリベットと光沢
    px(9, 6, PAL.m); px(14, 6, PAL.m);
    if (f >= 16 && f <= 22) dot(11, 5, f % 2 === 0 ? PAL.W : PAL.Y);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_clipboard_pad_8bit;
},
function(){
const stat_sticky_notes_8bit = (() => {
  // 付箋メモ束　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    W: "#fffde0", L: "#fff29c", Y: "#ffe04d", y: "#edc026",
    a: "#d99d1a", s: "#a36d0e", d: "#7a4d09"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function lerp(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const lift = 3.2 + Math.sin(a) * 1.4;

    // 立体的な付箋ブロック4隅（アイソメ調正方形）
    const TL = [4, 11], TR = [12, 7], BR = [19, 12], BL = [11, 16];
    const H = 4;

    // 左前面の紙の厚み（横シマで束感をくっきり表現）
    for (let i = 0; i <= 20; i++) {
      const p = lerp(TL, BL, i / 20);
      for (let dy = 0; dy <= H; dy++) {
        px(p[0], p[1] + dy, dy === H ? PAL.d : (dy % 2 === 0 ? PAL.y : PAL.s));
      }
    }
    // 右前面の紙の厚み
    for (let i = 0; i <= 20; i++) {
      const p = lerp(BL, BR, i / 20);
      for (let dy = 0; dy <= H; dy++) {
        px(p[0], p[1] + dy, dy === H ? PAL.d : (dy < 1 ? PAL.d : (dy % 2 === 0 ? PAL.a : PAL.d)));
      }
    }
    // めくれた下にある2枚目の黄色い面と落ち影
    for (let iu = 0; iu <= 24; iu++) {
      const u = iu / 24;
      const pA = lerp(TL, TR, u);
      const pB = lerp(BL, BR, u);
      for (let iv = 0; iv <= 24; iv++) {
        const v = iv / 24;
        const p = lerp(pA, pB, v);
        px(p[0], p[1], u > 0.45 ? (u > 0.72 ? PAL.a : PAL.s) : PAL.y);
      }
    }
    // 一番上の1枚が右端からそよ風にひらひらめくれ上がる（輪郭くっきり）
    for (let iu = 0; iu <= 28; iu++) {
      const u = iu / 28;
      const pA = lerp(TL, TR, u);
      const pB = lerp(BL, BR, u);
      const peel = Math.max(0, (u - 0.2) / 0.8);
      const dyCurl = -Math.pow(peel, 1.65) * lift;
      const dxCurl = -Math.pow(peel, 2.0) * 0.55;
      for (let iv = 0; iv <= 24; iv++) {
        const v = iv / 24;
        const p = lerp(pA, pB, v);
        let col = PAL.Y;
        if (u < 0.2) col = PAL.a;
        else if (peel > 0.85) col = PAL.L;
        else if (peel > 0.45) col = PAL.Y;
        px(p[0] + dxCurl, p[1] + dyCurl, col);
      }
    }
    // めくれた右手前の縁を濃い線で引き締めて束との立体差を出す
    for (let iu = 10; iu <= 28; iu++) {
      const u = iu / 28;
      const pB = lerp(BL, BR, u);
      const peel = Math.max(0, (u - 0.2) / 0.8);
      const dyCurl = -Math.pow(peel, 1.65) * lift;
      const dxCurl = -Math.pow(peel, 2.0) * 0.55;
      px(pB[0] + dxCurl, pB[1] + dyCurl + 1, PAL.d);
    }

    // めくれた右端のきらめき
    if (f >= 8 && f <= 16) dot(19, Math.round(9 - (lift - 3.2) * 0.5), PAL.W);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_sticky_notes_8bit;
},
function(){
const stat_paper_clip_8bit = (() => {
  // ゼムクリップ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    W: "#fffefd", c: "#a8d8ff", L: "#dbe5f5", m: "#9db0cc", d: "#5e7294"
  };
  let buf, post;

  // 二重ループの針金座標を順番に並べ、白い光がぐるりと走る
  const PATH = [
    // 内側左ステム（上へ）
    [9, 14], [9, 13], [9, 12], [9, 11], [9, 10], [9, 9], [9, 8], [9, 7],
    // 内側上アーチ
    [10, 6], [11, 6], [12, 6],
    // 内側右ステム（下へ）
    [13, 7], [13, 8], [13, 9], [13, 10], [13, 11], [13, 12], [13, 13], [13, 14], [13, 15], [13, 16], [13, 17],
    // 下部外アーチ
    [12, 18], [11, 19], [10, 19], [9, 19], [8, 19], [7, 19], [6, 18],
    // 外側左ステム（上へ）
    [5, 17], [5, 16], [5, 15], [5, 14], [5, 13], [5, 12], [5, 11], [5, 10], [5, 9], [5, 8], [5, 7], [5, 6], [5, 5],
    // 上部外アーチ
    [6, 4], [7, 3], [8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 3], [16, 4],
    // 外側右ステム（下へ）
    [17, 5], [17, 6], [17, 7], [17, 8], [17, 9], [17, 10], [17, 11], [17, 12], [17, 13], [17, 14], [17, 15]
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const bob = Math.sin(a) > 0.65 ? -1 : 0;
    const len = PATH.length;
    const head1 = (f / N) * len;
    const head2 = (head1 + len * 0.5) % len;

    for (let i = 0; i < len; i++) {
      const [x, y] = PATH[i];
      // 左・上側は明るく、右・下側は落ち着いた金属陰影
      let col = x <= 9 || y <= 5 ? PAL.L : (x >= 16 || y >= 18 ? PAL.d : PAL.m);
      const d1 = Math.min(Math.abs(i - head1), len - Math.abs(i - head1));
      const d2 = Math.min(Math.abs(i - head2), len - Math.abs(i - head2));
      if (d1 < 2.2 || d2 < 1.5) col = PAL.W;
      else if (d1 < 4.5 || d2 < 3.0) col = PAL.c;
      px(x, y + bob, col);
    }

    // 右上・左下のカーブできらめく小さな光
    if (f >= 28 && f <= 35) {
      const sx = 15, sy = 3 + bob;
      dot(sx, sy, PAL.W);
      if (f >= 30 && f <= 33) {
        dot(sx - 1, sy, PAL.c); dot(sx + 1, sy, PAL.c);
      }
    }
    if (f >= 8 && f <= 14) {
      dot(7, 19 + bob, PAL.W);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_paper_clip_8bit;
},
function(){
const stat_highlighter_yellow_8bit = (() => {
  // 黄色い蛍光ペン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    W: "#fffefd", L: "#ffffb8", Y: "#fff238", y: "#d9c418", o: "#a3910d",
    n: "#ebff2e", N: "#b0c710",
    d: "#505a75", c: "#2e344a", k: "#1a1e2e"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  const PEN = [
    "..........ddk",
    ".........kcdk",
    "........LYyck",
    ".......LYyyo.",
    "......LWWyo..",
    ".....LWWyo...",
    "....LYyyo....",
    "...LYyyo.....",
    "..ddkco......",
    ".cckk........",
    "nnN..........",
    "nN..........."
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const glide = Math.round(Math.sin(a) * 1.4);
    const strokeEnd = 10 + Math.round((0.5 + 0.5 * Math.sin(a - 0.2)) * 9);
    const sheen = ((f * 0.55) % 24) - 2;

    // ペン先の下に浮かぶ明るいネオンイエローの蛍光ライン（文字なし）
    for (let x = 4; x <= strokeEnd; x++) {
      const lit = Math.abs(x - sheen) < 1.8;
      px(x, 18, lit ? PAL.W : PAL.L);
      px(x, 19, lit ? PAL.L : PAL.Y);
    }

    // 斜めの太い蛍光ペン本体（文字なし・平たいペン先が線へ自然に接続）
    PEN.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let col = PAL[ch];
        if (Math.abs((i + (11 - j)) - sheen) < 1.1 && (ch === "Y" || ch === "y")) {
          col = PAL.L;
        }
        px(6 + i + glide, 5 + j, col);
      }
    });

    // 平たいペン先付近のきらめき
    if (f >= 4 && f <= 12) {
      const sx = 6 + glide, sy = 14;
      dot(sx, sy, PAL.W);
      if (f >= 6 && f <= 10) {
        dot(sx - 1, sy, PAL.L); dot(sx + 1, sy, PAL.L);
        dot(sx, sy - 1, PAL.L); dot(sx, sy + 1, PAL.L);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_highlighter_yellow_8bit;
},
function(){
const stat_pencil_sharpener_8bit = (() => {
  // 手動鉛筆削り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    p: "#ff8578", r: "#e03e44", d: "#ab1f30", D: "#701423",
    W: "#fffefd", s: "#d8e1f0", m: "#9aaac4", g: "#5e6d87",
    G: "#e3f5ff", a: "#a8d8f2", b: "#5e98bd",
    w: "#e0a96b", t: "#9e6833", f: "#262838"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function drawArm(ang, isFront) {
    const z = Math.cos(ang);
    if (isFront ? z < 0 : z >= 0) return;
    const hx = 15, hy = 9;
    const kx = Math.round(hx + 1 + z * 1.4);
    const ky = Math.round(hy + Math.sin(ang) * 4.2);
    // 銀色ハンドルアーム
    const steps = Math.max(1, Math.max(Math.abs(kx - hx), Math.abs(ky - hy)));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(hx + (kx - hx) * i / steps);
      const y = Math.round(hy + (ky - hy) * i / steps);
      px(x, y, i === steps ? PAL.W : PAL.s);
    }
    // 赤いつまみ
    px(kx + 1, ky, PAL.p);
    px(kx + 2, ky, PAL.r);
    px(kx + 1, ky + 1, PAL.d);
  }

  function draw(f) {
    // 48コマで2回転する軽快なハンドル
    const ang = (f / 24) * Math.PI * 2;
    const jig = Math.sin(ang * 2) > 0.5 ? -1 : 0;

    // 後ろ側を回る時の銀ハンドル
    drawArm(ang, false);

    // 底部ゴム脚
    px(5, 19, PAL.f); px(6, 19, PAL.f);
    px(12, 19, PAL.f); px(13, 19, PAL.f);

    // 透明な削りかす受けボックス
    for (let y = 13; y <= 18; y++) {
      for (let x = 5; x <= 14; x++) {
        if (x === 5 || y === 13) px(x, y, PAL.G);
        else if (x === 14 || y === 18) px(x, y, PAL.b);
        else if (x >= 12) px(x, y, PAL.b);
        else px(x, y, PAL.a);
      }
    }
    // 中に見える木くず（少し揺れる）
    px(7, 17, PAL.w); px(8, 16 + jig, PAL.w); px(9, 17, PAL.t);
    px(10, 16, PAL.w); px(11, 17, PAL.t);
    // ガラスケースの斜め光沢
    px(6, 14, PAL.W); px(7, 15, PAL.G);

    // 赤いレトロ本体ハウジング
    const BODY = [
      "..pppppdd..",
      ".pprrrrrdd.",
      "pprssssrdDd",
      "prsWffgsdDd",
      "prsffffsdDd",
      "prrmffgsdDd",
      "pprmmmmrdDd",
      "prrrrrrrdDd",
      "dddddddddDD"
    ];
    BODY.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(4 + i, 4 + j, PAL[row[i]]);
    });
    // 上部の銀色トリムと中央の光沢
    px(7, 4, PAL.s); px(8, 4, PAL.W); px(9, 4, PAL.s);

    // 前側を回る時の銀ハンドル
    const save = buf.slice();
    buf = new Array(S * S).fill("");
    drawArm(ang, true);
    const armOut = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) armOut[i] = K;
      }
    }
    buf = save;

    // まず本体に外枠を付けてから手前のハンドルを重ねる
    const baseOut = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) baseOut[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (armOut[i]) baseOut[i] = armOut[i];
    }
    buf = baseOut;

    // 赤いボディ角のきらめき
    if (f % 24 >= 10 && f % 24 <= 15) dot(6, 5, PAL.W);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return stat_pencil_sharpener_8bit;
}
]);
