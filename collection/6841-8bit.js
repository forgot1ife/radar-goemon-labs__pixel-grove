window.pixelBatch("6841-8bit",[
function(){
const retro_milk_frother_cup_8bit = (() => {
  // ふわふわ泡立て電動ミルクフォーマー　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const DROP_K = "#6b88a6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, id = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c, id);
    }
  }
  function rect(x, y, w, h, c, id = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, id);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? DROP_K : K;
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
    const ph = (f / N) * Math.PI * 2;
    const swirl = (f / 12) * Math.PI * 2;
    const puff = Math.round(Math.sin(ph) * 0.6);
    const vib = Math.sin(swirl * 2) > 0.6 ? 1 : 0;

    // Glass cup handle on the right (with hollow gap)
    px(18, 13, "#f2fbff"); px(19, 13, "#c6e8f7");
    px(20, 14, "#8ec2db"); px(20, 15, "#5a8aa8");
    px(20, 16, "#5a8aa8"); px(19, 17, "#5a8aa8");
    px(18, 17, "#8ec2db");

    // Tapered clear glass cup walls & creamy milk inside
    for (let y = 12; y <= 19; y++) {
      const xL = y >= 17 ? 9 : 8;
      const xR = y >= 17 ? 16 : 17;
      for (let x = xL; x <= xR; x++) {
        if (x === xL) px(x, y, y <= 14 ? "#f2fbff" : "#c6e8f7");
        else if (x === xR) px(x, y, y === 12 ? "#c6e8f7" : "#5a8aa8");
        else if (y === 12) px(x, y, "#8ec2db");
        else if (y === 19) px(x, y, x < 12 ? "#c6e8f7" : "#8ec2db");
        else if (y === 13) px(x, y, x < 12 ? "#e3ecf5" : "#c6e8f7");
        else {
          let c = x < 11 ? "#ffffff" : x > 14 ? "#c9d4e0" : "#e3ecf5";
          if (x === xL + 1 && y < 18) c = "#f2fbff";
          px(x, y, c);
        }
      }
    }
    // Thick glass pedestal foot
    for (let x = 9; x <= 16; x++) px(x, 20, x < 12 ? "#c6e8f7" : x > 14 ? "#5a8aa8" : "#8ec2db");

    // Animated swirling metal whisk ring & milk vortex inside cup
    const wx = 12 + Math.round(Math.cos(swirl) * 0.7);
    px(wx - 2, 16, "#5a8aa8"); px(wx - 1, 16, "#b5c4d4");
    px(wx, 16, "#ebf3fa"); px(wx + 1, 16, "#6e7c8f");
    px(wx + 2, 16, "#5a8aa8");
    const vx = 12 + Math.round(Math.sin(swirl) * 2.2);
    px(vx, 15, "#ffffff");
    px(24 - vx, 17, "#c6e8f7");

    // Fluffy milk foam mound billowing above cup rim
    const fy = 9 + puff;
    rect(8, fy + 2, 9, 2, "#dae5f0");
    rect(9, fy + 1, 7, 2, "#f2f7fc");
    rect(10, fy, 5, 2, "#ffffff");
    px(7, 11, "#dae5f0"); px(17, 11, "#bccad9");
    px(10, fy + 1, "#ffffff"); px(11, fy, "#ffffff");
    px(14, fy + 1, "#dae5f0"); px(15, 11, "#bccad9");
    px(9, 12, "#bccad9"); px(16, 12, "#bccad9");
    // Rim specular corner
    px(8, 12, "#f2fbff"); px(17, 12, "#8ec2db");

    // Frother stainless steel shaft descending into foam
    line(7, 8, 11, 12, "#b5c4d4");
    px(7, 8, "#ebf3fa"); px(9, 10, "#ebf3fa");
    px(12, 13, "#7e8d9e"); px(12, 14, "#b5c4d4"); px(12, 15, "#6e7c8f");

    // Small flying white foam puffs popping joyfully upward (clean soft post dots!)
    const bp1 = (f / N) % 1;
    if (bp1 < 0.72) dot(16 + Math.round(Math.sin(bp1 * 6)), 7 - Math.round(bp1 * 3), "#8ba8c4");
    const bp2 = ((f / N) + 0.5) % 1;
    if (bp2 < 0.72) {
      const fx = 18 + (bp2 > 0.35 ? 1 : 0);
      const fy = 8 - Math.round(bp2 * 3);
      dot(fx, fy, "#b8cee3");
      dot(fx, fy - 1, "#7c9ab8");
    }

    // Retro cherry-red handheld electric frother body at upper-left
    const ox = vib;
    px(3 + ox, 3, "#ff7a7a"); px(4 + ox, 3, "#f56464"); px(2 + ox, 4, "#f56464");
    px(3 + ox, 4, "#ffb0aa"); px(4 + ox, 4, "#e63946"); px(5 + ox, 4, "#a81e30");
    px(3 + ox, 5, "#e63946"); px(4 + ox, 5, "#a81e30"); px(5 + ox, 5, "#6e1424");
    // Cream racing band across waist
    px(4 + ox, 6, "#ffffff"); px(5 + ox, 6, "#e6dec8"); px(6 + ox, 6, "#bfb59f");
    // Lower red cap + silver button + cream ferrule collar
    px(5 + ox, 7, "#f56464"); px(6 + ox, 7, "#e63946"); px(7 + ox, 7, "#a81e30");
    px(6, 8, "#ffffff"); px(7, 8, "#e6dec8"); px(8, 8, "#bfb59f");
    px(7, 6, "#ebf3fa");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return retro_milk_frother_cup_8bit;
},
function(){
const brass_ruler_triangle_8bit = (() => {
  // 黄金色に輝く真鍮の三角定規　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2e1c10";
  const SPARK_K = "#946218";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function inHollow(x, y) {
    return x >= 6 && y >= 10 && y <= 15 && (x - 6) <= (y - 10);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? SPARK_K : K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const BRASS = ["#6b4012", "#9c6318", "#c98d24", "#e8b642", "#fce078", "#fff8cc"];

  function scene(f) {
    const sheen = 2 + (f / (N - 1)) * 38;

    // Extruded brass thickness along bottom edge (y=20)
    for (let x = 4; x <= 20; x++) px(x, 20, "#59330c");

    // Main beveled right-triangle drafting set square
    for (let y = 3; y <= 19; y++) {
      const maxX = y + 1; // peak (3,3)->(4,3), right tip (20,19)
      for (let x = 3; x <= maxX; x++) {
        if (inHollow(x, y)) continue;
        const dSheen = Math.abs((x + y * 0.92) - sheen);
        const dSheen2 = Math.abs((x + y * 0.92) - (sheen - 6));
        let sh = 0.72 - (x - 3) / 30 - (y - 3) / 30;
        if (dSheen < 2.2) sh += 0.52;
        else if (dSheen < 3.6) sh += 0.25;
        if (dSheen2 < 1.1) sh += 0.25;

        let c;
        if (x === 3 && y < 19) c = dSheen < 3 ? BRASS[5] : BRASS[4];
        else if (x === maxX && y < 19) c = dSheen < 3 ? BRASS[5] : BRASS[4];
        else if (y === 19) c = BRASS[2];
        else if (sh > 0.95) c = BRASS[5];
        else if (sh > 0.68) c = BRASS[4];
        else if (sh > 0.44) c = BRASS[3];
        else if (sh > 0.24) c = BRASS[2];
        else c = BRASS[1];

        px(x, y, c);
      }
    }

    // Inner cutout bevel rim highlights
    for (let y = 10; y <= 15; y++) {
      const edgeX = y - 4;
      px(edgeX + 1, y, BRASS[0]);
    }
    for (let x = 6; x <= 11; x++) px(x, 16, BRASS[4]);
    for (let y = 10; y <= 15; y++) px(5, y, BRASS[1]);

    // Engraved dark millimeter ticks along bottom edge & left edge
    for (let x = 5; x <= 18; x += 2) {
      px(x, 19, "#47260b");
      if ((x - 5) % 4 === 0) px(x, 18, "#6b4012");
    }
    for (let y = 6; y <= 17; y += 2) {
      px(3, y, "#47260b");
      if ((y - 6) % 4 === 0) px(4, y, "#6b4012");
    }

    // Brass corner glint flashes tracking the sweeping sheen
    if (f >= 2 && f <= 9) {
      px(4, 3, "#fff8cc", 9);
      if (f >= 4 && f <= 7) { px(3, 2, "#fce078", 9); px(5, 3, "#fce078", 9); }
    }
    if (f >= 14 && f <= 21) {
      px(12, 11, "#fff8cc", 9);
      if (f >= 16 && f <= 19) { px(12, 10, "#fce078", 9); px(13, 11, "#fce078", 9); }
    }
    if (f >= 26 && f <= 33) {
      px(20, 19, "#fff8cc", 9);
      if (f >= 28 && f <= 31) { px(20, 18, "#fce078", 9); px(19, 19, "#fce078", 9); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    scene(f);
    flush();
    return canvas;
  };
})();
return brass_ruler_triangle_8bit;
},
function(){
const wooden_magazine_rack_8bit = (() => {
  // 帆布張りの木製マガジンラック　12fps・40コマ
  const S = 24, N = 40;
  const K = "#2b1916";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function rect(x, y, w, h, c, id = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, id);
  }
  function line(x0, y0, x1, y1, c, id = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c, id);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = K;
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
    const b1 = Math.sin(ph) > 0.55 ? 1 : 0;
    const b2 = Math.sin(ph + 2.1) > 0.55 ? 1 : 0;
    const b3 = Math.sin(ph + 4.2) > 0.55 ? 1 : 0;
    const sag = Math.sin(ph * 2) > 0.45 ? 1 : 0;

    // Back wooden rail & subtle back legs
    line(4, 9, 12, 19, "#5c331c");
    line(12, 9, 4, 19, "#5c331c");
    rect(4, 9, 14, 1, "#87502d");
    // Back canvas shadow peeking behind books
    rect(5, 10, 12, 3, "#b3a184");

    // Tall mustard-yellow storybook (back-right)
    rect(13, 3 + b1, 5, 9, "#dea22a");
    rect(14, 3 + b1, 2, 8, "#f5ce5b");
    rect(17, 3 + b1, 1, 9, "#f5efe0"); // page edge
    rect(14, 5 + b1, 2, 1, "#fff0b3");
    rect(13, 3 + b1, 1, 9, "#a67118");

    // Teal-blue botanical picture book (middle-left)
    rect(5, 4 + b2, 5, 9, "#2e8599");
    rect(6, 4 + b2, 2, 8, "#54b3c4");
    rect(9, 4 + b2, 1, 9, "#f5efe0");
    px(7, 6 + b2, "#f5efe0"); px(7, 7 + b2, "#b8ebf2");
    rect(5, 4 + b2, 1, 9, "#1e5b6e");

    // Coral-red cozy storybook leaning in front-center
    rect(9, 6 + b3, 6, 8, "#c73c48");
    rect(10, 6 + b3, 3, 7, "#eb6767");
    rect(14, 6 + b3, 1, 8, "#f5efe0");
    rect(10, 7 + b3, 3, 2, "#f5efe0");
    px(11, 8 + b3, "#8f2432");
    px(11, 10 + b3, "#f5ce5b");
    rect(9, 6 + b3, 1, 8, "#8f2432");

    // Front cream canvas sling pocket with stitched hem & woven teal tag
    for (let x = 5; x <= 18; x++) {
      const mid = (x >= 8 && x <= 15) ? sag : 0;
      const bot = (x >= 7 && x <= 16) ? 17 + mid : 16;
      for (let y = 13; y <= bot; y++) {
        let c = "#e8dec8";
        if (y === 13) c = "#f7f1e3";
        else if (y === 14) c = (x % 2 === 0) ? "#8a775d" : "#e8dec8";
        else if (y === bot) c = "#b3a184";
        else if (((x + y) & 1) === 0) c = "#cfc0a4";
        px(x, y, c);
      }
    }
    rect(15, 14, 2, 2, "#2e8599");
    px(16, 15, "#f7f1e3");

    // Front walnut wooden horizontal top rail with turned knob finials
    rect(4, 12, 16, 1, "#dc9c66");
    rect(5, 13, 14, 1, "#87502d");
    px(3, 12, "#f0c492"); px(3, 13, "#87502d");
    px(20, 12, "#f0c492"); px(20, 13, "#87502d");

    // Front wooden X-frame legs crossing clearly at center with brass rivet
    line(6, 13, 18, 20, "#b57342");
    line(6, 14, 17, 20, "#5c331c");
    line(17, 13, 5, 20, "#dc9c66");
    line(18, 13, 6, 20, "#87502d");
    // Leg foot caps
    px(5, 20, "#5c331c"); px(6, 20, "#5c331c");
    px(17, 20, "#5c331c"); px(18, 20, "#5c331c");
    // Center brass pivot rivet
    px(11, 16, "#fff0b3"); px(12, 16, "#e8be54");
    px(11, 17, "#a67118"); px(12, 17, "#a67118");

    // Warm sunlit dust mote floating gently above right side
    if (f % 20 < 14) {
      const mx = 19 + (Math.sin(ph) > 0.3 ? 1 : 0);
      const my = 4 + (Math.cos(ph * 2) > 0.2 ? 1 : 0);
      px(mx, my, "#fff0b3");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_magazine_rack_8bit;
},
function(){
const glass_crookes_radiometer_8bit = (() => {
  // 光で回るガラスのラジオメーター　12fps・32コマ
  const S = 24, N = 32;
  const K = "#1c2b3a";
  const SPARK_K = "#8f6f20";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, id = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c, id);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? SPARK_K : K;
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
    const spin = (f / N) * Math.PI * 2 + 0.52;
    const cx = 11.5, cy = 9.5, R = 6.6;

    // Molded blue glass pedestal foot
    for (let x = 8; x <= 15; x++) px(x, 20, x < 11 ? "#8ab8d6" : x > 13 ? "#2f4c66" : "#547d9e");
    for (let x = 9; x <= 14; x++) px(x, 19, x < 11 ? "#d4eefa" : x > 12 ? "#2f4c66" : "#547d9e");
    for (let x = 10; x <= 13; x++) px(x, 18, x < 12 ? "#8ab8d6" : "#547d9e");
    for (let x = 10; x <= 13; x++) px(x, 17, x < 12 ? "#bce4f7" : "#2f4c66");
    px(11, 16, "#e6f7ff"); px(12, 16, "#547d9e");

    // Spherical glass bulb (slightly deeper sky-blue interior so black & white vanes pop!)
    for (let y = 3; y <= 16; y++) {
      for (let x = 5; x <= 18; x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let c = "#9ecae3";
          if (d > 0.85) c = (u < 0 && v < 0) ? "#e6f7ff" : "#4b7fa1";
          else if (u < -0.35 && v < -0.25) c = "#d9f0fc";
          else if (u > 0.35 && v > 0.25) c = "#7cb4d4";
          px(x, y, c);
        }
      }
    }
    // Crown glass knob
    px(11, 2, "#e6f7ff"); px(12, 2, "#8ac0de");

    // Inner glass mounting stem
    line(11, 13, 11, 15, "#e6f7ff");
    line(12, 13, 12, 15, "#4b7fa1");

    // Z-sorted 4 rotating diamond vanes (crisp dark vs bright white faces!)
    const vanes = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * Math.PI * 0.5;
      vanes.push({ ca: Math.cos(a), sa: Math.sin(a) });
    }
    const drawVane = (v) => {
      const vx = Math.round(cx + v.ca * 4.1);
      const vy = Math.round(10.0 + v.sa * 1.0);
      line(11.5, 9.5, vx, vy, v.sa >= 0 ? "#4d5c6e" : "#2f3d4f");
      const showWhite = v.ca >= 0;
      const body = showWhite ? "#ffffff" : "#1c1f2e";
      const rim = showWhite ? "#4f647a" : "#3a4054";
      px(vx, vy - 2, rim);
      px(vx, vy - 1, body);
      px(vx, vy, body);
      px(vx, vy + 1, rim);
      if (Math.abs(v.sa) > 0.35) {
        const s = showWhite ? 1 : -1;
        px(vx + s, vy - 1, rim);
        px(vx + s, vy, showWhite ? "#dcebf7" : "#1c1f2e");
      }
    };

    for (const v of vanes.filter(o => o.sa < 0).sort((a, b) => a.sa - b.sa)) drawVane(v);
    // Crisp dark-contrasted upright spindle needle
    px(11, 7, "#4d5c6e"); px(12, 7, "#2a3545");
    px(11, 8, "#2a3545"); px(11, 9, "#3e4d61"); px(11, 10, "#3e4d61"); px(11, 11, "#2a3545"); px(11, 12, "#4d5c6e");
    for (const v of vanes.filter(o => o.sa >= 0).sort((a, b) => a.sa - b.sa)) drawVane(v);

    // Crisp glass specular arc highlight on upper-left bulb
    px(7, 6, "#ffffff"); px(6, 7, "#ffffff"); px(6, 8, "#e6f7ff");
    px(15, 13, "#ffeb99");

    // Twinkling sunlight sparkles outside upper-left & right dome (clean post dots!)
    if (f % 16 < 10) {
      dot(3, 5, "#f0c23c");
      if (f % 16 >= 3 && f % 16 <= 6) {
        dot(3, 4, "#f5d76e"); dot(2, 5, "#d4a020"); dot(4, 5, "#d4a020"); dot(3, 6, "#d4a020");
      }
    } else {
      dot(3, 5, "#d4a020");
    }
    if ((f + 8) % 16 < 9) {
      dot(20, 7, "#f0c23c");
      if ((f + 8) % 16 >= 3 && (f + 8) % 16 <= 5) {
        dot(20, 6, "#d4a020"); dot(19, 7, "#f5d76e"); dot(21, 7, "#d4a020"); dot(20, 8, "#d4a020");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return glass_crookes_radiometer_8bit;
},
function(){
const compact_label_scanner_8bit = (() => {
  // 赤い光を放つ卓上バーコード台　12fps・40コマ
  const S = 24, N = 40;
  const K = "#202333";
  const RED_K = "#8a1228";
  const GRN_K = "#0d6e40";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function rect(x, y, w, h, c, id = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, id);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) {
          out[i] = grp[ni] === 10 ? RED_K : grp[ni] === 11 ? GRN_K : K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const isScan = f <= 20;
    const isBeep = f >= 21 && f <= 30;
    const sweep = Math.round(Math.sin((f / 20) * Math.PI * 2) * 1.1);

    // Short tucked rear dark power cord (stays x >= 3 so outline stays x >= 2!)
    px(3, 19, "#2e3747"); px(3, 18, "#475369");

    // Wide sturdy dark-slate desktop pedestal base
    rect(4, 18, 9, 2, "#2e3747");
    rect(5, 17, 7, 1, "#6e7e99");
    rect(4, 19, 9, 1, "#1c222e");
    px(6, 17, "#d4e0ed"); px(7, 17, "#98a6ba");

    // Brushed metal angled hinge neck
    rect(6, 13, 2, 4, "#98a6ba");
    px(6, 13, "#d4e0ed"); px(6, 14, "#d4e0ed");
    px(7, 15, "#626d80"); px(7, 16, "#626d80");

    // Compact rounded ivory-white scanner head shell facing right
    rect(4, 5, 7, 7, "#e4ebf2");
    rect(5, 4, 6, 2, "#f7fafd");
    rect(4, 5, 2, 5, "#ffffff");
    rect(4, 11, 7, 1, "#8d99ad");
    rect(9, 11, 2, 1, "#8d99ad");
    // Side cooling vent lines
    px(5, 8, "#8d99ad"); px(6, 8, "#8d99ad");
    px(5, 10, "#8d99ad"); px(6, 10, "#8d99ad");

    // Status LED brow perched at top (emerald green on beep, bright red otherwise)
    const ledMain = isBeep ? "#6effa8" : isScan ? "#ff596c" : "#e01f3d";
    const ledEdge = isBeep ? "#1ec76b" : "#9e112b";
    rect(7, 4, 4, 1, ledMain);
    px(7, 4, ledEdge);

    // Dark recessed angled front optical bezel facing right
    for (let y = 6; y <= 11; y++) {
      const xL = y >= 9 ? 8 : 9;
      const xR = y >= 10 ? 11 : 12;
      for (let x = xL; x <= xR; x++) {
        let c = "#1c222e";
        if (y === 6 || x === xL) c = "#475369";
        px(x, y, c);
      }
    }
    // Glowing scan lens strip inside optics bezel
    const barY = isScan ? 9 + (sweep > 0 ? 1 : sweep < 0 ? -1 : 0) : 9;
    px(10, 8, isBeep ? "#0d7a47" : "#9e112b");
    px(11, 8, isBeep ? "#0d7a47" : "#9e112b");
    px(10, 10, isBeep ? "#0d7a47" : "#9e112b");
    px(11, 10, isBeep ? "#0d7a47" : "#9e112b");
    px(10, barY, isBeep ? "#e0ffed" : "#ffc2cc");
    px(11, barY, isBeep ? "#6effa8" : "#ff596c");

    // Sleek straight red laser scan beam (max x=20, outline x=21 -> width 20px = 83.3%!)
    if (isScan) {
      const len = 5 + Math.round(Math.min(1, f / 4) * 2);
      const by = 9 + sweep;
      for (let dx = 1; dx <= len; dx++) {
        px(12 + dx, by, dx < len - 1 ? "#ffc2cc" : "#ff596c", 10);
      }
      const ex = 12 + len;
      px(ex, by - 1, "#ff596c", 10);
      px(ex, by + 1, "#ff596c", 10);
      if (f % 6 < 4) px(ex + 1, by, "#ffc2cc", 10);
    } else if (isBeep) {
      const bp = (f - 21) / 9;
      px(9, 2, "#6effa8", 11);
      if (bp < 0.7) { px(8, 2, "#1ec76b", 11); px(10, 2, "#1ec76b", 11); }
      const r = 14 + Math.round((1 - bp) * 4);
      for (let x = 13; x <= r; x++) {
        if ((x & 1) === 0 || x < 16) px(x, 9, "#6effa8", 11);
      }
      px(r, 8, "#1ec76b", 11); px(r, 10, "#1ec76b", 11);
    } else {
      for (let dx = 2; dx <= 6; dx += 2) px(12 + dx, 9, "#ff596c", 10);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    scene(f);
    flush();
    return canvas;
  };
})();
return compact_label_scanner_8bit;
},
function(){
const vintage_park_lamp_green_8bit = (() => {
  // 深緑のクラシカルな公園街灯　12fps・36コマ
  const S = 24, N = 36;
  const K = "#131f1a";
  const HALO_K = "#a36c22";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c, id = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, id);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? HALO_K : K;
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
    const ph = (f / N) * Math.PI * 2;
    const flick = Math.sin(ph * 3) * 0.5 + Math.cos(ph * 5) * 0.5;
    const sw = Math.sin(ph) > 0.65 ? 1 : Math.sin(ph) < -0.65 ? -1 : 0;

    // Ornate fluted Victorian cast-iron pedestal base (left-centered)
    rect(4, 20, 6, 1, "#163028"); px(4, 20, "#346954"); px(5, 20, "#549477");
    rect(5, 19, 4, 1, "#224a3c"); px(5, 19, "#549477");
    rect(5, 18, 4, 1, "#346954"); px(8, 18, "#163028");
    rect(5, 17, 4, 1, "#224a3c"); px(5, 17, "#549477");
    rect(5, 16, 4, 1, "#db9e34"); px(6, 16, "#ffe082"); // brass collar

    // Slender forest-green wrought-iron post
    for (let y = 8; y <= 15; y++) {
      px(6, y, y % 4 === 0 ? "#8ac4a3" : "#346954");
      px(7, y, y >= 10 && y <= 13 && flick > -0.2 ? "#e6821c" : "#163028");
    }
    // Decorative ring collar on shaft
    px(5, 12, "#549477"); px(8, 12, "#163028");

    // Graceful shepherd's crook arched arm sweeping right
    px(6, 7, "#549477"); px(7, 7, "#163028");
    px(6, 6, "#8ac4a3"); px(7, 6, "#224a3c");
    px(7, 5, "#8ac4a3"); px(8, 4, "#8ac4a3");
    px(9, 3, "#8ac4a3"); px(10, 3, "#549477"); px(11, 3, "#ffe082"); // brass finial
    px(12, 3, "#549477"); px(13, 3, "#346954"); px(14, 4, "#549477");
    px(15, 4, "#224a3c"); px(15, 5, "#346954"); px(16, 5, "#163028");
    // Scroll filigree bracket nestled under arch
    px(8, 8, "#346954"); px(9, 7, "#549477"); px(10, 6, "#346954"); px(11, 5, "#224a3c");

    // Swinging hexagonal glass park lantern on right!
    const lx = 16 + (sw > 0 ? 0 : sw < 0 ? 0 : 0);
    // Keep brass chain grounded at arch tip
    px(16, 6, "#db9e34"); px(16, 7, "#ffe082");

    // Pointed forest-green lantern roof hood
    px(lx, 8, "#ffe082");
    rect(lx - 2, 9, 5, 1, "#346954");
    px(lx - 2, 9, "#549477"); px(lx + 2, 9, "#163028");
    rect(lx - 3, 10, 7, 1, "#224a3c");
    px(lx - 3, 10, "#8ac4a3"); px(lx + 3, 10, "#163028");

    // Warm glowing amber lantern panes with thin iron corner mullions
    const bright = flick > 0.15;
    for (let y = 11; y <= 13; y++) {
      const hw = y === 13 ? 1 : 2;
      for (let x = lx - hw; x <= lx + hw; x++) {
        let c = bright ? "#ffe47a" : "#ffb938";
        if (x === lx && y === 12) c = "#fffbd4";
        else if (x === lx - hw) c = "#e6821c";
        else if (x === lx + hw) c = "#e6821c";
        px(x, y, c);
      }
      if (y <= 12) { px(lx - 2, y, "#163028"); px(lx + 2, y, "#163028"); }
    }
    px(lx - 1, 11, "#fffbd4");
    px(lx, 11, bright ? "#fffbd4" : "#ffe47a");
    px(lx + 1, 11, "#ffb938");
    px(lx - 1, 12, "#ffb938");
    px(lx, 12, "#fffbd4");
    px(lx + 1, 12, "#ffb938");
    px(lx - 1, 13, "#e6821c");
    px(lx, 13, bright ? "#ffe47a" : "#ffb938");
    px(lx + 1, 13, "#e6821c");

    // Tapered green lower saucer & dangling brass drop finial
    rect(lx - 2, 14, 5, 1, "#346954"); px(lx + 2, 14, "#163028");
    px(lx - 1, 15, "#224a3c"); px(lx, 15, "#346954"); px(lx + 1, 15, "#163028");
    px(lx, 16, "#db9e34");

    // Crisp separated warm amber halo flecks around lantern (no cog-tooth border!)
    const rays = [
      [lx - 4, 12], [lx + 4, 12],
      [lx - 3, 16], [lx + 3, 16],
      [lx + 4, 9], [lx, 18]
    ];
    rays.forEach(([rx, ry], k) => {
      if (((k + Math.floor(f / 4)) & 1) === 0 || (bright && k < 4)) {
        dot(rx, ry, k % 2 === 0 ? "#e69a28" : "#ffcf59");
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return vintage_park_lamp_green_8bit;
},
function(){
const cherry_blossom_canal_8bit = (() => {
  // 桜並木と花筏が流れる春の川　12fps・48コマ（丸角カード構図）
  const S = 24, N = 48;
  const K = "#301c2b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inCard(x, y) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return false;
    const cx = x < 5 || x > 18;
    const cy = y < 5 || y > 18;
    if (cx && cy && (x === 3 || x === 20) && (y === 3 || y === 20)) return false;
    return true;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inCard(x, y)) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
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

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.sin(ph) > 0.55 ? 1 : Math.sin(ph) < -0.55 ? -1 : 0;

    // 1. Soft sunlit spring sky inside rounded card
    for (let y = 3; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        let c = "#7dbce8";
        if (y >= 9) c = "#fce8ef";
        else if (y >= 7) c = "#d8ecf7";
        else if (y >= 5) c = "#a8d6f5";
        px(x, y, c);
      }
    }
    // Tiny misty spring cloud & distant pink ridge
    px(11, 8, "#fff9fb"); px(12, 8, "#fff9fb");
    for (let x = 9; x <= 14; x++) px(x, 10, "#cfa6be");
    px(10, 10, "#9ea8c9"); px(13, 10, "#9ea8c9");

    // 2. Reflective pink-blush spring canal water narrowing into distance
    for (let y = 11; y <= 20; y++) {
      const p = (y - 11) / 9;
      const xL = Math.round(10 - p * 4);
      const xR = Math.round(13 + p * 4);
      for (let x = xL; x <= xR; x++) {
        const rip = Math.sin(y * 1.4 - ph * 2 + x * 0.6);
        let c = "#d194b8";
        if (Math.abs(x - 11.5) < 1.2) c = rip > 0.35 ? "#ebaed0" : "#80a4cc";
        else if (x === xL || x === xR) c = "#bf82a6";
        else c = rip > 0.25 ? "#ebaed0" : "#d194b8";
        px(x, y, c);
      }
    }

    // 3. Flowing pink hanaikada (cherry petal flower rafts) gliding downstream
    for (let i = 0; i < 6; i++) {
      const q = (f / N + i / 6) % 1;
      const ry = 11 + q * 9.2;
      const spread = 1 + q * 3.8;
      const side = ((i * 5) % 7) / 3 - 1;
      const rx = 11.5 + side * spread * 0.65 + Math.sin(q * 6 + i) * 0.6;
      px(rx, ry, "#ffd1e2");
      if (q > 0.35) px(rx + 1, ry, "#fff5f9");
      if (q > 0.65 && (i & 1) === 0) px(rx - 1, ry + 0.5, "#f2a5c3");
    }
    // Sunlit water sparkle
    if (f % 16 < 6) px(11 + (f % 3), 15 + ((f >> 2) % 4), "#fff9fc");

    // 4. Perspective stone embankments with mossy top edges
    for (let y = 11; y <= 20; y++) {
      const p = (y - 11) / 9;
      const edgeL = Math.round(9 - p * 4);
      const edgeR = Math.round(14 + p * 4);
      for (let x = 3; x <= edgeL; x++) {
        let c = y === 11 ? "#78ab54" : ((x + y) % 4 === 0 ? "#666070" : x === edgeL ? "#c7c1cf" : "#878091");
        if (y === 12 && x <= edgeL - 1) c = "#a8d474";
        px(x, y, c);
      }
      for (let x = edgeR; x <= 20; x++) {
        let c = y === 11 ? "#78ab54" : ((x + y) % 4 === 0 ? "#666070" : x === edgeR ? "#c7c1cf" : "#878091");
        if (y === 12 && x >= edgeR + 1) c = "#a8d474";
        px(x, y, c);
      }
    }
    // Scattered pink fallen petals on stone banks
    px(4, 15, "#fff2f7"); px(19, 14, "#ffd1e2"); px(18, 17, "#fff2f7");

    // 5. Gnarled dark cherry trunks on left & right banks
    px(3, 14, "#382328"); px(4, 13, "#543639"); px(4, 12, "#543639"); px(5, 11, "#78504e");
    px(20, 14, "#382328"); px(19, 13, "#543639"); px(19, 12, "#543639"); px(18, 11, "#78504e");

    // 6. Lush arching cherry blossom canopies framing BOTH upper banks
    const leftBlooms = [
      [3,3,"#f2a5c3"],[4,3,"#ffd1e2"],[5,3,"#ffd1e2"],[6,3,"#fff2f7"],[7,3,"#ffd1e2"],[8,3,"#f2a5c3"],[9,3,"#d9739d"],
      [3,4,"#d9739d"],[4,4,"#fff2f7"],[5,4,"#ffd1e2"],[6,4,"#f2a5c3"],[7,4,"#fff2f7"],[8,4,"#ffd1e2"],[9,4,"#f2a5c3"],[10,4,"#b34d7a"],
      [3,5,"#f2a5c3"],[4,5,"#ffd1e2"],[5,5,"#f2a5c3"],[6,5,"#ffd1e2"],[7,5,"#d9739d"],[8,5,"#f2a5c3"],
      [3,6,"#d9739d"],[4,6,"#f2a5c3"],[5,6,"#fff2f7"],[6,6,"#b34d7a"],[7,6,"#d9739d"],
      [3,7,"#b34d7a"],[4,7,"#d9739d"],[5,7,"#f2a5c3"],[6,7,"#d9739d"],
      [3,8,"#d9739d"],[4,8,"#f2a5c3"],[5,8,"#b34d7a"],
      [3,9,"#b34d7a"],[4,9,"#d9739d"]
    ];
    const rightBlooms = [
      [14,3,"#d9739d"],[15,3,"#f2a5c3"],[16,3,"#ffd1e2"],[17,3,"#fff2f7"],[18,3,"#ffd1e2"],[19,3,"#f2a5c3"],[20,3,"#f2a5c3"],
      [13,4,"#b34d7a"],[14,4,"#f2a5c3"],[15,4,"#ffd1e2"],[16,4,"#fff2f7"],[17,4,"#ffd1e2"],[18,4,"#f2a5c3"],[19,4,"#fff2f7"],[20,4,"#d9739d"],
      [15,5,"#d9739d"],[16,5,"#f2a5c3"],[17,5,"#ffd1e2"],[18,5,"#f2a5c3"],[19,5,"#ffd1e2"],[20,5,"#f2a5c3"],
      [16,6,"#b34d7a"],[17,6,"#d9739d"],[18,6,"#fff2f7"],[19,6,"#f2a5c3"],[20,6,"#d9739d"],
      [17,7,"#b34d7a"],[18,7,"#d9739d"],[19,7,"#f2a5c3"],[20,7,"#b34d7a"],
      [18,8,"#b34d7a"],[19,8,"#f2a5c3"],[20,8,"#d9739d"],
      [19,9,"#b34d7a"],[20,9,"#d9739d"]
    ];
    for (const [bx, by, c] of leftBlooms) px(bx, by, c);
    for (const [bx, by, c] of rightBlooms) px(bx, by, c);
    // Subtle swaying weeping tips over water edge
    px(6 + (sway > 0 ? 1 : 0), 8, "#ffd1e2");
    px(17 + (sway < 0 ? -1 : 0), 8, "#ffd1e2");

    // 7. Diagonal falling cherry petals drifting peacefully across center sky
    for (let i = 0; i < 3; i++) {
      const q = (f / N + i / 3) % 1;
      const fx = 9 + i * 2 + Math.sin(q * 6.2 + i) * 1.4 + q * 1.5;
      const fy = 5 + q * 11;
      if (fy >= 5 && fy <= 17) px(fx, fy, i % 2 === 0 ? "#fff2f7" : "#ffd1e2");
    }

    // Crisp inner card edge frame shading on bottom corners
    for (let x = 5; x <= 18; x++) px(x, 20, g[20 * S + x]);
    px(4, 19, "#4d3342"); px(19, 19, "#4d3342");
    px(4, 4, "#f2a5c3"); px(19, 4, "#f2a5c3");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return cherry_blossom_canal_8bit;
},
function(){
const hex_basalt_spring_pad_8bit = (() => {
  // 湯気が昇る石囲いの露天岩盤　12fps・40コマ
  const S = 24, N = 40;
  const K = "#1c252a";
  const STEAM_K = "#7898ad";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function ellipse(cx, cy, rx, ry, fn, id = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.hypot(u, v);
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, d) : fn, id);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? STEAM_K : K;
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
    const ph = (f / N) * Math.PI * 2;
    const cx = 11.5, cy = 14.5;

    // Dark basalt rock foundation base
    ellipse(cx, cy + 1.5, 8.6, 5.2, (_u, v) => v > 0.35 ? "#2a2f38" : "#383d47", 1);

    // Back chunky grey boulders encircling top edge
    const back = [
      [6.5, 11.0, 2.2, 2.0], [10.0, 9.8, 2.5, 2.0], [13.5, 9.8, 2.5, 2.0], [16.8, 11.2, 2.2, 2.0],
      [4.5, 13.5, 2.2, 2.2], [18.5, 13.5, 2.2, 2.2]
    ];
    for (const [bx, by, rx, ry] of back) {
      ellipse(bx, by, rx, ry, (u, v) => (u + v < -0.35) ? "#a4adbd" : (u + v < 0.25) ? "#78808f" : "#383d47", 2);
    }
    // Cozy moss tufts tucked in upper stone joints
    px(8, 9, "#a8d97c"); px(9, 9, "#6ca354");
    px(15, 10, "#a8d97c"); px(16, 10, "#6ca354");

    // Crystalline turquoise-jade geothermal hot spring water
    ellipse(cx, cy, 6.6, 4.1, (u, v, d) => {
      const wave = Math.sin(d * 8 - ph * 2);
      if (d > 0.84) return "#166b6e";
      if (wave > 0.55 && d > 0.3) return "#9cf2e1";
      if (d < 0.38) return "#9cf2e1";
      return v < 0 ? "#4cd1be" : "#249c96";
    }, 3);

    // Expanding ripple highlight arc & dancing surface glints
    const rp = (f / N) % 1;
    const rxR = 1.6 + rp * 4.2;
    const ryR = 1.0 + rp * 2.4;
    px(cx - rxR, cy, "#e6fffb", 3);
    px(cx + rxR, cy, "#e6fffb", 3);
    px(cx, cy - ryR, "#e6fffb", 3);
    px(cx, cy + ryR, "#9cf2e1", 3);
    px(cx - 2 + Math.round(Math.sin(ph)), cy - 1, "#e6fffb", 3);
    px(cx + 3 - Math.round(Math.cos(ph)), cy + 1, "#e6fffb", 3);

    // Front chunky boulders framing bottom pool rim
    const front = [
      [4.5, 16.0, 2.3, 2.2], [18.5, 16.0, 2.3, 2.2],
      [7.2, 18.2, 2.5, 2.1], [15.8, 18.2, 2.5, 2.1],
      [11.5, 19.2, 3.0, 1.8]
    ];
    for (const [bx, by, rx, ry] of front) {
      ellipse(bx, by, rx, ry, (u, v) => (u + v < -0.3) ? "#a4adbd" : (u + v < 0.25) ? "#78808f" : (v > 0.45 ? "#2a2f38" : "#545a66"), 4);
    }
    // Lower-right mossy stone tuft & crisp dark boulder creases
    px(17, 17, "#a8d97c"); px(18, 17, "#6ca354");
    px(9, 19, "#2a2f38"); px(14, 19, "#2a2f38");

    // Soft curling hot-spring steam wisps rising lazily upward (clean post wisps!)
    for (let k = 0; k < 2; k++) {
      const sx0 = k === 0 ? 8 : 14;
      for (let s = 0; s < 5; s++) {
        if ((s - Math.floor(f / 3) + k * 2 + 40) % 6 >= 4) continue;
        const wy = 9 - s;
        if (wy < 3) continue;
        const wx = sx0 + Math.round(Math.sin(s * 1.2 - ph + k * 2.1) * 0.9);
        dot(wx, wy, s < 2 ? "#7a9cb3" : "#9db8cc");
        if (s === 2 || s === 3) dot(wx + 1, wy, "#c8dfeb");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hex_basalt_spring_pad_8bit;
},
function(){
const canvas_bucket_hat_sage_8bit = (() => {
  // 柔らかなセージ色のバケットハット　12fps・36コマ
  const S = 24, N = 36;
  const K = "#202e24";
  const BREEZE_K = "#6b9174";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? BREEZE_K : K;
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
    const ph = (f / N) * Math.PI * 2;
    const bounce = Math.sin(ph) > 0.6 ? 1 : 0;
    const cx = 11.5;

    // 1. Wide floppy downward-sloping quilted canvas brim waving softly in breeze (solid, no inner hole!)
    for (let y = 12; y <= 17; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - cx) / 8.8;
        const wave = Math.sin(ph + u * 2.8) * 0.65;
        const yOff = (y - bounce) - (14.4 + wave);
        const r = Math.hypot(u, yOff / 3.2);
        if (r <= 1.0) {
          let c = "#769c75";
          if (yOff < -0.9 && u < 0.25) c = "#c4e3b8";
          else if (u < -0.25 && yOff < 1.1) c = "#9bc295";
          else if (u > 0.45 || yOff > 1.7) c = "#557858";
          // Quilted brim stitching rings
          if (Math.abs(r - 0.78) < 0.08 && ((x + y) % 3 === 0)) c = "#456348";
          px(x, y, c);
        }
      }
    }
    // Smooth tucked underside brim lip shadow
    for (let x = 7; x <= 16; x++) {
      const u = Math.abs(x - cx) / 4.8;
      if (u <= 1.0) px(x, 18 + bounce, u > 0.65 ? "#557858" : "#38523d");
    }

    // 2. Wider relaxed bucket-hat crown walls
    for (let y = 7; y <= 13; y++) {
      const yy = y + bounce;
      const p = (y - 7) / 6;
      const hw = 5.4 + p * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = "#769c75";
        if (u < -0.4) c = "#c4e3b8";
        else if (u < 0.05) c = "#9bc295";
        else if (u > 0.55) c = "#557858";
        if (y === 13) c = (x % 2 === 0) ? "#456348" : "#557858";
        px(x, yy, c);
      }
    }

    // 3. Flat gently dimpled circular top crown cap
    for (let y = 5; y <= 7; y++) {
      const yy = y + bounce;
      for (let x = 6; x <= 17; x++) {
        const u = (x - cx) / 5.4;
        const v = (y - 6.1) / 1.4;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let c = "#c4e3b8";
          if (d < 0.42) c = u < 0 ? "#9bc295" : "#769c75";
          else if (u + v < -0.25) c = "#e8f7df";
          else if (u > 0.5) c = "#769c75";
          px(x, yy, c);
        }
      }
    }

    // Subtle crown panel seam & cream woven linen brand tag on right band
    for (let y = 8; y <= 12; y += 2) px(11, y + bounce, "#557858");
    px(15, 11 + bounce, "#f0e6cc"); px(16, 11 + bounce, "#c9b998");
    px(15, 12 + bounce, "#f0e6cc"); px(16, 12 + bounce, "#c9b998");

    // Sleek delicate breeze swish dashes floating beside brim (clean un-outlined post strokes!)
    const bp = (f / N) % 1;
    if (bp < 0.65) {
      const bx = 19 - Math.round(bp * 2);
      const by = 6 + Math.round(bp * 1.5);
      dot(bx, by, "#6f9977");
      dot(bx + 1, by, "#9bc295");
    }
    if (f < 22) {
      const lx = 3 + Math.round((f / 22) * 2);
      const ly = 8 - (f > 6 && f < 16 ? 1 : 0);
      dot(lx, ly, "#6f9977");
      dot(lx + 1, ly, "#9bc295");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return canvas_bucket_hat_sage_8bit;
},
function(){
const hot_ginger_lemon_mug_8bit = (() => {
  // 蜂蜜レモン浮かぶ温かい生姜湯　12fps・36コマ
  const S = 24, N = 36;
  const K = "#331e14";
  const STEAM_K = "#8f8375";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], grp = [], post = [];

  function px(x, y, c, id = 1) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      grp[i] = id;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = (x > 0 && g[i - 1]) ? i - 1
          : (x < S - 1 && g[i + 1]) ? i + 1
          : (y > 0 && g[i - S]) ? i - S
          : (y < S - 1 && g[i + S]) ? i + S : -1;
        if (ni >= 0) out[i] = grp[ni] === 9 ? STEAM_K : K;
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
    const ph = (f / N) * Math.PI * 2;
    const cx = 10;

    // 1. Thick curved sunny-yellow mug handle on right (hollow center)
    px(16, 12, "#fad455"); px(17, 12, "#fff0a8"); px(18, 12, "#ebb02f");
    px(19, 13, "#ebb02f"); px(19, 14, "#cc851e"); px(19, 15, "#9e5c14");
    px(18, 16, "#9e5c14"); px(17, 16, "#cc851e"); px(16, 16, "#9e5c14");

    // 2. Unglazed cream stoneware foot ring at bottom
    for (let x = 6; x <= 14; x++) px(x, 20, x < 10 ? "#e8d9c4" : x > 12 ? "#9c8369" : "#cbb69c");

    // 3. Plump rounded sunny-yellow glazed ceramic mug belly
    for (let y = 11; y <= 19; y++) {
      const p = (y - 11) / 8;
      const hw = y === 19 ? 4.8 : (p > 0.25 && p < 0.78 ? 6.0 : 5.4);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = "#ebb02f";
        if (u < -0.58) c = "#fff0a8";
        else if (u < -0.18) c = "#fad455";
        else if (u > 0.62) c = "#9e5c14";
        else if (u > 0.25) c = "#cc851e";
        if (y === 19) c = u < -0.1 ? "#cc851e" : "#9e5c14";
        px(x, y, c);
      }
    }
    // Crisp glossy specular curve on left mug cheek
    px(5, 13, "#ffffff"); px(5, 14, "#ffffff"); px(5, 15, "#fff0a8");
    // Charming ceramic speckle
    px(12, 16, "#cc851e");

    // 4. Warm cream-yellow thick rim opening in high 3/4 view
    for (let x = 5; x <= 15; x++) {
      px(x, 8, x < 11 ? "#e8d9c4" : "#cbb69c");
      px(x, 11, x < 10 ? "#fff0a8" : "#cbb69c");
    }
    px(4, 9, "#e8d9c4"); px(4, 10, "#fff0a8");
    px(16, 9, "#cbb69c"); px(16, 10, "#cbb69c");

    // Amber-honey ginger tea liquid inside mug
    for (let x = 5; x <= 15; x++) {
      px(x, 9, x < 7 || x > 13 ? "#662908" : "#9e4810");
      px(x, 10, x < 7 ? "#9e4810" : x > 13 ? "#662908" : "#cf6e18");
    }
    px(11, 10, "#f29d2c"); px(12, 10, "#f29d2c");

    // Floating honey-glazed lemon wheel slice bobbing gently
    const bob = Math.sin(ph) > 0.55 ? -1 : 0;
    px(6, 9 + bob, "#ffe04a"); px(7, 9 + bob, "#fff5c9"); px(8, 9 + bob, "#ffe04a"); px(9, 9 + bob, "#ffd038");
    px(6, 10 + bob, "#d99c14"); px(7, 10 + bob, "#ffd038"); px(8, 10 + bob, "#fff5c9"); px(9, 10 + bob, "#d99c14");
    // Pale sliced ginger piece floating beside lemon
    px(13, 10, "#edcc8f"); px(14, 10, "#c99c5b");
    px(13, 9, "#fff2d4");

    // Glistening honey surface glint
    px(12, 10, Math.cos(ph) > 0.2 ? "#fff3bd" : "#ffd466");

    // 5. Sleek curling warm steam wisps rising smoothly above mug (clean post wisps!)
    for (let k = 0; k < 2; k++) {
      const sx0 = k === 0 ? 8 : 13;
      for (let s = 0; s < 5; s++) {
        if ((s - Math.floor(f / 3) + k * 3 + 36) % 6 >= 4) continue;
        const py = 7 - s;
        if (py < 2) continue;
        const sway = Math.round(Math.sin(s * 1.2 - ph + k * 2.2) * 0.8);
        dot(sx0 + sway, py, s < 3 ? "#a39585" : "#bfb3a4");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    grp = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hot_ginger_lemon_mug_8bit;
}
]);
