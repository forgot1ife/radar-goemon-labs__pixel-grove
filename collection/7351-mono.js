window.pixelBatch("7351-mono",[
function(){
const circular_bar_cart_brass_mono = (() => {
  // 二段ガラスの真鍮丸型ワゴン　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Layer buffer: 0 transparent, 1 PAPER, 2 INK
  const buf = new Uint8Array(size * size);

  function setPx(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function disk(cx, cy, r, v) {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(size - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(size - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) buf[y * size + x] = v;
      }
    }
  }
  function brassTube(ax, ay, bx, by, thick, shadeBias) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.max(1, Math.hypot(dx, dy));
    const steps = Math.ceil(len * 0.9);
    const nx = -dy / len, ny = dx / len;
    const r = thick;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ax + dx * t;
      const cy = ay + dy * t;
      disk(cx, cy, r + 2.0, 2);
    }
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = ax + dx * t;
      const cy = ay + dy * t;
      const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(size - 1, Math.ceil(cx + r));
      const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(size - 1, Math.ceil(cy + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const rx = x - cx, ry = y - cy;
          if (rx * rx + ry * ry <= r * r) {
            const side = (rx * nx + ry * ny) / r;
            const dither = bayer[y & 3][x & 3];
            let dens = 6.5 + side * 6.0 + shadeBias;
            if (side < -0.25) dens = 0.5;
            else if (side > 0.45) dens = 13.5;
            buf[y * size + x] = dither < dens ? 2 : 1;
          }
        }
      }
    }
  }

  function ellipseDist(x, y, cx, cy, rx, ry) {
    const dx = (x - cx) / rx, dy = (y - cy) / ry;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function drawGlassTier(cx, cy, rx, ry, rimH, sheenPos, isUpper) {
    const x0 = Math.max(0, Math.floor(cx - rx - 6));
    const x1 = Math.min(size - 1, Math.ceil(cx + rx + 6));
    const y0 = Math.max(0, Math.floor(cy - ry - 6));
    const y1 = Math.min(size - 1, Math.ceil(cy + ry + rimH + 6));

    // Outer brass skirt band under the ellipse
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dTop = ellipseDist(x, y, cx, cy, rx + 2, ry + 2);
        const dBot = ellipseDist(x, y - rimH, cx, cy, rx + 2, ry + 2);
        if (y >= cy && (dBot <= 1.0 && dTop >= 0.85)) {
          const angleNorm = (x - cx) / (rx + 2);
          const v = clamp((y - (cy + Math.sqrt(Math.max(0, 1 - angleNorm * angleNorm)) * ry)) / rimH, 0, 1);
          const isEdge = dBot > 0.94 || Math.abs(v - 0.14) < 0.14 || Math.abs(v - 0.9) < 0.14;
          if (isEdge) {
            setPx(x, y, 2);
          } else {
            // Shiny brass band with specular reflection ribs
            const spec = Math.abs(angleNorm + 0.38) < 0.18 || Math.abs(angleNorm - 0.55) < 0.08;
            let dens = 5.0 + angleNorm * 4.5 + v * 4.0;
            if (spec) dens = 1.0;
            if (Math.abs(angleNorm - 0.12) < 0.11) dens = 12.5;
            setPx(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          }
        }
      }
    }

    // Thick ink outer edge of top lip
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = ellipseDist(x, y, cx, cy, rx + 2.5, ry + 2.5);
        const dIn = ellipseDist(x, y, cx, cy, rx - 3.0, ry - 2.4);
        if (d <= 1.0 && dIn >= 1.0) {
          if (d > 0.94 || dIn < 1.07) {
            setPx(x, y, 2);
          } else {
            const ang = (x - cx) / rx;
            const sideY = (y - cy) / ry;
            let dens = sideY < 0 ? 7.5 + ang * 4.0 : 3.5 + ang * 5.0;
            if (Math.abs(ang + 0.35) < 0.18 && sideY > 0) dens = 0.0;
            if (Math.abs(ang - 0.25) < 0.10 && sideY < 0) dens = 0.0;
            setPx(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          }
        }
      }
    }

    // Glass plate surface (airy pale halftone + diagonal crisp white sheen)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = ellipseDist(x, y, cx, cy, rx - 3.2, ry - 2.6);
        if (d < 1.0) {
          const u = (x - (cx - rx)) / (rx * 2);
          const v = (y - (cy - ry)) / (ry * 2);
          const diag = u * 0.72 + v * 0.45;
          // Static glass tint subtle gradient
          let dens = (isUpper ? 1.8 : 2.8) + v * 2.1 + u * 1.4;
          // Soft etched reflection lines near far back rim
          if (d > 0.84 && v < 0.55) dens += 2.8;
          // Subtle glass sheen stripes
          const band1 = Math.abs(diag - 0.36);
          const band2 = Math.abs(diag - 0.52);
          if (band1 < 0.055 || band2 < 0.025) dens = 0.0;
          // Animated sweeping white reflection ribbon
          const sweep = Math.abs(diag - sheenPos);
          if (sweep < 0.065) {
            setPx(x, y, 1);
            continue;
          }
          if (sweep < 0.095 && bayer[y & 3][x & 3] > 10) {
            setPx(x, y, 2);
            continue;
          }
          // Hatching whisper inside shaded right portion
          if (u > 0.65 && ((x + y) % 5 === 0) && hash2(x, y) > 0.3) dens += 2.0;
          setPx(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }

    // Crisp front glass bevel gleam
    for (let i = -32; i <= 32; i++) {
      const a = Math.PI * 0.16 + (i + 32) / 64 * Math.PI * 0.68;
      const gx = Math.round(cx + Math.cos(a) * (rx - 4));
      const gy = Math.round(cy + Math.sin(a) * (ry - 3.5));
      if (Math.abs((i + 32) / 64 - sheenPos) < 0.12) {
        setPx(gx, gy, 1);
        setPx(gx, gy - 1, 1);
      }
    }
  }

  function drawBrassRing(cx, cy, rx, ry, startA, endA, thick) {
    const segs = 68;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = startA + (endA - startA) * (i / segs);
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    for (let i = 0; i < segs; i++) {
      disk(pts[i][0], pts[i][1], thick + 1.9, 2);
    }
    for (let i = 0; i < segs; i++) {
      const px = pts[i][0], py = pts[i][1];
      const r = thick;
      const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(size - 1, Math.ceil(px + r));
      const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(size - 1, Math.ceil(py + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - px, dy = y - py;
          if (dx * dx + dy * dy <= r * r) {
            const top = dy < -r * 0.2;
            const bot = dy > r * 0.42;
            if (top) setPx(x, y, 1);
            else if (bot) setPx(x, y, 2);
            else setPx(x, y, bayer[y & 3][x & 3] < 6.5 ? 2 : 1);
          }
        }
      }
    }
  }

  function drawCaster(cx, cy, phase) {
    // Brass fork mount
    for (let y = cy - 11; y <= cy - 2; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const edge = Math.abs(x - cx) >= 3 || y === cy - 11;
        setPx(x, y, edge ? 2 : (x < cx ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1)));
      }
    }
    // Caster wheel outer dark rubber tire
    disk(cx, cy, 7.6, 2);
    // Rotating spokes / inner brass rim
    for (let y = cy - 5; y <= cy + 5; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= 4.6 && d >= 1.7) {
          const ang = Math.atan2(dy, dx) + phase;
          const spoke = Math.abs(Math.sin(ang * 2)) < 0.26;
          setPx(x, y, spoke ? 2 : (dx + dy < 0 ? 1 : (bayer[y & 3][x & 3] < 5 ? 2 : 1)));
        } else if (d < 1.7) {
          setPx(x, y, dx < 0 && dy < 0 ? 1 : 2);
        }
      }
    }
    // Tiny upper tire gleam
    setPx(cx - 4, cy - 5, 1);
    setPx(cx - 3, cy - 5, 1);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(cx + i, cy - 1, 2); setPx(cx + i, cy + 1, 2);
      setPx(cx - 1, cy + i, 2); setPx(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy, 1);
      setPx(cx, cy + i, 1);
    }
    setPx(cx - 1, cy - 1, 1);
    setPx(cx + 1, cy + 1, 1);
    setPx(cx, cy, 1);
  }

  function drawScene(t) {
    buf.fill(0);
    // Subtle rolling shift +-1.8px along x axis over 48 frames
    const shiftX = Math.round(Math.sin((t / 48) * Math.PI * 2) * 2.0);
    const wheelPhase = (t / 48) * Math.PI * 4;
    const sheenPos = ((t % 24) / 24) * 1.45 - 0.15;
    const cx = 78 + shiftX;

    // Back legs behind glass
    brassTube(cx - 36, 40, cx - 36, 120, 2.4, 3.0);
    brassTube(cx + 36, 40, cx + 36, 120, 2.4, 3.5);
    // Back upper rail curved handle
    drawBrassRing(cx, 44, 48, 25, Math.PI, Math.PI * 2, 2.6);
    // Top decorative rail knob posts (back)
    brassTube(cx - 46, 45, cx - 46, 54, 2.6, 1.0);
    brassTube(cx + 46, 45, cx + 46, 54, 2.6, 2.0);

    // Lower casters (back pair tucked slightly higher & smaller)
    drawCaster(cx - 34, 127, wheelPhase);
    drawCaster(cx + 34, 127, wheelPhase);

    // Lower glass tier
    drawGlassTier(cx, 102, 46, 15, 9, sheenPos + 0.18, false);
    // Lower side rails (small guard posts)
    drawBrassRing(cx, 97, 46, 15, Math.PI * 1.04, Math.PI * 1.96, 2.0);

    // Front vertical brass struts connecting lower tier to casters
    brassTube(cx - 45, 48, cx - 45, 118, 2.8, -1.0);
    brassTube(cx + 45, 48, cx + 45, 118, 2.8, 2.0);

    // Upper glass tier
    drawGlassTier(cx, 53, 47, 15.5, 9, sheenPos, true);

    // Upper front protective guard rail dipping nicely along both sides
    drawBrassRing(cx, 44, 47.5, 15.5, Math.PI * 0.08, Math.PI * 0.92, 2.2);

    // Brass decorative collar rings at joints
    for (const [lx, ly] of [[cx - 45, 48], [cx + 45, 48], [cx - 45, 101], [cx + 45, 101]]) {
      disk(lx, ly, 4.4, 2);
      disk(lx - 0.5, ly - 0.5, 2.3, 1);
      setPx(lx + 1, ly + 1, 2);
    }

    // Center curved front push-brace between upper/lower front legs
    brassTube(cx - 45, 107, cx - 45, 125, 2.7, 0.0);
    brassTube(cx + 45, 107, cx + 45, 125, 2.7, 1.5);

    // Front left/right casters (larger, grounded)
    drawCaster(cx - 43, 134, wheelPhase);
    drawCaster(cx + 43, 134, wheelPhase);

    // Crisp rim gleam sparkles on glass edges
    const sp1 = Math.sin((t / 12) * Math.PI * 2);
    if (sp1 > 0.25 && t < 24) drawSparkle(cx - 26, 61, Math.round(2 + 3.5 * sp1));
    const sp2 = Math.sin(((t + 10) / 14) * Math.PI * 2);
    if (sp2 > 0.2 && t >= 14 && t < 38) drawSparkle(cx + 28, 108, Math.round(2 + 3.2 * sp2));
    const sp3 = Math.sin(((t + 4) / 10) * Math.PI * 2);
    if (sp3 > 0.45 && t >= 28) drawSparkle(cx + 12, 25, Math.round(2 + 2.8 * sp3));

    for (let i = 0; i < buf.length; i++) {
      data[i] = buf[i] === 2 ? INK : buf[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
  }

  return function(frame = 0) {
    drawScene(((frame | 0) % 48 + 48) % 48);
    return canvas;
  };
})();
return circular_bar_cart_brass_mono;
},
function(){
const chelsea_elastic_boot_mono = (() => {
  // サイドゴアの黒革チェルシーブーツ　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(px - ax, py - ay);
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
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
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Side-profile boot silhouette facing RIGHT (ankle collar sloped high front to low back)
  const bootUpper = [
    [32, 39], [43, 35], [58, 31], [75, 28], [84, 30],
    [84, 65], [87, 76], [98, 86], [118, 94], [133, 102],
    [138, 111], [137, 119], [130, 122], [76, 122], [62, 121],
    [27, 121], [21, 113], [21, 98], [24, 80], [29, 57]
  ];

  // U-shaped elastic side gore panel
  const gorePoly = [
    [39, 37], [67, 30], [71, 55], [70, 73],
    [62, 84], [52, 86], [42, 82], [37, 69], [37, 51]
  ];

  // Heavy sole + stacked heel
  const solePoly = [
    [21, 120], [137, 120], [138, 127], [134, 132],
    [80, 132], [74, 129], [60, 129], [58, 135],
    [23, 135], [21, 129]
  ];

  // Collar mouth inner shadow ellipse-ish polygon
  const collarTop = [
    [34, 39], [54, 31], [83, 29], [77, 37], [54, 41], [37, 44]
  ];

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dSole = polyDist(x, y, solePoly);
      const dBoot = polyDist(x, y, bootUpper);

      // Draw sole first (base underneath)
      if (dSole >= 0) {
        if (dSole < 2.6) {
          base[idx] = 2;
        } else {
          // Stacked rubber heel & lug tread
          const isHeel = x < 60;
          let dens = isHeel ? 12.8 : 11.4;
          if (y === 121 || y === 122) dens = 2.0; // crisp welt stitch line
          if (y === 123 && x % 4 < 2) dens = 14.0; // tiny white/black stitch dashes
          if (isHeel && (y === 126 || y === 128)) dens = 4.5; // leather heel stack stripes
          // Subtle front sole bevel sheen
          if (!isHeel && x > 86 && x < 126 && y === 124) dens = 3.5;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
        continue;
      }

      if (dBoot < 0) continue;

      // Thick clean engraving outline
      if (dBoot < 2.9) {
        base[idx] = 2;
        continue;
      }

      // Collar opening interior
      const dCollar = polyDist(x, y, collarTop);
      if (dCollar > 0) {
        if (dCollar < 1.8) base[idx] = 2;
        else {
          const hatch = ((x - y) & 3) === 0;
          base[idx] = (y < 38 || hatch) ? 2 : 1;
        }
        continue;
      }

      // Elastic ribbed side gore panel
      const dGore = polyDist(x, y, gorePoly);
      if (dGore > 0) {
        if (dGore < 2.1) {
          base[idx] = 2;
        } else {
          // Vertical crisp elastic ribs over airy mid-light halftone
          const rib = Math.abs((x - 39) % 4);
          let dens = rib === 0 ? 14.0 : rib === 1 ? 8.5 : rib === 2 ? 3.2 : 5.0;
          // Top/bottom shadow tucked inside stitching
          if (y < 43 || y > 78) dens += 2.2;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
        continue;
      }

      // Glossy black leather body: high-contrast woodcut shading with bold crisp white sheen ribbons!
      const nx = clamp((x - 23) / 113, 0, 1);
      const ny = clamp((y - 32) / 90, 0, 1);
      let dens = 12.6 + ny * 2.2;

      // Subtle heel counter curved stitch seam
      const dHeelSeam = Math.hypot((x - 20) * 1.1, (y - 122) * 0.85);
      if (Math.abs(dHeelSeam - 41) < 1.0 && x > 28 && x < 63 && y > 82) dens = 1.0;

      // Diagonal vamp crease shadow & sunlit highlight ridge
      const dVamp = distSeg(x, y, 76, 40, 82, 72);
      if (dVamp < 6.0 && y > 38 && y < 78) {
        dens = dVamp < 2.3 ? 1.0 : dVamp < 3.9 ? 4.0 : 12.0;
      }

      // Glossy curved toe-box highlight ribbon
      const dToeGloss = Math.abs(Math.hypot((x - 102) * 0.72, (y - 118) * 1.15) - 24);
      if (dToeGloss < 3.4 && x > 92 && x < 130 && y < 109) {
        dens = dToeGloss < 1.7 ? 0.0 : 3.2;
      }
      // Broad bright sheen across top of vamp descending toward toe
      const dSlope = distSeg(x, y, 81, 79, 121, 98);
      if (dSlope < 4.5 && x > 80 && x < 126) {
        dens = dSlope < 2.2 ? 0.2 : 4.2;
      }

      // Soft lower heel gloss streak
      const dHeelGloss = distSeg(x, y, 30, 85, 34, 110);
      if (dHeelGloss < 2.8) dens = 2.0;

      // Diagonal engraved hatching modulation in dark zones so it breathes like woodcut leather
      if (dens >= 11.5) {
        if ((x + y) % 6 === 0 && ny < 0.75) dens -= 3.5;
        if ((x - y + 200) % 9 === 0 && nx > 0.35 && ny > 0.55) dens -= 4.0;
      }

      // Ankle shaft subtle light edge behind elastic gore
      if (x > 29 && x < 36 && y > 46 && y < 78) dens = 4.2;

      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }

  function drawPullTab(buf, wag) {
    // Fabric pull-tab loop protruding from back heel collar
    const ax = 36, ay = 39;
    const tipX = 27 + wag * 3.5;
    const tipY = 21 + Math.abs(wag) * 1.4;
    const bx = 42, by = 37;
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const u = 1 - s;
      const px = u * u * ax + 2 * u * s * (tipX - 5) + s * s * bx;
      const py = u * u * ay + 2 * u * s * tipY + s * s * by;
      pts.push([px, py]);
    }
    // Thick ink halo loop
    for (const [px, py] of pts) {
      for (let j = -4; j <= 4; j++) {
        for (let i = -4; i <= 4; i++) {
          if (i * i + j * j <= 16) setPx(buf, px + i, py + j, 2);
        }
      }
    }
    // Bright crisp woven strap interior
    for (let idx = 1; idx < pts.length - 1; idx++) {
      const [px, py] = pts[idx];
      const v = (idx % 3 === 0) ? 2 : 1;
      setPx(buf, px, py, v);
      setPx(buf, px - 1, py, 1);
    }
  }

  function drawSparkle(buf, cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, cx + i, cy - 1, 2); setPx(buf, cx + i, cy + 1, 2);
      setPx(buf, cx - 1, cy + i, 2); setPx(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPx(buf, cx + i, cy, 1);
      setPx(buf, cx, cy + i, 1);
    }
    setPx(buf, cx - 1, cy - 1, 1);
    setPx(buf, cx + 1, cy + 1, 1);
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const bounce = Math.round(Math.sin((t / 24) * Math.PI * 2) * 1.0);
    work.fill(0);

    // Draw shifted boot body
    for (let y = 0; y < size; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= size) continue;
      const dstRow = y * size, srcRow = sy * size;
      for (let x = 0; x < size; x++) {
        work[dstRow + x] = base[srcRow + x];
      }
    }

    // Playful wiggling pull-tab loop at back collar
    const wag = Math.sin((t / 24) * Math.PI * 2) * 0.9 + Math.sin((t / 12) * Math.PI * 2) * 0.4;
    drawPullTab(work, wag);

    // Animated diagonal white leather gleam across toe box
    const sweep = ((t % 36) / 36);
    if (sweep < 0.72) {
      const sx = 92 + sweep / 0.72 * 44;
      for (let y = 89 + bounce; y <= 118 + bounce; y++) {
        for (let x = Math.floor(sx - 12); x <= Math.ceil(sx + 6); x++) {
          const dLine = Math.abs((x - sx) + (y - (104 + bounce)) * 0.62);
          if (dLine < 2.2 && work[y * size + x] !== 0) {
            // Keep outer ink border intact
            if (x > 26 && x < 133 && y > 90 && y < 119) work[y * size + x] = 1;
          }
        }
      }
    }

    // Crisp twinkling glints on toe & vamp
    const p1 = Math.sin((t / 16) * Math.PI * 2);
    if (p1 > 0.2 && t < 24) drawSparkle(work, 121, 99 + bounce, Math.round(2 + 4 * p1));
    const p2 = Math.sin(((t + 6) / 14) * Math.PI * 2);
    if (p2 > 0.35 && t >= 18) drawSparkle(work, 96, 86 + bounce, Math.round(2 + 3 * p2));

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chelsea_elastic_boot_mono;
},
function(){
const african_mbira_gourd_mono = (() => {
  // ひょうたん共鳴器付きの親指楽器　12fps・29コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const base = new Uint8Array(size * size);
  const gCx = 78, gCy = 84, gRx = 58, gRy = 55;

  // Draw gourd bowl + wood soundboard + cross bridge + decorative buzzers (without animated tines)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;

      // Top hanging eyelet tab
      const dTab = Math.hypot((x - 78) / 14, (y - 25) / 10);
      const dTabHole = Math.hypot((x - 78) / 5.5, (y - 23) / 3.5);
      if (dTab <= 1.0 && dTabHole >= 1.0 && y < 33) {
        base[idx] = (dTab > 0.78 || dTabHole < 1.35) ? 2 : 1;
        continue;
      }

      // Main spherical gourd body
      const gx = (x - gCx) / gRx;
      const gy = (y - gCy) / gRy;
      const gd = Math.hypot(gx, gy);
      if (gd > 1.0) continue;

      if (gd > 0.945) {
        base[idx] = 2;
        continue;
      }

      // Inner wooden soundboard recess (rounded arch / trapezoid inside gourd)
      const boardRx = 45, boardRy = 42;
      const bx = (x - 78) / boardRx;
      const by = (y - 77) / boardRy;
      const bd = Math.hypot(bx, by * 0.98);
      if (bd < 1.0 && y > 44 && y < 116) {
        if (bd > 0.92 || y < 47 || y > 113) {
          base[idx] = 2;
          continue;
        }
        // Rich dark woodboard with subtle vertical wood grain lines & central sound shadow
        const grain = Math.sin(x * 0.55 + hash2(x >> 2, y >> 3) * 1.4);
        let dens = 9.5 + by * 2.5 + bx * 2.0;
        if (grain > 0.65) dens += 3.0;
        if (grain < -0.75) dens -= 2.5;
        // Deep hollow cavity behind the row of silver keys
        if (y > 54 && y < 74 && Math.abs(x - 78) < 38) dens = 13.8;
        // Small circular sound hole at lower center
        const dHole = Math.hypot(x - 78, y - 97);
        if (dHole < 10.5) {
          base[idx] = dHole > 8.6 ? 1 : 2;
          continue;
        }
        // Cross wooden clamp bar holding keys (y=50..60)
        if (y >= 49 && y <= 59 && Math.abs(x - 78) <= 37) {
          if (y === 49 || y === 50 || y === 58 || y === 59 || Math.abs(x - 78) >= 35) {
            base[idx] = 2;
          } else if (y === 52 || y === 53) {
            base[idx] = 1;
          } else {
            base[idx] = bayer[y & 3][x & 3] < 7 ? 2 : 1;
          }
          continue;
        }
        // Decorative brass bead / bottle-cap triangles near lower corners of board
        for (const [ox, oy] of [[52, 102], [104, 102]]) {
          const dx = x - ox, dy = y - oy;
          if (dy >= -5 && dy <= 5 && Math.abs(dx) <= (dy + 6) * 0.62) {
            base[idx] = (dy === 5 || Math.abs(dx) >= (dy + 6) * 0.62 - 1.5) ? 2 : (dx < 0 ? 1 : (bayer[y & 3][x & 3] < 5 ? 2 : 1));
          }
        }
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        continue;
      }

      // Outer rounded amber gourd shell — curved woodcut shading wrapping spherically!
      const nz = Math.sqrt(Math.max(0, 1 - gd * gd));
      const light = clamp(-gx * 0.42 - gy * 0.48 + nz * 0.85, 0, 1);
      let dens = (1 - light) * 14.2 + 1.8;
      // Curved latitude engraving stripes following gourd contour
      const arc = Math.sin(gd * 15.0 + gy * 3.0);
      if (gd > 0.72 && Math.abs(arc) < 0.22 && light < 0.65) dens += 2.6;
      // Bright glossy upper-left gourd rim sheen
      if (gx < -0.25 && gy < -0.2 && gd > 0.68 && gd < 0.86) dens = 0.2;
      // Warm bottom shadow curve
      if (gy > 0.55) dens += (gy - 0.55) * 6.5;
      // Lower crisp reflected rim light
      if (gd > 0.86 && gy > 0.35 && gx < 0.25) dens -= 5.0;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // Tiny brass eyelets along top wooden crossbar
  const rivetXs = [48, 60, 72, 84, 96, 108];
  for (const rx of rivetXs) {
    for (let y = 52; y <= 56; y++) {
      for (let x = rx - 2; x <= rx + 2; x++) {
        base[y * size + x] = (x === rx && y === 53) ? 1 : 2;
      }
    }
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }

  function drawTine(buf, topX, len, width, dxTip, gleam) {
    // Radiate gently downward; flex linearly near bottom tip
    const topY = 58;
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const cx = topX + dxTip * s * s;
      const cy = topY + len * s;
      const hw = width * 0.5;
      const x0 = Math.floor(cx - hw - 1.5), x1 = Math.ceil(cx + hw + 1.5);
      const y0 = Math.floor(cy - 1), y1 = Math.ceil(cy + 1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const adx = Math.abs(x - cx);
          if (adx <= hw + 1.4) {
            if (adx > hw - 0.15 || s > 0.96 || s < 0.04) {
              setPx(buf, x, y, 2);
            } else {
              // Bright silver metallic key with dark bevel on right side
              let v = 1;
              if (x - cx > hw * 0.35) v = (bayer[y & 3][x & 3] < 8 ? 2 : 1);
              if (gleam && Math.abs(s - gleam) < 0.12) v = 1;
              setPx(buf, x, y, v);
            }
          }
        }
      }
    }
  }

  function drawRingWave(buf, cx, cy, r) {
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * 0.12 + (i / 15) * Math.PI * 0.76;
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(cy + Math.sin(a) * r);
      setPx(buf, x, y, 2);
      setPx(buf, x, y - 1, 1);
    }
  }

  // Nine silver tines arranged symmetrically like a real mbira (longest in middle)
  const tines = [
    { x: 46, len: 31, w: 4.0 },
    { x: 54, len: 36, w: 4.3 },
    { x: 62, len: 41, w: 4.5 },
    { x: 70, len: 47, w: 4.8 }, // center-left plucked!
    { x: 78, len: 50, w: 5.0 }, // center plucked!
    { x: 86, len: 45, w: 4.8 },
    { x: 94, len: 40, w: 4.5 },
    { x: 102, len: 35, w: 4.3 },
    { x: 110, len: 30, w: 4.0 }
  ];

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 29 + 29) % 29;
    work.set(base);

    // Center two tines vibrate briskly when plucked around t=0..12 and t=14..26
    const vibL = t < 13 ? Math.sin(t * 2.1) * (1 - t / 13) * 4.2 : 0;
    const vibR = (t >= 13 && t < 27) ? Math.sin((t - 13) * 2.1) * (1 - (t - 13) / 14) * 4.2 : 0;

    for (let i = 0; i < tines.length; i++) {
      const k = tines[i];
      let dx = (k.x - 78) * 0.08;
      let gleam = 0;
      if (i === 3 && Math.abs(vibL) > 0.05) { dx += vibL; gleam = 0.2 + (t / 13) * 0.7; }
      if (i === 4 && Math.abs(vibR) > 0.05) { dx += vibR; gleam = 0.2 + ((t - 13) / 14) * 0.7; }
      drawTine(work, k.x, k.len, k.w, dx, gleam);
    }

    // Crisp ringing arc pulses beneath plucked keys
    if (t >= 1 && t < 11) {
      drawRingWave(work, 70, 108, 4 + t * 1.4);
      if (t < 6) {
        const r = Math.min(5, Math.round(2 + Math.sin((t / 6) * Math.PI) * 3.5));
        for (let i = -r - 1; i <= r + 1; i++) {
          setPx(work, 67 + i, 109 - 1, 2); setPx(work, 67 + i, 109 + 1, 2);
          setPx(work, 67 - 1, 109 + i, 2); setPx(work, 67 + 1, 109 + i, 2);
        }
        for (let i = -r; i <= r; i++) {
          setPx(work, 67 + i, 109, 1); setPx(work, 67, 109 + i, 1);
        }
      }
    }
    if (t >= 15 && t < 25) {
      drawRingWave(work, 80, 111, 4 + (t - 15) * 1.4);
      if (t < 20) {
        const r = Math.min(5, Math.round(2 + Math.sin(((t - 15) / 5) * Math.PI) * 3.5));
        for (let i = -r - 1; i <= r + 1; i++) {
          setPx(work, 83 + i, 112 - 1, 2); setPx(work, 83 + i, 112 + 1, 2);
          setPx(work, 83 - 1, 112 + i, 2); setPx(work, 83 + 1, 112 + i, 2);
        }
        for (let i = -r; i <= r; i++) {
          setPx(work, 83 + i, 112, 1); setPx(work, 83, 112 + i, 1);
        }
      }
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return african_mbira_gourd_mono;
},
function(){
const traditional_soy_brewery_mono = (() => {
  // 大きな木桶が覗く黒壁の醤油蔵　12fps・46コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const base = new Uint8Array(size * size);

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;

      // Upper main roof ridge cap (y=19..27, x=30..126)
      if (y >= 19 && y <= 27 && x >= 30 && x <= 126) {
        if (y <= 21 || y >= 26 || x <= 32 || x >= 124) base[idx] = 2;
        else if (y === 22) base[idx] = 1;
        else base[idx] = (x % 8 < 2) ? 1 : (bayer[y & 3][x & 3] < 10 ? 2 : 1);
        continue;
      }

      // Main sloping kawara tile roof trapezoid (y=27..59)
      if (y > 27 && y <= 59) {
        const t = (y - 27) / 32;
        const left = 29 - t * 14;
        const right = 127 + t * 14;
        if (x >= left && x <= right) {
          if (x < left + 2.8 || x > right - 2.8 || y >= 57) {
            base[idx] = 2;
            continue;
          }
          // Round eaves tile ends along bottom row
          if (y >= 51) {
            const tilePhase = ((x - 16) % 10 + 10) % 10;
            const dEnd = Math.hypot(tilePhase - 5, y - 55);
            if (dEnd <= 4.0) base[idx] = dEnd > 2.6 ? 2 : 1;
            else base[idx] = 2;
            continue;
          }
          // Sloped radial tile flutes converging gently toward ridge
          const relX = (x - 78) / (1 + t * 0.25);
          const flute = ((relX + 80) % 10 + 10) % 10;
          let dens = flute < 2.2 ? 14.5 : flute < 4.5 ? 2.5 : flute < 7.5 ? 8.0 : 12.0;
          // Horizontal tile overlap lines
          if ((y - 27) % 10 === 0) dens = 15.0;
          if ((y - 27) % 10 === 1) dens = 2.0;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
      }

      // Main kura building facade (y=59..136, x=26..130)
      if (y >= 59 && y <= 136 && x >= 26 && x <= 130) {
        // Outer building outline
        if (x <= 28 || x >= 128 || y >= 134) {
          base[idx] = 2;
          continue;
        }

        // Eave drop shadow right under roof
        if (y <= 63) {
          base[idx] = bayer[y & 3][x & 3] < (y <= 61 ? 14 : 9) ? 2 : 1;
          continue;
        }

        // Stone plinth foundation base (y=121..134)
        if (y >= 121) {
          if (y <= 123) { base[idx] = 2; continue; }
          const blockX = (x - 28) % 18;
          if (blockX === 0 || (y === 128 && x > 44 && x < 112)) base[idx] = 2;
          else if (x >= 50 && x <= 106) {
            // Threshold stone step in doorway
            base[idx] = y < 127 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          } else {
            base[idx] = bayer[y & 3][x & 3] < (y > 129 ? 5.5 : 2.5) ? 2 : 1;
          }
          continue;
        }

        // Central doorway opening showing giant wooden soy vat (kioke) inside! (x=51..105, y=72..121)
        if (x >= 51 && x <= 105 && y >= 72 && y <= 121) {
          // Heavy timber door frame
          if (x <= 54 || x >= 102 || y <= 75) {
            base[idx] = (x === 54 || x === 102 || y === 75) ? 2 : (bayer[y & 3][x & 3] < 11 ? 2 : 1);
            continue;
          }
          // Giant round wooden vat visible inside doorway
          if (y >= 92 && x >= 59 && x <= 97) {
            if (x === 59 || x === 97 || y === 92) { base[idx] = 2; continue; }
            // Curved perspective vertical staves
            const nx = (x - 78) / 19;
            const stave = Math.sin(nx * Math.PI * 5.0);
            let dens = 5.5 + nx * nx * 4.5 + (y - 92) * 0.08;
            if (Math.abs(stave) > 0.90) dens = 14.5;
            // Two horizontal braided bamboo hoops binding the vat
            if ((y >= 100 && y <= 103) || (y >= 111 && y <= 114)) {
              base[idx] = (y === 100 || y === 103 || y === 111 || y === 114) ? 2 : (x % 4 < 2 ? 1 : 2);
              continue;
            }
            base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          } else {
            // Deep shadowy brewery interior above/beside vat
            const hatch = ((x + y) % 4 === 0);
            base[idx] = (y < 86 || hatch) ? 2 : (bayer[y & 3][x & 3] < 12 ? 2 : 1);
          }
          continue;
        }

        // Upper white plaster lintel & gable frieze above doorway (y=63..73)
        if (y < 73) {
          if (y === 72) { base[idx] = 2; continue; }
          base[idx] = bayer[y & 3][x & 3] < (hash2(x, y) > 0.85 ? 2.5 : 0.4) ? 2 : 1;
          continue;
        }

        // White plaster corner pillars (outer thick walls: x=29..43 and x=113..127)
        if (x <= 43 || x >= 113) {
          if (x === 43 || x === 113) { base[idx] = 2; continue; }
          // Small barred louver plaques inset in the white plaster walls
          const inLeft = x >= 33 && x <= 39 && y >= 78 && y <= 98;
          const inRight = x >= 117 && x <= 123 && y >= 78 && y <= 98;
          if (inLeft || inRight) {
            const lx = inLeft ? x - 33 : x - 117;
            if (lx === 0 || lx === 6 || y === 78 || y === 98 || y % 4 === 0) base[idx] = 2;
            else base[idx] = 1;
            continue;
          }
          // Clean snowy white plaster with subtle stipple corners
          const nearEdge = (x < 32 || x > 124 || y > 116);
          base[idx] = bayer[y & 3][x & 3] < (nearEdge ? 2.4 : 0.3) ? 2 : 1;
          continue;
        }

        // Charred-cedar black plank side walls (yakisugi: x=44..50 and x=106..112)
        const plankEdge = (x % 3 === 0);
        base[idx] = plankEdge ? 2 : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1);
      }

      // Flanking decorative white-plaster hip-roof eaves sticking slightly past wall corners
      if (y >= 59 && y <= 67 && ((x >= 18 && x < 26) || (x > 130 && x <= 138))) {
        if (y === 59 || y === 67 || x === 18 || x === 138) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < 7 ? 2 : 1;
      }

      // Vertical hanging white signboard plaque on left pillar? Keep silhouette super clean like 16bit!
    }
  }

  // Add subtle traditional roof ridge finial ornaments (onigawara) on left & right ends
  for (const fx of [28, 128]) {
    for (let y = 17; y <= 28; y++) {
      for (let x = fx - 3; x <= fx + 3; x++) {
        const edge = Math.abs(x - fx) === 3 || y === 17 || y === 28;
        base[y * size + x] = edge ? 2 : (y < 21 ? 1 : (bayer[y & 3][x & 3] < 9 ? 2 : 1));
      }
    }
  }

  function drawNoren(buf, t) {
    // Three-panel swinging crimson noren curtain across doorway top (y=75..98, x=55..101)
    const panels = [
      { x0: 55, x1: 69, phase: 0.0, crest: false },
      { x0: 71, x1: 85, phase: 0.55, crest: true },
      { x0: 87, x1: 101, phase: 1.1, crest: false }
    ];
    for (const p of panels) {
      const midX = (p.x0 + p.x1) * 0.5;
      const sway = Math.sin((t / 46) * Math.PI * 2 + p.phase) * 3.0;
      const lift = Math.abs(sway) * 0.45;
      const botY = Math.round(97 - lift);
      for (let y = 75; y <= botY; y++) {
        const v = (y - 75) / 22;
        const dx = sway * v * v;
        const lx = Math.round(p.x0 + dx);
        const rx = Math.round(p.x1 + dx);
        for (let x = lx; x <= rx; x++) {
          const isBorder = x === lx || x === rx || y === 75 || y === botY;
          if (isBorder) {
            setPx(buf, x, y, 2);
            continue;
          }
          // Subtle fold highlight & mid-dark cloth engraving
          const fold = Math.sin((x - midX - dx) * 0.45);
          let dens = 8.6 + fold * 2.8 + v * 2.0;
          // Crisp white shop emblem (kanji ring/mark) on center panel, horizontal bars on sides
          const localX = x - (midX + dx);
          const localY = y - 86;
          if (p.crest) {
            const dRing = Math.hypot(localX, localY);
            if (dRing < 4.5 && dRing > 2.2) dens = 0.0;
          } else {
            if (Math.abs(localY + 1) <= 1.2 && Math.abs(localX) <= 3.6) dens = 0.0;
          }
          setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
    // Horizontal noren bamboo hanging rod
    for (let x = 52; x <= 104; x++) {
      setPx(buf, x, 73, 2);
      setPx(buf, x, 74, 1);
      setPx(buf, x, 75, 2);
    }
  }

  function drawBreezeWisp(buf, x, y, len) {
    for (let i = 0; i < len; i++) {
      const px = Math.round(x + i);
      const py = Math.round(y + Math.sin(i * 0.4) * 1.3);
      setPx(buf, px, py - 1, 2);
      setPx(buf, px, py, 1);
    }
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 46 + 46) % 46;
    work.set(base);

    // Gently billowing three-panel noren curtain
    drawNoren(work, t);

    // Subtle floating aroma/breeze streaks past doorway
    const b1 = (t / 46) * 52;
    if (b1 < 34) drawBreezeWisp(work, 46 + b1, 108 - Math.sin(b1 * 0.12) * 3, 7);
    const b2 = ((t + 23) % 46) / 46 * 48;
    if (b2 < 32) drawBreezeWisp(work, 50 + b2, 92 + Math.cos(b2 * 0.14) * 2, 6);

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return traditional_soy_brewery_mono;
},
function(){
const spring_petal_stone_step_mono = (() => {
  // 花びらが積もる古い苔石段　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  const base = new Uint8Array(size * size);

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }

  function drawSlab(topPts, frontPts, sidePts) {
    const minX = 12, maxX = 144, minY = 38, maxY = 142;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const wob = (hash2(x >> 2, y >> 2) - 0.5) * 1.1;
        // Right shaded side wall
        const dSide = polyDist(x, y, sidePts) + wob * 0.4;
        if (dSide >= 0) {
          if (dSide < 2.6) setPx(base, x, y, 2);
          else {
            const hatch = ((x + y) % 4 === 0);
            const dens = hatch ? 13.5 : 10.5;
            setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          }
          continue;
        }
        // Vertical stone riser face
        const dFront = polyDist(x, y, frontPts) + wob * 0.4;
        if (dFront >= 0) {
          if (dFront < 2.6) setPx(base, x, y, 2);
          else {
            const block = hash2(Math.floor(x / 5), Math.floor(y / 3));
            let dens = 7.8 + (y - frontPts[0][1]) * 0.14;
            if (block > 0.85) dens += 3.0;
            if (block < 0.15) dens -= 2.5;
            setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          }
          continue;
        }
        // Smooth worn top tread (airy light halftone!)
        const dTop = polyDist(x, y, topPts) + wob * 0.35;
        if (dTop >= 0) {
          if (dTop < 2.5) setPx(base, x, y, 2);
          else {
            const grain = hash2(Math.floor(x / 3), Math.floor(y / 3));
            let dens = 2.0;
            if (grain > 0.88) dens += 3.2;
            if (dTop < 5.0 && y > topPts[2][1] - 4) dens = 0.0; // worn front bevel highlight
            // Subtle worn crack line
            const crack = Math.abs(Math.sin(x * 0.12 + y * 0.17));
            if (crack < 0.025 && grain > 0.5) dens += 6.5;
            setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          }
        }
      }
    }
  }

  // Three stepped slabs from top-back to bottom-front (matching 16bit facing & right side depth!)
  drawSlab(
    [[34, 56], [128, 56], [122, 74], [24, 74]],
    [[24, 74], [122, 74], [122, 92], [24, 92]],
    [[122, 74], [128, 56], [128, 76], [122, 92]]
  );
  drawSlab(
    [[28, 82], [134, 82], [128, 102], [19, 102]],
    [[19, 102], [128, 102], [128, 118], [19, 118]],
    [[128, 102], [134, 82], [134, 100], [128, 118]]
  );
  drawSlab(
    [[22, 106], [139, 106], [133, 125], [16, 125]],
    [[16, 125], [133, 125], [133, 139], [16, 139]],
    [[133, 125], [139, 106], [139, 122], [133, 139]]
  );

  // Plump engraved moss cushions tucked into step corners
  const mosses = [
    [35, 76, 12, 8],
    [114, 70, 11, 7],
    [32, 101, 14, 9],
    [118, 97, 13, 8],
    [104, 117, 11, 7],
    [40, 121, 12, 8]
  ];
  for (const [cx, cy, rx, ry] of mosses) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const bump = Math.sin(Math.atan2(dy, dx) * 5.0 + cx) * 0.14;
        const d = Math.hypot(dx, dy) + bump;
        if (d <= 1.0) {
          if (d > 0.78) setPx(base, x, y, 2);
          else {
            const clump = hash2(x >> 1, y >> 1);
            let dens = 8.2 + dy * 4.2;
            if (dy < -0.35 && clump > 0.5) dens = 2.0; // crisp sunlit moss tufts
            setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          }
        }
      }
    }
  }

  // Scattered resting sakura petals (bright white with crisp thin dark ink outline!)
  function drawPetal(buf, cx, cy, angle, big) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const rx = big ? 4.2 : 3.2;
    const ry = big ? 2.6 : 2.1;
    for (let j = -6; j <= 6; j++) {
      for (let i = -6; i <= 6; i++) {
        const u = i * ca + j * sa;
        const v = -i * sa + j * ca;
        // Heart-notched sakura petal silhouette
        const notch = Math.max(0, 1 - Math.abs(v) * 1.4) * (u > 0 ? 1.1 : 0);
        const d = Math.hypot((u + notch) / rx, v / ry);
        if (d <= 1.25 && d > 0.85) setPx(buf, cx + i, cy + j, 2);
        else if (d <= 0.85) setPx(buf, cx + i, cy + j, 1);
      }
    }
  }

  const restingPetals = [
    [48, 63, 0.3, false], [66, 68, -0.4, true], [92, 62, 0.9, false], [108, 65, -0.8, false],
    [45, 92, 0.5, true], [63, 88, -0.3, false], [84, 93, 0.1, true], [106, 90, -0.6, false],
    [52, 114, -0.5, false], [74, 117, 0.4, true], [95, 115, 0.8, false], [120, 112, -0.2, false],
    [34, 73, 0.2, false], [116, 68, 0.7, false], [30, 99, -0.5, false],
    [38, 79, -0.2, false], [118, 95, 0.3, false], [43, 120, 0.6, false], [103, 116, -0.4, false]
  ];
  for (const [px, py, a, big] of restingPetals) {
    drawPetal(base, px, py, a, big);
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    work.set(base);

    // 4 fluttering sakura petals rising cleanly on spring breeze up toward y=18..56
    const phase = t / 48;
    const gusts = [
      { startX: 62, startY: 58, amp: 14, driftX: 18, height: 39, off: 0.0, big: true },
      { startX: 88, startY: 56, amp: 12, driftX: 14, height: 36, off: 0.26, big: true },
      { startX: 48, startY: 64, amp: 11, driftX: 22, height: 42, off: 0.52, big: false },
      { startX: 104, startY: 62, amp: 10, driftX: -14, height: 38, off: 0.76, big: true }
    ];
    for (const g of gusts) {
      const p = (phase + g.off) % 1;
      const py = g.startY - p * g.height;
      const px = g.startX + p * g.driftX + Math.sin(p * Math.PI * 2 * 2) * g.amp;
      if (py >= 18 && px >= 16 && px <= 140) {
        drawPetal(work, px, py, p * Math.PI * 4, g.big);
      }
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spring_petal_stone_step_mono;
},
function(){
const heat_conduction_wax_rod_mono = (() => {
  // 熱が伝わる銅棒とろう玉実験　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const base = new Uint8Array(size * size);
  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function fillRect(buf, x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const v = fn(x, y);
        if (v) setPx(buf, x, y, v);
      }
    }
  }

  // --- Static base: spirit lamp glass body + iron stand + clamp collar ---
  // Alcohol lamp base (left: cx=31, y=94..131)
  for (let y = 93; y <= 132; y++) {
    const t = (y - 93) / 39;
    const hw = Math.round(9 + Math.pow(t, 0.58) * 10);
    for (let x = 31 - hw; x <= 31 + hw; x++) {
      const edge = Math.abs(x - 31) >= hw - 2 || y <= 95 || y >= 130;
      if (edge) { setPx(base, x, y, 2); continue; }
      // Fuel level inside lamp
      if (y >= 111) {
        let dens = 4.2 + ((x - 31) / hw) * 3.0 + (y > 125 ? 2.5 : 0);
        if (y === 111 || y === 112) dens = 12.5; // crisp liquid surface meniscus
        if (x < 25) dens = 0.2; // crisp glass reflection left
        setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      } else {
        // Airy glass upper shoulder
        const gloss = Math.abs(x - 24) < 3;
        setPx(base, x, y, gloss ? 1 : (bayer[y & 3][x & 3] < (x > 36 ? 3.2 : 0.6) ? 2 : 1));
      }
    }
  }
  // Lamp neck & metal wick collar (y=83..94)
  fillRect(base, 25, 83, 37, 94, (x, y) => {
    if (x <= 26 || x >= 36 || y <= 84 || y >= 93) return 2;
    return x < 29 ? 1 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1);
  });
  // Lamp base rubber mat foot
  fillRect(base, 14, 129, 48, 134, (x, y) => (y === 129 || y === 134 || x <= 15 || x >= 47 ? 2 : (bayer[y & 3][x & 3] < 12 ? 2 : 1)));

  // Iron laboratory stand (right: pole at x=126..134, base foot x=104..141)
  fillRect(base, 125, 36, 134, 124, (x, y) => {
    if (x <= 126 || x >= 133 || y <= 37) return 2;
    if (x === 128) return 1; // shiny vertical metal rod highlight
    return bayer[y & 3][x & 3] < (x >= 131 ? 13 : 9.5) ? 2 : 1;
  });
  // Decorative stand cap knob
  fillRect(base, 123, 33, 136, 38, (x, y) => (x <= 124 || x >= 135 || y <= 34 || y >= 37 ? 2 : (x < 128 ? 1 : 2)));
  // Heavy iron stand stepped base plate
  fillRect(base, 102, 121, 141, 133, (x, y) => {
    if (x <= 104 || x >= 139 || y <= 122 || y >= 131) return 2;
    if (y === 124) return 1;
    return bayer[y & 3][x & 3] < (y > 128 ? 12.8 : 9.0) ? 2 : 1;
  });
  // Side wing clamp gripping right end of copper rod
  fillRect(base, 117, 50, 136, 70, (x, y) => {
    if (x <= 118 || x >= 135 || y <= 51 || y >= 69) return 2;
    if (y === 53 || x === 120) return 1;
    // Screw bolt detail
    if (Math.hypot(x - 130, y - 60) < 3.6) return Math.hypot(x - 130, y - 60) < 1.8 ? 1 : 2;
    return bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
  });

  function drawCopperRod(buf, heatPos) {
    // Horizontal copper rod from x=19 to x=119, y=55..65
    for (let y = 54; y <= 66; y++) {
      for (let x = 18; x <= 119; x++) {
        // Rounded left cap
        if (x < 22) {
          const d = Math.hypot(x - 22, y - 60);
          if (d > 6.2) continue;
          if (d > 4.2) { setPx(buf, x, y, 2); continue; }
        }
        if (y <= 55 || y >= 65 || x === 18) { setPx(buf, x, y, 2); continue; }
        const ny = (y - 60) / 4.5; // -1 top, +1 bottom
        let dens = 5.2 + ny * 4.5;
        if (y === 57 || y === 58) dens = 0.5; // bright specular metal cylinder stripe
        // Heat pulse traveling left -> right across rod!
        const distHeat = (x - 22) / 96 - heatPos;
        if (distHeat <= 0.08 && distHeat >= -0.35) {
          const glow = 1 - Math.abs(distHeat + 0.06) / 0.28;
          if (glow > 0.2) {
            // Alternating crisp woodcut spark bands showing heat radiating rightward
            const band = ((x - Math.round(heatPos * 40)) & 3) === 0;
            dens = band ? 13.0 : (y < 62 ? 0.0 : 4.0);
          }
        }
        // Dark crisp bottom edge shadow
        if (y === 64) dens = 13.5;
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  function drawFlame(buf, t) {
    const sway = Math.sin((t / 12) * Math.PI * 2) * 2.4;
    const stretch = Math.cos((t / 8) * Math.PI * 2) * 2.8;
    const baseY = 83;
    const topY = 53 + stretch;
    for (let y = Math.floor(topY - 2); y <= baseY + 1; y++) {
      const h = clamp((baseY - y) / (baseY - topY), 0, 1);
      // Classic sharp roaring teardrop flame silhouette with wider belly & licking tip
      const tongue = Math.sin(h * Math.PI * 3.0 + t * 0.55) * 1.1 * h;
      const hw = Math.sin(Math.pow(h, 0.58) * Math.PI) * 10.5 + (1 - h) * 3.5;
      const cx = 31 + sway * h * h + tongue;
      for (let x = Math.floor(cx - hw - 3); x <= Math.ceil(cx + hw + 3); x++) {
        const d = Math.abs(x - cx);
        if (d <= hw + 2.2) {
          if (d > hw - 0.2) setPx(buf, x, y, 2); // bold woodcut flame border
          else if (d < hw * 0.48 && h < 0.72) setPx(buf, x, y, 1); // blazing white core
          else setPx(buf, x, y, bayer[y & 3][x & 3] < (h * 9 + 4.5) ? 2 : 1); // crisp hatched halo
        }
      }
    }
    // Crisp dark wick tip inside white base core
    setPx(buf, 31, 82, 2);
    setPx(buf, 31, 81, 2);
    setPx(buf, 30, 82, 2);
    // Tiny radiating heat ticks around left heated copper rod tip
    for (const [rx, ry] of [[14, 52], [13, 60], [15, 68], [22, 46], [30, 44], [38, 46]]) {
      const pulse = ((t >> 2) & 1) ? 1 : 0;
      setPx(buf, rx - pulse, ry - pulse, 2);
      setPx(buf, rx, ry, 2);
    }
  }

  function drawWaxBall(buf, cx, sway, dropY, melting) {
    const r = 6.2;
    const anchorY = 66;
    const by = anchorY + 6 + dropY;
    const bx = cx + sway;
    // Wax neck connecting rod to ball (stretches thinner when softening!)
    const neckHalf = melting ? 1.5 : 2.8;
    for (let y = anchorY; y <= by; y++) {
      const f = (y - anchorY) / Math.max(1, by - anchorY);
      const mx = cx + sway * f;
      for (let x = Math.floor(mx - neckHalf - 1.5); x <= Math.ceil(mx + neckHalf + 1.5); x++) {
        const adx = Math.abs(x - mx);
        if (adx <= neckHalf + 1.2) setPx(buf, x, y, adx > neckHalf - 0.1 ? 2 : 1);
      }
    }
    // Rounded white wax drop with dark ink border & bottom crescent shade
    for (let y = Math.floor(by - r - 2); y <= Math.ceil(by + r + 2); y++) {
      for (let x = Math.floor(bx - r - 2); x <= Math.ceil(bx + r + 2); x++) {
        const d = Math.hypot(x - bx, (y - by) * (melting ? 0.9 : 1.0));
        if (d <= r + 1.6) {
          if (d > r - 0.35) setPx(buf, x, y, 2);
          else {
            const shade = ((y - by) > 2.2 || (x - bx) > 2.6);
            setPx(buf, x, y, shade && bayer[y & 3][x & 3] < 5.5 ? 2 : 1);
          }
        }
      }
    }
  }

  function drawSpark(buf, cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      setPx(buf, cx + i, cy, 2);
      setPx(buf, cx, cy + i, 2);
    }
    setPx(buf, cx, cy, 1);
  }

  const waxXs = [51, 69, 87, 105];
  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    work.set(base);

    const heatPos = (t / 48) * 1.35; // pulse sweeps left -> right cleanly
    drawFlame(work, t);
    drawCopperRod(work, heatPos);

    // 4 wax balls wobble & sag in left-to-right conduction sequence
    for (let i = 0; i < waxXs.length; i++) {
      const lag = i * 8;
      const dt = (t - lag + 48) % 48;
      let sway = 0, dropY = 0, melting = false;
      if (dt < 20) {
        const p = dt / 20;
        melting = true;
        sway = Math.sin(p * Math.PI * 4) * (1 - p) * 2.5;
        dropY = Math.sin(p * Math.PI) * 10.5;
      }
      drawWaxBall(work, waxXs[i], sway, dropY, melting);
    }

    // Rising heat wisps above left heated end of rod
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      const wy = 49 - p * 18;
      const wx = 26 + k * 11 + Math.sin(p * Math.PI * 4 + k) * 3.0;
      if (p < 0.78 && wy > 28) drawSpark(work, wx, wy, p < 0.4 ? 2 : 1);
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return heat_conduction_wax_rod_mono;
},
function(){
const street_chestnut_roaster_mono = (() => {
  // 焼き栗鍋を混ぜる冬の屋台おじさん　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function disk(buf, cx, cy, r, v) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) setPx(buf, x, y, v);
      }
    }
  }

  // Static wooden counter base underneath vendor & iron pan
  const counterBase = new Uint8Array(size * size);
  for (let y = 113; y <= 137; y++) {
    for (let x = 19; x <= 116; x++) {
      const edge = x <= 21 || x >= 114 || y <= 115 || y >= 135;
      if (edge) { setPx(counterBase, x, y, 2); continue; }
      const isTopLip = y <= 122;
      if (y === 122) { setPx(counterBase, x, y, 2); continue; }
      const grain = Math.sin(y * 1.1 + Math.sin(x * 0.08) * 1.8);
      let dens = isTopLip ? 3.2 : 6.4;
      if (grain > 0.72) dens += 3.5;
      if (x % 32 === 0 && !isTopLip) dens = 14.5; // plank seam
      setPx(counterBase, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  function drawVendorUpper(buf, bobY) {
    const cyOff = bobY;
    // Winter wool coat torso (x=25..86, y=73..115)
    for (let y = 73 + cyOff; y <= 115; y++) {
      const t = (y - (73 + cyOff)) / 42;
      const lx = Math.round(28 - t * 3);
      const rx = Math.round(78 + t * 8);
      for (let x = lx; x <= rx; x++) {
        const edge = x <= lx + 2 || x >= rx - 2 || y === 73 + cyOff;
        if (edge) { setPx(buf, x, y, 2); continue; }
        // Coat fabric diagonal twill engraving
        let dens = 10.6 + ((x + y) % 5 === 0 ? 3.2 : 0);
        if (x < lx + 7 && y < 100) dens = 5.5; // shoulder light edge
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // Thick cozy winter scarf wrapped around neck (y=60..82, x=28..83)
    for (let y = 59 + cyOff; y <= 76 + cyOff; y++) {
      for (let x = 27; x <= 79; x++) {
        const d = Math.hypot((x - 53) / 27, (y - (67 + cyOff)) / 9);
        if (d > 1.0) continue;
        if (d > 0.80) { setPx(buf, x, y, 2); continue; }
        // Crisp knitted plaid / striped scarf pattern
        const stripe = ((x + y) % 7 < 3);
        const dens = stripe ? 9.5 : 3.2;
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Dangling front scarf tail
    for (let y = 70 + cyOff; y <= 98 + cyOff; y++) {
      for (let x = 31; x <= 44; x++) {
        const edge = x <= 32 || x >= 43 || y === 98 + cyOff;
        if (edge) { setPx(buf, x, y, 2); continue; }
        const stripe = (y % 6 < 3);
        setPx(buf, x, y, bayer[y & 3][x & 3] < (stripe ? 10.0 : 2.8) ? 2 : 1);
      }
    }

    // Friendly round face (cx=53, cy=48+bobY)
    for (let y = 32 + cyOff; y <= 63 + cyOff; y++) {
      for (let x = 35; x <= 72; x++) {
        const d = Math.hypot((x - 53.5) / 17.5, (y - (47 + cyOff)) / 15.5);
        if (d > 1.0) continue;
        if (d > 0.85) { setPx(buf, x, y, 2); continue; }
        // Clean paper-white face with subtle warm cheek stipple
        const cL = Math.hypot(x - 42, y - (52 + cyOff)) < 4.5;
        const cR = Math.hypot(x - 65, y - (52 + cyOff)) < 4.5;
        let dens = (cL || cR) ? 3.5 : 0.0;
        if (y > 57 + cyOff) dens = 2.0; // soft jaw shadow
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Side hair / ear
    disk(buf, 35, 48 + cyOff, 4.2, 2);
    disk(buf, 35.5, 48 + cyOff, 2.0, 1);

    // Cute dot eyes, rosy nose & cheerful mustache/smile
    disk(buf, 47, 46 + cyOff, 2.0, 2);
    disk(buf, 59, 46 + cyOff, 2.0, 2);
    setPx(buf, 47, 45 + cyOff, 1);
    setPx(buf, 59, 45 + cyOff, 1);
    // Nose arc
    setPx(buf, 53, 49 + cyOff, 2); setPx(buf, 54, 49 + cyOff, 2); setPx(buf, 53, 50 + cyOff, 2);
    // Cheerful warm smiling face expression (upturned smile + rosy cheeks!)
    for (let x = 48; x <= 58; x++) {
      const dx = Math.abs(x - 53);
      const my = 56 + cyOff - (dx > 3 ? 1 : 0);
      setPx(buf, x, my, 2);
      if (dx <= 2) setPx(buf, x, my + 1, 2);
    }

    // Classic tweed hunting flat cap (angled slightly right!)
    for (let y = 17 + cyOff; y <= 41 + cyOff; y++) {
      for (let x = 25; x <= 79; x++) {
        const crown = Math.hypot((x - 50) / 23, (y - (30 + cyOff)) / 12.5);
        const brim = Math.hypot((x - 63) / 16, (y - (36 + cyOff)) / 4.8);
        if (crown <= 1.0 || (brim <= 1.0 && x > 47)) {
          const isEdge = (crown > 0.85 && brim > 1.0) || (brim > 0.72 && crown > 1.0);
          if (isEdge) { setPx(buf, x, y, 2); continue; }
          // Herringbone diagonal tweed cap texture
          const h1 = ((x + y) % 5 === 0) || ((x - y + 200) % 7 === 0);
          let dens = brim <= 1.0 && x > 56 ? 11.5 : 7.8;
          if (h1) dens += 3.8;
          if (y < 23 + cyOff && x < 54) dens = 2.0; // sunlit crown highlight
          setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
    // Cap brim crease line
    for (let x = 42; x <= 73; x++) setPx(buf, x, 34 + cyOff, 2);
  }

  function drawCastIronPan(buf, stirShift) {
    const px = 96, py = 97, rx = 41, ry = 18;
    // Lower deep cast-iron rounded belly wall (y=97..131)
    for (let y = py; y <= 130; y++) {
      const t = (y - py) / 33;
      const hw = rx * Math.sqrt(Math.max(0.25, 1 - t * t * 0.58));
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const edge = Math.abs(x - px) >= hw - 2.6 || y >= 128;
        if (edge) { setPx(buf, x, y, 2); continue; }
        let dens = 12.6 + ((x - px) / hw) * 2.5 + t * 1.5;
        if (x < px - 18 && y < 120) dens = 6.2; // matte iron left rim reflection
        if ((x + y) % 7 === 0) dens -= 2.8;
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Pan top rim ellipse
    for (let y = py - ry - 2; y <= py + ry + 2; y++) {
      for (let x = px - rx - 2; x <= px + rx + 2; x++) {
        const d = Math.hypot((x - px) / rx, (y - py) / ry);
        const dIn = Math.hypot((x - px) / (rx - 5.5), (y - py) / (ry - 4.2));
        if (d <= 1.0 && dIn >= 1.0) {
          if (d > 0.92 || dIn < 1.1) setPx(buf, x, y, 2);
          else setPx(buf, x, y, (y < py && x < px + 14) ? 1 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1));
        } else if (dIn < 1.0) {
          // Dark roasted bed inside pan
          setPx(buf, x, y, bayer[y & 3][x & 3] < 13.8 ? 2 : 1);
        }
      }
    }

    // Plump individual glossy roasted chestnuts piled in pan!
    const nuts = [
      [74, 93], [86, 90], [99, 90], [112, 92], [122, 97],
      [68, 100], [80, 99], [93, 98], [106, 99], [118, 103],
      [78, 106], [91, 106], [104, 106], [114, 108],
      [88, 95], [101, 95]
    ];
    for (let i = 0; i < nuts.length; i++) {
      const wiggle = (i % 3 === 0) ? stirShift * 1.6 : (i % 2 === 0 ? -stirShift * 0.8 : 0);
      const nx = nuts[i][0] + wiggle;
      const ny = nuts[i][1] + (i % 3 === 0 ? Math.abs(stirShift) * -1.1 : 0);
      disk(buf, nx, ny, 5.4, 2);
      for (let j = -4; j <= 4; j++) {
        for (let k = -4; k <= 4; k++) {
          const d = Math.hypot(k, j);
          if (d <= 3.7) {
            // Chestnut crisp white specular dot on upper-left
            if (k < -0.5 && j < -0.5) setPx(buf, nx + k, ny + j, 1);
            else setPx(buf, nx + k, ny + j, bayer[(Math.round(ny) + j) & 3][(Math.round(nx) + k) & 3] < 7.8 ? 2 : 1);
          }
        }
      }
    }
  }

  function drawSpatulaAndHand(buf, stirShift) {
    // Wooden spatula blade inside pan moving smoothly back and forth
    const bladeX = 87 + stirShift * 7.5;
    const bladeY = 98 + Math.abs(stirShift) * -1.8;
    const handX = 63 + stirShift * 4.5;
    const handY = 85 - stirShift * 1.6;
    // Handle connecting hand to spatula blade
    for (let i = 0; i <= 24; i++) {
      const s = i / 24;
      const sx = handX + (bladeX - handX) * s;
      const sy = handY + (bladeY - handY) * s;
      disk(buf, sx, sy, 3.3, 2);
      disk(buf, sx - 0.5, sy - 0.5, 1.4, 1);
    }
    // Wide flat wood spatula tip
    for (let j = -4; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        if (Math.abs(i) + Math.abs(j) * 0.6 <= 5.5) {
          setPx(buf, bladeX + i, bladeY + j, (Math.abs(i) > 3 || Math.abs(j) > 3.5) ? 2 : 1);
        }
      }
    }
    // Vendor coat sleeve cuff + rosy hand gripping spatula
    for (let i = 0; i <= 14; i++) {
      const s = i / 14;
      disk(buf, 42 + (handX - 42) * s, 91 + (handY - 91) * s, 7.2, 2);
      disk(buf, 42 + (handX - 42) * s, 91 + (handY - 91) * s, 4.6, 2);
      if (i > 2 && i < 12) setPx(buf, 42 + (handX - 42) * s, 89 + (handY - 91) * s, 1);
    }
    disk(buf, handX, handY, 5.8, 2);
    disk(buf, handX - 0.5, handY - 0.5, 3.7, 1);
  }

  function drawSteamWisp(buf, baseX, baseY, phase, swaySign) {
    // Classic S-curve curling fluffy steam plume with crisp dark outline & pure-white ribbon!
    const len = 26;
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const sy = baseY - s * len;
      const sx = baseX + Math.sin(s * Math.PI * 1.9 + phase) * 5.2 * swaySign;
      const r = Math.sin(s * Math.PI) * 4.4 + 0.9;
      disk(buf, sx, sy, r + 1.9, 2);
    }
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const sy = baseY - s * len;
      const sx = baseX + Math.sin(s * Math.PI * 1.9 + phase) * 5.2 * swaySign;
      const r = Math.sin(s * Math.PI) * 4.4 + 0.7;
      disk(buf, sx, sy, r, 1);
    }
  }

  function drawSparkle(buf, cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, cx + i, cy - 1, 2); setPx(buf, cx + i, cy + 1, 2);
      setPx(buf, cx - 1, cy + i, 2); setPx(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPx(buf, cx + i, cy, 1);
      setPx(buf, cx, cy + i, 1);
    }
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const bobY = Math.round(Math.sin((t / 24) * Math.PI * 2) * 1.1);
    const stir = Math.sin((t / 24) * Math.PI * 2);

    work.set(counterBase);
    drawVendorUpper(work, bobY);
    drawCastIronPan(work, stir);
    drawSpatulaAndHand(work, stir);

    // 3 curling ink-outlined S-curve steam plumes rising gracefully from roasting pan!
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      const baseX = 91 + k * 15;
      const baseY = 82 - p * 30;
      if (baseY - 26 >= 18) {
        drawSteamWisp(work, baseX, baseY, p * Math.PI * 2 + k * 1.3, k % 2 === 0 ? 1 : -1);
      }
    }

    // Warm aroma sparkle twinkles
    const sp = Math.sin((t / 16) * Math.PI * 2);
    if (sp > 0.3 && t < 28) drawSparkle(work, 126, 72, Math.round(2 + 2.5 * sp));
    const sp2 = Math.sin(((t + 8) / 14) * Math.PI * 2);
    if (sp2 > 0.35 && t >= 20) drawSparkle(work, 82, 54, Math.round(2 + 2.5 * sp2));

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return street_chestnut_roaster_mono;
},
function(){
const tin_acrobat_wheel_toy_mono = (() => {
  // 鉄輪の中で回るブリキの曲芸車　12fps・43コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, cy = 78;
  const NUM_TEETH = 16;

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function disk(buf, px, py, r, v) {
    const r2 = r * r;
    for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
      for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
        if ((x - px) * (x - px) + (y - py) * (y - py) <= r2) setPx(buf, x, y, v);
      }
    }
  }

  function drawGearRing(buf, rot) {
    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < 36 || r > 63) continue;

        let ang = Math.atan2(dy, dx) - rot;
        const sector = (Math.PI * 2) / NUM_TEETH;
        const ph = (((ang % sector) + sector) % sector) / sector; // 0..1 per tooth

        // Trapezoidal gear tooth profile
        let outerR = 54.0;
        if (ph > 0.22 && ph < 0.78) {
          if (ph < 0.32) outerR = 54 + ((ph - 0.22) / 0.10) * 8.0;
          else if (ph > 0.68) outerR = 54 + ((0.78 - ph) / 0.10) * 8.0;
          else outerR = 62.0;
        }

        if (r > outerR || r < 37.5) continue;

        // Thick crisp dark borders on outer tooth perimeter & inner track lip
        const nearOuter = r > outerR - 2.6 || (ph > 0.20 && ph < 0.26 && r > 52) || (ph > 0.74 && ph < 0.80 && r > 52);
        const nearInner = r < 40.0;
        if (nearOuter || nearInner) {
          setPx(buf, x, y, 2);
          continue;
        }

        // Crisp bright white inner brass raceway band (r=40..44.5)
        if (r < 44.5) {
          const band = r < 42.2 ? 1.0 : 12.8;
          setPx(buf, x, y, bayer[y & 3][x & 3] < band ? 2 : 1);
          continue;
        }

        // Engraved dark-mid tin gear face (r=44.5..outerR) with specular upper-left shine & rivets
        const light = -dx * 0.008 - dy * 0.008;
        let dens = 9.4 - light * 4.0;
        // Subtle radial woodcut groove line between teeth
        if (ph < 0.08 || ph > 0.92) dens += 2.6;
        // Upper-left crisp metallic highlight band across gear ring
        if (dx < -6 && dy < -6 && r > 47 && r < 52) dens = 1.8;
        // Small embossed white/ink rivets around middle of rim
        if (Math.abs(r - 49.5) < 2.2 && Math.abs(ph - 0.5) < 0.09) {
          setPx(buf, x, y, r < 49.5 && Math.abs(ph - 0.5) < 0.05 ? 1 : 2);
          continue;
        }
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  function drawTinCar(buf, carAngle, wheelPhase) {
    // Car drives inside bottom curve facing RIGHT, chunky & crisp so it pops immediately!
    const trackR = 34.5;
    const tx = cx + Math.sin(carAngle) * trackR;
    const ty = cy + Math.cos(carAngle) * trackR - 8.5;
    const ca = Math.cos(-carAngle * 0.85), sa = Math.sin(-carAngle * 0.85);

    function toWorld(lx, ly) {
      return [tx + lx * ca - ly * sa, ty + lx * sa + ly * ca];
    }

    // Draw body chassis in bright crisp white/light halftone so it POPS against dark gear ring!
    for (let ly = -20; ly <= 7; ly++) {
      for (let lx = -23; lx <= 24; lx++) {
        // Chunkier classic rounded tin toy car silhouette (facing right)
        const inLower = ly >= -7 && ly <= 5 && lx >= -21 && lx <= 22;
        const inCabin = ly >= -19 && ly <= -5 && lx >= -15 && lx <= 9 && Math.hypot((lx + 3.0) / 13.0, (ly + 5.5) / 13.0) <= 1.0;
        const inHood = ly >= -9 && ly <= 4 && lx >= 7 && lx <= 22 && Math.hypot((lx - 10) / 12.0, (ly + 0.5) / 9.5) <= 1.0;
        if (!inLower && !inCabin && !inHood) continue;

        const [wx, wy] = toWorld(lx, ly);
        const ix = Math.round(wx), iy = Math.round(wy);
        // Thick ink outer silhouette border
        const nearTop = (inCabin && Math.hypot((lx + 3.0) / 13.0, (ly + 5.5) / 13.0) > 0.78) ||
          (inHood && Math.hypot((lx - 10) / 12.0, (ly + 0.5) / 9.5) > 0.74) ||
          (inLower && (ly <= -6.2 || ly >= 2.8 || lx <= -18.8 || lx >= 19.8));
        if (nearTop && !(inLower && inCabin && ly > -8 && lx > -13 && lx < 7)) {
          setPx(buf, ix, iy, 2);
          continue;
        }
        // Cute arched side cab glass opening
        if (ly >= -16 && ly <= -8 && lx >= -10 && lx <= 5 && Math.hypot((lx + 2.5) / 7.5, (ly + 8) / 7.2) < 1.0) {
          if (Math.hypot((lx + 2.5) / 7.5, (ly + 8) / 7.2) > 0.75 || ly === -8) setPx(buf, ix, iy, 2);
          else {
            // Diagonal glass reflection
            const slash = Math.abs(lx + ly + 11) < 1.6;
            setPx(buf, ix, iy, slash ? 1 : (bayer[iy & 3][ix & 3] < 10 ? 2 : 1));
          }
          continue;
        }
        // Bright tin-yellow body = clean white paper with subtle lower fender halftone & crisp racing stripe
        let dens = 0.6;
        if (ly >= 1) dens = 5.5;
        if (ly === -3) dens = 13.5; // crisp racing trim stripe
        setPx(buf, ix, iy, bayer[iy & 3][ix & 3] < dens ? 2 : 1);
      }
    }

    // Little round headlight peeking off nose right
    const [hx, hy] = toWorld(21.5, -2.5);
    disk(buf, hx, hy, 4.0, 2);
    disk(buf, hx, hy, 2.0, 1);

    // Two plump spinning wheels sitting cleanly on the inner raceway
    for (const wxLocal of [-12.0, 12.0]) {
      const [px, py] = toWorld(wxLocal, 5.5);
      disk(buf, px, py, 6.9, 2);
      disk(buf, px, py, 3.8, 1);
      // Spinning cross hub spokes
      for (let i = -3; i <= 3; i++) {
        const c = Math.cos(wheelPhase), s = Math.sin(wheelPhase);
        setPx(buf, px + i * c, py + i * s, 2);
        setPx(buf, px - i * s, py + i * c, 2);
      }
      setPx(buf, px, py, 2);
    }

    // Crisp playful exhaust speed puff trailing left behind car
    const [ex, ey] = toWorld(-26, 2);
    disk(buf, ex, ey, 4.2, 2);
    disk(buf, ex, ey, 2.2, 1);
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 43 + 43) % 43;
    work.fill(0);

    // Outer gear rotates counter-clockwise seamlessly across 1 tooth sector!
    const rot = -(t / 43) * ((Math.PI * 2) / NUM_TEETH) * 2;
    drawGearRing(work, rot);

    // Car surges eagerly back and forth along the bottom inner curve while bouncing!
    const carAngle = Math.sin((t / 43) * Math.PI * 2) * 0.42;
    const wheelPhase = (t / 43) * Math.PI * 6;
    drawTinCar(work, carAngle, wheelPhase);

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tin_acrobat_wheel_toy_mono;
},
function(){
const woven_coaster_stack_mono = (() => {
  // 色違いが重なる布編みコースター　12fps・47コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }

  function drawCoaster(buf, cx, cy, rx, ry, thick, mode, sheenPos) {
    // mode: 0 = dark blue bottom, 1 = bright cream middle, 2 = balanced mid-tone red top
    const baseDens = mode === 0 ? 12.0 : mode === 1 ? 1.5 : 5.6;
    const x0 = Math.max(0, Math.floor(cx - rx - 3));
    const x1 = Math.min(size - 1, Math.ceil(cx + rx + 3));
    const y0 = Math.max(0, Math.floor(cy - ry - 3));
    const y1 = Math.min(size - 1, Math.ceil(cy + ry + thick + 3));

    // Thick woven cylindrical side wall (bottom half of ellipse extruded down by thick)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        if (Math.abs(dx) > 1.0) continue;
        const topRimY = cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        const botRimY = topRimY + thick;
        if (y >= topRimY && y <= botRimY) {
          const v = (y - topRimY) / thick;
          if (v > 0.84 || Math.abs(dx) > 0.94) { setPx(buf, x, y, 2); continue; }
          // Horizontal stacked rope braid bands along thickness!
          const band = Math.floor(v * 3);
          const ropeEdge = Math.abs(v * 3 - Math.round(v * 3)) < 0.14;
          const stitch = ((x + band * 3) % 6 === 0);
          if (ropeEdge) {
            setPx(buf, x, y, 2);
            continue;
          }
          let dens = baseDens + 2.4 + dx * 2.5;
          if (stitch) dens = mode === 0 ? 1.0 : 14.5; // crisp contrasting cotton whip-stitch!
          if (dx < -0.45 && band === 0) dens -= 3.2;
          setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }

    // Flat top face with tight concentric braided spiral rope coils
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;

        if (d > 0.935) { setPx(buf, x, y, 2); continue; }

        // Concentric coiled rope groove pattern
        const rings = 6.0;
        const rPhase = d * rings;
        const ringFrac = rPhase - Math.floor(rPhase);
        const ang = Math.atan2(dy, dx);
        const radialStitch = Math.abs(Math.sin(ang * 14.0 + Math.floor(rPhase) * 0.8)) > 0.92;

        let dens = baseDens + dy * 2.0 + dx * 1.4;
        // Bold dark coil seam separating each braided cotton rope ring
        if (ringFrac < 0.19) {
          dens = mode === 1 ? 10.5 : 15.0;
        } else if (ringFrac < 0.34) {
          // Raised sunny top highlight crest on each cotton ring
          dens -= mode === 0 ? 4.5 : 3.2;
        }
        // Decorative zig-zag cotton stitching ticks bridging the rings
        if (radialStitch && d > 0.16 && d < 0.91) {
          dens = mode === 0 ? 1.0 : mode === 1 ? 13.5 : 0.8;
        }
        // Center button whorl
        if (d < 0.13) dens = mode === 1 ? 11.0 : 14.5;

        // Subtle sweeping sheen gleam on top coaster
        if (sheenPos >= 0) {
          const diag = (dx + dy * 0.6) * 0.5 + 0.5;
          if (Math.abs(diag - sheenPos) < 0.09) dens -= 5.2;
        }

        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  function drawDropShadow(buf, cx, cy, rx, ry, spread) {
    const srx = rx * spread, sry = ry * spread;
    for (let y = Math.floor(cy - sry); y <= Math.ceil(cy + sry); y++) {
      for (let x = Math.floor(cx - srx); x <= Math.ceil(cx + srx); x++) {
        const d = Math.hypot((x - cx) / srx, (y - cy) / sry);
        if (d <= 1.0 && buf[y * size + x] !== 0) {
          if (bayer[y & 3][x & 3] < (1 - d * 0.5) * 8.5) setPx(buf, x, y, 2);
        }
      }
    }
  }

  // Static bottom and middle coasters
  const base = new Uint8Array(size * size);
  drawCoaster(base, 86, 107, 45, 21, 13, 0, -1); // Bottom dark blue coaster
  drawCoaster(base, 68, 79, 45, 21, 13, 1, -1);  // Middle bright cream/ecru coaster

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 47 + 47) % 47;
    work.set(base);

    // Top red coaster smoothly lifts upward, pauses lightly, then settles softly back onto stack
    const wave = 0.5 - 0.5 * Math.cos((t / 47) * Math.PI * 2);
    const lift = Math.round(wave * 11.0);
    const topCx = 78 + Math.round(Math.sin((t / 47) * Math.PI * 2) * 1.5);
    const topCy = 52 - lift;

    // Soft cast shadow on middle cream coaster below that tightens as top coaster lands
    drawDropShadow(work, topCx - 1, 70, 41, 17, 0.88 + wave * 0.08);

    const sheen = t < 28 ? (t / 28) * 1.25 - 0.1 : -1;
    drawCoaster(work, topCx, topCy, 45, 21, 13, 2, sheen);

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woven_coaster_stack_mono;
},
function(){
const spinning_top_arena_mono = (() => {
  // 木製対戦皿のコマ対決　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }

  // Static carved wooden round arena bowl (cx=78, cy=86, rx=61, ry=32)
  const base = new Uint8Array(size * size);
  const cx = 78, cy = 83, rx = 61, ry = 31;

  for (let y = 44; y <= 134; y++) {
    for (let x = 14; x <= 142; x++) {
      const dx = (x - cx) / rx;
      // Lower curved wooden exterior base skirt
      const dyTop = (y - cy) / ry;
      const dTop = Math.hypot(dx, dyTop);

      if (Math.abs(dx) <= 1.0 && y >= cy) {
        const bottomCurve = cy + 16 + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        const rimBot = cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        if (y >= rimBot - 1 && y <= bottomCurve) {
          const v = (y - rimBot) / Math.max(1, bottomCurve - rimBot);
          if (v > 0.85 || Math.abs(dx) > 0.94) { setPx(base, x, y, 2); continue; }
          let dens = 8.4 + dx * 3.8 + v * 3.4;
          if (Math.sin(v * 14.0) > 0.72) dens += 2.6; // turned lathe wood rings
          if (dx < -0.45 && v < 0.5) dens = 2.0; // sunlit rim shoulder
          setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          continue;
        }
      }

      if (dTop > 1.0) continue;
      if (dTop > 0.94) { setPx(base, x, y, 2); continue; }

      // Thick rounded wooden lip bevel (0.83..0.94)
      if (dTop > 0.83) {
        if (dTop < 0.86) { setPx(base, x, y, 2); continue; }
        let dens = 3.6 + dx * 3.0 + dyTop * 2.2;
        if (dx < -0.25 && dyTop > -0.4 && dyTop < 0.6) dens = 0.0;
        setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        continue;
      }

      // Concave wooden battle arena interior with lathe-turned concentric rings!
      const grain = Math.sin(dTop * 28.0);
      let dens = 3.8 + (dyTop < -0.1 ? (-dyTop - 0.1) * 9.5 : 0) + dx * 1.4;
      if (grain > 0.72) dens += 2.8;
      if (grain < -0.78) dens -= 1.8;
      // Inner recessed shadow lip tucked right under back rim
      if (dTop > 0.72 && dyTop < 0.1) dens += 4.2;
      setPx(base, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  function drawTop(buf, tx, ty, tilt, darkMode, spinPhase) {
    // Grounded elliptical spin shadow on wooden bowl
    for (let j = -4; j <= 4; j++) {
      for (let i = -11; i <= 11; i++) {
        const d = Math.hypot(i / 11, j / 4);
        if (d <= 1.0 && bayer[(Math.round(ty + 11) + j) & 3][(Math.round(tx) + i) & 3] < (1 - d * 0.4) * 9.5) {
          setPx(buf, tx + i, ty + 10 + j, 2);
        }
      }
    }

    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function rot(lx, ly) {
      return [tx + lx * ca - ly * sa, ty + lx * sa + ly * ca];
    }

    // Metal spinning tip point
    for (let ly = 5; ly <= 14; ly++) {
      const hw = (14 - ly) * 0.5;
      for (let lx = -hw; lx <= hw; lx++) {
        const [wx, wy] = rot(lx, ly);
        setPx(buf, wx, wy, Math.abs(lx) > hw - 1.0 || ly > 12.5 ? 2 : 1);
      }
    }

    // Wide conical spinning koma body (bigger & bolder for crisp clash readability!)
    for (let ly = -16; ly <= 6; ly++) {
      const hw = ly < -4 ? 21 - ((-4 - ly) / 12) * 16.5 : 21 - ((ly + 4) / 10) * 16;
      for (let lx = -Math.ceil(hw) - 1; lx <= Math.ceil(hw) + 1; lx++) {
        const adx = Math.abs(lx);
        if (adx > hw + 1.4) continue;
        const [wx, wy] = rot(lx, ly);
        const ix = Math.round(wx), iy = Math.round(wy);
        if (adx > hw - 1.4 || ly === -16 || ly === 6) {
          setPx(buf, ix, iy, 2);
          continue;
        }
        // Stark red-vs-blue stripe contrast: left blue top darker ink-rich, right red top bright-mid crisp!
        const stripe = ((ly + 18) % 6 < 3);
        let dens = darkMode ? (stripe ? 14.5 : 5.2) : (stripe ? 0.6 : 9.2);
        if (lx > hw * 0.42) dens += 3.2; // right cylinder shade
        if (lx < -hw * 0.2 && !stripe) dens -= 3.2;
        // Dynamic spinning glint tick
        const gleamX = Math.sin(spinPhase) * hw * 0.6;
        if (Math.abs(lx - gleamX) < 2.1 && ly > -7 && ly < 2) dens = 0.0;
        setPx(buf, ix, iy, bayer[iy & 3][ix & 3] < dens ? 2 : 1);
      }
    }

    // Spindle handle post sticking up from crown
    for (let ly = -25; ly <= -16; ly++) {
      for (let lx = -3.5; lx <= 3.5; lx++) {
        const [wx, wy] = rot(lx, ly);
        setPx(buf, wx, wy, Math.abs(lx) >= 2.1 || ly === -25 ? 2 : (lx < 0 ? 1 : 2));
      }
    }
    // Crisp speed-blur spin lines curving beside spinning skirt
    const sOff = Math.sin(spinPhase * 2) * 2.0;
    for (let k = -2; k <= 2; k++) {
      const [sx, sy] = rot(-20 + Math.abs(k) * 1.2, -3 + k * 0.6 + sOff * 0.3);
      setPx(buf, sx, sy, 2);
      const [rx2, ry2] = rot(20 - Math.abs(k) * 1.2, -3 + k * 0.6 - sOff * 0.3);
      setPx(buf, rx2, ry2, 2);
    }
  }

  function drawImpactFlash(buf, fx, fy, strength) {
    // Punchy comic 1-bit impact burst spikes right where the tops collide!
    const len = Math.round(8 + strength * 14);
    const rays = 8;
    for (let r = 0; r < rays; r++) {
      const ang = (r / rays) * Math.PI * 2 + 0.3;
      for (let i = 0; i <= len; i++) {
        const px = fx + Math.cos(ang) * i;
        const py = fy + Math.sin(ang) * i;
        setPx(buf, px, py - 1, 2);
        setPx(buf, px, py + 1, 2);
        setPx(buf, px - 1, py, 2);
        setPx(buf, px + 1, py, 2);
      }
      for (let i = 0; i <= len - 1; i++) {
        setPx(buf, fx + Math.cos(ang) * i, fy + Math.sin(ang) * i, 1);
      }
    }
    // Crisp bright center diamond core
    const cr = Math.round(3 + strength * 3.5);
    for (let j = -cr; j <= cr; j++) {
      for (let i = -cr; i <= cr; i++) {
        if (Math.abs(i) + Math.abs(j) <= cr) setPx(buf, fx + i, fy + j, 1);
      }
    }
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    work.set(base);

    // Two tops orbit in opposing ovals and crash together near center at t=14 and t=38!
    const ph = ((t % 24) / 24);
    // Distance collapses smoothly around ph=0.58 then springs apart
    const clash = Math.exp(-Math.pow((ph - 0.58) / 0.14, 2));
    const sepX = 27 - clash * 16;
    const orbitY = Math.sin((t / 48) * Math.PI * 2 * 2) * 8.0;

    const lX = cx - sepX;
    const lY = cy - 4 + orbitY;
    const rX = cx + sepX;
    const rY = cy - 4 - orbitY;

    const tiltL = 0.16 - clash * 0.28;
    const tiltR = -0.16 + clash * 0.28;
    const spin = (t / 48) * Math.PI * 16;

    if (lY < rY) {
      drawTop(work, lX, lY, tiltL, true, spin);
      drawTop(work, rX, rY, tiltR, false, -spin);
    } else {
      drawTop(work, rX, rY, tiltR, false, -spin);
      drawTop(work, lX, lY, tiltL, true, spin);
    }

    if (clash > 0.35) {
      drawImpactFlash(work, cx, cy - 6, clash);
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinning_top_arena_mono;
}
]);
