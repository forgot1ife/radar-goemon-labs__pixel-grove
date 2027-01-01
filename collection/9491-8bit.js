window.pixelBatch("9491-8bit",[
function(){
const ui_share_nodes_8bit = (() => {
  // 共有ノード 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#141a2e",
    b: "#16499e",
    B: "#2f8cf0",
    c: "#80d6ff",
    W: "#ffffff",
    Y: "#e3f9ff"
  };

  function put(grid, x, y, ch) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && x <= S - 2 && y >= 1 && y <= S - 2) {
      grid[y * S + x] = ch;
    }
  }

  function thickLine(grid, x0, y0, x1, y1, ch) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      put(grid, x, y, ch);
      put(grid, x, y + 1, ch === "B" ? "b" : ch);
    }
  }

  function drawNode(grid, cx, cy, glow) {
    const map = [
      ".KKK.",
      "KccBK",
      "KcBBK",
      "KBBbK",
      ".KKK."
    ];
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        let ch = map[j][i];
        if (ch === ".") continue;
        if (glow && ch !== "K") {
          ch = (i === 1 && j === 1) ? "W" : (ch === "b" ? "B" : "c");
        }
        put(grid, cx - 2 + i, cy - 2 + j, ch);
      }
    }
    put(grid, cx - 1, cy - 1, "W");
    if (glow) {
      put(grid, cx, cy - 1, "W");
      put(grid, cx - 1, cy, "Y");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const fg = new Array(S * S).fill("");
    const grid = new Array(S * S).fill("");

    const lx = 5, ly = 11;
    const tx = 18, ty = 5;
    const bx = 18, by = 18;

    thickLine(fg, lx, ly, tx, ty, "B");
    thickLine(fg, lx, ly, bx, by, "B");

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fg[i]) continue;
        if (fg[i - 1] || fg[i + 1] || fg[i - S] || fg[i + S]) {
          grid[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (fg[i]) grid[i] = fg[i];

    const sub = t % 16;
    const pulseActive = sub <= 11;
    const f = Math.min(1, sub / 11);
    const p1x = Math.round(lx + (tx - lx) * f);
    const p1y = Math.round(ly + (ty - ly) * f);
    const p2x = Math.round(lx + (bx - lx) * f);
    const p2y = Math.round(ly + (by - ly) * f);

    if (pulseActive) {
      put(grid, p1x, p1y, "W");
      put(grid, p1x, p1y + 1, "c");
      put(grid, p2x, p2y, "W");
      put(grid, p2x, p2y + 1, "c");
    }

    const leftGlow = sub <= 2;
    const rightGlow = sub >= 10 && sub <= 14;

    drawNode(grid, lx, ly, leftGlow);
    drawNode(grid, tx, ty, rightGlow);
    drawNode(grid, bx, by, rightGlow);

    if (sub >= 11 && sub <= 13) {
      put(grid, tx + 3, ty - 2, "W");
      put(grid, bx + 3, by + 2, "W");
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ch = grid[y * S + x];
        if (!ch || !PAL[ch]) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return ui_share_nodes_8bit;
},
function(){
const ui_bookmark_star_8bit = (() => {
  // お気に入り星 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#291810",
    d: "#b8680e",
    m: "#f09e14",
    l: "#ffd838",
    H: "#fff294",
    W: "#ffffff"
  };

  // 通常・ぷるん膨張・縦伸びの3ポーズで弾む星
  const starBase = [
    "........KK........",
    ".......KHHK.......",
    "......KHWlK.......",
    "......KHllK.......",
    ".....KHlllMK......",
    ".KKKKHHllmmMKKKK..",
    "KHHlllHllmmmmdddK.",
    ".KHHllllllllmddK..",
    "..KHllllllllmdK...",
    "...KlllllllmdK....",
    "...KllmmmmmmdK....",
    "..KllmmddmmmddK...",
    "..Kmmdd..KdmmdK...",
    ".KmddK....KdmddK..",
    ".KddK......KKddK..",
    "..KK.........KK..."
  ];

  const starWide = [
    "........KK........",
    ".......KHHK.......",
    "......KHWlK.......",
    ".....KHHlllK......",
    "KKKKKHHllmmMKKKKK.",
    "KHHlllHllmmmmdddKK",
    ".KHHllllllllmmddK.",
    "..KHllllllllmddK..",
    "...KlllllllmdK....",
    "..KlllmmmmmmdK....",
    "..KllmmddmmmddK...",
    ".KmmddK..KdmmdK...",
    ".KddK......KdddK..",
    "..KK........KKK..."
  ];

  const starTall = [
    ".......KK.......",
    "......KHHK......",
    "......KHWK......",
    ".....KHllK......",
    ".....KHllMK.....",
    "....KHllmMK.....",
    ".KKKKHllmmMKKKK.",
    "KHHllHllmmmdmdK.",
    ".KHHllllllmmddK.",
    "..KHllllllmdK...",
    "..KllllllmdK....",
    "..KllmmmmmddK...",
    ".KllmmddmmddK...",
    ".KmmdK..KdmddK..",
    ".KddK....KdddK..",
    ".KddK.....KddK..",
    "..KK.......KK..."
  ];

  // 小文字Mをmに正規化
  function norm(ch) {
    return ch === "M" ? "m" : ch;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    let rows = starBase, ox = 3, oy = 4;
    if (t >= 4 && t <= 7) {
      rows = starWide; ox = 3; oy = 5;
    } else if (t >= 8 && t <= 11) {
      rows = starTall; ox = 4; oy = 3;
    } else if (t >= 20 && t <= 22) {
      rows = starWide; ox = 3; oy = 5;
    }

    const sheen = Math.floor((t % 16) * 1.4) - 2;

    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        let ch = norm(row[i]);
        if (ch === ".") continue;
        if (ch !== "K" && ch !== "d") {
          const diag = (i + j) - sheen;
          if (diag === 0 || diag === 1) ch = "W";
          else if (diag === -1 || diag === 2) ch = "H";
        }
        const x = ox + i;
        const y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 周囲に瞬く小さな閃光
    if (t >= 7 && t <= 12) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(19, 4, 1, 1);
      if (t >= 8 && t <= 11) {
        ctx.fillRect(18, 4, 1, 1);
        ctx.fillRect(20, 4, 1, 1);
        ctx.fillRect(19, 3, 1, 1);
        ctx.fillRect(19, 5, 1, 1);
      }
    }
    if (t >= 19 && t <= 24) {
      ctx.fillStyle = PAL.H;
      ctx.fillRect(4, 5, 1, 1);
      if (t >= 20 && t <= 23) {
        ctx.fillStyle = PAL.W;
        ctx.fillRect(4, 4, 1, 1);
        ctx.fillRect(4, 6, 1, 1);
        ctx.fillRect(3, 5, 1, 1);
        ctx.fillRect(5, 5, 1, 1);
      }
    }

    return canvas;
  };
})();
return ui_bookmark_star_8bit;
},
function(){
const ui_heart_like_8bit = (() => {
  // いいねハート 12fps・24コマ
  const S = 24, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#260d1c",
    d: "#a61442",
    r: "#e82c62",
    p: "#ff6e96",
    H: "#ffc7d6",
    W: "#ffffff",
    Y: "#fff0a8"
  };

  const heartNormal = [
    "...KKKK....KKKK...",
    "..KppprK..KprrrK..",
    ".KpWHHprKKprrrrdK.",
    "KpWWHpprrrprrrrrdK",
    "KpWHpprrrrrrrrrrdK",
    "KppprrrrrrrrrrrrdK",
    "KrrrrrrrrrrrrrrrdK",
    "KrrrrrrrrrrrrrrddK",
    ".KrrrrrrrrrrrrddK.",
    "..KrrrrrrrrrrddK..",
    "...KrrrrrrrrddK...",
    "....KrrrrrrddK....",
    ".....KrrrrddK.....",
    "......KrrddK......",
    ".......KddK.......",
    "........KK........"
  ];

  const heartBig = [
    "...KKKKK...KKKKK...",
    "..KppprrK.KprrrrK..",
    ".KpWWHpprKKprrrrdK.",
    "KpWWHppprrrprrrrrdK",
    "KpWHppprrrrrrrrrrdK",
    "KppprrrrrrrrrrrrrdK",
    "KrrrrrrrrrrrrrrrrdK",
    "KrrrrrrrrrrrrrrrddK",
    "KrrrrrrrrrrrrrrddK.",
    ".KrrrrrrrrrrrrddK..",
    "..KrrrrrrrrrrddK...",
    "...KrrrrrrrrddK....",
    "....KrrrrrrddK.....",
    ".....KrrrrddK......",
    "......KrrddK.......",
    ".......KddK........",
    "........KK........."
  ];

  const heartSmall = [
    "..KKKK..KKKK..",
    ".KpHprKKprrdK.",
    "KpWHprrrprrrdK",
    "KpprrrrrrrrrdK",
    "KrrrrrrrrrrddK",
    ".KrrrrrrrrddK.",
    "..KrrrrrrddK..",
    "...KrrrrddK...",
    "....KrrddK....",
    ".....KddK.....",
    "......KK......"
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // ぽよんと2段脈打ち
    let rows = heartNormal, ox = 3, oy = 4;
    if (t >= 3 && t <= 6) {
      rows = heartBig; ox = 2; oy = 3;
    } else if (t === 8 || t === 9) {
      rows = heartSmall; ox = 5; oy = 6;
    } else if (t >= 11 && t <= 13) {
      rows = heartBig; ox = 2; oy = 3;
    }

    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 跳ねる小さな光粒
    if (t >= 4 && t <= 8) {
      const lift = t - 4;
      const ly = Math.max(1, 3 - Math.min(lift, 2));
      ctx.fillStyle = PAL.Y;
      ctx.fillRect(3, ly, 1, 1);
      ctx.fillRect(20, ly, 1, 1);
      if (t <= 6) {
        ctx.fillStyle = PAL.H;
        ctx.fillRect(4, ly + 1, 1, 1);
        ctx.fillRect(19, ly + 1, 1, 1);
      }
    }
    if (t >= 12 && t <= 15) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(19, 2, 1, 1);
      ctx.fillStyle = PAL.p;
      ctx.fillRect(21, 5, 1, 1);
    }

    return canvas;
  };
})();
return ui_heart_like_8bit;
},
function(){
const ui_comment_bubble_8bit = (() => {
  // コメント吹き出し 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#151a2e",
    b: "#164fa3",
    B: "#338ff2",
    c: "#82d6ff",
    W: "#ffffff",
    l: "#c9ebff"
  };

  const bubble = [
    "..KKKKKKKKKKKKKKKK..",
    ".KccccccccccccccBBK.",
    "KcWBBBBBBBBBBBBBBBBK",
    "KcBBBBBBBBBBBBBBBBbK",
    "KBBBBBBBBBBBBBBBBbbK",
    "KBBBBBBBBBBBBBBBBbbK",
    "KBBBBBBBBBBBBBBBBbbK",
    "KBBBBBBBBBBBBBBBBbbK",
    "KBBBBBBBBBBBBBBBBbbK",
    "KBBBBBBBBBBBBBBBBbbK",
    "KbbbbbbbbbbbbbbbbbbK",
    ".KKbKbbKKKKKKKKKKKK.",
    "...KbKbK............",
    "...KbbK.............",
    "..KbbK..............",
    "..KKK..............."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const bob = (t >= 20 && t <= 28) ? -1 : 0;
    const ox = 2, oy = 4 + bob;

    for (let j = 0; j < bubble.length; j++) {
      const row = bubble[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 3本ラインの薄い下地を常に見せつつ、上から順に白くすっと描かれて光る
    const lineSpecs = [
      { y: oy + 3, w: 11, start: 18, len: 4 },
      { y: oy + 5, w: 11, start: 22, len: 4 },
      { y: oy + 7, w: 7, start: 26, len: 4 }
    ];

    for (let idx = 0; idx < lineSpecs.length; idx++) {
      const spec = lineSpecs[idx];
      let drawn = spec.w;
      if (t >= 16 && t < spec.start) drawn = 0;
      else if (t >= spec.start && t < spec.start + spec.len) {
        drawn = Math.ceil(((t - spec.start + 1) / spec.len) * spec.w);
      }
      for (let i = 0; i < spec.w; i++) {
        const lx = ox + 4 + i;
        if (i < drawn) {
          const isGlint = t >= 3 && t <= 11 && Math.abs(i - (t - 3) * 1.4) <= 1;
          ctx.fillStyle = isGlint ? PAL.W : (i === spec.w - 1 ? PAL.l : PAL.W);
        } else {
          ctx.fillStyle = PAL.c;
        }
        ctx.fillRect(lx, spec.y, 1, 1);
      }
    }

    if (t >= 3 && t <= 8) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(ox + 16, oy + 1, 1, 1);
    }

    return canvas;
  };
})();
return ui_comment_bubble_8bit;
},
function(){
const ui_check_circle_8bit = (() => {
  // 完了チェック丸 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#0e241b",
    d: "#0d6e47",
    m: "#1cb573",
    l: "#5de09f",
    H: "#baf7d4",
    W: "#ffffff"
  };

  const R = 8.6;
  const cx = 11.5, cy = 11.5;

  const checkPts = [
    [7, 12], [8, 13], [9, 14], [10, 15],
    [11, 14], [12, 13], [13, 12], [14, 11], [15, 10], [16, 9]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const bounce = (t >= 1 && t <= 4) ? -1 : 0;
    const sheen = Math.floor((t % 16) * 1.5) - 2;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - cx;
        const dy = y - (cy + bounce);
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > R + 0.7) continue;
        let col = "m";
        if (dist > R - 0.35) col = "K";
        else if (dist > R - 1.5 && dx + dy > 4) col = "d";
        else if (dx + dy < -6) col = "l";
        else if (dx + dy > 5) col = "d";
        else if (dist < R - 1.2 && dx + dy < -3.5) col = "l";

        if (dx <= -3 && dy <= -3 && dist < R - 1.3 && dist > R - 3.6) col = "H";
        if (col === "l" || col === "m") {
          const band = (x + y - 4) - sheen * 1.4;
          if (band >= 0 && band <= 1.2 && t >= 2 && t <= 16) col = "H";
        }
        ctx.fillStyle = PAL[col];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // frame=0 でくっきり完了チェックを表示し、後半にすっと描き直す
    let count = checkPts.length;
    if (t >= 18 && t <= 20) count = Math.max(0, 20 - t) * 2;
    else if (t === 21) count = 0;
    else if (t >= 22 && t <= 31) count = Math.min(checkPts.length, t - 21);

    for (let i = 0; i < count; i++) {
      const [px, py] = checkPts[i];
      ctx.fillStyle = PAL.d;
      ctx.fillRect(px, py + 2 + bounce, 1, 1);
      ctx.fillRect(px + 1, py + 1 + bounce, 1, 1);
    }
    for (let i = 0; i < count; i++) {
      const [px, py] = checkPts[i];
      ctx.fillStyle = PAL.W;
      ctx.fillRect(px, py + bounce, 1, 1);
      ctx.fillRect(px, py + 1 + bounce, 1, 1);
      if (i > 0 && i < count) {
        ctx.fillRect(px - 1, py + bounce, 1, 1);
      }
    }

    if (t >= 1 && t <= 6) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(19, 3, 1, 1);
      if (t >= 2 && t <= 4) {
        ctx.fillRect(18, 3, 1, 1);
        ctx.fillRect(20, 3, 1, 1);
        ctx.fillRect(19, 2, 1, 1);
        ctx.fillRect(19, 4, 1, 1);
      }
    }

    return canvas;
  };
})();
return ui_check_circle_8bit;
},
function(){
const ui_alert_triangle_8bit = (() => {
  // 注意三角マーク 12fps・24コマ
  const S = 24, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#1d150e",
    d: "#ba6e09",
    m: "#f2a911",
    y: "#ffda2e",
    H: "#fff6a3",
    W: "#ffffff",
    B: "#1a161d"
  };

  // 左右対称に中央揃えした感嘆符付きの警告三角
  const tri = [
    "........KK........",
    ".......KHHK.......",
    "......KHyyHK......",
    "......KyyyyK......",
    ".....KHyyyyHK.....",
    ".....KyyBByyK.....",
    "....KHyyBByydK....",
    "....KyyyBByydK....",
    "...KHyyyBByyddK...",
    "...KyyyyBByyddK...",
    "..KHyyyyyyyydddK..",
    "..KyyyyyBByydddK..",
    ".KHyyyyyBByyddddK.",
    ".KyyyyyyBByyddddK.",
    ".KyyyyyyyyymddddK.",
    "KddddddddddddddddK",
    ".KKKKKKKKKKKKKKKK."
  ];

  // 行ごとに18文字対称の正しい感嘆符位置に整形
  const cleanTri = tri.map((row, j) => {
    const arr = row.split("");
    if (j >= 5 && j <= 9) {
      for (let i = 0; i < arr.length; i++) if (arr[i] === "B") arr[i] = "y";
      arr[8] = "B";
      arr[9] = "B";
    }
    if (j === 12 || j === 13) {
      for (let i = 0; i < arr.length; i++) if (arr[i] === "B") arr[i] = "y";
      arr[8] = "B";
      arr[9] = "B";
    }
    if (j === 11) {
      for (let i = 0; i < arr.length; i++) if (arr[i] === "B") arr[i] = "y";
    }
    return arr.join("");
  });

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    let dx = 0;
    if (t === 3 || t === 5 || t === 15) dx = -1;
    else if (t === 4 || t === 6 || t === 16) dx = 1;
    const pulseBright = (t >= 3 && t <= 7) || (t >= 15 && t <= 18);
    const ox = 3 + dx;
    const oy = 4;

    for (let j = 0; j < cleanTri.length; j++) {
      const row = cleanTri[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (pulseBright && ch === "y" && j <= 13) ch = "H";
        if (pulseBright && ch === "H" && j <= 4) ch = "W";
        const x = ox + i, y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    if (pulseBright) {
      ctx.fillStyle = PAL.H;
      ctx.fillRect(ox + 2, oy + 2, 1, 1);
      ctx.fillRect(ox + 15, oy + 2, 1, 1);
      if (t === 4 || t === 5 || t === 16) {
        ctx.fillStyle = PAL.W;
        ctx.fillRect(ox + 1, oy + 1, 1, 1);
        ctx.fillRect(ox + 16, oy + 1, 1, 1);
      }
    }

    return canvas;
  };
})();
return ui_alert_triangle_8bit;
},
function(){
const ui_info_circle_8bit = (() => {
  // 案内インフォ丸 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#111b33",
    d: "#14499e",
    m: "#2c88ed",
    l: "#75d0ff",
    H: "#c9efff",
    W: "#ffffff"
  };

  const cx = 11.5, cy = 11.5, R = 8.6;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 青い丸バッジが穏やかに脈打つ波
    const waveR = (t / N) * 14 - 2;
    const dotLift = (t >= 12 && t <= 16) ? -1 : 0;
    const spark = t >= 12 && t <= 18;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > R + 0.7) continue;

        let col = "m";
        if (dist > R - 0.35) col = "K";
        else if (dist > R - 1.5 && dx + dy > 4) col = "d";
        else if (dx + dy < -6) col = "l";
        else if (dx + dy > 5) col = "d";
        else if (dist < R - 1.2 && dx + dy < -3.5) col = "l";

        // 左上カーブの艶
        if (dx <= -3 && dy <= -3 && dist < R - 1.3 && dist > R - 3.6) col = "H";

        // 中心から外へ広がる穏やかな光リング
        if (col === "m" && Math.abs(dist - waveR) < 0.9 && dist < R - 1.2) {
          col = "l";
        }

        ctx.fillStyle = PAL[col];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 白い案内マーク「i」の影（視認性向上）
    const fill = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };

    // 丸ドット（上）
    const dotY = 7 + dotLift;
    fill(11, dotY + 2, "d"); fill(12, dotY + 2, "d");
    fill(11, dotY, "W"); fill(12, dotY, "W");
    fill(11, dotY + 1, "W"); fill(12, dotY + 1, "W");

    // 縦棒＋セリフ（下）
    const stem = [
      [10, 11], [11, 11], [12, 11],
      [11, 12], [12, 12],
      [11, 13], [12, 13],
      [11, 14], [12, 14],
      [11, 15], [12, 15],
      [10, 16], [11, 16], [12, 16], [13, 16]
    ];
    for (const [sx, sy] of stem) fill(sx, sy + 1, "d");
    for (const [sx, sy] of stem) fill(sx, sy, "W");

    // 白い印の上で光がすっと瞬く
    if (spark) {
      fill(13, dotY - 1, "H");
      if (t >= 13 && t <= 16) fill(13, dotY, "W");
    }

    return canvas;
  };
})();
return ui_info_circle_8bit;
},
function(){
const ui_refresh_arrows_8bit = (() => {
  // 更新リロード矢印 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#141b30",
    d: "#154b9e",
    m: "#2c8af0",
    l: "#7ad5ff",
    W: "#ffffff"
  };

  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const fg = new Array(S * S).fill("");
    const grid = new Array(S * S).fill("");

    const rot = (t / N) * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    // 占有率80〜86%に収まるよう外径をやや引き締めて時計回りに回転
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.sqrt(dx * dx + dy * dy);
        const ang = Math.atan2(dy, dx);

        for (let arm = 0; arm < 2; arm++) {
          const base = rot + arm * Math.PI;
          const rel = normAngle(ang - base);

          const inArc = r >= 4.7 && r <= 7.0 && rel >= -1.95 && rel <= 0.12;
          const tip = rel > 0.05 && rel <= 0.62;
          const headHalf = tip ? (0.62 - rel) * 5.0 : 0;
          const inHead = tip && Math.abs(r - 5.85) <= headHalf;

          if (inArc || inHead) {
            let col = "m";
            if (rel > 0.25 && r < 6.0) col = "W";
            else if (r > 6.3 && dy < 2) col = "l";
            else if (dy > 2.2 || r < 5.2) col = "d";
            if (x < 12 && y < 12 && col === "m") col = "l";
            fg[y * S + x] = col;
          }
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fg[i]) continue;
        if (fg[i - 1] || fg[i + 1] || fg[i - S] || fg[i + S]) {
          grid[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (fg[i]) grid[i] = fg[i];

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ch = grid[y * S + x];
        if (!ch || !PAL[ch]) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return ui_refresh_arrows_8bit;
},
function(){
const ui_print_preview_8bit = (() => {
  // 印刷プリンター 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#171b29",
    W: "#ffffff",
    w: "#edf2f8",
    p: "#cfdbe8",
    s: "#b1c1d6",
    d: "#6e7f9c",
    a: "#252c40",
    B: "#338cf0",
    c: "#84d6ff",
    g: "#32d67a",
    y: "#ffd23f"
  };

  const body = [
    ".KKKKKKKKKKKKKKKK.",
    "KWWWWWWWWWWWWwwwwK",
    "KwwwwwwwwwwwwssgyK",
    "KsswwwwwwwwwwssssK",
    "KssKKKssssssKKKssK",
    "KssaaaaaaaaaaaassK",
    "KddaaaaaaaaaaaaddK",
    "Kddaa........aaddK",
    ".KKKK........KKKK."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    const fill = (x, y, c) => {
      if (x < 1 || x > S - 2 || y < 1 || y > S - 2) return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };

    const topShift = (t >= 2 && t <= 16) ? (t >= 9 ? 1 : 0) : 0;
    const topY = 3 + topShift;
    for (let x = 7; x <= 16; x++) fill(x, topY, "K");
    for (let y = topY + 1; y <= 7; y++) {
      fill(7, y, "K");
      for (let x = 8; x <= 15; x++) fill(x, y, y === topY + 1 ? "W" : "w");
      fill(16, y, "K");
    }

    const bx = 3, by = 7;
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (ch === "g") ch = (t % 8 < 4) ? "g" : "c";
        if (ch === "y") ch = (t % 16 < 8) ? "y" : "s";
        fill(bx + i, by + j, ch);
      }
    }

    // frame=0 でも印字されたシートがはっきり見え、伸び縮みループする
    const slide = t < 12 ? 3 + Math.min(2, Math.floor(t / 4)) : t < 20 ? 5 : t < 28 ? Math.max(2, 5 - Math.floor((t - 20) / 2)) : Math.min(3, 2 + Math.floor((t - 28) / 2));
    const sheetH = 2 + slide;
    const sheetTop = 14;
    for (let r = 0; r < sheetH; r++) {
      const y = sheetTop + r;
      if (y > 21) break;
      fill(7, y, "K");
      for (let x = 8; x <= 15; x++) {
        let col = (r === 0) ? "p" : "W";
        if (r === sheetH - 1) col = "K";
        fill(x, y, col);
      }
      fill(16, y, "K");
    }

    const lineRows = [15, 17, 19];
    for (let idx = 0; idx < lineRows.length; idx++) {
      const ly = lineRows[idx];
      if (ly < Math.min(sheetTop + sheetH - 1, 21)) {
        const w = idx === 2 ? 4 : 6;
        for (let i = 0; i < w; i++) {
          fill(9 + i, ly, idx === 0 && t % 12 < 3 ? "c" : "B");
        }
      }
    }

    return canvas;
  };
})();
return ui_print_preview_8bit;
},
function(){
const ui_camera_photo_8bit = (() => {
  // カメラ撮影アイコン 12fps・24コマ
  const S = 24, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#11131f",
    g: "#1c2338",
    d: "#273352",
    m: "#42537d",
    l: "#6e84b0",
    r: "#8fa4c7",
    R: "#e1ecfa",
    b: "#10326b",
    B: "#2a80e6",
    c: "#7dd6ff",
    W: "#ffffff",
    s: "#eb3b4b",
    Y: "#fff4b0"
  };

  const bigCam = [
    ".....KKKKKK.......",
    "....KllllllK......",
    "..KKKKKKKKKKKKKK..",
    ".KllllmmmmmmmmmmK.",
    "KmdddmmRRRRmmmWWmK",
    "KmdddKRrrrrKmmWWmK",
    "KmddKRrWccBRKmmmgK",
    "KmddKRrBBbBRKmmmgK",
    "KmddKRrbbbbRKmmmgK",
    "KmddKRRrrrrRKmmmgK",
    "KggggKRRRRRKKggggK",
    "KgggggKKKKKKgggggK",
    ".KKKKKKKKKKKKKKKK."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const fill = (x, y, c) => {
      if (x < 1 || x > S - 2 || y < 1 || y > S - 2) return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };

    const flash = t >= 8 && t <= 11;
    const press = t >= 6 && t <= 9 ? 1 : 0;
    const ox = 3, oy = 6;

    const sy = 7 + press;
    fill(5, sy - 1, "K"); fill(6, sy - 1, "K");
    fill(5, sy, "s"); fill(6, sy, "s");

    for (let j = 0; j < bigCam.length; j++) {
      const row = bigCam[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (j === 6 && i === 7 && (t === 9 || t === 10)) ch = "W";
        if (j === 7 && i === 8 && (t === 9 || t === 10)) ch = "c";
        if (j === 8 && i === 9 && (t >= 18 && t <= 20)) ch = "c";
        fill(ox + i, oy + j, ch);
      }
    }

    if (flash) {
      fill(ox + 14, oy + 4, "W");
      fill(ox + 15, oy + 4, "W");
      fill(ox + 14, oy + 5, "W");
      fill(ox + 15, oy + 5, "W");
      if (t === 8 || t === 9) {
        fill(ox + 14, oy + 2, "Y");
        fill(ox + 15, oy + 2, "W");
        fill(ox + 14, oy + 3, "W");
        fill(ox + 15, oy + 3, "W");
        fill(ox + 17, oy + 4, "W");
        fill(ox + 17, oy + 5, "Y");
        fill(ox + 12, oy + 4, "Y");
      } else {
        fill(ox + 14, oy + 3, "Y");
        fill(ox + 16, oy + 4, "Y");
      }
    }

    if (t >= 16 && t <= 21) {
      fill(ox + 5 + (t - 16), oy + 3, "W");
    }

    return canvas;
  };
})();
return ui_camera_photo_8bit;
}
]);
