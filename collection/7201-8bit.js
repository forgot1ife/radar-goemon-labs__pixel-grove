window.pixelBatch("7201-8bit",[
function(){
const puppet_shadow_performer_8bit = (() => {
  // 影絵棒を操る黒衣の影絵師　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 黒衣（藍墨ランプ）
    d: "#171423", D: "#28233a", m: "#3c3554", h: "#564e74",
    // 肌と帯
    s: "#dfa288", S: "#f7c8ae", o: "#962436", O: "#cc3b44", p: "#f0685c",
    // 竹棒
    b: "#8d6328", B: "#e8be62",
    // 赤い影絵の鳥
    r: "#961e2a", R: "#df4034", f: "#f76c44", g: "#ffa462", y: "#ffe09a",
    e: "#171423", w: "#fff8e8"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const flapWave = Math.sin(ph * 2);
    const armL = flapWave > 0.35 ? -1 : (flapWave < -0.35 ? 1 : 0);
    const armR = -armL;
    const birdX = 6 + (Math.sin(ph) > 0.5 ? 1 : 0);
    const birdY = 3;

    // 手の位置（左右交互に上下させる）
    const hlx = 5, hly = 13 + armL;
    const hrx = 18, hry = 13 + armR;
    const wingY = flapWave > 0.25 ? birdY : birdY + 1;
    const slx = birdX + 2, sly = wingY + 2;
    const srx = birdX + 9, sry = birdY + 3;

    // 二本の細い竹棒（演者の手から頭上の鳥へ斜めに伸びる）
    // postに描くことで頭巾との間の抜けをくっきり確保
    function rod(x0, y0, x1, y1) {
      const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
      for (let i = 0; i <= steps; i++) {
        const rx = Math.round(x0 + (x1 - x0) * i / steps);
        const ry = Math.round(y0 + (y1 - y0) * i / steps);
        dot(rx, ry, i % 3 === 0 ? PAL.B : PAL.b);
      }
    }
    rod(hlx, hly - 1, slx, sly);
    rod(hrx, hry - 1, srx, sry);

    // 頭上で軽やかに羽ばたく赤い影絵鳥（右向き・演者と明確に分離）
    if (flapWave > 0.35) {
      art(birdX, birdY, [
        "..gf....Rg..",
        ".rRfRRffRgy.",
        "rRRRRRRRRRfg",
        "..rRR..rR..."
      ], PAL);
    } else if (flapWave > -0.35) {
      art(birdX, birdY, [
        "........Rg..",
        ".rRfRRffRgy.",
        "rRRRRRRRRRfg",
        ".rRgfR.rR..."
      ], PAL);
    } else {
      art(birdX, birdY, [
        "........Rg..",
        "rRRRRfffRgy.",
        ".rRRfRRRRRfg",
        "..rgf..rR..."
      ], PAL);
    }
    // 透かし目
    px(birdX + 9, birdY + 1, PAL.y);

    // 黒衣の演者の頭巾と顔（鳥との間に明確な空間）
    const hy = 11;
    art(9, hy, [
      ".hmmD.",
      "hSSSDD",
      "SeSSeD",
      "DssssD"
    ], PAL);
    if (f >= 30 && f <= 32) {
      px(10, hy + 2, PAL.s);
      px(13, hy + 2, PAL.s);
    } else {
      px(10, hy + 2, PAL.w);
      px(13, hy + 2, PAL.w);
    }

    // 黒衣の胴体・紅い帯・袴
    art(8, 15, [
      "hmmmDDmD",
      ".ooOpOO.",
      ".DmdmDD.",
      "DmdDDdmD",
      "DDd..dDD",
      "dD....Dd"
    ], PAL);

    // 左右の袖と棒を握る手（上下交互に動く）
    line(8, 15, hlx, hly, PAL.D);
    line(8, 16, hlx + 1, hly + 1, PAL.d);
    px(hlx, hly, PAL.S);
    line(15, 15, hrx, hry, PAL.D);
    line(15, 16, hrx - 1, hry + 1, PAL.d);
    px(hrx, hry, PAL.S);

    // 舞台の小さな光粒（控えめにきらめく）
    const t1 = (f + 6) % 48;
    if (t1 < 10) {
      dot(20, 3, PAL.w);
      if (t1 >= 2 && t1 <= 6) {
        dot(19, 3, PAL.y); dot(21, 3, PAL.y);
        dot(20, 2, PAL.y); dot(20, 4, PAL.y);
      }
    }
    const t2 = (f + 30) % 48;
    if (t2 < 8 && t2 >= 2 && t2 <= 5) {
      dot(3, 4, PAL.y);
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
return puppet_shadow_performer_8bit;
},
function(){
const pomegranate_blossom_bud_8bit = (() => {
  // 朱色の花びらが開くザクロの花　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    w: "#6a3628", W: "#96543a", t: "#bc7a58",
    g: "#173c22", G: "#285e2c", l: "#428636", L: "#6ab044", m: "#9ed462",
    c: "#8a1e20", C: "#c23426", v: "#e85430", V: "#ff8646", q: "#ffc478",
    p: "#981c2c", P: "#d2302e", r: "#f25438", R: "#ff844e", s: "#ffb882",
    y: "#dc8a1c", Y: "#ffc63e", e: "#fffbe0"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.8);
    const sway2 = Math.round(Math.sin(ph - 1.2) * 0.8);
    const glow = Math.sin(ph * 2);

    // 細長い緑の葉（風でそよぐ）
    art(3 + sway, 6, [
      "mL..",
      ".Ll.",
      "..lG"
    ], PAL);
    art(7 + sway2, 5, [
      "m.",
      "Ll",
      "lG"
    ], PAL);
    art(17 + sway, 13, [
      ".lLm",
      "GLl."
    ], PAL);
    art(15 + sway2, 17, [
      "lG..",
      ".Ll.",
      "..mL"
    ], PAL);
    art(4 + sway2, 18, [
      ".Gl",
      "lLm"
    ], PAL);

    // しなる木の枝と花柄
    line(3, 19, 9, 17, PAL.w);
    line(9, 17, 15, 16, PAL.W);
    line(15, 16, 19, 17, PAL.w);
    px(8, 16, PAL.t);
    px(13, 15, PAL.t);
    line(7, 17, 6, 15, PAL.c);
    line(14, 15, 14, 13, PAL.c);

    // 左の艶やかな朱色の丸い蕾
    const by = 10 + (Math.sin(ph) > 0.45 ? 1 : 0);
    art(3, by, [
      ".C.v..",
      ".vVv..",
      "CVqVC.",
      "cvvvC.",
      ".cCC.."
    ], PAL);
    if (glow > 0.3) px(5, by + 2, PAL.e);

    // 右の開いたしわ模様のザクロの花
    const fx = 10 + (Math.sin(ph) > 0.55 ? 1 : 0);
    const fy = 4 + (glow > 0.4 ? 0 : 1);
    art(fx, fy, [
      "..rR..pR..",
      ".rsRprrRp.",
      "rsRrrrrRrp",
      "PrrRYyrRpP",
      ".pRPYeYrp.",
      "pRrRyyRrPp",
      ".prpPRprp.",
      "..CVvVC...",
      "...cCc...."
    ], PAL);

    const cx = fx + 5, cy = fy + 4;
    if (glow > 0.25) {
      px(cx, cy, PAL.e);
      px(cx - 1, cy, PAL.Y);
      px(cx + 1, cy, PAL.Y);
      px(cx, cy - 1, PAL.Y);
    } else {
      px(cx, cy, PAL.Y);
      px(cx - 1, cy, PAL.y);
      px(cx + 1, cy, PAL.y);
    }
    px(fx + 3, fy + 7, PAL.q);

    const t1 = (f + 8) % 48;
    if (t1 < 10) {
      dot(19, 3, PAL.e);
      if (t1 >= 2 && t1 <= 5) {
        dot(18, 3, PAL.Y); dot(20, 3, PAL.Y);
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
return pomegranate_blossom_bud_8bit;
},
function(){
const pelican_throat_pouch_8bit = (() => {
  // ぷっくり膨らむ喉袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    f: "#aba2ae", F: "#d8cfc9", w: "#f0e8dc", W: "#fffcf2",
    b: "#a63a1e", B: "#d86424", o: "#f69236", O: "#ffc45a", y: "#ffeca0",
    r: "#c23430", R: "#eb624e",
    p: "#b87464", P: "#dc9a7c", c: "#f4be9a", C: "#fde0be", q: "#fff6e2",
    e: "#ffcf48", k: "#251728", s: "#5494b8", S: "#8fd4ec", a: "#e8fbff"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const swell = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.9);
    const wobble = Math.sin(ph * 3) * swell;
    const hb = swell > 0.6 ? 0 : 1;
    const drop = Math.round(swell * 5);

    // 1. 喉袋（丸みのあるぷっくりした曲線に！）
    const topY = 9 + hb;
    const leftX = 7;
    const rightX = 19;
    const midX = (leftX + rightX) / 2;
    const halfW = (rightX - leftX) / 2;
    const depth = 4.6 + drop;
    for (let x = leftX; x <= rightX; x++) {
      const u = (x - midX) / halfW; // -1..1
      const arch = Math.sqrt(Math.max(0, 1 - u * u * 0.92));
      const slosh = Math.sin((u + 1) * Math.PI - ph * 2) * swell * 0.55;
      const botY = Math.round(topY + 1 + arch * depth + slosh);
      for (let y = topY; y <= Math.min(20, botY); y++) {
        const v = (y - topY) / Math.max(2, botY - topY);
        let col = PAL.C;
        if (y === topY) col = PAL.B;
        else if (v > 0.78) col = PAL.p;
        else if (v > 0.52) col = PAL.P;
        else if (v > 0.25) col = PAL.c;
        if (y > topY && v < 0.75 && swell < 0.5 && (x === 10 || x === 13 || x === 16)) {
          col = PAL.P;
        }
        px(x, y, col);
      }
    }
    const gx = 13 + Math.round(wobble * 0.6);
    const gy = topY + 2 + Math.round(depth * 0.28);
    px(gx - 1, gy, PAL.q);
    px(gx, gy, PAL.q);
    px(gx + 1, gy, PAL.C);
    if (swell > 0.45) {
      px(gx - 1, gy + 1, PAL.q);
      px(gx, gy + 1, PAL.q);
    }

    // 2. 左側の頭・首の丸い羽毛バスト（喉袋と一体につなげる）
    art(3, 4 + hb, [
      "..WWW..",
      ".WWWWW.",
      "fWWWWW.",
      ".FFwWW.",
      ".fFFFw.",
      ".fFFFF.",
      ".fFFFF.",
      ".ffFFF.",
      ".fFFFF.",
      ".ffFFF.",
      "..fFF.."
    ], PAL);
    px(2, 6 + hb, PAL.w);
    px(2, 7 + hb, PAL.F);
    art(4, 15, ["fFFw.", "ffFF."], PAL);

    // 目の周りの肌色リングとくっきりした目
    px(6, 5 + hb, PAL.c);
    px(7, 5 + hb, PAL.c);
    px(6, 7 + hb, PAL.c);
    px(7, 7 + hb, PAL.c);
    if (f >= 18 && f <= 21) {
      px(6, 6 + hb, PAL.k);
      px(7, 6 + hb, PAL.k);
    } else {
      px(6, 6 + hb, PAL.e);
      px(7, 6 + hb, PAL.k);
      px(7, 5 + hb, PAL.W);
    }

    // 3. 長い橙色の上くちばしと先端の赤いフック
    const by = 6 + hb;
    line(8, by, 19, by, PAL.O);
    line(8, by + 1, 19, by + 1, PAL.o);
    line(8, by + 2, 19, by + 2, PAL.b);
    const sx = 9 + Math.floor((f % 24) / 24 * 10);
    px(sx, by, PAL.y);
    px(19, by + 1, PAL.R);
    px(20, by + 1, PAL.R);
    px(20, by + 2, PAL.r);
    px(20, by + 3, PAL.r);
    px(19, by + 3, PAL.R);

    // 4. 絞られるときにくちばし先から落ちる水滴
    const d1 = (f - 28 + 48) % 48;
    if (d1 < 14) {
      const dy = 11 + hb + Math.floor(d1 * d1 * 0.06);
      if (dy <= 21) {
        dot(20, dy, PAL.S);
        dot(20, dy - 1, PAL.a);
        if (dy < 21) dot(20, dy + 1, PAL.s);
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
return pelican_throat_pouch_8bit;
},
function(){
const an_butter_brioche_8bit = (() => {
  // 厚切りバターを挟むあんバターパン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    c: "#8a3c16", C: "#bc5f1e", o: "#e28c2c", O: "#f8be4c", h: "#ffe488", H: "#fff6cc",
    m: "#dcba84", M: "#f5e0b0",
    a: "#4a1b2a", A: "#702c38", r: "#9a444a", p: "#ec9c94",
    b: "#d49820", B: "#f2c844", y: "#ffe678", Y: "#fff9c4", w: "#ffffff"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bounce = Math.sin(ph * 2);
    const lift = bounce > 0.3 ? 1 : 0;
    const topLift = bounce > 0.65 ? 2 : (bounce > 0.05 ? 1 : 0);

    // 1. 下半分の焼き上げたブリオッシュパン（x:3..20 内に収める）
    const botY = 15 - lift;
    art(3, botY, [
      ".mMMMMMMMMMMMMMMm.",
      "CMMMMMMMMMMMMMMMMC",
      "cCCooooooooooooCCc",
      ".ccCCCCCCCCCCCCcc.",
      "..cccccccccccccc.."
    ], PAL);

    // 2. たっぷり溢れる艶やかな小豆餡
    const azY = 12 - lift;
    art(4, azY, [
      ".AArAArrAArAArrA.",
      "AapAAApAApAAApArA",
      "aaAAaAaaAAaAaaAAa",
      ".aaaAAaaAAaaAAaa."
    ], PAL);
    const gl = Math.floor(f / 8) % 3;
    px(6 + gl * 4, azY + 1, PAL.p);

    // 3. 厚切り黄色い四角バター（角がくっきり立ってきらり）
    const btY = 10 - lift;
    art(9, btY, [
      "...YYYYy...",
      ".YYYYYyyy..",
      "YYyyBbbbb..",
      "yybbBBBbb..",
      ".bbBBbb...."
    ], PAL);
    const sx = Math.floor((f % 24) / 24 * 12);
    if (sx >= 1 && sx <= 7) {
      px(9 + sx, btY + 1, PAL.w);
      px(9 + sx, btY + 2, PAL.Y);
    }

    // 4. 丸くふっくら焼けた上パンのドーム
    const upY = 5 - topLift;
    art(3, upY, [
      ".....OOOOOOoo.....",
      "...OOHHOOOOOOCc...",
      "..OOHhOOOOOOoCCc..",
      ".COOOOOOOOOOoCCCc.",
      ".COooooooooooCCCc.",
      "mMMMMMooooooCCCCCC",
      ".mmmmMooooooooCCc."
    ], PAL);
    px(16, upY + 2, PAL.c);
    px(17, upY + 3, PAL.c);

    // 5. バターの角とパンの艶がきらり
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) {
      const kx = 12, ky = btY + 2;
      dot(kx, ky, PAL.w);
      if (t1 >= 2 && t1 <= 6) {
        dot(kx - 1, ky, PAL.Y); dot(kx + 1, ky, PAL.Y);
        dot(kx, ky - 1, PAL.Y); dot(kx, ky + 1, PAL.Y);
      }
    }
    const t2 = (f - 30 + 48) % 48;
    if (t2 < 8) {
      const kx = 6, ky = upY + 1;
      dot(kx, ky, PAL.w);
      if (t2 >= 2 && t2 <= 5) {
        dot(kx - 1, ky, PAL.H); dot(kx + 1, ky, PAL.H);
        dot(kx, ky - 1, PAL.H); dot(kx, ky + 1, PAL.H);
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
return an_butter_brioche_8bit;
},
function(){
const smart_door_peephole_cam_8bit = (() => {
  // 玄関扉用の小型ドアモニター機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 銀アルミ筐体
    m: "#44506a", M: "#6b7994", s: "#98a6be", S: "#c8d4e6", w: "#eef4fc",
    // レンズ・ガラス
    d: "#1a2030", g: "#163458", G: "#246094", b: "#4aa0d8", B: "#9ce6ff", W: "#ffffff",
    // 液晶モニター画面
    n: "#081224", N: "#0e2240", c: "#163862", C: "#286ca4", q: "#52b6ee", Q: "#b4f4ff",
    // 緑待機灯
    e: "#18462c", E: "#247e42", l: "#3ad268", L: "#a4ffb4"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const scanY = Math.floor(((f + 8) % 24) / 24 * 8); // 0..7 走査線が2回流れる
    const ledGlow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. 本体アルミ筐体（角丸・立体ベベル）
    art(3, 5, [
      ".wwwwwwwwwwwwwwww.",
      "wSSSSSSSSSSSSSSSSM",
      "wSSssssssssssssssM",
      "wSSssssssssssssssM",
      "wSSssssssssssssssM",
      "wSSssssssssssssssM",
      "wSSssssssssssssssM",
      "wSssssssssssssssMm",
      "wsssssssssssssssMm",
      "wsssssssssssssssMm",
      "wsssssssssssssssMm",
      "wsssssssssssssssMm",
      "wMMMMMMMMMMMMMMMMm",
      ".mmmmmmmmmmmmmmmm."
    ], PAL);

    // 四隅の精密小ネジ
    px(4, 6, PAL.m); px(19, 6, PAL.m);
    px(4, 17, PAL.m); px(19, 17, PAL.m);

    // 2. 左側：丸い銀カメラレンズと下部のスピーカー穴
    art(5, 7, [
      ".wSSm.",
      "SdgGdm",
      "dgBGdm",
      "dgGbdm",
      "mddgdm",
      ".mmmm."
    ], PAL);
    // レンズ上の小さな反射移動
    const rx = 7 + (Math.sin(ph) > 0.35 ? 1 : 0);
    px(rx, 9, PAL.W);
    px(8, 10, PAL.b);

    // スピーカーの細いスリット
    rect(5, 14, 5, 1, PAL.m);
    rect(5, 16, 5, 1, PAL.m);
    px(5, 15, PAL.S);

    // 3. 右側：四角い青液晶モニター（来客シルエット＋走る走査線）
    rect(11, 6, 8, 9, PAL.d); // 暗枠ベゼル
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < 6; i++) {
        let col = PAL.N;
        if (i === 0 || i === 5 || j === 0) col = PAL.n;
        // 来客アイコン風の淡い表示
        if ((i === 2 || i === 3) && (j === 2 || j === 3)) col = PAL.c;
        if (i >= 1 && i <= 4 && (j === 5 || j === 6)) col = PAL.c;
        // 走る青い走査線と残光
        const dy = j - scanY;
        if (dy === 0) col = PAL.Q;
        else if (dy === -1) col = PAL.q;
        else if (dy === -2) col = PAL.C;
        px(12 + i, 7 + j, col);
      }
    }
    // 画面右上の極小待機ドット
    px(17, 7, ledGlow > 0.55 ? PAL.L : PAL.E);

    // 4. 緑の待機灯LEDと呼び出しボタン（暗ベゼル付きで視認性アップ）
    const ledCol = ledGlow > 0.65 ? PAL.L : (ledGlow > 0.25 ? PAL.l : PAL.e);
    px(11, 16, PAL.d);
    px(12, 16, ledCol);
    px(13, 16, ledGlow > 0.6 ? PAL.E : PAL.d);

    // 通話・確認ボタン
    rect(15, 15, 4, 2, PAL.M);
    rect(15, 15, 4, 1, PAL.w);
    px(16, 16, PAL.q);
    px(17, 16, PAL.q);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return smart_door_peephole_cam_8bit;
},
function(){
const mountain_funicular_car_8bit = (() => {
  // 斜めに傾いた赤い急坂ケーブル車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 急坂レール・枕木
    t: "#504656", T: "#786e82", s: "#a6a0b4", w: "#643a2a",
    // 赤い車体
    r: "#8a1c2a", R: "#c22e30", o: "#e84a3c", O: "#ff7e5c",
    // クリーム屋根・帯
    c: "#c8bdb0", C: "#eae0d0", h: "#fffcf0",
    // 金トリム・ライト
    y: "#dfa42c", Y: "#ffdc64", e: "#fff8c4",
    // 窓ガラス
    g: "#1a304c", G: "#2a567e", b: "#5092be", B: "#94d2ee", W: "#e8f8ff",
    // 車輪・台車
    i: "#38364a", I: "#605e76"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const travel = Math.sin(ph);
    // 斜めレールに沿って滑らかに往復
    const dx = Math.round(travel * 1.15);
    const dy = Math.round(-travel * 0.85);
    const glint = (f % 32) / 32;

    // 1. 急坂の鋼鉄レールと枕木（背景土台）
    for (let k = 0; k < 6; k++) {
      const bx = 4 + k * 3;
      const by = 19 - k * 2;
      px(bx, by + 1, PAL.w);
      px(bx + 1, by + 1, PAL.w);
    }
    line(3, 20, 20, 8, PAL.t);
    line(3, 19, 20, 7, PAL.s);

    // 2. 斜めの台車と車輪
    const cx = 4 + dx;
    const cy = 11 + dy;
    line(cx + 1, cy + 7, cx + 13, cy - 1, PAL.i);
    // 車輪2つ
    px(cx + 3, cy + 7, PAL.I); px(cx + 4, cy + 6, PAL.i);
    px(cx + 11, cy + 1, PAL.I); px(cx + 12, cy, PAL.i);

    // 3. 階段状に3段並ぶ可愛い赤い登山車両
    const tiers = [
      { x: cx,     y: cy,     h: 5 },
      { x: cx + 4, y: cy - 3, h: 5 },
      { x: cx + 8, y: cy - 6, h: 5 }
    ];
    for (let idx = 0; idx < tiers.length; idx++) {
      const t = tiers[idx];
      // クリーム屋根
      line(t.x, t.y - 1, t.x + 4, t.y - 1, PAL.h);
      px(t.x + 4, t.y - 1, PAL.C);
      // 窓枠とパノラマ窓
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 2; j++) {
          let col = i === 0 ? PAL.O : (i === 4 ? PAL.r : PAL.R);
          if (i >= 1 && i <= 3) {
            col = j === 0 ? PAL.b : PAL.G;
            if (i === 1 && j === 0) col = PAL.B;
            const gp = glint * 18 - 3;
            if (Math.abs((t.x + i - cx) - gp) < 1.0) col = PAL.W;
          }
          px(t.x + i, t.y + j, col);
        }
      }
      // クリーム＋金トリム帯
      for (let i = 0; i < 5; i++) {
        px(t.x + i, t.y + 2, i === 0 ? PAL.h : PAL.C);
        px(t.x + i, t.y + 3, PAL.y);
      }
      // 赤い下半身
      for (let i = 0; i < 5; i++) {
        px(t.x + i, t.y + 4, i === 0 ? PAL.o : (i === 4 ? PAL.r : PAL.R));
        px(t.x + i, t.y + 5, i < 2 ? PAL.R : PAL.r);
      }
    }
    // 屋根上ベンチレーター
    px(tiers[1].x + 1, tiers[1].y - 2, PAL.C);
    px(tiers[1].x + 2, tiers[1].y - 2, PAL.h);

    // 先頭の丸いヘッドライト
    const lx = tiers[2].x + 4;
    const ly = tiers[2].y + 3;
    px(lx, ly, PAL.Y);
    const tw = (f + 4) % 48;
    if (tw < 10) {
      px(lx, ly, PAL.e);
      if (tw >= 2 && tw <= 6) {
        dot(lx + 1, ly, PAL.e);
        dot(lx, ly - 1, PAL.Y);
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
return mountain_funicular_car_8bit;
},
function(){
const airport_windsock_pole_8bit = (() => {
  // 風向きを示す赤白縞の吹き流し柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 白い細高いポール
    p: "#7b86a0", P: "#aeb8cc", w: "#dbe3f0", W: "#f7faff",
    // コンクリート土台
    b: "#4a4858", B: "#727084", s: "#a09fb2",
    // 吹き流し赤縞
    r: "#9a202c", R: "#d43436", o: "#f45c4c",
    // 吹き流し白縞
    c: "#bcc2d4", C: "#e2e6f2", q: "#ffffff",
    // 航空灯・風線
    y: "#ff9e38", Y: "#fff2a4", a: "#7ec8ec", A: "#e6f8ff"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const poleX = 5;

    // 1. 台座コンクリートと白い細高いポール
    for (let i = 3; i <= 7; i++) {
      px(i, 20, i === 7 ? PAL.b : PAL.B);
      px(i, 19, i === 3 ? PAL.s : PAL.B);
    }
    px(4, 18, PAL.W); px(5, 18, PAL.w); px(6, 18, PAL.p);
    for (let y = 5; y <= 17; y++) {
      const band = (y === 12);
      px(poleX, y, band ? PAL.R : PAL.W);
      px(poleX + 1, y, band ? PAL.r : PAL.P);
    }
    // 頂上の航空灯
    px(poleX, 4, (f % 24) < 12 ? PAL.Y : PAL.y);
    px(poleX + 1, 4, PAL.y);
    if ((f % 24) >= 2 && (f % 24) <= 6) {
      dot(poleX, 2, PAL.Y);
    }

    // 2. 吹き流し口の支持金具
    px(7, 6, PAL.P);
    px(7, 9, PAL.p);
    px(8, 7, PAL.w);

    // 3. 強い風を受けて先端まで波打つ赤白5段縞の円錐布筒
    const x0 = 8, len = 13; // x: 8..21
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const x = x0 + i;
      const amp = 0.5 + t * 2.6;
      const droop = t * t * 1.4;
      const wave = Math.sin(t * 5.0 - ph * 3.0) * amp;
      const cy = 7.6 + droop + wave;
      const halfH = Math.max(1.0, 2.7 - t * 1.65);
      const band = Math.min(4, Math.floor(t * 5));
      const isRed = (band % 2 === 0);
      const yLo = Math.max(3, Math.round(cy - halfH));
      const yHi = Math.min(16, Math.round(cy + halfH));
      for (let y = yLo; y <= yHi; y++) {
        const isTop = (y === yLo);
        const isBot = (y === yHi && yHi > yLo);
        let col;
        if (isRed) col = isTop ? PAL.o : (isBot ? PAL.r : PAL.R);
        else col = isTop ? PAL.q : (isBot ? PAL.c : PAL.C);
        px(x, y, col);
      }
    }

    // 4. 先端を吹き抜ける風筋（強い風を視覚化）
    for (let k = 0; k < 2; k++) {
      const wf = (f + k * 24) % 48;
      if (wf < 20) {
        const sx = 16 + Math.floor(wf / 20 * 5);
        const sy = k === 0 ? 3 : 15;
        dot(sx, sy, PAL.A);
        if (sx + 1 <= 22) dot(sx + 1, sy, PAL.a);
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
return airport_windsock_pole_8bit;
},
function(){
const kite_reel_spool_play_8bit = (() => {
  // 糸を巻き取る木製凧糸巻き　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function hexPts(cx, cy, r, ang) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 木製枠
    d: "#422114", w: "#6e3c20", W: "#9c5e32", l: "#ca884c", L: "#e8b472",
    // 鮮やかな赤い凧糸
    r: "#8e1c2a", R: "#c62e32", o: "#ea4a42", O: "#ff7e66", q: "#ffb8a4",
    // 真鍮留め具
    y: "#b88a38", Y: "#f0c858", e: "#fff2a8"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const rot = ph;
    const fx = 10, fy = 13;
    const bx = 13, by = 10;
    const R = 6.2;

    // 1. 奥の木製六角フランジ（わずかにのぞかせて立体感）
    poly(hexPts(bx, by, R, rot), (x, y) => (y < by ? PAL.W : PAL.w));

    // 2. たっぷり巻かれた赤い凧糸ドラム（奥枠と手前枠の間に赤い糸束をくっきり！）
    poly([
      [fx - 4.2, fy - 4.2],
      [bx - 4.2, by - 4.2],
      [bx + 4.4, by + 4.4],
      [fx + 4.4, fy + 4.4]
    ], (x, y) => {
      const coil = ((x + y + Math.floor(f / 4)) % 2 === 0);
      return y < fy - 2 ? (coil ? PAL.O : PAL.o) : (coil ? PAL.R : PAL.r);
    });

    // 3. ぴんと張って右上へ伸びる赤い凧糸
    const twang = Math.sin(ph * 4) > 0.5 ? 0 : 1;
    line(15, 8, 20, 3 + twang, PAL.o);
    const gt = (f % 16) / 16;
    px(Math.round(15 + 5 * gt), Math.round(8 + (3 + twang - 8) * gt), PAL.q);
    px(20, 3 + twang, PAL.Y);

    // 4. 手前の木製六角枠（外リム＋内側は鮮やかな赤い巻き糸がくっきり見える！）
    poly(hexPts(fx, fy, R, rot), (x, y) => {
      const d = (y - fy) * 0.4 + (x - fx) * 0.2;
      return d < -1.5 ? PAL.L : (d < 1.5 ? PAL.l : PAL.W);
    });
    // 大きな赤い巻き糸コア（六角枠の窓越しにたっぷり赤く見せる！）
    for (let y = fy - 4; y <= fy + 4; y++) {
      for (let x = fx - 4; x <= fx + 4; x++) {
        const dx = x - fx, dy = y - fy;
        const dist = Math.hypot(dx, dy);
        if (dist <= 4.3 && dist >= 1.4) {
          const coil = ((x + y + Math.floor(f / 3)) % 2 === 0);
          px(x, y, dy < 0 ? (coil ? PAL.O : PAL.o) : (coil ? PAL.o : PAL.R));
        }
      }
    }
    // 回転する3本の木製スポーク（くるくる回る動きが一目瞭然！）
    for (let i = 0; i < 3; i++) {
      const a = rot + i * (Math.PI * 2 / 3);
      line(
        fx + Math.cos(a) * 1.4,
        fy + Math.sin(a) * 1.4,
        fx + Math.cos(a) * 4.5,
        fy + Math.sin(a) * 4.5,
        i === 0 ? PAL.L : PAL.W
      );
    }

    // 中央ハブの木座と真鍮留め鋲
    px(fx - 1, fy, PAL.l); px(fx + 1, fy, PAL.w);
    px(fx, fy - 1, PAL.L); px(fx, fy + 1, PAL.w);
    px(fx, fy, PAL.Y);

    // 5. くるくる回る赤い持ち手ノブ
    const ha = rot + 0.35;
    const hx = Math.round(fx + Math.cos(ha) * 5.0);
    const hy = Math.round(fy + Math.sin(ha) * 5.0);
    px(hx, hy, PAL.o);
    px(hx - 1, hy, PAL.O);
    px(hx, hy + 1, PAL.R);
    px(hx - 1, hy + 1, PAL.r);

    // 糸先の小さなきらめき
    const tw = (f + 12) % 48;
    if (tw < 8 && tw >= 2 && tw <= 5) {
      dot(21, 2 + twang, PAL.e);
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
return kite_reel_spool_play_8bit;
},
function(){
const fig_milk_smoothie_jar_8bit = (() => {
  // 果肉がマーブルのイチジクミルク　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 透明ガラス瓶
    g: "#7d9cb8", G: "#b6d2e6", c: "#e4f4fc", w: "#ffffff",
    // 乳白色のミルク
    m: "#dbd0d6", M: "#f2ecea", W: "#fffdf9",
    // 紫紅色のイチジク果肉
    f: "#6e1c42", F: "#a42e5c", p: "#d45074", P: "#f2889c", q: "#ffc4cc",
    // 種と皮
    s: "#ffd884", e: "#3a223c", E: "#683c5c",
    // 赤いストロー
    r: "#b82432", R: "#e84644", o: "#ff8678"
  };

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const slosh = Math.sin(ph * 2);
    const gleamX = 6 + ((f % 48) / 48) * 11;

    // 1. 赤いストロー（斜め上右へ伸びる）
    const sx = 18 + (Math.sin(ph * 2) > 0.6 ? 0 : 0);
    line(12, 9, sx, 3, PAL.R);
    line(13, 9, sx, 4, PAL.r);
    px(15, 6, PAL.o);
    px(17, 4, PAL.w);

    // 2. 広口ガラス瓶本体（x:6..16, y:7..20）
    for (let y = 10; y <= 19; y++) {
      for (let x = 6; x <= 16; x++) {
        // 外側ガラス壁
        if (x === 6) { px(x, y, PAL.c); continue; }
        if (x === 16) { px(x, y, PAL.g); continue; }
        const t = (y - 10) / 9;
        const u = (x - 11) / 5;
        const surf = 10.6 + Math.sin(u * 2.2 + ph * 2) * slosh * 0.7;
        if (y < surf) {
          // 瓶内の空きガラス
          px(x, y, x === 7 ? PAL.c : PAL.G);
          continue;
        }
        // イチジク果肉マーブル模様（コントラスト鮮やか）
        const wave = Math.sin(u * 2.4 + t * 5.6 + Math.sin(ph) * 0.6) * 0.42;
        const isFig = t > 0.64 + wave * 0.25 || (t > 0.28 && t < 0.56 && wave > 0.0);
        const isPink = !isFig && wave > -0.15 && t > 0.18;
        if (isFig) {
          let col = t > 0.72 ? PAL.f : (u < -0.1 ? PAL.p : PAL.F);
          if (Math.abs(x - gleamX) < 0.9 && t > 0.25 && t < 0.85) col = PAL.q;
          px(x, y, col);
        } else if (isPink) {
          px(x, y, PAL.P);
        } else {
          px(x, y, u > 0.42 ? PAL.m : (u < -0.15 ? PAL.W : PAL.M));
        }
      }
    }
    // プチプチ種粒
    px(9, 18, PAL.s); px(13, 17, PAL.s); px(11, 19, PAL.s); px(14, 15, PAL.s);

    // 液面の揺れる上面ミルク
    const sy = Math.round(10 + slosh * 0.35);
    for (let x = 7; x <= 15; x++) {
      px(x, sy, (x === 10 || x === 11) ? PAL.P : PAL.W);
    }
    // ガラス内ストロー透け
    px(12, sy, PAL.o);
    px(11, sy + 1, PAL.p);

    // ガラスの厚底
    for (let x = 7; x <= 15; x++) px(x, 20, x < 10 ? PAL.c : (x > 13 ? PAL.g : PAL.G));
    // 広口リム（ねじ口）
    for (let x = 7; x <= 15; x++) {
      px(x, 7, x < 10 ? PAL.w : PAL.G);
      px(x, 8, x === 7 ? PAL.c : (x === 15 ? PAL.g : PAL.G));
      px(x, 9, x < 12 ? PAL.G : PAL.g);
    }
    // 瓶左の縦ハイライト
    line(7, 11, 7, 18, PAL.w);
    // ストロー口元を縁の上に再描画
    px(13, 7, PAL.R);
    px(14, 6, PAL.o);

    // 3. 左縁の半切りイチジク飾り
    const fy = 8 + (Math.sin(ph) > 0.45 ? 0 : 0);
    px(5, fy - 1, PAL.E); px(6, fy - 1, PAL.E); px(7, fy - 1, PAL.e);
    px(4, fy, PAL.E);     px(5, fy, PAL.M);     px(6, fy, PAL.p);     px(7, fy, PAL.E);
    px(4, fy + 1, PAL.e); px(5, fy + 1, PAL.F); px(6, fy + 1, PAL.s); px(7, fy + 1, PAL.M);
    px(5, fy + 2, PAL.e); px(6, fy + 2, PAL.e);

    // 4. きらめき星
    const t1 = (f + 4) % 48;
    if (t1 < 10 && t1 >= 2 && t1 <= 6) {
      dot(6, 13, PAL.w);
      dot(5, 13, PAL.q); dot(7, 13, PAL.q);
    }
    const t2 = (f + 28) % 48;
    if (t2 < 8 && t2 >= 2 && t2 <= 5) {
      dot(17, 16, PAL.w);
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
return fig_milk_smoothie_jar_8bit;
},
function(){
const lotus_pond_morning_mist_8bit = (() => {
  // 朝霧の蓮池に咲く桃色の大輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    // 苔の池縁
    s: "#30483e", S: "#486a52", t: "#6b9464",
    // 水面
    w: "#142a42", W: "#1e4260", b: "#2c6482", B: "#4890aa",
    // 蓮の丸葉
    g: "#225a34", G: "#368040", l: "#5ba84e", L: "#8cce64",
    // 桃色の蓮の花
    p: "#a63060", P: "#d85884", r: "#f488aa", R: "#ffc2d6", q: "#fff0f4",
    // 黄金花芯
    y: "#f0b82c", Y: "#fff298",
    // 朝霧と露
    m: "#d8e8f2", M: "#eff7fc", e: "#ffffff"
  };

  function inPond(x, y) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return false;
    if ((x === 3 || x === 20) && (y === 3 || y === 20)) return false;
    return true;
  }
  function ppx(x, y, c) {
    if (inPond(Math.round(x), Math.round(y))) px(x, y, c);
  }
  function pad(cx, cy, rx, ry, notchX, notchY) {
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1.0) continue;
        if (x === cx + notchX && y === cy + notchY) continue;
        const c = (y < cy) ? PAL.L : ((x === cx && y === cy) ? PAL.L : (v > 0.45 ? PAL.g : PAL.l));
        ppx(x, y, (y === cy + ry || x === cx + rx) ? PAL.G : c);
      }
    }
  }
  function lotusBig(cx, cy) {
    ppx(cx - 2, cy - 1, PAL.P); ppx(cx + 2, cy - 1, PAL.P);
    ppx(cx - 2, cy, PAL.r);     ppx(cx + 2, cy, PAL.r);
    ppx(cx - 1, cy - 2, PAL.r); ppx(cx + 1, cy - 2, PAL.r);
    ppx(cx, cy - 2, PAL.q);
    ppx(cx - 1, cy - 1, PAL.R); ppx(cx + 1, cy - 1, PAL.R);
    ppx(cx, cy - 1, PAL.Y);
    ppx(cx - 1, cy, PAL.r);     ppx(cx + 1, cy, PAL.r);
    ppx(cx, cy, PAL.y);
    ppx(cx - 1, cy + 1, PAL.p); ppx(cx + 1, cy + 1, PAL.p);
    ppx(cx, cy + 1, PAL.P);
    ppx(cx - 3, cy, PAL.p);     ppx(cx + 3, cy, PAL.p);
  }
  function lotusSmall(cx, cy) {
    ppx(cx - 1, cy, PAL.r); ppx(cx + 1, cy, PAL.r);
    ppx(cx, cy - 1, PAL.q);
    ppx(cx, cy, PAL.Y);
    ppx(cx, cy + 1, PAL.P);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob1 = Math.sin(ph) > 0.55 ? -1 : 0;
    const bob2 = Math.sin(ph + 1.8) > 0.55 ? 1 : 0;

    // 1. 静かな朝の水面と苔むした縁
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inPond(x, y)) continue;
        const border = x === 3 || x === 20 || y === 3 || y === 20 ||
          ((x === 4 || x === 19) && (y === 4 || y === 19));
        if (border) {
          px(x, y, y < 11 ? PAL.t : (y < 16 ? PAL.S : PAL.s));
          continue;
        }
        const t = (y - 4) / 15;
        let col = t < 0.35 ? PAL.b : (t < 0.7 ? PAL.W : PAL.w);
        if (Math.sin(y * 1.1 + x * 0.4 + ph) > 0.65 && (x + Math.floor(f / 6)) % 5 === 0) {
          col = PAL.B;
        }
        px(x, y, col);
      }
    }

    // 2. 水面を埋める大きな緑の丸葉
    pad(7, 7, 3, 2, 1, 1);
    pad(15, 7, 3, 2, -1, 1);
    pad(6, 16, 3, 2, 2, -1);
    pad(15, 16, 3, 2, -2, -1);
    pad(11, 13, 4, 2, 0, 2);
    pad(18, 11, 2, 2, -1, 0);

    // 3. 奥を静かに漂う朝霧
    const m1 = 3 + ((Math.floor(f * 0.5)) % 18);
    for (let i = 0; i < 6; i++) {
      const mx = 3 + ((m1 + i) % 18);
      if (mx > 3 && mx < 20) ppx(mx, 5, i === 2 || i === 3 ? PAL.e : PAL.m);
    }

    // 4. 点在する桃色の蓮の花（手前に大輪！）
    lotusSmall(16, 6 + bob2);
    lotusSmall(16, 15 + bob1);
    lotusBig(9, 11 + bob1);

    // 5. 手前を漂う白い朝霧帯
    const m2 = 20 - ((Math.floor((f + 16) * 0.45)) % 18);
    for (let i = 0; i < 7; i++) {
      const mx = 3 + ((m2 + i) % 18);
      if (mx > 3 && mx < 20) ppx(mx, 18, (i >= 1 && i <= 4) ? PAL.M : PAL.m);
    }

    // 6. 葉の上で繊細にきらめく朝露
    const d1 = (f + 4) % 48;
    const d2 = (f + 26) % 48;
    ppx(6, 16, d1 < 10 ? PAL.e : PAL.m);
    if (d1 >= 2 && d1 <= 6) {
      ppx(5, 16, PAL.M); ppx(7, 16, PAL.M);
    }
    ppx(12, 13, d2 < 10 ? PAL.e : PAL.m);
    if (d2 >= 2 && d2 <= 6) {
      ppx(12, 12, PAL.M);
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
return lotus_pond_morning_mist_8bit;
}
]);
