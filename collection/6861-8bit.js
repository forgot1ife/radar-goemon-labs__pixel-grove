window.pixelBatch("6861-8bit",[
function(){
const blue_morning_glory_vine_8bit = (() => {
  // 朝日に開く青い朝顔のつる花　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1d2030";
  const B0 = "#15368f", B1 = "#2968de", B2 = "#61a9ff", B3 = "#c7e4ff";
  const ST = "#f5fbff";
  const TH = "#f2be35";
  const L0 = "#1f613b", L1 = "#3da152", L2 = "#7ed96c";
  const DW = "#b8f0ff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function blossom(cx, cy, r, ph) {
    for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
      for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
        const d = Math.hypot(ox, oy);
        const a = Math.atan2(oy, ox);
        const lobe = Math.cos(a * 5 - Math.PI * 0.5);
        const maxR = r * (0.9 + 0.13 * lobe);
        if (d > maxR) continue;
        const rn = d / maxR;
        let c;
        if (rn < 0.24) c = TH;
        else if (lobe > 0.5 && rn < 0.86) c = ST;
        else if (Math.abs(Math.sin(a * 2.5 - Math.PI * 0.25)) < 0.16 && rn < 0.68) c = B3;
        else if (rn > 0.82 && oy < 1) c = B2;
        else if (rn < 0.45) c = B0;
        else c = oy < 0 ? B1 : B0;
        px(cx + ox, cy + oy, c);
      }
    }
    px(cx, cy, TH);
    if (Math.sin(ph) > 0.35) px(cx - 2, cy + 2, DW);
  }

  function leaf(cx, cy, dir) {
    // Plump heart-shaped morning glory leaf
    px(cx, cy, L1); px(cx + dir, cy, L2);
    px(cx - dir, cy + 1, L1); px(cx, cy + 1, L2); px(cx + dir, cy + 1, L1); px(cx + 2 * dir, cy + 1, L0);
    px(cx, cy + 2, L0); px(cx + dir, cy + 2, L1); px(cx + 2 * dir, cy + 2, L0);
    px(cx + dir, cy + 3, L0);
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
    const ph = (f / N) * Math.PI * 2;
    const sw = Math.round(Math.sin(ph) * 0.6);

    // Graceful green climbing vine curving bottom-left -> top-right
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const vx = 4 + t * 15 + Math.sin(t * 5.2) * 1.1 + sw * t * 0.5;
      const vy = 19 - t * 15;
      px(vx, vy, s % 4 === 0 ? L2 : L0);
    }
    // Cute curling top tendril
    px(19 + sw, 4, L1); px(20 + sw, 5, L1); px(19 + sw, 6, L2);

    // Supporting heart leaves tucked neatly around stem
    leaf(6, 15, 1);
    leaf(16, 15, -1);
    leaf(6 + sw, 5, 1);

    // Spiral unopened blue bud tucked lower-left
    px(5, 11, L1); px(4, 10, B2); px(4, 9, B3);

    // Small companion blossom upper-right
    px(16 + sw, 7, B1); px(17 + sw, 7, B2);
    px(16 + sw, 8, TH); px(17 + sw, 8, B1);
    px(15 + sw, 8, B2); px(16 + sw, 9, B0);

    // Hero 5-lobed royal-blue trumpet morning glory with crisp white star!
    blossom(12 + sw, 11, 5.6, ph);

    // Dewdrop twinkle on right leaf
    if (Math.sin(ph + 2.4) > 0.35) {
      px(17, 15, "#ffffff");
      px(16, 15, DW);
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
return blue_morning_glory_vine_8bit;
},
function(){
const wooden_carpenter_mallet_8bit = (() => {
  // 堅木で作られた大工の木槌道具　12fps・24コマ
  const S = 24, N = 24;
  const K = "#26171d";
  const HD0 = "#4a2415", HD1 = "#7d4423", HD2 = "#b56c35", HD3 = "#e3a15f", HD4 = "#ffd496";
  const HN0 = "#6b4324", HN1 = "#ab723f", HN2 = "#e0aa6a", HN3 = "#fce0a8";
  const WD = "#2e1810";
  const SP0 = "#ffd45c", SP1 = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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

  function drawMallet(pivX, pivY, ang, sheen) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 2; y <= S - 3; y++) {
      for (let x = 2; x <= S - 3; x++) {
        const dx = x - pivX, dy = y - pivY;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        let col = "";

        // Ash wood handle
        if (v >= -8.5 && v <= 7.8 && Math.abs(u) <= (v < -6.8 ? 1.7 : 1.5)) {
          if (v < -7.5) col = Math.abs(u) < 0.7 ? WD : HN1;
          else if (v > -2.0 && v < -0.7) col = HN0;
          else col = u < -0.5 ? HN3 : u < 0.5 ? HN2 : HN1;
        }

        // Chamfered hardwood carpenter mallet head
        if (v >= -7.8 && v <= -1.2) {
          const vc = v + 4.5;
          const hw = 6.2 - (vc + 3.3) * 0.14;
          const cham = Math.abs(u) - (hw - 0.9) + Math.abs(vc) - 2.3;
          if (Math.abs(u) <= hw && Math.abs(vc) <= 3.3 && cham <= 0.8) {
            if (u < -hw + 1.8) col = vc > 1 ? HD2 : HD3; // lit left end-grain face
            else if (u > hw - 1.8) col = vc > 1 ? HD0 : HD1; // shaded right face
            else if (vc < -1.9) col = u < 1 ? HD4 : HD3; // top sunlit bevel
            else if (vc > 1.8) col = HD0; // bottom bevel shadow
            else col = (Math.abs(u - sheen) < 1.1) ? HD3 : (Math.round(vc) === 0 ? HD1 : HD2);
          }
        }
        if (col) px(x, y, col);
      }
    }
  }

  function scene(f) {
    let angDeg;
    if (f < 6) angDeg = 28 + Math.sin((f / 6) * Math.PI * 0.5) * 14;
    else if (f < 11) {
      const t = (f - 6) / 5;
      angDeg = 42 - t * t * 50;
    } else if (f < 14) {
      const t = (f - 11) / 3;
      angDeg = -8 + Math.sin(t * Math.PI) * 5;
    } else {
      const t = (f - 14) / 10;
      angDeg = -8 + (1 - Math.pow(1 - t, 2)) * 36;
    }

    const ang = (angDeg * Math.PI) / 180;
    const sheen = -5.5 + (f / N) * 11;
    drawMallet(11.5, 13.0, ang, sheen);

    // Crisp tap impact sparks near left striking face!
    if (f >= 11 && f <= 15) {
      const k = f - 11;
      px(3, 9 - Math.min(k, 2), SP1);
      px(2, 11, SP0);
      px(4, 7, SP0);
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
return wooden_carpenter_mallet_8bit;
},
function(){
const acorn_lantern_wisp_8bit = (() => {
  // どんぐり灯籠を提げる森火魔物　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1f162b";
  const W0 = "#2364c4", W1 = "#4eb2ff", W2 = "#a8e6ff", W3 = "#ffffff";
  const SH0 = "#4a2417", SH1 = "#8f4e2a", SH2 = "#cf844a";
  const CP0 = "#38211a", CP1 = "#6e4430";
  const EYE = "#151a33";
  const FR0 = "#2187ed", FR1 = "#5fdcff", FR2 = "#e8fdff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) {
      if (!out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.65);
    const sway = Math.round(Math.sin(ph * 2) * 0.7);
    const flk = (f % 6) < 3;

    // Curved waving blue spirit flame tail curling up-left from head (cute soft curl, NOT cone!)
    px(10 + sway, 3 + bob, W2);
    px(9 + sway, 4 + bob, W1); px(10 + sway, 4 + bob, W2); px(11 + sway, 4 + bob, W1);
    px(9, 5 + bob, W2); px(10, 5 + bob, W2); px(11, 5 + bob, W1); px(12, 5 + bob, W0);

    // Chubby round cyan-blue forest spirit head! (wider & softer)
    const headRows = [
      [8, 15],
      [7, 16],
      [7, 16],
      [7, 16],
      [8, 15]
    ];
    for (let j = 0; j < headRows.length; j++) {
      const y = 6 + j + bob;
      const [x0, x1] = headRows[j];
      for (let x = x0; x <= x1; x++) {
        px(x, y, j >= 3 ? W2 : (x < 10 ? W2 : x > 14 ? W0 : W1));
      }
    }
    // Adorable expressive eyes separated nicely + rosy cheeks + sweet smile!
    const blink = f >= 32;
    px(9, 8 + bob, EYE); px(14, 8 + bob, EYE);
    if (!blink) {
      px(9, 7 + bob, W3);
      px(14, 7 + bob, W3);
    }
    px(8, 9 + bob, FR1); px(15, 9 + bob, FR1);
    px(11, 9 + bob, EYE); px(12, 9 + bob, EYE);

    // Acorn lantern hugged snugly right underneath!
    const ly = 11 + bob;
    // Textured warm brown acorn cap lid (x=7..16)
    for (let x = 7; x <= 16; x++) {
      px(x, ly, (x & 1) ? CP1 : CP0);
      px(x, ly + 1, CP0);
    }
    px(8, ly - 1, CP1); px(15, ly - 1, CP0);
    // Tiny cute blue spirit hands hugging acorn cap edges cleanly!
    px(6, ly + 1, W2); px(17, ly + 1, W1);

    // Chestnut acorn lower lantern shell tapering smoothly to rounded tip
    const bodyRows = [
      [8, 15],
      [8, 15],
      [8, 15],
      [9, 14],
      [10, 13],
      [11, 12]
    ];
    for (let j = 0; j < bodyRows.length; j++) {
      const y = ly + 2 + j;
      const [x0, x1] = bodyRows[j];
      for (let x = x0; x <= x1; x++) {
        px(x, y, x <= 9 ? SH2 : x >= 14 ? SH0 : (j >= 4 ? SH0 : SH1));
      }
    }
    // Bright glowing cyan forest-fire opening with delicate wooden center bar
    px(10, ly + 3, FR1); px(11, ly + 3, flk ? FR2 : FR1); px(12, ly + 3, FR1); px(13, ly + 3, FR0);
    px(10, ly + 4, FR1); px(11, ly + 4, FR2); px(12, ly + 4, flk ? FR2 : FR1); px(13, ly + 4, FR1);
    px(10, ly + 5, FR0); px(11, ly + 5, SH0); px(12, ly + 5, FR1); px(13, ly + 5, FR0);

    // Tiny clean drifting cyan ember motes (soft dots, NO black wrench shape!)
    const m1 = 17 - Math.floor((f / N) * 12);
    const m2 = 17 - Math.floor((((f / N + 0.5) % 1) * 12));
    if (m1 >= 4 && m1 <= 16) dot(4, m1, FR1);
    if (m2 >= 4 && m2 <= 16) dot(19, m2, FR2);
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
return acorn_lantern_wisp_8bit;
},
function(){
const barista_latte_pourer_8bit = (() => {
  // ラテアートを描く笑顔のバリスタ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#261820";
  const SK0 = "#cc8566", SK1 = "#f5bd9a", SK2 = "#ffe2cf";
  const CK = "#f0857d";
  const HR0 = "#3b2019", HR1 = "#6e4232";
  const SH0 = "#cfc4b6", SH1 = "#f7f2ea";
  const AP0 = "#522f20", AP1 = "#8f5438";
  const PT = "#2f3952";
  const ST0 = "#586882", ST1 = "#8fa2bd", ST2 = "#dce6f5";
  const MG0 = "#a9bad1", MG1 = "#eef3fa";
  const CF = "#4f2a16";
  const MK = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) {
      if (!out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.45);
    const pour = (f % 6) < 3;

    // Barista standing neatly on left (x=4..9)
    // Brown cafe cap + espresso hair
    px(4, 4 + bob, AP1); px(5, 4 + bob, AP1); px(6, 4 + bob, AP1); px(7, 4 + bob, AP0);
    px(5, 5 + bob, AP1); px(6, 5 + bob, AP0); px(7, 5 + bob, AP0); px(8, 5 + bob, AP0); px(9, 5 + bob, AP1);
    px(3, 6 + bob, HR0); px(3, 7 + bob, HR0); px(3, 8 + bob, HR0);
    px(4, 6 + bob, HR1); px(5, 6 + bob, HR1); px(6, 6 + bob, HR0);
    // Warm smiling face
    for (let y = 7; y <= 9; y++) {
      for (let x = 4; x <= 8; x++) px(x, y + bob, x > 7 ? SK0 : (y === 7 && x === 5 ? SK2 : SK1));
    }
    px(5, 8 + bob, HR0); px(7, 8 + bob, HR0);
    px(4, 9 + bob, CK); px(8, 9 + bob, CK);
    px(6, 9 + bob, HR1);

    // Cream shirt torso & brown cafe apron
    for (let y = 10; y <= 13; y++) {
      for (let x = 3; x <= 8; x++) px(x, y + bob, x > 6 ? SH0 : SH1);
    }
    for (let y = 11; y <= 17; y++) {
      for (let x = 4; x <= 7; x++) px(x, y, y === 14 ? AP0 : (x === 4 ? AP1 : AP0));
    }
    px(3, 14, SH1); px(3, 15, SH0);
    // Dark trousers & shoes grounded at y=19
    px(4, 18, PT); px(5, 18, PT); px(6, 18, PT); px(7, 18, PT);
    px(3, 19, HR0); px(4, 19, HR0); px(6, 19, HR0); px(7, 19, HR0);

    // Reaching arms holding mug & pitcher (clean gap around espresso mug!)
    px(9, 13, SH1); px(10, 14, SH0); px(11, 15, SK1);
    px(9, 10 + bob, SH1); px(10, 9 + bob, SH1); px(11, 8 + bob, SK1);

    // Distinct wider white ceramic cafe mug + saucer on right (x=13..18, y=14..19)
    for (let y = 15; y <= 18; y++) {
      for (let x = 13; x <= 18; x++) px(x, y, x <= 14 ? MG1 : MG0);
    }
    for (let x = 12; x <= 19; x++) px(x, 19, x < 16 ? MG1 : MG0);
    px(19, 15, MG1); px(19, 16, MG0); px(19, 17, MG0);
    // Distinct dark brown espresso top + blooming white latte heart!
    for (let x = 13; x <= 18; x++) px(x, 14, CF);
    if (Math.sin(ph) > -0.3) {
      px(14, 14, MK); px(15, 14, MK); px(16, 14, MK);
    } else {
      px(15, 14, MK);
    }

    // Distinct cool-steel metallic milk pitcher tilted above-right of mug!
    const py = 7 + bob;
    px(15, py, ST2); px(16, py, ST1); px(17, py, ST0);
    px(14, py + 1, ST1); px(15, py + 1, ST2); px(16, py + 1, ST1); px(17, py + 1, ST0); px(18, py + 1, ST0);
    px(16, py + 2, ST0); px(17, py + 2, ST0); px(18, py + 2, SK1);

    // Thin glistening white milk stream pouring clearly across OPEN space into brown espresso!
    for (let y = py + 2; y <= 13; y++) {
      px(15, y, ((y + (pour ? 1 : 0)) & 1) ? MK : ST2);
    }

    // Soft steam dot rising delicately above mug
    const st = Math.floor((f / N) * 4);
    const sy = 12 - st;
    if (sy >= 6 && sy <= 12) {
      dot(19 - (st & 1), sy, "#edf2fa");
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
return barista_latte_pourer_8bit;
},
function(){
const chat_bubble_typing_ui_8bit = (() => {
  // 三点が弾む入力中チャット吹き出し　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1b2540";
  const B0 = "#1c5ca3", B1 = "#3088d9", B2 = "#59baf7", B3 = "#a1e0ff", B4 = "#e8f9ff";
  const D0 = "#c2e4fc", D1 = "#ffffff";
  const SH = "#226bbf";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
    const t = f / N;
    const by = Math.round(Math.sin(t * Math.PI * 2) * 0.35);

    // Glossy sky-blue rounded speech bubble (x=3..20, y=5..16 -> outline 2..21)
    for (let y = 5; y <= 16; y++) {
      const cut = (y === 5 || y === 16) ? 2 : (y === 6 || y === 15) ? 1 : 0;
      for (let x = 3 + cut; x <= 20 - cut; x++) {
        let c = B2;
        if (y === 5) c = B3;
        else if (y === 6) c = (x >= 6 && x <= 14) ? B4 : B3;
        else if (y === 7) c = (x >= 5 && x <= 12) ? B4 : B2;
        else if (y === 15) c = B1;
        else if (y === 16) c = B0;
        else if (x >= 19) c = B1;
        px(x, y + by, c);
      }
    }
    // Smooth curved bottom-left speech tail
    px(6, 17 + by, B1); px(7, 17 + by, B1); px(8, 17 + by, B0);
    px(5, 18 + by, B1); px(6, 18 + by, B0);
    px(5, 19 + by, B0);

    // Sweeping glossy top rim glint
    const gx = 6 + Math.floor(((t * 1.3) % 1) * 12);
    if (gx >= 5 && gx <= 17) {
      px(gx, 5 + by, B4);
      px(gx + 1, 5 + by, D1);
    }

    // Perfectly symmetric 3 plump white typing dots (x=6..7, 11..12, 16..17!)
    const xs = [6, 11, 16];
    const baseY = 11 + by;
    for (let i = 0; i < 3; i++) {
      const local = ((f - i * 11 + N) % N) / 13;
      let jump = 0;
      if (local >= 0 && local <= 1) jump = Math.round(Math.sin(local * Math.PI) * 2.4);
      const dx = xs[i];
      const dy = baseY - jump;
      px(dx, baseY + 2, SH); px(dx + 1, baseY + 2, SH);
      px(dx, dy, D1); px(dx + 1, dy, D1);
      px(dx, dy + 1, D1); px(dx + 1, dy + 1, D0);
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
return chat_bubble_typing_ui_8bit;
},
function(){
const chinchilla_dust_roll_8bit = (() => {
  // もふもふ灰色の丸いチンチラ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#262030";
  const F0 = "#625e78", F1 = "#918ea6", F2 = "#c4c1d4", F3 = "#f2f0f7";
  const BL = "#edeaec";
  const PK0 = "#b86f83", PK1 = "#f0a3b5", PK2 = "#ffd1dc";
  const EYE = "#181524";
  const WH = "#ffffff";
  const SP = "#ffe07d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
    const ph = (f / N) * Math.PI * 2;
    const wiggle = Math.round(Math.sin(ph * 2) * 0.45);
    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 0.5);
    const cx = 10 + wiggle;
    const cy = 12 - hop;

    // Big fluffy curled gray plumed tail rising behind right side!
    const tSw = Math.round(Math.sin(ph * 2) * 0.7);
    px(15, 16, F0); px(16, 16, F1); px(17, 16, F0);
    px(16, 15, F2); px(17, 15, F1); px(18, 15, F0);
    px(17, 14, F2); px(18, 14, F1); px(19, 14, F0);
    px(17 + tSw, 13, F3); px(18 + tSw, 13, F2); px(19 + tSw, 13, F0);
    px(17 + tSw, 12, F3); px(18 + tSw, 12, F1); px(19 + tSw, 12, F0);
    px(18 + tSw, 11, F2); px(19 + tSw, 11, F1);

    // Big velvety round ears with pink hollows!
    const ear = (ex, ey, side) => {
      px(ex - 1, ey, F1); px(ex, ey, F2); px(ex + 1, ey, F0);
      px(ex - 1, ey + 1, F1); px(ex, ey + 1, PK1); px(ex + 1, ey + 1, PK0);
      px(ex - 1, ey + 2, F0); px(ex, ey + 2, PK2); px(ex + 1, ey + 2, side > 0 ? F0 : PK1);
    };
    ear(cx - 3, cy - 8, -1);
    ear(cx + 3, cy - 8, 1);

    // Cute tiny pink hind feet peeking below
    px(cx - 3, 19, PK1); px(cx - 2, 19, PK0);
    px(cx + 2, 19, PK1); px(cx + 3, 19, PK0);

    // Chubby round pear-shaped silky gray body (y=cy+1..18)
    const bodyRows = [
      [-4, 4], [-5, 5], [-5, 5], [-5, 5], [-4, 4], [-3, 3]
    ];
    for (let j = 0; j < bodyRows.length; j++) {
      const y = cy + 1 + j;
      for (let ox = bodyRows[j][0]; ox <= bodyRows[j][1]; ox++) {
        px(cx + ox, y, ox < -2 ? F2 : ox > 3 ? F0 : F1);
      }
    }
    // Plush cream-white belly oval
    for (let y = cy + 3; y <= cy + 6; y++) {
      for (let ox = -2; ox <= 2; ox++) px(cx + ox, y, BL);
    }

    // Fluffy round head (y=cy-5..cy+1)
    const headRows = [
      [-3, 3], [-4, 4], [-5, 5], [-5, 5], [-4, 4], [-3, 3]
    ];
    for (let j = 0; j < headRows.length; j++) {
      const y = cy - 5 + j;
      for (let ox = headRows[j][0]; ox <= headRows[j][1]; ox++) {
        px(cx + ox, y, j === 0 ? F3 : ox < -2 ? F2 : ox > 3 ? F0 : F1);
      }
    }
    // Soft pale cheeks
    px(cx - 3, cy - 1, BL); px(cx + 3, cy - 1, BL);
    // Big glossy adorable dark eyes with bright catchlight!
    px(cx - 2, cy - 2, EYE); px(cx - 3, cy - 2, EYE); px(cx - 3, cy - 3, WH);
    px(cx + 2, cy - 2, EYE); px(cx + 3, cy - 2, EYE); px(cx + 2, cy - 3, WH);
    // Rosy blush + tiny pink button nose + cute w-mouth
    px(cx - 4, cy - 1, PK2); px(cx + 4, cy - 1, PK2);
    px(cx, cy - 1, PK1);
    // Delicate dark whiskers
    px(cx - 6, cy - 2, F0); px(cx + 6, cy - 2, F0);

    // Tiny pink clasped paws pressed happily on chest!
    const pb = (f % 6) < 3 ? 0 : 1;
    px(cx - 1, cy + 2 + pb, PK2); px(cx + 1, cy + 2 + pb, PK1);
    px(cx, cy + 2 + pb, PK0);

    // Joyful tiny spark dots beside cheeks!
    if ((f % 8) < 4) {
      px(3, 8, SP); px(18, 6, SP);
    } else {
      px(3, 7, SP); px(19, 7, SP);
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
return chinchilla_dust_roll_8bit;
},
function(){
const glazed_mitarashi_bowl_8bit = (() => {
  // とろり餡かけの焼きみたらし団子　12fps・36コマ
  const S = 24, N = 36;
  const K = "#24151c";
  const BW0 = "#1c2645", BW1 = "#324575", BW2 = "#5b77b3", BW3 = "#a4bade";
  const DG0 = "#e3c598", DG1 = "#fff6e3";
  const GL0 = "#a84a0c", GL1 = "#e8841e", GL2 = "#ffc957", GL3 = "#ffffff";
  const SK0 = "#8a6032", SK1 = "#e0b575";
  const SM = "#edf2fa";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }

  function dango(cx, cy, sh) {
    // Plump bright toasted mochi ball crowned with glossy amber glaze cap!
    px(cx - 1, cy - 1, GL1); px(cx, cy - 1, sh ? GL3 : GL2); px(cx + 1, cy - 1, GL0);
    px(cx - 1, cy, DG1); px(cx, cy, DG1); px(cx + 1, cy, DG0);
    px(cx - 1, cy + 1, DG0); px(cx, cy + 1, DG1); px(cx + 1, cy + 1, DG0);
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
    for (const [x, y, c] of post) {
      if (!out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const ph = t * Math.PI * 2;
    const sh = Math.sin(ph);

    // Indigo ceramic stoneware bowl (y=13..19, interior x=4..19)
    const rows = [
      [4, 19],
      [4, 19],
      [5, 18],
      [6, 17],
      [7, 16],
      [8, 15],
      [9, 14]
    ];
    for (let j = 0; j < rows.length; j++) {
      const y = 13 + j;
      const [x0, x1] = rows[j];
      for (let x = x0; x <= x1; x++) {
        let c = x < x0 + 3 ? BW2 : x > x1 - 3 ? BW0 : BW1;
        if (j === 0) c = x < 12 ? BW3 : BW2;
        if (j === 2 && x < 14) c = BW2;
        if (j === rows.length - 1) c = BW0;
        px(x, y, c);
      }
    }
    // Rich pooled amber mitarashi sauce inside bowl rim
    for (let x = 5; x <= 18; x++) {
      px(x, 13, ((x + Math.round(sh * 2)) % 5 === 0) ? GL2 : GL1);
    }

    // Two creamy glazed dango nestled softly inside sauce pool
    px(5, 12, DG0); px(6, 12, GL1); px(7, 12, DG1);
    px(15, 12, DG1); px(16, 12, GL1); px(17, 12, DG0);

    // Diagonal bamboo skewer sticking out bottom-left -> top-right
    px(3, 12, SK1); px(4, 12, SK0); px(5, 11, SK1);
    px(18, 7, SK1); px(19, 6, SK0);

    // Hero 3 crisp plump toasted mitarashi dango skewered clearly across bowl!
    dango(7, 10, sh > 0.45);
    dango(11, 9, sh > -0.25 && sh < 0.55);
    dango(15, 8, sh < -0.35);

    // Glossy amber drip stretching softly down front bowl rim!
    const drip = Math.round(1 + (0.5 + 0.5 * sh));
    px(11, 13, GL2);
    px(11, 14, GL1);
    if (drip >= 2) px(11, 15, GL2);

    // Soft steam puffs rising lazily above hot dango (no black cross dots!)
    for (let i = 0; i < 2; i++) {
      const p = (t + i * 0.5) % 1;
      const sx = Math.round((i === 0 ? 7 : 13) + Math.sin(p * 6.28 + i) * 0.6);
      const sy = Math.round(6 - p * 3.5);
      if (sy >= 3) dot(sx, sy, SM);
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
return glazed_mitarashi_bowl_8bit;
},
function(){
const peace_sign_v_hand_8bit = (() => {
  // 元気いっぱいのピースサイン手元　12fps・24コマ
  const S = 24, N = 24;
  const K = "#261522";
  const SK0 = "#b56c55", SK1 = "#e39c79", SK2 = "#ffd0b0", SK3 = "#ffecde";
  const CF0 = "#1c587a", CF1 = "#3594c2", CF2 = "#c7f0ff";
  const SY = "#ffe066", SP = "#ff99cb", SC = "#7ee0ff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
    const ph = (f / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.1;
    const bob = Math.round(Math.abs(Math.sin(ph)) * 0.5);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 11.5, pivY = 18.5 - bob;
    const P = (x, y, c) => {
      const dx = x - pivX, dy = y - pivY;
      px(pivX + dx * ca - dy * sa, pivY + dx * sa + dy * ca, c);
    };

    // Bright sporty sky-blue striped wrist cuff (y=17..19)
    for (let x = 9; x <= 14; x++) {
      P(x, 17, x < 12 ? CF2 : CF1);
      P(x, 18, x < 13 ? CF1 : CF0);
      P(x, 19, x < 11 ? CF1 : CF0);
    }

    // Plump friendly palm cushion (wider so hand reads unmistakably!)
    for (let y = 11; y <= 16; y++) {
      const x0 = y <= 14 ? 7 : 8;
      const x1 = y <= 14 ? 16 : 15;
      for (let x = x0; x <= x1; x++) {
        P(x, y, x <= 8 ? SK3 : x >= 15 ? SK0 : (y < 14 ? SK2 : SK1));
      }
    }

    // Straight crisp rounded index finger (LEFT slant of V, NO hook!)
    for (let k = 0; k < 7; k++) {
      const x = 9 - Math.floor(k * 0.48);
      const y = 10 - k;
      P(x, y, SK3); P(x + 1, y, SK1);
    }
    // Straight crisp rounded middle finger (RIGHT slant of V, wide open gap!)
    for (let k = 0; k < 7; k++) {
      const x = 13 + Math.floor(k * 0.42);
      const y = 10 - k;
      P(x, y, SK2); P(x + 1, y, SK0);
    }
    // Subtle dark crease between base of V fingers
    P(11, 10, SK0); P(12, 10, SK0);

    // Distinct curled ring & pinky fingers tucked neatly on right!
    P(13, 12, SK1); P(14, 12, SK1); P(15, 12, SK0);
    P(13, 13, SK0); P(14, 13, SK0); P(15, 13, SK0);
    P(14, 14, SK1); P(15, 14, SK0);
    P(12, 14, SK0);

    // Thumb folded warmly across curled fingers from left!
    P(8, 12, SK3); P(9, 12, SK2); P(10, 12, SK2); P(11, 12, SK2);
    P(8, 13, SK2); P(9, 13, SK2); P(10, 13, SK1); P(11, 13, SK0);

    // Joyful popping sparkle stars around V hand!
    const bursts = [
      [4, 5, 0, SY],
      [19, 5, 8, SP],
      [11, 3, 16, SC],
      [19, 11, 4, SY],
      [4, 11, 12, SC]
    ];
    for (const [bx, by, off, col] of bursts) {
      const age = (f - off + N) % N;
      if (age < 8) {
        px(bx, by - (age > 4 ? 1 : 0), col);
        if (age >= 2 && age <= 5) {
          px(bx - 1, by, "#ffffff");
          px(bx + 1, by, "#ffffff");
        }
      }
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
return peace_sign_v_hand_8bit;
},
function(){
const glass_eye_wash_cup_8bit = (() => {
  // 澄んだ水色のガラス洗眼カップ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#171d33";
  const C0 = "#103280", C1 = "#215ec7", C2 = "#4f9ef5", C3 = "#9ed8ff", C4 = "#e8f8ff";
  const W0 = "#6ec8ed", W1 = "#b8eeff", W2 = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
    const ph = (f / N) * Math.PI * 2;
    const slosh = Math.sin(ph);

    // Pedestal scalloped glass base foot (y=17..19)
    for (let x = 6; x <= 17; x++) px(x, 19, x < 11 ? C2 : C0);
    for (let x = 7; x <= 16; x++) px(x, 18, x < 10 ? C3 : x > 14 ? C0 : C1);
    for (let x = 9; x <= 14; x++) px(x, 17, x < 11 ? C3 : C1);

    // Slender fluted stem (y=13..16)
    for (let y = 13; y <= 16; y++) {
      px(10, y, y === 15 ? C4 : C3);
      px(11, y, C2);
      px(12, y, C1);
      px(13, y, C0);
    }

    // Ergonomic flared eye-wash cup bowl with curved saddle rim!
    for (let y = 4; y <= 12; y++) {
      const vt = (y - 4) / 8;
      const hw = vt < 0.35 ? 6.8 : 6.8 * Math.pow(Math.max(0.28, 1 - (vt - 0.35) * 0.95), 0.72);
      for (let x = Math.round(11.5 - hw); x <= Math.round(11.5 + hw); x++) {
        const nx = (x - 11.5) / Math.max(1, hw);
        const absN = Math.abs(nx);
        const rimTopY = 6.2 - absN * absN * 2.5;
        if (y < rimTopY) continue;

        // Open mouth shows crisp sloshing crystal-cyan rinse water!
        const inMouth = (y >= 5 && y <= 7 && absN < 0.85);
        if (inMouth) {
          const wl = 6.2 + nx * slosh * 0.95;
          if (y < wl) px(x, y, nx < 0 ? C3 : C1);
          else px(x, y, y - wl < 0.7 ? W2 : W1);
          continue;
        }

        // Translucent cobalt glass front wall with bold curved vertical shine band!
        let c = nx < -0.25 ? C2 : nx < 0.35 ? C1 : C0;
        if (nx > -0.78 && nx < -0.45 && y >= 7 && y <= 11) c = W2;
        else if (Math.abs(y - rimTopY) < 1.1) c = nx < 0.4 ? C4 : C3;
        else if (y === 8 || y === 9) {
          const wv = 8.4 + nx * slosh * 0.7;
          if (Math.abs(y - wv) < 0.6) c = C3;
          else if (y > wv && absN < 0.6) c = W0;
        }
        else if (nx > 0.55 && absN < 0.85) c = C3;
        px(x, y, c);
      }
    }

    // Crisp rim sparkle twinkling on cobalt lip!
    if (Math.sin(ph) > 0.35) px(5, 4, W2);
    if (Math.sin(ph + 2.4) > 0.35) px(17, 7, W2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return glass_eye_wash_cup_8bit;
},
function(){
const mini_air_purifier_cyl_8bit = (() => {
  // きれいな風を送る小型空気清浄機　12fps・36コマ
  const S = 24, N = 36;
  const K = "#212638";
  const W0 = "#8e9db5", W1 = "#c9d5e6", W2 = "#edf3fc", W3 = "#ffffff";
  const V0 = "#2a354d", V1 = "#5c6d8c";
  const A0 = "#349ee0", A1 = "#85dbff", A2 = "#e8faff";
  const FT = "#404a61";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) {
      if (!out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const ph = t * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // Tiny rubber feet under cylinder
    px(8, 20, FT); px(9, 20, FT);
    px(14, 20, FT); px(15, 20, FT);

    // Clean sleek satin-white cylindrical body (x=7..16, y=10..19)
    for (let y = 10; y <= 19; y++) {
      const cut = y === 19 ? 1 : 0;
      for (let x = 7 + cut; x <= 16 - cut; x++) {
        let c = x <= 8 ? W1 : x <= 10 ? W3 : x <= 13 ? W2 : x <= 14 ? W1 : W0;
        if (y === 14) c = W0; // sleek recessed mid seam
        // Subtle minimalist slate perforation dots (not harsh checkerboard!)
        if ((y === 16 || y === 18) && (x === 9 || x === 11 || x === 13 || x === 15)) {
          c = (x >= 11 && x <= 13) ? V1 : W0;
        }
        px(x, y, c);
      }
    }
    // Breathing cyan power button on front panel
    px(11, 12, glow > 0.45 ? A1 : A0);
    px(12, 12, A0);

    // Tilted oval top vent with glowing breathing cyan LED ring!
    for (let x = 7; x <= 16; x++) {
      const edge = (x === 7 || x === 16);
      px(x, 9, edge ? W2 : (glow > 0.5 ? A2 : A1));
      px(x, 10, edge ? W1 : (x >= 9 && x <= 14 ? V0 : A0));
    }
    for (let x = 8; x <= 15; x++) {
      px(x, 8, (x === 8 || x === 15) ? W3 : (glow > 0.5 ? A2 : A1));
    }
    px(11, 9, V1); px(12, 9, V1);

    // 3 soft gentle curling cyan purified air streams rising cleanly upward!
    const offs = [-3, 0, 3];
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 4; k++) {
        const y = 6 - k;
        if ((k - Math.floor(f / 3) + i * 2 + 36) % 4 >= 2) continue;
        const x = 11.5 + offs[i] + Math.round(Math.sin(k * 1.2 - ph + i * 1.8) * 0.7);
        if (y >= 3) dot(x, y, k < 2 ? A1 : A0);
      }
    }
    if (Math.sin(ph + 1.0) > 0.25) dot(11, 3, A2);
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
return mini_air_purifier_cyl_8bit;
}
]);
