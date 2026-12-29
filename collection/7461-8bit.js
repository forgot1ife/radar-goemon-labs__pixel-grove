window.pixelBatch("7461-8bit",[
function(){
const bg_pottery_kiln_yard_8bit = (() => {
  // 陶芸工房庭　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261822";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf = [];

  const P = {
    sk0: "#5ca6e6", sk1: "#80c4f4", sk2: "#aadcf8", sk3: "#d8f0fc",
    cl0: "#d0dfed", cl1: "#f4faff",
    sm0: "#b6c6d8", sm1: "#dce6f2", sm2: "#ffffff",
    lf0: "#284d2c", lf1: "#3f763a", lf2: "#669e46", lf3: "#98c860",
    pl0: "#c4a88e", pl1: "#e2cbb0", pl2: "#f6e6cf",
    rf0: "#6e2e20", rf1: "#9c442c", rf2: "#c4623c",
    bk0: "#4d201c", bk1: "#7d3324", bk2: "#ab4a30", bk3: "#d06b44",
    st0: "#6c6260", st1: "#9c908a",
    em0: "#3b1214", em1: "#8c2818", em2: "#e06822", em3: "#ffbe48",
    fg0: "#7c685e", fg1: "#a88e7c", fg2: "#cca98a", fg3: "#e8c89e", fg4: "#faeabe",
    wd0: "#4a2818", wd1: "#754224", wd2: "#a66438",
    tc0: "#5c2418", tc1: "#8f3c22", tc2: "#bf5a34", tc3: "#e4824c", tc4: "#f8b67c",
    sun: "#fff2b8"
  };

  function inCard(x, y) {
    if (x < 2 || y < 2 || x > 21 || y > 21) return false;
    if ((x === 2 || x === 21) && (y === 2 || y === 21)) return false;
    return true;
  }
  function isEdge(x, y) {
    if (!inCard(x, y)) return false;
    return !inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || !inCard(x, y)) return;
    buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function pot(cx, by, big, glint) {
    // 丸い素焼きの壺
    px(cx - 1, by - 3, P.tc3); px(cx, by - 3, P.tc0); px(cx + 1, by - 3, P.tc1);
    px(cx - 1, by - 2, glint ? P.sun : P.tc4); px(cx, by - 2, P.tc2); px(cx + 1, by - 2, P.tc0);
    px(cx - 1, by - 1, P.tc3); px(cx, by - 1, P.tc1); px(cx + 1, by - 1, P.tc0);
    px(cx, by, P.tc1);
    if (big) {
      px(cx - 2, by - 2, P.tc3); px(cx - 2, by - 1, P.tc1);
      px(cx + 2, by - 2, P.tc1); px(cx + 2, by - 1, P.tc0);
      px(cx - 1, by, P.tc2); px(cx + 1, by, P.tc0);
      px(cx - 1, by - 4, P.tc0); px(cx, by - 4, P.tc0); px(cx + 1, by - 4, P.tc0);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const cd = Math.round(Math.sin(ph) * 1.1);

    // 1. 晴れた青空グラデーション
    for (let y = 3; y <= 12; y++) {
      const col = y < 5 ? P.sk0 : y < 8 ? P.sk1 : y < 10 ? P.sk2 : P.sk3;
      rect(3, y, 18, 1, col);
    }
    // ゆっくり流れる白い雲
    px(6 + cd, 5, P.cl1); px(7 + cd, 5, P.cl1); px(8 + cd, 5, P.cl0);
    px(7 + cd, 4, P.cl1);
    px(18 - cd, 4, P.cl1); px(19 - cd, 4, P.cl0);

    // 2. 奥の緑と糸杉
    const sway = (f % 24) < 12 ? 0 : 1;
    rect(3, 8, 3, 5, P.lf1);
    px(3, 8, P.lf3); px(4, 7, P.lf2); px(5, 9, P.lf0);
    rect(7 + sway, 7, 2, 5, P.lf2);
    px(7 + sway, 7, P.lf3); px(8 + sway, 9, P.lf0);
    rect(18, 9, 3, 4, P.lf1);
    px(19, 8, P.lf2); px(20, 11, P.lf0);

    // 3. 左奥の陶芸工房の白壁とレンガ瓦屋根
    rect(3, 10, 8, 4, P.pl1);
    for (let x = 3; x <= 10; x++) px(x, 12, x % 3 === 0 ? P.pl1 : P.pl2);
    rect(3, 9, 7, 1, P.rf1);
    px(4, 8, P.rf2); px(5, 8, P.rf2); px(6, 8, P.rf1); px(7, 8, P.rf0);
    rect(5, 11, 2, 2, P.wd0); px(5, 11, P.sk2); px(6, 11, P.sk2);
    // 低い石塀
    rect(10, 11, 11, 3, P.pl0);
    for (let x = 10; x <= 20; x++) px(x, 11, P.st1);

    // 4. 煙突から青空へたなびく白い煙
    for (let i = 0; i < 4; i++) {
      const t = ((f / N) + i * 0.25) % 1;
      const sx = Math.round(15 + t * 4.5 + Math.sin(t * 6 + i) * 0.7);
      const sy = Math.round(6 - t * 3.5);
      if (sy >= 3 && sx <= 20) {
        px(sx, sy, t > 0.62 ? P.sm0 : (t > 0.3 ? P.sm1 : P.sm2));
        if (t > 0.25 && t < 0.75 && sx + 1 <= 20) px(sx + 1, sy, P.sm1);
      }
    }

    // 5. レンガ窯と高い煙突
    rect(15, 7, 2, 3, P.bk2);
    px(15, 7, P.bk3); px(16, 8, P.bk0);
    rect(14, 6, 4, 1, P.st1); px(17, 6, P.st0);
    // 窯の丸いレンガドーム
    rect(12, 10, 7, 4, P.bk2);
    rect(13, 9, 5, 1, P.bk2);
    px(13, 9, P.bk3); px(17, 9, P.bk1);
    for (let y = 10; y <= 13; y++) {
      px(12, y, P.bk3); px(18, y, P.bk0);
      if (y === 11) { px(14, y, P.bk0); px(16, y, P.bk0); }
    }
    // 窯口のゆらめく熾火（おきび）
    const em = (f % 16) < 8;
    rect(14, 12, 3, 2, P.em0);
    px(15, 13, em ? P.em3 : P.em2);
    px(14, 13, P.em1); px(16, 13, em ? P.em2 : P.em1);
    px(15, 12, em ? P.em2 : P.em1);
    // 積んだ薪
    px(19, 13, P.wd2); px(20, 13, P.wd0); px(19, 12, P.wd1);

    // 6. 陽だまりの石畳の中庭
    for (let y = 14; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const sun = Math.hypot((x - 11) * 0.7, (y - 17) * 1.4) < 5.2;
        const mortar = (y % 2 === 0) && ((x + (y & 2)) % 4 === 0);
        if (mortar) px(x, y, P.fg0);
        else if (sun) px(x, y, (x + y) % 5 === 0 ? P.fg4 : P.fg3);
        else px(x, y, y < 15 && x < 10 ? P.fg1 : P.fg2);
      }
    }
    px(3, 15, P.lf2); px(20, 15, P.lf1);

    // 7. 左の木製乾燥棚と小さな素焼き壺
    rect(3, 15, 5, 1, P.wd2);
    px(4, 16, P.wd0); px(7, 16, P.wd0);
    px(4, 14, P.tc3); px(5, 14, P.tc1);
    px(6, 14, P.tc2); px(6, 13, P.tc3);

    // 8. 手前に並ぶ素焼きの壺たち（陽だまりの照りが移ろう）
    const gi = Math.floor(f / 12) % 3;
    pot(7, 19, true, gi === 0);
    pot(12, 18, true, gi === 1);
    pot(17, 19, false, gi === 2);

    // 陽だまりを漂う光の粒
    const sp = Math.floor(f / 12);
    const sx = [6, 11, 16, 9][sp % 4];
    const sy = [12, 15, 11, 16][sp % 4];
    if (f % 12 < 6) px(sx, sy, P.sun);

    // 丸角フレームの濃い輪郭線
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        if (isEdge(x, y)) buf[y * S + x] = K;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return bg_pottery_kiln_yard_8bit;
},
function(){
const wooden_pull_snail_8bit = (() => {
  // 木製カタツムリ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b191c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    w0: "#7d4f2d", w1: "#ab7648", w2: "#cf9e6c", w3: "#e8c390", w4: "#f7e0b8", w5: "#fff4dc",
    r0: "#6c1220", r1: "#a81e28", r2: "#dc3838", r3: "#ff6858", r4: "#ffab96",
    h0: "#b88e28", h1: "#ecc854", h2: "#fff4a8",
    b0: "#1e3d84", b1: "#2e6bc4", b2: "#5ca4ee", b3: "#a8dcff",
    pk: "#f49292", W: "#fffef8",
    d0: "#c8c6d4", d1: "#f4f6fc",
    rim0: "#7d4c26", rim1: "#c8935c", rim2: "#f2cfa0",
    rb: ["#e84242", "#ff8c2c", "#ffe042", "#4cc452", "#3898ee", "#8f5ce0"],
    rbs: ["#a8222a", "#bf5816", "#c49e1c", "#2a8236", "#1e5ea8", "#5a329c"]
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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

  function wheel(cx, cy, ang) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        const r = Math.hypot(dx, dy);
        if (r < 0.8) px(cx + dx, cy + dy, P.h1);
        else px(cx + dx, cy + dy, dy < 0 ? P.r3 : (dy > 1 ? P.r0 : P.r2));
      }
    }
    // 回転するスポーク光点
    const sx = Math.round(Math.cos(ang) * 1.4);
    const sy = Math.round(Math.sin(ang) * 1.4);
    px(cx + sx, cy + sy, P.h2);
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const rot = ph * 2;
    const bob = Math.sin(ph * 4) > 0.6 ? -1 : 0;

    // 1. 青い引き紐と丸い持ち手ビーズ（右方向）
    const ky = 14 + Math.round(Math.sin(ph * 2) * 0.8);
    px(17, 15 + bob, P.b1);
    px(18, 16 + bob, P.b0);
    px(19, 15, P.b2);
    px(20, ky, P.b2); px(20, ky + 1, P.b0);
    px(19, ky, P.b3);

    // 2. 後ろ車輪の小さなほこり
    const pf = f % 16;
    if (pf < 8) dot(3 - (pf > 4 ? 1 : 0), 19, pf < 4 ? P.d1 : P.d0);

    // 3. 触角と赤い丸玉（少し揺れる）
    const sw = Math.sin(ph * 2) > 0.4 ? 1 : 0;
    px(14, 9 + bob, P.w1); px(14 + sw, 8 + bob, P.w2);
    px(14 + sw, 7 + bob, P.r3);
    px(16, 9 + bob, P.w2); px(16 + sw, 8 + bob, P.w2);
    px(17 + sw, 7 + bob, P.r3);

    // 4. 白木の台車と優しい顔のカタツムリ頭
    const body = [
      "............344.",
      "...........4543.",
      "...........33P2.",
      ".34444444432221.",
      "433322222222221.",
      "110000000000000."
    ];
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) {
        const ch = body[j][i];
        if (ch === ".") continue;
        const col = ch === "5" ? P.w5 : ch === "4" ? P.w4 : ch === "3" ? P.w3 : ch === "2" ? P.w2 : ch === "1" ? P.w1 : ch === "P" ? P.pk : P.w0;
        px(3 + i, 11 + j + bob, col);
      }
    }
    // 目と笑顔
    dot(16, 12 + bob, K);
    px(15, 13 + bob, P.pk);
    px(17, 14 + bob, P.w0);
    px(16, 15 + bob, P.h1);

    // 5. 背中でくるくる回る虹色渦巻き木製殻
    const scx = 9, scy = 10 + bob;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 5.0) continue;
        if (r > 4.1) {
          const lit = -dx - dy;
          px(scx + dx, scy + dy, lit > 2 ? P.rim2 : (lit < -2 ? P.rim0 : P.rim1));
        } else if (r < 1.0) {
          px(scx + dx, scy + dy, P.h2);
        } else {
          const th = Math.atan2(dy, dx) - rot;
          const sp = ((th / (Math.PI * 2)) + r * 0.22);
          const wrapped = ((sp % 1) + 1) % 1;
          const bi = Math.floor(wrapped * 6) % 6;
          const lit = -0.5 * dx - 0.6 * dy;
          px(scx + dx, scy + dy, lit > 2.8 ? P.W : (lit < -1.5 ? P.rbs[bi] : P.rb[bi]));
        }
      }
    }
    // 殻の木製艶ハイライト
    px(scx - 2, scy - 3, P.W);

    // 6. 前後の赤い木製車輪（手前）
    wheel(6, 18, rot);
    wheel(14, 18, rot);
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
return wooden_pull_snail_8bit;
},
function(){
const rowing_ergometer_pull_8bit = (() => {
  // ローイングマシン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#191b28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    f0: "#1c202e", f1: "#2b3144", f2: "#404960", f3: "#5b6682",
    s0: "#4e566a", s1: "#78839c", s2: "#a8b4cc", s3: "#d2dceb", s4: "#f2f6ff",
    fn0: "#161a26", fn1: "#364258", fn2: "#6b7a98", fn3: "#b8c8e2",
    a0: "#1a4d7c", a1: "#2a7ac4", a2: "#52b2ee", a3: "#a8e4ff",
    lcd0: "#143642", lcd1: "#266c7a", lcd2: "#5ee2cf", lcd3: "#c2fff2",
    st0: "#161822", st1: "#2e3346", st2: "#4c546e",
    W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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
    const t = f / N;
    const pull = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
    const ang = t * Math.PI * 2 * 3 + Math.sin(t * Math.PI * 2) * 0.9;

    // 1. 前後の安定した脚フレームとキャスター
    px(5, 16, P.f2); px(4, 17, P.f1); px(4, 18, P.f0);
    px(8, 16, P.f3); px(9, 17, P.f2); px(9, 18, P.f0);
    for (let x = 3; x <= 10; x++) px(x, 19, x === 4 || x === 9 ? P.s2 : P.f0);
    // 後部支柱（しっかり着地）
    for (let y = 15; y <= 18; y++) px(19, y, y === 15 ? P.f2 : P.f1);
    px(18, 19, P.f2); px(19, 19, P.f0); px(20, 19, P.f0);

    // 2. 黒い長いスライドレールと光るアルミ滑走面
    for (let x = 9; x <= 20; x++) {
      px(x, 14, x === Math.round(10 + pull * 9) ? P.W : P.s3);
      px(x, 15, P.f1);
    }
    // 足乗せ板と青ストラップ
    px(9, 15, P.f2); px(9, 16, P.a2); px(10, 16, P.f1);

    // 3. LCDモニター支柱と光る液晶パネル
    px(7, 9, P.f2); px(8, 8, P.f2);
    for (let y = 5; y <= 7; y++) {
      for (let x = 8; x <= 10; x++) px(x, y, P.f1);
    }
    const bar = Math.floor(pull * 2) + 1;
    px(8, 6, P.lcd2); px(9, 6, bar >= 2 ? P.lcd3 : P.lcd1); px(10, 6, P.lcd0);
    px(9, 5, P.lcd2);

    // 4. 鎖とハンドル位置の計算（レール・座面から明確に離して視認性向上）
    const sx = Math.round(12 + pull * 5);
    const hx = Math.round(12 + pull * 7);
    const hy = 9;
    // 引かれる鎖（フライホイール上部からハンドルへ斜め直線）
    const len = Math.max(1, hx - 9);
    for (let i = 0; i <= len; i++) {
      const cx = 9 + i;
      const cy = Math.round(12 + (hy - 12) * (i / len));
      px(cx, cy, (i + Math.floor(pull * 6)) % 2 === 0 ? P.s4 : P.s1);
    }

    // 5. 前方の丸い銀色ファン（くっきり円形ベゼル＋回転羽根）
    const fcx = 6, fcy = 13;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && Math.abs(dy) === 3) continue;
        const r = Math.hypot(dx, dy);
        if (r > 2.6) {
          px(fcx + dx, fcy + dy, dx + dy < -1 ? P.s4 : (dx + dy > 2 ? P.s0 : P.s2));
        } else if (r < 0.9) {
          px(fcx + dx, fcy + dy, P.s3);
        } else {
          const a = Math.atan2(dy, dx) + ang;
          const b = Math.sin(a * 4);
          px(fcx + dx, fcy + dy, b > 0.3 ? P.fn3 : (b > -0.25 ? P.fn1 : P.fn0));
        }
      }
    }
    px(3, 14, P.a2);
    px(9, 12, P.s3);

    // 6. 前後往復する黒い座面
    px(sx - 1, 12, P.st2); px(sx, 12, P.st2); px(sx + 1, 12, P.st1);
    px(sx - 1, 13, P.f2); px(sx, 13, P.s2); px(sx + 1, 13, P.f0);

    // 7. 青いT字ハンドル（はっきり独立したシルエット）
    px(hx, hy - 1, P.a3);
    px(hx, hy, P.a2);
    px(hx, hy + 1, P.a0);
    px(hx + 1, hy, P.a2);

    if (pull > 0.3 && pull < 0.78) dot(2, 11, P.a3);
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
return rowing_ergometer_pull_8bit;
},
function(){
const dutch_wooden_clogs_8bit = (() => {
  // オランダ木靴　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2b1c14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    y0: "#8f540e", y1: "#bd7814", y2: "#e2a61c", y3: "#f7cc34", y4: "#ffe462", y5: "#fff6a8",
    in0: "#3b1e0e", in1: "#63361a", in2: "#8f562c",
    r0: "#781420", r1: "#b8202c", r2: "#e63e3a", r3: "#ff7a68",
    g0: "#1c5228", g1: "#2e823c", g2: "#56b850",
    sp0: "#d4a228", sp1: "#fff29c", W: "#fffef8"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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

  function clog(x0, y0, flip, dark) {
    // 丸い踵・くり抜いた履き口・チューリップ模様・反り上がった尖りつま先のオランダ木靴
    const sprite = [
      "..III.....5.",
      ".IoooI...45.",
      "23333444444.",
      "23333R3R43..",
      "1233gRRg3...",
      ".1222g222...",
      "..001111...."
    ];
    for (let j = 0; j < sprite.length; j++) {
      const row = sprite[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const sx = flip ? x0 + (row.length - 1 - i) : x0 + i;
        let col = P.y2;
        if (ch === "5") col = dark ? P.y4 : P.y5;
        else if (ch === "4") col = dark ? P.y3 : P.y4;
        else if (ch === "3") col = dark ? P.y2 : P.y3;
        else if (ch === "2") col = dark ? P.y1 : P.y2;
        else if (ch === "1") col = dark ? P.y0 : P.y1;
        else if (ch === "0") col = P.y0;
        else if (ch === "I") col = P.in0;
        else if (ch === "o") col = P.in1;
        else if (ch === "R") col = j === 3 ? P.r3 : P.r2;
        else if (ch === "g") col = P.g2;
        px(sx, y0 + j, col);
      }
    }
    // 艶ハイライト
    const gx = flip ? x0 + 3 : x0 + 8;
    px(gx, y0 + 2, dark ? P.y5 : P.W);
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bL = Math.max(0, Math.sin(ph));
    const bR = Math.max(0, Math.sin(ph + Math.PI));

    const yL = 5 - Math.round(bL * 2.0);
    const yR = 13 - Math.round(bR * 2.0);

    // 奥左の木靴（左向き）
    clog(3, yL, true, true);
    // 手前右の木靴（右向き・主役）
    clog(8, yR, false, false);

    // カタカタ着地の小さな跳ね火花
    if (bL < 0.18) {
      dot(2, 11, P.sp1); dot(14, 11, P.sp0);
    }
    if (bR < 0.18) {
      dot(7, 19, P.sp1); dot(20, 19, P.sp0);
    }
    if (bL > 0.72) dot(4, 2, P.sp1);
    if (bR > 0.72) dot(21, 10, P.sp1);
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
return dutch_wooden_clogs_8bit;
},
function(){
const rooibos_red_glass_8bit = (() => {
  // ルイボス茶杯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291926";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    gl0: "#4d5672", gl1: "#8090b2", gl2: "#b8cce4", gl3: "#e6f2ff",
    t0: "#4a0d16", t1: "#78161a", t2: "#a8221e", t3: "#d43e20", t4: "#f07628", t5: "#ffbc54", t6: "#ffe498",
    tw0: "#3c1410", tw1: "#6b2618", tw2: "#9c3e20",
    sm0: "#9da8c4", sm1: "#e0eaf8", sm2: "#ffffff",
    W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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

  function steam(bx, by, h, f, seed) {
    const ph = (f / N) * Math.PI * 2;
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(f / 3) + seed * 5 + 48) % 8;
      if (m >= 5) continue;
      const x = Math.round(bx + Math.sin(k * 0.9 - ph + seed * 2) * 0.9);
      const y = by - k;
      if (y < 3) break;
      dot(x - 1, y, P.sm0);
      dot(x + 1, y, P.sm0);
      dot(x, y, k % 2 ? P.sm1 : P.sm2);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const rip = Math.sin(ph * 2);

    // 1. 耐熱ガラスの丸みのあるC字取っ手（右側）
    const handle = [
      [16, 11, P.gl3], [17, 11, P.gl3], [18, 12, P.W],
      [18, 13, P.gl2], [18, 14, P.gl2], [18, 15, P.gl1],
      [17, 16, P.gl1], [16, 16, P.gl0]
    ];
    for (const [x, y, c] of handle) px(x, y, c);
    px(17, 12, P.gl2);

    // 2. 透明な耐熱ガラスマグとルビー琥珀色のルイボス茶
    for (let y = 9; y <= 20; y++) {
      const xl = y === 20 ? 6 : 5;
      const xr = y === 20 ? 14 : 15;
      for (let x = xl; x <= xr; x++) {
        if (y === 9) {
          px(x, y, x === 6 || x === 14 ? P.gl1 : P.gl3);
        } else if (y === 19) {
          px(x, y, (x >= 7 && x <= 13) ? P.t3 : P.gl2);
        } else if (y === 20) {
          px(x, y, (x >= 8 && x <= 12) ? P.gl2 : P.gl0);
        } else if (x === 5 || x === 15) {
          px(x, y, x === 5 ? P.gl3 : P.gl0);
        } else if (y === 10) {
          px(x, y, x < 9 ? P.gl3 : (x > 12 ? P.gl1 : P.gl2));
        } else if (y === 11) {
          const glint = (rip > 0.2 && x === 9) || (rip <= 0.2 && x === 11);
          px(x, y, glint ? P.W : (x < 9 ? P.t6 : (x > 12 ? P.t3 : P.t5)));
        } else {
          const cx = Math.abs(x - 9.5);
          if (y <= 13) px(x, y, cx < 2.2 ? P.t5 : (x > 12 ? P.t2 : P.t4));
          else if (y <= 16) px(x, y, cx < 2.0 ? P.t4 : (x > 12 ? P.t1 : P.t3));
          else px(x, y, x > 12 ? P.t0 : (x < 8 ? P.t2 : P.t1));
        }
      }
    }

    // 沈んだ茶葉小枝と水面で揺れる小枝
    px(8, 18, P.tw0); px(9, 18, P.tw1); px(12, 18, P.tw0);
    const tx = 10 + Math.round(rip * 0.7);
    px(tx - 1, 11, P.tw0); px(tx, 11, P.tw1); px(tx + 1, 11, P.tw2);

    // ガラス側面の縦ハイライト線
    for (let y = 11; y <= 18; y++) px(6, y, y < 15 ? P.W : P.gl3);
    px(14, 13, P.t3); px(14, 14, P.t3);

    if ((f % 24) < 10) dot(7, 9, P.W);

    // 3. くねり昇る白い湯気
    steam(7, 7, 4, f, 0);
    steam(10, 7, 5, f, 1);
    steam(13, 7, 4, f, 2);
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
return rooibos_red_glass_8bit;
},
function(){
const amber_insect_pendant_8bit = (() => {
  // 琥珀ペンダント　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1612";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    s0: "#424a62", s1: "#7884a0", s2: "#b4c2d8", s3: "#e4ecf8", s4: "#ffffff",
    a0: "#541c08", a1: "#87320c", a2: "#bd5612", a3: "#e6861c", a4: "#ffb632", a5: "#ffde66", a6: "#fff6b4",
    in0: "#30140a", in1: "#582510", in2: "#843d18",
    wg0: "#e09b28", wg1: "#ffea88",
    bb: "#fff9d4", W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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
    const ph = (f / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.12;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 11.5, pivY = 3;
    const luster = Math.sin(ph * 2) * 3.5;

    function xf(lx, ly) {
      return [Math.round(pivX + lx * ca - ly * sa), Math.round(pivY + lx * sa + ly * ca)];
    }

    // 1. ふっくら艶やかな蜂蜜色の雫型天然琥珀（大きく丸みある洋梨雫形）
    for (let ly = 4; ly <= 17; ly++) {
      const t = (ly - 4) / 13;
      const hw = 6.2 * Math.sin(Math.pow(t, 0.72) * Math.PI);
      const wide = t < 0.7 ? hw * 1.08 + t * 1.2 : hw * 1.15;
      if (wide < 0.4) continue;
      for (let lx = -Math.ceil(wide); lx <= Math.ceil(wide); lx++) {
        const u = lx / Math.max(0.5, wide);
        if (Math.abs(u) > 1.0) continue;
        const edge = Math.min(1 - Math.abs(u), Math.min(t * 2.5, (1 - t) * 2.8));
        const wave = Math.exp(-Math.pow((lx + (ly - 11) * 0.7 - luster) / 2.3, 2));
        let col = P.a3;
        if (edge < 0.16) col = u < 0 && t < 0.58 ? P.a4 : P.a0;
        else if (edge < 0.3) col = u > 0.32 || t > 0.78 ? P.a1 : P.a3;
        else if (wave > 0.52) col = P.a6;
        else if (wave > 0.24 || (u < -0.15 && t < 0.7)) col = P.a5;
        else if (u > 0.38 || t > 0.8) col = P.a2;
        else col = P.a4;

        // 表面のつるりとした左ハイライト弧
        if (u > -0.74 && u < -0.35 && t > 0.34 && t < 0.62) col = t < 0.48 ? P.W : P.a6;
        const [sx, sy] = xf(lx, ly);
        px(sx, sy, col);
      }
    }

    // 2. 琥珀の中に透ける小さな古代羽虫（広げた羽と細い脚）
    const wings = [
      [-2, 11], [-3, 10], [-4, 11], [-2, 10],
      [2, 11], [3, 10], [4, 11], [2, 10]
    ];
    for (const [wx, wy] of wings) {
      const [sx, sy] = xf(wx, wy);
      px(sx, sy, Math.abs(wx) >= 3 ? P.wg1 : P.wg0);
    }
    const bug = [[0, 10], [0, 11], [0, 12], [0, 13], [0, 14], [-1, 12], [1, 12], [-2, 13], [2, 13], [-1, 9], [1, 9]];
    for (let i = 0; i < bug.length; i++) {
      const [sx, sy] = xf(bug[i][0], bug[i][1]);
      px(sx, sy, i < 5 ? P.in0 : P.in1);
    }
    const [bx, by] = xf(3, 15);
    px(bx, by, P.bb);

    // 3. すっきり小ぶりな銀の留め具と細い丸カン
    const bail = [
      [-1, 0, P.s3], [0, 0, P.s4], [1, 0, P.s1],
      [-1, 1, P.s2], [1, 1, P.s0],
      [-1, 2, P.s4], [0, 2, P.s2], [1, 2, P.s0],
      [-2, 3, P.s4], [-1, 3, P.s3], [0, 3, P.s2], [1, 3, P.s1], [2, 3, P.s0]
    ];
    for (const [lx, ly, c] of bail) {
      const [sx, sy] = xf(lx, ly);
      px(sx, sy, c);
    }

    // 琥珀の内側からきらめく黄金の光沢
    const tw1 = (f + 6) % 48;
    if (tw1 < 9) {
      const [sx, sy] = xf(-4, 9);
      dot(sx, sy, P.W);
      if (tw1 >= 2 && tw1 <= 6) dot(sx - 1, sy, P.a5);
    }
    const tw2 = (f + 30) % 48;
    if (tw2 < 9) {
      const [sx, sy] = xf(4, 15);
      dot(sx, sy, P.W);
      if (tw2 >= 2 && tw2 <= 6) dot(sx + 1, sy, P.a5);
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
return amber_insect_pendant_8bit;
},
function(){
const azurite_deep_mineral_8bit = (() => {
  // 藍銅鉱の原石塊　12fps・48コマ
  const S = 24, N = 48;
  const K = "#151428";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    r0: "#252534", r1: "#3f4052", r2: "#5e6176", r3: "#8488a0", r4: "#adb2c8",
    g0: "#12482c", g1: "#227a44", g2: "#44b862", g3: "#84e68e",
    a0: "#0c1038", a1: "#16236a", a2: "#1e3ca8", a3: "#2c62dc", a4: "#5096ff", a5: "#92c8ff", a6: "#dcf2ff",
    W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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

  function crystal(x0, y0, w, h, tipX, sweep) {
    const mid = Math.round(x0 + w * 0.55);
    for (let y = y0; y < y0 + h; y++) {
      const t = (y - y0) / Math.max(1, h - 1);
      for (let x = x0; x < x0 + w; x++) {
        if (y === y0 && Math.abs(x - tipX) > 1) continue;
        const band = Math.abs(x * 0.8 + y * 0.9 - sweep);
        if (x < mid) {
          if (band < 0.85) px(x, y, P.W);
          else if (band < 1.6) px(x, y, P.a6);
          else px(x, y, t < 0.3 ? P.a5 : (t < 0.65 ? P.a4 : P.a3));
        } else if (x === mid) {
          px(x, y, y === y0 ? P.a6 : (band < 1.2 ? P.W : P.a5));
        } else {
          px(x, y, t < 0.3 ? P.a3 : (t < 0.65 ? P.a2 : (t < 0.88 ? P.a1 : P.a0)));
        }
      }
    }
  }

  function scene(f) {
    const ph = f / N;
    const sw1 = 6 + ph * 30;
    const sw2 = ((ph + 0.45) % 1) * 30 + 5;

    // 1. 奥の藍銅鉱柱状結晶
    crystal(13, 5, 5, 10, 16, sw2);
    crystal(4, 7, 5, 8, 6, sw1 - 4);

    // 2. 中央の主役・深い群青の結晶塔
    crystal(8, 3, 6, 12, 10, sw1);
    px(10, 3, P.a5); px(11, 4, P.a6);

    // 3. 灰色の母岩（ゴツゴツした角面）
    const rock = [
      "..4333223332221...",
      ".433222222122110..",
      "32222gG2222111100.",
      "211gG1112gG110000.",
      "11100111000000000.",
      ".000000000000000.."
    ];
    for (let j = 0; j < rock.length; j++) {
      for (let i = 0; i < rock[j].length; i++) {
        const ch = rock[j][i];
        if (ch === ".") continue;
        let col = P.r2;
        if (ch === "4") col = P.r4;
        else if (ch === "3") col = P.r3;
        else if (ch === "2") col = P.r2;
        else if (ch === "1") col = P.r1;
        else if (ch === "0") col = P.r0;
        else if (ch === "g") col = P.g1;
        else if (ch === "G") col = P.g2;
        px(3 + i, 15 + j, col);
      }
    }
    // 緑脈（マラカイト）を走るかすかな光点
    const vein = [[8, 17], [9, 17], [6, 18], [7, 18], [12, 18], [13, 18]];
    const gv = vein[Math.floor(f / 8) % vein.length];
    px(gv[0], gv[1], P.g3);

    // 4. 手前に突き出る小さな群青結晶
    crystal(5, 11, 4, 6, 7, sw2 + 3);
    crystal(13, 10, 5, 7, 15, sw1 + 5);
    crystal(9, 12, 4, 5, 11, sw2);
    // 右脇の緑色鉱脈アクセント
    px(17, 15, P.g2); px(18, 15, P.g1); px(17, 14, P.g3);

    // 鋭い結晶面のきらめき
    const t1 = (f + 4) % 48;
    if (t1 < 9) {
      px(10, 3, P.W);
      if (t1 >= 2 && t1 <= 6) { dot(10, 2, P.a5); dot(9, 3, P.a5); }
    }
    const t2 = (f + 24) % 48;
    if (t2 < 9) {
      px(16, 5, P.W);
      if (t2 >= 2 && t2 <= 6) dot(16, 4, P.a5);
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
return azurite_deep_mineral_8bit;
},
function(){
const english_horn_cor_anglais_8bit = (() => {
  // コールアングレ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#16111c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    e0: "#191420", e1: "#2a2334", e2: "#3f364e", e3: "#5b506e", e4: "#7e7494",
    s0: "#4c556b", s1: "#7c88a4", s2: "#b2bed4", s3: "#dde6f4", s4: "#ffffff",
    c0: "#6b4420", c1: "#a87038", c2: "#d8a45c", c3: "#f4d694",
    g0: "#6e360a", g1: "#c46f14", g2: "#f2b428", g3: "#ffe268", g4: "#fff8c4",
    W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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

  function note(nx, ny, dbl) {
    const pts = dbl
      ? [[0, 0], [0, -1], [0, -2], [1, -2], [2, -2], [2, -1], [2, 0]]
      : [[0, 0], [1, 0], [1, -1], [1, -2], [2, -1]];
    for (const [dx, dy] of pts) {
      for (const [ex, ey] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        dot(nx + dx + ex, ny + dy + ey, P.g0);
      }
    }
    if (dbl) {
      dot(nx, ny, P.g3); dot(nx, ny - 1, P.g2); dot(nx, ny - 2, P.g4);
      dot(nx + 1, ny - 2, P.g3); dot(nx + 2, ny - 2, P.g4);
      dot(nx + 2, ny - 1, P.g2); dot(nx + 2, ny, P.g3);
    } else {
      dot(nx, ny, P.g4); dot(nx + 1, ny, P.g3);
      dot(nx + 1, ny - 1, P.g3); dot(nx + 1, ny - 2, P.g4); dot(nx + 2, ny - 1, P.g2);
    }
  }

  function scene(f) {
    const shT = f / N;

    // 1. 曲がった銀色の吹き管（ボーカル）とダブルリード
    px(3, 10, P.c3); px(3, 9, P.c1);
    px(4, 8, P.s3); px(4, 7, P.s4); px(5, 6, P.s4); px(6, 7, P.s2); px(7, 8, P.s3);

    // 2. 滑らかな漆黒の木管本体（左上〜右下へ斜め配置）
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      const cx = 7 + i;
      const cy = 8 + i;
      const sheen = Math.abs(t - shT) < 0.14;
      px(cx, cy, sheen ? P.e4 : P.e3);
      px(cx, cy + 1, P.e2);
      px(cx - 1, cy + 1, P.e0);
      if (i === 0) {
        px(cx, cy, P.c2); px(cx - 1, cy + 1, P.c0);
        px(cx + 1, cy, P.s4);
      }
      // 整った銀キー列（上縁に沿って配置し本体がごちゃつかないように）
      if (i === 2 || i === 4 || i === 6 || i === 8) {
        px(cx + 1, cy, P.s4);
      }
    }

    // 3. ふっくら丸い洋梨型ベル（コールアングレの特徴的なLiebesfuss）
    const bell = [
      ".s32..",
      "s4432.",
      "34321.",
      "232100",
      ".210s0",
      "..00s1"
    ];
    for (let j = 0; j < bell.length; j++) {
      for (let i = 0; i < bell[j].length; i++) {
        const ch = bell[j][i];
        if (ch === ".") continue;
        const col = ch === "4" ? P.e4 : ch === "3" ? P.e3 : ch === "2" ? P.e2 : ch === "1" ? P.e1 : ch === "0" ? P.e0 : P.s4;
        px(15 + i, 15 + j, col);
      }
    }
    if ((f % 24) < 8) px(17, 17, P.W);

    // 4. 吹き口からふわりと昇る温かな黄金の音符光
    const t1 = (f / N) % 1;
    const n1x = Math.round(7 + t1 * 10);
    const n1y = Math.round(7 - t1 * 2.5);
    if (n1x <= 19 && n1y >= 4) note(n1x, n1y, false);

    const t2 = ((f / N) + 0.5) % 1;
    const n2x = Math.round(9 + t2 * 9);
    const n2y = Math.round(8 - t2 * 2.2);
    if (n2x <= 18 && n2y >= 4) note(n2x, n2y, true);

    const mt = ((f / N) + 0.25) % 1;
    dot(Math.round(5 + mt * 9), Math.round(6 - mt * 2), mt < 0.5 ? P.g4 : P.g3);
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
return english_horn_cor_anglais_8bit;
},
function(){
const citrus_zester_grater_8bit = (() => {
  // ゼスター削り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261c14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    h0: "#7c4a0c", h1: "#b07214", h2: "#db9f1c", h3: "#f4ca32", h4: "#ffe664", h5: "#fff7b2",
    s0: "#454d60", s1: "#727e96", s2: "#a8b4cc", s3: "#dae4f2", s4: "#f6faff",
    hole: "#1e222e",
    z0: "#9c7808", z1: "#d4b214", z2: "#fae02c", z3: "#fff678", pith: "#fff6ce",
    mist: "#fff298", W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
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
    const ph = (f / N) * Math.PI * 2;
    const shT = f / N;

    // 1. 黄色い木柄（左下）＋掛け穴
    for (let i = 0; i <= 7; i++) {
      const t = i / 7;
      const cx = 3 + i;
      const cy = 19 - i;
      const gloss = Math.abs(t - shT) < 0.16;
      px(cx, cy - 1, gloss ? P.W : P.h5);
      px(cx, cy, P.h3);
      px(cx + 1, cy, P.h2);
      px(cx + 1, cy + 1, P.h0);
    }
    px(4, 18, P.hole);

    // 2. クローム口金と細長いステンレス首
    px(10, 11, P.s4); px(11, 12, P.s2); px(11, 11, P.s3); px(12, 12, P.s0);
    px(12, 10, P.s4); px(13, 10, P.s2); px(13, 11, P.s0);

    // 3. 先端の五つの丸穴がくっきり並ぶ平刃ヘッド（2+3交互配置で5穴すべて分離）
    const head = [
      "..444..",
      ".4H3H4.",
      "4H3H3H2",
      "3333321",
      ".22210."
    ];
    for (let j = 0; j < head.length; j++) {
      for (let i = 0; i < head[j].length; i++) {
        const ch = head[j][i];
        if (ch === ".") continue;
        let col = P.s2;
        if (ch === "4") col = P.s4;
        else if (ch === "3") col = P.s3;
        else if (ch === "2") col = P.s2;
        else if (ch === "1") col = P.s1;
        else if (ch === "0") col = P.s0;
        else if (ch === "H") col = P.hole;
        px(12 + i, 5 + j, col);
      }
    }
    const bx = Math.round(13 + (shT * 5) % 5);
    if (g[8 * S + bx] && g[8 * S + bx] !== P.hole) px(bx, 8, P.W);

    // 4. 刃先でくるんと躍る螺旋レモンの皮カール
    const bo = Math.round(Math.sin(ph * 2) * 0.8);
    const curl = Math.cos(ph * 2) > 0;
    const zest = curl ? [
      [17, 5 + bo, P.z2], [18, 4 + bo, P.z3], [19, 3 + bo, P.pith],
      [20, 3 + bo, P.z2], [21, 4 + bo, P.z2], [20, 5 + bo, P.z1], [19, 5 + bo, P.pith]
    ] : [
      [17, 5 + bo, P.z2], [18, 4 + bo, P.pith], [19, 4 + bo, P.z3],
      [20, 3 + bo, P.z2], [21, 3 + bo, P.z3], [21, 4 + bo, P.z1], [20, 5 + bo, P.pith]
    ];
    for (const [x, y, c] of zest) px(x, y, c);

    // 爽やかな柑橘ミストのきらめき
    const t1 = (f + 4) % 48;
    if (t1 < 10) dot(16, 3, t1 % 2 ? P.W : P.mist);
    const t2 = (f + 26) % 48;
    if (t2 < 10) dot(21, 2, t2 % 2 ? P.W : P.mist);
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
return citrus_zester_grater_8bit;
},
function(){
const fx_comet_tail_arc_8bit = (() => {
  // 彗星軌跡エフェクト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#18193d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    c0: "#1a48a8", c1: "#2480e6", c2: "#3ec2ff", c3: "#90eeff", c4: "#d8fcff",
    v0: "#261c66", v1: "#4532a6", v2: "#6f56d9", v3: "#a88eff", v4: "#dcd0ff",
    W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) {
          const nb = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          out[i] = (nb === P.v1 || nb === P.v2 || nb === P.v3) ? P.v0 : K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function arcPt(t) {
    const u = 1 - t;
    return [
      u * u * 3 + 2 * u * t * 7 + t * t * 18,
      u * u * 19 + 2 * u * t * 7 + t * t * 6
    ];
  }
  function arcTan(t) {
    const u = 1 - t;
    const dx = 2 * u * (7 - 3) + 2 * t * (18 - 7);
    const dy = 2 * u * (7 - 19) + 2 * t * (6 - 7);
    const L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  }

  function scene(f) {
    const headT = 0.92 + Math.sin((f / N) * Math.PI * 2) * 0.06;
    const shim = f * 0.45;

    // 1. 先細りに弧を描くシアンと青紫の二重尾
    for (let i = 0; i <= 42; i++) {
      const s = i / 42;
      const t = s * headT;
      const [cx, cy] = arcPt(t);
      const [tx, ty] = arcTan(t);
      const nx = ty, ny = -tx;
      const split = (1 - Math.pow(s, 1.35)) * 1.9;

      // 下側の青紫ダスト尾
      const vx = cx - nx * split * 1.15;
      const vy = cy - ny * split * 1.15;
      const vw = s > 0.5 ? 1 : 0;
      for (let w = -vw; w <= vw; w++) {
        if (s < 0.14 && (i & 1) === 1) continue;
        const streak = Math.sin(s * 14 - shim) > 0.45;
        px(vx + nx * w, vy + ny * w, s > 0.72 && w === 0 ? P.v4 : (streak || w === 0 ? P.v3 : P.v2));
      }

      // 上側のシアンイオン尾
      const ix = cx + nx * split * 0.55;
      const iy = cy + ny * split * 0.55;
      const iw = s > 0.58 ? 1 : 0;
      for (let w = -iw; w <= iw; w++) {
        if (s < 0.08 && (i & 1) === 1) continue;
        const streak = Math.sin(s * 16 - shim * 1.3) > 0.5;
        px(ix + nx * w, iy + ny * w, s > 0.78 && w === 0 ? P.W : (streak ? P.c4 : (w === 0 ? P.c3 : P.c2)));
      }
    }

    // 2. 眩しい白核（2x2純白コア＋脈動する放射光スパイク）
    const [hx0, hy0] = arcPt(headT);
    const hx = Math.round(hx0), hy = Math.round(hy0);
    const pulse = Math.sin((f / 24) * Math.PI * 2) > 0.1;
    // シアンの発光ハロー
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        const d = Math.hypot(dx, dy);
        if (d <= 2.1) px(hx + dx, hy + dy, d < 1.2 ? P.c4 : (dy > 0 ? P.v3 : P.c2));
      }
    }
    // 眩しい白核
    px(hx, hy, P.W);
    px(hx - 1, hy, P.W);
    px(hx, hy - 1, P.W);
    px(hx - 1, hy - 1, P.c4);
    // 伸びる十字スパイク（背景に突き出す鋭い光芒）
    const rl = pulse ? 3 : 2;
    for (let k = 2; k <= rl; k++) {
      dot(hx + k, hy, k === 2 ? P.W : P.c3);
      dot(hx, hy - k, k === 2 ? P.W : P.c3);
      if (k === 2) {
        dot(hx - 2, hy, P.c4);
        dot(hx, hy + 2, P.v4);
      }
    }

    // 3. 軌跡に舞い散る繊細な星屑粒（輪郭なしの煌めき点）
    for (let i = 0; i < 6; i++) {
      const drift = ((f / N) + i * 0.17) % 1;
      const st = Math.max(0.05, headT - drift * 0.85);
      const [sx0, sy0] = arcPt(st);
      const [tx, ty] = arcTan(st);
      const side = (i % 2 === 0 ? 1 : -1) * (3.0 + (i % 2) * 1.2);
      const sx = Math.round(sx0 + ty * side);
      const sy = Math.round(sy0 - tx * side);
      if (sx >= 2 && sx <= 21 && sy >= 2 && sy <= 21) {
        dot(sx, sy, i % 3 === 0 ? P.W : (i % 2 === 0 ? P.c3 : P.v4));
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
return fx_comet_tail_arc_8bit;
}
]);
