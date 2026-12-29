window.pixelBatch("6981-8bit",[
function(){
const marbles_shooting_ring_8bit = (() => {
  // 地面の円陣ビー玉はじき　12fps・40コマ
  const S = 24, N = 40;
  const INK = "#2b1e16";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    sd: "#966939", sm: "#bf8f58", sl: "#d9b17e",
    wr: "#ffffff",
    R: "#f04252", Y: "#ffd438", G: "#3ec464", P: "#9e5ce6", O: "#ff8230",
    B: "#2b7fff", b: "#1648a8", bl: "#7ed0ff", W: "#ffffff"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function orb(cx, cy, cMain, cHi, big) {
    if (big) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          set(cx + dx, cy + dy, cMain);
        }
      }
      set(cx - 1, cy - 1, cHi);
      set(cx, cy - 1, PAL.bl);
      set(cx + 1, cy + 1, PAL.b);
      set(cx, cy + 1, PAL.b);
    } else {
      set(cx, cy, cMain);
      set(cx + 1, cy, cMain);
      set(cx, cy + 1, cMain);
      set(cx + 1, cy + 1, cMain);
      set(cx, cy, cHi);
    }
  }

  function paint(t) {
    // 1. 温かな砂地の円形土俵
    for (let y = 5; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = (x - 11.5) / 9.2;
        const dy = (y - 12.5) / 7.2;
        if (dx * dx + dy * dy <= 1.0) {
          let c = PAL.sm;
          if (y >= 17 || dx * dx + dy * dy > 0.8) c = PAL.sd;
          else if ((x + y) % 5 === 0) c = PAL.sl;
          set(x, y, c);
        }
      }
    }

    // 2. 地面に描かれた白い丸枠
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const rx = Math.round(11.5 + Math.cos(ang) * 6.0);
      const ry = Math.round(11.5 + Math.sin(ang) * 4.4);
      set(rx, ry, PAL.wr);
    }

    // 3. 青い大玉が手前から転がり込み、色玉が弾けるサイクル
    let bx = 6, by = 18;
    let scatter = 0;
    let spark = false;

    if (t < 14) {
      // 転がり込む
      const u = t / 14;
      bx = 4 + u * 6.5;
      by = 19 - u * 6.0;
    } else if (t < 24) {
      // 衝突して色玉がぱっと弾ける
      const u = (t - 14) / 10;
      bx = 10.5 - u * 1.5;
      by = 13.0 + u * 1.0;
      scatter = Math.sin(u * Math.PI * 0.5) * 2.2;
      spark = t <= 16;
    } else if (t < 32) {
      // ゆっくり静止気味に戻りつつ余韻
      const u = (t - 24) / 8;
      bx = 9.0 - u * 3.0;
      by = 14.0 + u * 3.5;
      scatter = (1 - u) * 2.2;
    } else {
      // 準備位置へ滑らかに戻る
      const u = (t - 32) / 8;
      bx = 6.0 - u * 2.0;
      by = 17.5 + u * 1.5;
    }

    // 5つの色玉（赤・黄・緑・紫・橙）
    const base = [
      { x: 9, y: 9, vx: -0.9, vy: -0.8, c: PAL.R },
      { x: 13, y: 9, vx: 0.9, vy: -0.7, c: PAL.Y },
      { x: 14, y: 12, vx: 1.0, vy: 0.4, c: PAL.G },
      { x: 11, y: 13, vx: 0.2, vy: 0.8, c: PAL.P },
      { x: 8, y: 12, vx: -0.9, vy: 0.3, c: PAL.O }
    ];
    for (const m of base) {
      const mx = Math.round(m.x + m.vx * scatter);
      const my = Math.round(m.y + m.vy * scatter);
      orb(mx, my, m.c, PAL.W, false);
    }

    // 衝突時の白いキラ火花
    if (spark) {
      set(10, 11, PAL.W);
      set(11, 11, PAL.W);
      set(12, 12, PAL.W);
      set(9, 13, PAL.W);
    }

    // 手前の大きな青いビー玉
    orb(Math.round(bx), Math.round(by), PAL.B, PAL.W, true);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return marbles_shooting_ring_8bit;
},
function(){
const raindrop_water_mochi_8bit = (() => {
  // 透き通る雫型の水信玄餅　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#162321";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    ld: "#174d35", lm: "#2b7d53", ll: "#52ab6e",
    wd: "#388f9e", wm: "#6fd0de", wl: "#b3f0f5", wh: "#e8ffff", W: "#ffffff",
    kd: "#c4853b", kl: "#e8b263",
    sd: "#451d15", sm: "#7a3424", sh: "#ffb080"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 3 && iy >= 3 && ix <= 20 && iy <= 20) {
      grid[iy * S + ix] = c;
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    const wobbleX = Math.sin(ph * 2) * 0.7;
    const wobbleY = -Math.sin(ph * 2) * 0.5;
    const sway = Math.sin(ph * 2) * 0.75;

    // 1. 青い竹の葉（左下がり→右上がり緩やか斜め）
    for (let x = 3; x <= 20; x++) {
      const center = 16.4 - (x - 3) * 0.14;
      const half = Math.sin(((x - 3) / 17) * Math.PI) * 3.7;
      for (let y = Math.round(center - half); y <= Math.round(center + half); y++) {
        let c = PAL.lm;
        if (y >= center + 1.0) c = PAL.ld;
        else if (y === Math.round(center - half) && x >= 6 && x <= 17) c = PAL.ll;
        set(x, y, c);
      }
    }
    // 葉脈
    for (let x = 5; x <= 18; x++) {
      set(x, Math.round(16.7 - (x - 3) * 0.14), PAL.ld);
    }

    // 2. 左側のきな粉の山
    set(5, 15, PAL.kd); set(6, 15, PAL.kl); set(7, 15, PAL.kd);
    set(5, 14, PAL.kl); set(6, 14, PAL.kl);
    set(6, 13, PAL.kd);

    // 3. 右側の黒蜜シロップしずく
    set(15, 15, PAL.sd); set(16, 15, PAL.sm); set(17, 15, PAL.sd);
    set(16, 14, PAL.sm); set(17, 14, PAL.sh);

    // 4. ぷるんと澄んだ不透明クリスタル水信玄餅（完全不透明で屈折を表現）
    const rx = 5.4 + wobbleX;
    const ry = 5.6 + wobbleY;
    const cy = 10.6 - wobbleY * 0.5;
    for (let y = 3; y <= 16; y++) {
      for (let x = 5; x <= 18; x++) {
        const dx = (x - 11.5 - sway * ((16 - y) / 13)) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0 && y <= 15.8) {
          let c = PAL.wl;
          // 下部は竹の葉が透けて見えるような濃い青緑屈折帯
          if (y >= 14) c = PAL.wd;
          else if (y >= 12) c = (Math.sin(x * 0.8 + ph * 2) > 0.2) ? PAL.wm : PAL.wd;
          else if (dy > 0.15) c = PAL.wm;
          else if (dx > 0.45 && dy > -0.3) c = PAL.wm;
          else if (dx < -0.1 && dy < -0.25) c = PAL.wh;
          set(x, y, c);
        }
      }
    }
    // プルプル水平屈折ライン
    const ripX = Math.round(11 + sway);
    set(ripX - 2, 13, PAL.wh);
    set(ripX - 1, 13, PAL.wl);
    set(ripX, 13, PAL.wl);
    set(ripX + 1, 13, PAL.wh);

    // 水晶のような艶ハイライト弧とキラキラ星
    const hx = Math.round(9 + sway * 0.7);
    set(hx, 7, PAL.W);
    set(hx + 1, 6, PAL.W);
    set(hx - 1, 8, PAL.wh);
    if ((t % 24) >= 3 && (t % 24) <= 7) {
      set(hx + 3, 6, PAL.W);
    }
    if ((t % 24) >= 15 && (t % 24) <= 19) {
      set(Math.round(14 + sway), 9, PAL.W);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return raindrop_water_mochi_8bit;
},
function(){
const caption_language_bubble_8bit = (() => {
  // 多言語切替を示す二重吹き出しUI（文字なし）　12fps・44コマ
  const S = 24, N = 44;
  const INK = "#181d2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    bd: "#1648a8", bm: "#2c78f2", bl: "#6eb5ff",
    gd: "#177352", gm: "#2db87e", gl: "#7ee8b2",
    w: "#eef7ff", y: "#ffd94a", yh: "#fffad1"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function bubble(x, y, w, h, cDark, cMid, cLight, tailRight) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const corner = (i === 0 || i === w - 1) && (j === 0 || j === h - 1);
        if (corner) continue;
        let c = cMid;
        if (j === 0 || (i === 0 && j < h - 2)) c = cLight;
        else if (j === h - 1 || i === w - 1) c = cDark;
        set(x + i, y + j, c);
      }
    }
    if (tailRight) {
      set(x + w - 3, y + h, cDark);
      set(x + w - 2, y + h, cMid);
      set(x + w - 2, y + h + 1, cDark);
    } else {
      set(x + 2, y + h, cMid);
      set(x + 3, y + h, cDark);
      set(x + 1, y + h + 1, cDark);
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    // 青と緑が交互にぽこんと弾む
    const blueBounce = Math.sin(ph) > 0.35 ? -1 : 0;
    const greenBounce = Math.sin(ph + Math.PI) > 0.35 ? -1 : 0;

    // 1. 奥右の緑吹き出し（抽象横バーのみで文字なし）
    const gx = 10, gy = 6 + greenBounce;
    bubble(gx, gy, 11, 8, PAL.gd, PAL.gm, PAL.gl, true);
    for (let i = 2; i <= 7; i++) set(gx + i, gy + 2, PAL.w);
    for (let i = 2; i <= 8; i++) set(gx + i, gy + 4, PAL.w);

    // 2. 手前左の青吹き出し（抽象ドットのみで文字なし）
    const bx = 3, by = 10 + blueBounce;
    bubble(bx, by, 11, 8, PAL.bd, PAL.bm, PAL.bl, false);
    set(bx + 2, by + 4, PAL.w);
    set(bx + 3, by + 4, PAL.w);
    set(bx + 5, by + 3, PAL.w);
    set(bx + 5, by + 4, PAL.w);
    set(bx + 7, by + 4, PAL.w);
    set(bx + 8, by + 4, PAL.w);

    // 3. 左から右へ飛び渡る小さな光の矢印（文字なし）
    const u = (t % 22) / 22;
    const ax = Math.round(4 + u * 13);
    const ay = Math.round(7 - Math.sin(u * Math.PI) * 3.0);
    // 尾の光トレイル
    if (ax - 2 >= 3) set(ax - 2, ay, PAL.y);
    set(ax - 1, ay, PAL.y);
    // 矢印ヘッド
    set(ax, ay, PAL.yh);
    set(ax + 1, ay, PAL.yh);
    set(ax, ay - 1, PAL.y);
    set(ax, ay + 1, PAL.y);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return caption_language_bubble_8bit;
},
function(){
const curved_wooden_screen_8bit = (() => {
  // 波打つ木格子の曲面板仕切り　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#261812";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d: "#5e3820", g: "#824f2c", m: "#ba7e48", l: "#e3ad6e", h: "#ffd89e", w: "#fff2cc"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    // 光の角度が変わるようにハイライトが左右へ流れる
    const lightX = 11.5 + Math.sin(ph) * 7.5;

    // 1. 左から右へS字にカーブする波打ち縦桟パネル
    for (let x = 3; x <= 20; x++) {
      const u = (x - 3) / 17;
      // 左が高く、中左がくぼみ、右がぐっと持ち上がるS字
      const wave = Math.sin(u * Math.PI * 2 - 0.6);
      const topY = Math.round(5.4 - wave * 1.8);
      const botY = Math.round(18.0 - wave * 1.4);
      const isGroove = (x % 2 === 1);

      for (let y = topY; y <= botY; y++) {
        let c;
        if (y === topY) {
          c = Math.abs(x - lightX) < 3.0 ? PAL.w : PAL.h;
        } else if (y === botY) {
          c = PAL.d;
        } else if (isGroove) {
          c = Math.abs(x - lightX) < 2.2 ? PAL.m : PAL.d;
        } else {
          const dist = Math.abs(x - lightX);
          if (dist < 1.3 && y < botY - 2) c = PAL.w;
          else if (dist < 3.0 && y < botY - 1) c = PAL.h;
          else if (dist < 5.2) c = PAL.l;
          else c = PAL.m;
          if (y === botY - 1) c = PAL.g;
        }
        set(x, y, c);
      }
    }

    // 2. 下部の小さな支え脚（S字カーブの底部にしっかり接続）
    const footAt = (x) => {
      const u = (x - 3) / 17;
      const wave = Math.sin(u * Math.PI * 2 - 0.6);
      return Math.round(18.0 - wave * 1.4) + 1;
    };
    const fyL = footAt(6);
    set(6, fyL, PAL.d);
    set(7, fyL, PAL.g);
    const fyR = footAt(14);
    set(13, fyR, PAL.d);
    set(14, fyR, PAL.g);
    const fyE = footAt(19);
    set(19, fyE, PAL.d);
    set(20, fyE, PAL.g);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return curved_wooden_screen_8bit;
},
function(){
const metal_book_daruma_pin_8bit = (() => {
  // 厚みのある本を挟む大口クリップ　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#24141d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    rd: "#8a1829", rm: "#d42e3b", rl: "#ff6464", rh: "#ffb5ad",
    sd: "#5d667a", sm: "#a2adc2", sl: "#e3ecfa", W: "#ffffff"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    // 先端がぱくっと小さく開閉するサイクル
    const snap = t % 24;
    const open = (snap >= 4 && snap <= 9) ? 1 : 0;

    // 1. 背の丸穴つき赤い丸耳タブ（上部）
    for (let y = 3; y <= 9; y++) {
      const half = y === 3 ? 2 : y === 4 ? 3 : 4;
      for (let x = 12 - half; x <= 11 + half; x++) {
        // 小さな丸穴（中央は透過させる）
        if ((x === 11 || x === 12) && (y === 5 || y === 6)) continue;
        let c = PAL.rm;
        if (y === 3 || (x === 12 - half && y <= 5)) c = PAL.rl;
        else if (y >= 8 || x === 11 + half) c = PAL.rd;
        set(x, y, c);
      }
    }
    set(10, 4, PAL.rh);

    // 2. 中央の銀色バネ筒ヒンジ
    for (let x = 5; x <= 18; x++) {
      const isCoil = (x % 2 === 0);
      set(x, 10, isCoil ? PAL.sl : PAL.sm);
      set(x, 11, isCoil ? PAL.sm : PAL.sd);
      set(x, 12, PAL.sd);
    }
    set(4, 11, PAL.sd);
    set(19, 11, PAL.sd);

    // 3. バネの上を走る金属光沢
    const glintX = 5 + ((t % 24) / 24) * 14;
    const gx = Math.round(glintX);
    if (gx >= 5 && gx <= 18) {
      set(gx, 10, PAL.W);
      if (gx + 1 <= 18) set(gx + 1, 10, PAL.sl);
      set(gx, 11, PAL.sl);
    }

    // 4. 赤い扇形の大口ジョー（ぱくっと小さく開閉）
    // 上プレート（少し手前に張り出す）
    for (let y = 13; y <= 17; y++) {
      const hw = 6 + (y - 13) * 0.6;
      const x0 = Math.round(11.5 - hw);
      const x1 = Math.round(11.5 + hw);
      for (let x = x0; x <= x1; x++) {
        let c = PAL.rm;
        if (y === 13 || y === 14) c = x < 16 ? PAL.rl : PAL.rm;
        else if (y === 17) c = PAL.rd;
        if (x === x0) c = PAL.rl;
        if (x === x1) c = PAL.rd;
        set(x, y, c);
      }
    }
    // 扇形プレートの艶ライン
    const redShine = Math.round(6 + Math.sin(ph) * 4 + 4);
    for (let x = 6; x <= 17; x++) {
      if (Math.abs(x - redShine) <= 1) set(x, 14, PAL.rh);
    }

    // 下顎リップ（開閉で1px動く）
    const jawY = 18 + open;
    for (let x = 4; x <= 19; x++) {
      set(x, jawY, PAL.rm);
      set(x, jawY + 1, PAL.rd);
    }
    set(5, jawY, PAL.rl);
    // 開いた時に覗く口元の暗いすき間と金属の縁
    if (open) {
      for (let x = 6; x <= 17; x++) set(x, 18, PAL.sd);
      set(8, 18, PAL.sl);
      set(14, 18, PAL.sl);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return metal_book_daruma_pin_8bit;
},
function(){
const cactus_blossom_golem_8bit = (() => {
  // 頭の花が咲く丸いサボテン小人　12fps・40コマ
  const S = 24, N = 40;
  const INK = "#16241b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    gd: "#1c5733", gm: "#2f8a48", gl: "#5ec263",
    sp: "#e6f7df",
    ey: "#1b141f", bl: "#ff859d",
    fd: "#a81c36", fm: "#eb3b52", fl: "#ff8090", fy: "#ffe054"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    // ぴょこぴょこ跳ねるサイクル（20コマで1回ジャンプ×2）
    const hopCycle = t % 20;
    const air = hopCycle >= 4 && hopCycle <= 11 ? 1 : 0;
    const high = hopCycle >= 6 && hopCycle <= 9 ? 1 : 0;
    const by = -(air + high); // 0, -1, -2
    const squash = hopCycle === 2 || hopCycle === 3 || hopCycle === 12 || hopCycle === 13 ? 1 : 0;
    const flowerSway = Math.round(Math.sin(ph * 2) * 1.15);
    const armWave = Math.round(Math.sin(ph * 2 + 0.8) * 1.0);

    // 1. 短い二本足（空中で少し内側にすぼむ）
    const footY = 19 + by;
    set(8 + air, footY, PAL.gd); set(9, footY, PAL.gm);
    set(14, footY, PAL.gm); set(15 - air, footY, PAL.gd);
    if (!high) {
      set(8, 20 + by, PAL.gd); set(9, 20 + by, PAL.gd);
      set(14, 20 + by, PAL.gd); set(15, 20 + by, PAL.gd);
    }

    // 2. 丸いサボテン胴体（縦溝＋小さな白いトゲ）
    const bodyTop = 8 + by + squash;
    const bodyBot = 18 + by;
    for (let y = bodyTop; y <= bodyBot; y++) {
      const mid = (bodyTop + bodyBot) * 0.5;
      const ny = (y - mid) / ((bodyBot - bodyTop) * 0.55);
      const hw = Math.round((5.2 + squash * 0.6) * Math.sqrt(Math.max(0.25, 1 - ny * ny * 0.62)));
      for (let x = 12 - hw; x <= 11 + hw; x++) {
        let c = PAL.gm;
        // 縦溝シェーディング
        if (x === 12 - hw || x === 11 + hw || y === bodyBot) c = PAL.gd;
        else if (x === 8 || x === 15) c = PAL.gd;
        else if (x === 10 || x === 11 || x === 12) c = PAL.gl;
        if (y === bodyTop) c = PAL.gl;
        set(x, y, c);
      }
    }

    // 小さな白いトゲドット
    set(7, 10 + by, PAL.sp);
    set(16, 10 + by, PAL.sp);
    set(6, 14 + by, PAL.sp);
    set(17, 14 + by, PAL.sp);
    set(9, 17 + by, PAL.sp);
    set(14, 17 + by, PAL.sp);

    // 3. ちょこっと伸びた小さな両腕
    set(4, 12 + by + armWave, PAL.gm);
    set(5, 13 + by + armWave, PAL.gm);
    set(4, 13 + by + armWave, PAL.gl);
    set(19, 12 + by - armWave, PAL.gm);
    set(18, 13 + by - armWave, PAL.gm);
    set(19, 13 + by - armWave, PAL.gd);

    // 4. かわいい目とほっぺと小さな笑顔
    const fy = 12 + by + squash;
    // まばたき・頬のきらめきで生き生きとした動きを追加
    const blink = (t >= 34 && t <= 36);
    set(9, fy, blink ? PAL.gd : PAL.ey);
    set(14, fy, blink ? PAL.gd : PAL.ey);
    set(8, fy + 1, PAL.bl);
    set(15, fy + 1, PAL.bl);
    set(11, fy + 1, PAL.ey);
    set(12, fy + 1, PAL.ey);
    // 左から右へ走る小さなトゲきらめき
    if (t % 20 >= 8 && t % 20 <= 11) {
      set(12, 10 + by + squash, PAL.sp);
    }

    // 5. 頭頂に咲く真っ赤な花一輪（元気に揺れる）
    const fx = 11 + flowerSway;
    const fty = 5 + by + squash;
    // 上花びら
    set(fx, fty - 1, PAL.fl);
    set(fx + 1, fty - 1, PAL.fm);
    // 左右花びら
    set(fx - 2, fty, PAL.fl);
    set(fx - 1, fty, PAL.fm);
    set(fx + 2, fty, PAL.fm);
    set(fx + 3, fty, PAL.fd);
    // 下花びら
    set(fx - 1, fty + 1, PAL.fm);
    set(fx, fty + 1, PAL.fd);
    set(fx + 1, fty + 1, PAL.fd);
    set(fx + 2, fty + 1, PAL.fd);
    // 中央の黄色いおしべ
    set(fx, fty, PAL.fy);
    set(fx + 1, fty, PAL.fy);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return cactus_blossom_golem_8bit;
},
function(){
const melon_ball_fizz_glass_8bit = (() => {
  // 丸メロン球が浮かぶメロンフィズ　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#142621";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    gl: "#d8f5ff", gm: "#7cbdd6",
    sd: "#0e7a48", sm: "#24bf6e", sl: "#66f097",
    fz: "#d9fff0", W: "#ffffff",
    md: "#c7631c", mm: "#f59733", ml: "#ffc970"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 2 && iy >= 2 && ix <= 21 && iy <= 21) {
      grid[iy * S + ix] = c;
    }
  }

  function ball(cx, cy) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue;
        set(cx + dx, cy + dy, PAL.mm);
      }
    }
    set(cx, cy, PAL.mm);
    set(cx - 1, cy - 1, PAL.ml);
    set(cx, cy - 1, PAL.ml);
    set(cx + 1, cy + 1, PAL.md);
    set(cx, cy + 1, PAL.md);
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;

    // 1. 細長い透明グラスの中身（鮮やかな緑炭酸＋氷＋分厚い底ガラス）
    for (let y = 7; y <= 20; y++) {
      const half = y >= 18 ? 4 : 5;
      const x0 = 12 - half;
      const x1 = 11 + half;
      for (let x = x0; x <= x1; x++) {
        let c;
        if (y === 20) c = x <= 11 ? PAL.gl : PAL.gm;
        else if (y === 19) c = PAL.gm;
        else if (x === x0) c = PAL.gl;
        else if (x === x1) c = PAL.gm;
        else if (y === 7) c = PAL.fz;
        else {
          c = x >= 14 ? PAL.sd : PAL.sm;
          if (y <= 10 && x <= 12) c = PAL.sl;
        }
        set(x, y, c);
      }
    }

    // グラス内の涼しげな氷キューブ表現
    set(9, 10, PAL.sl); set(10, 10, PAL.fz); set(9, 11, PAL.fz);
    set(13, 13, PAL.sl); set(14, 13, PAL.fz); set(13, 14, PAL.sl);
    set(10, 16, PAL.sl);

    // 縦の白ガラス光沢ハイライト
    for (let y = 8; y <= 17; y++) {
      set(8, y, y % 3 === 0 ? PAL.W : PAL.fz);
    }

    // 2. 炭酸の泡が絶えず下から上へ昇る
    const bubbles = [
      { x: 10, offset: 0 },
      { x: 12, offset: 5 },
      { x: 14, offset: 9 },
      { x: 11, offset: 13 },
      { x: 13, offset: 2 },
      { x: 15, offset: 7 }
    ];
    for (const b of bubbles) {
      const step = (t + b.offset * 2) % 24;
      const by = 18 - Math.floor((step / 24) * 11);
      const bx = b.x + (step % 8 < 4 ? 0 : 0);
      if (by >= 7 && by <= 17) {
        set(bx, by, by <= 8 ? PAL.W : PAL.fz);
      }
    }
    // 液面の弾ける泡ドット
    if (t % 12 < 5) set(10, 6, PAL.W);
    if ((t + 6) % 12 < 5) set(13, 6, PAL.fz);

    // 3. ぷかぷか揺れる丸いメロン果肉三粒（影の境目で丸みをはっきり描く）
    const b1 = Math.round(Math.sin(ph * 2) * 0.6);
    const b2 = Math.round(Math.sin(ph * 2 + 2.1) * 0.6);
    const b3 = Math.round(Math.sin(ph * 2 + 4.2) * 0.6);
    ball(12, 3 + b3);
    // 境界のくっきり陰影
    set(10, 5 + b1, PAL.md);
    set(13, 5 + b2, PAL.md);
    ball(9, 5 + b1);
    ball(14, 5 + b2);
    // 上粒の前縁ハイライトで三粒の重なりを整える
    set(11, 3 + b3, PAL.ml);
    set(12, 4 + b3, PAL.md);

    // ガラス上縁の白いリム
    for (let x = 7; x <= 16; x++) {
      if (grid[7 * S + x] !== PAL.mm && grid[7 * S + x] !== PAL.ml) {
        set(x, 7, x <= 11 ? PAL.W : PAL.gl);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return melon_ball_fizz_glass_8bit;
},
function(){
const orrery_gear_planetary_8bit = (() => {
  // 歯車で回る真鍮の太陽月地球儀　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#241715";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    wd: "#5e321a", wm: "#854b28",
    bd: "#8c5618", bm: "#c9882c", bl: "#f7c954",
    sd: "#ff6e1f", sm: "#ffaa24", sl: "#fff09e", W: "#ffffff",
    ed: "#1c56b8", em: "#2e8bf0", eg: "#4cc26a",
    md: "#99adc9", ml: "#eef4ff"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 3 && iy >= 3 && ix <= 20 && iy <= 20) {
      grid[iy * S + ix] = c;
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c);
    }
  }

  function drawGear(cx, cy, rotStep) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 2) set(cx + dx, cy + dy, (dx < 0 || dy < 0) ? PAL.bl : PAL.bm);
      }
    }
    // 歯先を回転ステップで切り替え
    if (rotStep % 2 === 0) {
      set(cx, cy - 2, PAL.bl); set(cx, cy + 2, PAL.bd);
      set(cx - 2, cy, PAL.bm); set(cx + 2, cy, PAL.bd);
    } else {
      set(cx - 2, cy - 2, PAL.bl); set(cx + 2, cy - 2, PAL.bm);
      set(cx - 2, cy + 2, PAL.bm); set(cx + 2, cy + 2, PAL.bd);
    }
    set(cx, cy, PAL.wd);
  }

  function drawSun(pulse) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        let c = PAL.sm;
        if (dx <= 0 && dy <= 0) c = PAL.sl;
        else if (dx === 2 || dy === 2) c = PAL.sd;
        set(11 + dx, 6 + dy, c);
      }
    }
    set(10, 5, pulse ? PAL.W : PAL.sl);
  }

  function drawEarth(ex, ey) {
    set(ex, ey, PAL.em);
    set(ex + 1, ey, PAL.eg);
    set(ex, ey + 1, PAL.ed);
    set(ex + 1, ey + 1, PAL.em);
  }

  function drawMoon(mx, my) {
    set(mx, my, PAL.ml);
    set(mx, my + 1, PAL.md);
  }

  function paint(t) {
    const ang = (t / N) * Math.PI * 2;
    const moonAng = ang * 3;
    const gearStep = Math.floor(t / 4);
    const sunPulse = (t % 12) < 6;

    // 1. 木製の台座プレート
    for (let x = 4; x <= 19; x++) {
      set(x, 19, x < 14 ? PAL.wm : PAL.wd);
      set(x, 20, PAL.wd);
    }

    // 2. 噛み合って回る3枚の真鍮歯車
    drawGear(6, 16, gearStep);
    drawGear(11, 15, gearStep + 1);
    drawGear(16, 16, gearStep);

    // 3. 中央の真鍮支柱
    for (let y = 8; y <= 14; y++) {
      set(11, y, PAL.bl);
      set(12, y, PAL.bd);
    }

    // 地球の楕円公転軌道位置
    const ex = Math.round(11 + Math.cos(ang) * 5.2);
    const ey = Math.round(6.5 + Math.sin(ang) * 2.2);
    const earthInFront = Math.sin(ang) >= 0;

    // 月の軌道位置
    const mx = Math.round(ex + Math.cos(moonAng) * 2.1);
    const my = Math.round(ey + Math.sin(moonAng) * 1.2);

    // 軌道ガイドの細い真鍮アーム
    line(11, 10, ex, 10, PAL.bm);
    line(ex, 10, ex, ey, PAL.bl);

    if (!earthInFront) {
      drawEarth(ex, ey);
      drawMoon(mx, my);
      drawSun(sunPulse);
    } else {
      drawSun(sunPulse);
      drawEarth(ex, ey);
      drawMoon(mx, my);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return orrery_gear_planetary_8bit;
},
function(){
const emerald_vine_lash_fx_8bit = (() => {
  // 鋭く走る翡翠の蔦ムチ軌跡　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#102419";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    ed: "#146638", em: "#23b859", el: "#7cf06e", ew: "#dcffd1", W: "#ffffff"
  };

  let grid = [];

  function set(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (c && ix >= 3 && iy >= 3 && ix <= 20 && iy <= 20) {
      grid[iy * S + ix] = c;
    }
  }

  function leaf(x, y, flip) {
    set(x, y, PAL.em);
    set(x + (flip ? -1 : 1), y, PAL.el);
    set(x, y + 1, PAL.ed);
  }

  function paint(t) {
    const ph = (t / N) * Math.PI * 2;
    const head = (t % 24) / 24; // 鞭エネルギーの進行 0..1

    // 1. 左から右へしなるS字の翡翠ムチ軌跡
    const segs = 34;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = 3.5 + u * 14.5;
      const y = 13.5 + Math.sin(u * Math.PI * 2.1 - 0.8) * 4.5 + Math.sin(ph * 2 + u * 4.5) * 0.7;

      // 鞭ヘッドの進行に応じたエネルギー波
      const dist = Math.abs(u - head);
      let cCore = PAL.em;
      let cEdge = PAL.ed;
      if (dist < 0.14) {
        cCore = PAL.ew;
        cEdge = PAL.el;
      } else if (dist < 0.28) {
        cCore = PAL.el;
        cEdge = PAL.em;
      }

      set(x, y, cCore);
      if (u > 0.15 && u < 0.9) {
        set(x, y + 1, cEdge);
        if (u > 0.3 && u < 0.75) set(x, y - 1, dist < 0.18 ? PAL.W : PAL.el);
      }
    }

    // 2. 散らばる濃い緑と明るい若緑の葉っぱ
    const drift = Math.sin(ph * 2);
    leaf(Math.round(5 + drift), 9, false);
    leaf(Math.round(10 - drift * 0.8), 18, true);
    leaf(Math.round(14 + drift * 0.9), 8, false);
    leaf(Math.round(16 - drift), 15, true);

    // 3. 右上先端で弾ける鋭い白い閃光（エネルギー到達で大きく発光）
    const tx = 18, ty = 7;
    const flash = head > 0.62 || head < 0.16;
    if (flash) {
      set(tx, ty, PAL.W);
      set(tx - 1, ty, PAL.W); set(tx + 1, ty, PAL.W);
      set(tx, ty - 1, PAL.W); set(tx, ty + 1, PAL.W);
      set(tx - 2, ty, PAL.ew); set(tx + 2, ty, PAL.ew);
      set(tx, ty - 2, PAL.ew); set(tx, ty + 2, PAL.ew);
      set(tx - 1, ty - 1, PAL.el); set(tx + 1, ty + 1, PAL.el);
    } else {
      set(tx, ty, PAL.ew);
      set(tx, ty - 1, PAL.el);
      set(tx + 1, ty, PAL.el);
    }

    // 左端の勢い尾ドット
    set(3, 16, PAL.ed);
    if (head < 0.4) set(4, 15, PAL.el);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) {
          out[i] = INK;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    paint(f);
    flush();
    return canvas;
  };
})();
return emerald_vine_lash_fx_8bit;
},
function(){
const stone_olive_grove_noon_8bit = (() => {
  // 地中海のオリーブ畑と白い石塀（額縁背景）　12fps・48コマ
  const S = 24, N = 48;
  const INK = "#1c2126";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    st: "#3d8ae0", sm: "#6ab6ff", sl: "#b5e4ff", cl: "#ffffff",
    hd: "#c29e5e", hm: "#d9bc82",
    td: "#5c4636", tm: "#856850",
    od: "#3d5949", om: "#688a71", ol: "#9ebda4", os: "#e1f2e4",
    wd: "#8f887d", wm: "#d1c8b8", wl: "#f5efe1"
  };

  function px(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  function insideFrame(x, y) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return false;
    if ((x === 3 || x === 20) && (y === 3 || y === 20)) return false;
    return true;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cloudShift = Math.floor(t / 12); // 0..3 slow drift
    const windX = 3 + ((t % 24) / 24) * 18;

    ctx.clearRect(0, 0, S, S);

    // 1. 背景の角丸四角形をシーン色で塗りつぶす
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!insideFrame(x, y)) continue;
        // 空
        let c = y <= 5 ? PAL.st : y <= 8 ? PAL.sm : PAL.sl;
        // 乾いた丘の斜面
        if (y >= 11 && y <= 14) c = (x + y) % 5 === 0 ? PAL.hd : PAL.hm;
        // 白石の低い塀
        if (y >= 15) {
          const isMortarH = (y === 15 || y === 18);
          const brickShift = y < 18 ? 0 : 2;
          const isMortarV = ((x + brickShift) % 4 === 0);
          if (isMortarH || isMortarV) c = PAL.wd;
          else if (y === 16 || y === 19) c = PAL.wl;
          else c = PAL.wm;
        }
        px(x, y, c);
      }
    }

    // 2. ゆっくり流れる白い雲
    const c1 = 4 + (cloudShift % 5);
    px(c1, 4, PAL.cl); px(c1 + 1, 4, PAL.cl); px(c1 + 2, 4, PAL.cl);
    if (c1 + 1 <= 19) px(c1 + 1, 5, PAL.cl);
    const c2 = 15 + ((cloudShift + 1) % 3);
    if (c2 <= 19) px(c2, 5, PAL.cl);
    if (c2 + 1 <= 19) px(c2 + 1, 5, PAL.cl);

    // 3. オリーブの木の幹（左右2本）
    for (let y = 11; y <= 14; y++) {
      px(7, y, PAL.td); px(8, y, PAL.tm);
      px(15, y, PAL.tm); px(16, y, PAL.td);
    }

    // 4. 銀緑色のオリーブ葉冠（風がさらさらと銀色に輝かせる）
    const trees = [
      { cx: 7.5, cy: 8.8, rx: 4.1, ry: 2.7 },
      { cx: 15.8, cy: 9.0, rx: 4.0, ry: 2.8 }
    ];
    for (const tr of trees) {
      for (let y = 6; y <= 12; y++) {
        for (let x = 3; x <= 20; x++) {
          if (!insideFrame(x, y)) continue;
          const dx = (x - tr.cx) / tr.rx;
          const dy = (y - tr.cy) / tr.ry;
          if (dx * dx + dy * dy <= 1.0) {
            let col = PAL.om;
            if (y >= 10.6 || (dx > 0.45 && dy > 0)) col = PAL.od;
            else if (y <= 7.8 || ((x + y) % 3 === 0 && dy < 0.2)) col = PAL.ol;
            // 乾いた風の銀色きらめき波
            const windDist = Math.abs(x - windX);
            if (windDist < 1.3 && y <= 9 && (x + y) % 2 === 0) col = PAL.os;
            else if (windDist < 2.2 && y <= 8 && Math.sin(ph * 2 + x) > 0) col = PAL.ol;
            px(x, y, col);
          }
        }
      }
    }

    // 5. くっきり濃いインク枠線（四辺に2pxの余白を残す）
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        if (insideFrame(x, y)) continue;
        if (insideFrame(x - 1, y) || insideFrame(x + 1, y) || insideFrame(x, y - 1) || insideFrame(x, y + 1)) {
          px(x, y, INK);
        }
      }
    }

    return canvas;
  };
})();
return stone_olive_grove_noon_8bit;
}
]);
