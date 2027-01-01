window.pixelBatch("9001-8bit",[
function(){
const cloth_white_tshirt_8bit = (() => {
  // 白いTシャツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    W: "#fffefd", w: "#e8eef7", g: "#c4cfe3", s: "#94a5c2",
    i: "#4f5c78", I: "#364057",
    B: "#5da2ff", b: "#2660bd", d: "#163875",
    c: "#bce0ff", C: "#f0f9ff"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  const TOP = [
    "...WWgIIIIgWW...",
    "..WWWwiiiiwWWw..",
    ".WWWWwwwwwWWWww.",
    "WWWWWWwwwwWWWWwg",
    "WWwWWwwwwwwWWwgg",
    "gg.WWwwbBwwWW.gg",
    "...WWwwdBwwWg...",
    "...WWwwwwwwwg...",
    "...WWwwwwwwwg..."
  ];
  const HEM = [
    "WWwwwwwwwwg",
    "WWwwwwwwwwg",
    "wWwwwwwwwgg",
    "ggwwwwggsss",
    "sssssssssss"
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const sway = Math.sin(a);
    const tip = sway > 0.55 ? 1 : (sway < -0.55 ? -1 : 0);

    // 上半身（丸首・短袖・青い胸ワンポイント）
    art(TOP, 4, 4);
    // 両袖の内側にわずかな暗線を入れて袖と胴体をくっきり分離
    px(6, 9, PAL.s); px(17, 9, PAL.s);
    // 袖先が風でほんの少し揺れる
    if (tip !== 0) {
      px(4, 9 + (tip > 0 ? 1 : 0), PAL.w);
      px(19, 9 + (tip < 0 ? 1 : 0), PAL.g);
    }

    // 胸の青いワンポイントのきらめき
    if (f >= 14 && f <= 20) px(12, 9, f % 2 === 0 ? PAL.W : PAL.C);

    // 裾が滑らかにそよ風でなびく（突起が出ない整ったシルエット）
    const d1 = Math.round(sway * 0.65);
    const d2 = Math.round(sway * 1.0);
    HEM.forEach((row, j) => {
      const dx = j <= 1 ? 0 : (j <= 3 ? d1 : d2);
      for (let i = 0; i < row.length; i++) {
        let col = PAL[row[i]];
        // 布の折り目を斜めに流す
        if (j >= 1 && j <= 3 && i === 3 + Math.round(sway * 0.7)) col = PAL.W;
        if (j >= 1 && j <= 3 && i === 8 + Math.round(sway * 0.5)) col = PAL.s;
        px(7 + i + dx, 13 + j, col);
      }
    });

    // 右脇と左脇に流れる小さなそよ風
    if (f < 18) {
      const wx = 19 + (f >= 9 ? 1 : 0);
      dot(wx, 14, PAL.C);
      if (wx + 1 <= 21) dot(wx + 1, 14, PAL.c);
    }
    if (f >= 24 && f < 40) {
      const wx = 3 + (f >= 32 ? 1 : 0);
      dot(wx, 15, PAL.c);
      dot(wx + 1, 15, PAL.C);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_white_tshirt_8bit;
},
function(){
const cloth_blue_jeans_8bit = (() => {
  // 青いジーンズ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#8bb8f2", h: "#5e91db", m: "#3c68ad", b: "#26447d", d: "#182b54",
    i: "#121b36", o: "#f29d38", O: "#ffcb6b", g: "#ffd95e", G: "#fff5b8",
    W: "#fffefd", s: "#d8ebff"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  const WAIST = [
    ".hmmmmgmmmb.",
    "hooommOmmmob",
    "hmmmmbobmmmb",
    "hmommbobmomb",
    "hhmmmbbmmmbd",
    "hLhhmbdmbhmd",
    "hLhhmbdmbhmd"
  ];
  const LEG = [
    "hLhmb.mbhmd",
    "hLhmb.mbhmd",
    "hLhmb.mbhmd",
    "hLhmb.mbhmd",
    "hmhmb.mbmmd",
    "hmhmd.mbmmd",
    "bmmmd.mdmmd",
    "bobob.bobob",
    "dddmd.dmddd"
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const swayL = Math.sin(a);
    const swayR = Math.sin(a - 0.55);
    const sheenY = 5 + ((f * 0.45) % 18);

    // ウエスト内側とベルト通し・ポケット・真鍮ボタン
    px(8, 3, PAL.i); px(9, 3, PAL.i); px(14, 3, PAL.i); px(15, 3, PAL.i);
    WAIST.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        let col = PAL[ch];
        if (Math.abs((4 + j) - sheenY) < 0.7 && (ch === "h" || ch === "m")) col = PAL.L;
        px(6 + i, 4 + j, col);
      }
    });
    // 腰ポケットのオレンジステッチ強調
    px(7, 6, PAL.O); px(16, 6, PAL.o);
    px(11, 8, PAL.o);

    // 左右の脚を裾に向かって軽く揺らす
    LEG.forEach((row, j) => {
      const t = (j + 1) / LEG.length;
      const dxL = Math.round(swayL * t * 1.15);
      const dxR = Math.round(swayR * t * 1.15);
      for (let i = 0; i < 5; i++) {
        const ch = row[i];
        let col = PAL[ch];
        if (Math.abs((11 + j) - sheenY) < 0.7 && (ch === "h" || ch === "m")) col = PAL.L;
        px(6 + i + dxL, 11 + j, col);
      }
      for (let i = 6; i < row.length; i++) {
        const ch = row[i];
        let col = PAL[ch];
        if (Math.abs((11 + j) - sheenY) < 0.7 && (ch === "h" || ch === "m")) col = PAL.L;
        px(6 + i + dxR, 11 + j, col);
      }
    });

    // ボタンと太もも色落ち部分のきらめき
    if (f >= 8 && f <= 15) {
      dot(12, 4, f % 2 === 0 ? PAL.W : PAL.G);
      if (f >= 10 && f <= 13) dot(12, 3, PAL.G);
    }
    if (f >= 28 && f <= 34) {
      dot(8, 12, f % 2 === 0 ? PAL.W : PAL.s);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_blue_jeans_8bit;
},
function(){
const cloth_hoodie_gray_8bit = (() => {
  // グレーのパーカー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#f2f5fa", h: "#d5dce8", m: "#a8b2c7", s: "#7d879e", d: "#565f75",
    i: "#2c3145", I: "#414861", W: "#fffefd", c: "#bcc6db"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  const HOOD = [
    "..LLLLhh..",
    ".LLhIIhhs.",
    "LLhiiiiihs",
    "LLhiiiiims",
    ".hLhhhmms."
  ];
  const BODY = [
    "..LLhhhhmmss..",
    ".hLLhhhhmmmss.",
    "hLh.hmmmmms.md",
    "hLh.hmmmmms.md",
    "hLh.hmmmmms.md",
    "hmh.hmmmmms.md",
    "hmh.dhhhhhd.md",
    "hms.hmmmmms.md",
    "hms.hmhhhms.md",
    "hds.sssssss.ds",
    "sss.dmdmdmd.ss"
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const swL = Math.sin(a);
    const swR = Math.sin(a + 0.85);
    const breath = Math.sin(a * 2) > 0.7 ? -1 : 0;

    // 胴体と袖（脇の下を暗色でしっかり分離）
    BODY.forEach((row, j) => {
      const y = 8 + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let dx = 0;
        if (j >= 7 && (i <= 2 || i >= 11)) dx = Math.round(swL * 0.5);
        px(5 + i + dx, y, PAL[ch]);
      }
    });
    // 袖先の小さな呼吸
    px(5, 18 + breath, PAL.s); px(18, 18 - breath, PAL.s);
    // カンガルーポケットの斜め挿入口（目のように見えない台形ポケット）
    px(9, 14, PAL.d); px(14, 14, PAL.d);
    px(8, 15, PAL.d); px(15, 15, PAL.d);
    px(8, 16, PAL.d); px(15, 16, PAL.d);
    // 両脇の下に濃い区切り
    for (let y = 10; y <= 17; y++) {
      px(8, y, PAL.d);
      px(15, y, PAL.d);
    }

    // 頭上にかぶった立体フード
    HOOD.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(7 + i, 3 + j, PAL[ch]);
      }
    });
    // フード付け根の暗い折り返しライン
    for (let x = 8; x <= 15; x++) px(x, 8, PAL.d);

    // ゆらゆら揺れる2本の白いフード調整紐（互いに逆っぽい位相）
    const lTip = Math.round(swL * 1.0);
    const rTip = Math.round(swR * 1.0);
    const lMid = Math.round(swL * 0.45);
    const rMid = Math.round(swR * 0.45);
    dot(10, 8, PAL.W);
    dot(10 + lMid, 9, PAL.W);
    dot(10 + lMid, 10, PAL.c);
    dot(10 + lTip, 11, PAL.W);
    dot(10 + lTip, 12, PAL.d);
    dot(13, 8, PAL.c);
    dot(13 + rMid, 9, PAL.W);
    dot(13 + rMid, 10, PAL.c);
    dot(13 + rTip, 11, PAL.W);
    dot(13 + rTip, 12, PAL.d);

    // 金属アイレットのきらめき
    if (f >= 16 && f <= 22) {
      dot(10, 7, PAL.W);
      if (f >= 18 && f <= 20) dot(9, 7, PAL.L);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_hoodie_gray_8bit;
},
function(){
const cloth_knit_beanie_8bit = (() => {
  // 赤いニット帽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    W: "#fffefd", w: "#e2e8f2", g: "#b4bfd4",
    p: "#ff9b8e", L: "#f55a5a", r: "#d62d3c", d: "#991d2f", D: "#6b1222"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  const DOME = [
    "...pLrrdd...",
    "..pLrdrdDd..",
    ".pLrdrdrdDd.",
    ".pLrdrdrdDd.",
    "pLLrdrdrddDd",
    "pLrdrdrdrdDd",
    "DDDDDDDDDDDD"
  ];
  const CUFF = [
    "ppLLrrddrrddDD",
    "pLrdrdrdrdrdDD",
    "pLrdrdrdrdrdDD",
    "pLrdrdrdrdrdDD",
    "DDddDDddDDddDD"
  ];
  const POM = [
    ".WWw.",
    "WWWWw",
    "WWwwg",
    ".wwg."
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const sway = Math.sin(a);
    const pdx = Math.round(sway * 1.35);
    const pdy = Math.abs(sway) > 0.65 ? -1 : 0;
    const ddx = Math.round(sway * 0.45);

    // ふわふわポンポン（上部で左右に弾む）
    art(POM, 9 + pdx, 3 + pdy);
    // ポンポンの付け根に暗い区切り
    px(10 + ddx, 7, PAL.D); px(11 + ddx, 7, PAL.D); px(12 + ddx, 7, PAL.D);

    // リブ編みの赤いドーム
    DOME.forEach((row, j) => {
      const shift = j <= 2 ? ddx : 0;
      for (let i = 0; i < row.length; i++) {
        px(6 + i + shift, 8 + j, PAL[row[i]]);
      }
    });
    // 折り返しの太いリブ編みカフ
    art(CUFF, 5, 15);
    // 折り返し上端の立体ハイライト
    px(6, 15, PAL.p); px(8, 15, PAL.L); px(10, 15, PAL.L);
    // 折り返し両端を丸く締める
    px(5, 19, ""); px(18, 19, "");

    // 冬の小さなきらめき
    if (f >= 12 && f <= 20) {
      const cx = 16 + Math.min(1, pdx);
      const cy = 4 + pdy;
      dot(cx, cy, PAL.W);
      if (f >= 14 && f <= 18) {
        dot(cx - 1, cy, PAL.w); dot(cx + 1, cy, PAL.w);
        dot(cx, cy - 1, PAL.w); dot(cx, cy + 1, PAL.w);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_knit_beanie_8bit;
},
function(){
const cloth_striped_scarf_8bit = (() => {
  // 縞模様のマフラー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#ff8278", r: "#e03a42", d: "#9c1e2e", D: "#691220",
    C: "#fff9e8", c: "#e6cfa8", t: "#b59672",
    W: "#fffefd", f: "#cad3e6"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    });
  }

  const NECK = [
    "..LLrrCCCrrDDCC..",
    ".LLrrCCCrrddCCrr.",
    "LrrCCCrrCCCrrCCdd",
    "rrrCCrrrCCrrrCCdd",
    ".DDccdddccdddccD."
  ];
  const BACK_TAIL = [
    "drrd",
    "ccct",
    "drrd",
    "ccct",
    "drrd"
  ];
  const FRONT_TAIL = [
    "Lrrdd",
    "CCcct",
    "Lrrdd",
    "CCcct",
    "Lrrdd",
    "CCcct",
    "Lrrdd"
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;

    // 左後ろの垂れ（少し短く暗めで前後差を明確に）
    BACK_TAIL.forEach((row, j) => {
      const dx = Math.round(Math.sin(a - j * 0.45 + 0.8) * (j * 0.28));
      for (let i = 0; i < row.length; i++) px(6 + i + dx, 10 + j, PAL[row[i]]);
    });
    const btDx = Math.round(Math.sin(a - 2.2 + 0.8) * 1.15);
    for (const k of [0, 2]) {
      const fl = Math.round(Math.sin(a * 2 - k) * 0.55);
      px(6 + k + btDx + fl, 15, PAL.f);
      px(6 + k + btDx + fl, 16, PAL.W);
    }

    // 右前の垂れ（長くてくっきりした赤×クリーム太ボーダー）
    FRONT_TAIL.forEach((row, j) => {
      const dx = Math.round(Math.sin(a - j * 0.4) * (j * 0.28));
      for (let i = 0; i < row.length; i++) px(12 + i + dx, 10 + j, PAL[row[i]]);
    });
    // 白いフリンジが風にひらひら揺れる
    const ftDx = Math.round(Math.sin(a - 2.6) * 1.4);
    for (let k = 0; k < 5; k += 2) {
      const fl = Math.round(Math.sin(a * 2 - k * 0.9) * 0.65);
      px(12 + k + ftDx + fl, 17, PAL.W);
      px(12 + k + ftDx + fl, 18, PAL.f);
    }

    // 首に巻いたふっくら横リング
    art(NECK, 3, 5);
    // 結び目の重なりにくっきり濃い区切り
    for (let x = 11; x <= 16; x++) px(x, 9, PAL.D);

    // そよ風の小さな筋
    if (f >= 6 && f < 26) {
      const wx = 18 + Math.round(((f - 6) / 20) * 2);
      if (wx <= 21) dot(wx, 15, PAL.W);
      if (wx + 1 <= 21) dot(wx + 1, 15, PAL.f);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_striped_scarf_8bit;
},
function(){
const cloth_sneakers_red_8bit = (() => {
  // 赤いスニーカー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    p: "#ff8075", r: "#e03e44", d: "#ad1f30", D: "#701423",
    i: "#2f2742", W: "#fffefd", w: "#d6dfed", g: "#9eaec9",
    b: "#8c5c43", B: "#5e3b2a", Y: "#fff4b0"
  };
  let buf, post;

  function stampShoe(target, ox, oy, back) {
    const rows = [
      "......p.....",
      ".piiiirW....",
      ".prrrrWrW...",
      ".prrrrdWrW..",
      ".prrrrddWWWW",
      "ddrrrdddwWWW",
      "wwrrrrrrwwww",
      ".bbbbbbbbbb."
    ];
    const tmp = new Array(S * S).fill("");
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let x = ox + i, y = oy + j;
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        let col = PAL[ch];
        if (back) {
          if (ch === "p") col = PAL.r;
          else if (ch === "r") col = PAL.d;
          else if (ch === "d") col = PAL.D;
          else if (ch === "W") col = PAL.w;
          else if (ch === "w") col = PAL.g;
          else if (ch === "b") col = PAL.B;
        }
        tmp[y * S + x] = col;
      }
    });
    // 各スニーカーごとに濃い輪郭を付けて重なりをくっきり見せる
    const stamped = tmp.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) stamped[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (stamped[i]) target[i] = stamped[i];
    }
  }

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const step = Math.sin(a * 2);
    const frontDy = step > 0.35 ? -1 : 0;
    const backDy = step < -0.35 ? -1 : 0;
    const frontDx = Math.round(Math.cos(a * 2) * 0.45);

    // 奥の赤いスニーカー（右上）
    stampShoe(buf, 8 - frontDx, 4 + backDy, true);
    // 手前の赤いスニーカー（左下）
    stampShoe(buf, 3 + frontDx, 11 + frontDy, false);

    // ステップの弾みを表す小さな動きライン
    if (step > 0.65) {
      post.push([5, 20, PAL.W], [7, 21, PAL.w], [13, 20, PAL.W]);
    }
    if (step < -0.65) {
      post.push([18, 13, PAL.w], [19, 12, PAL.W]);
    }
    // つま先の白いラバーにつやキラッ
    const sp = f % 24;
    if (sp >= 8 && sp <= 13) {
      const sx = 13 + frontDx, sy = 15 + frontDy;
      post.push([sx, sy, PAL.W]);
      if (sp >= 9 && sp <= 12) {
        post.push([sx - 1, sy, PAL.Y], [sx + 1, sy, PAL.Y]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_sneakers_red_8bit;
},
function(){
const cloth_baseball_cap_8bit = (() => {
  // 野球帽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#82a8e8", h: "#4e73b8", b: "#2c4987", d: "#1a2e5c", D: "#101c3b",
    u: "#0a1229", W: "#fffefd", w: "#cdd8ed", Y: "#fff2a6"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  // 丸い紺色のクラウン＋前面に突き出た曲がったつば＋白い星マーク
  const CAP = [
    ".........Lh......",
    "......LLhbbdd....",
    ".....Lhbbbbddd...",
    "....LLhbbbbddDd..",
    "...LhhbbbbbbdDD..",
    "...LhhbbbbbbdDD..",
    "...hhhbbbbdddDD..",
    "...hhDDDDDDDDDD..",
    ".LLhhbbDDuuudDD..",
    "LLhhbbbDDuuu.....",
    "hhhhbbDuu........",
    ".DDDDu..........."
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) > 0.65 ? -1 : 0;
    const tilt = Math.sin(a) > 0.5 ? 1 : (Math.sin(a) < -0.5 ? -1 : 0);
    const sheenX = ((f * 0.55) % 20) + 2;

    CAP.forEach((row, j) => {
      const yShift = bob + (j <= 2 && tilt > 0 ? 1 : (j >= 9 && tilt < 0 ? -1 : 0));
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 3 + i;
        const y = 6 + j + yShift;
        let col = PAL[ch];
        if (Math.abs((x + j * 0.45) - sheenX) < 0.85 && (ch === "h" || ch === "b")) col = PAL.L;
        px(x, y, col);
      }
    });

    // クラウン上端の小さな丸ボタン
    px(12, 5 + bob, PAL.h);

    // つばとクラウンの境界にくっきりした濃い曲線
    px(6, 13 + bob, PAL.D); px(7, 13 + bob, PAL.D);
    px(8, 13 + bob, PAL.D); px(9, 13 + bob, PAL.D);

    // 前面パネルのくっきり白い星マーク
    const sy = 10 + bob;
    px(10, sy - 1, PAL.W);
    px(9, sy, PAL.W); px(10, sy, PAL.W); px(11, sy, PAL.w);
    px(10, sy + 1, PAL.w);
    px(9, sy + 2, PAL.W); px(11, sy + 2, PAL.w);

    // つばの艶ハイライト
    px(4, 15 + bob, PAL.L); px(5, 15 + bob, PAL.h);

    // 星マークにつやキラッ
    if (f >= 14 && f <= 21) {
      dot(10, sy - 1, PAL.W);
      if (f >= 16 && f <= 19) {
        dot(10, sy - 2, PAL.Y);
        dot(8, sy - 1, PAL.Y);
        dot(12, sy - 1, PAL.Y);
      }
    }
    if (f >= 32 && f <= 37) dot(6, 14 + bob, PAL.W);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_baseball_cap_8bit;
},
function(){
const cloth_rain_boots_yellow_8bit = (() => {
  // 黄色い長靴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    s: "#fff8c4", Y: "#ffd842", y: "#e8ab1c", o: "#b87410",
    h: "#5078ba", n: "#243b69", N: "#142240",
    W: "#fffefd", c: "#8cd6ff", b: "#308eed"
  };
  let buf, post;

  function stampBoot(target, ox, oy, back) {
    const rows = [
      "hnNNn..",
      "nnNNn..",
      ".WYyo..",
      ".WYyo..",
      ".WYyo..",
      ".WYyo..",
      ".WYyoo.",
      ".WYyYYs",
      ".Yyyyyo",
      ".nNnNnn"
    ];
    const tmp = new Array(S * S).fill("");
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        let col = PAL[ch];
        if (back) {
          if (ch === "W" || ch === "s") col = PAL.Y;
          else if (ch === "Y") col = PAL.y;
          else if (ch === "y") col = PAL.o;
          else if (ch === "h") col = PAL.n;
          else if (ch === "n") col = PAL.N;
        }
        tmp[y * S + x] = col;
      }
    });
    const stamped = tmp.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) stamped[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) if (stamped[i]) target[i] = stamped[i];
  }

  function drawDrop(x, y, big) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    post.push([x, y, PAL.W]);
    if (big) {
      post.push([x + 1, y, PAL.c], [x, y + 1, PAL.b], [x + 1, y + 1, PAL.b]);
    } else {
      post.push([x, y + 1, PAL.c]);
    }
  }

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const bounce = Math.sin(a * 2);
    const frontDy = bounce > 0.4 ? -1 : 0;
    const backDy = bounce < -0.4 ? -1 : 0;

    // 奥の長靴（右）と手前の長靴（左）
    stampBoot(buf, 11, 5 + backDy, true);
    stampBoot(buf, 5, 9 + frontDy, false);

    // 弾け跳ねる小さな水滴（放物線ループ）
    const drops = [
      { st: 0, sx: 14, sy: 17, vx: 5, vy: -8, dur: 20, big: true },
      { st: 16, sx: 4, sy: 10, vx: -2, vy: -5, dur: 18, big: false },
      { st: 28, sx: 16, sy: 14, vx: 3, vy: -7, dur: 18, big: true }
    ];
    for (const d of drops) {
      const t = ((f - d.st + N) % N) / d.dur;
      if (t >= 0 && t < 1) {
        drawDrop(d.sx + d.vx * t, d.sy + d.vy * t + 9 * t * t, d.big && t > 0.15 && t < 0.8);
      }
    }

    // 濡れたゴムのきらめき
    if (f >= 6 && f <= 11) {
      post.push([6, 13 + frontDy, PAL.W], [7, 13 + frontDy, PAL.s]);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_rain_boots_yellow_8bit;
},
function(){
const cloth_mittens_winter_8bit = (() => {
  // 冬のミトン手袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    p: "#ff857a", r: "#e34248", d: "#ab2030", D: "#701422",
    W: "#fffefd", w: "#e1e7f2", g: "#aeb9cf",
    C: "#f2e5d2", c: "#bfa58b", t: "#826b58", Y: "#fff2a8"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function drawMitten(rows, ox, oy, sway) {
    rows.forEach((row, j) => {
      const dx = j >= 4 ? sway : 0;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i + dx, oy + j, PAL[ch]);
      }
    });
  }

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const swL = Math.round(Math.sin(a) * 0.9);
    const swR = Math.round(Math.sin(a + 0.8) * 0.9);
    const cordSag = Math.sin(a * 2) > 0.5 ? 1 : 0;

    // 2つの手袋を繋ぐ毛糸の紐（上部アーチ）
    const cord = [
      [6, 9], [6, 7], [7, 6], [8, 5], [9, 4 + cordSag],
      [10, 4 + cordSag], [11, 4 + cordSag], [12, 4 + cordSag],
      [13, 4 + cordSag], [14, 4 + cordSag], [15, 5], [16, 6], [17, 7], [17, 9]
    ];
    cord.forEach(([x, y], idx) => {
      px(x, y, idx % 2 === 0 ? PAL.C : PAL.c);
    });

    // 左ミトン（親指は内側向き、雪の結晶模様）
    drawMitten([
      "WWwg..",
      "wwgg..",
      "prrrd.",
      "pWrWdr",
      "pWWWrD",
      "drWrd.",
      "prrdd.",
      ".dDD.."
    ], 4, 10, swL);

    // 右ミトン（親指は内側向き、雪の結晶模様）
    drawMitten([
      "..WWwg",
      "..wwgg",
      ".prrrd",
      "rWrWrd",
      "DWWWrd",
      ".drWdd",
      ".prrdd",
      "..DDd."
    ], 13, 10, swR);

    // 小さな冬のきらめき
    if (f >= 16 && f <= 23) {
      dot(12, 6, PAL.W);
      if (f >= 18 && f <= 21) {
        dot(11, 6, PAL.Y); dot(13, 6, PAL.Y);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_mittens_winter_8bit;
},
function(){
const cloth_knit_cardigan_8bit = (() => {
  // ニットカーディガン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    L: "#fce8c7", h: "#e6c193", m: "#c49566", s: "#946842", d: "#664228",
    i: "#472c1b", B: "#d48d57", b: "#783f21", D: "#3d1d0f", W: "#fff8de"
  };
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  const CARDI = [
    "...hLiiiiLm...",
    "..LLhLiiLmms..",
    ".LLm.hLLm.mms.",
    "hLms.hLmD.msmd",
    "hLms.hLmB.msmd",
    "hLms.hLmD.msmd",
    "hLms.hLmB.msmd",
    "hLms.hLmD.msmd",
    "hmms.hLmB.mmds",
    "hmms.hLmD.mmds",
    "hms..smms..mmd",
    "hds..sdds..dds",
    "sss..ssss..sss"
  ];

  function draw(f) {
    const a = f * Math.PI * 2 / N;
    const sway = Math.sin(a);
    const hemDx = Math.round(sway * 0.75);
    const slDx = Math.round(Math.sin(a - 0.5) * 0.55);

    CARDI.forEach((row, j) => {
      const y = 5 + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let dx = 0;
        if (j >= 10) {
          if (i <= 2 || i >= 11) dx = slDx;
          else dx = hemDx;
        }
        px(5 + i + dx, y, PAL[ch]);
      }
    });

    // 両袖を胴体からくっきり分離する暗線
    for (let y = 9; y <= 16; y++) {
      px(8, y, PAL.d);
      px(15, y, PAL.d);
    }
    // 中央のVネック下に茶色い丸ボタン3個をすっきり配置
    px(12, 9, PAL.B); px(12, 10, PAL.D);
    px(12, 12, PAL.B); px(12, 13, PAL.D);
    px(12 + hemDx, 15, PAL.B);

    // 上段ボタンのきらめき
    if (f >= 14 && f <= 20) dot(12, 9, f % 2 === 0 ? PAL.W : PAL.L);
    // 裾脇の柔らかな風の線
    if (f >= 28 && f < 40) {
      const wx = 19 - Math.round((f - 28) * 0.15);
      dot(Math.max(18, wx), 15, PAL.L);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return cloth_knit_cardigan_8bit;
}
]);
