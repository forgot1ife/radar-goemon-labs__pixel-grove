window.pixelBatch("9331-8bit",[
function(){
const street_drinking_fountain_8bit = (() => {
  // 公園の水飲み場　12fps・24コマ
  const S = 24, N = 24;
  const OUT = "#1a2438";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#f7fbff", s: "#cfdeed", d: "#93a8c4",
    m: "#bccbe0", n: "#6e829e",
    c: "#35bfff", l: "#99ebff", w: "#ffffff", b: "#1d85d6",
    g: "#43c45d", G: "#23803c"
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
    // 銀色の蛇口（受け皿の左縁から斜めに伸びる）
    set(6, 7, PAL.w); set(7, 7, PAL.m);
    set(6, 8, PAL.m); set(7, 8, PAL.n);
    set(6, 9, PAL.n); set(7, 9, PAL.n);

    // 白い陶器の丸い受け皿と水色の水たまり
    blit([
      "..WWlllllWWW..",
      ".WWlccccccssW.",
      "WWWssssssssddW",
      ".WWssssssssdd.",
      "..ssddddddss..",
      "....WWWWsd....",
      "....WWssdd....",
      "....WWssdd....",
      "...WWWssddd...",
      "..WWssssdddd..",
      ".GWWdddddddgG."
    ], 5, 9);

    // 受け皿の下・足元の小さな公園の草
    set(5, 19, PAL.G); set(6, 18, PAL.g); set(6, 19, PAL.g);
    set(17, 19, PAL.g); set(18, 18, PAL.g); set(18, 19, PAL.G);

    // 澄んだ水色の水のアーチが滑らかに流れる（細めでくっきり）
    const arch = [
      [7, 6], [8, 5], [9, 4], [10, 4], [11, 4],
      [12, 5], [13, 6], [13, 7], [14, 8], [14, 9]
    ];
    for (let i = 0; i < arch.length; i++) {
      const [ax, ay] = arch[i];
      const flow = ((i - Math.floor(t / 2)) + 30) % 4;
      set(ax, ay, flow === 0 ? PAL.w : flow === 1 ? PAL.l : PAL.c);
      if (i === 1 || i === 5 || i === 7) set(ax, ay + 1, flow === 2 ? PAL.c : PAL.b);
    }

    // 受け皿の水面リップル
    const rShift = Math.floor(t / 4) % 3;
    set(11 + rShift, 10, PAL.w);
    set(15 - rShift, 10, PAL.l);

    // 水面で弾ける細かな飛沫
    const sp = t % 8;
    if (sp < 4) {
      fx.push([12 - Math.floor(sp / 2), 7 - (sp < 2 ? 0 : 1), sp < 2 ? PAL.w : PAL.l]);
      fx.push([16 + Math.floor(sp / 2), 7 - (sp < 2 ? 1 : 0), PAL.l]);
    }
    if ((t + 4) % 8 < 3) fx.push([15, 6, PAL.w]);
    if (t % 12 < 3) fx.push([10, 2, PAL.l]);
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
return street_drinking_fountain_8bit;
},
function(){
const street_bike_rack_8bit = (() => {
  // 駐輪場の車止め　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#192033";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#f7fbff", s: "#d2dced", m: "#96a8c2", d: "#5f708c",
    r: "#333d54", k: "#4f5c78",
    b: "#2882ff", c: "#78d6ff", B: "#144ba8"
  };

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 3 && x <= 20 && y >= 3 && y <= 20) buf[y * S + x] = col;
  }

  function arch(ox, oy, shineX) {
    const rows = [
      ".sss.",
      "sW.ms",
      "sm.md",
      "sm.md",
      "sm.md",
      "sm.md",
      "sm.md",
      "sm.md",
      "sd.dd",
      "sd.dd"
    ];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch === ".") continue;
        const gx = ox + i, gy = oy + j;
        let col = PAL[ch];
        const band = gx + Math.floor(gy / 3);
        if (band === shineX || band === shineX + 1) col = PAL.W;
        else if (band === shineX - 1) col = PAL.c;
        set(gx, gy, col);
      }
    }
  }

  function drawScene(t) {
    const sw = (t % 36) - 5;
    const shineX = sw < 24 ? sw + 2 : -20;

    // 地面のベースレール（横幅20px・占有率83%）
    for (let x = 3; x <= 20; x++) {
      set(x, 16, PAL.k);
      set(x, 17, PAL.r);
      set(x, 18, PAL.r);
    }

    // 三つ並んだ銀色の金属アーチ
    arch(14, 6, shineX);
    arch(9, 7, shineX);
    arch(4, 8, shineX);

    // 端に付いた青い安全反射板
    const reflGlow = Math.abs(shineX - 7) <= 2;
    set(5, 12, reflGlow ? PAL.W : PAL.c);
    set(5, 13, reflGlow ? PAL.c : PAL.b);
    set(4, 12, PAL.b);
    set(4, 13, PAL.B);

    const refl2Glow = Math.abs(shineX - 18) <= 2;
    set(18, 10, refl2Glow ? PAL.W : PAL.c);
    set(18, 11, refl2Glow ? PAL.c : PAL.b);
    set(19, 10, PAL.b);
    set(19, 11, PAL.B);

    if (reflGlow) {
      fx.push([3, 11, PAL.c]);
      fx.push([4, 10, PAL.W]);
    }
    if (refl2Glow) {
      fx.push([20, 9, PAL.c]);
      fx.push([19, 8, PAL.W]);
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
return street_bike_rack_8bit;
},
function(){
const street_road_mirror_8bit = (() => {
  // 道路の丸い反射鏡　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#24192b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    L: "#ffae4d", O: "#f57622", D: "#b54218",
    s: "#82ccff", b: "#429cf5", w: "#ffffff", c: "#d4f2ff",
    g: "#46b862", G: "#288241",
    r: "#68748a", k: "#465066", p: "#d4deed", m: "#92a2bd"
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
    // 支柱と丸いベース金具
    for (let y = 16; y <= 20; y++) {
      set(11, y, PAL.p);
      set(12, y, PAL.m);
    }
    set(9, 20, PAL.m); set(10, 20, PAL.p); set(13, 20, PAL.m); set(14, 20, PAL.k);

    // きれいな左右対称オレンジフード＋丸い凸面鏡（青い空・緑・道路）
    blit([
      "...LLLLLL...",
      ".LLOOOOOOLL.",
      "LOODssssDOOL",
      "ODssbbbbssDO",
      "ODsbbbbbbsDO",
      "ODbbbbbbbbDO",
      "ODbbGGGGbbDO",
      "ODggrrrrggDO",
      "ODGgrwrrgGDO",
      ".DDrrrrrrDD.",
      "..DDrrrrDD..",
      "...DDDDDD..."
    ], 6, 3);

    // 上部つばのなめらかなオレンジアーチ（段差・欠けなし）
    for (let x = 9; x <= 14; x++) set(x, 2, x < 13 ? PAL.L : PAL.O);
    set(8, 3, PAL.w); set(9, 3, PAL.L);
    set(14, 3, PAL.L); set(15, 3, PAL.O);

    // 鏡の中の小さな白い雲がそっと漂う
    const cx = 9 + Math.round(Math.sin(t / N * Math.PI * 2) * 1.1);
    set(cx, 6, PAL.w);
    set(cx + 1, 6, PAL.w);
    set(cx + 2, 6, PAL.c);
    set(cx + 1, 5, PAL.c);

    // 丸い鏡面を斜めに滑る白い光沢
    const sw = (t % 24) - 4;
    if (sw >= 0 && sw < 14) {
      for (let j = 0; j < 8; j++) {
        const gx = 7 + sw - j;
        const gy = 5 + j;
        if (gx >= 8 && gx <= 15 && gy >= 5 && gy <= 12) {
          const cur = buf[gy * S + gx];
          if (cur === PAL.b || cur === PAL.s || cur === PAL.g || cur === PAL.r) {
            set(gx, gy, (j < 3) ? PAL.w : PAL.c);
          }
        }
      }
    }

    // フード端のきらり星
    if (t >= 10 && t <= 16) {
      fx.push([18, 4, PAL.L]);
      if (t >= 12 && t <= 14) {
        fx.push([17, 4, PAL.w]); fx.push([19, 4, PAL.w]);
        fx.push([18, 3, PAL.w]); fx.push([18, 5, PAL.w]);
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
return street_road_mirror_8bit;
},
function(){
const street_bollards_chain_8bit = (() => {
  // 鎖付きの車止め　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#211726";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    R: "#eb3b38", h: "#ff7d6b", D: "#a61c28",
    W: "#f7f9fc", s: "#ccd6e6",
    g: "#66738c", k: "#3c455c",
    m: "#dce6f2", a: "#91a3bd", d: "#505d78"
  };

  let buf = [];

  function set(x, y, col) {
    if (col && x >= 3 && x <= 20 && y >= 3 && y <= 20) buf[y * S + x] = col;
  }

  function bollard(ox, oy, shineRow) {
    const rows = [
      ".hR.",
      "hRRD",
      "WsWs",
      "hRRD",
      "hRRD",
      "WsWs",
      "WsWs",
      "hRRD",
      "hRRD",
      "WsWs",
      "hRRD",
      "gkkd"
    ];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        let col = PAL[ch];
        if (j === shineRow && i === 1) col = PAL.W;
        set(ox + i, oy + j, col);
      }
    }
    set(ox - 1, oy + 12, PAL.g);
    set(ox, oy + 12, PAL.k);
    set(ox + 1, oy + 12, PAL.k);
    set(ox + 2, oy + 12, PAL.k);
    set(ox + 3, oy + 12, PAL.k);
    set(ox + 4, oy + 12, PAL.d);
  }

  function drawScene(t) {
    const shineA = (t % 36 < 12) ? (t % 12) : -1;
    const shineB = ((t + 18) % 36 < 12) ? ((t + 18) % 12) : -1;

    // 左と右の赤白ストライプの車止めポール（横幅20px・占有率83%）
    bollard(4, 6, shineA);
    bollard(16, 6, shineB);

    // そよ風にゆらりと揺れる銀色の垂れ鎖
    const sway = Math.sin(t / N * Math.PI * 2);
    const links = 10;
    for (let i = 0; i < links; i++) {
      const u = i / (links - 1);
      const x = Math.round(7 + u * 9 + Math.sin(u * Math.PI) * sway * 0.5);
      const sag = Math.sin(u * Math.PI) * (4.9 + sway * 1.1);
      const y = Math.round(9 + sag);
      const bright = ((i + Math.floor(t / 4)) % 3 === 0);
      if (i % 2 === 0) {
        set(x, y, bright ? "#ffffff" : PAL.m);
        set(x, y + 1, PAL.d);
      } else {
        set(x, y, PAL.a);
        set(x, y + 1, bright ? PAL.m : PAL.a);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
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

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return street_bollards_chain_8bit;
},
function(){
const street_manhole_round_8bit = (() => {
  // 模様入りマンホール　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#151926";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#8d9cb8", m: "#5a6680", d: "#394257", r: "#707e99",
    t: "#56bfd4", T: "#2f7a8f",
    p: "#f294a3", P: "#c25d70", w: "#fff2f5", s: "#e8f4ff"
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
    // 丸い鉄製マンホール蓋（なめらかな波リングと四弁花レリーフ）
    blit([
      ".....hhhhhhhh.....",
      "...hhrrrrrrrrhh...",
      "..hrrmmmmmmmmrrh..",
      ".hrmmttttttttmmrh.",
      ".hrmtTddddddTtmrh.",
      "hrmtTdmmmmmmmdtmrh",
      "hrmtTdmmpwpmmdtmrh",
      "hrmtTdmmpppmmdtmrh",
      "hrmtTdppwwwppdtmrh",
      "hrmtTdmmpPpmmdtmrh",
      "hrmtTdmmppPmmdtmrh",
      "hrmtTdmmmmmmmdtmrh",
      ".hrmtTddddddTtmrh.",
      ".hrmmttttttttmmrh.",
      "..hrrmmmmmmmmrrh..",
      "...ddmmmmmmmmdd...",
      ".....dddddddd....."
    ], 3, 3);

    // 鉄蓋の四方のノッチ溝
    set(11, 3, PAL.d); set(12, 3, PAL.d);
    set(11, 19, PAL.d); set(12, 19, PAL.d);
    set(3, 11, PAL.d); set(20, 11, PAL.d);

    // 中央に可愛く際立つ四弁のピンク花レリーフ
    set(11, 9, PAL.p); set(12, 9, PAL.p);
    set(11, 13, PAL.P); set(12, 13, PAL.P);
    set(9, 11, PAL.p); set(14, 11, PAL.P);
    set(10, 10, PAL.w); set(13, 10, PAL.p);
    set(10, 12, PAL.p); set(13, 12, PAL.P);
    set(11, 11, PAL.w); set(12, 11, "#ffd84d");

    // 鉄の模様に沿って白い光沢が斜めに走る
    const sw = (t % 36) - 6;
    if (sw >= 0 && sw < 22) {
      for (let j = 0; j < 17; j++) {
        const gx = 3 + sw - j;
        const gy = 3 + j;
        if (gx >= 3 && gx <= 20 && gy >= 3 && gy <= 19) {
          const cur = buf[gy * S + gx];
          if (cur === PAL.h || cur === PAL.r || cur === PAL.m || cur === PAL.t || cur === PAL.p) {
            set(gx, gy, (gx + gy) % 2 === 0 ? "#ffffff" : PAL.s);
          }
        }
      }
    }

    // 光が縁を過ぎる瞬間の小さな金属キラリ
    if (t >= 18 && t <= 22) {
      fx.push([18, 5, PAL.s]);
      if (t === 20) {
        fx.push([17, 5, "#ffffff"]); fx.push([19, 5, "#ffffff"]);
        fx.push([18, 4, "#ffffff"]); fx.push([18, 6, "#ffffff"]);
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
return street_manhole_round_8bit;
},
function(){
const street_public_clock_8bit = (() => {
  // 駅前デジタル時計　12fps・24コマ
  const S = 24, N = 24;
  const OUT = "#14192b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#a8b8d1", m: "#5d6e8c", d: "#394661",
    n: "#1a233b", b: "#263354",
    y: "#ffd83d", o: "#ff9e2c", w: "#fff8c9",
    s: "#d9e3f2", g: "#8c9db8"
  };

  let buf = [];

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
    // 紺色の横長表示盤と銀色の枠（横幅20px・占有率83%）
    blit([
      ".hhhhhhhhhhhhhhhh.",
      "hmmmmmmmmmmmmmmmmh",
      "hmnnnnnnnnnnnnnnmd",
      "hmnnnnnnnnnnnnnnmd",
      "hmnnnnnnnnnnnnnnmd",
      "hmnnnnnnnnnnnnnnmd",
      "hmnnnnnnnnnnnnnnmd",
      "hmnnnnnnnnnnnnnnmd",
      "hmnnnnnnnnnnnnnnmd",
      "hddddddddddddddddm",
      ".mmmmddddddddmmmm."
    ], 3, 4);

    // 銀色のポールとしっかりした台座
    for (let y = 15; y <= 19; y++) {
      set(10, y, PAL.s);
      set(11, y, PAL.h);
      set(12, y, PAL.g);
      set(13, y, PAL.d);
    }
    for (let x = 7; x <= 16; x++) {
      set(x, 19, x < 13 ? PAL.h : PAL.g);
      set(x, 20, x < 13 ? PAL.g : PAL.d);
    }

    // 左側：時計ダイヤル風にくるりと光る黄色のLEDドットリング
    const dial = [
      [7, 7], [8, 7], [9, 8], [9, 9], [9, 10],
      [8, 11], [7, 11], [6, 10], [6, 9], [6, 8]
    ];
    const hand = Math.floor(t / 2.4) % dial.length;
    for (let i = 0; i < dial.length; i++) {
      const [dx, dy] = dial[i];
      const delta = (hand - i + dial.length) % dial.length;
      if (delta === 0) set(dx, dy, PAL.w);
      else if (delta === 1 || delta === 2) set(dx, dy, PAL.y);
      else if (delta === 3) set(dx, dy, PAL.o);
      else set(dx, dy, PAL.b);
    }
    set(7, 9, PAL.o);

    // 右側：文字を使わない黄色のドットバー（リズミカルに瞬く）
    const pulse = (t % 12 < 6);
    set(11, 8, pulse ? PAL.y : PAL.b);
    set(11, 10, pulse ? PAL.b : PAL.y);

    const cols = [13, 15, 17];
    for (let c = 0; c < cols.length; c++) {
      const cx = cols[c];
      for (let r = 0; r < 5; r++) {
        const gy = 7 + r;
        const on = ((c * 2 + r + Math.floor(t / 3)) % 5) < 3;
        if (on) {
          set(cx, gy, (r === 0 || (c === 1 && r === 2)) && pulse ? PAL.w : PAL.y);
        } else {
          set(cx, gy, PAL.b);
        }
      }
    }

    // フレーム上縁の控えめな光沢
    const gx = 5 + ((t * 2) % 14);
    if (gx >= 5 && gx <= 18) set(gx, 4, "#e6f2ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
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

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return street_public_clock_8bit;
},
function(){
const deco_wind_chime_glass_8bit = (() => {
  // 青いガラス風鈴　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#1c223b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    w: "#ffffff", l: "#c2f2ff", c: "#66d2ff", b: "#2c8ce0",
    o: "#ff663d", g: "#ffb85c",
    r: "#eb3b3b", h: "#ff7d6b", d: "#a81c2b", y: "#ffe275",
    s: "#8ea0bd"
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
    const ph = t / N * Math.PI * 2;
    const bellDx = Math.round(Math.sin(ph) * 0.65);
    const slipAng = Math.sin(ph - 0.55);

    // 上部の吊り紐
    set(11, 2, PAL.r); set(12, 2, PAL.r);
    set(11, 3, PAL.s);

    // 透き通る水色の丸いガラス風鈴（中に小さな金魚模様）
    const bx = 7 + bellDx;
    blit([
      "..llccc..",
      ".lwllllb.",
      "lwlcccllb",
      "llccoolcb",
      "lcgooorcb",
      "llccolccb",
      ".bclcccb.",
      "..bbbbb.."
    ], bx, 3);

    // ガラスのハイライトがそっときらめく
    if (t >= 6 && t <= 12) {
      set(bx + 2, 4, PAL.w);
      set(bx + 1, 5, PAL.w);
    }

    // 紐（風鈴下から短冊へ滑らかに傾く）
    const tx0 = 11 + bellDx;
    set(tx0, 11, PAL.s);
    const tx1 = tx0 + Math.round(slipAng * 0.9);
    set(tx1, 12, PAL.s);

    // 涼風にゆらゆら揺れる赤い短冊（幅4pxのしっかりした紙面・文字なし）
    for (let j = 0; j < 7; j++) {
      const lean = Math.round(slipAng * (1.2 + j * 0.42));
      const x = Math.max(4, Math.min(16, tx0 + lean - 1));
      const y = 13 + j;
      if (j === 0) {
        set(x, y, PAL.y); set(x + 1, y, PAL.h); set(x + 2, y, PAL.h); set(x + 3, y, PAL.y);
      } else if (j === 6) {
        set(x, y, PAL.d); set(x + 1, y, PAL.y); set(x + 2, y, PAL.y); set(x + 3, y, PAL.d);
      } else {
        set(x, y, PAL.h);
        set(x + 1, y, j === 3 ? PAL.y : PAL.r);
        set(x + 2, y, PAL.r);
        set(x + 3, y, PAL.d);
      }
    }

    // 涼しげな光粒が右横に瞬く
    if (t >= 16 && t <= 25) {
      fx.push([18, 6, PAL.l]);
      if (t >= 19 && t <= 22) {
        fx.push([17, 6, PAL.w]); fx.push([19, 6, PAL.w]);
        fx.push([18, 5, PAL.w]); fx.push([18, 7, PAL.w]);
      }
    }
    if (t >= 2 && t <= 8) fx.push([4, 9, PAL.c]);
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
return deco_wind_chime_glass_8bit;
},
function(){
const deco_table_plant_8bit = (() => {
  // 卓上観葉植物　12fps・48コマ
  const S = 24, N = 48;
  const OUT = "#182620";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    L: "#82f086", g: "#3dc95e", m: "#259c4a", d: "#196e39",
    s: "#633d2c",
    W: "#f7fbff", c: "#d2dced", a: "#98aac4", w: "#ffffff", y: "#fff4a3"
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
    const ph = t / N * Math.PI * 2;
    const swL = Math.round(Math.sin(ph) * 0.75);
    const swR = Math.round(Math.sin(ph + 1.4) * 0.75);
    const swT = Math.round(Math.sin(ph + 0.7) * 0.75);

    // 茎
    set(11, 11, PAL.d); set(12, 11, PAL.d);
    set(9, 12, PAL.d); set(11, 12, PAL.m); set(14, 12, PAL.d);

    // 左のハート形グリーン葉
    blit([
      ".LLg.",
      "Lgggm",
      "ggmmd",
      ".mdd."
    ], 4 + swL, 7);

    // 右のハート形グリーン葉
    blit([
      ".gLL.",
      "mgggL",
      "dmmgg",
      ".ddm."
    ], 15 + swR, 7);

    // 中央奥のすっきり丸みあるハート形トップ葉
    blit([
      ".LL.LL.",
      "LggLggm",
      "Lggggmm",
      ".gmgmd.",
      "..mdm.."
    ], 8 + swT, 3);
    // 左中央・右中央の葉脈ツヤで立体感アップ
    set(9 + swT, 5, PAL.L);
    set(12 + swT, 5, PAL.g);

    // 手前左右のふっくらした小さめ葉
    blit([
      ".LLg.",
      "Lggmm",
      ".mdd."
    ], 6, 10);
    blit([
      ".gLL.",
      "mmggL",
      ".ddm."
    ], 13, 10);

    // 瑞々しい葉の光沢きらめき
    if (t >= 10 && t <= 16) {
      set(9 + swT, 4, PAL.w);
      set(10 + swT, 5, PAL.L);
      if (t >= 12 && t <= 14) fx.push([11 + swT, 2, PAL.y]);
    }
    if (t >= 30 && t <= 36) {
      set(5 + swL, 8, PAL.w);
      set(18 + swR, 8, PAL.L);
    }

    // 白い丸い陶器鉢（土が少し見える）
    blit([
      ".ssssssssss.",
      "WWWWWWWWWWcc",
      "WWWWWcccccaa",
      "WWWWWcccccaa",
      "WWWWWcccccaa",
      ".cccWWWWaaa.",
      "..aaaaaaaa.."
    ], 6, 13);
    set(8, 15, PAL.w); set(8, 16, PAL.w); set(9, 15, PAL.w);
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
return deco_table_plant_8bit;
},
function(){
const deco_star_garland_8bit = (() => {
  // 星型ガーランド　12fps・36コマ
  const S = 24, N = 36;
  const OUT = "#241b2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    cord: "#9e6b36", cordH: "#d69e54", pin: "#ffd44d", pinD: "#b87a24",
    w: "#ffffff",
    y: "#ffd633", yL: "#fff5a3", yD: "#d4911a",
    c: "#42c8ff", cL: "#c4f2ff", cD: "#1e78c7",
    p: "#ff72ab", pL: "#ffd1e3", pD: "#c43b74"
  };

  let buf = [];
  let fx = [];

  function set(x, y, col) {
    if (col && x >= 3 && x <= 20 && y >= 3 && y <= 20) buf[y * S + x] = col;
  }

  function star(cx, cy, main, light, dark, twinkle) {
    // ぱっと一目で可愛い8bitミニ星飾り
    set(cx, cy - 2, twinkle ? PAL.w : light);
    set(cx - 1, cy - 1, light); set(cx, cy - 1, main); set(cx + 1, cy - 1, light);
    set(cx - 2, cy, main); set(cx - 1, cy, main); set(cx, cy, twinkle ? PAL.w : light); set(cx + 1, cy, main); set(cx + 2, cy, dark);
    set(cx - 1, cy + 1, main); set(cx, cy + 1, dark); set(cx + 1, cy + 1, dark);
    set(cx - 1, cy + 2, dark); set(cx + 1, cy + 2, dark);
  }

  function drawScene(t) {
    const ph = t / N * Math.PI * 2;

    // 両端の丸い金ピン（横幅20px・占有率83%）
    set(3, 4, PAL.pin);
    set(20, 4, PAL.pinD);

    // たるんで掛かる細い紐
    for (let x = 4; x <= 19; x++) {
      const u = (x - 4) / 15;
      const y = Math.round(4 + Math.sin(u * Math.PI) * 4.5);
      set(x, y, (x % 2 === 0) ? PAL.cordH : PAL.cord);
    }

    // 黄色・水色・ピンクの五つの星飾りが段差付きで呼吸して揺れ瞬く
    const items = [
      { ax: 5, len: 5, col: "y", phase: 0.0 },
      { ax: 8, len: 7, col: "c", phase: 1.3 },
      { ax: 12, len: 8, col: "p", phase: 2.5 },
      { ax: 15, len: 6, col: "y", phase: 3.8 },
      { ax: 18, len: 4, col: "c", phase: 5.0 }
    ];

    const twinkleIdx = Math.floor(t / 7.2) % items.length;
    const twinklePeak = ((t % 7) <= 3);

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const u = (it.ax - 4) / 15;
      const topY = Math.round(4 + Math.sin(u * Math.PI) * 4.5);
      const sway = Math.round(Math.sin(ph + it.phase) * 0.7);
      const sx = Math.max(5, Math.min(18, it.ax + sway));
      const sy = Math.min(17, topY + it.len);

      for (let y = topY + 1; y < sy - 1; y++) {
        const px = Math.round(it.ax + (sx - it.ax) * ((y - topY) / (sy - topY)));
        set(px, y, PAL.cordH);
      }

      const tw = (i === twinkleIdx && twinklePeak);
      star(sx, sy, PAL[it.col], PAL[it.col + "L"], PAL[it.col + "D"], tw);

      if (tw) {
        fx.push([sx, Math.max(2, sy - 3), PAL.w]);
        if (sx + 3 <= 21) fx.push([sx + 3, sy - 1, PAL[it.col + "L"]]);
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
return deco_star_garland_8bit;
},
function(){
const deco_snow_globe_tree_8bit = (() => {
  // もみの木スノードーム　12fps・48コマ
  const S = 24, N = 48;
  const OUT = "#1c1a30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    a: "#2a4a78", b: "#3f6fa3", c: "#609bd1",
    w: "#ffffff", i: "#d9f0ff",
    l: "#42cc65", m: "#219147", f: "#146133", k: "#6e4229",
    y: "#ffe04d", r: "#eb383d", h: "#ff7a6b", d: "#9e1928",
    o: "#ffaa38", g: "#f5c445"
  };

  let buf = [];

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
    // 透明な丸いガラスドーム（冬の青空と下の白い雪丘）
    blit([
      "....aaaaaa....",
      "..aabbbbbbaa..",
      ".abbbbbbbbbba.",
      ".abbbbbbbbbba.",
      "abbbbbbbbbbbba",
      "abbbbccccbbbba",
      "abbccccccccbba",
      "acccccccccccca",
      "acccccccccccca",
      "accwwwwwwwwcca",
      ".iwwwwwwwwwwi.",
      ".iwwwwwwwwwwi.",
      "..iwwwwwwwwi.."
    ], 5, 2);

    // 緑のもみの木と幹
    const twinkle = (t % 16 < 8);
    set(11, 5, twinkle ? PAL.w : PAL.y);
    set(12, 5, PAL.y);
    blit([
      "...l...",
      "..lmf..",
      ".lmmmf.",
      "..lmf..",
      ".lmmmf.",
      "llmmfff",
      "...kk.."
    ], 8, 6);

    // 小さなオーナメント（交互に点滅）
    set(10, 8, twinkle ? PAL.r : PAL.o);
    set(12, 10, twinkle ? PAL.y : PAL.r);
    set(10, 11, twinkle ? PAL.i : PAL.y);

    // ガラス内の白い粉雪がふわふわ舞い落ちる
    const flakes = [
      { bx: 7, by: 0, sp: 1, ph: 0.0 },
      { bx: 15, by: 3, sp: 1, ph: 1.5 },
      { bx: 9, by: 6, sp: 1, ph: 2.9 },
      { bx: 14, by: 1, sp: 2, ph: 0.8 },
      { bx: 8, by: 4, sp: 1, ph: 4.1 },
      { bx: 16, by: 7, sp: 1, ph: 2.2 }
    ];
    for (const fl of flakes) {
      const fy = 4 + ((fl.by + Math.floor(t * fl.sp / 4)) % 9);
      const fx = Math.max(6, Math.min(17, fl.bx + Math.round(Math.sin(t / N * Math.PI * 2 + fl.ph) * 0.85)));
      if (buf[fy * S + fx]) set(fx, fy, (fl.sp === 2 || fy % 2 === 0) ? PAL.w : PAL.i);
    }

    // ドーム左上の丸いガラス反射光沢
    set(7, 5, PAL.w);
    set(7, 6, PAL.i);
    set(8, 4, PAL.i);

    // 穴のないきれいな赤い木製台座と金色の縁・プレート
    blit([
      "..gggyyggggo..",
      ".hhrrrrrrrrdd.",
      "hhrrrrgggrrrdd",
      "hhrrrroggorrdd",
      ".dddddddddddd."
    ], 5, 15);
    // 左下のハイライト＆右側の丸み陰
    set(6, 17, PAL.h);
    set(6, 18, PAL.r);
    set(11, 17, PAL.g); set(12, 17, PAL.y);
    set(11, 18, PAL.o); set(12, 18, PAL.g);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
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

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return deco_snow_globe_tree_8bit;
}
]);
