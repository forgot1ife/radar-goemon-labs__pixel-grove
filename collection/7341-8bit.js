window.pixelBatch("7341-8bit",[
function(){
const keyhole_mimic_locket_8bit = (() => {
  // 小さな舌を出す黄金の錠前おばけ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    G: "#ffe26a", g: "#f2b22e", d: "#c47614", r: "#8a4a0c",
    S: "#f0f6ff", s: "#9fb0c8", a: "#62728a",
    E: "#221224", Y: "#fff25e",
    T: "#ff4868", t: "#ffa0b0"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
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
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    const open = (f % 24) >= 6 && (f % 24) <= 15 ? -1 : 0;
    const flap = Math.sin(ph * 4) > 0 ? -1 : 1;

    // 銀の小翼（左右）
    art(3, 10 + bob + flap, [
      "SS.",
      "ssS",
      "aa."
    ]);
    art(18, 10 + bob + flap, [
      ".SS",
      "Sss",
      ".aa"
    ]);

    // 錠前の銀の輪っか（ぱかぱか開閉）
    const sy = 4 + bob + open;
    art(8, sy, [
      ".SSSSSS.",
      "SSssssSS",
      "Ss....sS",
      "sa....as"
    ]);
    // 開いた時は右足が少し浮く
    if (open === 0) {
      px(8, sy + 4, PAL.a); px(9, sy + 4, PAL.s);
      px(14, sy + 4, PAL.s); px(15, sy + 4, PAL.a);
    } else {
      px(8, sy + 4, PAL.a); px(9, sy + 4, PAL.s);
    }

    // 黄金の南京錠本体
    art(6, 9 + bob, [
      ".GGGGGGGGGG.",
      "GGgggggggggd",
      "GGEYggggYEGd",
      "GgEEggggEEgd",
      "GgggEEEEgggd",
      "GgggEEEEgggd",
      "dggggTTggggd",
      "ddgggttgggdd",
      ".rddddddddr."
    ]);
    // いたずらな赤い舌がひょこっと揺れる
    const tx = Math.sin(ph * 2) > 0 ? 11 : 12;
    px(tx, 17 + bob, PAL.T);
    px(tx, 18 + bob, PAL.t);
    // 右下の鋲
    px(7, 16 + bob, PAL.r);
    px(16, 16 + bob, PAL.r);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return keyhole_mimic_locket_8bit;
},
function(){
const electric_lint_vacuum_dock_8bit = (() => {
  // 充電台付きの電動糸くず吸引器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#18242a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    H: "#b8f8de", M: "#5ccaa4", m: "#2e8f72",
    D: "#7b8fa6", d: "#506074", b: "#323f50",
    R: "#ff5c72", r: "#c42e44",
    L: "#5effcc", W: "#eefaff", C: "#80e8ff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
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
    // 充電スタンドの台座
    art(8, 16, [
      "...DDDDDDDDD",
      ".DDDDDDDDDDd",
      "dddddLLddddb",
      "bbbbbbbbbbbb"
    ]);
    // 充電ランプの優しい点滅
    const led = Math.sin((f / N) * Math.PI * 4) > 0 ? "#8effda" : "#2eb890";
    px(14, 18, led);
    px(15, 18, led);

    // 充電スタンドの背面ネック
    art(17, 11, [
      ".Dd",
      "Ddb",
      "ddb",
      "ddb",
      "ddb"
    ]);

    // ミントグリーンのハンディ吸引機（左向き）
    art(6, 5, [
      "........HHHH..",
      "......HHM..MH.",
      "....HHMMMMMMM.",
      ".d.HMMMMMMMMMm",
      "dRMMMMMMMMMMmm",
      "dRMMMmMMMMMmmb",
      "dRmmMMMMMMmmb.",
      ".d..mmmmmmm..."
    ]);
    // ハンドル内側をすっきり抜いて見せる
    px(15, 6, ""); px(16, 6, "");
    // ノズル上下の角を軽く削り丸みをつける
    g[8 * S + 6] = ""; g[11 * S + 6] = "";
    g[6 * S + 15] = ""; g[6 * S + 16] = "";
    // くるくる回る赤い先端ローラー
    const rot = f % 6;
    for (let y = 8; y <= 11; y++) {
      px(7, y, (y + rot) % 2 === 0 ? PAL.R : PAL.r);
    }
    // 持ち手アーチの陰影
    px(14, 6, PAL.M);
    px(18, 8, PAL.m);

    // 吸い込まれる風と小さな糸くず粒
    const s1 = (f * 0.5) % 4;
    const x1 = Math.round(5 - s1);
    if (x1 >= 2 && x1 <= 5) {
      px(x1, 9, PAL.C);
      px(x1 + 1, 9, PAL.W);
    }
    const s2 = ((f + 12) * 0.5) % 4;
    const x2 = Math.round(5 - s2);
    if (x2 >= 2 && x2 <= 5) {
      px(x2, 11, PAL.W);
    }
    // 上下から舞い込む糸くず
    const p1 = (f % 16);
    if (p1 < 12) {
      px(2 + Math.floor(p1 / 4), 7 + (p1 < 6 ? 0 : 1), "#fff6cc");
    }
    const p2 = ((f + 8) % 16);
    if (p2 < 12) {
      px(2 + Math.floor(p2 / 4), 13 - (p2 < 6 ? 0 : 1), "#d4f6ff");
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
return electric_lint_vacuum_dock_8bit;
},
function(){
const bookbinder_bone_folder_8bit = (() => {
  // 紙に折り目をつける白い折りべら　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221b2c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    B: "#689ac2", b: "#437299", d: "#294b6b",
    P: "#fffdf6", p: "#dcd3c0",
    W: "#fffcf2", I: "#ede2cc", c: "#c4b296"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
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
    const ph = (f / N) * Math.PI * 2;
    // 青い製本ノート（紙の束と背表紙がのぞく）
    art(3, 11, [
      "......BBBBBB.....",
      "....BBBBBBBBBB...",
      "..BBBBBBBBBBBBBB.",
      ".BBbbbbbbbbbbbbbB",
      "BBbbbbbbbbbbbbbbb",
      "Pbbbbbbbbbbbbbbbd",
      "PPPbbbbbbbbbbbddd",
      "..PPbbbbbbbbddddd",
      "....PPbbbbddddd..",
      "......PPppddd...."
    ]);
    // 折りべら下のほのかな接地影
    px(8, 12, "#2f5678"); px(9, 12, "#2f5678");
    px(10, 11, "#2f5678"); px(11, 11, "#2f5678");

    // 紙をすーっと撫でる象牙色の折りべら
    const slide = Math.sin(ph) * 0.8;
    const bx = Math.round(6 + slide);
    const by = Math.round(4 - slide * 0.4);
    art(bx, by, [
      "..........WW.",
      "........WWWWW",
      "......WWWWWII",
      "....WWWWWWIIc",
      "..WWWWWWWIIc.",
      ".WWWWWIIIcc..",
      "WWWWWIIcc....",
      "WWIIIcc......",
      "WIcc........."
    ]);

    // 滑らかな光沢が斜めに走る
    const shine = (f % 24) / 24;
    const sx = bx + Math.round(1 + shine * 9);
    const sy = by + Math.round(7 - shine * 6);
    px(sx, sy, "#ffffff");
    px(sx + 1, sy, "#ffffff");
    px(sx, sy - 1, "#fff8e0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bookbinder_bone_folder_8bit;
},
function(){
const thunder_drum_gauntlet_8bit = (() => {
  // 雷紋を刻んだ赤銅の打撃籠手　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26131c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    C: "#ffb068", c: "#d96a38", d: "#913420",
    M: "#4e3954", m: "#2e1f34",
    G: "#ffe24a", g: "#f2a41c",
    R: "#e85838", W: "#fffce0", B: "#4a1f1b"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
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
    // 重厚な赤銅の拳甲と張り出した拳・袖口
    art(4, 7, [
      "........CCc....",
      "......CCCCcCC..",
      "....CCCCCCccCC.",
      "...CCccBBBBccCC",
      "..CCccBggggBcCc",
      "..CcccBgBBgBdcc",
      ".CccccBggggBd..",
      ".MccccBBBBddd..",
      "MMMmcccddddd...",
      ".MMmRRRRddd....",
      "..MmmmmRRd.....",
      "...mmmmmm......",
      "....mmmm......."
    ]);

    // 親指ガードのふくらみ
    px(14, 15, PAL.c); px(15, 14, PAL.c); px(14, 14, PAL.d);
    // 拳部の凹凸をくっきり出す
    px(14, 8, PAL.C); px(17, 10, PAL.C); px(18, 11, PAL.c);
    px(16, 12, PAL.d); px(15, 13, PAL.d);

    // 黄金の渦巻き雷紋を甲に刻み、電撃火花が走る
    const sparkIdx = f % 14;
    const runePath = [
      [10, 11], [11, 11], [12, 11], [13, 11], [14, 11],
      [14, 12], [14, 13],
      [13, 13], [12, 13], [11, 13], [10, 13],
      [10, 12], [11, 12], [12, 12]
    ];
    for (let i = 0; i < runePath.length; i++) {
      const [rx, ry] = runePath[i];
      const hot = i === sparkIdx || i === ((sparkIdx + 1) % 14);
      const warm = i === ((sparkIdx + 13) % 14);
      px(rx, ry, hot ? PAL.W : (warm ? PAL.G : PAL.g));
    }

    // 袖口の金鋲
    px(5, 15, PAL.G);
    px(7, 17, PAL.G);
    px(10, 18, PAL.G);

    // 上から弾け走る黄色い電撃火花
    const b = f % 24;
    if (b < 16) {
      const shift = b % 4 < 2 ? 0 : 1;
      px(11 + shift, 6, PAL.G);
      px(12 + shift, 5, PAL.W);
      px(11 + shift, 4, PAL.G);
      px(12 + shift, 3, PAL.W);
    }
    if (b >= 5 && b < 19) {
      px(18, 7, PAL.G);
      if (b % 3 === 0) px(19, 6, PAL.W);
    }
    if (b >= 11 && b < 22) {
      px(6, 9, PAL.G);
      px(5, 8, PAL.W);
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
return thunder_drum_gauntlet_8bit;
},
function(){
const iced_grapefruit_tonic_8bit = (() => {
  // 二層が綺麗なグレープフルーツ炭酸　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e1c30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    G: "#eefaff", g: "#bce8fc", s: "#7ab8dc",
    T: "#d8f4ff", t: "#a8dff8",
    I: "#ffffff", i: "#a8e0fa",
    M: "#ffb4c6",
    P: "#ff7290", p: "#f0486e", d: "#c42a52",
    R: "#e8384a", W: "#fff6f6",
    O: "#f26458", o: "#ffeae6"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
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
    // 縁のグレープフルーツ輪切り（右上）
    art(15, 4, [
      ".OO..",
      "OoOO.",
      "OpPoO",
      "OpppO",
      "oPpO.",
      ".OO.."
    ]);

    // 紅白のストロー（左上から）
    px(7, 3, PAL.R); px(8, 3, PAL.W);
    px(8, 4, PAL.W); px(9, 4, PAL.R);
    px(8, 5, PAL.R); px(9, 5, PAL.W);

    // 透明グラス（上：透明炭酸、下：桃紅色果汁）
    art(6, 6, [
      "GGGGGGGGGGG",
      "GTtTTtTTtTs",
      "GTIIttTTtts",
      "GTiItTTIIts",
      "GTTttTtIits",
      "GTtTTIIttts",
      "GTttTiItTts",
      "GMMpMMMPMMs",
      "GPPPPPpPPps",
      "GPpPPPppPds",
      "GPppPPppdds",
      "Gpppppppdds",
      "gddddddddds",
      "GGgggggggss",
      ".sssssssss."
    ]);

    // 左壁のガラス反射
    for (let y = 7; y <= 17; y++) px(7, y, "#ffffff");

    // 境目から昇り弾ける炭酸の気泡
    const bubbles = [
      { bx: 8, sp: 0, rate: 1 },
      { bx: 10, sp: 11, rate: 1 },
      { bx: 12, sp: 23, rate: 1 },
      { bx: 14, sp: 35, rate: 1 },
      { bx: 9, sp: 17, rate: 2 },
      { bx: 13, sp: 5, rate: 2 }
    ];
    for (const b of bubbles) {
      const p = ((f * b.rate + b.sp) % 24) / 24;
      const by = Math.round(14 - p * 8);
      if (by >= 7 && by <= 14) {
        const wob = p > 0.5 ? 1 : 0;
        px(b.bx + (b.sp % 2 === 0 ? wob : 0), by, by <= 8 ? "#ffffff" : "#e8fcff");
      }
    }
    // 縁で小さく弾ける飛沫
    if (f % 16 < 5) px(10, 5, "#d8f4ff");
    if ((f + 8) % 16 < 5) px(12, 5, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return iced_grapefruit_tonic_8bit;
},
function(){
const night_greenhouse_firefly_8bit = (() => {
  // 蛍が舞う夜のガラス温室風景　12fps・48コマ
  const S = 24, N = 48;
  const K = "#16162e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    // 2px以上の透過余白を保つため輪郭を含め 2..21 に収める
    for (let y = 2; y <= S - 3; y++) {
      for (let x = 2; x <= S - 3; x++) {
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
    const ph = (f / N) * Math.PI * 2;

    // 角丸の濃い藍色夜空背景 (3..20 x 3..20 -> 輪郭 2..21 で周囲2px透過)
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const cx = (x === 3 || x === 20) && (y === 3 || y === 20);
        const cx2 = ((x === 3 || x === 20) && (y === 4 || y === 19)) || ((x === 4 || x === 19) && (y === 3 || y === 20));
        if (cx || cx2) continue;
        let c = "#1b224d";
        if (y <= 6) c = "#151a3d";
        else if (y <= 10) c = "#1e2959";
        else if (y <= 14) c = "#28396e";
        else c = "#14242b";
        px(x, y, c);
      }
    }

    // 小さな三日月と星空
    px(6, 5, "#fff4b8"); px(5, 6, "#fff4b8");
    px(5, 7, "#f0df94"); px(6, 7, "#fff4b8");
    px(14, 5, "#cfdfff"); px(17, 6, "#9fb8e8");
    px(10, 5, "#9fb8e8");

    // 淡く光る鉄骨ガラス温室
    const roof = [
      "....GGGG....",
      "..GGgLLgGG..",
      ".GgLLgLLgGG.",
      "GgLLgLLgLLgG",
      "ggLLgLLgLLgg",
      "ggLLgYYgLLgg",
      "ggLLgYYgLLgg",
      "ggMMgYYgMMgg",
      "ggMMgYYgMMgg",
      "gggggWWggggg"
    ];
    const rpal = {
      G: "#315054", g: "#1b3136",
      L: "#7cd45b", M: "#489a42",
      Y: "#ccf578", W: "#f4ffad"
    };
    roof.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(6 + i, 8 + j, rpal[ch]);
      }
    });

    // 両脇の茂る熱帯植物
    const bushes = [
      [3, 15, "#19442e"], [4, 14, "#245f39"], [5, 14, "#2f7841"], [4, 15, "#338444"],
      [5, 15, "#235c37"], [3, 16, "#19442e"], [4, 16, "#28693c"], [5, 16, "#1c4b31"],
      [3, 17, "#163827"], [4, 17, "#205334"], [5, 17, "#1a422b"], [6, 17, "#235935"],
      [18, 14, "#245f39"], [17, 15, "#2f7841"], [18, 15, "#368a46"], [19, 15, "#1b4a30"],
      [20, 15, "#163827"], [18, 16, "#245f39"], [19, 16, "#2c733f"], [20, 16, "#163827"],
      [17, 17, "#1d4f32"], [18, 17, "#205334"], [19, 17, "#19442e"], [20, 17, "#153324"]
    ];
    for (const [bx, by, bc] of bushes) px(bx, by, bc);

    // 地面と温室へ続く石畳の小道
    for (let x = 3; x <= 20; x++) {
      for (let y = 18; y <= 20; y++) {
        if ((x === 3 || x === 20) && (y === 19 || y === 20)) continue;
        if ((x === 4 || x === 19) && y === 20) continue;
        px(x, y, y === 18 ? "#223b32" : "#182b27");
      }
    }
    px(11, 18, "#6a798e"); px(12, 18, "#58667a");
    px(10, 19, "#5c6a7e"); px(11, 19, "#738399"); px(12, 19, "#5c6a7e");
    px(10, 20, "#4c596b"); px(11, 20, "#647387"); px(12, 20, "#4c596b"); px(13, 20, "#424e5f");

    // 温室の内と外でふわりと瞬き漂う黄緑の蛍
    const flies = [
      { x: 9, y: 11, p: 0, dx: 1 },
      { x: 14, y: 12, p: 1.4, dx: -1 },
      { x: 5, y: 12, p: 2.6, dx: 1 },
      { x: 18, y: 11, p: 3.8, dx: -1 },
      { x: 12, y: 7, p: 4.9, dx: 1 },
      { x: 7, y: 16, p: 0.9, dx: 1 }
    ];
    for (const fl of flies) {
      const b = Math.sin(ph * 2 + fl.p);
      if (b > -0.1) {
        const fx = fl.x + (b > 0.55 ? fl.dx : 0);
        const fy = fl.y + (Math.cos(ph + fl.p) > 0.45 ? -1 : 0);
        px(fx, fy, b > 0.5 ? "#ffffa8" : "#b8ff5c");
      }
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
return night_greenhouse_firefly_8bit;
},
function(){
const ankle_ice_wrap_8bit = (() => {
  // 足首を包む青白の保冷バンド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14223b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    W: "#ffffff", L: "#d8f4ff",
    C: "#48bef8", c: "#1e88e0", d: "#145ca8",
    N: "#1c3866", n: "#122444"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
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
    const ph = (f / N) * Math.PI * 2;

    // 足首に沿うL字型の水色冷却ラップ（右向き）
    art(5, 4, [
      "..LLLLL.....",
      ".LLNNNLc....",
      ".CCNNNcc....",
      "CCCCCCcc....",
      "CCcccCcc....",
      "CCCCcCcd....",
      "CCCLCCcd....",
      "CCLLLCcd....",
      "CCCLCCcdN...",
      "CCCCCCcdNN..",
      "CCCCCccNNcc.",
      "CCCCCccNNccc",
      "CCCCccNNNccN",
      "dcccddNNccNN",
      "dddddNNNNNNn",
      ".nnnnnnnnnn."
    ]);

    // 側面の白い雪の結晶マーク
    px(8, 10, PAL.W);
    px(7, 11, PAL.L); px(8, 11, PAL.W); px(9, 11, PAL.L);
    px(8, 12, PAL.W);

    // ひんやりした光沢が表面を撫でる
    const sw = (f % 32) / 32;
    const sx = Math.round(5 + sw * 11);
    const sy = Math.round(6 + sw * 10);
    if (g[sy * S + sx] === PAL.C || g[sy * S + sx] === PAL.c) {
      px(sx, sy, PAL.L);
    }

    // 周囲にふわりと浮かぶ白い氷結晶粒
    const d1 = Math.round(Math.sin(ph * 2) * 0.8);
    px(16, 8 + d1, PAL.W);
    if (Math.sin(ph * 2) > 0) {
      px(15, 8 + d1, "#a6eeff"); px(17, 8 + d1, "#a6eeff");
      px(16, 7 + d1, "#a6eeff"); px(16, 9 + d1, "#a6eeff");
    }

    const d2 = Math.round(Math.sin(ph * 2 + 2.2) * 0.8);
    px(18, 12 + d2, "#d8f6ff");
    const d3 = Math.round(Math.cos(ph * 2) * 0.8);
    px(14, 5 + d3, PAL.W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return ankle_ice_wrap_8bit;
},
function(){
const co_op_ping_beacon_ui_8bit = (() => {
  // 仲間へ合図を送る光のビーコンUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#162a4c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 2; y <= S - 3; y++) {
      for (let x = 2; x <= S - 3; x++) {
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

  function ellipseRing(cx, cy, rx, ry, col) {
    for (let a = 0; a < 32; a++) {
      const ang = (a / 32) * Math.PI * 2;
      px(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, col);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const cx = 11.5;

    // 地面の波紋リング（内から外へ広がる）
    const p1 = (f % 24) / 24;
    const p2 = ((f + 12) % 24) / 24;
    ellipseRing(cx, 18, 2.8 + p1 * 4.2, 0.9 + p1 * 1.4, p1 < 0.5 ? "#7ceaff" : "#2e96f0");
    ellipseRing(cx, 18, 2.8 + p2 * 4.2, 0.9 + p2 * 1.4, p2 < 0.5 ? "#e0fcff" : "#3cb8ff");

    // 芯となる固定の水色台座リング
    ellipseRing(cx, 18, 5.8, 1.9, "#1c66c8");
    ellipseRing(cx, 18, 3.8, 1.2, "#70e6ff");

    // 真っ直ぐ上へ伸びる白い光柱
    for (let y = 9; y <= 18; y++) {
      const band = (y + Math.floor(f / 3)) % 5 === 0;
      px(10, y, "#3caeff");
      px(11, y, band ? "#ffffff" : "#d8f8ff");
      px(12, y, band ? "#ffffff" : "#c0f2ff");
      px(13, y, "#2d92f0");
    }

    // 菱形印が上下に弾む（枠内にゆとりをもって収める）
    const bob = Math.sin(ph * 2) > 0.25 ? 1 : 0;
    const dy = 5 + bob;
    const dm = [
      "...WW...",
      "..WWcc..",
      ".WWccCC.",
      "WWccCCbb",
      ".ccCCbb.",
      "..CCbb..",
      "...bb..."
    ];
    const dpal = {
      W: "#ffffff", c: "#ccf4ff", C: "#44b6ff", b: "#1d6ed8"
    };
    dm.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(8 + i, dy - 2 + j, dpal[ch]);
      }
    });

    // 光柱わきを昇る小さな合図粒
    const sp1 = 17 - Math.floor((f * 0.6) % 8);
    const sp2 = 17 - Math.floor(((f + 12) * 0.6) % 8);
    px(8, sp1, "#b8f4ff");
    px(15, sp2, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return co_op_ping_beacon_ui_8bit;
},
function(){
const shell_cameo_oval_brooch_8bit = (() => {
  // 横顔が浮かぶ桃色貝のカメオ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1620";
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
    const cx = 11.5, cy = 11.5;

    // 楕円形の金枠ブローチと珊瑚色の貝
    for (let y = 3; y <= 20; y++) {
      for (let x = 5; x <= 18; x++) {
        const dx = (x - cx) / 6.3;
        const dy = (y - cy) / 8.3;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        if (d2 > 0.62) {
          // 周囲の金粒装飾
          const ang = Math.atan2(y - cy, x - cx);
          const bead = Math.sin(ang * 14) > 0;
          let c = bead ? "#ffe26a" : "#c8861e";
          if (y > 14 && x > 11) c = bead ? "#e0a22e" : "#8c5214";
          px(x, y, c);
        } else if (d2 > 0.50) {
          px(x, y, "#8e4e20");
        } else {
          // 桃色珊瑚の楕円貝
          let c = "#dc7b6f";
          if (y < 9) c = "#e89688";
          else if (y > 14) c = "#bf5c54";
          px(x, y, c);
        }
      }
    }

    // 上部の小さな金飾り留め
    px(11, 3, "#ffe87a"); px(12, 3, "#e6aa34");

    // 浮かび上がる白い横顔（左向き）と花飾り
    const profile = [
      "...WWW..",
      "..WWwWW.",
      ".WWWRWWW",
      "WWWWWwW.",
      "WWWWww..",
      ".WWww...",
      "..WWw...",
      ".WWWWw..",
      "WWWWWWw."
    ];
    const ppal = { W: "#fffbf6", w: "#f4d6d0", R: "#e86478" };
    profile.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(8 + i, 7 + j, ppal[ch]);
      }
    });

    // 金粒に沿ってぐるりと巡る柔らかな光
    const orbit = (f / N) * Math.PI * 2;
    const gx = cx + Math.cos(orbit) * 5.6;
    const gy = cy + Math.sin(orbit) * 7.5;
    px(gx, gy, "#ffffff");
    const gx2 = cx + Math.cos(orbit - 0.35) * 5.6;
    const gy2 = cy + Math.sin(orbit - 0.35) * 7.5;
    px(gx2, gy2, "#fff6a8");

    // 横顔を撫でる控えめな光沢
    if (f >= 18 && f <= 26) {
      const k = f - 18;
      const sx = 9 + Math.floor(k * 0.6);
      const sy = 13 - Math.floor(k * 0.5);
      px(sx, sy, "#ffffff");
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
return shell_cameo_oval_brooch_8bit;
},
function(){
const audio_noise_cancel_ui_8bit = (() => {
  // 雑音を消す青いヘッドホン波UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14192e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    H: "#6296f0", M: "#335cb8", D: "#1d3272", d: "#142252",
    C: "#5cd0ff", B: "#2090f0", W: "#e8fbff",
    R: "#ff3c54", r: "#ff8c9a"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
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
    const ph = (f / N) * Math.PI * 2;
    const wave = 0.5 + 0.5 * Math.sin(ph * 2);

    // 紺色のヘッドホン（アーチと左右ハウジング）
    art(6, 3, [
      "...HHHHHH...",
      ".HHMMMMMMHH.",
      ".HM......MH.",
      "HM........MH",
      "MM........MM",
      "MM........MM",
      "MD........DM",
      "HMD......DMH",
      "HMDd....dDMH",
      "HMDd....dDMH",
      "MMDd....dDMM",
      "MMDd....dDMM",
      "DDDd....dDDD",
      ".DD......DD."
    ]);

    // 中央の青い静寂の輪（波の消失に合わせて灯る）
    const quiet = 1 - wave;
    const rc = quiet > 0.45 ? PAL.W : PAL.C;
    const rr = quiet > 0.45 ? PAL.C : PAL.B;
    px(11, 13, rc); px(12, 13, rc);
    px(11, 14, rc); px(12, 14, rc);
    px(10, 13, rr); px(13, 13, rr);
    px(10, 14, rr); px(13, 14, rr);
    px(11, 12, rr); px(12, 12, rr);
    px(11, 15, rr); px(12, 15, rr);
    if (quiet > 0.6) {
      px(10, 12, PAL.B); px(13, 12, PAL.B);
      px(10, 15, PAL.B); px(13, 15, PAL.B);
    }

    // 左右のギザギザ赤い雑音線がすっと消える
    if (wave > 0.18) {
      const reach = wave > 0.6 ? 0 : 1;
      const col = wave > 0.55 ? PAL.R : PAL.r;
      const j = f % 4 < 2 ? 0 : 1;
      // 左の雑音
      px(4 + reach, 10, col);
      px(3 + reach, 11 + j * 0, col);
      px(4 + reach, 12, col);
      px(3 + reach, 13, col);
      px(4 + reach, 14, col);
      px(3 + reach, 15, col);
      px(4 + reach, 16, col);
      // 右の雑音
      px(19 - reach, 10, col);
      px(20 - reach, 11, col);
      px(19 - reach, 12, col);
      px(20 - reach, 13, col);
      px(19 - reach, 14, col);
      px(20 - reach, 15, col);
      px(19 - reach, 16, col);
    }
    // 雑音が消えかける瞬間の赤い残響粒
    if (wave > 0.08 && wave <= 0.35) {
      px(4, 13, PAL.r);
      px(19, 13, PAL.r);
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
return audio_noise_cancel_ui_8bit;
}
]);
