window.pixelBatch("6881-8bit",[
function(){
const wooden_peg_doll_knight_8bit = (() => {
  // 小さな木製こけし騎士人形　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2e1c1a";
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

  const WOOD_L = "#fae9c8";
  const WOOD_M = "#e8c896";
  const WOOD_D = "#b88958";
  const STEEL_L = "#e8f0fa";
  const STEEL_M = "#9ab0c9";
  const STEEL_D = "#556882";
  const RED_L = "#ff8a80";
  const RED_M = "#d6383e";
  const RED_D = "#821d27";
  const GOLD_L = "#ffe078";
  const GOLD_D = "#c99224";
  const TUNIC_L = "#6794cc";
  const TUNIC_M = "#3c6499";
  const TUNIC_D = "#243e66";
  const BELT = "#52311b";
  const CHEEK = "#f59284";
  const BLADE_L = "#f2d8a6";
  const BLADE_D = "#b58b59";
  const SWOOSH = "#fff2b3";

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const hop = Math.round(Math.max(0, Math.sin(ph)) * 1.8);
    const baseY = 20 - hop;
    const cx = 11;
    const swing = -1.0 + Math.sin(ph - 0.5) * 0.9;
    const plumeX = Math.round(Math.sin(ph - 0.9) * 0.8);

    // 1. Turned wooden kokeshi peg-doll body
    for (let y = baseY - 7; y <= baseY; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        let c = TUNIC_M;
        if (y === baseY - 7) c = (x + y) % 2 === 0 ? STEEL_L : STEEL_M;
        else if (y === baseY - 4) c = x === cx ? GOLD_L : BELT;
        else if (y >= baseY - 1) c = x < cx ? WOOD_L : x === cx ? WOOD_M : WOOD_D;
        else {
          c = x < cx - 1 ? TUNIC_L : x > cx + 1 ? TUNIC_D : TUNIC_M;
          if (x === cx && y > baseY - 4) c = GOLD_D;
        }
        px(x, y, c);
      }
    }

    // 2. Plump round kokeshi head + painted steel helmet dome
    const hy = baseY - 11;
    for (let dy = -2; dy <= 3; dy++) {
      const hw = dy === -2 || dy === 3 ? 2 : 3;
      for (let dx = -hw; dx <= hw; dx++) {
        const y = hy + dy;
        const x = cx + dx;
        if (dy <= 0) {
          let c = dx < 0 ? STEEL_L : dx === 0 ? STEEL_M : STEEL_D;
          if (dy === 0 && Math.abs(dx) === 3) c = GOLD_D;
          if (dy === 0 && dx === 0) c = STEEL_L;
          px(x, y, c);
        } else {
          px(x, y, dx < 0 ? WOOD_L : dx > 1 ? WOOD_D : WOOD_M);
        }
      }
    }
    px(cx - 2, hy + 1, K); px(cx + 2, hy + 1, K);
    px(cx - 2, hy + 2, CHEEK); px(cx + 2, hy + 2, CHEEK);
    px(cx, hy + 2, K);

    // 3. Waving red horsehair crest plume atop helmet
    px(cx, hy - 3, GOLD_L);
    px(cx - 1 + plumeX, hy - 4, RED_L);
    px(cx + plumeX, hy - 4, RED_M);
    px(cx - 2 + plumeX, hy - 3, RED_D);
    if (hy - 5 >= 2) px(cx - 1 + plumeX, hy - 5, RED_L);

    // 4. Red heater shield with gold cross held on left
    const sx = cx - 5;
    const sy = baseY - 5;
    for (let dy = 0; dy <= 4; dy++) {
      const hw = dy < 3 ? 1 : 0;
      for (let dx = -hw; dx <= hw; dx++) {
        const cross = dx === 0 || dy === 1;
        px(sx + dx, sy + dy, cross ? GOLD_L : (dx < 0 ? RED_L : RED_M));
      }
    }
    px(sx - 2, sy, GOLD_D); px(sx - 2, sy + 1, GOLD_D);

    // 5. Swinging chunky wooden sword on right
    const shX = cx + 4;
    const shY = baseY - 5;
    px(shX, shY, GOLD_D);
    for (let s = 1; s <= 4; s++) {
      const bx = Math.round(shX + Math.cos(swing) * s);
      const by = Math.round(shY + Math.sin(swing) * s);
      px(bx, by, s === 1 ? GOLD_L : (s >= 3 ? BLADE_L : BLADE_D));
      if (s === 3 && bx + 1 <= 21) px(bx + 1, by, BLADE_D);
    }
    if (f >= 8 && f <= 20) {
      const rx = Math.round(shX + Math.cos(swing - 0.55) * 4.5);
      const ry = Math.round(shY + Math.sin(swing - 0.55) * 4.5);
      if (rx >= cx + 5 && rx <= 21) dot(rx, ry, SWOOSH);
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
return wooden_peg_doll_knight_8bit;
},
function(){
const stained_glass_butterfly_8bit = (() => {
  // ステンドグラスの青い蝶オーナメント　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c202e";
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

  const BRASS = "#e8c456";
  const BODY_L = "#5c6680";
  const BODY_D = "#2b3142";
  const G_ICE = "#e8fcff";
  const G_AQUA = "#8ce6ff";
  const G_SKY = "#42b8f5";
  const G_CER = "#2472d4";
  const G_COB = "#1943a3";
  const G_VIO = "#625cd9";
  const SPARKS = ["#ff8ad4", "#ffe766", "#78ffc0", "#7ae0ff", "#c7abff"];

  function drawWing(side, bx, cy, fold, glintPos) {
    // Strictly <= 7.6px horizontal wing reach so outline fits cleanly in x=2..21 (83.3% max!)
    const wMax = Math.min(8, Math.round(7.6 - fold * 1.5));
    for (let dy = -5; dy <= 2; dy++) {
      for (let dx = 1; dx <= wMax; dx++) {
        const x = bx + side * dx;
        const y = cy + dy;
        const nx = (dx - wMax * 0.5) / (wMax * 0.54);
        const ny = (dy + 1.5 - (dx - 3) * -0.22 + fold * 0.5) / 3.9;
        if (nx * nx + ny * ny > 1.0) continue;
        if (dx === Math.round(wMax * 0.55) && dy > -4) { px(x, y, K); continue; }
        if (dy === -1 && dx > 2 && dx < wMax - 1) { px(x, y, K); continue; }
        const gl = Math.abs(dx - glintPos) < 1.1;
        if (gl) px(x, y, G_ICE);
        else if (dy < -2) px(x, y, dx > wMax - 2 ? G_COB : G_AQUA);
        else if (dy < 0) px(x, y, dx < 4 ? G_SKY : G_CER);
        else px(x, y, dx > wMax - 2 ? G_VIO : G_COB);
      }
    }
    const hwMax = Math.min(6, Math.round(5.8 - fold * 1.1));
    for (let dy = 2; dy <= 7; dy++) {
      for (let dx = 1; dx <= hwMax; dx++) {
        const x = bx + side * dx;
        const y = cy + dy;
        const nx = (dx - hwMax * 0.5) / (hwMax * 0.56);
        const ny = (dy - 4.4) / 3.0;
        if (nx * nx + ny * ny > 1.0) continue;
        if (dy === 4 && dx > 1 && dx < hwMax) { px(x, y, K); continue; }
        const gl = Math.abs(dx - glintPos * 0.8) < 1.0;
        if (gl) px(x, y, G_ICE);
        else px(x, y, dx < 3 ? G_AQUA : dy < 5 ? G_CER : G_VIO);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 0.5 + 0.5;
    const glintPos = 1 + (f / N) * 8.0;
    const cy = 11;

    // Delicate brass hanging ring & link at top
    px(11, 3, BRASS); px(12, 3, BRASS);
    px(11, 5, BRASS); px(12, 5, BRASS);

    // Symmetrical wide flapping stained-glass wings
    drawWing(-1, 11, cy, flap * 0.65, glintPos);
    drawWing(1, 12, cy, flap * 0.65, glintPos);

    // Curled antennae with gold bead tips
    px(8, 5, BRASS); px(9, 6, K); px(10, 7, K);
    px(15, 5, BRASS); px(14, 6, K); px(13, 7, K);

    // Slender dark-iron leaded butterfly body
    for (let y = 7; y <= 17; y++) {
      const joint = (y === 9 || y === 12 || y === 15);
      px(11, y, joint ? K : BODY_L);
      px(12, y, joint ? K : BODY_D);
    }

    // Iridescent rainbow light motes below fluttering wings
    for (let i = 0; i < 4; i++) {
      const mp = (f / N + i * 0.25) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const sx = Math.round(11.5 + side * (3 + (i % 2) * 3 + Math.sin(mp * Math.PI * 2) * 1.2));
      const sy = Math.round(16 + mp * 4.5);
      if (sy <= 21) dot(sx, sy, SPARKS[(i + Math.floor(f / 12)) % SPARKS.length]);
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
return stained_glass_butterfly_8bit;
},
function(){
const leather_cricket_ball_8bit = (() => {
  // 白い縫い目の深紅クリケット球　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2e0912";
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

  const R = ["#3d0914", "#661020", "#94182c", "#c42638", "#e34a4f", "#ff9a91"];
  const SEAM_D = "#540d1b";
  const STITCH = "#fffdf5";
  const STITCH_S = "#e0d2bc";
  const SPEC = "#fff0ee";
  const MOTION = "#ffd4cf";
  const tilt = 0.45;
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const hop = Math.abs(Math.sin(ph));
    const rad = 8.2;
    const cx = 11.5;
    const cy = 12.2 - hop * 1.9;
    const spin = ph * 2;
    const cosS = Math.cos(spin), sinS = Math.sin(spin);

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const u = (x - cx) / rad;
        const v = (y - cy) / rad;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        const tx = u * cosT - v * sinT;
        const ty = u * sinT + v * cosT;
        const rx = tx * cosS + nz * sinS;
        const ry = ty;
        const rz = -tx * sinS + nz * cosS;
        const dSeam = Math.abs(rx);
        const lon = Math.atan2(ry, rz);
        const diff = -0.45 * u - 0.50 * v + 0.74 * nz;
        const sp = Math.hypot(u + 0.36, v + 0.38);

        let c;
        if (dSeam < 0.05) c = SEAM_D;
        else if (dSeam < 0.21) {
          const dash = Math.sin(lon * 10) > -0.25;
          c = dash ? (diff > 0.05 ? STITCH : STITCH_S) : R[2];
        } else {
          if (sp < 0.19) c = SPEC;
          else if (sp < 0.32) c = R[5];
          else if (diff > 0.65) c = R[4];
          else if (diff > 0.32) c = R[3];
          else if (diff > 0.0) c = R[2];
          else if (diff > -0.28) c = R[1];
          else c = R[0];
        }
        px(x, y, c);
      }
    }

    if (hop > 0.45) {
      dot(8, 20, MOTION);
      dot(11, 21, MOTION);
      dot(12, 21, MOTION);
      dot(15, 20, MOTION);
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
return leather_cricket_ball_8bit;
},
function(){
const brass_pocket_trumpet_8bit = (() => {
  // ころんと可愛いミニトランペット　12fps・36コマ
  const S = 24, N = 36;
  const K = "#331d0c";
  const NOTE_K = "#26223b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let buf, post;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function notePx(x, y, c) {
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

  const B0 = "#54320c";
  const B1 = "#8c5718";
  const B2 = "#c48827";
  const B3 = "#ebb23c";
  const B4 = "#ffdf73";
  const B5 = "#fff7c2";
  const IN0 = "#291607";
  const IN1 = "#663b12";
  const SILV_L = "#d9e4f2";
  const SILV_D = "#7c8ba1";
  const PEARL = "#ffffff";
  const NOTES = ["#f04f92", "#29a8f2", "#e8b824"];

  function scene(f) {
    const sheenX = 4 + Math.round((f / N) * 16);

    // 1. Compact coiled lower pocket-trumpet tubing loop behind valves
    for (let s = 0; s < 32; s++) {
      const a = (s / 32) * Math.PI * 2;
      const lx = Math.round(10 + Math.cos(a) * 4.1);
      const ly = Math.round(16 + Math.sin(a) * 2.4);
      const c = ly < 15 ? B4 : ly === 16 ? B2 : B0;
      px(lx, ly, c);
      if (ly < 18) px(lx, ly + 1, ly === 17 ? B3 : B1);
    }

    // 2. Left leadpipe & silver mouthpiece
    px(3, 11, SILV_L); px(3, 12, SILV_D);
    px(4, 11, SILV_L); px(4, 12, SILV_D);
    for (let x = 5; x <= 11; x++) {
      px(x, 11, Math.abs(x - sheenX) <= 1 ? B5 : B4);
      px(x, 12, B2);
    }

    // 3. Flared golden brass bell sweeping right & slightly upward
    for (let dx = 0; dx <= 7; dx++) {
      const u = dx / 7;
      const hw = 1 + Math.round(Math.pow(u, 1.9) * 3.1);
      const cy = Math.round(12 - u * 1.4);
      for (let dy = -hw; dy <= hw; dy++) {
        const gl = Math.abs(12 + dx - sheenX) <= 1 && dy < 0;
        let c = B3;
        if (dx === 7) c = (dy < 0 ? B4 : IN0);
        else if (gl) c = B5;
        else if (dy === -hw) c = B4;
        else if (dy >= hw) c = B0;
        else if (dy > 0) c = B1;
        px(12 + dx, cy + dy, c);
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      px(19, 10 + dy, Math.abs(dy) === 3 ? B4 : dy < 0 ? IN0 : IN1);
    }

    // 4. Three chunky vertical piston valves with rhythmic bouncing pearl caps
    for (let i = 0; i < 3; i++) {
      const vx = 7 + i * 2;
      const pPhase = (f - i * 12 + N) % N;
      const press = pPhase < 10 ? Math.round(Math.sin((pPhase / 10) * Math.PI) * 1.6) : 0;
      for (let y = 10; y <= 16; y++) {
        px(vx, y, y === 10 ? B4 : y === 16 ? B0 : B3);
      }
      const capY = 8 + press;
      px(vx, capY + 1, SILV_D);
      px(vx, capY, PEARL);
    }

    // 5. Vibrant floating musical eighth note rising cleanly from bell
    const np = (f / N);
    const ny = Math.round(6 - np * 2.2);
    const nx = Math.round(17 + np * 2.5);
    const nc = NOTES[Math.floor(f / 12) % 3];
    notePx(nx, ny, NOTE_K);
    notePx(nx, ny + 1, nc);
    notePx(nx - 1, ny + 2, nc);
    notePx(nx + 1, ny, nc);
    if (ny - 1 >= 2) notePx(nx + 1, ny - 1, nc);
    const np2 = (f / N + 0.5) % 1;
    const n2y = Math.round(7 - np2 * 2.6);
    if (n2y >= 2) notePx(19, n2y, NOTES[(Math.floor(f / 12) + 1) % 3]);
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
return brass_pocket_trumpet_8bit;
},
function(){
const polished_tiger_eye_gem_8bit = (() => {
  // 金茶の帯が走るタイガーアイ原石　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241108";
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

  const RAMP = ["#2e160a", "#542810", "#824417", "#ba701e", "#e8a631", "#ffdc6e", "#fff7c7"];
  const WHITE = "#ffffff";

  function inStone(x, y) {
    const u = (x - 11.5) / 8.8;
    const v = (y - 12.0) / 7.2;
    const ru = u * 0.96 + v * 0.16;
    const rv = -u * 0.18 + v * 0.98;
    const sq = rv > 0.35 ? 1 + (rv - 0.35) * 0.45 : 1;
    const warp = Math.sin(u * 2.2) * 0.05 - Math.cos(v * 2.5) * 0.03;
    return (ru * ru + (rv * sq) * (rv * sq) + warp) <= 0.98;
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bandPos = Math.sin(ph) * 0.72;
    const bandPos2 = -0.7 + Math.cos(ph) * 0.4;

    for (let y = 3; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inStone(x, y)) continue;
        const u = (x - 11.5) / 8.8;
        const v = (y - 12.0) / 7.2;
        const r2 = Math.min(0.99, u * u * 0.92 + v * v * 0.95);
        const nz = Math.sqrt(1 - r2);

        const fCoord = v * 6.5 + u * 2.0 + Math.sin(u * 3.5 + v * 1.2) * 0.5;
        const strata = Math.sin(fCoord * 2.3) * 0.5 + 0.5;
        const d1 = Math.abs((u * 0.85 - v * 0.42) - bandPos);
        const chat = Math.exp(-d1 * d1 * 34.0);
        const d2 = Math.abs((u * 0.85 - v * 0.42) - bandPos2);
        const sec = Math.exp(-d2 * d2 * 40.0) * 0.3;
        const lit = -0.35 * u - 0.42 * v + 0.62 * nz;

        let val = lit * 0.40 + strata * 0.48 + chat * 0.52 + sec;
        if (strata < 0.34 && chat < 0.42) val -= 0.28;
        if (r2 > 0.78 && u + v > 0.3) val -= 0.2;

        const isGloss = (x >= 7 && x <= 9 && y === 8) || (x === 7 && y === 9);
        if (x === 7 && y === 8) px(x, y, WHITE);
        else if (isGloss) px(x, y, RAMP[6]);
        else {
          let idx = 0;
          if (val > 0.96) idx = 6;
          else if (val > 0.79) idx = 5;
          else if (val > 0.60) idx = 4;
          else if (val > 0.42) idx = 3;
          else if (val > 0.26) idx = 2;
          else if (val > 0.12) idx = 1;
          px(x, y, RAMP[idx]);
        }
      }
    }

    if (bandPos > -0.25 && bandPos < 0.25) {
      const gx = Math.round(11 + bandPos * 4);
      dot(gx, 8, WHITE);
      dot(gx + 1, 8, RAMP[6]);
    } else if (bandPos > 0.38) {
      dot(16, 10, WHITE);
    } else if (bandPos < -0.38) {
      dot(6, 14, RAMP[6]);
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
return polished_tiger_eye_gem_8bit;
},
function(){
const woven_straw_whisk_broom_8bit = (() => {
  // 赤い糸で編んだ小さな卓上ほうき 12fps・32コマ
  const S = 24, N = 32;
  const K = "#2d181e";
  const SK = "#6e4312";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    D: "#5c3a16", s: "#8c5e23", S: "#bd8734", Y: "#dfb052", y: "#f5d882", W: "#fff0b8",
    r: "#57111e", R: "#961c2e", C: "#cf343c", c: "#f26157", p: "#ffa69b",
    G: "#ffdc66", w: "#fffbe0"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const tilt = Math.sin(ph);
    const vel = Math.cos(ph);
    const hx = Math.round(tilt * 0.9);
    const mx = Math.round(tilt * 0.35);
    const tip = Math.round(-vel * 0.85);

    // 吊り紐の赤いループ
    art(10 + hx, 3, [
      ".cC.",
      "p..R"
    ], P);
    // わら頭と赤糸編み込みハンドル
    art(10 + hx, 5, [
      ".yY.",
      "cCRr",
      "CRcR",
      "cCGR",
      "CRcR",
      "CcRR"
    ], P);
    // 扇状に広がるわら穂（2本の赤い縫い糸）
    art(8 + mx, 11, [
      ".WyYSsD.",
      "WyYSyYSs"
    ], P);
    art(7 + mx, 13, [
      "pCRcCRcCR.",
      "WyYSyYSsD."
    ], P);
    art(6 + mx, 15, [
      "WyYSyYSyYsD.",
      "pCRcCRcCRcR."
    ], P);
    // 穂先（掃く動きに合わせて少し遅れてしなる）
    const bx = 5 + tip;
    art(bx, 17, [
      ".WyYSyYSyYSsD.",
      "WyYSsYyYSsYysD",
      "yYSsDYyYSsDYSs",
      "S.sD.YS.sD.Y.D"
    ], P);

    // 左右に払われる小さな光の埃つぶ（枠内 3..20 に収める）
    const dusts = [
      { ox: 4, oy: 15, off: 0, dir: -1 },
      { ox: 19, oy: 15, off: 16, dir: 1 },
      { ox: 5, oy: 12, off: 8, dir: -1 },
      { ox: 18, oy: 12, off: 24, dir: 1 }
    ];
    for (const d of dusts) {
      const age = (f + d.off) % 16;
      if (age < 9) {
        const life = age / 9;
        const sx = Math.round(d.ox + d.dir * life * 0.9);
        const sy = Math.round(d.oy - Math.sin(life * Math.PI) * 1.8);
        px(sx, sy, age >= 2 && age <= 5 ? P.w : P.G, SK);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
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
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return woven_straw_whisk_broom_8bit;
},
function(){
const golden_shield_dome_fx_8bit = (() => {
  // 六角網目が光る黄金バリア球 12fps・36コマ
  const S = 24, N = 36;
  const K = "#592b08";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const G = ["#8c450c", "#c46e10", "#e69f1c", "#fbd33c", "#fff085", "#ffffeb"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }

  // すっきり読める7セル六角ハニカム球（中央1個＋周囲の6枚）
  const HEX_MASK = [
    ".....XXXXXXXX.....",
    "...XX........XX...",
    "..X...XX..XX...X..",
    ".X...X..XX..X...X.",
    ".X..X...XX...X..X.",
    "X..X....XX....X..X",
    "X..XX..X..X..XX..X",
    "X..X..X....X..X..X",
    "X.X..X......X..X.X",
    "X.X..X......X..X.X",
    "X..X..X....X..X..X",
    "X..XX..X..X..XX..X",
    "X..X....XX....X..X",
    ".X..X...XX...X..X.",
    ".X...X..XX..X...X.",
    "..X...XX..XX...X..",
    "...XX........XX...",
    ".....XXXXXXXX....."
  ];

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const wavePos = ((f + 16) % N) / N;
    const waveY = 20 - wavePos * 17;
    const ox = 3, oy = 3;
    const cx = 11.5, cy = 11.5;

    for (let j = 0; j < 18; j++) {
      const row = HEX_MASK[j];
      for (let i = 0; i < 18; i++) {
        if (row[i] !== "X") continue;
        const x = ox + i, y = oy + j;
        const dx = (x - cx) / 9;
        const dy = (y - cy) / 9;
        const dist = Math.hypot(dx, dy);
        const rim = dist > 0.80;
        const wd = Math.abs(y - waveY);
        const light = -0.45 * dx - 0.55 * dy;
        let col;
        if (wd < 1.35) {
          col = wd < 0.7 ? G[5] : G[4];
        } else if (rim) {
          col = light > 0.4 ? G[5] : (light > 0.0 ? G[4] : (light > -0.35 ? G[3] : G[2]));
        } else {
          col = light > 0.35 ? G[4] : (light > -0.1 ? G[3] : G[2]);
        }
        px(x, y, col);
      }
    }

    // 球の左上ハイライト光沢弧
    px(6, 6, G[5]); px(7, 5, G[5]); px(5, 7, G[4]);

    // 外周リム上を走る光のパルス点（はみ出しゼロ！）
    const pulseIdx = Math.floor(f / 6) % 6;
    for (let k = 0; k < 6; k++) {
      const a = ph + (k / 6) * Math.PI * 2;
      const sx = Math.round(cx + Math.cos(a) * 8.1);
      const sy = Math.round(cy + Math.sin(a) * 8.1);
      if (k === pulseIdx || k === (pulseIdx + 3) % 6) px(sx, sy, G[5]);
    }

    // 内側を上昇する光の粒子
    const motes = [[8, 0.2], [15, 0.58], [11, 0.84]];
    for (const [mx, off] of motes) {
      const p = (wavePos + off) % 1;
      const my = Math.round(17 - p * 10);
      if (Math.hypot(mx - cx, my - cy) < 5.2) {
        px(mx, my, p > 0.3 && p < 0.7 ? G[5] : G[4]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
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
    scene(f);
    flush();
    return canvas;
  };
})();
return golden_shield_dome_fx_8bit;
},
function(){
const locked_chest_key_ui_8bit = (() => {
  // 鍵穴が光る宝箱アイコンUI 12fps・36コマ
  const S = 24, N = 36;
  const K = "#26121b";
  const SK = "#6b3c0e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    w: "#4a121b", d: "#7a1d28", R: "#b02d34", r: "#d94c45", H: "#f27968",
    g: "#5c330c", b: "#995c10", G: "#cf9019", Y: "#f2c43a", y: "#ffea82", W: "#ffffe8",
    k: "#1b0c14"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    let sx = 0, sy = 0;
    let glow = 0.72 + 0.28 * Math.sin((f / N) * Math.PI * 2);
    if (f >= 3 && f <= 11) {
      sx = f % 2 === 0 ? 1 : -1;
      sy = (f === 5 || f === 7 || f === 9) ? -1 : 0;
      glow = 1.0;
    } else if (f >= 21 && f <= 27) {
      sx = f % 2 === 0 ? -1 : 1;
      sy = f === 24 ? -1 : 0;
      glow = 0.96;
    } else if (f <= 1 || f === 35) {
      glow = 1.0;
    }

    // 横幅16px（揺れ±1でも 3..20 に完全収まり外周 2..21 = 83%！）
    const bx = 4 + sx;
    const by = 7 + sy;
    art(bx, by, [
      "..yYYYYYYYYYYb..",
      ".YRHHrRGGRHHrGb.",
      "YGrRRRrYYrRRrRgb",
      "bGRRRRRYYRRRRrGg",
      "gGyYYYYWWYYYYYGg",
      "ggrRRRyYkyRRRrrg",
      "ggRRRRykkyRRRRgg",
      "ggRRrrYkkYrrRRgg",
      "ggRrrrGYYGrrrRgg",
      "ggrrrrrGGrrrrrrg",
      "ggbbbbGGGGGGbbgg",
      ".gggggggggggggg."
    ], P);

    // 鍵穴の光が呼吸する
    const lx = bx + 7, ly = by + 5;
    if (glow > 0.90) {
      px(lx, ly - 1, P.W); px(lx + 1, ly - 1, P.W);
      px(lx, ly, P.y); px(lx + 1, ly, P.k);
      px(lx, ly + 1, P.k); px(lx + 1, ly + 1, P.k);
    } else {
      px(lx, ly, P.k); px(lx + 1, ly, P.k);
      px(lx, ly + 1, P.k); px(lx + 1, ly + 1, P.k);
    }

    // 鍵穴の周りにきらめく光の点
    const burst = f % 18;
    if (burst < 11) {
      const reach = burst < 6 ? 1 : 0;
      px(bx + 7, by + 3 - reach, P.W, SK);
      px(bx + 8, by + 3 - reach, P.y, SK);
      px(bx + 4 - reach, by + 5, P.y, SK);
      px(bx + 11 + reach, by + 5, P.y, SK);
    }

    // 蓋の上できらめく小さな星つぶ
    const sp = [[6, 4, 0], [17, 4, 9], [11, 3, 18], [18, 5, 27]];
    for (const [x, y, off] of sp) {
      const a = (f + off) % 18;
      if (a < 6) {
        px(x, y + (a > 3 ? 0 : 1), a >= 2 && a <= 4 ? P.W : P.y, SK);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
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
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return locked_chest_key_ui_8bit;
},
function(){
const wooden_river_ferry_8bit = (() => {
  // 赤い屋根の小さな川渡し船 12fps・36コマ
  const S = 24, N = 36;
  const K = "#24151c";
  const WK = "#112c4f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    d: "#3d2014", w: "#69371d", W: "#9c562c", o: "#c77b42", h: "#e6a86a",
    r: "#52101a", R: "#8c1d28", C: "#c73038", c: "#ea544a", p: "#ff8e7a",
    M: "#c9b8a0", m: "#efe2ca", I: "#fff8ea",
    G: "#ffd45c", L: "#fffce0",
    a: "#16497a", b: "#2270b0", B: "#45a6e0", s: "#8cd9ff", F: "#e6f8ff", Z: "#ffffff",
    k: "#6eb6e6"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) > 0.4 ? -1 : 0;
    const by = 4 + bob;

    // 旗竿と左になびく赤い三角旗
    const flagW = Math.sin(ph * 2) > 0 ? 0 : 1;
    px(7, by, P.G);
    art(4, by + 1, flagW ? ["pCWo", ".cWo"] : [".pWo", "cCWo"], P);
    px(7, by + 2, P.W);

    // 明るい赤とクリームの縞模様の日よけ屋根
    art(5, by + 3, [
      "..GGGGGGGGGG..",
      ".pImcImcImcIp.",
      "pCIImCCIImCCIp",
      "RCMMRCMMRCMMRR",
      "rC.rM.rC.rM.rC"
    ], P);

    // すっきり抜けたオープン客室の柱・手すり・船首の黄金ランタン
    art(6, by + 8, [
      "o...o...oL",
      "o...o...oG",
      "o.W.o.W.oo"
    ], P);
    px(6, by + 8, P.W); px(10, by + 8, P.W); px(14, by + 8, P.W);
    px(15, by + 9, P.L);
    // 手すりと船尾の舵棒
    px(4, by + 11, P.h); px(5, by + 11, P.o);
    for (let x = 6; x <= 16; x++) px(x, by + 11, x % 2 === 0 ? P.h : P.o);

    // 右向きに尖った細身で愛らしい木造船体
    art(3, by + 12, [
      "hooohooooooohohoGG",
      ".CCCCCCCCCCCCCCoo.",
      ".WWWWWWoooWWoooo..",
      "..ddddwwwwdddd...."
    ], P);

    // 川の水面リボンと流れる波頭
    for (let x = 3; x <= 20; x++) {
      const wy = 17 + (Math.sin(x * 0.7 - ph * 2) > 0.4 ? 0 : 1);
      const isFoamLeft = x <= 6 && ((x + Math.floor(f / 3)) % 3 === 0);
      const isFoamRight = x >= 18;
      px(x, wy, isFoamLeft || isFoamRight ? P.Z : P.s, WK);
      if (x >= 4 && x <= 19) {
        const midC = ((x + Math.floor(f / 2)) % 5 === 0) ? P.F : P.B;
        px(x, wy + 1, midC, WK);
      }
      if (x >= 5 && x <= 18 && wy + 2 <= 20) {
        px(x, wy + 2, x % 3 === 0 ? P.b : P.a, WK);
      }
    }
    // 船尾（左）に弾む白い水しぶき
    const sp = f % 18;
    const fx = 5 - Math.floor((sp / 18) * 2);
    const fy = 15 - (sp > 4 && sp < 12 ? 1 : 0);
    px(fx, fy, P.Z, WK);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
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
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_river_ferry_8bit;
},
function(){
const stone_millstone_well_8bit = (() => {
  // 風車羽根が付いた小さな汲み上げ塔 12fps・36コマ
  const S = 24, N = 36;
  const K = "#241b28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const P = {
    k: "#34303e", s: "#5b5466", S: "#857d8f", l: "#b0a8b8", L: "#d8d2de",
    d: "#3d2113", w: "#6a3d20", W: "#9e6233", o: "#c98a4f", h: "#e8b67b",
    i: "#2d394a", m: "#546880", M: "#89a2ba", c: "#c2d4e6", C: "#f0f7ff",
    a: "#1c5891", b: "#3e96db", B: "#96dcff", Z: "#effbff",
    G: "#599c42", g: "#94d162", e: "#2b5e2e",
    r: "#6b1b22", R: "#b8353b", p: "#e8665a"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }

  function scene(f) {
    const spin = (f / N) * Math.PI * 2;
    const pumpY = Math.round(Math.sin(spin) * 0.8);

    // 後ろの赤い方向舵（尾翼）
    art(15, 6, [
      "..pp",
      "pRRR",
      "RRrr",
      "dr.."
    ], P);

    // 木造A字やぐらと中央シルバー汲み上げ管
    art(7, 10, [
      "..hcoW..",
      "..oioW..",
      ".h.cm.W.",
      ".ohcoow.",
      "h.wioW..",
      "o.Wco..W"
    ], P);
    // ロッドの上下動き
    px(10, 12 + pumpY, P.C);
    px(10, 13 + pumpY, P.c);

    // 下部の石積み井戸台・青い水面・苔の房
    art(5, 15, [
      ".LlbBbbBalL.",
      "lLssssssssLl",
      "kSklSSklSSkl",
      "gSsLskSLskSk",
      "eSLkSSkSLkSk",
      ".ssssssssss."
    ], P);
    px(5, 16, P.g); px(6, 17, P.G); px(5, 18, P.e);
    px(8 + (Math.floor(f / 4) % 5), 15, P.Z);

    // 右側の木の吐水口と落ちる水しぶき
    art(16, 16, [
      "hhh",
      "ooo",
      "ddd"
    ], P);
    const d1 = Math.floor((f % 18) / 6);
    const d2 = Math.floor(((f + 9) % 18) / 6);
    px(19, 17 + d1, d1 === 0 ? P.Z : P.B);
    px(19, 18 + Math.min(2, d2), P.b);

    // 澄んで読みやすい銀盤風車（隙間を暗い鉄色ではなく紺銀で埋め、羽根をクッキリ回転！）
    const cx = 10.5, cy = 7.5;
    const R = 4.6;
    for (let y = 3; y <= 12; y++) {
      for (let x = 6; x <= 15; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d < 1.35) {
          px(x, y, dx + dy < 0 ? P.C : P.i);
          continue;
        }
        const a = Math.atan2(dy, dx) - spin;
        const sector = ((Math.sin(a * 4) + 1) * 0.5);
        if (d > R - 0.85) {
          px(x, y, dx + dy < -1 ? P.C : (sector > 0.5 ? P.M : P.m));
        } else if (sector > 0.52) {
          px(x, y, dx + dy < 0 ? P.C : P.c);
        } else if (sector > 0.25) {
          px(x, y, P.M);
        } else {
          px(x, y, P.i);
        }
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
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
    scene(f);
    flush();
    return canvas;
  };
})();
return stone_millstone_well_8bit;
}
]);
