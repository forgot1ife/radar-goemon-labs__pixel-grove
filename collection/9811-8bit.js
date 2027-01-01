window.pixelBatch("9811-8bit",[
function(){
const gui_skull_danger_8bit = (() => {
  // 危険ドクロ警告　12fps・24コマ
  const S = 24, N = 24, K = "#220a16";
  const skull = [
    "...WWWWW...",
    ".WWWWWWWWs.",
    ".WWWWWWWss.",
    "WWWWWWWWWss",
    "WKKKWWWKKKs",
    "WKEKWWWKEKs",
    "sKKKWKWKKKs",
    ".sWWKKKWWs.",
    "..WWWWWWs..",
    "..WKWKWKs..",
    "..sWsWsss.."
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const level = [2, 2, 2, 2, 1, 0, 0, 0, 0, 0, 1, 2][f % 12];
    const rim = [
      ["#a81c2c", "#7c1022", "#5a0a1c"],
      ["#d8283a", "#a8182c", "#7c1022"],
      ["#ff6a62", "#f0303c", "#b8142c"]
    ][level];
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const dx = x - 11, dy = y - 11, ax = Math.abs(dx), ay = Math.abs(dy);
      if (ax + ay > 14) continue;
      let c = ax + ay > 9 || ax > 6 || ay > 6 ? "#3c0c1e" : "#541226";
      if (ax > 7 || ay > 7 || ax + ay > 12) c = dx + dy < -4 ? rim[0] : dx + dy > 4 ? rim[2] : rim[1];
      px(x, y, c);
    }
    [[11, 3], [19, 11], [11, 19], [3, 11]].forEach(([x, y]) => px(x, y, level === 2 ? "#ffee80" : "#e09020"));
    const bob = Math.round(Math.sin(f * Math.PI / 12));
    const eye = level === 2 ? "#ffd23a" : level === 1 ? "#ff5a30" : "#d8142c";
    const pal = { W: "#fbf7ff", s: "#bbb0d0", K: K, E: eye };
    skull.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(6 + i, 6 + bob + j, pal[row[i]]);
    });
    flush();
    if (level === 2) {
      ctx.fillStyle = "#f0303c";
      [[2, 2], [20, 2], [2, 20], [20, 20]].forEach(([x, y]) => {
        ctx.fillRect(x, y, 1, 1);
        ctx.fillRect(x + (x < 11 ? 1 : -1), y + (y < 11 ? 1 : -1), 1, 1);
      });
    }
    return canvas;
  };
})();
return gui_skull_danger_8bit;
},
function(){
const gui_arrow_up_buff_8bit = (() => {
  // ステータス上昇印　12fps・36コマ
  const S = 24, N = 36, K = "#123018";
  const tones = [
    ["#f2ffb0", "#b4ee30", "#72b414"],
    ["#b4f8c4", "#2cd066", "#148a48"]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 2 && x <= S - 2 && y <= 20) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const lift = (f + 24) % 18;
    const hop = d => [0, 1, 2, 2, 2, 2, 1, 1, 0][(f - d + N) % 18] || 0;
    const sweep = 22 - lift * 2;
    [[4 - hop(3), tones[0]], [11 - hop(0), tones[1]]].forEach(([top, t]) => {
      for (let d = -7; d <= 7; d++) {
        const y = top + Math.abs(d);
        [t[0], t[1], t[2]].forEach((c, j) => {
          const lit = y + j === sweep || y + j === sweep + 1;
          px(11 + d, y + j, lit ? (j === 2 ? t[1] : "#ffffff") : c);
        });
      }
    });
    flush();
    [[3, 0, 8], [19, 12, 8], [5, 24, 7], [17, 30, 6]].forEach(([x, o, base]) => {
      const u = (f + o) % N;
      if (u >= 16) return;
      ctx.fillStyle = "#3cbc20";
      ctx.fillRect(x, base - Math.floor(u / 3), 1, u < 10 ? 2 : 1);
    });
    return canvas;
  };
})();
return gui_arrow_up_buff_8bit;
},
function(){
const gui_arrow_down_debuff_8bit = (() => {
  // ステータス低下印　12fps・48コマ
  const S = 24, N = 48, K = "#22082c";
  const tones = [
    ["#c894ff", "#8a3cd4", "#561c94"],
    ["#ff8090", "#d02846", "#880e30"]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 2 && x <= S - 2 && y <= 20) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const sink = d => Math.round(1 - Math.cos((f - d) * Math.PI / 12));
    const sweep = (f % 24) * 1.5 - 2;
    [[2 + sink(0), tones[0]], [9 + sink(4), tones[1]]].forEach(([top, t]) => {
      for (let d = -7; d <= 7; d++) {
        const y = top + 7 - Math.abs(d);
        [t[0], t[1], t[2]].forEach((c, j) => {
          const dim = Math.abs(y + j - sweep) < 1.2;
          px(11 + d, y + j, dim ? (j === 0 ? t[1] : t[2]) : c);
        });
      }
    });
    flush();
    [[3, 0, 12, "#9a48e0"], [19, 16, 12, "#d02846"], [5, 32, 15, "#d02846"], [17, 40, 16, "#9a48e0"]].forEach(([x, o, base, c]) => {
      const u = (f + o) % N;
      if (u >= 18) return;
      ctx.fillStyle = c;
      ctx.fillRect(x, base + Math.floor(u / 4), 1, u < 6 ? 1 : 2);
    });
    return canvas;
  };
})();
return gui_arrow_down_debuff_8bit;
},
function(){
const gui_mail_gift_box_8bit = (() => {
  // プレゼント受信箱　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const P = { R: "#ee2c40", r: "#a81030", H: "#ff8088", W: "#ffffff", w: "#dcd6f2", v: "#aba2d0" };
  const bow = [
    ".RR...RR.",
    "RHHR.RHRr",
    "RHrRHRrRr",
    ".rRRRRRr.",
    "..rRRRr.."
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function cut(x, y) {
    if (g[y * S + x]) g[y * S + x] = K;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    // 沈み込み → 跳ねる → 着地でつぶれる
    const lift = { 3: -1, 4: -1, 5: 1, 6: 2, 7: 2, 8: 2, 9: 1, 11: -1, 12: -1, 15: 1, 16: 1 }[f] || 0;
    const squash = lift < 0 ? 1 : 0;
    const up = Math.max(0, lift);
    const bodyTop = 13 - up + squash;
    const bodyBottom = 20 - up;
    for (let y = bodyTop; y <= bodyBottom; y++) {
      for (let x = 4 - squash; x <= 18 + squash; x++) {
        let c = y === bodyTop ? P.v : x >= 16 ? P.w : P.W;
        if (y === bodyBottom) c = P.v;
        if (x >= 10 && x <= 12) c = y === bodyTop || x === 12 ? P.r : x === 10 ? P.H : P.R;
        px(x, y, c);
      }
    }
    const lidTop = bodyTop - 4;
    for (let y = lidTop; y < bodyTop; y++) {
      for (let x = 3 - squash; x <= 19 + squash; x++) {
        let c = y === lidTop ? P.W : y === bodyTop - 1 ? P.v : x >= 17 ? P.w : P.W;
        if (x >= 10 && x <= 12) c = x === 10 ? P.H : x === 12 ? P.r : P.R;
        px(x, y, c);
      }
    }
    for (let x = 3 - squash; x <= 19 + squash; x++) px(x, bodyTop, K);
    const bowTop = lidTop - 5;
    bow.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(7 + i, bowTop + j, P[row[i]]);
    });
    const glint = f - 20;
    if (glint >= 0 && glint < 12) {
      const pts = [[8, 1], [9, 1], [10, 3], [11, 3], [11, 5], [11, 6], [11, 8], [11, 10], [11, 11]];
      const p = pts[Math.min(8, glint)];
      px(p[0], bowTop + p[1], P.W);
    }
    const big = f % 18 >= 9 && f % 18 < 14;
    const badge = big
      ? [".HHH.", "HWWHH", "HWHHH", "HHHHR", ".HHR."]
      : [".RRR.", "RWHRR", "RHRRR", "RRRRr", ".rrr."];
    const by = Math.max(2, lidTop - 7);
    const cells = [];
    badge.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (P[row[i]]) cells.push([16 + i, by + j, P[row[i]]]);
    });
    for (const [x, y] of cells) { cut(x - 1, y); cut(x + 1, y); cut(x, y - 1); cut(x, y + 1); }
    for (const [x, y, c] of cells) px(x, y, c);
    flush();
    if (f >= 22 && f < 30) {
      ctx.fillStyle = "#ffb820";
      ctx.fillRect(3, 5, 1, 1);
      if (f >= 24 && f < 28) { ctx.fillRect(2, 5, 3, 1); ctx.fillRect(3, 4, 1, 3); }
    }
    return canvas;
  };
})();
return gui_mail_gift_box_8bit;
},
function(){
const gui_retry_loop_8bit = (() => {
  // リトライやり直し　12fps・32コマ
  const S = 24, N = 32, K = "#3c1808";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const ring = [
    "....WWWW.....",
    "..WWWWWWW..W.",
    ".WWW...WWWWW.",
    ".WW.....WWWW.",
    "WW....WWWWWW.",
    "WW...........",
    "WW...........",
    "WW.........WW",
    ".WW.......WW.",
    ".WWW.....WWW.",
    "..WWWWWWWWW..",
    "....WWWWW...."
  ];
  // 原画を中心(6,5.5)まわりに spin だけ回し、9点中5点以上で塗る
  function arrow(x, y, spin) {
    const co = Math.cos(spin), si = Math.sin(spin);
    let hit = 0;
    for (let sy = -1; sy <= 1; sy++) for (let sx = -1; sx <= 1; sx++) {
      const u = x + sx / 3, v = y + sy / 3;
      const i = Math.round(6 + u * co + v * si);
      const j = Math.round(5.5 - u * si + v * co + 0.01);
      if (j >= 0 && j < ring.length && ring[j][i] === "W") hit++;
    }
    return hit >= 5;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const p = Math.min(1, Math.max(0, (f - 3) / 16));
    const ease = p * p * (3 - 2 * p);
    const spin = ease * Math.PI * 2;
    const sink = { 20: 1, 21: 1, 22: 1, 23: 0, 24: -1, 25: -1, 26: -1 }[f] || 0;
    const cy = 10 + sink;
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const u = (x - 11) / 9.35;
      const face = u * u + Math.pow((y - cy) / 8.6, 2) <= 1;
      let side = false;
      for (let y2 = cy; y2 <= 11; y2++) {
        if (u * u + Math.pow((y - y2 - 1) / 8.6, 2) <= 1) side = true;
      }
      if (face) {
        const d = u * u + Math.pow((y - cy) / 8.6, 2);
        let c = "#ff9418";
        if (d > 0.68) c = y < cy - 2 ? "#ffd060" : y > cy + 2 ? "#e86c08" : "#ffa828";
        px(x, y, c);
      } else if (side) {
        px(x, y, x > 13 ? "#8c3404" : "#b44c06");
      }
    }
    const cells = [];
    const still = p === 0 || p === 1;
    for (let y = -7; y <= 7; y++) for (let x = -8; x <= 8; x++) {
      if (still) {
        const row = ring[y + 5];
        if (row && row[x + 6] === "W") cells.push([11 + x, cy + y]);
      } else if (arrow(x, y, spin)) cells.push([11 + x, cy + y]);
    }
    for (const [x, y] of cells) px(x, y + 1, "#b85004");
    for (const [x, y] of cells) px(x, y, y > cy + 2 ? "#ffeccc" : "#ffffff");
    px(4, cy - 3, "#fff0b0"); px(5, cy - 5, "#fff0b0");
    flush();
    if (f >= 23 && f < 30) {
      ctx.fillStyle = "#f08000";
      ctx.fillRect(20, 3, 1, 1);
      if (f >= 25 && f < 28) { ctx.fillRect(19, 3, 3, 1); ctx.fillRect(20, 2, 1, 3); }
    }
    return canvas;
  };
})();
return gui_retry_loop_8bit;
},
function(){
const gui_home_castle_8bit = (() => {
  // 拠点へ戻る城印　12fps・24コマ
  const S = 24, N = 24, K = "#0e1c46";
  const castle = [
    "......R......",
    ".R...RRr...R.",
    "RRr.RRRRr.RRr",
    "WWs..WWs..WWs",
    "WbW..WbW..WbW",
    "WWs..WWs..WWs",
    "WWsW.WWs.WWWs",
    "WWWWWWWWWWWWs",
    "WWWWWWbWWWWWs",
    "WWWWWbbbWWWWs"
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const turn = f * Math.PI * 2 / N - 2.4;
    const calm = f >= 8 && f < 18;
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy);
      if (d > 9.4) continue;
      let c;
      if (d > 7.6) {
        const near = Math.cos(Math.atan2(dy, dx) - turn);
        c = dx + dy < -3 ? "#a4e0ff" : dx + dy > 4 ? "#1c54b4" : "#4ca4f4";
        if (near > 0.86) c = near > 0.96 ? "#ffffff" : "#c8f0ff";
      } else {
        c = dy < -2 ? (calm ? "#4a9cf6" : "#3c8cee") : dy < 3 ? "#2c74da" : "#2460c0";
      }
      px(x, y, c);
    }
    const pal = { W: "#ffffff", s: "#bccef6", b: "#16347c", R: "#ff5a62", r: "#c22446" };
    castle.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(5 + i, 8 + j, pal[row[i]]);
    });
    for (let x = 5; x <= 17; x++) px(x, 18, "#143a8c");
    for (let y = 4; y <= 7; y++) px(11, y, "#ffffff");
    for (let i = 0; i < 4; i++) {
      const off = i > 1 && Math.sin(f * Math.PI / 6 - i) > 0.2 ? 1 : 0;
      px(12 + i, 4 + off, "#ffe04a");
      if (i < 3) px(12 + i, 5 + off, "#f4a410");
    }
    flush();
    if (f >= 14 && f < 21) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(6, 7, 1, 1);
      if (f >= 16 && f < 19) { ctx.fillRect(5, 7, 3, 1); ctx.fillRect(6, 6, 1, 3); }
    }
    return canvas;
  };
})();
return gui_home_castle_8bit;
},
function(){
const fx_spark_electric_8bit = (() => {
  // 青い電撃火花　12fps・24コマ
  const S = 24, N = 24, K = "#122868";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.max(2, Math.min(20, Math.round(x)));
    y = Math.max(2, Math.min(20, Math.round(y)));
    g[y * S + x] = c;
  }
  function line(a, b, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // 稲妻の向き・長さ・折れ幅を2コマごとに切り替える
  const kink = [2.1, -1.9, 1.8, -2.2, 2, -1.7];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const step = Math.floor(f / 2) % 6;
    const turn = [0.5, 1.05, 0.15, 0.75, 1.3, 0.3][step];
    const sparks = [];
    for (let b = 0; b < 4; b++) {
      const ang = b * Math.PI / 2 - Math.PI / 2 + turn;
      const len = (step + b) % 2 === 0 ? 10 : 8.4;
      const bend = kink[(step + b) % 6];
      const pt = (a, r, o) => [
        11 + Math.cos(a) * r - Math.sin(a) * o,
        11 + Math.sin(a) * r + Math.cos(a) * o
      ];
      const p0 = pt(ang, 1, 0), p1 = pt(ang, len * 0.52, bend), p2 = pt(ang, len * 0.56, -bend * 0.25), p3 = pt(ang, len, 0);
      const wide = Math.abs(Math.cos(ang)) > Math.abs(Math.sin(ang)) ? [0, 1] : [1, 0];
      const shift = p => [p[0] + wide[0], p[1] + wide[1]];
      line(shift(p0), shift(p1), "#46d8ff");
      line(p0, p1, "#e4fdff");
      line(p1, p2, "#46d8ff");
      line(p2, p3, "#1eb4ff");
      const mid = ang + Math.PI / 4;
      const far = (f + b) % 3 === 0 ? 9 : 7.6;
      sparks.push([pt(mid, far - 1.5, 0), pt(mid, far, 0)]);
    }
    const big = f % 4 < 2;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
      const m = Math.abs(x) + Math.abs(y);
      if (m <= (big ? 3 : 2)) px(11 + x, 11 + y, m <= (big ? 2 : 1) ? "#ffffff" : "#9cf0ff");
    }
    flush();
    // 稲妻の間で弾ける細かい火の粉（縁なし）
    ctx.fillStyle = "#1e9cf0";
    for (const [s, e] of sparks) {
      for (const [x, y] of [s, e]) {
        ctx.fillRect(Math.max(2, Math.min(20, Math.round(x))), Math.max(2, Math.min(20, Math.round(y))), 1, 1);
      }
    }
    return canvas;
  };
})();
return fx_spark_electric_8bit;
},
function(){
const fx_fire_ball_spin_8bit = (() => {
  // 燃える火球　12fps・24コマ
  const S = 24, N = 24, K = "#4a0c18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const ph = f * Math.PI / 6;
    // 後ろへ伸びる3本の炎の舌
    [[-4, 2, 0, 2], [0, 3, 2.1, 2.5], [4, 5, 4.2, 1.8]].forEach(([dy, start, off, thick]) => {
      const tip = start + Math.round(Math.sin(ph + off));
      for (let x = tip; x <= 14; x++) {
        const t = (x - tip) / (14 - tip);
        const mid = 11 + dy * (1 - t * 0.3) + Math.sin(x * 0.75 - ph * 2 + off) * (1 - t) * 1.3;
        const half = thick * t + 0.35;
        for (let y = Math.ceil(mid - half); y <= Math.floor(mid + half); y++) {
          const core = Math.abs(y - mid) < half * 0.5;
          px(x, y, t < 0.3 ? "#c4161e" : core && t > 0.55 ? "#ff9c1c" : "#ee3a1a");
        }
      }
    });
    const cx = 14, cy = 11;
    for (let y = 4; y <= 18; y++) for (let x = 8; x <= 20; x++) {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      const edge = 5.8 + Math.sin(Math.atan2(dy, dx) * 5 - ph * 2) * 0.4;
      if (r > edge) continue;
      const arm = Math.sin(Math.atan2(dy, dx) * 2 + r * 1.05 - ph);
      let c;
      if (r > 4.4) c = arm > 0.2 ? "#ff7a18" : "#e82c18";
      else if (r > 2.6) c = arm > 0.35 ? "#ffd82c" : arm < -0.55 ? "#f04c18" : "#ff9418";
      else c = arm > -0.1 ? "#fff8c8" : "#ffd82c";
      px(x, y, c);
    }
    px(cx, cy, "#ffffff"); px(cx + 1, cy, "#ffffff"); px(cx, cy - 1, "#ffffff");
    flush();
    [[0, 3, "#ff9418"], [8, 19, "#ee3a1a"], [16, 5, "#f4b400"], [4, 17, "#f4b400"], [13, 2, "#ee3a1a"]].forEach(([o, y, c], i) => {
      const u = (f + o) % N;
      if (u >= 16) return;
      const x = 12 - Math.floor(u * 0.65) - (i % 2);
      if (x < 2) return;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, u < 7 ? 2 : 1, 1);
    });
    return canvas;
  };
})();
return fx_fire_ball_spin_8bit;
},
function(){
const fx_ice_freeze_ring_8bit = (() => {
  // 氷結の輪　12fps・36コマ
  const S = 24, N = 36, K = "#163268";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function spark(x, y, r) {
    ctx.fillStyle = "#28a8ee";
    ctx.fillRect(x, y, 1, 1);
    if (r) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    // 通常は展開状態を保ち、後半で一度縮んでから一気に広がる
    const grow = f < 22 ? 0 : [-1, -2, -3, -3, -4, -3, -3, -2, -1, 0, 1, 1, 0, 0][f - 22];
    const radius = Math.max(3.2, 6 + Math.min(grow, 0.5));
    const shimmer = Math.floor(f * 16 / N) % 8;
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy);
      if (d > radius + 0.75) continue;
      if (d < radius - 0.75) {
        px(x, y, "#2a62b4");
        continue;
      }
      const part = Math.round((Math.atan2(dy, dx) / Math.PI + 1) * 4) % 8;
      px(x, y, part === shimmer ? "#ffffff" : dx + dy < 0 ? "#a4ecff" : "#4cc0f4");
    }
    const base = Math.round(radius) - 1;
    const far = Math.min(9, base + 4);
    const widths = [2, 2, 1, 1, 0];
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([ux, uy], n) => {
      const vx = -uy, vy = ux;
      for (let r = base; r <= far; r++) {
        const w = widths[r - base + (4 - (far - base))] || 0;
        for (let o = -w; o <= w; o++) {
          let c = o < 0 ? "#ffffff" : o > 0 ? "#2e8cdc" : "#a4ecff";
          if (n * 2 === shimmer) c = o > 0 ? "#7cd4fc" : "#ffffff";
          px(11 + ux * r + vx * o, 11 + uy * r + vy * o, c);
        }
      }
    });
    const diag = Math.max(3, Math.min(6, 5 + grow));
    [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([ux, uy]) => {
      const x = 11 + ux * diag, y = 11 + uy * diag;
      px(x, y, "#ffffff");
      px(x - ux, y, "#a4ecff");
      px(x, y - uy, "#4cc0f4");
      px(x + ux, y + uy, "#d8f8ff");
    });
    const pale = f % 12 < 6 ? "#a4ecff" : "#ffffff";
    const arm = Math.max(1, Math.min(3, Math.round(radius) - 3));
    px(11, 11, "#ffffff");
    for (let r = 1; r <= arm; r++) {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ux, uy]) => px(11 + ux * r, 11 + uy * r, r === arm ? pale : "#ffffff"));
    }
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([ux, uy]) => {
      px(11 + ux, 11 + uy, "#a4ecff");
      if (arm > 1) px(11 + ux * 2, 11 + uy * 2, pale);
    });
    flush();
    [[5, 2, 0], [17, 3, 9], [19, 17, 18], [3, 18, 27]].forEach(([x, y, o]) => {
      const u = (f - o + N) % N;
      if (u < 12) spark(x, y, u >= 3 && u < 9);
    });
    return canvas;
  };
})();
return fx_ice_freeze_ring_8bit;
},
function(){
const fx_heal_plus_green_8bit = (() => {
  // 緑の回復プラス　12fps・36コマ
  const S = 24, N = 36, K = "#0a3828";
  const P = { L: "#b4ffd0", E: "#2cd874", D: "#109a54", W: "#ffffff" };
  const large = [
    "...LLL...",
    "...LWE...",
    "...LWE...",
    "LLLLWEEEE",
    "LWWWWWWWD",
    "EEEEWDDDD",
    "...EWD...",
    "...EWD...",
    "...DDD..."
  ];
  const plusMid = [
    "..LE..",
    "..WE..",
    "LWWWEE",
    "EEWEDD",
    "..ED..",
    "..DD.."
  ];
  const tiny = [".L.", "LWE", ".E."];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function cut(x, y) {
    if (x >= 0 && y >= 0 && x < S && y < S && g[y * S + x]) g[y * S + x] = K;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!P[row[i]]) continue;
        cut(x + i - 1, y + j); cut(x + i + 1, y + j); cut(x + i, y + j - 1); cut(x + i, y + j + 1);
      }
    });
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    // 足元の光の輪
    const wide = f % 18 < 9 ? 0 : 1;
    for (let y = 17; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const d = Math.pow((x - 11) / (8.2 + wide), 2) + Math.pow((y - 18.5) / 1.7, 2);
      if (d > 1) continue;
      px(x, y, d > 0.45 ? (wide ? "#8cffc0" : "#2cd874") : "#d8ffe8");
    }
    // 左右の小さな十字は下から昇り続け、中央の大きな十字はふわりと浮く
    [[4, 6], [17, 24]].forEach(([x, o]) => {
      const u = (f + o) % N;
      const y = 15 - Math.floor(u * 12 / N);
      const shape = u < 4 || u >= 31 ? tiny : plusMid;
      const w = shape === tiny ? 3 : 6;
      stamp(x - Math.floor(w / 2) + (x < 11 ? 1 : 0), Math.max(2, y - Math.floor(shape.length / 2)), shape);
    });
    const float = Math.round(Math.sin(f * Math.PI / 18) * 1.4);
    stamp(7, 6 - float, large);
    flush();
    [[5, 12, 4], [18, 14, 16], [15, 4, 28]].forEach(([x, y, o]) => {
      const u = (f + o) % N;
      if (u >= 14) return;
      ctx.fillStyle = "#14b864";
      ctx.fillRect(x, y - Math.floor(u / 5), 1, u >= 4 && u < 9 ? 2 : 1);
    });
    return canvas;
  };
})();
return fx_heal_plus_green_8bit;
}
]);
