window.pixelBatch("7171-8bit",[
function(){
const pyrite_sun_mineral_disc_8bit = (() => {
  // 放射状に輝く黄鉄鉱の太陽円盤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const SHALE = ["#2c3345", "#3f4860", "#55607d", "#717e9e"];
  const GOLD = ["#6e4b19", "#996c21", "#c7962c", "#e6be45", "#f7dc6a", "#fff3ad", "#ffffff"];
  const CY = "#fff09c", CW = "#ffffff";
  let g = [], post = [];

  const RAYS = 16;
  const rayLen = [];
  for (let i = 0; i < RAYS; i++) {
    const s = Math.sin(i * 12.9898) * 43758.5453;
    rayLen.push(0.84 + (s - Math.floor(s)) * 0.24);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function flush(edge) {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = edge;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const shaleRows = [
    "...SSSSSS..SS...",
    ".SSssssssSSssS..",
    ".SssssSSssssssS.",
    "SssSSSSSSSSSSss.",
    "SssSSSSSSSSSSssS",
    "SssSSSSSSSSSSssS",
    "SssSSSSSSSSSSssS",
    "SssSSSSSSSSSSssS",
    "SssSSSSSSSSSSssS",
    "SssSSSSSSSSSSssS",
    ".ssSSSSSSSSSSssS",
    ".ssSSSSSSSSSSss.",
    "..ssSSSSSSSSss..",
    "...sSSSSSSSSs...",
    "....sssss.ss...."
  ];

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    const sweep = (f / N) * Math.PI * 2;

    // 頁岩（母岩）の角張った土台（隅が覗いて鉱物標本らしく見せる）
    for (let j = 0; j < shaleRows.length; j++) {
      const row = shaleRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const c = ch === "S" ? (j < 6 ? SHALE[2] : SHALE[1]) : (j < 4 && i < 8 ? SHALE[3] : SHALE[0]);
        px(4 + i, 4 + j, c);
      }
    }
    // 頁岩の劈開角エッジ（外へ1px覗かせて占有率83%・標本シルエット強調）
    px(3, 8, SHALE[2]); px(3, 9, SHALE[1]); px(3, 14, SHALE[0]); px(4, 15, SHALE[0]);
    px(20, 9, SHALE[1]); px(20, 10, SHALE[0]); px(19, 17, SHALE[0]);
    px(5, 4, SHALE[3]); px(6, 3, SHALE[2]); px(17, 4, SHALE[2]);
    px(4, 7, SHALE[2]); px(5, 5, SHALE[3]); px(18, 6, SHALE[1]); px(17, 17, SHALE[0]);

    // 放射状パイライトサン本体
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx, dy = (y - cy) * 1.06;
        const d = Math.hypot(dx, dy);
        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;
        const idxF = (ang / (Math.PI * 2)) * RAYS;
        const i0 = Math.floor(idxF) % RAYS;
        const frac = idxF - Math.floor(idxF);
        const spike = 1 - Math.abs(frac - 0.5) * 2;
        const maxR = 7.3 + 1.45 * rayLen[i0] * (0.4 + 0.6 * spike);
        if (d > maxR) continue;

        const rib = Math.cos(ang * RAYS * 0.5);
        const sharp = Math.max(0, rib) * Math.max(0, rib);
        let da = ang - sweep;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const b1 = Math.pow(Math.max(0, Math.cos(da)), 10);
        const b2 = Math.pow(Math.max(0, Math.cos(da - Math.PI)), 12) * 0.85;
        const hit = Math.max(b1, b2) * (0.35 + 0.65 * sharp);

        const rn = d / 8.2;
        let l = 0.36 - 0.24 * (dx / 8.5) - 0.26 * (dy / 8.5) + (rib * 0.22) * (rn > 0.22 ? 1 : 0.2) + hit * 0.68;
        if (rn < 0.30 && rn > 0.20) l -= 0.26;
        if (rn <= 0.20) l = 0.62 - 0.25 * (dx / 3) - 0.25 * (dy / 3);
        if (rn > 0.88) l -= 0.14;

        const idx = Math.max(0, Math.min(GOLD.length - 1, Math.floor(l * GOLD.length)));
        px(x, y, GOLD[idx]);
      }
    }
    // 中心核のシャープな光点
    px(11, 11, CW); px(12, 11, GOLD[5]); px(11, 12, GOLD[4]); px(12, 12, GOLD[2]);

    // 回転光に合わせて順番にきらめく金属先端
    const glints = [
      [0, 19, 11], [6, 17, 16], [12, 11, 19], [18, 6, 16],
      [24, 4, 11], [30, 6, 6], [36, 12, 4], [42, 17, 7]
    ];
    for (const [at, gx, gy] of glints) {
      const t = (f - at + N) % N;
      if (t < 6) {
        dot(gx, gy, CW);
        if (t >= 1 && t <= 3) {
          dot(gx - 1, gy, CY); dot(gx + 1, gy, CY);
          dot(gx, gy - 1, CY); dot(gx, gy + 1, CY);
        }
      }
    }
    if (f % 24 < 4) dot(11, 11, CW);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush(K);
    return canvas;
  };
})();
return pyrite_sun_mineral_disc_8bit;
},
function(){
const electric_desk_mug_warmer_8bit = (() => {
  // 飲み物を保つ卓上カップ保温器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const WOOD = ["#3d1f12", "#5e321d", "#854b2c", "#ab683e", "#cf8c59"];
  const PLATE = ["#1b1a24", "#2b2a38", "#3e3d4f"];
  const HEAT = ["#63141c", "#991d22", "#d43326", "#f25f2e", "#ff9b42", "#ffdf85"];
  const MUG = ["#172d57", "#234a85", "#3570b8", "#579cde", "#8ec4f5", "#c9e7ff", "#ffffff"];
  const WARM = ["#4a2a47", "#7d3c4e"];
  const COFFEE = ["#2b1510", "#452319", "#693726", "#a86948"];
  const CORD = "#373547", MIST_C = "#f2f7ff", MIST_E = "#8fa1c2";
  let g = [], mist = [];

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
    for (const [mx, my] of mist) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ax, y = my + ay;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !out[y * S + x]) out[y * S + x] = MIST_E;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 2 && my >= 2 && mx <= S - 3 && my <= S - 3) out[my * S + mx] = MIST_C;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cyc = ((k - Math.floor(f / 3) + seed * 4) % 8 + 8) % 8;
      if (cyc >= 5) continue;
      const sx = x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) * 0.7);
      mist.push([sx, y - k]);
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(t);
    const heatC = glow > 0.75 ? HEAT[5] : glow > 0.48 ? HEAT[4] : glow > 0.22 ? HEAT[3] : HEAT[2];
    const heatD = glow > 0.6 ? HEAT[3] : HEAT[1];

    // 右後ろの電源コード
    px(18, 17, CORD); px(19, 17, CORD); px(20, 18, CORD); px(21, 18, "#545269");

    // 薄い丸型の木目調ヒーターコースター
    const cx = 11, cy = 16.5;
    for (let dy = 2; dy >= 0; dy--) {
      for (let x = 3; x <= 19; x++) {
        const u = (x - cx) / 8.2;
        if (Math.abs(u) > 1) continue;
        const halfH = Math.sqrt(1 - u * u) * 3.1;
        for (let y = Math.ceil(cy - halfH); y <= Math.floor(cy + halfH); y++) {
          if (dy > 0) {
            const wc = u < -0.3 ? WOOD[3] : u < 0.3 ? WOOD[2] : (dy === 2 ? WOOD[0] : WOOD[1]);
            px(x, y + dy, wc);
          } else {
            const gr = ((x + y) % 3 === 0) ? 1 : 0;
            px(x, y, u < -0.2 ? WOOD[3 + gr] : WOOD[2 + gr]);
          }
        }
      }
    }
    // 電源ランプ
    px(11, 20, glow > 0.5 ? HEAT[5] : HEAT[3]);

    // 中央ヒーター盤と縁の赤い加熱リング
    for (let y = 14; y <= 18; y++) {
      for (let x = 5; x <= 17; x++) {
        const u = (x - cx) / 6.6, v = (y - 16.3) / 2.4;
        const r = Math.hypot(u, v);
        if (r > 1.0) continue;
        if (r > 0.72) px(x, y, v < 0 ? heatC : heatD);
        else px(x, y, r > 0.5 ? PLATE[2] : PLATE[1]);
      }
    }

    // 右側のマグ持ち手
    px(16, 10, MUG[4]); px(17, 10, MUG[3]);
    px(18, 11, MUG[3]); px(18, 12, MUG[2]); px(18, 13, MUG[1]);
    px(17, 14, MUG[1]); px(16, 14, MUG[1]);

    // 青いマグ本体
    for (let y = 8; y <= 15; y++) {
      const hR = (y - 8) / 7;
      for (let x = 7; x <= 15; x++) {
        if (y === 15 && (x === 7 || x === 15)) continue;
        const u = (x - 11) / 4.2;
        if (hR > 0.8 && glow > 0.45 && x >= 8 && x <= 14) {
          px(x, y, u < 0 ? WARM[1] : WARM[0]);
        } else {
          let c = u < -0.55 ? MUG[4] : u < -0.1 ? MUG[3] : u < 0.45 ? MUG[2] : MUG[1];
          if (x === 8 && y >= 10 && y <= 13) c = y < 12 ? MUG[6] : MUG[5];
          if (y === 12 && x >= 8 && x <= 14) c = u < 0 ? MUG[5] : MUG[1];
          px(x, y, c);
        }
      }
    }

    // 飲み口の厚い縁と温かいコーヒー液面
    for (let x = 7; x <= 15; x++) {
      px(x, 7, x < 12 ? MUG[5] : MUG[4]);
      if (x >= 8 && x <= 14) px(x, 8, x === 8 ? MUG[5] : x === 14 ? MUG[2] : COFFEE[1]);
      if (x >= 8 && x <= 14) px(x, 9, x === 8 ? MUG[4] : x === 14 ? MUG[1] : COFFEE[2]);
    }
    px(9, 8, COFFEE[3]); px(10, 8, COFFEE[0]); px(11, 8, f % 24 < 12 ? COFFEE[3] : COFFEE[2]);

    // 穏やかな湯気
    steam(9, 5, 3, f, 0);
    steam(13, 5, 3, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    mist = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_desk_mug_warmer_8bit;
},
function(){
const drag_reorder_cards_ui_8bit = (() => {
  // カード順序を入れ替える二段札UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const SHADOW = "#42506b";
  const ARR = "#5e95e6", ARR_W = "#c9e5ff", SPK = "#ffe66d", CW = "#ffffff";
  const BLUE = {
    top: "#76b8f7", mid: "#3578cf", low: "#245ba8", lip: "#183e78",
    grip: "#b8dcff", icon: "#ffe05c", iconHi: "#fff6b3", bar1: "#eef6ff", bar2: "#a8d2ff", dot: "#6ef5b8"
  };
  const WHITE = {
    top: "#ffffff", mid: "#edf3fc", low: "#c2cfe3", lip: "#8597b5",
    grip: "#7c8ead", icon: "#ff728a", iconHi: "#ffa8ba", bar1: "#4d5e7d", bar2: "#99a9c4", dot: "#579cde"
  };
  let buf = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c;
  }
  function ease(u) {
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }
  function drawCard(x, y, st, lift) {
    const w = 12, h = 6;
    x = Math.round(x); y = Math.round(y);
    if (lift > 0.2) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
        setPx(x + i + 1, y + j + 2, SHADOW);
      }
    }
    const local = new Array(S * S).fill("");
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
        const gx = x + i, gy = y + j;
        if (gx < 3 || gy < 2 || gx > S - 4 || gy > S - 3) continue;
        let c = st.mid;
        if (j === 0) c = st.top;
        else if (j === h - 2) c = st.low;
        else if (j === h - 1) c = st.lip;
        local[gy * S + gx] = c;
      }
    }
    const put = (dx, dy, c) => {
      const gx = x + dx, gy = y + dy;
      if (gx >= 3 && gy >= 2 && gx <= S - 4 && gy <= S - 3) local[gy * S + gx] = c;
    };
    put(1, 1, st.grip); put(1, 3, st.grip);
    // 左の色アイコン四角
    put(3, 1, st.icon); put(4, 1, st.icon);
    put(3, 2, st.icon); put(4, 2, st.icon);
    put(3, 1, st.iconHi);
    // 文字なし見出しバー2本
    for (let k = 6; k <= 8; k++) put(k, 1, st.bar1);
    for (let k = 6; k <= 7; k++) put(k, 3, st.bar2);
    // 右端ステータスドット
    put(10, 2, st.dot);

    // 1px暗色アウトライン付き合成
    for (let yy = y - 1; yy <= y + h; yy++) {
      for (let xx = x - 1; xx <= x + w; xx++) {
        if (xx < 2 || yy < 1 || xx > S - 3 || yy > S - 2) continue;
        const idx = yy * S + xx;
        if (local[idx]) { buf[idx] = local[idx]; continue; }
        if ((xx > 0 && local[idx - 1]) || (xx < S - 1 && local[idx + 1]) ||
            (yy > 0 && local[idx - S]) || (yy < S - 1 && local[idx + S])) {
          buf[idx] = K;
        }
      }
    }
  }
  function arrow(x, y, dir) {
    setPx(x, y - 2 * dir, ARR);
    setPx(x, y - dir, ARR);
    setPx(x, y, ARR_W);
    setPx(x - 1, y - dir, ARR_W);
    setPx(x + 1, y - dir, ARR_W);
  }
  function sparkle(x, y, t) {
    if (t < 0 || t >= 5) return;
    setPx(x, y, CW);
    if (t === 1 || t === 2) {
      setPx(x - 1, y, SPK); setPx(x + 1, y, SPK);
      setPx(x, y - 1, SPK); setPx(x, y + 1, SPK);
    }
  }

  function scene(f) {
    // 上下スロットを結ぶ薄いガイド点線（x=3, x=20 → 占有率83%以内）
    for (let y = 5; y <= 18; y += 3) {
      setPx(3, y, ARR_W); setPx(20, y, ARR_W);
    }

    let p = 0, arcDir = 1, liftB = 0;
    if (f < 5) {
      p = 0;
    } else if (f < 21) {
      const u = ease((f - 5) / 16);
      p = u; arcDir = 1; liftB = Math.sin(u * Math.PI);
    } else if (f < 29) {
      p = 1;
    } else if (f < 45) {
      const u = ease((f - 29) / 16);
      p = 1 - u; arcDir = -1; liftB = Math.sin(u * Math.PI);
    }

    const sArc = Math.sin(p * Math.PI);
    const settle = (f === 21 || f === 45) ? -1 : (f === 22 ? 1 : 0);
    const bx = 6 - Math.round(arcDir * sArc * 1.4);
    const by = 5 + Math.round(8 * p) + (p > 0.5 ? settle : -settle);
    const wx = 6 + Math.round(arcDir * sArc * 1.4);
    const wy = 13 - Math.round(8 * p) + (p > 0.5 ? -settle : settle);

    if (liftB > 0.25) {
      arrow(3, 12, arcDir > 0 ? 1 : -1);
      arrow(20, 12, arcDir > 0 ? -1 : 1);
    }

    if (liftB > 0.05 || p < 0.5) {
      drawCard(wx, wy, WHITE, 0);
      drawCard(bx, by, BLUE, liftB);
    } else {
      drawCard(bx, by, BLUE, 0);
      drawCard(wx, wy, WHITE, 0);
    }

    sparkle(18, 4, f - 21);
    sparkle(5, 4, f - 45);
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
return drag_reorder_cards_ui_8bit;
},
function(){
const cast_iron_garden_bench_8bit = (() => {
  // 蔦模様の白い鉄製ガーデンベンチ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const KIN = "#4d5c78";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const IRON = ["#6b778f", "#8f9db5", "#b5c2d6", "#d8e2f0", "#f0f5fc", "#ffffff"];
  const SUN = ["#ffe08a", "#fff0b3", "#fffce8"];
  const LEAF = ["#3d6e4c", "#5ea168", "#8cd184", "#c5f2a2"];
  const SHAD = "#566678", GRASS1 = "#5c9965", GRASS2 = "#8fd182", MOTE = "#fff4b3";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x <= S - 4 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x <= S - 4 && y <= S - 3) post.push([x, y, c]);
  }
  function iron(x, y, base, sunX) {
    const d = Math.abs((x + (y - 6) * 0.45) - sunX);
    if (d < 1.9 && y >= 4 && y <= 15) return SUN[2];
    if (d < 3.4 && y >= 4 && y <= 15) return base >= 3 ? SUN[1] : SUN[0];
    return IRON[Math.max(0, Math.min(5, base))];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) {
          // 背もたれ内側の繊細な透かし穴は柔らかい青灰枠、外周は濃い暗色枠
          const inner = (y >= 6 && y <= 11 && x >= 5 && x <= 18);
          out[i] = inner ? KIN : K;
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

  // すっきり優雅な白い鋳鉄のアーチ背もたれと蔦透かし
  const backMap = [
    ".....##L##L##.....",
    "..###...##...###..",
    ".#..##..##..##..#.",
    "#.#..#.####.#..#.#",
    "#..##...##...##..#",
    "#.###..####..###.#",
    "##################"
  ];

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const sunX = 3 + (f / N) * 20;

    // 地面の薄い影と小さな草
    for (let x = 5; x <= 18; x++) dot(x, 20, SHAD);
    px(4, 19, GRASS1); px(4, 18, GRASS2);
    px(19, 19, GRASS1); px(19, 18, GRASS2);

    // 後ろ脚
    px(6, 16, IRON[1]); px(6, 17, IRON[0]);
    px(17, 16, IRON[1]); px(17, 17, IRON[0]);

    // 背もたれ（x=3..20、アウトラインx=2..21で占有率83.3%）
    for (let j = 0; j < backMap.length; j++) {
      const row = backMap[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 3 + i, y = 5 + j;
        if (ch === "L") {
          px(x, y, LEAF[2]);
        } else {
          const base = j === 0 ? 5 : j < 3 ? 4 : 3;
          px(x, y, iron(x, y, base, sunX));
        }
      }
    }

    // 座面スラット
    for (let x = 4; x <= 19; x++) px(x, 12, iron(x, 12, 5, sunX));
    for (let x = 4; x <= 19; x++) px(x, 13, iron(x, 13, 3, sunX));
    for (let x = 3; x <= 20; x++) px(x, 14, iron(x, 14, 4, sunX));
    for (let x = 3; x <= 20; x++) px(x, 15, iron(x, 15, 1, sunX));

    // アームレストと右に絡まる小さな葉
    px(3, 10, IRON[4]); px(3, 11, IRON[3]); px(3, 12, IRON[3]);
    px(20, 10, LEAF[2]); px(20, 11, LEAF[1]); px(20, 12, IRON[3]);

    // 前脚と横貫
    px(4, 16, IRON[3]); px(4, 17, IRON[2]); px(4, 18, IRON[1]); px(4, 19, IRON[0]);
    px(19, 16, IRON[3]); px(19, 17, IRON[2]); px(19, 18, IRON[1]); px(19, 19, IRON[0]);
    for (let x = 5; x <= 18; x++) px(x, 17, x < 12 ? IRON[3] : IRON[2]);

    // 陽だまりの中を漂う金の光粒
    const mx = Math.round(sunX - 1 + Math.sin(t) * 1);
    const my = Math.round(6 + (f % 16 < 8 ? 0 : 1));
    if (mx >= 5 && mx <= 18) dot(mx, my, MOTE);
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
return cast_iron_garden_bench_8bit;
},
function(){
const magnetic_field_filings_8bit = (() => {
  // 鉄粉が描く棒磁石の磁力線　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const BOARD = ["#97a6bd", "#b7c4d9", "#d6e0f0", "#ecf2fa", "#ffffff"];
  const RED = ["#7a1826", "#ad2636", "#d9414a", "#fa7570"];
  const BLUE = ["#193269", "#2852a3", "#4079d9", "#78aff5"];
  const IRON = ["#251728", "#35374a", "#50546b", "#788099"];
  const SEP = ["#8f9db5", "#e2e8f2"];
  const GLINT = "#9ce8ff", CW = "#ffffff";
  let g = [];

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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const pulse = Math.sin(t);

    // 白い観察板（角丸＋厚みベベル）
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((x === 3 || x === 20) && (y === 4 || y === 19)) continue;
        let c = BOARD[3];
        if (y === 4) c = BOARD[4];
        else if (y === 18) c = BOARD[1];
        else if (y === 19) c = BOARD[0];
        else if (x === 3) c = BOARD[4];
        else if (x === 20) c = BOARD[2];
        px(x, y, c);
      }
    }

    // 板の下から透けて見える赤青棒磁石（文字なし・中央銀帯）
    for (let y = 10; y <= 13; y++) {
      for (let x = 6; x <= 17; x++) {
        if (x === 11 || x === 12) {
          px(x, y, y === 10 ? SEP[1] : SEP[0]);
        } else if (x < 11) {
          px(x, y, y === 10 ? RED[3] : y === 13 ? RED[0] : RED[2]);
        } else {
          px(x, y, y === 10 ? BLUE[3] : y === 13 ? BLUE[0] : BLUE[2]);
        }
      }
    }
    // 棒磁石の白い上縁ハイライト
    px(7, 10, CW); px(8, 10, CW); px(14, 10, BLUE[3]);

    // 上下に描かれる砂鉄の磁力線ループ（波打ち＆流れ）
    const pL = 6, pR = 17, cy = 11.5;
    for (const sgn of [-1, 1]) {
      for (let li = 0; li < 2; li++) {
        const amp = (li === 0 ? 3.2 : 5.4) + Math.sin(t + li * 1.1) * 0.45;
        const steps = li === 0 ? 14 : 20;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const xx = pL + (pR - pL) * u;
          const bulge = Math.sin(u * Math.PI);
          const yy = cy + sgn * (2.0 + amp * Math.pow(bulge, 0.78));
          const flow = ((u * 5 - f / 8 + li * 0.45) % 1 + 1) % 1;
          if (flow > 0.74) continue;
          px(xx, yy, flow < 0.2 ? IRON[2] : IRON[0]);
        }
      }
    }

    // 両極から外へ広がる扇状の砂鉄ひげ
    for (const [px0, dir] of [[5, -1], [18, 1]]) {
      px(px0, 10, IRON[0]); px(px0, 11, IRON[0]); px(px0, 12, IRON[0]); px(px0, 13, IRON[0]);
      if ((f >> 2) % 3 !== 0) { px(px0 + dir, 11, IRON[1]); px(px0 + dir, 12, IRON[1]); }
      px(px0 + dir, 9, IRON[0]); px(px0 + dir, 14, IRON[0]);
    }

    // 磁力が強まる瞬間のきらめき
    if (pulse > 0.45) {
      px(11, 5, GLINT); px(12, 5, CW);
      px(11, 17, GLINT);
    } else if (pulse < -0.45) {
      px(4, 11, GLINT); px(19, 12, GLINT);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return magnetic_field_filings_8bit;
},
function(){
const wooden_darning_mushroom_8bit = (() => {
  // 靴下の穴を繕うキノコ型の木具　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const CAP = ["#704728", "#9c683d", "#c48d5a", "#e3b481", "#f5d6a6", "#fcead0", "#fff7eb"];
  const STEM = ["#5c3720", "#825232", "#ad7449", "#d19b6b", "#ebbf8f"];
  const UNDER = ["#4d2e1b", "#6e4429", "#94603d"];
  const STEEL = ["#465066", "#707e99", "#a3b3cc", "#d6e2f2", "#ffffff"];
  const THREAD = ["#731426", "#b0203a", "#e33952", "#ff7585"];
  const CW = "#ffffff";
  let g = [], post = [];

  const ca = Math.cos(-0.46), sa = Math.sin(-0.46);
  const cx0 = 11.2, cy0 = 10.6;
  function toLocal(x, y) {
    const dx = x - cx0, dy = y - cy0;
    return [dx * ca - dy * sa, dx * sa + dy * ca];
  }
  function toWorld(u, v) {
    return [cx0 + u * ca + v * sa, cy0 - u * sa + v * ca];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function over(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, fn = px) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    const t = (f / N) * Math.PI * 2;

    // ろくろ挽きの可愛い持ち手
    for (let v = 2; v <= 9.6; v += 0.35) {
      const u = (v - 2) / 7.6;
      let r = 1.65 + Math.sin(u * Math.PI * 0.92) * 1.1;
      if (v > 8.2) r *= Math.sqrt(Math.max(0, 1 - Math.pow((v - 8.2) / 1.6, 2)));
      const [wx, wy] = toWorld(0, v);
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        if (i * i + j * j > r * r) continue;
        const [lu, lv] = toLocal(wx + i, wy + j);
        const l = 0.58 - (lu / (r + 0.5)) * 0.38 - (Math.abs(lv - 3.6) < 0.45 ? 0.22 : 0);
        px(wx + i, wy + j, STEM[Math.max(0, Math.min(4, Math.floor(l * 5)))]);
      }
    }

    // 傘の裏側（影の楕円皿）
    for (let y = 5; y <= 18; y++) {
      for (let x = 2; x <= 20; x++) {
        const [u, v] = toLocal(x, y);
        const e = (u * u) / (7.6 * 7.6) + ((v - 1.5) * (v - 1.5)) / (3.1 * 3.1);
        if (e <= 1) px(x, y, UNDER[u < 0 ? 2 : u < 3 ? 1 : 0]);
      }
    }

    // 丸く滑らかな白木の傘ドーム
    for (let y = 2; y <= 17; y++) {
      for (let x = 2; x <= 20; x++) {
        const [u, v] = toLocal(x, y);
        const rx = 8.0;
        const inDome = v <= 1.2 && (u * u) / (rx * rx) + ((v - 1.2) * (v - 1.2)) / (7.4 * 7.4) <= 1;
        const inRim = v > 1.2 && (u * u) / (rx * rx) + ((v - 1.2) * (v - 1.2)) / (1.8 * 1.8) <= 1;
        if (!inDome && !inRim) continue;
        const nx = u / rx, ny = (v + 1.1) / 7.6;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny * 0.55)));
        const l = 0.24 + 0.62 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * z);
        px(x, y, CAP[Math.max(0, Math.min(6, Math.floor(l * 7)))]);
      }
    }
    // 傘左上の白木ツヤドット
    const [hx, hy] = toWorld(-3.2, -3.1);
    px(hx, hy, CW); px(hx + 1, hy - 1, CAP[5]); px(hx - 1, hy + 1, CAP[5]);

    // 傘の上の赤い下縫いステッチ
    for (const [su, sv] of [[-2.2, -1.6], [-0.4, -2.1]]) {
      const [sx, sy] = toWorld(su, sv);
      px(sx, sy, THREAD[2]); px(sx + 1, sy, THREAD[1]);
    }

    // 傘の上をすっと一針通る銀の針と赤い刺繍糸
    const slide = Math.sin(t) * 2.1;
    const [tipX, tipY] = toWorld(0.6 + slide, -3.0);
    const [eyeX, eyeY] = toWorld(6.2 + slide, -4.8);
    // 揺れる赤い刺繍糸
    const mx = eyeX + 2.4 + Math.sin(t * 2) * 0.8;
    const my = eyeY + 3.2;
    const ex = Math.min(20, eyeX + 3.2);
    const ey = Math.min(19, eyeY + 6.5 + Math.cos(t) * 0.9);
    line(eyeX, eyeY, mx, my, THREAD[3], px);
    line(mx, my, ex, ey, THREAD[2], px);
    const [ancX, ancY] = toWorld(-0.2, -2.2);
    line(ancX, ancY, eyeX, eyeY, THREAD[2], px);

    // 銀の針（明るい木目に映える暗縁＋鋭い光沢点）
    line(tipX, tipY + 0.8, eyeX, eyeY + 0.8, STEEL[0], over);
    line(tipX, tipY, eyeX, eyeY, STEEL[2], over);
    const gu = (f % 24) / 24;
    over(tipX, tipY, CW);
    over(tipX + (eyeX - tipX) * gu, tipY + (eyeY - tipY) * gu, CW);
    over(eyeX, eyeY, K);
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
return wooden_darning_mushroom_8bit;
},
function(){
const laser_distance_measure_8bit = (() => {
  // 赤い点を照射するレーザー距離計　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const YEL = ["#7d520c", "#b87f14", "#e6ab22", "#ffd245", "#ffea8a"];
  const RUB = ["#22232f", "#343747", "#4c5166", "#6a718a"];
  const LCD = ["#142e30", "#1e4a47", "#327a6f", "#5ec4a7", "#a8f2d4"];
  const BTN = ["#7d1822", "#bd2834", "#f04c54", "#ff8e8f"];
  const LAS = ["#8a101d", "#d92230", "#ff5259", "#ffada8", "#ffffff"];
  let g = [], post = [];

  const ang = -0.48, ca = Math.cos(ang), sa = Math.sin(ang);
  const ox = 8.8, oy = 14.3;
  function lw(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function over(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, fn = px) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    let beamLen = 0, bright = 0, done = 0, pressed = 0;
    if (f >= 6 && f < 14) pressed = 1;
    if (f >= 9 && f < 17) {
      beamLen = (f - 8) / 8; bright = 1;
    } else if (f >= 17 && f < 34) {
      beamLen = 1;
      const blink = (f >= 21 && f <= 23) || (f >= 27 && f <= 29);
      bright = blink ? 0.45 : 1;
      done = f >= 24 ? 1 : 0.4;
    } else if (f >= 34 && f < 42) {
      beamLen = 1 - (f - 34) / 8; bright = 0.65;
    }

    // ストラップひも（左下）
    px(3, 18, RUB[1]); px(3, 19, RUB[0]); px(4, 19, RUB[0]);

    // 頑丈な黄色と黒の小型測距機器ボディ
    for (let v = -3.8; v <= 3.9; v += 0.35) {
      for (let u = -6.0; u <= 6.0; u += 0.35) {
        const corner = Math.max(0, Math.abs(u) - 4.7) + Math.max(0, Math.abs(v) - 2.5);
        if (corner > 1.3) continue;
        const [wx, wy] = lw(u, v);
        if (Math.abs(v) > 2.6 || u < -5.0 || (u > 4.6 && v < 1.2)) {
          px(wx, wy, v < -2 ? RUB[2] : v > 2 ? RUB[0] : RUB[1]);
        } else {
          px(wx, wy, v < -1.2 ? YEL[4] : v < 0.8 ? YEL[3] : YEL[1]);
        }
      }
    }

    // 液晶窓（文字なし：バーグラフ）
    for (let v = -1.8; v <= 0.8; v += 0.35) {
      for (let u = -3.3; u <= 0.7; u += 0.35) {
        const [wx, wy] = lw(u, v);
        px(wx, wy, v < -0.9 ? LCD[0] : LCD[1]);
      }
    }
    const barFill = done ? 4 : Math.max(1, Math.round(beamLen * 3.5));
    for (let k = 0; k < barFill; k++) {
      const [bx, by] = lw(-2.8 + k * 0.95, -0.3);
      over(bx, by, done ? LCD[4] : LCD[3]);
    }

    // 赤い測定ボタン
    const [rx, ry] = lw(2.7, pressed ? -0.3 : -0.8);
    over(rx, ry, pressed ? BTN[1] : BTN[2]);
    over(rx, ry - 0.5, pressed ? BTN[2] : BTN[3]);

    // 先端レーザーレンズ
    const [lx, ly] = lw(5.8, -0.8);
    over(lx, ly, f >= 8 && f < 38 ? LAS[4] : LAS[0]);

    // 真っ直ぐ右上へ伸びる赤いレーザー光線と着弾点
    if (beamLen > 0.04) {
      const [s0x, s0y] = lw(6.4, -0.8);
      const tx = 19, ty = 5;
      const ex = s0x + (tx - s0x) * beamLen;
      const ey = s0y + (ty - s0y) * beamLen;
      line(s0x, s0y, ex, ey, bright > 0.7 ? LAS[2] : LAS[1], px);
      line(s0x, s0y, ex, ey, bright > 0.7 ? LAS[4] : LAS[3], over);
      if (beamLen > 0.85) {
        px(tx, ty, LAS[2]);
        over(tx, ty, LAS[4]);
        if (bright > 0.7) {
          px(tx - 1, ty, LAS[2]); px(tx + 1, ty, LAS[2]);
          px(tx, ty - 1, LAS[2]); px(tx, ty + 1, LAS[2]);
        }
      }
    }
    // 計測完了時の小さな確認リング点
    if (f >= 24 && f < 32) {
      const d = f < 28 ? 1 : 2;
      over(19 - d, 5 - d, LAS[3]);
      over(Math.min(20, 19 + d), 5 + d, LAS[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) + 18) % N + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return laser_distance_measure_8bit;
},
function(){
const dragonfly_compound_eye_8bit = (() => {
  // 六角網目が輝く複眼　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const EMG = ["#0a3026", "#115440", "#1b7d5c", "#2db078", "#58d99a", "#9cf5bf", "#dcffe6"];
  const SOCKET = ["#1f2e30", "#314a47", "#4d7066", "#789e8c"];
  const RAINBOW = ["#ff6ba6", "#ffad52", "#fff066", "#7af59b", "#59e0ff", "#a482ff"];
  const CW = "#ffffff";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function over(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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

  function hexDist(u, v) {
    const s = 3.0, h = s * 0.866;
    const row = Math.round(v / h);
    let d1 = 99, d2 = 99, bx = 0, by = 0;
    for (let r = row - 1; r <= row + 1; r++) {
      const cy = r * h, off = (r & 1) ? s * 0.5 : 0;
      const col = Math.round((u - off) / s);
      for (let c = col - 1; c <= col + 1; c++) {
        const cx = c * s + off, d = Math.hypot(u - cx, v - cy);
        if (d < d1) { d2 = d1; d1 = d; bx = cx; by = cy; }
        else if (d < d2) d2 = d;
      }
    }
    return { edge: d2 - d1, cx: bx, cy: by, d: d1 };
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const cx = 12, cy = 11, rx = 8.4, ry = 8.1;
    const orbX = cx + Math.cos(t) * 4.8;
    const orbY = cy + Math.sin(t) * 4.2;
    const rIdx = Math.floor((f / N) * RAINBOW.length * 2) % RAINBOW.length;
    const rCol = RAINBOW[rIdx], rNext = RAINBOW[(rIdx + 1) % RAINBOW.length];

    // 眼窩のキチン質縁受け（左下〜下）
    for (let y = 5; y <= 20; y++) {
      for (let x = 2; x <= 19; x++) {
        const u = (x - 10.8) / 8.3, v = (y - 12.2) / 8.0;
        if (u * u + v * v <= 1 && (u < 0.2 || v > -0.1)) {
          px(x, y, SOCKET[u < -0.5 ? 2 : v > 0.5 ? 0 : 1]);
        }
      }
    }

    // 大きなエメラルド色の複眼本体＋六角網目
    for (let y = 3; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const sq = nx + ny * 0.14;
        const r2 = sq * sq + ny * ny;
        if (r2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const warp = 1 + (1 - z) * 0.35;
        const hc = hexDist((x - cx) * warp, (y - cy) * warp);
        const seam = hc.edge < 0.62;

        const diff = Math.max(0, -0.42 * nx - 0.54 * ny + 0.72 * z);
        let lv = 0.16 + diff * 0.72 + (r2 > 0.72 ? 0.12 : 0);
        if (seam) lv -= 0.42;
        else if (hc.d < 0.9 && diff > 0.4) lv += 0.22;

        const spec = Math.hypot(nx + 0.36, ny + 0.36);
        if (spec < 0.24 && !seam) {
          px(x, y, spec < 0.14 ? CW : EMG[6]);
          continue;
        }

        const dOrb = Math.hypot(x - orbX, y - orbY);
        const dCell = Math.hypot(cx + hc.cx / warp - orbX, cy + hc.cy / warp - orbY);
        if (!seam && dCell < 3.0) {
          if (dOrb < 0.9) { px(x, y, CW); continue; }
          if (dCell < 1.6 && hc.d < 0.85) { px(x, y, rCol); continue; }
          if (dCell < 2.6 && hc.d < 0.75) { px(x, y, rNext); continue; }
        }
        if (nx > 0.4 && ny > 0.3 && r2 > 0.55 && !seam) {
          px(x, y, EMG[4]);
          continue;
        }
        px(x, y, EMG[Math.max(0, Math.min(6, Math.floor(lv * 7)))]);
      }
    }

    // 巡る虹色の光点の小さなきらめき
    if (f % 16 < 7) {
      over(orbX, orbY, CW);
      if (f % 16 >= 2 && f % 16 <= 4) {
        over(orbX - 1, orbY, rCol); over(orbX + 1, orbY, rCol);
        over(orbX, orbY - 1, rCol); over(orbX, orbY + 1, rCol);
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
return dragonfly_compound_eye_8bit;
},
function(){
const hot_spiced_hibiscus_mug_8bit = (() => {
  // 八角が香る温かいハイビスカス茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const MUG = ["#828fa8", "#a8b6cf", "#ced9eb", "#edf2fa", "#ffffff"];
  const TEA = ["#47091e", "#781131", "#b51e45", "#e63c5e", "#ff7589", "#ffb8c4"];
  const ANISE = ["#361910", "#5e2d1b", "#8f4828", "#bf6f3a", "#e6a365"];
  const PETAL = ["#e03657", "#ff8298"];
  const MIST_C = "#ffecf0", MIST_E = "#cf8c9e";
  const CW = "#ffffff";
  let g = [], mist = [];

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
    for (const [mx, my] of mist) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ax, y = my + ay;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !out[y * S + x]) out[y * S + x] = MIST_E;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 2 && my >= 2 && mx <= S - 3 && my <= S - 3) out[my * S + mx] = MIST_C;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cyc = ((k - Math.floor(f / 3) + seed * 3) % 8 + 8) % 8;
      if (cyc >= 5) continue;
      const sx = x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 1.8) * 0.7);
      mist.push([sx, y - k]);
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const bob = Math.sin(t) > 0.45 ? 1 : 0;

    // ぽってり可愛い白いマグの持ち手（右）
    px(17, 12, MUG[4]); px(18, 12, MUG[3]);
    px(19, 13, MUG[3]); px(20, 14, MUG[2]);
    px(20, 15, MUG[1]); px(19, 16, MUG[1]);
    px(18, 17, MUG[0]); px(17, 17, MUG[0]);

    // 白い丸マグ本体
    const cx = 10.5;
    for (let y = 10; y <= 20; y++) {
      const hR = (y - 10) / 10;
      const bulge = 1 + Math.sin(hR * Math.PI * 0.9) * 0.14 - Math.pow(hR, 4) * 0.22;
      const hw = 6.2 * bulge;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = u < -0.55 ? MUG[4] : u < -0.1 ? MUG[3] : u < 0.42 ? MUG[2] : MUG[1];
        if (y === 20) c = u < 0 ? MUG[1] : MUG[0];
        if (x === 5 && y >= 14 && y <= 18) c = CW;
        px(x, y, c);
      }
    }
    // マグ胴の小さな赤い花模様
    px(10, 17, PETAL[1]); px(11, 17, PETAL[0]); px(9, 18, PETAL[0]);
    px(12, 18, PETAL[0]); px(10, 18, "#ffe066"); px(11, 18, PETAL[0]);

    // 飲み口の厚いリム
    for (let y = 7; y <= 13; y++) {
      for (let x = 4; x <= 17; x++) {
        const u = (x - cx) / 6.7, v = (y - 10.2) / 3.2;
        if (u * u + v * v <= 1) {
          px(x, y, v < -0.2 || u < -0.2 ? MUG[4] : MUG[2]);
        }
      }
    }

    // 鮮やかな紅色のハイビスカスティー液面
    const ly = 10.4;
    for (let y = 8; y <= 13; y++) {
      for (let x = 5; x <= 16; x++) {
        const u = (x - cx) / 5.4, v = (y - ly) / 2.3;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const rip = Math.sin(r * 7 - t * 2);
        let c = r > 0.8 ? TEA[1] : rip > 0.35 ? TEA[3] : TEA[2];
        if (u < -0.35 && v < 0.25 && r > 0.5) c = TEA[5];
        px(x, y, c);
      }
    }
    // 液面のツヤドットと花びら片
    px(6, 10, CW); px(14, 9, PETAL[1]);

    // 液面中央に浮かぶ星形の八角（スターアニス：紅い茶液がしっかり見える細身8方向星）
    const ay = 10 + bob;
    px(10, ay, ANISE[4]); px(11, ay, ANISE[3]);
    px(8, ay, ANISE[3]); px(9, ay, ANISE[1]);
    px(12, ay, ANISE[1]); px(13, ay, ANISE[3]);
    px(10, ay - 1, ANISE[4]); px(11, ay - 1, ANISE[2]);
    px(10, ay + 1, ANISE[2]); px(11, ay + 1, ANISE[0]);
    px(9, ay - 1, TEA[4]); px(12, ay - 1, TEA[4]);
    px(9, ay + 1, TEA[2]); px(12, ay + 1, TEA[1]);

    // きらめき
    if (f % 24 < 5) px(7, 9, CW);
    if ((f + 12) % 24 < 5) px(13, 11, TEA[5]);

    // 赤みを帯びた温かな湯気
    steam(8, 5, 3, f, 0);
    steam(11, 5, 3, f, 1);
    steam(14, 6, 3, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    mist = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hot_spiced_hibiscus_mug_8bit;
},
function(){
const canal_lock_wheel_gate_8bit = (() => {
  // 運河の水門を開ける手動輪っか柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const STONE = ["#3f4759", "#5c6780", "#7d8aa6", "#a3b0c9", "#c9d4e8"];
  const MOSS = ["#47855c", "#74b876"];
  const BLUE = ["#142c52", "#204b85", "#3270b8", "#589ce3", "#9ccbf7"];
  const RED = ["#59111c", "#911d2c", "#cc313f", "#f05f5d", "#ffa39b"];
  const BRASS = ["#593e12", "#8f671e", "#c99a32", "#f0c954", "#fff09c"];
  const STEEL = ["#41495c", "#68748f", "#99a8c4", "#d1dcf0"];
  const WOOD = ["#784124", "#ad6338", "#d9925c"];
  const WATER = ["#1f5299", "#377fd1", "#6ebbf7", "#c4ecff"];
  const CW = "#ffffff";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function over(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const raw = (f / N) * Math.PI * 2;
    const theta = raw + 0.08 * Math.sin(raw * 6);
    const gearAng = -theta * 2;
    const rackShift = Math.sin(raw * 6) > 0.5 ? 1 : 0;
    const chug = Math.sin(raw * 6) > 0.78 ? 1 : 0;

    // 運河の水帯（右下）
    for (let y = 18; y <= 20; y++) {
      for (let x = 14; x <= 20; x++) px(x, y, y === 18 ? WATER[1] : WATER[0]);
    }
    const ws = 15 + ((f >> 2) % 4);
    px(ws, 18, WATER[3]); px(Math.min(20, ws + 1), 19, WATER[2]);

    // 石堤の土台
    for (let y = 17; y <= 20; y++) {
      for (let x = 2; x <= 16; x++) {
        px(x, y, y === 17 ? STONE[3] : y === 20 ? STONE[0] : (x === 7 || x === 12 ? STONE[0] : STONE[1]));
      }
    }
    px(3, 17, STONE[4]); px(9, 17, STONE[4]);
    px(3, 20, MOSS[0]); px(4, 19, MOSS[1]); px(15, 17, MOSS[1]);

    // 青い歯車支柱
    for (let y = 6; y <= 16; y++) {
      for (let x = 6; x <= 10; x++) {
        px(x, y, x === 6 ? BLUE[3] : x === 7 ? BLUE[2] : x === 10 ? BLUE[0] : BLUE[1]);
      }
    }
    // 支柱のフランジと光沢・飾り帯
    for (let x = 5; x <= 11; x++) px(x, 16, BLUE[1]);
    px(5, 16, BLUE[3]); px(7, 8, BLUE[4]); px(7, 10, BLUE[4]); px(7, 14, BLUE[4]);
    for (let x = 6; x <= 10; x++) px(x, 12, BLUE[0]);
    for (let x = 6; x <= 10; x++) px(x, 5, BLUE[3]);

    // 縦の鋼ラック軸
    const ry = 2 + rackShift;
    px(8, ry, STEEL[3]); px(8, ry + 1, STEEL[2]); px(8, ry + 2, STEEL[1]);
    px(9, ry, STEEL[2]); px(9, ry + 1, STEEL[0]); px(9, ry + 2, STEEL[2]);

    // 真鍮の噛み合い歯車（左支柱の窓際）
    const gx = 10, gy = 9 + chug;
    for (let i = 0; i < 6; i++) {
      const a = gearAng + (i / 6) * Math.PI * 2;
      px(gx + Math.cos(a) * 2.2, gy + Math.sin(a) * 2.2, Math.sin(a) < 0 ? BRASS[3] : BRASS[1]);
    }
    px(gx, gy, BRASS[2]); px(gx - 1, gy, BRASS[3]); px(gx, gy - 1, BRASS[4]);

    // 大きな赤い鉄製ハンドル車輪（ぎしぎし回転）
    const wx = 14.5, wy = 10.5, wr = 4.9;
    for (let i = 0; i < 4; i++) {
      const a = theta + (i / 4) * Math.PI * 2;
      line(wx, wy, wx + Math.cos(a) * (wr - 0.6), wy + Math.sin(a) * (wr - 0.6), Math.sin(a) < 0 ? RED[3] : RED[1]);
    }
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const rx = wx + Math.cos(a) * wr, ry0 = wy + Math.sin(a) * wr;
      const lt = -0.4 * Math.cos(a) - 0.65 * Math.sin(a);
      px(rx, ry0, lt > 0.4 ? RED[4] : lt > 0 ? RED[3] : lt > -0.35 ? RED[2] : RED[1]);
    }
    // 中央ハブと真鍮ナット
    px(14, 10, RED[3]); px(15, 10, RED[2]); px(14, 11, RED[1]); px(15, 11, BRASS[2]);
    // 木製クランクハンドル
    const kx = wx + Math.cos(theta) * wr;
    const ky = wy + Math.sin(theta) * wr;
    px(kx, ky, WOOD[1]); over(kx, ky, WOOD[2]);

    if (chug) over(gx - 1, gy - 1, CW);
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
return canal_lock_wheel_gate_8bit;
}
]);
