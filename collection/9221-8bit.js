window.pixelBatch("9221-8bit",[
function(){
const fx_sweat_drop_8bit = (() => {
  const S = 24, N = 36;
  const K = "#1b1836";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D: "#224e9a",
    B: "#2f7fe0",
    M: "#50b0f8",
    C: "#8ae0ff",
    I: "#ccf4ff",
    W: "#ffffff"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
  }
  function stamp(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(ox + i, oy + j, row[i]);
      }
    });
  }
  function star(cx, cy, big) {
    cx = Math.round(cx); cy = Math.round(cy);
    dot(cx, cy, "W");
    dot(cx - 1, cy, "C"); dot(cx + 1, cy, "C");
    dot(cx, cy - 1, "C"); dot(cx, cy + 1, "C");
    if (big) {
      dot(cx - 2, cy, "I"); dot(cx + 2, cy, "I");
      dot(cx, cy - 2, "I"); dot(cx, cy + 2, "I");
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

  const bigDrop = [
    "II........",
    ".CMM......",
    ".CWMML....",
    "..CWWMB...",
    "..CMWMMB..",
    "..CMMMMBD.",
    "...CMMBBD.",
    "...MBBCCD.",
    "....BBIID.",
    ".....DDDD."
  ];
  const bigDropAlt = [
    "I.........",
    ".CM.......",
    ".CWMM.....",
    "..CWWMB...",
    "..CMMMMB..",
    "..CMWMMBD.",
    "...CMMBBD.",
    "...MBBCCD.",
    "....BBIID.",
    ".....DDDD."
  ];
  const midDrop = [
    "C.....",
    ".WM...",
    ".WMB..",
    "..MBD.",
    "..CBD.",
    "...DD."
  ];
  const smallDrop = [
    "I...",
    ".WM.",
    ".MB.",
    "..D."
  ];

  function scene(f) {
    const p = f / N;
    const fall = Math.sin(p * Math.PI * 2);
    const ox = Math.round(fall * 1.1);
    const oy = Math.round(fall * 1.2);
    const ox2 = Math.round(Math.sin((p + 0.35) * Math.PI * 2) * 0.9);
    const oy2 = Math.round(Math.sin((p + 0.35) * Math.PI * 2) * 1.0);
    const ox3 = Math.round(Math.sin((p + 0.68) * Math.PI * 2) * 0.7);
    const oy3 = Math.round(Math.sin((p + 0.68) * Math.PI * 2) * 0.8);

    // 斜めのスピード線
    const st = (f % 18) < 9 ? 0 : 1;
    px(4 + st, 9 + st, "I"); px(5 + st, 10 + st, "C");
    px(10 - st, 3 + st, "I"); px(11 - st, 4 + st, "C");

    // 大きな汗雫（LはMに置換）
    const rows = Math.cos(p * Math.PI * 2) > 0.15 ? bigDrop : bigDropAlt;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        px(9 + ox + i, 8 + oy + j, ch === "L" ? "B" : ch);
      }
    });
    // 左下の小雫・左上の極小雫
    stamp(midDrop, 3 + ox2, 13 + oy2);
    stamp(smallDrop, 4 + ox3, 3 + oy3);

    // 飛び散る微細なしぶき粒
    const bt = (f % 18) / 18;
    if (bt < 0.75) {
      px(19, 17 - Math.round(Math.sin(bt * Math.PI) * 2), bt < 0.35 ? "W" : "C");
    }

    // 下に広がる水波紋（濃い黒縁を付けずに爽やかに描く）
    const r = (f % 18);
    if (r < 12) {
      const span = r < 5 ? 2 : 3;
      const col = r < 6 ? "C" : "M";
      dot(15 - span, 21, col);
      dot(15, 21, r < 6 ? "I" : "C");
      dot(15 + span, 21, col);
    }

    // きらっと光る星
    const g1 = Math.sin(p * Math.PI * 2 - 0.6);
    if (g1 > 0.1) star(19, 5, g1 > 0.65);
    else dot(19, 5, "C");
    const g2 = Math.sin((p + 0.5) * Math.PI * 2);
    if (g2 > 0.45) star(15, 3, false);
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
return fx_sweat_drop_8bit;
},
function(){
const fx_question_pop_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff",
    w: "#e6ecff",
    s: "#b6c2e4",
    D: "#163078",
    B: "#2864d8",
    C: "#64b8ff",
    I: "#c2eeff",
    Y: "#ffd23f",
    y: "#fff4a8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
  }
  function stamp(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(ox + i, oy + j, row[i]);
      }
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

  const bubble = [
    "....WWWWWWWW....",
    "..WWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWW.",
    ".WWWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWwW",
    "WWWWWWWWWWWWWWww",
    ".wWWWWWWWWWWWww.",
    ".wwWWWWWWWWwwws.",
    "..sswwwwwwwwss..",
    "..WWssSSSSss....",
    ".wWs............",
    "ss.............."
  ];
  const bubbleWide = [
    "....WWWWWWWWWW....",
    "..WWWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWWWW.",
    ".WWWWWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWww",
    ".wWWWWWWWWWWWWWww.",
    ".wwWWWWWWWWWWwwws.",
    "..sswwwwwwwwwwss..",
    "..WWssSSSSss......",
    ".wWs..............",
    "ss................"
  ];
  const qGlyph = [
    ".BCCB.",
    "CW..CB",
    "BB..CD",
    "....CD",
    "...CBD",
    "..CBD.",
    "..BD..",
    "......",
    "..CB..",
    "..BD.."
  ];
  const qTiltL = [
    "BCCB..",
    "CW.CB.",
    "B..CD.",
    "...CD.",
    "..CBD.",
    ".CBD..",
    "..BD..",
    "......",
    "..CB..",
    "..BD.."
  ];
  const qTiltR = [
    "..BCCB",
    ".CW.CB",
    ".B..CD",
    "....CD",
    "...CBD",
    "..CBD.",
    "..BD..",
    "......",
    "..CB..",
    "..BD.."
  ];

  function scene(f) {
    const p = f / N;
    const hop = Math.round(-Math.sin(p * Math.PI * 2) * 1.1);
    const wide = Math.sin(p * Math.PI * 4) > 0.45;
    const rows = wide ? bubbleWide : bubble;
    const bx = wide ? 3 : 4;
    const by = (wide ? 5 : 4) + hop;

    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        px(bx + i, by + j, ch === "S" ? "s" : ch);
      }
    });

    // 青い立体的なはてなマーク（傾き＋点の弾み）
    const qAng = Math.sin(p * Math.PI * 2 + 0.5);
    const q = qAng < -0.5 ? qTiltL : (qAng > 0.5 ? qTiltR : qGlyph);
    const qy = 6 + hop + Math.round(Math.sin(p * Math.PI * 4 - 0.7) * 0.7);
    const dotDy = Math.sin(p * Math.PI * 4 - 1.8) > 0.45 ? -1 : 0;
    q.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const dy = j >= 8 ? dotDy : 0;
        px(9 + i, qy + j + dy, row[i]);
      }
    });

    // 弾けるような黄色の効果線ときらめき
    const t = Math.sin(p * Math.PI * 4);
    if (t > -0.2) {
      px(20, 3 + (t > 0.5 ? 0 : 1), "Y");
      if (t > 0.35) px(21, 2, "y");
      px(21, 6, "Y");
    }
    const sp = Math.sin(p * Math.PI * 2);
    if (sp > 0.25) {
      dot(2, 4, "y");
      if (sp > 0.65) { dot(3, 4, "Y"); dot(2, 5, "Y"); }
    }
    const sp2 = Math.sin((p + 0.5) * Math.PI * 2);
    if (sp2 > 0.2) {
      dot(20, 17, "Y");
      if (sp2 > 0.6) dot(21, 17, "y");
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
return fx_question_pop_8bit;
},
function(){
const fx_exclam_pop_8bit = (() => {
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    O: "#cc6c12",
    Y: "#ffbe22",
    L: "#ffea68",
    E: "#fffbd6",
    d: "#7a1026",
    r: "#b41830",
    R: "#ec283c",
    P: "#ff787e",
    W: "#ffffff"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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

  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }

  function scene(f) {
    const p = f / N;
    const pulse = Math.sin(p * Math.PI * 4);
    const rot = Math.sin(p * Math.PI * 2) * 0.09;
    const cx = 11.5, cy = 11.5;

    // 黄色いギザギザ閃光バースト（24px内で83%前後にくっきり収める）
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const tip = i % 2 === 0;
      const a = (i / 16) * Math.PI * 2 - Math.PI * 0.5 + rot;
      const r = tip ? (i % 4 === 0 ? 8.3 : 7.5) + pulse * 0.45 : 4.6 + pulse * 0.35;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(pts, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d < 3.6) return "W";
      if (d < 5.4) return "E";
      if (d < 6.7) return "L";
      return (x - cx + y - cy > 4) ? "O" : "Y";
    });

    // 周囲に弾ける小さな光粒
    const sh = pulse > 0 ? 1 : 0;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      dot(cx + sx * (7 + sh * 0.8), cy + sy * (7 + sh * 0.8), sh ? "Y" : "O");
    }

    // 勢いよく跳ねる真っ赤な感嘆符（太め・明快な内輪郭）
    const jump = Math.round(-Math.abs(Math.sin(p * Math.PI * 2)) * 1.4 + 0.5);
    const bar = [
      ".KKKK.",
      "KPRRRK",
      "KPRRrK",
      "KRRRdK",
      ".KRRK.",
      ".KRdK.",
      "..KK.."
    ];
    bar.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        dot(9 + i, 5 + j + jump, ch === "K" ? K : ch);
      }
    });

    const dy = 13 + Math.round(jump * 0.5);
    const dotArt = [
      ".KK.",
      "KPRK",
      "KRdK",
      ".KK."
    ];
    dotArt.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        dot(10 + i, dy + j, ch === "K" ? K : ch);
      }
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
return fx_exclam_pop_8bit;
},
function(){
const fx_music_notes_flow_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s0: "#9abcf0",
    s1: "#cce0ff",
    P0: "#8c184c", P1: "#f04c92", P2: "#ffa8cc",
    B0: "#14489c", B1: "#38a4f8", B2: "#9ce4ff",
    Y0: "#a85c0c", Y1: "#ffbf22", Y2: "#fff092",
    W: "#ffffff"
  };
  let g = [], bg = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 3 || x > S - 3 || y > S - 4) return;
    g[y * S + x] = P[c] || c;
  }
  function back(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 3 || x > S - 3 || y > S - 4) return;
    bg.push([x, y, P[c] || c]);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    // 背景の五線リボンは輪郭線を付けず軽やかに描く
    for (const [x, y, c] of bg) out[y * S + x] = c;
    // 音符本体だけ濃い暗色でくっきり引き締める
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) out[i] = g[i];
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const beamNote = [
    "..aaaa",
    ".ab..b",
    ".a...a",
    ".a...a",
    "aab.aa",
    "bbc.bc"
  ];
  const eighthNote = [
    "..aa.",
    "..aba",
    "..a..",
    ".ba..",
    "aab..",
    "bbc.."
  ];

  function drawNote(rows, ox, oy, a, b, c) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        px(ox + i, oy + j, ch === "a" ? a : (ch === "b" ? b : c));
      }
    });
  }

  function scene(f) {
    const p = f / N;
    // 流れる波線リボン（背景の軽やかな五線）
    for (let x = 2; x <= 21; x++) {
      const u = (x - 2) / 19;
      const y1 = 10 + Math.round(Math.sin(u * Math.PI * 2 - p * Math.PI * 2) * 2.1);
      const y2 = 14 + Math.round(Math.sin(u * Math.PI * 2 - p * Math.PI * 2 + 0.35) * 2.1);
      if ((x + Math.floor(f * 0.5)) % 4 !== 0) back(x, y1, "s1");
      if ((x + Math.floor(f * 0.5) + 2) % 4 !== 0) back(x, y2, "s0");
    }

    // 3色の音符が波に沿って上下・前後に揺れて流れる
    const dy1 = Math.round(Math.sin(p * Math.PI * 2) * 1.8);
    drawNote(beamNote, 3, 9 + dy1, "P2", "P1", "P0");

    const dy2 = Math.round(Math.sin(p * Math.PI * 2 - 2.1) * 1.8);
    drawNote(eighthNote, 11, 7 + dy2, "B2", "B1", "B0");

    const dy3 = Math.round(Math.sin(p * Math.PI * 2 - 4.2) * 1.8);
    drawNote(eighthNote, 16, 11 + dy3, "Y2", "Y1", "Y0");

    // 音に寄り添う小さなきらめき粒
    const s1 = Math.sin(p * Math.PI * 2 + 0.6);
    if (s1 > 0.15) dot(5, 18, s1 > 0.65 ? "W" : "P2");
    const s2 = Math.sin(p * Math.PI * 2 + 2.7);
    if (s2 > 0.15) dot(19, 5, s2 > 0.65 ? "W" : "Y2");
    const s3 = Math.sin(p * Math.PI * 2 + 4.8);
    if (s3 > 0.15) dot(12, 18, s3 > 0.65 ? "W" : "B2");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    bg = [];
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_music_notes_flow_8bit;
},
function(){
const fx_shield_block_8bit = (() => {
  const S = 24, N = 36;
  const K = "#161936";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    D0: "#183474",
    D1: "#2258ac",
    B0: "#2e82de",
    C0: "#5ec4ff",
    C1: "#9ee8ff",
    C2: "#d8f8ff",
    W: "#ffffff"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
  }
  function hexD(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax * 0.866 + ay * 0.5, ay);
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
    const p = f / N;
    const cx = 11.5, cy = 11.5;
    const R = 7.4;
    const rip1 = 1.5 + ((f % 18) / 18) * 6.0;
    const rip2 = 1.5 + (((f + 9) % 18) / 18) * 6.0;
    const sweep = (p * 26) - 13;

    // 蒼い六角形の光盾本体
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const d = hexD(dx * 1.04, dy * 0.96);
        if (d > R) continue;
        let c;
        if (d >= R - 1.3) {
          c = (-dx - dy > 0) ? "C2" : "B0";
          if (d >= R - 0.55 && (-dx - dy <= 0)) c = "D0";
        } else {
          // 結晶の淡い格子模様
          const grid = ((Math.abs(Math.round(dx)) + Math.abs(Math.round(dy))) % 4 === 0);
          c = grid ? "D1" : (dx + dy < 0 ? "B0" : "D0");
          // 中心から外へ広がる波紋
          if (Math.abs(d - rip1) < 0.85) c = rip1 < 4.2 ? "W" : "C1";
          else if (Math.abs(d - rip2) < 0.75) c = rip2 < 4.2 ? "C2" : "C0";
          // 斜めへ走る光の艶
          if (Math.abs(dx * 0.7 + dy * 0.7 - sweep) < 0.9) c = "C2";
        }
        px(x, y, c);
      }
    }

    // 中央の防御衝撃クロスフラッシュ
    const pulse = Math.sin(p * Math.PI * 4);
    dot(11, 11, "W"); dot(12, 11, "W"); dot(11, 12, "W"); dot(12, 12, "W");
    if (pulse > -0.2) {
      dot(10, 11, "C2"); dot(13, 12, "C2"); dot(11, 10, "C2"); dot(12, 13, "C2");
    }
    if (pulse > 0.45) {
      dot(11, 9, "W"); dot(12, 14, "W"); dot(9, 11, "W"); dot(14, 12, "W");
    }

    // 6方向の角から弾ける外縁スパーク（外周を太らせずに軽やかに光らせる）
    const ext = pulse > 0 ? 1 : 0;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
      dot(cx + Math.cos(a) * (8.6 + ext * 0.6), cy + Math.sin(a) * (8.6 + ext * 0.6), pulse > 0.4 ? "C2" : "C0");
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
return fx_shield_block_8bit;
},
function(){
const fx_portal_swirl_8bit = (() => {
  const S = 24, N = 48;
  const K = "#160a26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    V0: "#28124e",
    V1: "#4a228c",
    V2: "#7c38cc",
    M0: "#b858f2",
    B0: "#4276ee",
    C0: "#68c4ff",
    C1: "#aaf0ff",
    W: "#ffffff"
  };
  const RAMP = ["V0", "V1", "V2", "M0", "B0", "C0", "C1", "W"];
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const rot = p * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    // 4本腕の回転する魔法ワープ渦
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const rim = 8.4 + Math.sin(a * 4 - rot * 2) * 0.9;
        if (r > rim) continue;
        if (r < 1.6) {
          px(x, y, r < 0.9 ? "W" : "C1");
          continue;
        }
        const arm = 0.5 + 0.5 * Math.sin(a * 4 + r * 0.65 - rot * 2);
        const pull = 1 - r / rim;
        const val = arm * 0.65 + pull * 0.45 - 0.08;
        let idx = Math.floor(val * RAMP.length);
        idx = Math.max(0, Math.min(RAMP.length - 1, idx));
        px(x, y, r > rim - 0.85 && arm < 0.5 ? "V0" : RAMP[idx]);
      }
    }

    // 中心の強い転移スターコア
    const cr = Math.sin(rot * 2) > 0.3 ? 2 : 1;
    dot(11, 11, "W"); dot(12, 11, "W"); dot(11, 12, "W"); dot(12, 12, "W");
    if (cr === 2) {
      dot(10, 11, "C1"); dot(13, 12, "C1"); dot(11, 10, "C1"); dot(12, 13, "C1");
    }

    // 中心へ吸い込まれる光の粒
    for (let i = 0; i < 4; i++) {
      const life = (p + i * 0.25) % 1;
      const rad = 9.2 * (1 - life * 0.72);
      const ang = i * 1.57 + life * 4.2 + rot * 0.5;
      const sx = cx + Math.cos(ang) * rad;
      const sy = cy + Math.sin(ang) * rad;
      px(sx, sy, i % 2 === 0 ? "C1" : "M0");
      if (life > 0.25 && life < 0.75) dot(sx, sy, i % 2 === 0 ? "W" : "C1");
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
return fx_portal_swirl_8bit;
},
function(){
const bld_cafe_corner_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#783222", B: "#b25236", h: "#d4724e",
    r: "#483036", R: "#724c50",
    G: "#2a7a56", g: "#1a5238", A: "#f4ead2",
    W: "#6e4226", w: "#3e2214",
    Y: "#ffc848", y: "#fff2a8",
    C: "#8a88a0", c: "#58566c",
    D: "#d8a02e", M: "#ffffff",
    L: "#4ea84e", l: "#2a6e34",
    S: "#e8edff", s: "#9ea6c4"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const warm = Math.sin(p * Math.PI * 4) > 0.25;

    // 煙突と屋根
    rect(5, 5, 3, 4, "B"); px(5, 5, "C"); px(6, 5, "C"); px(7, 5, "C");
    rect(4, 7, 11, 2, "R"); rect(3, 9, 13, 2, "r");
    rect(8, 7, 3, 2, "w"); px(9, 8, warm ? "y" : "Y");

    // レンガ壁と石台座
    for (let y = 10; y <= 19; y++) {
      for (let x = 4; x <= 15; x++) {
        if (y === 19) px(x, y, (x % 3 === 0) ? "c" : "C");
        else if (y % 2 === 0 && (x + (y % 4 === 0 ? 1 : 0)) % 3 === 0) px(x, y, "b");
        else px(x, y, x < 9 ? "h" : "B");
      }
    }
    rect(3, 20, 13, 1, "c");

    // 緑と白のストライプ日よけ
    for (let x = 3; x <= 16; x++) {
      const green = Math.floor((x - 3) / 2) % 2 === 0;
      px(x, 11, green ? "G" : "A");
      px(x, 12, green ? "G" : "A");
      if (x % 2 === 1) px(x, 13, green ? "g" : "A");
    }

    // 木のドアと暖かいショーガラス
    rect(5, 14, 4, 6, "W"); rect(6, 15, 2, 2, warm ? "y" : "Y"); px(8, 17, "D");
    rect(10, 14, 4, 4, "w"); rect(11, 15, 2, 2, warm ? "y" : "Y");
    rect(10, 18, 4, 1, "C");

    // 小さな鉢植え（入口左にすっきり配置）
    px(4, 18, "L"); px(4, 19, "b");

    // 右壁から揺れるマグカップ看板（全体幅88%以内に収める）
    const sway = Math.sin(p * Math.PI * 2) > 0.45 ? 1 : 0;
    px(16, 13, "D"); px(17, 13, "D"); px(18, 13, "D");
    const sx = 17 + sway;
    rect(sx, 14, 3, 4, "g");
    px(sx + 1, 15, "M"); px(sx + 1, 16, "M"); px(sx + 2, 15, "M");
    px(sx + 1, 14, "D");

    // 煙突から立ち昇る湯気
    for (let k = 0; k < 2; k++) {
      const life = (p + k * 0.5) % 1;
      const sy = Math.round(4 - life * 2.2);
      const sxm = Math.round(6 + life * 4.5 + Math.sin(life * Math.PI * 2) * 0.8);
      dot(sxm, sy, life < 0.65 ? "S" : "s");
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
return bld_cafe_corner_8bit;
},
function(){
const bld_book_store_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#d8be9e", PL: "#f4e6cc",
    w: "#3b2318", W: "#7c4e30",
    r: "#28365e", R: "#4c64a0",
    n: "#142048", N: "#2c4688",
    D: "#e8b43c", y: "#fff4a8", Y: "#ffc848",
    C: "#8a88a0", c: "#58566c",
    bkR: "#dc3846", bkB: "#3a80e8", bkG: "#38a45e", bkY: "#f4b82e", bkP: "#a44cd2",
    PG: "#fffaf0", L: "#4ea84e"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const warm = Math.sin(p * Math.PI * 2) > 0.1;
    const shine = Math.sin(p * Math.PI * 4 - 0.5) > 0.35;

    // 切妻の紺青屋根
    for (let j = 0; j < 6; j++) {
      const x0 = 11 - j;
      const x1 = 15 + j;
      for (let x = x0; x <= x1; x++) {
        px(x, 3 + j, j === 0 ? "D" : (x < 13 ? "R" : "r"));
      }
    }
    rect(6, 9, 14, 1, "W");

    // クリーム漆喰と木柱の本屋本体
    rect(7, 9, 12, 11, "PL");
    for (let y = 9; y <= 19; y++) {
      px(7, y, "W"); px(18, y, "w");
      if (y === 19) for (let x = 6; x <= 19; x++) px(x, y, x % 3 === 0 ? "c" : "C");
    }
    rect(6, 20, 14, 1, "c");

    // 屋根下の小窓（暖かい明かり）
    rect(11, 5, 4, 3, "w");
    rect(12, 6, 2, 2, warm ? "y" : "Y");

    // 紺色の日よけ＋金フリンジ
    for (let x = 6; x <= 19; x++) {
      const stripe = Math.floor((x - 6) / 2) % 2 === 0;
      px(x, 10, stripe ? "N" : "n");
      px(x, 11, stripe ? "N" : "n");
      px(x, 12, x % 2 === 0 ? "D" : "n");
    }

    // カラフルな本が並ぶショーガラス
    rect(8, 13, 6, 5, "w");
    rect(9, 14, 4, 3, warm ? "y" : "Y");
    // 1段目と2段目のミニ背表紙
    px(9, 14, "bkR"); px(10, 14, "bkB"); px(11, 14, "bkG"); px(12, 14, "bkY");
    px(9, 15, "w"); px(10, 15, "w"); px(11, 15, "w"); px(12, 15, "w");
    px(9, 16, "bkP"); px(10, 16, "bkR"); px(11, 16, "bkY"); px(12, 16, "bkB");
    rect(8, 18, 6, 1, "W");

    // 右の木の扉＋小さな丸葉
    rect(15, 13, 3, 7, "w");
    px(16, 14, warm ? "y" : "Y"); px(16, 15, "Y");
    px(16, 16, "W"); px(16, 17, "W"); px(16, 18, "W");
    px(17, 17, "D");
    px(19, 18, "L"); px(19, 19, "W");

    // 左壁に揺れて光る「開いた本」看板
    const sway = Math.round(Math.sin(p * Math.PI * 2) * 0.6);
    px(6, 10, "D"); px(5, 10, "D"); px(4, 10, "D"); px(3, 10, "D");
    const bx = 2 + Math.max(0, sway);
    rect(bx, 12, 4, 3, "N");
    px(bx, 12, shine ? "y" : "PG"); px(bx + 1, 12, "PG");
    px(bx + 2, 12, "PG"); px(bx + 3, 12, shine ? "y" : "PG");
    px(bx, 13, "PG"); px(bx + 3, 13, "PG");
    px(bx + 1, 14, "D"); px(bx + 2, 14, "bkR");
    if (shine) { dot(bx, 10, "y"); dot(bx + 1, 16, "D"); }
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
return bld_book_store_8bit;
},
function(){
const bld_candy_shop_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2d162c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#f6dfcc", W: "#fff6ec",
    p: "#dc4684", P: "#ff88bc", l: "#ffc8e0",
    WH: "#ffffff", ws: "#e6dce2",
    m: "#2a8c7e", M: "#5ed6c0",
    Y: "#ffd23e", y: "#fff4a8",
    B: "#62baff",
    C: "#aba0bc", c: "#786e8a",
    L: "#4eb86e"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const tilt = Math.sin(p * Math.PI * 2);

    // 屋根上のくるりキャンディ看板
    rect(11, 6, 2, 2, "M");
    const cx = 11.5, cy = 4.5;
    for (let y = 2; y <= 6; y++) {
      for (let x = 9; x <= 14; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 2.6) continue;
        const sw = Math.sin(Math.atan2(y - cy, x - cx) * 2 + d * 1.1 + tilt * 1.5);
        px(x, y, sw > 0 ? "P" : "WH");
      }
    }
    // キャンディ両端の黄色いリボン結び
    px(8, 4 + (tilt > 0.35 ? 1 : 0), "Y"); px(15, 4 + (tilt < -0.35 ? 1 : 0), "Y");

    // パステルクリームの店舗壁と石土台
    rect(5, 13, 14, 7, "W");
    for (let y = 13; y <= 19; y++) { px(5, y, "M"); px(18, y, "m"); }
    rect(4, 20, 16, 1, "C");

    // ピンクと白のストライプ屋根
    for (let j = 0; j < 6; j++) {
      const hw = 4 + j;
      for (let x = 11 - hw; x <= 12 + hw; x++) {
        if (j === 5 && x % 2 === 0) continue;
        const pink = Math.floor((x - 4) / 2) % 2 === 0;
        px(x, 8 + j, pink ? (j < 2 ? "P" : "p") : (j < 4 ? "WH" : "ws"));
      }
    }
    for (let x = 5; x <= 18; x += 3) px(x, 12, "y");

    // ミントのアーチ扉とハート模様
    rect(7, 15, 4, 5, "m");
    px(8, 14, "M"); px(9, 14, "M");
    px(8, 15, "l"); px(9, 15, "P");
    px(8, 16, "M"); px(9, 16, "M"); px(10, 17, "Y");
    rect(6, 19, 6, 1, "P");

    // 飴が並ぶショーガラス
    rect(12, 15, 5, 3, "l");
    px(13, 16, "p"); px(14, 16, "Y"); px(15, 16, "B");
    px(13, 17, "WH"); px(14, 17, "M"); px(15, 17, "P");
    rect(12, 18, 5, 1, "P");

    // 両脇の丸植え込み
    px(3, 18, "L"); px(4, 18, "L"); px(3, 19, "P"); px(4, 19, "L");
    px(19, 18, "L"); px(20, 18, "L"); px(19, 19, "Y"); px(20, 19, "L");

    // 瞬く星光
    const s1 = Math.sin(p * Math.PI * 2);
    const s2 = Math.sin((p + 0.4) * Math.PI * 2);
    const s3 = Math.sin((p + 0.72) * Math.PI * 2);
    if (s1 > 0.15) { dot(4, 5, "y"); if (s1 > 0.65) { dot(3, 5, "Y"); dot(5, 5, "Y"); } }
    if (s2 > 0.15) { dot(19, 6, "P"); if (s2 > 0.65) dot(19, 5, "WH"); }
    if (s3 > 0.25) dot(18, 3, "y");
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
return bld_candy_shop_8bit;
},
function(){
const bld_train_station_mini_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#8c1e24", R: "#dc3c36", rh: "#ff7c68",
    w: "#4e2e1a", W: "#9a6842", wh: "#c89668",
    PL: "#f4ebd8",
    C: "#8e8ea4", c: "#58586c",
    G: "#e4b23c", g: "#fffdf4",
    Y: "#ffc848", y: "#fff4a8",
    BK: "#1e1624",
    B: "#3e80ec", b: "#8cc8ff",
    L: "#4ea84e"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = P[c] || c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push([x, y, P[c] || c]);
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
    const p = f / N;
    const lamp = Math.sin(p * Math.PI * 2) > 0;

    // プラットフォームの石土台
    rect(3, 19, 18, 2, "C");
    for (let x = 3; x <= 20; x++) {
      px(x, 20, x % 4 === 0 ? "c" : "c");
      if (x % 4 === 0) px(x, 19, "c");
    }

    // 木造駅舎の壁
    for (let y = 13; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        px(x, y, y % 2 === 0 ? "W" : "wh");
      }
    }
    rect(4, 13, 1, 6, "w"); rect(19, 13, 1, 6, "w");

    // 改札口のアーチと暖かい吊りランプ
    rect(6, 14, 6, 5, "BK");
    px(8, 14, lamp ? "y" : "Y"); px(9, 14, "Y");
    rect(6, 16, 2, 3, "W"); px(7, 15, "C");

    // 右の待合窓と木ベンチ
    rect(14, 14, 4, 2, "w"); px(15, 14, "Y"); px(16, 14, "y"); px(15, 15, "Y"); px(16, 15, "Y");
    rect(13, 17, 6, 1, "wh"); px(14, 18, "w"); px(17, 18, "w");

    // 左端の小さな植え込み
    px(3, 18, "L"); px(3, 17, "L");

    // 赤い三角屋根
    for (let j = 0; j < 6; j++) {
      const x0 = 6 - Math.floor(j * 0.6);
      const x1 = 17 + Math.floor(j * 0.6);
      for (let x = x0; x <= x1; x++) {
        px(x, 8 + j, j === 0 ? "rh" : (x < 12 ? "R" : "r"));
      }
    }
    // クリームの三角破風と丸時計
    for (let j = 0; j < 4; j++) {
      for (let x = 9 - j; x <= 10 + j; x++) {
        px(x, 9 + j, (Math.abs(x - 9.5) >= j + 0.4) ? "R" : "PL");
      }
    }
    rect(8, 9, 4, 4, "G");
    rect(9, 10, 2, 2, "g");
    // 白い文字盤と進む時計の針
    const idx = Math.floor(p * 4) % 4;
    dot(9, 10, "g"); dot(10, 10, "g"); dot(9, 11, "g"); dot(10, 11, "g");
    if (idx === 0) { dot(9, 10, K); dot(10, 11, "r"); }
    else if (idx === 1) { dot(10, 10, K); dot(9, 11, "r"); }
    else if (idx === 2) { dot(10, 11, K); dot(9, 10, "r"); }
    else { dot(9, 11, K); dot(10, 10, "r"); }

    // 屋根の上の風見旗ポールとたなびく青い旗
    rect(9, 3, 1, 6, "G");
    dot(9, 2, "y");
    for (let i = 0; i < 6; i++) {
      const wave = Math.round(Math.sin(p * Math.PI * 2 - i * 0.9) * 0.65);
      const h = i < 2 ? 3 : (i < 4 ? 2 : 1);
      for (let j = 0; j < h; j++) {
        px(10 + i, 3 + j + wave, j === 0 ? "b" : "B");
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
return bld_train_station_mini_8bit;
}
]);
