window.pixelBatch("8911-8bit",[
function(){
const gui_boss_skull_8bit = (() => {
  // 強敵ボスマーク　12fps・36コマ
  const S = 24, N = 36;
  const K = "#160a21";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#3b1061", q: "#6f20a8", r: "#b03ce3", u: "#e58aff",
    a: "#8c89a6", b: "#c6c4db", c: "#f0eff7", w: "#ffffff",
    g: "#8f4a0e", y: "#e09418", Y: "#ffd43b", k: "#fff4a8",
    h: "#8f7b65", H: "#d9c4a8",
    d: "#7a0e22", e: "#e61c3a", f: "#ff7373",
    K: "#160a21"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const auraA = [
    "..r..........r..",
    ".rqr...qq...rqr.",
    ".qqqqqqqqqqqqqq.",
    "rqqqppppppppqqqr",
    "uqqppppppppppqqu",
    "rqqppppppppppqqr",
    "qqqppppppppppqqq",
    "qqqppppppppppqqq",
    "rqqppppppppppqqr",
    ".rqqppppppppqqr.",
    ".rqqppppppppqqr.",
    "..rqqppppppqqr..",
    "...qqqppppqqq...",
    "....rqqqqqqr...."
  ];

  const auraB = [
    ".r............r.",
    ".qrr..qrrq..rrq.",
    ".qqqqqqqqqqqqqq.",
    "uqqqppppppppqqqu",
    "rqqppppppppppqqr",
    "rqqppppppppppqqr",
    "uqqppppppppppqqu",
    "rqqppppppppppqqr",
    "qqqppppppppppqqq",
    ".qqqppppppppqqq.",
    ".rqqppppppppqqr.",
    "..qqqppppppqqq..",
    "...rqqppppqqr...",
    "....qqqrrqqq...."
  ];

  const crown = [
    "H..k..k..k..H",
    "hH.kYYkYYk.Hh",
    ".h.kYYYYYk.h.",
    "...gyyeyyg..."
  ];

  const skull = [
    "..wwwcccbb..",
    ".wwwwccccbb.",
    "wwwwwccccbba",
    "wc..wcc..cba",
    "wc..ccc..cba",
    "wwccbcKcbbaa",
    ".wccKKKcbba.",
    ".cccbbbbbaa.",
    "..cKbKbKba..",
    "..ccbbbbaa.."
  ];

  function render(t) {
    buf = new Array(S * S).fill("");

    // ゆらゆら揺れる紫のオーラ
    const flip = Math.floor(t / 6) % 2 === 0;
    paint(4, 5, flip ? auraA : auraB);
    const wave = Math.sin(t * Math.PI * 2 / N);
    if (wave > 0.2) {
      set(3, 10, "u");
      set(20, 12, "r");
    } else if (wave < -0.2) {
      set(3, 13, "r");
      set(20, 9, "u");
    }

    // ドクロ本体と角付き王冠
    paint(6, 9, skull);
    paint(5, 5, crown);

    // 赤い目が怪しく光る
    const glow = Math.sin(t * Math.PI * 2 / 18);
    const eyeCol = glow > 0.5 ? "f" : glow > -0.2 ? "e" : "d";
    const eyeCore = glow > 0.65 ? "w" : glow > 0.2 ? "k" : "e";
    // 左目
    set(8, 12, eyeCol);
    set(9, 12, eyeCore);
    set(8, 13, eyeCol);
    set(9, 13, eyeCol);
    // 右目
    set(13, 12, eyeCore);
    set(14, 12, eyeCol);
    set(13, 13, eyeCol);
    set(14, 13, eyeCol);

    // 王冠の宝石ときらめき
    if (t >= 10 && t <= 16) set(11, 5, "w");
    if (t >= 22 && t <= 27) set(8, 6, "w");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_boss_skull_8bit;
},
function(){
const gui_treasure_radar_8bit = (() => {
  // 宝の地図印　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241418";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#542710", b: "#8f4820", c: "#c9783e",
    p: "#a87e4d", q: "#d4ab73", r: "#efd39e", s: "#fff0cc",
    u: "#3878b8", v: "#78beeb",
    d: "#784624",
    x: "#7a1222", y: "#cc1f2f", z: "#ff5252", w: "#fff0cc",
    W: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const scroll = [
    "ccbbbbbbbbbbbbcc",
    "bbaaaaaaaaaaaabb",
    ".psssrrrrrrrrqp.",
    ".psrqqrrrrrrrqp.",
    ".psrrqrrrrrrrqp.",
    ".psrrrrrrrrrrqp.",
    ".psrrrrrrrrrrqp.",
    ".pqrrrrrrrrrrqp.",
    ".psrrrvuuvrrrqp.",
    ".psrrrvuuvrrrqp.",
    ".psrrrrvvrrrrqp.",
    ".pqrrrrrrrrrrqp.",
    ".pqqqqppppppqqp.",
    "ccbbbbbbbbbbbbcc",
    "bbaaaaaaaaaaaabb"
  ];

  // 点線ルートの座標列
  const route = [
    [6, 13], [7, 13], [8, 12], [9, 11], [10, 10], [11, 9], [12, 8]
  ];

  function render(t) {
    buf = new Array(S * S).fill("");
    paint(4, 4, scroll);

    // 点線ルートが宝へ向かって順に光る
    const lead = Math.floor(t / 3) % (route.length + 2);
    for (let i = 0; i < route.length; i++) {
      const [rx, ry] = route[i];
      if (i === lead) set(rx, ry, "W");
      else if (i === lead - 1) set(rx, ry, "z");
      else if (i % 2 === 0) set(rx, ry, "d");
    }

    // 赤いバツ印がぴかりと脈打つ
    const p = t % 18;
    const bright = p >= 7 && p <= 11;
    const flash = p === 9;
    const xc = flash ? "W" : bright ? "z" : "y";
    const xo = bright ? "y" : "x";
    const cx = 14, cy = 8;
    // 左上から右下
    set(cx - 2, cy - 2, xc);
    set(cx - 1, cy - 1, xc);
    set(cx, cy, flash ? "W" : bright ? "z" : "y");
    set(cx + 1, cy + 1, xc);
    set(cx + 2, cy + 2, xo);
    // 右上から左下
    set(cx + 2, cy - 2, xc);
    set(cx + 1, cy - 1, xc);
    set(cx - 1, cy + 1, xc);
    set(cx - 2, cy + 2, xo);

    // バツ印の周囲の小さな白光
    if (bright) {
      set(cx, cy - 1, "w");
      set(cx, cy + 1, "w");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_treasure_radar_8bit;
},
function(){
const gui_exp_orb_8bit = (() => {
  // 経験値オーブ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0f2416";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#174f24", b: "#248735", c: "#4ac93e", d: "#a0f24b", e: "#e2ff94",
    w: "#ffffff", y: "#fff59c"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const orbA = [
    "..dddddd..",
    ".deeeeecd.",
    "deewweecba",
    "dewwweccba",
    "deeedccbba",
    "dddddccbaa",
    ".cccbbbaa.",
    "..bbbaaa.."
  ];

  const orbB = [
    "..eeeeee..",
    ".ewwwwedd.",
    "ewwweeccba",
    "dewwweccba",
    "deeeddccba",
    "ddddccbbaa",
    ".cccbbbaa.",
    "..bbbaaa.."
  ];

  // 付け根が広く、先端に向かって細く消える彗星尾
  const tailBase = [
    "......bbccc..",
    ".....bbbccdc.",
    "....abbbccc..",
    "...aabbbcb...",
    "..aabbbb.....",
    "..aabb.......",
    ".aab.........",
    ".a..........."
  ];

  function render(t) {
    buf = new Array(S * S).fill("");

    // ゆらぐ太めのエネルギー尾（左下から右上へ滑らかに広がる）
    const w = Math.sin(t * Math.PI * 2 / 24);
    for (let j = 0; j < tailBase.length; j++) {
      const row = tailBase[j];
      const dy = j >= 4 ? Math.round(w * 0.7) : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        set(4 + i, 10 + j + dy, row[i]);
      }
    }

    // ぷるんと脈打つ黄緑のオーブ本体
    const bob = Math.round(Math.sin(t * Math.PI * 2 / N) * 0.85);
    const pulse = Math.sin(t * Math.PI * 2 / 16) > 0.3;
    paint(9, 5 + bob, pulse ? orbB : orbA);

    // 離れた位置で巡る小さな光粒
    const ang = t * Math.PI * 2 / N;
    const x1 = Math.round(13 + Math.cos(ang) * 6.5);
    const y1 = Math.round(11 + Math.sin(ang) * 6.0);
    if (x1 < 8 || x1 > 19 || y1 < 4 || y1 > 15) set(x1, y1, t % 6 < 3 ? "w" : "y");

    const x2 = Math.round(12 + Math.cos(ang + Math.PI) * 6.5);
    const y2 = Math.round(11 + Math.sin(ang + Math.PI) * 6.0);
    if (x2 < 8 || x2 > 19 || y2 < 4 || y2 > 15) set(x2, y2, t % 8 < 4 ? "e" : "d");

    // 左下と右上のアクセント光点
    if (t % 16 < 9) set(4, 13, "e");
    if ((t + 8) % 16 < 9) set(19, 5, "y");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_exp_orb_8bit;
},
function(){
const gui_level_star_8bit = (() => {
  // ランク星メダル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241118";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#6b1020", R: "#bd1f32", h: "#f04852",
    a: "#8f480d", b: "#cf7d16", c: "#f5be2a", d: "#ffe45e", e: "#fffbd1",
    w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const ribbon = [
    ".dRRr....rRRd.",
    "..dHRr..rRhd..",
    "...dRRrrRRd...",
    "....dRRRRd....",
    ".....dRRd....."
  ];

  const star = [
    "......de......",
    ".....decc.....",
    ".....decb.....",
    "edddeeccbbcccb",
    ".edddecccbbba.",
    "..edddcccbba..",
    "...eddccbba...",
    "...edcccbba...",
    "..eddcc.cbba..",
    "..edcc...cba..",
    ".edcb.....bba.",
    ".eba.......aa."
  ];

  const starPts = [];
  for (let j = 0; j < star.length; j++) {
    for (let i = 0; i < star[j].length; i++) {
      if (star[j][i] !== ".") starPts.push([5 + i, 8 + j]);
    }
  }

  function render(t) {
    buf = new Array(S * S).fill("");

    // リボンのH/R補正込みで描画
    for (let j = 0; j < ribbon.length; j++) {
      for (let i = 0; i < ribbon[j].length; i++) {
        let ch = ribbon[j][i];
        if (ch === "H") ch = "h";
        set(5 + i, 3 + j, ch);
      }
    }

    // メダルがわずかに左右に揺れる
    const sw = Math.sin(t * Math.PI * 2 / N);
    const sx = sw > 0.65 ? 1 : sw < -0.65 ? -1 : 0;

    // 吊り金具
    set(11 + sx, 7, "c");
    set(12 + sx, 7, "d");

    // 黄金の五芒星メダル
    paint(5 + sx, 8, star);

    // 星の表面を斜めに走る光沢
    const band = (t % 24) * 1.15 + 10;
    for (const [x, y] of starPts) {
      const d = (x + sx + y) - band;
      if (d >= 0 && d < 1.3) set(x + sx, y, "w");
      else if (d >= 1.3 && d < 2.6) set(x + sx, y, "e");
    }

    // 頂点の小さなきらめき
    if (t >= 8 && t <= 16) set(11 + sx, 7, "w");
    if (t >= 28 && t <= 36) set(18 + sx, 11, "w");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_level_star_8bit;
},
function(){
const gui_hp_heart_full_8bit = (() => {
  // 満タンハート　12fps・36コマ
  const S = 24, N = 36;
  const K = "#240b16";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#7a0e22", b: "#bf1a2f", c: "#eb3640", d: "#ff6e6e", e: "#ffd9db",
    w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const heartNorm = [
    "..ddd.....ddd..",
    ".dweec...dddcb.",
    "dwweecc.dcccccb",
    "dwcccccdccccccb",
    "dcccccccccccccB",
    "ccccccccccccccb",
    ".ccccccccccccb.",
    "..ccccccccccb..",
    "...ccccccccb...",
    "....ccccccb....",
    ".....ccccb.....",
    "......ccb......",
    ".......a......."
  ];

  const heartBig = [
    "...dddd...dddd...",
    "..dweecc.ddddcb..",
    ".dwweeccddcccccb.",
    "dwweccccccccccccb",
    "dwccccccccccccccb",
    "dcccccccccccccccb",
    "ccccccccccccccccb",
    ".ccccccccccccccb.",
    "..ccccccccccccb..",
    "...ccccccccccb...",
    "....ccccccccb....",
    ".....ccccccb.....",
    "......ccccb......",
    ".......ccb.......",
    "........a........"
  ];

  function render(t) {
    buf = new Array(S * S).fill("");

    // 元気な2拍の鼓動（ドクン・ドクン）
    const isBig = (t >= 3 && t <= 7) || (t >= 12 && t <= 14);
    const lift = (t >= 4 && t <= 6) ? -1 : 0;
    const rows = isBig ? heartBig : heartNorm;
    const ox = isBig ? 4 : 5;
    const oy = (isBig ? 4 : 5) + lift;

    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        let ch = rows[j][i];
        if (ch === "B") ch = "a";
        if (ch === "b" && j > 6) ch = "a";
        set(ox + i, oy + j, ch);
      }
    }

    // 艶やかな光沢のスイープと鼓動キラッ
    const sw = (t % 18) * 1.1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== "c") continue;
        const d = (i + j) - sw;
        if (d >= 0 && d < 1.1) set(ox + i, oy + j, "d");
        else if (d >= 1.1 && d < 1.7 && j < 6) set(ox + i, oy + j, "e");
      }
    }
    if (t >= 20 && t <= 26) {
      set(ox + 9, oy + 2, "w");
      set(ox + 10, oy + 3, "e");
    }
    if (t >= 4 && t <= 7) {
      set(ox + 3, oy + 2, "w");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_hp_heart_full_8bit;
},
function(){
const gui_mp_mana_drop_8bit = (() => {
  // 魔力しずく　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0e1730";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#12347d", b: "#1e63cf", c: "#42a5f5", d: "#91e2ff",
    w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const drop = [
    ".....d......",
    "....ddc.....",
    "...ddccb....",
    "...dwccb....",
    "..dwwccbb...",
    "..dwcccbb...",
    ".dwwcccbb...",
    ".dwwcccbb...",
    "ddwccccbba..",
    "dwcccccbbb..",
    "dccccccbbaa.",
    "dcccccbbbaa.",
    ".dccccbbaa..",
    "..dccbbaa...",
    "...aaaaa...."
  ];

  const innerMask = [];
  for (let j = 0; j < drop.length; j++) {
    for (let i = 0; i < drop[j].length; i++) {
      const ch = drop[j][i];
      if (ch === "b" || ch === "c") innerMask.push([i, j]);
    }
  }

  function render(t) {
    buf = new Array(S * S).fill("");

    // しずくがふわりと上下に浮遊
    const oy = Math.round(Math.sin(t * Math.PI * 2 / N) * 1.15);
    const baseY = 4 + oy;
    paint(6, baseY, drop);

    // 内部の魔力の光がゆらめいて昇る
    const waveY = 14 - ((t % 24) / 24) * 11;
    for (const [ix, iy] of innerMask) {
      const d = Math.abs(iy - waveY);
      if (d < 1.1 && ix >= 3 && ix <= 8) set(6 + ix, baseY + iy, "d");
      if (d < 0.5 && ix >= 4 && ix <= 7) set(6 + ix, baseY + iy, "w");
    }

    // 艶やかな白ハイライトの瞬き
    if (t >= 10 && t <= 18) {
      set(8, baseY + 5, "w");
      set(9, baseY + 6, "w");
    }
    if (t >= 30 && t <= 36) {
      set(13, baseY + 11, "d");
      set(14, baseY + 11, "w");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_mp_mana_drop_8bit;
},
function(){
const fx_sparkle_gold_8bit = (() => {
  // 金のきらめき　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2e190c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#a86010", b: "#e09d1f", c: "#ffd43b", d: "#fff4a8", w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }

  function star4(cx, cy, rad, bright) {
    if (rad <= 0) return;
    const core = bright ? "w" : "d";
    const mid = bright ? "d" : "c";
    const tip = bright ? "c" : "b";
    set(cx, cy, core);
    for (let k = 1; k <= rad; k++) {
      const ch = k === rad ? tip : k === 1 ? core : mid;
      set(cx - k, cy, ch);
      set(cx + k, cy, ch);
      set(cx, cy - k, ch);
      set(cx, cy + k, ch);
    }
    if (rad >= 3) {
      set(cx - 1, cy - 1, mid);
      set(cx + 1, cy - 1, mid);
      set(cx - 1, cy + 1, mid);
      set(cx + 1, cy + 1, mid);
    }
    if (rad >= 4) {
      set(cx - 1, cy - 1, core);
      set(cx + 1, cy + 1, tip);
      set(cx - 1, cy + 1, tip);
      set(cx + 1, cy - 1, mid);
    }
  }

  function render(t) {
    buf = new Array(S * S).fill("");

    const ph = t * Math.PI * 2 / N;

    // 中央の大きな四芒星
    const mainWave = Math.sin(ph);
    const mainRad = mainWave > 0.2 ? 5 : mainWave > -0.45 ? 4 : 3;
    star4(11, 12, mainRad, mainWave > 0.1);

    // 右上の星
    const w1 = Math.sin(ph + 2.1);
    star4(17, 6, w1 > 0.25 ? 3 : w1 > -0.3 ? 2 : 1, w1 > 0.2);

    // 左上の星
    const w2 = Math.sin(ph + 4.2);
    star4(6, 7, w2 > 0.25 ? 3 : w2 > -0.3 ? 2 : 1, w2 > 0.2);

    // 右下の星
    const w3 = Math.sin(ph + 1.0);
    star4(17, 17, w3 > 0.35 ? 2 : 1, w3 > 0.35);

    // 周囲に軽やかに舞う小さな光粒
    const moteY = Math.round(Math.sin(ph * 2) * 1.1);
    set(5, 16 + moteY, t % 12 < 6 ? "w" : "c");
    set(12, 4 + (t % 18 < 9 ? 0 : 1), t % 10 < 5 ? "d" : "b");
    set(9, 19 - (t % 12 < 6 ? 0 : 1), t % 14 < 7 ? "c" : "a");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_sparkle_gold_8bit;
},
function(){
const fx_heal_hearts_8bit = (() => {
  // 回復ハート波　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2e1022";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#8f183d", b: "#d92b5a", c: "#ff648c", d: "#ffa8c2",
    w: "#ffffff", y: "#fff4c2"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const bigHeart = [
    ".dc..dc.",
    "dwcdcccb",
    "dccccccb",
    ".ccccbb.",
    "..cbba..",
    "...aa..."
  ];

  const medHeart = [
    ".d.d.",
    "dwccb",
    "dcccb",
    ".cba.",
    "..a.."
  ];

  const smallHeart = [
    ".d.c.",
    "dwccb",
    ".cba.",
    "..a.."
  ];

  function render(t) {
    buf = new Array(S * S).fill("");
    const ph = t * Math.PI * 2 / N;

    // ゆらゆら昇る三つのハート（三角配置でバランス良く）
    const y1 = 10 + Math.round(Math.sin(ph) * 1.3);
    const x1 = 12 + Math.round(Math.cos(ph) * 0.5);
    paint(x1, y1, bigHeart);

    const y2 = 5 + Math.round(Math.sin(ph + 2.1) * 1.4);
    const x2 = 4 + Math.round(Math.cos(ph + 2.1) * 0.6);
    paint(x2, y2, medHeart);

    const y3 = 15 + Math.round(Math.sin(ph + 4.2) * 1.2);
    const x3 = 6 + Math.round(Math.cos(ph + 4.2) * 0.5);
    paint(x3, y3, smallHeart);

    // 柔らかな白い光粒が昇ってきらめく
    const m1 = t % 24;
    if (m1 < 18) set(18, 17 - Math.floor(m1 * 0.55), m1 % 6 < 3 ? "w" : "y");
    const m2 = (t + 12) % 24;
    if (m2 < 18) set(5, 19 - Math.floor(m2 * 0.45), m2 % 6 < 3 ? "w" : "d");
    const m3 = (t + 6) % 24;
    if (m3 < 16) set(12, 7 - Math.floor(m3 * 0.25), m3 % 4 < 2 ? "w" : "y");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_heal_hearts_8bit;
},
function(){
const fx_poison_bubbles_8bit = (() => {
  // 毒の泡　12fps・48コマ
  const S = 24, N = 48;
  const K = "#190b24";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#3d1166", b: "#6e24ab", c: "#aa4be0", d: "#e5a3ff",
    g: "#2c6e12", h: "#5cb81e", i: "#a8f035", j: "#e8ffad",
    w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const bubLarge = [
    "..dccc..",
    ".dwwccb.",
    "dwihccba",
    "cijhcbba",
    "chihbbba",
    ".bghbba.",
    "..aaaa.."
  ];

  const bubMed = [
    ".dcc.",
    "dwicb",
    "cihba",
    "chbba",
    ".aaa."
  ];

  const bubPop = [
    "j...j",
    ".i.i.",
    ".....",
    ".i.c.",
    "c...j"
  ];

  function drawBubble(x, y, phase, kind) {
    if (phase < 36) {
      paint(x, y, kind === "L" ? bubLarge : bubMed);
    } else if (phase < 42) {
      paint(x + (kind === "L" ? 1 : 0), y + (kind === "L" ? 1 : 0), bubPop);
    } else {
      set(x + 2, y + 2, "i");
    }
  }

  function render(t) {
    buf = new Array(S * S).fill("");

    // 足元の毒だまり
    const rip = t % 24 < 12;
    for (let x = 5; x <= 18; x++) {
      set(x, 19, (x >= 8 && x <= 15) ? (rip && x % 3 === 0 ? "i" : "h") : "a");
    }
    for (let x = 7; x <= 16; x++) set(x, 18, x === 11 || x === 12 ? "j" : "b");

    // 三つの毒泡がぽこぽこと昇り弾ける（重ならず見やすい配置）
    const p1 = (t + 4) % 48;
    const y1 = 10 - Math.round((p1 < 36 ? p1 / 36 : 1) * 4);
    drawBubble(3, y1, p1, "L");

    const p2 = (t + 20) % 48;
    const y2 = 13 - Math.round((p2 < 36 ? p2 / 36 : 1) * 3);
    drawBubble(13, y2, p2, "L");

    const p3 = (t + 34) % 48;
    const y3 = 8 - Math.round((p3 < 36 ? p3 / 36 : 1) * 4);
    drawBubble(10, y3, p3, "M");

    // 小さな毒の飛沫粒
    if (t % 16 < 10) set(17, 7 + Math.floor((t % 16) / 3), "i");
    if ((t + 8) % 16 < 10) set(6, 5 + Math.floor(((t + 8) % 16) / 4), "j");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_poison_bubbles_8bit;
},
function(){
const fx_sleep_zzz_8bit = (() => {
  // 眠りの泡雲　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14213b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#587fb5", b: "#8db6e6", c: "#c7e4fc", d: "#f2f9ff", w: "#ffffff",
    g: "#b86e10", y: "#f5be2a", k: "#fff09c"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const cloudA = [
    "...ww..ww...",
    "..wwwwwwww..",
    ".dwwwdddddc.",
    "dwwwdddccccb",
    "dwwdddccccbb",
    ".bcccbbbbba.",
    "..baaaaaaa.."
  ];

  const cloudB = [
    "...w...ww...",
    "..wwwwwwwww.",
    ".dwwwwdddddc",
    "dwwwdddccccb",
    "dwwdddccccbb",
    ".bcccbbbbba.",
    "..baaaaaaa.."
  ];

  const moon = [
    "..ky",
    ".ky.",
    "ky..",
    "yyg.",
    ".gyg",
    "..cg"
  ];

  function render(t) {
    buf = new Array(S * S).fill("");
    const ph = t * Math.PI * 2 / N;

    // 大きなふわふわ泡雲がゆったり膨らむ
    const puff = Math.sin(ph + 0.8) > 0;
    const cy = Math.round(Math.sin(ph + 0.4) * 0.7);
    paint(9, 6 + cy, puff ? cloudB : cloudA);

    // 左上の小さな三日月（雲と少し離してくっきり表示・文字なし）
    const my = Math.round(Math.sin(ph) * 0.8);
    paint(3, 5 + my, moon);
    if (t >= 16 && t <= 26) set(4, 5 + my, "w");

    // 右斜め上へ漂い昇る小さな雲粒
    const d1 = Math.sin(ph * 2) > 0 ? 1 : 0;
    const d2 = Math.cos(ph * 2) > 0 ? 1 : 0;

    // 中くらいの雲粒
    set(8, 15 - d1, "w");
    set(9, 15 - d1, "d");
    set(7, 16 - d1, "c");
    set(8, 16 - d1, "c");
    set(9, 16 - d1, "b");
    set(8, 17 - d1, "a");

    // 小さな雲粒（左下）
    set(4 + d2, 18 - d2, "w");
    set(5 + d2, 18 - d2, "c");
    set(4 + d2, 19 - d2, "b");
    set(5 + d2, 19 - d2, "a");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_sleep_zzz_8bit;
}
]);
