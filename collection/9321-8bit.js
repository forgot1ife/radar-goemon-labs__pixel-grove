window.pixelBatch("9321-8bit",[
function(){
const dev_laptop_open_8bit = (() => {
  // 開いたノートPC　12fps・48コマ
  const S = 24, N = 48;
  const OUT = "#1c1f33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    s: "#d9e3f2", m: "#a2b2cc", d: "#687691", w: "#f7fbff",
    n: "#1f2642", b: "#2c365c", k: "#262d47", p: "#465173",
    c: "#38d4ff", g: "#48e07a", y: "#ffd23f", o: "#ff8c3a",
    r: "#ff5c7c", v: "#9c7aff"
  };

  let grid = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 2 && x <= 21 && y >= 2 && y <= 21) grid[y * S + x] = col;
  }

  function stamp(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    }
  }

  function drawScene(t) {
    // 銀色の液晶フタと暗い画面
    stamp([
      ".wwwwwwwwwwwwww.",
      "snnnnnnnnnnnnnnd",
      "snnnnnnnnnnnnnnd",
      "snnnnnnnnnnnnnnd",
      "snnnnnnnnnnnnnnd",
      "snnnnnnnnnnnnnnd",
      "snnnnnnnnnnnnnnd",
      "snnnnnnnnnnnnnnd",
      "smmmmmmmmmmmmmmd"
    ], 4, 4);

    // カラフルな棒グラフが滑らかに上下
    const bars = [
      { x: 6, col: PAL.c, h: 3 + Math.round(Math.sin(t / N * Math.PI * 2) * 1.1 + 0.5) },
      { x: 8, col: PAL.y, h: 4 + Math.round(Math.sin(t / N * Math.PI * 2 + 1.1) * 1.2) },
      { x: 10, col: PAL.g, h: 3 + Math.round(Math.sin(t / N * Math.PI * 2 + 2.2) * 1.2 + 0.6) },
      { x: 12, col: PAL.o, h: 4 + Math.round(Math.sin(t / N * Math.PI * 2 + 3.4) * 1.1) }
    ];
    for (const bar of bars) {
      for (let k = 0; k < bar.h; k++) {
        set(bar.x, 10 - k, bar.col);
        if (k === bar.h - 1) set(bar.x, 10 - k, "#fff8d6");
      }
    }

    // 右側の小さな円グラフ風アイコン
    set(15, 7, PAL.c); set(16, 7, PAL.r);
    set(15, 8, PAL.g); set(16, 8, PAL.y);
    set(15, 9, PAL.v); set(16, 9, PAL.o);
    const pieRot = Math.floor(t / 12) % 4;
    const px = [15, 16, 16, 15][pieRot];
    const py = [7, 7, 8, 8][pieRot];
    set(px, py, "#ffffff");

    // 画面を横切る穏やかな光沢
    const scan = (t % 24) - 4;
    for (let j = 0; j < 6; j++) {
      const gx = 5 + scan - j;
      if (gx >= 5 && gx <= 18 && (grid[(5 + j) * S + gx] === PAL.n)) {
        set(gx, 5 + j, PAL.b);
      }
    }
    // 画面上の白い折れ線ハイライト点
    const dotX = 6 + ((Math.floor(t / 4)) % 7);
    const dotY = 6 + (dotX % 2);
    fx.push([dotX, dotY, "#e6faff"]);

    // 銀色のキーボード本体（手前に少し広がる台形）
    stamp([
      ".ssssssssssssss.",
      "sskkpkkpkkpkkpss",
      "sspkpkkpkkpkkpss",
      "sssssmmmmmsssssm",
      ".dddddddddddddd."
    ], 4, 14);
    // 左端・右端の張り出しでノートPCらしさを強調
    set(3, 15, PAL.s); set(20, 15, PAL.m);
    set(3, 16, PAL.m); set(20, 16, PAL.d);
    set(3, 17, PAL.m); set(20, 17, PAL.d);
    set(4, 18, PAL.d); set(19, 18, PAL.d);
    // 底部ラインを少し引き締める
    for (let x = 3; x <= 20; x++) set(x, 18, x < 17 ? PAL.d : "#53607a");

    // キーボードのきらめき
    const kp = t % 24;
    if (kp < 14) {
      const kx = 6 + kp;
      if (kx <= 17) {
        fx.push([kx, 15, kp % 2 ? PAL.c : PAL.w]);
        if (kx > 6) fx.push([kx - 1, 16, "#b8eaff"]);
      }
    }
    // 画面中央上部のカメラ光点
    set(11, 4, "#304066");
    set(12, 4, (t % 24 < 6) ? PAL.g : "#304066");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    drawScene(t);

    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 2 && x <= 21 && y >= 2 && y <= 21) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_laptop_open_8bit;
},
function(){
const dev_smartphone_blue_8bit = (() => {
  // 青いスマホ　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#141d3b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    L: "#66b8ff", B: "#236ee8", D: "#1546a8",
    s: "#d4f2ff", a: "#a8e0ff", n: "#1d2747",
    r: "#ff5c72", o: "#ffaa38", y: "#ffe047",
    g: "#43d67a", t: "#35c7e8", p: "#9b72ff",
    w: "#ffffff", m: "#2558bf"
  };

  let buf = [];
  let topFx = [];

  function p(x, y, col) {
    if (col && x >= 2 && x <= 21 && y >= 2 && y <= 21) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k !== ".") p(ox + i, oy + j, PAL[k]);
      }
    });
  }

  function draw(t) {
    // 縦長で丸みのある青いスマホ本体
    blit([
      ".LLLLLLLLBB.",
      "LBBBBBBBBDBD",
      "LBssssssssDD",
      "LBsrrsggssDD",
      "LBsrrsggssDD",
      "LBssssssssDD",
      "LBsyysoossDD",
      "LBsyysoossDD",
      "LBssaaaassDD",
      "LBsttsppssDD",
      "LBsttsppssDD",
      "LBssaaaassDD",
      "LBmmmmmmmmDD",
      "LBmwwmwwmmDD",
      "LBmmmmmmmmDD",
      "LBBBBBBBBDBD",
      ".DDDDDDDDDD."
    ], 6, 3);

    // 上部ノッチとスピーカー
    p(10, 4, PAL.n); p(11, 4, PAL.n); p(12, 4, PAL.n); p(13, 4, PAL.n);
    // 左側面の小さなボタン
    p(5, 7, PAL.B); p(5, 8, PAL.D);
    // 右側面の電源ボタン
    p(18, 8, PAL.D); p(18, 9, PAL.D);

    // 画面を斜めに走る光沢
    const gl = (t % 36) - 8;
    for (let j = 0; j < 11; j++) {
      const gx = 8 + gl - Math.floor(j / 2);
      if (gx >= 8 && gx <= 15) {
        const cur = buf[(5 + j) * S + gx];
        if (cur === PAL.s || cur === PAL.a) p(gx, 5 + j, PAL.w);
      }
    }

    // アイコンが軽くぽこんと光る順番アニメ
    const idx = Math.floor(t / 6) % 6;
    const icons = [[9, 6], [12, 6], [9, 9], [12, 9], [9, 12], [12, 12]];
    const [ix, iy] = icons[idx];
    p(ix, iy, PAL.w);

    // 上部通知光がぴかりと瞬く
    const flash = (t >= 8 && t <= 16) || (t >= 26 && t <= 31);
    const strong = (t >= 11 && t <= 13) || t === 28;
    p(14, 4, flash ? PAL.y : PAL.t);
    if (flash) {
      topFx.push([15, 3, strong ? PAL.w : PAL.y]);
      topFx.push([16, 4, PAL.L]);
    }
    if (strong) {
      topFx.push([17, 3, PAL.w]);
      topFx.push([18, 2, PAL.w]);
      topFx.push([19, 3, PAL.L]);
      topFx.push([18, 4, PAL.L]);
      topFx.push([18, 3, PAL.y]);
    }
    // 左下の控えめなハイライト星
    if (t >= 2 && t <= 6) {
      topFx.push([4, 15, PAL.L]);
      if (t === 4) {
        topFx.push([3, 15, PAL.w]);
        topFx.push([5, 15, PAL.w]);
        topFx.push([4, 14, PAL.w]);
        topFx.push([4, 16, PAL.w]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    topFx = [];
    draw(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of topFx) {
      if (x >= 1 && x <= 22 && y >= 1 && y <= 22) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_smartphone_blue_8bit;
},
function(){
const dev_blue_headphones_8bit = (() => {
  // 青いヘッドホン　12fps・24コマ
  const S = 24, N = 24;
  const OUT = "#131e3d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    L: "#66beff", B: "#2275eb", D: "#14449e",
    W: "#f5faff", C: "#b8d0eb", A: "#87a4cc",
    S: "#3dd8ff", P: "#a6f0ff"
  };

  let buf = [];
  let waveFx = [];

  function set(x, y, col) {
    if (col && x >= 3 && x <= 20 && y >= 3 && y <= 20) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  function drawScene(t) {
    const ph = t / N * Math.PI * 2;
    const dy = Math.sin(ph * 2) > 0.35 ? 1 : 0;

    // アーチ型のヘッドバンド（左右を少し引き締めて余裕ある8bitバランス）
    blit([
      "...LLLLLL...",
      ".LLBBBBBBLL.",
      ".LBBD..DBBL.",
      "LB........BL",
      "LB........BL",
      "LB........BL",
      "DB........BD"
    ], 6, 4 + dy);

    // 左右の青いイヤーカップと白いふわふわクッション
    blit([
      ".LB.WW",
      "LBB.WC",
      "LBB.WC",
      "LBD.WC",
      "LBD.WC",
      "BBD.AC",
      ".DD.AA"
    ], 5, 11 + dy);

    blit([
      "WW.BL.",
      "CW.BBL",
      "CW.BBL",
      "CW.DBL",
      "CW.DBL",
      "CA.DBB",
      "AA.DD."
    ], 13, 11 + dy);

    // ビートに合わせてツヤが移動
    const glossY = 12 + dy + (Math.floor(t / 4) % 3);
    set(6, glossY, PAL.W);
    set(17, glossY, PAL.L);

    // 外側へリズミカルに広がる青い音波弧（キャンバス幅2..21内に収める）
    const step = t % 12;
    const drawWave = (xOff, col, tall) => {
      const lx = 3 - xOff;
      const rx = 20 + xOff;
      const yMid = 14 + dy;
      if (lx >= 2) {
        waveFx.push([lx, yMid, col]);
        waveFx.push([lx, yMid - 1, col]);
        waveFx.push([lx, yMid + 1, col]);
        if (tall && lx + 1 < 4) {
          waveFx.push([lx + 1, yMid - 2, col]);
          waveFx.push([lx + 1, yMid + 2, col]);
        }
      }
      if (rx <= 21) {
        waveFx.push([rx, yMid, col]);
        waveFx.push([rx, yMid - 1, col]);
        waveFx.push([rx, yMid + 1, col]);
        if (tall && rx - 1 > 19) {
          waveFx.push([rx - 1, yMid - 2, col]);
          waveFx.push([rx - 1, yMid + 2, col]);
        }
      }
    };
    if (step < 4) drawWave(0, PAL.S, false);
    else if (step < 8) drawWave(1, PAL.S, true);
    else drawWave(1, PAL.P, step < 10);

    if (step >= 6 && step <= 11) drawWave(0, PAL.P, false);
    // 上の控えめな音符きらめき
    if (t >= 3 && t <= 9) waveFx.push([19, 5, PAL.P]);
    if (t >= 15 && t <= 20) waveFx.push([4, 6, PAL.P]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    waveFx = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of waveFx) {
      if (x >= 2 && x <= 21 && y >= 2 && y <= 21 && !out[y * S + x]) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_blue_headphones_8bit;
},
function(){
const dev_portable_speaker_8bit = (() => {
  // 小型スピーカー　12fps・24コマ
  const S = 24, N = 24;
  const OUT = "#261322";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#ff7f66", r: "#e83836", d: "#ab1d29", m: "#cf2b32",
    k: "#2a2f45", s: "#505a78", g: "#8a99b8", w: "#f5fbff",
    c: "#3cd4ff", b: "#1d8fe8", y: "#ffd84d"
  };

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 2 && x <= 21 && y >= 2 && y <= 21) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  function drawScene(t) {
    const pulse = (t % 6 === 0 || t % 6 === 1);
    const bob = (t % 12 === 1 || t % 12 === 7) ? -1 : 0;

    // 斜め右向きの赤い円筒形ボディと大きな丸スピーカー面
    blit([
      "..hhhhhhhhhkk..",
      ".hhrrrrrrrksck.",
      "hrmrmrmrmrkcggk",
      "hrmrmrmrmrkcgwk",
      "hrmrmrmrmrkcggk",
      "rrmrmrmrmrkcggk",
      "rrmrmrmrmrksck.",
      ".ddmrmrmrddkk..",
      "..ddddddddk...."
    ], 3, 8 + bob);

    // 上面の小さな操作ボタン
    set(7, 8 + bob, PAL.w);
    set(9, 8 + bob, PAL.y);

    // 音の振動でスピーカーの青いリングと中央ドームが弾む
    if (pulse) {
      set(15, 10 + bob, PAL.c);
      set(16, 11 + bob, PAL.w);
      set(16, 12 + bob, PAL.c);
      set(15, 13 + bob, PAL.c);
      set(17, 11 + bob, PAL.b);
      set(17, 12 + bob, PAL.b);
    } else {
      set(15, 10 + bob, PAL.b);
      set(15, 13 + bob, PAL.b);
    }

    // 下に小さなゴム脚
    set(5, 17, PAL.k); set(6, 17, PAL.k);
    set(11, 17, PAL.k); set(12, 17, PAL.k);

    // 音波リングが右へリズミカルに広がる
    const p1 = t % 12;
    const drawArc = (ox, bright) => {
      const col = bright ? PAL.c : PAL.b;
      if (ox <= 22) {
        fx.push([ox, 10 + bob, col]);
        fx.push([ox, 11 + bob, bright ? PAL.w : col]);
        fx.push([ox, 12 + bob, bright ? PAL.w : col]);
        fx.push([ox, 13 + bob, col]);
      }
      if (ox - 1 <= 22) {
        fx.push([ox - 1, 9 + bob, col]);
        fx.push([ox - 1, 14 + bob, col]);
      }
    };
    if (p1 < 4) drawArc(19, true);
    else if (p1 < 8) drawArc(20, true);
    else drawArc(21, false);

    if (p1 >= 6 && p1 < 10) drawArc(19, false);

    // 右上にきらめく小さな音符風キラキラ
    const sp = t % 24;
    if (sp < 10) {
      fx.push([18, 5, PAL.y]);
      if (sp >= 3 && sp <= 6) {
        fx.push([17, 5, PAL.w]); fx.push([19, 5, PAL.w]);
        fx.push([18, 4, PAL.w]); fx.push([18, 6, PAL.w]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 1 && x <= 22 && y >= 1 && y <= 22 && !out[y * S + x]) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_portable_speaker_8bit;
},
function(){
const dev_webcam_clip_8bit = (() => {
  // Webカメラ　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#141624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#606c8f", m: "#3c4560", d: "#252b3d",
    k: "#14192b", b: "#1d5fa3", c: "#4ccaff", l: "#a8f0ff", w: "#ffffff",
    g: "#4dff88", G: "#1c7a40", y: "#d6ffd9"
  };

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 2 && x <= 21 && y >= 2 && y <= 21) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  function drawScene(t) {
    // 丸みのあるカメラヘッド（中央にすっきりした丸レンズ）
    blit([
      "..hhhhhhhhhh..",
      ".hmmmmmmmmmmh.",
      "hmmkkkkkkkmmmd",
      "hmkbccccbkmGmd",
      "hmkckkklckmmmd",
      "hmkckkkbckmmmd",
      "hmkbbccbbkmmmd",
      "dmmkkkkkkkmmmd",
      ".dmmmmmmmmmmd.",
      "..dddddddddd.."
    ], 5, 4);

    // クリップ台座（ヒンジ＋平らな台座）
    blit([
      "...hmmm...",
      "...dddd...",
      "..hhmmhh..",
      ".mmmmmmmm.",
      "dddddddddd",
      "kkkkkkkkkk"
    ], 7, 14);

    // レンズの丸い虹彩に斜めに走るガラス光沢
    const ph = t % 18;
    set(10, 8, ph < 6 ? PAL.w : PAL.l);
    if (ph >= 2 && ph <= 7) {
      set(11, 7, PAL.w);
      set(9, 9, PAL.c);
    }
    if (ph >= 4 && ph <= 8) {
      set(12, 8, PAL.c);
      fx.push([12, 7, PAL.w]);
    }
    if (ph >= 10 && ph <= 14) {
      set(11, 9, PAL.l);
    }
    // レンズ中央の暗い瞳ドット
    set(10, 9, PAL.k);
    set(11, 8, (ph >= 3 && ph <= 6) ? PAL.l : PAL.k);

    // 右上の稼働中緑LEDが滑らかに点滅
    const ledOn = (t % 18) < 11;
    const ledPeak = (t % 18) >= 3 && (t % 18) <= 7;
    set(16, 7, ledPeak ? PAL.y : ledOn ? PAL.g : PAL.G);
    if (ledOn) fx.push([16, 6, ledPeak ? PAL.g : "#2aa858"]);
    if (ledPeak) {
      fx.push([19, 6, PAL.g]);
      fx.push([18, 5, PAL.y]);
      fx.push([19, 4, PAL.g]);
      fx.push([20, 5, PAL.g]);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 2 && x <= 21 && y >= 2 && y <= 21) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_webcam_clip_8bit;
},
function(){
const dev_game_controller_8bit = (() => {
  // ゲームコントローラー　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#1c2138";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#f7f9ff", s: "#d8e2f2", d: "#97a8c4",
    k: "#2e3654", t: "#546082",
    R: "#ff4757", B: "#2e8bff", Y: "#ffd43b", G: "#3bd66a",
    w: "#ffffff"
  };

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 3 && x <= 20 && y >= 3 && y <= 20) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  function drawScene(t) {
    const bob = (Math.floor(t / 9) % 2 === 1 && t % 9 < 5) ? -1 : 0;

    // 丸みのある白い最新ゲームパッド（横幅20px・占有率83%）
    blit([
      "..WWWWWWWWWWWWWW..",
      ".WWssWWWWkkWWWssW.",
      "WWsWWkWWssssWYWWsW",
      "WWsskkkWsttsWBWsRW",
      "WssWWkWWssssWWGWsW",
      "WsssWWWWkWWkWWWssW",
      "WssddsssddddssddsW",
      "Wssdds......ssddsW",
      "Wsddds......sdddsW",
      "Wddds........sdddW",
      ".ddd..........ddd."
    ], 3, 7 + bob);

    // 上部の肩ボタン（L/R）
    set(5, 6 + bob, PAL.t); set(6, 6 + bob, PAL.d);
    set(17, 6 + bob, PAL.d); set(18, 6 + bob, PAL.t);

    // 四色ボタン（黄・赤・緑・青）が順番にぽんと光る
    const order = [
      { x: 16, y: 9 + bob, col: PAL.Y, halo: "#fff5a8" },
      { x: 18, y: 10 + bob, col: PAL.R, halo: "#ffadb5" },
      { x: 16, y: 11 + bob, col: PAL.G, halo: "#aef5c4" },
      { x: 14, y: 10 + bob, col: PAL.B, halo: "#a3d2ff" }
    ];
    for (const btn of order) set(btn.x, btn.y, btn.col);

    const activeIdx = Math.floor(t / 9) % 4;
    const sub = t % 9;
    const active = order[activeIdx];
    if (sub < 6) {
      fx.push([active.x, active.y, sub < 3 ? PAL.w : active.halo]);
    }
    if (sub >= 1 && sub <= 4) {
      fx.push([active.x, 4 + bob, active.col]);
      if (sub <= 3) fx.push([active.x + 1, 5 + bob, PAL.w]);
    }
    // 左側十字キーの押し感
    if (t % 18 < 6) {
      set(7 + (activeIdx % 2), 10 + bob, PAL.t);
    }
    // スティック上部のツヤ
    set(9, 12 + bob, PAL.t); set(13, 12 + bob, PAL.t);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 2 && x <= 21 && y >= 2 && y <= 21) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_game_controller_8bit;
},
function(){
const dev_mechanical_keyboard_8bit = (() => {
  // 光るキーボード　12fps・48コマ
  const S = 24, N = 48;
  const OUT = "#11121e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const RAINBOW = [
    "#ff4d6d", "#ff8a3d", "#ffd83d", "#4de07a",
    "#33d1ff", "#4d7cff", "#a85cff", "#ff5ec4"
  ];
  const CASE_TOP = "#464d6b";
  const CASE_MID = "#2c3148";
  const CASE_LOW = "#1c1f30";
  const KEY_DARK = "#171926";
  const KEY_CAP = "#343952";
  const WHITE = "#f2f8ff";

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 3 && x <= 20 && y >= 3 && y <= 20) buf[y * S + x] = col;
  }

  function waveColor(x, t) {
    const idx = Math.floor(((x * 0.55) - (t * RAINBOW.length / 24) + 96)) % RAINBOW.length;
    return RAINBOW[idx];
  }

  function drawScene(t) {
    // 後ろへ伸びるコイル状のUSBケーブル
    const cord = [
      [8, 7], [9, 6], [10, 6], [11, 5], [12, 6], [13, 5], [14, 5], [15, 4]
    ];
    for (const [cx, cy] of cord) {
      set(cx, cy, (cx % 2 === 0) ? "#5a6384" : CASE_MID);
    }

    // コンパクトな黒いメカニカルキーボード本体（横幅20px・占有率83%）
    for (let y = 8; y <= 18; y++) {
      const inset = y <= 10 ? 1 : 0;
      const x0 = 3 + inset;
      const x1 = 20 - inset;
      for (let x = x0; x <= x1; x++) {
        if (y === 8) set(x, y, CASE_TOP);
        else if (y === 18) set(x, y, CASE_LOW);
        else set(x, y, CASE_MID);
      }
    }

    // キー行の下から虹色のバックライトが左から右へ波打つ
    const rows = [10, 12, 14, 16];
    for (let r = 0; r < rows.length; r++) {
      const ky = rows[r];
      for (let x = 5; x <= 18; x++) {
        const gap = (r === 3 && x >= 8 && x <= 15) ? false : (x % 2 === 1);
        set(x, ky - 1, gap ? KEY_DARK : KEY_CAP);
        set(x, ky, waveColor(x + r, t));
      }
    }

    // 下部フロントリップの滑らかな虹色アンダーグロー
    for (let x = 4; x <= 19; x++) {
      set(x, 17, waveColor(x, t));
    }

    // キー表面を滑る白い小さなハイライト粒
    const glintX = 5 + ((Math.floor(t / 3)) % 14);
    fx.push([glintX, 9, WHITE]);
    if (glintX + 1 <= 18) fx.push([glintX + 1, 13, "#d8efff"]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 3 && x <= 20 && y >= 3 && y <= 20) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_mechanical_keyboard_8bit;
},
function(){
const dev_projector_mini_8bit = (() => {
  // 小型プロジェクター　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#1b2238";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#f7fbff", s: "#d2dced", d: "#93a4bf",
    k: "#2c344d", b: "#1d4f9e", c: "#4ccaff", l: "#b0eeff",
    a: "#7ed8ff", p: "#d9f6ff", o: "#ffe16b"
  };

  let buf = [];
  let beam = [];

  function set(x, y, col) {
    if (col && x >= 2 && x <= 21 && y >= 2 && y <= 21) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  function drawScene(t) {
    // コンパクトな白い四角いプロジェクター本体
    blit([
      ".WWWWWWWWW.",
      "Wsssssssssd",
      "WssWssWsskd",
      "WsWWssWWkcb",
      "Wsssssssklb",
      "Wsdddssskcb",
      "Wssssssskbb",
      "sddddddddds",
      ".k.......k."
    ], 2, 8);

    // 上部の小さなインジケーターボタン
    set(5, 8, (t % 18 < 9) ? PAL.c : PAL.o);
    set(7, 8, PAL.d);

    // 右の丸いレンズの輝き
    const lensPulse = (t % 12 < 5);
    set(11, 11, lensPulse ? PAL.W : PAL.l);
    set(11, 12, PAL.c);
    set(12, 11, lensPulse ? PAL.W : PAL.l);
    set(12, 12, lensPulse ? PAL.l : PAL.c);

    // 前方へ広がる淡い青い光の円錐ビーム（半透明なしの市松模様）
    const phase = t / N * Math.PI * 2;
    for (let x = 13; x <= 21; x++) {
      const dist = x - 12;
      const half = 1 + Math.floor(dist * 0.72);
      const y0 = Math.max(3, 11 - half);
      const y1 = Math.min(20, 12 + half);
      const wave = ((x - Math.floor(t / 3)) + 24) % 4;
      for (let y = y0; y <= y1; y++) {
        const edge = (y === y0 || y === y1);
        if (x >= 20 && ((x + y) % 2 === 1)) continue;
        if ((x + y) % 2 === 0 || dist <= 2 || edge) {
          let col = PAL.l;
          if (wave === 0 || dist <= 2) col = PAL.p;
          else if (edge) col = PAL.a;
          else if (x >= 18) col = PAL.a;
          beam.push([x, y, col]);
        }
      }
    }

    // 光ビームの中で揺れながら漂う細かな光粒
    const motes = [
      [14, 10, 0.0], [16, 13, 1.4], [18, 9, 2.7], [19, 14, 4.1], [17, 11, 5.0]
    ];
    for (const [bx, by, ph] of motes) {
      const mx = 13 + ((bx - 13 + Math.floor(t / 4)) % 8);
      const my = by + Math.round(Math.sin(phase * 2 + ph));
      if (my >= 4 && my <= 19) beam.push([mx, my, PAL.W]);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    beam = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of beam) {
      if (x >= 13 && x <= 22 && y >= 2 && y <= 21) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return dev_projector_mini_8bit;
},
function(){
const street_bus_sign_8bit = (() => {
  // 丸いバス停標識　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#192033";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    L: "#66b8ff", B: "#236ee8", D: "#1646a8",
    W: "#f7fbff", s: "#cbd6e8", g: "#8c9ab3", d: "#596680",
    r: "#eb4242", y: "#ffd84d", c: "#d4f2ff"
  };

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 2 && x <= 21 && y >= 2 && y <= 21) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  function drawScene(t) {
    // ぱっと分かる丸い青と白のバス停標識板（文字なし）
    blit([
      "...LLLLL...",
      ".LLBBBBBLL.",
      "LBBWWWWWBB.",
      "LBWrrrrrWBB",
      "LBWrrrrrWBD",
      "LBBWWWWWBB.",
      ".DBBBBBDDD.",
      "...DDDDD..."
    ], 6, 2);
    // 右端の丸み補強
    set(16, 4, PAL.B);
    set(16, 7, PAL.D);

    // 白い金属ポール（安定して直立）
    for (let y = 10; y <= 18; y++) {
      set(11, y, PAL.W);
      set(12, y, PAL.s);
    }

    // 時刻表枠（文字なし、色付きの細い帯で時刻表らしさ）
    blit([
      "BWWWWWd",
      "BWrrWsd",
      "BWBBWsd",
      "BWggWsd",
      "BWWsssd",
      "ddddddd"
    ], 8, 12);

    // 下部の丸い石・金属の台座
    blit([
      "..sssgg..",
      ".sgggggd.",
      "gggggdddd"
    ], 7, 18);

    // 標識板に斜めに走るきらめき
    const sw = (t % 36) - 6;
    if (sw >= 0 && sw < 14) {
      for (let j = 0; j < 7; j++) {
        const gx = 6 + sw - j;
        const gy = 3 + j;
        if (gx >= 7 && gx <= 15 && gy >= 3 && gy <= 8) {
          const cur = buf[gy * S + gx];
          if (cur === PAL.B || cur === PAL.L) set(gx, gy, PAL.c);
          else if (cur === PAL.W) set(gx, gy, "#ffffff");
        }
      }
    }

    // 時刻表枠の小さな光点
    if (t >= 20 && t <= 24) {
      set(10, 13, PAL.c);
      set(11, 14, PAL.W);
    }

    // 標識右上にぷかりと光る星
    if (t >= 8 && t <= 16) {
      fx.push([18, 3, PAL.y]);
      if (t >= 11 && t <= 13) {
        fx.push([17, 3, PAL.W]); fx.push([19, 3, PAL.W]);
        fx.push([18, 2, PAL.W]); fx.push([18, 4, PAL.W]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 2 && x <= 21 && y >= 2 && y <= 21) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return street_bus_sign_8bit;
},
function(){
const street_recycle_bin_8bit = (() => {
  // 分別ゴミ箱　12fps・48コマ
  const S = 24, N = 48;
  const OUT = "#162030";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    b: "#2578e8", l: "#66bcff", B: "#164ba8",
    g: "#26b359", e: "#72eb8d", G: "#157a3b",
    W: "#f2f7fc", s: "#c4d4e6", d: "#899db8",
    k: "#1f273d", m: "#36415c", y: "#fff5a8", w: "#ffffff"
  };

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 2 && x <= 21 && y >= 2 && y <= 21) buf[y * S + x] = col;
  }

  function blit(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") set(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  function drawScene(t) {
    // そよ風に揺れる可愛い二葉のエコ葉
    const sway = Math.round(Math.sin(t / N * Math.PI * 2));
    set(11, 6, PAL.G);
    set(11, 5, PAL.G);
    // 左の丸い葉
    set(9 + sway, 4, PAL.g); set(10 + sway, 4, PAL.g);
    set(8 + sway, 3, PAL.e); set(9 + sway, 3, PAL.e); set(10 + sway, 3, PAL.g);
    // 右の丸い葉
    set(12 + sway, 4, PAL.g); set(13 + sway, 4, PAL.g);
    set(12 + sway, 3, PAL.g); set(13 + sway, 3, PAL.e); set(14 + sway, 3, PAL.e);
    if (t >= 18 && t <= 24) fx.push([15 + sway, 2, PAL.y]);

    // 青と緑の二連の清潔なリサイクルゴミ箱
    blit([
      ".llllb..eeeeg.",
      "lbbbbB.eggggG",
      "lbkkbB.egkkgG",
      "lbkkbB.egkkgG",
      "lbbbbB.eggggG",
      "BBBBBB.GGGGGG",
      "WWWWWd.WWWWWd",
      "WWbWWd.WWgWWd",
      "WWbWWd.WWgWWd",
      "WWbWWd.WWgWWd",
      "WWWWWd.WWWWWd",
      "sssssd.sssssd",
      "mmmmmmmmmmmmm",
      "kkkkkkkkkkkkk"
    ], 5, 7);

    // 二つの箱の間の連結バー
    for (let y = 12; y <= 17; y++) set(11, y, PAL.d);

    // 小さなシンボルアクセント（文字なし）
    set(7, 15, PAL.l);
    set(14, 14, PAL.e);
    set(15, 16, PAL.e);

    // 投入口の縁がきらりと光る
    const p1 = t % 24;
    if (p1 >= 2 && p1 <= 7) {
      set(6, 9, PAL.w);
      set(7, 8, PAL.l);
      if (p1 >= 4 && p1 <= 5) {
        fx.push([6, 8, PAL.w]);
        fx.push([8, 8, PAL.l]);
      }
    }
    const p2 = (t + 12) % 24;
    if (p2 >= 2 && p2 <= 7) {
      set(13, 9, PAL.w);
      set(14, 8, PAL.e);
      if (p2 >= 4 && p2 <= 5) {
        fx.push([13, 8, PAL.w]);
        fx.push([15, 8, PAL.e]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    drawScene(t);

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = OUT;
        }
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 2 && x <= 21 && y >= 2 && y <= 21) out[y * S + x] = col;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return street_recycle_bin_8bit;
}
]);
