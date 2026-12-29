window.pixelBatch("7281-8bit",[
function(){
const dried_indigo_seed_pod_8bit = (() => {
  // 藍の種が詰まった乾いた小房束　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211428";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a8648f", M: "#784478", D: "#4c2c58", k: "#1d1024",
    T: "#d8a866", t: "#a6743c", b: "#6e4620",
    R: "#5e3c68", y: "#f4d8ff"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(rows, x, y, dx = 0) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      const off = j < 4 ? dx : j < 7 ? Math.round(dx * 0.5) : 0;
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i + off, y + j, P[ch]);
      }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const podsTop = [
    ".....LML..LML...",
    ".LM.LMDM.LMDM.LM",
    "LMDM.LkD..DkL.MD",
    "MDkD.LMD..DML.Dk",
    "DMDM.MDM..MDM.MD",
    ".LMD.DkM..MkD.DM",
    ".DMD.MDM..MDM.D.",
    "..DM.LMD..DMLM..",
    "..DD.MDM..MDMD..",
    "...D.DkD..DkD..."
  ];
  const tieBase = [
    "..RR.TTTTt.RR.",
    "...R.tbbbt.R..",
    ".....TTTTt....",
    "....tTbTbTt...",
    "...tbTbtbTbt..",
    "...tbTbtbTbt.."
  ];

  function scene(f) {
    // 穂先がさらさらと左右に穏やかに揺れる
    const sway = Math.round(Math.sin(f / N * Math.PI * 2) * 1.0);
    paint(podsTop, 4, 4, sway);
    paint(tieBase, 5, 14, 0);

    // 房から覗く黒い種粒ときらりとした光沢
    const glint = Math.floor(f / 8) % 6;
    const spots = [
      [6 + sway, 7], [10 + sway, 6], [13 + sway, 6],
      [17 + sway, 7], [10, 10], [14, 10]
    ];
    for (let i = 0; i < spots.length; i++) {
      const [sx, sy] = spots[i];
      px(sx, sy, P.k);
      if (i === glint) px(sx, sy - 1, P.y);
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
return dried_indigo_seed_pod_8bit;
},
function(){
const acupressure_hand_roller_8bit = (() => {
  // 手のひらをほぐす突起ローラー　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1b2038";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a8e0ff", B: "#4aa0f0", M: "#266cc4", D: "#163e84",
    S: "#dce8f6", s: "#94aac8", d: "#506482",
    W: "#ebb47a", w: "#be7e44", b: "#7d4822", h: "#ffe0b2"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f / N * Math.PI * 2;
    const cx = 14, cy = 9;

    // 回転する青い突起ローラー輪
    for (let y = 4; y <= 14; y++) {
      for (let x = 9; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const bump = Math.cos(ang * 8 - a) * 0.75;
        if (r <= 4.35 + bump) {
          let col = P.B;
          if (dx + dy > 2.2) col = P.D;
          else if (dx + dy > 0.2) col = P.M;
          else if (dx + dy < -2.6) col = P.L;
          px(x, y, col);
        }
      }
    }

    // 内側のくるくる回る突起ハイライト
    for (let k = 0; k < 4; k++) {
      const ang = a + k * Math.PI / 2;
      const hx = cx + Math.round(Math.cos(ang) * 2.4);
      const hy = cy + Math.round(Math.sin(ang) * 2.4);
      px(hx, hy, Math.sin(ang) < 0 ? P.L : P.D);
    }

    // 軸と金属の曲がりアーム
    line(14, 9, 12, 12, P.d);
    line(13, 9, 11, 12, P.S);
    line(11, 12, 9, 14, P.s);
    px(14, 9, P.S);
    px(11, 11, P.S); px(12, 12, P.s);

    // 木製の持ち手（左下へ斜めに伸びる）
    const hRows = [
      "......Ww",
      ".....WWb",
      "....WWwb",
      "...WWwb.",
      "..WWwb..",
      ".WWwb...",
      "WWwb....",
      ".wb....."
    ];
    for (let j = 0; j < hRows.length; j++) {
      for (let i = 0; i < hRows[j].length; i++) {
        const ch = hRows[j][i];
        if (ch !== ".") px(3 + i, 13 + j, P[ch]);
      }
    }
    // 木柄のハイライト
    px(5, 18, P.h);
    // 回転を示す控えめな水色きらり
    if (f % 6 < 3) px(19, 5, P.L);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return acupressure_hand_roller_8bit;
},
function(){
const star_anise_branch_pod_8bit = (() => {
  // 八角形の実が成るトウシキミの枝　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22161a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#74c25c", G: "#3e8f40", g: "#22582c",
    B: "#7d4b2c", b: "#4e2a18",
    L: "#f29a4e", A: "#ba5628", a: "#7c3018", d: "#3a140b",
    s: "#f7c276"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const starBig = [
    "...LA....",
    ".LaLALAa.",
    ".ALAdALA.",
    "LAdAsAdAL",
    "aLAsdsALa",
    ".ALAdALA.",
    ".LaAaAaL.",
    "...aAa..."
  ];
  const starSmall = [
    "..LA..",
    "LAdAL.",
    "aAsAa.",
    "LAdAL.",
    "..aa.."
  ];
  const leafTop = [
    "...hh",
    "..hGG",
    ".hGGg",
    "hGGgg",
    "gGgg."
  ];
  const leafLeft = [
    "hh...",
    "GGh..",
    "gGGh.",
    ".gGGg",
    "..ggg"
  ];
  const leafLow = [
    "hGG..",
    "GGGh.",
    ".gGGg",
    "..gGg",
    "...gg"
  ];

  function scene(f) {
    // 枝が穏やかにそよぐ
    const sway = Math.round(Math.sin(f / N * Math.PI * 2) * 0.7);
    const dy = (f >= 12 && f <= 26) ? 1 : 0;

    // 3枚の艶やかな深緑の葉
    paint(leafTop, 11 + sway, 3);
    paint(leafLeft, 3 + sway, 6 + dy);
    paint(leafLow, 15, 14);

    // 小枝（左上から右下へ）
    line(6 + sway, 5, 16, 15, P.B);
    line(6 + sway, 6, 16, 16, P.b);

    // 小さな八角の実（右上）
    paint(starSmall, 13 + sway, 7);
    // 大きな八角の実（中央左下）
    paint(starBig, 5, 11 + dy);

    // 種の艶やかなきらめき
    const ph = f % 24;
    if (ph >= 4 && ph <= 10) px(9, 15 + dy, P.s);
    if (ph >= 14 && ph <= 20) px(15 + sway, 9, P.s);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return star_anise_branch_pod_8bit;
},
function(){
const wireless_tally_light_8bit = (() => {
  // カメラ上の赤緑タリーランプ機器　12fps・45コマ
  const S = 24, N = 45;
  const K = "#161a28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#4e5c78", b: "#323d52", d: "#202738", h: "#788aa8",
    M: "#dce6f4", m: "#96a8c2", s: "#586882",
    W: "#fff8f6"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function mix(a, b, t) {
    const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
    const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
    const r = Math.round(ar + (br - ar) * t);
    const gg = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return "#" + ((1 << 24) | (r << 16) | (gg << 8) | bl).toString(16).slice(1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const body = [
    ".........hh..",
    ".........bb..",
    ".hhhhhhhhhB..",
    "hBBBBBBBBBBd.",
    "hBddddddddBdd",
    "hBd......dBdd",
    "hBd......dBdd",
    "hBd......dBdd",
    "hBd......dBdd",
    "hBddddddddBdd",
    ".bbbbbbbbbbd.",
    "..dmmmmmmmd..",
    "...sMMMMMs...",
    "..mMMMMMMMm.."
  ];

  function scene(f) {
    // 赤から緑へ滑らかに切り替わる波形
    const u = 0.5 - 0.5 * Math.cos(f / N * Math.PI * 2);
    const t = u < 0.28 ? 0 : u > 0.72 ? 1 : (u - 0.28) / 0.44;
    const edge = mix(0xa81628, 0x0e783a, t);
    const mid = mix(0xff3b3b, 0x22dc68, t);
    const bright = mix(0xffa094, 0x9cffbc, t);
    const core = mix(0xffdad4, 0xe0ffea, t);

    paint(body, 5, 4);
    // ホットシュー底部の金属ツヤ
    px(10, 18, P.s); px(11, 18, P.M); px(12, 18, P.M); px(13, 18, P.s);
    px(8, 19, P.m); px(9, 19, P.M); px(10, 19, P.M);
    px(11, 19, P.M); px(12, 19, P.M); px(13, 19, P.m); px(14, 19, P.s);

    // ランプ正面レンズ（6x4の大きな立体発光）
    for (let y = 9; y <= 12; y++) {
      for (let x = 8; x <= 13; x++) {
        const isEdge = (x === 8 || x === 13 || y === 9 || y === 12);
        px(x, y, isEdge ? edge : mid);
      }
    }
    px(9, 10, bright); px(10, 10, bright); px(11, 10, mid); px(12, 10, mid);
    px(9, 11, mid); px(10, 11, bright); px(11, 11, bright); px(12, 11, mid);
    if (f % 15 < 10) px(10, 10, core);

    // 側面を点滅する小さな電波・点灯サイン
    const pulse = Math.sin(f / N * Math.PI * 6);
    if (pulse > -0.2) {
      dot(3, 9, mid); dot(3, 12, mid);
      dot(19, 9, mid); dot(19, 12, mid);
      if (pulse > 0.45) {
        dot(3, 10, edge); dot(3, 11, bright);
        dot(19, 10, edge); dot(19, 11, bright);
      }
    }
    // 右上アンテナ先の小さな送信ドット
    if (f % 15 < 7) dot(16, 3, bright);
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
return wireless_tally_light_8bit;
},
function(){
const sand_pendulum_trace_8bit = (() => {
  // 砂に模様を描く振り子遊び　12fps・48コマ
  const S = 24, N = 48;
  const K = "#25171c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    G: "#f7ce56", g: "#c48d1e", d: "#8a5a12", h: "#fff0b0",
    W: "#c48244", w: "#8e5226", b: "#583016",
    s: "#f4e6cc", S: "#d4bb94", r: "#a8875a",
    k: "#e2be84", y: "#fff9db"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f / N * Math.PI * 2;
    const ox = Math.sin(a) * 2.2;
    const oy = Math.sin(a * 2) * 0.7;
    const cx = Math.round(11.5 + ox);
    const cy = Math.round(10 + oy);

    // 丸い木製サンドトレイと砂の面
    for (let y = 14; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = (x - 11.5) / 7.5;
        const dy = (y - 16) / 2.6;
        if (dx * dx + dy * dy <= 1.0) {
          px(x, y, P.s);
          if (y === 16 && (x + (Math.floor(f / 6) % 2)) % 3 === 0) px(x, y, P.S);
        }
      }
    }
    // 砂紋（幾何学模様がきらめく）
    const tx = Math.round(11.5 + Math.sin(a - 0.5) * 3.0);
    const ty = Math.round(16 + Math.sin(a * 2 - 0.5) * 0.8);
    px(8, 16, P.r); px(10, 15, P.r); px(13, 15, P.r); px(15, 16, P.r);
    px(9, 17, P.S); px(12, 17, P.r); px(14, 17, P.S);
    px(tx, ty, P.y);

    // 木製トレイの外縁リム
    for (let x = 5; x <= 18; x++) {
      const y = (x >= 7 && x <= 16) ? 19 : 18;
      px(x, y, P.w);
      px(x, y - 1, (x < 10) ? P.W : P.w);
    }
    px(4, 17, P.W); px(19, 17, P.b);

    // 木製三脚の奥脚（中央に明るい抜けを作って振り子カップを引き立てる）
    line(10, 5, 4, 16, P.W);
    line(13, 5, 19, 16, P.w);
    px(4, 16, P.b); px(19, 16, P.b);

    // 上部の真鍮リングキャップ
    px(10, 3, P.G); px(11, 3, P.h); px(12, 3, P.G); px(13, 3, P.g);
    px(10, 4, P.g); px(11, 4, P.G); px(12, 4, P.g); px(13, 4, P.d);

    // 吊り紐と真鍮の円錐カップ（楕円軌道で揺れる）
    line(11, 5, cx, cy - 2, P.b);
    px(cx - 1, cy - 2, P.h); px(cx, cy - 2, P.G); px(cx + 1, cy - 2, P.g);
    px(cx - 1, cy - 1, P.G); px(cx, cy - 1, P.h); px(cx + 1, cy - 1, P.g);
    px(cx, cy, P.G); px(cx, cy + 1, P.d);

    // 落ちる砂粒
    const dropY = cy + 2 + (f % 4);
    if (dropY <= 16) px(cx, dropY, P.k);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return sand_pendulum_trace_8bit;
},
function(){
const forest_log_skidder_8bit = (() => {
  // 丸太を運ぶ黄色い林業作業重機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d1b24";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    Y: "#ffd862", y: "#f0b422", o: "#be7e12",
    C: "#96d8fa", c: "#4886bc",
    T: "#4c566a", t: "#2c3342", d: "#1a1e28",
    M: "#b8c6d8", m: "#72829c",
    L: "#c4844a", l: "#8c5228", b: "#542e16", e: "#e4be86",
    s: "#dce6f4", g: "#8ea0ba"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
    }
  }
  function drawWheel(cx, cy, rot) {
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) === 2 && Math.abs(j) === 2) continue;
        const edge = (Math.abs(i) === 2 || Math.abs(j) === 2);
        let col = edge ? P.t : P.T;
        if (edge && ((i + j + rot) & 1) === 0) col = P.d;
        px(cx + i, cy + j, col);
      }
    }
    px(cx, cy, P.y);
    px(cx + (rot % 2 === 0 ? 1 : 0), cy - (rot % 2), P.Y);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const chassis = [
    "...M.YYYYY...",
    "...m.YCccY...",
    "...m.YCccY...",
    ".YYYYYYYYYYm.",
    "YYyyyyyyyyomm",
    "yyooooooommm.",
    "oo......m...."
  ];

  function scene(f) {
    const chug = (Math.floor(f / 6) % 2 === 0) ? 0 : 1;
    const rot = Math.floor(f / 3) % 4;
    const logBob = (Math.floor(f / 8) % 2 === 0) ? 0 : -1;

    // 排気煙が小さく昇る（明るい背景でも読める青灰フチ）
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % N) / N;
      const sx = 6 - Math.round(p * 3);
      const sy = 5 - Math.round(p * 3);
      if (sy >= 2 && sx >= 2) {
        dot(sx, sy, p < 0.55 ? P.g : P.m);
        if (p < 0.6) dot(sx + 1, sy, P.s);
      }
    }

    // 黄色い重機ボディ
    paint(chassis, 3, 7 + chug);

    // 丸太掴みアーム（右側）
    px(15, 11 + chug, P.M);
    px(16, 11 + chug, P.m);
    px(17, 12 + chug, P.m);
    px(18, 13 + logBob, P.o);
    px(18, 14 + logBob, P.m);

    // 運ぶ丸太の切り口
    const ly = 15 + logBob;
    px(17, ly, P.L); px(18, ly, P.L); px(19, ly, P.l);
    px(17, ly + 1, P.l); px(18, ly + 1, P.e); px(19, ly + 1, P.L);
    px(17, ly + 2, P.b); px(18, ly + 2, P.l); px(19, ly + 2, P.b);
    px(20, ly + 1, P.l); px(20, ly + 2, P.b);

    // 大きなブロックタイヤ2本
    drawWheel(7, 17, rot);
    drawWheel(13, 17, rot + 1);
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
return forest_log_skidder_8bit;
},
function(){
const snow_depth_measure_pole_8bit = (() => {
  // 雪の深さを測る赤白の積雪標柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#293554";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#e63232", r: "#b01824", h: "#ff867c",
    W: "#f6faff", w: "#c8dcf2", b: "#7ea4cf",
    M: "#98acc6", m: "#5d728e",
    f: "#4490d4", c: "#d4f0ff"
  };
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 縦の赤白目盛り柱
    for (let y = 3; y <= 15; y++) {
      const stripe = Math.floor((y - 3) / 2) % 2 === 0;
      px(10, y, stripe ? P.h : P.W);
      px(11, y, stripe ? P.R : P.W);
      px(12, y, stripe ? P.r : P.w);
    }
    // 目盛り横線アクセント
    px(12, 5, P.m); px(12, 9, P.m); px(12, 13, P.m);

    // 上部右側の小さな標示プレート（赤白くっきり整理）
    const flagBob = (f % 24 < 12) ? 0 : 1;
    px(13, 5, P.M); px(14, 5, P.W); px(15, 5, P.R); px(16, 5, P.r);
    px(13, 6, P.m); px(14, 6, P.w); px(15, 6, P.R); px(16, 6, P.r);
    if (flagBob) px(16, 7, P.R);

    // 根元のふっくらした白雪だまり
    const mound = [
      "...WWWWWW...",
      ".WWWWWWWWWw.",
      "WWWWWWwwwwww",
      "Wwwwwbbbbbbw",
      ".bbbbbbbbbb."
    ];
    for (let j = 0; j < mound.length; j++) {
      for (let i = 0; i < mound[j].length; i++) {
        const ch = mound[j][i];
        if (ch !== ".") px(5 + i, 15 + j, P[ch]);
      }
    }
    // 柱の根元に積もった雪のハイライト
    px(10, 15, P.W); px(11, 15, P.W);

    // ひらひら舞い落ちる小さな雪粒（明るい背景でくっきり読める青縁色）
    const flakes = [
      { bx: 4, ph: 0, sp: 1 },
      { bx: 7, ph: 18, sp: 1 },
      { bx: 17, ph: 9, sp: 1 },
      { bx: 20, ph: 30, sp: 1 }
    ];
    for (const fl of flakes) {
      const p = ((f * fl.sp + fl.ph) % N) / N;
      const fx = fl.bx + Math.round(Math.sin(p * Math.PI * 2) * 1.0);
      const fy = 2 + Math.round(p * 14);
      if (fy <= 16 && fx >= 2 && fx <= 21) {
        dot(fx, fy, P.f);
        if (p > 0.15 && p < 0.85 && fy - 1 >= 2) dot(fx, fy - 1, P.W);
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
return snow_depth_measure_pole_8bit;
},
function(){
const paper_fastener_brads_8bit = (() => {
  // 割りピンが詰まった小さな丸缶　12fps・27コマ
  const S = 24, N = 27;
  const K = "#242230";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    M: "#dce6f4", m: "#96a8c2", s: "#5a6b84",
    G: "#ffd65c", g: "#d89a22", d: "#8c5c12", h: "#fff2b8",
    c: "#785a3c"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const tin = [
    "..MMMMMM..",
    ".MccGGccM.",
    "mcGgdGgcsm",
    "mMcccccMm.",
    ".mMMMMms..",
    "..sssss..."
  ];

  function scene(f) {
    // 割りピンの二股の脚がぱっと開いて閉じる
    const open = Math.max(0, Math.sin(f / N * Math.PI * 2));
    const spread = Math.round(open * 2.5);

    // 左上の透明窓付きブリキ丸缶（ピンと離して見やすく）
    paint(tin, 2, 4);
    if (f % 9 < 5) px(5, 6, P.h);

    // 下中央の黄金色の割りピン（縦）
    const bx = 9, by = 13;
    // 二股の脚
    line(bx, by + 2, bx - spread, 20, P.g);
    line(bx + 1, by + 2, bx + 1 + spread, 20, P.d);
    if (spread > 0) {
      px(bx - spread, 20, P.G);
      px(bx + 1 + spread, 20, P.g);
    }
    // 丸いピン頭
    px(bx, by, P.h); px(bx + 1, by, P.G);
    px(bx - 1, by + 1, P.G); px(bx, by + 1, P.G); px(bx + 1, by + 1, P.g); px(bx + 2, by + 1, P.d);
    px(bx, by + 2, P.g); px(bx + 1, by + 2, P.d);

    // 右上の黄金色の割りピン（横向き）
    const rx = 15, ry = 8;
    const rsp = Math.round(Math.max(0, Math.sin((f + 4) / N * Math.PI * 2)) * 2.1);
    line(rx + 2, ry, 20, ry - rsp, P.G);
    line(rx + 2, ry + 1, 20, ry + 1 + rsp, P.d);
    px(rx, ry - 1, P.h); px(rx + 1, ry - 1, P.G);
    px(rx - 1, ry, P.G); px(rx, ry, P.h); px(rx + 1, ry, P.G); px(rx + 2, ry, P.g);
    px(rx, ry + 1, P.g); px(rx + 1, ry + 1, P.d); px(rx + 2, ry + 1, P.d);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return paper_fastener_brads_8bit;
},
function(){
const wooden_jar_opener_wrench_8bit = (() => {
  // 固い瓶蓋を開ける木製オープナー　12fps・44コマ
  const S = 24, N = 44;
  const K = "#281918";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#f2c682", W: "#d4924e", w: "#a66830", b: "#6a3c1a",
    M: "#e6eef8", m: "#9db0c8", d: "#546680",
    s: "#ffde7a"
  };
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function thickLine(x0, y0, x1, y1, c1, c2) {
    line(x0, y0, x1, y1, c1);
    line(x0, y0 + 1, x1, y1 + 1, c2);
    line(x0 + 1, y0 + 1, x1 + 1, y1 + 1, c2);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // くるりと回すように左右へ小さく傾いて力を込める
    const rock = Math.sin(f / N * Math.PI * 2);
    const dx = Math.round(rock * 1.1);
    const dy = Math.round(-rock * 0.7);

    // 把手の先（左下）から中央分岐まで
    thickLine(4, 17, 9, 13, P.L, P.W);
    line(5, 19, 10, 15, P.w);
    px(4, 18, P.W); px(5, 18, P.b); // 紐掛け穴
    px(6, 17, P.L);

    // V字の顎（上の腕）
    const tx1 = 13 + dx, ty1 = 4 + dy;
    thickLine(9, 12, tx1, ty1, P.L, P.W);
    line(10, 13, tx1 + 1, ty1 + 1, P.w);
    // 上顎の内側ギザ刃（明るくくっきりした金属歯）
    for (let k = 1; k <= 4; k++) {
      const mx = Math.round(9 + (tx1 - 9) * k / 5) + 1;
      const my = Math.round(12 + (ty1 - 12) * k / 5) + 1;
      px(mx, my, (k & 1) ? P.M : P.d);
      px(mx - 1, my, P.m);
    }

    // V字の顎（下の腕）
    const tx2 = 19 + dx, ty2 = 10 + dy;
    thickLine(10, 14, tx2, ty2, P.W, P.w);
    line(11, 15, tx2, ty2 + 1, P.b);
    // 下顎の内側ギザ刃
    for (let k = 1; k <= 4; k++) {
      const mx = Math.round(10 + (tx2 - 10) * k / 5);
      const my = Math.round(14 + (ty2 - 14) * k / 5) - 1;
      px(mx, my, (k & 1) ? P.M : P.d);
      px(mx, my + 1, P.m);
    }

    // 力を込めたときの小さな回転キラリサイン
    if (rock > 0.55) {
      dot(9, 5, P.s); dot(7, 7, P.s);
    } else if (rock < -0.55) {
      dot(19, 15, P.s); dot(17, 17, P.s);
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
return wooden_jar_opener_wrench_8bit;
},
function(){
const offline_cache_cloud_ui_8bit = (() => {
  // オフライン保存の雲チェックUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#223458";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#f4fbff", L: "#bfe9ff", B: "#78c8f8", b: "#4a9ee2", d: "#2d6eb0",
    g: "#52de84", G: "#1ea654", D: "#116638",
    w: "#ffffff"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cloud = [
    "......LLLL......",
    "....LLWWWWLL....",
    "...LWWBBBBWWL...",
    "...LWBBBBBBWL...",
    "..LLWBBBBBBWLL..",
    ".LWWBBBBBBBBWWL.",
    "LWBBBBBBBBBBBBb.",
    "LBBBBBBBBBBBBbb.",
    "bBBBBBBBBBBBBbb.",
    "bBBBBBBBBBBBBdb.",
    ".bbbbbbbbbbbbd..",
    "..ddddddddddd..."
  ];

  function scene(f) {
    const bob = Math.sin(f / N * Math.PI * 2) > 0.65 ? -1 : 0;
    paint(cloud, 3, 5 + bob);

    // 雲の縁に沿って滑る白い光沢帯
    const sweep = (f % 48) - 6;
    if (sweep >= 0 && sweep <= 24) {
      for (let y = 5 + bob; y <= 15 + bob; y++) {
        for (let x = 3; x <= 18; x++) {
          const idx = y * S + x;
          if (!g[idx]) continue;
          const diag = (x - 3) + (y - (5 + bob)) * 0.8;
          if (Math.abs(diag - sweep) < 1.15) px(x, y, P.w);
        }
      }
    }

    // 右下に収まる濃い緑の丸チェック（ときどき軽く弾む）
    const pop = (f >= 30 && f <= 36) ? -1 : 0;
    const cx = 16, cy = 15 + pop;
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const d = Math.hypot(i, j);
        if (d <= 4.15) {
          let col = P.G;
          if (i + j > 2.2) col = P.D;
          else if (i + j < -2.3) col = P.g;
          px(cx + i, cy + j, col);
        }
      }
    }
    // バッジ外枠の引き締め（雲との境界もくっきり）
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        const d = Math.hypot(i, j);
        if (d > 4.15 && d <= 5.05) {
          const x = cx + i, y = cy + j;
          if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && g[y * S + x]) px(x, y, K);
        }
      }
    }
    // くっきり白いチェックマーク（バッジ中央に読みやすく配置）
    px(cx - 2, cy, P.w);
    px(cx - 1, cy + 1, P.w);
    px(cx, cy, P.w);
    px(cx + 1, cy - 1, P.w);
    px(cx + 2, cy - 2, P.w);
    px(cx - 1, cy + 2, P.L);
    px(cx, cy + 1, P.L);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return offline_cache_cloud_ui_8bit;
}
]);
