window.pixelBatch("6621-mono",[
function(){
const vintage_sidecar_moto_mono = (() => {
  // サイドカー付きの深緑バイク　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint32Array(S * S);
  const frontBuf = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function paintPoly(buf, pts, fn, rim = 2.4) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x0 = Math.max(3, Math.floor(x0 - 2)); x1 = Math.min(S - 4, Math.ceil(x1 + 2));
    y0 = Math.max(3, Math.floor(y0 - 2)); y1 = Math.min(S - 4, Math.ceil(y1 + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) buf[y * S + x] = d < rim ? INK : fn(x, y, d);
      }
    }
  }
  function paintEllipse(buf, cx, cy, rx, ry, fn, rim = 2.4) {
    const x0 = Math.max(3, Math.floor(cx - rx - 2));
    const x1 = Math.min(S - 4, Math.ceil(cx + rx + 2));
    const y0 = Math.max(3, Math.floor(cy - ry - 2));
    const y1 = Math.min(S - 4, Math.ceil(cy + ry + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = (x - cx) / rx, qy = (y - cy) / ry;
        const dist = (Math.hypot(qx, qy) - 1) * Math.min(rx, ry);
        if (dist <= 0) buf[y * S + x] = dist > -rim ? INK : fn(x, y, -dist, qx, qy);
      }
    }
  }
  function paintTube(buf, ax, ay, bx, by, r, fn) {
    const x0 = Math.max(3, Math.floor(Math.min(ax, bx) - r - 2));
    const x1 = Math.min(S - 4, Math.ceil(Math.max(ax, bx) + r + 2));
    const y0 = Math.max(3, Math.floor(Math.min(ay, by) - r - 2));
    const y1 = Math.min(S - 4, Math.ceil(Math.max(ay, by) + r + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = distSeg(x, y, ax, ay, bx, by);
        if (d <= r) buf[y * S + x] = d > r - 1.6 ? INK : fn(x, y, d);
      }
    }
  }

  // ---- BACK LAYER: Motorcycle body behind the sidecar ----
  // Exhaust pipe pointing back-left
  paintTube(backBuf, 34, 96, 86, 98, 4.5, (x, y, d) => {
    return y < 96 ? PAPER : (bayerVal(x, y) < 10 ? INK : PAPER);
  });
  // Pipe bell mouth rim
  paintEllipse(backBuf, 34, 96, 3.8, 5.2, () => INK, 1.5);

  // Rear pannier / luggage box & rack behind saddle
  paintPoly(backBuf, [[36, 74], [54, 72], [55, 92], [35, 93]], (x, y) => {
    let d = 6.5 + (y - 72) * 0.28;
    if (y < 76) d = 1.5;
    if (x > 49) d += 3.5;
    return bayerVal(x, y) < d ? INK : PAPER;
  }, 2.2);

  // Ribbed engine cylinder block under tank
  paintPoly(backBuf, [[74, 74], [100, 72], [104, 102], [72, 102]], (x, y) => {
    const fin = ((y % 4) === 0);
    return (fin || bayerVal(x, y) < 8.5) ? INK : PAPER;
  }, 2.2);

  // Rear dark motorcycle fender
  paintEllipse(backBuf, 52, 100, 22, 15, (x, y, d, qx, qy) => {
    if (qy > 0.1) return 0;
    return bayerVal(x, y) < (qy < -0.55 ? 2.5 : 10.5) ? INK : PAPER;
  }, 2.4);

  // Classic forest-green teardrop fuel tank with bright cream pinstripe & highlight
  paintEllipse(backBuf, 90, 62, 23, 12.5, (x, y, d, qx, qy) => {
    if (qy < -0.22 && qx > -0.72 && qx < 0.62) return PAPER;
    if (Math.abs(qy - 0.16) < 0.16 && qx > -0.75 && qx < 0.72) return PAPER;
    const dens = 7.4 + (qy + 0.5) * 4.2 + (qx > 0.38 ? 2.4 : 0);
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.6);

  // Curved leather motorcycle saddle with bright top catchlight
  paintPoly(backBuf, [[54, 65], [76, 65], [74, 75], [52, 74]], (x, y) => {
    if (y < 69 && x < 72) return PAPER;
    const d = 9.8 + ((y - 65) * 0.45);
    return bayerVal(x, y) < d ? INK : PAPER;
  }, 2.2);

  // Swept chrome handlebars & grip
  paintTube(backBuf, 104, 62, 92, 50, 3.0, (x, y) => y < 56 ? PAPER : INK);
  paintTube(backBuf, 92, 50, 82, 52, 3.6, () => INK);
  // Chrome steering fork struts down to front wheel hub
  paintTube(backBuf, 108, 60, 118, 104, 3.5, (x, y) => (x < 112) ? PAPER : (bayerVal(x, y) < 9 ? INK : PAPER));
  // Front sweeping green mudguard fender over front wheel
  for (let y = 80; y <= 106; y++) {
    for (let x = 96; x <= 141; x++) {
      const dx = x - 119, dy = y - 103;
      const r = Math.hypot(dx, dy);
      if (r >= 17.5 && r <= 23.5 && dy < -2 && dx > -16 && dx < 22) {
        let c = (r < 19.2 || r > 21.8 || dx < -14 || dx > 20) ? INK
              : (r > 20.1 && dy < -10) ? PAPER
              : (bayerVal(x, y) < 9.5 ? INK : PAPER);
        backBuf[y * S + x] = c;
      }
    }
  }
  // Classic round front chrome headlamp facing right
  paintEllipse(backBuf, 118, 66, 9, 10, (x, y, d, qx, qy) => {
    if (qx > 0.25) return (Math.abs(qy) < 0.65 && qx < 0.78) ? PAPER : INK;
    return (qy < -0.2) ? PAPER : (bayerVal(x, y) < 10.5 ? INK : PAPER);
  }, 2.4);
  // Subtle light rays radiating just past lens rim
  for (const [x0, y0, x1, y1] of [[130, 61, 136, 58], [131, 67, 138, 67], [129, 73, 135, 76]]) {
    paintTube(backBuf, x0, y0, x1, y1, 1.1, () => INK);
  }

  // ---- FRONT LAYER: Streamlined vintage green sidecar boat & struts ----
  // Steel mounting frame bars connecting sidecar to bike
  paintTube(frontBuf, 54, 102, 86, 100, 3.0, (x, y) => y < 100 ? PAPER : INK);
  // Rear curved bumper loop behind sidecar
  paintTube(frontBuf, 34, 104, 48, 112, 2.5, () => PAPER);

  // Sidecar streamlined bullet fuselage (lower-left / foreground facing right)
  const tubPts = [
    [40, 88], [62, 86], [84, 86], [103, 91], [112, 99],
    [110, 111], [95, 117], [46, 116], [35, 109], [34, 96]
  ];
  paintPoly(frontBuf, tubPts, (x, y, d) => {
    // Glossy sunlit deep-green curved sidecar hood
    const v = clamp((y - 86) / 31, 0, 1);
    const u = clamp((x - 34) / 78, 0, 1);
    // Broad crisp white specular crescent along upper nose & hood
    if (v < 0.29 && x > 42 && x < 104) return PAPER;
    // Vintage cream body stripe running horizontally along sidecar flank
    if (Math.abs(y - 101) < 2.6 && x > 38 && x < 108) return PAPER;
    // Lower shaded underbelly with diagonal woodcut hatching
    let dens = 6.2 + v * 5.0 + (1 - u) * 1.2;
    if (v > 0.62 && ((x + y) & 3) === 0) dens += 2.6;
    // Brass body seam line behind cockpit
    if (Math.abs(x - 66) < 1.0 && y > 88 && y < 114) return INK;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.8);

  // Tiny chrome sidecar fender dome hugging foreground wheel
  for (let y = 96; y <= 118; y++) {
    for (let x = 44; x <= 90; x++) {
      const dx = x - 67, dy = y - 116;
      const r = Math.hypot(dx, dy);
      if (r >= 16.5 && r <= 22.0 && dy < -3 && dx > -19 && dx < 19) {
        frontBuf[y * S + x] = (r < 18.2 || r > 20.5) ? INK
          : (dy < -14 && dx < 6) ? PAPER
          : (bayerVal(x, y) < 8.5 ? INK : PAPER);
      }
    }
  }
  // Curved clear acrylic windshield on sidecar bow
  paintPoly(frontBuf, [[66, 86], [76, 75], [88, 79], [86, 87]], (x, y) => {
    const slash = Math.abs((x - 73) + (y - 80) * 0.8) < 2.2;
    return slash ? PAPER : (bayerVal(x, y) < 2.5 ? INK : PAPER);
  }, 2.1);
  // Passenger backrest pad peeking behind cockpit rim
  paintPoly(frontBuf, [[50, 82], [65, 81], [66, 87], [48, 87]], (x, y) => {
    return bayerVal(x, y) < 10.5 ? INK : PAPER;
  }, 2.0);
  // Small white bullet badge on sidecar nose
  paintEllipse(frontBuf, 108, 97, 3.2, 4.0, (x, y) => x < 109 ? PAPER : INK, 1.5);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Animated rotating spoked vintage wheel
  function drawWheel(cx, cy, rOuter, rot, treadCount) {
    const rRim = rOuter - 5.5;
    const rHub = 4.2;
    const bound = Math.ceil(rOuter + 2);
    for (let dy = -bound; dy <= bound; dy++) {
      for (let dx = -bound; dx <= bound; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOuter + 0.3) continue;
        const ang = Math.atan2(dy, dx);
        if (d > rRim) {
          // Dark rubber tire with rotating tread notch glint ticks
          const tread = Math.sin((ang - rot) * treadCount) > 0.65;
          const rimSide = d < rRim + 1.6 || d > rOuter - 1.6;
          if (rimSide) plot(cx + dx, cy + dy, INK);
          else if (tread && dy < 4) plot(cx + dx, cy + dy, PAPER);
          else plot(cx + dx, cy + dy, bayerVal(cx + dx, cy + dy) < 13.5 ? INK : PAPER);
        } else if (d > rRim - 2.3) {
          // Bright chrome rim ring
          plot(cx + dx, cy + dy, (d < rRim - 1.3) ? INK : PAPER);
        } else if (d > rHub) {
          // Clear interior showing 6 crisp rotating steel spokes
          const sp = Math.abs(Math.sin((ang - rot) * 3));
          if (sp < 0.14) plot(cx + dx, cy + dy, INK);
        } else {
          plot(cx + dx, cy + dy, d > rHub - 1.6 ? INK : PAPER);
        }
      }
    }
  }

  function drawPuff(px, py, rad) {
    if (rad < 2.5) return;
    const r = Math.ceil(rad + 1.5);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rad + 1.4 && d > rad - 0.5) plot(px + dx, py + dy, INK);
        else if (d <= rad - 0.5) {
          // Airy white exhaust puff with subtle bottom-right stipple crescent
          const shade = dx * 0.4 + dy * 0.7 > rad * 0.35;
          plot(px + dx, py + dy, shade && bayerVal(px + dx, py + dy) < 5.5 ? INK : PAPER);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin((t / 48) * Math.PI * 8) * 1.1);
    const rot = (t / 48) * Math.PI * 4;
    out.fill(0);

    // Subtle ground motion speed dashes beneath tires (stays well inside canvas)
    for (let i = 0; i < 4; i++) {
      const lx = 136 - ((t * 5.2 + i * 31) % 116);
      const len = 8 + (i % 2) * 5;
      for (let k = 0; k < len; k++) {
        if (lx + k >= 18 && lx + k <= 136) plot(lx + k, 134, INK);
      }
    }

    // 1. Copy back motorcycle body with gentle engine chug bob
    for (let y = 10; y < S - 10; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= S) continue;
      const dRow = y * S;
      const sRow = sy * S;
      for (let x = 10; x < S - 10; x++) {
        const v = backBuf[sRow + x];
        if (v) out[dRow + x] = v;
      }
    }

    // 2. Front & rear spoked motorcycle wheels
    drawWheel(119, 108, 17.5, rot, 10);
    drawWheel(52, 106, 15.5, rot, 10);

    // 3. Copy foreground sidecar boat with slight bob
    for (let y = 10; y < S - 10; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= S) continue;
      const dRow = y * S;
      const sRow = sy * S;
      for (let x = 10; x < S - 10; x++) {
        const v = frontBuf[sRow + x];
        if (v) out[dRow + x] = v;
      }
    }

    // 4. Foreground sidecar spinning spoked wheel
    drawWheel(67, 114, 17.0, rot, 10);

    // 5. Tapered airy exhaust smoke wisps trailing gracefully up-left from pipe
    const trail = [
      { lag: 6, rMax: 5.0, dx: 6, dy: 12 },
      { lag: 20, rMax: 6.8, dx: 14, dy: 26 },
      { lag: 34, rMax: 8.2, dx: 20, dy: 40 }
    ];
    for (let k = 0; k < trail.length; k++) {
      const tr = trail[k];
      const ph = ((t + tr.lag) % 48) / 48;
      const px = 30 - ph * 16 - (k * 2);
      const py = 93 + bob - ph * 38 + Math.sin(ph * Math.PI * 2 + k) * 2.5;
      const rad = Math.sin(ph * Math.PI) * tr.rMax;
      drawPuff(px, py, rad);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_sidecar_moto_mono;
},
function(){
const timber_watermill_hut_mono = (() => {
  // 大きな水車が回る木造粉ひき小屋　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) hit = !hit;
    }
    return hit;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function paintPoly(pts, fn, rim = 2.4) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x0 = Math.max(3, Math.floor(x0 - 2)); x1 = Math.min(S - 4, Math.ceil(x1 + 2));
    y0 = Math.max(3, Math.floor(y0 - 2)); y1 = Math.min(S - 4, Math.ceil(y1 + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) base[y * S + x] = d < rim ? INK : fn(x, y, d);
      }
    }
  }

  // ---- 1. Stone chimney peeking behind right roof slope ----
  paintPoly([[116, 26], [130, 26], [130, 62], [116, 62]], (x, y) => {
    const course = ((y - 26) % 7 === 0);
    const rowOff = (Math.floor((y - 26) / 7) & 1) * 5;
    const mortar = course || ((x - 116 + rowOff) % 9 === 0);
    if (mortar) return INK;
    return bayerVal(x, y) < (x > 124 ? 9.5 : 3.8) ? INK : PAPER;
  }, 2.3);
  // Chimney stone crown cap
  paintPoly([[113, 22], [133, 22], [133, 28], [113, 28]], (x, y) => {
    return y < 25 ? PAPER : (bayerVal(x, y) < 8 ? INK : PAPER);
  }, 2.1);

  // ---- 2. Main stone & half-timbered plaster mill hut body ----
  paintPoly([[68, 76], [136, 76], [136, 134], [68, 134]], (x, y) => {
    // Lower irregular cobblestone foundation (y >= 112)
    if (y >= 112) {
      const row = Math.floor((y - 112) / 7);
      const off = (row & 1) * 6;
      const cellY = (y - 112) % 7;
      const cellX = (x - 68 + off) % 12;
      if (cellY === 0 || cellX === 0) return INK;
      // Rounded cobble highlight top-left, shadow bottom-right
      const d = (cellX > 8 || cellY > 4) ? 10.5 : (cellX < 4 && cellY < 3 ? 1.5 : 4.6);
      return bayerVal(x, y) < d ? INK : PAPER;
    }
    // Crisp bright plaster wall with slight shadow under roof eaves
    let dens = y < 83 ? (83 - y) * 0.7 : 0.0;
    if (x > 130) dens += 2.6;
    // Delicate sparse warm stucco fleck
    if (((x * 13 + y * 29) & 127) === 0 && y > 85) dens += 2.8;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.6);

  // Half-timbered oak wall framing beams
  for (const bx of [68, 101, 132]) {
    for (let y = 76; y <= 112; y++) {
      for (let i = 0; i < 4; i++) base[y * S + (bx + i)] = INK;
    }
  }
  for (let x = 68; x <= 136; x++) {
    for (let j = 0; j < 4; j++) base[(110 + j) * S + x] = INK;
    for (let j = 0; j < 2; j++) base[(94 + j) * S + x] = INK;
  }

  // Arched wooden mill doorway (lower center-left of facade)
  paintPoly([[80, 106], [85, 100], [93, 100], [98, 106], [98, 134], [80, 134]], (x, y) => {
    const plank = ((x - 80) % 4 === 0);
    if (plank) return INK;
    return bayerVal(x, y) < (x > 92 ? 7.8 : 3.2) ? INK : PAPER;
  }, 2.3);
  // Tiny iron door ring knob
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) base[(118 + dy) * S + (93 + dx)] = PAPER;
  }

  // Two dark cross-mullioned casement panes on upper right facade
  for (const [wx, wy] of [[109, 86], [116, 102]]) {
    const wW = wx === 109 ? 17 : 12;
    const wH = 14;
    for (let y = wy; y <= wy + wH; y++) {
      for (let x = wx; x <= wx + wW; x++) {
        const edge = x === wx || x === wx + wW || y === wy || y === wy + wH
                  || Math.abs(x - (wx + wW / 2)) < 1.1 || Math.abs(y - (wy + wH / 2)) < 1.1;
        if (edge) base[y * S + x] = INK;
        else {
          const glint = Math.abs((x - wx) + (y - wy) - 8) < 2;
          base[y * S + x] = glint ? PAPER : (bayerVal(x, y) < 13.5 ? INK : PAPER);
        }
      }
    }
  }

  // ---- 3. Tall pitched overlapping scalloped clay-tile gable roof ----
  const roofPts = [[102, 34], [142, 78], [134, 83], [102, 48], [68, 83], [60, 78]];
  const roofSolid = [[102, 34], [141, 78], [62, 78]];
  // Gable attic plaster triangle recessed inside roof overhang
  paintPoly([[102, 42], [130, 76], [74, 76]], (x, y) => {
    const beam = Math.abs(x - 102) < 2 || Math.abs(y - 60) < 1.5;
    if (beam) return INK;
    return bayerVal(x, y) < (y < 52 ? 5.0 : 1.0) ? INK : PAPER;
  }, 2.0);
  // Crisp overlapping tile courses across steep triangular roof
  paintPoly(roofSolid, (x, y, d) => {
    const row = Math.floor((y - 34) / 7);
    const ry = (y - 34) % 7;
    const off = (row & 1) * 5;
    const rx = (x + off) % 10;
    // Rounded scalloped tile lip bottom edge
    const lipY = 5.4 + Math.sin((rx / 10) * Math.PI) * 1.6;
    if (ry > lipY || rx === 0) return INK;
    // Sunlit left slope bright paper, shadowed right slope classic woodcut mid-tone
    const rightSlope = x > 102;
    let dens = rightSlope ? (5.2 + (ry > 3 ? 3.5 : 0)) : (ry > 4 ? 4.5 : 0.8);
    if (Math.abs(x - 102) < 2.2) return INK;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.8);

  // Small dark axle timber block emerging from hut wall to hold waterwheel
  paintPoly([[46, 91], [72, 91], [72, 101], [46, 101]], (x, y) => {
    return bayerVal(x, y) < 10.5 ? INK : PAPER;
  }, 2.0);

  // ---- 4. Stone millrace water trough wall base at bottom-left ----
  paintPoly([[20, 114], [74, 114], [74, 134], [20, 134]], (x, y) => {
    // Upper blue-ish water strip inside trough (y < 123) rendered dynamically in loop!
    if (y < 123 && x > 23 && x < 71) return PAPER;
    const mortar = (y === 124 || y === 129 || ((x + (y > 128 ? 6 : 0)) % 12 === 0));
    if (mortar) return INK;
    return bayerVal(x, y) < (x > 62 ? 10.5 : 5.2) ? INK : PAPER;
  }, 2.6);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  function drawLine(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * (i / n);
      const py = y0 + (y1 - y0) * (i / n);
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r) plot(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawWheel(cx, cy, rot) {
    const rOut = 28.5, rMid = 22.5, rHub = 6.2;
    // 8 radial wooden spokes + paddle blades extending off outer rim
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Black-outlined spoke timber
      drawLine(cx + ca * rHub, cy + sa * rHub, cx + ca * rMid, cy + sa * rMid, 2.3, INK);
      drawLine(cx + ca * rHub, cy + sa * rHub, cx + ca * rMid, cy + sa * rMid, 0.9, PAPER);
      // Projecting angled waterwheel paddle bucket dipping through trough
      const px0 = cx + ca * (rMid - 1), py0 = cy + sa * (rMid - 1);
      const px1 = cx + ca * (rOut + 4.5), py1 = cy + sa * (rOut + 4.5);
      drawLine(px0, py0, px1, py1, 2.8, INK);
      drawLine(px0, py0, px1, py1, 1.3, bayerVal(Math.round(px1), Math.round(py1)) < 7 ? INK : PAPER);
    }
    // Outer & inner concentric oak wheel rim bands
    const bound = Math.ceil(rOut + 1);
    for (let dy = -bound; dy <= bound; dy++) {
      for (let dx = -bound; dx <= bound; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= rMid && d <= rOut) {
          const isEdge = d < rMid + 2.0 || d > rOut - 2.0;
          if (isEdge) plot(cx + dx, cy + dy, INK);
          else {
            const ang = Math.atan2(dy, dx);
            const seam = Math.abs(Math.sin((ang - rot) * 4)) < 0.1;
            const dVal = seam ? 16 : (dx < 0 && dy < 0 ? 3.5 : 8.8);
            plot(cx + dx, cy + dy, bayerVal(cx + dx, cy + dy) < dVal ? INK : PAPER);
          }
        }
      }
    }
    // Central hub iron boss
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rHub + 0.8) {
          plot(cx + dx, cy + dy, d > rHub - 1.5 || d < 2.1 ? INK : PAPER);
        }
      }
    }
  }

  function drawDrop(dx, dy, r) {
    dx = Math.round(dx); dy = Math.round(dy);
    const rr = Math.ceil(r + 1);
    for (let j = -rr; j <= rr; j++) {
      for (let i = -rr; i <= rr; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 1.0) plot(dx + i, dy + j, d > r - 0.3 ? INK : PAPER);
      }
    }
  }

  function drawSmoke(sx, sy, rad) {
    if (rad < 2.4) return;
    const r = Math.ceil(rad + 1.4);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rad + 1.2 && d > rad - 0.4) plot(sx + dx, sy + dy, INK);
        else if (d <= rad - 0.4) {
          const sh = dx + dy > rad * 0.4;
          plot(sx + dx, sy + dy, sh && bayerVal(sx + dx, sy + dy) < 6 ? INK : PAPER);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.set(base);

    // 1. Rotating wooden mill wheel (counter-clockwise / dipping cleanly into trough)
    drawWheel(48, 95, -phase * 0.5);

    // 2. Churning millrace trough water surface & foam crests in front of lower wheel arc
    for (let y = 114; y <= 123; y++) {
      for (let x = 23; x <= 71; x++) {
        const wave = Math.sin(x * 0.32 - phase * 2 + y * 0.45);
        if (y === 114) {
          plot(x, y, wave > 0.15 ? PAPER : INK);
        } else if (y < 117) {
          plot(x, y, wave > -0.2 ? PAPER : (bayerVal(x, y) < 8 ? INK : PAPER));
        } else {
          const ripple = Math.sin(x * 0.25 + phase * 3 + y * 0.9) > 0.55;
          plot(x, y, ripple ? PAPER : (bayerVal(x, y) < 10.5 ? INK : PAPER));
        }
      }
    }

    // 3. Flying water splash droplets tossed off turning paddles
    for (let i = 0; i < 6; i++) {
      const f = ((t + i * 8) % 24) / 24;
      const sx = 22 + (i % 3) * 14 - Math.sin(f * Math.PI) * 5;
      const sy = 114 - Math.sin(f * Math.PI) * (9 + (i % 2) * 5);
      drawDrop(sx, sy, 1.4 + Math.sin(f * Math.PI) * 1.1);
    }

    // 4. Gently curling black-rimmed white chimney smoke puffs (shifted so visible at frame 0!)
    for (let k = 0; k < 3; k++) {
      const ph = ((t + k * 16 + 10) % 48) / 48;
      const sx = 123 + Math.sin(ph * Math.PI * 2 + k) * 3.2 + ph * 6;
      const sy = 21 - ph * 12;
      const rad = Math.sin(ph * Math.PI) * 5.2;
      if (sy > 9) drawSmoke(sx, sy, rad);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timber_watermill_hut_mono;
},
function(){
const winged_bronze_greaves_mono = (() => {
  // 羽飾り付きの青銅すね当て　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) hit = !hit;
    }
    return hit;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function paintPoly(buf, pts, fn, rim = 2.5) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x0 = Math.max(3, Math.floor(x0 - 2)); x1 = Math.min(S - 4, Math.ceil(x1 + 2));
    y0 = Math.max(3, Math.floor(y0 - 2)); y1 = Math.min(S - 4, Math.ceil(y1 + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) buf[y * S + x] = d < rim ? INK : fn(x, y, d);
      }
    }
  }

  // ---- 1. Rear contoured bronze greave (offset slightly up-left behind foreground) ----
  const rearGreave = [
    [52, 24], [65, 16], [79, 28], [76, 46], [78, 66], [72, 92], [69, 108],
    [52, 108], [50, 90], [45, 64], [48, 44]
  ];
  paintPoly(base, rearGreave, (x, y, d) => {
    const v = clamp((y - 16) / 92, 0, 1);
    const ridgeX = 63 - Math.sin(v * Math.PI) * 1.5;
    if (Math.abs(x - ridgeX) < 1.2) return INK;
    if (Math.abs(y - 42) < 1.8) return INK;
    let dens = x < ridgeX ? (3.6 + v * 1.8) : (9.5 + v * 2.8);
    if (d < 3.8) dens = 14.0;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.5);
  // Rear curved bronze foot sabaton
  paintPoly(base, [[48, 107], [74, 106], [85, 114], [85, 121], [46, 120]], (x, y) => {
    if (y > 117) return INK;
    if (x > 64 && (Math.abs(x - 71) < 1.1 || Math.abs(x - 78) < 1.1)) return INK;
    return bayerVal(x, y) < (y < 113 ? 4.8 : 10.5) ? INK : PAPER;
  }, 2.4);

  // ---- 2. Foreground sculptural bronze greave (athletic curved calf + flared knee poleyn) ----
  const frontGreave = [
    [82, 34], [99, 22], [118, 34], [122, 48], [125, 69], [117, 94], [113, 113],
    [90, 115], [88, 95], [80, 68], [82, 48]
  ];
  paintPoly(base, frontGreave, (x, y, d) => {
    const v = clamp((y - 22) / 93, 0, 1);
    // Athletic bronze shin centerline curving naturally forward at calf
    const ridgeX = 100 + Math.sin(v * Math.PI) * 2.5;
    if (Math.abs(x - ridgeX) < 1.4) return INK;
    // Knee poleyn collar chevron band & ankle trim cuff
    const kneeBand = 48 - Math.abs(x - ridgeX) * 0.25;
    if (Math.abs(y - kneeBand) < 1.8) return INK;
    if (Math.abs(y - 103) < 1.8) return INK;
    // Left sunlit mirror facet vs right cross-hatched warm bronze shadow facet
    let dens;
    if (x < ridgeX) {
      const strip = (ridgeX - x);
      dens = strip < 6 ? 0.0 : (1.8 + v * 2.2);
      if (d < 4.5) dens = 13.5;
    } else {
      const side = (x - ridgeX) / 22;
      dens = 5.8 + side * 6.4 + v * 1.4;
      if (((x + y) & 3) === 0 && v > 0.2 && v < 0.85) dens += 2.6;
      if (d < 4.2) dens = 15.0;
    }
    // Delicate hammered rivets along outer border
    if (Math.abs(x - 86) < 1.5 && y > 54 && y < 98 && (y % 14) < 3) return PAPER;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.7);

  // Foreground flared armored sabaton boot pointing heroically right
  const frontFoot = [
    [82, 113], [116, 110], [134, 117], [137, 126], [132, 130], [78, 130], [76, 122]
  ];
  paintPoly(base, frontFoot, (x, y) => {
    if (y > 125) return INK;
    const plate = (x > 96 && (Math.abs(x - 107) < 1.2 || Math.abs(x - 119) < 1.2));
    if (plate) return INK;
    if (x > 123 && y < 121) return PAPER; // mirror toe-cap highlight
    return bayerVal(x, y) < (y < 118 ? 2.4 : 8.2) ? INK : PAPER;
  }, 2.6);

  // Pointed knee crest diamond shield centerpiece
  paintPoly(base, [[99, 25], [108, 36], [99, 46], [90, 36]], (x, y) => {
    return x < 99 ? PAPER : (bayerVal(x, y) < 8.5 ? INK : PAPER);
  }, 2.0);

  // Ornate wing mount rosette buckle on outer ankle
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.9) {
        base[(103 + dy) * S + (86 + dx)] = d > 3.2 ? INK : (dx < 0 && dy < 0 ? PAPER : (bayerVal(86 + dx, 103 + dy) < 9 ? INK : PAPER));
      }
    }
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Graceful curved arched feather with sweeping arc spine & crisp black outline
  function drawCurvedFeather(bx, by, tx, ty, curve, halfW, shade) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const x0 = Math.max(3, Math.floor(Math.min(bx, tx) - halfW - Math.abs(curve) - 4));
    const x1 = Math.min(S - 4, Math.ceil(Math.max(bx, tx) + halfW + Math.abs(curve) + 4));
    const y0 = Math.max(3, Math.floor(Math.min(by, ty) - halfW - Math.abs(curve) - 4));
    const y1 = Math.min(S - 4, Math.ceil(Math.max(by, ty) + halfW + Math.abs(curve) + 4));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x - bx, py = y - by;
        const t = (px * ux + py * uy) / len;
        if (t < -0.04 || t > 1.04) continue;
        const bend = Math.sin(clamp(t, 0, 1) * Math.PI) * curve;
        const s = (px * nx + py * ny) - bend;
        const env = halfW * Math.sin(Math.pow(clamp(t, 0, 1), 0.62) * Math.PI);
        const ad = Math.abs(s);
        if (ad <= env + 1.4) {
          if (ad > env - 0.5 || t < 0.02 || t > 0.96) plot(x, y, INK);
          else if (Math.abs(s) < 0.6 && t > 0.12 && t < 0.85) plot(x, y, INK);
          else if (s > 0.8 && bayerVal(x, y) < shade) plot(x, y, INK);
          else plot(x, y, PAPER);
        }
      }
    }
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) plot(x + i, y + j, PAPER);
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const flutter = Math.sin(phase * 2) * 3.5;
    out.set(base);

    // Subtle crisp curved wind ribbons drifting across ankle & calf
    for (let w = 0; w < 2; w++) {
      const f0 = ((t + w * 24) % 48) / 48;
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const env = Math.sin(u * Math.PI);
        if (env < 0.22 || (i % 7 === 5)) continue;
        const wx = 20 + u * 116;
        const wy = (w === 0 ? 84 : 58) - u * 22 + Math.sin(u * Math.PI * 2 + f0 * Math.PI * 2) * 5;
        if (env > 0.6) {
          plot(wx, wy - 1, INK); plot(wx, wy, PAPER); plot(wx, wy + 1, INK);
        } else plot(wx, wy, INK);
      }
    }

    // Lush arched layered white feathered ankle wing flaring gracefully up-left
    drawCurvedFeather(85, 102, 42, 92 - flutter * 0.4, 4.5, 5.8, 5.5);
    drawCurvedFeather(85, 100, 29, 79 - flutter * 0.7, 6.5, 6.8, 4.2);
    drawCurvedFeather(84, 98, 22, 62 - flutter * 1.0, 7.5, 7.5, 2.8);
    drawCurvedFeather(84, 95, 28, 46 - flutter * 1.2, 6.5, 8.2, 1.8);
    // Fluffy overlapping upper covert feathers at wing root
    drawCurvedFeather(85, 97, 50, 76 - flutter * 0.6, 3.8, 6.5, 2.0);
    drawCurvedFeather(86, 94, 58, 66 - flutter * 0.8, 3.0, 5.5, 0.8);

    // Crisp twinkling bronze glints
    const s1 = Math.sin(((t + 4) % 24) / 24 * Math.PI);
    if (s1 > 0.35) sparkle(96, 60, Math.round(7 * s1));
    const s2 = Math.sin(((t + 16) % 24) / 24 * Math.PI);
    if (s2 > 0.35) sparkle(112, 118, Math.round(5 * s2));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return winged_bronze_greaves_mono;
},
function(){
const glowing_lotus_bud_mono = (() => {
  // 朝露を宿す淡紅の蓮つぼみ　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // ---- 1. Bake floating green lily pad (3/4 oval perspective with V-notch right-front) ----
  const padCx = 78, padCy = 109, padRx = 54, padRy = 22;
  for (let y = 80; y <= 142; y++) {
    for (let x = 18; x <= 138; x++) {
      const dx = x - padCx, dy = y - padCy;
      const ang = Math.atan2(dy / padRy, dx / padRx);
      // Slight wavy botanical lily-pad scalloped outer edge
      const ruffle = Math.sin(ang * 14) * 0.025 + Math.cos(ang * 8) * 0.018;
      const q = Math.hypot(dx / padRx, dy / padRy) - ruffle;

      // Iconic V-notch wedge cut out on lower-right side of lily pad
      const notch = ang > 0.14 && ang < 0.62 && q > 0.18;
      if (notch) continue;

      const idx = y * S + x;
      // Thick rolled shadow rim thickness along bottom-front lip of lily pad
      if (q > 1.0 && dy > 2) {
        const qLip = Math.hypot(dx / padRx, (dy - 5.5) / padRy) - ruffle;
        if (qLip <= 1.0 && !(ang > 0.14 && ang < 0.62)) {
          base[idx] = qLip > 0.89 ? INK : (bayerVal(x, y) < 12.2 ? INK : PAPER);
        }
        continue;
      }
      if (q > 1.0) continue;

      // Edge ink contour around pad perimeter AND V-notch sides
      const notchEdge = (ang > 0.09 && ang < 0.67 && q > 0.15)
                     && (Math.abs(ang - 0.14) < 0.055 || Math.abs(ang - 0.62) < 0.055);
      if (q > 0.945 || notchEdge) {
        base[idx] = INK;
        continue;
      }

      // Radiating botanical veins fanning from stem base center
      const vein = Math.cos(ang * 11) > 0.93 && q > 0.15 && q < 0.88;
      if (vein) {
        base[idx] = PAPER; // bright sunlit pale vein rays!
        continue;
      }
      // Subtle shading depth gradient (shadow directly under blossom bud)
      const budShade = Math.exp(-((dx * dx) / 360 + ((dy + 2) * (dy + 2)) / 90)) * 5.2;
      let dens = 6.2 + (dy / padRy) * 2.4 + budShade;
      // Bright rolled top-left outer leaf rim catchlight
      if (q > 0.83 && dy < 4) dens = 1.6;
      base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
    }
  }

  // ---- 2. Bake upright stalk stem & dark sculpted green sepal collar cup ----
  for (let y = 78; y <= 108; y++) {
    const halfW = y < 86 ? (86 - y) * 0.6 + 3.5 : 3.2;
    for (let x = Math.round(78 - halfW - 1); x <= Math.round(78 + halfW + 1); x++) {
      const dx = x - 78;
      if (Math.abs(dx) <= halfW + 0.6) {
        base[y * S + x] = (Math.abs(dx) > halfW - 1.3) ? INK
          : (dx < 0 ? PAPER : (bayerVal(x, y) < 9.5 ? INK : PAPER));
      }
    }
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Draw pointed sculpted lotus petal with crisp outline, curl shade, and fine botanical veins
  function drawPetal(bx, by, tilt, len, wid, layerMode) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const bound = Math.ceil(len + wid + 4);
    const x0 = Math.max(3, Math.floor(bx - bound));
    const x1 = Math.min(S - 4, Math.ceil(bx + bound));
    const y0 = Math.max(3, Math.floor(by - bound));
    const y1 = Math.min(S - 4, Math.ceil(by + bound));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x - bx, py = y - by;
        // Petal grows UP along local -Y axis: u in [0..1] base->tip, v across width
        const u = (-px * sa - py * ca) / len;
        const v = (px * ca - py * sa) / wid;
        if (u < -0.04 || u > 1.04) continue;
        // Plump lotus bud silhouette (broader rounded belly, softly pointed crown)
        const env = Math.sin(Math.pow(clamp(u, 0, 1), 0.62) * Math.PI) * 1.08;
        const av = Math.abs(v);
        if (av > env + 0.12) continue;
        if (av > env - 0.06 || u < 0.025 || u > 0.965) {
          plot(x, y, INK);
          continue;
        }
        if (layerMode === 0) {
          // Outer back petals: delicate stippled rose mid-shade with bright sunlit rim
          let d = 4.6 + (1 - u) * 3.4 + Math.abs(v) * 1.8;
          if (u > 0.68) d = Math.max(0.8, d - 3.6);
          plot(x, y, bayerVal(x, y) < d ? INK : PAPER);
        } else if (layerMode === 1) {
          // Side unfurling petals: bright snowy tips transitioning softly to shaded base
          const vein = (Math.abs(v) < 0.07 || Math.abs(Math.abs(v) - 0.42 * env) < 0.05) && u > 0.16 && u < 0.72;
          if (vein) plot(x, y, INK);
          else {
            const d = (1 - u) * 3.4 + (v > 0.3 ? 1.8 : 0.0);
            plot(x, y, bayerVal(x, y) < d ? INK : PAPER);
          }
        } else {
          // Hero center front petal: pure luminous snowy white with fine blush base hatching
          const vein = Math.abs(v) < 0.065 && u > 0.18 && u < 0.68;
          if (vein) plot(x, y, INK);
          else if (u < 0.30) plot(x, y, bayerVal(x, y) < (0.30 - u) * 12 ? INK : PAPER);
          else plot(x, y, PAPER);
        }
      }
    }
  }

  function drawDewdrop(dx, dy, r) {
    dx = Math.round(dx); dy = Math.round(dy);
    const rr = Math.ceil(r + 1);
    for (let j = -rr; j <= rr; j++) {
      for (let i = -rr; i <= rr; i++) {
        const d = Math.hypot(i, j * 0.9);
        if (d <= r + 0.9) plot(dx + i, dy + j, d > r - 0.4 ? INK : (i < 0.5 && j < 0.5 ? PAPER : (bayerVal(dx + i, dy + j) < 6 ? INK : PAPER)));
      }
    }
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) plot(x + i, y + j, PAPER);
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const bloom = 0.5 + 0.5 * Math.sin(phase); // gentle breathing unfurl
    out.set(base);

    // Subtle expanding outer water ripple arc around floating lily pad
    const rWave = 1 + (t / 48) * 5;
    for (let a = 0; a < 90; a++) {
      const ang = (a / 90) * Math.PI * 2;
      if ((a % 11) > 7) continue;
      const wx = padCx + Math.cos(ang) * (padRx + rWave + 3);
      const wy = padCy + 2 + Math.sin(ang) * (padRy + rWave * 0.45 + 2);
      if (wx >= 10 && wx <= 146 && wy >= 80 && wy <= 142 && Math.sin(ang) > -0.15) plot(wx, wy, INK);
    }

    // Back-to-front layered blooming lotus bud (plumper wide rose-lotus crown!)
    drawPetal(78, 86, -0.44 - bloom * 0.14, 52, 19, 0);
    drawPetal(78, 86, 0.44 + bloom * 0.14, 52, 19, 0);
    drawPetal(78, 87, -0.22 - bloom * 0.08, 56, 20, 1);
    drawPetal(78, 87, 0.22 + bloom * 0.08, 56, 20, 1);
    drawPetal(78, 88, 0.0, 58, 22, 2);

    // Resting glistening morning dewdrops on lily pad & front petal
    drawDewdrop(46, 108, 3.4);
    drawDewdrop(106, 104, 2.8);
    drawDewdrop(64, 121, 2.4);
    drawDewdrop(72, 60, 2.4);

    // Delicate glinting morning dew sparkles
    const s1 = Math.sin(((t + 4) % 24) / 24 * Math.PI);
    if (s1 > 0.3) sparkle(78, 26, Math.round(7 * s1));
    const s2 = Math.sin(((t + 16) % 24) / 24 * Math.PI);
    if (s2 > 0.3) sparkle(46, 106, Math.round(5 * s2));
    const s3 = Math.sin(((t + 8) % 24) / 24 * Math.PI);
    if (s3 > 0.3) sparkle(108, 58, Math.round(5 * s3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_lotus_bud_mono;
},
function(){
const carpenters_chalk_line_mono = (() => {
  // 大工の墨つぼと巻き糸道具　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) hit = !hit;
    }
    return hit;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function paintPoly(pts, fn, rim = 2.6) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x0 = Math.max(3, Math.floor(x0 - 2)); x1 = Math.min(S - 4, Math.ceil(x1 + 2));
    y0 = Math.max(3, Math.floor(y0 - 2)); y1 = Math.min(S - 4, Math.ceil(y1 + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) base[y * S + x] = d < rim ? INK : fn(x, y, d);
      }
    }
  }

  // ---- 1. Carved wooden Japanese sumitsubo body facing right (generous scale!) ----
  const bodyPts = [
    [13, 86], [20, 71], [36, 68], [66, 66], [89, 73],
    [94, 83], [86, 98], [64, 106], [26, 104], [15, 95]
  ];
  paintPoly(bodyPts, (x, y, d) => {
    const v = clamp((y - 68) / 34, 0, 1);
    const grain = Math.sin(y * 0.65 + Math.sin(x * 0.11) * 1.9);
    // Decorative carved white scroll wave along lower plank side
    const scrollY = 89 + Math.sin((x - 24) * 0.22) * 3.2;
    if (x > 26 && x < 79 && Math.abs(y - scrollY) < 1.8) return PAPER;
    if (x > 26 && x < 79 && Math.abs(y - scrollY) < 2.9) return INK;
    let dens = 4.2 + v * 5.8;
    if (grain > 0.72) dens += 3.8;
    if (y < 74) dens = 1.6; // bright carved upper gunwale rim
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.7);

  // Dark glossy sumi ink well basin nested in front right bowl
  for (let y = 72; y <= 84; y++) {
    for (let x = 64; x <= 86; x++) {
      const qx = (x - 75) / 10.5, qy = (y - 78) / 4.8;
      const d = Math.hypot(qx, qy);
      if (d <= 1.05) {
        if (d > 0.85) base[y * S + x] = INK;
        else if (qy < -0.22 && qx < 0.15) base[y * S + x] = PAPER; // glossy ink meniscus glint
        else base[y * S + x] = bayerVal(x, y) < 14.0 ? INK : PAPER;
      }
    }
  }

  // ---- 2. Turned wooden karuko peg / awl spike at right end ----
  const pegX = 134;
  // Turned cylindrical wood handle (y: 52..97)
  for (let y = 52; y <= 97; y++) {
    const bulge = Math.sin(((y - 52) / 45) * Math.PI) * 2.0 + ((y > 74 && y < 80) ? -1.4 : 0);
    const hw = 5.8 + bulge;
    for (let x = Math.round(pegX - hw - 1); x <= Math.round(pegX + hw + 1); x++) {
      const dx = x - pegX;
      if (Math.abs(dx) <= hw + 0.6) {
        if (Math.abs(dx) > hw - 1.5 || y === 52 || y === 97 || y === 75 || y === 79) base[y * S + x] = INK;
        else {
          const d = dx < -1 ? 1.5 : (dx > 2.5 ? 10.5 : 4.5);
          base[y * S + x] = bayerVal(x, y) < d ? INK : PAPER;
        }
      }
    }
  }
  // Pointed steel awl spike extending down beneath wooden handle (y: 97..121)
  for (let y = 97; y <= 121; y++) {
    const hw = 3.4 * (1 - (y - 97) / 24);
    for (let x = Math.round(pegX - hw - 1.2); x <= Math.round(pegX + hw + 1.2); x++) {
      const dx = x - pegX;
      if (Math.abs(dx) <= hw + 0.8) {
        base[y * S + x] = (Math.abs(dx) > hw - 0.8 || dx > 0.6) ? INK : PAPER;
      }
    }
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Rotating wooden spoked reel wheel mounted atop left side of sumitsubo
  function drawReelWheel(cx, cy, rot) {
    const rOut = 19.0, rIn = 12.5, rHub = 4.2;
    for (let dy = -21; dy <= 21; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        // Mask bottom half behind carved wooden housing rim (y >= 72)
        if (cy + dy >= 73) continue;
        const d = Math.hypot(dx, dy);
        if (d > rOut + 0.5) continue;
        const ang = Math.atan2(dy, dx);
        if (d > rIn) {
          if (d < rIn + 1.8 || d > rOut - 1.8) plot(cx + dx, cy + dy, INK);
          else {
            const dVal = (dx < 0 && dy < 0) ? 3.2 : 8.5;
            plot(cx + dx, cy + dy, bayerVal(cx + dx, cy + dy) < dVal ? INK : PAPER);
          }
        } else if (d > rHub) {
          const sp = Math.abs(Math.sin((ang - rot) * 3));
          if (sp < 0.2) plot(cx + dx, cy + dy, INK);
          else if (d < rHub + 3.2) {
            // Wound dark ink-soaked thread coil around center spool!
            plot(cx + dx, cy + dy, bayerVal(cx + dx, cy + dy) < 12.8 ? INK : PAPER);
          }
        } else {
          plot(cx + dx, cy + dy, d > rHub - 1.4 ? INK : PAPER);
        }
      }
    }
    // Cute crank handle knob orbiting wheel
    const hx = cx + Math.cos(rot) * 15.5;
    const hy = cy + Math.sin(rot) * 15.5;
    if (hy < 71) {
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d <= 2.8) plot(hx + i, hy + j, d > 1.5 ? INK : PAPER);
      }
    }
  }

  function drawInkDrop(dx, dy, r) {
    dx = Math.round(dx); dy = Math.round(dy);
    const rr = Math.ceil(r + 1);
    for (let j = -rr; j <= rr; j++) {
      for (let i = -rr; i <= rr; i++) {
        const d = Math.hypot(i, j * 0.9);
        if (d <= r + 0.6) {
          plot(dx + i, dy + j, (i === -1 && j === -1 && r > 1.5) ? PAPER : INK);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(base);

    // Subtle reel tension recoil during pluck cycle
    let reelRot = 0;
    let pluckAmp = 0;
    if (t >= 10 && t < 24) {
      // Pulls taut up slightly before release
      pluckAmp = -5.5 * ((t - 10) / 14);
      reelRot = -0.25 * ((t - 10) / 14);
    } else if (t >= 24 && t < 44) {
      // Snaps & twangs smoothly with damped harmonic bounce!
      const dt = (t - 24) / 20;
      pluckAmp = Math.cos(dt * Math.PI * 5) * 9.5 * (1 - dt);
      reelRot = Math.sin(dt * Math.PI * 3) * 0.3 * (1 - dt);
    }

    drawReelWheel(46, 68, reelRot + (t / 48) * Math.PI * 2);

    // Vibrating horizontal black ink chalk-line thread from bowl (85, 77) to peg (129, 77)
    const xA = 85, xB = 129, yBase = 77;
    for (let x = xA; x <= xB; x++) {
      const f = (x - xA) / (xB - xA);
      const yOff = Math.sin(f * Math.PI) * pluckAmp;
      const py = Math.round(yBase + yOff);
      plot(x, py, INK);
      plot(x, py + 1, INK);
      // Motion ghost echo lines right after snap!
      if (t >= 24 && t < 32 && Math.abs(pluckAmp) > 2.0 && (x & 3) !== 0) {
        plot(x, Math.round(yBase - yOff * 0.55), INK);
      }
    }

    // Scattered flying black sumi ink droplets bursting outward after twang
    if (t >= 24 && t < 42) {
      const f = (t - 24) / 18;
      const drops = [
        [98, 77, -14, -22, 2.2],
        [106, 77, 8, -26, 2.0],
        [114, 77, 15, -16, 1.8],
        [101, 77, -9, 18, 2.0],
        [111, 77, 12, 20, 1.7]
      ];
      for (const [ox, oy, vx, vy, rad] of drops) {
        const dx = ox + vx * f;
        const dy = oy + vy * f + f * f * 18;
        drawInkDrop(dx, dy, rad * (1 - f * 0.45));
      }
    }

    // Subtle crisp wooden vibration ticks flanking the snapped line
    if (t >= 24 && t < 30) {
      for (const tx of [96, 108]) {
        plot(tx, 64, INK); plot(tx, 65, INK);
        plot(tx, 90, INK); plot(tx, 91, INK);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carpenters_chalk_line_mono;
},
function(){
const lantern_jelly_sprite_mono = (() => {
  // 提灯を灯す浮遊クラゲ魔物　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Flowing undulating black-outlined ribbon tentacle
  function drawTentacle(x0, y0, len, amp, freq, phase, wBase, shade) {
    const steps = 46;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + Math.sin(f * Math.PI * freq + phase) * amp * (0.25 + f * 0.85);
      const cy = y0 + f * len;
      const rw = wBase * (1 - f * 0.62) + 0.6;
      const r = Math.ceil(rw + 1.2);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rw + 1.15 && d > rw - 0.35) plot(cx + dx, cy + dy, INK);
        }
      }
    }
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + Math.sin(f * Math.PI * freq + phase) * amp * (0.25 + f * 0.85);
      const cy = y0 + f * len;
      const rw = Math.max(0.6, wBase * (1 - f * 0.62));
      const r = Math.ceil(rw);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rw - 0.1) {
            const c = shade ? (bayerVal(Math.round(cx + dx), Math.round(cy + dy)) < 8.5 + f * 3 ? INK : PAPER) : PAPER;
            plot(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(x + i, y + j, PAPER);
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const bob = Math.sin(phase) * 5.0;
    const pulse = Math.sin(phase); // bell breathes wider & narrower
    const bellCx = 78;
    const bellCy = 66 + bob;
    const rx = 43 - pulse * 2.5;
    const ry = 38 + pulse * 1.8;

    out.fill(0);

    // 1. Back tentacles (slightly darker Bayer tone for graceful layered depth)
    drawTentacle(61, bellCy + 10, 62, 6.5, 2.1, phase + 0.8, 2.1, true);
    drawTentacle(95, bellCy + 10, 58, 6.8, 2.0, phase + 2.4, 2.1, true);

    // 2. Scalloped ruffled oral apron skirt tucked beneath umbrella lip
    const apronY = bellCy + 11;
    for (let y = Math.floor(apronY - 2); y <= Math.ceil(apronY + 21); y++) {
      for (let x = Math.floor(bellCx - 30); x <= Math.ceil(bellCx + 30); x++) {
        const dx = x - bellCx;
        const dy = y - apronY;
        const waveBot = 14 + Math.sin(dx * 0.42 + phase) * 3.8 + Math.cos(dx * 0.14) * 2.5;
        const sideEnv = 28 - dy * 0.35;
        if (Math.abs(dx) <= sideEnv && dy >= 0 && dy <= waveBot) {
          if (Math.abs(dx) > sideEnv - 2.2 || dy > waveBot - 2.2) plot(x, y, INK);
          else {
            const pleat = Math.sin(dx * 0.42 + phase) > 0.55;
            plot(x, y, (pleat || bayerVal(x, y) < 3.8 + (dy / 16) * 5.5) ? INK : PAPER);
          }
        }
      }
    }

    // 3. Foreground sinuous ribbon tentacles hanging cleanly in front
    drawTentacle(51, bellCy + 10, 54, 7.5, 2.2, phase + 1.5, 2.4, false);
    drawTentacle(78, bellCy + 14, 64, 5.8, 2.3, phase + 0.0, 2.8, false);
    drawTentacle(105, bellCy + 10, 52, 7.2, 2.1, phase + 3.1, 2.4, false);

    // 4. Translucent dome bell umbrella + glowing inner bamboo lantern core!
    const bellTop = Math.floor(bellCy - ry - 3);
    const bellBot = Math.ceil(bellCy + 17);
    const xL = Math.floor(bellCx - rx - 3);
    const xR = Math.ceil(bellCx + rx + 3);
    const glowPulse = 0.5 + 0.5 * Math.sin(phase * 2);

    for (let y = bellTop; y <= bellBot; y++) {
      for (let x = xL; x <= xR; x++) {
        const dx = x - bellCx;
        const dy = y - bellCy;
        // Bottom scalloped bell lip arc
        const ruffle = Math.sin((dx / rx) * Math.PI * 5) * 3.0 + 10.0;
        const inUpper = dy <= 0 && (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0;
        const inLower = dy > 0 && dy <= ruffle && Math.abs(dx) <= rx * (1 - (dy / (ry * 3.4)));
        if (!inUpper && !inLower) continue;

        const qUpper = Math.hypot(dx / rx, dy / ry);
        const onOuterEdge = (dy <= 0 && qUpper > 0.925)
                         || (dy > 0 && (dy > ruffle - 2.6 || Math.abs(dx) > rx * (1 - dy / (ry * 3.4)) - 2.6));
        if (onOuterEdge) {
          plot(x, y, INK);
          continue;
        }

        // Inner suspended round glowing paper lantern (centered lower inside bell)
        const lx = dx;
        const ly = dy + 8;
        const lr = Math.hypot(lx / 15.5, ly / 16.5);
        if (lr <= 1.0) {
          if (lr > 0.90) plot(x, y, INK);
          else {
            // Smooth unbroken curved bamboo lantern ribs sweeping across glowing core
            const arch = (lx * lx) / 110;
            const rib = Math.abs(ly - (-6.2 + arch)) < 0.55
                     || Math.abs(ly - (0.0 + arch * 0.65)) < 0.55
                     || Math.abs(ly - (6.0 + arch * 0.3)) < 0.55;
            const warmD = lr < 0.72 ? 0.0 : (lr - 0.72) * 8.0;
            plot(x, y, (rib && Math.abs(lx) < 14) ? INK : (bayerVal(x, y) < warmD ? INK : PAPER));
          }
          continue;
        }

        // Translucent radial bell shading fading brightly toward the lantern!
        const lanternHalo = clamp((Math.hypot(lx, ly) - 15) / 30, 0, 1);
        const radialRib = Math.cos(Math.atan2(dy - 14, dx) * 9) > 0.94 && qUpper > 0.45;
        let dens = (lanternHalo * lanternHalo) * (7.5 - glowPulse * 1.4) + 1.2;
        if (dy < -ry * 0.52 && dx < -4) dens = Math.max(0.0, dens - 4.0); // crisp glass dome glint
        if (dy > 0) dens += 2.6; // shaded scalloped bell edge lip
        if (dx > 16) dens += 1.6;
        if (radialRib && lanternHalo > 0.25) dens += 3.8;
        // Crisp luminous specular highlight arc on upper-left glass dome
        if (qUpper > 0.72 && qUpper < 0.83 && dx < -6 && dy < -8) dens = 0.0;
        plot(x, y, bayerVal(x, y) < dens ? INK : PAPER);
      }
    }

    // Little braided lantern tassel bail dot right at bell apex
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.6) plot(bellCx + dx, bellCy - ry + dy - 1, INK);
      }
    }

    // 5. Floating twinkling firefly sparkles flanking the jelly sprite
    const s1 = Math.sin(((t + 4) % 24) / 24 * Math.PI);
    if (s1 > 0.3) sparkle(26, bellCy - 6, Math.round(6 * s1));
    const s2 = Math.sin(((t + 16) % 24) / 24 * Math.PI);
    if (s2 > 0.3) sparkle(130, bellCy + 4, Math.round(6 * s2));
    const s3 = Math.sin(((t + 10) % 24) / 24 * Math.PI);
    if (s3 > 0.4) sparkle(116, bellCy - 32, Math.round(5 * s3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lantern_jelly_sprite_mono;
},
function(){
const beehive_beekeeper_mono = (() => {
  // 防護網帽子の陽気な養蜂家　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) hit = !hit;
    }
    return hit;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function paintPoly(pts, fn, rim = 2.4) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x0 = Math.max(3, Math.floor(x0 - 2)); x1 = Math.min(S - 4, Math.ceil(x1 + 2));
    y0 = Math.max(3, Math.floor(y0 - 2)); y1 = Math.min(S - 4, Math.ceil(y1 + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) base[y * S + x] = d < rim ? INK : fn(x, y, d);
      }
    }
  }
  function paintEllipse(cx, cy, rx, ry, fn, rim = 2.4) {
    const x0 = Math.max(3, Math.floor(cx - rx - 2));
    const x1 = Math.min(S - 4, Math.ceil(cx + rx + 2));
    const y0 = Math.max(3, Math.floor(cy - ry - 2));
    const y1 = Math.min(S - 4, Math.ceil(cy + ry + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = (x - cx) / rx, qy = (y - cy) / ry;
        const d = (Math.hypot(qx, qy) - 1) * Math.min(rx, ry);
        if (d <= 0) base[y * S + x] = d > -rim ? INK : fn(x, y, -d, qx, qy);
      }
    }
  }

  // Cheerful beekeeper centered at x=66 so smoker + rising smoke fit generously on right!
  const cx = 66;

  // ---- 1. Boots & white protective jumpsuit legs ----
  paintPoly([[47, 124], [64, 124], [64, 138], [41, 138], [41, 132], [47, 128]], (x, y) => {
    if (y === 134) return INK;
    return bayerVal(x, y) < (y < 129 ? 7.8 : 13.0) ? INK : PAPER;
  }, 2.4);
  paintPoly([[68, 124], [85, 124], [85, 128], [91, 132], [91, 138], [68, 138]], (x, y) => {
    if (y === 134) return INK;
    return bayerVal(x, y) < (y < 129 ? 7.8 : 13.0) ? INK : PAPER;
  }, 2.4);

  // Protective white jumpsuit legs
  paintPoly([[46, 98], [86, 98], [84, 126], [68, 126], [66, 108], [64, 126], [48, 126]], (x, y) => {
    // Crisp sunlit white fabric with slight crease & right shadow hatch
    let dens = x > 74 ? 4.2 : 0.8;
    if (Math.abs(x - 66) < 1.3 && y >= 108) return INK;
    if (y < 103) dens += 4.0;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.5);

  // ---- 2. Torso jumpsuit, sleeves & waist utility belt ----
  paintPoly([[40, 68], [92, 68], [98, 94], [88, 98], [86, 102], [46, 102], [44, 98], [34, 94]], (x, y) => {
    // Center zip seam
    if (Math.abs(x - cx) < 1.1) return INK;
    // Sleeve separation creases
    if (y > 74 && (Math.abs(x - 45) < 1.2 || Math.abs(x - 87) < 1.2)) return INK;
    // Leather tool belt band (y: 88..95)
    if (y >= 88 && y <= 95 && x >= 44 && x <= 88) {
      if (y === 88 || y === 95) return INK;
      // Brass square belt buckle
      if (Math.abs(x - cx) <= 6) {
        if (Math.abs(x - cx) >= 4 || y === 90 || y === 93) return PAPER;
        return INK;
      }
      return bayerVal(x, y) < 12.2 ? INK : PAPER;
    }
    let dens = x > 79 ? 4.4 : 0.7;
    if (y < 74) dens += 2.2;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.6);

  // Left protective yellow glove resting by hip (shaded stipple mid-tone)
  paintEllipse(38, 95, 7.5, 7.0, (x, y, d, qx, qy) => {
    let dens = 4.2 + (qx + qy) * 2.8;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.3);
  // Right forearm reaching out to grip smoker handle
  paintPoly([[85, 80], [103, 84], [101, 95], [84, 93]], (x, y) => {
    return bayerVal(x, y) < (y > 89 ? 5.2 : 1.0) ? INK : PAPER;
  }, 2.3);
  // Right gloved hand gripping bee smoker
  paintEllipse(102, 92, 7.0, 6.8, (x, y, d, qx, qy) => {
    return bayerVal(x, y) < (4.5 + (qx + qy) * 2.5) ? INK : PAPER;
  }, 2.3);

  // ---- 3. Tin bee smoker with conical nozzle & accordion bellows on right ----
  paintPoly([[106, 80], [122, 80], [122, 102], [106, 102]], (x, y) => {
    const shade = x < 112 ? 1.5 : (x > 117 ? 10.2 : 4.8);
    if (y === 88 || y === 94) return INK;
    return bayerVal(x, y) < shade ? INK : PAPER;
  }, 2.3);
  // Conical smoker top spout facing slightly up-right
  paintPoly([[106, 80], [116, 67], [120, 68], [122, 80]], (x, y) => {
    return bayerVal(x, y) < (x > 115 ? 8.8 : 2.2) ? INK : PAPER;
  }, 2.2);
  // Small pleated leather bellows strapped behind cylinder
  paintPoly([[122, 84], [131, 86], [129, 100], [122, 100]], (x, y) => {
    return ((x % 3) === 0 || bayerVal(x, y) < 11) ? INK : PAPER;
  }, 2.0);

  // ---- 4. Cheerful face & translucent diamond cross-hatched protective mesh veil ----
  paintPoly([[43, 44], [89, 44], [91, 69], [78, 76], [54, 76], [41, 69]], (x, y) => {
    // Inner face oval behind mesh netting
    const fx = (x - cx) / 14;
    const fy = (y - 57) / 13;
    const inFace = (fx * fx + fy * fy) <= 1.0;
    // Mesh netting grid lines across lower veil & over face
    const mesh = (((x + y) % 5 === 0) || ((x - y + 200) % 5 === 0));
    if (inFace) {
      // Friendly happy curved eyes & beaming grin visible cleanly through mesh!
      const eyeL = Math.hypot(x - (cx - 5), y - 55) < 2.1;
      const eyeR = Math.hypot(x - (cx + 5), y - 55) < 2.1;
      const smile = Math.abs(Math.hypot(x - cx, y - 58) - 6.0) < 1.1 && y > 61;
      if (eyeL || eyeR || smile) return INK;
      // Sparse lighter grid across face so expression reads warmly
      return (((x + y) % 7 === 0) && (x & 1) === 0) ? INK : PAPER;
    }
    // Crisp dark rim trim collar at bottom edge of mesh veil
    if (y > 72) return bayerVal(x, y) < 9.5 ? INK : PAPER;
    return mesh ? INK : PAPER;
  }, 2.4);

  // ---- 5. Wide woven straw hat crown & flared brim ----
  // Hat crown dome
  paintPoly([[50, 22], [82, 22], [86, 40], [46, 40]], (x, y) => {
    // Dark cloth ribbon hatband along crown base
    if (y >= 34 && y <= 39) return bayerVal(x, y) < (x > 74 ? 14 : 11.5) ? INK : PAPER;
    // Fine woven horizontal straw braid texture
    const braid = ((y % 4) === 0);
    let dens = x > 73 ? 6.8 : (x < 57 ? 1.5 : 3.2);
    if (braid) dens += 3.5;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.5);
  // Wide rounded woven straw sun-hat brim
  paintEllipse(cx, 41, 31, 8.2, (x, y, d, qx, qy) => {
    if (qy > 0.25) return bayerVal(x, y) < 11.2 ? INK : PAPER; // shaded brim underside
    const radial = Math.sin(Math.atan2(qy, qx) * 14) > 0.65;
    const dens = (radial ? 5.5 : 2.0) + (qx > 0.35 ? 3.0 : 0.0);
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.6);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  function drawSmokePuff(px, py, rad) {
    if (rad < 2.5) return;
    const r = Math.ceil(rad + 1.5);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rad + 1.3 && d > rad - 0.4) plot(px + dx, py + dy, INK);
        else if (d <= rad - 0.4) {
          const sh = dx + dy * 1.1 > rad * 0.4;
          plot(px + dx, py + dy, sh && bayerVal(px + dx, py + dy) < 5.5 ? INK : PAPER);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin((t / 48) * Math.PI * 4) * 1.2);
    out.fill(0);

    // Subtle cheerful idle bob of the entire beekeeper
    for (let y = 10; y < S - 8; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= S) continue;
      const dRow = y * S;
      const sRow = sy * S;
      for (let x = 10; x < S - 10; x++) {
        const v = base[sRow + x];
        if (v) out[dRow + x] = v;
      }
    }

    // Connected drifting billowing bee-smoker cloud stream rising up-right
    for (let k = 0; k < 4; k++) {
      const ph = ((t + k * 12) % 48) / 48;
      const sx = 119 + Math.sin(ph * Math.PI * 2 + k * 0.8) * 3.8 + ph * 11;
      const sy = 64 + bob - ph * 42;
      const rad = Math.sin(ph * Math.PI) * (6.2 + k * 0.7);
      if (sy > 13) drawSmokePuff(sx, sy, rad);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beehive_beekeeper_mono;
},
function(){
const toggle_switch_pill_mono = (() => {
  // 滑らかに切り替わるトグルスイッチ　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function pillDist(px, py, cx, cy, hw, hh) {
    const dx = Math.abs(px - cx) - (hw - hh);
    return Math.hypot(Math.max(dx, 0), py - cy) + Math.min(Math.max(dx, 0), 0) - hh;
  }
  // Exact capsule signed distance centered at (78, 78)
  function capsuleSDF(px, py, hw, hh) {
    const dx = Math.max(0, Math.abs(px - 78) - (hw - hh));
    return Math.hypot(dx, py - 78) - hh;
  }

  // Bake crisp outer metallic pill bezel rim (x: 12..144, y: 42..114)
  for (let y = 36; y <= 122; y++) {
    for (let x = 8; x <= 148; x++) {
      const dOut = capsuleSDF(x, y, 64, 36);
      if (dOut > 0.2) continue;
      const idx = y * S + x;
      if (dOut > -2.8) {
        base[idx] = INK;
      } else if (dOut > -8.0) {
        // Bevelled polished capsule lip ring (bright top ridge, shaded lower bevel)
        const v = clamp((y - 42) / 72, 0, 1);
        const dens = v < 0.26 ? 0.0 : (v < 0.58 ? 3.5 : 8.8);
        base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
      } else if (dOut > -10.5) {
        base[idx] = INK; // crisp recessed inner groove separating rim & track
      } else {
        base[idx] = PAPER; // replaced dynamically per frame
      }
    }
  }

  function smoothstep(x) {
    const c = clamp(x, 0, 1);
    return c * c * (3 - 2 * c);
  }
  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }
  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(x + i, y + j, PAPER);
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(base);

    // Smooth looping slide: OFF left hold -> quick smooth glide ON -> ON right hold -> glide back OFF
    let prog = 0; // 0 = left (OFF), 1 = right (ON)
    if (t < 8) prog = 0;
    else if (t < 20) prog = smoothstep((t - 8) / 12);
    else if (t < 32) prog = 1;
    else if (t < 44) prog = 1 - smoothstep((t - 32) / 12);
    else prog = 0;

    const knobX = 50 + prog * 56; // 50 (left) .. 106 (right)
    const knobY = 78;
    const knobR = 23.5;

    // 1. Dynamic inner track background (sweeps crisp bright striped ON vs dense dark cross-hatched OFF!)
    for (let y = 50; y <= 106; y++) {
      for (let x = 22; x <= 134; x++) {
        const dIn = capsuleSDF(x, y, 54, 25.5);
        if (dIn >= 0) continue;
        const idx = y * S + x;
        const isOn = x < knobX;
        const v = (y - 52) / 52;
        if (isOn) {
          // Bright lively ON track (fine diagonal fresh green-feel engraving tone + crisp inner shadow rim)
          let d = 1.6 + (v < 0.25 ? 4.2 * (0.25 - v) : 0.0);
          if (((x - y) % 6) === 0 && v > 0.2 && v < 0.85) d += 2.8;
          out[idx] = bayerVal(x, y) < d ? INK : PAPER;
        } else {
          // Recessed cool dark OFF track (balanced deep cross-hatch + top lip shadow)
          let d = 9.2 + (v < 0.28 ? (0.28 - v) * 14 : 0.0);
          if (((x + y) & 3) === 0) d += 2.2;
          out[idx] = bayerVal(x, y) < d ? INK : PAPER;
        }
      }
    }

    // Track state symbols: crisp vertical 'I' bar on left (ON side) & hollow 'O' ring on right (OFF side)
    if (knobX > 56) {
      for (let y = 69; y <= 87; y++) {
        for (let x = 44; x <= 48; x++) {
          plot(x, y, (x === 44 || x === 48 || y === 69 || y === 87) ? INK : PAPER);
        }
      }
    }
    if (knobX < 98) {
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const r = Math.hypot(dx, dy);
          if (r >= 4.5 && r <= 9.2) {
            plot(109 + dx, 78 + dy, (r < 5.9 || r > 8.0) ? INK : PAPER);
          }
        }
      }
    }

    // 2. Soft engraved offset drop shadow cast by thumb knob onto track
    for (let dy = -25; dy <= 28; dy++) {
      for (let dx = -25; dx <= 28; dx++) {
        const px = Math.round(knobX + dx + 3);
        const py = Math.round(knobY + dy + 4);
        if (capsuleSDF(px, py, 54, 25.5) >= 0) continue;
        if (Math.hypot(dx, dy) <= knobR) {
          out[py * S + px] = bayerVal(px, py) < 12.5 ? INK : PAPER;
        }
      }
    }

    // 3. Large tactile glossy white spherical thumb knob
    const kBound = Math.ceil(knobR + 2);
    for (let dy = -kBound; dy <= kBound; dy++) {
      for (let dx = -kBound; dx <= kBound; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > knobR + 0.5) continue;
        const px = Math.round(knobX + dx);
        const py = Math.round(knobY + dy);
        if (d > knobR - 2.4) {
          out[py * S + px] = INK;
        } else if (d > knobR - 4.4) {
          // Crisp brushed outer bevel groove
          out[py * S + px] = (dx + dy < 0) ? PAPER : (bayerVal(px, py) < 5.5 ? INK : PAPER);
        } else {
          // Smooth spherical shading: sunlit snowy top-left, subtle curved crescent shade bottom-right
          const nx = dx / knobR, ny = dy / knobR;
          const shine = Math.hypot(nx + 0.36, ny + 0.36);
          if (shine < 0.38) {
            out[py * S + px] = PAPER;
          } else {
            const shade = clamp((nx * 0.58 + ny * 0.65 - 0.12) * 8.2, 0, 7.5);
            out[py * S + px] = bayerVal(px, py) < shade ? INK : PAPER;
          }
        }
      }
    }

    // Crisp sparkle burst when toggle clicks ON (right), subtle rim glint pulse while idle
    if (t >= 18 && t < 32) {
      const p = Math.sin(((t - 18) / 14) * Math.PI);
      sparkle(128, 42, Math.round(6 * p));
      sparkle(29, 114, Math.round(5 * p));
    } else if (t < 8) {
      const p = Math.sin(((t + 1) / 9) * Math.PI);
      sparkle(38, 60, Math.round(4 * p));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toggle_switch_pill_mono;
},
function(){
const red_panda_apple_munch_mono = (() => {
  // リンゴをかじるレッサーパンダ　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function paintEllipse(buf, cx, cy, rx, ry, fn, rim = 2.4) {
    const x0 = Math.max(3, Math.floor(cx - rx - 2));
    const x1 = Math.min(S - 4, Math.ceil(cx + rx + 2));
    const y0 = Math.max(3, Math.floor(cy - ry - 2));
    const y1 = Math.min(S - 4, Math.ceil(cy + ry + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = (x - cx) / rx, qy = (y - cy) / ry;
        const d = (Math.hypot(qx, qy) - 1) * Math.min(rx, ry);
        if (d <= 0) buf[y * S + x] = d > -rim ? INK : fn(x, y, -d, qx, qy);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) hit = !hit;
    }
    return hit;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function paintPoly(buf, pts, fn, rim = 2.5) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x0 = Math.max(3, Math.floor(x0 - 2)); x1 = Math.min(S - 4, Math.ceil(x1 + 2));
    y0 = Math.max(3, Math.floor(y0 - 2)); y1 = Math.min(S - 4, Math.ceil(y1 + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) buf[y * S + x] = d < rim ? INK : fn(x, y, d);
      }
    }
  }

  // Red panda body centered slightly right (cx=88) to showcase lush striped tail on left!
  const cx = 88;

  // ---- 1. Seated lower dark cocoa fur torso & hind feet ----
  paintEllipse(base, cx, 108, 28, 27, (x, y, d, qx, qy) => {
    // Rich dark cocoa chest/belly fur with crisp stippled highlight edge
    const furTex = Math.sin(y * 0.9 + x * 0.25) > 0.7 ? 2.0 : 0.0;
    return bayerVal(x, y) < (10.5 + qy * 2.5 + furTex) ? INK : PAPER;
  }, 2.6);
  // Seated plump hind paws peeking bottom left & right
  paintEllipse(base, cx - 18, 128, 12, 8.5, (x, y) => bayerVal(x, y) < 12.2 ? INK : PAPER, 2.4);
  paintEllipse(base, cx + 18, 128, 12, 8.5, (x, y) => bayerVal(x, y) < 12.2 ? INK : PAPER, 2.4);

  // ---- 2. Rounded cute tufted ears ----
  // Left ear (crisp white inner fluff rim, shaded dark outer border)
  paintPoly(base, [[55, 44], [52, 22], [75, 32]], (x, y, d) => {
    const inner = polyDist(x, y, [[58, 40], [56, 28], [69, 34]]);
    if (inner > 0) return PAPER;
    return bayerVal(x, y) < 6.5 ? INK : PAPER;
  }, 2.5);
  // Right ear
  paintPoly(base, [[121, 44], [124, 22], [101, 32]], (x, y) => {
    const inner = polyDist(x, y, [[118, 40], [120, 28], [107, 34]]);
    if (inner > 0) return PAPER;
    return bayerVal(x, y) < 7.8 ? INK : PAPER;
  }, 2.5);

  // ---- 3. Round red-panda head with classic ginger fur, white cheek/brow markings & muzzle ----
  paintEllipse(base, cx, 58, 33, 25, (x, y, d, qx, qy) => {
    // Classic white eyebrow patches above eyes
    const browL = Math.hypot((x - (cx - 12)) / 6.5, (y - 47) / 4.2) < 1.0;
    const browR = Math.hypot((x - (cx + 12)) / 6.5, (y - 47) / 4.2) < 1.0;
    // Soft white cheek fur sweeps flanking lower jaw
    const cheekL = Math.hypot((x - (cx - 21)) / 10.5, (y - 66) / 7.2) < 1.0;
    const cheekR = Math.hypot((x - (cx + 21)) / 10.5, (y - 66) / 7.2) < 1.0;
    // Snowy white muzzle mask surrounding nose
    const muzzle = Math.hypot((x - cx) / 13.5, (y - 67) / 9.8) < 1.0;
    if (browL || browR || cheekL || cheekR || muzzle) {
      // Crisp tiny dark eye teardrops on lower inner cheek edge
      const tearL = Math.abs(x - (cx - 13)) < 2.2 && y > 61 && y < 68;
      const tearR = Math.abs(x - (cx + 13)) < 2.2 && y > 61 && y < 68;
      if (tearL || tearR) return bayerVal(x, y) < 10.5 ? INK : PAPER;
      return PAPER;
    }
    // Ginger crown fur in lively balanced mid-tone Bayer stipple
    const furDir = Math.sin((qx * 16) + qy * 3) > 0.68 ? 1.8 : 0;
    const dens = 5.4 + qy * 2.2 + (qx > 0.3 ? 1.8 : 0) + furDir;
    return bayerVal(x, y) < dens ? INK : PAPER;
  }, 2.7);

  // Cute round glossy dark eyes with crisp white glint dot
  for (const ex of [cx - 12, cx + 12]) {
    paintEllipse(base, ex, 57, 3.8, 4.1, (x, y) => {
      if (x <= ex - 1 && y <= 56) return PAPER;
      return INK;
    }, 1.2);
  }
  // Cute dark button nose centered on snowy muzzle
  paintEllipse(base, cx, 63, 4.2, 3.0, (x, y) => (y < 62 && x < cx) ? PAPER : INK, 1.0);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  // Fluffy striped ringed red-panda tail curling upright on left side (sways gently!)
  function drawRingedTail(sway) {
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const f = i / 26; // 0 = base near hip, 1 = fluffy rounded tip top-left
      const tx = 66 - f * 30 - Math.sin(f * Math.PI) * 14 + sway * f * f;
      const ty = 114 - f * 62;
      const rw = 10 + Math.sin(Math.pow(f, 0.72) * Math.PI) * 5.8;
      pts.push([tx, ty, rw, f]);
    }
    // Outer black ink contour
    for (const [px, py, rw] of pts) {
      const r = Math.ceil(rw + 2.5);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= (rw + 2.3) * (rw + 2.3)) plot(px + dx, py + dy, INK);
        }
      }
    }
    // Alternating striped white & rich Bayer-stippled dark ginger tail rings
    for (const [px, py, rw, f] of pts) {
      const r = Math.ceil(rw);
      const isDarkBand = Math.floor(f * 6.5) % 2 === 1;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= (rw - 0.2) * (rw - 0.2)) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (isDarkBand) {
              const dens = 9.5 + (dx > 3 ? 2.8 : 0);
              plot(x, y, bayerVal(x, y) < dens ? INK : PAPER);
            } else {
              const dens = (dx > rw * 0.45) ? 3.5 : 0.6;
              plot(x, y, bayerVal(x, y) < dens ? INK : PAPER);
            }
          }
        }
      }
    }
  }

  // Crisp glossy red apple held up in both paws with stem, leaf & bite mark
  function drawApple(ax, ay, biteDepth) {
    // Stem & cute veined leaf sticking up-right
    for (let i = 0; i < 10; i++) {
      plot(ax + 1 + i * 0.15, ay - 13 - i, INK);
      plot(ax + 2 + i * 0.15, ay - 13 - i, INK);
    }
    for (let dy = -6; dy <= 4; dy++) {
      for (let dx = 0; dx <= 11; dx++) {
        const u = dx / 11;
        const env = Math.sin(u * Math.PI) * 3.8;
        const d = Math.abs(dy + u * 4 - 1);
        if (d <= env + 1.1) {
          plot(ax + 3 + dx, ay - 16 + dy, (d > env - 0.3 || Math.abs(dy + u * 4 - 1) < 0.6) ? INK : (bayerVal(ax + dx, ay + dy) < 5 ? INK : PAPER));
        }
      }
    }
    // Plump crisp apple body with bright glossy highlight rim so it pops boldly over dark fur!
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        if (biteDepth > 0 && Math.hypot(dx + 8, dy + 11) < 5.5 + biteDepth) continue;
        const rL = Math.hypot(dx + 4.5, dy * 1.05 - 0.5);
        const rR = Math.hypot(dx - 4.5, dy * 1.05 - 0.5);
        const d = Math.min(rL, rR);
        if (d > 11.9) continue;
        if (d > 9.4) plot(ax + dx, ay + dy, INK);
        else if (d > 7.8 && dx < 2 && dy < 4) plot(ax + dx, ay + dy, PAPER);
        else if (dx < -2 && dy < 2 && d < 8.4) plot(ax + dx, ay + dy, PAPER);
        else {
          const dens = 3.2 + (dx + dy) * 0.28;
          plot(ax + dx, ay + dy, bayerVal(ax + dx, ay + dy) < dens ? INK : PAPER);
        }
      }
    }
    // Tiny crunch bite rim outline
    if (biteDepth > 0) {
      for (let a = -0.3; a < 1.8; a += 0.15) {
        const bx = ax - 8 + Math.cos(a) * (5.5 + biteDepth);
        const by = ay - 11 + Math.sin(a) * (5.5 + biteDepth);
        plot(bx, by, INK);
      }
    }
  }

  function drawPaw(px, py) {
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx * 0.9, dy * 1.15);
        if (d <= 7.2) {
          plot(px + dx, py + dy, d > 5.2 ? INK : (bayerVal(px + dx, py + dy) < 11.5 ? INK : PAPER));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 7.5;
    const munch = Math.round(Math.max(0, Math.sin(phase * 3)) * 2.2);
    out.fill(0);

    // 1. Wagging fluffy ringed tail behind panda body
    drawRingedTail(sway);

    // 2. Main baked red panda body & head
    for (let i = 0; i < base.length; i++) {
      if (base[i]) out[i] = base[i];
    }

    // 3. Cute chewing smile / munching mouth crease on snowy muzzle
    for (let dx = -5; dx <= 5; dx++) {
      const my = 69 + Math.round(Math.cos(dx * 0.45) * 1.5) + (munch > 0 && Math.abs(dx) < 3 ? 1 : 0);
      plot(cx + dx, my, INK);
      if (munch > 0 && Math.abs(dx) < 2.5) plot(cx + dx, my + 1, INK);
    }

    // 4. Held plump glossy apple gently bouncing upward as panda munches!
    const appleY = 96 - munch;
    drawApple(cx, appleY, munch > 0 ? 1.0 : 0.4);

    // 5. Foreground dark cocoa paws clasping both sides of the apple
    drawPaw(cx - 16, appleY + 2);
    drawPaw(cx + 16, appleY + 2);

    // Tiny flying happy crunch crumbs when biting
    if (munch >= 2) {
      plot(cx - 18, 72, INK); plot(cx - 17, 72, PAPER); plot(cx - 16, 72, INK);
      plot(cx + 22, 68, INK); plot(cx + 23, 68, INK);
      plot(cx - 24, 62, INK);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_panda_apple_munch_mono;
},
function(){
const glazed_apple_tarte_mono = (() => {
  // 照り艶あふれる林檎タルト　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bayerVal(x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  const cx = 78, cy = 83;
  const rxOut = 58, ryOut = 37;
  const rxIn = 46, ryIn = 28;

  // ---- 1. Bake scalloped golden fluted pastry tart crust & vertical fluted side wall ----
  for (let y = 38; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      const dx = x - cx, dy = y - cy;
      // Front vertical fluted tart shell wall dropping below rim (offset down 13px)
      const dyWall = y - (cy + 13);
      const angTop = Math.atan2(dy / ryOut, dx / rxOut);
      const scallopTop = Math.cos(angTop * 16) * 0.055;
      const qTop = Math.hypot(dx / rxOut, dy / ryOut) - scallopTop;

      const angWall = Math.atan2(dyWall / ryOut, dx / rxOut);
      const scallopWall = Math.cos(angWall * 16) * 0.048;
      const qWall = Math.hypot(dx / rxOut, dyWall / ryOut) - scallopWall;

      const idx = y * S + x;
      // Side vertical pastry wall visible below center line
      if (qTop > 1.0 && y > cy - 2) {
        if (qWall <= 1.0) {
          if (qWall > 0.925 || y > cy + 48) {
            base[idx] = INK;
          } else {
            // Vertical fluted golden-crust ribs (alternating lit flute crest & dark crease!)
            const rib = Math.sin(angWall * 16);
            if (Math.abs(rib) < 0.14) base[idx] = INK;
            else {
              const dens = 6.8 + (dx / rxOut) * 2.5 + (y - cy) * 0.14 + (rib > 0 ? 3.2 : -2.2);
              base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
            }
          }
        }
        continue;
      }

      if (qTop > 1.0) continue;

      // Upper scalloped baked tart rim ring
      const qIn = Math.hypot(dx / rxIn, dy / ryIn);
      if (qIn > 1.0) {
        if (qTop > 0.935 || qIn < 1.055) {
          base[idx] = INK;
        } else {
          // Sunlit golden top flutes catching top-left light
          const rib = Math.cos(angTop * 16);
          const lit = dy < 4 ? 1.0 : 0.4;
          const dens = (rib > 0 ? 1.6 : 6.2) + (1 - lit) * 2.6 + (dx > 18 ? 1.8 : 0);
          base[idx] = bayerVal(x, y) < dens ? INK : PAPER;
        }
        continue;
      }

      // ---- 2. Lush rose-spiral overlapping thin apple slices filling tart bowl ----
      // Spiral coordinate combines radial ring layers + azimuthal petal phase
      const r = qIn; // 0 center .. 1 outer rim
      const theta = Math.atan2(dy / ryIn, dx / rxIn);
      const ringCount = 4.2;
      const spiral = r * ringCount + theta / (Math.PI * 2) * 1.1;
      const frac = spiral - Math.floor(spiral); // 0 inner base .. 1 outer petal edge

      // Individual scalloped crescent petal notches along each ring
      const petalsPerRing = Math.max(4, Math.round(4 + r * 8));
      const petalWave = Math.sin(theta * petalsPerRing + Math.floor(spiral) * 1.7);
      const edgeVal = frac - petalWave * 0.08;

      if (edgeVal > 0.87 || edgeVal < 0.04) {
        base[idx] = INK; // crisp overlapping apple-petal ink silhouette!
      } else {
        // Brighter glossy glazed apple-rose petals so rosette silhouette pops cleanly!
        const syrupGlaze = edgeVal > 0.58 && edgeVal <= 0.87;
        if (syrupGlaze) {
          base[idx] = PAPER;
        } else {
          const foldShade = (1 - edgeVal) * 6.0 + r * 1.5 + (dx > 12 ? 1.4 : 0);
          base[idx] = bayerVal(x, y) < foldShade ? INK : PAPER;
        }
      }
    }
  }

  // ---- 3. Two fresh veined mint leaves nestled on bottom-right edge of tart ----
  function drawLeaf(bx, by, tx, ty, w) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const x0 = Math.max(3, Math.floor(Math.min(bx, tx) - w - 3));
    const x1 = Math.min(S - 4, Math.ceil(Math.max(bx, tx) + w + 3));
    const y0 = Math.max(3, Math.floor(Math.min(by, ty) - w - 3));
    const y1 = Math.min(S - 4, Math.ceil(Math.max(by, ty) + w + 3));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x - bx, py = y - by;
        const u = (px * ux + py * uy) / len;
        if (u < -0.04 || u > 1.04) continue;
        const v = px * nx + py * ny;
        const env = w * Math.sin(Math.pow(clamp(u, 0, 1), 0.72) * Math.PI);
        if (Math.abs(v) <= env + 1.5) {
          if (Math.abs(v) > env - 0.5 || u < 0.02 || u > 0.96) base[y * S + x] = INK;
          else if (Math.abs(v) < 0.65 && u > 0.1 && u < 0.85) base[y * S + x] = INK;
          else base[y * S + x] = bayerVal(x, y) < (v > 0 ? 4.8 : 0.8) ? INK : PAPER;
        }
      }
    }
  }
  drawLeaf(100, 96, 127, 87, 7.2);
  drawLeaf(98, 97, 121, 108, 6.2);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = c;
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x + i, y - 1, INK); plot(x + i, y + 1, INK);
      plot(x - 1, y + i, INK); plot(x + 1, y + i, INK);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(x + i, y + j, PAPER);
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, PAPER); plot(x, y + i, PAPER);
    }
  }

  function drawAromaWisp(bx, by, h, wobble, amp) {
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const wx = bx + Math.sin(f * Math.PI * 2 + wobble) * amp * (0.25 + f * 0.78);
      const wy = by - f * h;
      const env = Math.pow(Math.sin(f * Math.PI), 1.35);
      const rw = env * 2.9 + 0.35;
      const r = Math.ceil(rw + 1.0);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= (rw + 1.0) * (rw + 1.0)) plot(wx + dx, wy + dy, INK);
      }
    }
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const wx = bx + Math.sin(f * Math.PI * 2 + wobble) * amp * (0.25 + f * 0.78);
      const wy = by - f * h;
      const env = Math.pow(Math.sin(f * Math.PI), 1.35);
      const rw = env * 2.9 + 0.35;
      if (rw < 0.9) continue;
      const r = Math.ceil(rw);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= (rw - 0.25) * (rw - 0.25)) plot(wx + dx, wy + dy, PAPER);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(base);

    // Subtle rising sweet aroma steam wisps drifting up above tart center
    const wisps = [
      [56, 0, 24, 3.5],
      [78, 16, 28, 4.2],
      [101, 32, 22, 3.4]
    ];
    for (const [wx, lag, h, amp] of wisps) {
      const f = ((t + lag) % 48) / 48;
      const env = Math.sin(f * Math.PI);
      if (env > 0.15) drawAromaWisp(wx, 45 - f * 8, h * (0.45 + env * 0.55), f * Math.PI * 2, amp);
    }

    // Glossy syrup diamond sparkles twinkling across apple rosette slices
    const sp1 = Math.sin(((t + 4) % 24) / 24 * Math.PI);
    if (sp1 > 0.35) sparkle(64, 72, Math.round(7 * sp1));
    const sp2 = Math.sin(((t + 14) % 24) / 24 * Math.PI);
    if (sp2 > 0.35) sparkle(92, 68, Math.round(6 * sp2));
    const sp3 = Math.sin(((t + 20) % 24) / 24 * Math.PI);
    if (sp3 > 0.35) sparkle(76, 94, Math.round(5 * sp3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glazed_apple_tarte_mono;
}
]);
