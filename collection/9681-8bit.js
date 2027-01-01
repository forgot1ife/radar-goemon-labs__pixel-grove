window.pixelBatch("9681-8bit",[
function(){
const play_billiard_8ball_8bit = (() => {
  // ビリヤードの黒球　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function scene(f) {
    const a = f / N * TAU, roll = Math.sin(a), dx = Math.round(roll);
    const cx = 11.5 + dx, cy = 11.5, r = 8.4;
    // 床の影
    for (let x = 7; x <= 16; x++) px(x + dx, 21, x < 9 || x > 14 ? "#b3adc6" : "#8d86a6");
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / r, lit = Math.hypot(u + 0.4, v + 0.45), d = Math.hypot(u, v);
        if (d > 0.7 && u + v > 0.55 && d < 0.94) return "#8676c4";
        return lit < 0.55 ? "#5c4f88" : lit < 1.15 ? "#382b55" : "#231935";
      });
      // 転がりに合わせて白丸が横へ回り込む
      const wx = cx + 0.8 + roll * 3.2, wy = cy - 0.3, rx = 3.5 - Math.abs(roll) * 0.9;
      oval(wx, wy, rx, 3.5, (x, y) => (x - wx) + (y - wy) > 2.2 ? "#cdc6ea" : "#ffffff");
      const hx = Math.round(cx - 4.5 - roll), hy = cy - 4.5;
      px(hx, hy, "#ffffff"); px(hx + 1, hy - 1, "#ffffff"); px(hx - 1, hy + 1.6, "#d9d2ff"); px(hx + 1, hy, "#b9aef0");
    });
    spark(20, 4, twinkle(f, 6), "#ffb820");
    spark(3, 17, twinkle(f, 30), "#8fa8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return play_billiard_8ball_8bit;
},
function(){
const play_pinball_bumper_8bit = (() => {
  // ピンボールバンパー　12fps・36コマ
  const S = 24, N = 36, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }

  function scene(f) {
    const hit = f >= 10 && f < 16;
    // 銀玉：近づく→当たる→弾かれる
    const p = f < 10 ? f / 10 : f < 13 ? 1 : f < 24 ? 1 - (f - 13) / 11 : 0;
    const bx = Math.round(18 - 4 * p), by = Math.round(4 + 4 * p * p) + (f >= 28 && f < 34 ? 1 : 0);
    const push = f >= 10 && f < 13 ? 1 : 0;
    part(() => oval(10.5, 16.5, 8.4, 3.8, (x, y) => y < 17 ? "#d6def2" : y < 19 ? "#94a2c8" : "#66739c"));
    part(() => {
      box(4, 11 + push, 17, 15, (x) => x < 7 ? "#ff6a5c" : x > 14 ? "#a8162e" : "#e32c3c");
      oval(10.5, 15, 6.6, 2.6, (x) => x > 14 ? "#a8162e" : "#e32c3c");
    });
    // 胴の電球が交互に点滅
    [5, 8, 11, 14].forEach((x, i) => {
      const on = hit || (Math.floor(f / 6) + i) % 2 === 0;
      px(x + (i > 1 ? 1 : 0), 15 + (i === 1 || i === 2 ? 1 : 0), on ? "#fff27a" : "#c8781c");
    });
    part(() => {
      const y = 11 + push;
      oval(10.5, y, 7.6, 3.9, (x, yy) => hit ? "#ff8a5c" : yy < y - 1 ? "#ff6258" : "#e32c3c");
      oval(10.5, y - 0.3, 5.2, 2.5, (x, yy) => hit ? "#fff6b0" : yy > y ? "#f29a10" : "#ffd52a");
      const c = hit ? "#ffffff" : "#fffbe0";
      box(10, y - 2, 11, y + 1, c); box(8, y - 1, 13, y - 1, c); px(9, y + 1, c); px(12, y + 1, c);
    });
    part(() => art(bx - 2, by - 2, [".aaa.", "aWWab", "aWaab", "aaabb", ".bbb."], { a: "#c3d0e8", W: "#ffffff", b: "#7887ae" }));
    if (hit) {
      const s = f - 10 < 3 ? 0 : 1;
      [[3, 8, -1, -1], [10, 5, 0, -1], [19, 11, 1, -1], [2, 12, -1, 0]].forEach(([x, y, vx, vy]) => {
        px(x + vx * s, y + vy * s, "#ff9d00"); px(x + vx * (s - 1), y + vy * (s - 1), "#ffd52a");
      });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return play_pinball_bumper_8bit;
},
function(){
const play_gachapon_capsule_8bit = (() => {
  // カプセルトイ玉　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const STAR = ["...o...", "..oYo..", "ooYYYoo", "oYWYYYo", ".oYYYo.", ".oYoYo.", ".oo.oo."];
  function scene(f) {
    const a = f / N * TAU, tilt = Math.sin(a) * 0.36, dx = Math.round(Math.sin(a) * 1.2);
    const cx = 11.5 + dx, cy = 11.5, r = 8.2, co = Math.cos(tilt), si = Math.sin(tilt);
    const glow = f >= 8 && f < 24;
    for (let x = 7; x <= 16; x++) px(x + dx, 21, "#a59cbc");
    part(() => oval(cx, cy, r, r, (x, y) => {
      const u = x - cx, v = y - cy, lu = u * co + v * si, lv = v * co - u * si;
      if (lv < -0.3) {
        if (lv > -2.4 && Math.abs(lu) < 6.2) return "#f5c4e8";
        return Math.hypot(u, v) > 6.8 ? "#8ccdee" : "#d2f2ff";
      }
      if (lv < 0.8) return "#a3155c";
      if (lv < 1.9) return "#ff9cc8";
      return lu + lv > 7.4 ? "#c92270" : lu < -3.5 && lv < 5 ? "#ff7ab4" : "#f84392";
    }));
    // 中の星は傾きに合わせて揺れる
    const sx = Math.round(cx + 3.4 * si - 3), sy = Math.round(cy - 3.4 * co - 3);
    art(sx, sy, STAR, { o: "#b86400", Y: glow ? "#ffee4a" : "#ffc81e", W: "#ffffff" });
    px(cx - 5.6, cy - 2.6, "#ffffff"); px(cx - 5.4, cy - 3.6, "#ffffff"); px(cx - 4.4, cy - 4.8, "#ffffff"); px(cx - 3.4, cy - 5.6, "#ffffff");
    px(cx - 4.5, cy + 4.5, "#ffc4dd"); px(cx - 3.5, cy + 5.5, "#ffc4dd");
    spark(3, 4, twinkle(f, 9), "#ffb400");
    spark(20, 4, twinkle(f, 16), "#ffb400");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return play_gachapon_capsule_8bit;
},
function(){
const play_confetti_popper_8bit = (() => {
  // パーティーくす玉　12fps・36コマ
  const S = 24, N = 36, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }

  const BITS = [
    [4, 5, 0, "#ff4f93", "#b81c62", 1], [9, 3, 14, "#ffc81e", "#d07800", 0], [14, 3, 27, "#22b8f0", "#1266b8", 1],
    [19, 5, 7, "#46c84a", "#1d7c34", 0], [20, 10, 21, "#9a62f4", "#5a2cb0", 1], [19, 15, 32, "#ffc81e", "#d07800", 0],
    [3, 6, 18, "#22b8f0", "#1266b8", 0], [16, 8, 11, "#ff4f93", "#b81c62", 0],
    [12, 7, 3, "#46c84a", "#1d7c34", 0], [18, 17, 16, "#ff4f93", "#b81c62", 1]
  ];
  const RIBBONS = [[7, 3, "#ff4f93", "#b81c62"], [17, 4, "#22b8f0", "#1266b8"], [20, 13, "#46c84a", "#1d7c34"]];
  function scene(f) {
    const kick = f % 18 < 3 ? 1 : 0;
    RIBBONS.forEach(([ex, ey, c, d], k) => {
      const vx = ex - 11, vy = ey - 12, len = Math.hypot(vx, vy);
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, w = Math.sin(t * 9 - f / N * TAU * 3 + k * 2) * 1.1 * t;
        px(11 + vx * t - vy / len * w, 12 + vy * t + vx / len * w, i % 4 < 2 ? c : d);
      }
    });
    BITS.forEach(([ex, ey, phase, c, d, star]) => {
      const t = ((f + phase) % N) / N, e = 1 - (1 - t) * (1 - t);
      const x = Math.round(11 + (ex - 11) * e), y = Math.round(12 + (ey - 12) * e + t * t);
      if (star) { px(x, y, "#ffffff"); px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, d); }
      else { px(x, y, c); px(x + 1, y, c); px(x, y + 1, d); px(x + 1, y + 1, d); }
    });
    // 円錐と金の口（発射の瞬間は少し反動）
    part(() => art(2, 9 + kick, [
      "...GG.......",
      "...GmGG.....",
      "..HGmmmGG...",
      "..HRGmmmG...",
      "..HRRGmmmG..",
      ".HHYRRGmmG..",
      ".HYYYRRGmG..",
      ".YYYYYRRGG..",
      "HRYYYDD.....",
      "HRRDD.......",
      "HRD.........",
      "DD.........."
    ], { G: "#ffc81e", m: "#7c1434", H: "#ff7a68", R: "#e32c3c", Y: "#ffd52a", D: "#a8162e" }));
    px(6, 11 + kick, "#fff6b0"); px(5, 10 + kick, "#fff6b0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return play_confetti_popper_8bit;
},
function(){
const med_hospital_bed_8bit = (() => {
  // 病院の白いベッド　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const METAL = { L: "#eef2fc", m: "#a8b6d6", d: "#6d7aa4" };
  const SOFT = "#6974a4";
  function scene(f) {
    // 頭側の柵・足側の柵・横の手すり
    part(() => art(3, 6, ["LLm", "Lmd", "L.m", "L.m", "Lmm", "L.m", "L.m", "Lmm", "Lm.", "Lm.", "Lm.", "Lm.", "md."], METAL));
    part(() => {
      box(12, 7, 18, 7, "#eef2fc");
      box(13, 8, 13, 12, "#a8b6d6"); box(17, 8, 17, 12, "#a8b6d6");
    });
    part(() => art(19, 9, ["Lm", "Lm", "Lm", "Lm", "Lm", "Lm", "Lm", "Lm", "Lm", "md"], METAL));
    part(() => box(5, 16, 18, 17, (x, y) => y === 16 ? "#c4cfe8" : "#7b88b2"));
    // 敷き布団と枕はひと続きの形にする
    part(() => {
      box(5, 13, 18, 15, (x, y) => y === 15 ? "#bac6e2" : "#ffffff");
      art(5, 9, [".cccc.", "cWWccc", "cWcccb", "cccbbb", ".bbbb."], { W: "#ffffff", c: "#b4e6ff", b: "#62b4e8" });
    });
    // 掛け布団はゆっくり波打つ
    part(() => {
      for (let x = 11; x <= 18; x++) {
        const top = 11 + Math.round(Math.sin(x * 0.8 - f / N * TAU * 2) * 0.6);
        for (let y = top; y <= 16; y++) {
          const c = x <= 12 ? (y > 14 ? "#cdd8f0" : "#ffffff")
            : y === top ? "#a6dcff" : y >= 15 ? "#2f74c8" : (x + y) % 4 === 0 ? "#8accfc" : "#4ea4ee";
          px(x, y, c);
        }
      }
    }, SOFT);
    // 脚とキャスター
    [4, 19].forEach(x => {
      part(() => px(x, 19, "#a8b6d6"));
      part(() => art(x - 1, 19, [".g.", "gLg", ".g."], { g: "#4a4466", L: "#d4dcf0" }));
    });
    // 安心の小さなハートと光
    const lift = f % 24 < 12 ? 0 : 1;
    part(() => art(8, 3 + lift, [".h.h.", "hwhhh", ".hhh.", "..h.."], { h: "#ff5c8a", w: "#ffd0dc" }));
    spark(17, 4, twinkle(f, 4), "#ffb820");
    spark(15, 3, twinkle(f, 28), "#2fc884");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return med_hospital_bed_8bit;
},
function(){
const med_tablet_sheet_8bit = (() => {
  // 錠剤のアルミシート　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const PILL = [".WW.", "WWWw", "WWww", ".wv."], INK = { W: "#ffffff", w: "#dde3f2", v: "#b4bdd8" };
  function scene(f) {
    // 右上の一粒が飛び出して、また戻る
    const k = f < 16 ? 1 : f < 22 ? 1 - (f - 16) / 6 : f < 34 ? 0 : f < 40 ? (f - 34) / 6 : 1;
    const sweep = (f % 24) * 2;
    part(() => {
      box(4, 3, 18, 20, (x, y) => {
        if ((x === 4 || x === 18) && (y === 3 || y === 20)) return "";
        const d = x + y - 6 - sweep;
        if (d === 0 || d === 1) return "#ffffff";
        if (d === 3) return "#e6ebf8";
        return x >= 17 || y >= 20 ? "#8792b2" : x <= 4 || y <= 3 ? "#e2e8f6" : "#bcc5da";
      });
      for (let y = 5; y <= 18; y += 2) px(11, y, "#8d97b6");
    });
    [[6, 5], [6, 10], [6, 15], [13, 5], [13, 10], [13, 15]].forEach(([x, y], i) => {
      if (i === 3 && k > 0.3) return;
      part(() => art(x, y, PILL, INK), "#59607f");
    });
    if (k > 0.3) {
      part(() => art(13, 5, [".dd.", "dDDd", "dDDd", ".dd."], { d: "#7a839f", D: "#454a66" }), "#8d97b6");
      px(13, 5, "#f4f7ff"); px(16, 8, "#f4f7ff"); px(16, 5, "#e2e8f6");
    }
    if (k > 0) {
      const x = 13 + Math.round(3 * k), y = 5 - Math.round(2 * k) + (k === 1 && f % 16 < 8 ? 0 : k === 1 ? 1 : 0);
      part(() => art(x, y, PILL, INK));
    }
    spark(20, 12, twinkle(f, 2), "#4aa8ff");
    spark(2, 4, twinkle(f, 26), "#4aa8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return med_tablet_sheet_8bit;
},
function(){
const med_gauze_roll_8bit = (() => {
  // 白い包帯ロール　12fps・36コマ
  const S = 24, N = 36, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function scene(f) {
    const a = f / N * TAU;
    // 円筒の胴
    part(() => {
      const paint = (x, y) => y < 5 ? "#eef2fc" : y < 9 ? "#ffffff" : y < 12 ? "#e2e8f8" : y < 15 ? "#c2cce8" : "#9aa8d0";
      box(7, 3, 16, 15, (x, y) => (x + y * 2) % 7 === 0 && y > 4 && y < 14 ? "#ccd6ee" : paint(x, y));
      oval(16, 9, 3.2, 6.2, paint);
    });
    // 垂れた端はふわりと揺れる
    part(() => {
      for (let y = 12; y <= 20; y++) {
        const grow = (y - 12) / 8;
        const off = Math.round(Math.sin(a * 2 - (y - 12) * 0.55) * 1.3 * grow + grow * 2);
        for (let x = 11; x <= 16; x++) {
          if (y === 20 && x % 2 === 0) continue;
          px(x + off, y, x >= 15 ? "#b4c0e0" : (y % 3 === 0 && x % 2 === 0) ? "#d4ddf2" : x === 11 ? "#ffffff" : "#eef2fc");
        }
      }
    }, "#3a3458");
    // 巻き口（渦巻き）
    part(() => oval(7.5, 9, 4.4, 6.2, (x, y) => {
      const d = Math.hypot((x - 7.5) / 4.4, (y - 9) / 6.2);
      return d > 0.82 ? "#ffffff" : d > 0.6 ? "#a9b6da" : d > 0.38 ? "#f2f5ff" : d > 0.2 ? "#a9b6da" : "#55608c";
    }));
    spark(20, 4, twinkle(f, 3), "#2f9cf0");
    spark(3, 19, twinkle(f, 21), "#2f9cf0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return med_gauze_roll_8bit;
},
function(){
const med_hot_water_bottle_8bit = (() => {
  // 赤い湯たんぽ　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const SPAN = { 6: [9, 14], 7: [7, 16], 8: [6, 17], 9: [5, 18], 19: [6, 17], 20: [8, 15] };
  function scene(f) {
    const a = f / N * TAU, sway = Math.sin(a * 2);
    const off = y => Math.round(sway * (21 - y) / 17);
    part(() => {
      for (let y = 4; y <= 5; y++) for (let x = 10; x <= 13; x++) px(x + off(y), y, x > 11 ? "#a3182a" : "#d42c36");
      for (let y = 6; y <= 20; y++) {
        const [l, r] = SPAN[y] || [5, 18];
        for (let x = l; x <= r; x++) {
          let c = x >= r - 1 || y >= 19 ? "#b01c30" : x <= l + 1 && y < 17 ? "#ff6858" : "#e63440";
          // 編み目の凹凸
          if (y >= 9 && y <= 18 && x > l + 1 && x < r - 1) {
            const p = (x + y) % 4 === 0 || (x - y + 40) % 4 === 0;
            if (p) c = "#b91f34"; else if ((x + y) % 4 === 2 && (x - y + 40) % 4 === 2) c = "#ff6a62";
          }
          px(x + off(y), y, c);
        }
      }
      px(7 + off(8), 8, "#ffc0b0"); px(6 + off(9), 9, "#ffc0b0"); px(6 + off(10), 10, "#ffc0b0");
    });
    part(() => art(9 + off(12), 11, [".WW.WW.", "WWWWWWp", "WWWWWpp", ".WWWpp.", "..Wpp..", "...p..."], { W: "#fff6ee", p: "#ffc4bc" }), "#8c1426");
    part(() => art(9 + off(2), 2, ["YYyYyo", "yyoyoo"], { Y: "#ffe680", y: "#ffbe28", o: "#c87810" }));
    // ほわほわ昇る温もり
    [[3, 0], [20, 12]].forEach(([x, seed]) => {
      for (let n = 0; n < 2; n++) {
        const t = (f + seed + n * 12) % 24, y = 14 - Math.round(t * 0.45);
        for (let j = 0; j < 4; j++) {
          px(x + Math.round(Math.sin((y - j) * 1.5 + seed) * 0.7), y - j, t > 17 ? "#ffc060" : j < 2 ? "#ff8a2c" : "#ffb040");
        }
      }
    });
    spark(19, 3, twinkle(f, 8), "#ffb400");
    spark(4, 19, twinkle(f, 32), "#ffb400");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return med_hot_water_bottle_8bit;
},
function(){
const med_cotton_balls_8bit = (() => {
  // 医療用脱脂綿皿　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  function ball(x, y) {
    part(() => {
      const paint = (i, j) => (i - x) + (j - y) > 3.4 ? "#a8b4da" : (i - x) + (j - y) > 1.4 ? "#d6def4" : "#ffffff";
      oval(x, y, 3.5, 3.2, paint);
      [[-2, -3], [1, -4], [-4, -1], [3, -2], [3, 1], [-4, 1]].forEach(([u, v]) => px(x + u, y + v, paint(x + u, y + v)));
      px(x - 1, y + 1, "#d6def4"); px(x, y + 1, "#d6def4");
    }, "#4a4670");
  }
  function scene(f) {
    const a = f / N * TAU;
    const bob = p => Math.round(Math.sin(a * 2 + p) * 0.6);
    // 腎盆の奥
    part(() => {
      box(4, 13, 18, 13, "#d8e0f4");
      box(3, 14, 19, 15, (x) => x < 5 || x > 17 ? "#c4cde6" : "#7f8aae");
    });
    ball(11, 8 + bob(0));
    ball(7, 12 + bob(2.1));
    ball(15, 12 + bob(4.2));
    // そら豆形の手前の壁
    part(() => {
      const rows = { 15: [[3, 3], [19, 20]], 16: [[3, 20]], 17: [[3, 20]], 18: [[4, 19]], 19: [[5, 18]], 20: [[6, 9], [14, 17]] };
      for (const y in rows) for (const [l, r] of rows[y]) {
        for (let x = l; x <= r; x++) px(x, +y, +y < 17 ? "#eef2ff" : +y < 19 ? "#aab6d6" : "#7581a8");
      }
      const gx = 2 + (f % 24);
      for (let i = 0; i < 3; i++) { if (gx - i >= 5 && gx - i <= 18) px(gx - i, 17 + i, "#ffffff"); }
    });
    spark(3, 6, twinkle(f, 5), "#2f9cf0");
    spark(19, 4, twinkle(f, 29), "#ffb400");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return med_cotton_balls_8bit;
},
function(){
const med_health_heart_cross_8bit = (() => {
  // 健康ハート十字　12fps・24コマ
  const S = 24, N = 24, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  let cur = g;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const t = cur = new Array(S * S);
    draw();
    cur = g;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) g[i] = edge;
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function box(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function spark(x, y, level, c) {
    if (level < 1) return;
    px(x, y, level > 1 ? "#ffffff" : c);
    if (level > 1) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
  }
  function twinkle(f, start) {
    const k = (f - start + N) % N;
    return k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
  }

  const BIG = [
    "...hhrr....rrrr...", ".hhhhrrr..rrrrrrr.", ".hwwhrrrrrrrrrrrr.", "hhwrrrrrrrrrrrrrrr", "hhrrrrrrrrrrrrrrrd",
    "hrrrrrrrrrrrrrrrdd", "rrrrrrrrrrrrrrrrdd", ".rrrrrrrrrrrrrrdd.", "..rrrrrrrrrrrrdd..", "...rrrrrrrrrrdd...",
    "....rrrrrrrrdd....", ".....rrrrrrdd.....", "......rrrrdd......", ".......rrdd.......", "........dd........"
  ];
  const SMALL = [
    "..hhrr....rrrr..", ".hwwrrr..rrrrrr.", "hhwrrrrrrrrrrrrr", "hhrrrrrrrrrrrrrd", "hrrrrrrrrrrrrrdd",
    "rrrrrrrrrrrrrrdd", ".rrrrrrrrrrrrdd.", "..rrrrrrrrrrdd..", "...rrrrrrrrdd...", "....rrrrrrdd....",
    ".....rrrrdd.....", "......rrdd......", ".......dd......."
  ];
  const INK = { r: "#ee2a40", h: "#ff6470", w: "#ffd4d8", d: "#b20e30" };
  function scene(f) {
    const big = f < 3 || (f >= 6 && f < 9);
    part(() => big ? art(3, 4, BIG, INK) : art(4, 5, SMALL, INK));
    // 白い十字
    part(() => {
      const paint = (x, y) => y >= 12 || x >= 15 ? "#dfe4f6" : "#ffffff";
      box(10, big ? 6 : 7, 13, big ? 15 : 14, paint);
      box(big ? 6 : 7, 9, big ? 17 : 16, big ? 12 : 11, paint);
    }, "#8c0c2c");
    if (f >= 10 && f < 20) {
      const t = f - 10;
      px(10 + Math.min(3, t >> 1), 9, "#ffe45a"); px(10 + Math.min(3, t >> 1), 8, "#fff6b0");
    }
    spark(20, 4, twinkle(f, 1), "#ffb400");
    spark(3, 17, twinkle(f, 9), "#ff5c8a");
    spark(19, 19, twinkle(f, 17), "#ff5c8a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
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
return med_health_heart_cross_8bit;
}
]);
