window.pixelBatch("9441-8bit",[
function(){
const char_red_mage_8bit = (() => {
  // 赤魔道士　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241423";
  const PAL = {
    R: "#d92f32", r: "#f55847", d: "#961c2e",
    F: "#fff6e0", f: "#d9cbb0",
    H: "#5e3326",
    P: "#ffd1b3", p: "#e09c82",
    E: "#241423",
    G: "#f7c844", g: "#c78820",
    W: "#fffdf5", w: "#d6dce8",
    B: "#472726",
    S: "#eef7ff", s: "#9db8d4"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const bob = Math.sin(f * Math.PI * 2 / 48) > 0.45 ? 1 : 0;
    const fw = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.9);
    const tilt = Math.sin(f * Math.PI * 2 / 48 + 0.6) > 0.35 ? 1 : 0;

    // 帽子の白い羽根（風になびく）
    px(4 + fw, 3 + bob, PAL.F);
    px(5 + fw, 3 + bob, PAL.F);
    px(5, 4 + bob, PAL.F);
    px(6, 4 + bob, PAL.f);
    px(6, 5 + bob, PAL.F);
    px(7, 5 + bob, PAL.f);

    // 本体（赤帽子・顔・赤コート・ブーツ）
    art(6, 3 + bob, [
      "...rrr...",
      "..rRRRd..",
      "..RRRRd..",
      ".GGGGGg..",
      "rRRRRRddd",
      ".HHPPPHH.",
      ".PPEPEPP.",
      "..pPPPp..",
      "..rRRRd..",
      ".rRRGRRd.",
      ".dRRGBRd.",
      ".dRRRRRd.",
      "..dR.Rd..",
      "..BB.BB.."
    ]);
    // コート裾の赤飾り
    px(7, 15 + bob, PAL.r);
    px(13, 15 + bob, PAL.r);
    // 足元固定で接地感を保つ
    art(7, 18, [
      ".BB.BB.",
      "BBB.BBB"
    ]);
    if (!bob) {
      px(8, 17, PAL.d);
      px(12, 17, PAL.d);
    }

    // 左手の魔導書（上下に軽く浮く）
    const by = 11 - (bob ? 0 : (Math.sin(f * Math.PI * 2 / 24) > 0.5 ? 1 : 0));
    art(2, by, [
      "WWdWW",
      "WwRWw",
      "WWdWW",
      ".ddd."
    ]);

    // 右手の細剣レイピア（きらりと構える）
    px(16, 12 + bob, PAL.g);
    px(15, 13 + bob, PAL.G);
    px(17, 12 + bob, PAL.G);
    px(16, 11 + bob - (tilt ? 1 : 0), PAL.s);
    px(17, 10 + bob - (tilt ? 1 : 0), PAL.S);
    px(18, 9 + bob - tilt, PAL.S);
    px(19, 8 + bob - tilt, PAL.s);
    px(20, 7 + bob - tilt, PAL.S);
    // 刀身のきらめき
    const glint = f % 24;
    if (glint >= 2 && glint <= 12) {
      const k = Math.min(4, Math.floor((glint - 2) / 2));
      dot(16 + k, 11 - k + bob - tilt, "#ffffff");
    }
    // 魔導書の小さな金スパーク
    const sp = f % 24;
    if (sp >= 10 && sp <= 18) {
      const sy = 9 - Math.floor((sp - 10) / 4);
      dot(4, sy, sp % 2 ? "#ffe87a" : "#ffffff");
      if (sp >= 12 && sp <= 16) {
        dot(3, sy, "#f7c844");
        dot(5, sy, "#f7c844");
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
return char_red_mage_8bit;
},
function(){
const char_healer_cleric_8bit = (() => {
  // 神官の僧侶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291c30";
  const PAL = {
    W: "#fcfdff", w: "#c8d7eb", s: "#8fa5c4",
    G: "#f7c838", Y: "#fff296", g: "#bd7c1a",
    H: "#f2c45a", h: "#c98d2f",
    P: "#ffd2b8", p: "#e3a186",
    E: "#291c30",
    B: "#78533d"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const bob = Math.sin(f * Math.PI * 2 / 48) > 0.5 ? 1 : 0;
    const lift = Math.sin(f * Math.PI * 2 / 24) > 0.25 ? -1 : 0;
    const glow = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 16);

    // 後ろのフード・マント（立体感）
    art(5, 3 + bob, [
      "...GGG...",
      "..WWGWW..",
      ".WWGGGWW.",
      ".WWsGsWW.",
      ".WWHHHWW.",
      "WWHPPPHWW",
      "WWPEPEHWW",
      "wH.pPp.Hw",
      ".WWGGGWW.",
      "WWWwGwWWW",
      "WW.wGw.WW",
      "WW.wGw.WW",
      ".WWGGGWW.",
      ".wwwGwww."
    ]);
    // 僧侶の裾・ブーツ（接地固定）
    art(6, 17, [
      "WWWwGwWWW",
      "wGGGGGGGw",
      ".BB...BB."
    ]);

    // 十字杖（右手に掲げる）
    const sy = 4 + lift;
    const crossCol = glow > 0.65 ? PAL.Y : PAL.G;
    const coreCol = glow > 0.45 ? "#ffffff" : PAL.Y;
    // 杖の軸
    for (let y = sy + 4; y <= 18; y++) px(18, y, y % 2 === 0 ? PAL.G : PAL.g);
    // 十字部分
    px(18, sy, crossCol);
    px(17, sy + 1, crossCol);
    px(18, sy + 1, coreCol);
    px(19, sy + 1, crossCol);
    px(16, sy + 2, crossCol);
    px(17, sy + 2, coreCol);
    px(18, sy + 2, coreCol);
    px(19, sy + 2, coreCol);
    px(20, sy + 2, crossCol);
    px(18, sy + 3, PAL.g);
    // 杖を支える手
    px(16, 12 + bob, PAL.P);
    px(17, 12 + bob, PAL.P);

    // 金色の回復光（ふわりと広がる）
    const p1 = (f + 0) % 24;
    const p2 = (f + 12) % 24;
    const drawSpark = (t, ox, oy) => {
      if (t >= 18) return;
      const dy = Math.floor(t / 5);
      const dx = Math.round(Math.sin(t * 0.45));
      const c = t < 6 ? "#ffffff" : t < 12 ? "#fff08a" : "#f7c838";
      dot(ox + dx, oy - dy, c);
    };
    drawSpark(p1, 14, 7);
    drawSpark(p2, 21, 9);
    if (glow > 0.72) {
      dot(18, sy - 1, "#fff6b8");
      dot(21, sy + 2, "#fff08a");
    }
    if (glow > 0.85) {
      dot(15, sy + 1, "#ffffff");
    }
    // 左側にも優しい光の粒
    if ((f % 48) >= 16 && (f % 48) <= 34) {
      const t = (f % 48) - 16;
      dot(3, 12 - Math.floor(t / 5), t < 9 ? "#fff4a8" : "#f7c838");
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
return char_healer_cleric_8bit;
},
function(){
const char_viking_warrior_8bit = (() => {
  // 戦斧の戦士　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221520";
  const PAL = {
    M: "#b6c7d9", m: "#e8f3ff", s: "#5d708a",
    H: "#fff2cf", h: "#c9b285",
    O: "#e36d24", o: "#b04218",
    P: "#f5b895", p: "#d48d6c",
    E: "#221520",
    F: "#d6c4ae", f: "#9e866c",
    B: "#6b442b", b: "#472a18",
    U: "#365d8c", u: "#223b5e",
    G: "#f2c037"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 豪快な気合の上下運動
    const bob = Math.sin(f * Math.PI * 2 / 24) > 0.3 ? 1 : 0;
    const heft = Math.sin(f * Math.PI * 2 / 24 + 0.8) > 0.4 ? -1 : 0;

    // 兜と角
    art(3, 2 + bob, [
      "H..........H",
      "Hh..mmmm..hH",
      ".hhmMMMMMhh.",
      "..sMMMMMMs..",
      "..sMmMMmMs..",
      "..sPPPPPPp..",
      "..PEPPPEPP..",
      "..OOOOOOOO..",
      "..oOOOOOOo..",
      ".FFoOOOOoFF.",
      "fFPPBBBBPPFf",
      "fP.UUUUGUU.P",
      ".P.uuBBBsu.P"
    ]);
    // 兜の縦リベット補強
    px(8, 3 + bob, PAL.s);
    px(9, 3 + bob, PAL.m);
    // 腕のリストバンド
    px(4, 13 + bob, PAL.b);
    px(13, 13 + bob, PAL.b);

    // 脚・ブーツ（地面にどっしり接地）
    art(6, 15 + Math.floor(bob * 0.5), [
      "UUU.UUU",
      "uuu.uuu",
      "BBB.BBB"
    ]);
    art(6, 18, [
      "BBB.BBB",
      "bbb.bbb"
    ]);

    // 肩に担ぐ両手戦斧
    const ay = 3 + bob + heft;
    for (let y = 7 + bob + heft; y <= 14 + bob; y++) {
      px(16, y, y % 2 === 0 ? PAL.B : PAL.b);
    }
    px(15, 13 + bob, PAL.P);
    art(14, ay, [
      "sMM..mM",
      "mMMMMMm",
      "sMMBBmM",
      ".MMBMM.",
      ".ss.ss."
    ]);
    // 戦斧の刃の鋭い光沢
    const gl = f % 24;
    if (gl >= 3 && gl <= 11) {
      const idx = Math.floor((gl - 3) / 2);
      const pts = [[20, ay], [20, ay + 1], [19, ay + 2], [19, ay + 3], [20, ay + 2]];
      const [gx, gy] = pts[idx % pts.length];
      dot(gx, gy, "#ffffff");
      if (gl === 6 || gl === 7) dot(gx + 1, gy, "#d9f2ff");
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
return char_viking_warrior_8bit;
},
function(){
const char_samurai_ronin_8bit = (() => {
  // 浪人侍　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1728";
  const PAL = {
    T: "#f7dc8c", t: "#e3be68", s: "#a87f35", d: "#755221",
    N: "#2c4470", n: "#47689e", u: "#1e2a4a",
    P: "#f5c1a3", p: "#cc9374",
    E: "#1c1728",
    R: "#d1363e",
    G: "#e0ab43",
    W: "#e6f0f7", w: "#7d90ab"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const bob = Math.sin(f * Math.PI * 2 / 48) > 0.5 ? 1 : 0;
    const wind = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.9);

    // 広い陣笠（菅笠）
    art(3, 3 + bob, [
      "........TT........",
      "......TTtTss......",
      "....TTtTtttssd....",
      "..TTtTtttttsssdd..",
      ".tTtttttttttssddd.",
      "ssddddddddddddddss"
    ]);
    // 顔と紺色の着物
    art(6, 9 + bob, [
      "..PPPPPP..",
      "..PEPPPE..",
      "..ppPPpp..",
      ".nNNRRNNu.",
      "nNNNPGRNNu",
      ".nNGGGGNu."
    ]);
    // 風になびく袴の裾
    const hw = wind;
    art(5 + hw, 15, [
      "nNNNN.NNNNu",
      "NNNNN.NNNNu",
      "nNNNu.uNNNu",
      "uuNN...NNuu"
    ]);
    // 足元（草履と白足袋）
    px(7, 19, PAL.W);
    px(8, 19, PAL.d);
    px(13, 19, PAL.d);
    px(14, 19, PAL.W);

    // 腰に差した日本刀（鞘と柄）
    const sy = 13 + bob;
    px(9, sy + 1, PAL.P);
    px(10, sy + 1, PAL.G);
    px(11, sy + 1, PAL.R);
    px(12, sy + 1, PAL.G);
    px(13, sy, PAL.w);
    px(14, sy, PAL.W);
    px(15, sy - 1, PAL.W);
    px(16, sy - 1, PAL.w);
    px(17, sy - 2, PAL.W);
    px(18, sy - 2, PAL.w);
    // 鍔・刀のきらめき
    const gl = f % 24;
    if (gl >= 4 && gl <= 10) {
      const k = Math.min(3, Math.floor((gl - 4) / 2));
      dot(12 + k * 2, sy + 1 - Math.floor(k * 0.8), "#ffffff");
    }
    // 風に舞う小さな木の葉・塵
    const lf = f % 48;
    const lx = 21 - Math.floor(lf * 0.42);
    const ly = 11 + Math.round(Math.sin(lf * 0.35) * 1.4);
    if (lx >= 2 && lx <= 21) {
      dot(lx, ly, lf % 4 < 2 ? "#f7d4d8" : "#d9f0a3");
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
return char_samurai_ronin_8bit;
},
function(){
const char_witch_apprentice_8bit = (() => {
  // 見習い魔女　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f142a";
  const PAL = {
    V: "#7e4cc4", v: "#b27cf0", d: "#4c2a80",
    G: "#f7c948",
    C: "#383452", c: "#56507a",
    H: "#6e4030", h: "#945b42",
    P: "#ffd1ba", B: "#f58a9e",
    E: "#1f142a",
    S: "#8a5430", s: "#5e371f",
    T: "#e8bb52", t: "#b5822a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 浮遊する上下の揺らぎ
    const fy = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.9);
    const tip = Math.round(Math.sin(f * Math.PI * 2 / 24 + 0.5) * 0.8);

    // とんがり魔女の帽子（先が少し揺れる）
    px(13 + tip, 3 + fy, PAL.v);
    px(12 + tip, 4 + fy, PAL.V);
    px(11 + tip, 4 + fy, PAL.v);
    art(5, 5 + fy, [
      "...vVVVd...",
      "..vVVVVVd..",
      "..GGVGVVd..",
      "vVVVVVVVVVd",
      "ddHHPPPHHdd",
      ".hHPEPEPHh.",
      ".hHBPBPHh..",
      "..cCCCCc...",
      ".cCVVVVCc..",
      ".cCCCCCCc..",
      "..CCCCCC...",
      "..dC..Cd..."
    ]);
    // ほうき（左下に伸びる柄と金色の穂先）
    px(16, 12 + fy, PAL.S);
    px(15, 13 + fy, PAL.S);
    px(14, 13 + fy, PAL.s);
    px(13, 14 + fy, PAL.S);
    px(12, 14 + fy, PAL.P);
    px(11, 15 + fy, PAL.S);
    px(10, 15 + fy, PAL.s);
    px(9, 15 + fy, PAL.S);
    px(8, 16 + fy, PAL.s);
    px(7, 16 + fy, PAL.S);
    art(2, 14 + fy, [
      ".tT.s",
      "tTTTs",
      "tTTtS",
      ".TTt."
    ]);

    // 小さな足元
    px(9, 17 + fy, PAL.V);
    px(13, 17 + fy, PAL.V);
    px(9, 18 + fy, PAL.C);
    px(13, 18 + fy, PAL.C);

    // ぽんと飛び出す星光
    const st = f % 24;
    if (st >= 2 && st <= 18) {
      const sx = 19;
      const sy = 9 - Math.floor((st - 2) / 4);
      const col = st < 8 ? "#fff39c" : "#d9a8ff";
      dot(sx, sy, "#ffffff");
      if (st >= 4 && st <= 14) {
        dot(sx - 1, sy, col);
        dot(sx + 1, sy, col);
        dot(sx, sy - 1, col);
        dot(sx, sy + 1, col);
      }
    }
    const st2 = (f + 12) % 24;
    if (st2 >= 4 && st2 <= 16) {
      dot(4, 9 - Math.floor((st2 - 4) / 4), st2 % 2 ? "#ffe87a" : "#d6a8ff");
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
return char_witch_apprentice_8bit;
},
function(){
const char_doctor_white_8bit = (() => {
  // お医者さん　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211829";
  const PAL = {
    H: "#704c3b", h: "#996c56",
    P: "#ffd2ba", p: "#e09f84", B: "#f28d9e",
    E: "#211829",
    G: "#8cc4e8", g: "#ffffff",
    W: "#fcfdff", w: "#cbd8ea", s: "#92a7c4",
    T: "#398ea3", t: "#64b8c7",
    M: "#424a63", m: "#cbd8ea",
    C: "#8f5936", c: "#d9b07e",
    R: "#e04848",
    D: "#5c3b2c"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 優しく頷いて安心感のある揺れ
    const nod = Math.sin(f * Math.PI * 2 / 48) > 0.35 ? 1 : 0;
    const sway = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.4);

    // 頭（髪・丸眼鏡・笑顔）
    art(8, 3 + nod, [
      ".hhHHHHh.",
      "hHHHHHHHH",
      "HHPPPPPHH",
      "HGgEGgEGH",
      "PGGPPGGPP",
      ".pBPPPBp.",
      "..pPPpp.."
    ]);
    // 丸眼鏡のつる・ハイライト
    px(12, 6 + nod, PAL.M);
    if (f % 48 >= 10 && f % 48 <= 18) {
      dot(10, 6 + nod, "#ffffff");
      dot(14, 6 + nod, "#ffffff");
    }

    // 白衣・聴診器・青いスクラブ
    art(7, 10 + Math.floor(nod * 0.5), [
      "WWMTtTMWW",
      "WWMTtTMWW",
      "WwWmTWWwW",
      "WWwTTTWWP",
      "WWwTTTwWW",
      "wWWtTtWWw",
      "www...www"
    ]);
    // 聴診器の金属チェストピース
    px(14, 13 + Math.floor(nod * 0.5), PAL.M);
    px(14, 14 + Math.floor(nod * 0.5), PAL.m);
    // ズボンと茶色の靴（接地固定）
    art(8, 17, [
      "MMM.MMM",
      "DDD.DDD",
      "DDD.DDD"
    ]);

    // 左手のカルテ（小さく揺れる）
    const cy = 10 + sway;
    art(3, cy, [
      "CCGGc",
      "CWWWC",
      "CWRWC",
      "CWWWC",
      "CwwWC",
      "CCCCC"
    ]);
    px(5, cy, PAL.m);
    px(6, cy, PAL.m);
    px(7, cy + 2, PAL.P);
    px(7, cy + 3, PAL.P);

    // 安心感のある小さな白いひらめき
    const sp = f % 24;
    if (sp >= 12 && sp <= 20) {
      dot(18, 8 - Math.floor((sp - 12) / 3), sp % 2 ? "#e8f8ff" : "#8cc4e8");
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
return char_doctor_white_8bit;
},
function(){
const char_nurse_cap_8bit = (() => {
  // 看護師さん　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291826";
  const PAL = {
    W: "#fcfdff", w: "#cfdced",
    R: "#e63b4b", r: "#ff7a8a",
    H: "#7d4f3d", h: "#a36e56",
    P: "#ffd3bd", p: "#e6a48e", B: "#f78fa7",
    E: "#291826",
    K: "#ffb8cc", k: "#eb8ba8", d: "#c96787"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 優しい小さな足踏みと体の弾み
    const step = Math.floor(f / 12) % 2;
    const bob = (f % 12 >= 3 && f % 12 <= 7) ? 0 : 1;
    const pulseCross = (f % 24 >= 8 && f % 24 <= 15);

    // ナースキャップ（赤十字）
    art(6, 2 + bob, [
      ".WWWRWWW.",
      "WWWRRRWWW",
      "wwWWRWWww"
    ]);
    // 髪と笑顔の顔
    art(5, 5 + bob, [
      ".hHHHHHHh.",
      "HHPPHHPPHH",
      "HHPEPPPEHH",
      "HHBPPPPBHH",
      "H..pPPp..H"
    ]);
    // ピンクの看護師服と救急ポーチ
    const cr = pulseCross ? PAL.r : PAL.R;
    art(5, 10 + bob, [
      ".WWKKKKWW.",
      "KKKWWWWKKK",
      "PKWWWRWWKP",
      ".KWWRRRWK.",
      ".KWWWRWWK.",
      ".kWWWWWWk.",
      "..kkWWkk.."
    ]);
    // 光る赤十字のハイライト
    if (pulseCross) {
      px(10, 12 + bob, PAL.r);
      px(9, 13 + bob, PAL.r);
      px(10, 13 + bob, cr);
      px(11, 13 + bob, PAL.r);
      px(10, 14 + bob, PAL.r);
      dot(10, 13 + bob, "#fff0f3");
    }

    // スカート裾と足踏みシューズ
    art(6, 16, [
      "KKKKKKKK",
      "kddddddk"
    ]);
    const lLift = step === 0 ? 1 : 0;
    const rLift = step === 1 ? 1 : 0;
    art(6, 18 - lLift, ["WWW", "kkw"]);
    art(11, 18 - rLift, ["WWW", "wkk"]);

    // 右上に浮かぶ可愛いピンクの十字・光
    const st = f % 24;
    if (st >= 2 && st <= 20) {
      const hy = 7 - Math.floor((st - 2) / 6);
      const c1 = st < 10 ? "#ff7a98" : "#ffb0c4";
      dot(19, hy, c1);
      dot(18, hy, c1);
      dot(20, hy, c1);
      dot(19, hy - 1, c1);
      dot(19, hy + 1, c1);
      if (st >= 6 && st <= 14) dot(19, hy, "#ffffff");
    }
    // 左下の小さな回復粒子
    if ((f + 10) % 24 < 12) {
      dot(3, 12 - Math.floor(((f + 10) % 24) / 3), "#ffd6e4");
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
return char_nurse_cap_8bit;
},
function(){
const char_police_officer_8bit = (() => {
  // おまわりさん　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191829";
  const PAL = {
    N: "#2b4270", n: "#4969a3", d: "#1b294a",
    V: "#222436",
    G: "#f7c942", g: "#c78e20", Y: "#fff4a8",
    H: "#382e3b",
    P: "#ffd1b3", p: "#e09f84", B: "#f28e9b",
    E: "#191829",
    W: "#eef4ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 敬礼の上下と元気な呼吸
    const sal = Math.sin(f * Math.PI * 2 / 24) > 0.25 ? -1 : 0;
    const bob = Math.sin(f * Math.PI * 2 / 48) > 0.55 ? 1 : 0;

    // 制帽と金エンブレム
    art(6, 2 + bob, [
      "..nNNNNGNN..",
      ".nNNNGGYGGN.",
      ".nNNNgGGgNN.",
      ".VVVVVVVVVV."
    ]);
    // 顔と笑顔
    art(7, 6 + bob, [
      "HHPPHHPPH",
      "HPEPPPEPH",
      ".BPpPpPB.",
      "..ppppp.."
    ]);
    // 紺色制服と金ボタン
    art(7, 10 + bob, [
      "nNNNNNNnN",
      "NNNGNNGNN",
      "NNNNWNNNN",
      "NNNGNNNNN",
      "VVVVGVVVV",
      "NNNN.NNNN"
    ]);
    // 左腕（おろし）
    art(15, 11 + bob, [
      "nN",
      "NN",
      "PP"
    ]);
    // 右腕（キリッと敬礼）
    px(6, 11 + bob, PAL.n);
    px(5, 11 + bob, PAL.n);
    px(4, 10 + bob + sal, PAL.N);
    px(4, 9 + bob + sal, PAL.n);
    px(4, 8 + bob + sal, PAL.N);
    px(5, 7 + bob + sal, PAL.P);
    px(6, 7 + bob + sal, PAL.P);
    px(5, 6 + bob + sal, PAL.P);

    // ズボンと革靴（接地固定）
    art(7, 16, [
      "NNN.NNN",
      "ddd.ddd",
      "VVV.VVV",
      "VVV.VVV"
    ]);

    // 金ボタン・帽章のきらめき
    const gl = f % 24;
    if (gl >= 3 && gl <= 7) {
      dot(11, 3 + bob, "#ffffff");
    } else if (gl >= 12 && gl <= 16) {
      dot(10, 11 + bob, "#ffffff");
      dot(13, 11 + bob, "#fff4a8");
    } else if (gl >= 18 && gl <= 21) {
      dot(11, 14 + bob, "#ffffff");
    }
    // 右上の小さな爽やかきらめき
    if (f % 48 >= 6 && f % 48 <= 18) {
      dot(19, 6 - Math.floor(((f % 48) - 6) / 6), gl % 2 ? "#fff4a8" : "#d8eeff");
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
return char_police_officer_8bit;
},
function(){
const char_firefighter_hero_8bit = (() => {
  // 消防士さん　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211621";
  const PAL = {
    R: "#e03636", r: "#ff6654", d: "#991f28",
    G: "#f7c838", g: "#f2eb74",
    P: "#f5c2a4", p: "#d49375",
    E: "#211621",
    N: "#3c4359", n: "#5b6482", s: "#272c3d",
    B: "#78573a",
    M: "#d4dfeb", m: "#8ca1b8",
    C: "#45b8f5", c: "#99e4ff", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 放水反動の力強い小さな揺れ
    const recoil = (f % 16 < 4) ? 1 : 0;
    const bx = 0 - Math.floor(recoil * 0.5);
    const bob = Math.sin(f * Math.PI * 2 / 24) > 0.5 ? 1 : 0;

    // 赤ヘルメットと黄シールド
    art(4 + bx, 2 + bob, [
      "..rrRRr..",
      ".rRGRGRd.",
      ".rRGGGRd.",
      "dRRRRRRRd"
    ]);
    // 勇敢な顔
    art(5 + bx, 6 + bob, [
      ".PPPPPP.",
      ".PEPPPE.",
      "..pPPp.."
    ]);
    // 防火服と黄色の反射帯
    art(4 + bx, 9 + bob, [
      ".nNNNNNn.",
      "NNRGGGRNN",
      "nNNNNNNNn",
      "NPBBBBMPM",
      "nNGGGGGNn",
      "NNsNNNsNN"
    ]);
    // ズボンと頑丈な長靴（接地固定）
    art(5 + bx, 15, [
      "NNN.NNN",
      "NNN.NNN",
      "ggg.ggg",
      "sss.sss",
      "sss.sss"
    ]);

    // 放水ホースと真鍮ノズル（右向きに構える）
    px(3 + bx, 13 + bob, PAL.B);
    px(3 + bx, 14 + bob, PAL.B);
    px(4 + bx, 14 + bob, PAL.G);
    px(11 + bx, 12 + bob, PAL.G);
    px(12 + bx, 12 + bob, PAL.M);
    px(13 + bx, 12 + bob, PAL.m);
    px(14 + bx, 12 + bob, PAL.M);

    // 水しぶきの噴射（きらめきながら右へ飛ぶ）
    const p = f % 12;
    const wCol = p % 2 === 0 ? PAL.W : PAL.c;
    px(15 + bx, 12 + bob, PAL.c);
    px(16 + bx, 11 + bob, PAL.C);
    px(16 + bx, 12 + bob, wCol);
    px(16 + bx, 13 + bob, PAL.C);
    px(17 + bx, 11 + bob, p < 6 ? PAL.W : PAL.c);
    px(17 + bx, 12 + bob, PAL.C);
    px(17 + bx, 13 + bob, p >= 6 ? PAL.W : PAL.c);

    // 飛散する水滴
    const d1 = (f % 8);
    dot(18 + (d1 % 4), 10 + (d1 < 4 ? 1 : 0), d1 % 2 ? "#ffffff" : "#99e4ff");
    dot(18 + ((d1 + 2) % 4), 13 + (d1 >= 4 ? 1 : 0), "#45b8f5");
    dot(19 + (d1 % 3), 12, d1 < 4 ? "#ffffff" : "#99e4ff");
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
return char_firefighter_hero_8bit;
},
function(){
const char_basketball_player_8bit = (() => {
  // バスケ選手　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241621";
  const PAL = {
    H: "#2e262e", h: "#574a57",
    W: "#fcfdff", w: "#d6dfeb",
    R: "#e03838", r: "#ff6659", d: "#9c1f29",
    P: "#ebb08d", p: "#c78563", M: "#a64d3f",
    E: "#241621",
    O: "#f27c24", o: "#ffae4d", b: "#9e3b10"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 軽快なドリブル（frame=0は丸いボールが高く弾む見栄えの良い位置）
    const ph = ((f + 5) % 12) / 12;
    const arc = Math.abs(Math.sin(ph * Math.PI));
    const ballY = 15 - Math.round(arc * 4);
    const squash = arc < 0.14;
    const bodyDip = arc < 0.45 ? 1 : 0;

    // 頭（ツンツン髪・白赤ヘアバンド・笑顔）
    art(4, 2 + bodyDip, [
      "H.hH.H.H",
      "HHHHHHHH",
      "WWRRRRWW",
      ".PPPPPP.",
      ".PEPPPE.",
      ".pPMMPp."
    ]);
    // ユニフォーム（赤×白の7番）
    art(3, 8 + bodyDip, [
      "PP.WW.PP",
      "P.RRRR.P",
      "..RWWWR.",
      "..RRrWR.",
      "..RdWRR.",
      "..RRRR.."
    ]);
    // 左腕の下向きアクセント
    px(3, 10 + bodyDip, PAL.p);

    // ドリブルする右手（ボールに合わせて上下）
    const handY = Math.min(13, ballY - 2);
    px(11, 9 + bodyDip, PAL.P);
    px(12, 10 + bodyDip, PAL.P);
    px(13, handY, PAL.P);
    px(14, handY, PAL.p);

    // バスパンとスニーカー（接地固定）
    art(5, 14 + Math.floor(bodyDip * 0.5), [
      "RRRRRR",
      "WWW.WW"
    ]);
    art(5, 16, [
      "PP..PP",
      "RR..RR",
      "WW..WW",
      "dW..Wd"
    ]);

    // バスケットボール（丸型＆着地時のみ軽くつぶれる）
    const rot = Math.floor(f / 3) % 2;
    if (squash) {
      art(15, 16, [
        ".oOOOb.",
        "OObOObO",
        "ObOOObO",
        ".bbbbb."
      ]);
      dot(13, 19, "#fff2c2");
      dot(22, 19, "#fff2c2");
    } else {
      if (rot === 0) {
        art(15, ballY, [
          ".oOOb.",
          "oObOOb",
          "ObOOOb",
          "bOObOb",
          ".bbbb."
        ]);
      } else {
        art(15, ballY, [
          ".oOOb.",
          "oOOObO",
          "bbbbbb",
          "OObOOb",
          ".bbbb."
        ]);
      }
    }

    // 躍動感の汗・きらり
    const sp = f % 24;
    if (sp < 12) {
      dot(2, 5 + bodyDip - Math.floor(sp / 6), sp % 2 ? "#ffffff" : "#8ee3ff");
    }
    if (arc > 0.72) {
      dot(21, 9, "#ffe89e");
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
return char_basketball_player_8bit;
}
]);
