window.pixelBatch("9821-8bit",[
function(){
const fx_coin_shower_8bit = (() => {
  // 降り注ぐ金貨　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const pal = { Y: "#ffe04a", H: "#fff8c0", y: "#ffbe1c", o: "#d9740c" };
    const EDGE = "#4a2008";
    // 正面 → 斜め → 真横 → 斜め の順に回転
    const front = [0, ["..YY..", ".YHHo.", "YHooyo", "YHoyyo", ".yyyo.", "..oo.."]];
    const poses = [
      front, front,
      [1, [".YY.", "YHyo", "YHoo", "YHoo", "Yyyo", ".oo."]],
      [2, ["Ho", "Yo", "Yo", "Yo", "yo", "yo"]],
      [1, [".YY.", "yHYo", "ooHo", "ooHo", "yyYo", ".oo."]]
    ];
    [[2, 0, 0], [2, 12, 2], [9, 19, 1], [15, 6, 3], [15, 18, 0]].forEach(([x, ph, spin]) => {
      const t = (f + ph) % 24;
      const y = 2 + Math.floor(t * 13 / 23);
      if (t >= 21) {
        // 着地のきらめき
        const r = t === 22 ? 2 : 1;
        part(() => {
          for (let i = -r; i <= r; i++) { px(x + 3 + i, y + 3, "#ffe04a"); px(x + 3, y + 3 + i, "#ffe04a"); }
          px(x + 3, y + 3, "#ffffff");
        }, EDGE);
        return;
      }
      const [dx, rows] = poses[(Math.floor(f * 5 / 12) + spin) % 5];
      part(() => art(x + dx, y, rows, pal), EDGE);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_coin_shower_8bit;
},
function(){
const fx_star_burst_yellow_8bit = (() => {
  // 黄色い星弾け　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const pal = { Y: "#ffd426", H: "#fff8b8", o: "#f28e10" };
    const EDGE = "#5c2a08";
    const mid = [
      ["..Y..", "YYHYY", ".YHo.", ".YoY.", ".o.o."],
      ["...Y.", "YYHY.", ".YHYY", ".YYo.", ".o.o."],
      [".Y.Y.", ".YHY.", "YYHYo", ".YYo.", "..o.."]
    ];
    const big = ["....Y....", "...YHY...", "...YHY...", "YYYHHHYYY", ".YHHHHYo.", "..YHHYo..", "..YYYYY..", ".YYo.oYY.", ".oo...oo."];
    const core = ["...Y...", "..YHY..", "YYHHHYY", ".YHHHo.", "..YYY..", ".YYoYY.", ".o...o."];
    const t = (f + 13) % 24, u = t / 23;
    // 弾けたあとに残る小さな火花
    if (t >= 8) {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI * 0.3 + i * Math.PI * 0.4, r = 5 + (t - 8) * 0.25;
        px(11 + Math.cos(a) * r, 11 + Math.sin(a) * r, t % 4 < 2 ? "#f28e10" : "#c85c08");
      }
    }
    // 回りながら外へ広がる星
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 0.4, r = 4 + 3.8 * u * (2 - u);
      const x = Math.round(11 + Math.cos(a) * r), y = Math.round(11 + Math.sin(a) * r);
      part(() => {
        if (t < 20) art(x - 2, y - 2, mid[(Math.floor(f / 4) + i) % 3], pal);
        else art(x - 1, y - 1, [".Y.", "YHY", ".o."], pal);
      }, EDGE);
    }
    // 中心の星。弾ける瞬間だけ大きく白く光る
    part(() => {
      if (t < 5) art(7, 7, big, { Y: "#fff06a", H: "#ffffff", o: "#ffc21c" });
      else art(8, 8, core, pal);
    }, EDGE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_star_burst_yellow_8bit;
},
function(){
const fx_sleep_bubble_8bit = (() => {
  // ふくらむ鼻ちょうちん　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const EDGE = "#14305c";
    const w = (1 - Math.cos(f / N * Math.PI * 2)) / 2;
    const r = 4.2 + 2 * Math.pow(w, 0.8);
    const cx = 2.6 + r, cy = 19.6 - r;
    part(() => {
      ell(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (Math.hypot(dx, dy) > r * 0.68 && dx + dy > 1) return "#52aef0";
        if (Math.hypot(dx + r * 0.3, dy + r * 0.3) < r * 0.52) return "#d6f5ff";
        return "#9cdbff";
      });
      const hx = Math.round(cx - r * 0.52), hy = Math.round(cy - r * 0.52);
      rect(hx, hy, 2, 2, "#ffffff");
      px(hx, hy + 3, "#ffffff");
      px(Math.round(cx + r * 0.45), Math.round(cy + r * 0.45), "#d6f5ff");
      // 鼻先につながる尾
      rect(3, 19, 3, 1, "#9cdbff");
      px(3, 20, "#52aef0");
    }, EDGE);
    // ふわふわ浮かぶ Z
    const Z = { Z: "#6446d4", z: "#4a2ea8" };
    if (f < 34 || f >= 40) {
      part(() => art(14, 10 - (Math.floor(f / 8) % 2), ["ZZZZ", "..Z.", ".z..", "zzzz"], Z), "");
    }
    if (f < 42) {
      part(() => art(16, 3 - (Math.floor(f / 8) % 2), ["ZZZZZ", "...Z.", "..Z..", ".z...", "zzzzz"], Z), "");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_sleep_bubble_8bit;
},
function(){
const fx_dizzy_stars_8bit = (() => {
  // 気絶の回転星　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const pal = { Y: "#ffd426", H: "#fff8b8", o: "#f28e10" };
    const EDGE = "#5c2a08";
    const big = ["...Y...", "..YHY..", "YYHHYYY", ".YHHYo.", "..YYY..", ".YYoYY.", ".o...o."];
    const mid = ["..Y..", "YYHYY", ".YHo.", ".YoY.", ".o.o."];
    // 白い楕円の軌道（1ドット幅）
    part(() => {
      const inside = (x, y) => ((x - 11) / 8.6) ** 2 + ((y - 12) / 4.6) ** 2 <= 1;
      for (let y = 7; y <= 17; y++) {
        for (let x = 2; x <= 20; x++) {
          if (inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1))) px(x, y, "#ffffff");
        }
      }
    }, "#4a4494");
    // 奥の星は小さく、手前の星は大きく
    [0, 1, 2].map(k => (f / N + k / 3) * Math.PI * 2 + 0.52)
      .sort((a, b) => Math.sin(a) - Math.sin(b))
      .forEach(a => {
        const rows = Math.sin(a) > 0.4 ? big : mid, h = (rows.length - 1) / 2;
        part(() => art(Math.round(11 + 6 * Math.cos(a)) - h, Math.round(12 + 4.6 * Math.sin(a)) - h, rows, pal), EDGE);
      });
    // 頭上のくらくら火花
    [[3, 4, 0], [19, 5, 12], [11, 3, 24]].forEach(([x, y, ph]) => {
      const t = (f + ph) % 36;
      if (t >= 16) return;
      part(() => {
        px(x, y, "#ffffff");
        if (t >= 3 && t < 13) { px(x - 1, y, "#b9a4ff"); px(x + 1, y, "#b9a4ff"); px(x, y - 1, "#b9a4ff"); px(x, y + 1, "#b9a4ff"); }
      }, "#33307a");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_dizzy_stars_8bit;
},
function(){
const fx_water_rings_8bit = (() => {
  // 広がる水面波紋　12fps・24コマ
  const S = 24, N = 24;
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
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const EDGE = "#102c60";
    // 1ドットの輪と、下側の濃い影で水面の段差を表す
    const t = (f + 17) % 24;
    const ring = u => {
      const rx = 2.6 + u * 6.6, ry = 1.5 + u * 4.2;
      const inside = (x, y) => ((x - 11) / (rx + 0.3)) ** 2 + ((y - 14.5) / (ry + 0.3)) ** 2 <= 1;
      const dots = [];
      for (let y = 8; y <= 20; y++) {
        for (let x = 2; x <= 20; x++) {
          if (!inside(x, y) || (inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1))) continue;
          // 消え際は途切れ途切れになる
          if (u > 0.9 && (x + y) % 4 === 0) continue;
          dots.push([x, y]);
        }
      }
      for (const [x, y] of dots) px(x, y + 1, EDGE);
      for (const [x, y] of dots) px(x, y, y < 13 ? "#6cd0ff" : y > 16 ? "#1c7cdc" : "#30a8f0");
      for (const [x, y] of dots) if (y < 15 && x < 9) px(x, y, "#ffffff");
    };
    const a = t / 24, b = ((t + 12) % 24) / 24;
    ring(Math.max(a, b));
    ring(Math.min(a, b));
    const pal = { A: "#8edcff", H: "#ffffff", B: "#2c94e8" };
    if (t < 10) {
      // 着水の水柱と跳ねるしぶき
      const h = [3, 5, 6, 7, 6, 5, 4, 3, 2, 1][t];
      part(() => {
        rect(10, 14 - h, 3, h + 1, "#8edcff");
        rect(10, 14 - h, 1, h, "#ffffff");
        rect(12, 15 - h, 1, h, "#2c94e8");
      }, EDGE);
      const dy = Math.round(12 - t * 1.6 + t * t * 0.14);
      for (const s of [-1, 1]) part(() => px(11 + s * Math.round(2.5 + t * 0.6), dy, "#e4fbff"), EDGE);
      if (t >= 2 && t < 8) part(() => rect(11, 12 - h - (t >> 1), 1, 2, "#e4fbff"), EDGE);
    } else if (t < 14) {
      part(() => rect(10, 13, 3, 2, "#e4fbff"), EDGE);
    } else {
      // 落ちてくる水滴
      const y = 2 + Math.floor((t - 14) * 0.9);
      part(() => art(10, y, [".H.", ".A.", "HAA", "AAB", ".B."], pal), EDGE);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_water_rings_8bit;
},
function(){
const fx_cherry_petals_8bit = (() => {
  // 舞い散る桜吹雪　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const pal = { P: "#ffb2cf", H: "#ffeef6", p: "#f46c9e", D: "#e8588e" };
    const EDGE = "#6e1a44";
    // 表 → 斜め → 横向き → 裏返し
    const poses = [
      [".P.P.", "PHPPP", "PHHPp", ".PPp.", "..p.."],
      ["..PP.", ".PHPp", "PHHPP", "PPPp.", "pp..."],
      [".....", ".PPP.", "PHHPp", ".ppp.", "....."],
      ["..D..", ".DPD.", "DPPPD", "DDPDD", ".D.D."]
    ];
    const wrap = a => ((a % 15) + 15) % 15;
    [[0, 0], [3, 6], [6, 12], [9, 3], [12, 9]].forEach(([x0, y0], i) => {
      const d = f * 15 / N;
      const x = Math.floor(wrap(x0 + d)), y = Math.floor(wrap(y0 + d));
      const sway = Math.round(Math.sin(f / 12 * Math.PI + i * 1.3) * 0.7);
      const yy = Math.max(0, Math.min(14, y + sway));
      part(() => {
        // 端では小さくして出入りをなめらかに
        if (x < 1 || x > 13 || y < 1 || y > 13) art(3 + x, 3 + yy, [".PP", "PHp", "pp."], pal);
        else art(2 + x, 2 + yy, poses[(Math.floor(f / 6) + i) % 4], pal);
      }, EDGE);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fx_cherry_petals_8bit;
},
function(){
const bld_red_roof_house_8bit = (() => {
  // 赤い屋根の小さな家　12fps・48コマ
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
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    // 煙突の白い煙
    for (const ph of [24, 0]) {
      const u = ((f + ph) % 48) / 48;
      const x = 15 + Math.floor(u * 4), y = 4 - Math.floor(u * 3);
      part(() => {
        if (u < 0.3) rect(x, y, 2, 2, "#ffffff");
        else { rect(x, y, 3, 2, "#ffffff"); px(x + 2, y + 1, "#d4d8f0"); }
      }, "#625c86");
    }
    part(() => {
      rect(15, 7, 3, 5, "#b8603c");
      rect(15, 7, 1, 5, "#dc8a58");
      rect(15, 6, 3, 1, "#e8e4f2");
    });
    part(() => {
      rect(4, 13, 15, 8, "#fffaf2");
      rect(17, 13, 2, 8, "#d6d0e8");
      rect(4, 13, 15, 1, "#c8c0dc");
    });
    part(() => {
      spans(6, [[10, 12], [9, 13], [7, 15], [6, 16], [5, 17], [3, 19], [2, 20]], (x, y, a, b) =>
        y === 12 ? "#a81a32" : x < a + 2 ? "#ff8062" : x > b - 2 ? "#b82036" : (x + y * 2) % 5 === 0 && y % 2 === 0 ? "#c8283a" : "#ea3a3e");
    });
    // 丸窓
    part(() => {
      art(6, 15, [".FFF.", "FCCCF", "FCCCF", "FcccF", ".FFF."], { F: "#a8642e", C: "#a8e4ff", c: "#54a8e8" });
      const s = Math.floor(f / 6) % 8;
      if (s < 3) { px(7 + s, 16, "#ffffff"); px(7 + Math.max(0, s - 1), 17, "#ffffff"); }
    }, "#4a2414");
    // 青いドア
    part(() => {
      art(12, 14, [".LLL.", "LLddd", "LddDd", "LddDd", "LdddY", "LddDd", "LddDd"], { L: "#78b8ff", d: "#3a80e4", D: "#2458b0", Y: "#ffe04a" });
    }, "#142454");
    // 植え込みと花
    const sw = f % 24 < 12 ? 0 : 1;
    for (const x of [2, 18]) {
      part(() => {
        art(x, 18, [".G.", "GLg", "ggg"], { G: "#52b848", L: "#9ce060", g: "#2c7c3c" });
        px(x + sw, 18, x < 10 ? "#ffe04a" : "#ff86b4");
      }, "#14381e");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_red_roof_house_8bit;
},
function(){
const bld_blue_roof_house_8bit = (() => {
  // 青い屋根の小さな家　12fps・48コマ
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
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    part(() => {
      rect(3, 12, 17, 9, "#fff0c8");
      rect(18, 12, 2, 9, "#e8cc94");
      rect(3, 12, 17, 1, "#d4b480");
    });
    part(() => {
      spans(5, [[7, 15], [6, 16], [5, 17], [4, 18], [3, 19], [2, 20], [2, 20]], (x, y, a, b) =>
        y === 11 ? "#1e4492" : x < a + 2 ? "#8cd0ff" : x > b - 2 ? "#2456b0" : y % 2 ? "#3c84e4" : "#4e9cf4");
    });
    // 切妻の小窓
    const lamp = f % 24 < 12 ? "#ffd040" : "#ffe880";
    part(() => {
      art(8, 2, ["...L...", "..LLd..", ".LLwdd.", "LLwwwdd", ".wyyyw.", ".wyyyw.", ".wwwww."], { L: "#8cd0ff", d: "#2456b0", w: "#fff6dc", y: lamp });
    });
    // 灯りがやさしくまたたく窓と花箱
    const glow = ["#ffd040", "#ffdc5c", "#ffe880", "#ffdc5c"][Math.floor(f / 6) % 4];
    const sw = f % 16 < 8 ? 0 : 1;
    for (const x of [5, 15]) {
      part(() => {
        rect(x, 13, 3, 3, glow);
        px(x, 13, "#fffbe0");
      }, "#6a3418");
      part(() => {
        rect(x - 1, 18, 5, 1, "#b86c38");
        for (let i = 0; i < 5; i++) px(x - 1 + i, 17, (i + sw) % 2 ? "#52b848" : i < 2 ? "#ff4c74" : "#ff78c0");
      }, "#4a2414");
    }
    // 扉
    part(() => {
      art(10, 14, [".w.", "wWd", "wWd", "wWd", "wWY", "wWd", "wWd"], { w: "#d89450", W: "#b46c34", d: "#8a4a24", Y: "#ffe04a" });
    }, "#4a2414");
    // 屋根で休むカモメ
    const b = f % 24 < 4 ? -1 : 0;
    part(() => {
      art(15, 4 + b, ["..WW.", "..WkO", "sWWW.", ".sss."], { W: "#ffffff", s: "#c0c4e0", k: "#251728", O: "#ff9a20" });
    }, "#3a3458");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_blue_roof_house_8bit;
},
function(){
const bld_wooden_windmill_8bit = (() => {
  // 木造の水車小屋　12fps・48コマ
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
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    part(() => {
      rect(3, 10, 10, 10, "#c07c40");
      for (const x of [5, 8, 11]) rect(x, 10, 1, 10, "#94582c");
      rect(3, 11, 10, 1, "#6e3a1e");
    });
    part(() => {
      rect(5, 13, 3, 4, "#ffd850");
      rect(5, 13, 3, 1, "#fff2a0");
      rect(6, 13, 1, 4, "#a8642c");
    }, "#4a2414");
    part(() => {
      spans(3, [[7, 7], [6, 8], [5, 9], [4, 10], [3, 11], [2, 12], [2, 13], [2, 13]], (x, y, a, b) =>
        y === 10 ? "#276430" : x < a + 2 ? "#a4dc58" : x > b - 2 ? "#347c34" : y % 2 ? "#58a83c" : "#6cc048");
    });
    // 回り続ける水車
    const cx = 15, cy = 13, a0 = f * Math.PI / N;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = a0 + k * Math.PI / 4;
        px(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 5.2, "#e0a458");
        px(cx + Math.cos(a) * 4.6, cy + Math.sin(a) * 4.6, "#b87a3c");
      }
      ell(cx, cy, 4.2, 4.2, (x, y) => {
        if (Math.hypot(x - cx, y - cy) < 2.9) return "#5a2e1c";
        return x - cx + y - cy < -3 ? "#f0bc70" : x - cx + y - cy > 3 ? "#94582c" : "#c88844";
      });
      for (let k = 0; k < 4; k++) {
        const a = a0 + k * Math.PI / 2;
        for (let r = 1; r <= 3; r++) px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#e8ac60");
      }
      rect(cx - 1, cy - 1, 3, 3, "#7a4424");
      px(cx, cy, "#ffd488");
    });
    // 水の流れ
    part(() => {
      rect(2, 18, 19, 3, "#3ca4ec");
      rect(2, 20, 19, 1, "#2474cc");
      for (let x = 2; x <= 20; x++) {
        const p = (x + 48 - Math.floor(f / 2)) % 6;
        if (p < 3) px(x, 18, "#c8f2ff");
        if (p === 4) px(x, 19, "#8cdcff");
      }
    }, "#102c60");
    // しぶき
    for (const [x, dir, ph] of [[11, -1, 0], [19, 1, 4], [18, 1, 10]]) {
      const t = (f + ph) % 12;
      if (t < 7) part(() => px(x + dir * (t >> 2), 17 - [0, 1, 2, 2, 2, 1, 0][t], "#f0fcff"), "#102c60");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_wooden_windmill_8bit;
},
function(){
const bld_stone_castle_mini_8bit = (() => {
  // 白いお城　12fps・24コマ
  const S = 24, N = 24;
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
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const stone = (x, y, w, h) => {
      rect(x, y, w, h, "#f6f4fc");
      rect(x + w - 2, y, 2, h, "#c8c4e0");
      for (let j = 2; j < h; j += 3) for (let i = (j % 2); i < w - 2; i += 3) px(x + i, y + j, "#d8d4ec");
    };
    const roof = (y, list) => spans(y, list, (x, j, a, b) =>
      j === y + list.length - 1 ? "#2450a8" : x < (a + b) / 2 ? "#78bcff" : x > (a + b) / 2 ? "#3068cc" : "#4c90ec");
    // はためく赤い小旗と竿
    const flag = (x, y, ph) => {
      part(() => {
        rect(x, y, 1, 4, "#e8b440");
        for (let i = 1; i <= 3; i++) {
          const d = Math.round(Math.sin(f / 12 * Math.PI * 2 - i * 1.4 + ph) * 0.5 + 0.5);
          px(x + i, y + d, "#ff4450");
          if (i < 3) px(x + i, y + d + 1, "#c82038");
        }
      });
    };
    flag(5, 4, 0);
    flag(17, 4, 2);
    flag(11, 2, 4);
    for (const x of [3, 15]) {
      part(() => stone(x, 11, 5, 10));
      part(() => roof(7, [[x + 2, x + 2], [x + 1, x + 3], [x, x + 4], [x - 1, x + 5]]));
      part(() => rect(x + 2, 13, 1, 3, f % 24 < 12 ? "#68b8f8" : "#ffe468"), "#5c588c");
    }
    part(() => {
      stone(8, 9, 7, 12);
      for (const x of [8, 11, 14]) px(x, 13, "#c8c4e0");
      rect(8, 14, 7, 1, "#aca6cc");
    });
    part(() => roof(4, [[11, 11], [10, 12], [9, 13], [8, 14], [7, 15]]));
    part(() => {
      rect(10, 10, 3, 3, "#68b8f8");
      rect(11, 10, 1, 3, "#f6f4fc");
      px(10, 10, "#d8f4ff");
    }, "#46427a");
    // 城門
    part(() => {
      art(9, 15, [".www.", "wWWWd", "wWdWd", "wWdYd", "wWdWd", "wWdWd"], { w: "#e09c54", W: "#b06c34", d: "#82481f", Y: "#ffe04a" });
    }, "#3c2018");
    // 屋根のきらめき
    const s = f % 24;
    if (s < 8) {
      const x = [10, 4, 16][Math.floor(f / 8) % 3], y = x === 10 ? 7 : 9;
      px(x, y, "#ffffff");
      if (s > 2 && s < 6) { px(x + 1, y, "#d8f0ff"); px(x, y - 1, "#d8f0ff"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_stone_castle_mini_8bit;
}
]);
