window.pixelBatch("8941-8bit",[
function(){
const veh_commuter_train_8bit = (() => {
  const S = 24, N = 36;
  const K = "#191c2b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#f2f6fb", S: "#c4d1e0", m: "#8c9db5", d: "#55637a",
    g: "#29cc5e", G: "#148f40", l: "#91f7a0",
    w: "#293b5c", W: "#6cb8f5", c: "#d4f2ff",
    r: "#3a4052", t: "#69738a", y: "#ffcf33", Y: "#fff7bf"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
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

  const body = [
    "...ssssss.........",
    "..sSSSSSSmm.......",
    ".sSssSSssSmm......",
    ".sSwwwwwwSmSSmm...",
    ".sSwcwwWwSmmwmwm..",
    ".sSwWwwcwSmSwSwS..",
    ".sSggggggSmgmgmg..",
    ".sSGggggGSmGGmGG..",
    ".sSSssssSSmSSmSS..",
    ".sSySSSySSmSSmSS..",
    ".sSmmSmmSSmddmdd..",
    "..rrrrrrrrddddd..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const bounce = (f % 18 === 8 || f % 18 === 9) ? 1 : 0;
    const pShift = f % 24 < 6 ? 0 : f % 24 < 12 ? 1 : f % 24 < 18 ? 0 : -1;
    const pDrop = (f % 12 === 5 || f % 12 === 6) ? 1 : 0;

    // パンタグラフ（ひし形）
    const px0 = 8 + pShift;
    const py0 = 3 + pDrop;
    px(px0, py0, P.t); px(px0 + 1, py0, P.s); px(px0 + 2, py0, P.s); px(px0 + 3, py0, P.t);
    px(px0, py0 + 1, P.d); px(px0 + 3, py0 + 1, P.d);
    px(px0 + 1, py0 + 2, P.d); px(px0 + 2, py0 + 2, P.d);

    // 通勤電車本体
    map(3, 6 + bounce, body);

    // 側面ウィンドウの流れる反射
    const gl = f % 18;
    if (gl >= 2 && gl <= 5) {
      px(13 + (gl - 2), 10 + bounce, P.c);
    }

    // 整った台車と車輪
    px(6, 17 + bounce, P.t); px(10, 17 + bounce, P.t);
    px(14, 17 + bounce, P.t); px(17, 17 + bounce, P.t);
    const railStep = f % 6;
    for (let x = 5; x <= 18; x++) {
      px(x, 18, ((x + railStep) % 3 === 0) ? P.d : P.r);
    }

    // 前照灯のきらめき
    const phase = f % 18;
    px(6, 15 + bounce, P.y);
    px(10, 15 + bounce, P.y);
    if (phase === 1 || phase === 2 || phase === 3) {
      px(6, 15 + bounce, P.Y);
      px(10, 15 + bounce, P.Y);
      if (phase === 2) {
        dot(5, 15 + bounce, P.Y);
        dot(11, 15 + bounce, P.Y);
      }
    } else if (phase === 10 || phase === 11) {
      px(6, 15 + bounce, P.Y);
    }
    // 行き先LEDの瞬き
    px(7, 8 + bounce, (f % 12 < 6) ? P.l : P.g);
    px(8, 8 + bounce, P.l);

    flush();
    return canvas;
  };
})();
return veh_commuter_train_8bit;
},
function(){
const veh_mountain_bike_8bit = (() => {
  const S = 24, N = 24;
  const K = "#1c1824";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    t: "#292d3b", T: "#485069", m: "#9ba8bd", M: "#dce6f2",
    r: "#e83535", R: "#ff7266", d: "#9e1c28",
    s: "#3b3545", k: "#5e657a", w: "#f2f6fb"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function wheel(cx, cy, f) {
    const ring = [
      [-1, -3], [0, -3], [1, -3],
      [2, -2], [3, -1], [3, 0], [3, 1], [2, 2],
      [1, 3], [0, 3], [-1, 3],
      [-2, 2], [-3, 1], [-3, 0], [-3, -1], [-2, -2]
    ];
    for (let i = 0; i < ring.length; i++) {
      const [dx, dy] = ring[i];
      px(cx + dx, cy + dy, ((i + f) % 2 === 0) ? P.t : P.T);
    }
    const rim = [
      [-1, -2], [0, -2], [1, -2], [2, -1], [2, 0], [2, 1],
      [1, 2], [0, 2], [-1, 2], [-2, 1], [-2, 0], [-2, -1]
    ];
    for (const [dx, dy] of rim) px(cx + dx, cy + dy, P.m);
    const sp = f % 4;
    if (sp === 0 || sp === 2) {
      px(cx - 1, cy, P.M); px(cx + 1, cy, P.M);
      px(cx, cy - 1, P.M); px(cx, cy + 1, P.M);
    } else {
      px(cx - 1, cy - 1, P.M); px(cx + 1, cy + 1, P.M);
      px(cx + 1, cy - 1, P.M); px(cx - 1, cy + 1, P.M);
    }
    px(cx, cy, P.w);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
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
    g = new Array(S * S).fill("");
    const bob = (f % 12 === 2 || f % 12 === 8) ? -1 : 0;

    // 前後の太めブロックタイヤ（左右にしっかり余裕）
    wheel(6, 15, f);
    wheel(17, 15, f);

    // 赤いスポーツフレーム
    const by = bob;
    line(6, 15 + by, 11, 15 + by, P.d);
    line(6, 14 + by, 9, 9 + by, P.r);
    line(11, 15 + by, 9, 9 + by, P.d);
    line(9, 9 + by, 15, 8 + by, P.R);
    line(11, 14 + by, 15, 9 + by, P.r);
    line(15, 8 + by, 17, 15 + by, P.r);

    // サドル
    px(9, 7 + by, P.m);
    px(7, 6 + by, P.s); px(8, 6 + by, P.s); px(9, 6 + by, P.s); px(10, 6 + by, P.s);

    // ハンドル
    px(15, 6 + by, P.m);
    px(14, 5 + by, P.s); px(15, 5 + by, P.k); px(16, 5 + by, P.s);

    // 回転するクランクとペダル
    px(11, 15 + by, P.M);
    const a = f * Math.PI * 2 / 12;
    const pdx = Math.round(Math.cos(a) * 2);
    const pdy = Math.round(Math.sin(a) * 2);
    px(11 + pdx, 15 + by + pdy, P.k);
    px(12 + pdx, 15 + by + pdy, P.w);

    flush();
    return canvas;
  };
})();
return veh_mountain_bike_8bit;
},
function(){
const veh_fishing_boat_8bit = (() => {
  const S = 24, N = 48;
  const K = "#192036";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#f5f8fc", W: "#cad8eb", b: "#2476d9", B: "#164e9e",
    r: "#d93636", R: "#ff6b35", y: "#ffbe3b",
    g: "#59c4ff", c: "#d9f5ff", d: "#7a89a1",
    s: "#1b78d6", S: "#47b0ff", f: "#eefaff"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const boat = [
    "...rrrr.........",
    "..wwwwww........",
    "..wgcgww........",
    "..wgggwW...w....",
    "wWwwwwwwwwwWWww.",
    "wwwwbbbbbbbbbww.",
    ".bbbbbbbbbbbbbb.",
    "..rrrrrrrrrrrr.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.7);
    const wShift = Math.floor(f / 3);

    // マスト（船橋の屋根から細く伸びる）
    for (let y = 4; y <= 8; y++) px(11, y + bob, P.d);

    // なびくオレンジと黄の大漁旗（右向きにふわり）
    const fw = Math.floor(f / 4) % 4;
    const fy = 4 + bob;
    px(12, fy, P.R); px(12, fy + 1, P.r);
    px(13, fy + (fw === 1 ? 1 : 0), P.y);
    px(13, fy + 1 + (fw === 2 ? -1 : 0), P.R);
    px(14, fy + (fw >= 2 ? 1 : 0), P.R);
    px(15, fy + (fw === 1 ? 0 : fw === 3 ? 1 : 0), P.y);

    // 操舵室と白青の船体
    map(4, 8 + bob, boat);

    // 寄せる青い波と白い泡
    for (let x = 3; x <= 20; x++) {
      const h = Math.round(Math.sin((x + wShift) * 0.65) * 0.85);
      const wy = 16 + h;
      px(x, wy, (h < 0 || (x + wShift) % 5 === 0) ? P.f : P.S);
      for (let y = wy + 1; y <= 19; y++) {
        px(x, y, y >= 18 ? P.B : ((x + wShift) % 4 === 0 && y === wy + 1 ? P.S : P.s));
      }
    }

    flush();
    return canvas;
  };
})();
return veh_fishing_boat_8bit;
},
function(){
const veh_sail_yacht_8bit = (() => {
  const S = 24, N = 48;
  const K = "#19243b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", W: "#d7e6f7", c: "#a8c7e8",
    b: "#1d6fd6", B: "#144b9e", r: "#e63b43",
    d: "#66748a", s: "#1e7ee0", S: "#57beff", f: "#eefbff"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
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
    g = new Array(S * S).fill("");
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.7);
    const puff = Math.sin(f * Math.PI * 2 / 24) > 0 ? 1 : 0;
    const wShift = Math.floor(f / 3);

    // マスト
    for (let y = 3; y <= 13; y++) px(11, y + bob, P.d);

    // 風になびく青い三角旗
    const fl = (f % 16 < 8) ? 0 : 1;
    px(10, 3 + bob, P.b);
    px(9, 3 + bob + (fl ? 0 : 1), P.S);
    px(8, 3 + bob + fl, P.b);

    // メインの白い三角帆（ふっくら膨らむ）
    for (let row = 0; row < 8; row++) {
      const y = 5 + row + bob;
      const span = Math.floor(row * 0.65) + 1 + (row >= 2 && row <= 6 ? puff : 0);
      for (let i = 0; i < span; i++) {
        const x = 10 - i;
        const col = i === span - 1 ? P.c : (row === 3 ? P.r : (i >= span - 2 ? P.W : P.w));
        px(x, y, col);
      }
    }

    // 前のジブ帆
    for (let row = 0; row < 6; row++) {
      const y = 7 + row + bob;
      const span = Math.floor(row * 0.72) + 1 + (row >= 2 && row <= 4 ? puff : 0);
      for (let i = 0; i < span; i++) {
        px(12 + i, y, i === span - 1 ? P.W : P.w);
      }
    }

    // 船体（白デッキ・赤ライン・青船底）
    for (let x = 5; x <= 18; x++) px(x, 13 + bob, x === 18 ? P.W : P.w);
    for (let x = 6; x <= 17; x++) px(x, 14 + bob, P.r);
    for (let x = 7; x <= 16; x++) px(x, 15 + bob, P.b);

    // きらめく波と船首のしぶき
    for (let x = 3; x <= 20; x++) {
      const h = Math.round(Math.sin((x + wShift) * 0.7) * 0.8);
      const wy = 16 + h;
      px(x, wy, (h < 0 || (x + wShift) % 6 === 0) ? P.f : P.S);
      for (let y = wy + 1; y <= 19; y++) {
        px(x, y, y >= 19 ? P.B : P.s);
      }
    }
    const sp = f % 12;
    if (sp < 6) {
      px(18 + (sp >= 3 ? 1 : 0), 14 - (sp % 3) + bob, P.f);
    }

    flush();
    return canvas;
  };
})();
return veh_sail_yacht_8bit;
},
function(){
const veh_hot_air_balloon_star_8bit = (() => {
  const S = 24, N = 36;
  const K = "#191c33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#247ce0", B: "#1652a8", s: "#4cb8ff", c: "#99e4ff",
    y: "#ffd633", Y: "#fff8b8", o: "#ff731c", O: "#ffb829",
    w: "#c47d3b", W: "#854a1f", d: "#522b14", r: "#6e4e3a"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const dome = [
    "...cssssssb...",
    "..cssbsssbbB..",
    ".ccssbbssbbbB.",
    "csssbbbybbbbBB",
    "cssbbyyYybbbBB",
    "cssbbbyybbbyBB",
    "csybbbssbbbbBB",
    ".ssbbbsbsbbBB.",
    ".ssbbbsbbbBB..",
    "..ssbbsbbbB...",
    "...ssbsbbB....",
    "....yyOyy....."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.0);
    const y0 = 3 + bob;

    // 星柄の青い気球
    map(5, y0, dome);

    // 黄金の星が順番にきらめく
    const tw = Math.floor(f / 6) % 6;
    if (tw === 0 || tw === 3) px(12, y0 + 4, P.Y);
    if (tw === 1) px(12, y0 + 3, P.Y);
    if (tw === 2) px(7, y0 + 6, P.Y);
    if (tw === 4) px(16, y0 + 5, P.Y);
    if (tw === 5) px(12, y0 + 5, P.Y);

    // ロープと揺れるバーナー炎
    px(9, y0 + 12, P.r); px(14, y0 + 12, P.r);
    px(10, y0 + 13, P.r); px(13, y0 + 13, P.r);
    const fl = f % 6;
    px(11, y0 + 13, fl < 3 ? P.o : P.O);
    px(12, y0 + 13, fl < 3 ? P.O : P.o);
    if (fl % 2 === 0) px(11, y0 + 12, P.Y);
    else px(12, y0 + 12, P.Y);

    // 網目模様の籐籠
    for (let x = 10; x <= 13; x++) {
      px(x, y0 + 14, (x % 2 === 0) ? P.w : P.W);
      px(x, y0 + 15, (x % 2 === 0) ? P.W : P.w);
      px(x, y0 + 16, P.d);
    }

    flush();
    return canvas;
  };
})();
return veh_hot_air_balloon_star_8bit;
},
function(){
const veh_retro_rocket_8bit = (() => {
  const S = 24, N = 24;
  const K = "#1f1829";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#e6323a", R: "#ff6659", d: "#991b2e",
    s: "#eef4fa", S: "#b8c7d9", m: "#76879e",
    g: "#f5b82e", c: "#4cc4ff", C: "#d9f6ff",
    o: "#ff621c", O: "#ffa81f", y: "#fff04d", w: "#fffbe0",
    k: "#384154"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rocket = [
    "....Rr....",
    "...Rrrd...",
    "..RRrrdd..",
    "..ssssSm..",
    "..ssggSm..",
    "..sgCcgm..",
    "..sgccgm..",
    "..ssggSm..",
    "..ssssSm..",
    ".RssrrSmd.",
    "RRssrrSmdd",
    "RrSrrrSmdd",
    "rd.rRRd.dd",
    "d..kkkk..d"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const shake = (f % 6 === 1 || f % 6 === 2) ? 1 : 0;
    const ry = 3 + shake;

    map(7, ry, rocket);

    // 丸窓のきらり反射
    if (f % 12 < 6) px(11, ry + 5, P.w);

    // 勢いよく噴き出す炎（枠内に美しく収める）
    const len = [3, 4, 3, 4, 2, 3][f % 6];
    const fy = ry + 14;
    px(10, fy, P.o); px(11, fy, P.w); px(12, fy, P.w); px(13, fy, P.o);
    px(11, fy + 1, P.y); px(12, fy + 1, P.y);
    if (len >= 3) {
      px(10, fy + 1, P.O); px(13, fy + 1, P.O);
      px(11, fy + 2, (f % 2 === 0) ? P.O : P.o);
      px(12, fy + 2, (f % 2 === 0) ? P.o : P.O);
    }
    if (len >= 4) {
      px((f % 3 === 0) ? 11 : 12, fy + 3, P.y);
    }

    // 噴射口まわりの火花
    if (f % 6 === 1 || f % 6 === 4) px(8, 19, P.O);
    if (f % 6 === 2 || f % 6 === 5) px(15, 19, P.y);

    flush();
    return canvas;
  };
})();
return veh_retro_rocket_8bit;
},
function(){
const nat_oak_tree_8bit = (() => {
  const S = 24, N = 48;
  const K = "#19241b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#cef76f", l: "#83d941", g: "#3aa63f", d: "#1d6e35",
    t: "#b8743c", T: "#874e26", D: "#542d17",
    m: "#52bd44", M: "#278038"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // もこもこ3つの塊が重なる樫の大樹
  const crown = [
    ".....lhllhll....",
    "...llhllgllgg...",
    "..llhlglllgggd..",
    ".lhlllggggggdgd.",
    "lhlllglhllgggddd",
    "llgglggggggggddd",
    "lgggllgggggddgdd",
    ".dgggggggdddgdd.",
    "..ddggdddddgdd..",
    "....dd...ddd...."
  ];
  const trunk = [
    "..tTTD..",
    "..tTTD..",
    "..tTTD..",
    "..tTTD..",
    ".tTTtDD.",
    "tTTTDtDD"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.75);

    // どっしりした幹と地面
    map(8, 12, trunk);
    for (let x = 6; x <= 17; x++) px(x, 18, x < 12 ? P.m : P.M);
    for (let x = 8; x <= 15; x++) px(x, 19, P.M);

    // 茂る緑の葉
    map(4 + sway, 3, crown);

    // 木漏れ日のきらめき
    const sp = Math.floor(f / 4) % 12;
    if (sp === 0 || sp === 6) px(8 + sway, 4, P.h);
    if (sp === 1 || sp === 7) px(11 + sway, 7, P.h);
    if (sp === 2 || sp === 8) px(14 + sway, 5, P.h);
    if (sp === 3 || sp === 9) px(6 + sway, 7, P.h);
    if (sp === 4 || sp === 10) px(10 + sway, 3, P.h);
    if (sp === 5 || sp === 11) px(15 + sway, 8, P.l);

    flush();
    return canvas;
  };
})();
return nat_oak_tree_8bit;
},
function(){
const nat_pine_tree_8bit = (() => {
  const S = 24, N = 48;
  const K = "#142118";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#9cf272", l: "#56bd5a", g: "#278048", d: "#154f34",
    c: "#e09446", C: "#8c4c1e",
    t: "#8f5129", T: "#592d16",
    y: "#fff7a8", m: "#3c9e48"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const tier1 = [
    "...hl...",
    "..hlgg..",
    "..lggd..",
    ".hlggdd.",
    ".dggggd."
  ];
  const tier2 = [
    "...lggd...",
    "..hlgggd..",
    ".hlggggdd.",
    ".lggcgggd.",
    "dggCgggdgd"
  ];
  const tier3 = [
    "....hlggggd....",
    "...hlgggggdd...",
    "..hlggggggddd..",
    ".hlggggggcggdd.",
    "dggdgggggCggdgd"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const s1 = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.7);
    const s2 = Math.round(Math.sin(f * Math.PI * 2 / N - 0.8) * 0.55);

    // 幹と足元の苔
    px(11, 17, P.t); px(12, 17, P.T);
    px(11, 18, P.t); px(12, 18, P.T);
    for (let x = 9; x <= 14; x++) px(x, 19, x < 12 ? P.m : P.d);

    // 3段の針葉樹
    map(4, 12, tier3);
    map(7 + s2, 7, tier2);
    map(8 + s1, 3, tier1);

    // 枝先に瞬く淡い光
    const tw = Math.floor(f / 8) % 6;
    if (tw === 0) px(11 + s1, 3, P.y);
    if (tw === 2) px(14 + s2, 9, P.y);
    if (tw === 4) px(6, 14, P.y);
    if (tw === 5) px(17, 15, P.y);

    flush();
    return canvas;
  };
})();
return nat_pine_tree_8bit;
},
function(){
const nat_cherry_blossom_tree_8bit = (() => {
  const S = 24, N = 48;
  const K = "#291624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#fff2f7", p: "#ffc0d6", P: "#f57aa8", d: "#c44577",
    t: "#945542", T: "#66332c", D: "#421f1c",
    m: "#6cd156", M: "#328f40"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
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

  // ふんわり横広がりの雲のような桜冠
  const crown = [
    "...wwp...pwwp...",
    ".wwpwpwwpwwpPPp.",
    "wwpppppwwppppPPd",
    "wwpppPPwppPPppdd",
    "pppPPPPPpPPPdPPd",
    ".dPPPPpPPPPdPPd.",
    "..ddPP..ddPPdd..",
    "....d.....dd...."
  ];
  const trunk = [
    "tT....TD",
    ".tT..TD.",
    "..tTTD..",
    "..tTTD..",
    "..tTTD..",
    ".tTTtDD.",
    "mMTTDMMm"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.7);

    // 二股の濃い茶色い幹と花びら散る芝生
    map(8, 11, trunk);
    for (let x = 7; x <= 16; x++) px(x, 18, x < 12 ? P.m : P.M);
    px(9, 18, P.p); px(14, 18, P.P);
    for (let x = 9; x <= 14; x++) px(x, 19, P.M);

    // 満開の桜の冠
    map(4 + sway, 4, crown);

    // ひらひら舞う繊細な花びら
    const petals = [
      [5, 11, 0],
      [19, 11, 16],
      [14, 13, 32],
      [8, 12, 8]
    ];
    for (const [bx, by, off] of petals) {
      const t = (f + off) % N;
      if (t < 28) {
        const py = by + Math.floor(t / 4);
        const px0 = bx + Math.round(Math.sin(t * 0.45) * 1.1) - Math.floor(t / 14);
        if (py <= 19) dot(px0, py, t % 8 < 4 ? P.P : P.p);
      }
    }

    flush();
    return canvas;
  };
})();
return nat_cherry_blossom_tree_8bit;
},
function(){
const nat_autumn_maple_tree_8bit = (() => {
  const S = 24, N = 48;
  const K = "#29141d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#ffe652", o: "#ff9a24", r: "#e84823", d: "#9e1f2c",
    t: "#9c562c", T: "#6e381d", D: "#452113",
    g: "#d99f32", G: "#99641e"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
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

  // 炎のように幾重にも色づいた紅葉の段シルエット
  const crown = [
    "......yyoo......",
    "....oyyooyoo....",
    "..oyyyooooroo...",
    ".oyoooororrrdo..",
    "oyorrrryyrrrdro.",
    ".rrrorrryooorrd.",
    "rrorrrrrrrrrdddd",
    ".ddrrrrdrrrdddd.",
    "...ddd...dddd..."
  ];
  const trunk = [
    "...tD...",
    "..tTTD..",
    "..tTTD..",
    "..tTTD..",
    "..tTTD..",
    ".tTTtDD.",
    "gGTTDGGg"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.75);

    // 幹と落ち葉の積もった地面
    map(8, 11, trunk);
    for (let x = 7; x <= 16; x++) px(x, 18, x < 12 ? P.g : P.G);
    px(8, 18, P.r); px(15, 18, P.o);
    for (let x = 9; x <= 14; x++) px(x, 19, P.G);

    // 紅葉の冠
    map(4 + sway, 3, crown);

    // 舞い落ちる紅葉の葉
    const leaves = [
      [5, 11, 0, P.o],
      [18, 10, 16, P.r],
      [14, 13, 32, P.d],
      [8, 12, 8, P.r]
    ];
    for (const [bx, by, off, col] of leaves) {
      const t = (f + off) % N;
      if (t < 28) {
        const ly = by + Math.floor(t / 4);
        const lx = bx + Math.round(Math.sin(t * 0.5) * 1.1) - Math.floor(t / 14);
        if (ly <= 19) dot(lx, ly, col);
      }
    }

    flush();
    return canvas;
  };
})();
return nat_autumn_maple_tree_8bit;
}
]);
