window.pixelBatch("9691-8bit",[
function(){
const body_happy_mouth_8bit = (() => {
  // にっこり笑顔の口　12fps・24コマ
  const S = 24, N = 24, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }

  const MOUTH = [
    "qq..............qq", "PPPP..........PPPP", "PPPPPPPPPPPPPPPPPP", ".PWWvWWvWWvWWvWWP.", ".PWWvWWvWWvWWvWWP.",
    ".PPWvWWvWWvWWvWPP.", "..PMMMMMMMMMMMMP..", "..PPMMMMMMMMMMPP..", "...PPMMTTTTMMPP...", "....PPTTttTTPP....",
    ".....qPPPPPPq.....", "......qqqqqq......"
  ];
  const INK = { P: "#f4547a", q: "#c22c5a", W: "#ffffff", v: "#c6d0ea", M: "#6e1232", T: "#ff7890", t: "#ffa0b0" };
  function scene(f) {
    const hop = Math.round(Math.abs(Math.sin(f / N * TAU)) * 2);
    const squash = f % 12 === 0 || f % 12 === 11;
    part(() => {
      const rows = squash ? MOUTH.filter((r, i) => i !== 6) : MOUTH;
      art(3, 7 - hop + (squash ? 1 : 0), rows, INK);
      px(6, 17 - hop, "#ff9cb4"); px(7, 17 - hop, "#ff9cb4");
    });
    const jump = p => Math.round(Math.sin(f / N * TAU * 2 + p));
    [[4, 4, 0, "#ffb400"], [12, 3, 2, "#22b4f0"], [19, 4, 4, "#ff5c9c"]].forEach(([x, y, p, c], i) => {
      spark(x, y + jump(p), (Math.floor(f / 4) + i) % 3 === 0 ? 1 : 2, c);
    });
    spark(3, 19 + jump(3), (Math.floor(f / 6)) % 2 ? 2 : 1, "#22b4f0");
    spark(20, 19 + jump(1), (Math.floor(f / 6)) % 2 ? 1 : 2, "#ffb400");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_happy_mouth_8bit;
},
function(){
const body_peace_hand_8bit = (() => {
  // ピースサインの手　12fps・36コマ
  const S = 24, N = 36, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const INDEX = [5, 5, 6, 6, 6, 7, 7, 7, 8, 8], MIDDLE = [15, 15, 14, 14, 14, 13, 13, 13, 12, 12];
  function scene(f) {
    const sway = Math.sin(f / N * TAU * 2);
    const off = y => y <= 10 ? Math.round(sway) : 0;
    const skin = (x, y, l, r) => px(x, y, x === l ? "#ffe4c8" : x === r ? "#e4946e" : "#ffc69c");
    part(() => {
      // 立てた二本指と手のひら
      [INDEX, MIDDLE].forEach(rows => {
        rows.forEach((x0, i) => {
          const y = 3 + i, l = x0 + off(y);
          for (let x = l; x < l + 3; x++) skin(x, y, l, l + 2);
        });
        px(rows[0] + off(2), 2, "#ffe4c8"); px(rows[0] + 1 + off(2), 2, "#ffc69c");
      });
      for (let y = 12; y <= 18; y++) {
        const l = y > 16 ? 8 : 7, r = y > 16 ? 15 : 16;
        for (let x = l; x <= r; x++) skin(x, y, l, r);
      }
    });
    [INDEX, MIDDLE].forEach(rows => {
      px(rows[0] + 1 + off(3), 3, "#ff9c94"); px(rows[0] + 1 + off(4), 4, "#ffd0c4");
    });
    // 折りたたんだ薬指と小指
    part(() => art(12, 11, [".LS.", "LSSs", "LSSs", ".ss."], { L: "#ffe4c8", S: "#ffc69c", s: "#e4946e" }), "#7c3a34");
    part(() => art(16, 12, ["LS", "Ss", "Ss", "ss"], { L: "#ffe4c8", S: "#ffc69c", s: "#e4946e" }), "#7c3a34");
    // 前に重ねる親指
    part(() => art(6, 13, ["LLS.....", "LSSSSSn.", ".sSSSSnS", "..ssssss"], { L: "#ffe4c8", S: "#ffc69c", s: "#e4946e", n: "#ff9c94" }), "#7c3a34");
    part(() => box(8, 19, 15, 20, (x, y) => y === 19 ? "#7cc4ff" : "#2f70d0"));
    spark(3, 6, twinkle(f, 2), "#22b4f0");
    spark(20, 8, twinkle(f, 14), "#ffb400");
    spark(11, 3, twinkle(f, 24), "#ff5c9c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_peace_hand_8bit;
},
function(){
const body_ok_hand_8bit = (() => {
  // オッケーサイン　12fps・36コマ
  const S = 24, N = 36, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function scene(f) {
    const hop = Math.round(Math.max(0, Math.sin(f / N * TAU * 2)));
    const y0 = -hop;
    // 小指・薬指・中指（奥から順に）
    const skin = { L: "#ffe4c8", S: "#ffc69c", s: "#e4946e", n: "#ff9c94" };
    part(() => art(16, 11 + y0, ["...nn", "..LSs", ".LSs.", "LSs..", "Ss..."], skin), "#4a2030");
    part(() => art(14, 5 + y0, ["..nn.", "..LSs", "..LSs", ".LSs.", ".LSs.", ".LSs.", "LSs..", "LSs..", "LSs..", "Ss..."], skin), "#4a2030");
    part(() => art(11, 3 + y0, [".nn", "LSs", "LSs", "LSs", "LSs", "LSs", "LSs", "LSs", "LSs", "LSs"], skin), "#4a2030");
    part(() => {
      oval(11.8, 15.2 + y0, 4.6, 3.5, (x, y) => x > 14 || y > 17 ? "#e4946e" : "#ffc69c");
    }, "#4a2030");
    // 親指と人差し指の丸い輪
    const cx = 7.5, cy = 10.5 + y0;
    part(() => oval(cx, cy, 5.1, 5.1, (x, y) => {
      const u = x - cx, v = y - cy, d = Math.hypot(u, v);
      if (d < 2.6) return "";
      return u + v > 3.4 ? "#e4946e" : u + v < -3.4 && d > 3.2 ? "#ffe4c8" : "#ffc69c";
    }));
    px(11, 9 + y0, "#a85444"); px(12, 9 + y0, "#a85444");
    px(4, 14 + y0, "#e4946e");
    part(() => box(8, 19 - hop, 15, 20 - hop, (x, y) => y === 19 - hop ? "#7ce0a4" : "#1f9c60"));
    // 輪の上を光が回る
    if (f < 24) {
      const a = -2.4 + f / 24 * TAU, gx = cx + Math.cos(a) * 3.8, gy = cy + Math.sin(a) * 3.8;
      px(gx, gy, "#ffffff"); px(cx + Math.cos(a - 0.3) * 3.8, cy + Math.sin(a - 0.3) * 3.8, "#fff0b0");
    }
    spark(3, 4, twinkle(f, 3), "#ffb400");
    spark(20, 19, twinkle(f, 20), "#22b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_ok_hand_8bit;
},
function(){
const body_fist_bump_8bit = (() => {
  // グーの握りこぶし　12fps・24コマ
  const S = 24, N = 24, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  // 角を落とした四角
  function block(x0, y0, x1, y1, c) {
    box(x0, y0, x1, y1, (x, y) => (x === x0 || x === x1) && (y === y0 || y === y1) ? "" : c(x, y));
  }
  function scene(f) {
    const e = f < 6 ? 1 : 0, up = f >= 19 ? -1 : 0;
    part(() => block(8 - (1 - e), 18 + e + up, 15 + (1 - e), 20, (x, y) => y > 19 ? "#a8162e" : x < 10 ? "#ff6a5c" : "#e32c3c"));
    part(() => block(5 - e, 11 + up, 18 + e, 17 + e + up, (x) => x > 16 ? "#e4946e" : "#ffc69c"));
    // 正面に並ぶ四本の指
    [[4 - e, 7, 7], [8, 11, 5], [12, 15, 5], [16, 19 + e, 7]].forEach(([l, r, t]) => {
      const top = t - e + up;
      part(() => block(l, top, r, 13 + up, (x, y) => {
        if (y <= top + 1 && x <= l + 1) return "#ffe4c8";
        if (y === 10 + up) return "#e4946e";
        return x === r ? "#eca47c" : "#ffc69c";
      }), "#4a2030");
    });
    // 手前に巻いた親指
    part(() => block(4 - e, 13 + up, 15 + e, 16 + e + up, (x, y) => y >= 16 + e + up ? "#e4946e" : y <= 13 + up ? "#ffe4c8" : x >= 13 && y < 16 + up ? "#ffb4a4" : "#ffc69c"), "#4a2030");
    if (f < 9) {
      const s = f < 4 ? 0 : 1;
      [[4, 4, -1, -1], [19, 4, 1, -1], [3, 19, -1, 1], [20, 19, 1, 1]].forEach(([x, y, vx, vy]) => {
        px(x + vx * s, y + vy * s, "#ff9d00"); px(x + vx * (s - 1), y + vy * (s - 1), "#ffc81e");
      });
    }
    spark(12, 2, twinkle(f, 0), "#ffb400");
    spark(21, 12, twinkle(f, 11), "#22b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_fist_bump_8bit;
},
function(){
const body_nose_breathe_8bit = (() => {
  // すーっと息を吸う　12fps・24コマ
  const S = 24, N = 24, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const FACE = [
    ".....HHHHH....", "...HHhhhHHH...", "..HhhhHHHHHH..", ".HhhHHHHHHHHH.", ".HhHHHHHHSHHH.", "HHHHHHHSSSSSH.",
    "HHHHHHSSSSSSS.", "HHHHHSSSSSKKS.", "HHHssSSSSKSSK.", "HHHHsSSSSSSSSS", ".HHHSSSPPSSSSs", ".HHHSSSPPSSms.",
    "..HHSSSSSSSS..", "...HSSSSSLLS..", "....SSSSSSSS..", ".....SSSSSS...", "....sSSS......", "..TTsSSSTTT...",
    ".TTTTtstTTTT.."
  ];
  const INK = { H: "#8c4a2a", h: "#c07440", S: "#ffcba4", s: "#e4946e", K: "#3a1c28", P: "#ff9a94", m: "#8c3c3c", L: "#e8607a", T: "#2aa090", t: "#1a6c6c" };
  const AIR = [
    [[21, 6], [20, 6], [19, 7], [18, 8], [18, 9], [17, 10], [16, 11]],
    [[21, 14], [21, 13], [20, 12], [19, 12], [18, 13], [17, 13], [16, 13]],
    [[21, 19], [20, 19], [19, 18], [18, 18], [17, 17], [17, 16], [16, 15]]
  ];
  function scene(f) {
    const inhale = f < 12 ? 0 : 1;
    part(() => {
      art(2, 2, FACE, INK);
      if (!inhale) box(4, 20, 12, 20, "#2aa090");
    });
    // 清浄な空気が鼻へ流れ込む
    AIR.forEach((path, k) => {
      path.forEach(([x, y], i) => {
        const d = ((i - Math.floor(f / 2) + k * 2) % 6 + 6) % 6;
        if (d < 4) px(x, y, d === 3 ? "#1670c8" : d === 0 ? "#8cdcff" : "#2cb0f0");
      });
    });
    // 香りを運ぶ葉
    const bob = Math.round(Math.sin(f / N * TAU));
    part(() => art(17, 3 + bob, ["..gg", ".gGg", "gGg.", "d..."], { g: "#54c848", G: "#b4ee70", d: "#1f7c38" }), "#14502c");
    spark(3, 3, twinkle(f, 2), "#22b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_nose_breathe_8bit;
},
function(){
const body_bone_clean_8bit = (() => {
  // 健康な白い骨　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function scene(f) {
    const a = -Math.PI / 4 + Math.sin(f / N * TAU) * 0.08;
    const ux = Math.cos(a), uy = Math.sin(a), L = 6.3, W = 2.4;
    const knobs = [];
    [-1, 1].forEach(end => [-1, 1].forEach(side => {
      knobs.push([11.5 + ux * L * end - uy * W * side, 11.5 + uy * L * end + ux * W * side]);
    }));
    const inside = (x, y) => {
      if (knobs.some(([kx, ky]) => (x - kx) ** 2 + (y - ky) ** 2 <= 2.7 ** 2)) return true;
      const dx = x - 11.5, dy = y - 11.5, t = dx * ux + dy * uy, s = dy * ux - dx * uy;
      return Math.abs(t) <= L && Math.abs(s) <= 2.1;
    };
    const sweep = (f % 24) * 1.7 - 10;
    part(() => box(2, 2, 21, 21, (x, y) => {
      if (!inside(x, y)) return "";
      const shade = !inside(x + 1, y + 1) ? "#a9b4da" : !inside(x + 2, y + 2) ? "#dae1f4" : "#ffffff";
      const d = (x - 11.5) * ux + (y - 11.5) * uy - sweep;
      return d >= 0 && d < 1.6 && shade !== "#a9b4da" ? "#a8e4ff" : shade;
    }));
    spark(4, 4, twinkle(f, 4), "#22b4f0");
    spark(19, 19, twinkle(f, 22), "#ffb400");
    spark(8, 3, twinkle(f, 36), "#22b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_bone_clean_8bit;
},
function(){
const sci_magnet_u_shape_8bit = (() => {
  // U字磁石　12fps・24コマ
  const S = 24, N = 24, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function scene(f) {
    const cx = 11.5, cy = 12.5;
    part(() => box(2, 8, 21, 21, (x, y) => {
      const u = x - cx, v = y - cy;
      const d = v <= 0 ? Math.abs(u) : Math.hypot(u, v);
      if (d < 3.4 || d > 8.2) return "";
      if (v < -2.4) return d > 6.6 ? "#9aa8c8" : d < 4.8 ? "#ffffff" : "#dce4f4";
      const lit = d > 4.9 && d < 6.1, dark = d > 7 || (v > 4 && d > 6.2);
      return u < 0 ? (lit ? "#ff7a70" : dark ? "#aa162e" : "#e8303c") : (lit ? "#6ab0ff" : dark ? "#1a44a8" : "#2a6ee8");
    }));
    // 両極を結ぶ磁力線
    const flow = Math.floor(f / 2);
    const arc = (x0, x1, h, n) => {
      for (let i = 0; i <= n; i++) {
        const t = i / n, phase = ((i - flow) % 6 + 6) % 6;
        if (phase < 4) px(x0 + (x1 - x0) * t, 6 - h * Math.sin(Math.PI * t), phase === 3 ? "#8fdcff" : "#2496e8");
        else if (phase === 4) px(x0 + (x1 - x0) * t, 6 - h * Math.sin(Math.PI * t), "#ffffff");
      }
    };
    arc(8, 15, 1, 7);
    arc(4, 19, 4, 18);
    // 極の間で弾ける火花
    const zig = [[0, 1, 0, -1], [-1, 0, 1, 0], [1, -1, 0, 1], [0, 0, -1, 1]][Math.floor(f / 3) % 4];
    [9, 11, 13, 15].forEach((x, i) => {
      px(x - 1, 8 + zig[i], "#ff9d00"); px(x, 8 + Math.round((zig[i] + zig[(i + 1) % 4]) / 2), "#ffd52a");
    });
    spark(3, 3, twinkle(f, 2), "#ffb400");
    spark(20, 3, twinkle(f, 14), "#ffb400");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_magnet_u_shape_8bit;
},
function(){
const sci_magnifying_leaf_8bit = (() => {
  // ルーペと葉っぱ　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function seg(x0, y0, x1, y1, r, c) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
        const qx = x - x0 - vx * t, qy = y - y0 - vy * t;
        if (qx * qx + qy * qy <= r * r) px(x, y, typeof c === "function" ? c(x, y, qx, qy, t) : c);
      }
    }
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function scene(f) {
    const a = f / N * TAU;
    part(() => box(2, 2, 21, 21, (x, y) => {
      const t = ((x - 4) * 15 - (y - 19) * 16) / 481, s = ((x - 4) * 16 + (y - 19) * 15) / 21.93;
      if (t < 0 || t > 1) return "";
      const w = 5.6 * Math.pow(Math.sin(Math.PI * t), 0.8);
      if (Math.abs(s) > w) return "";
      if (Math.abs(s) < 0.6) return "#c8f478";
      if (Math.abs(s) < w - 1 && ((Math.round(t * 22 - Math.abs(s) * 0.8) % 5) + 5) % 5 === 0) return "#a4e860";
      return s < 0 ? "#5cd056" : "#2ca044";
    }), "#123c28");
    part(() => { px(3, 20, "#8cc84c"); px(4, 19, "#8cc84c"); }, "#123c28");
    const cx = 11 + Math.round(Math.sin(a)), cy = 11 + Math.round(Math.cos(a) * 0.7);
    // 持ち手
    part(() => seg(cx + 4, cy + 4, cx + 7.6, cy + 7.6, 1.3, (x, y, qx, qy) => qx - qy > 0.6 ? "#7c4420" : qx - qy < -0.6 ? "#e8a460" : "#b06c34"));
    // レンズには葉脈が大きく映る
    part(() => oval(cx, cy, 5.8, 5.8, (x, y) => {
      const u = x - cx, v = y - cy, d = Math.hypot(u, v);
      if (d > 4.3) return u + v > 2 ? "#6c76a0" : u + v < -4 ? "#ffffff" : "#c4d0ea";
      const main = u + v, along = u - v;
      if (main === 0) return Math.abs(along - ((f % 24) - 10)) < 2 ? "#ffffff" : "#f0ffa8";
      if (main < 0 ? (u === -1 || u === 2) && v < 0 || u === -3 && v <= 2 : (v === -1 || v === 2) && u > -1 || v === 4) return "#d4f878";
      return main > 0 ? "#40b444" : "#74da54";
    }));
    px(cx - 3, cy - 1, "#ffffff"); px(cx - 2, cy - 2, "#ffffff"); px(cx - 1, cy - 3, "#ffffff");
    spark(4, 4, twinkle(f, 6), "#ffb400");
    spark(20, 13, twinkle(f, 28), "#22b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_magnifying_leaf_8bit;
},
function(){
const sci_solar_panel_mini_8bit = (() => {
  // ミニ太陽光パネル　12fps・36コマ
  const S = 24, N = 36, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function scene(f) {
    const a = f / N * TAU;
    // 支柱と台座
    part(() => {
      box(11, 18, 12, 19, (x) => x === 11 ? "#dce4f4" : "#8490b4");
      box(8, 20, 15, 20, (x) => x < 10 ? "#dce4f4" : "#8490b4");
    });
    // 斜めに置いたパネル
    const sweep = (f % 18) * 1.6 - 6;
    part(() => {
      for (let y = 10; y <= 17; y++) {
        const left = 7 - Math.round((y - 10) * 0.6);
        for (let i = 0; i <= 13; i++) {
          let c = i === 0 || i === 13 || y === 10 || y === 17 ? (y === 17 ? "#96a4c8" : "#e4ebfa")
            : i % 4 === 0 || y === 14 ? "#7c96d8" : y < 14 ? "#2f66d8" : "#1f48a8";
          const d = i + (y - 10) - sweep;
          if (i % 4 !== 0 && y !== 14 && y > 10 && y < 17 && d >= 0 && d < 2) c = d < 1 ? "#d8f6ff" : "#62c4ff";
          px(left + i, y, c);
        }
      }
    });
    // 太陽
    part(() => oval(6, 6, 3, 3, (x, y) => x + y > 14 ? "#ffa81c" : x + y < 10 ? "#fff27a" : "#ffd426"), "#8c4a0c");
    px(5, 5, "#5c2c10"); px(7, 5, "#5c2c10"); px(5, 7, "#d86c10"); px(6, 8, "#d86c10"); px(7, 7, "#d86c10");
    const long = Math.floor(f / 6) % 2;
    [[0, -1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1]].forEach(([vx, vy], i) => {
      const r = vx && vy ? 3.4 : 4.4;
      if (i % 2 === long || !(vx && vy)) px(6 + Math.round(vx * r), 6 + Math.round(vy * r), "#ff9d00");
    });
    // 降り注ぐ光の筋
    [[[10, 7], 6], [[11, 4], 8]].forEach(([[sx, sy], n], k) => {
      for (let i = 0; i < n; i++) {
        const phase = ((i - Math.floor(f / 3) - k * 2) % 4 + 4) % 4;
        if (phase < 2) px(sx + i, sy + Math.round(i * (k ? 0.75 : 0.55)), phase ? "#ffbe1c" : "#ff8c00");
      }
    });
    spark(19, 4, twinkle(f, 12), "#22b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_solar_panel_mini_8bit;
},
function(){
const sci_rocket_orbit_8bit = (() => {
  // 惑星と軌道衛星　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const LAND = ["............", "..GG........", ".GGGG...g...", ".gGGG.......", "...Gg...GG..", "....g..GGGG.", ".......gGG..", "..g.....g...", ".GG.........", "............"];
  function scene(f) {
    const a = f / N * TAU + 0.7, tc = Math.cos(-0.4), ts = Math.sin(-0.4);
    const orbit = t => {
      const u = Math.cos(t) * 8.4, v = Math.sin(t) * 4.6;
      return [11.5 + u * tc - v * ts, 11.5 + u * ts + v * tc];
    };
    const [ox, oy] = orbit(a);
    const sx = Math.max(5, Math.min(18, Math.round(ox))), sy = Math.round(oy), front = Math.sin(a) >= 0;
    // 軌道は地球に重なる所だけ白、外側は淡い青で細く描く
    const ring = near => {
      for (let i = 0; i < 80; i++) {
        const t = i / 80 * TAU;
        if ((Math.sin(t) >= 0) !== near) continue;
        const [x, y] = orbit(t), over = Math.hypot(Math.round(x) - 11.5, Math.round(y) - 11.5) <= 4.4;
        if (near) px(x, y, over ? "#ffffff" : "#6c7cc0");
        else if (!over) px(x, y, "#9aa8da");
      }
    };
    const satellite = () => part(() => art(sx - 2, sy - 1, ["Y.a.Y", "yWWsy", "Y.d.Y"], { a: "#ff6a5c", Y: "#ffd52a", y: "#e8940c", W: "#ffffff", s: "#c4cee8", d: "#8490b4" }));
    ring(false);
    if (!front) satellite();
    // 自転する地球
    const spin = Math.floor(f / 4);
    part(() => oval(11.5, 11.5, 4.4, 4.4, (x, y) => {
      const u = x - 11.5, v = y - 11.5, lit = u + v;
      const land = (LAND[y - 7] || "")[((x - 6 - spin) % 12 + 12) % 12];
      if (land === "G" || land === "g") return lit > 3 ? "#1f8c48" : lit < -3 ? "#9ce864" : "#46c05a";
      return lit > 4 ? "#1c4ca8" : lit < -4 ? "#8cdcff" : "#2a86e0";
    }));
    ring(true);
    if (front) satellite();
    spark(4, 4, twinkle(f, 3), "#ffb400");
    spark(19, 19, twinkle(f, 19), "#ff5c9c");
    spark(19, 4, twinkle(f, 34), "#22b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_rocket_orbit_8bit;
}
]);
