window.pixelBatch("7381-16bit",[
function(){
const resonance_twin_pendulum_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#241626", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.48 * u - 0.54 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.42) / 1.42 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#5a331d", "#7a4728", "#9e6238", "#c2824e", "#dfa56b"];
  const BRASS = ["#6f4d18", "#a47424", "#d6a43e", "#f4d268", "#fff1ab"];
  const STEEL = ["#465066", "#6b7893", "#97a6c2", "#c8d4e8"];
  const RED_BOB = ["#6f1122", "#aa1e30", "#d9363f", "#f3685f", "#ffb0a4"];
  const BLUE_BOB = ["#13306d", "#1f54a8", "#327fe0", "#63b1f7", "#b8e5ff"];
  const L = 26;
  const PY = 17;
  const PL = 25, PR = 42;

  function drawPost(x) {
    part(() => {
      rect(x, 16, 4, 34, WOOD[1]);
      rect(x + 1, 16, 2, 34, WOOD[2]);
      rect(x + 1, 17, 1, 31, WOOD[3]);
      rect(x, 16, 4, 2, WOOD[0]);
      // brass foot collar
      rect(x - 1, 46, 6, 4, BRASS[1]);
      rect(x, 46, 4, 2, BRASS[2]);
      px(x, 46, BRASS[4]);
      px(x + 2, 24, WOOD[0]);
      px(x + 2, 33, WOOD[0]);
      px(x + 2, 41, WOOD[0]);
    }, "#3a1e12");
  }

  function drawPendulum(pivotX, ang, pal, hiCol, arcTrailCol, amp) {
    const bx = pivotX + Math.sin(ang) * L;
    const by = PY + Math.cos(ang) * L;
    // subtle energy arc ticks when swinging noticeably
    if (amp > 0.28) {
      const steps = amp > 0.65 ? 3 : 2;
      for (let s = 1; s <= steps; s++) {
        const a0 = ang * (1 - s * 0.26);
        const tx = Math.round(pivotX + Math.sin(a0) * L);
        const ty = Math.round(PY + Math.cos(a0) * L);
        if (s === 1) glint(tx, ty, hiCol);
        else px(tx, ty, arcTrailCol);
      }
    }
    // rod
    const rpx = pivotX + Math.sin(ang) * 2.5;
    const rpy = PY + Math.cos(ang) * 2.5;
    const rx1 = pivotX + Math.sin(ang) * (L - 5);
    const ry1 = PY + Math.cos(ang) * (L - 5);
    seg(rpx, rpy + 1, rx1, ry1 + 1, "#2a2034");
    seg(rpx, rpy, rx1, ry1, STEEL[2]);
    // pivot bracket ring
    part(() => {
      rect(pivotX - 2, PY - 2, 5, 4, BRASS[1]);
      rect(pivotX - 1, PY - 1, 3, 2, BRASS[3]);
      px(pivotX - 1, PY - 1, BRASS[4]);
    }, "#422c0c");
    // bob
    part(() => {
      // brass cap collar
      const cx0 = pivotX + Math.sin(ang) * (L - 5.2);
      const cy0 = PY + Math.cos(ang) * (L - 5.2);
      ell(cx0, cy0, 2.1, 1.8, BRASS);
      ell(bx, by, 5.1, 5.1, pal);
      // inner metallic band
      px(Math.round(bx) - 3, Math.round(by) + 1, pal[1]);
      px(Math.round(bx) - 2, Math.round(by) + 2, pal[1]);
      px(Math.round(bx) + 1, Math.round(by) + 3, pal[0]);
      // crisp glossy specular highlight
      px(Math.round(bx) - 2, Math.round(by) - 2, W);
      px(Math.round(bx) - 1, Math.round(by) - 3, hiCol);
      px(Math.round(bx) - 3, Math.round(by) - 1, hiCol);
    }, pal[0]);
  }

  function scene(f) {
    const p = f * Math.PI * 2 / 48; // 1 full energy transfer cycle
    const w = f * Math.PI * 2 * 6 / 48; // 6 swings per cycle
    const envR = Math.cos(p);
    const envB = Math.sin(p);
    const maxAng = 0.25;
    const angR = maxAng * envR * Math.sin(w);
    const angB = maxAng * envB * -Math.cos(w);
    const ampR = Math.abs(envR);
    const ampB = Math.abs(envB);

    // angled rear brace shadows
    seg(15, 17, 20, 23, WOOD[0]);
    seg(52, 17, 47, 23, WOOD[0]);
    // side frame posts
    drawPost(11);
    drawPost(52);

    // base platform (beveled wooden lab plinth)
    part(() => {
      poly([[10, 49], [57, 49], [59, 53], [8, 53]], [WOOD[1], WOOD[2], WOOD[3], WOOD[4]]);
      rect(9, 53, 49, 5, WOOD[1]);
      rect(10, 53, 47, 2, WOOD[2]);
      rect(9, 56, 49, 2, WOOD[0]);
      rect(11, 50, 45, 1, WOOD[4]);
      rect(11, 57, 5, 2, "#352638");
      rect(51, 57, 5, 2, "#352638");
      // engraved brass nameplate on front base
      rect(27, 53, 13, 3, BRASS[1]);
      rect(28, 53, 11, 2, BRASS[3]);
      px(28, 53, BRASS[4]);
      px(30, 54, BRASS[0]); px(33, 54, BRASS[0]); px(36, 54, BRASS[0]);
    }, "#3a1e12");

    // horizontal coupling rod tension vibration
    const vib = Math.round(Math.sin(w * 2) * (ampR * ampB) * 1.2);
    seg(PL, 14, 33, 14 + vib, BRASS[3]);
    seg(34, 14 + vib, PR, 14, BRASS[3]);

    // subtle glowing center wave dot when energy transfers
    const transfer = Math.abs(ampR * ampB) * 2;
    if (transfer > 0.72) {
      const mx = Math.round(PL + (PR - PL) * (0.5 + 0.3 * Math.sin(p * 2)));
      glint(mx, 13, "#ffe978");
    }

    // faint subtle degree scale arc painted behind pendulums
    const tickY = 45;
    for (let dx = -6; dx <= 6; dx += 3) {
      px(PL + dx, tickY, dx === 0 ? "#856c58" : "#61493c");
      px(PR + dx, tickY, dx === 0 ? "#856c58" : "#61493c");
    }

    // subtle cast shadows on plinth top
    const srX = Math.round(PL + Math.sin(angR) * L);
    const sbX = Math.round(PR + Math.sin(angB) * L);
    ell(srX, 51, 4, 1.2, WOOD[0]);
    ell(sbX, 51, 4, 1.2, WOOD[0]);

    // pendulums
    drawPendulum(PL, angR, RED_BOB, "#ffd4cb", "#e06d72", ampR);
    drawPendulum(PR, angB, BLUE_BOB, "#d5f0ff", "#6da8f0", ampB);

    // horizontal top bar with brass finials
    part(() => {
      rect(9, 13, 49, 5, STEEL[1]);
      rect(10, 13, 47, 2, STEEL[3]);
      rect(10, 15, 47, 2, STEEL[2]);
      rect(10, 16, 47, 2, STEEL[0]);
      // brass end caps
      ell(9, 15, 2.0, 2.6, BRASS);
      ell(58, 15, 2.0, 2.6, BRASS);
      px(8, 14, BRASS[4]); px(57, 14, BRASS[4]);
      // top pivot brackets
      rect(PL - 2, 12, 5, 6, BRASS[2]);
      rect(PL - 1, 13, 3, 2, BRASS[4]);
      rect(PR - 2, 12, 5, 6, BRASS[2]);
      rect(PR - 1, 13, 3, 2, BRASS[4]);
      // center brass knob
      ell(33.5, 14.5, 2.2, 2.0, BRASS);
      px(33, 13, BRASS[4]);
    }, "#2b2f40");

    // moving specular glint on dominant bob
    if (f % 16 < 5) {
      const target = ampR >= ampB ? [PL + Math.sin(angR) * L - 2, PY + Math.cos(angR) * L - 2] : [PR + Math.sin(angB) * L - 2, PY + Math.cos(angB) * L - 2];
      const sp = f % 16;
      if (sp >= 1 && sp <= 3) {
        glint(target[0], target[1], W);
        if (sp === 2) {
          glint(target[0] - 1, target[1], "#fff5b8");
          glint(target[0] + 1, target[1], "#fff5b8");
          glint(target[0], target[1] - 1, "#fff5b8");
          glint(target[0], target[1] + 1, "#fff5b8");
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return resonance_twin_pendulum_16bit;
},
function(){
const lava_rope_pahoehoe_pad_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1c0e22";
  const base = new Array(S * S);
  const rgb = {};
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // precompute slab shape and height/rope/crack maps for super fast frame rendering
  const CX = 34, CY = 31;
  const RX = 25.0, RY = 15.2;
  const SKIRT = 12;
  const TOP = new Uint8Array(S * S);
  const SIDE = new Uint8Array(S * S);
  const ROPE = new Float32Array(S * S);
  const CRACK = new Float32Array(S * S);
  const RIM = new Uint8Array(S * S);

  function crackDist(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
    const px = ax + dx * t, py = ay + dy * t;
    return Math.hypot(x - px, y - py);
  }

  const segs = [
    [19, 32, 27, 29], [27, 29, 35, 33], [35, 33, 44, 28], [44, 28, 51, 31],
    [27, 29, 25, 22], [35, 33, 37, 40], [37, 40, 34, 46],
    [16, 36, 19, 32], [44, 28, 49, 23]
  ];
  const sideSegs = [
    [22, 46, 23, 56], [34, 46, 35, 58], [46, 44, 47, 53]
  ];

  // organic wavy edge radius modulation
  function edgeMod(ang) {
    return 1 + 0.055 * Math.sin(ang * 5 + 0.4) + 0.032 * Math.cos(ang * 8 - 0.8) + 0.02 * Math.sin(ang * 3);
  }

  for (let y = 8; y < 63; y++) {
    for (let x = 3; x < 65; x++) {
      const i = y * S + x;
      const dx = (x - CX) / RX;
      const dy = (y - CY) / RY;
      const ang = Math.atan2(dy, dx);
      const em = edgeMod(ang);
      const d = Math.hypot(dx, dy) / em;
      if (d <= 1) {
        TOP[i] = 1;
        if (d > 0.88) RIM[i] = 1;
        // undulating pahoehoe rope folds sweeping diagonally across pad
        const u = (x - 10) * 0.17 + (y - 16) * 0.24;
        const warp = Math.sin(u * 0.9) * 1.45 + Math.cos((x - y) * 0.16) * 0.9;
        const ropePhase = (y - 14) * 0.72 + Math.sin((x - 14) * 0.19) * 2.6 + warp * 0.5;
        const wave = Math.sin(ropePhase);
        const ridge = Math.pow(Math.max(0, (wave + 1) * 0.5), 0.78);
        ROPE[i] = ridge;
        // compute minimum distance to glowing lava crack segments
        let md = 99;
        for (const s of segs) {
          const cd = crackDist(x, y, s[0], s[1], s[2], s[3]);
          if (cd < md) md = cd;
        }
        // jagged rock wobble
        const jag = Math.sin(x * 1.3 + y * 0.9) * 0.35;
        CRACK[i] = md + jag;
      }
    }
  }
  for (let y = 16; y < 63; y++) {
    for (let x = 3; x < 65; x++) {
      const i = y * S + x;
      if (TOP[i]) continue;
      // check if within skirt pixels below a top edge pixel
      const dx = (x - CX) / RX;
      if (Math.abs(dx) > 1.06) continue;
      for (let k = 1; k <= SKIRT; k++) {
        const py = y - k;
        if (py >= 8 && TOP[py * S + x]) {
          // rocky jagged bottom skirt silhouette
          const j = Math.round(Math.sin(x * 0.45) * 1.4 + Math.cos(x * 0.9) * 0.7);
          if (k <= SKIRT + j - 1) {
            SIDE[i] = k;
            let md = 99;
            for (const s of sideSegs) {
              const cd = crackDist(x, y, s[0], s[1], s[2], s[3]);
              if (cd < md) md = cd;
            }
            CRACK[i] = md + Math.cos(y * 1.1 + x * 0.5) * 0.25;
          }
          break;
        }
      }
    }
  }

  const ROCK = ["#1b1024", "#2a1939", "#422758", "#5f3b7a", "#865ba4", "#ba90d4"];
  const LAVA = ["#4e0914", "#8a151b", "#c92c1e", "#f06224", "#ff9e2c", "#ffe066", "#fff7b8"];
  const SIDE_C = ["#160d1d", "#22142d", "#311c40", "#462858"];

  function scene(f) {
    const p = f * Math.PI * 2 / 48;
    const breath = 0.5 + 0.5 * Math.sin(p); // slow deep breathing pulse
    const breath2 = 0.5 + 0.5 * Math.sin(p * 2 + 0.7);
    const sheenPos = (f % 48) * 1.5 - 10;

    for (let y = 8; y < 63; y++) {
      for (let x = 3; x < 65; x++) {
        const i = y * S + x;
        if (TOP[i]) {
          const ridge = ROPE[i];
          const cd = CRACK[i];
          const inCore = cd < 1.05;
          const inHot = cd < 1.75;
          const inGlow = cd < 3.6 + breath * 1.3;

          if (inCore) {
            const idx = 3 + Math.round(breath * 2.4 + (1.05 - cd) * 1.2);
            px(x, y, LAVA[Math.min(6, idx)]);
          } else if (inHot) {
            const idx = 1 + Math.round(breath * 2.2 + (cd < 1.35 ? 1 : 0));
            px(x, y, LAVA[Math.min(5, idx)]);
          } else {
            // glossy obsidian purple rope surface with upper-left lighting
            const lightBias = (34 - x) * 0.012 + (30 - y) * 0.016;
            const val = ridge + lightBias;
            let ci = Math.floor(val * 4.4);
            if (ci < 0) ci = 0; if (ci > 4) ci = 4;
            let col = ROCK[ci];
            // sheen sweeping smoothly over top rope crests
            const diag = x * 0.7 + y * 0.9 - sheenPos;
            if (ridge > 0.78 && Math.abs(diag) < 3.5) col = ROCK[5];
            // bright bounce light on nearby rock lips around breathing cracks
            if (inGlow && ridge > 0.25) {
              if (cd < 2.6 + breath * 0.8) col = breath > 0.45 ? "#7b2630" : "#531b2c";
              else if (breath > 0.6 && (x + y) % 2 === 0) col = "#5d2236";
            }
            // darker crease in deep rope folds
            if (ridge < 0.2) col = ROCK[0];
            // bevel rim edge facing bottom
            if (RIM[i] && y > CY + 4) col = ROCK[1];
            if (RIM[i] && y < CY - 5 && ridge > 0.5) col = ROCK[4];
            px(x, y, col);
          }
        } else if (SIDE[i]) {
          const sk = SIDE[i];
          const cd = CRACK[i];
          if (cd < 1.0 && sk < 11) {
            const li = Math.min(5, 1 + Math.round(breath * 2.5 + (1 - cd) * 1.5));
            px(x, y, LAVA[li]);
          } else if (cd < 2.1 && sk < 12 && breath > 0.25) {
            px(x, y, sk < 6 ? "#6b1f2e" : "#4a1728");
          } else {
            // vertical basaltic strata shading
            const colStep = Math.floor(Math.abs(Math.sin(x * 0.65)) * 2.6);
            const depthShade = sk > 8 ? 0 : sk > 4 ? 1 : 2;
            const idx = Math.max(0, Math.min(3, Math.floor((depthShade + colStep) * 0.68)));
            px(x, y, SIDE_C[idx]);
          }
        }
      }
    }

    // specular obsidian pinpoint glints on upper-left glossy ropes
    px(17, 24, "#cbb0e0"); px(18, 24, "#a074b8");
    px(29, 20, "#cbb0e0");
    px(42, 23, "#b790cf");
    if (f % 24 < 6) {
      glint(22, 22, "#e8d6f5");
      if (f % 24 === 3) {
        glint(21, 22, "#a074b8"); glint(23, 22, "#a074b8");
      }
    }

    // bright pulsing embers gently rising from the molten fissures
    const embers = [
      { ox: 27, oy: 29, phase: 0, drift: 2.2 },
      { ox: 36, oy: 33, phase: 16, drift: -2.0 },
      { ox: 44, oy: 28, phase: 31, drift: 1.5 }
    ];
    for (const e of embers) {
      const t = (f + e.phase) % 48;
      if (t < 24) {
        const rise = t * 0.52;
        const ex = e.ox + Math.sin(t * 0.35) * e.drift;
        const ey = e.oy - rise;
        const col = t < 6 ? "#fff6b0" : t < 13 ? "#ffae32" : t < 19 ? "#f05824" : "#a8241e";
        glint(ex, ey, col);
        if (t < 8) glint(ex + 1, ey, "#ff9e2c");
      }
    }

    // molten core white-hot flash at peak breath
    if (breath2 > 0.78 && breath > 0.65) {
      glint(35, 33, "#fffbd0");
      glint(27, 29, "#fff09c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return lava_rope_pahoehoe_pad_16bit;
},
function(){
const capsule_chute_drop_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const MINT = ["#215d68", "#358994", "#55b5bd", "#8ed9de", "#cbf3f5"];
  const CREAM = ["#8b7e76", "#b8aa9e", "#ddd2c4", "#f3ebe0", "#fffaf2"];
  const RED = ["#7a1126", "#b52034", "#e33b49", "#ff6d72", "#ffacb0"];
  const WHITE = ["#a8b8d0", "#cedaec", "#eaf2ff", "#ffffff"];
  const GOLD = ["#9e6514", "#d9941d", "#f5c83c", "#fff099"];
  const DARK = ["#1b1526", "#2c223b", "#413354"];

  function drawCapsule(cx, cy, ang, sx, sy) {
    const r = 7.4;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      area(cx - r * sx - 1, cy - r * sy - 1, cx + r * sx + 1, cy + r * sy + 1, (x, y) => {
        const u = (x - cx) / sx;
        const v = (y - cy) / sy;
        const d2 = u * u + v * v;
        if (d2 > r * r) return null;
        // rotate local coords to separate red & white halves
        const lu = u * ca + v * sa;
        const lv = -u * sa + v * ca;
        const nu = u / r, nv = v / r;
        const l = -0.45 * nu - 0.55 * nv + 0.7 * Math.sqrt(Math.max(0, 1 - nu * nu - nv * nv));
        if (Math.abs(lv) < 0.72) return l > 0.35 ? "#d8dce8" : "#6c5d70"; // seam ring
        if (lv < 0) {
          // glossy red shell half
          return tone(RED, Math.floor((l + 0.42) / 1.42 * RED.length));
        }
        // translucent white shell half with tiny gold prize hint inside
        if (Math.hypot(lu - 0.8, lv - 3.2) < 2.1) return Math.hypot(lu - 0.4, lv - 2.8) < 1.1 ? "#ffe578" : "#e39c3c";
        return tone(WHITE, Math.floor((l + 0.4) / 1.4 * WHITE.length));
      });
      // crisp glass crescent specular highlight fixed toward upper-left
      px(Math.round(cx - 3 * sx), Math.round(cy - 3 * sy), W);
      px(Math.round(cx - 2 * sx), Math.round(cy - 4 * sy), W);
      px(Math.round(cx - 4 * sx), Math.round(cy - 2 * sy), W);
      px(Math.round(cx + 3 * sx), Math.round(cy + 3 * sy), "#d9ecff");
    }, "#3b172c");
  }

  function scene(f) {
    // upper exit housing mouth frame on top-left
    part(() => {
      poly([[9, 13], [28, 13], [28, 35], [9, 35]], MINT);
      rect(9, 13, 19, 3, MINT[4]);
      rect(25, 16, 3, 18, MINT[0]);
      // dark recessed tunnel interior
      poly([[11, 16], [25, 16], [25, 31], [11, 31]], DARK);
      rect(11, 16, 14, 2, DARK[0]);
      rect(12, 27, 12, 3, "#140e1d");
      px(10, 15, GOLD[2]); px(26, 15, GOLD[2]);
    }, "#183e46");

    // diagonal back rail & chute slide trough
    part(() => {
      poly([[13, 30], [21, 25], [48, 45], [57, 45], [57, 54], [41, 54], [13, 36]], CREAM);
      poly([[15, 29], [22, 26], [46, 44], [55, 44], [55, 49], [42, 49], [15, 32]], MINT);
      seg(19, 29, 43, 45, MINT[3]);
      seg(21, 28, 45, 44, MINT[4]);
      const pulse = (f % 16) < 8 ? GOLD[3] : GOLD[2];
      seg(22, 36, 30, 42, RED[2]);
      seg(23, 35, 31, 41, RED[3]);
      poly([[30, 43], [33, 43], [32, 40]], pulse);
      rect(40, 49, 16, 3, MINT[1]);
      rect(41, 48, 14, 1, MINT[3]);
      px(15, 34, MINT[0]); px(27, 41, MINT[0]); px(42, 51, MINT[0]); px(54, 51, MINT[0]);
      poly([[37, 52], [58, 52], [58, 56], [37, 56]], MINT[0]);
      rect(38, 52, 19, 2, MINT[2]);
      poly([[12, 35], [20, 35], [20, 56], [12, 56]], CREAM[1]);
      rect(13, 36, 3, 18, CREAM[3]);
      rect(12, 53, 9, 3, MINT[0]);
      rect(12, 52, 9, 1, MINT[2]);
    }, "#1f3742");

    let cx = 18, cy = 23, ang = 0, sx = 1, sy = 1, showCap = true, burst = -1;
    if (f <= 5) {
      const t = f / 5;
      cx = 14 + t * 5;
      cy = 23 + t * 1.5;
      ang = t * 0.6;
    } else if (f <= 22) {
      const t = (f - 5) / 17;
      const e = t * t * (0.45 + 0.55 * t) * 0.8 + t * 0.2;
      cx = 19 + e * 27;
      cy = 24.5 + e * 19;
      ang = 0.6 + e * 7.2;
      sx = 1.03; sy = 0.97;
    } else if (f === 23) {
      cx = 46.5; cy = 44.0; ang = 7.9;
      sx = 1.15; sy = 0.84;
      burst = 0;
    } else if (f <= 28) {
      const t = (f - 23) / 5;
      const hop = Math.sin(t * Math.PI) * 5.0;
      cx = 46.5 + t * 2.5;
      cy = 43.2 - hop;
      ang = 7.9 + t * 0.7;
      sx = 0.94 + t * 0.06; sy = 1.06 - t * 0.06;
      burst = f - 23;
    } else if (f <= 38) {
      const t = (f - 28) / 10;
      cx = 49 + Math.sin(t * Math.PI * 2) * 1.0;
      cy = 43.2;
      ang = 8.6 + Math.sin(t * Math.PI * 2) * 0.22;
      if (f <= 34) burst = f - 23;
    } else {
      const t = (f - 38) / 9;
      cx = 49 + t * 6.5;
      cy = 43.2 + t * 5.5;
      ang = 8.6 + t * 1.4;
      if (t > 0.72) showCap = false;
      if (f >= 43) {
        const nt = (f - 43) / 5;
        drawCapsule(13 + nt * 2.5, 22.5 + nt * 0.5, nt * 0.2, 1, 1);
      }
    }

    if (showCap) {
      const syShadow = Math.min(48, Math.round(cy + 7.2));
      ell(Math.round(cx + 1), syShadow, 5.2, 1.5, MINT[0]);
      drawCapsule(cx, cy, ang, sx, sy);
    }

    part(() => {
      poly([[40, 47], [58, 47], [58, 52], [40, 52]], CREAM);
      rect(41, 47, 16, 2, CREAM[4]);
      rect(41, 49, 16, 2, RED[2]);
      rect(41, 50, 16, 1, RED[0]);
      poly([[9, 13], [13, 13], [13, 35], [9, 35]], MINT);
      rect(9, 13, 2, 21, MINT[4]);
      seg(14, 31, 41, 49, CREAM[4]);
      seg(14, 32, 41, 50, CREAM[2]);
      seg(14, 33, 41, 51, CREAM[0]);
    }, "#1f3742");

    if (burst >= 0 && burst <= 11) {
      const r1 = burst < 3 ? burst : Math.max(0, 3 - (burst - 2) * 0.5);
      const spread = 4 + burst * 0.9;
      star(48 - spread * 0.7, 37 - spread * 0.65, Math.round(r1), "#ffe866");
      star(52 + spread * 0.5, 36 - spread * 0.45, Math.max(0, Math.round(r1 - 0.5)), "#ff94a0");
      if (burst <= 8) {
        star(45 - spread * 0.3, 40 - spread * 0.75, burst < 4 ? 1 : 0, "#a8f4ff");
      }
      if (burst >= 2 && burst <= 9) {
        glint(54 + Math.round(burst * 0.5), 42 - Math.round(burst * 0.3), W);
        glint(40 - Math.round(burst * 0.5), 39 - Math.round(burst * 0.4), "#ffe866");
      }
    }
    if (f % 24 >= 8 && f % 24 <= 12) {
      star(12, 15, f % 24 === 10 ? 2 : 1, "#ccf6ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return capsule_chute_drop_16bit;
},
function(){
const wooden_sorting_bus_toy_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2b1c1c", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const YELLOW = ["#b57310", "#dd9818", "#f7c230", "#ffe064", "#fff3a8"];
  const BLUE = ["#193a75", "#2758ad", "#3f82df", "#6eb2f7", "#b0dcff"];
  const BEECH = ["#7c5534", "#ab7c52", "#d4a678", "#f0c99e"];
  const CORAL = ["#8f2836", "#d14353", "#f7727e", "#ffb8bf"];
  const TYRE = ["#241d26", "#3d3240", "#5b4e5f"];

  function drawStarBlock(cx, cy, tilt) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 8.2 : 3.8;
      const a = tilt - Math.PI / 2 + i * Math.PI / 5;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    part(() => {
      const back = pts.map((q) => [q[0] + 2, q[1] + 2]);
      poly(back, CORAL[0]);
      poly(pts, CORAL);
      px(Math.round(cx - 1), Math.round(cy - 2), W);
      px(Math.round(cx), Math.round(cy - 2), CORAL[3]);
    }, "#521422");
  }

  function drawWheel(cx, cy, ang) {
    part(() => {
      ell(cx, cy, 5.8, 5.8, TYRE);
      ell(cx, cy, 3.6, 3.6, BLUE);
      // rotating wooden spokes/dots so spinning is crystal clear
      for (let i = 0; i < 3; i++) {
        const a = ang + i * Math.PI * 2 / 3;
        px(cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2, BEECH[3]);
        px(cx + Math.cos(a) * 3.1, cy + Math.sin(a) * 3.1, YELLOW[2]);
      }
      ell(cx, cy, 1.4, 1.4, BEECH[2]);
      px(cx - 1, cy - 1, W);
    }, "#1f1520");
  }

  function scene(f) {
    const p = f * Math.PI * 2 / 48;
    const chug = Math.abs(Math.sin(p * 4)) > 0.65 ? -1 : 0;
    const wheelAng = f * Math.PI * 2 * 4 / 48; // 4 smooth spins per cycle
    // star block pops cheerfully up & tilts side to side
    const peek = Math.sin(p * 2) * 3.5;
    const starTilt = Math.sin(p * 2) * 0.28;

    // rear hidden wheels peeking slightly underneath
    oy = 0;
    ell(21, 51, 4.5, 4.2, "#1e1620");
    ell(45, 51, 4.5, 4.2, "#1e1620");

    // bouncing wooden bus body
    oy = chug;

    // star block peeking clearly out of the roof slot!
    drawStarBlock(33, 18.5 - peek, starTilt);

    // 3/4 view roof top bevel (painted bright blue wood)
    part(() => {
      poly([[16, 23], [51, 23], [57, 28], [11, 28]], BLUE);
      poly([[25, 24], [41, 24], [42, 27], [24, 27]], "#1b1c2e");
      rect(26, 26, 14, 1, BEECH[0]);
      seg(16, 24, 50, 24, BLUE[4]);
    }, "#162d59");

    // main sunny yellow wooden side panel
    part(() => {
      poly([[10, 28], [57, 28], [57, 49], [10, 49]], YELLOW);
      seg(14, 31, 53, 31, YELLOW[3]);
      seg(16, 37, 46, 37, YELLOW[2]);
      poly([[47, 29], [56, 29], [56, 40], [47, 40]], BEECH);
      poly([[49, 30], [55, 30], [55, 39], [49, 39]], ["#5889b8", "#7db4e8", "#a8d9ff", "#e8f8ff"]);
      seg(50, 31, 53, 31, W);
      seg(50, 32, 51, 36, W);
      rect(10, 42, 47, 7, BLUE[1]);
      rect(11, 42, 45, 2, BLUE[3]);
      rect(11, 47, 45, 2, BLUE[0]);
      ell(56, 43, 2.2, 2.4, ["#a67e1c", "#f5cf42", "#fff5a8"]);
      px(56, 42, W);
      rect(54, 47, 4, 3, BEECH[2]);
      rect(55, 47, 2, 1, BEECH[3]);
      rect(8, 46, 3, 4, BEECH[1]);

      rect(50, 43, 4, 2, BLUE[0]);
      px(51, 43, BEECH[2]);

      // Circle hole
      ell(17, 36, 4.3, 4.3, BEECH[2]);
      ell(17.7, 36.6, 3.4, 3.4, "#2c1b20");
      px(15, 33, BEECH[3]); px(16, 32, BEECH[3]); px(14, 35, BEECH[3]);

      // Triangle hole
      poly([[29, 31], [34, 40], [24, 40]], BEECH[2]);
      poly([[29.5, 32.8], [33.1, 39.2], [25.8, 39.2]], "#2c1b20");
      seg(29, 31, 24, 40, BEECH[3]);

      // Square hole
      rect(37, 32, 9, 9, BEECH[2]);
      rect(38.2, 33.2, 6.8, 6.8, "#2c1b20");
      seg(37, 32, 45, 32, BEECH[3]);
      seg(37, 32, 37, 40, BEECH[3]);

      const sh = (f % 48) * 1.4 - 6;
      for (let j = 29; j <= 41; j++) {
        const sx = Math.round(sh - (j - 29) * 0.4);
        if (sx >= 11 && sx <= 46) {
          const idx = (j + oy) * S + sx;
          if (g[idx] === YELLOW[2] || g[idx] === YELLOW[3]) g[idx] = YELLOW[4];
        }
      }

      ell(20, 49, 6.4, 5.0, "#1c2238");
      ell(45, 49, 6.4, 5.0, "#1c2238");
    }, "#5e3610");

    drawWheel(20, 50, wheelAng);
    drawWheel(45, 50, wheelAng + 0.5);

    oy = 0;
    const dust = f % 12;
    if (dust < 6) {
      px(8 - Math.floor(dust / 2), 52 - (dust > 2 ? 1 : 0), "#dce4f0");
    }
    if (f % 24 >= 8 && f % 24 <= 14) {
      const k = f % 24 - 8;
      star(33, 9, [0, 1, 2, 2, 2, 1, 0][k], "#ffe978");
    }
    if (f % 16 === 5) glint(57, 42, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_sorting_bus_toy_16bit;
},
function(){
const mirror_prism_wand_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#221830", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, cMax = -999, dMax = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > cMax) cMax = q[0]; if (q[1] > dMax) dMax = q[1];
    }
    area(a, b, cMax, dMax, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? c : null;
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SILVER = ["#49526c", "#74809e", "#a9b6d4", "#d9e4f5", "#ffffff"];
  const GOLD = ["#7d4f16", "#be8424", "#ebc046", "#fff199"];
  const GRIP = ["#2e3366", "#445096", "#6478cc", "#94a8f0"];
  const RAINBOW = ["#ff6b8b", "#ffaa52", "#ffe866", "#6bf29c", "#66e0ff", "#7da0ff", "#d48aff"];

  // octahedron vertices in local space
  const VERTS = [
    [0, -10.2, 0],  // top
    [0, 10.2, 0],   // bottom
    [7.5, 0, 0],    // +x
    [0, 0, 7.5],    // +z
    [-7.5, 0, 0],   // -x
    [0, 0, -7.5]    // -z
  ];
  const FACES = [
    [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 2],
    [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 2, 5]
  ];
  const FACE_COLS = [
    "#eefaff", "#b8efff", "#e6cfff", "#ffd9f2",
    "#8ad8fa", "#b0b8ff", "#ffbbe3", "#c4f7e8"
  ];

  function drawRing(cx, cy, rx, ry, tilt, front, f) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const sh = (f * 3) % 48;
    for (let i = 0; i < 128; i++) {
      const a = i * Math.PI * 2 / 128;
      const isFront = Math.sin(a) >= 0;
      if (isFront !== front) continue;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const x = cx + lx * ct - ly * st;
      const y = cy + lx * st + ly * ct;
      const glintHit = Math.abs(((i + sh * 2) % 128) - 64) < 8;
      const col = glintHit ? GOLD[3] : (isFront ? GOLD[2] : GOLD[1]);
      px(x, y, col);
      px(x, y + 1, isFront ? GOLD[0] : "#613d12");
    }
  }

  function drawOctahedron(cx, cy, spin, tiltZ) {
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const ct = Math.cos(tiltZ), st = Math.sin(tiltZ);
    const tx = 0.22, ctx1 = Math.cos(tx), stx1 = Math.sin(tx);
    const rv = VERTS.map(([vx, vy, vz]) => {
      // spin around Y
      const x1 = vx * cs + vz * ss;
      const z1 = -vx * ss + vz * cs;
      // tilt slightly forward
      const y2 = vy * ctx1 - z1 * stx1;
      const z2 = vy * stx1 + z1 * ctx1;
      // align with wand diagonal
      return [cx + x1 * ct - y2 * st, cy + x1 * st + y2 * ct, z2];
    });
    // depth sort visible faces
    const order = FACES.map((fIdx, fi) => {
      const a = rv[fIdx[0]], b = rv[fIdx[1]], c = rv[fIdx[2]];
      const z = (a[2] + b[2] + c[2]) / 3;
      // backface check using 2D cross product
      const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      return { fIdx, fi, z, cross };
    }).sort((m, n) => m.z - n.z);

    part(() => {
      for (const item of order) {
        if (item.cross <= -1) continue;
        const pts = item.fIdx.map((idx) => [rv[idx][0], rv[idx][1]]);
        // tint brightest on front-most facets
        const col = item.z > 2.2 ? (item.fi < 4 ? W : "#ccf4ff") : FACE_COLS[item.fi];
        poly(pts, col);
        seg(pts[0][0], pts[0][1], pts[1][0], pts[1][1], "#597aa6");
        seg(pts[1][0], pts[1][1], pts[2][0], pts[2][1], "#7aa4cc");
      }
      // bright inner refraction line
      const top = rv[0], bot = rv[1];
      seg(top[0], top[1] + 2, bot[0], bot[1] - 2, "#fff5ff");
      px(Math.round(cx - 1), Math.round(cy - 2), W);
    }, "#423a70");
  }

  function scene(f) {
    const p = f * Math.PI * 2 / 48;
    const pcx = 44.5, pcy = 23.5; // prism floating center
    const floatY = Math.sin(p * 2) * 1.3;
    const spin = f * Math.PI * 2 / 48; // full seamless 360 rotation

    // slender silver wand shaft diagonally from (12,56) to (34,34)
    part(() => {
      cap(12, 56, 34, 34, 2.2, 1.5, SILVER);
      // decorative wrapped blue grip
      cap(15, 53, 24, 44, 2.5, 2.2, GRIP);
      for (let k = 0; k < 4; k++) {
        seg(15 + k * 2.2, 51 - k * 2.2, 17 + k * 2.2, 53 - k * 2.2, GOLD[2]);
      }
      // faceted crystal pommel
      ell(11, 57, 2.8, 2.8, ["#4d6cd1", "#7ab8ff", "#c4f0ff", "#ffffff"]);
      // ornate silver cradle collar & neat prongs beneath floating prism
      cap(32, 36, 36, 32, 2.8, 2.5, GOLD);
      seg(34, 34, 32, 29, SILVER[2]);
      seg(35, 34, 33, 29, SILVER[4]);
      seg(36, 35, 42, 37, SILVER[2]);
      seg(36, 34, 41, 36, SILVER[3]);
      px(32, 29, SILVER[4]); px(42, 37, SILVER[4]);
    }, "#2b2b4a");

    // moving silver sheen along shaft
    const sh = 14 + (f % 24);
    px(sh, 68 - sh, W);

    // back arc of thin golden halo ring
    drawRing(pcx, pcy + floatY, 13.5, 4.6, -0.58 + Math.sin(p) * 0.14, false, f);

    // spinning translucent-look octahedral prism
    drawOctahedron(pcx, pcy + floatY, spin, 0.34);

    // front arc of thin golden halo ring
    drawRing(pcx, pcy + floatY, 13.5, 4.6, -0.58 + Math.sin(p) * 0.14, true, f);

    // seven-color rainbow light motes orbiting & shimmering outward!
    for (let i = 0; i < 7; i++) {
      const ph = ((f * 1.0 + i * (48 / 7)) % 48) / 48;
      const ang = ph * Math.PI * 2 + i * 0.9;
      const rad = 11.5 + Math.sin(ph * Math.PI) * 5.2;
      const mx = pcx + Math.cos(ang) * rad;
      const my = pcy + Math.sin(ang) * rad * 0.88 + floatY * 0.4;
      const col = RAINBOW[i];
      const sz = Math.sin(ph * Math.PI);
      if (sz > 0.72) star(mx, my, 2, col);
      else if (sz > 0.35) star(mx, my, 1, col);
      else glint(mx, my, col);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return mirror_prism_wand_16bit;
},
function(){
const wooden_mitre_box_guide_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2a1b16", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const PINE_L = ["#8c6841", "#b88f5e", "#d8b482", "#ebd0a4", "#f8e8c8"];
  const PINE_S = ["#6b4c2d", "#8d6840", "#b28858", "#cda472"];
  const CEDAR = ["#732f18", "#a84c27", "#cf6e3c", "#eb9660"];
  const STEEL = ["#4b556b", "#78859e", "#abb9d4", "#dbe6f5", "#ffffff"];
  const BRASS = ["#704b14", "#b07c24", "#e3b442", "#fff09c"];
  const KERF = "#241610";

  function scene(f) {
    const p = f * Math.PI * 2 / 48;
    // two smooth sawing strokes back and forth along the 45-degree guide kerf
    const stroke = Math.sin(p * 2);
    const push = (stroke + 1) * 0.5;
    const sawDX = stroke * 5.2;
    const sawDY = stroke * -3.6;

    // 1. Rear side wall of U-shaped whitewood mitre box (isometric top-left -> bottom-right)
    part(() => {
      // top surface of back wall
      poly([[16, 26], [54, 26], [58, 29], [20, 29]], PINE_L);
      // inner facing face of back wall
      poly([[20, 29], [58, 29], [58, 43], [20, 43]], PINE_S);
      // left end thickness
      poly([[16, 26], [20, 29], [20, 43], [16, 40]], PINE_S[0]);
      // wood grain streaks on back wall inner face
      seg(22, 33, 55, 33, PINE_S[1]);
      seg(23, 39, 53, 39, PINE_S[1]);
      // carved precision guide kerf slots on back wall (90 deg + two 45 deg)
      // 90 deg slot
      rect(27, 26, 2, 17, KERF);
      seg(29, 26, 29, 42, PINE_L[4]);
      // 45 deg slot A (active saw slot!)
      seg(37, 26, 41, 29, KERF); seg(38, 26, 42, 29, KERF);
      rect(41, 29, 2, 14, KERF);
      seg(43, 29, 43, 42, PINE_L[4]);
      // 45 deg slot B
      seg(50, 26, 47, 29, KERF); seg(51, 26, 48, 29, KERF);
      rect(47, 29, 2, 14, KERF);
    }, "#4a321d");

    // 2. Floor inside the U-channel
    part(() => {
      poly([[12, 40], [50, 40], [58, 43], [20, 43]], PINE_S[1]);
      seg(15, 41, 52, 41, PINE_S[2]);
    }, "#4a321d");

    // 3. Small cedar workpiece block resting snugly inside the U-box!
    part(() => {
      // top face
      poly([[9, 34], [44, 34], [48, 37], [13, 37]], CEDAR);
      // front side face
      poly([[13, 37], [48, 37], [48, 47], [13, 47]], [CEDAR[0], CEDAR[1], CEDAR[2]]);
      // left end grain protruding past box edge!
      poly([[9, 34], [13, 37], [13, 47], [9, 44]], CEDAR[0]);
      // end-grain rings on left edge
      px(10, 40, CEDAR[2]); px(11, 41, CEDAR[2]);
      // thin kerf notch being cut into the wood block at active slot
      const notchDepth = 4 + Math.round(push * 3);
      seg(35, 34, 41, 37, KERF);
      rect(34, 37, 2, notchDepth, KERF);
      // subtle wood grain lines
      seg(15, 41, 46, 41, CEDAR[1]);
      seg(17, 44, 44, 44, CEDAR[0]);
      seg(11, 35, 42, 35, "#e6ad80");
    }, "#3d1e10");

    // 4. Gleaming silver backsaw blade sliding smoothly along the 45° guide slot!
    const bladeDepth = 2 + Math.round(push * 2.5);
    part(() => {
      // saw blade body descending diagonally from upper-right through slot (x~39,y~29)
      const bx = 37 + sawDX * 0.55;
      const by = 18 + sawDY * 0.45 + bladeDepth;
      const pTop = [
        [bx - 15, by - 2],
        [bx + 15, by - 9],
        [bx + 17, by + 12],
        [bx - 13, by + 17]
      ];
      // main steel blade
      poly(pTop, STEEL);
      // serrated lower teeth along cutting edge
      for (let i = 0; i < 8; i++) {
        const tx = bx - 12 + i * 3.8;
        const ty = by + 16.5 - i * 0.62;
        px(tx, ty + 1, STEEL[2]);
        px(tx + 1, ty + 1, STEEL[0]);
      }
      // moving silver sheen gliding down blade
      const gl = (f % 24) * 1.4 - 14;
      for (let k = -4; k <= 14; k++) {
        const sx = Math.round(bx + gl - k * 0.45);
        const sy = Math.round(by + k);
        if (sx >= bx - 13 && sx <= bx + 15 && sy >= by - 7 && sy <= by + 15) px(sx, sy, W);
      }
      // reinforced brass backsaw spine on top edge
      seg(bx - 15, by - 2, bx + 15, by - 9, BRASS[3]);
      seg(bx - 15, by - 1, bx + 15, by - 8, BRASS[2]);
      seg(bx - 15, by, bx + 15, by - 7, BRASS[0]);
      // short wooden saw handle grip peeking upper-right
      poly([[bx + 14, by - 10], [bx + 21, by - 11], [bx + 23, by - 3], [bx + 15, by - 2]], CEDAR);
      px(bx + 17, by - 7, BRASS[2]);
      px(bx + 17, by - 4, BRASS[2]);
    }, "#2b2c3d");

    // 5. Front side wall of U-shaped mitre box (overlaps saw base so saw rides inside the slot!)
    part(() => {
      // top rim edge of front wall
      poly([[11, 35], [49, 35], [53, 38], [15, 38]], PINE_L);
      // front outer face
      poly([[15, 38], [53, 38], [53, 52], [15, 52]], [PINE_L[0], PINE_L[1], PINE_L[2], PINE_L[3]]);
      // lower thick base lip skirt
      poly([[15, 50], [53, 50], [58, 53], [11, 53]], PINE_S[0]);
      poly([[11, 52], [53, 52], [53, 56], [11, 56]], PINE_S[1]);
      seg(12, 52, 52, 52, PINE_L[3]);
      // left end wall face
      poly([[11, 35], [15, 38], [15, 52], [11, 49]], PINE_S[2]);
      // wood grain details on front face
      seg(17, 42, 31, 42, PINE_L[1]);
      seg(37, 45, 51, 45, PINE_L[1]);
      seg(18, 47, 30, 47, PINE_L[3]);
      // screw/dowel pins in corners
      px(17, 54, PINE_S[0]); px(49, 54, PINE_S[0]);
      px(17, 49, "#6e4e31"); px(50, 49, "#6e4e31");

      // crisp carved kerf guide slots on the front wall!
      // 90 deg kerf
      rect(22, 35, 2, 16, KERF);
      seg(24, 35, 24, 50, PINE_L[4]);
      // active 45 deg kerf (aligned with blade)
      seg(31, 35, 35, 38, KERF); seg(32, 35, 36, 38, KERF);
      rect(34, 38, 2, 13, KERF);
      seg(36, 38, 36, 50, PINE_L[4]);
      // right 45 deg kerf
      seg(45, 35, 42, 38, KERF); seg(46, 35, 43, 38, KERF);
      rect(42, 38, 2, 13, KERF);
      seg(44, 38, 44, 50, PINE_L[4]);

      // cute etched angle tick marks next to kerfs
      px(21, 40, "#6e4d2e"); px(33, 41, "#6e4d2e"); px(41, 41, "#6e4d2e");
    }, "#4a321d");

    // 6. tiny pale sawdust crumbs falling from the active kerf during forward stroke!
    const dustPhase = f % 24;
    if (dustPhase >= 6 && dustPhase <= 19) {
      const dt = dustPhase - 6;
      glint(34 - (dt % 3), 50 + Math.round(dt * 0.45), "#f5e2ba");
      if (dt < 10) glint(36 + (dt % 2), 48 + Math.round(dt * 0.55), "#e8ca92");
    }
    // little resting pile of sawdust beneath the slot on base lip
    px(33, 55, "#f5e2ba"); px(34, 55, "#e8ca92"); px(35, 55, "#f5e2ba"); px(34, 54, "#fff2d1");

    // crisp white sparkle on steel saw tooth edge
    if (f % 16 === 4 || f % 16 === 5) glint(40, 22, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_mitre_box_guide_16bit;
},
function(){
const hand_call_me_gesture_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#3b1b22", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, curAng = 0;
  const PCX = 34, PCY = 38;
  const post = [], rgb = {};

  function rot(x, y) {
    const c = Math.cos(curAng), s = Math.sin(curAng);
    const dx = x - PCX, dy = y - PCY;
    return [PCX + dx * c - dy * s, PCY + dx * s + dy * c];
  }
  function px(x, y, col) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) g[ry * S + rx] = col;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function capR(x0, y0, x1, y1, r0, r1, ramp) {
    const p0 = rot(x0, y0), p1 = rot(x1, y1);
    const R = Math.max(r0, r1);
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(p0[0], p1[0]) - R - 1);
    const maxX = Math.ceil(Math.max(p0[0], p1[0]) + R + 1);
    const minY = Math.floor(Math.min(p0[1], p1[1]) - R - 1);
    const maxY = Math.ceil(Math.max(p0[1], p1[1]) + R + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - p0[0]) * dx + (y - p0[1]) * dy) / L));
        const ex = x - p0[0] - t * dx, ey = y - p0[1] - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else {
          const l = (-0.52 * ex - 0.72 * ey) / (w || 1) + 0.18 * Math.sqrt(Math.max(0, 1 - (ex * ex + ey * ey) / (w * w || 1)));
          px(x, y, tone(ramp, Math.floor((l + 0.85) / 1.85 * ramp.length)));
        }
      }
    }
  }
  function ellR(cx, cy, rx, ry, ramp) {
    const pc = rot(cx, cy);
    const R = Math.max(rx, ry) + 2;
    const ca = Math.cos(curAng), sa = Math.sin(curAng);
    for (let y = Math.floor(pc[1] - R); y <= Math.ceil(pc[1] + R); y++) {
      for (let x = Math.floor(pc[0] - R); x <= Math.ceil(pc[0] + R); x++) {
        const dx = x - pc[0], dy = y - pc[1];
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else {
          const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
          px(x, y, tone(ramp, Math.floor((l + 0.45) / 1.45 * ramp.length)));
        }
      }
    }
  }
  function pxR(x, y, col) {
    const p = rot(x, y);
    px(p[0], p[1], col);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = ["#944e43", "#c47158", "#e39672", "#f5bc96", "#ffdec2"];
  const BLUSH = "#e37e72";
  const NAIL = ["#e6b8b0", "#ffebe4", "#ffffff"];
  const LINE = "#6e322a";
  const WAVE = "#ff9fb5";

  function scene(f) {
    const p = f * Math.PI * 2 / 48;
    // playful rocking back and forth between thumb and pinky!
    curAng = Math.sin(p * 2) * 0.12;

    // 1. Extended Thumb pointing boldly upward-left (scaled ~10% inward for balanced margins)
    part(() => {
      capR(27, 34, 21.5, 24.5, 5.5, 4.4, SKIN);
      capR(21.5, 24.5, 17, 15, 4.3, 3.6, SKIN);
      pxR(21.5, 25.5, LINE); pxR(22.5, 24.5, LINE);
      pxR(20.5, 23.5, SKIN[4]);
      ellR(16.2, 14.3, 2.0, 2.5, NAIL);
      pxR(15.6, 13.5, W);
      pxR(18, 17, BLUSH); pxR(19, 17, BLUSH);
    }, LINE);

    // 2. Extended Pinky pointing cheerfully out to right!
    part(() => {
      capR(41.5, 40, 49, 38.5, 3.8, 3.2, SKIN);
      capR(49, 38.5, 55.5, 36, 3.1, 2.6, SKIN);
      pxR(48.5, 39.5, LINE); pxR(49.5, 40.5, LINE);
      ellR(55.8, 34.9, 1.9, 1.6, NAIL);
      pxR(55.5, 34.4, W);
      pxR(54, 37, BLUSH);
    }, LINE);

    // 3. Clean rounded wrist entering from bottom-center
    part(() => {
      capR(33.5, 53.5, 32.5, 44, 6.8, 7.8, SKIN);
      capR(36, 52.5, 35.5, 46, 3.0, 3.5, SKIN[1]);
      pxR(32.5, 50.5, SKIN[0]); pxR(32.5, 51.5, SKIN[0]);
      ellR(33.5, 53.2, 6.8, 2.4, SKIN[1]);
    }, LINE);

    // 4. Plump rounded palm body + thenar thumb pad
    part(() => {
      ellR(34, 37.5, 10.8, 10.2, SKIN);
      ellR(27, 36.5, 6.4, 7.1, SKIN);
      pxR(30.5, 40.5, LINE); pxR(31.5, 41.5, LINE); pxR(32.5, 42, LINE);
      pxR(28, 43, BLUSH); pxR(29, 43, BLUSH);
    }, LINE);

    // 5. Three distinctly curled fingers (Index, Middle, Ring)
    part(() => {
      capR(30, 26, 30, 31.5, 3.9, 3.8, SKIN);
      ellR(30, 32.2, 4.0, 3.5, SKIN);
      pxR(28.5, 29.5, SKIN[1]); pxR(31.5, 29.5, SKIN[1]);
      pxR(29.5, 23.5, SKIN[4]); pxR(30.5, 23.5, SKIN[4]);
      pxR(30, 31.5, BLUSH);
    }, LINE);

    part(() => {
      capR(36.2, 27, 35.8, 33, 4.2, 4.0, SKIN);
      ellR(35.8, 34, 4.2, 3.7, SKIN);
      pxR(34.5, 30.5, SKIN[1]); pxR(37.2, 30.5, SKIN[1]);
      pxR(35.5, 24.5, SKIN[4]); pxR(36.5, 24.5, SKIN[4]);
      pxR(35.8, 33, BLUSH);
    }, LINE);

    part(() => {
      capR(42, 30.5, 41.2, 36, 3.8, 3.6, SKIN);
      ellR(41.2, 37, 3.7, 3.4, SKIN);
      pxR(40, 34, SKIN[1]); pxR(42.5, 34, SKIN[1]);
      pxR(41.5, 28, SKIN[4]);
      pxR(41.2, 36.5, BLUSH);
    }, LINE);

    // 6. Cute ringing call wave arcs alternating near thumb and pinky!
    const side = Math.sin(p * 2);
    if (side < -0.2) {
      glint(12, 20, WAVE); glint(11, 18, WAVE); glint(12, 16, WAVE);
      if (side < -0.65) {
        glint(9, 21, "#ffd1dc"); glint(8, 18, "#ffd1dc"); glint(9, 15, "#ffd1dc");
      }
    } else if (side > 0.2) {
      glint(59, 32, WAVE); glint(60, 34, WAVE); glint(59, 36, WAVE);
      if (side > 0.65) {
        glint(61, 30, "#ffd1dc"); glint(62, 34, "#ffd1dc"); glint(61, 38, "#ffd1dc");
      }
    }
    if (f % 24 >= 4 && f % 24 <= 7) {
      glint(21, 10, W); glint(20, 10, "#ffe4f0"); glint(22, 10, "#ffe4f0");
      glint(21, 9, "#ffe4f0"); glint(21, 11, "#ffe4f0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return hand_call_me_gesture_16bit;
},
function(){
const skate_spinner_board_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#182438", W = "#ffffff";
  const base = new Array(S * S);
  const rgb = {};
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BLUE_TOP = ["#1b75a8", "#2fa8e0", "#5cd0ff", "#a4e8ff", "#e8fbff"];
  const BLUE_SIDE = ["#0e3b5c", "#155987", "#217db5", "#3da3db"];
  const PAD = ["#2c425e", "#415e82", "#597ea8", "#7da3cc"];
  const ICE = "#d9f8ff";

  const zbuf = new Float32Array(S * S);
  const HALF_L = 25.5;
  const HALF_W = 11.2;
  const PITCH = 0.48;
  const THICK = 3.8;

  // precompute board sample points & material flags once at init for silky-fast frames
  const pU = [], pV = [], pWy = [], pColType = [], pBaseIdx = [];
  {
    const SAMPLES_U = 116, SAMPLES_V = 44;
    const r = 4.2;
    const inBoard = (u, v) => {
      const au = Math.abs(u), av = Math.abs(v);
      if (au > HALF_L || av > HALF_W) return false;
      const du = au - (HALF_L - r), dv = av - (HALF_W - r);
      return !(du > 0 && dv > 0 && du * du + dv * dv > r * r);
    };
    for (let layer = 0; layer <= 5; layer++) {
      const isTop = layer === 5;
      const tLayer = layer / 5;
      for (let iu = 0; iu <= SAMPLES_U; iu++) {
        const u = -HALF_L + (iu / SAMPLES_U) * HALF_L * 2;
        const nu = u / HALF_L;
        const rocker = nu * nu * 9.2;
        const wy = -(rocker + tLayer * THICK);
        const ridge = Math.abs(((u + 30) % 4.5) - 2.25) < 0.7 ? 1 : 0;
        const tipGlow = nu * nu > 0.65 ? 3 : 2;
        for (let iv = 0; iv <= SAMPLES_V; iv++) {
          const v = -HALF_W + (iv / SAMPLES_V) * HALF_W * 2;
          if (!inBoard(u, v)) continue;
          const isEdge = Math.abs(u) > HALF_L - 1.2 || Math.abs(v) > HALF_W - 1.1 || (Math.abs(u) > HALF_L - 4.4 && Math.abs(v) > HALF_W - 4.4);
          if (!isTop && layer > 0 && !isEdge) continue;
          pU.push(u); pV.push(v); pWy.push(wy);
          if (isTop) {
            const inPad = Math.abs(u) < HALF_L - 3.0 && Math.abs(v) < HALF_W - 2.2;
            const dC = Math.max(0, Math.abs(u) - (HALF_L - 5.5));
            const dvC = Math.max(0, Math.abs(v) - (HALF_W - 4.8));
            if (inPad && (dC * dC + dvC * dvC <= 6.2)) {
              const distC = Math.hypot(u, v);
              if (distC < 1.1) { pColType.push(3); pBaseIdx.push(0); }
              else if (distC < 2.3) { pColType.push(4); pBaseIdx.push(3); }
              else if (distC < 4.4 && distC > 3.5) { pColType.push(4); pBaseIdx.push(2); }
              else { pColType.push(1); pBaseIdx.push(ridge); }
            } else {
              pColType.push(2); pBaseIdx.push(tipGlow);
            }
          } else {
            let si = layer <= 1 ? 0 : layer <= 3 ? 1 : 2;
            if (Math.abs(u) < 5 && layer === 0) si = -1;
            pColType.push(0); pBaseIdx.push(si);
          }
        }
      }
    }
  }
  const N_PTS = pU.length;

  function scene(f) {
    const ang = f * Math.PI * 2 / 48 + 0.35;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const CX = 34, CY = 33;

    // 1. Subtle ice-swirl motion arcs underneath spinning around fulcrum
    const arcPhase = f * Math.PI * 2 / 24;
    for (let s = 0; s < 2; s++) {
      const startA = arcPhase + s * Math.PI;
      for (let i = 0; i < 12; i++) {
        const a = startA + i * 0.14;
        const ax = CX + Math.cos(a) * 23;
        const ay = 46 + Math.sin(a) * 6.8;
        const col = i > 8 ? W : i > 4 ? "#9ee8ff" : "#5bb8e0";
        glint(ax, ay, col);
      }
    }

    // 2. Ground fulcrum contact dot shadow under curved center spine
    for (let y = 44; y <= 49; y++) {
      for (let x = 22; x <= 46; x++) {
        const u = (x - CX) / 12, v = (y - 46.5) / 2.5;
        if (u * u + v * v <= 1) px(x, y, u * u + v * v < 0.45 ? "#1b283b" : "#3a5b7a");
      }
    }

    // 3. Fast depth-buffered render from precomputed curved rocker board points
    zbuf.fill(-999);
    const baseY = CY + 10;
    for (let i = 0; i < N_PTS; i++) {
      const u = pU[i], v = pV[i], wy = pWy[i];
      const wx = u * ca - v * sa;
      const wz = u * sa + v * ca;
      const rx = (CX + wx + 0.5) | 0;
      const ry = (baseY + wy + wz * PITCH + 0.5) | 0;
      if (rx < 2 || ry < 2 || rx >= S - 2 || ry >= S - 2) continue;
      const idx = ry * S + rx;
      const depth = wz + (pColType[i] > 0 ? 0.4 : 0) - wy * 0.02;
      if (depth < zbuf[idx]) continue;
      zbuf[idx] = depth;
      const ct = pColType[i];
      if (ct === 3) base[idx] = W;
      else if (ct === 4) base[idx] = BLUE_TOP[pBaseIdx[i]];
      else if (ct === 1) {
        const lit = -0.35 * (wx / HALF_L) - 0.55 * (wz / HALF_W);
        let pi = ((lit + 0.6) * 2.2 | 0) + pBaseIdx[i];
        if (pi < 0) pi = 0; else if (pi > 3) pi = 3;
        base[idx] = PAD[pi];
      } else if (ct === 2) {
        let bi = pBaseIdx[i];
        if (wx < -8 && wz < 2) bi++;
        if (wx > 10 && wz > 2) bi--;
        const sheen = Math.sin((wx * 0.14 - wz * 0.18) + ang * 0.5);
        if (sheen > 0.86) bi = 4;
        if (bi < 0) bi = 0; else if (bi > 4) bi = 4;
        base[idx] = BLUE_TOP[bi];
      } else {
        let si = pBaseIdx[i];
        if (si < 0) si = 0;
        else if (wx < 0 && wz > 0) si++;
        if (si > 3) si = 3;
        base[idx] = BLUE_SIDE[si];
      }
    }

    // 4. Crisp specular ice sparkles dancing off the curved spinning tips
    const tipA = [CX + HALF_L * ca * 0.92, CY + 10 - 9.2 - THICK + HALF_L * sa * PITCH * 0.92];
    const tipB = [CX - HALF_L * ca * 0.92, CY + 10 - 9.2 - THICK - HALF_L * sa * PITCH * 0.92];
    if (f % 16 < 6) {
      glint(tipA[0], tipA[1] - 1, W);
      if (f % 16 === 2 || f % 16 === 3) {
        glint(tipA[0] - 1, tipA[1] - 1, ICE);
        glint(tipA[0] + 1, tipA[1] - 1, ICE);
        glint(tipA[0], tipA[1] - 2, ICE);
        glint(tipA[0], tipA[1], ICE);
      }
    }
    if ((f + 8) % 16 < 4) glint(tipB[0], tipB[1] - 1, ICE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return skate_spinner_board_16bit;
},
function(){
const eraser_dust_broom_mini_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2b2029", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.52 * ex - 0.8 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const PYEL = ["#9a7b2e", "#cca842", "#efd473", "#fae79e", "#fff9d4"];
  const RUBBER = ["#4f586b", "#778299", "#a1aec7"];
  const PBLUE = ["#20497a", "#326db0", "#559be0", "#8ec8fa", "#d1ecff"];
  const WOOD = ["#7c512d", "#ad7848", "#d6a46e"];
  const BRISTLE = ["#9c8364", "#c9b393", "#e6d8be", "#f7efe0"];

  function drawBrush(hx, hy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pt = (lx, ly) => [hx + lx * ca - ly * sa, hy + lx * sa + ly * ca];

    // soft cream/beige fanned bristles
    part(() => {
      const bpts = [pt(-8.5, 4), pt(8.5, 4), pt(10.5, 16), pt(-10.5, 16)];
      poly(bpts, BRISTLE);
      // crisp bristle strand grooves
      for (let s = -7; s <= 7; s += 3.5) {
        const a = pt(s * 0.85, 5), b = pt(s * 1.15, 15.5);
        seg(a[0], a[1], b[0], b[1], BRISTLE[0]);
      }
      // cute bright pastel edge tips
      const t0 = pt(-10, 15), t1 = pt(10, 15);
      seg(t0[0], t0[1], t1[0], t1[1], "#c7e2ff");
    }, "#5e4a38");

    // thin natural wood neck collar
    part(() => {
      poly([pt(-8.5, 1), pt(8.5, 1), pt(9, 5), pt(-9, 5)], WOOD);
    }, "#4a2c16");

    // short rounded pastel sky-blue ergonomic brush handle!
    part(() => {
      const c0 = pt(-8.5, -1), c1 = pt(8.5, -1), c2 = pt(7.5, 2), c3 = pt(-7.5, 2);
      poly([c0, c1, c2, c3], PBLUE);
      const h0 = pt(0, -1), h1 = pt(0, -14);
      cap(h0[0], h0[1], h1[0], h1[1], 4.3, 3.6, PBLUE);
      // little hang hole near handle end
      const hh = pt(0, -13);
      ell(hh[0], hh[1], 1.2, 1.2, "#1c385c");
      // glossy white highlight along left curve
      const g0 = pt(-1.6, -2.5), g1 = pt(-1.5, -10.5);
      seg(g0[0], g0[1], g1[0], g1[1], PBLUE[4]);
    }, "#183357");
  }

  function scene(f) {
    // Timeline (48 frames):
    // 0-7: resting pause
    // 8-19: sweep #1 smoothly across yellow pan lip
    // 20-27: lift slightly back to right edge
    // 28-39: sweep #2 smoothly across yellow pan lip
    // 40-47: smoothly return to neat resting spot beside handle
    let bx = 48, by = 29, bang = 0.56, dustShift = 0, puff = 0;
    if (f >= 8 && f <= 19) {
      const t = (f - 8) / 11;
      const e = Math.sin(t * Math.PI);
      bx = 47 - e * 14;
      by = 30 + e * 6;
      bang = 0.58 - e * 0.36;
      dustShift = t * 1.5;
      puff = e;
    } else if (f >= 20 && f <= 27) {
      const t = (f - 20) / 7;
      bx = 47 - Math.sin(t * Math.PI) * 3;
      by = 30 - Math.sin(t * Math.PI) * 4;
      bang = 0.58 - Math.sin(t * Math.PI) * 0.12;
      dustShift = 1.5;
    } else if (f >= 28 && f <= 39) {
      const t = (f - 28) / 11;
      const e = Math.sin(t * Math.PI);
      bx = 47 - e * 16;
      by = 30 + e * 6.5;
      bang = 0.58 - e * 0.40;
      dustShift = 1.5 + t * 2.0;
      puff = e;
    } else if (f >= 40) {
      const t = (f - 40) / 7;
      bx = 47 + Math.sin(t * Math.PI) * 1;
      by = 30 - Math.sin(t * Math.PI) * 1;
      dustShift = Math.max(0, 3.5 * (1 - t));
    }

    // 1. Short pastel-yellow dustpan handle at back-left
    part(() => {
      cap(19, 32, 10, 21, 3.8, 3.2, PYEL);
      ell(10.5, 21.5, 1.3, 1.3, "#6b501d");
      seg(18, 30, 12, 22, PYEL[4]);
    }, "#5e4616");

    // 2. Pastel butter-yellow mini dustpan tray body!
    part(() => {
      // outer left & back rim
      poly([[15, 31], [43, 27], [51, 47], [17, 54]], PYEL);
      // deep curved inside floor shadow
      poly([[19, 34], [41, 30], [46, 46], [20, 50]], [PYEL[1], PYEL[2], PYEL[3]]);
      // thin raised side walls catching light
      poly([[15, 31], [19, 34], [20, 50], [17, 54]], PYEL[0]);
      seg(16, 32, 17, 52, PYEL[4]);
      poly([[15, 31], [43, 27], [41, 30], [19, 34]], PYEL[4]);
      poly([[43, 27], [51, 47], [46, 46], [41, 30]], PYEL[1]);
      // soft slate-grey rubber front sweeping lip edge!
      poly([[17, 51], [51, 45], [52, 48], [18, 55]], RUBBER);
      seg(18, 51, 50, 45, "#c5d1e8");
      // cute little glossy highlight spot inside corner
      px(23, 35, W); px(24, 35, PYEL[4]);
    }, "#5e4616");

    // 3. Cute little curly white & pale-blue eraser shavings!
    const crumbs = [
      [35 - dustShift, 46 - dustShift * 0.6, W],
      [39 - dustShift * 0.9, 44 - dustShift * 0.8, "#c2e3ff"],
      [31 - dustShift * 0.5, 43 - dustShift * 0.5, W],
      [27 - dustShift * 0.4, 41, "#e6f2ff"],
      [36 - dustShift * 1.1, 47 - dustShift * 0.4, "#dce9fa"],
      [24, 44, W],
      [25, 45, "#e8f0ff"],
      [42 - dustShift * 1.2, 45 - dustShift * 0.5, "#ffd4df"]
    ];
    for (const c of crumbs) {
      px(c[0], c[1], c[2]);
      px(c[0] + 1, c[1], "#8e9bb5");
      px(c[0] + 1, c[1] + 1, "#ffffff");
    }

    // 4. Short-handled pastel-blue desk brush sweeping across the lip!
    drawBrush(bx, by, bang);

    // 5. Little playful "sara-sara" sweeping puffs when brush pushes along lip
    if (puff > 0.55) {
      glint(bx - 13, by + 13, W);
      glint(bx - 15, by + 11, "#d9efff");
      if (puff > 0.85) {
        glint(bx - 16, by + 14, "#fff2bd");
        glint(bx - 11, by + 16, W);
      }
    }
    // subtle corner sparkle on clean yellow pan
    if (f % 24 >= 2 && f % 24 <= 5) {
      glint(22, 34, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return eraser_dust_broom_mini_16bit;
},
function(){
const charred_cedar_plank_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#0f0d16", W = "#ffffff";
  const base = new Array(S * S);
  const rgb = {};
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // precompute yakisugi architectural charred cedar plank faces and dramatic woodgrain field
  const FACE = new Uint8Array(S * S); // 1=front, 2=top end-grain, 3=right bevel edge
  const GRAIN = new Float32Array(S * S);
  const SCALE = new Float32Array(S * S);

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01, xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const FRONT = [[16, 10], [47, 10], [47, 60], [16, 60]];
  const TOP = [[16, 10], [20, 7], [51, 7], [47, 10]];
  const RIGHT = [[47, 10], [51, 7], [51, 56], [47, 60]];

  // cathedral annual growth-ring wave pattern centered around two knot foci
  for (let y = 5; y < 63; y++) {
    for (let x = 13; x < 55; x++) {
      const i = y * S + x;
      if (inPoly(x, y, FRONT)) {
        FACE[i] = 1;
        // stretched concentric cedar growth rings + natural organic warp
        const dx = (x - 30) * 1.15;
        const dy = (y - 36) * 0.24;
        const knot1 = Math.hypot((x - 28) * 1.35, (y - 33) * 0.28);
        const knot2 = Math.hypot((x - 35) * 1.1, (y - 49) * 0.38);
        const warp = Math.sin(y * 0.14 + x * 0.08) * 0.8 + Math.cos(y * 0.08 - x * 0.12) * 0.5;
        const ring = Math.sin(knot1 * 1.85 + warp) * 0.65 + Math.sin(knot2 * 1.35) * 0.35;
        const ridge = Math.pow(Math.max(0, (ring + 1) * 0.5), 1.45);
        // subtle alligator-char horizontal cross cracks
        const cracks = Math.sin(y * 0.85 + Math.sin(x * 0.45) * 1.5);
        GRAIN[i] = ridge;
        SCALE[i] = cracks;
        // slightly deepen far left/right shadow edges
        if (Math.abs(dx) > 19) GRAIN[i] *= 0.88;
      } else if (inPoly(x, y, TOP)) {
        FACE[i] = 2;
        const d = Math.hypot((x - 33) * 0.55, (y - 8) * 1.5);
        GRAIN[i] = Math.pow(Math.max(0, (Math.sin(d * 2.5) + 1) * 0.5), 1.2);
      } else if (inPoly(x, y, RIGHT)) {
        FACE[i] = 3;
        const line = Math.sin((x - 47) * 1.35 + Math.sin(y * 0.15) * 1.4);
        GRAIN[i] = Math.pow(Math.max(0, (line + 1) * 0.5), 1.35);
      }
    }
  }

  const CHAR = ["#14121d", "#1d1b29", "#282638", "#3a394e", "#54556b", "#787d94", "#a6b0c7", "#d9e2f2", "#ffffff"];

  function scene(f) {
    // smooth serene silver luster sweep ascending diagonally across ridges
    const sweep = (f / 48) * 86 - 14;

    for (let y = 5; y < 63; y++) {
      for (let x = 13; x < 55; x++) {
        const i = y * S + x;
        const face = FACE[i];
        if (!face) continue;

        const r = GRAIN[i];
        if (face === 1) {
          const cracks = SCALE[i];
          // deep charred valleys with subtle horizontal carbon checks
          let ci = Math.floor(r * 6.5);
          if (cracks < -0.78 && r < 0.55) ci = Math.max(0, ci - 1);
          // architectural upper-left soft rim bevel
          if (x === 15 || y === 11) ci = Math.max(ci, 5);
          if (x === 46 && ci > 2) ci -= 1;

          // tranquil silver gleam gliding cleanly along strongest woodgrain crests!
          const dist = Math.abs((64 - y) * 0.85 + (x - 16) * 0.45 - sweep);
          if (r > 0.52 && dist < 6.5) {
            ci = dist < 2.8 ? 8 : 7;
          } else if (r > 0.40 && dist < 10.0) {
            ci = Math.max(ci, 6);
          }

          if (ci < 0) ci = 0; if (ci > 8) ci = 8;
          px(x, y, CHAR[ci]);
        } else if (face === 2) {
          // top end-grain face catching cool silver skylight
          let ci = 2 + Math.floor(r * 4.5);
          if (y === 6 || y === 7) ci = Math.min(7, ci + 1);
          px(x, y, CHAR[Math.min(7, ci)]);
        } else {
          // thick charred right side face
          let ci = 0 + Math.floor(r * 3.8);
          if (x === 52) ci = Math.max(0, ci - 1);
          px(x, y, CHAR[Math.min(4, ci)]);
        }
      }
    }

    // crisp subtle silver bevel edge down the front-right arris
    for (let y = 10; y <= 59; y++) {
      const dist = Math.abs((64 - y) * 0.85 + 31 * 0.45 - sweep);
      px(47, y, dist < 6 ? W : "#6c728a");
    }

    // delicate static corner grain sheen & two gentle silver crest sparkles
    if (f >= 14 && f <= 20) {
      const k = f - 14;
      const sx = 28, sy = 33;
      glint(sx, sy, W);
      if (k >= 1 && k <= 5) {
        glint(sx - 1, sy, "#d9e2f2"); glint(sx + 1, sy, "#d9e2f2");
        if (k === 3) { glint(sx, sy - 1, "#d9e2f2"); glint(sx, sy + 1, "#d9e2f2"); }
      }
    }
    if (f >= 32 && f <= 38) {
      glint(36, 48, W);
      if (f >= 34 && f <= 36) {
        glint(35, 48, "#b8c2d6"); glint(37, 48, "#b8c2d6");
      }
    }
    // subtle corner wood fiber notch for authentic timber feel
    px(15, 21, "#0f0d16"); px(15, 47, "#0f0d16");
    px(22, 61, "#0f0d16"); px(39, 61, "#0f0d16");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return charred_cedar_plank_16bit;
}
]);
