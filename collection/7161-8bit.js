window.pixelBatch("7161-8bit",[
function(){
const brass_soprano_sax_8bit = (() => {
  // 真っ直ぐ伸びる金のソプラノサックス 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const BR = ["#593210", "#8c5616", "#c48622", "#eab842", "#ffe27a", "#fff8c8"];
  const BO = ["#241010", "#4d2416"];
  const EB = ["#2e2b42", "#524d6e"];
  const CK = "#a86a3a";
  const PR = "#dce6f4";
  const NT = ["#d99a14", "#ffdc3c", "#fff6a8"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a * 2) > 0.5 ? -1 : 0;
    const sheen = (f % 24) / 24 * 12;

    // マウスピース（左下）とコルク
    px(3, 19 + bob, EB[1]); px(4, 18 + bob, EB[0]);
    px(4, 19 + bob, EB[0]);
    px(5, 17 + bob, CK); px(5, 18 + bob, BR[1]);

    // 真っ直ぐ右上へ伸びる黄金の管体＋真珠キーボタン
    const activeKey = Math.floor(f / 6) % 5;
    for (let i = 0; i <= 8; i++) {
      const x = 6 + i;
      const y = 16 - i + bob;
      const sh = Math.abs(i - sheen) < 1.3 ? 1 : 0;
      const keyOn = (i >= 1 && i <= 5 && (i - 1) === activeKey);
      px(x, y - 1, BR[Math.min(5, 4 + sh)]);
      px(x, y, keyOn ? NT[2] : (i >= 1 && i <= 5 && i % 2 === 1 ? PR : BR[Math.min(5, 3 + sh)]));
      px(x, y + 1, BR[i > 6 ? 2 : 1]);
      // 右下の連結キークラップ
      if (i >= 1 && i <= 6) px(x + 1, y + 1, BR[2]);
    }

    // 大きく朝顔状に開くベル（右上向き）
    const bx = 14, by = 8 + bob;
    px(bx - 1, by - 2, BR[5]); px(bx, by - 2, BR[4]); px(bx + 1, by - 2, BR[3]);
    px(bx - 2, by - 1, BR[4]); px(bx - 1, by - 1, BR[3]); px(bx, by - 1, BO[1]); px(bx + 1, by - 1, BO[0]); px(bx + 2, by - 1, BR[3]);
    px(bx - 1, by, BR[2]); px(bx, by, BO[0]); px(bx + 1, by, BO[1]); px(bx + 2, by, BR[2]);
    px(bx, by + 1, BR[1]); px(bx + 1, by + 1, BR[2]); px(bx + 2, by + 1, BR[1]);

    // ベルから飛び出す明るい黄色の音粒（端余白をしっかり確保）
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % P;
      if (t >= 34) continue;
      const p = t / 34;
      const nx = Math.min(20, Math.round(16 + p * 4));
      const ny = Math.max(3, Math.round(6 + bob - p * 3 + Math.sin(p * Math.PI * 2 + i) * 0.7));
      if (i === 1 && p > 0.15 && p < 0.85) {
        // 小さな八分音符
        px(nx, ny, NT[1]);
        px(Math.min(20, nx + 1), ny, NT[1]);
        if (ny >= 4) px(Math.min(20, nx + 1), ny - 1, NT[2]);
      } else {
        px(nx, ny, p < 0.35 ? NT[2] : NT[1]);
      }
    }

    // 管体の小さなきらめき
    if (f % 24 >= 4 && f % 24 <= 8) post.push([12, 6 + bob, NT[2]]);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return brass_soprano_sax_8bit;
},
function(){
const bushbaby_galago_leap_8bit = (() => {
  // まんまる瞳のショウガラゴ 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const FR = ["#5c5a6e", "#7e7b94", "#a6a3bd", "#cbc9de"];
  const CR = ["#dfd9db", "#fffbf7"];
  const ER = ["#b87c88", "#e0a6b0"];
  const AM = ["#c26e18", "#f0a82e", "#ffe070"];
  const PW = "#c4a0a8";
  const NO = "#e89aa4";
  const SH = "#8589a3";
  const W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    const a = f * Math.PI * 2 / P;
    let jump = 0;
    if (f >= 8 && f < 32) {
      jump = Math.round(Math.sin((f - 8) / 24 * Math.PI) * 3);
    } else if (f >= 4 && f < 8) {
      jump = -1;
    }
    const earW = Math.sin(a * 2) > 0.45 ? 1 : 0;
    const twag = Math.sin(a * 2) > 0.3 ? 1 : Math.sin(a * 2) < -0.3 ? -1 : 0;
    const y0 = 10 - jump;

    // 地面の小さな影
    for (let x = 7 + (jump > 1 ? 1 : 0); x <= 14 - (jump > 1 ? 1 : 0); x++) post.push([x, 21, SH]);

    // 長くくるんと上がった灰色の尻尾
    const tail = [
      [13, y0 + 8], [15, y0 + 8], [17, y0 + 7], [18, y0 + 6 + twag],
      [19, y0 + 4 + twag], [19, y0 + 2 + twag], [18, y0 + 1 + twag], [17, y0 + 1 + twag]
    ];
    tail.forEach(([tx, ty], i) => {
      const clampedY = Math.max(2, Math.min(19, ty));
      px(tx, clampedY, i === 7 ? CR[0] : i % 2 === 0 ? FR[2] : FR[1]);
      if (i >= 2 && i <= 6) px(tx + (i < 4 ? 0 : 1), clampedY + (i < 4 ? -1 : 0), FR[0]);
    });

    // ふわふわの丸い胴体・クリームお腹・後足
    rect(8, y0 + 4, 6, 5, FR[1]);
    rect(8, y0 + 4, 4, 4, FR[2]);
    rect(7, y0 + 5, 3, 3, CR[0]);
    px(7, y0 + 6, CR[1]);
    // 後足・前足
    rect(6, y0 + 9 + (jump > 1 ? 1 : 0), 3, 1, PW);
    rect(12, y0 + 9 + (jump > 1 ? 1 : 0), 3, 1, PW);
    px(6, y0 + 6, PW);

    // 大きな両耳（くるりと動く）
    const leY = y0 - 4 - earW;
    rect(3, Math.max(2, leY), 3, 4, FR[2]);
    px(4, Math.max(2, leY + 1), ER[1]);
    px(4, Math.max(2, leY + 2), ER[0]);
    const reY = y0 - 5 + earW;
    rect(11, Math.max(2, reY), 3, 4, FR[1]);
    px(12, Math.max(2, reY + 1), ER[1]);
    px(12, Math.max(2, reY + 2), ER[0]);

    // 丸くて大きな頭・眉間の白筋
    rect(4, y0 - 2, 10, 6, FR[2]);
    rect(5, y0 - 3, 8, 1, FR[3]);
    rect(5, y0 + 4, 8, 1, CR[0]);
    rect(8, y0 - 2, 2, 4, CR[1]);

    // まんまる大きな琥珀色の瞳（左右各3x3）
    for (const ex of [4, 10]) {
      rect(ex, y0 - 1, 3, 3, AM[1]);
      px(ex, y0 - 1, AM[2]);
      px(ex + 2, y0 + 1, AM[0]);
      px(ex + 1, y0, K);
      px(ex, y0 - 1, W);
    }
    // 小さなピンクの鼻と口元
    px(8, y0 + 2, NO);
    px(9, y0 + 2, NO);
    px(8, y0 + 3, K);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return bushbaby_galago_leap_8bit;
},
function(){
const wooden_stamp_carousel_8bit = (() => {
  // 回転する木製ハンコ立てツリー 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const WD = ["#452616", "#6e3f22", "#965b32", "#c2804a", "#e0a66c"];
  const BR = ["#7d4f16", "#c28624", "#f0c04a", "#fff0a2"];
  const RB = "#cf6c6e";
  const CAPS = ["#d63a48", "#2e9eb2", "#d69828", "#4864c8", "#42a65a", "#d8567e", "#8654ba", "#df722e"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function wire(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function stamp(x, y, z, cap) {
    const sx = Math.round(x), sy = Math.round(y);
    px(sx, sy, BR[z >= 0 ? 2 : 1]);
    px(sx, sy + 1, cap);
    px(sx, sy + 2, WD[z >= 0 ? 3 : 2]);
    px(sx, sy + 3, WD[z >= 0 ? 2 : 1]);
    px(sx, sy + 4, RB);
    if (z > 0.2) {
      px(sx + 1, sy + 1, cap);
      px(sx + 1, sy + 2, WD[2]);
      px(sx + 1, sy + 3, WD[1]);
      px(sx + 1, sy + 4, RB);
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

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 11.5, wy = 8;
    const stamps = [];
    for (let i = 0; i < 8; i++) {
      const ang = a + i * Math.PI / 4;
      stamps.push({
        x: cx + Math.cos(ang) * 7.2,
        y: wy + Math.sin(ang) * 2.0,
        z: Math.sin(ang),
        cap: CAPS[i]
      });
    }

    // 円形の木製台座
    for (let y = 18; y <= 20; y++) {
      const hw = y === 19 ? 6.5 : 5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        px(x, y, y === 18 ? (x < cx ? WD[4] : WD[3]) : y === 19 ? WD[2] : WD[0]);
      }
    }
    px(11, 18, BR[3]); px(12, 18, BR[2]);

    const back = stamps.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) stamp(s.x, s.y + 1, s.z, s.cap);

    // 後ろ半分の回転輪
    for (let i = 0; i <= 16; i++) {
      const ang = Math.PI + i * Math.PI / 16;
      px(cx + Math.cos(ang) * 7.2, wy + Math.sin(ang) * 2.0, WD[1]);
    }

    // 中央の木製支柱＋真鍮ノブ
    for (let y = 5; y <= 17; y++) {
      px(11, y, y === 8 || y === 15 ? BR[3] : WD[3]);
      px(12, y, y === 8 || y === 15 ? BR[1] : WD[1]);
    }
    px(11, 2, BR[3]); px(12, 2, BR[2]);
    px(10, 3, BR[3]); px(11, 3, BR[3]); px(12, 3, BR[2]); px(13, 3, BR[0]);
    px(11, 4, BR[2]); px(12, 4, BR[1]);

    // 手前半分の回転輪とスポーク
    const front = stamps.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    for (const s of front) wire(cx, wy, s.x, s.y, WD[3]);
    for (let i = 0; i <= 18; i++) {
      const ang = i * Math.PI / 18;
      const glint = Math.abs(Math.sin(ang - a * 2)) < 0.2;
      px(cx + Math.cos(ang) * 7.2, wy + Math.sin(ang) * 2.0, glint ? BR[3] : WD[3]);
    }
    px(11, wy, BR[3]); px(12, wy, BR[2]);

    for (const s of front) stamp(s.x, s.y + 1, s.z, s.cap);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return wooden_stamp_carousel_8bit;
},
function(){
const frost_heave_soil_step_8bit = (() => {
  // 霜柱が土を持ち上げる冬の小段 12fps・48コマ
  const S = 24, P = 48;
  const K = "#211b2a";
  const SL = ["#261c1b", "#3a2b26", "#523d32", "#6e5344"];
  const PB = ["#5c5a68", "#868496"];
  const IC = ["#6aa2d4", "#9ad0f5", "#ccebff", "#eefaff", "#ffffff"];
  const DW = ["#ffe2b8", "#fff4d8", "#ffffff"];
  const MS = ["#4f462c", "#786a3e", "#9e8c54"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const heave = Math.round((0.5 - 0.5 * Math.cos(a)) * 2);
    const sweep = 3 + ((f % 32) / 32) * 18;

    // 下層の濃い黒土ブロック（立体V字コーナー）
    for (let x = 3; x <= 20; x++) {
      const top = x <= 11 ? 15 + Math.round((x - 3) * 2 / 8) : 17 - Math.round((x - 11) * 2 / 9);
      for (let y = top; y <= top + 3; y++) {
        const isR = x > 11;
        const grit = ((x * 5 + y * 7) % 4 === 0) ? 1 : 0;
        px(x, y, SL[Math.max(0, Math.min(3, (isR ? 0 : 2) + grit - (y === top + 3 ? 1 : 0)))]);
      }
    }
    // 小石と細い根
    px(5, 17, PB[1]); px(16, 18, PB[0]); px(17, 17, PB[1]);

    // ぎっしり並ぶ真っ白な氷の針束（霜柱）
    for (let x = 4; x <= 19; x++) {
      const bot = (x <= 11 ? 15 + Math.round((x - 3) * 2 / 8) : 17 - Math.round((x - 11) * 2 / 9)) - 1;
      const top = (x <= 11 ? 10 : 8) - heave + ((x * 3) % 2);
      for (let y = top; y <= bot; y++) {
        const sh = Math.abs(x - sweep) < 1.3;
        if (sh) { px(x, y, DW[y === top ? 2 : 1]); continue; }
        let idx = (x % 2 === 0 ? 4 : 2) + (x > 12 ? -1 : 0);
        if (y === top) idx += 1;
        if (x === 6 || x === 10 || x === 13 || x === 16) idx = 0;
        px(x, y, IC[Math.max(0, Math.min(4, idx))]);
      }
    }

    // 押し上げられた上の黒土塊（左右2枚の割れ）
    const dy = -heave;
    for (let x = 3; x <= 11; x++) {
      const yT = 8 + dy + (x < 5 || x > 9 ? 1 : 0);
      px(x, yT, (x + yT) % 2 === 0 ? IC[4] : IC[3]);
      px(x, yT + 1, x === 6 ? MS[2] : SL[3]);
      px(x, yT + 2, SL[x > 9 ? 1 : 2]);
    }
    px(5, 7 + dy, MS[2]);

    for (let x = 12; x <= 20; x++) {
      const yT = 6 + dy + (x < 13 || x > 18 ? 1 : 0);
      px(x, yT, x % 2 === 0 ? DW[2] : IC[3]);
      px(x, yT + 1, SL[x > 17 ? 1 : 2]);
      px(x, yT + 2, SL[x > 16 ? 0 : 1]);
    }
    px(15, 5 + dy, MS[2]);

    // 朝日に光る氷針のきらめき
    const s1 = (f - 2 + P) % P;
    if (s1 < 8) post.push([7, 12 - heave, s1 < 4 ? DW[2] : DW[0]]);
    const s2 = (f - 20 + P) % P;
    if (s2 < 8) post.push([14, 11 - heave, s2 < 4 ? DW[2] : IC[4]]);
    const s3 = (f - 36 + P) % P;
    if (s3 < 8) post.push([18, 12 - heave, DW[2]]);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return frost_heave_soil_step_8bit;
},
function(){
const frost_icicle_ring_fx_8bit = (() => {
  // 地面から突き立つ氷牙の輪陣 12fps・48コマ
  const S = 24, P = 48;
  const K = "#1c1c3d";
  const IC = ["#1f599e", "#3689d6", "#6ac2f5", "#a6e4ff", "#e0f8ff", "#ffffff"];
  const RN = ["#266eb5", "#5cc0f5", "#c2f0ff"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function spike(bx, by, h, lean, glint) {
    const ih = Math.max(2, Math.round(h));
    for (let j = 0; j < ih; j++) {
      const t = j / Math.max(1, ih - 1);
      const sx = bx + lean * t;
      const hw = t > 0.72 ? 0 : (t > 0.35 ? 1 : (ih >= 7 ? 1 : 0));
      const y = by - j;
      if (hw === 0) {
        px(sx, y, glint || t > 0.8 ? IC[5] : IC[4]);
      } else {
        px(sx - 1, y, glint && j === ih >> 1 ? IC[5] : IC[3]);
        px(sx, y, t > 0.5 ? IC[4] : IC[2]);
        px(sx + 1, y, IC[t > 0.4 ? 1 : 0]);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 11.5, cy = 16.5;

    // 地面の冷気ルーン楕円リング（手前側アークを際立たせる）
    for (let i = 0; i < 28; i++) {
      const ang = i * Math.PI * 2 / 28;
      const rx = cx + Math.cos(ang) * 7.8;
      const ry = cy + Math.sin(ang) * 3.0;
      const pulse = Math.sin(ang * 4 - a * 2) > 0.2;
      px(rx, ry, pulse ? RN[2] : RN[1]);
      if (Math.sin(ang) > 0.25 && ry <= 20) post.push([Math.round(rx), Math.round(ry) + 1, pulse ? RN[2] : RN[1]]);
    }
    px(cx, cy, RN[2]);

    // 8本の鋭い氷柱を順にシュッと突き上げさせる
    const spikes = [];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 4;
      const sx = cx + Math.cos(ang) * 6.5;
      const sy = cy + Math.sin(ang) * 2.6;
      const z = Math.sin(ang);
      const phase = ((f + (7 - i) * 6) % P) / P;
      let gr = 0.28;
      if (phase < 0.14) gr = 1 - Math.pow(1 - phase / 0.14, 3);
      else if (phase < 0.6) gr = 1.0 - (phase - 0.14) * 0.1;
      else if (phase < 0.85) gr = 0.95 * (1 - Math.pow((phase - 0.6) / 0.25, 2));
      const maxH = z > 0 ? 10 : 8.5;
      spikes.push({
        sx, sy, z, h: Math.max(2, maxH * gr), lean: Math.cos(ang) * 1.1,
        glint: phase >= 0.12 && phase < 0.34,
        burst: phase >= 0.04 && phase < 0.28,
        bt: (phase - 0.04) / 0.24
      });
    }

    const back = spikes.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) spike(s.sx, s.sy, s.h, s.lean, s.glint);
    const front = spikes.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    for (const s of front) spike(s.sx, s.sy, s.h, s.lean, s.glint);

    // 突き上がり時に弾け散る冷気粒
    for (const s of spikes) {
      if (!s.burst) continue;
      const py = Math.max(2, Math.round(s.sy - s.h - 1 - s.bt * 2));
      const px0 = Math.max(2, Math.min(21, Math.round(s.sx + s.lean)));
      post.push([px0, py, IC[5]]);
      if (s.bt < 0.6) post.push([Math.max(2, Math.min(21, px0 + (s.sx < cx ? -1 : 1))), Math.min(20, py + 2), IC[3]]);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return frost_icicle_ring_fx_8bit;
},
function(){
const scarlet_chanterelle_duo_8bit = (() => {
  // ひだ模様が美しいアンズタケ 12fps・48コマ
  const S = 24, P = 48;
  const K = "#2b1718";
  const CP = ["#993810", "#cc5814", "#ef801a", "#fcae26", "#ffd44c", "#fff09c"];
  const ST = ["#8a3412", "#c45c18", "#eb942a", "#fccc58"];
  const GL = "#8c3010";
  const MS = ["#264d24", "#3e7a30", "#62a840", "#9ad65a"];
  const DW = ["#2f8fd4", "#7ee0ff", "#e8fbff", "#ffffff"];
  const SP = "#ffe878";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function mushroom(bx, by, h, cw, lean, sw) {
    // 漏斗状に広がる柄＋縦ひだ模様
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1);
      const cx = bx + (lean + sw) * t * t;
      const hw = 1.1 + Math.pow(t, 2.2) * (cw * 0.5 - 1.1);
      const y = by - j;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const isGill = t > 0.42 && Math.abs(dx) % 2 === 1;
        px(cx + dx, y, isGill ? GL : dx < 0 ? ST[3] : dx === 0 ? ST[2] : ST[1]);
      }
    }
    // 波打つ山吹色の漏斗傘
    const tx = bx + lean + sw;
    const ty = by - h;
    const rx = Math.round(cw * 0.55);
    for (let dy = -2; dy <= 2; dy++) {
      const rowW = dy === 0 ? rx : Math.max(2, rx - Math.abs(dy));
      for (let dx = -rowW; dx <= rowW; dx++) {
        const edge = Math.abs(dx) === rowW || dy === -2 || dy === 2;
        const inner = Math.abs(dx) <= 1 && dy <= 0 && !edge;
        let c = inner ? CP[0] : (dy === 1 || dy === 2 ? CP[4] : CP[3]);
        if (edge && (dx + dy) % 2 === 0) c = CP[5];
        else if (dx > 0 && dy < 0 && !inner) c = CP[2];
        px(tx + dx, ty + dy, c);
      }
    }
    return [tx, ty];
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
    const a = f * Math.PI * 2 / P;
    const sw1 = Math.sin(a) * 0.6;
    const sw2 = Math.sin(a + 1.2) * 0.6;

    // 地面の森の苔ベッド
    for (let y = 18; y <= 20; y++) {
      const hw = y === 19 ? 6 : 4;
      for (let x = 11 - hw; x <= 11 + hw; x++) {
        px(x, y, y === 20 ? MS[0] : ((x + y) % 3 === 0 ? MS[3] : MS[2]));
      }
    }
    px(6, 18, MS[3]); px(17, 18, MS[2]);

    // 小さな右キノコ
    mushroom(15, 18, 7, 6, 0.3, sw2);
    // 主役の大きな左キノコ
    const [bx, by] = mushroom(9, 18, 12, 9, -0.2, sw1);

    // 傘縁に光る一粒の朝露
    const dx = Math.round(bx - 4);
    const dy = Math.round(by + 2);
    px(dx, dy, DW[1]);
    px(dx, dy + 1, DW[2]);
    post.push([dx, dy, DW[3]]);

    // 朝露のきらり
    const t1 = (f - 6 + P) % P;
    if (t1 < 10) {
      post.push([dx - 1, dy, DW[3]]);
      if (t1 > 1 && t1 < 6) post.push([dx, dy - 1, DW[2]]);
    }

    // 漂う胞子粒（横余白内に収める）
    const sy = 15 - Math.floor((f % 36) / 3);
    if (sy >= 4) post.push([19 - (f % 16 < 8 ? 1 : 0), sy, SP]);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return scarlet_chanterelle_duo_8bit;
},
function(){
const plush_penguin_egg_zip_8bit = (() => {
  // 卵から顔出すペンギンぬいぐるみ 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const EG = ["#b6bccf", "#d6dbed", "#eef1f8", "#ffffff"];
  const EI = ["#949cb5", "#b8c0d8"];
  const ZP = ["#8a5c18", "#d49e2c", "#ffe06e"];
  const PG = ["#1f4d85", "#3576bd", "#64a6e8", "#9ed0ff"];
  const BL = ["#eaedf5", "#ffffff"];
  const BK = ["#f09428", "#ffd45c"];
  const CK = "#ff9cb2";
  const W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    const a = f * Math.PI * 2 / P;
    const pop = Math.round((0.5 - 0.5 * Math.cos(a)) * 2);
    const flap = Math.sin(a * 4) > 0 ? 1 : -1;
    const blink = f >= 20 && f <= 23;

    // 後ろに開いた白い卵殻の上フタ
    rect(8, 2, 8, 1, EG[3]);
    rect(6, 3, 12, 2, EG[2]);
    rect(6, 3, 5, 1, EG[3]);
    rect(6, 5, 12, 2, EI[1]);
    rect(5, 6, 14, 2, EI[0]);

    // ぱたぱた振る青い両翼
    const py = 8 - pop;
    rect(4, py + 2 + flap, 2, 3, PG[1]);
    px(4, py + 2 + flap, PG[2]);
    rect(18, py + 2 + flap, 2, 3, PG[1]);
    px(18, py + 2 + flap, PG[2]);

    // ひょっこり顔出す青い子ペンギン
    rect(8, py - 1, 8, 1, PG[3]);
    rect(7, py, 10, 7, PG[1]);
    rect(7, py, 4, 2, PG[2]);
    px(11, py - 2, PG[2]);
    // 白いハート顔マスクとお腹
    rect(8, py + 1, 3, 3, BL[1]);
    rect(13, py + 1, 3, 3, BL[1]);
    rect(9, py + 3, 6, 4, BL[0]);
    rect(10, py + 4, 4, 2, BL[1]);
    // 瞳（まばたき付き）とチークとくちばし
    if (blink) {
      px(9, py + 2, K); px(14, py + 2, K);
    } else {
      px(9, py + 2, K); px(9, py + 1, W);
      px(14, py + 2, K); px(14, py + 1, W);
    }
    px(8, py + 4, CK); px(15, py + 4, CK);
    px(11, py + 3, BK[1]); px(12, py + 3, BK[0]);

    // 手前の白い卵殻下カップ＋黄金ファスナー帯
    for (let y = 13; y <= 20; y++) {
      const hw = y === 20 ? 4 : y === 19 ? 5 : y <= 16 ? 7 : 6;
      for (let x = 11 - hw + 1; x <= 11 + hw; x++) {
        if (y === 13) {
          px(x, y, x % 2 === 0 ? ZP[2] : ZP[1]);
        } else if (y === 14) {
          px(x, y, x % 2 === 0 ? ZP[0] : ZP[2]);
        } else {
          px(x, y, y >= 19 ? EG[0] : x < 10 ? EG[3] : x > 15 ? EG[1] : EG[2]);
        }
      }
    }
    // 揺れるゴールドファスナー引き手
    const tx = 18 + (Math.sin(a * 2) > 0.35 ? 1 : 0);
    px(18, 14, ZP[2]);
    px(tx, 15, ZP[2]);
    px(tx, 16, ZP[1]);
    px(tx, 17, ZP[2]);

    // ポップ瞬間の小さな光
    if (f >= 18 && f <= 25) post.push([4, 5, ZP[2]]);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return plush_penguin_egg_zip_8bit;
},
function(){
const heel_cushion_pad_8bit = (() => {
  // かかとを保護する青いジェルパッド 12fps・48コマ
  const S = 24, P = 48;
  const K = "#162847";
  const GL = ["#144c8c", "#1e76c4", "#36a6e8", "#6ed2f8", "#b2efff", "#e6fbff", "#ffffff"];
  const CP = ["#1c60a6", "#3092d8", "#5ec4f2", "#9ce8ff"];
  const SH = "#8fa5c7";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function inside(u, v) {
    if (v >= 0.05) return Math.hypot(u / 0.94, (v - 0.1) / 0.88) <= 1.0;
    // 上端に明快な馬蹄U字のくぼみをつける
    const tipY = -0.88 + Math.max(0, 0.36 - u * u) * 1.4;
    if (v < tipY) return false;
    return Math.abs(u) <= 0.94 - Math.pow(Math.max(0, -v) / 0.82, 1.8) * 0.1;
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
    const a = f * Math.PI * 2 / P;
    let press = 0;
    if (f < 16) press = Math.sin((f / 16) * Math.PI * 0.5);
    else if (f < 30) press = Math.cos(((f - 16) / 14) * Math.PI * 0.5);
    else if (f < 40) press = -Math.sin(((f - 30) / 10) * Math.PI) * 0.25;

    const thick = Math.max(2, Math.round(4 - press * 1.6));
    const cx = 11.5;
    const baseY = 12.2;
    const topY = baseY - thick;
    const rx = 8.4 + press * 0.6;
    const ry = 6.2 - press * 0.4;
    const sheen = Math.sin(a) * 0.35;

    // 薄い接地影
    for (let x = 5; x <= 18; x++) post.push([x, 20, SH]);

    // 側壁の立体厚み（ぷにっと沈む）
    for (let h = 0; h <= thick; h++) {
      const cy = baseY - h + 1;
      for (let y = 3; y <= 19; y++) {
        for (let x = 3; x <= 20; x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          if (!inside(u, v)) continue;
          const c = h < thick ? (u < -0.2 ? GL[2] : u > 0.4 ? GL[0] : GL[1]) : GL[3];
          px(x, y, c);
        }
      }
    }

    // 上面の馬蹄形ジェル＋凹んだかかとカップ
    for (let y = 3; y <= 17; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - cx) / (rx * 0.94);
        const v = (y - topY) / (ry * 0.94);
        if (!inside(u, v)) continue;
        const cupD = Math.hypot(u / 0.56, (v - 0.14) / 0.54);
        if (cupD < 1.0) {
          const ring = Math.sin(cupD * 8) > 0.3 ? 1 : 0;
          const ci = Math.max(0, Math.min(3, Math.round(1.6 + ring - press * 0.6 - v * 0.6)));
          px(x, y, CP[ci]);
        } else {
          const spec = Math.exp(-Math.pow((u * 0.6 + v * 0.7 + 0.55 - sheen) * 2.5, 2));
          const gi = Math.max(2, Math.min(6, Math.round(3.1 - v * 0.8 - u * 0.4 + spec * 2.2)));
          px(x, y, GL[gi]);
        }
      }
    }

    // 左上の艶ハイライト
    px(6, topY - 2, GL[6]);
    px(7, topY - 3, GL[6]);
    px(16, topY - 2, GL[5]);

    // 押し込み＆反発のぷにっ光ライン
    if (press > 0.35) {
      post.push([9, 3, GL[4]]);
      post.push([11, 2, GL[6]]);
      post.push([14, 3, GL[4]]);
    } else if (press < -0.08) {
      post.push([6, 4, GL[6]]);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return heel_cushion_pad_8bit;
},
function(){
const track_hurdle_relay_cone_8bit = (() => {
  // 俊敏さを鍛えるミニハードル 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const OR = ["#9c2e0e", "#d94c14", "#ff6f1c", "#ff9c3c", "#ffd47c"];
  const WH = "#e8eef8";
  const FT = ["#1f1e2e", "#3a384f"];
  const SP = ["#1a58b8", "#2e92f0", "#6ed8ff", "#dcfaff", "#ffffff"];
  const SH = "#9ba4bc";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function hurdle(xL, yL, xR, yR, h, wob) {
    const wx = Math.round(wob);
    // 薄い影と安定ゴム脚
    post.push([xL, yL + 1, SH], [xR, yR + 1, SH]);
    px(xL - 1, yL, FT[1]); px(xL + 1, yL, FT[0]);
    px(xR - 1, yR, FT[1]); px(xR + 1, yR, FT[0]);

    // 逆U字の蛍光オレンジフレーム
    for (let j = 0; j < h; j++) {
      px(xL + (j >= h - 1 ? wx : 0), yL - j, OR[j < 2 ? 1 : 2]);
      px(xR + (j >= h - 1 ? wx : 0), yR - j, OR[j < 2 ? 0 : 1]);
    }
    const n = Math.max(1, xR - xL);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const bx = xL + wx + (xR - xL) * t;
      const by = (yL - h) + (yR - yL) * t;
      const stripe = (i === 2 || i === n - 2);
      px(bx, by, stripe ? WH : OR[4]);
      px(bx, by + 1, stripe ? WH : OR[2]);
    }
  }
  function speedPos(u) {
    const x = 3 + u * 17;
    let y;
    if (u < 0.48) {
      y = 14 - Math.sin((u / 0.48) * Math.PI) * 9;
    } else {
      const k = (u - 0.48) / 0.52;
      y = 14 - Math.sin(k * Math.PI) * 10 - k * 2;
    }
    return [x, y];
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
    const tHead = ((f / P) + 0.28) % 1;
    const wobB = Math.abs(tHead - 0.74) < 0.08 ? (f % 2 === 0 ? 1 : 0) : 0;
    const wobF = Math.abs(tHead - 0.25) < 0.08 ? (f % 2 === 0 ? 1 : 0) : 0;

    // 奥・手前のミニハードル2台（水平な上バー＋左右をしっかり分離・端余白確保）
    hurdle(12, 15, 19, 14, 5, wobB);
    hurdle(4, 19, 11, 18, 6, wobF);

    // 上をぴょんぴょん飛び越える青いスピードライン（くっきり2pxリボン）
    const tail = 0.24;
    const tStart = Math.max(0, tHead - tail);
    for (let i = 0; i <= 14; i++) {
      const s = i / 14;
      const [sx, sy] = speedPos(tStart + (tHead - tStart) * s);
      const col = s > 0.82 ? SP[4] : s > 0.52 ? SP[3] : s > 0.22 ? SP[2] : SP[1];
      px(sx, sy, col);
      if (s > 0.35 && sy < 18) px(sx, sy + 1, SP[1]);
      if (s > 0.72) post.push([Math.round(sx), Math.round(sy), SP[4]]);
    }
    // 頂点きらめき
    if (Math.abs(tHead - 0.24) < 0.09 || Math.abs(tHead - 0.74) < 0.09) {
      const [hx, hy] = speedPos(tHead);
      if (hy >= 4) post.push([Math.round(hx), Math.round(hy) - 2, SP[4]]);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return track_hurdle_relay_cone_8bit;
},
function(){
const wooden_coracle_boat_8bit = (() => {
  // 丸いお椀型の伝統的な革張り小舟 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const HD = ["#2e1810", "#4a2718", "#6e3d24", "#915534"];
  const IH = ["#1f110d", "#361d14", "#522f1e"];
  const RM = ["#a3682e", "#d19248", "#ecc072"];
  const WD = ["#593318", "#875228", "#b87a40", "#deb06a"];
  const RP = "#e6c486";
  const WT = ["#1c60ad", "#3494e0", "#7cd2f8", "#e0f8ff", "#ffffff"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function wire(x0, y0, x1, y1, c) {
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a) > 0.45 ? 1 : 0;
    const cx = 10.5;
    const cy = 9 + bob;

    // 舟底の連続した青い波紋リング
    const rp = (f % 24) / 24;
    const rw = 8 + rp * 2;
    for (let x = Math.round(cx - rw); x <= Math.round(cx + rw); x++) {
      if (x < 2 || x > 21) continue;
      const wy = 17 + (Math.abs(x - cx) < rw * 0.65 ? 1 : 0);
      post.push([x, wy, (x + Math.floor(f / 4)) % 3 === 0 ? WT[3] : WT[1]]);
    }
    for (let x = 6; x <= 15; x++) post.push([x, 19, x % 2 === 0 ? WT[2] : WT[0]]);

    // お椀型の深い茶色革張り船体
    for (let y = cy + 1; y <= cy + 7; y++) {
      const v = (y - cy) / 7;
      const hw = Math.sqrt(Math.max(0, 1 - v * v)) * 7.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const rib = (x === 7 || x === 11 || x === 14);
        const c = rib && y % 2 === 0 ? RP : (x < cx - 2 ? HD[3] : x > cx + 3 ? HD[0] : HD[2]);
        px(x, y, y >= cy + 6 ? HD[1] : c);
      }
    }

    // お椀の内腔と腰掛け木板ベンチ
    for (let y = cy - 3; y <= cy + 2; y++) {
      const v = (y - cy + 0.5) / 3.2;
      const hw = Math.sqrt(Math.max(0, 1 - v * v)) * 6.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        px(x, y, (x + y) % 3 === 0 ? IH[2] : IH[0]);
      }
    }
    for (let x = 5; x <= 16; x++) {
      px(x, cy, x === 5 || x === 16 ? RP : WD[3]);
      px(x, cy + 1, WD[1]);
    }

    // 編んだ柳の明るい丸縁（ガンネルリム）
    for (let i = 0; i < 36; i++) {
      const ang = i * Math.PI * 2 / 36;
      const rx = cx + Math.cos(ang) * 7.2;
      const ry = cy + Math.sin(ang) * 3.4;
      px(rx, ry, Math.sin(ang) < 0.15 ? RM[2] : (i % 2 === 0 ? RM[2] : RM[1]));
    }

    // 手漕ぎオール（水をかいて後ろへ引き、持ち上げて戻す）
    const st = f / P;
    const inW = st < 0.56;
    const sw = inW ? (st / 0.56) * 2 - 1 : 1 - ((st - 0.56) / 0.44) * 2;
    const lift = inW ? 0 : Math.sin(((st - 0.56) / 0.44) * Math.PI) * 2;
    const tx = Math.round(18 - sw * 2);
    const ty = Math.round(17 - lift);
    wire(12, cy - 2, tx, ty, WD[2]);
    px(12, cy - 2, HD[2]);
    // しゃもじ型ブレード
    px(tx, ty, WD[3]);
    px(tx + 1, ty, WD[1]);
    px(tx, Math.min(20, ty + 1), WD[2]);

    // 水をかく瞬間の白い波しぶき
    if (inW && st > 0.08 && st < 0.5) {
      const p = st / 0.56;
      post.push([Math.min(21, tx + 1), Math.max(12, ty - Math.round(p * 2)), WT[4]]);
      post.push([Math.max(2, tx - 1), Math.max(13, ty - 1), WT[3]]);
      post.push([Math.min(21, tx + 2), 18, WT[2]]);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return wooden_coracle_boat_8bit;
}
]);
