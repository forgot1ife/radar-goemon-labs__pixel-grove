window.pixelBatch("6871-8bit",[
function(){
const wooden_balance_tower_8bit = (() => {
  // 抜き取る木製バランス積み木塔　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1612";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (let k = 0; k < post.length; k++) {
      const [x, y, c] = post[k];
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const SEAM = "#4f2c18";
  const GAP = "#2b160c";
  const TOP1 = "#fae8c0";
  const TOP2 = "#e8c382";
  const TOP3 = "#d4a96a";
  const L1 = "#d9a768";
  const L2 = "#ba8449";
  const L3 = "#9c6735";
  const R1 = "#a87240";
  const R2 = "#85552b";
  const R3 = "#69401f";
  const SPARK = "#fff6c9";
  const WHITE = "#ffffff";

  function drawTier(x0, y, orient, pullPx) {
    if (orient === 0) {
      for (let b = 0; b < 3; b++) {
        const bx = x0 + b * 3;
        if (b === 1 && pullPx > 0) {
          // Dark hollow recessed slot where middle block slid out
          px(bx, y, GAP); px(bx + 1, y, GAP);
          px(bx, y + 1, GAP); px(bx + 1, y + 1, SEAM);
        } else {
          px(bx, y, b === 0 ? L1 : L2);
          px(bx + 1, y, b === 0 ? L2 : L3);
          px(bx, y + 1, L3);
          px(bx + 1, y + 1, R2);
        }
        if (b < 2) {
          px(bx + 2, y, SEAM);
          px(bx + 2, y + 1, SEAM);
        }
      }
      // Shaded right side face (x0+8..x0+10)
      for (let i = 0; i < 3; i++) {
        px(x0 + 8 + i, y, i === 0 ? R1 : R2);
        px(x0 + 8 + i, y + 1, i === 2 ? R3 : R2);
      }
    } else {
      // Long front plank face + 2 end-grain block joints on right side
      for (let i = 0; i < 8; i++) {
        px(x0 + i, y, i < 3 ? L1 : i < 6 ? L2 : L3);
        px(x0 + i, y + 1, i < 2 ? L2 : L3);
      }
      px(x0 + 8, y, R1); px(x0 + 9, y, SEAM); px(x0 + 10, y, R2);
      px(x0 + 8, y + 1, R2); px(x0 + 9, y + 1, SEAM); px(x0 + 10, y + 1, R3);
    }

    // Crisp horizontal shadow line under each tier
    if (y < 18) {
      for (let i = 0; i <= 10; i++) {
        px(x0 + i, y + 2, SEAM);
      }
    }

    // Clearly visible wooden block protruding out to the right!
    if (orient === 0 && pullPx > 0) {
      const tipX = Math.min(20, x0 + 11 + pullPx);
      for (let x = x0 + 11; x <= tipX; x++) {
        px(x, y, x === tipX ? TOP1 : TOP2);
        px(x, y + 1, x === tipX ? L2 : R1);
      }
    }
  }

  function scene(f) {
    // Phase starts mid-pull so frame 0 reads unmistakably as a pulled balance block!
    const ph = ((f / N) + 0.35) % 1;
    let pull = 0;
    if (ph < 0.35) {
      const s = ph / 0.35;
      pull = s * s * (3 - 2 * s);
    } else if (ph < 0.62) {
      pull = 1;
    } else if (ph < 0.92) {
      const s = (ph - 0.62) / 0.30;
      pull = 1 - s * s * (3 - 2 * s);
    }
    const pullPx = Math.round(pull * 5);
    const wob = Math.sin(ph * Math.PI * 6) * pull;
    const baseX = 4;

    // 5 crisp stacked alternating tiers (y=6..19)
    for (let t = 0; t < 5; t++) {
      const y = 18 - t * 3;
      const shiftX = t > 2 ? Math.round(wob * ((t - 2) * 0.55)) : 0;
      drawTier(baseX + shiftX, y, t % 2, t === 2 ? pullPx : 0);
    }

    // Flat bright wooden top cap (y=3..5) showing 3 parallel planks
    const tx = baseX + Math.round(wob * 1.0);
    for (let x = tx + 1; x <= tx + 10; x++) {
      px(x, 3, TOP1);
      px(x, 4, (x === tx + 4 || x === tx + 7) ? SEAM : TOP2);
      px(x, 5, (x === tx + 4 || x === tx + 7) ? SEAM : TOP3);
    }
    px(tx, 5, TOP2);
    px(tx + 11, 3, TOP2); px(tx + 11, 4, TOP3);

    // Crisp sparkle accent at the protruding block tip
    if (pull > 0.55) {
      dot(Math.min(21, baseX + 12 + pullPx), 10, WHITE);
      dot(Math.min(21, baseX + 13 + pullPx), 11, SPARK);
    }
    if (Math.abs(wob) > 0.6) {
      dot(Math.max(2, tx - 2), 4, SPARK);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_balance_tower_8bit;
},
function(){
const colored_wax_crayon_box_8bit = (() => {
  // 六色のクレヨンが並ぶ小さな紙箱　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (let k = 0; k < post.length; k++) {
      const [x, y, c] = post[k];
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const BOX_H = "#fff0a8";
  const BOX_B = "#f8d256";
  const BOX_M = "#e8af2a";
  const BOX_D = "#b87e14";
  const BOX_IN = "#5e3d12";
  const GRN_B = "#65cc7f";
  const GRN_M = "#349e5c";
  const GRN_D = "#227545";
  const CREAM = "#fff5da";
  const WHITE = "#ffffff";
  const SPARK = "#fff5b8";

  // 6 rainbow crayons: [dark, mid, light]
  const CRAYONS = [
    ["#a31d25", "#e63535", "#ff7a6b"], // Red
    ["#b04810", "#f0771d", "#ffb04f"], // Orange
    ["#ad8010", "#edc020", "#ffed63"], // Yellow
    ["#1b6930", "#33ad54", "#78e080"], // Green
    ["#184291", "#2b7ce0", "#6eb8ff"], // Blue
    ["#522482", "#8b46cc", "#c287f5"]  // Purple
  ];

  function scene(f) {
    // Open back cardboard flap behind crayons
    rect(4, 8, 16, 5, BOX_IN);
    rect(4, 7, 16, 1, BOX_H);
    rect(3, 8, 1, 5, BOX_M);
    rect(20, 8, 1, 5, BOX_D);

    // 6 bouncing rainbow crayons popping up in staggered wave order
    for (let i = 0; i < 6; i++) {
      const local = (f - i * 6 + N) % N;
      const lift = local < 12 ? Math.round(Math.sin((local / 12) * Math.PI) * 3) : 0;
      const x = 3 + i * 3;
      const tipY = 7 - lift;
      const [d, m, l] = CRAYONS[i];
      // Tapered crisp wax tip
      px(x + 1, tipY, l);
      px(x, tipY + 1, l); px(x + 1, tipY + 1, m); px(x + 2, tipY + 1, d);
      // Crayon body with single crisp wrapper stripe so rich colors read clearly
      for (let y = tipY + 2; y <= 13; y++) {
        const isBand = (y === tipY + 4);
        px(x, y, isBand ? K : l);
        px(x + 1, y, isBand ? K : m);
        px(x + 2, y, isBand ? K : d);
      }
      // Subtle dark seam between adjacent wrappers inside box
      if (i > 0) {
        for (let y = Math.max(tipY + 2, 9); y <= 13; y++) px(x, y, K);
      }
      // Peak bounce sparkle
      if (lift >= 3) {
        post.push([x + 1, tipY - 1, WHITE]);
        if (tipY - 2 >= 2) post.push([x + 1, tipY - 2, SPARK]);
      }
    }

    // Front yellow cardboard box body (x=3..20, y=13..20)
    for (let y = 13; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (y === 13 && x >= 7 && x <= 16) continue;
        let c = y <= 14 ? BOX_B : BOX_M;
        if (x === 3) c = BOX_H;
        else if (x === 20 || y === 20) c = BOX_D;
        else if (y === 13 || (y === 14 && x >= 7 && x <= 16)) c = BOX_H;
        const wave = Math.round(Math.sin(((x - 3) / 17) * Math.PI * 2) * 0.8);
        if (y >= 17 + wave && y <= 19 + wave && x > 3 && x < 20) {
          c = y === 17 + wave ? GRN_B : y === 19 + wave ? GRN_D : GRN_M;
        }
        px(x, y, c);
      }
    }

    // Tiny cream label badge on front with mini rainbow dots
    rect(8, 15, 8, 3, CREAM);
    for (let i = 0; i < 6; i++) px(9 + i, 16, CRAYONS[i][1]);
    px(11, 15, K); px(12, 15, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return colored_wax_crayon_box_8bit;
},
function(){
const wooden_bedside_caddy_8bit = (() => {
  // 小物が収まる木製サイドテーブル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (let k = 0; k < post.length; k++) {
      const [x, y, c] = post[k];
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const W_TOP = "#eac694";
  const W_LIT = "#f9e2ba";
  const W_MID = "#c89458";
  const W_SIDE = "#966338";
  const W_DRK = "#663f22";
  const BRASS = "#f2c84b";
  const BOOK_L = "#f27874";
  const BOOK_M = "#c4303a";
  const BOOK_D = "#6e1a22";
  const PAGE = "#fffbf0";
  const PAGE_S = "#cfc3ae";
  const MUG_L = "#dcfaf6";
  const MUG_M = "#6cb5ad";
  const MUG_D = "#3d736d";
  const COFFEE = "#4d2716";
  const STEAM = "#9fb6c2";
  const STEAM2 = "#e6f2f7";

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.55 ? 1 : 0;
    const ty = 12 - bob;
    const sheenX = 4 + Math.round((f / N) * 16);

    // Back center leg
    for (let y = ty + 3; y <= 18; y++) px(11, y, y > 16 ? W_DRK : W_SIDE);
    px(11, 19, BRASS);
    // Front left leg splayed out
    const lPts = [[7, ty + 3], [7, ty + 4], [6, 16], [6, 17], [5, 18], [5, 19], [4, 20]];
    for (let i = 0; i < lPts.length; i++) {
      const [lx, ly] = lPts[i];
      if (ly < ty + 3 || ly > 20) continue;
      px(lx, ly, i >= lPts.length - 1 ? BRASS : i < 2 ? W_SIDE : W_MID);
      if (i < 3) px(lx + 1, ly, W_DRK);
    }
    // Front right leg splayed out
    const rPts = [[16, ty + 3], [16, ty + 4], [17, 16], [17, 17], [18, 18], [18, 19], [19, 20]];
    for (let i = 0; i < rPts.length; i++) {
      const [rx, ry] = rPts[i];
      if (ry < ty + 3 || ry > 20) continue;
      px(rx, ry, i >= rPts.length - 1 ? BRASS : i < 2 ? W_DRK : W_SIDE);
      if (i < 3) px(rx - 1, ry, W_DRK);
    }

    // Thick beveled round oak tabletop rim & surface (x=3..20)
    for (let y = ty - 2; y <= ty + 3; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - 11.5) / 8.8;
        const v = (y - ty) / 2.9;
        if (u * u + v * v > 1.05) continue;
        if (y >= ty + 2) {
          px(x, y, x < 8 ? W_MID : x > 15 ? W_DRK : W_SIDE);
        } else if (y === ty + 1 && Math.abs(u) < 0.85) {
          px(x, y, Math.abs(x - sheenX) <= 1 ? W_LIT : W_TOP);
        } else {
          px(x, y, Math.abs(x - sheenX) <= 1 ? W_LIT : v < -0.2 ? W_LIT : W_TOP);
        }
      }
    }
    for (let x = 6; x <= 17; x++) px(x, ty + 1, x < 12 ? W_LIT : W_TOP);

    // Crisp red hardcover book on left side of tabletop
    const bx = 5, by = ty - 2;
    px(bx + 1, by - 1, BOOK_L); px(bx + 2, by - 1, BOOK_L); px(bx + 3, by - 1, BOOK_M); px(bx + 4, by - 1, BOOK_M);
    px(bx, by, BOOK_L); px(bx + 1, by, BOOK_M); px(bx + 2, by, BRASS); px(bx + 3, by, BOOK_M); px(bx + 4, by, BOOK_D);
    px(bx, by + 1, BOOK_D); px(bx + 1, by + 1, PAGE); px(bx + 2, by + 1, PAGE); px(bx + 3, by + 1, PAGE_S); px(bx + 4, by + 1, BOOK_D);
    px(bx + 2, by + 2, BRASS);

    // Cozy mint-ceramic coffee mug on right side with hollow handle curve
    const mx = 13, my = ty - 4;
    px(mx + 4, my + 1, MUG_L);
    px(mx + 5, my + 2, MUG_M);
    px(mx + 4, my + 3, MUG_D);
    for (let dy = 0; dy <= 4; dy++) {
      px(mx, my + dy, MUG_L);
      px(mx + 1, my + dy, dy === 0 ? COFFEE : MUG_M);
      px(mx + 2, my + dy, dy === 0 ? COFFEE : MUG_M);
      px(mx + 3, my + dy, MUG_D);
    }
    px(mx, my - 1, MUG_L); px(mx + 1, my - 1, MUG_L); px(mx + 2, my - 1, MUG_L); px(mx + 3, my - 1, MUG_M);

    // Delicate rising steam wisp above mug
    for (let k = 0; k < 2; k++) {
      const sp = ((f / N) + k * 0.5) % 1;
      const sy = my - 2 - Math.round(sp * 4);
      const sx = mx + 1 + k + Math.round(Math.sin(sp * Math.PI * 2 + ph) * 0.7);
      if (sy >= 2 && sy <= my - 2) dot(sx, sy, sp < 0.45 ? STEAM2 : STEAM);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_bedside_caddy_8bit;
},
function(){
const glass_liebig_condenser_8bit = (() => {
  // 螺旋管を青い液が流れる冷却器　12fps・36コマ
  const S = 24, N = 36;
  const K = "#182436";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (let k = 0; k < post.length; k++) {
      const [x, y, c] = post[k];
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const WHITE = "#ffffff";
  const G_LIT = "#e3f8ff";
  const G_MID = "#b5e2f5";
  const G_IN = "#87c4e3";
  const G_DRK = "#5292b8";
  const STOP_L = "#8ca9c4";
  const STOP_M = "#546e87";
  const STOP_D = "#324357";
  const COIL_EDGE = "#1b456e";
  const L0 = "#104c9c";
  const L1 = "#1e7ee0";
  const L2 = "#4cd0ff";
  const L3 = "#d4f8ff";

  // Crisp continuous zig-zag diagonal spiral path inside jacket
  const COIL = [
    [9, 7], [10, 7], [11, 8], [12, 8], [13, 9], [14, 9],
    [13, 10], [12, 10], [11, 10], [10, 10],
    [9, 11], [10, 11], [11, 12], [12, 12], [13, 13], [14, 13],
    [13, 14], [12, 14], [11, 14], [10, 14],
    [9, 15], [10, 15], [11, 16], [12, 16]
  ];

  function scene(f) {
    const ph = f / N;

    // Left lower inlet nozzle & right upper outlet nozzle
    rect(3, 13, 4, 2, G_MID);
    px(3, 13, WHITE); px(4, 13, G_LIT); px(5, 13, G_LIT); px(6, 13, G_LIT);
    px(3, 14, L1); px(4, 14, G_DRK); px(5, 14, G_DRK); px(6, 14, G_DRK);

    rect(17, 7, 4, 2, G_MID);
    px(17, 7, G_LIT); px(18, 7, G_LIT); px(19, 7, WHITE); px(20, 7, G_LIT);
    px(17, 8, G_DRK); px(18, 8, G_DRK); px(19, 8, G_DRK); px(20, 8, G_DRK);

    // Flared top glass mouth & dark slate rubber stopper
    rect(9, 3, 6, 1, G_LIT);
    px(10, 3, WHITE); px(11, 3, L1); px(12, 3, L1); px(14, 3, G_DRK);
    rect(10, 4, 4, 1, G_MID);
    px(10, 4, WHITE); px(13, 4, G_DRK);
    rect(9, 5, 6, 1, STOP_M);
    px(9, 5, STOP_L); px(10, 5, STOP_L); px(14, 5, STOP_D);

    // Wide cylindrical clear glass jacket (x=7..16, y=6..16)
    for (let y = 6; y <= 16; y++) {
      for (let x = 7; x <= 16; x++) {
        let c = G_MID;
        if (x === 7) c = G_LIT;
        else if (x === 8) c = WHITE;
        else if (x >= 15) c = G_DRK;
        else if (x >= 9 && x <= 14) c = G_IN;
        if (y === 6) c = x <= 11 ? G_LIT : G_MID;
        if (y === 16) c = x <= 11 ? G_MID : G_DRK;
        px(x, y, c);
      }
    }

    // Crisp diagonal helical blue spiral coil with animated glowing liquid pulse flowing down!
    const len = COIL.length;
    for (let i = 0; i < len; i++) {
      const [cx, cy] = COIL[i];
      const u = i / len;
      const isBack = (i >= 6 && i <= 9) || (i >= 16 && i <= 19);
      const d1 = (u - ph + 1) % 1;
      const d2 = (u - (ph + 0.5) + 1) % 1;
      const glow = d1 < 0.25 || d2 < 0.22;
      const head = d1 < 0.08 || d2 < 0.07;
      if (isBack) {
        px(cx, cy, glow ? L1 : L0);
      } else {
        px(cx, cy, head ? L3 : glow ? L2 : L1);
        // Subtle dark lower edge makes each diagonal glass coil loop pop boldly!
        if (cy + 1 <= 16 && !COIL.some(([qx, qy]) => qx === cx && qy === cy + 1)) {
          px(cx, cy + 1, COIL_EDGE);
        }
      }
    }

    // Tapered bottom glass drip stem
    px(10, 17, WHITE); px(11, 17, L1); px(12, 17, L1); px(13, 17, G_DRK);
    px(11, 18, G_LIT); px(12, 18, L1);

    // Forming & falling bright blue liquid droplet
    if (ph < 0.45) {
      px(11, 19, L2);
      if (ph > 0.2) px(12, 19, L1);
    } else if (ph < 0.85) {
      const dy = 19 + Math.round(((ph - 0.45) / 0.40) * 1.8);
      px(11, dy, L3);
      px(12, dy, L1);
    } else {
      px(10, 20, L2);
      px(13, 20, L2);
    }

    // Crisp glass sparkle accents
    if (f < 12 || (f >= 18 && f < 28)) dot(4, 9, L2);
    if (f >= 10 && f < 24) dot(19, 13, L3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return glass_liebig_condenser_8bit;
},
function(){
const pocket_gps_tracker_tag_8bit = (() => {
  // 青い波を放つ丸い紛失防止タグ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#20283d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function wavePx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (let k = 0; k < post.length; k++) {
      const [x, y, c] = post[k];
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const SILV_L = "#edf3fa";
  const SILV_M = "#a9b9cc";
  const SILV_D = "#66748c";
  const SHELL_W = "#ffffff";
  const SHELL_M = "#e6eef7";
  const SHELL_S = "#bfd0e0";
  const PIN_B = "#4cb5ff";
  const PIN_M = "#1f7de0";
  const PIN_D = "#144ea3";
  const W_CORE = "#1b6fd6";
  const W_MID = "#40b0ff";
  const W_SOFT = "#8ad9ff";

  function drawWaveArcs(cx, cy, r, col) {
    const step = 0.22;
    const half = 0.60;
    for (const base of [0, Math.PI]) {
      for (let a = -half; a <= half + 0.01; a += step) {
        const wx = Math.round(cx + Math.cos(base + a) * r);
        const wy = Math.round(cy + Math.sin(base + a) * r);
        if (wx >= 2 && wx <= 21 && wy >= 2 && wy <= 21) wavePx(wx, wy, col);
      }
    }
  }

  function scene(f) {
    const ph = f / N;
    const cx = 11.5, cy = 12.6;

    // Two clean concentric Wi-Fi style blue search waves expanding left & right
    for (let k = 0; k < 2; k++) {
      const rp = (ph + k * 0.5) % 1;
      const r = 7.6 + rp * 2.3;
      const col = rp < 0.35 ? W_CORE : rp < 0.72 ? W_MID : W_SOFT;
      drawWaveArcs(cx, cy, r, col);
    }

    // Distinct silver keyring eyelet ring perched cleanly atop round disc
    px(11, 4, SILV_L); px(12, 4, SILV_L);
    px(10, 5, SILV_M); px(13, 5, SILV_D);
    // Tiny dark separation inside keyring loop makes it read clearly as a metal ring!
    wavePx(11, 5, K); wavePx(12, 5, K);

    // Crisp pure circular silver bezel + domed pearl-white smart-tag face
    for (let y = 7; y <= 18; y++) {
      for (let x = 6; x <= 17; x++) {
        const u = (x - cx) / 5.5;
        const v = (y - cy) / 5.5;
        const d2 = u * u + v * v;
        if (d2 > 1.02) continue;
        if (d2 > 0.64) {
          const l = -0.6 * u - 0.7 * v;
          px(x, y, l > 0.45 ? SILV_L : l > -0.25 ? SILV_M : SILV_D);
        } else {
          const l = -0.4 * u - 0.5 * v;
          px(x, y, l > 0.25 ? SHELL_W : l > -0.22 ? SHELL_M : SHELL_S);
        }
      }
    }

    // Crisp round dark groove under eyelet separates keyring from round tag body
    wavePx(11, 6, K); wavePx(12, 6, K);

    // Sharp iconic blue map/locator pin centered on white disc
    const glow = Math.sin(ph * Math.PI * 2);
    const pCol = glow > 0 ? PIN_B : PIN_M;
    px(11, 9, pCol); px(12, 9, pCol);
    px(10, 10, pCol); px(11, 10, SHELL_W); px(12, 10, SHELL_W); px(13, 10, PIN_M);
    px(10, 11, PIN_M); px(11, 11, SHELL_W); px(12, 11, SHELL_W); px(13, 11, PIN_D);
    px(10, 12, PIN_M); px(11, 12, PIN_M); px(12, 12, PIN_D); px(13, 12, PIN_D);
    px(11, 13, PIN_M); px(12, 13, PIN_D);
    px(11, 14, PIN_D); px(12, 14, PIN_D);
    if (glow > 0.35) px(11, 15, PIN_B);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pocket_gps_tracker_tag_8bit;
},
function(){
const ornate_iron_bollard_8bit = (() => {
  // 鎖で繋がる街角の装飾車止め柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#121a17";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const I0 = "#12261e";
  const I1 = "#1f4232";
  const I2 = "#30634b";
  const I3 = "#4d8c6a";
  const I4 = "#96d4ab";
  const BRASS_L = "#f5d470";
  const BRASS_D = "#b88728";
  const C0 = "#2a3340";
  const C1 = "#5d6b80";
  const C2 = "#a9bed4";
  const C3 = "#eef6ff";

  function drawBollard(cx, baseY, tall, glintY) {
    const top = tall ? 4 : 5;
    // Chunky lotus tip & round giboshi orb finial
    px(cx, top, I3);
    px(cx - 1, top + 1, I4); px(cx, top + 1, I3); px(cx + 1, top + 1, I1);
    px(cx - 2, top + 2, I4); px(cx - 1, top + 2, I3); px(cx, top + 2, I2); px(cx + 1, top + 2, I0); px(cx + 2, top + 2, I0);
    px(cx - 1, top + 3, I3); px(cx, top + 3, I2); px(cx + 1, top + 3, I0);
    // Aged brass neck medallion band
    px(cx - 1, top + 4, BRASS_L); px(cx, top + 4, BRASS_L); px(cx + 1, top + 4, BRASS_D);
    // Fluted cast-iron column shaft
    for (let y = top + 5; y <= baseY - 3; y++) {
      const gl = Math.abs(y - glintY) <= 1;
      px(cx - 1, y, gl ? I4 : I3);
      px(cx, y, y === top + 7 ? I3 : I2);
      px(cx + 1, y, I0);
    }
    // Raised mid decorative collar ring
    px(cx - 2, baseY - 4, I3); px(cx + 2, baseY - 4, I0);
    // Flared base bell & stepped octagonal plinth
    for (let dx = -2; dx <= 2; dx++) {
      px(cx + dx, baseY - 2, dx < 0 ? I3 : dx === 0 ? I2 : dx === 1 ? I1 : I0);
      px(cx + dx, baseY - 1, dx < 0 ? I2 : dx === 0 ? I1 : I0);
      px(cx + dx, baseY, dx < 0 ? I1 : I0);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sag = 4.6 + Math.sin(ph) * 0.9;
    const sway = Math.sin(ph + 0.5) * 0.5;
    const glintY = 4 + (f / N) * 18;
    const chainGlint = f / N;

    // Left hero bollard & right companion bollard
    drawBollard(5, 20, true, glintY);
    drawBollard(18, 19, false, glintY + 2);

    // Forged chain lug rings
    px(7, 11, C2); px(16, 12, C2);

    // Smooth silver-highlighted catenary chain draping gracefully between posts
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const arch = 4 * u * (1 - u);
      const x = Math.round(7 + 9 * u + sway * arch);
      const y = Math.round(11 + 1 * u + sag * arch);
      const gl = Math.abs(u - chainGlint) < 0.14;
      const c = gl ? C3 : (Math.floor(u * 8) % 2 === 0 ? C2 : C1);
      px(x, y, c);
      if (Math.floor(u * 8) % 2 === 0 && y + 1 < 21) px(x, y + 1, C0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return ornate_iron_bollard_8bit;
},
function(){
const starry_alpine_lake_8bit = (() => {
  // 星空を映す静かな高山湖風景（2px透明余白付き丸角カード）　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0c1124";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf;

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return false;
    const dx = Math.max(0, Math.abs(x - 11.5) - 7.5);
    const dy = Math.max(0, Math.abs(y - 11.5) - 7.5);
    return dx * dx + dy * dy <= 4.2;
  }
  function px(x, y, c) {
    if (c && inCard(x, y)) buf[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const RIM_T = "#7c9bc9";
  const RIM_B = "#28395e";
  const SKY = ["#0d1533", "#162552", "#223973", "#36579c"];
  const STAR_W = "#ffffff";
  const STAR_B = "#b8e6ff";
  const STAR_G = "#ffe9a6";
  const MTN_L = "#284375";
  const MTN_R = "#152547";
  const SNOW_L = "#ecf6ff";
  const SNOW_R = "#94b9e3";
  const PINE = "#0a1624";
  const LAKE = ["#0e1f40", "#16305c", "#1f4278", "#2d5996"];
  const REF_SNOW = "#7ea8d9";
  const RIP = "#bfe6ff";
  const ROCK = "#18243a";

  const ridge = new Array(S);
  const lit = new Array(S);
  for (let x = 0; x < S; x++) {
    const p1 = Math.max(0, 6.2 - Math.abs(x - 7.2) * 1.15);
    const p2 = Math.max(0, 5.4 - Math.abs(x - 15.2) * 1.1);
    const p3 = Math.max(0, 2.8 - Math.abs(x - 11.5) * 1.0);
    ridge[x] = Math.round(12.6 - Math.max(p1, p2, p3));
    lit[x] = (x <= 7 || (x >= 12 && x <= 15)) ? 1 : 0;
  }

  const STARS = [
    [5, 4, 0], [10, 4, 1], [13, 5, 2], [4, 7, 1], [11, 7, 0], [19, 7, 0]
  ];

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const shoreY = 13;

    // 1. Deep indigo starry night sky
    for (let y = 3; y < shoreY; y++) {
      for (let x = 3; x <= 20; x++) {
        px(x, y, SKY[Math.min(3, Math.floor((y - 3) / 2.6))]);
      }
    }

    // 2. Cute crescent moon at upper right
    px(17, 4, STAR_G); px(18, 4, STAR_G);
    px(18, 5, STAR_W);
    px(17, 6, STAR_G);

    // 3. Asynchronous twinkling starfield
    for (let i = 0; i < STARS.length; i++) {
      const [sx, sy, kind] = STARS[i];
      if (sy >= ridge[sx]) continue;
      const tw = Math.sin(ph * (1 + (i % 2)) + i * 2.1);
      if (tw > 0.2) px(sx, sy, STAR_W);
      else if (tw > -0.45) px(sx, sy, kind === 2 ? STAR_G : STAR_B);
    }

    // Fleeting shooting star
    if (f >= 10 && f <= 18) {
      const sp = (f - 10) / 8;
      const sx = Math.round(5 + sp * 8);
      const sy = Math.round(4 + sp * 2.8);
      px(sx, sy, STAR_W);
      if (sx - 1 >= 4) px(sx - 1, sy, STAR_B);
    }

    // 4. Snow-capped alpine peaks
    for (let x = 3; x <= 20; x++) {
      const top = ridge[x];
      for (let y = top; y < shoreY; y++) {
        const depth = y - top;
        const isLit = lit[x] === 1;
        px(x, y, depth <= 2 ? (isLit ? SNOW_L : SNOW_R) : (isLit ? MTN_L : MTN_R));
      }
    }

    // 5. Tiny dark shoreline pine silhouettes
    for (const tx of [4, 11, 18, 19]) {
      px(tx, shoreY - 1, PINE);
      px(tx, shoreY - 2, PINE);
    }

    // 6. Calm mirror lake with clean inverted snowy peak reflections & horizontal ripples
    for (let y = shoreY; y <= 20; y++) {
      const dist = y - shoreY;
      for (let x = 3; x <= 20; x++) {
        const mDepth = Math.floor((shoreY - ridge[x]) * 0.9);
        let c = LAKE[Math.min(3, Math.floor(dist / 2.2))];
        if (dist === 0) c = LAKE[3];
        else if (dist < mDepth) {
          c = (mDepth - dist <= 2 && lit[x]) ? REF_SNOW : (lit[x] ? LAKE[2] : LAKE[0]);
        }
        px(x, y, c);
      }
    }

    // Gentle drifting horizontal moonlight shimmer lines
    const rShift = Math.round(Math.sin(ph) * 1.6);
    for (let i = 0; i < 3; i++) {
      const ry = 14 + i * 2;
      const rx = 5 + ((i * 5 + rShift + 18) % 10);
      px(rx, ry, RIP);
      px(rx + 1, ry, i === 0 ? STAR_W : RIP);
    }

    // Dark rocky bottom corners anchoring vignette
    px(3, 19, ROCK); px(3, 20, ROCK); px(4, 20, ROCK);
    px(20, 19, ROCK); px(20, 20, ROCK); px(19, 20, ROCK);

    // 7. Crisp inner highlight rim + bold dark rounded card outline
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        const onOuter = !inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1);
        if (onOuter) {
          buf[y * S + x] = K;
        } else {
          const nearOuter = !inCard(x - 2, y) || !inCard(x + 2, y) || !inCard(x, y - 2) || !inCard(x, y + 2);
          if (nearOuter && (x === 3 || y === 3 || x === 20 || y === 20)) {
            if (y === 3 || x === 3) buf[y * S + x] = RIM_T;
            else if (y === 20 || x === 20) buf[y * S + x] = RIM_B;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return starry_alpine_lake_8bit;
},
function(){
const red_brick_corner_step_8bit = (() => {
  // 蔦が這う赤レンガの段差足場　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2e1816";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (let k = 0; k < post.length; k++) {
      const [x, y, c] = post[k];
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const MORT = "#e0ccb2";
  const MORT_D = "#ad8f74";
  const TOP_L = "#f2a072";
  const TOP_M = "#de734a";
  const TOP_D = "#c95b38";
  const FR_L = "#cf5f3e";
  const FR_M = "#b03d27";
  const FR_D = "#7d251b";
  const SD_L = "#8a3424";
  const SD_M = "#69211a";
  const SD_D = "#4a1714";
  const VINE = "#295428";
  const LEAF_L = "#a8eb6e";
  const LEAF_M = "#52a840";
  const LEAF_D = "#28592b";
  const POLLEN = "#fff4a8";

  function brickWallL(x0, y0, w, h) {
    for (let i = 0; i < w; i++) {
      const base = y0 + Math.floor(i * 0.5);
      for (let j = 0; j < h; j++) {
        const isGap = (j % 2 === 1) && ((i + (j === 3 ? 2 : 0)) % 4 === 0);
        if (j === 0) px(x0 + i, base + j, MORT);
        else if (isGap) px(x0 + i, base + j, MORT);
        else px(x0 + i, base + j, j === 1 ? FR_L : j >= h - 1 ? FR_D : FR_M);
      }
    }
  }

  function brickWallR(x0, y0, w, h) {
    for (let i = 0; i < w; i++) {
      const base = y0 - Math.floor(i * 0.5);
      for (let j = 0; j < h; j++) {
        const isGap = (j % 2 === 1) && ((i + (j === 3 ? 2 : 0)) % 4 === 0);
        if (j === 0) px(x0 + i, base + j, MORT_D);
        else if (isGap) px(x0 + i, base + j, MORT_D);
        else px(x0 + i, base + j, j === 1 ? SD_L : j >= h - 1 ? SD_D : SD_M);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.9);

    // Lower wide isometric step block
    for (let y = 8; y <= 16; y++) {
      for (let x = 3; x <= 20; x++) {
        const dTop = Math.abs(x - 11.5) * 0.5 + Math.abs(y - 12.2);
        if (dTop <= 4.6) px(x, y, y < 12 ? TOP_L : TOP_M);
      }
    }
    brickWallL(3, 12, 9, 4);
    brickWallR(12, 16, 9, 4);

    // Upper stepped corner block (clear crisp raised L-step!)
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 16; x++) {
        const u = (x - 9.5) * 0.5 + (y - 7.5);
        const v = -(x - 9.5) * 0.5 + (y - 7.5);
        if (Math.abs(u) <= 3.7 && Math.abs(v) <= 2.3) {
          px(x, y, y < 7 ? TOP_L : TOP_D);
        }
      }
    }
    brickWallL(3, 8, 5, 4);
    brickWallR(8, 10, 9, 4);

    // Crisp bright terracotta bevel lip edges separating upper & lower treads
    for (let i = 0; i < 5; i++) px(3 + i, 8 + Math.floor(i * 0.5), TOP_L);
    for (let i = 0; i < 9; i++) px(3 + i, 12 + Math.floor(i * 0.5), TOP_L);

    // Subtle mortar accents on flat treads
    px(10, 6, MORT); px(13, 12, MORT); px(15, 13, MORT);

    // Lush swaying green ivy cascading down upper-right & lower-right corners
    px(13, 7, LEAF_L); px(14, 7, LEAF_L); px(15, 7, LEAF_M); px(16, 8, LEAF_D);
    const v1 = [
      [15, 8], [15, 9], [16, 10], [16, 11], [16 + sway, 12],
      [17 + sway, 13], [17 + sway, 14], [18 + sway, 15],
      [18 + sway, 16], [17 + sway, 17], [18 + sway, 18]
    ];
    for (let i = 0; i < v1.length; i++) {
      const [vx, vy] = v1[i];
      if (vy > 19 || vx > 20) continue;
      px(vx, vy, i % 3 === 0 ? LEAF_L : i % 2 === 0 ? LEAF_M : VINE);
      if (i % 2 === 1 && vx - 1 >= 3) px(vx - 1, vy, LEAF_M);
    }
    // Small moss accent nestled in lower left corner
    px(8, 11, LEAF_L); px(9, 11, LEAF_D);
    px(5, 16, LEAF_M);

    // Tiny sunlit pollen mote drifting near leaves
    const py = 7 + Math.round((f / N) * 8);
    if (py <= 15) dot(19 + (Math.sin(ph) > 0 ? 1 : 0), py, POLLEN);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return red_brick_corner_step_8bit;
},
function(){
const embroidered_apron_pocket_8bit = (() => {
  // 小花刺繍入りの赤いカフェエプロン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#36111b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const R0 = "#5e1220";
  const R1 = "#941e32";
  const R2 = "#c93645";
  const R3 = "#e85d63";
  const R4 = "#f78c8c";
  const CW = "#ffffff";
  const CM = "#e8edf5";
  const CS = "#bcc4d1";
  const GOLD = "#f7d060";
  const PINK = "#fa94b6";
  const LEAF = "#4e9e54";
  const LEAF_B = "#82d175";

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.8;
    const ribL = Math.round(Math.sin(ph) * 0.8);
    const ribR = Math.round(Math.sin(ph + 1.0) * 0.8);

    // Wide open airy neck strap arch leaving clear transparent opening (x=9..14, y=4..6)!
    for (let x = 9; x <= 14; x++) px(x, 3, x <= 11 ? R3 : R2);
    px(8, 4, R3); px(15, 4, R1);
    px(7, 5, R3); px(16, 5, R1);
    px(7, 6, R2); px(16, 6, R1);
    px(7, 7, R2); px(16, 7, R0);

    // Classic rectangular apron bib (x=7..16, y=8..11)
    for (let y = 8; y <= 11; y++) {
      for (let x = 7; x <= 16; x++) {
        let c = R2;
        if (y === 8) c = R4;
        else if (x === 7) c = R3;
        else if (x === 16) c = R0;
        else if (x === 15) c = R1;
        px(x, y, c);
      }
    }
    // Cute gold buttons anchoring neck strap to top corners of bib
    px(7, 8, GOLD); px(16, 8, GOLD);

    // Wide waistband belt + fluttering ribbon ties extending cleanly sideways
    for (let x = 6; x <= 17; x++) px(x, 12, x > 14 ? R1 : R3);
    px(5, 11, R2); px(4, 12 + ribL, R3); px(3, 13 + ribL, R1);
    px(18, 11, R1); px(19, 12 + ribR, R2); px(20, 13 + ribR, R0);

    // Gently swaying flared pleated red linen skirt (y=13..20)
    for (let y = 13; y <= 20; y++) {
      const v = (y - 13) / 7;
      const sx = Math.round(sway * v * v);
      const hw = Math.round(5 + v * 2.0);
      for (let x = 11 - hw + sx; x <= 12 + hw + sx; x++) {
        const pleat = Math.sin(((x - (11.5 + sx)) / Math.max(1, hw)) * Math.PI * 2.5);
        let c = R2;
        if (y === 13) c = R0;
        else if (pleat < -0.5) c = R0;
        else if (pleat < -0.1 || x >= 12 + hw + sx) c = R1;
        else if (pleat > 0.5 && x < 14 + sx) c = R4;
        else if (pleat > 0.15) c = R3;
        px(x, y, c);
      }
    }

    // Crisp cream-white rounded pocket sewn on front skirt (y=14..18)
    const ps = Math.round(sway * 0.35);
    for (let y = 14; y <= 18; y++) {
      for (let x = 8 + ps; x <= 15 + ps; x++) {
        if (y === 18 && (x === 8 + ps || x === 15 + ps)) continue;
        let c = CM;
        if (y === 14) c = CW;
        else if (x === 15 + ps || y === 18) c = CS;
        else if (x === 8 + ps) c = CW;
        px(x, y, c);
      }
    }
    for (let x = 9 + ps; x <= 14 + ps; x += 2) px(x, 14, R2);

    // Adorable embroidered daisy + pink blossoms + green leaves on pocket
    px(11 + ps, 16, GOLD); px(12 + ps, 16, CW);
    px(11 + ps, 15, CW); px(10 + ps, 16, CW);
    px(9 + ps, 16, PINK); px(14 + ps, 16, PINK);
    px(10 + ps, 17, LEAF); px(11 + ps, 17, LEAF_B); px(12 + ps, 17, LEAF); px(13 + ps, 17, LEAF_B);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return embroidered_apron_pocket_8bit;
},
function(){
const cinnamon_apple_cider_8bit = (() => {
  // シナモン棒添えの温かアップルサイダー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#331c17";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (let k = 0; k < post.length; k++) {
      const [x, y, c] = post[k];
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const G_W = "#ffffff";
  const G_L = "#e2f2fc";
  const G_M = "#b0cde0";
  const G_D = "#6d8da6";
  const C0 = "#662406";
  const C1 = "#9e3f0b";
  const C2 = "#d9741a";
  const C3 = "#f5a933";
  const C4 = "#ffe07d";
  const CINN_L = "#c97a42";
  const CINN_M = "#8c4820";
  const CINN_D = "#4a200e";
  const PEEL = "#cc2b33";
  const FLESH = "#fff4d1";
  const SEED = "#47200f";
  const STEAM1 = "#9c948c";
  const STEAM2 = "#c9c1b8";

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) > 0.35 ? 1 : 0;

    // Thick clear glass D-handle on the right
    px(16, 11, G_L); px(17, 11, G_W); px(18, 12, G_L);
    px(19, 13, G_M); px(19, 14, G_M); px(19, 15, G_D);
    px(18, 16, G_D); px(17, 17, G_D); px(16, 17, G_M);

    // Two cinnamon sticks leaning out upper-right rim
    px(12, 9, CINN_M); px(13, 8, CINN_L); px(14, 7, CINN_M); px(15, 6, CINN_L); px(16, 5, CINN_L);
    px(13, 9, CINN_D); px(14, 8, CINN_D); px(15, 7, CINN_M); px(16, 6, CINN_D);
    px(10, 9, CINN_L); px(11, 8, CINN_M); px(12, 7, CINN_L); px(13, 6, CINN_D);

    // Heavy clear glass mug body filled with smooth warm glowing amber cider
    for (let y = 9; y <= 20; y++) {
      const x0 = y === 20 ? 6 : 5;
      const x1 = y === 20 ? 14 : 15;
      for (let x = x0; x <= x1; x++) {
        if (y === 9) {
          px(x, y, x <= 7 || x >= 13 ? G_L : C3);
        } else if (y === 19 || y === 20) {
          px(x, y, x <= 7 ? G_W : x >= 13 ? G_D : G_M);
        } else if (x === 5) {
          px(x, y, G_L);
        } else if (x === 15) {
          px(x, y, G_D);
        } else {
          const u = (x - 10) / 5;
          const v = (y - 10) / 9;
          const lum = 0.78 - Math.abs(u + 0.1) * 0.42 - v * 0.36 + Math.sin(u * 3 + v * 4 - ph) * 0.14;
          px(x, y, lum > 0.62 ? C4 : lum > 0.40 ? C3 : lum > 0.18 ? C2 : lum > -0.02 ? C1 : C0);
        }
      }
    }

    // Crisp glass specular streak on left inner wall
    for (let y = 11; y <= 17; y++) px(6, y, y % 2 === 0 ? G_W : G_L);

    // Floating red-rimmed apple slice peeking inside top surface
    const ay = 10 + bob;
    px(7, ay, PEEL); px(8, ay, FLESH); px(9, ay, SEED); px(10, ay, FLESH); px(11, ay, PEEL);
    px(8, ay + 1, PEEL); px(9, ay + 1, PEEL); px(10, ay + 1, PEEL);
    px(13, ay, C4);

    // Fragrant waving steam ribbons visible on light & dark backgrounds
    for (let k = 0; k < 2; k++) {
      const sp = ((f / N) + k * 0.5) % 1;
      for (let s = 0; s < 3; s++) {
        const life = (sp + s * 0.18) % 1;
        const sy = Math.round(7 - life * 4.2);
        const sx = Math.round((7 + k * 4) + Math.sin(life * Math.PI * 2.5 + k + ph) * 1.1);
        if (sy >= 3 && sy <= 7) dot(sx, sy, life < 0.55 ? STEAM2 : STEAM1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cinnamon_apple_cider_8bit;
}
]);
